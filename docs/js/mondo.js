// Il mondo 3D: la terrazza del locale a mezzogiorno, il festeggiato, i figuranti,
// i palloncini "3" e "0". Unità: metri. Il locale guarda verso +z, dove stanno
// il tetto del tiratore e il cameriere infiltrato.

import { THREE, toon, piatto, pezzo, gruppo, geo, tela, ombra, luce, INCHIOSTRO } from "./tre.js";
import { opzioniBersaglio, oggetti } from "./pupazzo.js";
import { creaAttore, oggetto, modelloStatico } from "./attori.js";
import { ridotto } from "./util.js";

const PI = Math.PI;

const C = {
  cielo: "#7cc6d6",
  muro: "#e9a15b",
  persiane: "#1f6f5c",
  pietra: "#dcc9a6",
  prato: "#8fbf6a",
  tetto: "#b5533c",
  ferro: "#23262b",
  tovaglia: "#f4f1ea",
  rosso: "#e0281e",
  giallo: "#f2b705",
  viola: "#5b3fa6",
};

/*
 * Dove sta ogni cosa. "terra" è la festa sulla terrazza davanti al locale. "sopra" è la stessa festa, più
 * raccolta, su una terrazza in alto di un edificio esterno (modelli.js > scena.locale, con un nodo "terrazza"):
 * l'edificio viene spostato finché quella terrazza è qui, a quota zero, col centro in CENTRO_SOPRA.
 * Tavoli: [x, z, raggio]. Vasi: [x, z, altezza]. Cipressi: [x, z, altezza]. Griglia e sedia: [x, z, giro].
 * Personaggi: [x, z, giro]. Festoni: da un punto [x, y, z] alla cima del palo.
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
    festoni: [[-7.5, 3.6, -5.9], [11, 3.5, -0.5]],
    palloncini: { tre: [4.72, 1.86, -3.85], zero: [5.47, 1.6, -3.6] },
    cast: { bersaglio: [5.2, -3.0, -0.55], cuoco: [-8.2, -2.5, -2.2], signora: [-4.4, -2.3, 0.75], calvo: [-3.3, -1.9, -0.9], cameriere: [-0.7, -1.5, 0.25], ragazzo: [2.3, -1.0, 1.15], nonna: [8.3, -2.3, -0.8], borsalino: [2, -5.6, 0] },
    occhioCameriere: [0.6, 1.62, 2.6],
    recinto: { x: [-11, 13.8], z: [-5.2, 5.0] },
  },
  // la terrazza in alto è 7,5 × 6,7 m: da x -2,25 a 5,25 e da z -4,85 a 1,85. Cuoco e griglia stanno sul ballatoio a sinistra.
  sopra: {
    tavoli: [[-1.1, -3.0, 0.45], [0.2, 0.5, 0.42]],
    vasi: [[4.9, 1.5, 0.9], [4.9, -4.45, 1.2]],
    cipressi: [[-15.5, -6, 6.5], [-17, -2, 5], [15.8, -5, 7], [17.2, -1, 5.4]],
    griglia: [-4.3, -4.05, 0.2],
    torta: [3.6, -3.8],
    sedia: [4.55, -2.3, -1.0],
    festoni: [[4.9, 3.0, -4.7], [-1.95, 3.5, 1.5]],
    palloncini: { tre: [1.82, 1.86, -4.15], zero: [2.57, 1.6, -3.9] },
    cast: { bersaglio: [2.3, -3.3, -0.55], cuoco: [-3.3, -3.55, -2.2], signora: [-1.5, -1.8, 0.75], calvo: [-0.4, -1.4, -0.9], cameriere: [1.1, -1.5, 0.25], ragazzo: [4.35, -0.8, -0.5], nonna: [4.55, -2.3, -1.0], borsalino: [-8.5, -4.5, 0] },
    occhioCameriere: [3.9, 1.62, 1.1],
    recinto: { x: [-1.9, 4.9], z: [-4.4, 1.45] },
  },
};

/* ---------- Texture ---------- */

