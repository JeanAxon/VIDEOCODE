// Personajes del video sobre un mismo esqueleto: niño, papá y médico.
// Orden: huesos (cadera, torso, cabeza, brazos y piernas con cinemática inversa) → ropa y cara encima.
// Frente = +Z, izquierda del personaje = +X. El ojo de las dos pupilas del niño es SIEMPRE el izquierdo (+X).
import * as THREE from 'three';
import { crearGlobo } from './ojo.js';
import { crearMano } from './mano.js';
import { V3, aV3, mez, lim, suave, gauss, mate, paño, malla, bola, crearTubo, tubo, lienzo } from './malla.js';

const PIEL = '#df9670';
const FICHAS = {
  nino: {
    piel: PIEL, pelo: '#3a2114', R: 0.4, cara: { ancho: 1.02, alto: 1.05, fondo: 0.95, afina: 0.20, menton: 0, barba: 0 }, ojo: { x: 0.158, y: 0, r: 0.128 }, nariz: { r: 0.046, y: -0.098, ex: 1.08, ey: 0.86, ez: 0.9 }, ceja: 1, bocaY: -0.245,
    iris: { ext: '#1f6f86', med: '#5fc0c4', int: '#d49a4a', anillo: '#d9954e' }, dosPupilas: true,
    hombro: [0.185, 0.505, 0], cuello: 0.60, cabezaY: 0.98, brazo: [0.265, 0.27], pierna: [0.40, 0.46], cadera: 0.12, tobillo: 0.075, mano: 1.22,
    torso: [[0, -0.05], [0.2, -0.045], [0.25, 0.0], [0.262, 0.05], [0.246, 0.18], [0.226, 0.34], [0.213, 0.45], [0.175, 0.545], [0.11, 0.6], [0.08, 0.615]], hondo: 0.8,
    rBrazo: [0.05, 0.047, 0.041, 0.034], rManga: [0.078, 0.088, 0.092], rPierna: [0.066, 0.06, 0.05], rMuslo: [0.112, 0.105, 0.094], rCuello: 0.078,
  },
  papa: {
    piel: '#d98f69', pelo: '#2f1b11', R: 0.4, cara: { ancho: 0.98, alto: 1.16, fondo: 0.95, afina: 0.11, menton: 1, barba: 1 }, ojo: { x: 0.142, y: 0.012, r: 0.104 }, nariz: { r: 0.056, y: -0.105, ex: 1.0, ey: 1.12, ez: 1.12 }, ceja: 1.25, bocaY: -0.262,
    iris: { ext: '#3a1c0c', med: '#8a4e22', int: '#c98a3e', anillo: '#a8642c' }, dosPupilas: false,
    hombro: [0.29, 0.74, 0], cuello: 0.86, cabezaY: 1.27, brazo: [0.42, 0.40], pierna: [0.60, 0.64], cadera: 0.145, tobillo: 0.09, mano: 1.42,
    torso: [[0, -0.05], [0.22, -0.045], [0.275, 0.0], [0.288, 0.08], [0.285, 0.25], [0.30, 0.46], [0.312, 0.62], [0.27, 0.755], [0.15, 0.845], [0.10, 0.87]], hondo: 0.76,
    rBrazo: [0.066, 0.063, 0.055, 0.046], rManga: [0.098, 0.096, 0.086, 0.078, 0.076], rPierna: [0.106, 0.094, 0.082], rMuslo: [0.135, 0.126, 0.110], rCuello: 0.105,
  },
};
FICHAS.medico = { ...FICHAS.papa, piel: '#c98863', pelo: '#54402f', cara: { ...FICHAS.papa.cara, barba: 0, menton: 0.6 } };

FICHAS.otra = { ...FICHAS.papa, piel: '#c07c55', pelo: '#cfc8bf', rizos: true, cara: { ...FICHAS.papa.cara, barba: 0, menton: 0.35 }, ojo: { x: 0.150, y: 0.006, r: 0.116 }, ceja: 0.72, iris: { ext: '#4d565d', med: '#a9b3b8', int: '#c9c2a8', anillo: '#8f979b' }, dosPupilas: true, falsa: true };

// Adultos de este video: cabeza más chica que en los niños, ojos menores y cuello visible.
FICHAS.el = { ...FICHAS.papa, piel: '#c98a63', pelo: '#1c1210', rizos: true, esc: 0.8, cabezaY: 1.26, cara: { ancho: 0.95, alto: 1.16, fondo: 0.95, afina: 0.08, menton: 1, barba: 1.5 }, ojo: { x: 0.138, y: 0.012, r: 0.090 }, nariz: { r: 0.052, y: -0.098, ex: 1.02, ey: 0.82, ez: 1.05 }, nar: '#c98a63', ceja: 1.2,
  iris: { ext: '#1c0e08', med: '#4a2a16', int: '#7a4a26', anillo: '#5c3519' } };
FICHAS.ella = { ...FICHAS.papa, piel: '#b87650', pelo: '#2a1512', melena: true, pestanas: true, esc: 0.77, cabezaY: 1.17, cuello: 0.80, cara: { ancho: 0.93, alto: 1.09, fondo: 0.95, afina: 0.27, menton: 0.45, barba: 0 }, ojo: { x: 0.142, y: 0.004, r: 0.102 }, nariz: { r: 0.041, y: -0.10, ex: 0.98, ey: 0.80, ez: 1.0 }, nar: '#b87650', labio: '#9c2338', ceja: 0.74, bocaY: -0.25,
  iris: { ext: '#1c0e08', med: '#5a3216', int: '#8a5528', anillo: '#6a3d1c' },
  hombro: [0.225, 0.675, 0], brazo: [0.385, 0.365], pierna: [0.58, 0.62], cadera: 0.12, mano: 1.2, hondo: 0.76,
  torso: [[0, -0.05], [0.2, -0.045], [0.25, 0.0], [0.252, 0.06], [0.200, 0.25], [0.222, 0.42], [0.245, 0.54], [0.215, 0.68], [0.13, 0.765], [0.085, 0.79]],
  rBrazo: [0.054, 0.050, 0.043, 0.035], rManga: [0.075, 0.074, 0.070], rPierna: [0.080, 0.072, 0.052], rMuslo: [0.115, 0.102, 0.084], rCuello: 0.074 };

