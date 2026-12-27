// Cavernícola sentado: cabeza y manos de la librería; cuerpo, melena, barba, piel de animal y pierna de jabalí propios.
// Frente = +Z, izquierda del personaje = +X. La ropa es un grupo aparte (`ropa`): para otra época se cambia ese grupo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V3, aV3, lim, suave, mez, azar, gauss, mate, paño, pielSSS, malla, bola, crearTubo, tubo, lienzo, crearMano, crearCabeza } from '@libreria/piezas3d/index.js';
import { CARAS, CENTRO } from '@libreria/piezas3d/cabeza.js';
import { muñecaPara } from '@libreria/piezas3d/agarres.js';

CARAS.cavernicola = { ...CARAS.vecino, ceja: 0.056, puente: [0.038, 0.052], punta: 0.066, ala: 0.040, largo: -0.140, salto: 0.412, cejaG: 0.032, barba: 0.55, labio: 0.9 };

const unir = (lista, mat) => { const m = malla(mergeGeometries(lista.map((x) => { x.updateMatrix(); return x.geometry.clone().applyMatrix4(x.matrix); })), mat); m.frustumCulled = false; return m; };

/** Masa de pelo asentada en el cráneo + mechones. mascara(x,y,z) => 0..1 */
function melena(cab, mat, { mascara, grueso, mechones, largo, cae, radio, semilla = 0, talla = () => 1 }) {
  const NI = 80; const NJ = 128; const P = []; const M = []; const I = [];
  for (let i = 0; i <= NI; i += 1) for (let j = 0; j <= NJ; j += 1) {
    const th = Math.PI * mez(0.002, 0.998, i / NI); const ph = (j / NJ) * Math.PI * 2; const d = [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)]; const r = cab.radio(...d);
    const m = mascara(CENTRO.x + d[0] * r, CENTRO.y + d[1] * r, CENTRO.z + d[2] * r); const surco = 0.80 + 0.20 * Math.sin(ph * 19 + 2.2 * Math.sin(th * 5)); const q = r + mez(-0.02, grueso * surco, suave(m)); P.push(CENTRO.x + d[0] * q, CENTRO.y + d[1] * q, CENTRO.z + d[2] * q); M.push(m);
  }
  const W = NJ + 1; for (let i = 0; i < NI; i += 1) for (let j = 0; j < NJ; j += 1) { const a = i * W + j; const v = [a, a + W, a + 1, a + 1, a + W, a + W + 1]; for (const t of [v.slice(0, 3), v.slice(3)]) if (Math.max(...t.map((k) => M[k])) > 0.02) I.push(...t); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); const g = new THREE.Group(); const base = malla(geo, mat); g.add(base);
  const L = []; for (let k = 0; k < mechones; k += 1) {
    const y = 1 - 2 * (k + 0.5) / mechones; const a = k * 2.39996 + semilla; const s = Math.sqrt(1 - y * y); const d = V3(s * Math.sin(a), y, s * Math.cos(a)); const r = cab.radio(d.x, d.y, d.z); const p = CENTRO.clone().addScaledVector(d, r); const m = mascara(p.x, p.y, p.z); if (m < 0.75) continue;
    const tl = talla(p); const l = largo * tl * (0.7 + 0.6 * azar(k + 3)); p.addScaledVector(d, grueso * 0.35); const f = aV3(cae(p, d)).multiplyScalar(l); const lado = V3(azar(k) - 0.5, 0, azar(k + 9) - 0.5).multiplyScalar(l * 0.5);
    const c = p.clone().addScaledVector(d, l * 0.42).addScaledVector(f, 0.35); L.push(tubo([p, c, p.clone().addScaledVector(d, l * 0.38).add(f).add(lado)], [radio * tl, radio * tl * 0.9, radio * 0.06], mat, 12, 9));
  }
  if (L.length) g.add(unir(L, mat)); return g;
}

