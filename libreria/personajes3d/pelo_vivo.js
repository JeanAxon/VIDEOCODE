// El pelo cede: una mano, una manga o lo que se sujeta (teléfono, peine, taza) lo aplasta o lo aparta en vez de atravesarlo. Para todos los peinados y personajes.
//   persona.peinar()        lo llaman solos posar() y mirar(); persona.peinar(objeto) añade lo que lleva en la mano (lo hace `toca`, en Flash y actuacion3d)
//   alOido(p, 'D', caja)    dónde van el teléfono y la mano para que apoye en la oreja, con la cabeza girada como esté
// Solo se calcula con algo cerca de la cabeza; el resto del tiempo no cuesta nada. Depende solo de la pose: cada fotograma sale igual en cualquier orden.
import * as THREE from 'three';
import { V3, lim, mez, suave } from './malla.js';

const NA = 144; const ARR = 36; const ABA = 76; const NF = ARR + ABA; const PASO = 0.0165; // mapa alrededor de la cabeza: por encima del centro, esfera; por debajo, cilindro
const MARGEN = 0.010; const FINO = 0.030; const MINIMO = 0.012; // aire entre el pelo y lo que lo aplasta; grueso que deja el teléfono; lo más delgado que puede quedar
const TAU = Math.PI * 2;

/** Celda y radio de un punto (medidas de la cabeza). Escribe en `s`: [columna, fila, radio]. */
function polar(O, x, y, z, s) { const dx = x - O.x; const dy = y - O.y; const dz = z - O.z; const h = Math.hypot(dx, dz); s[0] = ((Math.atan2(dx, dz) / TAU + 1) % 1) * NA; if (dy >= 0) { s[2] = Math.hypot(h, dy); s[1] = ABA + (Math.asin(lim(dy / (s[2] || 1))) / (Math.PI / 2)) * (ARR - 1); } else { s[2] = h; s[1] = ABA + dy / PASO; } return s; }
const leer = (M, c, f) => { const c0 = Math.floor(c); const f0 = Math.min(NF - 2, Math.max(0, Math.floor(f))); const u = c - c0; const v = lim(f - f0); const a = c0 % NA; const b = (c0 + 1) % NA; return mez(mez(M[f0 * NA + a], M[f0 * NA + b], u), mez(M[(f0 + 1) * NA + a], M[(f0 + 1) * NA + b], u), v); };
const COPIA = new Float32Array(NF * NA);
/** Extremo de cada celda con sus vecinas (max o min), o promedio. Solo entre las filas a y b. */
function vecinas(M, r, modo, a = 0, b = NF - 1) {
  for (let eje = 0; eje < 2; eje += 1) { COPIA.set(M); for (let f = a; f <= b; f += 1) for (let c = 0; c < NA; c += 1) {
    let x = modo ? COPIA[f * NA + c] : 0; for (let k = -r; k <= r; k += 1) { let q; if (eje) { const g = f + k; q = (g < 0 ? 0 : g >= NF ? NF - 1 : g) * NA + c; } else { const h = c + k; q = f * NA + (h < 0 ? h + NA : h >= NA ? h - NA : h); } const y = COPIA[q]; if (!modo) x += y; else if (modo > 0 ? y > x : y < x) x = y; } M[f * NA + c] = modo ? x : x / (2 * r + 1); } } return M;
}

