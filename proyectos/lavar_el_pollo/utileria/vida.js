// Pequeños movimientos que comparten todas las partes: parpadeo, golpes de voz y paso de una mano a otra sin saltos.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z); const UP = V(0, 1, 0);
/** Un golpe 0→1→0 que empieza en `a` y dura `d`. */
export const pulso = (t, a, d = 0.24) => { const k = (t - a) / d; return k <= 0 || k >= 1 ? 0 : Math.sin(Math.PI * k) ** 1.5; };
export const golpes = (t, lista, d = 0.24) => lista.reduce((s, a) => s + pulso(t, a, d), 0);
/** Cierra los párpados un instante cada `cada` segundos. */
export const parpadea = (c, t, fase = 0, cada = 2.3) => { const k = pulso((t + fase) % cada, 0.05, 0.17); return k ? { ...c, abre: c.abre * (1 - k) } : c; };
export const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** Pasa una mano `loc: true` (metros desde la cadera) al mundo, para poder mezclarla con otra que toca algo. */
export function aMundo(p, { pos, giro = 0 }, m) { if (!m.loc) return m; const r = (v) => V(...v).applyAxisAngle(UP, giro); const e = p.grupo.scale.y; return { ...m, loc: false, en: r(m.en).multiplyScalar(e).add(V(...pos)).toArray(), dedos: r(m.dedos).toArray(), palma: r(m.palma).toArray(), codo: r(m.codo || [0, -1, 0]).toArray() }; }
/** De la mano `a` a la mano `b` (las dos en el mundo). La pose cambia en cuatro pasos: esculpir una nueva por fotograma es caro. `arco`: metros que se levanta a medio camino. */
export function mezclaMano(a, b, k, arco = 0) { if (k <= 0) return a; if (k >= 1) return b; const q = Math.round(k * 4) / 4; const en = lerp(a.en, b.en, k); en[1] += arco * Math.sin(Math.PI * k); const v = (n) => { const x = V(...a[n]).normalize(); const y = V(...b[n]).normalize(); const o = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(x, y), k); return x.applyQuaternion(o).toArray(); }; return { ...(a.loc && b.loc ? { loc: true } : {}), en, dedos: v('dedos'), palma: v('palma'), codo: lerp(a.codo, b.codo, k), pose: [a.pose || 'relajada', b.pose || 'relajada', q] }; }
