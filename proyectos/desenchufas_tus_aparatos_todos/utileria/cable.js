// Cables: `ruta` calcula por dónde va (cae, apoya en el piso y no lo atraviesa) y `crearCable` lo dibuja.
// La MISMA ruta se pasa al flujo de luz: `const r = ruta([...]); cable.poner(r); flujo.poner(r);` Va siempre del ENCHUFE al APARATO.
import * as THREE from 'three';
import { MAT, enMundo, dirMundo } from './materiales.js';

export const RADIO = { fino: 0.0013, normal: 0.0028 }; // cargador y televisor / decodificador, consola y aparatos grandes
const v = (q) => (q.isVector3 ? q : new THREE.Vector3(...q));

/** Puntos de paso (mundo) → ruta suave muestreada a pasos iguales. `suelo`: alto del piso; `pared`: z de la pared; radio: el del cable. */
export function ruta(puntos, { suelo = 0, pared = null, radio = RADIO.fino, n = 96 } = {}) {
  const c = new THREE.CatmullRomCurve3(puntos.map((q) => v(q).clone()), false, 'centripetal'); c.arcLengthDivisions = 240;
  const p = c.getSpacedPoints(n); const ty = suelo === null ? -1e9 : suelo + radio; const tz = pared === null ? -1e9 : pared + radio;
  for (const q of p) { if (q.y < ty) q.y = ty; if (q.z < tz) q.z = tz; }
  // Alisa los dobleces que deja el piso y vuelve a respetar piso y pared.
  for (let v2 = 0; v2 < 14; v2 += 1) for (let i = 1; i < n; i += 1) { const q = p[i]; q.x = q.x * 0.5 + (p[i - 1].x + p[i + 1].x) * 0.25; q.y = Math.max(ty, q.y * 0.5 + (p[i - 1].y + p[i + 1].y) * 0.25); q.z = Math.max(tz, q.z * 0.5 + (p[i - 1].z + p[i + 1].z) * 0.25); }
  let largo = 0; const s = [0]; for (let i = 1; i < p.length; i += 1) { largo += p[i].distanceTo(p[i - 1]); s.push(largo); }
  return { puntos: p, s, largo, suelo, en(k) { const f = Math.min(1, Math.max(0, k)) * n; const i = Math.min(n - 1, Math.floor(f)); return p[i].clone().lerp(p[i + 1], f - i); } };
}
/** Ruta normal entre dos anclas que miran hacia afuera por su +Z local: sale recta, cae, corre por el piso y sube. */
export function rutaEntre(desde, hasta, { suelo = 0, avance = 0.16, radio = RADIO.fino, onda = 0.05, medio = [], ...o } = {}) {
  const a = enMundo(desde); const b = enMundo(hasta); const da = dirMundo(desde, 0, 0, 1); const db = dirMundo(hasta, 0, 0, 1); const y = suelo + radio;
  const sale = (q, d) => { const alto = q.y - suelo; const e = Math.min(0.05, alto * 0.3 + 0.012); const u = q.clone().addScaledVector(d, e); u.y -= e * 0.35; const f = q.clone().addScaledVector(d, avance); f.y = y; return alto > 0.04 ? [q, u, f] : [q, new THREE.Vector3(q.x + d.x * 0.05, y, q.z + d.z * 0.05)]; };
  const A = sale(a, da); const B = sale(b, db).reverse(); const ia = A.at(-1); const ib = B[0];
  const m = medio.length ? medio.map(v) : [0.35, 0.68].map((k, i) => { const q = ia.clone().lerp(ib, k); q.z += (i ? -1 : 1) * onda; q.y = y; return q; });
  return ruta([...A, ...m, ...B], { suelo, radio, ...o });
}

/** Tubo sobre una ruta. uv.x = metros desde el enchufe. */
export function crearTuboRuta(mat, { lados = 12, sombra = true } = {}) {
  const geo = new THREE.BufferGeometry(); const m = new THREE.Mesh(geo, mat); m.castShadow = sombra; m.receiveShadow = sombra; m.frustumCulled = false; let N = 0; let P; let Q; let U;
  const T = new THREE.Vector3(); const A = new THREE.Vector3(); const B = new THREE.Vector3(); let antes = null; let rAntes = 0;
  m.poner = (r, radio) => {
    if (antes === r && rAntes === radio) return m; antes = r; rAntes = radio; const p = r.puntos; const w = lados + 1;
    if (N !== p.length) {
      N = p.length; P = new Float32Array(N * w * 3); Q = new Float32Array(N * w * 3); U = new Float32Array(N * w * 2); const ind = [];
      for (let i = 0; i < N - 1; i += 1) for (let j = 0; j < lados; j += 1) { const a = i * w + j; ind.push(a, a + 1, a + w, a + w, a + 1, a + w + 1); }
      geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    }
    A.set(0, 1, 0);
    for (let i = 0; i < N; i += 1) {
      T.copy(p[Math.min(N - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize(); if (!i && Math.abs(T.y) > 0.9) A.set(1, 0, 0);
      A.addScaledVector(T, -A.dot(T)).normalize(); B.crossVectors(T, A);
      for (let j = 0; j < w; j += 1) { const a = (j / lados) * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a); const k = (i * w + j); const x = A.x * c + B.x * s; const y = A.y * c + B.y * s; const z = A.z * c + B.z * s; Q.set([x, y, z], k * 3); P.set([p[i].x + x * radio, p[i].y + y * radio, p[i].z + z * radio], k * 3); U[k * 2] = r.s[i]; U[k * 2 + 1] = j / lados; }
    }
    for (const k of ['position', 'normal', 'uv']) geo.attributes[k].needsUpdate = true; return m;
  };
  return m;
}
export function crearCable({ color = 'claro', radio = RADIO.fino } = {}) {
  const m = crearTuboRuta(color === 'claro' ? MAT.cableClaro : MAT.cableOscuro); const poner = m.poner; m.radio = radio; m.poner = (r) => poner(r, radio); return m;
}
