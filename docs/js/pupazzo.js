// Generatore di personaggi 3D: una funzione sola disegna il festeggiato e i figuranti,
// che cambiano per parametri. Unità: metri. Origine ai piedi, sguardo verso +z.
// "dx" e "sx" sono la destra e la sinistra del personaggio (dx = x negativa).

import { THREE, toon, piatto, pezzo, gruppo, geo, tela, ombra, luce, mescolaSrgb, INCHIOSTRO } from "./tre.js";

const PI = Math.PI;

/* ---------- Oggetti da tenere in mano (origine: il punto di presa) ---------- */

// Geometrie tornite dello spritz: si fanno una volta sola.
const tornio = new Map();
const tornita = (chiave, punti, fetta = [0, PI * 2], seg = 32) => {
  if (!tornio.has(chiave)) tornio.set(chiave, new THREE.LatheGeometry(punti.map(([r, y]) => new THREE.Vector2(r, y)), seg, fetta[0], fetta[1]));
  return tornio.get(chiave);
};
// profilo della coppa a palloncino: [raggio, altezza] in metri, dallo stelo all'orlo
const COPPA = [[0.0055, 0.074], [0.019, 0.079], [0.034, 0.092], [0.0435, 0.112], [0.0455, 0.132], [0.0435, 0.155], [0.039, 0.176], [0.0365, 0.188]];
// il liquido segue la parete da dentro fino al livello, poi chiude in alto
const LIQUIDO = [[0, 0.077], [0.017, 0.0815], [0.0325, 0.094], [0.042, 0.113], [0.0438, 0.132], [0.0428, 0.15], [0, 0.15]];

