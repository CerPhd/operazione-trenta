// Scena finale: la missione è fallita, il bersaglio compie 30 anni e l'agente
// è convocato alla festa. Data, ora, luogo, mappa, calendario, la conferma su WhatsApp, "Rigioca".

import { h, creaScena, stampa, ridotto } from "../util.js";
import { suoni } from "../audio.js";

// coriandoli da gala: oro, avorio, ceralacca, blu notte
const COLORI = ["#c9a55c", "#efe6d2", "#c8262e", "#e2bd6a", "#31446f"];
const ALLERGENI = ["Glutine", "Lattosio", "Frutta a guscio", "Pesce e crostacei", "Uova"];
const MASSIMO = 10;

/**
 * La conferma: viene o no, in quanti, con quali allergie. Il messaggio pronto si apre su WhatsApp
 * (al numero di config.rsvp.whatsapp, oppure nella chat che sceglie l'invitato): non serve un server.
 */
function creaConferma(CONFIG, s) {
  const r = CONFIG.rsvp || {};
  const nota = [r.aChi && `a ${r.aChi}`, r.entro && `entro ${r.entro}`].filter(Boolean).join(" ");
  const premuto = (b) => b.getAttribute("aria-pressed") === "true";
  const tasto = (classe, testo, altro = {}) => h("button", { class: classe, type: "button", ...altro }, testo);

  const si = tasto("conferma__scelta", "Ci sarò", { "aria-pressed": "false" });
  const no = tasto("conferma__scelta", "Non posso", { "aria-pressed": "false" });
  let persone = 1;
  const numero = h("output", { class: "conferma__numero", "aria-live": "polite" }, "1");
  const meno = tasto("conferma__passo", "−", { "aria-label": "Una persona in meno" });
  const piu = tasto("conferma__passo", "+", { "aria-label": "Una persona in più" });
  const allergeni = ALLERGENI.map((a) => tasto("conferma__allergene", a, { "aria-pressed": "false" }));
  const altro = h("input", { class: "conferma__altro", id: "conferma-altro", type: "text", maxlength: "120", autocomplete: "off", enterkeyhint: "done" });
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
  const invia = h("a", { class: "tasto tasto--segnale conferma__invia", target: "_blank", rel: "noopener" }, "Invia su WhatsApp");
  const aiuto = h("p", { class: "conferma__aiuto" }, "Si apre WhatsApp con il messaggio pronto: tu premi invio.");
  const fondo = h("div", { class: "conferma__fondo", hidden: true }, invia, aiuto);

  const messaggio = () => {
    const titolo = CONFIG.evento.titolo;
    if (premuto(no)) return `${titolo}: non posso esserci, mi dispiace. Buon compleanno!`;
    const scelti = allergeni.filter(premuto).map((b) => b.textContent.toLowerCase());
    if (altro.value.trim()) scelti.push(altro.value.trim());
    return `${titolo}: ci sarò! Persone: ${persone}. Allergie: ${scelti.length ? scelti.join(", ") : "nessuna"}.`;
  };
  const aggiorna = () => {
    const risposta = premuto(si) || premuto(no);
    dettagli.hidden = !premuto(si);
    fondo.hidden = !risposta;
    numero.textContent = String(persone);
    meno.disabled = persone <= 1;
    piu.disabled = persone >= MASSIMO;
    const a = String(r.whatsapp || "").replace(/\D/g, "");
    invia.href = `https://wa.me/${a}?text=${encodeURIComponent(messaggio())}`;
  };
  const scegli = (b, altroTasto) => {
    suoni.scatto();
    b.setAttribute("aria-pressed", "true");
    altroTasto.setAttribute("aria-pressed", "false");
    aggiorna();
  };
  s.su(si, "click", () => scegli(si, no));
  s.su(no, "click", () => scegli(no, si));
  s.su(meno, "click", () => ((persone = Math.max(1, persone - 1)), aggiorna()));
  s.su(piu, "click", () => ((persone = Math.min(MASSIMO, persone + 1)), aggiorna()));
  for (const b of allergeni) s.su(b, "click", () => (b.setAttribute("aria-pressed", String(!premuto(b))), aggiorna()));
  s.su(altro, "input", aggiorna);
  s.su(altro, "keydown", (e) => e.key === "Enter" && altro.blur());
  aggiorna();

  return h(
    "section",
    { class: "conferma", "aria-labelledby": "conferma-titolo" },
    h("h2", { class: "conferma__titolo", id: "conferma-titolo" }, "Ci sarai?"),
    nota && h("p", { class: "conferma__nota" }, `Conferma ${nota}.`),
    h("div", { class: "conferma__risposte" }, si, no),
    dettagli,
    fondo,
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
  foglio.insertBefore(conferma, foglio.querySelector(".invito__firma"));

  gsap.set(timbro, { opacity: 0 });
  const tl = s.tl();
  tl.from(foglio, { y: 90, rotation: 5, autoAlpha: 0, duration: 0.55, ease: "back.out(1.3)", onStart: () => suoni.carta() })
    .add(stampa(timbro, { rotazione: -6 }), "-=0.05")
    .from(trenta, { scale: 0.2, rotation: -20, autoAlpha: 0, duration: 0.5, ease: "back.out(2.2)", onStart: () => suoni.moneta() }, "+=0.1")
    .from(root.querySelectorAll(".dato"), { x: -14, autoAlpha: 0, duration: 0.25, stagger: 0.09 }, "-=0.2")
    .from(root.querySelectorAll(".invito__tasti .tasto"), { y: 12, autoAlpha: 0, duration: 0.25, stagger: 0.1 }, "-=0.1")
    .from(conferma, { y: 12, autoAlpha: 0, duration: 0.3 }, "-=0.05")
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