/** Pierna de jabalí asada: el agarre está en el origen, la carne hacia +Y y la mordida mira a +Z. */
export const MORDIDA = V3(0, 0.335, 0.082);
export function crearPierna() {
  const g = new THREE.Group(); const hueso = mate('#f1e3c4', { roughness: 0.5 });
  g.add(tubo([[0, -0.085, 0], [0, 0.02, 0], [0, 0.16, 0]], [0.029, 0.023, 0.028], hueso, 20, 18), bola(0.034, hueso, 0.021, -0.095, 0, 1, 0.9, 0.95), bola(0.034, hueso, -0.021, -0.098, 0, 1, 0.9, 0.95));
  const carne = (mordida) => {
    const q = new THREE.SphereGeometry(1, 96, 72); const p = q.attributes.position; const C = new Float32Array(p.count * 3); const a = new THREE.Color('#a4501f'); const b = new THREE.Color('#7a3212'); const claro = new THREE.Color('#e3a878'); const c = new THREE.Color();
    const huecos = [[0, 0.355, 0.112, 0.058], [0.046, 0.325, 0.098, 0.040], [-0.046, 0.330, 0.098, 0.041]];
    for (let i = 0; i < p.count; i += 1) {
      const y = p.getY(i); const k = mez(0.74, 1.10, suave((y + 1) / 1.5)) * (1 + 0.025 * Math.sin(y * 9 + p.getX(i) * 3)); const v = V3(p.getX(i) * 0.112 * k, 0.262 + y * 0.165, p.getZ(i) * 0.100 * k); const eje = V3(0, mez(0.262, v.y, 0.75), 0); let dentro = 0;
      if (mordida) for (let n = 0; n < 40; n += 1) { const h = huecos.some(([x, yy, z, r]) => Math.hypot(v.x - x, v.y - yy, v.z - z) < r); if (!h) break; v.lerp(eje, 0.035); dentro = 1; }
      p.setXYZ(i, v.x, v.y, v.z); c.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(y * 7 + 2 * Math.sin(p.getX(i) * 22)) * 0.8); if (dentro) c.copy(claro); C.set([c.r, c.g, c.b], i * 3);
    }
    q.setAttribute('color', new THREE.BufferAttribute(C, 3)); q.computeVertexNormals(); const m = malla(q, mate('#ffffff', { vertexColors: true, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.35 })); g.add(m); return m;
  };
  const entera = carne(false); const comida = carne(true); g.mordida = (si) => { entera.visible = !si; comida.visible = si; }; g.mordida(false); return g;
}

