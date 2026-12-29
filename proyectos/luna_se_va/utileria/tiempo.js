// Movimiento determinista: todo sale del segundo del beat, así cualquier fotograma se puede pedir suelto.
import * as THREE from 'three';
import { ANCLAS } from './anclasPalabras.js';

/** w('uñas') da el segundo en que empieza esa palabra; w('la', 2), la segunda vez. w.fin es la duración del beat. */
export const palabras = (beat) => {
  const w = (palabra, n = 1) => {
    const p = ANCLAS[beat].palabras.filter((x) => x.txt.replace(/[.,;:¿?¡!]/g, '') === palabra)[n - 1];
    if (!p) throw new Error(`${beat}: no está la palabra «${palabra}» (${n})`);
    return p.t0;
  };
  w.fin = ANCLAS[beat].duracion; return w;
};
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mez = (a, b, k) => a + (b - a) * k;
/** 0 a 1 suave entre los segundos a y b. */
export const paso = (t, a, b) => { const k = lim((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Llega pasándose un poco y se asienta. */
export const rebote = (t, a, d = 0.4, q = 1.1) => { const x = lim((t - a) / d); if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + (q + 1) * u * u * u + q * u * u; };
/** Va y vuelve entre a y a + d. */
export const pulso = (t, a, d) => { const x = lim((t - a) / d); return Math.sin(Math.PI * x) ** 2; };
/** Parpadeo: 1 abierto, 0 cerrado en cada segundo de la lista. */
export const parp = (t, ...ks) => ks.reduce((v, k) => Math.min(v, Math.min(1, Math.abs(t - k) / 0.08)), 1);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const mzv = (a, b, k) => a.clone().lerp(b, k);
