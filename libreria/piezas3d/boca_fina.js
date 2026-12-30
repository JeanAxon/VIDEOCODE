// Boca por dentro, de verdad: 28 dientes con su forma, encías, paladar, campanilla y lengua. La usa cabeza_cine.js en todos los personajes.
// La malla se hace una vez y se comparte entre todo el elenco; en cada gesto solo se desplaza. Dos calidades: la de siempre y la de acercamiento (`detalle: 1`), que se crea al pedirla.
// Medidas de la cabeza: 1 = 27 cm. Arriba, y = 0 es el filo de los dientes y la encía queda hacia +Y; abajo es su espejo. z = 0 es la cara de los incisivos.
import * as THREE from 'three';
import { mez, lim, suave, gauss, mate, malla, azar } from './malla.js';

// [ancho, alto, fondo, tipo] del centro hacia la muela
const PIEZAS = {
  arriba: [[0.0345, 0.042, 0.024, 'incisivo'], [0.027, 0.037, 0.022, 'incisivo'], [0.030, 0.041, 0.028, 'colmillo'], [0.028, 0.034, 0.034, 'premolar'], [0.027, 0.031, 0.035, 'premolar'], [0.040, 0.029, 0.041, 'muela'], [0.037, 0.027, 0.040, 'muela']],
  abajo: [[0.0215, 0.034, 0.021, 'incisivo'], [0.0235, 0.034, 0.022, 'incisivo'], [0.027, 0.038, 0.026, 'colmillo'], [0.028, 0.033, 0.030, 'premolar'], [0.029, 0.030, 0.032, 'premolar'], [0.043, 0.028, 0.038, 'muela'], [0.041, 0.027, 0.038, 'muela']],
};
const ARCO = { arriba: [0.114, 0.190], abajo: [0.104, 0.180] };
const COL = { esmalte: [0.97, 0.91, 0.80], cuello: [0.88, 0.74, 0.53], filo: [0.93, 0.91, 0.87], encia: [0.70, 0.235, 0.205], borde: [0.80, 0.33, 0.28], paladar: [0.66, 0.24, 0.20], lengua: [0.68, 0.17, 0.155] };
const mezC = (a, b, k) => [mez(a[0], b[0], k), mez(a[1], b[1], k), mez(a[2], b[2], k)];

/** Curva de la encía por longitud: s = 0 al centro, positivo a la izquierda del personaje. Da el punto y hacia dónde mira. */
function crearArco([X, Z]) {
  const N = 400; const L = [0]; const P = []; const e = 2 / 2.5; for (let i = 0; i <= N; i += 1) { const f = (i / N) * Math.PI / 2; P.push([X * Math.sin(f) ** e, -Z * (1 - Math.cos(f) ** e)]); if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
  const en = (a) => { let i = 1; while (i < N && L[i] < a) i += 1; const k = (a - L[i - 1]) / (L[i] - L[i - 1]); return [mez(P[i - 1][0], P[i][0], k), mez(P[i - 1][1], P[i][1], k)]; };
  return (s) => { const a = Math.abs(s); const g = s < 0 ? -1 : 1; const [x, z] = en(a); const q = en(a + 0.006); const p = en(Math.max(0, a - 0.006)); let tx = q[0] - p[0]; let tz = q[1] - p[1]; if (a < 0.006) { tx = 1; tz = mez(0, tz / Math.max(1e-6, tx), a / 0.006); } const l = Math.hypot(tx, tz); return { x: g * x, z, tx: tx / l, tz: (g * tz) / l, nx: (-g * tz) / l, nz: tx / l }; };
}

function crearCubo() { // junta trozos de malla en una sola
  const p = []; const n = []; const c = []; const ix = [];
  return { trozo(q, color, tri) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(tri); g.computeVertexNormals(); const b = p.length / 3; for (const v of q) p.push(v); for (const v of g.attributes.normal.array) n.push(v); for (const v of color) c.push(v); for (const i of tri) ix.push(i + b); g.dispose(); },
    cerrar() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; } };
}
const rejilla = (filas, cols, cerrada, voltea) => { const t = []; const m = cerrada ? cols : cols - 1; for (let j = 0; j < filas - 1; j += 1) for (let i = 0; i < m; i += 1) { const a = j * cols + i; const b = j * cols + ((i + 1) % cols); if (voltea) t.push(a, a + cols, b, b, a + cols, b + cols); else t.push(a, b, a + cols, b, b + cols, a + cols); } return t; };

