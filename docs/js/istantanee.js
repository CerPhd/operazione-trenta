// Fotografie prese dal mondo 3D: il ritratto per il dossier e le due vedute per
// le carte della scelta. Si scattano una volta sola, a minigioco finito, mentre si guarda la busta.

import { THREE, ottieniRenderer, dimensiona, liberaTele } from "./tre.js";
import { creaMondo, vassoioInMano, luciDiSera, creaBagliori } from "./mondo.js";
import { caricaModelli, modelliPronti, creaAttore, oggetto } from "./attori.js";
import { opzioniBersaglio, oggetti } from "./pupazzo.js";

/**
 * Il ritratto si scatta per primo, appena c'è il 3D: aspetta solo i modelli che lo riguardano, non quelli
 * pesanti del resto della festa. Le vedute arrivano quando sono caricati tutti.
 * Restituisce { ritratto: Promise<url>, tutte: Promise<{ ritratto, tetto, cameriere }> }, oppure null senza 3D.
 */
export function creaIstantanee(CONFIG, serve = () => true) {
  const r = ottieniRenderer();
  if (!r) return null;

  // Texture e shader vanno alla scheda grafica un pezzo per volta, con una pausa fra l'uno e l'altro: tutti
  // insieme, al primo disegno, fermavano la pagina per più di un secondo sul telefono.
  const pausa = () => new Promise((ok) => setTimeout(ok, 20));
  const preparaPianoPiano = async (scena, cam) => {
    const texture = new Set();
    const prendi = (v) => v && v.isTexture && texture.add(v);
    scena.traverse((n) => {
      for (const m of n.material ? [].concat(n.material) : []) {
        Object.values(m).forEach(prendi);
        if (m.uniforms) Object.values(m.uniforms).forEach((u) => prendi(u && u.value));
      }
    });
    for (const t of texture) {
      await pausa();
      r.initTexture(t);
    }
    await pausa();
    if (r.compileAsync) await r.compileAsync(scena, cam).catch(() => {});
  };

  const scatta = (scena, cam, w, h) => {
    dimensiona(w, h, 2);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    r.render(scena, cam);
    return r.domElement.toDataURL("image/jpeg", 0.86);
  };

  // ritratto: una foto di sorveglianza, tre quarti, col bicchiere alzato
  const ritratto = modelliPronti("personaggi/bersaglio", "oggetti/spritz", "oggetti/occhiali").then(async () => {
    // dossier già chiuso: la foto non servirebbe più
    if (!serve("ritratto")) return null;
    const studio = new THREE.Scene();
    // di sera, con le luci della festa sfocate dietro
    studio.background = new THREE.Color("#101a30");
    const [notte, lume] = luciDiSera();
    lume.position.set(-4, 6, 6);
    lume.intensity = 2.3;
    studio.add(notte, lume);
    const bagliore = creaBagliori();
    for (const [x, y, misura, colore, forza] of [[-0.95, 1.95, 0.9, "#ffc46b", 0.5], [-0.35, 1.2, 0.6, "#ffd9a0", 0.4], [0.75, 2.1, 0.7, "#ffc46b", 0.45], [1.35, 1.45, 1.0, "#ffb95e", 0.4], [0.3, 1.0, 0.5, "#93a5d8", 0.35], [-1.5, 1.35, 0.7, "#ffe2ad", 0.3]]) {
      studio.add(bagliore(colore, misura, [x, y, -2.6], forza));
    }
    const lui = creaAttore("bersaglio", opzioniBersaglio(CONFIG.bersaglio.aspetto, { espressione: "sorriso", posa: { sx: { s: [-0.5, 0, 0.2], g: -1.75 } } }));
    lui.impugna("sx", oggetto("spritz", oggetti.spritz));
    studio.add(lui.radice);
    studio.updateMatrixWorld(true);
    lui.aggiorna(0);
    const testa = lui.testaMondo();
    // tre quarti rispetto a dove guarda la faccia: la posa d'attesa di un modello può girarlo di lato
    const avanti = lui.sguardoMondo();
    const lato = new THREE.Vector3(avanti.z, 0, -avanti.x);
    const camRitratto = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
    camRitratto.position.copy(testa).addScaledVector(lato, 0.75).addScaledVector(avanti, 1.85).setY(testa.y + 0.02);
    camRitratto.lookAt(testa.clone().addScaledVector(lato, 0.03).setY(testa.y - 0.13));
    await preparaPianoPiano(studio, camRitratto);
    const foto = scatta(studio, camRitratto, 300, 340);
    lui.ferma();
    window.dispatchEvent(new Event("resize"));
    return foto;
  });

  // le due vedute
  const tutte = ritratto.catch(() => null).then(async (foto) => {
    await caricaModelli();
    if (document.fonts && document.fonts.load) await document.fonts.load('400 40px "Gloock"').catch(() => {});
    // scelta già fatta: costruire la terrazza adesso fermerebbe solo il secondo giro del minigioco
    if (!serve("vedute")) return { ritratto: foto, tetto: null, cameriere: null };
    const m = creaMondo(CONFIG);
    m.scena.updateMatrixWorld(true);
    const camTetto = new THREE.PerspectiveCamera(7.5, 1, 1, 400);
    camTetto.position.copy(m.occhioTetto);
    const lui3d = m.bersaglio.radice.position;
    camTetto.lookAt(lui3d.x - 0.3, 1.45, lui3d.z - 0.2);
    await preparaPianoPiano(m.scena, camTetto);
    const tetto = scatta(m.scena, camTetto, 320, 200);

    m.frondeTetto.visible = false;
    const camCameriere = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
    camCameriere.position.copy(m.occhioCameriere);
    camCameriere.lookAt(lui3d.x - 1.0, 1.2, lui3d.z - 0.2);
    camCameriere.add(vassoioInMano());
    m.scena.add(camCameriere);
    const cameriere = scatta(m.scena, camCameriere, 320, 200);

    m.smonta();
    liberaTele();
    // se nel frattempo è già montata la scena di mira, si ridimensiona da sola
    window.dispatchEvent(new Event("resize"));
    return { ritratto: foto, tetto, cameriere };
  });

  return { ritratto, tutte };
}