export const oggetti = {
  /** Spritz nel calice a palloncino: ghiaccio, mezza fetta d'arancia e cannuccia. Origine alla base. */
  spritz() {
    const g = gruppo();
    const vetro = toon("#e9f6f8");
    const coppa = toon("#dcf0f4", { transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, unico: true });
    const riflesso = toon("#ffffff", { transparent: true, opacity: 0.6, depthWrite: false, unico: true });
    // piede e stelo, pieni
    g.add(pezzo(geo.cilindro(0.033, 0.035, 0.004, 24), vetro, { p: [0, 0.002, 0] }));
    g.add(pezzo(geo.cilindro(0.0042, 0.0055, 0.071, 10), vetro, { p: [0, 0.039, 0] }, false));
    // la coppa trasparente, un riflesso di luce e l'orlo
    g.add(pezzo(tornita("coppa", COPPA), coppa, {}, false));
    g.add(pezzo(tornita("riflesso", COPPA.slice(2, 7).map(([r, y]) => [r + 0.0008, y]), [2.2, 0.28], 6), riflesso, {}, false));
    g.add(pezzo(geo.toro(0.0365, 0.0012, PI * 2, 32), riflesso, { p: [0, 0.188, 0], r: [PI / 2, 0, 0] }, false));
    // lo spritz: arancione Aperol, la superficie un filo più chiara
    g.add(pezzo(tornita("liquido", LIQUIDO), toon("#ff5a14"), {}));
    g.add(pezzo(geo.disco(0.0426, 28), toon("#ff8a3d"), { p: [0, 0.1502, 0], r: [-PI / 2, 0, 0] }, false));
    // ghiaccio che affiora
    const ghiaccio = toon("#f2fbff", { transparent: true, opacity: 0.8, unico: true });
    for (const [x, z, ry, rz] of [[-0.016, 0.01, 0.5, 0.3], [0.006, -0.018, 1.1, -0.2], [0.018, 0.012, 0.2, 0.45]]) {
      g.add(pezzo(geo.scatola(0.017, 0.016, 0.017), ghiaccio, { p: [x, 0.151, z], r: [0.25, ry, rz] }, false));
    }
    // mezza fetta d'arancia infilata contro il vetro: buccia, albedo e polpa
    const fetta = gruppo({ p: [-0.028, 0.152, 0.018], r: [0, -0.9, 0.12] });
    for (const [r, h, colore, bordo] of [[0.03, 0.005, "#f07a12", true], [0.0275, 0.0056, "#fff0cf", false], [0.0245, 0.0062, "#ffad2b", false]]) {
      fetta.add(pezzo(geo.cilindro(r, r, h, 20, false), toon(colore), { r: [PI / 2, 0, 0], s: [1, 1, 1] }, bordo));
    }
    // si vede solo la metà sopra il liquido: l'altra metà sta sotto
    g.add(fetta);
    // cannuccia rossa, inclinata verso il bordo
    g.add(pezzo(geo.cilindro(0.0028, 0.0028, 0.15, 8), toon("#c8262e"), { p: [0.014, 0.17, -0.004], r: [0.08, 0, -0.22] }, false));
    // chi ha le dita (Mixamo) lo stringe per lo stelo, non per la base
    g.userData.presaY = 0.04;
    return g;
  },
  calice(colore = "#8e1f3a") {
    const g = gruppo();
    const vetro = toon("#e9f6f8");
    g.add(pezzo(geo.cilindro(0.005, 0.005, 0.08, 8), vetro, { p: [0, 0.047, 0] }, false));
    g.add(pezzo(geo.cilindro(0.028, 0.03, 0.006, 14), vetro, { p: [0, 0.008, 0] }));
    g.add(pezzo(geo.cilindro(0.03, 0.013, 0.05, 14), toon(colore), { p: [0, 0.112, 0] }));
    g.add(pezzo(geo.cilindro(0.029, 0.03, 0.03, 14), vetro, { p: [0, 0.152, 0] }, false));
    g.userData.presaY = 0.045;
    return g;
  },
  /** Flute di spumante. */
  flute(colore = "#f0d58c") {
    const g = gruppo();
    const vetro = toon("#e9f6f8");
    g.add(pezzo(geo.cilindro(0.004, 0.004, 0.07, 8), vetro, { p: [0, 0.043, 0] }, false));
    g.add(pezzo(geo.cilindro(0.025, 0.027, 0.005, 14), vetro, { p: [0, 0.008, 0] }));
    g.add(pezzo(geo.cilindro(0.02, 0.007, 0.085, 12), toon(colore), { p: [0, 0.12, 0] }));
    g.add(pezzo(geo.cilindro(0.021, 0.02, 0.03, 12), vetro, { p: [0, 0.177, 0] }, false));
    g.userData.presaY = 0.04;
    return g;
  },
  /** Bottiglia di spumante: l'asse è lungo -y, cioè continua la direzione dell'avambraccio. */
  bottiglia() {
    const g = gruppo();
    const corpo = gruppo({ r: [PI, 0, 0], p: [0, 0.06, 0] });
    corpo.add(pezzo(geo.cilindro(0.043, 0.043, 0.2, 16), toon("#17503f"), { p: [0, 0.1, 0] }));
    corpo.add(pezzo(geo.cilindro(0.017, 0.043, 0.07, 16), toon("#17503f"), { p: [0, 0.235, 0] }));
    corpo.add(pezzo(geo.cilindro(0.018, 0.019, 0.09, 12), toon("#d9aa52"), { p: [0, 0.3, 0] }));
    corpo.add(pezzo(geo.cilindro(0.0445, 0.0445, 0.075, 16), toon("#f1e7c8"), { p: [0, 0.1, 0] }, false));
    const tappo = gruppo({ p: [0, 0.345, 0] });
    tappo.add(pezzo(geo.cilindro(0.015, 0.013, 0.03, 10), toon("#c99b66"), { p: [0, 0.012, 0] }));
    tappo.add(pezzo(geo.sfera(10), toon("#c99b66"), { p: [0, 0.032, 0], s: [0.02, 0.014, 0.02] }));
    corpo.add(tappo);
    g.add(corpo);
    g.userData.tappo = tappo;
    // in una mano con le dita va lungo le dita (il collo verso il polso), non dritta come un bicchiere
    g.userData.asse = "dita";
    return g;
  },
  vassoio(bicchieri = 2) {
    const g = gruppo();
    g.add(pezzo(geo.cilindro(0.2, 0.19, 0.014, 24), toon("#c9ced6"), { p: [0, 0.01, 0] }));
    if (bicchieri > 0) g.add(gruppo({ p: [-0.07, 0.016, 0.02] }, oggetti.spritz()));
    if (bicchieri > 1) g.add(gruppo({ p: [0.08, 0.016, -0.03] }, oggetti.spritz()));
    return g;
  },
  /**
   * Occhiali da vista veri, in metri: montatura nera sottile, lenti appena fumé, stanghette.
   * Origine al centro del ponte, lenti verso +z, stanghette verso -z.
   */
  occhiali() {
    const g = gruppo();
    const montatura = new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.35, metalness: 0.1 });
    const lente = new THREE.MeshStandardMaterial({ color: "#cfd8dc", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false });
    // rettangolo con gli angoli arrotondati
    const rett = (w, h, r) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2 + r, -h / 2);
      s.lineTo(w / 2 - r, -h / 2);
      s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      s.lineTo(w / 2, h / 2 - r);
      s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
      s.lineTo(-w / 2 + r, h / 2);
      s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
      s.lineTo(-w / 2, -h / 2 + r);
      s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      return s;
    };
    const W = 0.05;
    const H = 0.036;
    const bordo = 0.0035;
    const cornice = rett(W + bordo * 2, H + bordo * 2, 0.012);
    cornice.holes.push(rett(W, H, 0.009));
    const geoCornice = new THREE.ExtrudeGeometry(cornice, { depth: 0.004, bevelEnabled: false, curveSegments: 6 });
    const geoLente = new THREE.ShapeGeometry(rett(W, H, 0.009), 6);
    for (const x of [-0.0315, 0.0315]) {
      // le lenti appena girate verso le tempie, come segue la faccia
      const lato = gruppo({ p: [x, 0, 0], r: [0, x > 0 ? -0.12 : 0.12, 0] });
      lato.add(new THREE.Mesh(geoCornice, montatura));
      lato.add(gruppo({ p: [0, 0, 0.002] }, new THREE.Mesh(geoLente, lente)));
      g.add(lato);
      // stanghetta, verso l'orecchio
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.004, 0.11), montatura);
      s.position.set(x > 0 ? 0.059 : -0.059, 0.008, -0.055);
      s.rotation.y = x > 0 ? 0.06 : -0.06;
      g.add(s);
    }
    // ponte sul naso
    g.add(pezzo(geo.scatola(0.014, 0.003, 0.004), montatura, { p: [0, 0.01, 0.002] }, false));
    return g;
  },
  pinze() {
    const g = gruppo({ r: [-0.5, 0, 0] });
    const m = toon("#c9ced6");
    g.add(pezzo(geo.cilindro(0.006, 0.006, 0.24, 6), m, { p: [-0.012, 0.11, 0], r: [0, 0, 0.06] }));
    g.add(pezzo(geo.cilindro(0.006, 0.006, 0.24, 6), m, { p: [0.012, 0.11, 0], r: [0, 0, -0.06] }));
    g.add(pezzo(geo.sfera(10), toon("#9a4a2c"), { p: [0, 0.24, 0], s: [0.05, 0.022, 0.03] }));
    return g;
  },
  telefono() {
    const g = gruppo();
    g.add(pezzo(geo.scatola(0.075, 0.15, 0.012), toon("#2b2f38"), { p: [0, 0.06, 0] }));
    return g;
  },
  giornale() {
    const g = gruppo();
    const carta = toon("#efe9d8", { side: THREE.DoubleSide, unico: true });
    g.add(pezzo(geo.scatola(0.26, 0.36, 0.006), carta, { p: [-0.13, 0.1, 0], r: [0, 0.35, 0] }));
    g.add(pezzo(geo.scatola(0.26, 0.36, 0.006), carta, { p: [0.13, 0.1, 0], r: [0, -0.35, 0] }));
    return g;
  },
};