/** Un diente: corona de cuello estrecho, esquinas redondas y, atrás, cúspides con su surco. */
function diente(cubo, [w, h, d, tipo], lugar, sg, Q, semilla) {
  const q = []; const col = []; const A = Q.vuelta; const lados = Q.lados; const n = tipo === 'incisivo' ? 2.9 : tipo === 'colmillo' ? 2.4 : 3.1; const fino = tipo === 'incisivo' ? 0.34 : tipo === 'colmillo' ? 0.42 : 0.90; const r = Math.min(w * (tipo === 'colmillo' ? 0.30 : 0.17), 0.0062); const anillos = [];
  const W = (v) => (w / 2) * 0.985 * mez(0.76, 1, suave(v / 0.62)); const D = (v) => (d / 2) * mez(1, fino, v ** 1.4);
  for (let j = 0; j <= lados; j += 1) { const v = mez(-0.16, 1 - r / h, j / lados); anillos.push([W(Math.max(0, v)), D(Math.max(0, v)), h * (1 - v), Math.max(0, v), 0]); }
  for (let j = 1; j <= Q.filo; j += 1) { const a = (j / Q.filo) * Math.PI / 2; const c = r * (1 - Math.cos(a)); anillos.push([W(1) - c, Math.max(D(1) * 0.35, D(1) - c * 0.8), r * (1 - Math.sin(a)), 1, 0]); }
  const [Wf, Df] = anillos[anillos.length - 1]; for (let j = 1; j <= Q.tapa; j += 1) { const k = Math.max(0.02, 1 - j / Q.tapa); anillos.push([Wf * k, Df * k, 0, 1, 1]); }
  const tono = 1 - 0.05 * azar(semilla);
  for (const [ww, dd, y, v, tapa] of anillos) for (let i = 0; i < A; i += 1) {
    const a = (i / A) * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a); const lx = ww * Math.sign(c) * Math.abs(c) ** (2 / n); const lz = dd * Math.sign(s) * Math.abs(s) ** (2 / n); const ux = lx / W(1); const uz = lz / D(1); const alto = suave((v - 0.45) / 0.55); let yy = y; let surco = 0;
    if (tipo === 'colmillo') yy += alto * 0.0095 * Math.abs(ux) ** 1.25;
    else if (tipo === 'incisivo') yy += alto * 0.0014 * ux * ux;
    else { surco = Math.max(gauss(uz, 0.26), tipo === 'muela' ? 0.85 * gauss(ux + 0.12 * Math.sign(uz), 0.17) : 0); yy += alto * (0.0072 * surco * (tapa ? 1 : 0.45) + 0.0030 * ux ** 4); }
    const cz = -D(v) + 0.0034 * Math.sin(Math.PI * lim(v * 0.85 + 0.08)) * (1 - 0.5 * ux * ux); const z = lz + cz; const L = lugar; q.push(L.x + L.tx * lx + L.nx * z, sg * yy, L.z + L.tz * lx + L.nz * z);
    let C = mezC(COL.cuello, COL.esmalte, suave((v + 0.05) / 0.55)); if (tipo === 'incisivo' || tipo === 'colmillo') C = mezC(C, COL.filo, 0.7 * suave((v - 0.78) / 0.22)); const o = tono * (1 - 0.42 * suave((Math.abs(lx) / ww - 0.80) / 0.20) * (tapa ? 0 : 1)) * (1 - (Q.fino ? 0.40 : 0.18) * surco * (tapa ? 1 : 0)) * (1 - 0.16 * suave(-L.z / 0.16)); col.push(C[0] * o, C[1] * o * mez(1, 0.93, 1 - o), C[2] * o * mez(1, 0.84, 1 - o));
  }
  cubo.trozo(q, col, rejilla(anillos.length, A, true, sg > 0));
}

function filaDe(cual) { const f = []; for (const g of [1, -1]) { let s = 0; for (const p of PIEZAS[cual]) { f.push({ s: g * (s + p[0] / 2), p }); s += p[0]; } } f.sort((a, b) => a.s - b.s); return { f, largo: PIEZAS[cual].reduce((m, p) => m + p[0], 0) }; }

