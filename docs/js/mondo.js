// Il mondo 3D: la sera del ricevimento. Il festeggiato con la sua dama, gli invitati
// in abito da sera, i palloncini "3" e "0". Unità: metri. Il locale guarda verso +z,
// dove stanno il tetto del tiratore e il cameriere infiltrato.
//
// È sera: la luce è quella delle lampade. Ci sono luci vere (poche, senza ombre) che
// fanno le pozze calde sulla terrazza e accendono l'edificio da dentro; lampadine,
// lampade e candele hanno un alone che si somma allo sfondo e tremola appena; tutto
// ciò che è lontano è una sagoma contro il cielo.

import { THREE, toon, piatto, pezzo, gruppo, geo, tela, INCHIOSTRO } from "./tre.js";
import { opzioniBersaglio, oggetti } from "./pupazzo.js";
import { creaAttore, oggetto, modelloStatico } from "./attori.js";
import { ridotto } from "./util.js";

const PI = Math.PI;

const C = {
  cielo: "#0a1222",
  muro: "#c7ab80", // pietra chiara, alla luce delle lampade
  pietra: "#bda982", // lastre della terrazza
  prato: "#0b1916",
  tetto: "#1b2333",
  ferro: "#141821",
  ottone: "#c9a55c",
  tovaglia: "#efe6d2",
  rosso: "#c8262e",
  bordeaux: "#7a1626",
  notte: "#1f2c4d",
  ambra: "#ffc46b",
  sagoma: "#0a1324",
};

/*
 * Dove sta ogni cosa. "terra" è la festa sulla terrazza davanti al locale. "sopra" è la stessa festa, più
 * raccolta, su una terrazza in alto di un edificio esterno (modelli.js > scena.locale, con un nodo "terrazza"):
 * l'edificio viene spostato finché quella terrazza è qui, a quota zero, col centro in CENTRO_SOPRA.
 * Tavoli: [x, z, raggio]. Vasi: [x, z, altezza]. Cipressi: [x, z, altezza]. Griglia e sedia: [x, z, giro].
 * Lampade a stelo: [x, z]. Luminarie: da un punto [x, y, z] alla cima di un palo [x, y, z].
 * Luci vere: [x, y, z, colore, candele, raggio]. Personaggi: [x, z, giro].
 */
const CENTRO_SOPRA = [1.5, -1.5];
const DISPOSIZIONI = {
  terra: {
    tavoli: [[-4.9, -3.9, 0.5], [-2.2, -3.4, 0.45], [0.9, -3.7, 0.5], [3.0, -0.2, 0.42], [-5.6, -0.3, 0.45]],
    vasi: [[-7.6, -5.5, 1.2], [-0.9, -5.5, 0.9], [4.9, -5.5, 0.9], [11.4, -5.4, 1.3], [8.9, -0.9, 0.8], [-10.6, 0.5, 1]],
    cipressi: [[-9.6, -8.5, 6.5], [-11, -6.6, 5], [13.2, -9, 7], [14.8, -7, 5.4]],
    griglia: [-9.2, -3.0, 0.5],
    torta: [6.5, -3.5],
    sedia: [8.3, -2.3, -0.8],
    lampade: [[-6.4, 3.0], [6.6, 0.9], [9.5, -3.1], [-10.5, -1.2]],
    luminarie: [[[-7.5, 4.2, -5.9], [11, 3.6, -0.5]], [[11.5, 4.2, -5.9], [-9.9, 3.6, 2.0]]],
    palloncini: { tre: [4.72, 1.86, -3.85], zero: [5.47, 1.6, -3.6] },
    cast: { bersaglio: [5.2, -3.0, -0.55], dama: [6.4, -2.3, -0.95], cuoco: [-8.2, -2.5, -2.2], signora: [-4.65, -2.45, 1.75], calvo: [-3.35, -2.05, -2.05], ragazzo: [2, -5.6, 0], borsalino: [2.3, -1.0, 1.15] },
    luci: [[2, 3.0, -3.4, "#ffcf8f", 30, 18], [5.9, 2.5, -2.4, "#ffd9a8", 12, 9]],
    occhioCameriere: [0.6, 1.62, 2.6],
    recinto: { x: [-11, 13.8], z: [-5.2, 5.0] },
  },
  // la terrazza in alto è 7,5 × 6,7 m: da x -2,25 a 5,25 e da z -4,85 a 1,85. Cuoco e griglia stanno sul ballatoio a sinistra.
  sopra: {
    tavoli: [[-1.1, -3.0, 0.45], [0.2, 0.5, 0.42]],
    vasi: [[4.9, 1.5, 0.9], [4.9, -4.45, 1.2]],
    cipressi: [[16.4, 3.6, 11], [17.4, -8, 12.5]],
    griglia: [-4.3, -4.05, 0.2],
    torta: [3.6, -3.8],
    sedia: [4.55, -2.3, -1.0],
    lampade: [[-1.65, 1.2], [-1.65, -4.25]],
    luminarie: [[[4.9, 3.0, -4.7], [-1.95, 3.5, 1.5]], [[-1.9, 3.0, -4.7], [5.0, 3.5, 1.6]]],
    palloncini: { tre: [1.82, 1.86, -4.15], zero: [2.57, 1.6, -3.9] },
    cast: { bersaglio: [2.3, -3.3, -0.55], dama: [3.45, -2.6, -1.0], cuoco: [-3.3, -3.55, -2.2], signora: [-1.75, -1.95, 1.75], calvo: [-0.45, -1.55, -2.05], ragazzo: [-8.5, -4.5, 0], borsalino: [4.35, -0.8, -0.5] },
    // sopra la festa, dentro la sala dietro, dentro l'ala a destra, e al piano di sotto
    luci: [[1.5, 3.1, -1.3, "#ffcf8f", 24, 14], [1.0, 1.9, -7.6, "#ffb866", 26, 13], [9.0, 1.7, -3.6, "#ffc27a", 22, 12], [6.5, -1.6, -3.5, "#ffc27a", 26, 14]],
    occhioCameriere: [3.9, 1.62, 1.1],
    recinto: { x: [-1.9, 4.9], z: [-4.4, 1.45] },
  },
};
// sulla facciata del locale in codice, in metri dal suo centro
const PORTE = [-5.2, 0, 5.2];
const APPLIQUE = [-7.6, -2.6, 2.6, 7.6];
const FINESTRE = [[-7.4, true], [-3.4, false], [3.4, true], [7.4, false]];

/** Numeri a caso ma sempre uguali: stelle e luci lontane non cambiano a ogni partita. */
const semina = (seme) => () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646;

/* ---------- Luce ---------- */

/** Le due luci di base della sera: il blu del cielo e il chiarore caldo delle lampade, di fronte. */
export function luciDiSera() {
  const notte = new THREE.HemisphereLight("#93a8de", "#2a3350", 1.3);
  const lume = new THREE.DirectionalLight("#ffd9a8", 1.7);
  lume.position.set(-7, 12, 9);
  notte.layers.enableAll();
  lume.layers.enableAll();
  return [notte, lume];
}

/** Alone morbido per lampade, lampadine e candele. */
function texAlone() {
  return tela(64, 64, (c, W) => {
    const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.14, "rgba(255,255,255,0.8)");
    g.addColorStop(0.38, "rgba(255,255,255,0.2)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, W);
  });
}

/**
 * Crea la funzione che mette un alone in scena: `bagliore(colore, misura in metri, [x, y, z], forza)`.
 * Gli aloni dello stesso colore usano lo stesso materiale.
 */