const HECHOS = new WeakMap();
/** Lo que no cambia de un peinado: posiciones en reposo, piel de debajo (con las orejas) y hasta dónde llega el pelo. */
function datosDe(p) {
  const cab = p.cine; const g = cab.pelo; if (HECHOS.has(g)) return HECHOS.get(g); const O = cab.CENTRO; const s = [0, 0, 0]; const nuca = (p.ficha.rCuello || 0.15) / (p.ficha.esc || 1);
  const piso = new Float32Array(NF * NA); const N2 = 2; // la piel, en una de cada dos celdas
  const traza = (dx, dy, dz, y0) => { let t = 0.72; for (let i = 0; i < 80; i += 1) { const d = cab.sdf(O.x + dx * t, y0 + dy * t, O.z + dz * t); if (d < 1e-3) return t; t -= d * 0.92; if (t < nuca) break; } return nuca; };
  for (let f = 0; f < NF; f += N2) for (let c = 0; c < NA; c += N2) { const a = (c / NA) * TAU; const e = f >= ABA ? ((f - ABA) / (ARR - 1)) * Math.PI / 2 : 0; const r = traza(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e), f >= ABA ? O.y : O.y + (f - ABA) * PASO); for (let i = 0; i < N2; i += 1) for (let j = 0; j < N2; j += 1) if (f + i < NF) piso[(f + i) * NA + c + j] = r; }
  vecinas(piso, 1, 0); const v = V3(); const inv = new THREE.Matrix4();
  for (const o of cab.orejas || []) { o.updateWorldMatrix(true, true); inv.copy(g.matrixWorld).invert(); o.traverse((m) => { const a = m.geometry?.attributes.position; if (!a) return; const M = inv.clone().multiply(m.matrixWorld); for (let i = 0; i < a.count; i += 1) { v.fromBufferAttribute(a, i).applyMatrix4(M); polar(O, v.x, v.y, v.z, s); const q = Math.min(NF - 1, Math.max(0, Math.round(s[1]))) * NA + (Math.round(s[0]) % NA); piso[q] = Math.max(piso[q], s[2]); } }); }
  const piel = piso.slice(); for (let f = ABA - 1; f >= 0; f -= 1) for (let c = 0; c < NA; c += 1) piso[f * NA + c] = Math.max(piso[f * NA + c], piso[(f + 1) * NA + c] - 0.0035); // el pelo aplastado cae recto desde la mejilla: no se mete hacia el cuello
  const mallas = []; const lazos = []; for (const m of g.children) { if (!m.userData.pelo) { lazos.push({ m, en: m.position.clone() }); continue; } const a = m.geometry.attributes; const P0 = a.position.array.slice(); const L = new Float32Array(P0.length); for (let i = 0; i < P0.length; i += 3) { polar(O, P0[i], P0[i + 1], P0[i + 2], s); L[i] = s[0]; L[i + 1] = s[1]; L[i + 2] = s[2]; } mallas.push({ m, L, P0, N0: a.normal.array.slice(), mechones: m.userData.mechones || null }); }
  const D = { g, O, piso, piel, mallas, lazos, trenzas: mallas.some((q) => q.mechones?.some((k) => k[4])), tocado: false, firma: '', nuca }; HECHOS.set(g, D); return D;
}
/** Hasta dónde llega el pelo en cada dirección. Ls: [columna, fila, radio] de cada punto. */
function orilla(piso, Ls) { const H = piso.slice(); for (const L of Ls) for (let i = 0; i < L.length; i += 3) { if (L[i + 1] < -1) continue; const q = Math.min(NF - 1, Math.max(0, Math.round(L[i + 1]))) * NA + (Math.round(L[i]) % NA); if (L[i + 2] > H[q]) H[q] = L[i + 2]; } return vecinas(H, 1, 1); }

const PUNTOS = new WeakMap(); const tocable = (o) => { for (let k = o; k; k = k.parent) if (!k.visible) return false; return true; };
/** Puntos de la superficie de una malla, a menos de ~1 cm uno de otro, en sus propias medidas. */
function superficie(m, escala) {
  const G = m.geometry; const a = G.attributes.position; const viejo = PUNTOS.get(G); if (viejo && viejo.v === a.version && viejo.n === a.count) return viejo.l; const l = []; const I = G.index; const n = I ? I.count : a.count; const A = V3(); const B = V3(); const C = V3(); const paso = 0.010 / escala;
  if (n < 9000) for (let i = 0; i + 2 < n; i += 3) { const q = [0, 1, 2].map((k) => (I ? I.getX(i + k) : i + k)); A.fromBufferAttribute(a, q[0]); B.fromBufferAttribute(a, q[1]).sub(A); C.fromBufferAttribute(a, q[2]).sub(A); const k = Math.min(40, Math.ceil(Math.max(B.length(), C.length(), B.distanceTo(C)) / paso)); for (let u = 0; u <= k; u += 1) for (let w = 0; w <= k - u; w += 1) l.push(A.x + (B.x * u + C.x * w) / k, A.y + (B.y * u + C.y * w) / k, A.z + (B.z * u + C.z * w) / k); if (l.length > 90000) break; }
  else for (let i = 0; i < a.count; i += 1) l.push(a.getX(i), a.getY(i), a.getZ(i));
  PUNTOS.set(G, { v: a.version, n: a.count, l }); return l;
}

