// Minigioco d'attesa in pixel art: il festeggiato, sul tetto, spara ai suoi anni dall'1 al 29, in ordine.
// Riempie il tempo in cui il telefono scarica i modelli 3D (anche un minuto): al 29 parte la busta.
// Se più avanti il mirino non è ancora pronto si fa un altro giro (dati.giro = 2), che finisce da solo
// appena lo è (dati.pronto) e poi chiama dati.fine.
// I disegni sono qui sotto, in lettere; si sostituiscono con PNG da config.js (minigioco.sprite).

import { h, creaScena, ridotto } from "../util.js";
import { suoni } from "../audio.js";

const ULTIMO = 29;
/** "il 7", "l'8": l'articolo davanti a un numero. */
const il = (n) => ([1, 8, 11].includes(n) ? `l'${n}` : `il ${n}`);

/* ---------- Disegni: ogni lettera è un pixel del colore in TINTE, il punto è vuoto ---------- */

const TINTE = {
  k: "#0a0e17", // contorno
  h: "#2b2118", // capelli
  s: "#e0a982", // pelle
  S: "#b97b58", // pelle in ombra
  b: "#3b2417", // barba
  e: "#22150c", // occhi
  g: "#0a0e17", // montatura degli occhiali
  o: "#e2bd6a", // oro: ponte degli occhiali
  w: "#efe6d2", // camicia
  j: "#1b1f2a", // smoking
  J: "#3a4152", // bottone
  p: "#b4645a", // labbra
};

// Il festeggiato senza braccia: quello con la pistola e quello lungo il fianco li disegna il gioco.
const FESTEGGIATO = [
  "....kkkkkk....",
  "...khhhhhhk...",
  "..khhhhhhhhk..",
  "..khhhhhhhhk..",
  "..khsssssshk..",
  "..kgggssgggk..",
  "..kgegoogegk..",
  "..kgggssgggk..",
  "..ksssSSsssk..",
  "..ksbbbbbbsk..",
  "..kbbbppbbbk..",
  "...kbbbbbbk...",
  "....kbbbbk....",
  "..kjwwkkwwjk..",
  "..kjjwkkwjjk..",
  "..kjjjwwjjjk..",
  "..kjjjwwjjjk..",
  "..kjjjJJjjjk..",
  "..kjjjjjjjjk..",
  "..kkjjjjjjkk..",
  "...kjjkkjjk...",
  "...kjjkkjjk...",
  "...kjjkkjjk...",
  "..kkkk..kkkk..",
];

const PALLONCINO = [
  "....kkkkk....",
  "..kkrrrrrkk..",
  ".krrwwrrrrrk.",
  ".krwwrrrrrrk.",
  "krrwrrrrrrrrk",
  "krrrrrrrrrrrk",
  "krrrrrrrrrrrk",
  "krrrrrrrrrrrk",
  "krrrrrrrrrrrk",
  "krrrrrrrrrrRk",
  ".krrrrrrrrRk.",
  ".krrrrrrrRRk.",
  "..krrrrrRRk..",
  "...kkrrRkk...",
  ".....kRk.....",
  "....kRRRk....",
];

const BOTTIGLIA = [
  "...kkk...",
  "...kok...",
  "...kok...",
  "..kkokk..",
  "..kgggk..",
  "..kgggk..",
  "..kgGgk..",
  ".kgggggk.",
  "kgggggggk",
  "kgGgggggk",
  "kwwwwwwwk",
  "kwwwwwwwk",
  "kwwwwwwwk",
  "kwwwwwwwk",
  "kwwwwwwwk",
  "kwwwwwwwk",
  "kwwwwwwwk",
  "kgGgggggk",
  "kgGgggggk",
  "kgggggggk",
  "kgggggggk",
  ".kkkkkkk.",
];

const TABELLONE = [
  ".....kkkkk.....",
  "...kkrrrrrkk...",
  "..krrrrrrrrrk..",
  ".krrwwwwwwwrrk.",
  ".krwwwwwwwwwrk.",
  "krrwwwwwwwwwrrk",
  "krwwwwwwwwwwwrk",
  "krwwwwwwwwwwwrk",
  "krwwwwwwwwwwwrk",
  "krrwwwwwwwwwrrk",
  ".krwwwwwwwwwrk.",
  ".krrwwwwwwwrrk.",
  "..krrrrrrrrrk..",
  "...kkrrrrrkk...",
  ".....kkkkk.....",
];

