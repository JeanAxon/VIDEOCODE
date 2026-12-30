// Trajes de baño de adultos sobre un cuerpo de piel continua: entero o dos piezas deportivo (mujer) y bermuda (hombre).
// La prenda se pinta por su sitio en el cuerpo de pie (aRep): sigue cualquier pose, con filo limpio a cualquier distancia. Los niños no pasan por aquí: camiseta de agua y bermuda (persona.js).
import * as THREE from 'three';
import { distCadena } from '../piezas3d/malla.js';
import { V3, mez, suave, malla, crearTubo } from './malla.js';

/** Sin ropa que la separe, la piel va más adentro que la tela, y el torso baja redondeado hasta unirse a las piernas. */
export function cuerpoAlAire(F) {
  const H = F.sexo === 'hombre'; const alto = F.torso.filter(([, y]) => y >= 0.04).map(([x, y]) => [x * (y < 0.72 * F.cuello ? 0.95 : 1), y]); const w = Math.min(alto[0][0], F.cadera * 1.05 + F.rMuslo[0] * 1.06 + 0.016); for (const q of alto) if (q[1] < 0.16) q[0] = Math.min(q[0], w + q[1] * 0.10);
  F.torso = [[0, -0.112], [w * 0.36, -0.106], [w * 0.68, -0.080], [w * (H ? 0.90 : 0.93), -0.020], ...alto]; F.alAire = true;
}

const PRENDA = `uniform float uTipo; uniform float uC; uniform float uA;
float prenda(vec3 p) {
  if (uTipo < 0.5) return -1.0; float ax = abs(p.x) / uA; float y = p.y / uC * 0.80; float atras = step(p.z, 0.0);
  float escote = max(ax - 0.100, (mix(0.585, 0.560, atras) + 0.24 * pow(ax / 0.100, 3.0) - y) * 0.75);
  float sisa = mix(0.42, 0.160, smoothstep(0.45, 0.63, y)) - ax; float pierna = (y - mix(-0.128 + 0.40 * ax, -0.140 + 0.26 * ax, atras)) * 0.9; float arriba = min(escote, sisa);
  return uTipo < 1.5 ? min(arriba, pierna) : max(min(arriba, y - 0.430), min(pierna, 0.185 - y)); }`;
const CUERPO = `uniform vec3 uTela; uniform vec3 uRibete; uniform float uMusculo; varying vec3 vRep; float vPrenda;
float raya(float d, float a) { return exp(-(d * d) / (a * a)); }
float hueco(vec3 p) { // sombra pintada: ombligo, vientre, pecho, clavículas y espalda
  float ax = abs(p.x) / uA; float y = p.y / uC * 0.80; float s = 0.0; float del = smoothstep(0.02, 0.07, p.z); float det = smoothstep(0.02, 0.07, -p.z);
  s += del * 0.75 * raya(length(vec2(p.x, (y - 0.170) * 0.75)), 0.0085);
  s += del * (0.10 + 0.30 * uMusculo) * raya(ax, 0.007) * smoothstep(0.19, 0.24, y) * (1.0 - smoothstep(0.42, 0.52, y));
  float cuadro = raya(y - 0.265, 0.007) + raya(y - 0.330, 0.007) + raya(y - 0.395, 0.007); s += del * 0.42 * uMusculo * cuadro * smoothstep(0.004, 0.02, ax) * (1.0 - smoothstep(0.055, 0.095, ax));
  s += del * 0.40 * uMusculo * raya(ax - 0.105 - 0.10 * (y - 0.32), 0.012) * smoothstep(0.17, 0.25, y) * (1.0 - smoothstep(0.38, 0.45, y));
  float bajo = y - (0.478 + 0.55 * (ax - 0.09) * (ax - 0.09) * 6.0); s += del * 0.75 * uMusculo * raya(bajo, bajo > 0.0 ? 0.024 : 0.008) * smoothstep(0.012, 0.05, ax) * (1.0 - smoothstep(0.15, 0.20, ax));
  s += del * 0.17 * raya(y - (0.700 + 0.10 * ax), 0.009) * smoothstep(0.03, 0.05, ax) * (1.0 - smoothstep(0.12, 0.17, ax));
  s += det * (0.22 + 0.25 * uMusculo) * raya(p.x, 0.012) * smoothstep(0.02, 0.10, y) * (1.0 - smoothstep(0.56, 0.68, y));
  s += det * (0.10 + 0.25 * uMusculo) * raya(ax - 0.070 - 0.22 * (0.60 - y), 0.014) * smoothstep(0.44, 0.50, y) * (1.0 - smoothstep(0.58, 0.64, y)); return clamp(s, 0.0, 0.85); }`;