/* ---------- Vestiti dipinti sul busto ---------- */

function texBusto(o) {
  return tela(256, 256, (c, W, H) => {
    const cx = W / 2;
    const base = o.gonna || o.camicia;
    c.fillStyle = base;
    c.fillRect(0, 0, W, H);
    c.lineJoin = "round";
    c.lineCap = "round";
    const inch = INCHIOSTRO;
    if (o.gonna) {
      const nude = o.spalle === "nude";
      c.fillStyle = o.pelle;
      c.strokeStyle = inch;
      if (nude) {
        // abito senza spalline: pelle tutt'intorno fino alla scollatura a cuore
        const y = 50;
        const orlo = () => {
          c.lineTo(cx - 50, y);
          c.quadraticCurveTo(cx - 20, y - 5, cx, y + 17);
          c.quadraticCurveTo(cx + 20, y - 5, cx + 50, y);
          c.lineTo(W, y);
        };
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, y);
        orlo();
        c.lineTo(W, 0);
        c.closePath();
        c.fill();
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, y);
        orlo();
        c.stroke();
      } else {
        // scollo
        c.beginPath();
        c.ellipse(cx, -6, 26, 46, 0, 0, PI * 2);
        c.fill();
        c.lineWidth = 4;
        c.stroke();
      }
      if (o.collana) {
        c.fillStyle = o.collana;
        c.lineWidth = 1.6;
        const grano = (x, y, r) => {
          c.beginPath();
          c.arc(x, y, r, 0, PI * 2);
          c.fill();
          if (nude) c.stroke(); // sulla pelle l'oro si perde: un filo d'inchiostro intorno
        };
        for (let i = -3; i <= 3; i++) grano(cx + i * 7, 30 - Math.abs(i) * 3.5, 3.4);
        if (nude) grano(cx, 39.5, 5); // il ciondolo
      }
      return;
    }
    // camicia: abbottonatura
    c.strokeStyle = ombra(o.camicia, 0.35);
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(cx, 30);
    c.lineTo(cx, H);
    c.stroke();
    const scollo = (largo, fondo, colore, bordo = true) => {
      // tutto il busto nel colore del capo, tranne lo scollo a V
      c.fillStyle = colore;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(cx - largo, 0);
      c.lineTo(cx, fondo);
      c.lineTo(cx + largo, 0);
      c.lineTo(W, 0);
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.closePath();
      c.fill();
      if (bordo) {
        c.strokeStyle = inch;
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(cx - largo, 0);
        c.lineTo(cx, fondo);
        c.lineTo(cx + largo, 0);
        c.moveTo(cx, fondo);
        c.lineTo(cx, H);
        c.stroke();
      }
    };
    if (o.grembiule) {
      c.fillStyle = o.grembiule;
      c.strokeStyle = inch;
      c.lineWidth = 4;
      c.beginPath();
      c.rect(cx - 34, 70, 68, H);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(cx - 34, 72);
      c.lineTo(cx - 18, 0);
      c.moveTo(cx + 34, 72);
      c.lineTo(cx + 18, 0);
      c.stroke();
    }
    if (o.gilet) {
      scollo(26, 128, o.gilet);
      c.fillStyle = luce(o.gilet, 0.55);
      for (const y of [150, 184, 218]) {
        c.beginPath();
        c.arc(cx + 9, y, 4.2, 0, PI * 2);
        c.fill();
      }
      // taschino
      c.strokeStyle = luce(o.gilet, 0.3);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(cx + 26, 150);
      c.lineTo(cx + 46, 146);
      c.stroke();
    }
    if (o.giacca) {
      scollo(28, 170, o.giacca);
      // revers
      c.fillStyle = ombra(o.giacca, 0.3);
      c.strokeStyle = inch;
      c.lineWidth = 3;
      for (const v of [-1, 1]) {
        c.beginPath();
        c.moveTo(cx + v * 28, 0);
        c.lineTo(cx + v * 46, 62);
        c.lineTo(cx + v * 14, 110);
        c.lineTo(cx, 170);
        c.closePath();
        c.fill();
        c.stroke();
      }
    }
    // colletto
    c.fillStyle = o.camicia;
    c.strokeStyle = inch;
    c.lineWidth = 3;
    for (const v of [-1, 1]) {
      c.beginPath();
      c.moveTo(cx + v * 4, 0);
      c.lineTo(cx + v * 30, 0);
      c.lineTo(cx + v * 24, 30);
      c.lineTo(cx + v * 3, 14);
      c.closePath();
      c.fill();
      c.stroke();
    }
  });
}

