// Operazione Trenta: gestore delle scene.
// Flusso: minigioco (mentre si scaricano i modelli) -> busta (dossier) -> scelta -> mira (tetto o cameriere) -> colpo -> invito.
// Per provare una scena sola: index.html?scena=minigioco | busta | scelta | tetto | cameriere | invito

import { CONFIG } from "./config.js";
import { attiva, eMuto, impostaMuto, suoni } from "./audio.js";
import { monta as minigioco } from "./scene/minigioco.js";
import { monta as busta } from "./scene/busta.js";
import { monta as scelta } from "./scene/scelta.js";
import { monta as invito } from "./scene/invito.js";
import { monta as senza3d } from "./scene/senza3d.js";

document.title = CONFIG.evento.titolo;

const palco = document.getElementById("palco");

/* Il 3D (Three.js, mondo, scena di mira) si carica in sottofondo mentre si legge il dossier. */
const risorse = {
  mira: import("./scene/mira.js").catch((e) => (console.warn("Scena 3D non disponibile.", e), null)),
  ritratto: null,
  istantanee: null,
};
// Le foto 3D (ritratto del dossier, vedute della scelta) si scattano a minigioco finito, quando la busta è già
// posata sul tavolino: scattarle costruisce scene, compila shader e manda texture alla scheda grafica, e sul
// telefono fermava il minigioco anche per un secondo.
// I modelli invece si scaricano subito, mentre si gioca: è per loro che c'è il minigioco.
risorse.mira.then((m) => m && import("./attori.js").then((a) => a.caricaModelli())).catch(() => {});
let fuoriDalGioco = null;
const giocoFinito = new Promise((ok) => (fuoriDalGioco = () => ((fuoriDalGioco = null), setTimeout(ok, 800))));
const scatti = risorse.mira
  .then(() => giocoFinito)
  .then(() => import("./istantanee.js"))
  // il ritratto serve solo al dossier, le vedute solo alle carte della scelta: se si è già oltre (per esempio
  // nel secondo giro del minigioco) la foto non si scatta, così non ferma il gioco
  .then((m) => m.creaIstantanee(CONFIG, (cosa) => scenaAttuale === "busta" || (cosa === "vedute" && scenaAttuale === "scelta")))
  .catch((e) => (console.warn("Istantanee non disponibili.", e), null));
// il ritratto per il dossier arriva subito; le vedute per le carte quando sono caricati tutti i modelli
risorse.ritratto = scatti.then((f) => f && f.ritratto).catch((e) => (console.warn("Ritratto non disponibile.", e), null));
risorse.istantanee = scatti.then((f) => f && f.tutte).catch((e) => (console.warn("Istantanee non disponibili.", e), null));

const SCENE = { minigioco, busta, scelta, invito, senza3d };
let smonta = null;
let turno = 0;
let scenaAttuale = "";

/** Passa a un'altra scena. `dati` arriva alla scena come ctx.dati. */
async function vai(nome, dati = {}) {
  const mio = ++turno;
  if (nome !== "minigioco" && fuoriDalGioco) fuoriDalGioco();
  const ctx = { CONFIG, vai, risorse, dati };
  let monta = SCENE[nome];
  if (nome === "mira") {
    // il 3D e i modelli potrebbero non essere ancora arrivati
    const pronta = risorse.mira.then((m) => (m ? m.prepara().then((ok) => (ok ? m.monta : senza3d), () => senza3d) : senza3d));
    const subito = await Promise.race([pronta, new Promise((ok) => setTimeout(() => ok(null), 300))]);
    if (mio !== turno) return;
    if (!subito) {
      // intanto un altro giro del minigioco, che finisce da solo appena il mirino è pronto
      if (smonta) smonta();
      palco.querySelectorAll(".scena--attesa").forEach((el) => el.remove());
      scenaAttuale = "minigioco";
      await new Promise((fine) => (smonta = minigioco(palco, { CONFIG, vai, risorse, dati: { giro: 2, pronto: pronta, fine } })));
      if (mio !== turno) return;
    }
    monta = await pronta;
  }
  if (smonta) smonta();
  palco.querySelectorAll(".scena--attesa").forEach((el) => el.remove());
  scenaAttuale = nome;
  smonta = monta(palco, ctx);
}

/* Suoni: partono al primo tocco. Il pulsante li silenzia e lo ricorda. */
const tastoMuto = document.getElementById("muto");
function mostraMuto() {
  const muto = eMuto();
  tastoMuto.setAttribute("aria-pressed", String(muto));
  tastoMuto.setAttribute("aria-label", muto ? "Riattiva i suoni" : "Silenzia i suoni");
}
mostraMuto();
tastoMuto.addEventListener("click", () => {
  impostaMuto(!eMuto());
  mostraMuto();
  if (!eMuto()) suoni.scatto();
});
window.addEventListener("pointerdown", attiva, { once: true });
window.addEventListener("keydown", attiva, { once: true });

// niente zoom col doppio tocco né menu del tasto destro sulla scena
palco.addEventListener("contextmenu", (e) => e.preventDefault());

const prova = new URLSearchParams(location.search).get("scena");
if (prova === "tetto" || prova === "cameriere") vai("mira", { modo: prova });
else if (prova && SCENE[prova]) vai(prova, { modo: "tetto" });
else vai("minigioco");