// Carattere a 3x5: 15 cifre per lettera, riga per riga.
const FONT = {
  0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001",
  5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111",
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", J: "001001001101010",
  K: "101101110101101", L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010",
  P: "110101110100100", Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101", Y: "101101010010010",
  Z: "111001010100111", "!": "010010010000010", "?": "110001010000010", ".": "000000000000010", ",": "000000000010100",
  ":": "000010000010000", "%": "101001010100101", "/": "001001010100100", "-": "000000111000000", "'": "010010000000000",
  " ": "000000000000000",
};

/** Da righe di lettere a un'immagine. */
function disegno(righe, tinte) {
  const c = document.createElement("canvas");
  c.width = righe[0].length;
  c.height = righe.length;
  const x = c.getContext("2d");
  righe.forEach((r, y) =>
    [...r].forEach((ch, i) => {
      if (!tinte[ch]) return;
      x.fillStyle = tinte[ch];
      x.fillRect(i, y, 1, 1);
    }),
  );
  return c;
}

/** Un PNG dell'utente portato all'altezza del disegno che sostituisce. */
function aMisura(img, alto) {
  const k = alto / img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * k));
  c.height = alto;
  const x = c.getContext("2d");
  x.imageSmoothingEnabled = k < 1;
  x.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** Numeri pseudo-casuali ripetibili: il paesaggio resta uguale a ogni ridimensionamento. */
function semi(n) {
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tela2d = (w, hh) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = hh;
  return c;
};

