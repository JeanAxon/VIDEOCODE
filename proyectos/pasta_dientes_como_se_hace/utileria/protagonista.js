// Protagonista de los 15 beats (sale de la muestra elegida). Cambia de traje con `vestir` y de barba con `afeitar`.
// Cavernícola: cabeza y manos de la librería; cuerpo, melena, barba, piel de animal y pierna de jabalí propios.
// Frente = +Z, izquierda del personaje = +X. La ropa es un grupo aparte (`ropa`): para otra época se cambia ese grupo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V3, aV3, lim, suave, mez, azar, mate, paño, pielSSS, malla, bola, crearTubo, tubo, lienzo, crearMano, crearCabeza } from '@libreria/piezas3d/index.js';
import { CARAS, CENTRO } from '@libreria/piezas3d/cabeza.js';
import { crearPelo, crearBarba, crearBigote } from './pelo_barba.js';
import { muñecaPara, conIndice, pellizcar, PINZA } from '@libreria/piezas3d/agarres.js';

CARAS.cavernicola = { ...CARAS.vecino, ceja: 0.056, puente: [0.038, 0.052], punta: 0.066, ala: 0.040, largo: -0.140, salto: 0.412, cejaG: 0.032, barba: 0.55, labio: 0.9 };

const unir = (lista, mat) => { const m = malla(mergeGeometries(lista.map((x) => { x.updateMatrix(); return x.geometry.clone().applyMatrix4(x.matrix); })), mat); m.frustumCulled = false; return m; };

/** Pierna de jabalí asada: el agarre está en el origen, la carne hacia +Y y la mordida mira a +Z. */
export const MORDIDA = V3(0, 0.335, 0.082);
export function crearPierna() {
  const g = new THREE.Group(); const hueso = mate('#f1e3c4', { roughness: 0.5 });
  g.add(tubo([[0, -0.085, 0], [0, 0.02, 0], [0, 0.16, 0]], [0.029, 0.023, 0.028], hueso, 20, 18), bola(0.034, hueso, 0.021, -0.095, 0, 1, 0.9, 0.95), bola(0.034, hueso, -0.021, -0.098, 0, 1, 0.9, 0.95));
  /* un solo hueso, por donde se agarra; arriba, corte de jamón: con hueso en las dos puntas parecía una maraca */
  const carne = (mordida) => {
    const q = new THREE.SphereGeometry(1, 180, 140); const p = q.attributes.position; const C = new Float32Array(p.count * 3); const a = new THREE.Color('#b5552b'); const b = new THREE.Color('#8f3d1c'); const grasa = new THREE.Color('#dc9460'); const claro = new THREE.Color('#e8ac7c'); const hondo = new THREE.Color('#b9583f'); const c = new THREE.Color(); const tostado = new THREE.Color('#6a2a12');
    const huecos = [[0, 0.340, 0.118, 0.076], [0.058, 0.306, 0.100, 0.046], [-0.054, 0.300, 0.102, 0.050], [0.030, 0.396, 0.094, 0.044], [-0.034, 0.388, 0.096, 0.040]]; const dentroDe = (v) => huecos.some(([x, yy, z, r]) => Math.hypot(v.x - x, v.y - yy, v.z - z) < r);
    for (let i = 0; i < p.count; i += 1) {
      const y = p.getY(i); const k = mez(0.50, 1.16, suave((y + 1) / 1.45)); const v = V3(p.getX(i) * 0.114 * k - 0.030 * suave((y + 0.6) / 1.2) * (1 - 0.5 * suave(y)), 0.262 + y * 0.165, p.getZ(i) * 0.100 * k);
      /* corte: todo lo que pasa del plano se aplasta sobre él; hueso, carne y borde tostado en anillos */ const nx = 0.36; const ny = 0.86; const nz = 0.36; const cx = -0.022; const sobra = (v.x - cx) * nx + (v.y - 0.388) * ny + v.z * nz; const cortado = sobra > 0; if (cortado) { const den = (v.x - cx) * nx + (v.y - 0.262) * ny + v.z * nz; const s = ((0.388 - 0.262) * ny) / den; v.set(cx + (v.x - cx) * s, 0.262 + (v.y - 0.262) * s, v.z * s); }
      c.copy(a).lerp(b, 0.85 * suave((0.10 - p.getX(i) * 0.5 - y) / 0.25) * 0.8); { /* tostado irregular y fibras cortadas: de un solo tono parecía plástico */ const an = Math.atan2(p.getX(i), p.getZ(i)); const q1 = Math.sin(an * 3 + y * 4.1 + 1) * Math.sin(y * 7.3 - an * 2 + 0.6); c.lerp(tostado, 0.42 * suave((q1 - 0.28) / 0.22)); const fibra = Math.sin(an * 17 + 1.6 * Math.sin(y * 5 + an * 2)); const corte = Math.sin(y * 13 + Math.floor((an + 3.2) * 2.7) * 2.3); c.lerp(tostado, 0.40 * suave((fibra - 0.72) / 0.2) * suave((corte - 0.15) / 0.3)); } c.lerp(grasa, suave((-0.80 - y + 0.05 * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 5)) / 0.03));
      if (cortado) { const d = Math.hypot(v.x - cx, (v.y - 0.388) * 0.5, v.z); c.copy(new THREE.Color(d < 0.019 ? '#f6ead0' : d < 0.025 ? '#b9583f' : sobra > 0.006 ? '#dd8a68' : '#f0c79a')); }
      if (mordida && dentroDe(v)) { /* borde exacto: con pasos sueltos parecía pelo */ const eje = V3(0, mez(0.262, v.y, 0.75), 0); const v0 = v.clone(); let lo = 0; let hi = 1; for (let n = 1; n <= 40; n += 1) if (!dentroDe(v0.clone().lerp(eje, n / 40))) { hi = n / 40; lo = (n - 1) / 40; break; } for (let n = 0; n < 12; n += 1) { const w = (lo + hi) / 2; if (dentroDe(v0.clone().lerp(eje, w))) lo = w; else hi = w; } v.lerp(eje, hi); c.copy(claro).lerp(hondo, suave((v.distanceTo(v0) - 0.009) / 0.005)); }
      p.setXYZ(i, v.x, v.y, v.z); C.set([c.r, c.g, c.b], i * 3);
    }
    q.setAttribute('color', new THREE.BufferAttribute(C, 3)); q.computeVertexNormals(); const m = malla(q, mate('#ffffff', { vertexColors: true, roughness: 0.6 })); g.add(m); return m;
  };
  const entera = carne(false); const comida = carne(true); g.mordida = (si) => { entera.visible = !si; comida.visible = si; }; g.mordida(false); return g;
}