const manchas = () => { const t = lienzo(512, 512, (g) => { g.fillStyle = '#c98a45'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i += 1) { const x = 512 * azar(i + 5); const y = 512 * azar(i + 71); const r = 15 + 17 * azar(i + 31); g.fillStyle = '#5b3217'; for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.7, azar(i) * 3, 0, 7); g.fill(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.4, 2); return t; };

export function crearCavernicola({ escalaCabeza = 0.46, piel = '#c98058', pelo = '#3a2116', mano = 1.3, cara = 'cavernicola' } = {}) {
  const raiz = new THREE.Group(); const g = new THREE.Group(); raiz.add(g);
  const mP = pielSSS(piel); const mPelo = mate(pelo, { roughness: 0.78 }); const mRopa = paño('#ffffff', { map: manchas() }); const mBorde = mate('#8a5a2c', { roughness: 0.95 });
  const cintura = new THREE.Group(); cintura.position.set(0, 0.55, 0); g.add(cintura);
  /* tronco */
  const tronco = new THREE.Group(); tronco.scale.set(1.18, 1, 0.84); cintura.add(tronco);
  tronco.add(tubo([[0, -0.06, 0], [0, 0.12, 0.012], [0, 0.32, 0], [0, 0.46, -0.01], [0, 0.545, -0.01]], [0.165, 0.182, 0.200, 0.150, 0.075], mP, 40, 40));
  cintura.add(tubo([[0, 0.46, -0.02], [0, 0.60, 0.0], [0, 0.70, 0.015]], [0.092, 0.080, 0.078], mP, 14, 22));
  /* ropa: piel de animal de un solo tirante con el borde en picos */
  const ropa = new THREE.Group(); cintura.add(ropa); const r2 = new THREE.Group(); r2.scale.copy(tronco.scale); ropa.add(r2);
  r2.add(crearTubo(mRopa, { seg: 40, lados: 48, tapa: [0.1, 0.05] }).poner([[0, -0.075, 0], [0, 0.12, 0.012], [0, 0.30, 0.002], [0, 0.375, 0]], [0.186, 0.198, 0.214, 0.206], (u, d) => 0.004 * Math.sin(Math.atan2(d.z, d.x) * 9 + u * 5) + 0.02 * suave((u - 0.8) / 0.2) * d.x));
  const tir = [[0.085, 0.25, 0.120], [0.135, 0.405, 0.135], [0.160, 0.475, 0.085], [0.165, 0.512, 0.0], [0.155, 0.45, -0.125], [0.10, 0.32, -0.170]]; ropa.add(tubo(tir, [0.060, 0.056, 0.053, 0.050, 0.056, 0.062], mRopa, 30, 18));
  const picos = []; for (let i = 0; i < 26; i += 1) { const a = (i / 26) * Math.PI * 2; const x = Math.sin(a) * 0.205; const z = Math.cos(a) * 0.205; const y = 0.372 + 0.022 * Math.sin(a); const l = 0.045 + 0.02 * azar(i); picos.push(tubo([[x, y + 0.012, z], [x * 1.05, y - l * 0.4, z * 1.05], [x * 1.05, y - l, z * 1.05]], [0.024, 0.022, 0.002], mBorde, 8, 8)); } r2.add(unir(picos, mBorde));
  /* colmillo de jabalí colgado al cuello */
  const dije = mate('#f3e8cf', { roughness: 0.35 }); cintura.add(tubo([[0.10, 0.53, 0.06], [0.06, 0.46, 0.145], [0, 0.415, 0.178], [-0.06, 0.46, 0.145], [-0.10, 0.53, 0.06]], [0.006, 0.006, 0.006], mate('#4a2c18'), 30, 8), tubo([[0, 0.418, 0.186], [0.008, 0.378, 0.196], [0.034, 0.350, 0.192]], [0.015, 0.012, 0.002], dije, 14, 12));
  /* piernas sentadas y pies descalzos */
  const piernas = [-1, 1].map((s) => { const m = crearTubo(mP, { seg: 34, lados: 22 }); const f = crearTubo(mRopa, { seg: 16, lados: 28, tapa: [0.3, 0.05] }); const pie = new THREE.Group(); pie.add(tubo([[0, 0.055, -0.055], [0, 0.050, 0.03], [0, 0.034, 0.125]], [0.048, 0.050, 0.040], mP, 20, 18)); for (let i = 0; i < 5; i += 1) pie.add(bola(0.0235 - 0.0026 * i, mP, -s * (0.036 - i * 0.0185), 0.026, 0.166 - 0.006 * i * i * 0.6, 1, 0.95, 1.25)); g.add(m, f, pie); return { s, m, f, pie }; });
  /* cabeza */
  const cab = crearCabeza(cara, { piel, pelo, labio: '#a8543f', iris: {} }); const cabeza = new THREE.Group(); cabeza.scale.setScalar(escalaCabeza); cabeza.position.set(0, 0.60 + 0.42 * escalaCabeza, 0.035); cintura.add(cabeza); cabeza.add(cab.g);
  const linea = (z) => (z > 0 ? mez(-0.03, 0.245, suave(z / 0.24)) : mez(-0.03, -0.30, suave(-z / 0.2)));
  const pelos = melena(cab, mPelo, { mascara: (x, y, z) => lim((y - linea(z)) / 0.06), grueso: 0.052, mechones: 210, largo: 0.17, radio: 0.044, cae: (p) => (p.z > 0.12 ? V3(p.x * 2.2, 0.25, 0.2) : V3(p.x * 0.8, -0.9, -0.25)) });
  const barba = melena(cab, mPelo, { mascara: (x, y, z) => lim((-0.322 + 0.32 * suave((Math.abs(x) - 0.150) / 0.085) - y) / 0.05) * lim((z + 0.13) / 0.06) * lim((mez(0.50, 0.05, suave((y + 0.20) / 0.17)) - z) / 0.06), talla: (p) => mez(1, 0.5, suave((p.y + 0.30) / 0.16)), grueso: 0.030, mechones: 300, largo: 0.12, radio: 0.036, semilla: 1, cae: (p) => V3(-p.x * 0.6, -0.95, 0.12) });
  const bigote = unir([-1, 1].map((s) => tubo([[s * 0.006, -0.196, cab.zCara(0.006, -0.196) + 0.006], [s * 0.060, -0.204, cab.zCara(0.060, -0.204) + 0.008], [s * 0.120, -0.232, cab.zCara(0.120, -0.232) + 0.006], [s * 0.150, -0.268, cab.zCara(0.150, -0.268) + 0.010]], [0.020, 0.026, 0.021, 0.005], mPelo, 20, 12)), mPelo);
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

  /**
   * o.inclina [x,z], o.gira [x,y,z] de la cabeza, o.gesto (cabeza.js), o.alza hombros, o.pieAlza,
   * o.pierna { boca: 0..1, G, A, F, mordida }, o.izq { mejilla: 0..1, en, dedos, palma, pose, codo }
   */
  const posar = (o) => {
    cintura.rotation.set(o.inclina?.[0] || 0, 0, o.inclina?.[1] || 0); cabeza.rotation.set(...(o.gira || [0, 0, 0])); const x = cab.expresar(o.gesto || {}); arrugas.visible = Boolean(o.arrugas); barba.position.y = -x.abreBoca * (1 - x.arriba * 0.6) * 0.9; bigote.position.y = x.abreBoca * x.arriba * 0.8 + x.boca * 0.004; bigote.position.z = 0.004;
    raiz.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(); const deCabeza = (p) => cabeza.localToWorld(aV3(p)).applyMatrix4(inv); const dirCab = (v) => aV3(v).transformDirection(cabeza.matrixWorld).transformDirection(inv);
    piernas.forEach(({ s, m, f, pie }) => { const al = (o.pieAlza || 0) * (s > 0 ? 1 : 0.25); const H = V3(s * 0.105, 0.52, 0.03); const R = V3(s * 0.205, 0.555 + al * 0.35, 0.40); const T = V3(s * 0.215, 0.105 + al, 0.45 + al * 0.4); m.poner([H, H.clone().lerp(R, 0.55), R, R.clone().lerp(T, 0.4), T, T.clone().add(V3(0, -0.05, 0.005))], [0.105, 0.098, 0.070, 0.070, 0.046, 0.046]); f.poner([H.clone().add(V3(0, 0, -0.03)), H.clone().lerp(R, 0.4), H.clone().lerp(R, 0.72)], [0.120, 0.122, 0.112]); pie.position.copy(T).add(V3(0, -0.105, 0.0)); pie.rotation.set(-al * 1.4, s * 0.22, 0); });
    /* pierna de jabalí y mano derecha */
    const q = o.pierna; const kb = q.boca || 0; const A = aV3(q.A || [0.25, 0.9, 0.2]).lerp(dirCab([0.16, 0.85, 0.42]), kb).normalize(); const F = aV3(q.F || [0, 0, -1]).lerp(dirCab([0, 0, -1]), kb); F.addScaledVector(A, -F.dot(A)).normalize(); const Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A.clone().cross(F), A, F)); const cerca = deCabeza([0, -0.262, 0.305 + (q.lejos || 0)]).sub(MORDIDA.clone().applyQuaternion(Q)); const G = aV3(q.G).lerp(cerca, kb); pierna.position.copy(G); pierna.quaternion.copy(Q); pierna.mordida(Boolean(q.mordida));
    const P = V3(1, 0, -0.15).addScaledVector(A, -A.dot(V3(1, 0, -0.15))).normalize(); const Z = A.clone().cross(P.clone().negate()); brazo(0, muñecaPara('botella', G, { dedos: Z, palma: P, lado: 'D', escala: mano }), Z, P, q.codo || [-0.9, -0.8, -0.1], 'botella', o.alza || 0);
    /* mano izquierda: descansa en la rodilla o aprieta la mejilla */
    const i = o.izq || {}; const km = i.mejilla || 0; const punto = aV3(i.punto || [0.262, -0.150, 0.110]); const dM = dirCab(i.dedosM || [-0.12, 0.96, -0.12]); const pM = dirCab(i.palmaM || [-0.94, 0, -0.30]); const WM = deCabeza(punto).addScaledVector(dM, -0.085 * mano).addScaledVector(pM, -0.026 * mano); const W0 = aV3(i.en || [0.225, 0.665, 0.285]); const W = W0.clone().lerp(WM, km); W.x += 0.10 * Math.sin(Math.PI * km); W.z += 0.10 * Math.sin(Math.PI * km);
    brazo(1, W, aV3(i.dedos || [-0.05, -0.18, 1]).lerp(dM, km).normalize(), aV3(i.palma || [0, -1, -0.1]).lerp(pM, km).normalize(), i.codo || [0.8, -0.8, 0.1], km > 0.5 ? (i.poseM || 'apoyada') : (i.pose || 'apoyada'), o.alza || 0); return x;
  };
  return { raiz, g, cintura, cabeza, cab, pelos, barba, bigote, arrugas, ropa, brazos, pierna, posar, enCabeza: (p) => { raiz.updateMatrixWorld(true); return cabeza.localToWorld(aV3(p)); } };
}

