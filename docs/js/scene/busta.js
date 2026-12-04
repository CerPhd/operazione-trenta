// Scena 1: un tavolino visto dall'alto, con sopra la busta nera chiusa dalla ceralacca. Un tocco
// rompe il sigillo, si alza l'aletta e la busta si sfila: il fascicolo resta sul tavolino, la foto
// del bersaglio ci cade sopra e la macchina da scrivere batte l'età e l'ordine.
// In fondo: "Accetta la missione".

import { h, creaScena, scrivi, stampa, ridotto } from "../util.js";
import { suoni } from "../audio.js";

// Quanto è lontana la cinepresa finché la busta è chiusa (1 = lettera a grandezza piena).
const LONTANO = 0.7;

export function monta(palco, { CONFIG, vai, risorse }) {
  const b = CONFIG.bersaglio;

  const foto = h("div", { class: "foto" }, h("div", { class: "foto__vuota", "aria-hidden": "true" }));
  const campo = (etichetta, testo, classe = "") => {
    // il testo c'è già ma non si vede: il foglio ha subito l'altezza finale e non si sposta mentre si scrive
    const valore = h("span", { class: "campo__valore" }, h("span", { style: { visibility: "hidden" } }, testo));
    return { el: h("p", { class: `campo ${classe}` }, h("span", { class: "campo__nome" }, etichetta), valore), valore, testo };
  };
  const nome = campo("Nome in codice", b.nomeInCodice);
  const eta = campo("Età", b.eta);
  const segni = campo("Segni particolari", "coppola, gilet, spritz in mano. Mai senza la sua dama.");
  const ordine = campo("Ordine", b.ordine, "campo--ordine");
  const timbro = h("p", { class: "timbro dossier__timbro", "aria-hidden": "true" }, "Riservato");
  const urgente = h("p", { class: "timbro timbro--segnale dossier__urgente", "aria-hidden": "true" }, "Urgente");
  const accetta = h("button", { class: "tasto tasto--segnale dossier__tasto", type: "button" }, "Accetta la missione");

  const dossier = h(
    "article",
    { class: "foglio dossier dossier--imbustato", "aria-label": "Dossier della missione" },
    h("span", { class: "graffetta", "aria-hidden": "true" }),
    h("p", { class: "dossier__testata" }, "Fascicolo n. 30"),
    timbro,
    h("h1", {}, CONFIG.evento.titolo),
    h("div", { class: "dossier__scheda" }, foto, h("div", { class: "dossier__dati" }, nome.el, eta.el), urgente),
    segni.el,
    ordine.el,
    accetta,
  );

  // La busta è in due strati, uno sotto e uno sopra la lettera: così la lettera esce davvero da dentro.
  const lembo = h("div", { class: "busta__aletta" });
  const lemboAperto = h("div", { class: "busta__aletta busta__aletta--aperta" });
  const sigillo = h("span", { class: "busta__sigillo", "aria-hidden": "true" }, "30");
  const dietro = h("div", { class: "busta busta--dietro", "aria-hidden": "true" }, h("div", { class: "busta__corpo" }), lemboAperto);
  const davanti = h(
    "div",
    { class: "busta busta--davanti", role: "button", tabindex: "0", "aria-label": "Apri la busta" },
    h(
      "div",
      { class: "busta__tasca" },
      h("p", { class: "busta__riga" }, "All'agente in servizio"),
      h("p", { class: "busta__titolo" }, CONFIG.evento.titolo),
      h("p", { class: "timbro timbro--segnale busta__timbro" }, "Aprire subito"),
    ),
    lembo,
    sigillo,
  );
  const invitoTocco = h("p", { class: "tocca" }, "Tocca la busta");
  const tavolo = h("div", { class: "tavolo" }, h("div", { class: "tavolo__piano", "aria-hidden": "true" }), dietro, dossier, davanti, invitoTocco);
  const root = h("section", { class: "scena scena--busta" }, tavolo);
  palco.append(root);
  const s = creaScena(root);

  // il piano è un cerchio che contiene tutta la lettera, comunque vada a capo il testo
  tavolo.style.setProperty("--lontano", LONTANO);
  const misura = () => tavolo.style.setProperty("--piano", `${Math.round(Math.hypot(dossier.offsetWidth, dossier.offsetHeight) + 120)}px`);
  misura();
  s.su(window, "resize", misura);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => s.viva && misura());

  const busta = [dietro, davanti];
  const plico = [dietro, dossier, davanti]; // finché è chiusa, busta e lettera si muovono insieme
  const fuori = () => window.innerHeight / (2 * LONTANO) + dietro.offsetHeight; // quanto basta per uscire dallo schermo
  dossier.inert = true;
  gsap.set(tavolo, { scale: LONTANO });
  gsap.set(plico, { rotation: -2.5 });
  gsap.set(lembo, { transformPerspective: 900 });
  gsap.set(lemboAperto, { transformPerspective: 900, rotationX: -90, autoAlpha: 0 });
  gsap.set(foto, { autoAlpha: 0 });
  gsap.set([timbro, urgente], { opacity: 0 });
  gsap.set(accetta, { autoAlpha: 0, y: 12 });

  // la busta arriva lanciata sul tavolino
  const entrata = s
    .tl()
    .from(tavolo, { autoAlpha: 0, duration: 0.3 })
    .from(plico, { y: () => -fuori(), rotation: -16, duration: 0.6, ease: "power3.out" }, 0)
    .from(invitoTocco, { autoAlpha: 0, duration: 0.3 }, "-=0.1");
  if (!ridotto()) {
    const batte = gsap.to(sigillo, { scale: 1.08, duration: 0.9, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1 });
    s.allaFine(() => batte.kill());
  }

  // La foto cade sul fascicolo appena la lettera è sul tavolino. Il ritratto si scatta mentre si
  // guarda la busta, quindi di solito è già pronto; se tarda, cade appena arriva.
  const carica = (src, alt) =>
    new Promise((ok) => {
      if (!src) return ok(null);
      const img = h("img", { src, alt, class: "foto__img" });
      img.addEventListener("load", () => ok(img));
      img.addEventListener("error", () => ok(null));
    });
  const ritratto = () => risorse.ritratto.then((src) => carica(src, "Ritratto del bersaglio: coppola, barba corta, gilet e uno spritz in mano"));
  const immagine = b.foto ? carica(b.foto, "Foto del bersaglio").then((img) => img || ritratto()) : ritratto();
  let posata;
  const sulTavolo = new Promise((ok) => (posata = ok));
  Promise.all([immagine, sulTavolo]).then(([img]) => {
    if (!s.viva) return;
    if (img) foto.replaceChildren(img);
    suoni.carta_gira();
    gsap.fromTo(foto, { autoAlpha: 0, scale: 1.25, rotation: 6, y: -22 }, { autoAlpha: 1, scale: 1, rotation: -3, y: 0, duration: 0.3, ease: "back.out(1.7)" });
  });

  let aperta = false;
  let scritture = [];
  function apri() {
    if (aperta) return;
    aperta = true;
    for (const a of ["role", "tabindex", "aria-label"]) davanti.removeAttribute(a);
    // chi tocca mentre la busta sta ancora arrivando: l'entrata si ferma dov'è e l'apertura riparte da lì
    entrata.kill();
    gsap.killTweensOf(sigillo);
    suoni.carta();
    s.tl()
      .to(tavolo, { autoAlpha: 1, duration: 0.15 }, 0)
      .to(invitoTocco, { autoAlpha: 0, duration: 0.15 }, 0)
      .to(plico, { rotation: 0, y: 0, duration: 0.2, ease: "power2.out" }, 0)
      // il sigillo salta via e l'aletta si ribalta: prima metà vista da fuori, seconda da dentro, sotto la lettera
      .to(sigillo, { scale: 1.35, rotation: 24, y: -14, autoAlpha: 0, duration: 0.2, ease: "power2.out" }, 0)
      .to(lembo, { rotationX: -90, duration: 0.18, ease: "power2.in" }, 0.14)
      .set(lembo, { autoAlpha: 0 })
      .set(lemboAperto, { autoAlpha: 1 })
      .call(() => suoni.carta_gira())
      .addLabel("sfila")
      .to(lemboAperto, { rotationX: -180, duration: 0.22, ease: "power2.out" }, "sfila")
      // la busta scende di un terzo e la lettera spunta dall'apertura
      .to(busta, { y: () => dietro.offsetHeight * 0.36, duration: 0.45, ease: "power3.out" }, "sfila")
      .to(dossier, { y: () => -dossier.offsetHeight * 0.04, duration: 0.45, ease: "power3.out" }, "sfila")
      // poi la busta viene via del tutto, la lettera resta sul tavolino e ci si avvicina per leggerla
      .addLabel("via", "+=0.08")
      .call(() => dossier.classList.remove("dossier--imbustato"), null, "via")
      .to(busta, { y: fuori, duration: 0.5, ease: "power2.in" }, "via")
      .to(busta, { rotation: 8, duration: 0.22, ease: "power1.in" }, "via+=0.28")
      .to(tavolo, { scale: 1, duration: 0.6, ease: "power2.inOut" }, "via")
      .to(dossier, { y: 0, rotation: -1.2, duration: 0.5, ease: "back.out(1.3)" }, "via+=0.1")
      .set(busta, { display: "none" })
      .call(() => {
        dossier.inert = false;
        posata();
        compila();
      });
  }

  async function compila() {
    await s.attesa(0.3); // prima la foto, poi la macchina da scrivere
    if (!s.viva) return;
    for (const c of [nome, eta, segni]) {
      const w = scrivi(c.valore, c.testo, { cps: 30 });
      scritture.push(w);
      await w.fine;
      if (!s.viva) return;
    }
    stampa(timbro, { rotazione: -7 });
    await s.attesa(0.3);
    const w = scrivi(ordine.valore, ordine.testo, { cps: 22 });
    scritture.push(w);
    await w.fine;
    if (!s.viva) return;
    stampa(urgente, { rotazione: 5 });
    gsap.to(accetta, { autoAlpha: 1, y: 0, duration: 0.35, delay: 0.25, ease: "back.out(1.6)" });
  }

  s.su(davanti, "click", apri);
  s.su(davanti, "keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), apri()));
  // un tocco sul foglio finisce subito la scrittura a macchina
  s.su(dossier, "pointerdown", (e) => e.target !== accetta && scritture.forEach((w) => w.salta()));
  s.su(accetta, "click", () => {
    suoni.scatto();
    vai("scelta");
  });

  return s.smonta;
}