// La familia de esta historia. `escala` mantiene la proporción real de estaturas (novio 1,63 · hija 1,60 · hermano 1,79).
FICHAS.novio = { ...FICHAS.el, rizos: false, piel: '#d39a72', nar: '#d39a72', pelo: '#2b1812', bigote: true, cara: { ancho: 0.97, alto: 1.10, fondo: 0.95, afina: 0.12, menton: 0.7, barba: 0 }, ojo: { x: 0.142, y: 0.008, r: 0.098 }, ceja: 1.05 };
FICHAS.hermano = { ...FICHAS.el, piel: '#bd7f58', nar: '#bd7f58', cabezaY: 1.34, cuello: 0.865, cara: { ancho: 0.92, alto: 1.2, fondo: 0.95, afina: 0.08, menton: 1, barba: 0.5 } };
FICHAS.hija = { ...FICHAS.ella, piel: '#c38660', nar: '#c38660', pelo: '#4a2417', labio: '#b23a48' };
FICHAS.suegra = { ...FICHAS.ella, rManga: [0.082, 0.080, 0.070, 0.062, 0.058], piel: '#bb7d57', nar: '#bb7d57', pelo: '#b9b4bb', ceja: 0.85, melena: false, mono: true, lentes: true, arrugas: true, labio: '#a3283c', cara: { ancho: 0.98, alto: 1.06, fondo: 0.95, afina: 0.14, menton: 0.5, barba: 0 }, nariz: { r: 0.050, y: -0.10, ex: 1.02, ey: 0.85, ez: 1.08 },
  torso: [[0, -0.05], [0.24, -0.045], [0.30, 0.0], [0.305, 0.08], [0.275, 0.25], [0.275, 0.42], [0.275, 0.54], [0.235, 0.68], [0.14, 0.765], [0.09, 0.79]] };
const COLOR_ROPA = { novio: '#1f8f7c', hermano: '#c4472f', hija: '#e39a22', suegra: '#74409a' };

const EXPRESION = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abreI: null, abreD: null, abajo: 0, boca: 0, ancho: 0.06, abreBoca: 0, arriba: 0.5, ladeo: 0, dientes: 0, mira: [0, 0], luz: 0.2 };

