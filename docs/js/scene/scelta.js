// Scena 2: "Come lo elimini?". Due carte: infiltrato alla festa (da cameriere)
// oppure dal tetto col fucile. In tutti e due i casi poi si prende la mira.

import { h, creaScena, stampa, ridotto } from "../util.js";
import { suoni } from "../audio.js";

const CARTE = [
  { modo: "cameriere", titolo: "Infiltrato", sotto: "alla festa, da cameriere", alt: "La festa vista da vicino, da dietro un vassoio" },
  { modo: "tetto", titolo: "Dal tetto", sotto: "col fucile, da lontano", alt: "La terrazza vista dal tetto di fronte, dentro un mirino" },
];

export function monta(palco, { vai, risorse }) {
  const carte = CARTE.map((c, i) => {
    const immagine = h("span", { class: `carta__immagine carta__immagine--${c.modo}`, role: "img", "aria-label": c.alt });
    const timbro = h("span", { class: "timbro timbro--segnale carta__timbro", "aria-hidden": "true" }, "Assegnato");
    const el = h(
      "button",
      { class: `carta carta--${i ? "b" : "a"}`, type: "button" },
      immagine,
      h("span", { class: "carta__titolo" }, c.titolo),
      h("span", { class: "carta__sotto" }, c.sotto),
      timbro,
    );
    return { ...c, el, immagine, timbro };
  });

  const root = h(
    "section",
    { class: "scena scena--scelta" },
    h("header", { class: "scelta__testa" }, h("p", { class: "sopratitolo" }, "Sicario, contiamo su di te."), h("h1", { class: "titolone" }, "Come lo elimini?")),
    h("div", { class: "carte" }, carte.map((c) => c.el)),
    h("p", { class: "scelta__nota" }, "In ogni caso la mira la prendi tu."),
  );
  palco.append(root);
  const s = creaScena(root);

  risorse.istantanee.then((i) => {
    if (!i || !i.tetto || !s.viva) return;
    for (const c of carte) {
      c.immagine.style.backgroundImage = `url(${i[c.modo]})`;
      c.immagine.classList.add("carta__immagine--pronta");
    }
  });

  gsap.set(carte.map((c) => c.timbro), { opacity: 0 });
  const entra = s.tl();
  entra.from(root.querySelector(".scelta__testa"), { y: -20, autoAlpha: 0, duration: 0.35, ease: "power2.out" });
  carte.forEach((c, i) => {
    entra.from(c.el, { y: 80, rotation: i ? 14 : -14, autoAlpha: 0, duration: 0.45, ease: "back.out(1.5)", onStart: () => suoni.carta_gira() }, 0.15 + i * 0.12);
  });
  entra.from(root.querySelector(".scelta__nota"), { autoAlpha: 0, duration: 0.3 }, "-=0.1");
  if (!ridotto()) {
    carte.forEach((c, i) => {
      const t = gsap.to(c.el, { y: i ? 5 : -5, rotation: `+=${i ? 1.2 : -1.2}`, duration: 2 + i * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.8 });
      s.allaFine(() => t.kill());
    });
  }

  let scelto = false;
  function scegli(c) {
    if (scelto) return;
    scelto = true;
    suoni.scatto();
    const altra = carte.find((x) => x !== c);
    gsap.killTweensOf([c.el, altra.el]);
    stampa(c.timbro, { rotazione: -9, ritardo: 0.12 });
    s.tl()
      .to(altra.el, { yPercent: 160, rotation: altra === carte[0] ? -24 : 24, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0)
      .to(c.el, { rotation: 0, scale: 1.05, y: 0, duration: 0.3, ease: "back.out(2)" }, 0)
      .to(root, { autoAlpha: 0, duration: 0.25 }, 0.85)
      .call(() => vai("mira", { modo: c.modo }));
  }
  for (const c of carte) s.su(c.el, "click", () => scegli(c));

  return s.smonta;
}
