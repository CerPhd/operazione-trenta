// Scena finale: la missione è fallita, il bersaglio compie 30 anni e l'agente
// è convocato alla festa. Data, ora, luogo, mappa, calendario, la conferma, "Rigioca".

import { h, creaScena, stampa, ridotto } from "../util.js";
import { suoni } from "../audio.js";

// coriandoli da gala: oro, avorio, ceralacca, blu notte
const COLORI = ["#c9a55c", "#efe6d2", "#c8262e", "#e2bd6a", "#31446f"];
const ALLERGENI = ["Glutine", "Lattosio", "Frutta a guscio", "Pesce e crostacei", "Uova"];
const MASSIMO = 10;

/**
 * La conferma: nome, se viene, in quanti, con quali allergie. La risposta finisce in un modulo Google
 * (config.rsvp.modulo), da cui il festeggiato scarica tutte le risposte in CSV: non serve un server.
 * Senza modulo configurato la conferma non compare.
 */
function creaConferma(CONFIG, s) {
  const r = CONFIG.rsvp || {};
  const campi = r.campi || {};
  if (!r.modulo || !campi.nome || !campi.presenza) return null;
  const nota = [r.aChi && `a ${r.aChi}`, r.entro && `entro ${r.entro}`].filter(Boolean).join(" ");
  const premuto = (b) => b.getAttribute("aria-pressed") === "true";
  const tasto = (classe, testo, altro = {}) => h("button", { class: classe, type: "button", ...altro }, testo);
  const campo = (id, altro = {}) => h("input", { class: "conferma__campo", id, type: "text", maxlength: "120", ...altro });

  const nome = campo("conferma-nome", { autocomplete: "name", autocapitalize: "words", enterkeyhint: "next" });
  const si = tasto("conferma__scelta", "Ci sarò", { "aria-pressed": "false" });
  const no = tasto("conferma__scelta", "Non posso", { "aria-pressed": "false" });
  let persone = 1;
  const numero = h("output", { class: "conferma__numero", "aria-live": "polite" }, "1");
  const meno = tasto("conferma__passo", "−", { "aria-label": "Una persona in meno" });
  const piu = tasto("conferma__passo", "+", { "aria-label": "Una persona in più" });
  const allergeni = ALLERGENI.map((a) => tasto("conferma__allergene", a, { "aria-pressed": "false" }));
  const altro = campo("conferma-altro", { autocomplete: "off", enterkeyhint: "done" });
  const dettagli = h(
    "div",
    { class: "conferma__dettagli", hidden: true },
    h("p", { class: "dato__nome", id: "conferma-persone" }, "Quanti siete, tu compreso?"),
    h("div", { class: "conferma__contatore", role: "group", "aria-labelledby": "conferma-persone" }, meno, numero, piu),
    h("p", { class: "dato__nome", id: "conferma-allergie" }, "Allergie o intolleranze"),
    h("div", { class: "conferma__allergeni", role: "group", "aria-labelledby": "conferma-allergie" }, allergeni),
    h("label", { class: "dato__nome", for: "conferma-altro" }, "Altro (anche diete, per esempio vegetariano)"),
    altro,
  );
  const errore = h("p", { class: "conferma__errore", role: "alert" });
  const invia = tasto("tasto tasto--segnale conferma__invia", "Invia la conferma");
  const modulo = h(
    "div",
    { class: "conferma__modulo" },
    h("label", { class: "dato__nome", for: "conferma-nome" }, "Il tuo nome"),
    nome,
    h("div", { class: "conferma__risposte", role: "group", "aria-label": "Ci sarai?" }, si, no),
    dettagli,
    errore,
    invia,
  );
  const grazie = h("p", { class: "conferma__grazie", tabindex: "-1" });
  const correggi = tasto("conferma__correggi", "Correggi la risposta");
  const fatto = h("div", { class: "conferma__fatto", hidden: true }, grazie, correggi);

  const aggiorna = () => {
    dettagli.hidden = !premuto(si);
    numero.textContent = String(persone);
    meno.disabled = persone <= 1;
    piu.disabled = persone >= MASSIMO;
  };
  const scegli = (b, altroTasto) => {
    suoni.scatto();
    b.setAttribute("aria-pressed", "true");
    altroTasto.setAttribute("aria-pressed", "false");
    errore.textContent = "";
    aggiorna();
  };
  s.su(si, "click", () => scegli(si, no));
  s.su(no, "click", () => scegli(no, si));
  s.su(meno, "click", () => ((persone = Math.max(1, persone - 1)), aggiorna()));
  s.su(piu, "click", () => ((persone = Math.min(MASSIMO, persone + 1)), aggiorna()));
  for (const b of allergeni) s.su(b, "click", () => b.setAttribute("aria-pressed", String(!premuto(b))));
  s.su(nome, "keydown", (e) => e.key === "Enter" && nome.blur());
  s.su(altro, "keydown", (e) => e.key === "Enter" && altro.blur());

  async function manda() {
    const chi = nome.value.trim();
    if (!chi) {
      errore.textContent = "Scrivi il tuo nome.";
      nome.focus();
      return;
    }
    if (!premuto(si) && !premuto(no)) {
      errore.textContent = "Scegli se ci sarai.";
      return;
    }
    const viene = premuto(si);
    const scelti = allergeni.filter(premuto).map((b) => b.textContent.toLowerCase());
    if (altro.value.trim()) scelti.push(altro.value.trim());
    const dati = new URLSearchParams();
    dati.append(campi.nome, chi);
    dati.append(campi.presenza, viene ? "Sì" : "No");
    if (campi.persone) dati.append(campi.persone, viene ? String(persone) : "0");
    if (campi.allergie) dati.append(campi.allergie, viene ? scelti.join(", ") || "nessuna" : "");
    errore.textContent = "";
    invia.disabled = true;
    invia.textContent = "Invio…";
    try {
      // il modulo Google non dice se ha ricevuto (risposta opaca): basta che la richiesta sia partita
      await fetch(r.modulo, { method: "POST", mode: "no-cors", body: dati });
      suoni.timbro();
      grazie.textContent = viene ? `Grazie, ${chi}: ti aspettiamo.` : `Grazie, ${chi}. Ci mancherai.`;
      modulo.hidden = true;
      fatto.hidden = false;
      grazie.focus();
    } catch (e) {
      errore.textContent = "Non è partita: controlla la connessione e riprova.";
    } finally {
      invia.disabled = false;
      invia.textContent = "Invia la conferma";
    }
  }
  s.su(invia, "click", manda);
  s.su(correggi, "click", () => {
    fatto.hidden = true;
    modulo.hidden = false;
    nome.focus();
  });
  aggiorna();

  return h(
    "section",
    { class: "conferma", "aria-labelledby": "conferma-titolo" },
    h("h2", { class: "conferma__titolo", id: "conferma-titolo" }, "Ci sarai?"),
    nota && h("p", { class: "conferma__nota" }, `Conferma ${nota}.`),
    modulo,
    fatto,
  );
}