let texSpina = null;
/** Spina di pesce per la coppola. */
function spinaDiPesce() {
  if (!texSpina) {
    texSpina = tela(
      64,
      64,
      (c, W, H) => {
        c.fillStyle = "#ffffff";
        c.fillRect(0, 0, W, H);
        c.strokeStyle = "rgb(20 12 40 / 0.5)";
        c.lineWidth = 2.2;
        for (let x = 0; x < W; x += 16) {
          for (let y = -8; y < H + 8; y += 8) {
            c.beginPath();
            c.moveTo(x, y + 8);
            c.lineTo(x + 8, y);
            c.moveTo(x + 8, y);
            c.lineTo(x + 16, y + 8);
            c.stroke();
          }
        }
      },
      { ripeti: [5, 3], condivisa: true },
    );
  }
  return texSpina;
}

let geoTronco = null;
function tronco() {
  if (!geoTronco) {
    geoTronco = new THREE.CylinderGeometry(0.19, 0.152, 0.43, 28, 1);
    geoTronco.rotateY(PI); // la cucitura della texture finisce sulla schiena
  }
  return geoTronco;
}

/* ---------- Testa ---------- */

const R = { x: 0.102, y: 0.128, z: 0.108 }; // semiassi del cranio
const SOP_Y = 0.041; // altezza delle sopracciglia
/** z della superficie del viso nel punto (x, y). */
const sup = (x, y) => R.z * Math.sqrt(Math.max(0, 1 - (x / R.x) ** 2 - (y / R.y) ** 2));

const ESPR = {
  neutro: { sop: [0, 0], alza: [0, 0], palp: 0, bocca: "linea" },
  sorriso: { sop: [-0.12, -0.12], alza: [0.004, 0.004], palp: -0.1, bocca: "sorriso" },
  sorpreso: { sop: [-0.28, -0.28], alza: [0.016, 0.016], palp: -0.7, bocca: "tondo" },
  aggrottato: { sop: [0.5, 0.5], alza: [-0.009, -0.009], palp: 0.38, bocca: "giu" },
  ghigno: { sop: [0.46, -0.2], alza: [-0.007, 0.009], palp: 0.26, bocca: "ghigno" },
  beato: { sop: [-0.12, -0.12], alza: [0.004, 0.004], palp: 1.0, bocca: "sorriso" },
};

