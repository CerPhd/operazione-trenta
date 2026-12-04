// Scena finale: la missione è fallita, il bersaglio compie 30 anni e l'agente
// è convocato alla festa. Data, ora, luogo, mappa, calendario, "Rigioca".

import { h, creaScena, stampa, ridotto } from "../util.js";
import { suoni } from "../audio.js";

// coriandoli da gala: oro, avorio, ceralacca, blu notte
const COLORI = ["#c9a55c", "#efe6d2", "#c8262e", "#e2bd6a", "#31446f"];

export function monta(palco, { CONFIG, vai }) {
  const e = CONFIG.evento;
  const riga = (nome, valore, classe = "") => valore && h("p", { class: `dato ${classe}` }, h("span", { class: "dato__nome" }, nome), h("span", { class: "dato__valore" }, valore));

  const timbro = h("p", { class: "timbro timbro--segnale invito__timbro" }, "Missione fallita");
  const trenta = h("p", { class: "trenta", "aria-hidden": "true" }, "30");
  const rsvp = CONFIG.rsvp && CONFIG.rsvp.aChi ? `Conferma a ${CONFIG.rsvp.aChi}${CONFIG.rsvp.entro ? ` entro ${CONFIG.rsvp.entro}` : ""}.` : "";

  const foglio = h(
    "article",
    { class: "foglio invito" },
    timbro,
    h("h1", { class: "invito__titolo" }, "Il bersaglio compie ", h("span", { class: "invito__anni" }, "30 anni"), "… e tu sei convocato."),
    trenta,
    h("div", { class: "invito__dati" }, riga("Quando", `${e.giorno}, ore ${e.ora}`), riga("Dove", e.luogo, "dato--luogo"), riga("", e.indirizzo, "dato--indirizzo"), riga("Dress code", CONFIG.dressCode), riga("Conferma", rsvp)),
    h(
      "div",
      { class: "invito__tasti" },
      e.mappa && h("a", { class: "tasto", href: e.mappa, target: "_blank", rel: "noopener" }, "Apri in Maps"),
      e.calendario && h("a", { class: "tasto", href: e.calendario, download: "operazione-trenta.ics" }, "Aggiungi al calendario"),
    ),
    h("p", { class: "invito__firma" }, "Presentarsi disarmati. Lo spritz lo offre il bersaglio."),
  );
  const rigioca = h("button", { class: "tasto tasto--chiaro invito__rigioca", type: "button" }, "Rigioca");
  const coriandoli = h("div", { class: "coriandoli", "aria-hidden": "true" });
  const root = h("section", { class: "scena scena--invito" }, coriandoli, h("div", { class: "invito__colonna" }, foglio, rigioca));
  palco.append(root);
  const s = creaScena(root);

  gsap.set(timbro, { opacity: 0 });
  const tl = s.tl();
  tl.from(foglio, { y: 90, rotation: 5, autoAlpha: 0, duration: 0.55, ease: "back.out(1.3)", onStart: () => suoni.carta() })
    .add(stampa(timbro, { rotazione: -6 }), "-=0.05")
    .from(trenta, { scale: 0.2, rotation: -20, autoAlpha: 0, duration: 0.5, ease: "back.out(2.2)", onStart: () => suoni.moneta() }, "+=0.1")
    .from(root.querySelectorAll(".dato"), { x: -14, autoAlpha: 0, duration: 0.25, stagger: 0.09 }, "-=0.2")
    .from(root.querySelectorAll(".invito__tasti .tasto"), { y: 12, autoAlpha: 0, duration: 0.25, stagger: 0.1 }, "-=0.1")
    .from([root.querySelector(".invito__firma"), rigioca], { autoAlpha: 0, duration: 0.3 }, "-=0.05");

  if (!ridotto()) {
    // coriandoli: una manciata di rettangoli che cadono una volta sola
    for (let i = 0; i < 36; i++) {
      const c = h("i", { class: "coriandolo", style: { background: COLORI[i % COLORI.length], left: `${(i * 37) % 100}%` } });
      coriandoli.append(c);
      gsap.fromTo(
        c,
        { y: "-8vh", rotation: (i * 53) % 360, x: 0 },
        { y: "108vh", x: ((i * 29) % 80) - 40, rotation: `+=${360 + ((i * 71) % 360)}`, duration: 2.2 + ((i * 13) % 14) / 10, delay: 0.5 + ((i * 7) % 12) / 10, ease: "none", onComplete: () => c.remove() },
      );
    }
  }

  s.su(rigioca, "click", () => {
    suoni.scatto();
    vai("scelta");
  });
  return s.smonta;
}
