// Per il provino: converte un personaggio .fbx e aggiunge a un personaggio le
// animazioni di altri file (.glb o .fbx con lo stesso scheletro). Il risultato è
// sempre UN solo .glb con scheletro, skin, morph e tutte le clip dentro: è quello
// che il gioco sa leggere. Niente di questo file finisce nel sito pubblicato.

import * as THREE from "../docs/vendor/three.module.min.js";
import { GLTFLoader } from "../docs/vendor/GLTFLoader.js";
import { mergeVertices } from "../docs/vendor/BufferGeometryUtils.js";
import { GLTFExporter } from "./vendor/GLTFExporter.js";

const TEXTURE_MASSIMA_FBX = 1024;
// sotto questa parte di tracce abbinate (e di ossa mosse) i due scheletri si considerano diversi
const SOGLIA_SCHELETRO = 0.2;

export const eFbx = (nome) => /\.fbx$/i.test(nome);
export const eGlb = (nome) => /\.glb$/i.test(nome);
const senzaEstensione = (nome) => nome.replace(/\.[^.]+$/, "");

/** Nome senza spazi né accenti: solo lettere, numeri, - e _. */
export function pulisci(nome) {
  return (
    String(nome || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "") || "clip"
  );
}

// nomi che non dicono niente: quelli che mettono Mixamo e i programmi 3D quando non ne scegli uno
const GENERICO = /^$|mixamo\.com|^take[ _]?\d+$|^animation[ _]?\d*$|^unnamed$|^default$|^armature(action)?$|^scene$/i;

/** Dà alle clip nomi puliti e mai doppi. Quelle con un nome generico prendono il nome del file. */
function nomina(clip, nomeFile, occupati) {
  const base = pulisci(senzaEstensione(nomeFile));
  for (const c of clip) {
    let nome = GENERICO.test(c.name || "") ? base : pulisci(c.name);
    if (occupati.has(nome)) {
      let i = 2;
      while (occupati.has(`${nome}_${i}`)) i++;
      nome = `${nome}_${i}`;
    }
    occupati.add(nome);
    c.name = nome;
  }
  return clip;
}

/* ---------- Lettura ---------- */

/** Un .glb letto così com'è (senza i toni netti e il contorno del gioco): { scena, clip }. */
async function leggiGlb(buffer) {
  const gltf = await new GLTFLoader().parseAsync(buffer, "");
  // una Scene vera: l'esportatore la riscrive senza aggiungere un nodo in più a ogni passaggio
  const scena = new THREE.Scene();
  scena.name = gltf.scene.name || "Scene";
  for (const f of [...gltf.scene.children]) scena.add(f);
  return { scena, clip: gltf.animations || [] };
}

/** Un .fbx: aspetta anche le texture incorporate. Restituisce l'oggetto di three con le sue `animations`. */
async function leggiFbx(buffer) {
  const { FBXLoader } = await import("./vendor/FBXLoader.js");
  const gestore = new THREE.LoadingManager();
  let avviato = false;
  const finito = new Promise((ok) => {
    gestore.onStart = () => (avviato = true);
    gestore.onLoad = ok;
  });
  const oggetto = new FBXLoader(gestore).parse(buffer, "");
  // le immagini partono mentre si legge il file: se non ce ne sono, non c'è niente da aspettare
  if (avviato) await Promise.race([finito, new Promise((ok) => setTimeout(ok, 20000))]);
  return oggetto;
}

/**
 * Ciglia e capelli a ciocche dell'FBX hanno la trasparenza in una texture a parte (alphaMap), che il .glb non ha:
 * la si copia nel canale alfa della texture del colore. Senza, diventano rettangoli pieni.
 */
function conAlfa(mappa, alfa) {
  const w = mappa.image.width;
  const h = mappa.image.height;
  const tela = document.createElement("canvas");
  tela.width = w;
  tela.height = h;
  const c = tela.getContext("2d", { willReadFrequently: true });
  c.drawImage(alfa.image, 0, 0, w, h);
  const a = c.getImageData(0, 0, w, h).data;
  c.clearRect(0, 0, w, h);
  c.drawImage(mappa.image, 0, 0, w, h);
  const img = c.getImageData(0, 0, w, h);
  // come three: l'alfa sta nel verde della alphaMap
  for (let i = 0; i < img.data.length; i += 4) img.data[i + 3] = Math.min(img.data[i + 3], a[i + 1]);
  c.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(tela);
  for (const k of ["flipY", "wrapS", "wrapT", "colorSpace", "name"]) t[k] = mappa[k];
  return t;
}