export function creaBagliori() {
  const alone = texAlone();
  const materiali = new Map();
  const bagliore = (colore, misura, p, forza = 1) => {
    const chiave = `${colore}|${forza}`;
    if (!materiali.has(chiave)) {
      const m = new THREE.SpriteMaterial({ map: alone, color: colore, opacity: forza, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      m.userData.forza = forza;
      materiali.set(chiave, m);
    }
    const s = new THREE.Sprite(materiali.get(chiave));
    s.position.set(...p);
    s.scale.setScalar(misura);
    s.userData.misura = misura;
    return s;
  };
  /** Abbassa o rialza tutti gli aloni insieme: 1 = accesi, 0 = spenti. */
  bagliore.regola = (q) => {
    for (const m of materiali.values()) m.opacity = m.userData.forza * q;
  };
  return bagliore;
}

/* ---------- Texture ---------- */

/** Una macchia sfumata: ellisse in (x, y) con raggi rx e ry, piena al centro. */
function macchia(c, x, y, rx, ry, colore, forza) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${colore},${forza})`);
  g.addColorStop(0.5, `rgba(${colore},${forza * 0.62})`);
  g.addColorStop(1, `rgba(${colore},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 1, 0, PI * 2);
  c.fill();
  c.restore();
}

/** Il pavimento della terrazza a terra (26 m × `profonda`, da z = `fondo` in avanti): lastre chiare, e il buio bucato dove arriva la luce. */
function texTerrazza(D, fondo, profonda) {
  const W = 1024;
  const m = W / 26; // pixel per metro
  const H = Math.round(profonda * m);
  const px = (x) => (x + 11.5) * m;
  const py = (z) => (z - fondo) * m;
  const buio = document.createElement("canvas");
  buio.width = W;
  buio.height = H;
  const b = buio.getContext("2d");
  b.fillStyle = "rgba(7,11,24,0.86)";
  b.fillRect(0, 0, W, H);
  b.globalCompositeOperation = "destination-out";
  macchia(b, px(2), py(-3.9), 11 * m, 4.4 * m, "0,0,0", 1); // davanti alle porte e sotto la tenda
  macchia(b, px(D.torta[0] - 0.8), py(D.torta[1] + 0.5), 3.4 * m, 2.8 * m, "0,0,0", 0.8);
  for (const [x, z] of D.lampade) macchia(b, px(x), py(z), 3.6 * m, 3.6 * m, "0,0,0", 0.95);
  for (const [x, z] of D.tavoli) macchia(b, px(x), py(z), 1.7 * m, 1.7 * m, "0,0,0", 0.55);
  return tela(W, H, (c) => {
    c.fillStyle = C.pietra;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(64,46,40,0.4)";
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i <= 26; i++) {
      c.moveTo(i * m, 0);
      c.lineTo(i * m, H);
    }
    for (let j = 0; j <= profonda; j++) {
      c.moveTo(0, j * m);
      c.lineTo(W, j * m);
    }
    c.stroke();
    c.drawImage(buio, 0, 0);
  });
}

/** Il prato (220 × 160 m): buio, con la luce della festa e delle vetrate che si allunga sull'erba. */
function texPrato() {
  const W = 512;
  const mx = W / 220;
  const mz = W / 160;
  return tela(W, W, (c) => {
    c.fillStyle = C.prato;
    c.fillRect(0, 0, W, W);
    macchia(c, (2.5 + 110) * mx, (2 + 90) * mz, 36 * mx, 26 * mz, "58,96,66", 0.85);
  });
}

/** La facciata del locale in codice (20 × 8,5 m): calda in basso, dove arrivano le lampade, e buia verso il tetto. */
function texFacciata() {
  const W = 1024;
  const H = 436;
  const m = W / 20;
  const px = (x) => (x + 10) * m;
  const py = (y) => (8.5 - y) * m;
  return tela(W, H, (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1c2238");
    g.addColorStop(0.4, "#3d3d52");
    g.addColorStop(0.62, "#8b7965");
    g.addColorStop(1, C.muro);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // corsi di pietra
    c.fillStyle = "rgba(20,14,30,0.12)";
    for (let y = 0.5; y < 8.5; y += 0.5) c.fillRect(0, py(y), W, 1.5);
    // la luce: applique tra le porte, vetrate, finestre accese
    c.globalCompositeOperation = "screen";
    for (const x of APPLIQUE) macchia(c, px(x), py(2.6), 2.2 * m, 2.2 * m, "255,196,116", 0.62);
    for (const x of PORTE) macchia(c, px(x), py(1.4), 2.1 * m, 2.6 * m, "255,190,110", 0.3);
    for (const [x, accesa] of FINESTRE) if (accesa) macchia(c, px(x), py(5.9), 1.6 * m, 1.9 * m, "255,186,104", 0.3);
    macchia(c, px(0), py(5.4), 2.2 * m, 2.3 * m, "255,186,104", 0.32);
    c.globalCompositeOperation = "source-over";
    // fascia marcapiano
    c.fillStyle = "rgba(255,238,206,0.2)";
    c.fillRect(0, py(4.14), W, 0.16 * m);
    c.fillStyle = "rgba(10,10,24,0.4)";
    c.fillRect(0, py(3.98), W, 0.05 * m);
  });
}

/** Una vetrata: accesa (la sala dietro, le tende ai lati) oppure spenta, col riflesso della notte. */
function texVetrata(accesa, riquadri = 4) {
  return tela(96, 192, (c, W, H) => {
    if (accesa) {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#ffe2a0");
      g.addColorStop(1, "#f0a548");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      // tende raccolte ai lati
      c.fillStyle = "rgba(168,84,30,0.42)";
      for (const v of [0, 1]) {
        c.beginPath();
        c.moveTo(v * W, 0);
        c.lineTo(v ? W - 30 : 30, 0);
        c.quadraticCurveTo(v ? W - 8 : 8, H * 0.5, v ? W - 20 : 20, H);
        c.lineTo(v * W, H);
        c.closePath();
        c.fill();
      }
    } else {
      c.fillStyle = "#101828";
      c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(120,150,210,0.14)";
      c.beginPath();
      c.moveTo(0, H * 0.5);
      c.lineTo(W, H * 0.12);
      c.lineTo(W, H * 0.3);
      c.lineTo(0, H * 0.68);
      c.closePath();
      c.fill();
    }
    // telaio: montante al centro e traversi
    c.strokeStyle = accesa ? "#2a1a12" : "#05080f";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(W / 2, 0);
    c.lineTo(W / 2, H);
    for (let i = 1; i < riquadri; i++) {
      c.moveTo(0, (H * i) / riquadri);
      c.lineTo(W, (H * i) / riquadri);
    }
    c.stroke();
    c.lineWidth = 8;
    c.strokeRect(0, 0, W, H);
  });
}

/** Il palazzo di fronte, quello del tiratore: una sagoma con poche finestre accese. */
function texPalazzo() {
  return tela(256, 128, (c, W, H) => {
    c.fillStyle = "#080d19";
    c.fillRect(0, 0, W, H);
    const caso = semina(23);
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 12; i++) {
        const q = caso();
        c.fillStyle = q > 0.78 ? "#d99a4a" : q > 0.7 ? "#7f8fb8" : "#0d1424";
        c.fillRect(12 + i * 20, 16 + r * 27, 10, 15);
      }
    }
  });
}

/** Il cielo, steso su una cupola: buio in alto, più chiaro all'orizzonte. */
function texCielo() {
  return tela(4, 256, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#03060c");
    g.addColorStop(0.3, "#070d1b");
    g.addColorStop(0.44, "#0f1c38");
    g.addColorStop(0.5, "#1f3260");
    g.addColorStop(0.52, "#0a101c");
    g.addColorStop(1, "#05080f");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  });
}

function texRighe(a, b, n = 9) {
  return tela(256, 32, (c, W, H) => {
    const l = W / n;
    for (let i = 0; i < n; i++) {
      c.fillStyle = i % 2 ? a : b;
      c.fillRect(i * l, 0, l + 1, H);
    }
  });
}