function texPiastrelle(profonda = 13) {
  return tela(
    128,
    128,
    (c, W, H) => {
      c.fillStyle = C.pietra;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = ombra(C.pietra, 0.22);
      c.lineWidth = 3;
      c.strokeRect(0, 0, W, H);
    },
    { ripeti: [26, Math.round((profonda * 18) / 13)] },
  );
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
    c.font = `400 170px "Bowlby One", Impact, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 16;
    c.lineJoin = "round";
    c.strokeStyle = INCHIOSTRO;
    c.save();
    c.translate(W * 0.25, H * 0.5);
    c.scale(0.5, 1); // l'equatore della sfera allarga le forme: le stringo
    c.strokeText(cifra, 0, 6);
    c.fillStyle = "#ffffff";
    c.fillText(cifra, 0, 6);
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

function tavolo(x, z, r = 0.5) {
  const esterno = modelloStatico("tavolo");
  if (esterno) return gruppo({ p: [x, 0, z], s: r / 0.5 }, esterno);
  const g = gruppo({ p: [x, 0, z] });
  g.add(pezzo(geo.cilindro(r, r * 1.08, 0.74, 20), toon(C.tovaglia), { p: [0, 0.37, 0] }));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2 + x;
    g.add(pezzo(geo.sfera(10), toon("#f26b1d"), { p: [Math.cos(a) * r * 0.5, 0.8, Math.sin(a) * r * 0.5], s: [0.04, 0.05, 0.04] }, false));
  }
  g.add(pezzo(geo.cilindro(0.12, 0.12, 0.012, 14), toon("#ffffff"), { p: [0, 0.75, 0] }, false));
  return g;
}

function vaso(x, z, alto = 1) {
  const esterno = modelloStatico("vaso");
  if (esterno) return gruppo({ p: [x, 0, z], s: [1, alto, 1] }, esterno);
  const g = gruppo({ p: [x, 0, z] });
  g.add(pezzo(geo.cilindro(0.2, 0.15, 0.36, 12), toon("#b5533c"), { p: [0, 0.18, 0] }));
  g.add(pezzo(geo.cilindro(0.025, 0.03, 0.5 * alto, 6), toon("#6b4a2a"), { p: [0, 0.36 + 0.25 * alto, 0] }, false));
  g.add(pezzo(geo.sfera(12), toon("#2f7a4a"), { p: [0, 0.5 + 0.55 * alto, 0], s: [0.34, 0.4 * alto, 0.34] }));
  g.add(pezzo(geo.sfera(10), toon("#3c9159"), { p: [0.14, 0.72 + 0.55 * alto, 0.1], s: 0.2 }));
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
  // filo fino al peso sul tavolo
  const dx = xFilo - x;
  const dz = zFilo - z;
  const lungo = Math.hypot(dx, y - 0.78 - 0.34, dz);
  const filo = pezzo(geo.cilindro(0.006, 0.006, 1, 5), piatto(INCHIOSTRO), {}, false);
  filo.scale.y = lungo;
  filo.position.set(dx / 2, -(y - 0.78) / 2 - 0.17, dz / 2);
  filo.lookAt(new THREE.Vector3(x + dx, 0.78, z + dz));
  filo.rotateX(PI / 2);
  g.add(filo);
  g.userData.pallone = pallone;
  g.userData.colore = colore;
  return g;
}

/** Il locale disegnato in codice, con la tenda a righe e i suoi pali. */
function localeInCodice(scena) {
  // il locale
  const casa = gruppo({ p: [2, 0, -9] });
  casa.add(pezzo(geo.scatola(20, 8.5, 6), toon(C.muro), { p: [0, 4.25, 0] }));
  casa.add(pezzo(geo.scatola(20.15, 0.8, 6.15), toon(ombra(C.muro, 0.28)), { p: [0, 0.4, 0] }, false));
  casa.add(pezzo(geo.scatola(21.2, 0.4, 7.2), toon(C.tetto), { p: [0, 8.7, 0] }));
  casa.add(pezzo(geo.scatola(1.1, 1.2, 1.1), toon(ombra(C.muro, 0.15)), { p: [-6, 9.4, -0.5] }));
  const zF = 3.02;
  // porte al piano terra
  for (const x of [-5.2, 0, 5.2]) {
    casa.add(pezzo(geo.scatola(2.0, 2.9, 0.1), toon(luce(C.muro, 0.5)), { p: [x, 1.45, zF] }));
    casa.add(pezzo(geo.scatola(1.6, 2.6, 0.12), toon("#2b2118"), { p: [x, 1.3, zF + 0.01] }, false));
  }
  // finestre con le persiane aperte
  for (const x of [-7.4, -3.4, 3.4, 7.4]) {
    casa.add(pezzo(geo.scatola(1.25, 1.8, 0.1), toon("#3d5a73"), { p: [x, 5.9, zF] }));
    casa.add(pezzo(geo.scatola(1.45, 0.14, 0.2), toon(luce(C.muro, 0.5)), { p: [x, 4.93, zF + 0.04] }));
    for (const v of [-1, 1]) casa.add(pezzo(geo.scatola(0.62, 1.8, 0.08), toon(C.persiane), { p: [x + v * 0.95, 5.9, zF + 0.03] }));
  }
  // balcone con la portafinestra
  casa.add(pezzo(geo.scatola(1.5, 2.6, 0.1), toon("#3d5a73"), { p: [0, 5.4, zF] }));
  for (const v of [-1, 1]) casa.add(pezzo(geo.scatola(0.72, 2.6, 0.08), toon(C.persiane), { p: [v * 1.12, 5.4, zF + 0.03] }));
  casa.add(pezzo(geo.scatola(3.2, 0.16, 1.2), toon(luce(C.muro, 0.35)), { p: [0, 4.0, zF + 0.6] }));
  const ringhiera = gruppo({ p: [0, 4.08, zF + 1.15] });
  ringhiera.add(pezzo(geo.scatola(3.2, 0.07, 0.07), toon(C.ferro), { p: [0, 0.95, 0] }, false));
  for (let i = 0; i <= 10; i++) ringhiera.add(pezzo(geo.scatola(0.04, 0.95, 0.04), toon(C.ferro), { p: [-1.58 + i * 0.316, 0.47, 0] }, false));
  casa.add(ringhiera);
  scena.add(casa);

  // tenda a righe sopra la terrazza
  const tenda = gruppo({ p: [2, 3.35, -4.7], r: [0.3, 0, 0] });
  tenda.add(pezzo(geo.scatola(11, 0.06, 2.9), toon("#ffffff", { map: texRighe(C.rosso, "#fbf7ee", 11) }), {}));
  tenda.add(pezzo(geo.scatola(11, 0.34, 0.05), toon("#ffffff", { map: texRighe(C.rosso, "#fbf7ee", 11) }), { p: [0, -0.18, 1.45] }));
  scena.add(tenda);
  for (const x of [-3.4, 7.4]) scena.add(pezzo(geo.cilindro(0.04, 0.04, 2.95, 8), toon(C.ferro), { p: [x, 1.47, -3.35] }, false));
}

function ambiente(scena, D, locale, giu) {
  const sopra = giu > 0;
  // quello che sta per terra: con la festa in alto scende di quanto è alta la terrazza
  const terra = gruppo({ p: [0, -giu, 0] });
  scena.add(terra);
  // terra
  terra.add(pezzo(geo.piano(1, 1), toon(C.prato), { p: [0, -0.03, -10], r: [-PI / 2, 0, 0], s: [220, 160, 1] }, false));
  if (!sopra) {
    // con un edificio esterno le piastrelle si fermano alla sua facciata
    const fondo = locale ? -6 : -7.5;
    scena.add(pezzo(geo.piano(1, 1), toon("#ffffff", { map: texPiastrelle(5.5 - fondo) }), { p: [1.5, 0, (5.5 + fondo) / 2], r: [-PI / 2, 0, 0], s: [26, 5.5 - fondo, 1] }, false));
    scena.add(pezzo(geo.scatola(26.2, 0.12, 0.3), toon(ombra(C.pietra, 0.2)), { p: [1.5, -0.02, 5.5] }));
  }

  // il locale in codice, se non c'è un edificio esterno
  if (!locale) localeInCodice(scena);

  // festoni
  const colori = [C.rosso, C.giallo, C.viola, C.persiane, "#ffffff"];
  const a = new THREE.Vector3(...D.festoni[0]);
  if (locale && !sopra) a.x = -5.7; // lo spigolo dell'edificio esterno
  const b = new THREE.Vector3(...D.festoni[1]);
  for (let i = 1; i < 22; i++) {
    const t = i / 22;
    const p = a.clone().lerp(b, t);
    p.y -= Math.sin(t * PI) * 0.75;
    scena.add(pezzo(geo.cono(0.13, 0.26, 3), toon(colori[i % colori.length], { side: THREE.DoubleSide }), { p: [p.x, p.y, p.z], r: [PI, 0.6, 0], s: [1, 1, 0.12] }, false));
  }
  scena.add(pezzo(geo.cilindro(0.05, 0.06, 3.6, 8), toon(C.ferro), { p: [b.x, 1.8, b.z] }, false));

  // tavoli, piante
  for (const [x, z, r] of D.tavoli) scena.add(tavolo(x, z, r));
  for (const [x, z, alto] of D.vasi) scena.add(vaso(x, z, alto));

  // griglia con il fumo
  const [gx, gz, gGiro] = D.griglia;
  const griglia = arredo("griglia", { p: [gx, 0, gz], r: [0, gGiro, 0] }, () => {
  const griglia = gruppo({ p: [gx, 0, gz], r: [0, gGiro, 0] });
  griglia.add(pezzo(geo.scatola(1.3, 0.34, 0.7), toon("#3a3d45"), { p: [0, 0.86, 0] }));
  griglia.add(pezzo(geo.scatola(1.2, 0.03, 0.6), toon("#e8642a"), { p: [0, 1.04, 0] }, false));
  for (const [x, z] of [[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]]) griglia.add(pezzo(geo.cilindro(0.03, 0.03, 0.7, 6), toon("#3a3d45"), { p: [x, 0.35, z] }, false));
  for (const x of [-0.35, 0, 0.35]) griglia.add(pezzo(geo.capsula(0.04, 0.3, 6), toon("#9a4a2c"), { p: [x, 1.09, 0], r: [PI / 2, 0, 0] }));
  return griglia;
  });
  scena.add(griglia);
  const fumo = [];
  for (let i = 0; i < 5; i++) {
    const m = pezzo(geo.sfera(10), piatto("#f4f1ea", { transparent: true, opacity: 0.7, depthWrite: false }), { p: [gx, 1.3, gz], s: 0.2 }, false);
    m.userData.fase = i / 5;
    fumo.push(m);
    scena.add(m);
  }

  // tavolo della torta
  const torta = arredo("tavoloTorta", { p: [D.torta[0], 0, D.torta[1]] }, () => {
  const torta = gruppo({ p: [D.torta[0], 0, D.torta[1]] });
  torta.add(pezzo(geo.scatola(1.5, 0.76, 0.8), toon(C.tovaglia), { p: [0, 0.38, 0] }));
  torta.add(pezzo(geo.cilindro(0.26, 0.26, 0.17, 20), toon("#fbf1dc"), { p: [0, 0.85, 0] }));
  torta.add(pezzo(geo.cilindro(0.17, 0.17, 0.14, 20), toon("#f3a9b6"), { p: [0, 1.0, 0] }));
  for (const [x, z] of [[-0.06, 0.03], [0.06, -0.02], [0, -0.07]]) {
    torta.add(pezzo(geo.cilindro(0.012, 0.012, 0.1, 6), toon("#ffffff"), { p: [x, 1.12, z] }, false));
    torta.add(pezzo(geo.sfera(6), piatto(C.giallo), { p: [x, 1.19, z], s: [0.014, 0.024, 0.014] }, false));
  }
  torta.add(pezzo(geo.scatola(0.26, 0.2, 0.22), toon(C.viola), { p: [0.5, 0.86, 0.05] }));
  torta.add(pezzo(geo.scatola(0.27, 0.05, 0.05), toon(C.giallo), { p: [0.5, 0.94, 0.05] }, false));
  torta.add(pezzo(geo.scatola(0.3, 0.26, 0.3), toon(C.rosso), { p: [0.2, 0.13, 0.65] }));
  torta.add(pezzo(geo.scatola(0.31, 0.06, 0.06), toon("#ffffff"), { p: [0.2, 0.25, 0.65] }, false));
  return torta;
  });
  scena.add(torta);

  // sedia della nonna
  const [sx, sz, sGiro] = D.sedia;
  const sedia = arredo("sedia", { p: [sx, 0, sz], r: [0, sGiro, 0] }, () => {
  const sedia = gruppo({ p: [sx, 0, sz], r: [0, sGiro, 0] });
  sedia.add(pezzo(geo.scatola(0.5, 0.06, 0.5), toon("#8a5a2e"), { p: [0, 0.46, 0] }));
  sedia.add(pezzo(geo.scatola(0.5, 0.6, 0.06), toon("#8a5a2e"), { p: [0, 0.78, -0.24] }));
  for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) sedia.add(pezzo(geo.scatola(0.05, 0.46, 0.05), toon("#8a5a2e"), { p: [x, 0.23, z] }, false));
  return sedia;
  });
  scena.add(sedia);

  // lontano: cipressi, colline, campanile, nuvole
  for (const [x, z, h] of D.cipressi) {
    terra.add(arredo("cipresso", { p: [x, 0, z], s: h / 6 }, () => pezzo(geo.cono(0.85, h, 10), toon("#245c3d"), { p: [x, h / 2, z] })));
  }
  const colline = [
    [-38, -90, 70, 17, "#7fae6a"],
    [30, -110, 90, 22, "#8fbb78"],
    [80, -80, 60, 13, "#74a362"],
    [-90, -70, 60, 12, "#74a362"],
  ];
  for (const [x, z, r, h, col] of colline) terra.add(pezzo(geo.sfera(20), toon(col), { p: [x, -3, z], s: [r, h, r * 0.5] }, false));
  const campanile = gruppo({ p: [-15, 0, -42] });
  campanile.add(pezzo(geo.scatola(2.6, 13, 2.6), toon("#f1dcb4"), { p: [0, 6.5, 0] }));
  campanile.add(pezzo(geo.scatola(1.0, 1.7, 0.2), toon("#3d2b1c"), { p: [0, 11, 1.25] }, false));
  campanile.add(pezzo(geo.cono(2.2, 3, 4), toon(C.tetto), { p: [0, 14.5, 0], r: [0, PI / 4, 0] }));
  terra.add(campanile);
  for (const [x, y, z, s] of [[-30, 26, -95, 9], [22, 30, -100, 12], [60, 24, -90, 8]]) {
    scena.add(pezzo(geo.sfera(12), piatto("#ffffff"), { p: [x, y, z], s: [s, s * 0.28, s * 0.5] }, false));
    scena.add(pezzo(geo.sfera(12), piatto("#ffffff"), { p: [x + s * 0.6, y - s * 0.06, z], s: [s * 0.7, s * 0.2, s * 0.4] }, false));
  }

  return { fumo };
}

/** Fronde scure vicine all'obiettivo, per chi guarda dal tetto: danno profondità. */
function fronde(scena, occhio) {
  const g = gruppo();
  const scuro = piatto("#12332b");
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
  return {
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
    cuoco: P(
      "cuoco",
      ...D.cast.cuoco,
      {
        pelle: "#d99a6c",
        capelli: { stile: "corti", colore: "#5a3a22" },
        barba: "baffi",
        cappello: { tipo: "cuoco" },
        camicia: "#ffffff",
        grembiule: "#dfe5ea",
        pantaloni: "#3a4252",
        espressione: "sorriso",
        posa: { dx: { s: [-0.7, 0, 0.1], g: -0.8 } },
      },
      ["dx", oggetto("pinze", oggetti.pinze)],
      (p, su) => su(p.braccia.dx.gomito.rotation, { x: -1.25 }, 0.7),
    ),
    signora: P(
      "signora",
      ...D.cast.signora,
      {
        pelle: "#f0c4a0",
        capelli: { stile: "lunghi", colore: "#7a3b1e" },
        cappello: { tipo: "paglia", colore: "#f0cf7a", fascia: "#e0281e" },
        gonna: "#d6262b",
        scarpe: "#b01d22",
        collana: "#ffffff",
        maniche: "arrotolate",
        camicia: "#d6262b",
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
    calvo: P(
      "calvo",
      ...D.cast.calvo, {
      pelle: "#e2a77c",
      capelli: { stile: "calvo", colore: "#9a9aa2" },
      occhiali: true,
      camicia: "#9cc3e0",
      maniche: "arrotolate",
      pantaloni: "#6b5a45",
      scarpe: "#4a3424",
      espressione: "sorpreso",
      posa: { dx: { s: [-0.5, 0, 0.5], g: -1.2 }, sx: { s: [-0.4, 0, 0.4], g: -1.0 } },
    }, null, (p, su) => {
      su(p.braccia.dx.spalla.rotation, { x: -0.9 }, 0.5);
      su(p.braccia.sx.gomito.rotation, { x: -1.6 }, 0.62);
    }),
    cameriere: P(
      "cameriere",
      ...D.cast.cameriere,
      {
        pelle: "#c98d62",
        capelli: { stile: "corti", colore: "#1c1c1c" },
        camicia: "#f6f3ec",
        gilet: "#1b1b1f",
        papillon: { colore: "#1b1b1f" },
        pantaloni: "#1b1b1f",
        scarpe: "#111111",
        espressione: "neutro",
        posa: { sx: { s: [-0.2, 0, 0.5], g: -2.3 }, dx: { s: [0.35, 0, 0.05], g: -0.9 } },
      },
      ["sx", oggetto("vassoio", oggetti.vassoio)],
      (p, su) => su(p.corpo.rotation, { y: 0.14 }, 2.2),
    ),
    ragazzo: P(
      "ragazzo",
      ...D.cast.ragazzo,
      {
        pelle: "#eab896",
        capelli: { stile: "corti", colore: "#6b4a2a" },
        cappello: { tipo: "visiera", colore: "#2f6fb5" },
        camicia: "#f2b705",
        maniche: "arrotolate",
        pantaloni: "#3f5f8a",
        scarpe: "#f6f3ec",
        espressione: "sorriso",
        altezza: 0.9,
        posa: { sx: { s: [-1.25, 0, -0.1], g: -1.0 } },
      },
      ["sx", oggetto("telefono", oggetti.telefono)],
      (p, su) => su(p.corpo.position, { y: 0.03 }, 0.45),
    ),
    nonna: P(
      "nonna",
      ...D.cast.nonna, {
      pelle: "#eec3a6",
      capelli: { stile: "raccolti", colore: "#cfcbd6" },
      occhiali: true,
      gonna: "#6b4fa0",
      camicia: "#6b4fa0",
      scarpe: "#3d2b63",
      collana: "#ffffff",
      espressione: "beato",
      seduto: true,
      altezza: 0.93,
      posa: { dx: { s: [-0.5, 0, 0.02], g: -1.0 }, sx: { s: [-0.5, 0, 0.02], g: -1.0 } },
    }, null, (p, su) => su(p.testa.rotation, { x: 0.16 }, 1.6)),
    borsalino: P(
      "borsalino",
      ...D.cast.borsalino, {
        pelle: "#d9a078",
        capelli: { stile: "corti", colore: "#3b2a1c" },
        barba: "baffi",
        cappello: { tipo: "borsalino", colore: "#6e5a48", fascia: "#2b2118" },
        camicia: "#f6f3ec",
        giacca: "#8a6d4e",
        pantaloni: "#5c4a38",
        espressione: "neutro",
      posa: { dx: { s: [-0.75, 0, -0.2], g: -1.15 }, sx: { s: [-0.75, 0, -0.2], g: -1.15 } },
    }, null, (p, su) => su(p.testa.rotation, { y: 0.2 }, 3.1)),
  };
}

const ETICHETTE = {
  cuoco: "Civile: il cuoco",
  signora: "Civile",
  calvo: "Civile",
  cameriere: "Civile: un collega",
  ragazzo: "Civile",
  nonna: "Civile: la nonna",
  borsalino: "Civile",
};

/* ---------- Il mondo ---------- */

export function creaMondo(CONFIG) {
  const scena = new THREE.Scene();
  scena.background = new THREE.Color(C.cielo);

  const ambienteLuce = new THREE.AmbientLight("#ffffff", 0.95);
  const sole = new THREE.DirectionalLight("#fff6e0", 2.5);
  sole.position.set(-7, 12, 9);
  ambienteLuce.layers.enableAll();
  sole.layers.enableAll();
  scena.add(ambienteLuce, sole);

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
  const { fumo } = ambienteEsterno ? { fumo: [] } : ambiente(scena, D, locale, giu);

  const tutti = cast(CONFIG, D);
  // l'uomo col borsalino sta sul balcone e il festeggiato, dopo lo sparo, se ne va da una porta:
  // in un edificio esterno i due posti sono segnati da nodi vuoti chiamati "balcone" e "porta"
  const porta = { x: 2.0, z: -6.4 };
  if (locale) {
    const balcone = segno("balcone");
    if (balcone) tutti.borsalino.radice.position.copy(balcone);
    const soglia = segno("porta");
    if (soglia) Object.assign(porta, { x: soglia.x, z: soglia.z });
  } else tutti.borsalino.radice.position.y = 4.08;
  const giornale = oggetto("giornale", oggetti.giornale);
  giornale.position.set(-0.19, -0.02, 0.04);
  tutti.borsalino.impugna("sx", giornale);
  tutti.borsalino.sguardo(0, -0.8);

  for (const [nome, a] of Object.entries(tutti)) {
    scena.add(a.radice);
    if (nome !== "borsalino") {
      const o = pezzo(geo.disco(0.36), piatto("#2a1a4a", { transparent: true, opacity: 0.26, depthWrite: false }), { p: [a.radice.position.x, 0.012, a.radice.position.z], r: [-PI / 2, 0, 0] }, false);
      scena.add(o);
      a.ombra = o;
    }
  }
  const bersaglio = tutti.bersaglio;
  const civili = Object.entries(tutti)
    .filter(([nome]) => nome !== "bersaglio")
    .map(([nome, attore]) => ({ nome, attore, etichetta: ETICHETTE[nome] || "Civile" }));

  // palloncini dietro il festeggiato: lo "0" è quello che scoppia
  const [tx, tz] = D.torta;
  const tre = palloncino("3", C.giallo, ...D.palloncini.tre, tx - 0.5, tz);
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
  function aggiorna(dt) {
    tempo += dt;
    for (const a of Object.values(tutti)) a.aggiorna(dt);
    for (const m of fumo) {
      const f = (tempo * 0.22 + m.userData.fase) % 1;
      m.position.set(D.griglia[0] + Math.sin(f * 5 + m.userData.fase * 9) * 0.25, 1.25 + f * 2.6, D.griglia[1]);
      m.scale.setScalar(0.14 + f * 0.34);
      m.material.opacity = 0.7 * (1 - f);
    }
  }

  // Dove non si passa camminando: [x, z, raggio]. E i bordi della terrazza.
  const ostacoli = [
    ...D.tavoli.map(([x, z, r]) => [x, z, r + 0.05]),
    ...D.vasi.map(([x, z]) => [x, z, 0.3]),
    [D.griglia[0], D.griglia[1], 0.9],
    [tx - 0.5, tz, 0.55], [tx + 0.5, tz, 0.55], [tx + 0.2, tz + 0.65, 0.3], // tavolo della torta, regalo
    [D.festoni[1][0], D.festoni[1][2], 0.15], // palo dei festoni
  ];
  if (!locale) ostacoli.push([-3.4, -3.35, 0.1], [7.4, -3.35, 0.1]); // pali della tenda
  for (const [nome, a] of Object.entries(tutti)) {
    if (nome !== "borsalino") ostacoli.push([a.radice.position.x, a.radice.position.z, 0.45]);
  }
  const recinto = D.recinto;
  // da dove parte lo sguardo: dal tetto si comincia dal cuoco, lontano dal bersaglio; da cameriere, dalla signora
  const guarda = (attore, y) => [attore.radice.position.x, y, attore.radice.position.z];
  const inizio = { tetto: guarda(tutti.cuoco, 1.45), cameriere: guarda(tutti.signora, 1.4) };

  function smonta() {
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
  g.add(pezzo(geo.cilindro(0.0125, 0.0125, 0.003, 12), piatto("#7cc6d6"), { p: [0, 0.062, -0.088], r: [PI / 2, 0, 0] }, false));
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
 * La mano destra del cameriere: guanto bianco, polsino e manica nera, chiusa attorno a quello che tiene.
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
  braccio.add(pezzo(geo.cilindro(0.06, 0.047, 0.5, 14), toon("#1b1d22"), { p: [0, 0, 0.3], r: [PI / 2, 0, 0] }));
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
