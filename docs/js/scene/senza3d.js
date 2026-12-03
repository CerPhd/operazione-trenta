// Ripiego per i telefoni che non sanno disegnare in 3D: la scena di mira diventa
// un racconto a schede, così nessuno resta bloccato prima dell'invito.

import { h, creaScena, scrivi } from "../util.js";
import { suoni } from "../audio.js";

export function monta(palco, { vai, dati }) {
  const testo = h("p", { class: "racconto__testo" });
  const tasto = h("button", { class: "tasto tasto--segnale", type: "button" }, "Spara");
  const root = h("section", { class: "scena scena--racconto" }, h("div", { class: "foglio racconto" }, h("p", { class: "timbro" }, dati.modo === "cameriere" ? "Infiltrato" : "Dal tetto"), testo, tasto));
  palco.append(root);
  const s = creaScena(root);

  const dopo = ["Mancato. Si è chinato proprio adesso.", "Ti ha visto.", "Bersaglio perso.", "«Cercavi me?»", "BANG."];
  let passo = -1;
  scrivi(testo, "Il bersaglio è nel mirino: coppola, gilet, spritz in mano.");
  s.su(tasto, "click", async () => {
    if (passo >= 0) return;
    passo = 0;
    suoni.sparo();
    tasto.hidden = true;
    for (const riga of dopo) {
      await scrivi(testo, riga, { cps: 26 }).fine;
      await s.attesa(0.7);
      if (!s.viva) return;
    }
    suoni.tappo();
    vai("invito");
  });
  return s.smonta;
}