function creaTesta(o) {
  const pelle = toon(o.pelle);
  const colCapelli = o.capelli.colore;
  const capelli = toon(colCapelli);
  const cranio = gruppo({ p: [0, 0.125, 0] });
  cranio.add(pezzo(geo.sfera(24), pelle, { s: [R.x, R.y, R.z] }));

  // orecchie
  for (const v of [-1, 1]) cranio.add(pezzo(geo.sfera(10), pelle, { p: [v * 0.1, 0.002, -0.006], s: [0.014, 0.028, 0.02] }));
  if (o.orecchini) for (const v of [-1, 1]) cranio.add(pezzo(geo.sfera(8), toon(o.orecchini), { p: [v * 0.106, -0.034, -0.002], s: 0.0125 }));

  // naso
  cranio.add(pezzo(geo.sfera(12), pelle, { p: [0, -0.018, sup(0, -0.018) + 0.003], s: [0.0135, 0.025, 0.02] }));

  // occhi, palpebre, sopracciglia
  const bianco = piatto("#ffffff");
  const nero = piatto(INCHIOSTRO);
  const sopracciglia = [];
  const palpebre = [];
  const pupille = [];
  const ex = 0.038;
  const ey = 0.008;
  const ez = sup(ex, ey);
  const colSop = mescolaSrgb(colCapelli, "#000000", 0.35);
  for (const v of [-1, 1]) {
    cranio.add(pezzo(geo.sfera(14), bianco, { p: [v * ex, ey, ez - 0.004], s: [0.019, 0.021, 0.011] }));
    const pup = pezzo(geo.sfera(10), nero, { p: [v * ex, ey, ez + 0.0055], s: [0.0112, 0.013, 0.005] }, false);
    pupille.push(pup);
    cranio.add(pup);
    const lucetta = pezzo(geo.sfera(6), bianco, { p: [v * ex - 0.004, ey + 0.004, ez + 0.0105], s: 0.003 }, false);
    cranio.add(lucetta);
    const palp = pezzo(geo.calotta(12, 0, PI * 0.42), toon(o.pelle, { side: THREE.DoubleSide }), { p: [v * ex, ey, ez - 0.004], s: [0.0212, 0.0235, 0.0135] }, false);
    palpebre.push(palp);
    cranio.add(palp);
    const sop = pezzo(geo.capsula(o.ciglia ? 0.0044 : 0.0072, o.ciglia ? 0.03 : 0.034, 6), piatto(colSop), { r: [0, 0, PI / 2] }, false);
    // ciglia: due trattini all'angolo esterno dell'occhio
    if (o.ciglia) {
      cranio.add(pezzo(geo.capsula(0.0026, 0.016, 5), nero, { p: [v * (ex + 0.021), ey + 0.011, ez - 0.003], r: [0, 0, PI / 2 + v * 0.75] }, false));
      cranio.add(pezzo(geo.capsula(0.0024, 0.012, 5), nero, { p: [v * (ex + 0.024), ey + 0.002, ez - 0.005], r: [0, 0, PI / 2 + v * 0.3] }, false));
    }
    const perno = gruppo({ p: [v * ex, SOP_Y, sup(ex, SOP_Y) + 0.005] });
    perno.add(sop);
    sopracciglia.push(perno);
    cranio.add(perno);
  }

  // barba e baffi
  const conBarba = o.barba === "corta";
  if (conBarba) {
    cranio.add(pezzo(geo.calotta(24, PI * 0.56, PI * 0.44), capelli, { s: [R.x * 1.045, R.y * 1.045, R.z * 1.045], r: [0.2, 0, 0] }));
  }
  if (o.barba === "corta" || o.barba === "baffi") {
    const y = -0.047;
    for (const v of [-1, 1]) {
      cranio.add(pezzo(geo.capsula(0.0085, 0.03, 8), capelli, { p: [v * 0.019, y - 0.003, sup(0.019, y) + 0.005], r: [0, 0, PI / 2 - v * 0.34] }));
    }
  }

  // bocca: tre forme pronte, se ne mostra una
  const by = -0.072;
  const bocca = gruppo({ p: [0, by, sup(0, by) + (conBarba ? 0.008 : 0.002)] });
  const matBocca = piatto(o.labbra || (conBarba ? "#ffffff" : "#4a1a20"));
  const sorriso = pezzo(geo.toro(0.021, 0.0048, PI, 14), matBocca, { p: [0, 0.012, 0], r: [0, 0, PI] }, false);
  const linea = pezzo(geo.capsula(0.0052, 0.03, 6), matBocca, { r: [0, 0, PI / 2] }, false);
  const tondo = pezzo(geo.sfera(10), piatto("#4a1a20"), { s: [0.013, 0.017, 0.006] }, false);
  bocca.add(sorriso, linea, tondo);
  cranio.add(bocca);

  // capelli
  const stile = o.capelli.stile;
  const cappello = o.cappello && o.cappello.tipo;
  if (stile === "calvo") {
    cranio.add(pezzo(geo.calotta(20, PI * 0.3, PI * 0.3, PI * 0.82, PI * 1.36), capelli, { s: [R.x * 1.04, R.y * 1.04, R.z * 1.04] }));
  } else if (stile === "ricci" && !cappello) {
    for (const [x, y, z] of [[0, 0.11, 0.03], [-0.06, 0.09, 0.02], [0.06, 0.09, 0.02], [-0.085, 0.05, -0.02], [0.085, 0.05, -0.02], [0, 0.1, -0.05], [-0.05, 0.07, -0.08], [0.05, 0.07, -0.08], [0, 0.04, -0.1]]) {
      cranio.add(pezzo(geo.sfera(12), capelli, { p: [x, y, z], s: 0.05 }));
    }
  } else {
    const k = cappello ? 1.05 : 1.085; // sotto il cappello resta aderente
    cranio.add(pezzo(geo.calotta(24, 0, PI * 0.53), capelli, { s: [R.x * k, R.y * k, R.z * k], r: [-0.44, 0, 0] }));
    if (stile === "lunghi" || stile === "onde") {
      cranio.add(pezzo(geo.calotta(20, 0, PI, PI, PI), toon(colCapelli, { side: THREE.DoubleSide }), { p: [0, -0.07, -0.022], s: [0.116, 0.2, 0.105] }));
    }
    if (stile === "onde" && !cappello) {
      // riga di lato: un ciuffo morbido sulla fronte e due ciocche che scendono davanti alle spalle
      cranio.add(pezzo(geo.sfera(14), capelli, { p: [0.034, 0.094, 0.062], s: [0.082, 0.04, 0.052], r: [0.55, 0, -0.42] }));
      for (const v of [-1, 1]) {
        cranio.add(pezzo(geo.capsula(0.03, 0.15, 8), capelli, { p: [v * 0.101, -0.075, 0.016], r: [0.1, 0, v * 0.1] }));
        cranio.add(pezzo(geo.sfera(10), capelli, { p: [v * 0.097, -0.19, 0.03], s: [0.034, 0.045, 0.034] }));
      }
    }
    if (stile === "raccolti") cranio.add(pezzo(geo.sfera(14), capelli, { p: [0, 0.1, -0.085], s: 0.05 }));
  }

  // occhiali
  if (o.occhiali) {
    for (const v of [-1, 1]) cranio.add(pezzo(geo.toro(0.031, 0.0038), nero, { p: [v * ex, ey, ez + 0.012] }, false));
    cranio.add(pezzo(geo.capsula(0.003, 0.016, 5), nero, { p: [0, ey + 0.004, ez + 0.016], r: [0, 0, PI / 2] }, false));
  }

  // cappello
  if (o.cappello) {
    const { tipo, colore = "#7c7f86", fascia = "#23262b" } = o.cappello;
    const col = toon(colore);
    if (tipo === "coppola") {
      // berretto piatto: calotta bassa e larga, visiera corta, bottoncino
      const c = gruppo({ p: [0, 0.074, 0.008], r: [0.2, 0, 0] });
      c.add(pezzo(geo.sfera(24), toon("#ffffff", { map: spinaDiPesce(), color: colore, unico: true }), { p: [0, 0.014, 0], s: [0.134, 0.054, 0.152] }));
      c.add(pezzo(geo.cilindro(1, 1, 1, 20), toon(ombra(colore, 0.5)), { p: [0, -0.012, 0.122], s: [0.086, 0.011, 0.07], r: [0.16, 0, 0] }));
      c.add(pezzo(geo.sfera(8), toon(ombra(colore, 0.45)), { p: [0, 0.068, 0], s: [0.017, 0.008, 0.017] }));
      cranio.add(c);
    } else if (tipo === "cuoco") {
      cranio.add(pezzo(geo.cilindro(0.1, 0.098, 0.07, 18), toon("#ffffff"), { p: [0, 0.125, 0] }));
      cranio.add(pezzo(geo.sfera(18), toon("#ffffff"), { p: [0, 0.225, 0], s: [0.13, 0.085, 0.13] }));
    } else if (tipo === "paglia") {
      cranio.add(pezzo(geo.cilindro(0.21, 0.21, 0.012, 28), col, { p: [0, 0.075, 0], r: [0.08, 0, 0] }));
      cranio.add(pezzo(geo.sfera(18), col, { p: [0, 0.1, 0], s: [0.105, 0.075, 0.108] }));
      cranio.add(pezzo(geo.cilindro(0.107, 0.107, 0.026, 20), toon(fascia), { p: [0, 0.094, 0] }, false));
    } else if (tipo === "visiera") {
      cranio.add(pezzo(geo.calotta(20, 0, PI * 0.5), col, { p: [0, 0.03, 0], s: [0.108, 0.108, 0.114] }));
      cranio.add(pezzo(geo.cilindro(1, 1, 1, 20), toon(ombra(colore, 0.4)), { p: [0, 0.038, 0.14], s: [0.078, 0.01, 0.07], r: [0.14, 0, 0] }));
    } else if (tipo === "borsalino") {
      cranio.add(pezzo(geo.cilindro(0.17, 0.17, 0.012, 26), col, { p: [0, 0.078, 0], r: [0.1, 0, 0] }));
      cranio.add(pezzo(geo.cilindro(0.088, 0.103, 0.1, 20), col, { p: [0, 0.135, 0] }));
      cranio.add(pezzo(geo.cilindro(0.105, 0.106, 0.028, 20), toon(fascia), { p: [0, 0.098, 0] }, false));
    }
  }

  const stato = { nome: null };
  function espressione(nome) {
    const e = ESPR[nome] || ESPR.neutro;
    stato.nome = nome;
    sopracciglia[0].rotation.z = -e.sop[0];
    sopracciglia[1].rotation.z = e.sop[1];
    sopracciglia[0].position.y = SOP_Y + e.alza[0];
    sopracciglia[1].position.y = SOP_Y + e.alza[1];
    for (const p of palpebre) p.rotation.x = 0.1 + e.palp * 0.9;
    sorriso.visible = e.bocca === "sorriso" || e.bocca === "giu" || e.bocca === "ghigno";
    linea.visible = e.bocca === "linea";
    tondo.visible = e.bocca === "tondo";
    sorriso.rotation.z = e.bocca === "giu" ? 0 : e.bocca === "ghigno" ? PI + 0.32 : PI;
    sorriso.position.set(e.bocca === "ghigno" ? 0.006 : 0, e.bocca === "giu" ? -0.012 : 0.012, 0);
    matBocca.color.set(conBarba ? (e.bocca === "giu" || e.bocca === "linea" ? "#d99a8c" : "#ffffff") : "#4a1a20");
  }
  espressione(o.espressione);

  function sguardo(x, y) {
    pupille.forEach((p, i) => {
      const v = i === 0 ? -1 : 1;
      p.position.x = v * ex + x * 0.008;
      p.position.y = ey + y * 0.008;
    });
  }

  return { cranio, espressione, sguardo, stato };
}

