// Momentos por palabra: nunca segundos a mano. `A('pollo')` da cuándo empieza; `A('de', 2)`, la segunda vez que se dice.
import { ANCLAS } from './anclasPalabras.js';
const plano = (s) => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
export const anclas = (beat) => (palabra, vez = 1) => { const p = ANCLAS[beat].palabras.filter((q) => plano(q.txt) === plano(palabra))[vez - 1]; if (!p) throw new Error(`[anclas] «${palabra}» no está en ${beat}`); return p.t0; };
export const duracionDe = (beat) => ANCLAS[beat].duracion;
/** 0→1 suave desde `a` durante `d` segundos. */
export const sube = (t, a, d) => { const k = Math.min(1, Math.max(0, (t - a) / d)); return k * k * k * (k * (k * 6 - 15) + 10); };