const REP = (s, extra) => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aRep; varying vec3 vRep;\n${extra[0]}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvRep = aRep;\n${extra[1]}`); };

/** Piel del torso y las piernas con la prenda ajustada encima. tipo: entero, dos o bermuda (la bermuda va aparte, holgada). */
export function pielDeBano(piel, F, tipo, c = {}) {
  const m = piel.clone(); const tela = new THREE.Color(c.ropa || '#c2334d'); const u = { uTipo: { value: { entero: 1, dos: 2 }[tipo] || 0 }, uC: { value: F.cuello }, uA: { value: F.hombro[0] / 0.225 }, uMusculo: { value: F.musculo * (1 - 0.9 * Math.min(1, F.barriga || 0)) }, uTela: { value: tela }, uRibete: { value: new THREE.Color(c.adorno || '#f4efe4') } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); REP(s, [PRENDA, 'transformed += normal * 0.0045 * smoothstep(0.0, 0.008, prenda(aRep));']);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${PRENDA}\n${CUERPO}`).replace('#include <color_fragment>', `#include <color_fragment>
    { float d = prenda(vRep); float w = fwidth(d) + 1e-5; vPrenda = smoothstep(-w, w, d); float h = hueco(vRep) * (1.0 - vPrenda); h = max(h, 0.30 * (1.0 - vPrenda) * smoothstep(-0.012, 0.0, d)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.42, 0.38), h);
      vec3 q = mix(uRibete, uTela, smoothstep(0.011 - w, 0.011 + w, d)); q *= 1.0 - 0.28 * exp(-pow((d - 0.0125) / (0.0016 + w), 2.0)); diffuseColor.rgb = mix(diffuseColor.rgb, q, vPrenda); }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.78, vPrenda);');
  }; m.customProgramCacheKey = () => 'piel_de_bano'; return m;
}
/** Bermuda: la misma malla del cuerpo, separada de la piel y más suelta hacia abajo. */
function telaBermuda(F, c) {
  const color = c.pantalon || c.ropa || '#1f6f9c'; const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.86, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.4), side: THREE.DoubleSide }); const cad = F.cadera;
  const u = { uAdorno: { value: new THREE.Color(c.adorno || '#f4efe4') }, uCad: { value: cad }, uAlto: { value: 0.085 }, uBajo: { value: -F.pierna[0] * 0.62 } }; const V = 'uniform float uAlto; uniform float uBajo;';
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); REP(s, [V, 'transformed += normal * (0.009 + 0.026 * smoothstep(0.0, uBajo, aRep.y));']);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRep; uniform vec3 uAdorno; uniform float uCad; ${V}`).replace('#include <color_fragment>', `#include <color_fragment>
    { float y = vRep.y; if (y > uAlto || y < uBajo) discard; float w = fwidth(y) + 1e-5; float lx = abs(vRep.x) - uCad; float an = atan(vRep.z, lx);
      float pl = 0.0; for (int i = 0; i < 4; i++) { float k = float(i); pl += exp(-pow((an - (-1.9 + 1.25 * k) - 0.5 * y) / 0.10, 2.0)) * smoothstep(-0.05, uBajo, y) * 0.22; } diffuseColor.rgb *= 1.0 - pl;
      float banda = smoothstep(uAlto - 0.036 - w, uAlto - 0.036 + w, y); float lado = 1.0 - smoothstep(0.024 - fwidth(vRep.z), 0.024 + fwidth(vRep.z), abs(vRep.z)); lado *= step(0.03, lx); diffuseColor.rgb = mix(diffuseColor.rgb, uAdorno, max(lado * 0.95, 0.0)); diffuseColor.rgb *= 1.0 - banda * (0.10 + 0.10 * step(0.5, fract(atan(vRep.x, vRep.z) * 28.0)));
      diffuseColor.rgb *= 1.0 - 0.35 * exp(-pow((y - uBajo - 0.018) / (0.0018 + w), 2.0)) - 0.35 * exp(-pow((y - uAlto + 0.036) / (0.0016 + w), 2.0)); }`); };
  m.customProgramCacheKey = () => 'bermuda'; return m;
}

