// Attori e modelli: lo strato che rende intercambiabili i personaggi disegnati in
// codice (pupazzo.js) e i modelli esterni .glb elencati in modelli.js.
// Le scene parlano solo con l'attore: fai("schiva"), cammina(true), espressione("ghigno")...
// Come l'attore lo esegue (giunti, clip, o un ripiego semplice) lo decide questo file.

import { THREE, gruppo, vesti } from "./tre.js";
import { creaPersonaggio } from "./pupazzo.js";
import { MODELLI } from "./modelli.js";
import { ridotto } from "./util.js";

const PI = Math.PI;

/* ---------- Caricamento dei file .glb ---------- */

const caricati = new Map(); // "gruppo/nome" -> { scena, clip, voce }
let clona = (o) => o.clone(true);
let promessa = null;

const voceDi = (gruppoNome, nome) => {
  const v = MODELLI[gruppoNome] && MODELLI[gruppoNome][nome];
  if (!v) return null;
  return typeof v === "string" ? { file: v } : v.file ? v : null;
};

/** Carica tutti i modelli elencati in modelli.js. Non fallisce mai: chi manca resta disegnato in codice. */
export function caricaModelli() {
  if (promessa) return promessa;
  const lista = [];
  for (const g of ["personaggi", "oggetti", "scena"]) {
    for (const nome of Object.keys(MODELLI[g] || {})) {
      const voce = voceDi(g, nome);
      if (voce) lista.push([`${g}/${nome}`, voce, g]);
    }
  }
  if (!lista.length) return (promessa = Promise.resolve(caricati));
  promessa = (async () => {
    try {
      const [{ GLTFLoader }, utili] = await Promise.all([import("../vendor/GLTFLoader.js"), import("../vendor/SkeletonUtils.js")]);
      clona = utili.clone;
      const loader = new GLTFLoader();
      const base = new URL(MODELLI.cartella || "modelli/", document.baseURI).href;
      await Promise.all(
        lista.map(async ([chiave, voce, g]) => {
          try {
            const gltf = await loader.loadAsync(new URL(voce.file, base).href);
            // i personaggi hanno il bordo anche se il file ha spigoli vivi; la scenografia intera no
            vesti(gltf.scene, { stile: voce.stile, contorno: voce.contorno ?? g !== "scena" });
            caricati.set(chiave, { scena: gltf.scene, clip: gltf.animations || [], voce });
          } catch (e) {
            console.warn(`Modello "${voce.file}" non caricato, resta la versione in codice.`, e);
          }
        }),
      );
    } catch (e) {
      console.warn("Lettore dei modelli non disponibile.", e);
    }
    return caricati;
  })();
  return promessa;
}

const scatola = new THREE.Box3();
const misura = new THREE.Vector3();

/** Una copia del modello, scalata e girata come dice la sua voce. */
function copia(chiave) {
  const c = caricati.get(chiave);
  if (!c) return null;
  const { voce } = c;
  const modello = clona(c.scena);
  // il bordo segue gli stessi morph della mesh che contorna
  modello.traverse((n) => {
    if (n.userData.contorno && n.parent && n.parent.morphTargetInfluences) n.morphTargetInfluences = n.parent.morphTargetInfluences;
  });
  const involucro = gruppo({}, modello);
  modello.updateMatrixWorld(true);
  scatola.setFromObject(modello);
  scatola.getSize(misura);
  let scala = voce.scala || 1;
  if (voce.altezza && misura.y > 0) {
    scala *= voce.altezza / misura.y;
    // appoggia a terra e centra
    modello.position.set(-(scatola.min.x + scatola.max.x) / 2, -scatola.min.y, -(scatola.min.z + scatola.max.z) / 2);
  }
  involucro.scale.setScalar(scala);
  involucro.rotation.y = voce.giraY || 0;
  if (voce.alzaY) involucro.position.y = voce.alzaY;
  involucro.userData.altezza = misura.y * scala;
  involucro.userData.clip = c.clip;
  involucro.userData.voce = voce;
  return involucro;
}

/** Un oggetto o un arredo esterno, oppure `null` se quella voce non ha un modello. */
export function modelloStatico(nome, gruppoNome = "oggetti") {
  return copia(`${gruppoNome}/${nome}`);
}

