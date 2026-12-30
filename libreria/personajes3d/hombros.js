// Funde torso y manga en una sola tela: sin esto la manga se veía pegada al hombro como un tubo.
import { distCadena, fundir } from '../piezas3d/malla.js';
import { V3, suave } from './malla.js';

export function unirHombros(p, lat, sale = () => 0) {
  const F = p.ficha; const H = F.hondo; const geo = lat.geometry; const P = geo.attributes.position; const N = geo.attributes.normal; const alcance = 0.36 * (F.brazo[0] + F.brazo[1]) / 0.8; const G = 0.055 * (F.hombro[1] / 0.72);
  const S = [-1, 1].map((s) => V3(s * F.hombro[0], F.hombro[1], 0)); const cerca = (x, y, z) => Math.min(...S.map((q) => Math.hypot(x - q.x, y - q.y, z - q.z)));
  // el torso en sus metros reales (la malla va aplastada por `hondo`)
  const ids = []; for (let i = 0; i < P.count; i += 1) if (cerca(P.getX(i), P.getY(i), P.getZ(i) * H) < alcance) ids.push(i);
  const P0 = new Float32Array(ids.length * 3); const N0 = P0.slice(); const P1 = P0.slice(); const N1 = P0.slice();
  ids.forEach((i, k) => { P0.set([P.getX(i), P.getY(i), P.getZ(i) * H], k * 3); const n = V3(N.getX(i), N.getY(i), N.getZ(i) / H).normalize(); N0.set([n.x, n.y, n.z], k * 3); });
  const R = p.rTorso; const f = (x, y, z0) => { const z = z0 - sale(x, y, z0); const t = Math.max(0.03, R(Math.min(y, F.cuello - 0.01))); return Math.hypot(x, z / H) / t - 1; };
  const dTorso = (x, y, z, g) => { const e = 0.004; const v = f(x, y, z); const a = (f(x + e, y, z) - f(x - e, y, z)) / (2 * e); const b = (f(x, y + e, z) - f(x, y - e, z)) / (2 * e); const c = (f(x, y, z + e) - f(x, y, z - e)) / (2 * e); const l = Math.hypot(a, b, c) || 1; g[0] = a / l; g[1] = b / l; g[2] = c / l; return v / l; };
  const cuello = F.rCuello * 1.9; const ancho = (q) => (x, y, z) => 0.003 + G * Math.exp(-(((x - q.x) ** 2 + (y - q.y) ** 2 + (z - q.z) ** 2) / (0.17 * F.hombro[1] / 0.72) ** 2)) * suave((Math.hypot(x, z) - cuello) / 0.05); const anchos = S.map(ancho); const v = V3(); const w = V3();
  // con el hombro muy alto la costura puede no tener solución y mandar un punto a metros: ese se queda donde estaba
  const tope = 2 * G; const cuerda = (A, NA, B, NB, i) => { if (Math.hypot(B[i] - A[i], B[i + 1] - A[i + 1], B[i + 2] - A[i + 2]) < tope) return; for (let q = i; q < i + 3; q += 1) { B[q] = A[q]; NB[q] = NA[q]; } };
  return () => {
    if (globalThis.RELOJ_TELA?.repaso != null) return; p.torso.updateMatrix(); const M = p.espalda?.doblez ? p.torso.matrix.clone().multiply(p.pecho.matrix) : p.torso.matrix; const inv = M.clone().invert();
    const ejes = p.brazos.map((b) => { const n = Math.ceil(b.manga.eje.length * 0.62); const u = (_, i) => i < n && i % 3 === 0; return { p: b.manga.eje.filter(u).map((q) => q.clone().applyMatrix4(inv)), r: b.manga.radios.filter(u) }; }); const dManga = ejes.map((e) => (x, y, z, g) => distCadena(e.p, e.r, x, y, z, g));
    ids.forEach((i, k) => { const s = P0[k * 3] < 0 ? 0 : 1; fundir(P0, N0, P1, N1, k * 3, dTorso, dManga[s], anchos[s]); cuerda(P0, N0, P1, N1, k * 3); P.setXYZ(i, P1[k * 3], P1[k * 3 + 1], P1[k * 3 + 2] / H); const n = v.set(N1[k * 3], N1[k * 3 + 1], N1[k * 3 + 2] * H).normalize(); N.setXYZ(i, n.x, n.y, n.z); }); P.needsUpdate = N.needsUpdate = true;
    p.brazos.forEach((b, s) => { const a = b.manga.geometry.attributes; const A = new Float32Array(3); const B = new Float32Array(3); const C = new Float32Array(3); const D = new Float32Array(3);
      for (let i = 0; i < a.position.count; i += 1) { v.fromBufferAttribute(a.position, i).applyMatrix4(inv); if (v.distanceTo(S[s]) > alcance) continue; w.fromBufferAttribute(a.normal, i).transformDirection(inv); v.toArray(A); w.toArray(B); fundir(A, B, C, D, 0, dManga[s], dTorso, anchos[s]); cuerda(A, B, C, D, 0); v.fromArray(C).applyMatrix4(M); w.fromArray(D).transformDirection(M); a.position.setXYZ(i, v.x, v.y, v.z); a.normal.setXYZ(i, w.x, w.y, w.z); } a.position.needsUpdate = a.normal.needsUpdate = true; });
  };
}
