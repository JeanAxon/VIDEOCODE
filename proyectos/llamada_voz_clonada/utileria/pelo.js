// Melena corta entrecana de la madre: una sola masa mate con mechones finos, raya a un lado y cabellos sueltos en el borde.
// Cada lado es una hoja que nace en la raya y cae hasta la mandíbula; el surco y las canas van en la propia malla, sin brillo.
import * as THREE from 'three';
import { V3, lim, mez, suave, mate, malla, tubo } from './malla.js';

const azar = (i) => { const s = Math.sin(i * 78.233 + 11.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x) => { const i = Math.floor(x); return mez(azar(i), azar(i + 1), suave(x - i)); };
// guías por lado, de la que enmarca la cara a la de la nuca: raíz, frente, sien, pómulo, mandíbula y punta. x se multiplica por el lado (la raíz no).
const RAYA = 0.07;
const GUIAS = [
  [[0, 0.372, 0.250], [0.125, 0.335, 0.290], [0.335, 0.190, 0.262], [0.412, -0.040, 0.195], [0.418, -0.250, 0.165], [0.352, -0.435, 0.175]],
  [[0, 0.462, 0.080], [0.170, 0.430, 0.115], [0.400, 0.220, 0.105], [0.470, -0.030, 0.075], [0.470, -0.260, 0.060], [0.388, -0.455, 0.080]],
  [[-0.01, 0.468, -0.040], [0.170, 0.425, -0.130], [0.360, 0.220, -0.190], [0.432, -0.030, -0.200], [0.432, -0.260, -0.180], [0.350, -0.470, -0.120]],
  [[-0.03, 0.450, -0.100], [0, 0.385, -0.265], [0, 0.200, -0.402], [0, -0.030, -0.448], [0, -0.260, -0.420], [0, -0.480, -0.320]],
];
/** Punto de la hoja: v de 0 (cara) a 1 (nuca), u de 0 (raíz) a 1 (punta), `alza` metros hacia fuera. */
function hoja(s) {
  const filas = GUIAS.map((g, k) => new THREE.CatmullRomCurve3(g.map(([x, y, z], i) => (i === 0 ? V3(RAYA + x, y, z) : i === 1 ? V3(RAYA * (1 - k / 3) + s * x, y, z) : V3(s * x, y, z))), false, 'centripetal'));
  return (v, u, alza = 0) => {
    const largo = 1 - 0.035 * ruido(v * 46 + s * 9); const pts = filas.map((f) => f.getPoint(lim(u * largo))); const p = new THREE.CatmullRomCurve3(pts, false, 'centripetal').getPoint(v);
    const n = V3(p.x, p.y * 0.35, p.z + 0.02).normalize(); const cae = suave(u / 0.12);
    const mechon = 0.017 * (ruido(v * 17 + 0.9 * u + s * 3) - 0.5) + 0.009 * (ruido(v * 48 + 1.6 * u + s * 5) - 0.5) + 0.006 * (ruido(v * 130 + 2 * u) - 0.5);
    const canto = 0.055 * (1 - lim(v / 0.07)) ** 2; const punta = 0.060 * lim((u - 0.90) / 0.10) ** 2; // los bordes se meten hacia la cabeza y dan grosor
    return p.addScaledVector(n, mechon * mez(0.45, 1, cae) - canto - punta + alza);
  };
}
export function melenaCorta(F) {
  const g = new THREE.Group(); const base = new THREE.Color(F.pelo); const cana = new THREE.Color(F.canas); const mat = mate('#ffffff', { roughness: 1, specularIntensity: 0.10, vertexColors: true, side: THREE.DoubleSide });
  const NV = 400; const NU = 60; const c = new THREE.Color();
  for (const s of [-1, 1]) {
    const P = hoja(s); const pos = []; const col = []; const ind = [];
    for (let i = 0; i <= NV; i += 1) for (let j = 0; j <= NU; j += 1) {
      const v = i / NV; const u = j / NU; pos.push(...P(v, u).toArray());
      const fino = ruido(v * 170 + 1.2 * u + s * 31); const grueso = ruido(v * 26 + 0.6 * u + s * 17); const k = lim(0.30 + 0.45 * suave((fino * 0.5 + grueso * 0.7 - 0.38) / 0.55) + 0.12 * (1 - suave(v / 0.35)));
      c.copy(base).lerp(cana, k).multiplyScalar(mez(0.86, 1.04, ruido(v * 130 + 2 * u)) * mez(0.84, 1, suave(u / 0.10))); col.push(c.r, c.g, c.b);
      if (i < NV && j < NU) { const a = i * (NU + 1) + j; const b = a + NU + 1; if (s > 0) ind.push(a, a + 1, b, b, a + 1, b + 1); else ind.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(ind); geo.computeVertexNormals(); g.add(malla(geo, mat));
    // cabellos sueltos: finos, casi pegados, que rompen el borde
    const suelto = [base.clone().lerp(cana, 0.35), base.clone().lerp(cana, 0.9)].map((q) => mate(q, { roughness: 1, specularIntensity: 0.1 }));
    for (let i = 0; i < 26; i += 1) { const v = 0.012 + 0.97 * azar(i * 3 + (s > 0 ? 200 : 0)); const u0 = 0.05 + 0.45 * azar(i * 5 + 2); const u1 = Math.min(0.995, u0 + 0.35 + 0.3 * azar(i + 40)); const sep = 0.006 + 0.016 * azar(i + 77); const h = tubo([0, 0.33, 0.66, 1].map((k) => P(lim(v + 0.02 * k * (azar(i + 9) - 0.5)), mez(u0, u1, k), sep * k + 0.002)), [0.0012, 0.0026, 0.0024, 0.0006], suelto[i % 2], 22, 6); h.castShadow = false; g.add(h); }
  }
  return g;
}