/** Superficie del antebrazo, del codo a la muñeca, con su manga. Con el codo muy doblado, el brazo no cuenta aquí. */
function antebrazo(p, m) {
  const F = p.ficha; const { E, W } = m.nudos; const eje = W.clone().sub(E); const u = V3(eje.y, -eje.x, 0); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize(); const w = eje.clone().normalize().cross(u); const l = []; const manga = !!m.puño; const a = manga ? (F.rManga?.[3] || F.rBrazo[2]) : F.rBrazo[2]; const b = F.rBrazo[3] * (manga ? 1.5 : 1);
  for (let i = 0; i <= 26; i += 1) { const t = mez(0.12, 1, i / 26); const r = mez(a, b, t); for (let j = 0; j < 20; j += 1) { const g = (j / 20) * TAU; const c = Math.cos(g) * r; const s = Math.sin(g) * r; l.push(E.x + eje.x * t + u.x * c + w.x * s, E.y + eje.y * t + u.y * c + w.y * s, E.z + eje.z * t + u.z * c + w.z * s); } } return l;
}
const ENTRA = 0.55;
/** Aparta los mechones que caen sobre un brazo levantado: cada uno pasa entero por delante o por detrás, según de dónde cuelga. */
function sobreElBrazo(p, D, inv, P) {
  const movidos = []; const L = p.ficha.brazo[0]; for (const m of p.brazos) {
    if (!m.nudos) continue; const alza = suave(lim(((m.nudos.E.y - m.nudos.S.y) / L + 0.80) / 0.45)); if (alza <= 0) continue; const k = inv.getMaxScaleOnAxis() * p.grupo.matrixWorld.getMaxScaleOnAxis();
    const S = m.nudos.S.clone().applyMatrix4(p.grupo.matrixWorld).applyMatrix4(inv); const E = m.nudos.E.clone().applyMatrix4(p.grupo.matrixWorld).applyMatrix4(inv); const R = (p.ficha.rManga?.[1] || p.ficha.rBrazo[0]) * k * 1.12 + MARGEN; const eje = E.clone().sub(S); const largo = eje.length(); eje.divideScalar(largo);
    const fr = V3(0, 0, 1).addScaledVector(eje, -eje.z); if (fr.lengthSq() < 0.05) fr.set(m.s, 0, 0).addScaledVector(eje, -eje.x * m.s); fr.normalize(); const al = eje.clone().cross(fr);
    D.mallas.forEach(({ P0, mechones }, n) => { if (!mechones) return; const Q = P[n]; for (const [ini, seg, LA, , trenza] of mechones) { if (trenza) continue;
      const pide = new Float32Array(seg + 1); let algo = false; let z = 0; let nz = 0; for (let i = Math.floor(seg * 0.4); i <= seg; i += 1) { z += P0[(ini + i * LA) * 3 + 2]; nz += 1; } const lado = z / nz >= -0.02 ? 1 : -1; /* fijo para cada mechón: si dependiera de la pose, saltaría de un lado a otro */
      for (let i = 0; i <= seg; i += 1) for (let j = 0; j < LA; j += 3) { const q = (ini + i * LA + j) * 3; const x = Q[q] - S.x; const y = Q[q + 1] - S.y; const w = Q[q + 2] - S.z; const t = x * eje.x + y * eje.y + w * eje.z; if (t < -R * 0.4 || t > largo + R) continue; const h = x * al.x + y * al.y + w * al.z; const pasa = Math.max(0, t - largo); const rr = R * R - h * h - pasa * pasa; if (rr <= 0) continue; const medio = Math.sqrt(rr); let falta = medio - lado * (x * fr.x + y * fr.y + w * fr.z); if (falta <= 0) continue; falta *= suave(lim(rr / (R * R) / ENTRA)) * suave(lim((2 * medio + 0.6 * R - falta) / (0.6 * R))) * suave(lim((t + R * 0.4) / (R * 0.5))); /* entra poco a poco: si no, el mechón daba un tirón al tocarlo el brazo */ if (falta > pide[i]) { pide[i] = falta; algo = true; } }
      if (!algo) continue; const SUBE = 13; const BAJA = 18; for (let i = 0; i <= seg; i += 1) { let d = 0; for (let j = Math.max(0, i - BAJA); j <= Math.min(seg, i + SUBE); j += 1) if (pide[j]) d = Math.max(d, pide[j] * suave(1 - Math.max(0, Math.abs(i - j) - 1) / (j > i ? SUBE : BAJA))); d *= lado * alza * suave(lim(i / (seg * 0.35))); if (d) for (let j = 0; j < LA; j += 1) { const q = (ini + i * LA + j) * 3; Q[q] += fr.x * d; Q[q + 1] += fr.y * d; Q[q + 2] += fr.z * d; } }
      movidos.push([n, ini, ini + (seg + 1) * LA]);
    } });
  } return movidos;
}

