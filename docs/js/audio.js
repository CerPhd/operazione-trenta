// Suoni generati nel browser con Web Audio. Niente file, niente musiche.
// L'audio parte solo dopo il primo tocco (attiva()) e si può silenziare.

let ctx = null;
let uscita = null;
let muto = false;

try {
  muto = localStorage.getItem("op30-muto") === "1";
} catch {
  /* archivio non disponibile: si parte con l'audio acceso */
}

/** Da chiamare dentro un gesto dell'utente: crea o risveglia il contesto audio. */
export function attiva() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      uscita = ctx.createGain();
      uscita.gain.value = muto ? 0 : 0.9;
      uscita.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
  } catch {
    ctx = null;
  }
}

export const eMuto = () => muto;

export function impostaMuto(v) {
  muto = v;
  if (uscita) uscita.gain.value = muto ? 0 : 0.9;
  try {
    localStorage.setItem("op30-muto", muto ? "1" : "0");
  } catch {
    /* pazienza */
  }
}

const pronto = () => ctx && ctx.state === "running" && !muto;

let bufferRumore = null;
function rumore() {
  if (!bufferRumore) {
    bufferRumore = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bufferRumore.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = bufferRumore;
  src.loop = true;
  return src;
}

/** Un soffio di rumore filtrato con attacco secco e coda. */
function soffio({ t = 0, dur = 0.1, vol = 0.3, tipo = "bandpass", f = 1500, fFine = f, q = 1 }) {
  const a = ctx.currentTime + t;
  const src = rumore();
  const filtro = ctx.createBiquadFilter();
  filtro.type = tipo;
  filtro.Q.value = q;
  filtro.frequency.setValueAtTime(f, a);
  filtro.frequency.exponentialRampToValueAtTime(Math.max(30, fFine), a + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, a);
  g.gain.exponentialRampToValueAtTime(0.0001, a + dur);
  src.connect(filtro).connect(g).connect(uscita);
  src.start(a, Math.random() * 0.5);
  src.stop(a + dur + 0.02);
}

/** Una nota con inviluppo e, se serve, glissato. */
function nota({ t = 0, dur = 0.15, vol = 0.25, tipo = "sine", f = 440, fFine = f, attacco = 0.004 }) {
  const a = ctx.currentTime + t;
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f, a);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, fFine), a + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, a);
  g.gain.exponentialRampToValueAtTime(vol, a + attacco);
  g.gain.exponentialRampToValueAtTime(0.0001, a + dur);
  o.connect(g).connect(uscita);
  o.start(a);
  o.stop(a + dur + 0.02);
}

const fai = (fn) => () => {
  if (!pronto()) return;
  try {
    fn();
  } catch {
    /* un suono mancato non deve mai fermare il gioco */
  }
};