export function crearPersona(tipo, { ropa = tipo === 'nino' ? 'bata' : tipo === 'medico' ? 'medico' : 'camisa' } = {}) {
  const F = FICHAS[tipo]; const { R } = F; const medico = tipo === 'medico'; const nino = tipo === 'nino';
  const raiz = new THREE.Group(); const torso = new THREE.Group(); const cabeza = new THREE.Group(); raiz.add(torso); torso.add(cabeza); cabeza.rotation.order = 'YXZ'; const esc = F.esc || 1; cabeza.scale.setScalar(esc);
  const brillo = { roughness: 0.55, sheenColor: new THREE.Color('#ff7a55'), sheen: 0.22 };
  const pielV = mate(F.piel, { ...brillo, vertexColors: true }); const piel = mate(F.piel, brillo); const parpado = mate(F.piel, { ...brillo, side: THREE.DoubleSide });
  const pelo = mate(F.pelo, { roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 });

  /* ---------------------------------------------------------------- cabeza */
  const c = F.cara; const OX = F.ojo.x; const OY = F.ojo.y; const RO = F.ojo.r;
  const moldear = (nx, ny, nz) => {
    let x = nx * R * c.ancho; let y = ny * R * c.alto; let z = nz * R * c.fondo; const f = Math.max(0, nz); const ab = Math.max(0, -ny);
    x *= 1 - c.afina * ab ** 2.2; z *= 1 - 0.05 * ab;
    const mej = f * (gauss(Math.abs(x) - 0.215, 0.10) * gauss(y + 0.165, 0.095)) * (nino ? 1 : 0.55); x += Math.sign(x) * 0.03 * mej; z += 0.035 * mej;
    z += (0.03 + 0.022 * c.menton) * f * gauss(x, 0.09 + 0.03 * c.menton) * gauss(y + 0.34 + 0.03 * c.menton, 0.06);
    if (c.menton) { z += 0.016 * f * gauss(Math.abs(x) - OX, 0.10) * gauss(y - 0.12, 0.05); x += Math.sign(x) * 0.022 * c.menton * gauss(y + 0.26, 0.09) * (1 - f * 0.4); }
    if (!nino) { const pu = lim((0.07 - y) / 0.10) * lim((y + 0.16) / 0.03); z += f * pu * gauss(x, 0.034) * mez(0.026, 0.05, lim((0.05 - y) / 0.13)); }
    // la cuenca es honda por arriba y casi plana por abajo: así el párpado inferior no dibuja una bolsa
    z -= 0.045 * (RO / 0.128) * (y < OY ? mez(1, 0.12, lim((OY - y) / (RO * 0.75))) : 1) * f * gauss(Math.hypot(Math.abs(x) - OX, (y - OY) * 0.95), RO * 0.9);
    return [x, y, z];
  };
  /** Profundidad de la cara en (x, y): sirve para posar boca, cejas y nariz sobre la piel. */
  const zCara = (x, y) => { let nx = x / (R * c.ancho); let ny = y / (R * c.alto); let z = 0; for (let i = 0; i < 9; i += 1) { const s = nx * nx + ny * ny; if (s > 0.96) { const k = Math.sqrt(0.96 / s); nx *= k; ny *= k; } const q = moldear(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))); z = q[2]; nx += (x - q[0]) / (R * c.ancho); ny += (y - q[1]) / (R * c.alto); } return z; };
  {
    const geo = new THREE.SphereGeometry(1, 144, 108); const p = geo.attributes.position; const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 1) {
      const nz = p.getZ(i); const [x, y, z] = moldear(p.getX(i), p.getY(i), nz); p.setXYZ(i, x, y, z); const f = Math.max(0, nz);
      const rub = f * gauss(Math.hypot(Math.abs(x) - 0.235, (y + 0.155) * 1.25), 0.085); const nar = f * gauss(Math.hypot(x, y + 0.095), 0.06) * 0.6; const k = Math.min(1, (rub * 0.75 + nar) * (nino ? 1 : 0.7));
      // barba de un día: mandíbula y bigote, con el borde difuminado
      const mand = lim((-(y + 0.150) - 0.35 * Math.max(0, 0.20 - Math.abs(x))) / 0.06) * lim((nz + 0.45) / 0.3); const big = f * gauss(y + 0.198, 0.026) * lim((0.125 - Math.abs(x)) / 0.04); const men = f * lim((-(y + 0.31)) / 0.03);
      const b = c.barba * 0.5 * Math.min(1, Math.max(mand, big, men));
      col[i * 3] = 1 - 0.62 * b; col[i * 3 + 1] = (1 - 0.30 * k) * (1 - 0.56 * b); col[i * 3 + 2] = (1 - 0.30 * k) * (1 - 0.42 * b);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); cabeza.add(malla(geo, pielV));
  }
  let matNariz; const matOreja = mate(F.nar || (tipo === 'otra' ? '#a9643f' : '#cf7f62')); const n = F.nariz; const zN = zCara(0, n.y);
  cabeza.add(bola(n.r, matNariz = mate(F.nar ? F.nar : nino ? '#dc8a66' : tipo === 'otra' ? '#b8714e' : '#d2835f', { roughness: 0.45, sheen: 0.22, sheenColor: new THREE.Color('#ff7f5b') }), 0, n.y, zN + n.r * (F.esc ? 0.06 : 0.32), n.ex, n.ey, n.ez));
  for (const s of [-1, 1]) {
    const o = bola(0.082, piel, s * R * c.ancho, -0.035, -0.02, 0.42, 1, 0.78); o.rotation.z = -s * 0.16; cabeza.add(o, bola(0.05, matOreja, s * (R * c.ancho + 0.026), -0.035, 0.008, 0.3, 1, 0.75));
  }

  /* pelo: casquete + mechones gruesos */
  {
    const cas = new THREE.SphereGeometry(1, 200, 160); const q = cas.attributes.position; const af = nino ? 1 : 0.985;
    for (let i = 0; i < q.count; i += 1) {
      const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i);
      let d; // distancia al borde del pelo: positiva por dentro
      if (nino) d = y - (z > 0 ? 0.50 + 0.16 * z - 0.55 * Math.max(0, Math.abs(x) - 0.62) * 2 : -0.55);
      else { // frente y patilla en una sola curva, nuca recta y un hueco redondo que despeja la oreja
        const ax = Math.abs(x); const sien = 0.56 + 0.06 * z - 2.3 * Math.max(0, ax - 0.70); const linea = z > 0.05 ? sien : mez(-0.13, -0.50, lim((0.05 - z) / 0.30)); const cae = z > 0.05 && ax > 0.70 ? Math.hypot(1, 2.3 * z) : 1;
        const hz = z + 0.055; const hy = y + 0.03; d = Math.min((y - linea) / cae, hy > 0 ? Math.hypot(hz, hy) - 0.235 : Math.abs(hz) - 0.235);
      }
      const k = mez(0.9, 1.085 * af, suave(d / (nino ? 0.05 : 0.075) + 0.5)); const on = 1 + 0.018 * Math.sin(Math.atan2(x, z) * 16); q.setXYZ(i, x * R * c.ancho * k * on, y * R * c.alto * 1.015 * k, z * R * c.fondo * k * on);
    }
    cas.computeVertexNormals(); if (!medico) cabeza.add(malla(cas, pelo));
    if (nino) {
      const mech = [[-0.27, 0.235, 0.24, -0.33, 0.12, 0.27], [-0.18, 0.29, 0.29, -0.22, 0.165, 0.365], [-0.08, 0.32, 0.31, -0.10, 0.19, 0.40], [0.03, 0.325, 0.31, 0.0, 0.205, 0.405], [0.13, 0.31, 0.30, 0.12, 0.185, 0.395], [0.22, 0.27, 0.27, 0.25, 0.155, 0.335], [0.29, 0.21, 0.22, 0.345, 0.10, 0.235]];
      mech.forEach(([x, y, z, a, b, d], i) => cabeza.add(tubo([V3(x * 0.6, y + 0.12, z - 0.12), V3(x, y + 0.03, z + 0.03), V3((x + a) / 2 + 0.02, (y + b) / 2 + 0.01, (z + d) / 2 + 0.025), V3(a + 0.03, b, d)], [0.05, 0.066, 0.05, 0.007 + 0.002 * (i % 2)], pelo, 24)));
      for (const [x, a] of [[-0.05, -0.10], [0.03, 0.05], [0.09, 0.19]]) cabeza.add(tubo([V3(x, 0.40, -0.02), V3(x + a * 0.4, 0.485, -0.01), V3(x + a, 0.525, 0.03)], [0.055, 0.036, 0.006], pelo, 20));
    } else if (F.melena) {
      // melena suelta con raya a un lado: cubre las orejas y cae hasta los hombros
      const m = (p, q, seg = 40) => cabeza.add(tubo(p.map((v) => V3(...v)), q, pelo, seg, 24));
      for (const s of [-1, 1]) {
        m([[0.10, 0.415, 0.12], [0.10 + s * 0.17, 0.36, 0.23], [s * 0.335, 0.20, 0.215], [s * 0.405, -0.06, 0.11], [s * 0.405, -0.36, 0.07], [s * 0.37, -0.64, 0.10]], [0.05, 0.085, 0.085, 0.080, 0.085, 0.015]);
        m([[0.08, 0.44, 0.0], [s * 0.27, 0.37, 0.05], [s * 0.42, 0.10, 0.0], [s * 0.44, -0.25, -0.05], [s * 0.42, -0.70, 0.0]], [0.06, 0.10, 0.11, 0.12, 0.02]);
        m([[0.03, 0.44, -0.08], [s * 0.20, 0.36, -0.20], [s * 0.30, 0.0, -0.31], [s * 0.30, -0.40, -0.27], [s * 0.27, -0.78, -0.18]], [0.08, 0.13, 0.15, 0.15, 0.03]);
      }
      m([[0, 0.42, -0.14], [0, 0.25, -0.33], [0, -0.1, -0.38], [0, -0.45, -0.31], [0, -0.82, -0.22]], [0.10, 0.15, 0.17, 0.17, 0.04]);
    } else if (F.rizos) {
      // pelo corto y rizado: bolitas repartidas sobre el casquete, con la oreja despejada
      for (let i = 0; i < 260; i += 1) {
        const y = 1 - (2 * (i + 0.5)) / 260; const a = i * 2.39996; const h = Math.sqrt(1 - y * y); const x = Math.cos(a) * h; const z = Math.sin(a) * h; const ax = Math.abs(x);
        if (y < (z > 0.05 ? 0.58 - 2.2 * Math.max(0, ax - 0.72) : -0.40) || Math.hypot(z + 0.05, y + 0.06) < 0.30 || (F.esc && y < -0.05 && z > -0.42)) continue;
        cabeza.add(bola(0.052 + 0.012 * Math.sin(i * 7.3), pelo, x * R * c.ancho * 1.06, y * R * c.alto * 1.06, z * R * c.fondo * 1.06));
      }
    } else if (F.mono) {
      // pelo recogido: mechones que van de la frente al moño
      for (let i = 0; i < 9; i += 1) { const u = (i / 8) * 2 - 1; cabeza.add(tubo([V3(u * 0.33, 0.255 - 0.10 * u * u, 0.265 - 0.17 * u * u), V3(u * 0.31, 0.385 - 0.09 * u * u, 0.10 - 0.05 * u * u), V3(u * 0.17, 0.455, -0.10), V3(0, 0.46, -0.20)], [0.040, 0.058, 0.055, 0.03], pelo, 24)); }
      cabeza.add(bola(0.155, pelo, 0, 0.52, -0.17, 1, 0.92, 1), tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return V3(Math.sin(a) * 0.115, 0.445, -0.17 + Math.cos(a) * 0.115); }), [0.026, 0.026], mate('#74409a'), 40, 10));
    } else if (!medico) {
      // peinado hacia un lado, con la frente despejada
      for (let i = 0; i < 8; i += 1) { const u = i / 7; const x = mez(0.24, -0.27, u); const h = 0.30 + 0.085 * Math.sin(Math.PI * (0.15 + 0.75 * u)); cabeza.add(tubo([V3(x + 0.05, h + 0.02, 0.10), V3(x + 0.02, h + 0.065, 0.24), V3(x - 0.05, h + 0.055, 0.315 - 0.05 * Math.abs(u - 0.4)), V3(x - 0.135, h + 0.0, 0.29 - 0.10 * u * u)], [0.062, 0.066, 0.052, 0.008], pelo, 24)); }
      for (const s of [-1, 1]) cabeza.add(tubo([V3(s * 0.352, 0.10, 0.100), V3(s * 0.380, 0.0, 0.104), V3(s * 0.378, -0.085, 0.104)], [0.034, 0.028, 0.010], pelo, 14));
    }
  }

  if (F.bigote) for (const s of [-1, 1]) cabeza.add(tubo([V3(s * 0.004, -0.186, zCara(0, -0.186) + 0.012), V3(s * 0.05, -0.183, zCara(0.05, -0.183) + 0.016), V3(s * 0.10, -0.205, zCara(0.10, -0.205) + 0.010), V3(s * 0.135, -0.228, zCara(0.135, -0.228) + 0.004)], [0.020, 0.027, 0.020, 0.005], pelo, 24));
  if (F.arrugas) for (const s of [-1, 1]) { const m = mate('#8f5638'); for (const p of [[[0.092, -0.150], [0.122, -0.195], [0.124, -0.245]], [[0.255, -0.02], [0.285, -0.012]], [[0.255, -0.045], [0.285, -0.055]]]) { const l = tubo(p.map(([x, y]) => V3(s * x, y, zCara(s * x, y) - 0.0005)), [0.002, 0.0038, 0.002], m, 14, 8); l.castShadow = false; cabeza.add(l); } }
  if (F.lentes) { const m = mate('#3a1530', { roughness: 0.25, clearcoat: 0.8 }); const zl = zCara(0, 0) + 0.040; for (const s of [-1, 1]) { const a = malla(new THREE.TorusGeometry(0.118, 0.0095, 12, 48), m, s * 0.146, -0.004, zl - 0.018); a.rotation.y = s * 0.20; a.scale.set(1.04, 0.92, 1); a.castShadow = false; const p = tubo([V3(s * 0.262, 0.02, zl - 0.045), V3(s * 0.385, 0.012, 0.12), V3(s * 0.41, 0.0, -0.02)], [0.008, 0.008, 0.007], m, 16, 8); p.castShadow = false; cabeza.add(a, p); } cabeza.add(tubo([V3(-0.032, 0.012, zl), V3(0, 0.022, zl + 0.008), V3(0.032, 0.012, zl)], [0.008, 0.008, 0.008], m, 10, 8)); }

  /* ojos */
  const ojos = [-1, 1].map((s) => {
    const g = new THREE.Group(); const hondo = RO * 0.8125; g.position.set(s * OX, OY, R * c.fondo * Math.sqrt(Math.max(0.02, 1 - (OX / (R * c.ancho)) ** 2 - (OY / (R * c.alto)) ** 2)) - hondo); cabeza.add(g);
    const globo = crearGlobo({ radio: RO, rIris: nino ? 0.66 : 0.60, venas: 0, suave: 0.5, esclera: '#f4f1ee', ...F.iris, anchoAnillo: 0.075, fuerzaAnillo: nino ? 0.75 : 0.45 }); g.add(globo.malla);
    if (!(F.dosPupilas && s > 0)) globo.pupilas = (k) => { const r = 0.44 * (1 - 0.5 * k); globo.u.uP1.value.set(0, 0, r, 0); globo.u.uP2.value.set(0, 0, r, 0); };
    else if (F.falsa) { globo.u.uP1.value.set(-0.20, 0.02, 0.26, 0); globo.u.uP2.value.set(0.42, -0.06, 0.17, 0); globo.pupilas = (k) => { globo.u.uP1.value.z = 0.26 * (1 - 0.5 * k); }; } else globo.pupilas = (k) => { const e = 1 - 0.55 * k; globo.u.uP1.value.z = 0.30 * e; globo.u.uP2.value.z = 0.225 * e; }; // un solo valor mueve las dos
    const med = (r, ini, lar) => new THREE.SphereGeometry(RO * r, 64, 28, 0, Math.PI * 2, ini, lar);
    const sup = new THREE.Group(); const inf = new THREE.Group(); sup.add(malla(med(1.085, 0, Math.PI / 2), parpado));
    // párpado inferior: más pegado al globo y sin sombra propia, para que no dibuje una bolsa
    const pi = malla(med(1.03, Math.PI / 2, Math.PI / 2), parpado); pi.castShadow = false; inf.add(pi);
    const pest = malla(new THREE.TorusGeometry(RO * 1.09, nino ? 0.0062 : 0.0045, 10, 60, Math.PI * 0.86), mate('#24140c')); pest.rotation.set(Math.PI / 2, 0, Math.PI * 0.07); sup.add(pest);
    // pestañas cortas en la esquina de fuera
    for (let i = 0; i < (nino || F.pestanas ? 3 : 0); i += 1) { const a = (s > 0 ? 0.16 : 0.84) * Math.PI + (s > 0 ? 1 : -1) * i * 0.13; const r = RO * 1.09; const o = V3(Math.cos(a) * r, 0, Math.sin(a) * r); const q = V3(Math.cos(a) * r * 1.17 + s * 0.006, 0.012, Math.sin(a) * r * 1.13); sup.add(tubo([o, o.clone().lerp(q, 0.55).add(V3(0, 0.001, 0)), q], [nino ? 0.0052 : 0.003, 0.0038, 0.0012], mate('#24140c'), 8, 8)); }
    g.add(sup, inf);
    const k = F.ceja; const ceja = tubo([V3(-0.085, -0.012, 0), V3(-0.03, 0.014, 0.012), V3(0.035, 0.012, 0.01), V3(0.09, -0.014, -0.012)].map((v) => v.multiplyScalar(nino ? 1 : 1.02)), [0.013 * k, 0.021 * k, 0.019 * k, 0.007 * k], pelo, 24); const cg = new THREE.Group(); cg.rotation.order = 'YXZ'; cg.rotation.y = s * 0.32; if (s < 0) ceja.scale.x = -1; cg.add(ceja); cabeza.add(cg);
    return { s, g, globo, sup, inf, ceja: cg };
  });

  /* boca: labios, dientes y lengua sobre la piel */
  const matLabio = mate(F.labio ? F.labio : nino ? '#b85f4c' : '#8f4430', { roughness: 0.5 }); const boca = new THREE.Group(); cabeza.add(boca);
  const labS = crearTubo(matLabio, { seg: 40, lados: 12 }); const labI = crearTubo(matLabio, { seg: 40, lados: 12 });
  const banda = (mat, nx = 28, ny = 8) => { const g = new THREE.PlaneGeometry(1, 1, nx, ny); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.poner = (fn) => { const p = g.attributes.position; for (let j = 0; j <= ny; j += 1) for (let i = 0; i <= nx; i += 1) { const [x, y, z] = fn((i / nx) * 2 - 1, j / ny); p.setXYZ(j * (nx + 1) + i, x, y, z); } p.needsUpdate = true; g.computeVertexNormals(); }; return m; };
  const hueco = banda(new THREE.MeshBasicMaterial({ color: '#3d0f10' })); const dien = banda(mate('#fbf6ee', { roughness: 0.3 })); const leng = banda(mate('#d9615c', { roughness: 0.5 })); boca.add(hueco, dien, leng, labS, labI); boca.visible = !medico;
  const ponerBoca = (e) => {
    const w = e.ancho; const yb = F.bocaY; const ab = e.abreBoca; const cerrada = ab < 0.006;
    const medio = (s) => yb + e.boca * 0.05 * (s * s - 0.35) * (w / 0.07) + e.ladeo * 0.016 * s; const arco = (s) => Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.4));
    const yU = (s) => medio(s) + ab * e.arriba * arco(s); const yL = (s) => medio(s) - ab * (1 - e.arriba) * arco(s); const P = (s, y, d = 0) => { const x = s * w; return [x, y, zCara(x, y) + d]; };
    hueco.visible = !cerrada; dien.visible = !cerrada && e.dientes > 0; leng.visible = !cerrada && ab > 0.03;
    hueco.poner((s, v) => P(s, mez(yU(s), yL(s), v), 0.0015)); const hd = Math.min(0.026, ab * 0.36) * e.dientes; dien.poner((s, v) => P(s * 0.9, yU(s * 0.9) - v * hd * arco(s * 0.94), 0.0045));
    leng.poner((s, v) => { const x = s * 0.62; const al = ab * 0.34 * Math.sqrt(Math.max(0, 1 - s * s)); return P(x, yL(x) + v * al, 0.004); });
    const L = (fn) => Array.from({ length: 9 }, (_, i) => { const s = -1 + i / 4; return V3(...P(s, fn(s), 0.002)); }); const g = nino ? 0.0085 : F.labio ? 0.0155 : 0.0095; const rad = [0.55, 0.95, 1, 0.95, 0.55].map((k) => k * g);
    labS.poner(L(yU), rad); labI.visible = !cerrada; if (!cerrada) labI.poner(L(yL), rad);
  };

  /* prendas del médico: gorro, mascarilla y gafas no hacen falta; nunca se le ve la cara */
  if (medico) {
    const verde = paño('#3f9aa0'); const g = new THREE.SphereGeometry(1, 200, 160); const q = g.attributes.position; for (let i = 0; i < q.count; i += 1) { const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i); const k = mez(0.86, 1.10, lim((y - mez(-0.02, 0.42, lim(z * 0.9 + 0.5))) / 0.06 + 0.5)); q.setXYZ(i, x * R * c.ancho * k, y * R * c.alto * k * 1.01, z * R * c.fondo * k); } g.computeVertexNormals(); cabeza.add(malla(g, verde));
    const nuca = new THREE.SphereGeometry(1, 64, 40, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.27); cabeza.add((() => { const m = malla(nuca, pelo); m.scale.set(R * c.ancho * 1.03, R * c.alto * 1.02, R * c.fondo * 1.035); m.position.z = -0.012; return m; })());
    const masc = new THREE.SphereGeometry(1, 64, 40); const w = masc.attributes.position; for (let i = 0; i < w.count; i += 1) { const x = w.getX(i); const y = w.getY(i); const z = w.getZ(i); const dentro = z > 0.18 && y < -0.02 && y > -0.86; const m0 = moldear(x, y, z); const k = dentro ? 1.075 + 0.02 * Math.sin(y * 34) * gauss(y + 0.35, 0.3) : 0.9; w.setXYZ(i, m0[0] * k, m0[1] * k, (m0[2] + (dentro ? 0.035 * gauss(x, 0.35) * gauss(y + 0.25, 0.3) : 0)) * k); } masc.computeVertexNormals(); cabeza.add(malla(masc, paño('#cfe9ee')));
    for (const y of [-0.02, -0.17]) for (const s of [-1, 1]) cabeza.add(tubo([V3(s * 0.33, y - 0.05, 0.2), V3(s * 0.42, y + 0.01, 0.04), V3(s * 0.40, 0.02 + (y + 0.1) * 0.7, -0.08)], [0.006, 0.006, 0.006], mate('#ffffff'), 12, 8));
  }

  /* ---------------------------------------------------------------- cuerpo */
  let mTorso; let mManga; let mPierna = piel; let mMuslo; let mPie; let largoManga = 0; let puños = null; let mPelvis = null;
  if (ropa === 'bata') {
    const tx = lienzo(256, 256, (g) => { g.fillStyle = '#9fd3da'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f8496'; for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { g.beginPath(); g.arc(32 + i * 64 + (j % 2) * 32 - (j % 2 && i === 3 ? 256 : 0), 32 + j * 64, 7, 0, 7); g.fill(); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 3);
    mTorso = paño('#ffffff', { map: tx }); mManga = paño('#9fd3da'); mMuslo = paño('#9fd3da'); mPie = paño('#e8542f');
  } else if (ropa === 'casa') {
    const tx = lienzo(64, 512, (g) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#2f9aa6'; for (let i = 0; i < 7; i += 1) g.fillRect(0, 16 + i * 73, 64, 34); });
    mTorso = paño('#ffffff', { map: tx }); mManga = paño('#2f9aa6'); mMuslo = paño('#33456b'); mPie = paño('#e8542f'); mPelvis = mMuslo;
  } else if (ropa === 'vestido') { mTorso = paño(COLOR_ROPA[tipo] || '#b3173f', { rx: 16, ry: 16 }); mManga = mTorso; mMuslo = piel; mPie = mate('#1b1418', { roughness: 0.3 });
    const fa = malla(new THREE.LatheGeometry(new THREE.SplineCurve([[0.10, 0.12], [0.235, 0.10], [0.262, 0.0], [0.285, -0.22], [0.315, -0.52], [0.305, -0.53], [0.24, -0.4]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(50), 72), paño(COLOR_ROPA[tipo] || '#b3173f', { rx: 16, ry: 16, side: THREE.DoubleSide })); fa.scale.z = 0.8; raiz.add(fa);
  } else if (ropa === 'camisa') { mTorso = paño(COLOR_ROPA[tipo] || '#ece2d2', { rx: 16, ry: 16 }); mManga = mTorso; mMuslo = paño('#2c3242'); mPierna = mMuslo; mPie = mate('#6b3f26', { roughness: 0.4 }); largoManga = 0.62; mPelvis = mMuslo; puños = mTorso;
  } else if (ropa === 'sueter') { mTorso = paño(COLOR_ROPA[tipo] || '#a83f5c', { rx: 16, ry: 16 }); mManga = mTorso; mMuslo = paño('#4a4550'); mPierna = mMuslo; mPie = mate('#3a2c26', { roughness: 0.4 }); largoManga = 0.9; mPelvis = mMuslo; puños = mTorso;
  } else { mTorso = paño('#f1f3f2', { rx: 14, ry: 14 }); mManga = mTorso; mMuslo = paño('#3f9aa0'); mPierna = mMuslo; mPie = mate('#ffffff', { roughness: 0.4 }); largoManga = 0.93; mPelvis = mMuslo; puños = mTorso; }
  const lat = malla(new THREE.LatheGeometry(new THREE.SplineCurve(F.torso.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60), 72), mTorso); lat.scale.z = F.hondo; torso.add(lat);
  if (mPelvis) { const p = bola(1, mPelvis, 0, 0.0, 0, F.torso[3][0] * 0.90, 0.115, F.torso[3][0] * F.hondo * 0.90); raiz.add(p); }
  const mCuello = crearTubo(piel, { seg: 14 }); torso.add(mCuello);
  if (ropa === 'camisa' || ropa === 'medico') {
    const zT = (y) => { const i = F.torso.findIndex(([, b]) => b >= y); const [x0, y0] = F.torso[i - 1]; const [x1, y1] = F.torso[i]; return mez(x0, x1, (y - y0) / (y1 - y0)) * F.hondo; };
    // cuello abierto, tapeta y botones
    const yc = F.cuello - 0.015; for (const s of [-1, 1]) torso.add(tubo([V3(s * 0.015, yc - 0.10, zT(yc - 0.10) + 0.006), V3(s * 0.085, yc - 0.045, 0.115), V3(s * 0.125, yc + 0.012, 0.03), V3(s * 0.08, yc + 0.03, -0.085), V3(0, yc + 0.035, -0.105)], [0.014, 0.03, 0.026, 0.024, 0.024], mTorso, 26));
    const ys = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68]; torso.add(tubo(ys.map((y) => V3(0, y, zT(y) - 0.002)), [0.012, 0.012, 0.012], mTorso, 30, 10)); if (ropa === 'camisa') for (const y of ys.slice(1)) torso.add(bola(0.0125, mate('#7a4d1c', { roughness: 0.35 }), 0, y, zT(y) + 0.011, 1, 1, 0.45));
  } else torso.add(tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return V3(Math.sin(a) * 0.112, F.cuello - 0.008 + 0.012 * -Math.cos(a), Math.cos(a) * 0.098); }), [0.017, 0.017], ropa === 'casa' || ropa === 'sueter' || ropa === 'vestido' ? mManga : paño('#7fc0c9'), 48, 12));

  const guantes = medico ? mate('#4f9fe0', { roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.4 }) : null;
  const brazos = [-1, 1].map((s) => {
    const m = { s, carne: crearTubo(piel, { seg: 40 }), manga: crearTubo(mManga, { seg: 40, lados: 26 }), mano: crearMano(guantes || piel, { lado: s < 0 ? 1 : -1, escala: F.mano, uñas: !guantes, puño: guantes }), puño: puños ? crearTubo(puños, { seg: 10, lados: 26 }) : null };
    raiz.add(m.carne, m.manga, m.mano); if (m.puño) raiz.add(m.puño); return m;
  });
  const piernas = [-1, 1].map((s) => { const m = { s, muslo: crearTubo(mMuslo, { seg: 34, lados: 26 }), canilla: crearTubo(mPierna, { seg: 30 }), pie: crearTubo(mPie, { seg: 26 }) }; raiz.add(m.muslo, m.canilla, m.pie); return m; });

  // sombra de contacto bajo cada pie que toca el piso
  const mancha = lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, 'rgba(30,18,10,.62)'); f.addColorStop(0.45, 'rgba(30,18,10,.34)'); f.addColorStop(1, 'rgba(30,18,10,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
  piernas.forEach((m) => { m.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); m.sombra.renderOrder = 2; m.sombra.rotation.order = 'YXZ'; raiz.add(m.sombra); });

  /** Dos huesos: devuelve codo/rodilla y extremo alcanzable. */
  const doblar = (S, W, a, b, polo) => { const d = W.clone().sub(S); const L = lim(d.length(), Math.abs(a - b) + 0.01, (a + b) * 0.998); d.normalize(); const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); const x = (a * a - b * b + L * L) / (2 * L); const h = Math.sqrt(Math.max(0, a * a - x * x)); return { E: S.clone().addScaledVector(d, x).addScaledVector(p, h), W: S.clone().addScaledVector(d, L) }; };

  const pieles = [pielV, piel, parpado, matNariz, matOreja].map((m) => ({ m, c: m.color.clone() }));
  const persona = {
    /** Iguala la piel entre lugares con luces distintas: factor por canal [r, g, b]. */
    tono(k) { const f = [].concat(k); for (const q of pieles) q.m.color.setRGB(q.c.r * f[0], q.c.g * (f[1] ?? f[0]), q.c.b * (f[2] ?? f[0])); return persona; },
    tipo, ficha: F, grupo: raiz, torso, cabeza, ojos, ojoI: ojos[1], ojoD: ojos[0], brazos, piernas, zCara,
    alto: F.pierna[0] + F.pierna[1] + F.tobillo,
    expresar(x = {}) {
      const e = { ...EXPRESION, ...x };
      for (const o of ojos) {
        const abre = (o.s > 0 ? e.abreI : e.abreD) ?? e.abre; const extra = o.s > 0 ? e.cejaI : e.cejaD;
        o.sup.rotation.x = mez(0.22, -0.80, abre); o.inf.rotation.x = mez(0.12, 0.86, Math.min(1, abre * 1.15)) - 0.42 * e.abajo;
        o.globo.malla.rotation.set(-e.mira[1], e.mira[0], 0); o.globo.pupilas(e.luz);
        const y = (nino ? 0.172 : 0.168) + 0.055 * (e.ceja + extra) - 0.020 * e.enojo - 0.012 * e.pena; o.ceja.position.set(o.s * OX, y, zCara(OX, y) + 0.004); o.ceja.rotation.z = o.s * (0.42 * e.enojo - 0.40 * e.pena);
        const ys = Math.sin(mez(-0.22, 0.80, abre)); o.globo.u.uParpado.value.set(ys + 0.05, -0.7, 0.3, 0.6);
      }
      ponerBoca(e); persona.expresion = e; return persona;
    },
    /** Todo en metros del mundo (salvo `loc: true` en una mano: metros desde la cadera, girando con el cuerpo). */
    posar({ pos = [0, persona.alto, 0], giro = 0, inclina = 0, lado = 0, tuerce = 0, cabeza: rc = [0, 0, 0], pies = null, rodillas = null, manoI = null, manoD = null, cara = {}, piso: suelo = 0.004, escalaMano = 1 } = {}) {
      raiz.position.set(...pos); raiz.rotation.set(0, giro, 0); torso.rotation.set(inclina, tuerce, lado, 'YXZ'); raiz.updateMatrixWorld(true); torso.updateMatrix();
      const base = V3(0, F.cuello - 0.03, 0); cabeza.position.set(0, F.cabezaY, 0.02); cabeza.rotation.set(rc[0], rc[1], rc[2]);
      // la cabeza gira sobre el cuello, no sobre su centro
      const eje = V3(0, -R * 0.72, -0.03).multiplyScalar(esc); cabeza.position.add(eje).sub(eje.clone().applyEuler(cabeza.rotation)); mCuello.poner([base, base.clone().lerp(cabeza.position, 0.3).add(V3(0, 0, -0.012)), cabeza.position.clone().add(V3(0, -R * 0.55, -0.03).multiplyScalar(esc).applyEuler(cabeza.rotation))], [F.rCuello * 1.12, F.rCuello, F.rCuello]);
      const aLocal = (p, loc) => (loc ? aV3(p) : raiz.worldToLocal(aV3(p))); const dir = (v, loc) => { const q = aV3(v); return loc ? q : q.applyQuaternion(raiz.quaternion.clone().invert()); };
      brazos.forEach((m) => {
        const { s } = m; const q = (s > 0 ? manoI : manoD) || { loc: true, en: [s * (F.hombro[0] + 0.12), F.hombro[1] - (F.brazo[0] + F.brazo[1]) * 0.93, 0.07], dedos: [0, -1, 0.12], palma: [-s, 0, 0.1] };
        const S = V3(s * F.hombro[0], F.hombro[1], 0).applyMatrix4(torso.matrix); const { E, W } = doblar(S, aLocal(q.en, q.loc), F.brazo[0] * (q.estira || 1), F.brazo[1] * (q.estira || 1), q.codo ? dir(q.codo, q.loc) : V3(s * 0.55, -0.6, -0.55));
        const f = dir(q.dedos || [0, 0, 1], q.loc).normalize(); const nM = dir(q.palma || [0, -1, 0], q.loc); m.mano.position.copy(W); m.mano.scale.setScalar(s < 0 ? escalaMano : 1); m.mano.orientar(f, nM); if (Array.isArray(q.pose)) m.mano.poner(...q.pose); else m.mano.poner(q.pose || 'relajada');
        const fin = W.clone().addScaledVector(f, 0.022 * F.mano); m.carne.poner([S.clone().lerp(E, largoManga ? 0.8 : 0.45), S.clone().lerp(E, largoManga ? 0.85 : 0.65), E.clone().lerp(S, 0.1), E.clone().lerp(W, 0.12), E.clone().lerp(W, 0.6), W.clone().lerp(E, 0.06), fin], [F.rBrazo[0], F.rBrazo[0], F.rBrazo[0] * 0.96, F.rBrazo[1], F.rBrazo[2], F.rBrazo[3], F.rBrazo[3] * 0.92]);
        const SS = S.clone().add(V3(-s * 0.05, 0.0, 0).applyEuler(torso.rotation));
        if (!largoManga) m.manga.poner([SS, S.clone().lerp(E, 0.22), S.clone().lerp(E, 0.62), S.clone().lerp(E, 0.86)], [F.rManga[0], F.rManga[1], F.rManga[2], F.rManga[2] * 0.9]);
        else { const h = E.clone().lerp(W, largoManga); m.manga.poner([SS, S.clone().lerp(E, 0.3), S.clone().lerp(E, 0.78), E.clone().lerp(S.clone().lerp(W, 0.5), 0.08), E.clone().lerp(W, 0.25), h], [F.rManga[0], F.rManga[1], F.rManga[2], F.rManga[2], F.rManga[3], F.rManga[4]]); m.puño.poner([E.clone().lerp(W, largoManga - 0.09), E.clone().lerp(W, largoManga + 0.02)], [F.rManga[4] * 1.13, F.rManga[4] * 1.1]); }
      });
      piernas.forEach((m, i) => {
        const { s } = m; const H = V3(s * F.cadera, 0.01, 0.0); const P = pies ? aV3(pies[i]) : raiz.localToWorld(V3(s * F.cadera * 1.05, -persona.alto + F.tobillo, 0.02)); const yaw = pies?.[i]?.[3]; const A = raiz.worldToLocal(P.clone()); const pol = rodillas ? dir(rodillas[i]) : V3(s * 0.12, 0.25, 1); const { E, W } = doblar(H, A, F.pierna[0], F.pierna[1], pol);
        const corto = ropa === 'casa' ? 0.94 : ropa === 'bata' ? 0.98 : 1; m.muslo.poner([H, H.clone().lerp(E, 0.5), H.clone().lerp(E, corto)], F.rMuslo); m.canilla.poner([E.clone().lerp(H, 0.12), E, E.clone().lerp(W, 0.5), W.clone().lerp(E, nino ? 0.14 : 0)], [F.rPierna[0], F.rPierna[0] * 1.02, F.rPierna[1], F.rPierna[2]]);
        const fr = (yaw === undefined || yaw === null ? V3(s * 0.08, 0, 1) : V3(Math.sin(yaw - giro), 0, Math.cos(yaw - giro))).normalize(); const punta = pies?.[i]?.[4] || 0; const L = nino ? 1 : 1.4; const rp = nino ? 0.052 : 0.066;
        m.sombra.visible = P.y < 0.13; m.sombra.scale.set(0.2 * L * 1.05, 0.34 * L, 1); m.sombra.position.copy(W).addScaledVector(fr, 0.06 * L); m.sombra.position.y = suelo - raiz.position.y; m.sombra.rotation.set(-Math.PI / 2, Math.atan2(fr.x, fr.z), 0);
        const arr = V3(0, 1, 0); const t = fr.clone().multiplyScalar(Math.cos(punta)).addScaledVector(arr, -Math.sin(punta)); const alto = nino ? F.rPierna[2] * 1.12 : F.rPierna[2] * 1.04;
        m.pie.poner([W.clone().lerp(E, nino ? 0.24 : 0.06), W.clone().addScaledVector(arr, 0.012), W.clone().addScaledVector(t, 0.05 * L).addScaledVector(arr, -(F.tobillo - rp) * 0.8), W.clone().addScaledVector(t, 0.145 * L).addScaledVector(arr, -(F.tobillo - rp * 0.86))], [alto, alto * 1.04, rp * 1.05, rp * 0.86]);
      });
      persona.expresar(cara); raiz.updateMatrixWorld(true); return persona;
    },
    /** Punto de la cabeza en el mundo: ojoI, ojoD, boca, o [x,y,z] local de la cabeza. */
    punto(q) { cabeza.updateWorldMatrix(true, false); if (q === 'ojoI' || q === 'ojoD') return cabeza.localToWorld(V3((q === 'ojoI' ? 1 : -1) * OX, OY, ojos[0].g.position.z + RO)); return cabeza.localToWorld(aV3(q)); },
    direccion(v) { return aV3(v).transformDirection(cabeza.matrixWorld); },
    /** Luces y reflejos del globo: se llama una vez por plano. */
    brilloOjos({ ventana = [-0.75, 1, 0.75], reflejo = 1.1, lampara = [0.45, 0.42, 1], lampInt = 0, luz = 1, dirLuz = [-0.5, 0.6] } = {}) { for (const o of ojos) { const { u } = o.globo; u.uVentana.value.set(...ventana); u.uReflejo.value = reflejo; u.uLampInt.value = lampInt; u.uLampara.value.set(...lampara); u.uLuz.value = luz; u.uDirLuz.value.set(...dirLuz); } return persona; },
  };
  persona.posar();
  return persona;
}