const manchas = () => { const t = lienzo(512, 512, (g) => { g.fillStyle = '#c98a45'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i += 1) { const x = 512 * azar(i + 5); const y = 512 * azar(i + 71); const r = 15 + 17 * azar(i + 31); g.fillStyle = '#5b3217'; for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.7, azar(i) * 3, 0, 7); g.fill(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.4, 2); return t; };

/** Orilla de piel deshilachada: una sola tira continua con mechones desiguales en punta. largo: del mechón mayor; sale: cuánto se separa del traje. */
function crearFleco(color, sem, largo, sale) {
  const M = []; let suma = 0; for (let i = 0; i < 38; i += 1) { const w = 0.45 + 1.1 * azar(sem + i * 3); M.push({ a: suma, w, l: 0.35 + 0.65 * azar(sem + i * 7 + 1), punta: 0.25 + 0.5 * azar(sem + i * 5 + 2), ladea: 0.10 * (azar(sem + i * 11 + 3) - 0.5) }); suma += w; }
  const NC = 912; const F = [[0.004, -0.024, 0], [0.011, -0.008, 0], [0.011, 0.001, 0], [0.005, 0.0035, 0.08], [0.001, 0.004, 0.45], [-0.002, 0.005, 1]]; const P = []; const I = [];
  for (let c = 0; c <= NC; c += 1) {
    const u = ((c % NC) / NC) * suma; let i = 0; while (i < M.length - 1 && u >= M[i + 1].a) i += 1; const q = M[i]; const v = (u - q.a) / q.w; const k = (v < q.punta ? v / q.punta : (1 - v) / (1 - q.punta)) ** 1.35; const l = largo * q.l * k; const an = ((c % NC) / NC) * Math.PI * 2;
    for (const [dy, dr, b] of F) { const a = an + q.ladea * k * b * b; const r = 0.2055 + sale + dr; P.push(Math.sin(a) * r, 0.383 + 0.013 * Math.sin(a) + dy - l * b, Math.cos(a) * r); }
  }
  const n = F.length; for (let c = 0; c < NC; c += 1) for (let j = 0; j < n - 1; j += 1) { const a = c * n + j; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = malla(g, mate(color, { roughness: 0.95, side: THREE.DoubleSide })); m.frustumCulled = false; return m;
}
/** Tirante: tira de piel plana que nace dentro del traje, sube pegada al pecho, cruza el hombro y baja por la espalda. */
function crearTirante(mat) {
  const E = [[0.110, 0.325, 0.142, 0.25, 0.1, 1], [0.122, 0.385, 0.139, 0.3, 0.35, 0.9], [0.136, 0.432, 0.116, 0.3, 0.6, 0.75], [0.147, 0.474, 0.085, 0.2, 0.75, 0.65], [0.155, 0.512, 0.036, 0.15, 0.95, 0.3], [0.157, 0.522, -0.015, 0.15, 1, -0.1], [0.151, 0.500, -0.070, 0.1, 0.8, -0.6], [0.134, 0.430, -0.118, 0.2, 0.4, -0.9], [0.110, 0.325, -0.142, 0.2, 0.1, -1]];
  const C = new THREE.CatmullRomCurve3(E.map((e) => V3(e[0], e[1], e[2]))); const NL = 64; const NS = 24; const P = []; const U = []; const I = []; let s = 0; let antes = null;
  for (let i = 0; i <= NL; i += 1) {
    const t = i / NL; const p = C.getPoint(t); const T = C.getTangent(t); const f = t * (E.length - 1); const j = Math.min(E.length - 2, Math.floor(f)); const n = V3(...E[j].slice(3)).normalize().lerp(V3(...E[j + 1].slice(3)).normalize(), f - j); n.addScaledVector(T, -n.dot(T)).normalize(); const L = T.clone().cross(n).normalize(); if (antes) s += p.distanceTo(antes); antes = p;
    for (let k = 0; k <= NS; k += 1) { const a = (k / NS) * Math.PI * 2; const c = Math.cos(a); const w = 0.050 + 0.0035 * Math.sin(i * 0.9 + (c > 0 ? 0 : 2)) + 0.0025 * Math.sin(i * 2.1 + (c > 0 ? 1 : 4)); const x = Math.sign(c) * Math.abs(c) ** 0.7 * w; const h = 0.0085 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6 + 0.003 - 0.014 * (x / 0.05) ** 2; const q = p.clone().addScaledVector(L, x).addScaledVector(n, h); P.push(q.x, q.y, q.z); U.push(s / 0.63 + 0.13, x / 0.90 + 0.31); }
  }
  for (let i = 0; i < NL; i += 1) for (let k = 0; k < NS; k += 1) { const a = i * (NS + 1) + k; const b = a + NS + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  /* que las caras miren hacia fuera */ const v = g.attributes.normal; const m0 = 32 * (NS + 1) + 6; if (v.getY(m0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); } const m = malla(g, mat); m.frustumCulled = false; return m;
}

export function crearProtagonista({ escalaCabeza = 0.46, piel = '#c98058', pelo = '#3a2116', mano = 1.3, cara = 'cavernicola' } = {}) {
  const raiz = new THREE.Group(); const g = new THREE.Group(); raiz.add(g);
  const mP = pielSSS(piel); const mPelo = mate(pelo, { roughness: 0.78, vertexColors: true }); const mRopa = paño('#ffffff', { map: manchas() });
  const cintura = new THREE.Group(); cintura.position.set(0, 0.55, 0); g.add(cintura);
  /* tronco */
  const tronco = new THREE.Group(); tronco.scale.set(1.18, 1, 0.84); cintura.add(tronco);
  tronco.add(tubo([[0, -0.06, 0], [0, 0.12, 0.012], [0, 0.32, 0], [0, 0.46, -0.01], [0, 0.545, -0.01]], [0.165, 0.182, 0.200, 0.150, 0.075], mP, 40, 40));
  cintura.add(tubo([[0, 0.43, -0.012], [0, 0.56, -0.004], [0, 0.70, 0.015]], [0.140, 0.088, 0.078], mP, 14, 22));
  /* ropa: piel de animal de un solo tirante con el borde en picos */
  const ropa = new THREE.Group(); cintura.add(ropa); const r2 = new THREE.Group(); r2.scale.copy(tronco.scale); ropa.add(r2);
  r2.add(crearTubo(mRopa, { seg: 40, lados: 48, tapa: [0.1, 0.05] }).poner([[0, -0.085, 0], [0, -0.02, 0], [0, 0.045, 0.006], [0, 0.11, 0.012], [0, 0.20, 0.008], [0, 0.30, 0.002], [0, 0.378, 0]], [0.216, 0.200, 0.186, 0.206, 0.214, 0.213, 0.203], (u, d) => { const f = Math.atan2(d.x, d.z); return 0.007 * Math.sin(f * 11 + 1.2 * Math.sin(u * 9)) * Math.exp(-(((u - 0.32) / 0.22) ** 2)) + 0.005 * Math.sin(f * 5 + u * 13) * (1 - u); }));
  /* cuerda a la cintura: recoge la piel en pliegues, para que no parezca un barril */ { const cuerda = mate('#5a3a20'); for (const y of [0.038, 0.054]) { const q = malla(new THREE.TorusGeometry(0.190, 0.0085, 12, 72), cuerda, 0, y, 0.006); q.rotation.x = Math.PI / 2; r2.add(q); } ropa.add(bola(0.017, cuerda, 0.075, 0.046, 0.158, 1.2, 0.9, 0.8), tubo([[0.075, 0.046, 0.164], [0.088, 0.000, 0.176], [0.082, -0.048, 0.180]], [0.007, 0.0065, 0.009], cuerda, 14, 10), tubo([[0.072, 0.046, 0.164], [0.060, 0.006, 0.176], [0.064, -0.028, 0.180]], [0.007, 0.0065, 0.009], cuerda, 14, 10)); }
  /* tela por debajo del tronco: tumbado se le veía la piel entre las perneras */ r2.add(tubo([[0, -0.030, 0], [0, -0.066, 0]], [0.172, 0.172], mRopa, 10, 40));
  ropa.add(crearTirante(mRopa)); r2.add(crearFleco('#6b4420', 11, 0.080, 0.0030), crearFleco('#8f5f30', 47, 0.060, 0.0055));
  /* colmillo de jabalí colgado al cuello */
  const dije = mate('#f3e8cf', { roughness: 0.35 }); const collar = new THREE.Group(); cintura.add(collar); collar.add(tubo([[0, 0.566, -0.108], [0.062, 0.564, -0.086], [0.099, 0.556, -0.020], [0.10, 0.53, 0.06], [0.06, 0.46, 0.145], [0, 0.415, 0.178], [-0.06, 0.46, 0.145], [-0.10, 0.53, 0.06], [-0.099, 0.556, -0.020], [-0.062, 0.564, -0.086], [0, 0.566, -0.108]], [0.006, 0.006, 0.006], mate('#4a2c18'), 72, 8), tubo([[0, 0.418, 0.186], [0.008, 0.378, 0.196], [0.034, 0.350, 0.192]], [0.015, 0.012, 0.002], dije, 14, 12));
  /* piernas sentadas y pies descalzos */
  const piernas = [-1, 1].map((s) => { const m = crearTubo(mP, { seg: 34, lados: 22 }); const f = crearTubo(mRopa, { seg: 16, lados: 28, tapa: [0.3, 0.05] }); const pie = new THREE.Group(); pie.add(tubo([[0, 0.055, -0.055], [0, 0.050, 0.03], [0, 0.034, 0.125]], [0.048, 0.050, 0.040], mP, 20, 18)); for (let i = 0; i < 5; i += 1) pie.add(bola(0.0235 - 0.0026 * i, mP, -s * (0.036 - i * 0.0185), 0.026, 0.166 - 0.006 * i * i * 0.6, 1, 0.95, 1.25)); g.add(m, f, pie); return { s, m, f, pie }; });
  /* cabeza */
  const cab = crearCabeza(cara, { piel, pelo, labio: '#a8543f', iris: {} }); const cabeza = new THREE.Group(); cabeza.scale.setScalar(escalaCabeza); cabeza.position.set(0, 0.60 + 0.42 * escalaCabeza, 0.035); cintura.add(cabeza); cabeza.add(cab.g);
  const pelos = crearPelo(cab, mPelo); const TIPOS = ['larga', 'recortada', 'corta']; const barba = new THREE.Group(); const bigote = new THREE.Group(); const barbas = {}; const bigotes = {};
  for (const k of TIPOS) { barbas[k] = crearBarba(cab, mPelo, k); bigotes[k] = crearBigote(cab, mPelo, k); barba.add(barbas[k]); bigote.add(bigotes[k]); } let puesta = 'larga';
  const afeitar = (cual) => { puesta = cual; for (const k of TIPOS) barbas[k].visible = bigotes[k].visible = k === cual; }; afeitar('larga');
  cabeza.add(pelos, barba, bigote);
  const mArr = mate(new THREE.Color(piel).multiplyScalar(0.42)); const arrugas = new THREE.Group(); for (const s of [-1, 1]) for (const v of [-1, 0, 1]) { const q = [0, 0.5, 1].map((u) => { const x = 0.222 + 0.034 * u; const y = 0.006 + v * (0.008 + 0.020 * u); return [s * x, y, cab.zCara(x, y) + 0.001]; }); arrugas.add(tubo(q, [0.0015, 0.0038, 0.001], mArr, 10, 6)); } arrugas.visible = false; cabeza.add(arrugas);
  /* brazos: 0 derecho (−X), 1 izquierdo (+X) */
  const brazos = [1, -1].map((lado) => { const m = crearTubo(mP, { seg: 34, lados: 22 }); const h = crearMano(mP, { lado, escala: mano, muneca: 0.037 }); g.add(m, h); return { lado, m, mano: h, pose: '' }; });
  const pierna = crearPierna(); g.add(pierna);
  const HOMBRO = [V3(-0.232, 0.435, -0.005), V3(0.232, 0.435, -0.005)]; const A1 = 0.285; const A2 = 0.270;

  const brazo = (i, en, dedos, palma, codo, pose, alza) => { const W = aV3(en);
    const b = brazos[i]; const S = HOMBRO[i].clone().add(V3(0, alza, 0)); cintura.updateMatrix(); S.applyMatrix4(cintura.matrix); const e = W.clone().sub(S); const d = Math.max(0.05, e.length()); const k = Math.max(1, d / (0.995 * (A1 + A2))); const a = A1 * k; const c = A2 * k; e.divideScalar(d); const x = (a * a - c * c + d * d) / (2 * d); const pol = aV3(codo); pol.addScaledVector(e, -pol.dot(e)).normalize(); const E = S.clone().addScaledVector(e, x).addScaledVector(pol, Math.sqrt(Math.max(0, a * a - x * x)));
    const S0 = S.clone().add(V3(i ? -0.05 : 0.05, -0.012, 0)); b.m.poner([S0, S, S.clone().lerp(E, 0.55), E, E.clone().lerp(W, 0.42), W], [0.066, 0.074, 0.062, 0.051, 0.054, 0.037]);
    if (b.pose !== pose) { b.mano.poner(pose); b.pose = pose; } b.mano.position.copy(W); b.mano.orientar(dedos, palma); b.mano.antebrazo(E.clone().sub(W).normalize().applyQuaternion(b.mano.quaternion.clone().invert()));
  };

  /** Mano libre. m.punta: a qué toca el dedo («indice») o los dos dedos («pinza»); m.cabeza: punto y direcciones van en la cabeza. */
  const mover = (i, m, alza, deCabeza, dirCab) => {
    const dir = (v) => (m.cabeza ? dirCab(v) : aV3(v).normalize()); const D = dir(m.dedos); const P = dir(m.palma); const lado = i ? -1 : 1; let W; let pose = m.pose;
    if (m.punta) { const q = m.cabeza ? deCabeza(m.punta) : aV3(m.punta); if (m.tipo === 'puño') { /* objeto alargado: sale por el lado del pulgar */ W = aV3(muñecaPara('botella', q, { dedos: D, palma: P, lado: i ? 'I' : 'D', escala: mano })); pose = pose || 'botella'; } else if (m.tipo === 'indice') { W = conIndice(q, D, P, { escala: mano, lado }); pose = pose || 'uno'; } else if (m.tipo === 'yemas') { /* pulgar e índice se tocan de verdad en el punto */ W = aV3(muñecaPara('llaves', q, { dedos: D, palma: P, lado: i ? 'I' : 'D', escala: mano })); pose = pose || 'pinza'; } else { W = aV3(pellizcar({ ficha: { mano }, grupo: { scale: { y: 1 } } }, i ? 1 : -1, q, { dedos: D, palma: P }).en); pose = pose || PINZA; } } else W = m.cabeza ? deCabeza(m.en) : aV3(m.en);
    brazo(i, W, D, P, m.codo || [i ? 0.9 : -0.9, -0.7, 0.1], pose || 'relajada', alza);
  };
  /* trajes: cada uno es { grupo (hijo de cintura), pernera (material de la tela del muslo, o null) } */
  const trajes = { piel: { grupo: ropa, pernera: mRopa } };
  const agregarTraje = (nombre, grupo, pernera = null) => { cintura.add(grupo); trajes[nombre] = { grupo, pernera }; };
  const vestir = (nombre) => { for (const [k, q] of Object.entries(trajes)) q.grupo.visible = k === nombre; const q = trajes[nombre].pernera; piernas.forEach(({ f }) => { f.visible = Boolean(q); if (q) f.material = q; }); };

  /**
   * o.patas [der, izq] { R rodilla, T tobillo, pie [rx,ry,rz] }; o.der / o.izq.libre: ver `mover`.
   * o.inclina [x,z], o.gira [x,y,z] de la cabeza, o.gesto (cabeza.js), o.alza hombros, o.pieAlza,
   * o.pierna { boca: 0..1, G, A, F, mordida }, o.izq { mejilla: 0..1, en, dedos, palma, pose, codo }
   */
  const posar = (o) => {
    cintura.rotation.set(o.inclina?.[0] || 0, 0, o.inclina?.[1] || 0); cabeza.rotation.set(...(o.gira || [0, 0, 0])); const x = cab.expresar(o.gesto || {}); arrugas.visible = Boolean(o.arrugas); barbas[puesta].abrir(x.abreBoca * (1 - x.arriba * 0.6) * 0.9, x.abreBoca * 0.22); bigote.position.set(0, x.boca * 0.004, 0.004); bigotes[puesta].montar(x); /* va por delante del labio de arriba, a cualquier abertura */
    raiz.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(); const deCabeza = (p) => cabeza.localToWorld(aV3(p)).applyMatrix4(inv); const dirCab = (v) => aV3(v).transformDirection(cabeza.matrixWorld).transformDirection(inv);
    piernas.forEach(({ s, m, f, pie }) => { const al = (o.pieAlza || 0) * (s > 0 ? 1 : 0.25); const H = V3(s * 0.105, 0.52, 0.03); const R = V3(s * 0.205, 0.555 + al * 0.35, 0.40); const T = V3(s * 0.215, 0.105 + al, 0.45 + al * 0.4); const pt = o.patas?.[s < 0 ? 0 : 1]; if (pt) { R.set(...pt.R); T.set(...pt.T); } m.poner([H, H.clone().lerp(R, 0.55), R, R.clone().lerp(T, 0.22), R.clone().lerp(T, 0.48).add(V3(0, 0, -0.012)), T, T.clone().add(V3(0, -0.05, 0.005))], [0.105, 0.095, 0.079, 0.059, 0.071, 0.042, 0.046]); f.poner([H.clone().add(V3(0, 0, -0.03)), H.clone().lerp(R, 0.4), H.clone().lerp(R, 0.72)], [0.120, 0.122, 0.112]); pie.position.copy(T).add(V3(0, -0.105, 0.0)); pie.rotation.set(...(pt?.pie || [-al * 1.4, s * 0.22, 0])); });
    /* pierna de jabalí y mano derecha */
    pierna.visible = Boolean(o.pierna); if (o.pierna) { const q = o.pierna; const kb = q.boca || 0; const A = aV3(q.A || [0.25, 0.9, 0.2]).lerp(dirCab([0.16, 0.85, 0.42]), kb).normalize(); const F = aV3(q.F || [0, 0, -1]).lerp(dirCab([0, 0, -1]), kb); F.addScaledVector(A, -F.dot(A)).normalize(); const Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A.clone().cross(F), A, F)); const cerca = deCabeza([0, -0.262, 0.305 + (q.lejos || 0)]).sub(MORDIDA.clone().applyQuaternion(Q)); const G = aV3(q.G).lerp(cerca, kb); pierna.position.copy(G); pierna.quaternion.copy(Q); pierna.mordida(Boolean(q.mordida));
    const P0 = aV3(q.P || [1, 0, -0.15]); const P = P0.clone().addScaledVector(A, -A.dot(P0)).normalize(); const Z = A.clone().cross(P.clone().negate()); brazo(0, muñecaPara('botella', G, { dedos: Z, palma: P, lado: 'D', escala: mano }), Z, P, q.codo || [-0.9, -0.8, -0.1], 'botella', o.alza || 0); }
    if (o.der) mover(0, o.der, o.alza || 0, deCabeza, dirCab);
    if (o.izq?.libre) { mover(1, o.izq.libre, o.alza || 0, deCabeza, dirCab); return x; }
    /* mano izquierda: descansa en la rodilla o aprieta la mejilla */
    const i = o.izq || {}; const km = i.mejilla || 0; const punto = aV3(i.punto || [0.262, -0.150, 0.110]); const dM = dirCab(i.dedosM || [-0.12, 0.96, -0.12]); const pM = dirCab(i.palmaM || [-0.94, 0, -0.30]); const WM = deCabeza(punto).addScaledVector(dM, -0.085 * mano).addScaledVector(pM, -0.026 * mano); const W0 = aV3(i.en || [0.225, 0.665, 0.285]); const W = W0.clone().lerp(WM, km); const viaje = Math.sin(Math.PI * km); W.x -= 0.03 * viaje; W.y += 0.06 * viaje; W.z += 0.10 * viaje; /* sube abierta y con la palma al frente: de punta, los dedos parecían un pie */
    brazo(1, W, aV3(i.dedos || [-0.05, -0.18, 1]).lerp(dM, km).add(V3(0.45, 1.1, -1.1).multiplyScalar(viaje)).normalize(), aV3(i.palma || [0, -1, -0.1]).lerp(pM, km).add(V3(-0.2, 0, 1.7).multiplyScalar(viaje)).normalize(), i.codo || [0.8, -0.8, 0.1], km > 0.85 ? (i.poseM || 'apoyada') : km > 0.12 ? 'relajada' : (i.pose || 'apoyada'), o.alza || 0); return x;
  };
  return { collar, barbas, afeitar, trajes, agregarTraje, vestir, piernas, mano, raiz, g, cintura, cabeza, cab, pelos, barba, bigote, arrugas, ropa, brazos, pierna, posar, enCabeza: (p) => { raiz.updateMatrixWorld(true); return cabeza.localToWorld(aV3(p)); } };
}

/** Pasa las piezas a color plano de tres tonos (el contorno lo pone el motor). */
export function aTinta(obj, toon, saltar = []) {
  const hechos = new Map(); obj.traverse((o) => { if (!o.isMesh || saltar.includes(o)) return; const m = o.material; if (!m.isMeshStandardMaterial) return; if (!hechos.has(m)) { const n = toon(m.color, m.map || null, { vertexColors: m.vertexColors, side: m.side }); if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) { n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; } hechos.set(m, n); } o.material = hechos.get(m); });
}

/** Subtítulo por palabra con letra gruesa y borde oscuro. */
export function crearSubtitulo(contenedor, palabras, { borde = '#2b1a10', activo = '#ffd23f', y = 900 } = {}) {
  const c = document.createElement('div'); c.style.cssText = `position:absolute;left:0;top:${y}px;width:720px;text-align:center;font:900 54px/1.1 "Archivo Black","Inter","Arial Black",sans-serif;color:#fff;-webkit-text-stroke:12px ${borde};paint-order:stroke fill;pointer-events:none;z-index:50;letter-spacing:-.5px`; contenedor.appendChild(c);
  const grupos = []; let g = []; palabras.forEach((p) => { g.push(p); if (g.map((x) => x.txt).join(' ').length > 11 || /[.,]$/.test(p.txt)) { grupos.push(g); g = []; } }); if (g.length) grupos.push(g); let antes = '';
  return (t) => { const q = grupos.filter((x) => x[0].t0 <= t + 0.02).pop() || grupos[0]; const html = q.map((p) => `<span style="color:${t >= p.t0 && t < p.t1 + 0.02 ? activo : '#fff'}">${p.txt.toUpperCase()}</span>`).join(' '); if (html !== antes) { c.innerHTML = html; antes = html; } };
}