export function monta(palco, { CONFIG, vai, dati = {} }) {
  const giro = dati.giro || 1;
  const tela = h("canvas", { class: "minigioco__tela", "aria-hidden": "true" });
  const voce = h("p", { class: "minigioco__voce", "aria-live": "polite" });
  const root = h(
    "section",
    {
      class: "scena scena--minigioco",
      tabindex: "0",
      "aria-label": "Minigioco: spara ai numeri dall'1 al 29, in ordine. Tocca il numero, oppure premi Spazio.",
    },
    tela,
    voce,
  );
  palco.append(root);
  const s = creaScena(root);
  const ctx = tela.getContext("2d");

  // i disegni, sostituibili da config.js
  const sprite = {
    corpo: disegno(FESTEGGIATO, TINTE),
    palloncini: [
      { r: "#c8262e", R: "#8e1a20", w: "#f19a9a", cifre: "#efe6d2" },
      { r: "#e2bd6a", R: "#a8843f", w: "#fbe7b5", cifre: "#1f2c4d" },
      { r: "#3e6fc9", R: "#27468a", w: "#a9c3f2", cifre: "#efe6d2" },
    ].map((t) => ({ img: disegno(PALLONCINO, { k: TINTE.k, ...t }), cifre: t.cifre, bit: [t.r, t.R, t.w] })),
    bottiglia: disegno(BOTTIGLIA, { k: TINTE.k, o: "#e2bd6a", g: "#1f5a3f", G: "#3f8a63", w: "#efe6d2" }),
    tabellone: disegno(TABELLONE, { k: TINTE.k, r: "#c8262e", w: "#efe6d2" }),
  };
  const suoi = (CONFIG.minigioco && CONFIG.minigioco.sprite) || {};
  const daFile = (chiave, alto, usa) => {
    if (!suoi[chiave]) return;
    const img = new Image();
    img.onload = () => s.viva && usa(aMisura(img, alto));
    img.src = suoi[chiave];
  };
  daFile("festeggiato", 24, (c) => (sprite.corpo = c));
  daFile("palloncino", 16, (c) => sprite.palloncini.forEach((p) => (p.img = c)));
  daFile("bottiglia", 22, (c) => (sprite.bottiglia = c));
  daFile("bersaglio", 15, (c) => (sprite.tabellone = c));

  // avanzamento del caricamento dei modelli (il modulo arriva col 3D, che si sta già scaricando)
  let avanzamento = null;
  let quotaVista = 0;
  import("../attori.js")
    .then((m) => (avanzamento = m.avanzamento))
    .catch(() => {});

  // margine in alto dei telefoni con la tacca
  const sonda = h("div", { style: { position: "absolute", top: "0", width: "1px", height: "env(safe-area-inset-top, 0px)", visibility: "hidden" } });
  root.append(sonda);
  const sicuroCss = sonda.offsetHeight;
  sonda.remove();

  /* ---------- Misure e paesaggio ---------- */

  let W = 130;
  let H = 280;
  let S = 3;
  let parapetto = 246;
  let su = 0;
  let fondo = null;
  let davanti = null;
  let stelle = [];
  let lampadine = [];

  function disegnaFondo() {
    const c = tela2d(W, H);
    const x = c.getContext("2d");
    const rnd = semi(30);
    // cielo a bande col retino, più chiaro verso l'orizzonte
    const bande = [[6, 11, 22], [10, 20, 38], [13, 26, 48], [19, 36, 67], [26, 47, 82]];
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const dati = x.createImageData(W, H);
    for (let y = 0; y < H; y++) {
      const f = Math.min(1, y / parapetto) * (bande.length - 1);
      const i = Math.floor(f);
      const r = f - i;
      for (let xx = 0; xx < W; xx++) {
        const soglia = (BAYER[(y % 4) * 4 + (xx % 4)] + 0.5) / 16;
        const col = bande[Math.min(bande.length - 1, i + (r > soglia ? 1 : 0))];
        const p = (y * W + xx) * 4;
        dati.data[p] = col[0];
        dati.data[p + 1] = col[1];
        dati.data[p + 2] = col[2];
        dati.data[p + 3] = 255;
      }
    }
    x.putImageData(dati, 0, 0);
    // stelle: alcune fisse, altre brillano a ogni fotogramma
    stelle = [];
    for (let i = 0; i < (W * parapetto) / 260; i++) {
      const sx = Math.floor(rnd() * W);
      const sy = Math.floor(su + 4 + rnd() * (parapetto * 0.55));
      if (rnd() < 0.3) stelle.push({ x: sx, y: sy, fase: rnd() * 6, c: rnd() < 0.5 ? "#efe6d2" : "#e2bd6a" });
      else {
        x.fillStyle = rnd() < 0.7 ? "#56658a" : "#8d97b3";
        x.fillRect(sx, sy, 1, 1);
      }
    }
    // la luna, a sinistra (a destra c'è il tasto dei suoni)
    const lx = Math.round(W * 0.2);
    const ly = su + 22;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (dx * dx + dy * dy > 42) continue;
        if ((dx + 3) * (dx + 3) + (dy - 1) * (dy - 1) <= 30) continue;
        x.fillStyle = dx * dx + dy * dy > 30 ? "#c9b98f" : "#efe6d2";
        x.fillRect(lx + dx, ly + dy, 1, 1);
      }
    }
    // città: una fila lontana, una vicina con le finestre accese
    const fila = (colore, minA, maxA, finestra, accese) => {
      let bx = -2;
      while (bx < W) {
        const bw = 8 + Math.floor(rnd() * 12);
        const bh = minA + Math.floor(rnd() * (maxA - minA));
        const top = parapetto - bh;
        x.fillStyle = colore;
        x.fillRect(bx, top, bw, bh + 2);
        if (rnd() < 0.25) x.fillRect(bx + Math.floor(bw / 2), top - 4 - Math.floor(rnd() * 5), 1, 6); // antenna
        for (let fy = top + 3; fy < parapetto - 2; fy += 4) {
          for (let fx = bx + 2; fx < bx + bw - 2; fx += 3) {
            const acceso = rnd() < accese;
            x.fillStyle = acceso ? (rnd() < 0.5 ? "#e2bd6a" : "#c9a55c") : finestra;
            x.fillRect(fx, fy, 1, 2);
          }
        }
        bx += bw + (rnd() < 0.3 ? 1 : 0);
      }
    };
    const cielo = parapetto - su;
    fila("#101c33", Math.round(cielo * 0.16), Math.round(cielo * 0.34), "#17243f", 0.12);
    fila("#0a1222", Math.round(cielo * 0.08), Math.round(cielo * 0.22), "#121b30", 0.3);
    // il filo delle lampadine della festa, da un lato all'altro
    lampadine = [];
    const y0 = parapetto - Math.round(cielo * 0.3);
    for (let xx = 0; xx < W; xx++) {
      const t = xx / (W - 1);
      const yy = Math.round(y0 + t * 6 + 12 * 4 * t * (1 - t));
      x.fillStyle = "#05080f";
      x.fillRect(xx, yy, 1, 1);
      if (xx % 7 === 3) lampadine.push({ x: xx, y: yy + 1, c: ["#e2bd6a", "#c8262e", "#efe6d2", "#3e6fc9"][(xx / 7) % 4 | 0] });
    }
    return c;
  }

  function disegnaDavanti() {
    const c = tela2d(W, H);
    const x = c.getContext("2d");
    // parapetto: coronamento chiaro e mattoni
    x.fillStyle = "#5f6b92";
    x.fillRect(0, parapetto, W, 1);
    x.fillStyle = "#4a5578";
    x.fillRect(0, parapetto + 1, W, 2);
    x.fillStyle = "#2c3550";
    x.fillRect(0, parapetto + 3, W, 6);
    x.fillStyle = "#222a40";
    for (let r = 0; r < 2; r++) {
      const y = parapetto + 3 + r * 3;
      x.fillRect(0, y + 2, W, 1);
      for (let xx = (r % 2) * 4; xx < W; xx += 8) x.fillRect(xx, y, 1, 2);
    }
    // pavimento del tetto
    x.fillStyle = "#141b2b";
    x.fillRect(0, parapetto + 9, W, H - parapetto - 9);
    x.fillStyle = "#0f1522";
    for (let y = parapetto + 13; y < H; y += 5) x.fillRect(0, y, W, 1);
    return c;
  }

  function misura() {
    const r = root.getBoundingClientRect();
    S = Math.max(2, Math.floor(Math.min(r.width / 116, r.height / 200)));
    W = Math.ceil(r.width / S);
    H = Math.ceil(r.height / S);
    tela.width = W;
    tela.height = H;
    tela.style.width = `${W * S}px`;
    tela.style.height = `${H * S}px`;
    su = Math.ceil(sicuroCss / S);
    parapetto = H - 34;
    fondo = disegnaFondo();
    davanti = disegnaDavanti();
  }
  misura();
  s.su(window, "resize", misura);

  /* ---------- Scritte ---------- */

  function larghezza(testo, k = 1) {
    return testo.length * 4 * k - k;
  }
  function scrivi(testo, x, y, colore, { k = 1, centro = false, ombra = "#05080f" } = {}) {
    let px = Math.round(centro ? x - larghezza(testo, k) / 2 : x);
    const py = Math.round(y);
    for (const passata of ombra ? [ombra, colore] : [colore]) {
      ctx.fillStyle = passata;
      const d = passata === ombra && ombra ? k : 0;
      let cx = px;
      for (const ch of testo.toUpperCase()) {
        const g = FONT[ch] || FONT["?"];
        for (let i = 0; i < 15; i++) if (g[i] === "1") ctx.fillRect(cx + (i % 3) * k + d, py + Math.floor(i / 3) * k + d, k, k);
        cx += 4 * k;
      }
    }
  }

  /* ---------- Stato del gioco ---------- */

  let tempo = 0;
  let prossimo = 1;
  let avviato = false;
  let finito = false;
  let ultimoColpo = 0;
  let attesaNuovo = 0;
  let fermoFino = 0;
  let scossa = 0;
  let lato = 1;
  let angolo = -1.1;
  let rinculo = 0;
  let vampata = 0;
  let traccia = null;
  let velo = null; // { colore, da, durata } a fine giro
  const bersagli = [];
  const schegge = [];
  const scritte = [];

  const corpoX = () => Math.round(W / 2 - 7);
  const corpoY = () => H - 6 - 24;
  const spalla = () => ({ x: corpoX() + (lato < 0 ? 1 : 12), y: corpoY() + 14 });
  /** La bocca della pistola, lungo il braccio teso. */
  function canna() {
    const sp = spalla();
    const l = 10 - (rinculo > 0 ? 1 : 0);
    return { x: sp.x + 1 + Math.cos(angolo) * l, y: sp.y + 1 + Math.sin(angolo) * l };
  }

  function dici(testo) {
    voce.textContent = testo;
  }

  function xLibero() {
    for (let i = 0; i < 20; i++) {
      const x = 10 + Math.random() * (W - 20);
      if (Math.abs(x - W / 2) > 16 && !bersagli.some((b) => !b.via && Math.abs(b.x - x) < 14)) return x;
    }
    return Math.random() < 0.5 ? 12 : W - 12;
  }

  function nuovo(n) {
    const avanti = (prossimo - 1) / ULTIMO;
    const tipo = ["palloncino", "bottiglia", "tabellone"][Math.floor(Math.random() * 3)];
    const b = { n, tipo, t: 0, via: false, scuoti: 0 };
    if (tipo === "palloncino") {
      b.colore = sprite.palloncini[Math.floor(Math.random() * sprite.palloncini.length)];
      b.img = b.colore.img;
      b.x = xLibero();
      b.y = parapetto + 10;
      b.vy = -(15 + Math.random() * 7 + avanti * 12) * (H / 280);
      b.fase = Math.random() * 6;
      b.cy = -1;
    } else if (tipo === "bottiglia") {
      const da = Math.random() < 0.5 ? -1 : 1;
      b.img = sprite.bottiglia;
      b.x = W / 2 + da * (W / 2 - 8);
      b.y = parapetto + 12;
      b.g = 70;
      const alto = (parapetto - su - 40) * (0.5 + Math.random() * 0.35) + 12;
      b.vy = -Math.sqrt(2 * b.g * alto);
      const volo = (2 * -b.vy) / b.g;
      b.vx = (-da * W * (0.45 + Math.random() * 0.35)) / volo;
      b.cy = 2;
    } else {
      b.img = sprite.tabellone;
      b.x = xLibero();
      b.y0 = parapetto + 18;
      b.y1 = parapetto - 12 - Math.random() * Math.min(30, (parapetto - su) * 0.25);
      b.y = b.y0;
      b.resta = 2.5 - avanti * 0.9 + Math.random() * 0.6;
      b.cy = 0;
    }
    b.w = b.img.width;
    b.h = b.img.height;
    return b;
  }

  /** Il numero più basso da mettere in campo: il prossimo se manca, altrimenti uno dei seguenti. */
  function daMettere() {
    for (let n = prossimo; n <= Math.min(ULTIMO, prossimo + 4); n++) if (!bersagli.some((b) => !b.via && b.n === n)) return n;
    return 0;
  }

  function avvia() {
    if (avviato) return;
    avviato = true;
    ultimoColpo = tempo;
    attesaNuovo = 0;
  }

  function bersaglioIn(px, py, aiuto) {
    let scelto = null;
    let meglio = Infinity;
    for (const b of bersagli) {
      if (b.via || b.y - b.h / 2 > parapetto - 2) continue;
      const m = 5 + (aiuto && b.n === prossimo ? 8 : 0);
      if (Math.abs(px - b.x) > b.w / 2 + m || Math.abs(py - b.y) > b.h / 2 + m) continue;
      const d = Math.hypot(px - b.x, py - b.y) - (b.n === prossimo ? 6 : 0);
      if (d < meglio) {
        meglio = d;
        scelto = b;
      }
    }
    return scelto;
  }

  function scintille(x, y, n, colori, { forza = 40, g = 90, su: alza = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = forza * (0.4 + Math.random() * 0.8);
      schegge.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - alza, g, vita: 0.4 + Math.random() * 0.5, c: colori[i % colori.length] });
    }
  }

  function scritta(testo, x, y, colore, k = 1, vita = 0.8) {
    const w = larghezza(testo, k);
    scritte.push({ testo, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y, colore, k, vita, durata: vita });
  }

  function spara(px, py) {
    if (finito) return;
    if (!avviato) avvia();
    const aiuto = tempo - ultimoColpo > 8;
    const b = bersaglioIn(px, py, aiuto);
    const tx = b ? b.x : px;
    const ty = b ? b.y : py;
    lato = tx < W / 2 ? -1 : 1;
    const sp = spalla();
    angolo = Math.atan2(Math.min(ty - sp.y, -3), tx - sp.x);
    rinculo = 0.09;
    vampata = 0.06;
    const c = canna();
    traccia = { x0: c.x, y0: c.y, x1: tx, y1: ty, vita: 0.07 };
    suoni.pium();
    if (!b) {
      scintille(px, py, 3, ["#efe6d2", "#8d97b3"], { forza: 18, g: 40 });
      return;
    }
    if (b.n !== prossimo) {
      b.scuoti = 0.35;
      suoni.sbagliato();
      scritta(`PRIMA ${il(prossimo)}`, b.x, b.y - b.h / 2 - 8, "#efe6d2");
      dici(`Prima ${il(prossimo)}.`);
      return;
    }
    colpito(b);
  }

  function colpito(b) {
    b.via = true;
    if (b.tipo === "palloncino") {
      scintille(b.x, b.y, 16, b.colore.bit, { forza: 55 });
      suoni.palloncino();
    } else if (b.tipo === "bottiglia") {
      scintille(b.x, b.y, 8, ["#1f5a3f", "#3f8a63", "#e2bd6a"], { forza: 45 });
      scintille(b.x, b.y - 8, 14, ["#efe6d2", "#ffffff"], { forza: 30, g: 60, su: 40 }); // la schiuma
      suoni.tappo();
    } else {
      scintille(b.x, b.y, 14, ["#c8262e", "#efe6d2", "#8f7236"], { forza: 50 });
      suoni.tonfo();
    }
    suoni.preso();
    scritte.push({ testo: String(b.n), x: b.x, y: b.y - 4, colore: "#e2bd6a", k: 2, vita: 0.7, durata: 0.7, sale: true });
    fermoFino = tempo + 0.045;
    if (!ridotto()) scossa = 0.12;
    ultimoColpo = tempo;
    const n = b.n;
    prossimo++;
    const tappe = { 10: "DOPPIA CIFRA!", 18: "MAGGIORENNE!", 25: "UN QUARTO DI SECOLO" };
    if (tappe[n]) scritta(tappe[n], W / 2, parapetto * 0.42, "#efe6d2", 1, 1.3);
    if (n === ULTIMO) return fineGiro();
    dici(`Preso ${il(n)}. Prossimo: ${prossimo}.`);
  }

  function fineGiro() {
    if (giro === 2) {
      // il mirino non è ancora pronto: si ricomincia, finché lo diventa
      prossimo = 1;
      suoni.fanfara();
      scritta("ANCORA UN GIRO!", W / 2, parapetto * 0.42, "#e2bd6a", 1, 1.4);
      dici("Ventinove! Ancora un giro, il mirino si sta preparando.");
      return;
    }
    finito = true;
    suoni.fanfara();
    dici("Ventinove! Comincia la missione.");
    scintille(W / 2, parapetto * 0.45, 70, ["#c8262e", "#e2bd6a", "#efe6d2", "#3e6fc9"], { forza: 80, g: 70, su: 30 });
    scritte.push({ testo: "29!", x: W / 2, y: parapetto * 0.36, colore: "#e2bd6a", k: 4, vita: 1.8, durata: 1.8 });
    scritta("ADESSO I 30!", W / 2, parapetto * 0.36 + 30, "#efe6d2", 1, 1.6);
    s.dopo(1.25, () => (velo = { colore: ridotto() ? "#05080f" : "#ffffff", da: tempo, durata: 0.25 }));
    s.dopo(1.55, () => vai("busta"));
  }

  // il secondo giro finisce appena il mirino è pronto
  if (giro === 2 && dati.pronto) {
    dati.pronto.then(() => {
      if (!s.viva) return;
      finito = true;
      for (const b of bersagli) b.via = true;
      suoni.aggancio();
      scritta("MIRINO PRONTO!", W / 2, parapetto * 0.42, "#e2bd6a", 1, 1);
      dici("Mirino pronto.");
      s.dopo(0.7, () => dati.fine && dati.fine());
    });
  }
  // chi non tocca subito: i numeri cominciano ad arrivare da soli
  s.dopo(2.6, avvia);
  dici(giro === 2 ? "Il mirino si sta preparando: un altro giro, spara ai numeri dall'1 al 29." : "Spara ai tuoi anni, dall'1 al 29, in ordine.");

  /* ---------- Comandi ---------- */

  s.su(tela, "pointerdown", (e) => {
    e.preventDefault();
    const r = tela.getBoundingClientRect();
    spara(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
  });
  s.su(root, "keydown", (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    // mira automatica sul numero giusto, se è in campo; altrimenti sul più vicino
    const vivi = bersagli.filter((b) => !b.via && b.y - b.h / 2 < parapetto - 2);
    const b = vivi.find((x) => x.n === prossimo) || vivi[0];
    spara(b ? b.x : W / 2, b ? b.y : parapetto / 2);
  });
  root.focus({ preventScroll: true });

  /* ---------- Il ciclo ---------- */

  function aggiorna(dt) {
    tempo += dt;
    rinculo = Math.max(0, rinculo - dt);
    vampata = Math.max(0, vampata - dt);
    scossa = Math.max(0, scossa - dt);
    if (traccia && (traccia.vita -= dt) <= 0) traccia = null;
    for (const x of schegge) {
      x.vy += x.g * dt;
      x.x += x.vx * dt;
      x.y += x.vy * dt;
      x.vita -= dt;
    }
    for (const x of scritte) {
      x.vita -= dt;
      if (x.sale) x.y -= 18 * dt;
    }
    togli(schegge, (x) => x.vita <= 0);
    togli(scritte, (x) => x.vita <= 0);
    if (tempo < fermoFino) return; // un attimo di fermo sul colpo

    const aiuto = avviato && tempo - ultimoColpo > 8;
    for (const b of bersagli) {
      if (b.via) continue;
      const d = dt * (aiuto && b.n === prossimo ? 0.45 : 1);
      b.t += d;
      b.scuoti = Math.max(0, b.scuoti - dt);
      if (b.tipo === "palloncino") {
        b.y += b.vy * d;
        b.x += Math.sin(b.t * 2 + b.fase) * 8 * d;
        if (b.y < -24) b.via = true;
      } else if (b.tipo === "bottiglia") {
        b.vy += b.g * d;
        b.x += b.vx * d;
        b.y += b.vy * d;
        if (b.vy > 0 && b.y > parapetto + 14) b.via = true;
      } else {
        const salita = Math.min(1, b.t / 0.25);
        const discesa = Math.max(0, Math.min(1, (b.t - 0.25 - b.resta) / 0.25));
        const e = 1 - (1 - salita) * (1 - salita);
        b.y = b.y0 + (b.y1 - b.y0) * e * (1 - discesa * discesa);
        if (discesa >= 1) b.via = true;
      }
    }
    togli(bersagli, (b) => b.via);

    if (!avviato || finito) return;
    attesaNuovo -= dt;
    const manca = !bersagli.some((b) => b.n === prossimo);
    const massimo = 2 + Math.floor((prossimo - 1) / 7);
    if ((manca ? attesaNuovo < 0.6 : attesaNuovo <= 0) && bersagli.length < massimo + (manca ? 1 : 0)) {
      const n = daMettere();
      if (n) {
        bersagli.push(nuovo(n));
        attesaNuovo = 0.9 - Math.min(0.45, prossimo * 0.02);
      }
    }
  }

  function disegnaBersaglio(b) {
    const ox = b.scuoti > 0 ? Math.round(Math.sin(b.scuoti * 60)) : 0;
    const x = Math.round(b.x - b.w / 2) + ox;
    const y = Math.round(b.y - b.h / 2);
    if (b.tipo === "palloncino") {
      // il filo
      ctx.fillStyle = "rgba(239, 230, 210, 0.55)";
      for (let i = 0; i < 9; i++) ctx.fillRect(Math.round(b.x + Math.sin(b.t * 3 + i * 0.5) * 1.2) + ox, y + b.h + i, 1, 1);
    } else if (b.tipo === "tabellone") {
      ctx.fillStyle = "#8f7236";
      ctx.fillRect(Math.round(b.x) - 1 + ox, y + b.h - 1, 2, 30);
    }
    ctx.drawImage(b.img, x, y);
    const testo = String(b.n);
    const colore = b.tipo === "palloncino" ? b.colore.cifre : b.tipo === "bottiglia" ? "#1f2c4d" : TINTE.k;
    scrivi(testo, b.x + ox, b.y + b.cy - 2, colore, { centro: true, ombra: null });
  }

  function disegnaFesteggiato() {
    const px = corpoX();
    const py = corpoY();
    ctx.drawImage(sprite.corpo, px, py);
    // il braccio lungo il fianco
    const fx = lato < 0 ? px + 12 : px;
    ctx.fillStyle = TINTE.j;
    ctx.fillRect(fx, py + 14, 2, 6);
    ctx.fillStyle = TINTE.s;
    ctx.fillRect(fx, py + 20, 2, 2);
    // il braccio teso con la pistola
    const sp = spalla();
    const lungo = 6 - (rinculo > 0 ? 1 : 0);
    const cos = Math.cos(angolo);
    const sin = Math.sin(angolo);
    ctx.fillStyle = TINTE.j;
    for (let i = 0; i <= lungo; i++) ctx.fillRect(Math.round(sp.x + cos * i), Math.round(sp.y + sin * i), 2, 2);
    ctx.fillStyle = TINTE.s;
    ctx.fillRect(Math.round(sp.x + cos * (lungo + 1.5)), Math.round(sp.y + sin * (lungo + 1.5)), 2, 2);
    ctx.fillStyle = "#3a4152";
    ctx.fillRect(Math.round(sp.x + cos * (lungo + 3)), Math.round(sp.y + sin * (lungo + 3)), 2, 2);
    ctx.fillStyle = "#9aa3b5";
    for (let i = 4; i <= 5; i++) ctx.fillRect(Math.round(sp.x + 0.5 + cos * (lungo + i)), Math.round(sp.y + 0.5 + sin * (lungo + i)), 1, 1);
    if (vampata > 0) {
      const c = canna();
      const cx = Math.round(c.x + cos * 2);
      const cy = Math.round(c.y + sin * 2);
      ctx.fillStyle = "#fff3c4";
      ctx.fillRect(cx - 1, cy - 1, 3, 3);
      ctx.fillStyle = "#e2bd6a";
      ctx.fillRect(cx - 2, cy, 5, 1);
      ctx.fillRect(cx, cy - 2, 1, 5);
    }
  }

  function disegna() {
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (scossa > 0) ctx.setTransform(1, 0, 0, 1, Math.round((Math.random() - 0.5) * 3), Math.round((Math.random() - 0.5) * 3));
    ctx.drawImage(fondo, 0, 0);
    for (const st of stelle) {
      if (Math.sin(tempo * 2.2 + st.fase) < -0.2) continue;
      ctx.fillStyle = st.c;
      ctx.fillRect(st.x, st.y, 1, 1);
    }
    lampadine.forEach((l, i) => {
      const accesa = Math.floor(tempo * 2 + i) % 3 !== 0;
      ctx.fillStyle = accesa ? l.c : "#1a2338";
      ctx.fillRect(l.x, l.y, 1, 2);
    });
    for (const b of bersagli) disegnaBersaglio(b);
    ctx.drawImage(davanti, 0, 0);

    // caricamento: la miccia d'oro sul parapetto e la scritta in basso a sinistra
    const a = avanzamento ? avanzamento() : null;
    const pronti = a && a.finito;
    // la miccia non torna mai indietro
    const quota = (quotaVista = Math.max(quotaVista, pronti ? 1 : a && a.totale ? Math.min(0.99, a.arrivati / a.totale) : 0));
    ctx.fillStyle = "#e2bd6a";
    ctx.fillRect(0, parapetto, Math.round(W * quota), 1);
    const etichetta = giro === 2 ? "MIRINO" : "FESTA";
    scrivi(pronti ? (giro === 2 ? "MIRINO PRONTO" : "FESTA PRONTA") : `${etichetta} ${Math.floor(quota * 100)}%`, 3, H - 8, pronti ? "#e2bd6a" : "#8d97b3");

    disegnaFesteggiato();
    if (traccia) {
      ctx.fillStyle = "rgba(255, 243, 196, 0.85)";
      const passi = Math.ceil(Math.hypot(traccia.x1 - traccia.x0, traccia.y1 - traccia.y0));
      for (let i = 0; i < passi; i += 2) {
        const t = i / passi;
        ctx.fillRect(Math.round(traccia.x0 + (traccia.x1 - traccia.x0) * t), Math.round(traccia.y0 + (traccia.y1 - traccia.y0) * t), 1, 1);
      }
    }
    for (const x of schegge) {
      ctx.fillStyle = x.c;
      ctx.fillRect(Math.round(x.x), Math.round(x.y), 1, 1);
    }

    // aiuto: dopo 8 secondi senza colpi, una freccia sul numero giusto (che rallenta)
    const giusto = avviato && !finito && tempo - ultimoColpo > 8 && bersagli.find((b) => b.n === prossimo && b.y - b.h / 2 < parapetto);
    if (giusto && Math.floor(tempo * 4) % 2 === 0) {
      const fx = Math.round(giusto.x);
      const fy = Math.round(giusto.y - giusto.h / 2 - 9);
      ctx.fillStyle = "#e2bd6a";
      ctx.fillRect(fx - 2, fy, 5, 1);
      ctx.fillRect(fx - 1, fy + 1, 3, 1);
      ctx.fillRect(fx, fy + 2, 1, 1);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const x of scritte) {
      if (x.vita < 0.25 && Math.floor(x.vita * 20) % 2) continue; // lampeggia prima di sparire
      scrivi(x.testo, x.x, x.y, x.colore, { k: x.k, centro: true });
    }

    // in alto: il prossimo numero
    if (avviato && !finito) {
      scrivi("PROSSIMO", W / 2, su + 5, "#8d97b3", { centro: true });
      scrivi(String(prossimo), W / 2, su + 12, "#e2bd6a", { k: 2, centro: true });
    }
    // all'inizio: le istruzioni
    if (!avviato) {
      const righe =
        giro === 2
          ? [["IL MIRINO SI SCALDA", "#e2bd6a"], ["ANCORA UN GIRO", "#efe6d2"], ["SPARA AI NUMERI", "#efe6d2"], ["DALL'1 AL 29", "#efe6d2"]]
          : [["OPERAZIONE TRENTA", "#e2bd6a"], ["RISCALDAMENTO", "#8d97b3"], ["SPARA AI TUOI ANNI", "#efe6d2"], ["DALL'1 AL 29, IN ORDINE", "#efe6d2"]];
      const y0 = Math.round(parapetto * 0.3);
      righe.forEach(([t, c], i) => scrivi(t, W / 2, y0 + i * 9 + (i > 1 ? 4 : 0), c, { centro: true }));
      if (Math.floor(tempo * 2.5) % 2 === 0) scrivi("TOCCA PER SPARARE", W / 2, y0 + 46, "#c8262e", { centro: true });
    }
    if (velo) {
      ctx.globalAlpha = Math.min(1, (tempo - velo.da) / velo.durata);
      ctx.fillStyle = velo.colore;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  s.tick((t, dt) => {
    aggiorna(dt);
    disegna();
  });
  disegna();

  return s.smonta;
}

/** Toglie da una lista, sul posto, gli elementi per cui `via` è vero. */
function togli(lista, via) {
  for (let i = lista.length - 1; i >= 0; i--) if (via(lista[i])) lista.splice(i, 1);
}
