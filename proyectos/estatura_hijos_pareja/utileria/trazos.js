// Letra de pluma hecha de trazos: sirve para escribir poco a poco y saber siempre dónde va la punta.
import * as THREE from 'three';
import { V3 } from './malla.js';

// Cada signo: [ancho, trazo, trazo…]. Alto 1, línea de base en y = 0. `c` delante de un trazo = curva suave por sus puntos.
const A = [[[0, 0], [0.32, 1], [0.64, 0]], [[0.12, 0.36], [0.52, 0.36]]];
const SIGNOS = {
  ' ': [0.34], P: [0.60, [[0.02, 0], [0.02, 1]], ['c', [0.02, 0.99], [0.40, 0.98], [0.58, 0.76], [0.40, 0.50], [0.03, 0.47]]], A: [0.64, ...A], 'Á': [0.64, ...A, [[0.30, 1.14], [0.47, 1.36]]],
  M: [0.80, [[0, 0], [0.07, 1], [0.40, 0.30], [0.73, 1], [0.80, 0]]], '+': [0.58, [[0, 0.46], [0.58, 0.46]], [[0.29, 0.17], [0.29, 0.75]]], '−': [0.58, [[0, 0.46], [0.58, 0.46]]], '=': [0.56, [[0, 0.60], [0.56, 0.60]], [[0, 0.32], [0.56, 0.32]]],
  '÷': [0.62, [[0, 0.46], [0.62, 0.46]], [[0.30, 0.80], [0.32, 0.80]], [[0.30, 0.12], [0.32, 0.12]]], '(': [0.26, ['c', [0.24, 1.08], [0.02, 0.5], [0.24, -0.10]]], ')': [0.26, ['c', [0.02, 1.08], [0.24, 0.5], [0.02, -0.10]]], '.': [0.12, [[0.05, 0.02], [0.06, 0.02]]], _: [2.9, [[0, -0.02], [2.9, -0.02]]],
  0: [0.56, ['c', [0.30, 1], [0.03, 0.72], [0.05, 0.22], [0.30, 0], [0.54, 0.28], [0.52, 0.76], [0.29, 1]]], 1: [0.36, [[0.02, 0.76], [0.26, 1], [0.26, 0]]], 2: [0.56, ['c', [0.03, 0.76], [0.26, 1], [0.52, 0.78], [0.36, 0.42], [0.02, 0.01]], [[0.02, 0.01], [0.56, 0.01]]],
  3: [0.54, ['c', [0.04, 0.88], [0.28, 1], [0.48, 0.78], [0.20, 0.54]], ['c', [0.20, 0.54], [0.54, 0.34], [0.34, 0.01], [0.01, 0.13]]], 4: [0.58, [[0.40, 1], [0.02, 0.32], [0.58, 0.32]], [[0.42, 0.62], [0.42, 0]]], 5: [0.54, [[0.50, 1], [0.10, 1], [0.06, 0.56]], ['c', [0.06, 0.56], [0.36, 0.62], [0.54, 0.32], [0.32, 0.01], [0.02, 0.10]]],
  6: [0.54, ['c', [0.44, 1], [0.12, 0.64], [0.03, 0.26], [0.28, 0], [0.52, 0.27], [0.30, 0.52], [0.06, 0.32]]], 7: [0.54, [[0.02, 1], [0.54, 1], [0.20, 0]]], 8: [0.54, ['c', [0.44, 0.84], [0.24, 1], [0.08, 0.76], [0.44, 0.34], [0.28, 0], [0.05, 0.24], [0.40, 0.66], [0.46, 0.84]]], 9: [0.54, ['c', [0.50, 0.70], [0.26, 0.48], [0.04, 0.74], [0.26, 1], [0.50, 0.72], [0.36, 0]]],
};
const PASO = 0.20;
const azar = (i) => { const s = Math.sin(i * 17.3 + 4.9) * 9173.3; return s - Math.floor(s); };
export const anchoTexto = (texto, alto, an = 1) => [...texto].reduce((s, q) => s + (SIGNOS[q][0] + PASO) * alto * an, -PASO * alto * an);
/** Trazos de un texto en la hoja: x, y son la esquina inferior izquierda (y crece hacia arriba). `an` angosta la letra. */
export function trazar(texto, x, y, alto, an = 1) {
  const r = []; let cx = x; [...texto].forEach((q, i) => { const [w, ...tr] = SIGNOS[q]; const dy = q === '_' ? 0 : 0.035 * (azar(i + texto.length) - 0.5); tr.forEach((t) => { const cur = t[0] === 'c'; const p = (cur ? t.slice(1) : t).map(([a, b]) => V3(cx + (a + 0.06 * (b - 0.4)) * alto * an, y + (b + dy) * alto, 0)); r.push(cur ? new THREE.CatmullRomCurve3(p).getPoints(28).map((v) => [v.x, v.y]) : p.map((v) => [v.x, v.y])); }); cx += (w + PASO) * alto * an; }); return r;
}
const largo = (t) => t.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - t[i][0], b[1] - t[i][1]), 0) + 1e-4;
/** Recorta los trazos a la fracción k (0..1) y devuelve también dónde queda la punta. */
export function hasta(trazos, k) {
  const total = trazos.reduce((s, t) => s + largo(t), 0); let resta = total * Math.max(0, Math.min(1, k)); const hechos = []; let punta = trazos[0]?.[0] || [0, 0]; if (k <= 0) return { hechos, punta };
  for (const t of trazos) { const L = largo(t); if (resta >= L - 1e-6) { hechos.push(t); punta = t.at(-1); resta -= L; if (resta <= 1e-6) break; continue; } const p = [t[0]]; let d = resta; for (let i = 1; i < t.length; i += 1) { const s = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (d <= s) { const u = d / s; p.push([t[i - 1][0] + (t[i][0] - t[i - 1][0]) * u, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * u]); break; } p.push(t[i]); d -= s; } hechos.push(p); punta = p.at(-1); break; }
  return { hechos, punta };
}
