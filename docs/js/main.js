// Operazione Trenta: gestore delle scene.
// Flusso: busta (dossier) -> scelta -> mira (tetto o cameriere) -> colpo -> invito.
// Per provare una scena sola: index.html?scena=busta | scelta | tetto | cameriere | invito

import { CONFIG } from "./config.js";
import { attiva, eMuto, impostaMuto, suoni } from "./audio.js";
import { monta as busta } from "./scene/busta.js";
import { monta as scelta } from "./scene/scelta.js";
import { monta as invito } from "./scene/invito.js";
import { monta as senza3d } from "./scene/senza3d.js";
import { h } from "./util.js";

document.title = CONFIG.evento.titolo;

const palco = document.getElementById("palco");

/* Il 3D (Three.js, mondo, scena di mira) si carica in sottofondo mentre si legge il dossier. */
const risorse = {
  mira: import("./scene/mira.js").catch((e) => (console.warn("Scena 3D non disponibile.", e), null)),
  ritratto: null,
  istantanee: null,
};
const scatti = risorse.mira
  .then(() => import("./istantanee.js"))
  .then((m) => m.creaIstantanee(CONFIG))
  .catch((e) => (console.warn("Istantanee non disponibili.", e), null));
// il ritratto per il dossier arriva subito; le vedute per le carte quando sono caricati tutti i modelli
risorse.ritratto = scatti.then((f) => f && f.ritratto).catch((e) => (console.warn("Ritratto non disponibile.", e), null));
risorse.istantanee = scatti.then((f) => f && f.tutte).catch((e) => (console.warn("Istantanee non disponibili.", e), null));

const SCENE = { busta, scelta, invito, senza3d };
let smonta = null;
let turno = 0;

/** Passa a un'altra scena. `dati` arriva alla scena come ctx.dati. */
async function vai(nome, dati = {}) {
  const mio = ++turno;
  const ctx = { CONFIG, vai, risorse, dati };
  let monta = SCENE[nome];
  if (nome === "mira") {
    // il modulo 3D potrebbe non essere ancora arrivato: intanto un cartello
    let cartello = null;
    const attesa = setTimeout(() => {
      cartello = h("p", { class: "cartello" }, "Preparo il mirino…");
      palco.append(cartello);
    }, 250);
    const modulo = await risorse.mira;
    const pronta = modulo ? await modulo.prepara().catch(() => false) : false;
    clearTimeout(attesa);
    if (cartello) cartello.remove();
    if (mio !== turno) return;
    monta = pronta ? modulo.monta : senza3d;
  }
  if (smonta) smonta();
  palco.querySelectorAll(".scena--attesa").forEach((el) => el.remove());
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
else vai("busta");
