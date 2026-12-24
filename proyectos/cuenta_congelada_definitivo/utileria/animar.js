// Tiempos por palabra y curvas. Todo depende del segundo del beat, así cualquier fotograma se dibuja solo.
import { ANCLAS } from './anclasPalabras.js';
import { lim, mez } from './malla.js';
/** w('ojo') da el segundo en que empieza esa palabra; w('ojo', 2), la segunda vez que aparece. */
export const palabras = (beat) => { const w = (palabra, n = 1) => { const p = ANCLAS[beat].palabras.filter((x) => x.txt.replace(/[.,]/g, '') === palabra)[n - 1]; if (!p) throw new Error(`${beat}: no está la palabra «${palabra}» (${n})`); return p.t0; }; w.fin = ANCLAS[beat].duracion; return w; };
/** Segundo actual del beat; lo pone el montaje. Lo usan la respiración y el parpadeo. */
export const reloj = { t: 0 };
export const curva = (x) => { const k = lim(x); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Sube de 0 a 1 desde `a` y tarda `d` segundos. */
export const sube = (t, a, d = 0.4) => curva((t - a) / d);
/** Llega pasándose un poco y se asienta. */
export const gesto = (t, a, d = 0.45, q = 0.9) => { const x = lim((t - a) / d); if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + (q + 1) * u * u * u + q * u * u; };
/** Una mano que va de la pose a hasta la b (cada una como las de `gestos.js`; null = brazo caído). arco: metros que se levanta a mitad de camino. */
export const va = (a, b, k, arco = 0) => ({ a, b, k: lim(k), arco });
/** Golpe corto: sube y baja una vez entre a y a + d. */
export const golpe = (t, a, d = 0.25) => { const x = lim((t - a) / d); return Math.sin(x * Math.PI); };
/** Boca que habla entre dos segundos. */
export const habla = (t, a, b, f = 0.7) => (t < a || t > b ? 0 : f * (0.35 + 0.65 * Math.abs(Math.sin((t - a) * 8.3) * Math.cos((t - a) * 3.1))) * Math.min(1, (t - a) / 0.12, (b - t) / 0.12));
export function mezclar(a, b, k) {
  if (k <= 0 || b === undefined || b === null) return a; if (k >= 1 || a === undefined || a === null) return b;
  if (typeof a === 'number' && typeof b === 'number') return mez(a, b, k); if (Array.isArray(a) && Array.isArray(b)) return b.map((v, i) => mezclar(a[i], v, k));
  if (typeof a === 'object' && typeof b === 'object') { const r = { ...a }; for (const c of Object.keys(b)) r[c] = mezclar(a[c], b[c], k); return r; } return k < 0.5 ? a : b;
}