const PASO = 0.0105; const CORTE = 0.15; /* por encima, el torso de siempre */ const TRAMO = 0.44; // parte del muslo que hace esta malla
/** Superficie de una distancia dentro de una caja (redes de superficie), con cada vértice llevado a la piel exacta. */
function piel3d(d, [x0, y0, z0], [x1, y1, z1]) {
  const n = [x1 - x0, y1 - y0, z1 - z0].map((l) => Math.ceil(l / PASO) + 1); const [A, B] = [n[0], n[0] * n[1]]; const V = new Float32Array(B * n[2]); for (let k = 0; k < n[2]; k += 1) for (let j = 0; j < n[1]; j += 1) for (let i = 0; i < n[0]; i += 1) V[i + j * A + k * B] = d(x0 + i * PASO, y0 + j * PASO, z0 + k * PASO);
  const quien = new Int32Array(V.length).fill(-1); const pos = []; const ind = []; const ES = [0, 1, A, A + 1, B, B + 1, B + A, B + A + 1]; const AR = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k += 1) for (let j = 0; j < n[1] - 1; j += 1) for (let i = 0; i < n[0] - 1; i += 1) { const o = i + j * A + k * B; let c = 0; let x = 0; let y = 0; let z = 0; for (const [a, b] of AR) { const p = V[o + ES[a]]; const q = V[o + ES[b]]; if (p < 0 === q < 0) continue; const t = p / (p - q); x += mez(a & 1, b & 1, t); y += mez((a >> 1) & 1, (b >> 1) & 1, t); z += mez(a >> 2, b >> 2, t); c += 1; } if (!c) continue; quien[o] = pos.length / 3; pos.push(x0 + (i + x / c) * PASO, y0 + (j + y / c) * PASO, z0 + (k + z / c) * PASO); }
  const cara = (a, b, c, e, al) => { if (Math.min(a, b, c, e) < 0) return; if (al) ind.push(a, c, b, a, e, c); else ind.push(a, b, c, a, c, e); };
  for (let k = 1; k < n[2] - 1; k += 1) for (let j = 1; j < n[1] - 1; j += 1) for (let i = 1; i < n[0] - 1; i += 1) { const o = i + j * A + k * B; const s = V[o] < 0; if (s !== V[o + 1] < 0) cara(quien[o], quien[o - A], quien[o - A - B], quien[o - B], !s); if (s !== V[o + A] < 0) cara(quien[o], quien[o - B], quien[o - B - 1], quien[o - 1], !s); if (s !== V[o + B] < 0) cara(quien[o], quien[o - 1], quien[o - 1 - A], quien[o - A], !s); }
  const P = new Float32Array(pos); const N = new Float32Array(P.length); const e = 0.002; for (let q = 0; q < P.length; q += 3) for (let v = 0; v < 5; v += 1) { const [x, y, z] = [P[q], P[q + 1], P[q + 2]]; const gx = d(x + e, y, z) - d(x - e, y, z); const gy = d(x, y + e, z) - d(x, y - e, z); const gz = d(x, y, z + e) - d(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; N[q] = gx / l; N[q + 1] = gy / l; N[q + 2] = gz / l; if (v < 4) { const m = (d(x, y, z) * 2 * e) / l; const t = Math.max(-0.008, Math.min(0.008, m)); P[q] -= N[q] * t; P[q + 1] -= N[q + 1] * t; P[q + 2] -= N[q + 2] * t; } }
  return { P, N, ind };
}
/** Cadera y arranque de los muslos en una sola malla: se modela de pie una vez y luego se dobla con las piernas, sin junta en ninguna pose. */
function crearCadera(p, lat, sale) {
  const F = p.ficha; const H = F.hondo; const R = p.rTorso; const G = [0, 0, 0]; const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const ejes = p.piernas.map((m) => { const n = Math.ceil(m.entera.eje.length * 0.45); const u = (_, i) => i < n; return { p: m.entera.eje.filter(u).map((q) => q.clone()), r: m.entera.radios.filter(u) }; });
  const YB = 0.03; const RB = R(YB); const HB = 0.150; // por debajo de YB el tronco se cierra en un casquete: así la mezcla con los muslos no hace escalón
  const tronco = (x, y, z0) => { const z = z0 - sale(x, y, z0); if (y < YB) { const [a, b, c] = [x / RB, (y - YB) / HB, z / (RB * H)]; const k0 = Math.hypot(a, b, c); const k1 = Math.hypot(a / RB, b / HB, c / (RB * H)); return k1 < 1e-6 ? -RB * H : (k0 * (k0 - 1)) / k1; }
    const t = Math.max(0.03, R(y)); const a = x / t; const c = z / (t * H); const k0 = Math.hypot(a, c); const k1 = Math.hypot(a / t, c / (t * H)); return k1 < 1e-6 ? -t * H : (k0 * (k0 - 1)) / k1; };
  const dist = (x, y, z) => { const e = ejes[x < 0 ? 0 : 1]; const k = 0.006 + 0.080 * Math.exp(-(((y + 0.07) / 0.11) ** 2)); return une(tronco(x, y, z), distCadena(e.p, e.r, x, y, z, G), k); };
  const baja = -F.pierna[0] * TRAMO - 2 * PASO; const ancho = Math.max(R(0.05), R(0.0), F.cadera * 1.05 + F.rMuslo[0] * 1.1) + 0.05; const { P, N, ind } = piel3d(dist, [-ancho, baja, -0.32], [ancho, CORTE + 2.5 * PASO, 0.42]);
  const geo = new THREE.BufferGeometry(); geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(P.slice(), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N.slice(), 3)); geo.setAttribute('aRep', new THREE.BufferAttribute(P.slice(), 3)); const uv = new Float32Array((P.length / 3) * 2); for (let i = 0; i < uv.length; i += 2) { uv[i] = P[i * 1.5]; uv[i + 1] = P[i * 1.5 + 1]; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const o = malla(geo, lat.material); o.frustumCulled = false; o.userData.moldeado = geo.uuid; p.grupo.add(o);
  // peso de cada pierna: 0 sigue al tronco, 1 al muslo; la entrepierna se queda con el tronco
  const n = P.length / 3; const W = new Float32Array(n); const L = new Float32Array(n); for (let i = 0; i < n; i += 1) { const x = P[i * 3]; const y = P[i * 3 + 1]; W[i] = suave((0.050 - 0.100 * (1 - suave(Math.abs(x) / 0.09)) - y) / 0.15); const a = 0.0005 + 0.045 * suave((y + 0.165) / 0.05); L[i] = suave(0.5 + x / (2 * a)); }
  const base = (m) => { const { S, E, pol } = m.nudos; const d = E.clone().sub(S).normalize(); const g = pol.clone().addScaledVector(d, -pol.dot(d)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(g.clone().cross(d).normalize(), d, g.clone().cross(d).cross(d).normalize())); };
  const quieta = p.piernas.map((m) => base(m).invert()); const S0 = p.piernas.map((m) => m.nudos.S.clone()); const q = new THREE.Quaternion(); const v = V3(); const c = V3(); const u = V3(); const nn = V3();
  const seguir = () => {
    if (globalThis.RELOJ_TELA?.repaso != null) return; const Q = p.torso.quaternion; const giros = p.piernas.map((m, i) => base(m).multiply(quieta[i])); const sube = S0.map((s) => s.clone().applyQuaternion(Q)); const a = geo.attributes.position; const b = geo.attributes.normal;
    for (let i = 0; i < n; i += 1) { u.set(0, 0, 0); nn.set(0, 0, 0); for (let s = 0; s < 2; s += 1) { const k = s ? L[i] : 1 - L[i]; if (k < 0.001) continue; q.slerpQuaternions(Q, giros[s], W[i]); c.lerpVectors(sube[s], p.piernas[s].nudos.S, W[i]); u.addScaledVector(v.fromArray(P, i * 3).sub(S0[s]).applyQuaternion(q).add(c), k); nn.addScaledVector(v.fromArray(N, i * 3).applyQuaternion(q), k); } a.setXYZ(i, u.x, u.y, u.z); nn.normalize(); b.setXYZ(i, nn.x, nn.y, nn.z); }
    const giro = b.array.slice(); geo.computeVertexNormals(); for (let i = 0; i < n; i += 1) { const y = P[i * 3 + 1]; const k = suave((0.11 - y) / 0.05) * suave((y - baja - 0.03) / 0.05); v.fromBufferAttribute(b, i).multiplyScalar(k).add(nn.fromArray(giro, i * 3).multiplyScalar(1 - k)).normalize(); b.setXYZ(i, v.x, v.y, v.z); } a.needsUpdate = b.needsUpdate = true; geo.computeBoundingSphere();
  };
  return { malla: o, seguir };
}
/** Quita de una malla los triángulos que ya hace la cadera. */
const recortar = (geo, vale) => { const ix = geo.index.array; const r = []; for (let i = 0; i < ix.length; i += 3) if (vale(ix[i]) || vale(ix[i + 1]) || vale(ix[i + 2])) r.push(ix[i], ix[i + 1], ix[i + 2]); geo.setIndex(r); };

