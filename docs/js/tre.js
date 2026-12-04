// Base 3D: Three.js con cel shading (materiale a toni netti) e contorno d'inchiostro.
// Il contorno è uno "scafo rovesciato": la stessa geometria, facce posteriori,
// gonfiata lungo le normali di uno spessore costante in pixel sullo schermo.

import * as THREE from "../vendor/three.module.min.js";

export { THREE };

export const INCHIOSTRO = "#08080a";
const VIOLA_OMBRA = "#2a1a4a";

/* ---------- Colore ---------- */

export function mescola(a, b, q) {
  return "#" + new THREE.Color(a).lerp(new THREE.Color(b), q).getHexString();
}
// Il lerp di THREE lavora in spazio lineare: per le tinte "da tavolozza" serve quello in sRGB.
export function mescolaSrgb(a, b, q) {
  const A = parseInt(a.slice(1), 16);
  const B = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * q));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}
export const ombra = (c, q = 0.3) => mescolaSrgb(c, VIOLA_OMBRA, q);
export const luce = (c, q = 0.3) => mescolaSrgb(c, "#ffffff", q);

/* ---------- Cel shading ---------- */

// Tre toni: ombra, mezzo tono, luce. Lo stacco è netto (filtro "nearest").
const sfumatura = (() => {
  const dati = new Uint8Array([88, 88, 88, 88, 172, 172, 255, 255]);
  const t = new THREE.DataTexture(dati, dati.length, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// Per i modelli esterni due toni soli: sui visi realistici (Mixamo, Meshy) il mezzo tono fa macchie nelle
// orbite e sulle guance. L'ombra resta marcata, come piace al festeggiato.
const sfumaturaModelli = (() => {
  const dati = new Uint8Array([115, 115, 115, 115, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(dati, dati.length, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const materiali = new Map();
/** Materiale a toni netti. Con lo stesso colore si riusa lo stesso materiale. */
export function toon(colore, opzioni = {}) {
  const chiave = opzioni.map || opzioni.unico ? null : `${colore}|${opzioni.side || 0}`;
  if (chiave && materiali.has(chiave)) return materiali.get(chiave);
  const { unico, ...resto } = opzioni;
  const m = new THREE.MeshToonMaterial({ color: colore, gradientMap: sfumatura, ...resto });
  if (chiave) materiali.set(chiave, m);
  return m;
}
/** Colore pieno, senza luci: per occhi, scritte, sagome lontane. */
export function piatto(colore, opzioni = {}) {
  return new THREE.MeshBasicMaterial({ color: colore, ...opzioni });
}

const uniformi = {
  ris: { value: new THREE.Vector2(1, 1) },
  px: { value: 2 },
};
export const matContorno = new THREE.ShaderMaterial({
  uniforms: { ris: uniformi.ris, px: uniformi.px, colore: { value: new THREE.Color(INCHIOSTRO) } },
  vertexShader: `
    uniform vec2 ris;
    uniform float px;
    void main() {
      vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec3 nv = normalize(normalMatrix * normal);
      vec2 dir = (projectionMatrix * vec4(nv, 0.0)).xy * ris;
      dir = dir / max(length(dir), 1e-5);
      clip.xy += dir * px * 2.0 / ris * clip.w;
      gl_Position = clip;
    }`,
  fragmentShader: `
    uniform vec3 colore;
    void main() { gl_FragColor = vec4(colore, 1.0); }`,
  side: THREE.BackSide,
});

// Contorno per i modelli esterni: segue ossa (skinning) e morph target.
export const matContornoOssa = new THREE.ShaderMaterial({
  uniforms: { ris: uniformi.ris, px: uniformi.px, colore: { value: new THREE.Color(INCHIOSTRO) } },
  vertexShader: `
    #include <common>
    #include <morphtarget_pars_vertex>
    #include <skinning_pars_vertex>
    uniform vec2 ris;
    uniform float px;
    void main() {
      #include <morphinstance_vertex>
      #include <beginnormal_vertex>
      #include <morphnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <morphtarget_vertex>
      #include <skinning_vertex>
      #include <project_vertex>
      // il guscio va un po' indietro (2,5 cm): così resta solo sul profilo e non traspare
      // nelle cavità del viso (orbite, bocca), dove sembrerebbe un paio di occhiali neri
      gl_Position = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - 0.025, 1.0);
      vec3 nv = normalize(normalMatrix * objectNormal);
      vec2 dir = (projectionMatrix * vec4(nv, 0.0)).xy * ris;
      dir = dir / max(length(dir), 1e-5);
      gl_Position.xy += dir * px * 2.0 / ris * gl_Position.w;
    }`,
  fragmentShader: `
    uniform vec3 colore;
    void main() { gl_FragColor = vec4(colore, 1.0); }`,
  side: THREE.BackSide,
});

/** Copia a toni netti di un materiale qualsiasi (per i modelli esterni). */
export function toonDa(m) {
  return new THREE.MeshToonMaterial({
    name: m.name,
    color: m.color ? m.color.clone() : new THREE.Color("#ffffff"),
    map: m.map || null,
    // la maschera di ciglia e ciocche di capelli: senza diventano rettangoli pieni
    alphaMap: m.alphaMap || null,
    gradientMap: sfumaturaModelli,
    transparent: m.transparent,
    opacity: m.opacity,
    alphaTest: m.alphaMap && m.transparent ? Math.max(m.alphaTest || 0, 0.3) : m.alphaTest,
    side: m.side,
    depthWrite: m.depthWrite,
    vertexColors: m.vertexColors,
  });
}

/**
 * Veste un modello esterno: materiali a toni netti e contorno d'inchiostro.
 * `stile` "originale" lascia i materiali com'erano; `contorno` false non aggiunge il bordo.
 */
export function vesti(oggetto, { stile = "toon", contorno = true } = {}) {
  const maglie = [];
  oggetto.traverse((n) => n.isMesh && !n.userData.contorno && maglie.push(n));
  // i pezzi piccoli (occhi, denti) col bordo diventano macchie nere sul viso: sotto il 6% dell'altezza, niente bordo
  oggetto.updateMatrixWorld(true);
  const misura = (o) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
  const alto = Math.max(misura(oggetto).y, 1e-6);
  for (const n of maglie) {
    if (stile !== "originale") {
      n.material = Array.isArray(n.material) ? n.material.map(toonDa) : toonDa(n.material);
    }
    if (!n.geometry.attributes.normal) n.geometry.computeVertexNormals();
    // niente bordo su trasparenze, ritagli e carte a due facce (ciglia, capelli a ciocche): diventerebbero sagome nere
    const mat = [].concat(n.material);
    if (!contorno || mat.some((m) => m.transparent || m.alphaTest > 0 || m.side === THREE.DoubleSide)) continue;
    const d = misura(n);
    if (Math.max(d.x, d.y, d.z) < alto * 0.06) continue;
    let c;
    if (n.isSkinnedMesh) {
      c = new THREE.SkinnedMesh(n.geometry, matContornoOssa);
      c.bind(n.skeleton, n.bindMatrix);
    } else {
      c = new THREE.Mesh(n.geometry, n.morphTargetInfluences ? matContornoOssa : matContorno);
    }
    if (n.morphTargetInfluences) {
      c.morphTargetInfluences = n.morphTargetInfluences;
      c.morphTargetDictionary = n.morphTargetDictionary;
    }
    c.userData.contorno = true;
    c.frustumCulled = n.frustumCulled;
    n.add(c);
  }
  return oggetto;
}

/**
 * Un pezzo di modello: mesh con materiale a toni netti e, se serve, il contorno.
 * `dove` = { p: [x,y,z], r: [x,y,z], s: numero o [x,y,z] }.
 */
export function pezzo(geometria, materiale, dove = {}, contorno = true) {
  const m = new THREE.Mesh(geometria, materiale);
  if (dove.p) m.position.set(...dove.p);
  if (dove.r) m.rotation.set(...dove.r);
  if (dove.s != null) Array.isArray(dove.s) ? m.scale.set(...dove.s) : m.scale.setScalar(dove.s);
  if (contorno) {
    const c = new THREE.Mesh(geometria, matContorno);
    c.userData.contorno = true;
    m.add(c);
  }
  return m;
}

export function gruppo(dove = {}, ...figli) {
  const g = new THREE.Group();
  if (dove.p) g.position.set(...dove.p);
  if (dove.r) g.rotation.set(...dove.r);
  if (dove.s != null) Array.isArray(dove.s) ? g.scale.set(...dove.s) : g.scale.setScalar(dove.s);
  for (const f of figli) if (f) g.add(f);
  return g;
}

/* Geometrie riusate: poche istanze, scalate dove serve. */
const cache = new Map();
const memo = (chiave, crea) => {
  if (!cache.has(chiave)) cache.set(chiave, crea());
  return cache.get(chiave);
};
export const geo = {
  sfera: (seg = 18) => memo(`s${seg}`, () => new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.66)))),
  capsula: (r, l, seg = 12) => memo(`c${r}|${l}|${seg}`, () => new THREE.CapsuleGeometry(r, l, 5, seg)),
  cilindro: (rs, rg, h, seg = 16, aperto = false) => memo(`y${rs}|${rg}|${h}|${seg}|${aperto}`, () => new THREE.CylinderGeometry(rs, rg, h, seg, 1, aperto)),
  scatola: (x, y, z) => memo(`b${x}|${y}|${z}`, () => new THREE.BoxGeometry(x, y, z)),
  cono: (r, h, seg = 14) => memo(`k${r}|${h}|${seg}`, () => new THREE.ConeGeometry(r, h, seg)),
  toro: (r, t, arco = Math.PI * 2, seg = 20) => memo(`t${r}|${t}|${arco}|${seg}`, () => new THREE.TorusGeometry(r, t, 8, seg, arco)),
  disco: (r, seg = 24) => memo(`d${r}|${seg}`, () => new THREE.CircleGeometry(r, seg)),
  piano: (x, y) => memo(`p${x}|${y}`, () => new THREE.PlaneGeometry(x, y)),
  calotta: (seg, da, quanto, phi0 = 0, phiL = Math.PI * 2) => memo(`h${seg}|${da}|${quanto}|${phi0}|${phiL}`, () => new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.6)), phi0, phiL, da, quanto)),
};

/** Tela 2D usata come texture (vestiti, righe della tenda, numeri sui palloncini). */
const daLiberare = [];
/** Libera le texture create finora (tranne quelle marcate `condivisa`). */
export function liberaTele() {
  for (const t of daLiberare.splice(0)) t.dispose();
}

export function tela(w, h, disegna, opzioni = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  disegna(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (opzioni.ripeti) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...opzioni.ripeti);
  }
  if (!opzioni.condivisa) daLiberare.push(t);
  return t;
}

/* ---------- Renderer condiviso ---------- */

let renderer = null;
let fallito = false;

/** Vero se il browser sa disegnare in 3D. */
export function haWebGL() {
  return !!ottieniRenderer();
}

export function ottieniRenderer() {
  if (renderer || fallito) return renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setClearColor("#0a1222");
    renderer.domElement.className = "tela3d";
  } catch {
    fallito = true;
    renderer = null;
  }
  return renderer;
}

/** Adatta il renderer a un riquadro in pixel CSS; `maxDpr` limita la densità. */
export function dimensiona(larghezza, altezza, maxDpr = 2) {
  const r = ottieniRenderer();
  if (!r) return 1;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  r.setPixelRatio(dpr);
  r.setSize(larghezza, altezza, false);
  r.domElement.style.width = `${larghezza}px`;
  r.domElement.style.height = `${altezza}px`;
  uniformi.ris.value.set(larghezza * dpr, altezza * dpr);
  uniformi.px.value = 2.1 * dpr;
  return dpr;
}

/** Spessore del contorno in pixel CSS (lo moltiplica per la densità dello schermo). */
export function spessoreContorno(px) {
  const r = ottieniRenderer();
  uniformi.px.value = px * (r ? r.getPixelRatio() : 1);
}
