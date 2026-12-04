// Scena 1: la busta nera col sigillo di ceralacca. Un tocco rompe il sigillo, esce il dossier con il
// viso del bersaglio, l'età e l'ordine. In fondo: "Accetta la missione".

import { h, creaScena, scrivi, stampa, ridotto } from "../util.js";
import { suoni } from "../audio.js";

export function monta(palco, { CONFIG, vai, risorse }) {
  const b = CONFIG.bersaglio;

  const foto = h("div", { class: "foto" }, h("div", { class: "foto__vuota", "aria-hidden": "true" }));
  const campo = (etichetta, classe = "") => {
    const valore = h("span", { class: "campo__valore" });
    return { el: h("p", { class: `campo ${classe}` }, h("span", { class: "campo__nome" }, etichetta), valore), valore };
  };
  const nome = campo("Nome in codice");
  const eta = campo("Età");
  const segni = campo("Segni particolari");
  const ordine = campo("Ordine", "campo--ordine");
  const timbro = h("p", { class: "timbro dossier__timbro", "aria-hidden": "true" }, "Riservato");
  const urgente = h("p", { class: "timbro timbro--segnale dossier__urgente", "aria-hidden": "true" }, "Urgente");
  const accetta = h("button", { class: "tasto tasto--segnale dossier__tasto", type: "button" }, "Accetta la missione");

  const dossier = h(
    "article",
    { class: "foglio dossier", "aria-label": "Dossier della missione" },
    h("span", { class: "graffetta", "aria-hidden": "true" }),
    h("p", { class: "dossier__testata" }, "Fascicolo n. 30"),
    timbro,
    h("h1", {}, CONFIG.evento.titolo),
    h("div", { class: "dossier__scheda" }, foto, h("div", { class: "dossier__dati" }, nome.el, eta.el), urgente),
    segni.el,
    ordine.el,
    accetta,
  );

  const busta = h(
    "div",
    { class: "busta", role: "button", tabindex: "0", "aria-label": "Apri la busta" },
    h("div", { class: "busta__corpo" }),
    h("div", { class: "busta__foglio" }),
    h(
      "div",
      { class: "busta__tasca" },
      h("p", { class: "busta__riga" }, "All'agente in servizio"),
      h("p", { class: "busta__titolo" }, CONFIG.evento.titolo),
      h("p", { class: "timbro timbro--segnale busta__timbro" }, "Aprire subito"),
    ),
    h("div", { class: "busta__aletta" }),
    h("span", { class: "busta__sigillo", "aria-hidden": "true" }, "30"),
  );
  const invitoTocco = h("p", { class: "tocca" }, "Tocca la busta");
  const root = h("section", { class: "scena scena--busta" }, h("div", { class: "busta-area" }, busta, invitoTocco), dossier);
  palco.append(root);
  const s = creaScena(root);

  gsap.set(dossier, { autoAlpha: 0 });
  gsap.set([timbro, urgente], { opacity: 0 });
  gsap.set(accetta, { autoAlpha: 0, y: 12 });
  s.tl().from(busta, { y: -40, rotation: -9, autoAlpha: 0, duration: 0.55, ease: "back.out(1.4)" }).from(invitoTocco, { autoAlpha: 0, duration: 0.3 }, "-=0.1");
  if (!ridotto()) {
    const dondola = gsap.to(busta, { rotation: 1.6, y: -5, duration: 1.4, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.6 });
    s.allaFine(() => dondola.kill());
  }

  // il ritratto arriva quando il 3D è pronto (o la foto vera, se c'è in config)
  const metti = (src, alt) => {
    if (!s.viva || !src) return;
    const img = h("img", { src, alt, class: "foto__img" });
    img.addEventListener("load", () => {
      foto.replaceChildren(img);
      gsap.from(img, { opacity: 0, duration: 0.5 });
    });
  };
  if (b.foto) metti(b.foto, "Foto del bersaglio");
  else risorse.istantanee.then((i) => i && metti(i.ritratto, "Ritratto del bersaglio: coppola, barba corta, gilet e uno spritz in mano"));

  let aperta = false;
  let scritture = [];
  function apri() {
    if (aperta) return;
    aperta = true;
    busta.removeAttribute("role");
    busta.removeAttribute("tabindex");
    gsap.killTweensOf(busta);
    suoni.carta();
    const tl = s.tl();
    tl.to(invitoTocco, { autoAlpha: 0, duration: 0.15 }, 0)
      .to(busta, { rotation: 0, y: 0, duration: 0.2 }, 0)
      // il sigillo salta via, poi si alza l'aletta
      .to(busta.querySelector(".busta__sigillo"), { scale: 1.35, rotation: 24, y: -14, autoAlpha: 0, duration: 0.2, ease: "power2.out" }, 0)
      .to(busta.querySelector(".busta__aletta"), { rotationX: -180, duration: 0.4, ease: "power2.inOut" }, 0.14)
      .set(busta.querySelector(".busta__aletta"), { zIndex: 0 })
      .call(() => suoni.carta_gira())
      .to(busta.querySelector(".busta__foglio"), { yPercent: -58, duration: 0.42, ease: "power3.out" })
      .to(busta, { y: () => window.innerHeight, rotation: 9, duration: 0.5, ease: "power2.in" }, "+=0.12")
      .set(busta.parentNode, { display: "none" })
      .fromTo(dossier, { autoAlpha: 0, y: 60, rotation: 3, scale: 0.9 }, { autoAlpha: 1, y: 0, rotation: -1.2, scale: 1, duration: 0.5, ease: "back.out(1.3)" }, "<0.2")
      .call(compila);
  }

  async function compila() {
    const righe = [
      [nome.valore, b.nomeInCodice],
      [eta.valore, b.eta],
      [segni.valore, "coppola, gilet, spritz in mano. Mai senza la sua dama."],
    ];
    for (const [el, testo] of righe) {
      const w = scrivi(el, testo, { cps: 30 });
      scritture.push(w);
      await w.fine;
      if (!s.viva) return;
    }
    stampa(timbro, { rotazione: -7 });
    await s.attesa(0.3);
    const w = scrivi(ordine.valore, b.ordine, { cps: 22 });
    scritture.push(w);
    await w.fine;
    if (!s.viva) return;
    stampa(urgente, { rotazione: 5 });
    gsap.to(accetta, { autoAlpha: 1, y: 0, duration: 0.35, delay: 0.25, ease: "back.out(1.6)" });
  }

  s.su(busta, "click", apri);
  s.su(busta, "keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), apri()));
  // un tocco sul foglio finisce subito la scrittura a macchina
  s.su(dossier, "pointerdown", (e) => e.target !== accetta && scritture.forEach((w) => w.salta()));
  s.su(accetta, "click", () => {
    suoni.scatto();
    vai("scelta");
  });

  return s.smonta;
}