/** Usa il modello esterno se c'è, altrimenti quello disegnato in codice. */
export function oggetto(nome, crea) {
  return modelloStatico(nome) || crea();
}

/* ---------- Ricerca di ossa, clip e morph con i nomi più comuni ---------- */

const OSSA = {
  testa: /(^|[^a-z])head$/i,
  manoDx: /(right_?hand|r_?hand|hand_?r)$/i,
  manoSx: /(left_?hand|l_?hand|hand_?l)$/i,
};
const CLIP = {
  fermo: /idle|fermo|stand/i,
  schiva: /crouch|duck|schiva|dodge/i,
  rialzati: /standup|stand_up|rialza/i,
  cammina: /walk|cammina/i,
  punta: /aim|point|punta|shoot/i,
  spavento: /scare|fear|jump|spavento|surprise/i,
};
const MORPH = {
  sorriso: /smile|happy|sorriso/i,
  sorpreso: /surpris|sorpres/i,
  aggrottato: /angry|frown|aggrott/i,
  ghigno: /smirk|ghigno|angry/i,
  beato: /blink|closed|beato|sleep/i,
};

function trovaOsso(modello, nome, voce) {
  const voluto = voce.ossa && voce.ossa[nome];
  let trovato = null;
  modello.traverse((n) => {
    if (trovato) return;
    if (voluto ? n.name === voluto || n.name === voluto.replace(/[\s.:[\]/]/g, "") : n.isBone && OSSA[nome].test(n.name.replace(/[.\s]/g, "_"))) trovato = n;
  });
  return trovato;
}

/* ---------- L'attore ---------- */

const v1 = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();

/**
 * Crea un attore. `opzioni` sono quelle di creaPersonaggio (aspetto e posa): servono
 * alla versione in codice; con un modello esterno contano solo `seduto` e la posizione.
 *
 * Ogni attore ha: nome, tipo ("codice" | "modello"), radice (ai piedi: posizione e
 * rotazione le decide la scena), corpo (movimenti interni), e i metodi
 * fai(azione), cammina(acceso), ciclo(), espressione(nome), sguardo(x, y),
 * impugna(lato, oggetto, { segueBraccio }), punti(), testaMondo(v), aggiorna(dt), ferma().
 */
export function creaAttore(nome, opzioni = {}, cicloInCodice = null) {
  const modello = copia(`personaggi/${nome}`);
  return modello ? attoreModello(nome, modello, opzioni) : attoreInCodice(nome, opzioni, cicloInCodice);
}

