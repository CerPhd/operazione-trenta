// Fotografie prese dal mondo 3D: il ritratto per il dossier e le due vedute per
// le carte della scelta. Si scattano una volta sola, mentre si guarda la busta.

import { THREE, ottieniRenderer, dimensiona, liberaTele } from "./tre.js";
import { creaMondo, vassoioInMano } from "./mondo.js";
import { caricaModelli, creaAttore, oggetto } from "./attori.js";
import { opzioniBersaglio, oggetti } from "./pupazzo.js";

export async function creaIstantanee(CONFIG) {
  const r = ottieniRenderer();
  if (!r) return null;
  await caricaModelli();
  if (document.fonts && document.fonts.load) await document.fonts.load('400 40px "Bowlby One"').catch(() => {});

  const scatta = (scena, cam, w, h) => {
    dimensiona(w, h, 2);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    r.render(scena, cam);
    return r.domElement.toDataURL("image/jpeg", 0.86);
  };

  // ritratto: una foto di sorveglianza, tre quarti, col bicchiere alzato
  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#c7d2c0");
  studio.add(new THREE.AmbientLight("#ffffff", 0.95));
  const luce = new THREE.DirectionalLight("#fff6e0", 2.5);
  luce.position.set(-4, 6, 6);
  studio.add(luce);
  const lui = creaAttore("bersaglio", opzioniBersaglio(CONFIG.bersaglio.aspetto, { espressione: "sorriso", posa: { sx: { s: [-0.5, 0, 0.2], g: -1.75 } } }));
  lui.impugna("sx", oggetto("spritz", oggetti.spritz));
  studio.add(lui.radice);
  studio.updateMatrixWorld(true);
  lui.aggiorna(0);
  const testa = lui.testaMondo();
  const camRitratto = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  camRitratto.position.set(testa.x + 0.75, testa.y + 0.02, testa.z + 1.85);
  camRitratto.lookAt(testa.x + 0.03, testa.y - 0.13, testa.z);
  const ritratto = scatta(studio, camRitratto, 300, 340);
  lui.ferma();

  // le due vedute
  const m = creaMondo(CONFIG);
  m.scena.updateMatrixWorld(true);
  const camTetto = new THREE.PerspectiveCamera(7.5, 1, 1, 400);
  camTetto.position.copy(m.occhioTetto);
  const lui3d = m.bersaglio.radice.position;
  camTetto.lookAt(lui3d.x - 0.3, 1.45, lui3d.z - 0.2);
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
  return { ritratto, tetto, cameriere };
}