function quijada(cual, Q) {
  const sg = cual === 'arriba' ? 1 : -1; const arco = crearArco(ARCO[cual]); const { f, largo } = filaDe(cual); const dientes = crearCubo(); const carne = crearCubo();
  f.forEach(({ s, p }, i) => diente(dientes, p, arco(s), sg, Q, i + (sg > 0 ? 0 : 30)));
  /* encía: cresta que abraza cada cuello y sube en pico entre diente y diente */
  const en = (s) => { let i = f.findIndex(({ s: c, p }) => Math.abs(s - c) <= p[0] / 2 + 1e-9); if (i < 0) i = s < 0 ? 0 : f.length - 1; const { s: c, p } = f[i]; const u = lim((s - c) / (p[0] / 2), -1, 1); const ve = f[i + (u < 0 ? -1 : 1)]?.p || p; const k = Math.abs(u); return { m: mez(p[1] - 0.0035, 0.60 * (p[1] + ve[1]) / 2, k ** 2.6), d: mez(p[2], (p[2] + ve[2]) / 2, k * k), k }; };
  const NS = Q.encia; const fuera = largo + 0.012; const corte = (e) => { const b = 1 - e.k * e.k; const r = 0.0035 * e.k ** 3; return [[0.007, 0.062, 0], [0.0125 + 0.002 * b, 0.040, 0], [0.0105 + 0.0035 * b, 0.022, 0], [0.0070 + 0.002 * b, 0.010, 0.3], [0.0050 - r, 0.0030, 0.8], [0.0022 - r, 0, 1], [-0.0040, 0.0028, 0.6], [-e.d * 0.5, 0.0045, 0], [-e.d + 0.004, 0.0028, 0.6], [-e.d - 0.0022, 0, 1], [-e.d - 0.0060, 0.0040, 0.6], [-e.d - 0.0095, 0.014, 0.2], [-e.d - 0.0115, 0.030, 0]]; };
  const q = []; const col = []; const M = 13; const dentro = []; for (let i = 0; i <= NS; i += 1) { const s = mez(-fuera, fuera, i / NS); const L = arco(s); const e = en(s); corte(e).forEach(([z, y, b], j) => { const Y = e.m + y; const X = L.x + L.nx * z; const Zz = L.z + L.nz * z; q.push(X, sg * Y, Zz); if (j === M - 1) dentro.push([X, Y, Zz]); const C = mezC(COL.encia, COL.borde, b); const o = (1 - 0.40 * suave(-L.z / 0.17)) * (1 - 0.18 * e.k ** 4) * (y > 0.05 ? 0.75 : 1); col.push(C[0] * o, C[1] * o, C[2] * o); }); }
  carne.trozo(q, col, rejilla(NS + 1, M, false, sg < 0));
  /* paladar arriba, suelo de la boca abajo: tiras de lado a lado entre las dos orillas de la encía */
  const h = NS / 2; const T = Q.techo; const p2 = []; const c2 = []; const filas = []; for (let i = 0; i <= h; i += Q.salto) filas.push([dentro[h - i], dentro[h + i], 0]); const fin = filas[filas.length - 1]; if (sg > 0) for (let k = 1; k <= 5; k += 1) filas.push([[fin[0][0] * (1 - 0.05 * k), fin[0][1] - 0.004 * k * k * 0.5, fin[0][2] - 0.017 * k], [fin[1][0] * (1 - 0.05 * k), fin[1][1] - 0.004 * k * k * 0.5, fin[1][2] - 0.017 * k], k / 5]);
  for (const [A, B, velo] of filas) for (let i = 0; i <= T; i += 1) { const k = i / T; const u = k * 2 - 1; const hondo = suave(-A[2] / 0.10); const cup = (sg > 0 ? 0.046 : 0.006) * hondo * (1 - 0.45 * velo) * Math.sqrt(Math.max(0, 1 - u * u)); const z = mez(A[2], B[2], k); const raf = sg > 0 && Q.fino ? 0.0016 * Math.sin(z * 520 + 6 * Math.abs(u)) * suave((z + 0.105) / 0.03) * suave((0.92 - Math.abs(u)) / 0.2) * suave(Math.abs(u) / 0.12) : 0; p2.push(mez(A[0], B[0], k), sg * (A[1] + cup - raf), z); const o = (1 - 0.62 * suave(-z / 0.20)) * (1 - 0.10 * gauss(u, 0.05)); c2.push(COL.paladar[0] * o, COL.paladar[1] * o, COL.paladar[2] * o); }
  carne.trozo(p2, c2, rejilla(filas.length, T + 1, false, sg > 0));
  if (sg > 0) { const p3 = []; const c3 = []; const z0 = -0.122; const y0 = fin[0][1] + 0.030; for (let j = 0; j <= 10; j += 1) for (let i = 0; i < 12; i += 1) { const v = j / 10; const a = (i / 12) * Math.PI * 2; const r = 0.0105 * Math.sqrt(Math.max(0.0001, 1 - (Math.max(0, v - 0.55) / 0.45) ** 2)) * mez(1.5, 0.95, suave(v / 0.5)); p3.push(r * Math.cos(a), y0 - v * 0.042, z0 + r * Math.sin(a)); c3.push(0.34, 0.085, 0.075); } carne.trozo(p3, c3, rejilla(11, 12, true, false)); }
  return { dientes: dientes.cerrar(), carne: carne.cerrar() };
}