/** Materiali dell'FBX nel tipo che il .glb conosce. Le texture rimaste fuori dal file si perdono: lo dice `note`. */
function sistemaMateriali(radice, note, textureMassima = TEXTURE_MASSIMA_FBX) {
  const fatti = new Map();
  const grandi = new Set();
  let perse = 0;
  const converti = (m) => {
    if (fatti.has(m)) return fatti.get(m);
    let mappa = m.map || null;
    if (mappa && !(mappa.image && (mappa.image.width || mappa.image.data))) {
      mappa = null;
      perse++;
    }
    // trasparenza a ritaglio (MASK nel .glb): niente problemi di ordine fra le ciocche
    const ritaglioAlfa = !!(mappa && m.alphaMap && m.alphaMap.image && (m.alphaMap.image.width || m.alphaMap.image.data));
    if (ritaglioAlfa) mappa = conAlfa(mappa, m.alphaMap);
    const ritaglio = !!m.transparent || m.alphaTest > 0 || ritaglioAlfa;
    // senza trasparenze il JPEG pesa molto meno del PNG
    if (mappa) mappa.userData.mimeType = ritaglio ? "image/png" : "image/jpeg";
    if (mappa && textureMassima && Math.max(mappa.image.width || 0, mappa.image.height || 0) > textureMassima) grandi.add(mappa);
    const nuovo = new THREE.MeshStandardMaterial({
      name: m.name,
      color: m.color ? m.color.clone() : new THREE.Color("#ffffff"),
      map: mappa,
      transparent: !!m.transparent && !ritaglioAlfa,
      opacity: m.opacity == null ? 1 : m.opacity,
      alphaTest: ritaglioAlfa ? 0.3 : m.alphaTest || 0,
      side: m.side,
      vertexColors: !!m.vertexColors,
      roughness: 1,
      metalness: 0,
    });
    fatti.set(m, nuovo);
    return nuovo;
  };
  radice.traverse((n) => {
    if (!n.isMesh) return;
    n.material = Array.isArray(n.material) ? n.material.map(converti) : converti(n.material);
  });
  if (perse) note.push(["attento", `${perse === 1 ? "Una texture non era" : `${perse} texture non erano`} dentro l'FBX (solo il collegamento a un file esterno): quei materiali restano a tinta unita. Da Mixamo scarica "FBX Binary", che le incorpora.`]);
  if (grandi.size) note.push(["nota", `${grandi.size === 1 ? `Una texture era più grande di ${textureMassima} px: l'ho ridotta` : `${grandi.size} texture erano più grandi di ${textureMassima} px: le ho ridotte`} a ${textureMassima} px, per il telefono basta.`]);
}

/**
 * L'FBX arriva con tre vertici scritti per ogni triangolo, anche dove i triangoli si toccano:
 * qui i vertici uguali si uniscono, e il file pesa da tre a cinque volte meno senza cambiare forma.
 */
function alleggerisci(radice) {
  const fatte = new Map();
  radice.traverse((n) => {
    if (!n.isMesh || !n.geometry || n.geometry.index) return;
    if (!fatte.has(n.geometry)) {
      let unita = n.geometry;
      try {
        unita = mergeVertices(n.geometry);
      } catch {
        // resta com'era: più pesante, ma giusta
      }
      fatte.set(n.geometry, unita);
    }
    n.geometry = fatte.get(n.geometry);
  });
}

// alcune esportazioni lasciano una clip vuota accanto a quella vera ("Take 001")
const conTracce = (clip) => (clip || []).filter((c) => c.tracks && c.tracks.length);

/* ---------- Abbinare le clip allo scheletro ---------- */

// "mixamorig:Hips", "mixamorigHips", "mixamorig1_Hips", "Hips" -> "hips"
const chiave = (nome) =>
  nome
    .toLowerCase()
    .replace(/^.*[|:]/, "")
    .replace(/^mixamorig\d*_?/, "")
    .replace(/[^a-z0-9]/g, "");

function nodoDellaTraccia(nomeTraccia) {
  try {
    const b = THREE.PropertyBinding.parseTrackName(nomeTraccia);
    // ".bones[Osso].quaternion" oppure "Osso.quaternion"
    return b.objectName === "bones" && b.objectIndex ? { nodo: b.objectIndex, ossa: true } : { nodo: b.nodeName, ossa: false };
  } catch {
    return null;
  }
}

/**
 * Tiene delle clip solo le tracce che trovano il loro osso nel personaggio (per nome), e le rinomina
 * se il nome differisce solo per il prefisso o la punteggiatura.
 * Restituisce { clip, abbinate, totali, mosse, scala }: `mosse` sono le ossa diverse che le clip muovono.
 */
function abbina(radice, clip) {
  const nomi = new Map(); // nome esatto -> nodo
  const perChiave = new Map(); // nome semplificato -> nome esatto (null se ambiguo)
  radice.traverse((n) => {
    if (!n.name) return;
    nomi.set(n.name, n);
    const k = chiave(n.name);
    if (k) perChiave.set(k, perChiave.has(k) ? null : n.name);
  });
  let abbinate = 0;
  let totali = 0;
  const rapporti = [];
  const tenute = [];
  const mosse = new Set();
  for (const c of clip) {
    const tracce = [];
    for (const t of c.tracks) {
      totali++;
      const dove = nodoDellaTraccia(t.name);
      if (!dove || !dove.nodo) continue;
      let nome = dove.nodo;
      if (!nomi.has(nome)) {
        const simile = perChiave.get(chiave(nome));
        if (!simile) continue;
        nome = simile;
      }
      const proprieta = t.name.slice(t.name.lastIndexOf(".") + 1);
      const nuova = t.clone();
      nuova.name = `${nome}.${proprieta}`;
      // le forme del viso (morph) valgono solo se la mesh ha lo stesso nome e le stesse forme
      if (/^morphTargetInfluences/.test(proprieta) && !nomi.get(nome).morphTargetInfluences) continue;
      if (proprieta === "position") {
        const riposo = nomi.get(nome).position.length();
        const primo = Math.hypot(nuova.values[0], nuova.values[1], nuova.values[2]);
        if (riposo > 1e-5 && primo > 1e-5) rapporti.push(primo / riposo);
      }
      tracce.push(nuova);
      mosse.add(nome);
      abbinate++;
    }
    if (tracce.length) tenute.push(new THREE.AnimationClip(c.name, c.duration, tracce, c.blendMode));
  }
  // posizioni scritte in un'altra unità (centimetri contro metri): si riportano a quella del personaggio
  let scala = 1;
  if (rapporti.length) {
    rapporti.sort((a, b) => a - b);
    const mediano = rapporti[Math.floor(rapporti.length / 2)];
    const esponente = Math.round(Math.log10(mediano));
    // solo i salti da unità di misura (10, 100, 1000 volte): un rapporto strano non si tocca
    if (esponente !== 0 && Math.abs(Math.log10(mediano) - esponente) < 0.25) {
      scala = 10 ** -esponente;
      for (const c of tenute) {
        for (const t of c.tracks) {
          if (!t.name.endsWith(".position")) continue;
          for (let i = 0; i < t.values.length; i++) t.values[i] *= scala;
        }
      }
    }
  }
  return { clip: tenute, abbinate, totali, mosse: mosse.size, scala };
}

/* ---------- Scrittura ---------- */

function scrivi(scena, clip, textureMassima) {
  const opzioni = { binary: true, trs: true, onlyVisible: false, animations: clip };
  if (textureMassima) opzioni.maxTextureSize = textureMassima;
  return new Promise((ok, no) => new GLTFExporter().parse(scena, ok, no, opzioni));
}

/**
 * Un personaggio .fbx (il download "With Skin" di Mixamo) diventa un .glb.
 * `textureMassima`: lato massimo delle texture in pixel (0 = come sono nel file).
 * Restituisce { glb: ArrayBuffer, clip: [nomi], note: [[tipo, testo]] }.
 */
export async function convertiFbx(buffer, nomeFile, { textureMassima = TEXTURE_MASSIMA_FBX } = {}) {
  const note = [];
  const oggetto = await leggiFbx(buffer);
  let maglie = 0;
  oggetto.traverse((n) => n.isMesh && maglie++);
  if (!maglie) throw new Error("in questo FBX non c'è il modello, solo lo scheletro: è un file di sole animazioni. Carica prima il personaggio (da Mixamo: \"With Skin\") e poi aggiungi questo come animazione");
  sistemaMateriali(oggetto, note, textureMassima);
  alleggerisci(oggetto);
  const clip = nomina(conTracce(oggetto.animations), nomeFile, new Set());
  const scena = new THREE.Scene();
  scena.name = "Scene";
  scena.add(oggetto);
  scena.updateMatrixWorld(true);
  const glb = await scrivi(scena, clip, textureMassima);
  note.unshift(["nota", `Convertito da ${nomeFile} in .glb dentro questa pagina${clip.length ? `, con ${clip.length === 1 ? `la clip "${clip[0].name}"` : `${clip.length} clip`}` : ""}.`]);
  return { glb, clip: clip.map((c) => c.name), note };
}

/**
 * Aggiunge al personaggio (un .glb, come ArrayBuffer) le clip di un altro file .glb o .fbx.
 * Restituisce { glb, clip: [nomi aggiunti], abbinate, totali, scala } oppure lancia un errore da mostrare.
 */
export async function aggiungiClip(bufferPersonaggio, bufferClip, nomeFile) {
  const [esito] = await aggiungiClipMolte(bufferPersonaggio, [{ buffer: bufferClip, nome: nomeFile }]);
  return esito;
}

/**
 * Come aggiungiClip, ma con più file in un passaggio solo: il .glb si riscrive una volta, e le texture
 * non perdono qualità a ogni aggiunta. `file`: [{ buffer, nome }]. Restituisce un esito per file
 * (l'ultimo esito ha il .glb finale in `glb`, uguale per tutti).
 */
export async function aggiungiClipMolte(bufferPersonaggio, file) {
  const { scena, clip: gia } = await leggiGlb(bufferPersonaggio);
  let ossa = 0;
  scena.traverse((n) => n.isBone && ossa++);
  if (!ossa) throw new Error("il personaggio non ha lo scheletro: le animazioni non hanno ossa da muovere");
  const occupati = new Set(gia.map((c) => c.name));
  const tutte = [...gia];
  const esiti = [];
  for (const { buffer: bufferClip, nome: nomeFile } of file) {
    let nuove;
    if (eFbx(nomeFile)) nuove = conTracce((await leggiFbx(bufferClip)).animations);
    else if (eGlb(nomeFile)) nuove = conTracce((await new GLTFLoader().parseAsync(bufferClip, "")).animations);
    else throw new Error("serve un file .glb o .fbx");
    if (!nuove.length) throw new Error(`in ${nomeFile} non ci sono animazioni`);
    const esito = abbina(scena, nuove);
    const diversi = "i due file hanno scheletri diversi (nomi delle ossa diversi). Le animazioni vanno prese per lo stesso scheletro: su Mixamo, caricando proprio questo personaggio";
    if (!esito.abbinate) throw new Error(`nessuna traccia trova il suo osso nel personaggio: ${diversi}`);
    // qualche nome uguale per caso ("Head", "Hips") non basta: muoverebbe due ossa e lascerebbe ferme le altre
    if (Math.max(esito.abbinate / esito.totali, esito.mosse / ossa) < SOGLIA_SCHELETRO) throw new Error(`solo ${esito.abbinate} tracce su ${esito.totali} trovano il loro osso nel personaggio: ${diversi}`);
    nomina(esito.clip, nomeFile, occupati);
    tutte.push(...esito.clip);
    esiti.push({ clip: esito.clip.map((c) => c.name), abbinate: esito.abbinate, totali: esito.totali, scala: esito.scala });
  }
  scena.updateMatrixWorld(true);
  const glb = await scrivi(scena, tutte);
  for (const e of esiti) e.glb = glb;
  return esiti;
}
