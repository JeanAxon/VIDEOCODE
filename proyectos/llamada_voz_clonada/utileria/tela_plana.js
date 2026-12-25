// Tela que se ve plana y con canto: superficies por filas y listones con grosor. Un `tubo` siempre se lee como plastilina.
import * as THREE from 'three';
import { V3, aV3, malla } from './malla.js';

/** Superficie por filas: fn(i/N, j/M) → V3 o [x, y, z]. */
export function superficie(N, M, fn, mat, colorDe = null) {
  const pos = []; const uv = []; const ind = []; const col = [];
  for (let i = 0; i <= N; i += 1) for (let j = 0; j <= M; j += 1) {
    const p = fn(i / N, j / M); if (p.isVector3) pos.push(p.x, p.y, p.z); else pos.push(...p); uv.push(i / N, j / M); if (colorDe) { const k = colorDe(i / N, j / M); col.push(k, k, k); }
    if (i < N && j < M) { const a = i * (M + 1) + j; const b = a + M + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (colorDe) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ind); g.computeVertexNormals(); return malla(g, mat);
}
/** Listón plano que sigue `puntos`. ancho(u): medio ancho; frente(p, u): hacia dónde mira la cara; relieve(u, v): arrugas, con v de -1 a 1. */
export function liston(puntos, ancho, frente, mat, { seg = 48, grueso = 0.006, relieve = () => 0 } = {}) {
  const c = new THREE.CatmullRomCurve3(puntos.map(aV3), false, 'centripetal'); const M = 10; const marco = Array.from({ length: seg + 1 }, (_, i) => { const u = i / seg; const p = c.getPoint(u); const t = c.getTangent(u); const n = aV3(frente(p, u)); n.addScaledVector(t, -n.dot(t)).normalize(); return { u, p, n, b: t.clone().cross(n).normalize() }; });
  return superficie(seg, 2 * M + 2, (a, q) => {
    const f = marco[Math.round(a * seg)]; const j = Math.round(q * (2 * M + 2)); const cara = j <= M; const v = cara ? (j / M) * 2 - 1 : j === 2 * M + 2 ? -1 : 1 - ((j - M - 1) / M) * 2;
    return f.p.clone().addScaledVector(f.b, v * ancho(f.u)).addScaledVector(f.n, (cara ? 0.5 : -0.5) * grueso + relieve(f.u, v));
  }, mat);
}
void V3;