function lengua(Q) {
  const c = crearCubo(); const q = []; const col = []; const A = Q.lenguaA; const B = Q.lenguaB;
  for (let j = 0; j <= B; j += 1) for (let i = 0; i < A; i += 1) { const v = j / B; const th = Math.PI * mez(0.004, 0.996, v); const a = (i / A) * Math.PI * 2; const pz = Math.cos(th); const rr = Math.sin(th) ** 0.72; const x = 0.061 * rr * Math.cos(a) * mez(1, 0.84, suave(pz)); const ar = Math.sin(a); const z = -0.128 + 0.090 * pz; let y = 0.018 * rr * Math.sign(ar) * Math.abs(ar) ** 0.8; const ar1 = lim(ar); y += -0.012 + 0.014 * suave(-pz * 0.8 + 0.3) - 0.0062 * gauss(x, 0.0085) * ar1 * suave((0.95 - Math.abs(pz)) / 0.3); if (Q.fino) y += 0.0009 * ar1 * (azar(i * 57 + j * 131) - 0.5); q.push(x, y, z); const o = (1 - 0.55 * suave((-z - 0.06) / 0.13)) * (1 - 0.22 * gauss(x, 0.006) * ar1) * (ar < 0 ? 0.72 : 1) * (Q.fino ? 0.95 + 0.10 * azar(i * 31 + j * 17) : 1); const s = 0.10 * ar1 * suave((0.045 - Math.abs(x)) / 0.02); col.push((COL.lengua[0] + s * 0.5) * o, (COL.lengua[1] + s) * o, (COL.lengua[2] + s) * o); }
  c.trozo(q, col, rejilla(B + 1, A, true, true)); return c.cerrar();
}

const CALIDAD = {
  normal: { vuelta: 12, lados: 4, filo: 2, tapa: 2, encia: 84, salto: 6, techo: 8, lenguaA: 18, lenguaB: 14, fino: false },
  cerca: { vuelta: 32, lados: 12, filo: 5, tapa: 8, encia: 336, salto: 4, techo: 36, lenguaA: 64, lenguaB: 72, fino: true },
};
const HECHAS = {};
/** Las mallas de una calidad, hechas una sola vez para todo el elenco. */
function moldes(nivel) { if (!HECHAS[nivel]) { const Q = CALIDAD[nivel]; const a = quijada('arriba', Q); const b = quijada('abajo', Q); HECHAS[nivel] = { dArriba: a.dientes, eArriba: a.carne, dAbajo: b.dientes, eAbajo: b.carne, lengua: lengua(Q) }; } return HECHAS[nivel]; }

