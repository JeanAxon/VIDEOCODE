// Tiempo determinista: todo sale del segundo del beat y de las palabras de la voz real.
import { ANCLAS } from './anclasPalabras.js';
import { lim } from './base3d.js';

/** w('once') da el segundo en que empieza esa palabra; w('de', 2), la segunda vez que aparece. */
export const palabras = (beat) => { const w = (palabra, n = 1) => { const p = ANCLAS[beat].palabras.filter((x) => x.txt.replace(/[.,]/g, '') === palabra)[n - 1]; if (!p) throw new Error(`${beat}: no está la palabra «${palabra}» (${n})`); return p.t0; }; w.fin = ANCLAS[beat].duracion; return w; };
export const curva = (x) => { const k = lim(x); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Sube de 0 a 1 desde `a` y tarda `d` segundos. */
export const sube = (t, a, d = 0.4) => curva((t - a) / d);
/** Llega pasándose un poco y se asienta. */
export const gesto = (t, a, d = 0.45, q = 0.9) => { const x = lim((t - a) / d); if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + (q + 1) * u * u * u + q * u * u; };
export const pulso = (t, a, d) => { const x = lim((t - a) / d); return Math.sin(Math.PI * x) ** 2; };