/* Versione disegnata in codice: i movimenti sono rotazioni dei giunti. */
function attoreInCodice(nome, opzioni, cicloInCodice) {
  const p = creaPersonaggio(opzioni);
  const h = p.opzioni.altezza || 1;
  const cicli = [];
  let passo = null;
  const base = {
    spalle: {
      dx: p.braccia.dx.spalla.rotation.clone(),
      sx: p.braccia.sx.spalla.rotation.clone(),
    },
    gomiti: { dx: p.braccia.dx.gomito.rotation.x, sx: p.braccia.sx.gomito.rotation.x },
    corpoY: p.corpo.position.y,
  };
  const gambe = [p.gambe.dx, p.gambe.sx];

  const azioni = {
    schiva(tl, d = 0.09) {
      tl.to(p.corpo.position, { y: base.corpoY - 0.44, duration: d, ease: "power3.out" }, 0);
      for (const g of gambe) {
        tl.to(g.anca.rotation, { x: -1.1, duration: d }, 0);
        tl.to(g.ginocchio.rotation, { x: 2.0, duration: d }, 0);
      }
      tl.to(p.busto.rotation, { x: 0.5, duration: d }, 0);
      tl.to(p.testa.rotation, { x: 0.3, y: 0, duration: d }, 0);
    },
    rialzati(tl, d = 0.4) {
      tl.to(p.corpo.position, { y: base.corpoY, duration: d, ease: "back.out(1.6)" }, 0);
      for (const g of gambe) {
        tl.to(g.anca.rotation, { x: 0, duration: d, ease: "power2.out" }, 0);
        tl.to(g.ginocchio.rotation, { x: 0, duration: d, ease: "power2.out" }, 0);
      }
      tl.to(p.busto.rotation, { x: 0, duration: d }, 0);
      tl.to(p.testa.rotation, { x: 0, y: 0, z: 0, duration: d }, 0);
    },
    punta(tl, d = 0.28) {
      // il braccio destro teso verso chi guarda: la bocca della bottiglia finisce poco sotto l'obiettivo
      tl.to(p.braccia.dx.spalla.rotation, { x: -1.55, y: 0, z: 0.2, duration: d, ease: "back.out(2)" }, 0);
      tl.to(p.braccia.dx.gomito.rotation, { x: -0.12, duration: d }, 0);
      tl.to(p.testa.rotation, { z: -0.1, duration: d }, 0);
    },
    spavento(tl, d = 0.12) {
      for (const [lato, v] of [["dx", -1], ["sx", 1]]) {
        tl.to(p.braccia[lato].spalla.rotation, { x: -0.4, z: v * 1.9, duration: d, ease: "power3.out" }, 0);
        tl.to(p.braccia[lato].gomito.rotation, { x: -1.4, duration: d }, 0);
      }
      tl.to(p.corpo.position, { y: base.corpoY + 0.07, duration: d, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
    },
    bracciaGiu(tl, d = 0.3) {
      for (const lato of ["dx", "sx"]) {
        const v = lato === "dx" ? -1 : 1;
        tl.to(p.braccia[lato].spalla.rotation, { x: 0, y: 0, z: v * 0.09, duration: d }, 0);
        tl.to(p.braccia[lato].gomito.rotation, { x: -0.12, duration: d }, 0);
      }
    },
  };

  const attore = {
    nome,
    tipo: "codice",
    p,
    opzioni: p.opzioni,
    radice: p.radice,
    corpo: p.corpo,
    altezza: 1.8 * h,
    espressione: p.espressione,
    sguardo: p.sguardo,
    impugna(lato, cosa, { segueBraccio = false } = {}) {
      p.impugna(lato, cosa);
      if (segueBraccio) p.braccia[lato].presa.rotation.set(0, 0, 0);
      return cosa;
    },
    /** Esegue un'azione e restituisce la timeline (ci si può mettere in coda con .then). */
    fai(azione, durata) {
      const tl = gsap.timeline();
      if (azioni[azione]) azioni[azione](tl, durata);
      return tl;
    },
    cammina(acceso) {
      if (passo) passo.kill();
      passo = null;
      if (!acceso) {
        for (const g of gambe) gsap.to([g.anca.rotation, g.ginocchio.rotation], { x: 0, duration: 0.15 });
        gsap.to(p.corpo.position, { y: base.corpoY, duration: 0.15 });
        return;
      }
      const d = 0.2;
      passo = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: d, ease: "sine.inOut" } });
      passo.fromTo(p.gambe.dx.anca.rotation, { x: -0.6 }, { x: 0.45 }, 0);
      passo.fromTo(p.gambe.sx.anca.rotation, { x: 0.45 }, { x: -0.6 }, 0);
      passo.fromTo(p.gambe.dx.ginocchio.rotation, { x: 0.2 }, { x: 0.85 }, 0);
      passo.fromTo(p.gambe.sx.ginocchio.rotation, { x: 0.85 }, { x: 0.2 }, 0);
      passo.fromTo(p.braccia.dx.spalla.rotation, { x: 0.5 }, { x: -0.5 }, 0);
      passo.fromTo(p.corpo.position, { y: base.corpoY }, { y: base.corpoY + 0.035, duration: d / 2, yoyo: true, repeat: 1 }, 0);
    },
    /** Avvia i piccoli movimenti in attesa (bere, guardarsi intorno...). */
    ciclo() {
      if (ridotto() || cicli.length || !cicloInCodice) return;
      const su = (obj, vars, tempo, extra = {}) => cicli.push(gsap.to(obj, { ...vars, duration: tempo, ease: "sine.inOut", repeat: -1, yoyo: true, ...extra }));
      cicloInCodice(p, su);
    },
    fermaCiclo() {
      for (const c of cicli.splice(0)) c.kill();
    },
    /** Punti da mirare: testa e petto, con il raggio in metri. */
    punti() {
      const giu = p.opzioni.seduto ? 0.4 * h : 0;
      p.cranio.getWorldPosition(v1);
      const testa = { p: v1.clone(), r: 0.2 * h };
      p.radice.getWorldPosition(v1);
      return [testa, { p: v1.clone().add(new THREE.Vector3(0, 1.2 * h - giu, 0)), r: 0.27 * h }];
    },
    testaMondo(v = new THREE.Vector3()) {
      return p.cranio.getWorldPosition(v);
    },
    aggiorna() {},
    ferma() {
      attore.fermaCiclo();
      if (passo) passo.kill();
    },
  };
  return attore;
}