/** Pasa las piezas a color plano de tres tonos (el contorno lo pone el motor). */
export function aTinta(obj, toon, saltar = []) {
  const hechos = new Map(); obj.traverse((o) => { if (!o.isMesh || saltar.includes(o)) return; const m = o.material; if (!m.isMeshStandardMaterial) return; if (!hechos.has(m)) { const n = toon(m.color, m.map || null, { vertexColors: m.vertexColors, side: m.side }); if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) { n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; } hechos.set(m, n); } o.material = hechos.get(m); });
}

/** Actuación del gancho, igual de clara sin leer: antojo → mordisco → gusto → latigazo → dolor. */
export function actuar(p, t, { mano = 1 } = {}) {
  const S = (a, b) => suave((t - a) / (b - a)); const sube = S(0.62, 1.22); const baja = S(1.98, 2.42); const golpe = S(3.74, 3.88); const duele = S(4.02, 4.34); const tiemble = duele * (0.006 * Math.sin(t * 47) + 0.004 * Math.sin(t * 71)); const late = duele * Math.max(0, Math.sin((t - 4.2) * 7.2)) ** 3;
  const abre = 0.155 * S(0.95, 1.22) * (1 - S(1.40, 1.54)); const mastica = S(2.12, 2.3) * (1 - golpe); const m = Math.sin((t - 2.12) * 11.5); const tira = S(1.62, 1.88) * (1 - baja);
  const feliz = { boca: 0.85 * (1 - S(0.9, 1.2)) + mastica * 0.55, abreBoca: abre + mastica * 0.016 * Math.max(0, m), ladeo: mastica * 0.35 * Math.sin((t - 2.12) * 5.75), ancho: 0.100, ceja: 0.45 - 0.5 * mastica, abre: mez(1.05, 0.62, Math.max(tira, mastica * 0.9)), abajo: 0.25 + 0.35 * mastica, mira: [-0.22 * (1 - sube) - 0.02, -0.30 * (1 - mastica)], luz: 0.2, arriba: 0.40 };
  const susto = { boca: -0.5, abreBoca: 0.074, ladeo: 0, ancho: 0.080, ceja: 1.15, abre: 1.42, abajo: 0, mira: [0.10, 0], luz: 0.75, arriba: 0.10, pena: 0.5, enojo: 0 };
  const dolor = { boca: -0.70, abreBoca: 0.098 + 0.020 * late, ladeo: 0.40, ancho: 0.134, ceja: -0.30, abre: 0.30, abreI: 0.0, abreD: 0.66 - 0.5 * late, abajo: 0.9, mira: [0.15, 0.1], luz: 0.3, arriba: 0.46, pena: 0.35, enojo: 1.05, aprieta: 0.5 };
  const E = {}; for (const k of new Set([...Object.keys(feliz), ...Object.keys(susto), ...Object.keys(dolor)])) { const base = (o) => o[k] ?? ({ abreI: o.abre, abreD: o.abre }[k] ?? 0); const mm = (a, b, q) => (Array.isArray(a) ? a.map((v, i) => mez(v, b[i], q)) : mez(a, b, q)); E[k] = mm(mm(base(feliz), base(susto), golpe), base(dolor), duele); }
  const respira = 0.008 * Math.sin(t * 2.4);
  return p.posar({
    inclina: [mez(mez(0.04 + 0.10 * sube * (1 - baja), -0.16, golpe * (1 - duele)), 0.26 + 0.03 * late, duele) + respira + tiemble, mez(0, -0.10, duele)],
    gira: [mez(-0.02 + 0.10 * mastica * 0.3 - 0.16 * tira, -0.10, golpe) + 0.20 * duele + 0.03 * late, mez(-0.10 * (1 - sube), 0.05, golpe) + tiemble * 2, mez(0.05 * mastica * m * 0.4, -0.27, duele) + tiemble],
    gesto: E, arrugas: duele > 0.5, alza: 0.050 * duele + 0.02 * golpe + 0.012 * late, pieAlza: 0.13 * golpe * (1 - S(4.35, 4.65)) + 0.02 * late,
    pierna: { boca: sube * (1 - baja), lejos: 0.03 * tira, G: [mez(mez(-0.36, -0.13, sube), -0.33, golpe), mez(mez(0.84, 0.74, sube), 0.80, golpe) + 0.012 * Math.sin(t * 3), mez(0.34, 0.37, sube)], A: [mez(-0.22, -0.30, golpe), 0.95, mez(0.18, 0.45, golpe)], F: [mez(0.35, 0.85, sube * (1 - golpe)), 0, 1], mordida: t > 1.54 },
    izq: { mejilla: S(3.86, 4.20) * mano },
  });
}

