// Attori e modelli: lo strato che rende intercambiabili i personaggi disegnati in
// codice (pupazzo.js) e i modelli esterni .glb elencati in modelli.js.
// Le scene parlano solo con l'attore: fai("schiva"), cammina(true), espressione("ghigno")...
// Come l'attore lo esegue (giunti, clip, o un ripiego semplice) lo decide questo file.

import { THREE, gruppo, vesti } from "./tre.js";
import { creaPersonaggio, oggetti as oggettiInCodice } from "./pupazzo.js";
import { MODELLI } from "./modelli.js";
import { ridotto } from "./util.js";

const PI = Math.PI;

/* ---------- Caricamento dei file .glb ---------- */

const caricati = new Map(); // "gruppo/nome" -> { scena, clip, voce }
let clona = (o) => o.clone(true);
let promessa = null;
const inArrivo = new Map(); // "gruppo/nome" -> promessa di quel solo modello

const arrivi = new Map(); // "gruppo/nome" -> [byte arrivati, byte totali]
const pesi = new Map(); // "gruppo/nome" -> byte, chiesti subito al server per sapere da principio quanto c'è da scaricare

// Sul telefono le copie leggere di modelli/telefono/ (le fa strumenti/alleggerisci.py): stesse mesh, scheletri e
// animazioni, texture più piccole. Con gli originali le texture decodificate superano il gigabyte e Safari su
// iPhone chiude la pagina ("Si è verificato ripetutamente un errore"). Per le prove: ?leggeri=1 oppure ?leggeri=0.
const LEGGERI = (() => {
  const q = new URLSearchParams(location.search).get("leggeri");
  if (q !== null) return q !== "0";
  return matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 1;
})();

/** Quanto è arrivato dei modelli: { arrivati, totale } in byte, `finito` quando sono tutti pronti o persi. */
export function avanzamento() {
  let arrivati = 0;
  let totale = 0;
  for (const [chiave, peso] of pesi) {
    // finché non si sa quanto pesa ogni file la percentuale salterebbe avanti e indietro
    if (peso === undefined) return { arrivati: 0, totale: 0, finito: finiti };
    const [a, t] = arrivi.get(chiave) || [0, 0];
    arrivati += a;
    totale += Math.max(a, t, peso);
  }
  return { arrivati, totale, finito: finiti };
}
let finiti = false;

// Prima il festeggiato e quel che serve al suo ritratto: da solo è metà dei byte e lo si vede già nel dossier.
// Gli altri partono dopo, mentre si legge: la banda del telefono non si divide e lui arriva in metà del tempo.
const PRIMA = new Set(["personaggi/bersaglio", "oggetti/occhiali", "oggetti/spritz"]);

/**
 * Carica un file e si arrende solo se per `secondi` non arriva più niente. Non dopo un tempo fisso: sul telefono
 * i modelli arrivano tutti insieme e ci mettono anche un minuto, ma finché i dati scorrono vale la pena aspettarli.
 */
function finchéArriva(loader, url, secondi, chiave) {
  return new Promise((ok, no) => {
    let timer = 0;
    const arma = () => {
      clearTimeout(timer);
      timer = setTimeout(() => no(new Error(`nessun dato da ${secondi} secondi`)), secondi * 1000);
    };
    arma();
    arrivi.set(chiave, [0, 0]);
    loader
      .loadAsync(url, (e) => {
        arrivi.set(chiave, [e.loaded, e.lengthComputable ? e.total : 0]);
        arma();
      })
      .then(ok, no)
      .finally(() => clearTimeout(timer));
  });
}

const voceDi = (gruppoNome, nome) => {
  const v = MODELLI[gruppoNome] && MODELLI[gruppoNome][nome];
  if (!v) return null;
  return typeof v === "string" ? { file: v } : v.file ? v : null;
};

// Per le prove: index.html?senza=signora,calvo salta quei modelli e mostra le versioni disegnate in codice.
const saltati = new Set((new URLSearchParams(location.search).get("senza") || "").split(",").filter(Boolean));

