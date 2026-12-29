// Escultura por volúmenes que se funden: de una lista de cápsulas sale una sola piel sin junturas, con huesos, color y pelo por zona.
import * as THREE from 'three';

const { hypot, max, min, exp, abs, sqrt } = Math; const lim = (x, a = 0, b = 1) => max(a, min(b, x));
/** Distancia a una cápsula de dos radios; `e` la aplasta por ejes alrededor de `a`. */
function dist(p, x, y, z) {
  const e = p.e; let qx = x - p.a[0]; let qy = y - p.a[1]; let qz = z - p.a[2]; if (e) { qx /= e[0]; qy /= e[1]; qz /= e[2]; }
  const [bx, by, bz] = p.d; const h = p.l2 > 1e-12 ? lim((qx * bx + qy * by + qz * bz) / p.l2) : 0; const l = hypot(qx - bx * h, qy - by * h, qz - bz * h) - (p.ra + (p.rb - p.ra) * h); return e ? l * p.me : l;
}
const preparar = (p) => { const e = p.e; const b = p.b || p.a; const d = [0, 1, 2].map((i) => (b[i] - p.a[i]) / (e ? e[i] : 1)); return { k: 0.03, ...p, b, rb: p.rb ?? p.ra, d, l2: d[0] ** 2 + d[1] ** 2 + d[2] ** 2, me: e ? min(...e) : 1 }; };
/** `par: true` crea la pieza izquierda (…I, x > 0) y la derecha (…D). */
export function repartirPares(piezas) { return piezas.flatMap((p) => (!p.par ? [preparar(p)] : [1, -1].map((s) => preparar({ ...p, a: [p.a[0] * s, p.a[1], p.a[2]], b: p.b && [p.b[0] * s, p.b[1], p.b[2]], hueso: p.central ? p.hueso : `${p.hueso}${s > 0 ? 'I' : 'D'}` })))); }
export function campoDe(P0) {
  return (x, y, z, P = P0) => { let d = 1e9; for (let i = 0; i < P.length; i += 1) { const p = P[i]; const q = dist(p, x, y, z); if (p.resta) { const h = max(p.k - abs(d + q), 0) / p.k; d = max(d, -q) + h * h * p.k * 0.25; } else if (q < d + p.k) { const h = max(p.k - abs(d - q), 0) / p.k; d = min(d, q) - h * h * p.k * 0.25; } } return d; };
}
/** Desde fuera hacia `o` por la dirección -v: dónde se toca la piel. */
export function tocar(F, o, v, lejos = 1) { let t = lejos; for (let i = 0; i < 90; i += 1) { const d = F(o[0] + v[0] * t, o[1] + v[1] * t, o[2] + v[2] * t); if (d < 1e-4) break; t -= max(d * 0.8, 1e-4); } return new THREE.Vector3(o[0] + v[0] * t, o[1] + v[1] * t, o[2] + v[2] * t); }

/**
 * Malla de una sola piel. zona(p, n, W) → { color, largo, peina: [x, y, z] }: W = peso de cada zona en ese punto.
 * Devuelve { P, N, C, F (pelo: peinado y largo), SI, SW, I } listos para añadir orejas y cerrar.
 */
