// Personas del video sobre la misma base de la muestra elegida: cambia la ficha, no el cuerpo.
// Frente = +Z, izquierda del personaje = +X. Actúan de cintura para arriba: no caminan ni se sientan.
import { reloj } from './animar.js';
import * as THREE from 'three';
import { V3, aV3, mate, malla, crearTubo, tubo, mez, gauss, lim } from './malla.js';
import { crearMano } from './mano.js';

const PIEL_HIJO = '#d69a72';
export const FICHAS = {
  hijo: { piel: PIEL_HIJO, pelo: '#2a1a12', peinado: 'corto', barba: 0.42, ropa: '#c4552f', camiseta: '#f3e7d3' },
  papa: { piel: '#bd7d56', pelo: '#e4ded4', peinado: 'canas', barba: 0.2, colBarba: '#8d8078', bigote: true, lentes: true, ropa: '#1f6e5c', camiseta: '#fbf3e2', edad: 1 },
  papaJoven: { piel: '#c48660', pelo: '#2c1c14', peinado: 'canas', barba: 0.25, bigote: true, ropa: '#1f6e5c', camiseta: '#fbf3e2' },
  pareja: { mujer: true, piel: '#d9a27c', pelo: '#d8cfc6', peinado: 'recogido', ropa: '#7a3b5e', camiseta: '#f3dfe0', aretes: '#e9b84a', edad: 1 },
  parejaJoven: { mujer: true, piel: '#dca781', pelo: '#3c2216', peinado: 'suelto', ropa: '#7a3b5e', camiseta: '#f3dfe0', aretes: '#e9b84a' },
  hermana: { mujer: true, piel: '#d99e77', pelo: '#2e1c13', peinado: 'suelto', ropa: '#3f7f8c', camiseta: '#f6ead2' },
  empleada: { mujer: true, piel: '#b87950', pelo: '#23160f', peinado: 'recogido', ropa: '#5c7086', camiseta: '#fbf6ea', aretes: '#f3e7d3' },
  vecinoA: { piel: '#dca27c', pelo: '#cfc8bf', peinado: 'calvo', barba: 0, bigote: true, colBigote: '#cfc8bf', ropa: '#b9792a', camiseta: '#fbf3e2', edad: 1 },
  vecinoB: { piel: '#a96a45', pelo: '#b9b2aa', peinado: 'canas', barba: 0.3, colBarba: '#9a938b', ropa: '#3a6ea5', camiseta: '#eef2f2', edad: 1 },
  hijaA: { mujer: true, piel: '#dfa883', pelo: '#6b3a1e', peinado: 'media', ropa: '#c98b2f', camiseta: '#fdf5e4' },
  hijoB1: { piel: '#a96a45', pelo: '#1d130e', peinado: 'rizado', barba: 0.3, ropa: '#35598a', camiseta: '#e9eef0' },
  hijoB2: { mujer: true, piel: '#b47650', pelo: '#1f140f', peinado: 'media', ropa: '#6f8fb3', camiseta: '#f4f2ea' },
  funcionario: { piel: '#cf9870', pelo: '#8f8a84', peinado: 'canas', barba: 0.12, colBarba: '#8d8078', lentes: true, ropa: '#4b4a6b', camiseta: '#fbf6ea', edad: 1 },
  hijoNino: { piel: PIEL_HIJO, pelo: '#2a1a12', peinado: 'corto', barba: 0, ropa: '#c4552f', camiseta: '#f3e7d3', nino: true },
  hermanaNina: { mujer: true, piel: '#d99e77', pelo: '#2e1c13', peinado: 'media', ropa: '#3f7f8c', camiseta: '#f6ead2', nino: true },
};