/** Carica tutti i modelli elencati in modelli.js. Non fallisce mai: chi manca resta disegnato in codice. */
export function caricaModelli() {
  if (promessa) return promessa;
  const lista = [];
  for (const g of ["personaggi", "oggetti", "scena"]) {
    for (const nome of Object.keys(MODELLI[g] || {})) {
      const voce = voceDi(g, nome);
      if (voce && !saltati.has(nome)) lista.push([`${g}/${nome}`, voce, g]);
    }
  }
  if (!lista.length) {
    finiti = true;
    return (promessa = Promise.resolve(caricati));
  }
  const lettore = Promise.all([import("../vendor/GLTFLoader.js"), import("../vendor/SkeletonUtils.js")]).then(([{ GLTFLoader }, utili]) => {
    clona = utili.clone;
    return new GLTFLoader();
  });
  const base = new URL(MODELLI.cartella || "modelli/", document.baseURI).href;
  const baseTelefono = new URL("telefono/", base).href;
  // quale file scaricare e quanto pesa: sul telefono la copia leggera, se c'è; altrimenti l'originale
  const dove = new Map();
  for (const [chiave, voce] of lista) {
    pesi.set(chiave, undefined);
    const prove = [...(LEGGERI ? [new URL(voce.file, baseTelefono).href] : []), new URL(voce.file, base).href];
    dove.set(
      chiave,
      (async () => {
        for (const url of prove) {
          try {
            const r = await fetch(url, { method: "HEAD" });
            if (!r.ok) continue;
            pesi.set(chiave, Number(r.headers.get("content-length")) || 0);
            return url;
          } catch {
            /* senza rete si prova comunque a scaricarlo: l'errore vero arriva dopo */
          }
        }
        pesi.set(chiave, 0);
        return prove[prove.length - 1];
      })(),
    );
  }
  const avvia = ([chiave, voce, g]) =>
    Promise.all([lettore, dove.get(chiave)])
      .then(([loader, url]) => leggi(loader, url, voce, g, chiave))
      .then((modello) => void caricati.set(chiave, modello))
      .catch((e) => console.warn(`Modello "${voce.file}" non caricato, resta la versione in codice.`, e));
  const primi = lista.filter(([c]) => PRIMA.has(c));
  for (const x of primi) inArrivo.set(x[0], avvia(x));
  const tocca = Promise.all(primi.map(([c]) => inArrivo.get(c)));
  for (const x of lista) if (!PRIMA.has(x[0])) inArrivo.set(x[0], tocca.then(() => avvia(x)));
  promessa = Promise.all(inArrivo.values()).then(() => {
    finiti = true;
    return caricati;
  });
  return promessa;
}

/**
 * Aspetta solo i modelli indicati ("personaggi/bersaglio", "oggetti/spritz"), senza attendere gli altri:
 * il ritratto del dossier non deve restare fermo dietro a un modello pesante che non lo riguarda.
 */
export function modelliPronti(...chiavi) {
  caricaModelli();
  return Promise.all(chiavi.map((c) => inArrivo.get(c)));
}

/** Legge un .glb e lo prepara come lo vuole il gioco: via luci e camere, toni netti, contorno. */
async function leggi(loader, url, voce, gruppoNome, chiave = url) {
  // `attesa` (secondi) nella voce: quanto aspettare se il file smette di arrivare, compresa la lettura finale
  const gltf = await finchéArriva(loader, url, voce.attesa || 20, chiave);
  // luci e camere del programma 3D non servono: la scena ha le sue
  const via = [];
  gltf.scene.traverse((n) => (n.isLight || n.isCamera) && via.push(n));
  for (const n of via) n.removeFromParent();
  // i personaggi hanno il bordo anche se il file ha spigoli vivi; la scenografia intera no
  vesti(gltf.scene, { stile: voce.stile, contorno: voce.contorno ?? gruppoNome !== "scena" });
  return { scena: gltf.scene, clip: gltf.animations || [], voce };
}

/* Per gli strumenti di lavoro (strumenti/provino.html): provare un file senza toccare modelli.js. */