/* ---------- Corpo ---------- */

const BASE = {
  pelle: "#E8B48C",
  capelli: { stile: "corti", colore: "#2B2118" }, // stile: "corti" | "lunghi" | "onde" | "raccolti" | "ricci" | "calvo"
  barba: "nessuna", // "nessuna" | "corta" | "baffi"
  cappello: null, // { tipo, colore, fascia }
  occhiali: false,
  camicia: "#F6F3EC",
  maniche: "lunghe", // "lunghe" | "arrotolate"
  gilet: null,
  giacca: null,
  papillon: null,
  grembiule: null,
  collana: null,
  spalle: null, // "nude": con `gonna`, abito senza spalline e braccia scoperte
  ciglia: false, // ciglia e sopracciglia sottili
  labbra: null, // colore del rossetto
  orecchini: null, // colore
  pantaloni: "#3A4252",
  gonna: null,
  lunga: false, // con `gonna`: abito da sera fino alla caviglia (non per chi è seduto)
  scarpe: "#2B2118",
  espressione: "neutro",
  seduto: false,
  altezza: 1,
  posa: null,
};

/**
 * Crea un personaggio. Restituisce i gruppi da animare:
 * radice (ai piedi), corpo (per accovacciarsi), busto, testa, braccia.dx/sx
 * ({ spalla, gomito, presa }), gambe.dx/sx ({ anca, ginocchio }), e i metodi
 * espressione(nome), sguardo(x, y), posa({ dx, sx }).
 */