/** Termina el cuerpo: une la cadera, anota dónde cae la prenda y pone la bermuda. */
export function vestirBano(p, lat, tipo, c, sale) {
  p.posar(); const cadera = crearCadera(p, lat, sale); const posar = p.posar; p.posar = (o) => { posar(o); cadera.seguir(); return p; };
  const H = p.ficha.hondo; const piel = [lat, ...p.piernas.map((m) => m.entera)]; const cuerpo = [...piel, cadera.malla];
  { const a = lat.geometry.attributes.position; recortar(lat.geometry, (i) => a.getY(i) > CORTE); }
  for (const { entera } of p.piernas) { const a = entera.geometry.attributes.position; recortar(entera.geometry, (i) => a.getY(i) < -p.ficha.pierna[0] * TRAMO); }
  for (const o of piel) { const a = o.geometry.attributes.position; const r = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i += 1) r.set([a.getX(i), a.getY(i), a.getZ(i) * (o === lat ? H : 1)], i * 3); o.geometry.setAttribute('aRep', new THREE.BufferAttribute(r, 3)); }
  if (tipo !== 'bermuda') return p; const tela = telaBermuda(p.ficha, c);
  for (const o of cuerpo) { const b = malla(o.geometry, tela); b.castShadow = false; b.frustumCulled = false; b.userData.moldeado = o.geometry.uuid; /* comparte la malla del cuerpo: ya está moldeada */ o.add(b); }
  const cordon = new THREE.MeshPhysicalMaterial({ color: c.adorno || '#f4efe4', roughness: 0.9 }); const z = (y) => p.rTorso(y) * H + sale(0, y, 1) + 0.014; const y0 = 0.066;
  for (const s of [-1, 1]) { const t = crearTubo(cordon, { seg: 16, lados: 8 }).poner([V3(s * 0.004, y0, z(y0)), V3(s * 0.020, y0 - 0.022, z(y0) + 0.008), V3(s * 0.017, y0 - 0.060, z(0.02) + 0.006), V3(s * 0.021, y0 - 0.092, z(0.0) + 0.008)], [0.0036, 0.0036, 0.0036, 0.0042]); t.userData.moldeado = t.geometry.uuid; p.torso.add(t); }
  return p;
}