/** Subtítulo por palabra con letra gruesa y borde oscuro. */
export function crearSubtitulo(contenedor, palabras, { borde = '#2b1a10', activo = '#ffd23f', y = 900 } = {}) {
  const c = document.createElement('div'); c.style.cssText = `position:absolute;left:0;top:${y}px;width:720px;text-align:center;font:900 54px/1.1 "Archivo Black","Inter","Arial Black",sans-serif;color:#fff;-webkit-text-stroke:12px ${borde};paint-order:stroke fill;pointer-events:none;z-index:50;letter-spacing:-.5px`; contenedor.appendChild(c);
  const grupos = []; let g = []; palabras.forEach((p) => { g.push(p); if (g.map((x) => x.txt).join(' ').length > 11 || /[.,]$/.test(p.txt)) { grupos.push(g); g = []; } }); if (g.length) grupos.push(g); let antes = '';
  return (t) => { const q = grupos.filter((x) => x[0].t0 <= t + 0.02).pop() || grupos[0]; const html = q.map((p) => `<span style="color:${t >= p.t0 && t < p.t1 + 0.02 ? activo : '#fff'}">${p.txt.toUpperCase()}</span>`).join(' '); if (html !== antes) { c.innerHTML = html; antes = html; } };
}
export { gauss };
