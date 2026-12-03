// Attrezzi condivisi: DOM, tempi, macchina da scrivere, tremolio, lampo.
// GSAP è la variabile globale `gsap` (docs/vendor/gsap.min.js).

import { suoni } from "./audio.js";

const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
/** Vero se l'utente ha chiesto meno movimento: niente tremolio né lampi. */
export const ridotto = () => mq.matches;

/** Crea un elemento HTML. `attrs.html` imposta innerHTML, `attrs.on` gli eventi. */
export function h(tag, attrs = {}, ...figli) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === "html") el.innerHTML = v;
    else if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const f of figli.flat()) if (f != null && f !== false) el.append(f);
  return el;
}

const NS = "http://www.w3.org/2000/svg";
/** Crea un <svg> a partire da una stringa di contenuto. */
export function svg(viewBox, contenuto, attrs = {}) {
  const el = document.createElementNS(NS, "svg");
  el.setAttribute("viewBox", viewBox);
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("focusable", "false");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = contenuto;
  return el;
}

/**
 * Una scena: tiene il conto di timeline, attese ed eventi e li spegne tutti insieme.
 * Ogni modulo in js/scene/ riceve `root` e restituisce `smonta`.
 */
export function creaScena(root) {
  const cose = [];
  let viva = true;
  const s = {
    root,
    get viva() {
      return viva;
    },
    tl(vars = {}) {
      const tl = gsap.timeline(vars);
      cose.push(() => tl.kill());
      return tl;
    },
    dopo(sec, fn) {
      const c = gsap.delayedCall(sec, () => viva && fn());
      cose.push(() => c.kill());
      return c;
    },
    attesa(sec) {
      return new Promise((ok) => s.dopo(sec, ok));
    },
    su(el, ev, fn, opt) {
      el.addEventListener(ev, fn, opt);
      cose.push(() => el.removeEventListener(ev, fn, opt));
    },
    tick(fn) {
      const f = (t, dt) => viva && fn(t, Math.min(dt, 50) / 1000);
      gsap.ticker.add(f);
      cose.push(() => gsap.ticker.remove(f));
    },
    allaFine(fn) {
      cose.push(fn);
    },
    smonta() {
      if (!viva) return;
      viva = false;
      for (const f of cose.splice(0)) f();
      gsap.killTweensOf(root.querySelectorAll("*"));
      gsap.killTweensOf(root);
      root.remove();
    },
  };
  return s;
}

/**
 * Scrive un testo come a macchina. Tiene fermo l'ingombro: il resto del testo
 * c'è già, ma invisibile. Restituisce { fine: Promise, salta() }.
 */
export function scrivi(el, testo, { cps = 34, suono = true } = {}) {
  const fatto = h("span");
  const resto = h("span", { style: { visibility: "hidden" } }, testo);
  el.replaceChildren(fatto, resto);
  el.setAttribute("aria-label", testo);
  let i = 0;
  let chiudi;
  const fine = new Promise((ok) => (chiudi = ok));
  const passo = () => {
    i += 1;
    fatto.textContent = testo.slice(0, i);
    resto.textContent = testo.slice(i);
    if (suono && testo[i - 1] !== " " && i % 2 === 1) suoni.tasto();
    if (i >= testo.length) {
      timer.kill();
      chiudi();
    }
  };
  const timer = gsap.to({}, { duration: 1 / cps, repeat: -1, onRepeat: passo });
  const salta = () => {
    timer.kill();
    i = testo.length;
    fatto.textContent = testo;
    resto.textContent = "";
    chiudi();
  };
  if (ridotto()) salta();
  return { fine, salta };
}

/* Tremolio a "trauma": i colpi si sommano, l'ampiezza è il quadrato del trauma,
   il decadimento usa il tempo reale. Con "riduci movimento" non fa nulla. */
const scosse = new Map();
function muoviScosse(_t, dtMs) {
  const dt = Math.min(dtMs, 50) / 1000;
  for (const [el, sc] of scosse) {
    sc.trauma = Math.max(0, sc.trauma - sc.calo * dt);
    sc.t += dt * 30;
    const q = sc.trauma * sc.trauma;
    if (sc.trauma === 0 || !el.isConnected) {
      el.style.translate = "";
      el.style.rotate = "";
      scosse.delete(el);
      continue;
    }
    el.style.translate = `${(sc.max * q * Math.sin(sc.t * 1.7)).toFixed(2)}px ${(sc.max * 0.7 * q * Math.sin(sc.t * 2.3)).toFixed(2)}px`;
    el.style.rotate = `${(sc.rollio * q * Math.sin(sc.t * 1.1)).toFixed(3)}deg`;
  }
  if (!scosse.size) gsap.ticker.remove(muoviScosse);
}

export function tremolio(el, quanto = 0.5, { max = 14, rollio = 1.6, calo = 1.9 } = {}) {
  if (ridotto() || !el) return;
  const sc = scosse.get(el) || { trauma: 0, t: 0, max, rollio, calo };
  sc.trauma = Math.min(1, sc.trauma + quanto);
  if (!scosse.size) gsap.ticker.add(muoviScosse);
  scosse.set(el, sc);
}

/** Lampo a tutto schermo dentro `contenitore`. Con "riduci movimento" non fa nulla. */
export function lampo(contenitore, { colore = "#fff", forza = 0.9, durata = 0.22 } = {}) {
  if (ridotto() || !contenitore) return;
  const el = h("div", { class: "lampo", style: { background: colore } });
  contenitore.append(el);
  gsap.fromTo(el, { opacity: forza }, { opacity: 0, duration: durata, ease: "power2.out", onComplete: () => el.remove() });
}

/* Fermo immagine: rallenta tutto per un istante. Solo l'ultima chiamata ripristina. */
let fermoId = 0;
export function fermo(durata = 0.08) {
  if (ridotto()) return;
  const mio = ++fermoId;
  gsap.globalTimeline.timeScale(0.05);
  setTimeout(() => {
    if (mio === fermoId) gsap.globalTimeline.timeScale(1);
  }, durata * 1000);
}

/** Timbro che si stampa: arriva grande e si ferma di colpo. */
export function stampa(el, { ritardo = 0, rotazione = -6 } = {}) {
  if (ridotto()) {
    return gsap.fromTo(el, { opacity: 0 }, { opacity: 0.9, duration: 0.2, delay: ritardo });
  }
  return gsap.fromTo(
    el,
    { opacity: 0, scale: 1.9, rotation: rotazione - 9 },
    {
      opacity: 0.9,
      scale: 1,
      rotation: rotazione,
      duration: 0.16,
      delay: ritardo,
      ease: "power3.in",
      onComplete: () => suoni.timbro(),
    },
  );
}

export const limita = (v, min, max) => Math.max(min, Math.min(max, v));
