// Malla del terreno: cuadros que se parten en cuatro donde hace falta detalle (surcos, canales y orillas cerca de la cámara) y se quedan grandes a lo lejos.
import * as THREE from 'three';

const N = 24;
/** focos: [[x, z]] por donde pasa la cámara. Devuelve un grupo con pocas mallas. */
export function crearTerreno(plano, material, focos, { fino = 1, alcance = 4096 } = {}) {
  const { medidas: M, punto, lomo } = plano, hojas = [];
  const lejosDe = (x, z, s) => Math.min(...focos.map(([a, b]) => Math.hypot(Math.max(Math.abs(a - x) - s / 2, 0), Math.max(Math.abs(b - z) - s / 2, 0))));
  const partir = (x, z, s) => {
    const d = lejosDe(x, z, s), a = s / 2, celda = s / N; let pide = Math.max(0.3, d * 0.03);
    if (x + a > M.xCanal - 3 && x - a < M.fin + 2 && Math.abs(z) - a < M.tope) pide = Math.min(pide, Math.max(0.085, d * 0.0058));
    if (plano.rio && Math.abs(x - plano.cx(z)) < a + 16) pide = Math.min(pide, Math.max(0.14, d * 0.0075));
    if (celda * fino > pide && s > 2) { const q = s / 4; for (const i of [-q, q]) for (const j of [-q, q]) partir(x + i, z + j, s / 2); } else hojas.push([x, z, s]);
  };
  partir(0, 0, alcance * 2);
  const lotes = new Map(); for (const h of hojas) { const g = Math.max(h[2], 32), k = `${g}_${Math.floor(h[0] / g)}_${Math.floor(h[1] / g)}`; if (!lotes.has(k)) lotes.set(k, []); lotes.get(k).push(h); }
  const grupo = new THREE.Group(); grupo.name = 'terreno'; const L = N + 3, H = new Float32Array(L * L), o = {}; let triangulos = 0;
  for (const lote of lotes.values()) {
    const nv = lote.length * ((N + 1) ** 2 + 4 * (N + 1)), P = new Float32Array(nv * 3), Q = new Float32Array(nv * 3), A = new Float32Array(nv * 4), B = new Float32Array(nv * 4), C = new Float32Array(nv * 3), I = []; let v = 0;
    for (const [x, z, s] of lote) {
      const e = s / N, ini = v, geo = e < 0.24; // con celdas grandes el surco no cabe: ahí lo dibuja solo el material
      for (let j = 0; j < L; j += 1) for (let i = 0; i < L; i += 1) { const px = x - s / 2 + (i - 1) * e, pz = z - s / 2 + (j - 1) * e; punto(px, pz, o); H[j * L + i] = o.h; if (i && j && i < L - 1 && j < L - 1) { P[v * 3] = px; P[v * 3 + 1] = o.h + (geo && o.amp ? lomo(o) : 0); P[v * 3 + 2] = pz; A.set([o.tierra, o.grava, o.camino, o.concreto], v * 4); B.set([o.fase, o.amp, o.moja, o.planta], v * 4); C.set([o.grieta, o.tono, o.paso], v * 3); v += 1; } }
      for (let j = 0; j <= N; j += 1) for (let i = 0; i <= N; i += 1) { const c = (j + 1) * L + i + 1, nx = H[c - 1] - H[c + 1], nz = H[c - L] - H[c + L], l = Math.hypot(nx, 2 * e, nz), k = (ini + j * (N + 1) + i) * 3; Q[k] = nx / l; Q[k + 1] = 2 * e / l; Q[k + 2] = nz / l; }
      for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) { const a = ini + j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if ((i + j) % 2) I.push(a, c, b, b, c, d); else I.push(a, c, d, a, d, b); }
      // Faldón: tapa la rendija entre un cuadro fino y uno grande.
      const baja = Math.min(12, e * 1.5 + 0.06), lados = [[(i) => i, false], [(i) => N * (N + 1) + i, true], [(i) => i * (N + 1), true], [(i) => i * (N + 1) + N, false]];
      for (const [de, giro] of lados) { const f = v; for (let i = 0; i <= N; i += 1) { const a = ini + de(i); for (const [T, n] of [[P, 3], [Q, 3], [A, 4], [B, 4], [C, 3]]) for (let q = 0; q < n; q += 1) T[v * n + q] = T[a * n + q]; P[v * 3 + 1] -= baja; if (i < N) { const b = ini + de(i + 1); if (giro) I.push(a, f + i, b, b, f + i, f + i + 1); else I.push(a, b, f + i, b, f + i + 1, f + i); } v += 1; } }
    }
    const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); for (const [n, d, k] of [['position', P, 3], ['normal', Q, 3], ['aSuelo', A, 4], ['aSurco', B, 4], ['aExtra', C, 3]]) g.setAttribute(n, new THREE.BufferAttribute(d, k));
    g.computeBoundingSphere(); g.computeBoundingBox(); const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.castShadow = lote[0][2] <= 256; grupo.add(m); triangulos += I.length / 3;
  }
  grupo.userData = { triangulos, cuadros: hojas.length }; return grupo;
}