function texNumero(cifra, colore) {
  return tela(512, 256, (c, W, H) => {
    c.fillStyle = colore;
    c.fillRect(0, 0, W, H);
    // la sfera ha u = 0.25 davanti (+z)
    c.font = `400 184px "Gloock", Georgia, serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 9;
    c.lineJoin = "round";
    c.strokeStyle = INCHIOSTRO;
    c.save();
    c.translate(W * 0.25, H * 0.5);
    c.scale(0.5, 1); // l'equatore della sfera allarga le forme: le stringo
    c.strokeText(cifra, 0, 10);
    c.fillStyle = "#f6eeda";
    c.fillText(cifra, 0, 10);
    c.restore();
  });
}

/* ---------- Pezzi di scena ---------- */

/** Mette in scena un arredo: il modello esterno se c'è, altrimenti quello in codice. */
function arredo(nome, dove, crea) {
  const m = modelloStatico(nome);
  if (!m) return crea();
  return gruppo(dove, m);
}

function tavolo(x, z, r, lume) {
  const g = gruppo({ p: [x, 0, z] });
  const esterno = modelloStatico("tavolo");
  if (esterno) g.add(gruppo({ s: r / 0.5 }, esterno));
  else {
    g.add(pezzo(geo.cilindro(r, r * 1.08, 0.74, 20), toon(C.tovaglia), { p: [0, 0.37, 0] }));
    // rose rosse attorno al lume
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + x;
      g.add(pezzo(geo.sfera(10), toon("#b3202c"), { p: [Math.cos(a) * r * 0.5, 0.79, Math.sin(a) * r * 0.5], s: 0.045 }, false));
    }
    g.add(pezzo(geo.cilindro(0.045, 0.055, 0.025, 12), toon(C.ottone), { p: [0, 0.752, 0] }, false));
    g.add(pezzo(geo.cilindro(0.03, 0.03, 0.1, 10), piatto("#ffdc94"), { p: [0, 0.815, 0] }));
  }
  // la candela fa luce comunque
  g.add(lume(C.ambra, 0.85, [0, 0.86, 0], 0.7, "candela"));
  return g;
}

function vaso(x, z, alto = 1) {
  const esterno = modelloStatico("vaso");
  if (esterno) return gruppo({ p: [x, 0, z], s: [1, alto, 1] }, esterno);
  // alberello a palla in un vaso di pietra scura
  const g = gruppo({ p: [x, 0, z] });
  g.add(pezzo(geo.cilindro(0.2, 0.15, 0.36, 12), toon("#3a3f52"), { p: [0, 0.18, 0] }));
  g.add(pezzo(geo.cilindro(0.025, 0.03, 0.5 * alto, 6), toon("#3d2f2a"), { p: [0, 0.36 + 0.25 * alto, 0] }, false));
  g.add(pezzo(geo.sfera(12), toon("#1f5a44"), { p: [0, 0.5 + 0.55 * alto, 0], s: [0.34, 0.4 * alto, 0.34] }));
  g.add(pezzo(geo.sfera(10), toon("#2a6e52"), { p: [0.14, 0.72 + 0.55 * alto, 0.1], s: 0.2 }));
  return g;
}

/** Lampada a stelo: base scura, stelo d'ottone, paralume acceso. Alta 1,94; origine a terra. */
function lampadaInCodice() {
  const g = gruppo();
  g.add(pezzo(geo.cilindro(0.15, 0.19, 0.05, 16), toon(C.ferro), { p: [0, 0.025, 0] }));
  g.add(pezzo(geo.cilindro(0.022, 0.022, 1.6, 8), toon(C.ottone), { p: [0, 0.85, 0] }, false));
  g.add(pezzo(geo.cilindro(0.16, 0.25, 0.32, 18), piatto("#ffe2ad"), { p: [0, 1.78, 0] }));
  return g;
}

/** Poltroncina: lacca nera, seduta bordeaux. Origine a terra, guarda +z. */
function poltronaInCodice() {
  const g = gruppo();
  const lacca = toon("#1a1d28");
  g.add(pezzo(geo.scatola(0.5, 0.06, 0.5), toon(C.bordeaux), { p: [0, 0.46, 0] }));
  g.add(pezzo(geo.scatola(0.5, 0.6, 0.06), lacca, { p: [0, 0.78, -0.24] }));
  for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) g.add(pezzo(geo.scatola(0.05, 0.46, 0.05), lacca, { p: [x, 0.23, z] }, false));
  return g;
}

function palloncino(cifra, colore, x, y, z, xFilo, zFilo) {
  const g = gruppo({ p: [x, y, z] });
  const pallone = gruppo();
  const esterno = modelloStatico(`palloncino${cifra}`);
  if (esterno) pallone.add(esterno);
  else {
    pallone.add(pezzo(geo.sfera(24), toon("#ffffff", { map: texNumero(cifra, colore) }), { s: [0.27, 0.32, 0.27] }));
    pallone.add(pezzo(geo.cono(0.035, 0.06, 8), toon(colore), { p: [0, -0.34, 0], r: [PI, 0, 0] }));
  }
  g.add(pallone);
  // filo fino al peso sul tavolo: chiaro, perché di sera uno scuro sparisce
  const dx = xFilo - x;
  const dz = zFilo - z;
  const lungo = Math.hypot(dx, y - 0.78 - 0.34, dz);
  const filo = pezzo(geo.cilindro(0.006, 0.006, 1, 5), piatto("#cfc4a8"), {}, false);
  filo.scale.y = lungo;
  filo.position.set(dx / 2, -(y - 0.78) / 2 - 0.17, dz / 2);
  filo.lookAt(new THREE.Vector3(x + dx, 0.78, z + dz));
  filo.rotateX(PI / 2);
  g.add(filo);
  g.userData.pallone = pallone;
  g.userData.colore = colore;
  return g;
}

/** Il cielo: cupola, stelle, luna. C'è sempre, anche con una scenografia esterna. */
function cielo(scena, bagliore) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  scena.add(pezzo(geo.sfera(24), piatto("#ffffff", { map: texCielo(), side: THREE.BackSide, depthWrite: false }), { p: [0, -6, 0], s: 300 }, false));
  const caso = semina(7);
  const punti = [];
  const tinte = [];
  for (let i = 0; i < 380; i++) {
    const az = caso() * PI * 2;
    const el = 0.05 + Math.pow(caso(), 0.8) * 1.45;
    punti.push(Math.cos(el) * Math.sin(az) * 280, Math.sin(el) * 280 - 6, Math.cos(el) * Math.cos(az) * 280);
    const q = 0.3 + caso() * 0.7;
    tinte.push(q * 0.86, q * 0.91, q);
  }
  const stelle = new THREE.BufferGeometry();
  stelle.setAttribute("position", new THREE.Float32BufferAttribute(punti, 3));
  stelle.setAttribute("color", new THREE.Float32BufferAttribute(tinte, 3));
  scena.add(new THREE.Points(stelle, new THREE.PointsMaterial({ size: 1.7 * dpr, sizeAttenuation: false, vertexColors: true, depthWrite: false })));
  const luna = pezzo(geo.disco(8.5, 32), piatto("#f3ead4"), { p: [-205, 96, -118] }, false);
  luna.lookAt(0, 0, 0);
  scena.add(luna, bagliore("#7f97d8", 110, [-205, 96, -118], 0.5));
}

/** Il locale disegnato in codice, di sera: vetrate accese, applique, tenda a righe nere e avorio coi suoi pali. */
function localeInCodice(scena, bagliore) {
  const casa = gruppo({ p: [2, 0, -9] });
  const pietraBuia = toon("#3c3f55");
  casa.add(pezzo(geo.scatola(20, 8.5, 6), [pietraBuia, pietraBuia, pietraBuia, pietraBuia, piatto("#ffffff", { map: texFacciata() }), pietraBuia], { p: [0, 4.25, 0] }));
  casa.add(pezzo(geo.scatola(20.15, 0.8, 6.15), toon("#8a775f"), { p: [0, 0.4, 0] }, false));
  casa.add(pezzo(geo.scatola(20.6, 0.24, 6.6), toon("#3f4259"), { p: [0, 8.42, 0] }, false));
  casa.add(pezzo(geo.scatola(21.2, 0.4, 7.2), toon(C.tetto), { p: [0, 8.7, 0] }));
  const zF = 3.02;
  const cornice = toon("#e6d2a8");
  const corniceBuia = toon("#5b586d");
  const accesa = piatto("#ffffff", { map: texVetrata(true) });
  const spenta = piatto("#ffffff", { map: texVetrata(false) });
  // vetrate al piano terra: dentro c'è la sala
  for (const x of PORTE) {
    casa.add(pezzo(geo.scatola(2.0, 2.9, 0.1), cornice, { p: [x, 1.45, zF] }));
    casa.add(pezzo(geo.scatola(1.6, 2.6, 0.12), accesa, { p: [x, 1.3, zF + 0.01] }, false));
  }
  // applique tra una vetrata e l'altra
  for (const x of APPLIQUE) {
    casa.add(pezzo(geo.scatola(0.08, 0.34, 0.14), toon(C.ottone), { p: [x, 2.5, zF + 0.07] }, false));
    casa.add(pezzo(geo.sfera(10), piatto("#ffe6b4"), { p: [x, 2.72, zF + 0.2], s: 0.12 }));
    casa.add(bagliore(C.ambra, 2.2, [x, 2.72, zF + 0.24], 0.7));
  }
  // finestre del primo piano: qualcuna è accesa
  for (const [x, luceDentro] of FINESTRE) {
    casa.add(pezzo(geo.scatola(1.55, 2.1, 0.1), corniceBuia, { p: [x, 5.9, zF] }));
    casa.add(pezzo(geo.scatola(1.25, 1.8, 0.12), luceDentro ? accesa : spenta, { p: [x, 5.9, zF + 0.01] }, false));
    casa.add(pezzo(geo.scatola(1.75, 0.14, 0.24), corniceBuia, { p: [x, 4.86, zF + 0.05] }));
  }
  // balcone con la portafinestra
  casa.add(pezzo(geo.scatola(1.8, 2.9, 0.1), corniceBuia, { p: [0, 5.5, zF] }));
  casa.add(pezzo(geo.scatola(1.5, 2.6, 0.12), accesa, { p: [0, 5.4, zF + 0.01] }, false));
  casa.add(pezzo(geo.scatola(3.2, 0.16, 1.2), toon("#77708a"), { p: [0, 4.0, zF + 0.6] }));
  const ringhiera = gruppo({ p: [0, 4.08, zF + 1.15] });
  ringhiera.add(pezzo(geo.scatola(3.2, 0.07, 0.07), toon(C.ferro), { p: [0, 0.95, 0] }, false));
  for (let i = 0; i <= 10; i++) ringhiera.add(pezzo(geo.scatola(0.04, 0.95, 0.04), toon(C.ferro), { p: [-1.58 + i * 0.316, 0.47, 0] }, false));
  casa.add(ringhiera);
  scena.add(casa);

  // tenda a righe nere e avorio sopra la terrazza
  const righe = toon("#ffffff", { map: texRighe("#141a26", "#e9dfc9", 11) });
  const tenda = gruppo({ p: [2, 3.35, -4.7], r: [0.3, 0, 0] });
  tenda.add(pezzo(geo.scatola(11, 0.06, 2.9), righe, {}));
  tenda.add(pezzo(geo.scatola(11, 0.34, 0.05), righe, { p: [0, -0.18, 1.45] }));
  scena.add(tenda);
  for (const x of [-3.4, 7.4]) scena.add(pezzo(geo.cilindro(0.04, 0.04, 2.95, 8), toon(C.ferro), { p: [x, 1.47, -3.35] }, false));
}

/**
 * Tutto quello che il gioco disegna da sé attorno alla festa. `locale` è l'edificio esterno, se c'è;
 * `giu` è la quota della sua terrazza (zero se la festa è a terra). Restituisce il fumo della griglia
 * e gli aloni che tremolano.
 */
function ambiente(scena, D, locale, giu, bagliore) {
  const sopra = giu > 0;
  const caso = semina(11);
  const vivi = [];
  // un alone che in più tremola: "lampadina" piano, "candela" e "brace" svelti
  const lume = (colore, misura, p, forza, modo) => {
    const s = bagliore(colore, misura, p, forza);
    if (modo) vivi.push({ s, modo, fase: caso() * PI * 2 });
    return s;
  };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // quello che sta per terra: con la festa in alto scende di quanto è alta la terrazza
  const terra = gruppo({ p: [0, -giu, 0] });
  scena.add(terra);
  terra.add(pezzo(geo.piano(1, 1), piatto("#ffffff", { map: texPrato() }), { p: [0, -0.03, -10], r: [-PI / 2, 0, 0], s: [220, 160, 1] }, false));
  if (!sopra) {
    // con un edificio esterno le lastre si fermano alla sua facciata
    const fondo = locale ? -6 : -7.5;
    const profonda = 5.5 - fondo;
    scena.add(pezzo(geo.piano(1, 1), piatto("#ffffff", { map: texTerrazza(D, fondo, profonda) }), { p: [1.5, 0, (5.5 + fondo) / 2], r: [-PI / 2, 0, 0], s: [26, profonda, 1] }, false));
    scena.add(pezzo(geo.scatola(26.2, 0.12, 0.3), toon("#4b4658"), { p: [1.5, -0.02, 5.5] }));
  }

  // il locale in codice, se non c'è un edificio esterno
  if (!locale) localeInCodice(scena, bagliore);

  // il palazzo di fronte: da lì guarda il tiratore, appena sopra il tetto
  const altoPalazzo = 12.2 + giu;
  const muroPalazzo = piatto("#080d19");
  scena.add(pezzo(geo.scatola(38, altoPalazzo, 12), [muroPalazzo, muroPalazzo, muroPalazzo, muroPalazzo, muroPalazzo, piatto("#ffffff", { map: texPalazzo() })], { p: [2, 12.2 - altoPalazzo / 2, 56] }, false));

  // file di lampadine: dal locale alla cima dei pali
  const matFilo = new THREE.LineBasicMaterial({ color: "#05080f" });
  D.luminarie.forEach(([da, a], n) => {
    const inizio = new THREE.Vector3(...da);
    if (locale && !sopra) inizio.x = n ? 9.7 : -5.7; // gli spigoli dell'edificio esterno
    const fine = new THREE.Vector3(...a);
    const tratto = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const p = inizio.clone().lerp(fine, t);
      p.y -= Math.sin(t * PI) * 0.55;
      tratto.push(p);
      if (i > 0 && i < 16) scena.add(lume("#ffd08a", 0.55, [p.x, p.y - 0.05, p.z], 0.95, "lampadina"));
    }
    scena.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(tratto), matFilo));
    scena.add(pezzo(geo.cilindro(0.05, 0.06, fine.y, 8), toon(C.ferro), { p: [fine.x, fine.y / 2, fine.z] }, false));
  });

  // tavoli col lume, alberelli, lampade a stelo
  for (const [x, z, r] of D.tavoli) scena.add(tavolo(x, z, r, lume));
  for (const [x, z, alto] of D.vasi) scena.add(vaso(x, z, alto));
  for (const [x, z] of D.lampade) {
    const lampada = arredo("lampada", { p: [x, 0, z] }, () => gruppo({ p: [x, 0, z] }, lampadaInCodice()));
    scena.add(lampada, bagliore(C.ambra, 2.7, [x, 1.76, z], 0.7));
  }

  // griglia con la brace e il fumo
  const [gx, gz, gGiro] = D.griglia;
  const griglia = arredo("griglia", { p: [gx, 0, gz], r: [0, gGiro, 0] }, () => {
    const g = gruppo({ p: [gx, 0, gz], r: [0, gGiro, 0] });
    g.add(pezzo(geo.scatola(1.3, 0.34, 0.7), toon("#2c303b"), { p: [0, 0.86, 0] }));
    g.add(pezzo(geo.scatola(1.2, 0.03, 0.6), piatto("#ff8a3c"), { p: [0, 1.04, 0] }, false));
    for (const [x, z] of [[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]]) g.add(pezzo(geo.cilindro(0.03, 0.03, 0.7, 6), toon("#2c303b"), { p: [x, 0.35, z] }, false));
    for (const x of [-0.35, 0, 0.35]) g.add(pezzo(geo.capsula(0.04, 0.3, 6), toon("#7a3a22"), { p: [x, 1.09, 0], r: [PI / 2, 0, 0] }));
    return g;
  });
  scena.add(griglia, lume("#ff7a2e", 1.5, [gx, 1.12, gz], 0.55, "brace"));
  const fumo = [];
  for (let i = 0; i < 5; i++) {
    const m = pezzo(geo.sfera(10), piatto("#aab3c8", { transparent: true, opacity: 0.4, depthWrite: false }), { p: [gx, 1.3, gz], s: 0.2 }, false);
    m.userData.fase = i / 5;
    fumo.push(m);
    scena.add(m);
  }

  // tavolo della torta
  const [tx, tz] = D.torta;
  const torta = arredo("tavoloTorta", { p: [tx, 0, tz] }, () => {
    const g = gruppo({ p: [tx, 0, tz] });
    g.add(pezzo(geo.scatola(1.5, 0.76, 0.8), toon(C.tovaglia), { p: [0, 0.38, 0] }));
    g.add(pezzo(geo.cilindro(0.26, 0.26, 0.17, 20), toon("#f6eeda"), { p: [0, 0.85, 0] }));
    g.add(pezzo(geo.cilindro(0.265, 0.265, 0.03, 20), toon(C.ottone), { p: [0, 0.79, 0] }, false));
    g.add(pezzo(geo.cilindro(0.17, 0.17, 0.14, 20), toon(C.notte), { p: [0, 1.0, 0] }));
    for (const [x, z] of [[-0.06, 0.03], [0.06, -0.02], [0, -0.07]]) {
      g.add(pezzo(geo.cilindro(0.012, 0.012, 0.1, 6), toon(C.ottone), { p: [x, 1.12, z] }, false));
      g.add(pezzo(geo.sfera(6), piatto("#ffe2a0"), { p: [x, 1.19, z], s: [0.014, 0.024, 0.014] }, false));
    }
    // regali: blu notte col nastro d'oro, bordeaux col nastro avorio
    g.add(pezzo(geo.scatola(0.26, 0.2, 0.22), toon(C.notte), { p: [0.5, 0.86, 0.05] }));
    g.add(pezzo(geo.scatola(0.27, 0.05, 0.05), toon(C.ottone), { p: [0.5, 0.94, 0.05] }, false));
    g.add(pezzo(geo.scatola(0.3, 0.26, 0.3), toon(C.bordeaux), { p: [0.2, 0.13, 0.65] }));
    g.add(pezzo(geo.scatola(0.31, 0.06, 0.06), toon("#f6eeda"), { p: [0.2, 0.25, 0.65] }, false));
    return g;
  });
  scena.add(torta, lume(C.ambra, 0.6, [tx, 1.22, tz], 0.6, "candela"));

  // una poltroncina vuota
  const [sx, sz, sGiro] = D.sedia;
  scena.add(arredo("sedia", { p: [sx, 0, sz], r: [0, sGiro, 0] }, () => gruppo({ p: [sx, 0, sz], r: [0, sGiro, 0] }, poltronaInCodice())));

  // lontano: alberi, colline, campanile, le luci del paese
  for (const [x, z, h] of D.cipressi) {
    terra.add(arredo("cipresso", { p: [x, 0, z], s: h / 6 }, () => pezzo(geo.cono(0.85, h, 10), toon("#17382e"), { p: [x, h / 2, z] })));
  }
  const colline = [
    [-38, -90, 70, 17, "#0b1529"],
    [30, -110, 90, 22, "#0e1a31"],
    [80, -80, 60, 13, "#091223"],
    [-90, -70, 60, 12, "#091223"],
  ];
  const lumi = [];
  for (const [x, z, r, h, col] of colline) {
    terra.add(pezzo(geo.sfera(20), piatto(col), { p: [x, -3, z], s: [r, h, r * 0.5] }, false));
    // finestre accese sul versante che guarda la festa
    for (let i = 0; i < 14; i++) {
      const giro = (caso() - 0.5) * 2.2;
      const su = 0.22 + caso() * 0.34;
      lumi.push(x + r * 1.01 * Math.cos(su) * Math.sin(giro), -3 + h * 1.01 * Math.sin(su), z + r * 0.505 * Math.cos(su) * Math.cos(giro));
    }
  }
  const paese = new THREE.BufferGeometry();
  paese.setAttribute("position", new THREE.Float32BufferAttribute(lumi, 3));
  terra.add(new THREE.Points(paese, new THREE.PointsMaterial({ size: 2 * dpr, sizeAttenuation: false, color: "#ffc978", depthWrite: false })));
  const campanile = gruppo({ p: [-15, 0, -42] });
  const sagoma = piatto(C.sagoma);
  campanile.add(pezzo(geo.scatola(2.6, 13 + giu, 2.6), sagoma, { p: [0, 6.5 + giu / 2, 0] }, false));
  campanile.add(pezzo(geo.scatola(1.0, 1.7, 0.2), piatto("#ffb95e"), { p: [0, 11 + giu, 1.25] }, false));
  campanile.add(pezzo(geo.cono(2.2, 3, 4), sagoma, { p: [0, 14.5 + giu, 0], r: [0, PI / 4, 0] }, false));
  terra.add(campanile);

  return { fumo, vivi };
}

/** Fronde nere vicine all'obiettivo, per chi guarda dal tetto: danno profondità. */
function fronde(scena, occhio) {
  const g = gruppo();
  const scuro = piatto("#04090c");
  const verso = [
    [-11.5, 7.5, -6, 0.16],
    [-9.5, 9.2, -6, 0.2],
    [13.5, 6.5, -6, 0.17],
    [12, 0.6, 2, 0.19],
    [-12, 0.4, 3, 0.15],
    [4, 10.4, -6, 0.22],
  ];
  for (const [x, y, z, t] of verso) {
    const p = occhio.clone().lerp(new THREE.Vector3(x, y, z), t);
    for (let i = 0; i < 6; i++) {
      const s = 0.1 + ((i * 37) % 10) * 0.012;
      g.add(pezzo(geo.sfera(8), scuro, { p: [p.x + Math.sin(i * 2.4) * 0.3, p.y + Math.cos(i * 1.7) * 0.22, p.z + i * 0.05], s: [s * 1.6, s, s] }, false));
    }
  }
  scena.add(g);
  return g;
}

/* ---------- Il cast ---------- */

function cast(CONFIG, D) {
  // P(nome, x, z, giro, aspetto, [mano, oggetto], movimenti in attesa)
  const P = (nome, x, z, ry, opzioni, tiene, ciclo) => {
    const a = creaAttore(nome, opzioni, ciclo);
    a.radice.position.set(x, 0, z);
    a.radice.rotation.y = ry;
    if (tiene) a.impugna(tiene[0], tiene[1]);
    return a;
  };
  // la dama del festeggiato: colori in config.js
  const dama = (CONFIG.dama && CONFIG.dama.aspetto) || {};
  const abito = dama.abito || C.rosso;
  const flute = oggetto("calice", oggetti.flute);
  const tutti = {
    bersaglio: P(
      "bersaglio",
      ...D.cast.bersaglio,
      opzioniBersaglio(CONFIG.bersaglio.aspetto, {
        espressione: "sorriso",
        posa: { sx: { s: [-0.35, 0, 0.12], g: -1.5 } },
      }),
      ["sx", oggetto("spritz", oggetti.spritz)],
      (p, su) => {
        su(p.braccia.sx.gomito.rotation, { x: -2.05 }, 1.3, { repeatDelay: 1.6 });
        su(p.testa.rotation, { y: 0.35 }, 2.6);
      },
    ),
    // abito lungo da sera, collana d'oro, calice: sta al suo fianco
    dama: P(
      "dama",
      ...D.cast.dama,
      {
        pelle: dama.pelle || "#E8B48C",
        capelli: { stile: dama.acconciatura || "onde", colore: dama.capelli || "#2B2118" },
        gonna: abito,
        lunga: true,
        spalle: "nude",
        camicia: abito,
        scarpe: dama.scarpe || abito,
        collana: "#e2bd6a",
        orecchini: "#e2bd6a",
        ciglia: true,
        labbra: dama.rossetto || "#b3202c",
        espressione: "sorriso",
        altezza: 0.94,
        posa: { dx: { s: [-0.3, 0, 0.1], g: -1.6 } },
      },
      ["dx", flute],
      (p, su) => {
        su(p.braccia.dx.gomito.rotation, { x: -2.05 }, 1.6, { repeatDelay: 1.9 });
        su(p.testa.rotation, { y: -0.42, z: -0.06 }, 2.3);
      },
    ),
    cuoco: P(
      "cuoco",
      ...D.cast.cuoco,
      {
        pelle: "#d99a6c",
        capelli: { stile: "corti", colore: "#3a2a1c" },
        barba: "baffi",
        cappello: { tipo: "cuoco" },
        camicia: "#ffffff",
        grembiule: "#e9e2d0",
        pantaloni: "#1c202b",
        scarpe: "#0d0f14",
        espressione: "sorriso",
        posa: { dx: { s: [-0.7, 0, 0.1], g: -0.8 } },
      },
      ["dx", oggetto("pinze", oggetti.pinze)],
      (p, su) => su(p.braccia.dx.gomito.rotation, { x: -1.25 }, 0.7),
    ),
    // abito lungo verde smeraldo, perle
    signora: P(
      "signora",
      ...D.cast.signora,
      {
        pelle: "#f0c4a0",
        capelli: { stile: "raccolti", colore: "#5a2a1a" },
        gonna: "#12584a",
        lunga: true,
        camicia: "#12584a",
        scarpe: "#0a2e26",
        collana: "#f6eeda",
        orecchini: "#f6eeda",
        ciglia: true,
        labbra: "#8e1f3a",
        maniche: "arrotolate",
        espressione: "sorriso",
        altezza: 0.95,
        posa: { sx: { s: [-0.3, 0, 0.1], g: -1.6 } },
      },
      ["sx", oggetto("calice", oggetti.calice)],
      (p, su) => {
        su(p.braccia.sx.gomito.rotation, { x: -2.1 }, 1.5, { repeatDelay: 1.2 });
        su(p.testa.rotation, { z: 0.1 }, 1.8);
      },
    ),
    // smoking
    calvo: P(
      "calvo",
      ...D.cast.calvo,
      {
        pelle: "#e2a77c",
        capelli: { stile: "calvo", colore: "#9a9aa2" },
        occhiali: true,
        camicia: "#f6f3ec",
        giacca: "#1a1f2c",
        papillon: { colore: "#0b0d12" },
        pantaloni: "#1a1f2c",
        scarpe: "#0b0d12",
        espressione: "sorpreso",
        posa: { dx: { s: [-0.5, 0, 0.5], g: -1.2 }, sx: { s: [-0.4, 0, 0.4], g: -1.0 } },
      },
      null,
      (p, su) => {
        su(p.braccia.dx.spalla.rotation, { x: -0.9 }, 0.5);
        su(p.braccia.sx.gomito.rotation, { x: -1.6 }, 0.62);
      },
    ),
    // giacca blu notte, niente cravatta, scarpe chiare, il telefono in mano
    ragazzo: P(
      "ragazzo",
      ...D.cast.ragazzo,
      {
        pelle: "#eab896",
        capelli: { stile: "ricci", colore: "#4a3020" },
        camicia: "#f6f3ec",
        giacca: "#27396a",
        pantaloni: "#27396a",
        scarpe: "#f6f3ec",
        espressione: "sorriso",
        altezza: 0.9,
        posa: { sx: { s: [-1.25, 0, -0.1], g: -1.0 } },
      },
      ["sx", oggetto("telefono", oggetti.telefono)],
      (p, su) => su(p.corpo.position, { y: 0.03 }, 0.45),
    ),
    // impermeabile scuro e cappello: legge il giornale in disparte
    borsalino: P(
      "borsalino",
      ...D.cast.borsalino,
      {
        pelle: "#d9a078",
        capelli: { stile: "corti", colore: "#3b2a1c" },
        barba: "baffi",
        cappello: { tipo: "borsalino", colore: "#222838", fascia: "#c9a55c" },
        camicia: "#f6f3ec",
        giacca: "#333b52",
        pantaloni: "#222838",
        scarpe: "#0d0f14",
        espressione: "neutro",
        posa: { dx: { s: [-0.75, 0, -0.2], g: -1.15 }, sx: { s: [-0.75, 0, -0.2], g: -1.15 } },
      },
      null,
      (p, su) => su(p.testa.rotation, { y: 0.2 }, 3.1),
    ),
  };
  // la dama di Meshy beve con la sinistra (la sua animazione d'attesa): il flûte va lì.
  // Quella disegnata in codice lo alza con la destra.
  if (tutti.dama.tipo === "modello") {
    tutti.dama.impugna("dx", null);
    tutti.dama.impugna("sx", flute);
  }
  return tutti;
}

const ETICHETTE = {
  dama: "Civile: la sua dama",
  cuoco: "Civile: il cuoco",
  signora: "Civile",
  calvo: "Civile",
  ragazzo: "Civile",
  borsalino: "Civile",
};

/* ---------- Il mondo ---------- */

export function creaMondo(CONFIG) {
  const scena = new THREE.Scene();
  scena.background = new THREE.Color(C.cielo);
  const bagliore = creaBagliori();

  const [notte, lume] = luciDiSera();
  scena.add(notte, lume);
  cielo(scena, bagliore);

  // scenografia: un file unico se c'è (modelli.js > scena.ambiente), altrimenti quella in codice
  const ambienteEsterno = modelloStatico("ambiente", "scena");
  if (ambienteEsterno) scena.add(ambienteEsterno);

  // un edificio esterno al posto del locale (modelli.js > scena.locale). I suoi nodi vuoti fanno da segnaposto:
  // "terrazza" porta la festa lì sopra, "balcone" è il posto dell'uomo col giornale, "porta" è da dove se ne va il festeggiato
  const locale = ambienteEsterno ? null : modelloStatico("locale", "scena");
  const segno = (nome) => {
    let trovato = null;
    locale.traverse((n) => !trovato && n.name.toLowerCase() === nome && (trovato = n));
    return trovato && trovato.getWorldPosition(new THREE.Vector3());
  };
  let giu = 0;
  if (locale) {
    const sede = gruppo({ p: [2, 0, -6] }, locale);
    scena.add(sede);
    scena.updateMatrixWorld(true);
    const terrazza = segno("terrazza");
    if (terrazza) {
      // l'edificio si sposta e scende finché la sua terrazza è sotto la festa, a quota zero
      sede.position.set(2 + CENTRO_SOPRA[0] - terrazza.x, -terrazza.y, -6 + CENTRO_SOPRA[1] - terrazza.z);
      giu = terrazza.y;
      scena.updateMatrixWorld(true);
    }
  }
  const D = DISPOSIZIONI[giu > 0 ? "sopra" : "terra"];
  const { fumo, vivi } = ambienteEsterno ? { fumo: [], vivi: [] } : ambiente(scena, D, locale, giu, bagliore);

  // le luci vere: poche e senza ombre. La brace della griglia tremola
  const luci = { notte, lume, lampade: [], brace: null };
  for (const [x, y, z, colore, candele, raggio] of D.luci) {
    const l = new THREE.PointLight(colore, candele, raggio, 1.5);
    l.position.set(x, y, z);
    l.layers.enableAll();
    scena.add(l);
    luci.lampade.push(l);
  }
  if (!ambienteEsterno) {
    luci.brace = new THREE.PointLight("#ff7a2e", 5, 5, 1.5);
    luci.brace.position.set(D.griglia[0], 1.3, D.griglia[1]);
    luci.brace.layers.enableAll();
    scena.add(luci.brace);
  }

  // Regia delle luci. `accese` va da 1 (la festa) a 0 (buio): abbassa lampade, chiarore e aloni tutti insieme.
  // Il faro è spento finché non serve: nel primo piano resta lui solo, sul festeggiato.
  const pieno = { notte: notte.intensity, lume: lume.intensity, lampade: luci.lampade.map((l) => l.intensity) };
  const regia = { accese: 1, faro: 0 };
  const faro = new THREE.SpotLight("#ffe9c4", 0, 8, 0.55, 0.7, 1.2);
  faro.layers.enableAll();
  scena.add(faro, faro.target);
  luci.faro = faro;
  /** Lo sparo: le lampade sussultano due volte. Con "riduci movimento" restano ferme. */
  function sussulto() {
    if (ridotto()) return;
    gsap.killTweensOf(regia, "accese");
    gsap
      .timeline()
      .to(regia, { accese: 0.2, duration: 0.05 })
      .to(regia, { accese: 1, duration: 0.1 })
      .to(regia, { accese: 0.45, duration: 0.05 }, 0.3)
      .to(regia, { accese: 1, duration: 0.4, ease: "power2.out" });
  }
  /** La festa va in penombra e un faro dall'alto illumina chi sta in `dove` (i piedi), visto da `occhio`. */
  function faroSu(dove, occhio, altezza = 1.5) {
    const svelto = ridotto() ? 0 : 0.45;
    gsap.killTweensOf(regia);
    gsap.to(regia, { accese: 0.14, faro: 1, duration: svelto, ease: "power2.out" });
    faro.target.position.set(dove.x, dove.y + altezza, dove.z);
    faro.position.set(dove.x + (occhio.x - dove.x) * 0.45, dove.y + altezza + 1.55, dove.z + (occhio.z - dove.z) * 0.45);
  }

  const tutti = cast(CONFIG, D);
  // il ragazzo col telefono sta sul balcone e il festeggiato, dopo lo sparo, se ne va da una porta:
  // in un edificio esterno i due posti sono segnati da nodi vuoti chiamati "balcone" e "porta"
  const porta = { x: 2.0, z: -6.4 };
  if (locale) {
    const balcone = segno("balcone");
    if (balcone) tutti.ragazzo.radice.position.copy(balcone);
    const soglia = segno("porta");
    if (soglia) Object.assign(porta, { x: soglia.x, z: soglia.z });
  } else tutti.ragazzo.radice.position.y = 4.08;
  const giornale = oggetto("giornale", oggetti.giornale);
  giornale.position.set(-0.19, -0.02, 0.04);
  tutti.borsalino.impugna("sx", giornale);
  tutti.borsalino.sguardo(0, -0.8);

  for (const [nome, a] of Object.entries(tutti)) {
    scena.add(a.radice);
    if (nome !== "ragazzo") {
      const o = pezzo(geo.disco(0.36), piatto("#05080f", { transparent: true, opacity: 0.4, depthWrite: false }), { p: [a.radice.position.x, 0.012, a.radice.position.z], r: [-PI / 2, 0, 0] }, false);
      scena.add(o);
      a.ombra = o;
    }
  }
  const bersaglio = tutti.bersaglio;
  const civili = Object.entries(tutti)
    .filter(([nome]) => nome !== "bersaglio")
    .map(([nome, attore]) => ({ nome, attore, etichetta: ETICHETTE[nome] || "Civile" }));

  // palloncini dietro il festeggiato: oro il "3", ceralacca lo "0", che è quello che scoppia
  const [tx, tz] = D.torta;
  const tre = palloncino("3", C.ottone, ...D.palloncini.tre, tx - 0.5, tz);
  const zero = palloncino("0", C.rosso, ...D.palloncini.zero, tx - 0.4, tz + 0.1);
  scena.add(tre, zero);

  const occhioTetto = new THREE.Vector3(2, 13, 52);
  const occhioCameriere = new THREE.Vector3(...D.occhioCameriere);
  const frondeTetto = fronde(scena, occhioTetto);

  /* Piccoli movimenti in ciclo. Con "riduci movimento" restano fermi. */
  const cicli = [];
  function avviaCicli() {
    for (const a of Object.values(tutti)) a.ciclo();
    if (ridotto() || cicli.length) return;
    const su = (obj, vars, tempo) => cicli.push(gsap.to(obj, { ...vars, duration: tempo, ease: "sine.inOut", repeat: -1, yoyo: true }));
    su(tre.userData.pallone.rotation, { z: 0.07 }, 1.9);
    su(zero.userData.pallone.rotation, { z: -0.06 }, 2.3);
    su(tre.position, { y: tre.position.y + 0.04 }, 2.1);
    su(zero.position, { y: zero.position.y + 0.05 }, 1.7);
  }
  function fermaCicli() {
    for (const c of cicli.splice(0)) c.kill();
    for (const a of Object.values(tutti)) a.fermaCiclo();
  }

  let tempo = 0;
  const fermo = ridotto();
  function aggiorna(dt) {
    tempo += dt;
    for (const a of Object.values(tutti)) a.aggiorna(dt);
    for (const m of fumo) {
      const f = (tempo * 0.22 + m.userData.fase) % 1;
      m.position.set(D.griglia[0] + Math.sin(f * 5 + m.userData.fase * 9) * 0.25, 1.25 + f * 2.6, D.griglia[1]);
      m.scale.setScalar(0.14 + f * 0.34);
      m.material.opacity = 0.4 * (1 - f);
    }
    // la regia delle luci
    const q = regia.accese;
    notte.intensity = pieno.notte * (0.55 + 0.45 * q);
    lume.intensity = pieno.lume * (0.12 + 0.88 * q);
    luci.lampade.forEach((l, i) => (l.intensity = pieno.lampade[i] * q));
    faro.intensity = 7 * regia.faro;
    bagliore.regola(0.25 + 0.75 * q);
    if (fermo) return;
    // le luci vivono: le lampadine respirano piano, candele e brace tremolano
    for (const { s, modo, fase } of vivi) {
      const q = modo === "lampadina" ? 0.9 + 0.1 * Math.sin(tempo * 1.3 + fase) : 0.86 + 0.09 * Math.sin(tempo * 9 + fase) + 0.05 * Math.sin(tempo * 23 + fase * 3);
      s.scale.setScalar(s.userData.misura * q);
    }
    if (luci.brace) luci.brace.intensity = 5 * q * (0.82 + 0.12 * Math.sin(tempo * 8) + 0.06 * Math.sin(tempo * 19.7));
  }

  // Dove non si passa camminando: [x, z, raggio]. E i bordi della terrazza.
  const ostacoli = [
    ...D.tavoli.map(([x, z, r]) => [x, z, r + 0.05]),
    ...D.vasi.map(([x, z]) => [x, z, 0.3]),
    ...D.lampade.map(([x, z]) => [x, z, 0.3]),
    ...D.luminarie.map(([, a]) => [a[0], a[2], 0.15]), // pali delle luminarie
    [D.griglia[0], D.griglia[1], 0.9],
    [D.sedia[0], D.sedia[1], 0.45],
    [tx - 0.5, tz, 0.55], [tx + 0.5, tz, 0.55], [tx + 0.2, tz + 0.65, 0.3], // tavolo della torta, regalo
  ];
  if (!locale) ostacoli.push([-3.4, -3.35, 0.1], [7.4, -3.35, 0.1]); // pali della tenda
  for (const [nome, a] of Object.entries(tutti)) {
    if (nome !== "ragazzo") ostacoli.push([a.radice.position.x, a.radice.position.z, 0.45]);
  }
  const recinto = D.recinto;
  // da dove parte lo sguardo: dal tetto si comincia dal cuoco, lontano dal bersaglio; da cameriere, dalla signora
  const guarda = (attore, y) => [attore.radice.position.x, y, attore.radice.position.z];
  const inizio = { tetto: guarda(tutti.cuoco, 1.45), cameriere: guarda(tutti.signora, 1.4) };

  function smonta() {
    gsap.killTweensOf(regia);
    fermaCicli();
    for (const a of Object.values(tutti)) a.ferma();
  }

  return {
    scena,
    tutti,
    bersaglio,
    civili,
    palloncini: { tre, zero },
    porta,
    inizio,
    occhioTetto,
    occhioCameriere,
    frondeTetto,
    avviaCicli,
    fermaCicli,
    aggiorna,
    smonta,
    ostacoli,
    recinto,
    luci,
    sussulto,
    faroSu,
    colori: C,
  };
}

/* ---------- In mano al giocatore ---------- */

function pistolaInCodice() {
  // punta verso -z; origine sopra l'impugnatura
  const g = gruppo();
  const nero = toon("#23262b");
  const acciaio = toon("#3a3d45");
  g.add(pezzo(geo.scatola(0.03, 0.036, 0.13), nero, { p: [0, 0.02, 0] }));
  g.add(pezzo(geo.scatola(0.028, 0.08, 0.036), nero, { p: [0, -0.02, 0.05], r: [0.25, 0, 0] }));
  // silenziatore
  g.add(pezzo(geo.cilindro(0.015, 0.015, 0.12, 10), acciaio, { p: [0, 0.024, -0.12], r: [PI / 2, 0, 0] }));
  // mirino ottico: tubo, campana davanti, oculare dietro, due anelli
  g.add(pezzo(geo.cilindro(0.011, 0.011, 0.11, 10), nero, { p: [0, 0.062, -0.005], r: [PI / 2, 0, 0] }));
  g.add(pezzo(geo.cilindro(0.013, 0.017, 0.035, 12), nero, { p: [0, 0.062, -0.07], r: [PI / 2, 0, 0] }));
  g.add(pezzo(geo.cilindro(0.014, 0.012, 0.025, 12), nero, { p: [0, 0.062, 0.06], r: [PI / 2, 0, 0] }));
  g.add(pezzo(geo.cilindro(0.0125, 0.0125, 0.003, 12), piatto("#a9c2e6"), { p: [0, 0.062, -0.088], r: [PI / 2, 0, 0] }, false));
  for (const z of [-0.035, 0.03]) g.add(pezzo(geo.scatola(0.012, 0.022, 0.012), acciaio, { p: [0, 0.046, z] }, false));
  return g;
}

/* Il coperchio di metallo che nasconde la pistola: una cupola ovale col pomello. Origine al centro della base. */
const COPERCHIO = { a: 0.115, b: 0.19, h: 0.1 };
function coperchioInCodice() {
  const { a, b, h } = COPERCHIO;
  const g = gruppo();
  const argento = toon("#cdd6dc", { side: THREE.DoubleSide });
  const acciaio = toon("#9ba6af");
  g.add(pezzo(geo.calotta(28, 0, PI / 2), argento, { s: [a, h, b] }));
  // il bordo che appoggia sul vassoio
  g.add(pezzo(geo.toro(1, 0.04), acciaio, { p: [0, 0.004, 0], r: [PI / 2, 0, 0], s: [a * 1.01, b * 1.01, 0.12] }, false));
  // un riflesso chiaro, come sul metallo lucidato
  g.add(pezzo(geo.calotta(18, 0.4, 0.3, 0.5, 0.8), piatto("#f6fbfd"), { s: [a * 1.012, h * 1.012, b * 1.012] }, false));
  // il pomello
  g.add(pezzo(geo.cilindro(0.007, 0.011, 0.02, 10), acciaio, { p: [0, h + 0.008, 0] }, false));
  g.add(pezzo(geo.sfera(12), toon("#d9aa52"), { p: [0, h + 0.03, 0], s: 0.016 }));
  g.userData.pomello = [0, h + 0.03, 0];
  return g;
}

/*
 * La mano destra del cameriere: guanto bianco, polsino e manica della giacca bianca da sera, chiusa attorno a quello che tiene.
 * Origine al centro della presa; la cosa impugnata ha l'asse lungo y; l'avambraccio va verso +z, un po' in giù.
 */
function manoInCodice() {
  const g = gruppo();
  const guanto = toon("#f6f3ea");
  // dorso, a destra dell'impugnatura, e palmo che chiude dietro
  g.add(pezzo(geo.sfera(14), guanto, { p: [0.035, -0.004, 0.006], s: [0.019, 0.047, 0.043] }));
  g.add(pezzo(geo.sfera(14), guanto, { p: [0.004, -0.006, 0.052], s: [0.04, 0.042, 0.02] }));
  // tre dita chiuse davanti, l'indice steso lungo il fianco, il pollice a sinistra
  for (const y of [-0.037, -0.017, 0.003]) g.add(pezzo(geo.capsula(0.0098, 0.046, 8), guanto, { p: [0.004, y, -0.034], r: [0, 0, PI / 2] }));
  g.add(pezzo(geo.capsula(0.0095, 0.056, 8), guanto, { p: [0.028, 0.028, -0.036], r: [PI / 2, 0, 0] }));
  g.add(pezzo(geo.capsula(0.0105, 0.04, 8), guanto, { p: [-0.029, 0.022, 0.004], r: [PI / 2, 0, 0.15] }));
  // polsino e manica
  const braccio = gruppo({ p: [0.006, -0.008, 0.058], r: [0.3, 0, 0] });
  braccio.add(pezzo(geo.cilindro(0.043, 0.04, 0.04, 14), toon("#ffffff"), { p: [0, 0, 0.03], r: [PI / 2, 0, 0] }));
  braccio.add(pezzo(geo.cilindro(0.06, 0.047, 0.5, 14), toon("#efe8d8"), { p: [0, 0, 0.3], r: [PI / 2, 0, 0] }));
  g.add(braccio);
  return g;
}

/** Le versioni in codice dei pezzi che stanno sul vassoio: servono al provino (strumenti/provino.html) per il confronto. */
export const pezziInMano = { pistola: pistolaInCodice, coperchio: coperchioInCodice, mano: manoInCodice };

/**
 * Il vassoio che l'infiltrato tiene davanti a sé: va attaccato alla camera.
 * Sopra ci sono uno spritz e un coperchio di metallo; sotto il coperchio, la pistola col mirino ottico.
 * userData: pistola, coperchio, mano (nascosta finché non serve) e le pose del gesto, in coordinate del vassoio.
 */
export function vassoioInMano() {
  const g = gruppo({ p: [0.02, -0.295, -0.62] });
  // un vassoio largo: deve reggere il coperchio e lo spritz senza che si tocchino
  g.add(gruppo({ s: 1.2 }, oggetto("vassoio", () => oggetti.vassoio(0))));
  const piano = 0.021;
  g.add(gruppo({ p: [-0.105, piano - 0.001, -0.03] }, oggetto("spritz", oggetti.spritz)));
  // la pistola è coricata sul fianco, tutta sotto il coperchio
  const riposo = { x: 0.07, y: piano + 0.018, z: 0.03, giro: PI / 2 };
  const pistola = gruppo({ p: [riposo.x, riposo.y, riposo.z], r: [0, 0, riposo.giro] }, oggetto("pistola", pistolaInCodice));
  g.add(pistola);
  const coperchio = gruppo({ p: [riposo.x - 0.0095, piano, riposo.z - 0.05] }, oggetto("coperchio", coperchioInCodice));
  g.add(coperchio);
  const mano = oggetto("mano", manoInCodice);
  mano.visible = false;
  g.add(mano);

  const pomello = [coperchio.position.x, coperchio.position.y + COPERCHIO.h + 0.03, coperchio.position.z];
  // la mano arriva da destra, lungo la direzione del suo avambraccio
  const giro = [-0.45, 0.6, 0];
  const lungo = [0.539, 0.077, 0.838];
  g.userData.pistola = pistola;
  g.userData.coperchio = coperchio;
  g.userData.mano = mano;
  g.userData.riposo = riposo;
  g.userData.pose = {
    // 1. sul pomello del coperchio, partendo da fuori campo
    fuori: { p: pomello.map((v, i) => v + lungo[i] * 0.5), r: giro },
    pomello: { p: pomello, r: giro },
    // 2. il coperchio si alza e se ne va a destra
    alzato: { p: [pomello[0] + 0.02, pomello[1] + 0.13, pomello[2] + 0.03], r: [-0.45, 0.6, -0.2] },
    via: { p: [pomello[0] + 0.5, pomello[1] + 0.2, pomello[2] + 0.36], r: [-0.5, 0.8, -0.7] },
    // 3. sull'impugnatura (coordinate della pistola), arrivando da dietro
    presa: { p: [0, -0.022, 0.05], r: [0.15, 0, 0] },
    arrivo: { p: [0, -0.2, 0.42], r: [0.15, 0, 0] },
  };
  // la pistola si fa vedere di profilo, a mezz'aria, poi sale all'occhio
  g.userData.inVista = { x: 0.03, y: 0.225, z: -0.1, giro: 1.25 };
  g.userData.inMano = { x: 0, y: 0.19, z: 0.27, giro: 0 };
  return g;
}