export function esculpir(piezas, celda, huesos, zona, suaviza = 0.014) {
  const P0 = piezas; const F = campoDe(P0); const lo = [1e9, 1e9, 1e9]; const hi = [-1e9, -1e9, -1e9];
  for (const p of P0) if (!p.resta) for (const [q, r] of [[p.a, p.ra], [p.b, p.rb]]) for (let i = 0; i < 3; i += 1) { const m = r * (p.e ? p.e[i] : 1) + celda * 3; lo[i] = min(lo[i], q[i] - m); hi[i] = max(hi[i], q[i] + m); }
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / celda) + 1); const [nx, ny, nz] = n; const V = new Float32Array(nx * ny * nz); const B = 6; const diag = celda * B * 0.9; const cerca = new Map(); const llave = (i, j, k) => ((Math.floor(k / B) * 4096) + Math.floor(j / B)) * 4096 + Math.floor(i / B);
  // Por bloques: lejos de la piel basta con saber si es dentro o fuera.
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const cx = lo[0] + (bx + B / 2) * celda; const cy = lo[1] + (by + B / 2) * celda; const cz = lo[2] + (bz + B / 2) * celda; const m = F(cx, cy, cz); const salta = abs(m) > diag * 1.25; let L = P0;
    // En este bloque solo cuentan los volúmenes que alcanzan a tocarlo: ocho veces menos cuentas.
    if (!salta) { const q = P0.map((p) => dist(p, cx, cy, cz)); const d0 = min(...q.filter((_, i) => !P0[i].resta)); L = P0.filter((p, i) => (p.resta ? q[i] < diag * 2.4 + p.k : q[i] < d0 + diag * 2.4 + max(p.k, suaviza * 5.6))); cerca.set(llave(bx, by, bz), L); } const ex = min(nx, bx + B); const ey = min(ny, by + B); const ez = min(nz, bz + B);
    for (let k = bz; k < ez; k += 1) for (let j = by; j < ey; j += 1) for (let i = bx; i < ex; i += 1) V[(k * ny + j) * nx + i] = salta ? m : F(lo[0] + i * celda, lo[1] + j * celda, lo[2] + k * celda, L);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1); const P = []; const deBloque = []; const I = []; const paso = [1, nx, nx * ny]; const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k += 1) for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    const q = (k * ny + j) * nx + i; const v = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => V[q + (c & 1) + (c & 2 ? nx : 0) + (c & 4 ? nx * ny : 0)]); let s = 0; for (const u of v) if (u < 0) s += 1; if (!s || s === 8) continue;
    let x = 0; let y = 0; let z = 0; let c = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a & 2) + ((b & 2) - (a & 2)) * t) / 2; z += ((a & 4) + ((b & 4) - (a & 4)) * t) / 4; c += 1; }
    id[q] = P.length / 3; deBloque.push(cerca.get(llave(i, j, k)) || P0); P.push(lo[0] + (i + x / c) * celda, lo[1] + (j + y / c) * celda, lo[2] + (k + z / c) * celda);
  }
  for (let k = 1; k < nz - 1; k += 1) for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) { const q = (k * ny + j) * nx + i; for (let e = 0; e < 3; e += 1) { const d = V[q] < 0; if (d === V[q + paso[e]] < 0) continue; const u = paso[(e + 1) % 3]; const w = paso[(e + 2) % 3]; const a = id[q - u - w]; const b = id[q - w]; const c = id[q]; const f = id[q - u]; if (d) I.push(a, b, c, a, c, f); else I.push(a, c, b, a, f, c); } }
  const m = P.length / 3; const N = new Float32Array(m * 3); const C = new Float32Array(m * 3); const Pe = new Float32Array(m * 4); const SI = new Uint16Array(m * 4); const SW = new Float32Array(m * 4); const h = celda * 0.35; const nor = new THREE.Vector3(); const pt = new THREE.Vector3();
  for (let i = 0; i < m; i += 1) {
    const Q = deBloque[i]; const suma = Q.filter((p) => !p.resta); let x = P[i * 3]; let y = P[i * 3 + 1]; let z = P[i * 3 + 2];
    for (let r = 0; r < 3; r += 1) { const d = F(x, y, z, Q); nor.set(F(x + h, y, z, Q) - F(x - h, y, z, Q), F(x, y + h, z, Q) - F(x, y - h, z, Q), F(x, y, z + h, Q) - F(x, y, z - h, Q)); const l = nor.length() || 1; const g = l / (2 * h); nor.divideScalar(l); if (r < 2) { const a = lim(-d / max(0.4, g), -celda, celda); x += nor.x * a; y += nor.y * a; z += nor.z * a; } }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N.set([nor.x, nor.y, nor.z], i * 3);
    // Cada punto sigue a los huesos de los volúmenes que tiene más cerca.
    const d = suma.map((p) => dist(p, x, y, z)); const d0 = min(...d); const H = {}; const W = {}; const fl = [0, 0, 0]; let largo = 0; let t = 0;
    suma.forEach((p, k) => { const w = exp(-(d[k] - d0) / suaviza); if (w < 0.004) return; H[p.hueso] = (H[p.hueso] || 0) + w; W[p.zona] = (W[p.zona] || 0) + w; const f = p.flujo; fl[0] += f[0] * w; fl[1] += f[1] * w; fl[2] += f[2] * w; largo += p.largo * w; t += w; });
    for (const k in W) W[k] /= t; const top = Object.entries(H).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = top.reduce((a, b) => a + b[1], 0); top.forEach(([b, w], k) => { SI[i * 4 + k] = huesos[b]; SW[i * 4 + k] = w / s; });
    const q = zona(pt.set(x, y, z), nor, W, { flujo: fl, largo: largo / t }); const pe = q.peina; const dn = pe[0] * nor.x + pe[1] * nor.y + pe[2] * nor.z; const tx = pe[0] - nor.x * dn; const ty = pe[1] - nor.y * dn; const tz = pe[2] - nor.z * dn; const l = sqrt(tx * tx + ty * ty + tz * tz) || 1; const f = (q.acuesta ?? 0.75) * lim(l * 1.6) / l;
    C.set([q.color.r, q.color.g, q.color.b], i * 3); Pe.set([tx * f, ty * f, tz * f, max(0, q.largo)], i * 4);
  }
  return { P, N: [...N], C: [...C], F: [...Pe], SI: [...SI], SW: [...SW], I, campo: F };
}