/* Versione con modello esterno: clip se ci sono, altrimenti movimenti di tutto il corpo. */
function attoreModello(nome, modello, opzioni) {
  const voce = modello.userData.voce;
  const corpo = gruppo({}, modello);
  const radice = gruppo({}, corpo);
  const alto = modello.userData.altezza || 1.8;
  const k = alto / 1.8;
  if (opzioni.seduto && voce.sedutoY != null) corpo.position.y = voce.sedutoY;
  const baseY = corpo.position.y;

  // clip
  const clipDelFile = modello.userData.clip || [];
  const mixer = clipDelFile.length ? new THREE.AnimationMixer(modello) : null;
  const azioniClip = {};
  for (const chiave of Object.keys(CLIP)) {
    const voluto = voce.clip && voce.clip[chiave];
    const clip = voluto ? clipDelFile.find((c) => c.name === voluto) : clipDelFile.find((c) => CLIP[chiave].test(c.name));
    if (clip && mixer) azioniClip[chiave] = mixer.clipAction(clip);
  }
  let inCorso = null;
  function suona(chiave, { ciclo = false, sfuma = 0.12 } = {}) {
    const a = azioniClip[chiave];
    if (!a) return null;
    a.reset();
    a.setLoop(ciclo ? THREE.LoopRepeat : THREE.LoopOnce, ciclo ? Infinity : 1);
    a.clampWhenFinished = !ciclo;
    if (inCorso && inCorso !== a) a.crossFadeFrom(inCorso, sfuma, false);
    a.play();
    inCorso = a;
    return a;
  }

  // ossa utili
  const ossa = {
    testa: trovaOsso(modello, "testa", voce),
    dx: trovaOsso(modello, "manoDx", voce),
    sx: trovaOsso(modello, "manoSx", voce),
  };
  const prese = {};
  for (const [lato, v] of [["dx", -1], ["sx", 1]]) {
    const presa = gruppo();
    if (ossa[lato]) ossa[lato].add(presa);
    else {
      presa.position.set(v * 0.24 * k, 1.12 * k, 0.24 * k);
      corpo.add(presa);
    }
    prese[lato] = presa;
  }

  // morph per le espressioni
  const facce = [];
  modello.traverse((n) => n.isMesh && !n.userData.contorno && n.morphTargetDictionary && facce.push(n));
  function indiceMorph(n, espr) {
    const voluto = voce.morph && voce.morph[espr];
    if (voluto != null) return n.morphTargetDictionary[voluto];
    if (!MORPH[espr]) return undefined;
    const chiave = Object.keys(n.morphTargetDictionary).find((m) => MORPH[espr].test(m));
    return chiave == null ? undefined : n.morphTargetDictionary[chiave];
  }

  let passo = null;
  const attore = {
    nome,
    tipo: "modello",
    p: null,
    opzioni: { ...opzioni, altezza: k },
    radice,
    corpo,
    altezza: alto,
    mixer,
    espressione(espr) {
      for (const n of facce) {
        const acceso = indiceMorph(n, espr);
        n.morphTargetInfluences.forEach((_, i) => {
          const inUso = Object.keys(MORPH).some((e) => indiceMorph(n, e) === i);
          if (inUso || i === acceso) gsap.to(n.morphTargetInfluences, { [i]: i === acceso ? 1 : 0, duration: 0.15, overwrite: "auto" });
        });
      }
    },
    sguardo() {},
    impugna(lato, cosa) {
      const presa = prese[lato];
      while (presa.children.length) presa.remove(presa.children[0]);
      if (cosa) presa.add(cosa);
      return cosa;
    },
    fai(azione, durata) {
      const tl = gsap.timeline();
      const a = suona(azione === "rialzati" && !azioniClip.rialzati ? "fermo" : azione, { ciclo: azione === "rialzati" && !azioniClip.rialzati });
      const ripiego = !azioniClip[azione];
      if (azione === "schiva") {
        if (ripiego) tl.to(corpo.scale, { y: 0.55, x: 1.12, z: 1.12, duration: durata || 0.09, ease: "power3.out" }, 0);
        else tl.to({}, { duration: durata || Math.min(0.3, a.getClip().duration) }, 0);
      } else if (azione === "rialzati") {
        tl.to(corpo.scale, { y: 1, x: 1, z: 1, duration: durata || 0.4, ease: "back.out(1.6)" }, 0);
      } else if (azione === "punta") {
        // la bottiglia punta in avanti anche senza una clip
        for (const presa of Object.values(prese)) for (const c of presa.children) tl.to(c.rotation, { x: -PI / 2, duration: durata || 0.28, ease: "back.out(2)" }, 0);
        if (!ossa.dx) tl.to(prese.dx.position, { y: 1.3 * k, z: 0.34 * k, duration: durata || 0.28 }, 0);
      } else if (azione === "spavento" && ripiego) {
        tl.to(corpo.position, { y: baseY + 0.12 * k, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
      }
      return tl;
    },
    cammina(acceso) {
      if (passo) passo.kill();
      passo = null;
      if (azioniClip.cammina) {
        if (acceso) suona("cammina", { ciclo: true });
        else if (!suona("fermo", { ciclo: true })) azioniClip.cammina.fadeOut(0.15);
        return;
      }
      if (!acceso) {
        gsap.to(corpo.position, { y: baseY, duration: 0.15 });
        gsap.to(corpo.rotation, { z: 0, duration: 0.15 });
        return;
      }
      passo = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 0.2, ease: "sine.inOut" } });
      passo.fromTo(corpo.rotation, { z: -0.07 }, { z: 0.07 }, 0);
      passo.fromTo(corpo.position, { y: baseY }, { y: baseY + 0.04 * k, duration: 0.1, yoyo: true, repeat: 1 }, 0);
    },
    ciclo() {
      suona("fermo", { ciclo: true, sfuma: 0 });
    },
    fermaCiclo() {},
    punti() {
      radice.getWorldPosition(v1);
      const piedi = v1.clone();
      const giu = opzioni.seduto ? 0.22 * alto : 0;
      const testa = voce.testaY != null ? piedi.clone().add(new THREE.Vector3(0, voce.testaY * corpo.scale.y - giu, 0)) : ossa.testa ? ossa.testa.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.05 * alto, 0)) : piedi.clone().add(new THREE.Vector3(0, 0.92 * alto * corpo.scale.y - giu, 0));
      return [
        { p: testa, r: 0.2 * k },
        { p: piedi.add(new THREE.Vector3(0, 0.66 * alto * corpo.scale.y - giu, 0)), r: 0.27 * k },
      ];
    },
    testaMondo(v = new THREE.Vector3()) {
      return v.copy(attore.punti()[0].p);
    },
    aggiorna(dt) {
      if (mixer) mixer.update(dt);
      // gli oggetti in mano restano dritti e a grandezza vera, qualunque sia l'osso
      radice.getWorldQuaternion(q2);
      for (const lato of ["dx", "sx"]) {
        const osso = ossa[lato];
        if (!osso) continue;
        osso.getWorldQuaternion(q1);
        prese[lato].quaternion.copy(q1.invert()).multiply(q2);
        osso.getWorldScale(v1);
        prese[lato].scale.set(1 / (v1.x || 1), 1 / (v1.y || 1), 1 / (v1.z || 1));
      }
    },
    ferma() {
      if (passo) passo.kill();
      if (mixer) mixer.stopAllAction();
    },
  };
  return attore;
}
