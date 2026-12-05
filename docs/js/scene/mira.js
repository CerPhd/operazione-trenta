// Scena 3: prendi la mira. Due modi con lo stesso motore:
//   "tetto"     -> cannocchiale del fucile, da lontano
//   "cameriere" -> in prima persona alla festa, col vassoio in mano
// Poi lo sparo: lui si china, scoppia il palloncino, ti vede, sparisce,
// ricompare davanti a te ("Cercavi me?") e arriva il colpo: il tappo dello spumante.

import { THREE, ottieniRenderer, dimensiona, liberaTele, pezzo, geo, piatto, toon, gruppo } from "../tre.js";
import { creaMondo, vassoioInMano } from "../mondo.js";
import { caricaModelli, modelloStatico } from "../attori.js";
import { oggetti } from "../pupazzo.js";
import { h, svg, creaScena, scrivi, tremolio, lampo, fermo, ridotto, limita } from "../util.js";
import { suoni } from "../audio.js";

const PI = Math.PI;

// quanto è lontano il festeggiato nel primo piano finale: abbastanza da vedere lo spumante e il colpo
const DISTANZA_PRIMO_PIANO = 2.0;

const MODI = {
  tetto: {
    fov: 4.2,
    velocita: 0.085, // radianti al secondo con la leva a fondo
    yaw: [-0.235, 0.2],
    pitch: [-0.232, -0.105],
    ondeggio: 0.0011,
    testo: "Tetto di fronte, 55 metri. Trova il bersaglio: {segni}.",
  },
  cameriere: {
    fov: 52,
    fovLente: 17, // il mirino ottico della pistola
    velocita: 0.95,
    passo: 2.0, // metri al secondo camminando
    giro: 1.7, // radianti al secondo girandosi
    yaw: null, // ci si gira liberamente
    pitch: [-0.32, 0.32],
    ondeggio: 0.006,
    testo: "Sei dentro. Nessuno guarda i camerieri. Avvicinati al bersaglio, poi prendi la pistola.",
  },
};

/** Da chiamare prima di montare: vero se il 3D è disponibile. */
export async function prepara() {
  if (!ottieniRenderer()) return false;
  // i modelli arrivano finché ci sono dati; con una connessione lentissima, dopo un minuto e mezzo si gioca con quelli arrivati
  await Promise.race([caricaModelli(), new Promise((ok) => setTimeout(ok, 90000))]);
  if (document.fonts && document.fonts.load) await document.fonts.load('400 40px "Gloock"').catch(() => {});
  return true;
}

const RETICOLO_FUCILE = (() => {
  let tacche = "";
  for (let i = 1; i <= 7; i++) {
    const d = 14 + i * 9;
    const l = i % 2 ? 2.2 : 3.6;
    tacche += `<path d="M${100 - d} ${100 - l}v${l * 2}M${100 + d} ${100 - l}v${l * 2}M${100 - l} ${100 - d}h${l * 2}M${100 - l} ${100 + d}h${l * 2}"/>`;
  }
  // di notte le linee sono chiare: sotto hanno un filo scuro, per restare leggibili anche sulla facciata illuminata
  const linee = `<path d="M22 100H90M110 100H178M100 22V90M100 110V178"/>${tacche}<circle cx="100" cy="100" r="10"/>`;
  return `<g fill="none" stroke="#05080f" stroke-opacity="0.6" stroke-linecap="round" stroke-width="1.7">${linee}</g>
  <g fill="none" stroke="currentColor" stroke-linecap="round">
    <g stroke-width="0.7">${linee}</g>
    <g stroke-width="3.2"><path d="M0 100H22M178 100H200M100 178V200"/></g>
  </g><circle class="reticolo__punto" cx="100" cy="100" r="1.5" fill="currentColor"/>`;
})();

const RETICOLO_MANO = `<g fill="none" stroke-linecap="round">
  <g stroke="#08080a" stroke-width="5"><path d="M30 8V20M30 40V52M8 30H20M40 30H52"/></g>
  <g stroke="currentColor" stroke-width="2.4"><path d="M30 8V20M30 40V52M8 30H20M40 30H52"/></g>
  </g><circle cx="30" cy="30" r="2.6" fill="currentColor" stroke="#08080a" stroke-width="1.2"/>`;