const VARAS = new WeakMap();
/** Un objeto pequeño como una cápsula a lo largo (medidas propias); null si es grande. */
function varaDe(o) {
  if (VARAS.has(o)) return VARAS.get(o); const b = new THREE.Box3(); const q = new THREE.Box3(); const I = o.matrixWorld.clone().invert(); o.traverse((m) => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); b.union(q.copy(m.geometry.boundingBox).applyMatrix4(M4.multiplyMatrices(I, m.matrixWorld))); });
  const t = b.getSize(V3()); const c = b.getCenter(V3()); const L = [t.x, t.y, t.z].map((x, i) => [x, i]).sort((x, y) => y[0] - x[0]); const r = (L[1][0] + L[2][0]) / 4; const eje = V3().setComponent(L[0][1], Math.max(0, L[0][0] / 2 - r)); const vara = L[0][0] > 0.4 ? null : { a: c.clone().sub(eje), b: c.clone().add(eje), r }; VARAS.set(o, vara); return vara;
}
const NUDO = (s) => V3(s * 0.385, -0.085, -0.045); // de donde cuelga cada trenza (pelo_cine.js)
/** Cuánto se nota el paso atrás de la trenza a esa altura: nada en el nudo, todo a partir de su primer tercio. */
const cede = (y) => suave(lim((NUDO(1).y + 0.03 - y) / 0.17));
/** Una trenza no se aplasta: cae por detrás de la mano, la manga y el codo. Devuelve cuánto va hacia atrás. */
function apartarTrenza(p, D, inv, s, cosas, cerca) {
  const G = p.grupo.matrixWorld; const k = inv.getMaxScaleOnAxis() * G.getMaxScaleOnAxis(); const w = (q) => q.clone().applyMatrix4(G).applyMatrix4(inv); const N = NUDO(s); const C = [];
  for (const m of p.brazos) if (m.nudos) { const { S, E, W } = m.nudos; const g = m.mano.interior; const e = V3().setFromMatrixScale(g.matrixWorld).y * inv.getMaxScaleOnAxis(); const M = p.ficha; C.push([w(S.clone().lerp(E, 0.12)), w(E), (M.rManga?.[1] || M.rBrazo[0]) * k], [w(E), w(W), (M.rManga?.[2] || M.rBrazo[1]) * k], [w(W), g.localToWorld(V3(0, 0, 0.15)).applyMatrix4(inv), 0.050 * e]); }
  for (const o of cosas) { const c = varaDe(o); if (c) C.push([o.localToWorld(c.a.clone()).applyMatrix4(inv), o.localToWorld(c.b.clone()).applyMatrix4(inv), c.r * o.matrixWorld.getMaxScaleOnAxis() * inv.getMaxScaleOnAxis()]); }
  const L = []; for (let i = 0; i <= 12; i += 1) { const u = i / 12; L.push(V3(s * (0.392 + 0.055 * Math.sin(u * 2.2)), -0.09 - 0.52 * u, -0.045 + 0.14 * u).sub(N)); } const q = V3(); const eje = V3();
  const ANTES = 0.20; const TOPE = 0.34; let a = 0; /* cuánto hay que echarla atrás para que pase por detrás de cada tramo. Crece poco a poco al acercarse el brazo: buscando el primer hueco libre, saltaba de un lado a otro en un fotograma */
  L.forEach((l, i) => { q.copy(l).add(N); const c = cede(q.y); if (c < 0.05) return; for (const [A, B, r] of C) { const R = r + 0.062 * Math.min(1, 0.35 + i * 0.25) + MARGEN; for (let j = 0; j <= 10; j += 1) { eje.copy(B).sub(A).multiplyScalar(j / 10).add(A); const d = Math.hypot(eje.x - q.x, eje.y - q.y); if (d >= R + ANTES) continue; const delante = q.z - eje.z; const falta = delante + Math.sqrt(Math.max(0, R * R - d * d)); if (falta <= 0) continue; const w = suave((R + ANTES - d) / ANTES) * suave((R + 0.10 - delante) / 0.10); a = Math.max(a, Math.min(TOPE, falta / Math.max(0.35, c)) * w); } } });
  return a * cerca;
}
const v = V3(); const M4 = new THREE.Matrix4(); const inv = new THREE.Matrix4();
/** Pone el pelo como le toca con las manos donde están. `cosas`: lo que sujeta. Devuelve cuántos puntos se movieron. */
export function cederPelo(p, cosas = []) {
  const g = p.cine?.pelo; if (!g?.visible || globalThis.RELOJ_TELA?.repaso != null) return 0;
  g.updateWorldMatrix(true, false); const E = g.matrixWorld.getMaxScaleOnAxis(); const O = v.copy(p.cine.CENTRO).applyMatrix4(g.matrixWorld).clone(); const cerca = 0.95 * E; // el pelo más largo, con holgura
  const manos = p.brazos.filter((m) => m.nudos && m.mano.getWorldPosition(v).distanceTo(O) < cerca); const alzado = p.brazos.some((m) => m.nudos && (m.nudos.E.y - m.nudos.S.y) / p.ficha.brazo[0] > -0.80);
  const caja = new THREE.Box3(); const sueltas = manos.length ? cosas.filter((o) => tocable(o) && !caja.setFromObject(o).isEmpty() && caja.distanceToPoint(O) < cerca) : [];
  const viejo = HECHOS.get(g); if (!manos.length && !alzado) { if (viejo?.tocado) restaurar(viejo); return 0; }
  const D = viejo || datosDe(p); inv.copy(g.matrixWorld).invert(); const firma = [...p.brazos.flatMap((m) => [...m.mano.matrixWorld.elements, ...m.nudos.E.toArray()]), ...sueltas.flatMap((o) => [o.id, ...o.matrixWorld.elements]), ...inv.elements].map((x) => x.toFixed(5)).join(); if (firma === D.firma) return D.movidos; restaurar(D); D.firma = firma; D.movidos = 0;
  const P = D.mallas.map((q) => q.P0.slice()); const brazo = alzado ? sobreElBrazo(p, D, inv, P) : []; let choca = false; let K = null; const llega = Math.max(...p.brazos.map((m) => (m.nudos ? Math.max(suave(lim(((m.nudos.E.y - m.nudos.S.y) / p.ficha.brazo[0] + 0.95) / 0.50)), suave(lim((cerca - m.mano.getWorldPosition(v).distanceTo(O)) / (0.15 * E)))) : 0))); const pasos = D.trenzas ? [-1, 1].map((l) => [l, apartarTrenza(p, D, inv, l, sueltas, llega)]) : []; const aparta = pasos.some(([, a]) => a);
  if (manos.length) { // lo que más se acerca a la cabeza en cada dirección
    const T = new Float32Array(NF * NA).fill(Infinity); const s = [0, 0, 0]; const pinta = (l, M, salto = 3) => { const e = M.elements; for (let i = 0; i < l.length; i += salto) { const x = l[i]; const y = l[i + 1]; const z = l[i + 2]; polar(D.O, e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], s); if (s[1] < -1) continue; const q = Math.min(NF - 1, Math.max(0, Math.round(s[1]))) * NA + (Math.round(s[0]) % NA); if (s[2] < T[q]) T[q] = s[2]; } };
    for (const m of manos) { const piel = m.mano.interior.children[0]; pinta(piel.geometry.attributes.position.array, M4.multiplyMatrices(inv, piel.matrixWorld), 6); if (m.puño?.visible) m.puño.traverse((o) => { if (o.isMesh) pinta(o.geometry.attributes.position.array, M4.multiplyMatrices(inv, o.matrixWorld)); });
      pinta(antebrazo(p, m), M4.multiplyMatrices(inv, p.grupo.matrixWorld)); }
    for (const o of sueltas) o.traverse((m) => { if (m.isMesh && tocable(m)) { m.updateWorldMatrix(true, false); pinta(superficie(m, m.matrixWorld.getMaxScaleOnAxis() || 1), M4.multiplyMatrices(inv, m.matrixWorld)); } });
    const Ls = D.mallas.map((q) => q.L); for (const [n, a, b] of brazo) { if (Ls[n] === D.mallas[n].L) Ls[n] = Ls[n].slice(); const L = Ls[n]; const Q = P[n]; for (let i = a * 3; i < b * 3; i += 3) { polar(D.O, Q[i], Q[i + 1], Q[i + 2], s); L[i] = s[0]; L[i + 1] = s[1]; L[i + 2] = s[2]; } } D.Ls = Ls;
    let f0 = NF; let f1 = -1; for (let i = 0; i < T.length; i += 1) if (T[i] < Infinity) { const f = (i / NA) | 0; if (f < f0) f0 = f; if (f > f1) f1 = f; } f0 = Math.max(0, f0 - 8); f1 = Math.min(NF - 1, f1 + 8);
    const H = brazo.length ? orilla(D.piso, Ls) : (D.H0 ??= orilla(D.piso, Ls)); vecinas(T, 2, -1, f0, f1); K = new Float32Array(NF * NA).fill(1); for (let i = 0; i < K.length; i += 1) if (T[i] - MARGEN < H[i]) { const f = D.piso[i]; const grueso = H[i] - f; if (grueso < 1e-3) continue; K[i] = lim(Math.max(T[i] - MARGEN - f, Math.min(MINIMO, grueso)) / grueso); if (K[i] < 0.999) choca = true; }
    if (choca) { vecinas(K, 2, -1, f0, f1); vecinas(K, 2, 0, f0, f1); vecinas(K, 1, 0, f0, f1); }
  }
  if (!choca && !brazo.length && !aparta) return 0; D.tocado = true; const s = [0, 0, 0]; const baja = (x, y, z, w) => { polar(D.O, x, y, z, s); if (s[1] < 0) return false; const k = leer(K, s[0], s[1]); if (k > 0.9995) return false; const f = leer(D.piso, s[0], s[1]); if (s[2] <= f) return false; const q = (f + (s[2] - f) * k) / s[2]; w[0] = D.O.x + (x - D.O.x) * q; w[1] = y >= D.O.y ? D.O.y + (y - D.O.y) * q : y; w[2] = D.O.z + (z - D.O.z) * q; return true; };
  const w = [0, 0, 0];
  const mueve = pasos.map(([l, a]) => { const N = NUDO(l); const va = choca && baja(N.x, N.y, N.z, w) ? V3(...w) : N; const d = va.clone().sub(N); return [l, (x) => { x.z -= a * cede(x.y); return x.add(d); }]; }); const deTrenza = (l) => mueve.find((q) => q[0] === l)[1];
  D.mallas.forEach(({ m, P0, mechones }, n) => {
    const Q = P[n]; const suelto = (mechones || []).filter((k) => k[4]); const desde = suelto.length ? new Set(suelto.flatMap(([a, seg, LA]) => Array.from({ length: (seg + 1) * LA }, (_, i) => a + i))) : null; for (const [a, seg, LA, , l] of suelto) { const f = deTrenza(l); for (let i = a * 3; i < (a + (seg + 1) * LA) * 3; i += 3) { f(v.set(Q[i], Q[i + 1], Q[i + 2])); Q[i] = v.x; Q[i + 1] = v.y; Q[i + 2] = v.z; } }
    if (choca) { const L = D.Ls[n]; const { O } = D; for (let i = 0; i < Q.length; i += 3) { if (L[i + 1] < 0 || desde?.has(i / 3)) continue; const k = leer(K, L[i], L[i + 1]); if (k > 0.9995) continue; const f = leer(D.piso, L[i], L[i + 1]); const r = L[i + 2]; if (r <= f) continue; const q = (f + (r - f) * k) / r; if (Q[i + 1] >= O.y) Q[i + 1] = O.y + (Q[i + 1] - O.y) * q; Q[i] = O.x + (Q[i] - O.x) * q; Q[i + 2] = O.z + (Q[i + 2] - O.z) * q; } }
    const G = m.geometry; G.attributes.position.array.set(Q); const I = G.index.array; const N = G.attributes.normal.array; const tramos = mechones ? mechones.map(([ini, seg, LA, i0]) => [ini, ini + (seg + 1) * LA, i0, i0 + seg * LA * 6]) : [[0, Q.length / 3, 0, I.length]]; let hubo = 0;
    for (const [a, b, i0, i1] of tramos) { let c = 0; for (let i = a * 3; i < b * 3; i += 3) if (Q[i] !== P0[i] || Q[i + 1] !== P0[i + 1] || Q[i + 2] !== P0[i + 2]) c += 1; if (!c) continue; hubo += c; orientar(Q, N, I, a, b, i0, i1); }
    if (hubo) { D.movidos += hubo; G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true; }
  });
  for (const { m, en } of D.lazos) if (m.userData.cuelga) { m.position.copy(deTrenza(m.userData.cuelga)(v.copy(en))); m.updateMatrixWorld(true); } else if (choca && baja(en.x, en.y, en.z, w)) { m.position.set(...w); m.updateMatrixWorld(true); }
  return D.movidos;
}
function restaurar(D) { D.firma = ''; if (!D.tocado) return; D.tocado = false; for (const { m, P0, N0 } of D.mallas) { const a = m.geometry.attributes; a.position.array.set(P0); a.normal.array.set(N0); a.position.needsUpdate = a.normal.needsUpdate = true; } for (const { m, en } of D.lazos) { m.position.copy(en); m.updateMatrixWorld(true); } }
/** Normales de un tramo de la malla (un mechón), sin rehacer las demás. */
function orientar(P, N, I, a, b, i0, i1) {
  N.fill(0, a * 3, b * 3); for (let i = i0; i < i1; i += 3) { const A = I[i] * 3; const B = I[i + 1] * 3; const C = I[i + 2] * 3; const ux = P[C] - P[B]; const uy = P[C + 1] - P[B + 1]; const uz = P[C + 2] - P[B + 2]; const wx = P[A] - P[B]; const wy = P[A + 1] - P[B + 1]; const wz = P[A + 2] - P[B + 2]; const x = uy * wz - uz * wy; const y = uz * wx - ux * wz; const z = ux * wy - uy * wx; for (const q of [A, B, C]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } }
  for (let i = a * 3; i < b * 3; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
}

/**
 * Teléfono en la oreja, con la cabeza ya puesta. caja: { ancho, alto, grueso } en metros. Devuelve { mano, centro, giro }: la mano para posar(), y centro y cuaternión (mundo) del aparato, de pie y con la pantalla en +z.
 * Apoya la pantalla en la oreja y sigue la mejilla hacia la boca; si el pelo la tapa, encima del pelo ya aplastado.
 */
export function alOido(p, lado, { ancho = 0.076, alto = 0.158, grueso = 0.009 } = {}) {
  const s = lado === 'I' ? 1 : -1; const cab = p.cine; const g = cab.g; g.updateWorldMatrix(true, false); const E = g.matrixWorld.getMaxScaleOnAxis(); const [an, al, gr] = [ancho / E, alto / E, grueso / E]; const q = [0, 0, 0]; const con = cab.pelo?.visible ? datosDe(p) : null; const O = cab.CENTRO; if (con) con.H ??= orilla(con.piel, con.mallas.map((m) => m.L));
  const oreja = V3(); { const b = new THREE.Box3(); const o = cab.orejas[s > 0 ? 1 : 0]; o.updateWorldMatrix(true, true); const M = g.matrixWorld.clone().invert(); o.traverse((m) => { const a = m.geometry?.attributes.position; if (a) for (let i = 0; i < a.count; i += 1) b.expandByPoint(v.fromBufferAttribute(a, i).applyMatrix4(M4.multiplyMatrices(M, m.matrixWorld))); }); b.getCenter(oreja); oreja.x = s > 0 ? b.max.x : b.min.x; }
  /** Cuánto le falta a un punto para quedar fuera de la piel o del pelo aplastado. */
  const dentro = (x) => { if (con) { polar(O, x.x, x.y, x.z, q); if (q[1] > 0) { const f = leer(con.piel, q[0], q[1]); return leer(con.H, q[0], q[1]) - f > 0.012 ? leer(con.piso, q[0], q[1]) + FINO + MARGEN - q[2] : f + 0.004 - q[2]; } } return Math.max(-cab.sdf(x.x, x.y, x.z), (0.8 - (x.clone().sub(oreja).setX(0).length() / 0.09)) > 0 ? s * (oreja.x - x.x) : -1); };
  const cae = V3(0, -Math.cos(0.62), Math.sin(0.62)); const mejilla = oreja.clone().addScaledVector(cae, al * 0.80); mejilla.x = s * 0.72; for (let i = 0; i < 90 && cab.sdf(mejilla.x, mejilla.y, mejilla.z) > 0.004; i += 1) mejilla.x -= s * 0.008; if (Math.abs(mejilla.x) < Math.abs(oreja.x) * 0.72) mejilla.x = oreja.x * 0.72;
  const Y = oreja.clone().sub(mejilla).normalize(); const Z = V3(-s, 0, 0).addScaledVector(Y, s * Y.x).normalize(); const X = Y.clone().cross(Z); // Z: la pantalla, hacia la cabeza
  const c = oreja.clone().addScaledVector(Y, -al * 0.30); let h = 0.30; const x = V3(); const libre = (k) => { for (let i = -2; i <= 2; i += 1) for (let j = -4; j <= 4; j += 1) if (dentro(x.copy(c).addScaledVector(X, (i / 4) * an).addScaledVector(Y, (j / 8) * al).addScaledVector(Z, -k)) > 0) return false; return true; }; while (h > -0.10 && libre(h - 0.004)) h -= 0.004;
  const centro = c.addScaledVector(Z, -(h + gr / 2)).applyMatrix4(g.matrixWorld); const W = g.getWorldQuaternion(new THREE.Quaternion()); const giro = W.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)));
  // la palma, contra la espalda del aparato; los dedos lo cruzan hacia delante y arriba, así la muñeca queda debajo y no doblada
  const adelante = X.clone().multiplyScalar(X.z > 0 ? 1 : -1); const dedos = adelante.multiplyScalar(Math.cos(AL_OIDO.sube)).addScaledVector(Y, Math.sin(AL_OIDO.sube)).applyQuaternion(W); const palma = Z.clone().applyQuaternion(W); const esc = p.ficha.mano * p.grupo.getWorldScale(V3()).y; const ez = dedos.clone(); const ey = palma.clone().negate(); const ex = ey.clone().cross(ez); const A = AL_OIDO.en;
  const en = centro.clone().addScaledVector(palma, -grueso / 2).addScaledVector(ex, -A[0] * -s * esc).addScaledVector(ey, -A[1] * esc).addScaledVector(ez, -A[2] * esc); const codo = V3(s * 0.75, -1, 0.10).applyQuaternion(p.grupo.getWorldQuaternion(new THREE.Quaternion()));
  return { mano: { en: en.toArray(), dedos: dedos.toArray(), palma: palma.toArray(), codo: codo.toArray(), pose: AL_OIDO.pose }, centro, giro };
}
/** sube: cuánto se inclinan los dedos hacia arriba (radianes); en: punto de la mano que toca la espalda del aparato. */
export const AL_OIDO = { sube: 0.673, en: [-0.009, -0.027, 0.111], pose: { d: [[-0.019, 0.18, 0.612, 0.05], [-0.015, 0.18, 0.612, 0], [-0.015, 0.18, 0.612, -0.04], [-0.012, 0.18, 0.612, -0.09]], p: [[0.637, -0.335, 0.216], [-0.065, -0.067, 0.718]] } }; // ajustada con la distancia real a la piel, de la mano de un niño a la de un hombre: ninguna yema entra en el aparato