export function monta(palco, { CONFIG, vai }) {
  const e = CONFIG.evento;
  const riga = (nome, valore, classe = "") => valore && h("p", { class: `dato ${classe}` }, h("span", { class: "dato__nome" }, nome), h("span", { class: "dato__valore" }, valore));

  const timbro = h("p", { class: "timbro timbro--segnale invito__timbro" }, "Missione fallita");
  const trenta = h("p", { class: "trenta", "aria-hidden": "true" }, "30");

  const foglio = h(
    "article",
    { class: "foglio invito" },
    timbro,
    h("h1", { class: "invito__titolo" }, "Il bersaglio compie ", h("span", { class: "invito__anni" }, "30 anni"), "… e tu sei convocato."),
    trenta,
    h("div", { class: "invito__dati" }, riga("Quando", `${e.giorno}, ore ${e.ora}`), riga("Dove", e.luogo, "dato--luogo"), riga("", e.indirizzo, "dato--indirizzo"), riga("Dress code", CONFIG.dressCode)),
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
  const conferma = creaConferma(CONFIG, s);
  if (conferma) foglio.insertBefore(conferma, foglio.querySelector(".invito__firma"));

  gsap.set(timbro, { opacity: 0 });
  const tl = s.tl();
  tl.from(foglio, { y: 90, rotation: 5, autoAlpha: 0, duration: 0.55, ease: "back.out(1.3)", onStart: () => suoni.carta() })
    .add(stampa(timbro, { rotazione: -6 }), "-=0.05")
    .from(trenta, { scale: 0.2, rotation: -20, autoAlpha: 0, duration: 0.5, ease: "back.out(2.2)", onStart: () => suoni.moneta() }, "+=0.1")
    .from(root.querySelectorAll(".dato"), { x: -14, autoAlpha: 0, duration: 0.25, stagger: 0.09 }, "-=0.2")
    .from(root.querySelectorAll(".invito__tasti .tasto"), { y: 12, autoAlpha: 0, duration: 0.25, stagger: 0.1 }, "-=0.1")
    .from(conferma || [], { y: 12, autoAlpha: 0, duration: 0.3 }, "-=0.05")
    .from([root.querySelector(".invito__firma"), rigioca], { autoAlpha: 0, duration: 0.3 }, "-=0.1");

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