/** Añade a la piel una lámina de dos caras (oreja): sigue `eje` (3+ puntos), mira hacia `frente` y se ahueca. */
export function anadirOreja(M, { eje, frente, ancho, perfil, hueco = 0.4, grueso = 0.006, hueso, dentro, fuera, largoDentro = 0.006, largoFuera = 0.012, nu = 10, nv = 16 }) {
  const cv = new THREE.CatmullRomCurve3(eje.map((p) => new THREE.Vector3(...p))); const f0 = new THREE.Vector3(...frente).normalize(); const b0 = M.P.length / 3;
  for (const cara of [1, -1]) for (let j = 0; j <= nv; j += 1) {
    const v = j / nv; const p = cv.getPoint(v); const t = cv.getTangent(v); const n = f0.clone().addScaledVector(t, -f0.dot(t)).normalize(); const l = t.clone().cross(n); const w = max(0.0006, perfil(v) * ancho);
    for (let i = 0; i <= nu; i += 1) { const u = (i / nu) * 2 - 1; const g = grueso * (1 - abs(u) ** 4) * (1 - v ** 5) * cara * 0.5; const q = p.clone().addScaledVector(l, u * w).addScaledVector(n, (u * u - 0.5) * hueco * w * 1.0 + g); const m = n.clone().multiplyScalar(cara).addScaledVector(l, -u * hueco * 1.5 * cara + (abs(u) > 0.9 ? u * 0.6 : 0)).normalize(); const c = cara > 0 ? dentro : fuera; const borde = max(lim((abs(u) - 0.55) / 0.4) * 0.8, hueco < 0.2 ? lim((v - 0.62) / 0.2) : 0); const k = cara > 0 ? c.clone().lerp(fuera, borde) : c; const lg = cara > 0 ? largoDentro + (largoFuera - largoDentro) * borde : largoFuera; const pe = t.clone().multiplyScalar(0.7).addScaledVector(l, u * (cara > 0 ? -0.25 : 0.3)); pe.addScaledVector(m, -pe.dot(m)); M.P.push(q.x, q.y, q.z); M.N.push(m.x, m.y, m.z); M.C.push(k.r, k.g, k.b); M.F.push(pe.x, pe.y, pe.z, lg * lim(0.35 + v * 3)); M.SI.push(hueso, 0, 0, 0); M.SW.push(1, 0, 0, 0); }
  }
  const W = nu + 1; const cose = (o, inv) => { for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = o + j * W + i; const q = [a, a + 1, a + W, a + W, a + 1, a + W + 1]; M.I.push(...(inv ? [q[0], q[2], q[1], q[3], q[5], q[4]] : q)); } }; const p = (k) => new THREE.Vector3(M.P[k * 3], M.P[k * 3 + 1], M.P[k * 3 + 2]); const c = b0 + 3 * W + 4; const cara = p(c + 1).sub(p(c)).cross(p(c + W).sub(p(c))).dot(new THREE.Vector3(M.N[c * 3], M.N[c * 3 + 1], M.N[c * 3 + 2])) < 0; cose(b0, cara); cose(b0 + W * (nv + 1), !cara);
}
export function cerrarPiel(M) { const g = new THREE.BufferGeometry(); g.setIndex(new THREE.Uint32BufferAttribute(M.I, 1)); g.setAttribute('position', new THREE.Float32BufferAttribute(M.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(M.C, 3)); g.setAttribute('aPelo', new THREE.Float32BufferAttribute(M.F, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(M.SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(M.SW, 4)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