/** `poner(o)`: o = { nivel, z, fA, fB, arriba, abajo, curva(x), abre, saca }: sitio de los dos filos, [retiro, curva] de cada fila, cómo se curva la sonrisa, cuánto se separan y cuánto sale la lengua. */
export function crearBocaFina({ escala = 1 } = {}) {
  const g = new THREE.Group(); const niveles = {};
  const M = { d: mate('#ffffff', { roughness: 0.30, clearcoat: 0.30, clearcoatRoughness: 0.22, vertexColors: true, emissive: '#3a3026', side: THREE.DoubleSide }), e: mate('#ffffff', { roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.30, vertexColors: true, emissive: '#1c0605', side: THREE.DoubleSide }), l: mate('#ffffff', { roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.40, vertexColors: true, emissive: '#1c0605', side: THREE.DoubleSide }) };
  // hacia la garganta llega menos luz: sin esto, las muelas brillan como metal
  const uZ = { value: 0 }; const uFondo = { value: 1 }; const uNada = { value: 0 }; const HONDO = new THREE.Color(0.34, 0.15, 0.12); const uTono = { value: HONDO.clone() }; const CLARO = new THREE.Color(0.66, 0.54, 0.46); /* con la boca muy abierta se ven las muelas: en penumbra, no podridas */ // uFondo: muelas oscuras y cálidas en los planos normales; en los de dentista se ven enteras
  for (const m of Object.values(M)) { m.onBeforeCompile = (s) => { s.uniforms.uZ = uZ; s.uniforms.uFondo = m === M.d ? uFondo : uNada; s.uniforms.uTono = uTono; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHondo; uniform float uZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHondo = position.z - uZ;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHondo; uniform float uFondo; uniform vec3 uTono;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    { float k = smoothstep(-0.115, -0.015, vHondo); reflectedLight.directSpecular *= mix(0.06, 1.0, k); reflectedLight.indirectSpecular *= mix(0.10, 1.0, k); reflectedLight.directDiffuse *= mix(0.80, 1.0, k); vec3 fo = mix(vec3(1.0), mix(uTono, vec3(1.0), smoothstep(-0.070, -0.022, vHondo)), uFondo); reflectedLight.directDiffuse *= fo; reflectedLight.indirectDiffuse *= fo; reflectedLight.directSpecular *= fo; reflectedLight.indirectSpecular *= fo; clearcoatSpecularDirect *= mix(0.05, 1.0, k); clearcoatSpecularIndirect *= mix(0.08, 1.0, k); }`); }; m.customProgramCacheKey = () => 'boca_fina_3'; }
  const crear = (nivel) => { const F = moldes(nivel); const G = new THREE.Group(); const partes = Object.entries(F).map(([k, base]) => { const q = new THREE.BufferGeometry(); q.setIndex(base.index); q.setAttribute('normal', base.attributes.normal); q.setAttribute('color', base.attributes.color); q.setAttribute('position', base.attributes.position.clone()); const m = malla(q, k[0] === 'd' ? M.d : k[0] === 'e' ? M.e : M.l); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; G.add(m); return { m, q0: base.attributes.position.array, q, k, alto: /Arriba$/.test(k) }; }); g.add(G); return { G, partes }; };
  const poner = ({ nivel = 'normal', z, arriba, abajo, curva, curvaArriba = curva, sube = 0, tope = 9, estirada = 1, abre = 0, saca = 0, piel = null, fA = [z, 0], fB = [z - 0.011, 0], sinAbajo = false }) => {
    uFondo.value = nivel === 'cerca' ? 0 : 1; uTono.value.copy(HONDO).lerp(CLARO, suave((abre - 0.030) / 0.030)); niveles[nivel] ??= crear(nivel); for (const [k, v] of Object.entries(niveles)) v.G.visible = k === nivel; for (const { m, k } of niveles[nivel].partes) if (/Abajo$/.test(k)) m.visible = !sinAbajo;
    const corta = lim((-0.038 * escala - (z - 0.118 - fB[0])) / (0.180 * escala), 0.35, 1); // la lengua se recoge entera para caber delante de la garganta
    for (const { q0, q, k, alto } of niveles[nivel].partes) {
      const P = q.attributes.position; const p = P.array; const len = k === 'lengua';
      for (let i = 0; i < p.length; i += 3) {
        const x = q0[i] * escala * (len ? 1 : estirada); let y = q0[i + 1] * escala; let zz = q0[i + 2] * escala;
        if (len && saca) { const f = suave((q0[i + 2] + 0.150) / 0.09); zz += 0.105 * saca * f; y += saca * (0.038 * suave((q0[i + 2] + 0.165) / 0.05) - 0.030 * suave((q0[i + 2] + 0.072) / 0.035)); /* pasa por encima de los dientes y cae sobre el labio */ }
        y += (alto ? curvaArriba : curva)(x) + (alto ? arriba : abajo + abre * 0.62 * lim(-zz / 0.19)); if (alto && sube) y = Math.max(y, Math.min(tope, y + sube * suave((-q0[i + 2] - 0.012) / 0.075))); /* con la cabeza hacia atrás, las muelas de arriba parecían colgar sueltas; nunca suben hasta el ojo */ if (len) y += 0.42 * abre * suave(-zz / 0.15); if (len) zz = -0.038 * escala + (zz + 0.038 * escala) * corta; zz += alto ? fA[0] - fA[1] * x * x : fB[0] - fB[1] * x * x; uZ.value = z; if (piel && k[0] === 'e' && Math.abs(x) < 0.17) zz = Math.min(zz, piel(x, y) - 0.007); /* solo la encía cede contra la piel */ p[i] = x; p[i + 1] = y; p[i + 2] = zz; // al abrir, la quijada gira: atrás baja menos
      }
      P.needsUpdate = true;
    }
  };
  const arco = ARCO.arriba.map((v) => v * escala); const fondo = (x) => arco[1] * (1 - Math.max(0, 1 - lim(Math.abs(x) / arco[0]) ** 2.5) ** 0.4); // cuánto se mete la fila de dientes a esa distancia del centro
  return { g, poner, fondo, medio: arco[0], triangulos: (n = 'normal') => Object.values(moldes(n)).reduce((s, q) => s + q.index.count / 3, 0) };
}