export function crearPersona(nombre = 'hijo', extra = {}) {
  const F = { barba: 0, colBarba: '#4a3226', ...FICHAS[nombre], ...extra }; const mujer = Boolean(F.mujer); const cPiel = F.piel;
  const raiz = new THREE.Group(); const cuerpo = new THREE.Group(); raiz.add(cuerpo); if (F.nino) raiz.scale.setScalar(0.72);
  const cuello = new THREE.Group(); cuello.position.set(0, 1.43, 0); cuerpo.add(cuello);
  const cab = new THREE.Group(); cab.position.set(0, 0.215, 0.02); cab.scale.setScalar(F.nino ? 0.62 : mujer ? 0.5 : 0.52); cuello.add(cab);
  const brillo = { roughness: 0.52, sheen: 0.25, sheenColor: new THREE.Color('#ff8a60') };
  const piel = mate('#ffffff', { ...brillo, vertexColors: true }); const pielLisa = mate(cPiel, { ...brillo, side: THREE.DoubleSide });
  const pelo = mate(F.pelo, { roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.5 }); const mCeja = mujer || F.edad ? mate(new THREE.Color(F.pelo).lerp(new THREE.Color('#5a4032'), F.edad ? 0.45 : 0)) : pelo;
  const R = 0.4; const OX = 0.142; const OY = 0.02; const RO = mujer ? 0.098 : 0.094; const AX = mujer ? 0.92 : 0.93; const AY = F.nino ? 1.04 : mujer ? 1.1 : 1.16; const AZ = 0.95;

  // cabeza: una esfera moldeada con pómulos, mentón, cuencas y color de piel por vértice
  const base = new THREE.Color(cPiel); const rubor = base.clone().lerp(new THREE.Color('#d8503a'), mujer ? 0.46 : 0.42); const barba = base.clone().lerp(new THREE.Color(F.colBarba), F.barba); const col = new THREE.Color();
  const geo = new THREE.SphereGeometry(1, 112, 84); const p = geo.attributes.position; const c = new Float32Array(p.count * 3); const afina = mujer ? 0.17 : 0.13;
  for (let i = 0; i < p.count; i += 1) {
    const ux = p.getX(i); const uy = p.getY(i); const f = Math.max(0, p.getZ(i)); let x = ux * R * AX; const y = uy * R * AY; let z = p.getZ(i) * R * AZ;
    const abajo = Math.max(0, -uy); x *= 1 - afina * abajo ** 2.6; z *= 1 - 0.03 * abajo;
    const mej = f * gauss(Math.abs(x) - 0.19, 0.09) * gauss(y + 0.10, 0.09); x += Math.sign(x) * 0.016 * mej; z += 0.022 * mej;
    z += (mujer ? 0.028 : 0.045) * f * gauss(x, 0.11) * gauss(y + 0.40 * (AY / 1.16), 0.08); z -= 0.036 * f * gauss(Math.hypot(Math.abs(x) - OX, y - OY), 0.095); z += (mujer ? 0.008 : 0.02) * f * gauss(y - 0.135, 0.05) * gauss(Math.abs(x) - 0.12, 0.12);
    p.setXYZ(i, x, y, z);
    const kR = Math.min(1, f * gauss(Math.hypot(Math.abs(x) - 0.21, (y + 0.10) * 1.2), 0.085) * 0.75); const kB = Math.min(1, Math.max(0, (-0.125 - y + 0.30 * Math.max(0, Math.abs(x) - 0.2)) / 0.09)) * (1 - 0.8 * f * gauss(Math.hypot(x * 0.7, y + 0.235), 0.045));
    col.copy(base).lerp(rubor, kR).lerp(barba, F.barba ? kB : 0); c.set([col.r, col.g, col.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals(); cab.add(malla(geo, piel));
  const matNariz = mate(base.clone().lerp(new THREE.Color('#d8503a'), 0.12), brillo); const eN = mujer ? 0.82 : F.nino ? 0.8 : 1;
  const nariz = malla(new THREE.SphereGeometry(0.052 * eN, 32, 24), matNariz, 0, -0.085, 0.395); nariz.scale.set(1.0, 0.82, 0.95); cab.add(nariz, tubo([V3(0, 0.055, 0.352), V3(0, -0.02, 0.385 - (1 - eN) * 0.05), V3(0, -0.08, 0.405 - (1 - eN) * 0.05)], [0.022 * eN, 0.027 * eN, 0.036 * eN], matNariz, 16));
  for (const s of [-1, 1]) {
    cab.add(malla(new THREE.SphereGeometry(0.029 * eN, 20, 16), matNariz, s * 0.042 * eN, -0.097, 0.372)); const o = malla(new THREE.SphereGeometry(0.078, 28, 20), pielLisa, s * 0.372, -0.02, -0.02); o.scale.set(0.4, 1.05, 0.72); o.rotation.z = -s * 0.14;
    const oi = malla(new THREE.SphereGeometry(0.046, 20, 16), mate(rubor.clone().multiplyScalar(0.85)), s * 0.396, -0.018, 0.008); oi.scale.set(0.28, 1, 0.72); cab.add(o, oi);
    if (F.aretes) cab.add(malla(new THREE.SphereGeometry(0.02, 18, 14), mate(F.aretes, { roughness: 0.25, clearcoat: 1 }), s * 0.392, -0.108, 0.012));
    if (F.edad) cab.add(tubo([V3(s * 0.105, -0.105, 0.374), V3(s * 0.135, -0.15, 0.352), V3(s * 0.143, -0.20, 0.322)], [0.002, 0.0055, 0.002], mate(base.clone().multiplyScalar(0.72)), 14));
  }

  // pelo: casquete moldeado y, encima, lo propio de cada peinado
  const pe = F.peinado; const frente = { canas: 0.68, calvo: 3, recogido: 0.62, suelto: 0.60, media: 0.5, rizado: 0.6 }[pe] ?? 0.56; const largo = pe === 'suelto' || pe === 'media';
  const cas = new THREE.SphereGeometry(1, 112, 72); const q = cas.attributes.position;
  for (let i = 0; i < q.count; i += 1) {
    const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i); const raya = mujer && pe !== 'media' ? 0.10 * gauss(x - 0.12, 0.22) : 0;
    let linea = z > 0.12 ? frente + raya - 0.5 * Math.max(0, Math.abs(x) - 0.60) * 2.2 + 0.05 * x : mez(-0.12, -0.5, Math.min(1, (0.12 - z) * 1.6));
    if (pe === 'calvo') linea = z > 0.2 ? 3 : -0.45;
    const borde = lim((y - linea) / 0.10) * (pe === 'calvo' ? 1 - lim((y - 0.34) / 0.12) : 1); const k = mez(0.93, (mujer ? 1.075 : 1.05) + 0.06 * Math.max(0, y), borde); const on = 1 + 0.010 * Math.sin(x * 34 + z * 9) * borde; q.setXYZ(i, x * R * AX * k * on, y * R * AY * k * on, z * R * AZ * k * on);
  }
  cas.computeVertexNormals(); cab.add(malla(cas, pelo));
  if (pe === 'corto') [[-0.17, 0.02], [-0.10, 0.05], [-0.03, 0.065], [0.045, 0.065], [0.12, 0.05], [0.185, 0.02]].forEach(([x, h], i) => cab.add(tubo([V3(x + 0.05, 0.345, 0.06), V3(x + 0.02, 0.36 + h, 0.19), V3(x - 0.02, 0.325 + h, 0.275), V3(x - 0.075, 0.285 + h * 0.6, 0.27)].map((v) => v.setY(v.y * (AY / 1.16))), [0.06, 0.07, 0.056, 0.012 + 0.002 * (i % 2)], pelo, 24)));
  if (pe === 'recogido') { const m = malla(new THREE.SphereGeometry(0.155, 32, 24), pelo, 0.02, 0.45, -0.14); m.scale.set(1.05, 0.88, 1); cab.add(m, malla(new THREE.TorusGeometry(0.105, 0.028, 14, 40), mate(F.aretes || F.ropa), 0.015, 0.375, -0.115).rotateX(1.25)); for (const s of [-1, 1]) cab.add(tubo([V3(s * 0.03 + 0.04, 0.335, 0.27), V3(s * 0.20, 0.27, 0.25), V3(s * 0.335, 0.10, 0.12), V3(s * 0.352, 0.02, 0.0)], [0.03, 0.055, 0.042, 0.02], pelo, 28)); }
  if (largo) {
    const y1 = pe === 'suelto' ? -0.62 : -0.40; const atras = malla(new THREE.SphereGeometry(1, 48, 36), pelo, 0, (0.18 + y1) / 2 + 0.04, -0.17); atras.scale.set(0.385, (0.30 - y1) / 2, 0.235); cab.add(atras);
    for (const s of [-1, 1]) cab.add(tubo([V3(s * 0.05 + 0.03, 0.375, 0.20), V3(s * 0.24, 0.29, 0.225), V3(s * 0.375, 0.05, 0.10), V3(s * 0.385, -0.18, 0.05), V3(s * (pe === 'suelto' ? 0.33 : 0.36), y1 + 0.04, 0.02)], [0.045, 0.075, 0.066, 0.07, 0.035], pelo, 40));
    if (pe === 'media') for (let i = 0; i < 5; i += 1) cab.add(tubo([V3(-0.17 + i * 0.085, 0.36, 0.14), V3(-0.185 + i * 0.09, 0.33, 0.29), V3(-0.20 + i * 0.095, 0.215, 0.345)], [0.07, 0.066, 0.03], pelo, 18));
  }
  if (pe === 'rizado') for (let i = 0; i < 46; i += 1) { const a = i * 2.39996; const h = 0.42 + 0.58 * ((i + 0.5) / 46); const r = Math.sqrt(1 - h * h); const z = Math.sin(a) * r; if (z > 0.62) continue; cab.add(malla(new THREE.SphereGeometry(0.066, 14, 10), pelo, Math.cos(a) * r * 0.40, h * 0.47, z * 0.39)); }

  // ojos con párpados y cejas
  const blanco = mate('#f7f3ec', { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 }); const matPest = mate('#1c100a');
  const ojos = [-1, 1].map((s) => {
    const z0 = R * AZ * Math.sqrt(1 - (OX / (R * AX)) ** 2 - (OY / (R * AY)) ** 2) - 0.092; const g = new THREE.Group(); g.position.set(s * OX, OY, z0); cab.add(g);
    const globo = new THREE.Group(); g.add(globo); globo.add(malla(new THREE.SphereGeometry(RO, 40, 28), blanco));
    const disco = (r, ang, color) => { const m = malla(new THREE.SphereGeometry(RO * r, 40, 14, 0, Math.PI * 2, 0, ang), mate(color, { roughness: 0.2, clearcoat: 1 })); m.rotation.x = Math.PI / 2; m.castShadow = false; globo.add(m); }; disco(1.006, 0.60, '#24120a'); disco(1.012, 0.53, '#6b3a1c'); disco(1.018, 0.29, '#080506');
    const chispa = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })); chispa.position.set(-0.026, 0.036, RO * 0.93); g.add(chispa);
    const sup = new THREE.Group(); const inf = new THREE.Group(); const med = (a, b) => new THREE.SphereGeometry(RO * 1.09, 48, 24, 0, Math.PI * 2, a, b); sup.add(malla(med(0, Math.PI / 2), pielLisa)); inf.add(malla(med(Math.PI / 2, Math.PI / 2), pielLisa));
    const pest = malla(new THREE.TorusGeometry(RO * 1.095, mujer ? 0.0085 : 0.0058, 10, 60, Math.PI * 0.86), matPest); pest.rotation.set(Math.PI / 2, 0, Math.PI * 0.07); sup.add(pest);
    if (mujer) for (const a of [0.35, 0.62, 0.9]) { const r0 = RO * 1.09; sup.add(tubo([V3(s * Math.cos(a) * r0, 0, Math.sin(a) * r0), V3(s * Math.cos(a) * (r0 + 0.022), 0.010, Math.sin(a) * (r0 + 0.018)), V3(s * Math.cos(a) * (r0 + 0.034), 0.026, Math.sin(a) * (r0 + 0.022))], [0.0055, 0.004, 0.0015], matPest, 8)); }
    g.add(sup, inf);
    const ceja = new THREE.Group(); const gr = mujer ? 0.62 : 1; ceja.add(tubo([V3(-0.088, -0.010, -0.012), V3(-0.03, 0.013, 0.008), V3(0.035, 0.012, 0.008), V3(0.092, -0.008, -0.006)], [0.009, 0.021, 0.023, 0.013].map((r) => r * gr), mCeja, 24)); if (s > 0) ceja.scale.x = -1; ceja.position.set(s * OX, 0.17, 0.332); ceja.rotation.y = s * 0.3; cab.add(ceja);
    return { s, globo, sup, inf, ceja, chispa };
  });

  // boca: un tubo que va de sonrisa a pena; al hablar se abre un hueco oscuro con dientes
  const mLabio = mate(base.clone().lerp(new THREE.Color(mujer ? '#b02f3c' : '#b8443a'), mujer ? 0.6 : 0.35), { roughness: 0.42 });
  const boca = crearTubo(mujer ? mLabio : mate('#7c2f26', { roughness: 0.5 }), { seg: 30, lados: 14 }); const labio = crearTubo(mLabio, { seg: 24, lados: 14 }); const hueco = malla(new THREE.SphereGeometry(1, 32, 20), mate('#4a1513', { roughness: 0.6 })); const dientes = malla(new THREE.SphereGeometry(1, 24, 14), mate('#fbf4ea', { roughness: 0.3 })); cab.add(boca, labio, hueco, dientes);
  if (F.bigote) { const m = F.colBigote ? mate(F.colBigote) : pelo; for (const s of [-1, 1]) cab.add(tubo([V3(s * 0.004, -0.152, 0.392), V3(s * 0.055, -0.158, 0.38), V3(s * 0.115, -0.19, 0.330)], [0.026, 0.028, 0.008], m, 20)); }
  const lentes = new THREE.Group(); cab.add(lentes);
  if (F.lentes) {
    const aro = mate('#3a2a1e', { roughness: 0.3, clearcoat: 1 }); for (const s of [-1, 1]) { const m = malla(new THREE.TorusGeometry(0.112, 0.0095, 14, 60), aro, s * OX, OY - 0.004, 0.425); m.rotation.y = s * 0.12; lentes.add(m, tubo([V3(s * 0.25, OY + 0.016, 0.41), V3(s * 0.318, OY + 0.030, 0.235), V3(s * 0.366, OY + 0.040, 0.06), V3(s * 0.372, OY + 0.030, -0.025), V3(s * 0.370, OY - 0.030, -0.085), V3(s * 0.362, OY - 0.080, -0.100)], [0.009, 0.0085, 0.008, 0.008, 0.0075, 0.006], aro, 40)); }
    lentes.add(tubo([V3(-0.034, OY + 0.012, 0.43), V3(0, OY + 0.026, 0.436), V3(0.034, OY + 0.012, 0.43)], [0.009, 0.009, 0.009], aro, 10));
  }

  // cuerpo: prenda abierta sobre camiseta, con pliegue de solapa
  const mRopa = mate(F.ropa, { roughness: 0.82, sheen: 0.4, sheenColor: new THREE.Color(F.ropa).lerp(new THREE.Color('#ffffff'), 0.4) }); const mCam = mate(F.camiseta, { roughness: 0.9 }); const an = mujer ? 0.9 : 1;
  cuerpo.add(tubo([V3(0, 1.30, 0), V3(0, 1.40, 0.006), V3(0, 1.50, 0.012)], [0.082, 0.07, 0.072].map((r) => r * (mujer ? 0.86 : 1)), pielLisa, 12));
  const perfil = (mujer ? [[0, 0.80], [0.19, 0.80], [0.185, 0.90], [0.182, 1.02], [0.212, 1.17], [0.212, 1.29], [0.158, 1.37], [0.085, 1.405], [0.066, 1.41]] : [[0, 0.80], [0.19, 0.80], [0.205, 0.90], [0.215, 1.05], [0.235, 1.20], [0.225, 1.30], [0.165, 1.37], [0.09, 1.405], [0.074, 1.41]]).map(([x, y]) => new THREE.Vector2(x, y));
  const contorno = new THREE.SplineCurve(perfil).getPoints(60).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
  const torso = malla(new THREE.LatheGeometry(contorno, 72), mRopa); torso.scale.z = 0.68; const pecho = malla(new THREE.LatheGeometry(contorno, 40, -0.36, 0.72), mCam); pecho.scale.set(1.012, 1, 0.70); cuerpo.add(torso, pecho);
  for (const s of [-1, 1]) cuerpo.add(tubo([V3(s * 0.076 * an, 0.82, 0.134), V3(s * 0.082 * an, 1.08, mujer ? 0.140 : 0.148), V3(s * 0.082 * an, 1.26, 0.148), V3(s * 0.088 * an, 1.385, 0.075), V3(s * 0.05, 1.425, -0.05)], [0.010, 0.012, 0.018, 0.028, 0.026], mRopa, 40));
  const piernas = new THREE.Group(); cuerpo.add(piernas); const mPant = mate('#34405a', { roughness: 0.85 }); const mZap = mate('#4a2c1c', { roughness: 0.4 });
  for (const s of [-1, 1]) { const z = malla(new THREE.SphereGeometry(0.075, 24, 16), mZap, s * 0.105, 0.045, 0.045); z.scale.set(0.85, 0.6, 1.7); piernas.add(z, tubo([V3(s * 0.10, 0.84, 0), V3(s * 0.105, 0.48, 0.01), V3(s * 0.105, 0.10, 0)], [0.078, 0.080, 0.07], mPant, 20)); }

  // brazos: dos huesos con cinemática inversa hacia la muñeca pedida
  const LB = 0.285; const LA = 0.275; const gB = mujer ? 0.86 : 1; const eM = F.nino ? 0.9 : mujer ? 0.92 : 1.04;
  const brazos = [-1, 1].map((s) => {
    const sup = crearTubo(mRopa, { seg: 90, lados: 40 }); const puño = crearTubo(mCam, { seg: 40, lados: 40 }); const muñeca = crearTubo(pielLisa, { seg: 16, lados: 30 }); const mano = crearMano(pielLisa, { lado: -s, escala: eM }); cuerpo.add(sup, puño, muñeca, mano);
    return { s, mano, poner({ m, dedos, palma, codo, pose = 'relajada', pose2 = null, k = 0, alza = 0 }) {
      const hombro = V3(s * 0.205 * an, 1.288 + 0.045 * alza, 0); const d = m.clone().sub(hombro); const largo0 = d.length(); if (largo0 > LB + LA) { const falta = largo0 - LB - LA + 0.004; hombro.addScaledVector(d, Math.min(0.05, falta) / largo0); d.copy(m).sub(hombro); if (falta > 0.05) (window.__ALCANCE__ ||= []).push(`${nombre} ${s < 0 ? 'der' : 'izq'} falta ${(falta - 0.05).toFixed(3)}`); } // el hombro acompaña el estirón
      const L = Math.min(d.length(), LB + LA - 0.003); d.normalize(); const a = Math.acos(lim((LB * LB + L * L - LA * LA) / (2 * LB * L), -1, 1)); const lat = codo.clone().addScaledVector(d, -codo.dot(d)).normalize();
      const e = hombro.clone().addScaledVector(d, Math.cos(a) * LB).addScaledVector(lat, Math.sin(a) * LB); const w = hombro.clone().addScaledVector(d, L); const u = w.clone().sub(e).normalize(); const v = e.clone().sub(hombro).normalize(); const fin = w.clone().addScaledVector(u, -0.035);
      sup.poner([hombro, hombro.clone().lerp(e, 0.5), e.clone().addScaledVector(v, -0.045), e.clone().addScaledVector(v, -0.012).addScaledVector(u, 0.012), e.clone().addScaledVector(u, 0.045), e.clone().lerp(fin, 0.6), fin, fin.clone().addScaledVector(u, 0.030), fin.clone().addScaledVector(u, 0.0345), fin.clone().addScaledVector(u, 0.0355)], [0.082, 0.074, 0.067, 0.066, 0.063, 0.057, 0.053, 0.0525, 0.049, 0.020].map((r) => r * gB));
      puño.poner([fin, fin.clone().addScaledVector(u, 0.025), fin.clone().addScaledVector(u, 0.046), fin.clone().addScaledVector(u, 0.0500), fin.clone().addScaledVector(u, 0.0505)], [0.046, 0.0462, 0.0462, 0.0430, 0.016].map((x) => x * gB)); muñeca.poner([fin, w.clone().addScaledVector(u, 0.004), w.clone().addScaledVector(dedos.clone().normalize(), 0.026), w.clone().addScaledVector(dedos.clone().normalize(), 0.060)], [0.033 * gB, 0.0275 * gB, 0.018 * gB, 0.008 * gB]);
      mano.position.copy(w); mano.orientar(dedos, palma); mano.poner(pose, pose2, k);
    } };
  });

  const loc = (v) => { raiz.updateWorldMatrix(true, false); cuerpo.updateWorldMatrix(true, false); return cuerpo.worldToLocal(aV3(v)); }; const inv = new THREE.Quaternion(); const dirLoc = (v) => { cuerpo.getWorldQuaternion(inv).invert(); return aV3(v).applyQuaternion(inv); };
  const fase = [...nombre].reduce((a, c) => a + c.charCodeAt(0), 0) * 0.37 % 3;
  const yo = { tipo: nombre, ficha: { ...F, R: 0.2 }, grupo: raiz, cuerpo, cuello, cabeza: cab, brazos, der: brazos[0].mano, izq: brazos[1].mano, piernas, lentes,
    punto: (v) => { cab.updateWorldMatrix(true, false); return cab.localToWorld(V3(v[0] / 0.52, v[1] / 0.52, v[2] / 0.52)); }, direccion: (v) => aV3(v).transformDirection(cab.matrixWorld),
    /** cara: sonrisa −1..1, ceja (+ pena, − enojo), alza cejas 0..1, abre párpados 0..1, mira [x,y], habla 0..1 */
    cara({ sonrisa = 0.6, ceja = 0, alza = 0, abre = 0.8, mira = [0, 0], habla = 0 } = {}) {
      for (const o of ojos) { o.sup.rotation.x = mez(0.22, -0.80, abre); o.inf.rotation.x = mez(0.16, 0.76, Math.min(1, abre + 0.1) * (1 - 0.12 * Math.max(0, sonrisa))); o.globo.rotation.set(-mira[1], mira[0], 0); o.chispa.visible = abre > 0.35; o.ceja.position.y = 0.168 + 0.035 * alza - 0.022 * Math.max(0, -ceja); o.ceja.rotation.z = -o.s * (0.36 * ceja - 0.05); }
      const k = lim((1 - sonrisa) / 2); const by = AY < 1.12 ? -0.218 : -0.232; const yc = mez(0.036, -0.030, k); const ancho = mez(0.108, 0.074, k) * (mujer ? 0.9 : 1) * (1 - 0.15 * habla); const sube = 0.012 * habla;
      const pt = (u, dy = 0, dz = 0) => { const x = u * ancho; return V3(x, by + yc * u * u - mez(0.012, -0.012, k) + dy, 0.341 - 0.95 * x * x - 0.010 * u * u + dz + (AY < 1.12 ? 0.004 : 0)); };
      boca.poner([-1, -0.55, 0, 0.55, 1].map((u) => pt(u, sube * (1 - u * u))), [0.004, mez(0.0125, 0.009, k), mez(0.015, 0.010, k), mez(0.0125, 0.009, k), 0.004]); labio.poner([-0.8, -0.4, 0, 0.4, 0.8].map((u) => pt(u, -0.022 - 0.058 * habla * (1 - u * u), -0.004)), [0.004, 0.012, 0.0145, 0.012, 0.004]);
      hueco.visible = dientes.visible = habla > 0.05; hueco.position.copy(pt(0, -0.012 - 0.022 * habla, -0.014)); hueco.scale.set(ancho * 0.78, 0.008 + 0.034 * habla, 0.018); dientes.position.copy(pt(0, 0.002, -0.010)); dientes.scale.set(ancho * 0.58, 0.010, 0.016); return yo;
    },
    /** `en`, `dedos`, `palma` y `codo` van en el mundo, salvo loc: true (respecto al cuerpo). */
    manos({ der = null, izq = null, alza = 0 } = {}) {
      brazos.forEach((b, i) => { const s = b.s;
        const ver = (h) => { if (!h) return { m: V3(s * 0.262 * an, 0.775, 0.05), dedos: V3(-s * 0.05, -1, 0.16), palma: V3(-s, 0, 0.15), codo: V3(s * 0.55, -0.4, -0.6), pose: 'relajada' };
          if ('a' in h) { const A = ver(h.a); const B = ver(h.b); if (h.k <= 0) return A; if (h.k >= 1) return B; const r = { pose: A.pose, pose2: B.pose, k: h.k }; for (const c of ['m', 'dedos', 'palma', 'codo']) r[c] = A[c].clone().lerp(B[c], h.k); r.m.y += h.arco * Math.sin(h.k * Math.PI); return r; }
          const L = h.loc; const f = (v, d) => (v === undefined ? V3(...d) : L ? aV3(v) : dirLoc(v)); return { m: L ? aV3(h.en) : loc(h.en), dedos: f(h.dedos, [0, 0, 1]), palma: f(h.palma, [0, -1, 0]), codo: f(h.codo, [s * 0.6, -1, -0.3]), pose: h.pose, pose2: h.pose2, k: h.k }; };
        b.poner({ ...ver(i ? izq : der), alza }); }); return yo;
    },
    poner({ pos = [0, 0, 0], giro = 0, inclina = 0, lado = 0, cabeza = [0, 0, 0], mirar = null, cara = {}, der, izq, alza = 0, piernas: pi = true } = {}) {
      const T = reloj.t + fase; const aire = Math.sin(T * 1.75); const guiño = Math.sin(lim((T % 3.1) / 0.2) * Math.PI); // respira, se mece y parpadea
      raiz.position.set(...pos); raiz.rotation.y = giro; cuerpo.position.y = 0.0035 * aire; cuerpo.rotation.set(inclina + 0.006 * aire, 0, lado + 0.008 * Math.sin(T * 0.9)); piernas.visible = pi; cabeza = [cabeza[0] + 0.012 * Math.sin(T * 1.3), cabeza[1] + 0.022 * Math.sin(T * 0.8), cabeza[2] + 0.014 * Math.sin(T * 1.05)]; cara = { ...cara, abre: (cara.abre ?? 0.8) * (1 - 0.95 * guiño) }; cuello.rotation.set(...cabeza);
      if (mirar) { const v = loc(mirar).sub(V3(0, 1.645, 0.02)); cuello.rotation.set(cabeza[0] + lim(-Math.atan2(v.y, Math.hypot(v.x, v.z)) * 0.72, -0.5, 0.6), cabeza[1] + lim(Math.atan2(v.x, v.z) * 0.78, -1.15, 1.15), cabeza[2]); }
      yo.cara(cara); yo.manos({ der, izq, alza }); raiz.updateMatrixWorld(true); return yo;
    } };
  yo.poner(); return yo;
}