export function creaPersonaggio(opzioni = {}) {
  const o = { ...BASE, ...opzioni };
  o.capelli = { ...BASE.capelli, ...(opzioni.capelli || {}) };
  const pelle = toon(o.pelle);
  const radice = gruppo({ s: o.altezza });
  const corpo = gruppo();
  radice.add(corpo);

  // gambe
  const gambe = {};
  const colGamba = toon(o.gonna ? o.pelle : o.pantaloni);
  for (const [lato, x] of [["dx", -0.09], ["sx", 0.09]]) {
    const anca = gruppo({ p: [x, 0.93, 0] });
    const ginocchio = gruppo({ p: [0, -0.43, 0] });
    const rA = o.gonna ? 0.052 : 0.08;
    const rG = o.gonna ? 0.044 : 0.062;
    const rC = o.gonna ? 0.036 : 0.05;
    anca.add(pezzo(geo.sfera(12), colGamba, { s: rA }));
    anca.add(pezzo(geo.cilindro(rA, rG, 0.43, 14), colGamba, { p: [0, -0.215, 0] }));
    ginocchio.add(pezzo(geo.sfera(12), colGamba, { s: rG }));
    ginocchio.add(pezzo(geo.cilindro(rG, rC, 0.4, 14), colGamba, { p: [0, -0.2, 0] }));
    ginocchio.add(pezzo(geo.capsula(0.05, 0.13), toon(o.scarpe), { p: [0, -0.458, 0.055], r: [PI / 2, 0, 0], s: [1, 1, 0.82] }));
    anca.add(ginocchio);
    corpo.add(anca);
    gambe[lato] = { anca, ginocchio };
  }

  // bacino e gonna
  corpo.add(pezzo(geo.sfera(16), toon(o.gonna || o.pantaloni), { p: [0, 0.975, 0], s: [0.158, 0.1, 0.108] }));
  if (o.gonna) {
    const lunga = o.lunga && !o.seduto;
    corpo.add(pezzo(geo.cilindro(0.155, lunga ? 0.28 : 0.25, lunga ? 0.88 : 0.46, 20), toon(o.gonna), { p: [0, lunga ? 0.59 : 0.8, 0], s: [1, 1, 0.8] }));
  }

  // busto: perno in vita, per piegarsi
  const busto = gruppo({ p: [0, 1.0, 0] });
  corpo.add(busto);
  const scoperte = !!o.gonna && !o.giacca && o.spalle === "nude";
  const colSpalle = scoperte ? o.pelle : o.giacca || o.gilet || o.gonna || o.camicia;
  busto.add(pezzo(tronco(), toon("#ffffff", { map: texBusto(o) }), { p: [0, 0.235, 0], s: [1, 1, 0.62] }));
  busto.add(pezzo(geo.sfera(18), toon(colSpalle), { p: [0, 0.445, 0], s: [0.192, 0.062, 0.12] }));
  busto.add(pezzo(geo.cilindro(0.047, 0.05, 0.1, 12), pelle, { p: [0, 0.5, 0] }));
  if (o.papillon) {
    const col = toon(o.papillon.colore || INCHIOSTRO);
    const p = gruppo({ p: [0, 0.452, 0.082], r: [0, 0, o.papillon.storto ? 0.3 : 0] });
    p.add(pezzo(geo.cono(0.03, 0.05, 8), col, { p: [-0.028, 0, 0], r: [0, 0, -PI / 2] }));
    p.add(pezzo(geo.cono(0.03, 0.05, 8), col, { p: [0.028, 0, 0], r: [0, 0, PI / 2] }));
    p.add(pezzo(geo.sfera(8), col, { s: 0.013 }));
    busto.add(p);
  }

  // braccia
  const braccia = {};
  const colManica = o.giacca || o.camicia;
  const nudo = scoperte || (!o.giacca && o.maniche === "arrotolate");
  const manica = scoperte ? pelle : toon(colManica);
  for (const [lato, x] of [["dx", -0.2], ["sx", 0.2]]) {
    const spalla = gruppo({ p: [x, 0.405, 0] });
    const gomito = gruppo({ p: [0, -0.27, 0] });
    const presa = gruppo({ p: [0, -0.3, 0.012] });
    spalla.add(pezzo(geo.sfera(12), manica, { s: 0.054 }));
    spalla.add(pezzo(geo.cilindro(0.054, 0.044, 0.27, 12), manica, { p: [0, -0.135, 0] }));
    gomito.add(pezzo(geo.sfera(12), nudo ? pelle : manica, { s: 0.044 }));
    gomito.add(pezzo(geo.cilindro(0.044, 0.034, 0.25, 12), nudo ? pelle : manica, { p: [0, -0.125, 0] }));
    if (nudo && !scoperte) gomito.add(pezzo(geo.cilindro(0.052, 0.05, 0.05, 12), manica, { p: [0, 0.012, 0] }));
    gomito.add(pezzo(geo.sfera(12), pelle, { p: [0, -0.285, 0], s: [0.042, 0.054, 0.034] }));
    gomito.add(presa);
    spalla.add(gomito);
    busto.add(spalla);
    braccia[lato] = { spalla, gomito, presa };
  }

  // testa: perno alla base del collo
  const testa = gruppo({ p: [0, 0.52, 0], s: 1.16 });
  const t = creaTesta(o);
  testa.add(t.cranio);
  busto.add(testa);

  function posa(p = {}) {
    for (const lato of ["dx", "sx"]) {
      const v = lato === "dx" ? -1 : 1;
      const d = p[lato] || {};
      const s = d.s || [0, 0, 0.09];
      // l'apertura laterale (z) è scritta per il braccio sinistro e specchiata per il destro
      braccia[lato].spalla.rotation.set(s[0], v * s[1], v * s[2]);
      braccia[lato].gomito.rotation.set(d.g ?? -0.12, 0, 0);
      // l'oggetto in mano resta dritto
      braccia[lato].presa.rotation.set(-(s[0] + (d.g ?? -0.12)) + (d.inclina || 0), 0, -v * s[2]);
    }
  }
  posa(o.posa || {});

  if (o.seduto) {
    corpo.position.y = -0.4;
    for (const g of Object.values(gambe)) {
      g.anca.rotation.x = -PI / 2;
      g.ginocchio.rotation.x = PI / 2;
    }
  }

  /** Mette un oggetto in una mano e lo restituisce. */
  function impugna(lato, oggetto) {
    const presa = braccia[lato].presa;
    while (presa.children.length) presa.remove(presa.children[0]);
    if (oggetto) presa.add(oggetto);
    return oggetto;
  }

  return {
    opzioni: o,
    radice,
    corpo,
    busto,
    testa,
    cranio: t.cranio,
    braccia,
    gambe,
    posa,
    impugna,
    espressione: t.espressione,
    sguardo: t.sguardo,
    statoViso: t.stato,
  };
}

/** Opzioni del festeggiato a partire da CONFIG.bersaglio.aspetto. */
export function opzioniBersaglio(aspetto = {}, extra = {}) {
  return {
    pelle: aspetto.pelle || "#E8B48C",
    capelli: { stile: "corti", colore: aspetto.capelli || "#2B2118" },
    barba: aspetto.barba || "corta",
    cappello: { tipo: "coppola", colore: aspetto.coppola || "#7C7F86" },
    camicia: "#F6F3EC",
    maniche: "arrotolate",
    gilet: aspetto.gilet || "#23262B",
    pantaloni: "#4a4f5c",
    scarpe: "#3a2a1c",
    ...extra,
  };
}