/** Mette un .glb al posto di una voce. `url` può essere un blob. Se il file non si legge, lancia l'errore. */
export async function provaModello(gruppoNome, nome, voce, url) {
  const [{ GLTFLoader }, utili] = await Promise.all([import("../vendor/GLTFLoader.js"), import("../vendor/SkeletonUtils.js")]);
  clona = utili.clone;
  const dati = await leggi(new GLTFLoader(), url, voce, gruppoNome);
  caricati.set(`${gruppoNome}/${nome}`, dati);
  return dati;
}

/** Toglie il modello di una voce: torna la versione disegnata in codice. */
export function togliModello(gruppoNome, nome) {
  caricati.delete(`${gruppoNome}/${nome}`);
}

const scatola = new THREE.Box3();
const misura = new THREE.Vector3();

/** Una copia del modello, scalata e girata come dice la sua voce. `aTerra` lo appoggia con i piedi a y = 0. */
function copia(chiave, aTerra = false) {
  const c = caricati.get(chiave);
  if (!c) return null;
  const { voce } = c;
  const modello = clona(c.scena);
  // il bordo segue gli stessi morph della mesh che contorna
  modello.traverse((n) => {
    if (!n.userData.contorno || !n.parent) return;
    if (n.parent.morphTargetInfluences) n.morphTargetInfluences = n.parent.morphTargetInfluences;
    // e usa lo stesso scheletro, non una copia
    if (n.isSkinnedMesh && n.parent.isSkinnedMesh) n.bind(n.parent.skeleton, n.parent.bindMatrix);
  });
  const involucro = gruppo({}, modello);
  modello.updateMatrixWorld(true);
  scatola.setFromObject(modello);
  scatola.getSize(misura);
  let scala = voce.scala || 1;
  if (voce.altezza && misura.y > 0) {
    scala *= voce.altezza / misura.y;
    // solo i personaggi vengono appoggiati a terra; l'origine in x e z resta quella del file
    if (aTerra) modello.position.y -= scatola.min.y;
  }
  involucro.scale.setScalar(scala);
  involucro.rotation.y = voce.giraY || 0;
  if (voce.alzaY) involucro.position.y = voce.alzaY;
  involucro.userData.altezza = misura.y * scala;
  involucro.userData.misuraFile = misura.toArray();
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

// GLTFLoader ripulisce i nomi ("mixamorig:Head" diventa "mixamorigHead"): quello vero resta in userData.name.
const nomeVero = (n) => (n.userData && n.userData.name) || n.name;
// "mixamorigRightHand" -> "mixamorig_Right_Hand": così le parole si riconoscono anche in camelCase
const aParole = (nome) => nome.replace(/([a-z0-9])([A-Z])/g, "$1_$2");
const pulito = (nome) => nome.replace(/\s/g, "_").replace(/[[\].:/]/g, "");

const OSSA = {
  testa: /(^|[^a-z])(head([._-]?[xm])?|testa)$/i,
  manoDx: /(^|[^a-z])(right[._ -]?hand|r[._ -]?hand|hand[._ -]?r|wrist[._ -]?r|palm\d?[._ -]?r|mano[._ -]?dx)$/i,
  manoSx: /(^|[^a-z])(left[._ -]?hand|l[._ -]?hand|hand[._ -]?l|wrist[._ -]?l|palm\d?[._ -]?l|mano[._ -]?sx)$/i,
};
// ossa di servizio dei rig (IK, meccanismi): non sono quelle che muovono la mesh
const DI_SERVIZIO = /^(ik|mch|org)[-_.]/i;

function trovaOsso(modello, nome, voce) {
  const voluto = voce.ossa && voce.ossa[nome];
  let trovato = null;
  modello.traverse((n) => {
    if (trovato) return;
    const vero = nomeVero(n);
    if (voluto) {
      if (n.name === voluto || vero === voluto || n.name === pulito(voluto)) trovato = n;
    } else if (n.isBone && !DI_SERVIZIO.test(vero) && OSSA[nome].test(aParole(vero))) trovato = n;
  });
  if (voluto && !trovato) console.warn(`Osso "${voluto}" non trovato in "${voce.file}".`);
  return trovato;
}

// Per ogni azione: le parole che la indicano (in ordine di preferenza) e quelle che la escludono.
const CLIP = {
  fermo: { si: [/idle|fermo|attesa/i], no: /crouch|walk|run|jog|aim|sit|melee|block|jump|combat|sword|gun|rifle|pistol|attack|[12]h/i },
  schiva: { si: [/crouch|duck|schiva/i, /dodge/i], no: /idle|walk|loop|stand|to[\s_-]?stand/i },
  rialzati: { si: [/stand(ing)?[\s_-]?up|get[\s_-]?up|to[\s_-]?stand|rise|rialza/i], no: /sit|chair/i },
  // esce di scena a 3 metri al secondo: una corsetta rende meglio di una camminata
  cammina: { si: [/jog|run|corsa|corre/i, /walk|cammina/i], no: /crouch|back|strafe|left|right|turn|jump|start|stop/i },
  punta: { si: [/aim|punta/i, /point|shoot/i], no: /disappoint|idle|walk|run/i },
  spavento: { si: [/scare|fear|spavento|surpris/i, /jump/i], no: /idle|walk|run|long/i },
};

/** La clip per un'azione: il nome scritto nella voce, oppure la più adatta tra quelle del file. */
function trovaClip(clipDelFile, azione, voce) {
  const voluto = voce.clip && voce.clip[azione];
  if (voluto) {
    const c = clipDelFile.find((x) => x.name === voluto);
    if (!c) console.warn(`Clip "${voluto}" non trovata in "${voce.file}". Ci sono: ${clipDelFile.map((x) => x.name).join(", ")}`);
    return c || null;
  }
  const { si, no } = CLIP[azione];
  for (const parola of si) {
    const adatte = clipDelFile.filter((c) => parola.test(c.name) && !no.test(c.name));
    // tra più candidate vince il nome più corto: è quello più vicino alla parola nuda
    if (adatte.length) return adatte.sort((x, y) => x.name.length - y.name.length)[0];
  }
  return null;
}

const MORPH = {
  sorriso: /smile|happy|joy|fun|sorriso/i,
  sorpreso: /surpris|sorpres/i,
  aggrottato: /angry|brow_?down|aggrott/i,
  ghigno: /smirk|ghigno|angry|brow_?down/i,
  beato: /blink|close|beato|sleep/i,
};

/** Per una mesh con i morph: quali indici accendere per ogni espressione (anche più di uno, es. sinistra e destra). */
function mappaMorph(n, voce) {
  const mappa = {};
  const nomi = Object.keys(n.morphTargetDictionary);
  for (const espr of Object.keys(MORPH)) {
    const voluto = voce.morph && voce.morph[espr];
    const scelti = voluto != null ? [].concat(voluto) : nomi.filter((m) => MORPH[espr].test(m));
    mappa[espr] = scelti.map((m) => n.morphTargetDictionary[m]).filter((i) => i != null);
  }
  return mappa;
}

/* ---------- L'attore ---------- */

const v1 = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const pPolso = new THREE.Vector3();
const pIndice = new THREE.Vector3();
const pMedio = new THREE.Vector3();
const pMignolo = new THREE.Vector3();
const SU = new THREE.Vector3(0, 1, 0);
const GIU = new THREE.Vector3(0, -1, 0);
const UNO = new THREE.Vector3(1, 1, 1);
const m1 = new THREE.Matrix4();
const m2 = new THREE.Matrix4();

/**
 * Crea un attore. `opzioni` sono quelle di creaPersonaggio (aspetto e posa): servono
 * alla versione in codice; con un modello esterno contano solo `seduto` e la posizione.
 *
 * Ogni attore ha: nome, tipo ("codice" | "modello"), radice (ai piedi: posizione e
 * rotazione le decide la scena), corpo (movimenti interni), e i metodi
 * fai(azione), cammina(acceso), ciclo(), espressione(nome), sguardo(x, y),
 * impugna(lato, oggetto, { segueBraccio }), punti(), testaMondo(v), sguardoMondo(v), aggiorna(dt), ferma().
 */
/** Dove guarda la faccia (l'asse +Z di `nodo`), in piano e lungo 1. */
function orizzontale(nodo, v) {
  nodo.updateWorldMatrix(true, false);
  v.set(0, 0, 1).transformDirection(nodo.matrixWorld).setY(0);
  return v.lengthSq() > 1e-6 ? v.normalize() : v.set(0, 0, 1);
}

export function creaAttore(nome, opzioni = {}, cicloInCodice = null) {
  const modello = copia(`personaggi/${nome}`, true);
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
    sguardoMondo(v = new THREE.Vector3()) {
      return orizzontale(p.cranio, v);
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
  if (mixer) {
    for (const azione of Object.keys(CLIP)) {
      const clip = trovaClip(clipDelFile, azione, voce);
      if (clip) azioniClip[azione] = mixer.clipAction(clip);
    }
  }
  let inCorso = null;
  /** Suona una clip. `entro`: se è più lunga di così, viene accelerata per stare nei tempi del copione. */
  function suona(chiave, { ciclo = false, sfuma = 0.12, entro: massimo = 0 } = {}) {
    const a = azioniClip[chiave];
    if (!a) return null;
    a.reset();
    a.setLoop(ciclo ? THREE.LoopRepeat : THREE.LoopOnce, ciclo ? Infinity : 1);
    a.clampWhenFinished = !ciclo;
    a.setEffectiveTimeScale(massimo ? Math.max(1, a.getClip().duration / massimo) : 1);
    if (inCorso && inCorso !== a) a.crossFadeFrom(inCorso, sfuma, false);
    a.play();
    inCorso = a;
    return a;
  }
  /** Torna all'attesa; se il file non ha una clip `fermo`, spegne piano quella in corso. */
  function tornaFermo(sfuma = 0.25) {
    if (suona("fermo", { ciclo: true, sfuma })) return;
    if (inCorso) inCorso.fadeOut(sfuma);
    inCorso = null;
  }
  if (mixer) {
    // parte subito dalla posa d'attesa (non dalla T-pose), ognuno sfasato dagli altri
    const fermo = suona("fermo", { ciclo: true, sfuma: 0 });
    if (fermo) fermo.time = Math.random() * fermo.getClip().duration;
    mixer.update(0);
    // finito un sussulto o il rialzarsi, si torna all'attesa
    mixer.addEventListener("finished", (e) => {
      if (e.action === inCorso && (e.action === azioniClip.spavento || e.action === azioniClip.rialzati)) tornaFermo();
    });
  }

  // ossa utili
  const ossa = {
    testa: trovaOsso(modello, "testa", voce),
    dx: trovaOsso(modello, "manoDx", voce),
    sx: trovaOsso(modello, "manoSx", voce),
  };
  // occhiali: `occhiali: true` nella voce, oppure { y, z, scala } per regolarli (metri, assi della testa: y in su, z in avanti)
  let occhiali = null;
  if (voce.occhiali && ossa.testa) {
    const o = voce.occhiali === true ? {} : voce.occhiali;
    occhiali = oggetto("occhiali", () => oggettiInCodice.occhiali());
    occhiali.userData.dove = new THREE.Vector3(0, o.y ?? 0.088, o.z ?? 0.126);
    occhiali.userData.scala = o.scala ?? 1;
    ossa.testa.add(occhiali);
  }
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
  // con le dita (Mixamo e simili) l'oggetto sta fra polso e nocche e segue la mano: il suo asse va dal mignolo
  // all'indice, come un bicchiere stretto nel pugno. Senza dita resta dritto sul polso.
  const dito = (lato, quale) => {
    const re = new RegExp(`${lato === "dx" ? "right" : "left"}[._ -]?hand[._ -]?${quale}[._ -]?1$`, "i");
    let trovato = null;
    modello.traverse((n) => !trovato && n.isBone && re.test(aParole(nomeVero(n))) && (trovato = n));
    return trovato;
  };
  const nocche = {};
  for (const lato of ["dx", "sx"]) {
    const d = { indice: dito(lato, "index"), medio: dito(lato, "middle"), mignolo: dito(lato, "pinky") };
    if (ossa[lato] && d.indice && d.medio && d.mignolo) nocche[lato] = d;
  }
  // l'osso della mano sta al polso: `presa: { dx: [x, y, z] }` (metri, assi del personaggio) sposta l'oggetto nel palmo
  const scarto = { dx: new THREE.Vector3(), sx: new THREE.Vector3() };
  for (const lato of ["dx", "sx"]) if (voce.presa && voce.presa[lato]) scarto[lato].fromArray(voce.presa[lato]);

  // morph per le espressioni: la ricerca dei nomi si fa una volta sola
  const facce = [];
  modello.traverse((n) => {
    if (!n.isMesh || n.userData.contorno || !n.morphTargetDictionary) return;
    const mappa = mappaMorph(n, voce);
    facce.push({ n, mappa, usati: [...new Set(Object.values(mappa).flat())] });
  });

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
    clipTrovate: Object.fromEntries(Object.entries(azioniClip).map(([azione, a]) => [azione, a.getClip().name])),
    /** Che cosa il gioco ha riconosciuto nel file: lo legge il provino dei modelli. */
    diagnosi: {
      clip: clipDelFile.map((c) => ({ nome: c.name, durata: c.duration })),
      ossa: Object.fromEntries(Object.entries({ testa: ossa.testa, manoDx: ossa.dx, manoSx: ossa.sx }).map(([k, o]) => [k, o ? nomeVero(o) : null])),
      morph: facce.map(({ n, mappa }) => {
        const nomi = Object.keys(n.morphTargetDictionary);
        return { mesh: n.name, nomi, espressioni: Object.fromEntries(Object.entries(mappa).map(([e, indici]) => [e, indici.map((i) => nomi.find((m) => n.morphTargetDictionary[m] === i))])) };
      }),
    },
    espressione(espr) {
      for (const { n, mappa, usati } of facce) {
        const accesi = mappa[espr] || [];
        for (const i of usati) gsap.to(n.morphTargetInfluences, { [i]: accesi.includes(i) ? 1 : 0, duration: 0.15, overwrite: "auto" });
      }
    },
    sguardo() {},
    impugna(lato, cosa) {
      const presa = prese[lato];
      while (presa.children.length) presa.remove(presa.children[0]);
      if (cosa) {
        // con le dita il bicchiere si stringe per lo stelo: `presaY` è l'altezza dello stelo sopra la base
        if (nocche[lato] && cosa.userData.presaY) cosa.position.y = -cosa.userData.presaY;
        presa.add(cosa);
      }
      return cosa;
    },
    fai(azione, durata) {
      const tl = gsap.timeline();
      if (azione === "schiva") {
        const a = suona("schiva", { entro: 0.25, sfuma: 0.05 });
        if (!a) tl.to(corpo.scale, { y: 0.55, x: 1.12, z: 1.12, duration: durata || 0.09, ease: "power3.out" }, 0);
      } else if (azione === "rialzati") {
        if (!suona("rialzati", { entro: 0.6 })) tornaFermo(0.3);
        tl.to(corpo.scale, { y: 1, x: 1, z: 1, duration: durata || 0.4, ease: "back.out(1.6)" }, 0);
      } else if (azione === "punta") {
        suona("punta", { entro: 0.5 });
        // la bottiglia punta in avanti anche senza una clip
        // senza dita la mano non si gira: è la bottiglia a puntare. Con le dita la punta la clip.
        for (const [lato, presa] of Object.entries(prese)) if (!nocche[lato]) for (const c of presa.children) tl.to(c.rotation, { x: -PI / 2, duration: durata || 0.28, ease: "back.out(2)" }, 0);
        if (!ossa.dx) tl.to(prese.dx.position, { y: 1.3 * k, z: 0.34 * k, duration: durata || 0.28 }, 0);
      } else if (azione === "spavento") {
        if (!suona("spavento", { entro: 0.8 })) tl.to(corpo.position, { y: baseY + 0.12 * k, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
      }
      return tl;
    },
    cammina(acceso) {
      if (passo) passo.kill();
      passo = null;
      if (azioniClip.cammina) {
        if (acceso) suona("cammina", { ciclo: true });
        else tornaFermo(0.15);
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
    ciclo() {},
    fermaCiclo() {},
    punti() {
      radice.getWorldPosition(v1);
      const piedi = v1.clone();
      // chi è seduto lo è già nel file: `alto` è la sua altezza da seduto. Conta solo di quanto è spostato il corpo (sedutoY, saltelli)
      const su = corpo.position.y;
      let testa;
      if (voce.testaY != null) testa = piedi.clone().add(new THREE.Vector3(0, voce.testaY * corpo.scale.y + su, 0));
      else if (ossa.testa) testa = ossa.testa.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.05 * alto, 0));
      else testa = piedi.clone().add(new THREE.Vector3(0, 0.92 * alto * corpo.scale.y + su, 0));
      // il petto sta a tre quarti della strada tra i piedi e la testa: così segue anche chi si accovaccia con una clip
      const petto = piedi.clone().lerp(testa, 0.74);
      petto.x = (piedi.x + testa.x) / 2;
      petto.z = (piedi.z + testa.z) / 2;
      return [
        { p: testa, r: 0.2 * k },
        { p: petto, r: 0.27 * k },
      ];
    },
    testaMondo(v = new THREE.Vector3()) {
      return v.copy(attore.punti()[0].p);
    },
    sguardoMondo(v = new THREE.Vector3()) {
      return orizzontale(ossa.testa || corpo, v);
    },
    aggiorna(dt) {
      // con "riduci movimento" l'attesa resta ferma; le azioni del copione no
      if (mixer && !(ridotto() && inCorso && inCorso === azioniClip.fermo)) mixer.update(dt);
      // gli occhiali a grandezza vera, qualunque sia la scala dell'osso della testa
      if (occhiali) {
        ossa.testa.getWorldScale(v1);
        const k = occhiali.userData.scala;
        occhiali.scale.set(k / (v1.x || 1), k / (v1.y || 1), k / (v1.z || 1));
        occhiali.position.copy(occhiali.userData.dove).divide(v1);
      }
      // gli oggetti in mano restano a grandezza vera, qualunque sia l'osso
      radice.getWorldQuaternion(q2);
      for (const lato of ["dx", "sx"]) {
        const osso = ossa[lato];
        if (!osso) continue;
        const d = nocche[lato];
        if (d) {
          // nel pugno: fra il polso e le nocche, più vicino alle nocche; asse dal mignolo all'indice
          osso.getWorldPosition(pPolso);
          d.indice.getWorldPosition(pIndice);
          d.medio.getWorldPosition(pMedio);
          d.mignolo.getWorldPosition(pMignolo);
          // la bottiglia (asse "dita") continua la direzione delle dita; i bicchieri stanno dritti nel pugno
          const lungoDita = prese[lato].children.some((c) => c.userData.asse === "dita");
          if (lungoDita) q1.setFromUnitVectors(GIU, v1.subVectors(pMedio, pPolso).normalize());
          // un bicchiere si tiene dritto per non versarlo: segue la mano solo per un quarto dell'inclinazione
          else q1.setFromUnitVectors(SU, pIndice.sub(pMignolo).normalize().lerp(SU, 0.75).normalize());
          pPolso.lerp(pMedio, 0.8).add(v1.copy(scarto[lato]).applyQuaternion(q2));
          m1.compose(pPolso, q1, UNO);
          m2.copy(osso.matrixWorld).invert().multiply(m1);
          m2.decompose(prese[lato].position, prese[lato].quaternion, prese[lato].scale);
          continue;
        }
        osso.getWorldQuaternion(q1);
        prese[lato].quaternion.copy(q1.invert()).multiply(q2);
        osso.getWorldScale(v1);
        prese[lato].scale.set(1 / (v1.x || 1), 1 / (v1.y || 1), 1 / (v1.z || 1));
        prese[lato].position.copy(scarto[lato]).applyQuaternion(prese[lato].quaternion).multiply(prese[lato].scale);
      }
    },
    ferma() {
      if (passo) passo.kill();
      if (mixer) mixer.stopAllAction();
    },
  };
  return attore;
}