export const suoni = {
  tasto: fai(() => {
    soffio({ dur: 0.028, vol: 0.16, f: 2600 + Math.random() * 900, q: 2.5 });
    nota({ dur: 0.03, vol: 0.05, tipo: "square", f: 190 + Math.random() * 40 });
  }),
  timbro: fai(() => {
    nota({ dur: 0.16, vol: 0.5, f: 150, fFine: 48 });
    soffio({ dur: 0.07, vol: 0.3, tipo: "lowpass", f: 900, fFine: 200 });
  }),
  carta: fai(() => {
    soffio({ dur: 0.22, vol: 0.14, tipo: "highpass", f: 2400, fFine: 5200 });
    soffio({ t: 0.09, dur: 0.18, vol: 0.1, tipo: "bandpass", f: 3800, fFine: 1600, q: 0.7 });
  }),
  scatto: fai(() => {
    soffio({ dur: 0.02, vol: 0.2, f: 3200, q: 4 });
  }),
  carta_gira: fai(() => {
    soffio({ dur: 0.1, vol: 0.14, tipo: "bandpass", f: 1800, fFine: 4200, q: 0.8 });
  }),
  aggancio: fai(() => {
    nota({ dur: 0.06, vol: 0.14, tipo: "square", f: 1320 });
    nota({ t: 0.07, dur: 0.09, vol: 0.14, tipo: "square", f: 1760 });
  }),
  sparo: fai(() => {
    soffio({ dur: 0.34, vol: 0.85, tipo: "lowpass", f: 5200, fFine: 240 });
    nota({ dur: 0.28, vol: 0.7, f: 170, fFine: 36 });
    soffio({ t: 0.05, dur: 0.6, vol: 0.16, tipo: "bandpass", f: 700, fFine: 200, q: 0.5 });
  }),
  palloncino: fai(() => {
    soffio({ dur: 0.07, vol: 0.7, tipo: "highpass", f: 900, fFine: 3000 });
    nota({ dur: 0.07, vol: 0.3, tipo: "triangle", f: 820, fFine: 180 });
  }),
  tappo: fai(() => {
    nota({ dur: 0.11, vol: 0.6, f: 520, fFine: 150 });
    soffio({ dur: 0.05, vol: 0.4, f: 1700, q: 1.5 });
    soffio({ t: 0.04, dur: 0.5, vol: 0.14, tipo: "highpass", f: 5200, fFine: 8200 });
  }),
  botto: fai(() => {
    soffio({ dur: 0.5, vol: 0.9, tipo: "lowpass", f: 3600, fFine: 110 });
    nota({ dur: 0.42, vol: 0.8, f: 120, fFine: 30 });
  }),
  vetro: fai(() => {
    for (let i = 0; i < 6; i++) {
      nota({ t: i * 0.035 + Math.random() * 0.02, dur: 0.11, vol: 0.1, tipo: "triangle", f: 2300 + Math.random() * 3200 });
    }
    soffio({ dur: 0.2, vol: 0.28, tipo: "highpass", f: 4200, fFine: 7800 });
  }),
  // il coperchio di metallo che si alza dal vassoio
  coperchio: fai(() => {
    nota({ dur: 0.5, vol: 0.13, tipo: "triangle", f: 1860 });
    nota({ t: 0.01, dur: 0.38, vol: 0.08, tipo: "sine", f: 2790 });
    soffio({ dur: 0.05, vol: 0.1, tipo: "highpass", f: 3000, fFine: 6000 });
  }),
  moneta: fai(() => {
    nota({ dur: 0.34, vol: 0.2, tipo: "triangle", f: 2480 });
    nota({ t: 0.02, dur: 0.3, vol: 0.14, tipo: "sine", f: 3720 });
  }),
  passo: fai(() => {
    nota({ dur: 0.07, vol: 0.18, f: 110, fFine: 60 });
    soffio({ dur: 0.05, vol: 0.07, tipo: "lowpass", f: 600, fFine: 200 });
  }),
  tonfo: fai(() => {
    nota({ dur: 0.2, vol: 0.5, f: 110, fFine: 40 });
  }),
  fischio: fai(() => {
    soffio({ dur: 0.22, vol: 0.2, tipo: "bandpass", f: 500, fFine: 2600, q: 3 });
  }),
  // il minigioco a 8 bit: colpo, numero preso, numero sbagliato, fanfara del 29
  pium: fai(() => {
    nota({ dur: 0.09, vol: 0.12, tipo: "square", f: 1100, fFine: 180 });
    soffio({ dur: 0.04, vol: 0.12, f: 2400, q: 1.2 });
  }),
  preso: fai(() => {
    nota({ dur: 0.06, vol: 0.1, tipo: "square", f: 880 });
    nota({ t: 0.06, dur: 0.1, vol: 0.1, tipo: "square", f: 1320 });
  }),
  sbagliato: fai(() => {
    nota({ dur: 0.16, vol: 0.12, tipo: "square", f: 140, fFine: 110 });
  }),
  fanfara: fai(() => {
    [523, 659, 784, 1047].forEach((f, i) => nota({ t: i * 0.09, dur: i === 3 ? 0.4 : 0.1, vol: 0.12, tipo: "square", f }));
  }),
};