const CREPA = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="#08080a" stroke-width="1.5" opacity="0.6"><path d="M50 52L38 30L41 12M50 52L70 36L92 30M50 52L74 66L80 90M50 52L34 70L12 76M50 52L22 44L4 30M50 52L56 22L70 4M50 52L52 78L42 98M38 30L24 22M70 36L76 16M74 66L96 62M34 70L30 92M30 41L18 54L20 66M58 30L78 26M62 62L58 82L70 96"/></g>
  <g stroke="#ffffff" stroke-width="0.55"><path d="M50 52L38 30L41 12M50 52L70 36L92 30M50 52L74 66L80 90M50 52L34 70L12 76M50 52L22 44L4 30M50 52L56 22L70 4M50 52L52 78L42 98M38 30L24 22M70 36L76 16M74 66L96 62M34 70L30 92M30 41L18 54L20 66M58 30L78 26M62 62L58 82L70 96"/></g>
  </g><circle cx="50" cy="52" r="2.2" fill="#ffffff" stroke="#08080a" stroke-width="0.7"/>`;

function creaBottiglia() {
  const esterna = modelloStatico("bottiglia");
  if (!esterna) return oggetti.bottiglia();
  // il modello è in piedi con l'origine alla base: lo giro lungo l'avambraccio
  const g = gruppo({}, gruppo({ r: [PI, 0, 0], p: [0, 0.06, 0] }, esterna));
  let tappo = null;
  esterna.traverse((n) => !tappo && /tappo|cork/i.test(n.name) && (tappo = n));
  if (!tappo) {
    tappo = pezzo(geo.cilindro(0.015, 0.013, 0.035, 10), toon("#c99b66"), { p: [0, (esterna.userData.altezza || 0.33) / (esterna.scale.y || 1), 0] });
    esterna.add(tappo);
  }
  g.userData.tappo = tappo;
  return g;
}

export function monta(palco, { CONFIG, vai, dati }) {
  const modo = dati.modo === "cameriere" ? "cameriere" : "tetto";
  const M = MODI[modo];
  const r = ottieniRenderer();
  const tela3d = r.domElement;

  /* ---------- Interfaccia ---------- */
  const lente = h("div", { class: "lente" }, tela3d);
  const reticolo = svg("0 0 200 200", RETICOLO_FUCILE, { class: "reticolo reticolo--fucile" });
  const reticoloMano = modo === "cameriere" && svg("0 0 60 60", RETICOLO_MANO, { class: "reticolo reticolo--mano" });
  const etichetta = h("p", { class: "etichetta", hidden: true });
  const freccia = h("div", { class: "freccia", hidden: true, "aria-hidden": "true" }, svg("0 0 24 24", `<path d="M12 2l8 11h-5v9H9v-9H4z" fill="currentColor" stroke="#08080a" stroke-width="1.4" stroke-linejoin="round"/>`));
  const esito = h("p", { class: "esito", hidden: true });
  const vista = h("div", { class: "vista" }, lente, reticolo, reticoloMano, freccia, etichetta, esito);
  const didascalia = h("p", { class: "didascalia", "aria-live": "polite" });
  const pomo = h("div", { class: "leva__pomo" });
  const leva = h("div", { class: "leva", role: "group", "aria-label": "Leva per muovere il mirino. Con la tastiera: frecce, e Invio per sparare" }, pomo);
  const spara = h("button", { class: "spara", type: "button", hidden: true }, "Spara");
  const arma = h("button", { class: "arma", type: "button", hidden: modo === "tetto" }, "Pistola");
  const salta = h("button", { class: "salta", type: "button", hidden: true }, "Salta");
  const fumetto = h("p", { class: "fumetto", hidden: true }, "Cercavi me?");
  const bang = h("p", { class: "bang", hidden: true, "aria-hidden": "true" }, "BANG");
  const crepa = h("div", { class: "crepa", hidden: true, "aria-hidden": "true" }, svg("0 0 100 100", CREPA, { preserveAspectRatio: "xMidYMid slice" }));
  const nero = h("div", { class: "nero" });
  const root = h("section", { class: `scena scena--mira mira--${modo} ${modo === "tetto" ? "mira--lente" : "mira--piena"}` }, vista, didascalia, leva, arma, spara, salta, fumetto, crepa, bang, nero);
  palco.append(root);
  const s = creaScena(root);

  /* ---------- Mondo e camera ---------- */
  const mondo = creaMondo(CONFIG);
  // l'indizio dipende da chi c'è: il modello del festeggiato (smoking) o, se non si è caricato, quello disegnato (coppola)
  const segni = mondo.bersaglio.tipo === "modello" ? "smoking e papillon" : "coppola e gilet";
  const { scena, bersaglio } = mondo;
  const cam = new THREE.PerspectiveCamera(M.fov, 1, 0.08, 400);
  cam.position.copy(modo === "tetto" ? mondo.occhioTetto : mondo.occhioCameriere);
  const occhio = cam.position; // dal tetto resta fermo; il cameriere cammina
  const altezzaOcchi = cam.position.y;
  scena.add(cam);
  mondo.frondeTetto.visible = modo === "tetto";
  let vassoio = null;
  if (modo === "cameriere") {
    vassoio = vassoioInMano();
    cam.add(vassoio);
  }
  mondo.avviaCicli();

  const angoli = (p) => {
    const d = new THREE.Vector3().copy(p).sub(occhio);
    return { yaw: Math.atan2(d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
  };
  const partenza = angoli(new THREE.Vector3(...mondo.inizio[modo]));
  const st = {
    fase: "mira", // "mira" | "regia" | "fine"
    yaw: partenza.yaw,
    pitch: partenza.pitch,
    vy: 0,
    vp: 0,
    vel: 0, // velocità di cammino
    passi: 0, // metri percorsi: fa dondolare la veduta
    lente: modo === "tetto", // si guarda dentro un mirino ottico
    cambio: false, // sta impugnando o riponendo la pistola
    levaX: 0,
    levaY: 0,
    rinculo: 0,
    tempo: 0,
    agganciato: null, // attore sotto il mirino
    daQuanto: 0,
    perso: 0,
    aiuto: 0, // 0 niente, 1 freccia, 2 anche la mano guidata
    primoPiano: false,
  };
  const tasti = new Set();
  const avanti = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  function misura() {
    const box = root.getBoundingClientRect();
    const W = Math.max(1, box.width);
    const H = Math.max(1, box.height);
    let w = W;
    let a = H;
    if (st.lente && !st.primoPiano) {
      const d = Math.round(Math.min(W * 0.86, H * 0.54));
      root.style.setProperty("--d", `${d}px`);
      w = a = d;
    }
    dimensiona(w, a, 2);
    cam.aspect = w / a;
    cam.fov = st.lente ? M.fovLente || M.fov : M.fov;
    if (st.primoPiano) {
      // inquadratura stretta sul viso: larga circa 70 cm a 1,2 m, qualunque sia lo schermo
      const v = 2 * Math.atan(0.35 / cam.aspect / 1.2);
      cam.fov = limita((v * 180) / PI, 30, 62);
    }
    cam.updateProjectionMatrix();
  }
  misura();
  s.su(window, "resize", misura);

  /* ---------- Comandi ---------- */
  // alcuni browser interni rifiutano la cattura del puntatore: si va avanti lo stesso
  const cattura = (el, id) => {
    try {
      el.setPointerCapture(id);
    } catch {
      /* niente */
    }
  };
  let puntatoreLeva = null;
  const muoviLeva = (e) => {
    const b = leva.getBoundingClientRect();
    const raggio = b.width / 2;
    let x = (e.clientX - b.left - raggio) / (raggio * 0.72);
    let y = (e.clientY - b.top - raggio) / (raggio * 0.72);
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    st.levaX = x;
    st.levaY = y;
    pomo.style.transform = `translate(${(x * raggio * 0.5).toFixed(1)}px, ${(y * raggio * 0.5).toFixed(1)}px)`;
  };
  const lasciaLeva = () => {
    puntatoreLeva = null;
    st.levaX = st.levaY = 0;
    pomo.style.transform = "";
  };
  s.su(leva, "pointerdown", (e) => {
    if (st.fase !== "mira") return;
    e.preventDefault();
    puntatoreLeva = e.pointerId;
    cattura(leva, e.pointerId);
    muoviLeva(e);
  });
  s.su(leva, "pointermove", (e) => e.pointerId === puntatoreLeva && muoviLeva(e));
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) s.su(leva, ev, (e) => e.pointerId === puntatoreLeva && lasciaLeva());

  // trascinare sulla vista sposta la mira direttamente
  let trascina = null;
  s.su(vista, "pointerdown", (e) => {
    if (st.fase !== "mira") return;
    trascina = { id: e.pointerId, x: e.clientX, y: e.clientY };
    cattura(vista, e.pointerId);
  });
  s.su(vista, "pointermove", (e) => {
    if (!trascina || e.pointerId !== trascina.id || st.fase !== "mira") return;
    const k = ((cam.fov * PI) / 180 / tela3d.clientHeight) * 1.15;
    st.yaw += (e.clientX - trascina.x) * k;
    st.pitch -= (e.clientY - trascina.y) * k;
    trascina.x = e.clientX;
    trascina.y = e.clientY;
  });
  for (const ev of ["pointerup", "pointercancel"]) s.su(vista, ev, () => (trascina = null));

  s.su(window, "keydown", (e) => {
    if (st.fase !== "mira") return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      tasti.add(e.key);
      e.preventDefault();
    } else if ((e.key === "Enter" || e.key === " ") && !spara.hidden) {
      e.preventDefault();
      fuoco();
    }
  });
  s.su(window, "keyup", (e) => tasti.delete(e.key));
  s.su(spara, "click", () => fuoco());
  s.su(salta, "click", () => {
    suoni.scatto();
    vai("invito");
  });

  /* ---------- Didascalie e aiuti ---------- */
  let scrittura = null;
  function dici(testo, cps = 34) {
    if (scrittura) scrittura.salta();
    scrittura = scrivi(didascalia, testo, { cps });
  }
  dici(M.testo.replace("{segni}", segni));
  gsap.from(vista, { autoAlpha: 0, duration: 0.4 });
  gsap.from([leva, didascalia], { autoAlpha: 0, y: 14, duration: 0.35, delay: 0.2 });

  // nessuno resta bloccato: dopo 15 s una freccia, dopo 35 s la mano viene guidata
  s.dopo(15, () => {
    if (st.fase !== "mira") return;
    st.aiuto = 1;
    salta.hidden = false;
    gsap.from(salta, { autoAlpha: 0, duration: 0.3 });
    dici(st.lente ? "Un aiuto: segui la freccia." : "Un aiuto: guarda dove indica la freccia e prendi la pistola.");
  });
  s.dopo(35, () => st.fase === "mira" && (st.aiuto = 2));

  function mostraSpara(si) {
    if (si === !spara.hidden) return;
    spara.hidden = !si;
    if (si) {
      suoni.aggancio();
      gsap.fromTo(spara, { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.22, ease: "back.out(2.4)" });
    }
  }

  /* ---------- Il mirino ---------- */
  function aggiornaMira(dt) {
    // mentre si impugna o si ripone la pistola non ci si muove
    const x = st.cambio ? 0 : st.levaX + (tasti.has("ArrowRight") ? 1 : 0) - (tasti.has("ArrowLeft") ? 1 : 0);
    const y = st.cambio ? 0 : st.levaY + (tasti.has("ArrowDown") ? 1 : 0) - (tasti.has("ArrowUp") ? 1 : 0);
    // la leva ha un po' di inerzia: il mirino pesa
    const k = 1 - Math.exp(-dt * 9);
    if (modo === "cameriere" && !st.lente) {
      // col vassoio in mano si cammina: la leva gira e fa avanzare
      st.vy += (x * M.giro - st.vy) * k;
      st.vp += (0 - st.vp) * k;
      st.vel += (-y * M.passo - st.vel) * k;
      cammina(dt);
    } else {
      const vel = M.velocita * (M.fovLente ? M.fovLente / M.fov : 1);
      st.vy += (x * vel - st.vy) * k;
      st.vp += (-y * vel - st.vp) * k;
      st.vel = 0;
    }
    st.yaw += st.vy * dt;
    st.pitch += st.vp * dt;

    const meta = angoli(bersaglio.punti()[0].p);
    if (st.aiuto === 2 && !trascina && Math.hypot(x, y) < 0.15) {
      st.yaw += (meta.yaw - st.yaw) * Math.min(1, dt * 0.7);
      st.pitch += (meta.pitch - st.pitch) * Math.min(1, dt * 0.7);
    }
    if (M.yaw) st.yaw = limita(st.yaw, M.yaw[0], M.yaw[1]);
    st.pitch = limita(st.pitch, M.pitch[0], M.pitch[1]);

    // chi c'è sotto il mirino?
    cam.getWorldDirection(avanti);
    let trovato = null;
    let migliore = Infinity;
    const prova = (attore, etichettaCivile) => {
      for (const punto of attore.punti()) {
        tmp.copy(punto.p).sub(occhio);
        const dist = tmp.length();
        const ang = Math.acos(limita(tmp.dot(avanti) / dist, -1, 1));
        const largo = Math.atan(punto.r / dist) * (st.agganciato === attore ? 1.5 : 1.1);
        const scarto = ang / largo;
        if (scarto < 1 && scarto < migliore - (etichettaCivile ? 0 : 0.35)) {
          migliore = scarto;
          trovato = { attore, etichettaCivile };
        }
      }
    };
    for (const c of mondo.civili) prova(c.attore, c.etichetta);
    prova(bersaglio, null);

    const prima = st.agganciato;
    st.agganciato = trovato ? trovato.attore : null;
    st.daQuanto = st.agganciato === prima ? st.daQuanto + dt : 0;
    const sulBersaglio = st.agganciato === bersaglio;
    st.perso = sulBersaglio ? 0 : st.perso + dt;
    root.classList.toggle("mira--bersaglio", sulBersaglio);
    root.classList.toggle("mira--civile", !!trovato && !sulBersaglio);
    if (trovato) {
      const testo = sulBersaglio ? "Bersaglio" : trovato.etichettaCivile;
      if (etichetta.textContent !== testo) etichetta.textContent = testo;
    }
    // durante il gesto con la pistola il mirino e l'etichetta si fanno da parte
    etichetta.hidden = !trovato || st.cambio;
    root.classList.toggle("mira--cambio", st.cambio);
    // il pulsante resta un attimo anche se il mirino scappa, così il tocco non va a vuoto
    if (sulBersaglio && st.daQuanto > 0.1 && st.lente && !st.cambio) mostraSpara(true);
    else if (st.perso > 0.3) mostraSpara(false);
    // a occhio nudo non si spara: se hai il bersaglio davanti (o serve un aiuto) il pulsante della pistola chiama
    arma.classList.toggle("arma--chiama", !st.lente && (sulBersaglio || st.aiuto > 0));

    // freccia d'aiuto verso il bersaglio
    const lontano = Math.hypot(meta.yaw - st.yaw, meta.pitch - st.pitch) > ((cam.fov * PI) / 180) * 0.3;
    freccia.hidden = !(st.aiuto && lontano);
    if (!freccia.hidden) freccia.style.setProperty("--giro", `${Math.atan2(meta.yaw - st.yaw, meta.pitch - st.pitch)}rad`);
  }

  /* Il cameriere cammina: avanti lungo lo sguardo, senza attraversare tavoli e invitati. */
  function cammina(dt) {
    if (Math.abs(st.vel) < 0.01) return;
    const passo = st.vel * dt;
    let x = occhio.x + Math.sin(st.yaw) * passo;
    let z = occhio.z - Math.cos(st.yaw) * passo;
    for (const [ox, oz, r] of mondo.ostacoli) {
      const dx = x - ox;
      const dz = z - oz;
      const d = Math.hypot(dx, dz);
      const minimo = r + 0.35;
      if (d < minimo && d > 0.0001) {
        x = ox + (dx / d) * minimo;
        z = oz + (dz / d) * minimo;
      }
    }
    occhio.x = limita(x, mondo.recinto.x[0], mondo.recinto.x[1]);
    occhio.z = limita(z, mondo.recinto.z[0], mondo.recinto.z[1]);
    st.passi += Math.abs(passo);
  }

  /* C'è posto per una persona a un passo da te, guardando in quella direzione? */
  function spazioDavanti(yaw) {
    const { x: bx, z: bz } = mondo.recinto;
    for (const d of [0.6, 1.2, 1.7]) {
      const x = occhio.x + Math.sin(yaw) * d;
      const z = occhio.z - Math.cos(yaw) * d;
      if (x < bx[0] || x > bx[1] || z < bz[0] || z > bz[1]) return false;
      for (const [ox, oz, r] of mondo.ostacoli) if (Math.hypot(x - ox, z - oz) < r + 0.25) return false;
    }
    return true;
  }

  /* Prendere o riporre la pistola: sale all'occhio e la veduta diventa il suo mirino ottico. */
  function impugna(su) {
    if (st.fase !== "mira" || st.cambio || !vassoio || su === st.lente) return;
    st.cambio = true;
    suoni.scatto();
    const { pistola, coperchio, mano, pose, inMano, inVista } = vassoio.userData;
    const scambia = () => {
      st.lente = su;
      st.vel = 0;
      root.classList.toggle("mira--lente", su);
      root.classList.toggle("mira--piena", !su);
      vassoio.visible = !su;
      arma.textContent = su ? "Riponi" : "Pistola";
      mostraSpara(false);
      misura();
    };
    const metti = (cosa, posa) => {
      cosa.position.set(...posa.p);
      cosa.rotation.set(...posa.r);
    };
    const porta = (cosa, posa, durata, quando, ease = "power2.out") => {
      tl.to(cosa.position, { x: posa.p[0], y: posa.p[1], z: posa.p[2], duration: durata, ease }, quando);
      tl.to(cosa.rotation, { x: posa.r[0], y: posa.r[1], z: posa.r[2], duration: durata, ease }, quando);
    };
    const tl = s.tl();
    if (su) {
      let t = 0;
      mano.visible = true;
      if (coperchio.visible && coperchio.parent === vassoio) {
        // la mano prende il pomello, alza il coperchio di metallo e lo porta via
        vassoio.add(mano);
        metti(mano, pose.fuori);
        porta(mano, pose.pomello, 0.16, 0);
        tl.call(() => (mano.attach(coperchio), suoni.coperchio()), null, 0.16);
        porta(mano, pose.alzato, 0.14, 0.17, "power2.out");
        porta(mano, pose.via, 0.2, 0.31, "power2.in");
        tl.call(() => (coperchio.visible = false), null, 0.51);
        t = 0.51;
      }
      // poi torna e impugna la pistola
      tl.call(
        () => {
          pistola.add(mano);
          metti(mano, pose.arrivo);
        },
        null,
        t,
      );
      porta(mano, pose.presa, 0.18, t + 0.001);
      t += 0.2;
      // la pistola si alza dal vassoio e si fa vedere di profilo, col suo mirino ottico
      tl.to(pistola.position, { x: inVista.x, y: inVista.y, z: inVista.z, duration: 0.28, ease: "back.out(1.4)" }, t)
        .to(pistola.rotation, { z: 0, y: inVista.giro, duration: 0.28, ease: "power2.out" }, t)
        // poi sale all'occhio
        .to(pistola.position, { x: inMano.x, y: inMano.y, z: inMano.z, duration: 0.18, ease: "power2.in" }, t + 0.64)
        .to(pistola.rotation, { y: 0, duration: 0.18, ease: "power2.in" }, t + 0.64)
        .to(nero, { autoAlpha: 1, duration: 0.1 }, t + 0.76)
        .call(scambia)
        .to(nero, { autoAlpha: 0, duration: 0.14 })
        .call(() => {
          st.cambio = false;
          dici(`Mirino ottico. Trova ${segni}, poi spara.`);
        });
    } else {
      tl.to(nero, { autoAlpha: 1, duration: 0.1 })
        .call(() => {
          scambia();
          posaPistola();
        })
        .to(nero, { autoAlpha: 0, duration: 0.14 })
        .call(() => (st.cambio = false));
    }
  }
  /* La pistola torna coricata sul vassoio, senza più la mano. */
  function posaPistola() {
    const { pistola, mano, riposo } = vassoio.userData;
    pistola.position.set(riposo.x, riposo.y, riposo.z);
    pistola.rotation.set(0, 0, riposo.giro);
    mano.visible = false;
  }
  s.su(arma, "click", () => impugna(!st.lente));

  function puntaCamera() {
    const fermoImmagine = ridotto() || st.fase !== "mira";
    const a = fermoImmagine ? 0 : M.ondeggio;
    const yaw = st.yaw + Math.sin(st.tempo * 0.9) * a + Math.sin(st.tempo * 2.3) * a * 0.35;
    const pitch = st.pitch + st.rinculo + Math.sin(st.tempo * 1.3 + 1) * a * 0.8;
    const c = Math.cos(pitch);
    if (modo === "cameriere") {
      // il passo fa dondolare la veduta e il vassoio
      const su = fermoImmagine ? 0 : Math.sin(st.passi * 7) * 0.022 * Math.min(1, Math.abs(st.vel));
      cam.position.y = altezzaOcchi + su;
      if (vassoio) vassoio.rotation.z = Math.sin(st.passi * 3.5) * 0.03 * Math.min(1, Math.abs(st.vel));
    }
    tmp.set(Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c).add(cam.position);
    cam.lookAt(tmp);
  }

  s.tick((_t, dt) => {
    st.tempo += dt;
    if (st.fase === "mira") aggiornaMira(dt);
    mondo.aggiorna(dt);
    puntaCamera();
    r.render(scena, cam);
  });

  /* ---------- Lo sparo e quello che succede dopo ---------- */
  function scoppia(palloncino) {
    const centro = palloncino.getWorldPosition(new THREE.Vector3());
    palloncino.userData.pallone.visible = false;
    suoni.palloncino();
    const mat = piatto(palloncino.userData.colore);
    for (let i = 0; i < 12; i++) {
      const b = pezzo(geo.sfera(6), mat, { p: [centro.x, centro.y, centro.z], s: [0.07, 0.045, 0.02] }, false);
      b.rotation.set(i, i * 2, i * 3);
      scena.add(b);
      const a = (i / 12) * PI * 2;
      gsap.to(b.position, { x: centro.x + Math.cos(a) * 0.55, y: centro.y + Math.sin(a) * 0.5 - 0.15, z: centro.z + Math.sin(i * 5) * 0.3, duration: 0.45, ease: "power2.out" });
      gsap.to(b.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.25, delay: 0.3, onComplete: () => scena.remove(b) });
    }
  }

  function stampaEsito(testo) {
    esito.textContent = testo;
    esito.hidden = false;
    if (ridotto()) gsap.fromTo(esito, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    else gsap.fromTo(esito, { scale: 2.2, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.16, ease: "power3.in", onComplete: () => suoni.timbro() });
  }

  function fuoco() {
    if (st.fase !== "mira") return;
    st.fase = "regia";
    lasciaLeva();
    tasti.clear();
    trascina = null;
    mostraSpara(false);
    freccia.hidden = true;
    etichetta.hidden = true;
    root.classList.remove("mira--bersaglio", "mira--civile");
    root.classList.add("mira--regia");
    salta.hidden = false;
    arma.hidden = true;
    gsap.to(leva, { autoAlpha: 0, duration: 0.2 });
    mondo.fermaCicli();

    // il colpo: rinculo, lampo, scossa, un istante di fermo
    suoni.sparo();
    lampo(vista, { forza: 0.75, durata: 0.16 });
    tremolio(vista, modo === "tetto" ? 0.75 : 0.6);
    fermo(0.07);
    gsap.timeline().to(st, { rinculo: cam.fov * 0.0017, duration: 0.05, ease: "power2.out" }).to(st, { rinculo: 0, duration: 0.5, ease: "elastic.out(1, 0.45)" });

    // lui si china proprio adesso
    bersaglio.espressione("sorpreso");
    bersaglio.fai("schiva");

    const verso = (x, z) => Math.atan2(x - bersaglio.radice.position.x, z - bersaglio.radice.position.z);
    const porta = mondo.porta;
    const tl = s.tl();
    mondo.sussulto();
    tl.call(() => scoppia(mondo.palloncini.zero), null, 0.05)
      .call(
        () => {
          for (const c of mondo.civili) {
            c.attore.espressione("sorpreso");
            c.attore.fai("spavento");
          }
        },
        null,
        0.14,
      )
      .call(() => stampaEsito("Mancato"), null, 0.5)
      .call(() => dici("Si è chinato proprio adesso."), null, 0.6)
      // si rialza, si gira, ti vede
      .call(
        () => {
          bersaglio.fai("rialzati");
          bersaglio.espressione("aggrottato");
          gsap.to(bersaglio.radice.rotation, { y: Math.atan2(occhio.x - bersaglio.radice.position.x, occhio.z - bersaglio.radice.position.z), duration: 0.35, delay: 0.15, ease: "power2.inOut" });
        },
        null,
        1.5,
      )
      .call(() => (suoni.fischio(), dici("Ti ha visto.")), null, 2.1)
      .to(esito, { opacity: 0, duration: 0.2 }, 2.3)
      // se ne va verso la porta del locale
      .call(
        () => {
          bersaglio.impugna("sx", null);
          bersaglio.fai("bracciaGiu");
          bersaglio.cammina(true);
          gsap.to(bersaglio.radice.rotation, { y: verso(porta.x, porta.z), duration: 0.2 });
          if (bersaglio.ombra) bersaglio.ombra.visible = false;
        },
        null,
        3.0,
      )
      .to(bersaglio.radice.position, { x: porta.x, z: porta.z, duration: 1.5, ease: "none" }, 3.05)
      .call(() => {
        bersaglio.cammina(false);
        bersaglio.radice.visible = false;
        dici("Bersaglio perso.");
      })
      // il mirino lo cerca, inutilmente
      .to(st, { yaw: `-=${cam.fov * 0.004}`, duration: 0.5, ease: "sine.inOut" }, ">0.2")
      .to(st, { yaw: `+=${cam.fov * 0.008}`, duration: 0.7, ease: "sine.inOut" })
      .call(() => suoni.passo())
      .call(() => suoni.passo(), null, ">0.28")
      .to(nero, { autoAlpha: 1, duration: 0.14 }, ">0.2")
      .call(primoPiano)
      .to(nero, { autoAlpha: 0, duration: 0.12 }, ">0.25")
      .call(cercaviMe);
  }

  /* Ricompare davanti a te, a un passo dall'obiettivo. */
  let bottiglia = null;
  function primoPiano() {
    st.primoPiano = true;
    st.lente = false;
    if (vassoio) {
      // di nuovo a occhio nudo: il vassoio torna davanti, con la pistola posata sopra
      posaPistola();
      vassoio.visible = true;
    }
    cam.position.y = altezzaOcchi;
    if (modo === "cameriere") {
      // chi cammina può essersi fermato contro un muro o un tavolo: ci si gira finché davanti c'è posto
      for (const giro of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.2, -2.2, PI]) {
        if (spazioDavanti(st.yaw + giro)) {
          st.yaw += giro;
          break;
        }
      }
    }
    st.pitch = 0;
    st.rinculo = 0;
    root.classList.add("mira--primo-piano");
    esito.hidden = true;
    if (scrittura) scrittura.salta();
    didascalia.textContent = "";
    misura();
    puntaCamera();
    cam.updateMatrixWorld(true);

    const a = bersaglio;
    a.radice.visible = true;
    a.espressione("ghigno");
    a.sguardo(0, 0);
    // in piedi a 2 m, girato verso l'obiettivo: si vede dalla testa ai fianchi, con la bottiglia in mano
    const dx = Math.sin(st.yaw);
    const dz = -Math.cos(st.yaw);
    a.radice.position.set(occhio.x + dx * DISTANZA_PRIMO_PIANO, 0, occhio.z + dz * DISTANZA_PRIMO_PIANO);
    a.radice.rotation.y = Math.atan2(-dx, -dz);
    scena.updateMatrixWorld(true);
    a.aggiorna(0);
    const altezzaTesta = a.testaMondo(tmp).y;
    // la testa sta sopra il centro: sotto resta posto per il braccio con la bottiglia e il colpo
    a.radice.position.y = occhio.y - altezzaTesta + 0.3;
    // la festa va in penombra: resta un faro su di lui
    mondo.faroSu(a.radice.position, occhio, altezzaTesta);
    bottiglia = creaBottiglia();
    a.impugna("dx", bottiglia, { segueBraccio: true });
    // spunta dal basso
    gsap.from(a.radice.position, { y: a.radice.position.y - 0.75, duration: 0.32, ease: "back.out(1.8)" });
  }

  function cercaviMe() {
    suoni.fischio();
    fumetto.hidden = false;
    gsap.fromTo(fumetto, { scale: 0.3, autoAlpha: 0, rotation: -10 }, { scale: 1, autoAlpha: 1, rotation: -4, duration: 0.3, ease: "back.out(2.2)" });
    s.dopo(1.25, () => {
      gsap.to(fumetto, { autoAlpha: 0, duration: 0.15 });
      const video = CONFIG.colpo && CONFIG.colpo.video;
      if (video) mostraVideo(video).then((ok) => !ok && s.viva && colpo());
      else colpo();
    });
  }

  /* Il colpo: punta la bottiglia, il tappo parte e ti arriva dritto nell'obiettivo. */
  function colpo() {
    bersaglio.fai("punta");
    suoni.scatto();
    s.dopo(0.75, () => {
      suoni.tappo();
      const tappo = bottiglia.userData.tappo;
      scena.attach(tappo);
      cam.getWorldDirection(avanti);
      const arrivo = cam.position.clone().addScaledVector(avanti, 0.13);
      gsap.to(tappo.position, { x: arrivo.x, y: arrivo.y, z: arrivo.z, duration: 0.14, ease: "power1.in", onComplete: impatto });
      gsap.to(tappo.rotation, { x: "+=5", z: "+=3", duration: 0.14 });
    });
  }

  function impatto() {
    if (!s.viva) return;
    st.fase = "fine";
    suoni.botto();
    suoni.vetro();
    lampo(root, { forza: 1, durata: 0.3 });
    tremolio(root, 1, { max: 20, rollio: 2.4 });
    fermo(0.1);
    crepa.hidden = false;
    bang.hidden = false;
    if (ridotto()) gsap.fromTo(bang, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    else gsap.fromTo(bang, { scale: 0.2, rotation: -18, opacity: 0 }, { scale: 1, rotation: -6, opacity: 1, duration: 0.22, ease: "back.out(2.6)" });
    s.tl()
      .to(nero, { autoAlpha: 1, duration: 0.45, ease: "power2.in" }, 1.15)
      .call(() => vai("invito"));
  }

  /* Il colpo come video del festeggiato (config: colpo.video). Se non parte, torna l'animazione. */
  function mostraVideo(src) {
    return new Promise((fatto) => {
      const video = h("video", { class: "colpo-video", src, playsinline: true, "webkit-playsinline": true, preload: "auto" });
      let deciso = false;
      const no = () => {
        if (deciso) return;
        deciso = true;
        video.remove();
        fatto(false);
      };
      const scadenza = setTimeout(no, 3000);
      s.allaFine(() => clearTimeout(scadenza));
      video.addEventListener("error", no);
      video.addEventListener(
        "canplay",
        () => {
          if (deciso) return;
          deciso = true;
          clearTimeout(scadenza);
          st.fase = "fine";
          root.append(video);
          root.append(salta);
          gsap.from(video, { autoAlpha: 0, duration: 0.2 });
          video.play().catch(() => vai("invito"));
          fatto(true);
        },
        { once: true },
      );
      video.addEventListener("ended", () => vai("invito"));
      video.load();
    });
  }

  // per le prove da console: index.html?scena=tetto
  if (new URLSearchParams(location.search).has("scena")) window.__op30 = { st, fuoco, mondo, cam, angoli, primoPiano, cercaviMe, colpo, impugna, avanza: (dt) => (aggiornaMira(dt), puntaCamera(), r.render(scena, cam)) };

  s.allaFine(() => {
    mondo.smonta();
    gsap.globalTimeline.timeScale(1);
    liberaTele();
  });
  return s.smonta;
}
