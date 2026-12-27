// Personajes del video sobre un mismo esqueleto: niño, papá y médico.
// Orden: huesos (cadera, torso, cabeza, brazos y piernas con cinemática inversa) → ropa y cara encima.
// Frente = +Z, izquierda del personaje = +X. El ojo de las dos pupilas del niño es SIEMPRE el izquierdo (+X).
import * as THREE from 'three';
import { crearGlobo } from './ojo.js';
import { crearMano } from './mano.js';
import { faldaQueCae, faldonDe } from './falda_viva.js';
import { tela, arrugar, arrugasTorso, puñoCamisa, puñoTejido, cuelloTejido, bajo, cuelloCamisa, tapeta, boton, pliegueManga, caidaPantalon, crearZapato, crearLazo } from './ropa.js';
import { melenaCorta } from './pelo.js';
import { V3, aV3, mez, lim, suave, gauss, mate, tejido, malla, bola, crearTubo, tubo, lienzo } from './malla.js';
import { paño, medirTelas, orillar } from './tejidos.js';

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
  rBrazo: [0.054, 0.050, 0.043, 0.035], rManga: [0.075, 0.074, 0.070, 0.061, 0.057], rPierna: [0.080, 0.072, 0.052], rMuslo: [0.115, 0.102, 0.084], rCuello: 0.074 };

// La familia de esta historia. `escala` mantiene la proporción real de estaturas (novio 1,63 · hija 1,60 · hermano 1,79).
FICHAS.novio = { ...FICHAS.el, rizos: false, piel: '#d39a72', nar: '#d39a72', pelo: '#2b1812', bigote: true, cara: { ancho: 0.97, alto: 1.10, fondo: 0.95, afina: 0.12, menton: 0.7, barba: 0 }, ojo: { x: 0.142, y: 0.008, r: 0.098 }, ceja: 1.05 };
FICHAS.hermano = { ...FICHAS.el, piel: '#bd7f58', nar: '#bd7f58', cabezaY: 1.34, cuello: 0.865, cara: { ancho: 0.92, alto: 1.2, fondo: 0.95, afina: 0.08, menton: 1, barba: 0.5 } };
FICHAS.hija = { ...FICHAS.ella, rManga: [0.075, 0.074, 0.070, 0.061, 0.057], /* cinco medidas: lleva manga larga, y con tres la manga salía con NaN */ piel: '#c38660', nar: '#c38660', pelo: '#4a2417', labio: '#b23a48' };
FICHAS.suegra = { ...FICHAS.ella, rManga: [0.082, 0.080, 0.070, 0.062, 0.058], piel: '#bb7d57', nar: '#bb7d57', pelo: '#b9b4bb', ceja: 0.85, melena: false, mono: true, lentes: true, arrugas: true, labio: '#a3283c', cara: { ancho: 0.98, alto: 1.06, fondo: 0.95, afina: 0.14, menton: 0.5, barba: 0 }, nariz: { r: 0.050, y: -0.10, ex: 1.02, ey: 0.85, ez: 1.08 },
  torso: [[0, -0.05], [0.24, -0.045], [0.30, 0.0], [0.305, 0.08], [0.275, 0.25], [0.275, 0.42], [0.275, 0.54], [0.235, 0.68], [0.14, 0.765], [0.09, 0.79]] };
// Suegra: tronco y cabeza algo menores, para que también sentada se vea la más baja de los cuatro.
Object.assign(FICHAS.suegra, { esc: 0.72, cabezaY: 1.085, cuello: 0.745, hombro: [0.215, 0.628, 0], torso: FICHAS.suegra.torso.map(([x, y]) => [x * 0.96, y > 0 ? y * 0.93 : y]) });
/** La misma mujer con ocho años: mismos ojos, lentes, piel y listón morado; trenzas en vez de moño. */
FICHAS.nina = { ...FICHAS.nino, rManga: [0.078, 0.084, 0.076, 0.070, 0.066], rPierna: [0.098, 0.088, 0.076], infantil: true, trenzas: true, lentes: true, dosPupilas: false, piel: '#c08158', nar: '#c08158', pelo: '#2a1512', labio: '#a8473f', ceja: 0.85, iris: FICHAS.ella.iris, cara: { ancho: 1.0, alto: 1.04, fondo: 0.95, afina: 0.20, menton: 0, barba: 0 }, nariz: { r: 0.046, y: -0.10, ex: 1.05, ey: 0.86, ez: 1.0 } };
/** Los nietos que ella se imagina: niños con la cara, la camisa y el bigote del novio. */
FICHAS.nieto = { ...FICHAS.nino, rManga: [0.078, 0.084, 0.076, 0.070, 0.066], rPierna: [0.098, 0.088, 0.076], infantil: true, dosPupilas: false, sinPestanas: true, bigote: true, piel: FICHAS.novio.piel, nar: FICHAS.novio.nar, pelo: FICHAS.novio.pelo, iris: FICHAS.novio.iris, ceja: 1.25 };
// Esta historia: la madre de unos 60 (melena corta entrecana, sin lentes ni moño) y su hijo adulto.
FICHAS.madre = { ...FICHAS.suegra, esc: 0.76, cabezaY: 1.10, mono: false, melena: true, corta: true, lentes: false, piel: '#c98d68', nar: '#c98d68', pelo: '#6f625c', canas: '#a59b94', labio: '#b04a4a', ceja: 0.72, ojo: { x: 0.142, y: 0.004, r: 0.098 } };
FICHAS.oyente = { ...FICHAS.madre, piel: '#a9714c', nar: '#a9714c', pelo: '#33201a', canas: '#5a3b2c', arrugas: false, labio: '#a24a44', ceja: 0.85 }; // quien escucha en el experimento del 04
FICHAS.hijo = { ...FICHAS.novio, bigote: false, piel: '#c98d68', nar: '#c98d68', pelo: '#2a1a14', cara: { ancho: 0.95, alto: 1.14, fondo: 0.95, afina: 0.12, menton: 0.8, barba: 0.7 } };
// El que llama: cara en sombra bajo la capucha (utileria/desconocido.js se la pone). Sin rasgos que señalen a nadie.
FICHAS.desconocido = { ...FICHAS.novio, bigote: false, piel: '#b98a6c', nar: '#b98a6c', pelo: '#1c1512', calvo: true, cara: { ancho: 0.95, alto: 1.14, fondo: 0.95, afina: 0.10, menton: 0.9, barba: 0 } };
// La misma madre otra tarde (06 y 07), con suéter mostaza, y su nieto Carlitos, que solo sale en el retrato.
FICHAS.madreTarde = { ...FICHAS.madre }; FICHAS.carlitos = { ...FICHAS.nieto, bigote: false, piel: '#c98d68', nar: '#c98d68', pelo: '#2a1a14', ceja: 0.9 };
/** Altura natural de suelo a coronilla, sin contar moño ni rizos. */
export const alturaNatural = (tipo) => { const F = FICHAS[tipo]; return F.pierna[0] + F.pierna[1] + F.tobillo + F.cabezaY + F.R * F.cara.alto * (F.esc || 1); };
const COLOR_ROPA = { desconocido: '#858a90', madre: '#2f5fa3', hijo: '#d2402f', nina: '#74409a', nieto: '#1f8f7c', novio: '#1f8f7c', hermano: '#c4472f', hija: '#e39a22', suegra: '#74409a', oyente: '#e0a23a', madreTarde: '#c08a1e', carlitos: '#2f9a6c' };

const EXPRESION = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abreI: null, abreD: null, abajo: 0, boca: 0, ancho: 0.06, abreBoca: 0, arriba: 0.5, ladeo: 0, linea: 0, dientes: 0, mira: [0, 0], luz: 0.2 };

export function crearPersona(tipo, { ropa = tipo === 'nino' ? 'bata' : tipo === 'medico' ? 'medico' : 'camisa' } = {}) {
  const sudadera = ropa === 'sudadera'; if (sudadera) ropa = 'sueter'; const F = FICHAS[tipo]; const { R } = F; const medico = tipo === 'medico'; const nino = tipo === 'nino' || !!F.infantil;
  const raiz = new THREE.Group(); const torso = new THREE.Group(); const cabeza = new THREE.Group(); raiz.add(torso); torso.add(cabeza); cabeza.rotation.order = 'YXZ'; const esc = F.esc || 1; cabeza.scale.setScalar(esc);
  const brillo = { roughness: 0.55, sheenColor: new THREE.Color('#ff7a55'), sheen: 0.22 };
  const pielV = mate(F.piel, { ...brillo, vertexColors: true }); const piel = mate(F.piel, brillo); const pielMano = mate(F.piel, { ...brillo, vertexColors: true }); const parpado = mate(F.piel, { ...brillo, side: THREE.DoubleSide });
  const pelo = F.corta ? mate(new THREE.Color(F.pelo).lerp(new THREE.Color(F.canas), 0.25), { roughness: 1, specularIntensity: 0.1 }) : mate(new THREE.Color(F.pelo).lerp(new THREE.Color('#7a5540'), 0.20), { roughness: 0.82, specularIntensity: 0.32 }) /* mate: el barniz dibujaba líneas claras sueltas a contraluz */;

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
        const ax = Math.abs(x); const sien = (F.corta ? 0.80 : F.mono ? 0.66 : 0.56) + 0.06 * z - 2.3 * Math.max(0, ax - 0.70); const linea = z > 0.05 ? sien : mez(-0.13, -0.50, lim((0.05 - z) / 0.30)); const cae = z > 0.05 && ax > 0.70 ? Math.hypot(1, 2.3 * z) : 1;
        const hz = z + 0.055; const hy = y + 0.03; d = Math.min((y - linea) / cae, hy > 0 ? Math.hypot(hz, hy) - 0.235 : Math.abs(hz) - 0.235);
      }
      const k = mez(0.9, 1.085 * af, suave(d / (nino ? 0.05 : 0.075) + 0.5)); const on = 1 + 0.018 * Math.sin(Math.atan2(x, z) * 16); q.setXYZ(i, x * R * c.ancho * k * on, y * R * c.alto * 1.015 * k, z * R * c.fondo * k * on);
    }
    cas.computeVertexNormals(); if (!medico && !F.calvo) cabeza.add(malla(cas, pelo));
    if (F.calvo) { /* lo tapa la capucha */ } else if (F.corta) cabeza.add(melenaCorta(F));
    else if (F.trenzas) {
      // raya al medio, dos bandas que despejan la frente y dos trenzas con el listón morado del moño
      for (const s of [-1, 1]) {
        for (const [x, z] of [[0.0, 0.17], [0.0, 0.08]]) cabeza.add(tubo([V3(s * 0.012, 0.415 - z * 0.25, z + 0.10), V3(s * 0.16, 0.355 - z * 0.3, z + 0.165), V3(s * 0.315, 0.19, z + 0.075), V3(s * 0.40, 0.02, z - 0.10)], [0.050, 0.070, 0.062, 0.04], pelo, 30));
        /* trenza de tres cabos que se cruzan por delante y por detrás, cada vez más finos */ for (let j = 0; j < 3; j += 1) { const N = 40; const eje = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; const q = -s * (k * 3.1 + j / 3) * Math.PI * 2; const f = mez(1, 0.62, k) * Math.min(1, 0.55 + k * 4); return V3(s * (0.405 + 0.055 * Math.sin(k * 2.2)) + 0.040 * f * Math.sin(q), -0.09 - 0.468 * k, 0.10 * k + 0.026 * f * Math.sin(2 * q)); }); cabeza.add(tubo(eje, [0.040, 0.042, 0.036, 0.031, 0.026], pelo, 130, 16)); }
        const lx = s * 0.447; const ly = -0.13 - 0.058 * 7.7; const lz = 0.105; { /* la cinta da la vuelta a la trenza y el moño queda sobre ella: se ve qué ata */ const lazo = crearLazo('#74409a'); lazo.scale.setScalar(0.62); lazo.position.set(lx, ly + 0.004, lz + 0.046); lazo.rotation.set(0, s * 0.18, -s * 0.10); cabeza.add(lazo); const vuelta = crearTubo(mate(new THREE.Color('#74409a').multiplyScalar(1.12), { roughness: 0.7 }), { seg: 40, lados: 14 }).poner(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return V3(lx + Math.sin(a) * 0.034, ly, lz + 0.004 + Math.cos(a) * 0.036); }), [0.016, 0.016]); vuelta.scale.y = 1; cabeza.add(vuelta); }
        cabeza.add(tubo([V3(lx, ly - 0.01, lz), V3(lx + s * 0.008, ly - 0.07, lz + 0.01), V3(lx, ly - 0.13, lz + 0.02)], [0.030, 0.042, 0.010], pelo, 16));
      }
    } else if (nino) {
      const mech = [[-0.27, 0.235, 0.24, -0.33, 0.12, 0.27], [-0.18, 0.29, 0.29, -0.22, 0.165, 0.365], [-0.08, 0.32, 0.31, -0.10, 0.19, 0.40], [0.03, 0.325, 0.31, 0.0, 0.205, 0.405], [0.13, 0.31, 0.30, 0.12, 0.185, 0.395], [0.22, 0.27, 0.27, 0.25, 0.155, 0.335], [0.29, 0.21, 0.22, 0.345, 0.10, 0.235]];
      mech.forEach(([x, y, z, a, b, d], i) => cabeza.add(tubo([V3(x * 0.6, y + 0.12, z - 0.12), V3(x, y + 0.03, z + 0.03), V3((x + a) / 2 + 0.02, (y + b) / 2 + 0.01, (z + d) / 2 + 0.025), V3(a + 0.03, b, d)], [0.05, 0.066, 0.05, 0.007 + 0.002 * (i % 2)], pelo, 24)));
      for (const [x, a] of [[-0.05, -0.10], [0.03, 0.05], [0.09, 0.19]]) cabeza.add(tubo([V3(x, 0.40, -0.02), V3(x + a * 0.4, 0.485, -0.01), V3(x + a, 0.525, 0.03)], [0.055, 0.036, 0.006], pelo, 20));
    } else if (F.melena) {
      // melena suelta con raya a un lado: cubre las orejas y cae hasta los hombros
      const m = (p, q, seg = 40, mat = pelo) => cabeza.add(tubo(p.map(([x, y, z]) => V3(F.corta && y < -0.3 ? x * 0.94 : x, F.corta && y < 0 ? y * 0.56 : y, z)), F.corta && mat === pelo ? [...q.slice(0, -1), 0.070] : q, mat, seg, 24));
      if (F.canas) { const gris = mate(F.canas, { roughness: 0.55 }); for (const s of [-1, 1]) for (const [d, r] of [[0, 0.017], [0.045, 0.011]]) m([[0.10 + s * 0.05, 0.462, 0.17 - d], [0.10 + s * 0.195, 0.418, 0.285 - d], [s * 0.398, 0.217, 0.268 - d], [s * 0.478, -0.06, 0.155 - d], [s * 0.462, -0.30, 0.11 - d]], [r * 0.4, r, r, r * 0.8, r * 0.2], 40, gris); }
      for (const s of [-1, 1]) {
        m([[0.10, 0.415, 0.12], [0.10 + s * 0.17, 0.36, 0.23], [s * 0.335, 0.20, 0.215], [s * 0.405, -0.06, 0.11], [s * 0.405, -0.36, 0.07], [s * 0.37, -0.64, 0.10]], [0.05, 0.085, 0.085, 0.080, 0.085, 0.015]);
        m([[0.08, 0.44, 0.0], [s * 0.27, 0.37, 0.05], [s * 0.42, 0.10, 0.0], [s * 0.44, -0.25, -0.05], [s * 0.42, -0.70, 0.0]], [0.06, 0.10, 0.11, 0.12, 0.02]);
        m([[0.03, 0.44, -0.08], [s * 0.20, 0.36, -0.20], [s * 0.30, 0.0, -0.31], [s * 0.30, -0.40, -0.27], [s * 0.27, -0.78, -0.18]], [0.08, 0.13, 0.15, 0.15, 0.03]);
      }
      // melena corta: mechones intermedios que cierran los huecos, con el borde parejo y metido hacia el cuello
      if (F.corta) for (const s of [-1, 1]) for (const [x, z, fin, r] of [[0.415, 0.045, -0.60, 0.078], [0.432, -0.075, -0.66, 0.082], [0.395, -0.17, -0.70, 0.085], [0.21, -0.32, -0.74, 0.09], [0.10, -0.35, -0.76, 0.09]]) m([[s * x * 0.25, 0.425, z * 0.4], [s * x * 0.80, 0.30, z * 0.9], [s * x, 0.05, z], [s * x * 1.02, -0.28, z * 0.98], [s * x * 0.88, fin, z * 0.80]], [0.05, r, r, r, 0.04]);
      m([[0, 0.42, -0.14], [0, 0.25, -0.33], [0, -0.1, -0.38], [0, -0.45, -0.31], [0, -0.82, -0.22]], [0.10, 0.15, 0.17, 0.17, 0.04]);
    } else if (F.rizos) {
      // pelo corto y rizado: muchos bucles pequeños y encimados, cada uno medio hundido y girado a su modo; la silueta es la misma de antes
      const TOTAL = 1300; const sitios = [];
      for (let i = 0; i < TOTAL; i += 1) {
        const y = 1 - (2 * (i + 0.5)) / TOTAL; const a = i * 2.39996; const h = Math.sqrt(1 - y * y); const x = Math.cos(a) * h; const z = Math.sin(a) * h; const ax = Math.abs(x);
        if (y < (z > 0.05 ? 0.58 - 2.2 * Math.max(0, ax - 0.72) : -0.40) || Math.hypot(z + 0.05, y + 0.06) < 0.30 || (F.esc && y < -0.05 && z > -0.42)) continue;
        sitios.push([V3(x * R * c.ancho, y * R * c.alto, z * R * c.fondo), V3(x / c.ancho, y / c.alto, z / c.fondo).normalize(), i]);
      }
      /* un rizo: caracol abombado, sin hueco en el centro (los aros sueltos parecían una cadena) */ const caracol = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 22 }, (_, i) => { const k = i / 21; const a = k * Math.PI * 4.2; const q = 0.003 + 0.021 * k; return V3(Math.cos(a) * q, Math.sin(a) * q, 0.012 * (1 - k * k * 1.6)); })), 28, 0.0082, 6, false); const rizo = new THREE.InstancedMesh(caracol, pelo, sitios.length); const o = new THREE.Object3D(); const al = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
      sitios.forEach(([p, n, i], j) => { o.position.copy(p).multiplyScalar(1.06).addScaledVector(n, 0.018 + 0.014 * al(i)); o.up.set(al(i + 3) - 0.5, al(i + 5) - 0.5, al(i + 8) - 0.5).normalize(); o.lookAt(o.position.clone().add(n).add(V3(al(i + 11) - 0.5, al(i + 17) - 0.5, al(i + 23) - 0.5).multiplyScalar(1.0))); o.scale.setScalar(1.0 + 0.35 * al(i + 31)); o.updateMatrix(); rizo.setMatrixAt(j, o.matrix); }); rizo.castShadow = rizo.receiveShadow = true; rizo.frustumCulled = false; cabeza.add(rizo);
    } else if (F.mono) {
      // pelo recogido: mechones que van de la frente al moño
      for (let i = 0; i < 15; i += 1) { const u = (i / 14) * 2 - 1; const pegar = (x, y, z, k) => { const q = V3(x, y, z); return q.multiplyScalar(k / Math.hypot(x / (R * c.ancho), y / (R * c.alto), z / (R * c.fondo))); }; cabeza.add(tubo([pegar(u * 0.33, 0.235 - 0.10 * u * u, 0.285 - 0.17 * u * u, 0.985), pegar(u * 0.325, 0.30 - 0.10 * u * u, 0.235 - 0.14 * u * u, 1.03), pegar(u * 0.30, 0.385 - 0.09 * u * u, 0.10 - 0.05 * u * u, 1.03), pegar(u * 0.18, 0.43, -0.06, 1.05), V3(0, 0.46, -0.18)], [0.034, 0.044, 0.050, 0.050, 0.03], pelo, 30)); }
      cabeza.add(bola(0.155, pelo, 0, 0.52, -0.17, 1, 0.92, 1), tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return V3(Math.sin(a) * 0.115, 0.445, -0.17 + Math.cos(a) * 0.115); }), [0.026, 0.026], mate('#74409a'), 40, 10));
    } else if (!medico) {
      // peinado hacia un lado, con la frente despejada
      // peinado de lado: los mechones salen de la raya y cruzan la frente pegados al cráneo, fila tras fila hacia atrás
      const pegar = (x, y, z, k) => { const q = V3(x, y, z); return q.multiplyScalar(k / Math.hypot(x / (R * c.ancho), y / (R * c.alto), z / (R * c.fondo))); };
      for (let i = 0; i < 8; i += 1) { const a = 0.86 + i * 0.215; const v = Math.sin(Math.PI * Math.min(1, 0.34 + i * 0.09)); const P = (x, da, k) => pegar(x, Math.sin(a + da) * 0.42, Math.cos(a + da) * 0.36, k); cabeza.add(tubo([P(0.235, 0.05, 0.985), P(0.13, 0.05, 1.05 + 0.03 * v), P(-0.05, 0.03, 1.07 + 0.05 * v), P(-0.22, -0.03, 1.04 + 0.02 * v), P(-0.335, -0.10, 0.99)], [0.026, 0.050, 0.060, 0.050, 0.016], pelo, 34)); }
      for (const s of [-1, 1]) cabeza.add(tubo([V3(s * 0.352, 0.10, 0.100), V3(s * 0.380, 0.0, 0.104), V3(s * 0.378, -0.085, 0.104)], [0.034, 0.028, 0.010], pelo, 14));
    }
  }

  if (F.bigote) for (const s of [-1, 1]) cabeza.add(tubo([V3(s * 0.004, -0.186, zCara(0, -0.186) + 0.012), V3(s * 0.05, -0.183, zCara(0.05, -0.183) + 0.016), V3(s * 0.10, -0.205, zCara(0.10, -0.205) + 0.010), V3(s * 0.135, -0.228, zCara(0.135, -0.228) + 0.004)], [0.020, 0.027, 0.020, 0.005], pelo, 24));
  if (F.arrugas) for (const s of [-1, 1]) { const m = mate('#8f5638'); for (const p of [[[0.092, -0.150], [0.122, -0.195], [0.124, -0.245]], [[0.255, -0.02], [0.285, -0.012]], [[0.255, -0.045], [0.285, -0.055]]]) { const l = tubo(p.map(([x, y]) => V3(s * x, y, zCara(s * x, y) - 0.0005)), [0.002, 0.0038, 0.002], m, 14, 8); l.castShadow = false; cabeza.add(l); } }
  /* lentes: grupo aparte; `persona.lentes` se puede bajar por la nariz, esconder o llevar a la mano */
  const lentes = new THREE.Group(); cabeza.add(lentes);
  if (F.lentes) {
    const m = mate('#3a1530', { roughness: 0.25, clearcoat: 0.8 }); const zl = zCara(0, 0) + 0.040; const ra = nino ? RO * 1.13 : 0.118; const xa = OX + 0.004;
    for (const s of [-1, 1]) {
      const a = malla(new THREE.TorusGeometry(ra, 0.0095, 12, 48), m, s * xa, -0.004, zl - 0.018); a.rotation.y = s * 0.20; a.scale.set(nino ? 1 : 1.04, nino ? 0.96 : 0.92, 1); a.castShadow = false;
      const p = tubo([V3(s * (xa + ra * 0.98), 0.02, zl - 0.045), V3(s * 0.385, 0.012, 0.12), V3(s * 0.41, 0.0, -0.02)], [0.008, 0.008, 0.007], m, 16, 8); p.castShadow = false; lentes.add(a, p);
    }
    lentes.add(tubo([V3(-(xa - ra) - 0.006, 0.012, zl), V3(0, 0.022, zl + 0.008), V3(xa - ra + 0.006, 0.012, zl)], [0.008, 0.008, 0.008], m, 10, 8));
  }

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
    for (let i = 0; i < ((nino && !F.sinPestanas) || F.pestanas ? 3 : 0); i += 1) { const a = (s > 0 ? 0.16 : 0.84) * Math.PI + (s > 0 ? 1 : -1) * i * 0.13; const r = RO * 1.09; const o = V3(Math.cos(a) * r, 0, Math.sin(a) * r); const q = V3(Math.cos(a) * r * 1.17 + s * 0.006, 0.012, Math.sin(a) * r * 1.13); sup.add(tubo([o, o.clone().lerp(q, 0.55).add(V3(0, 0.001, 0)), q], [nino ? 0.0052 : 0.003, 0.0038, 0.0012], mate('#24140c'), 8, 8)); }
    g.add(sup, inf);
    const k = F.ceja; const ceja = tubo([V3(-0.085, -0.012, 0), V3(-0.03, 0.014, 0.012), V3(0.035, 0.012, 0.01), V3(0.09, -0.014, -0.012)].map((v) => v.multiplyScalar(nino ? 1 : 1.02)), [0.013 * k, 0.021 * k, 0.019 * k, 0.007 * k], pelo, 24); const cg = new THREE.Group(); cg.rotation.order = 'YXZ'; cg.rotation.y = s * 0.32; if (s < 0) ceja.scale.x = -1; cg.add(ceja); cabeza.add(cg);
    return { s, g, globo, sup, inf, ceja: cg };
  });

  /* boca: labios, dientes y lengua sobre la piel */
  const matLabio = mate(F.labio ? F.labio : nino ? '#b85f4c' : '#8f4430', { roughness: 0.5 }); const boca = new THREE.Group(); cabeza.add(boca);
  const labS = crearTubo(matLabio, { seg: 40, lados: 12 }); const labI = crearTubo(matLabio, { seg: 40, lados: 12 });
  const raya = crearTubo(mate('#5a1016', { roughness: 0.9 }), { seg: 40, lados: 8 }); raya.castShadow = false; raya.visible = false; boca.add(raya);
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
    /* `linea`: boca cerrada con los dos labios separados por su raya; con 0 la boca es la de siempre */
    raya.visible = cerrada && e.linea > 0; if (raya.visible) { const sep = 0.0095 * e.linea; const f = (s) => Math.sqrt(Math.max(0, 1 - s * s)); const M = (fn, d) => Array.from({ length: 13 }, (_, i) => { const s = -1 + i / 6; return V3(...P(s, fn(s), d)); }); labI.visible = true; labS.poner(M((s) => medio(s) + sep * f(s), 0.001), [0.004, 0.0095, 0.0085, 0.0095, 0.004]); labI.poner(M((s) => medio(s) - sep * 1.15 * f(s), 0.001), [0.004, 0.0105, 0.012, 0.0105, 0.004]); raya.poner(M((s) => medio(s * 1.04), 0.0085), [0.0012, 0.0026, 0.0026, 0.0026, 0.0012]); }
  };

  /* prendas del médico: gorro, mascarilla y gafas no hacen falta; nunca se le ve la cara */
  if (medico) {
    const verde = paño('#3f9aa0'); const g = new THREE.SphereGeometry(1, 200, 160); const q = g.attributes.position; for (let i = 0; i < q.count; i += 1) { const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i); const k = mez(0.86, 1.10, lim((y - mez(-0.02, 0.42, lim(z * 0.9 + 0.5))) / 0.06 + 0.5)); q.setXYZ(i, x * R * c.ancho * k, y * R * c.alto * k * 1.01, z * R * c.fondo * k); } g.computeVertexNormals(); cabeza.add(malla(g, verde));
    const nuca = new THREE.SphereGeometry(1, 64, 40, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.27); cabeza.add((() => { const m = malla(nuca, pelo); m.scale.set(R * c.ancho * 1.03, R * c.alto * 1.02, R * c.fondo * 1.035); m.position.z = -0.012; return m; })());
    const masc = new THREE.SphereGeometry(1, 64, 40); const w = masc.attributes.position; for (let i = 0; i < w.count; i += 1) { const x = w.getX(i); const y = w.getY(i); const z = w.getZ(i); const dentro = z > 0.18 && y < -0.02 && y > -0.86; const m0 = moldear(x, y, z); const k = dentro ? 1.075 + 0.02 * Math.sin(y * 34) * gauss(y + 0.35, 0.3) : 0.9; w.setXYZ(i, m0[0] * k, m0[1] * k, (m0[2] + (dentro ? 0.035 * gauss(x, 0.35) * gauss(y + 0.25, 0.3) : 0)) * k); } masc.computeVertexNormals(); cabeza.add(malla(masc, paño('#cfe9ee')));
    for (const y of [-0.02, -0.17]) for (const s of [-1, 1]) cabeza.add(tubo([V3(s * 0.33, y - 0.05, 0.2), V3(s * 0.42, y + 0.01, 0.04), V3(s * 0.40, 0.02 + (y + 0.1) * 0.7, -0.08)], [0.006, 0.006, 0.006], mate('#ffffff'), 12, 8));
  }

  /* ---------------------------------------------------------------- cuerpo */
  let mTorso; let mManga; let mPierna = piel; let mMuslo; let mPie; let largoManga = 0; let puños = null; let mPelvis = null; let faldaTela = null; let bajoDe = null; let tapetaDe = null;
  if (ropa === 'bata') {
    const tx = lienzo(256, 256, (g) => { g.fillStyle = '#9fd3da'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f8496'; for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { g.beginPath(); g.arc(32 + i * 64 + (j % 2) * 32 - (j % 2 && i === 3 ? 256 : 0), 32 + j * 64, 7, 0, 7); g.fill(); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 3);
    mTorso = paño('#ffffff', { map: tx }); mManga = paño('#9fd3da'); mMuslo = paño('#9fd3da'); mPie = paño('#e8542f');
  } else if (ropa === 'casa') {
    const tx = lienzo(64, 512, (g) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#2f9aa6'; for (let i = 0; i < 7; i += 1) g.fillRect(0, 16 + i * 73, 64, 34); });
    mTorso = paño('#ffffff', { map: tx }); mManga = paño('#2f9aa6'); mMuslo = paño('#33456b'); mPie = paño('#e8542f'); mPelvis = mMuslo;
  } else if (ropa === 'vestido') { mTorso = tela(COLOR_ROPA[tipo] || '#b3173f', { rx: 15, ry: 9 }); mManga = tela(COLOR_ROPA[tipo] || '#b3173f', { rx: 3, ry: 5, side: THREE.DoubleSide }); mMuslo = piel; mPie = null;
    const fa = malla(new THREE.LatheGeometry(new THREE.SplineCurve([[0.10, 0.12], [0.235, 0.10], [0.262, 0.0], [0.285, -0.22], [0.315, -0.52], [0.305, -0.53], [0.24, -0.4]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(50), 144), tela(COLOR_ROPA[tipo] || '#b3173f', { rx: 17, ry: 8, side: THREE.DoubleSide, orilla: 'x' })); orillar(fa, (i, x, y) => [Math.max(0, y + 0.525)]); arrugar(fa.geometry, (y, a) => 0.017 * lim((0.02 - y) / 0.5) * (Math.sin(a * 9 + 0.8 * Math.sin(a * 2)) + 0.35 * Math.sin(a * 16 + 1)) + 0.003 * gauss(y + 0.02, 0.06) * Math.sin(a * 24), 144); fa.geometry.scale(1, 1, 0.8); raiz.add(fa); faldaTela = fa;
  } else if (ropa === 'camisa') { mTorso = tela(COLOR_ROPA[tipo] || '#ece2d2', { rx: 15, ry: 9 }); mManga = tela(COLOR_ROPA[tipo] || '#ece2d2', { rx: 7, ry: 5 }); mMuslo = tela('#2f3648', { rx: 11, ry: 6, blanco: 0.004 }); mPierna = mMuslo; mPie = '#6b3f26'; largoManga = 0.80; mPelvis = mMuslo; puños = mTorso;
  } else if (ropa === 'sueter') { mTorso = sudadera ? tela(COLOR_ROPA[tipo], { rx: 17, ry: 10 }) : tejido(COLOR_ROPA[tipo] || '#a83f5c', { rx: 13, ry: 7 }); mManga = sudadera ? tela(COLOR_ROPA[tipo], { rx: 8, ry: 6 }) : tejido(COLOR_ROPA[tipo] || '#a83f5c', { rx: 5.5, ry: 4, giro: true }); mMuslo = tela(sudadera ? '#3b3e45' : '#4d4853', { rx: 11, ry: 6, blanco: 0.004 }); mPierna = mMuslo; mPie = '#3a2c26'; largoManga = 0.9; mPelvis = mMuslo; puños = paño(COLOR_ROPA[tipo] || '#a83f5c', { rx: 3, ry: 12 });
  } else { mTorso = paño('#f1f3f2', { rx: 14, ry: 14 }); mManga = mTorso; mMuslo = paño('#3f9aa0'); mPierna = mMuslo; mPie = mate('#ffffff', { roughness: 0.4 }); largoManga = 0.93; mPelvis = mMuslo; puños = mTorso; }
  const lat = malla(new THREE.LatheGeometry(new THREE.SplineCurve(F.torso.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(72), 144), mTorso); lat.scale.z = F.hondo; torso.add(lat); if (ropa === 'camisa' || ropa === 'vestido') arrugar(lat.geometry, arrugasTorso(F.cuello, ropa === 'camisa' ? 1.5 : 0.9), 144);
  const pTorso = new THREE.SplineCurve(F.torso.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60).slice(6); const rTorso = (y) => { const i = Math.max(1, pTorso.findIndex((q) => q.y >= y)); const { x: x0, y: y0 } = pTorso[i - 1]; const { x: x1, y: y1 } = pTorso[i]; return mez(x0, x1, (y - y0) / (y1 - y0)); };
  if (ropa === 'camisa' || ropa === 'sueter') { const b = bajoDe = bajo(ropa === 'sueter', COLOR_ROPA[tipo] || (ropa === 'sueter' ? '#a83f5c' : '#ece2d2'), rTorso, F.cuello); b.scale.z = F.hondo; torso.add(b); }
  if (mPelvis) raiz.add(tubo([V3(-F.cadera, 0.004, 0), V3(0, 0.0, 0), V3(F.cadera, 0.004, 0)], [F.rMuslo[0], F.rMuslo[0] * 0.97, F.rMuslo[0]], mPelvis, 20, 26)); // une los dos muslos con su mismo grosor
  const mCuello = crearTubo(piel, { seg: 14 }); torso.add(mCuello);
  if (ropa === 'camisa' || ropa === 'medico') {
    const zT = (y) => rTorso(y) * F.hondo;
    // cuello abierto, tapeta y botones
    torso.add(cuelloCamisa(F, mTorso, COLOR_ROPA[tipo] || '#ece2d2'));
    const ys = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68].map((y) => y * Math.min(1, F.cuello / 0.86)); torso.add(tapetaDe = tapeta(COLOR_ROPA[tipo] || '#ece2d2', (x, y) => { const r = y > 0.06 ? zT(y) / F.hondo : rTorso(0.06) * (1 + 0.040 * ((0.06 - y) / 0.13)); return F.hondo * Math.sqrt(Math.max(0, r * r - x * x)); }, -0.066, F.cuello - 0.03)); if (ropa === 'camisa') for (const y of ys.slice(1)) { const b = boton(0.0135); b.position.set(0, y, zT(y) + 0.0075); b.rotation.x = -Math.atan2(zT(y - 0.03) - zT(y + 0.03), 0.06); torso.add(b); }
  } else if (sudadera) { /* el cuello es la propia capucha */ } else if (ropa === 'sueter') { const rc = Math.min(0.112, F.rCuello * 1.12 + 0.012); const cu = cuelloTejido(COLOR_ROPA[tipo] || '#a83f5c', Math.max(rc, F.rCuello * 1.12 + 0.012) + 0.008); cu.position.set(0, F.cuello + 0.016, 0); cu.scale.z = 0.92; cu.rotation.x = 0.10; torso.add(cu);
  } else { const rc = Math.min(0.112, F.rCuello * 1.12 + 0.012); torso.add(tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return V3(Math.sin(a) * rc, F.cuello - 0.008 + 0.012 * -Math.cos(a), Math.cos(a) * rc * 0.9); }), [0.017, 0.017], ropa === 'casa' || ropa === 'vestido' ? mManga : paño('#7fc0c9'), 48, 12)); }

  const guantes = medico ? mate('#4f9fe0', { roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.4 }) : null;
  const brazos = [-1, 1].map((s) => {
    const m = { s, carne: crearTubo(piel, { seg: 40 }), manga: crearTubo(mManga, { seg: 64, lados: 48, tapa: puños ? [1, 0.1] : [1, -0.3], alLargo: true }), mano: crearMano(guantes || pielMano, { muneca: F.rBrazo[3], lado: s < 0 ? 1 : -1, escala: F.mano, uñas: !guantes, puño: guantes }), puño: ropa === 'sueter' ? puñoTejido(COLOR_ROPA[tipo] || '#a83f5c', F.rBrazo[3]) : puños ? puñoCamisa(COLOR_ROPA[tipo] || '#ece2d2', F.rBrazo[3]) : null };
    raiz.add(m.carne, m.manga, m.mano); if (m.puño) raiz.add(m.puño); return m;
  });
  const piernas = [-1, 1].map((s) => { const m = { s, muslo: crearTubo(mMuslo, { seg: 84, lados: 48, tapa: [1, mPelvis ? -0.4 : 1], alLargo: true }), canilla: crearTubo(mPierna, { seg: 40 }), pie: mPie?.isMaterial ? crearTubo(mPie, { seg: 26 }) : crearZapato({ tobillo: F.tobillo, L: nino ? 1 : 1.4, tipo: ropa === 'vestido' ? 'correa' : tipo === 'suegra' ? 'mocasin' : 'cordones', color: mPie || '#1b1418', piel, ...(sudadera ? { color: '#eeeeea', suela: '#ffffff', cordon: '#a8e600', grueso: 1.75 } : {}) }) }; raiz.add(m.muslo, m.canilla, m.pie); if (ropa === 'vestido') { m.entera = crearTubo(piel, { seg: 96, lados: 48 }); m.muslo.visible = m.canilla.visible = false; raiz.add(m.entera); } /* se ve de una pieza, sin unión en la rodilla; las otras dos quedan para medir */ return m; });

  // sombra de contacto bajo cada pie que toca el piso
  const mancha = lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, 'rgba(30,18,10,.62)'); f.addColorStop(0.45, 'rgba(30,18,10,.34)'); f.addColorStop(1, 'rgba(30,18,10,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
  piernas.forEach((m) => { m.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); m.sombra.renderOrder = 2; m.sombra.rotation.order = 'YXZ'; raiz.add(m.sombra); });

  /** Dos huesos: devuelve codo/rodilla y extremo alcanzable. */
  const doblar = (S, W, a, b, polo) => { const d = W.clone().sub(S); const L = lim(d.length(), Math.abs(a - b) + 0.01, (a + b) * 0.998); d.normalize(); const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); const x = (a * a - b * b + L * L) / (2 * L); const h = Math.sqrt(Math.max(0, a * a - x * x)); return { E: S.clone().addScaledVector(d, x).addScaledVector(p, h), W: S.clone().addScaledVector(d, L) }; };

  const pieles = [pielV, piel, pielMano, parpado, matNariz, matOreja].map((m) => ({ m, c: m.color.clone() }));
  const rodillasDe = []; let faldon = null;
  const persona = {
    /** Iguala la piel entre lugares con luces distintas: factor por canal [r, g, b]. */
    capas: [], rTorso, rodillasDe, // prendas encima (utileria/sueter.js): se posan con el mismo brazo
    tono(k) { const f = [].concat(k); for (const q of pieles) q.m.color.setRGB(q.c.r * f[0], q.c.g * (f[1] ?? f[0]), q.c.b * (f[2] ?? f[0])); return persona; },
    tipo, ficha: F, lentes, grupo: raiz, torso, cabeza, cuello: mCuello, ojos, ojoI: ojos[1], ojoD: ojos[0], brazos, piernas, zCara,
    alto: F.pierna[0] + F.pierna[1] + F.tobillo,
    expresar(x = {}) {
      const e = { ...EXPRESION, ...x };
      for (const o of ojos) {
        const abre = (o.s > 0 ? e.abreI : e.abreD) ?? e.abre; const extra = o.s > 0 ? e.cejaI : e.cejaD;
        /* el párpado acompaña a la mirada: sin esto, al mirar abajo quedaba a la vista todo el blanco */ const vivo = Math.min(1, abre * 1.4); const baja = Math.max(0, -e.mira[1]) * vivo; const sube = Math.max(0, e.mira[1]) * vivo; const borde = mez(-0.22, 0.80, abre) - 0.76 * baja + 0.40 * sube;
        o.sup.rotation.x = -borde; o.inf.rotation.x = mez(0.12, 0.86, Math.min(1, abre * 1.15)) - 0.42 * e.abajo + 0.30 * baja - 0.22 * sube;
        o.globo.malla.rotation.set(-e.mira[1], e.mira[0], 0); o.globo.pupilas(e.luz);
        const y = (nino ? 0.172 : 0.168) + 0.055 * (e.ceja + extra) - 0.020 * e.enojo - 0.012 * e.pena; o.ceja.position.set(o.s * OX, y, zCara(OX, y) + 0.004); o.ceja.rotation.z = o.s * (0.42 * e.enojo - 0.40 * e.pena);
        o.globo.u.uMira.value.set(-e.mira[1], e.mira[0]); o.globo.u.uChispa.value = lim((Math.hypot(e.mira[0] * 0.6, e.mira[1]) - 0.12) / 0.25); o.globo.u.uParpado.value.set(Math.sin(Math.min(1.5, borde)) + 0.05, -0.8, 0.22, 0.45);
      }
      ponerBoca(e); persona.expresion = e; return persona;
    },
    /** Todo en metros del mundo (salvo `loc: true` en una mano: metros desde la cadera, girando con el cuerpo). */
    posar({ pos = [0, persona.alto, 0], giro = 0, inclina = 0, lado = 0, tuerce = 0, cabeza: rc = [0, 0, 0], pies = null, rodillas = null, manoI = null, manoD = null, cara = {}, piso: suelo = 0.004, escalaMano = 1, hombros = 0 } = {}) {
      raiz.position.set(...pos); raiz.rotation.set(0, giro, 0); torso.rotation.set(inclina, tuerce, lado, 'YXZ'); raiz.updateMatrixWorld(true); torso.updateMatrix();
      const base = V3(0, F.cuello - 0.03, 0); cabeza.position.set(0, F.cabezaY, 0.02); cabeza.rotation.set(rc[0], rc[1], rc[2]);
      // la cabeza gira sobre el cuello, no sobre su centro
      const eje = V3(0, -R * 0.72, -0.03).multiplyScalar(esc); cabeza.position.add(eje).sub(eje.clone().applyEuler(cabeza.rotation)); mCuello.poner([base, base.clone().lerp(cabeza.position, 0.3).add(V3(0, 0, -0.012)), cabeza.position.clone().add(V3(0, -R * 0.55, -0.03).multiplyScalar(esc).applyEuler(cabeza.rotation))], [F.rCuello * 1.12, F.rCuello, F.rCuello]);
      const aLocal = (p, loc) => (loc ? aV3(p) : raiz.worldToLocal(aV3(p))); const dir = (v, loc) => { const q = aV3(v); return loc ? q : q.applyQuaternion(raiz.quaternion.clone().invert()); };
      brazos.forEach((m) => {
        const { s } = m; const q = (s > 0 ? manoI : manoD) || { loc: true, en: [s * (F.hombro[0] + 0.12), F.hombro[1] - (F.brazo[0] + F.brazo[1]) * 0.93, 0.07], dedos: [0, -1, 0.12], palma: [-s, 0, 0.1] };
        const S = V3(s * F.hombro[0], F.hombro[1] + hombros, 0).applyMatrix4(torso.matrix); const { E, W } = doblar(S, aLocal(q.en, q.loc), F.brazo[0] * (q.estira || 1), F.brazo[1] * (q.estira || 1), q.codo ? dir(q.codo, q.loc) : V3(s * 0.55, -0.6, -0.55));
        const f = dir(q.dedos || [0, 0, 1], q.loc).normalize(); const nM = dir(q.palma || [0, -1, 0], q.loc); m.mano.position.copy(W); m.mano.scale.setScalar(s < 0 ? escalaMano : 1); m.mano.orientar(f, nM); m.mano.antebrazo(E.clone().sub(W).applyQuaternion(m.mano.quaternion.clone().invert())); if (Array.isArray(q.pose)) m.mano.poner(...q.pose); else m.mano.poner(q.pose || 'relajada');
        const largo = W.distanceTo(E); const fin = W.clone().lerp(E, (0.050 * F.mano) / largo); m.carne.poner([S.clone().lerp(E, largoManga ? 0.8 : 0.45), S.clone().lerp(E, largoManga ? 0.85 : 0.65), E.clone().lerp(S, 0.1), E.clone().lerp(W, 0.12), E.clone().lerp(W, 0.55), fin], [F.rBrazo[0], F.rBrazo[0], F.rBrazo[0] * 0.96, F.rBrazo[1], F.rBrazo[2], F.rBrazo[3] * 0.97]);
        const SS = S.clone().add(V3(-s * 0.05, 0.0, 0).applyEuler(torso.rotation));
        if (!largoManga) m.manga.poner([SS, S.clone().lerp(E, 0.22), S.clone().lerp(E, 0.62), S.clone().lerp(E, 0.90)], [F.rManga[0], F.rManga[1], F.rManga[2], F.rManga[2] * 0.97], (u, d) => 0.0035 * lim((u - 0.1) / 0.3) * lim((1 - u) / 0.12) * Math.sin(u * 17 + 2.6 * d.x + 2.1 * d.z) + 0.0030 * gauss(u - 0.90, 0.018) - 0.0022 * gauss(u - 0.86, 0.014));
        else { const h = E.clone().lerp(W, largoManga - (ropa === 'sueter' ? 0.09 : 0.08)); const dentro = S.clone().add(W).multiplyScalar(0.5).sub(E); const dobla = lim(dentro.length() * 2.4 / (F.brazo[0] + F.brazo[1])); dentro.normalize(); const via = [SS, S.clone().lerp(E, 0.3), S.clone().lerp(E, 0.78), E.clone().lerp(S.clone().lerp(W, 0.5), 0.08), E.clone().lerp(W, 0.25), h]; const gros = [F.rManga[0], F.rManga[1], F.rManga[2], F.rManga[2], F.rManga[3], F.rBrazo[3] * (ropa === 'sueter' ? 1.60 : 1.50)]; const pliegue = pliegueManga(dentro, dobla, ropa === 'sueter' ? 0.45 : 1); m.manga.poner(via, gros, pliegue); for (const q of persona.capas) q.manga(s, via, gros, pliegue); const eje = W.clone().sub(E).normalize(); const dorso = nM.clone().multiplyScalar(-1).addScaledVector(eje, nM.dot(eje)).normalize(); m.puño.position.copy(E).lerp(W, largoManga + 0.02); m.puño.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(eje.clone().cross(dorso), eje, dorso)); for (const q of persona.capas) q.puño(s, m.puño); }
      });
      piernas.forEach((m, i) => {
        const { s } = m; const H = V3(s * F.cadera, 0.01, 0.0); const P = pies ? aV3(pies[i]) : raiz.localToWorld(V3(s * F.cadera * 1.05, -persona.alto + F.tobillo, 0.02)); const yaw = pies?.[i]?.[3]; const A = raiz.worldToLocal(P.clone()); const pol = rodillas ? dir(rodillas[i]) : V3(s * 0.12, 0.25, 1); const { E, W } = doblar(H, A, F.pierna[0], F.pierna[1], pol); rodillasDe[i] = E;
        if (mPelvis && !mPie?.isMaterial) { // pantalón de una sola pieza, de la cadera al bajo
          const g = pol.clone().normalize(); m.canilla.visible = false; m.muslo.poner([H, H.clone().lerp(E, 0.33), H.clone().lerp(E, 0.67), E, E.clone().lerp(W, 0.33), E.clone().lerp(W, 0.67), W.clone().add(W.clone().sub(E).normalize().multiplyScalar(0.022))], [F.rMuslo[0], F.rMuslo[1], mez(F.rMuslo[2], F.rMuslo[1], 0.4), F.rPierna[0] * 1.01, F.rPierna[0] * 0.98, F.rPierna[1] * 0.97, Math.max(0.072, F.rPierna[2] * 1.10)], caidaPantalon(g));
        } else if (ropa === 'vestido') { // pierna desnuda: rodilla, pantorrilla y tobillo
          const g = pol.clone().addScaledVector(W.clone().sub(E).normalize(), -pol.dot(W.clone().sub(E).normalize())).normalize(); const r = F.rPierna[0]; m.muslo.poner([H, H.clone().lerp(E, 0.5), H.clone().lerp(E, 0.94)], F.rMuslo); m.canilla.poner([E.clone().lerp(H, 0.14), E, E.clone().lerp(W, 0.15), E.clone().lerp(W, 0.36).addScaledVector(g, -0.014), E.clone().lerp(W, 0.70), W.clone().lerp(E, 0.03)], [F.rMuslo[2] * 0.97, r * 0.96, r * 0.86, r * 0.98, r * 0.70, r * 0.54], (u, d) => 0.007 * gauss(u - 0.19, 0.05) * Math.max(0, d.x * g.x + d.y * g.y + d.z * g.z));
          m.entera.poner([H, H.clone().lerp(E, 0.5), H.clone().lerp(E, 0.88), E, E.clone().lerp(W, 0.15), E.clone().lerp(W, 0.36).addScaledVector(g, -0.014), E.clone().lerp(W, 0.70), W.clone().lerp(E, 0.03)], [F.rMuslo[0], F.rMuslo[1], F.rMuslo[2] * 0.97, r * 0.96, r * 0.90, r * 0.98, r * 0.70, r * 0.54], (u, d) => 0.007 * gauss(u - 3 / 7, 0.045) * Math.max(0, d.x * g.x + d.y * g.y + d.z * g.z));
        } else {
        const corto = ropa === 'casa' ? 0.94 : ropa === 'bata' ? 0.98 : 1; m.muslo.poner([H, H.clone().lerp(E, 0.5), H.clone().lerp(E, corto)], F.rMuslo); m.canilla.poner([E.clone().lerp(H, 0.12), E, E.clone().lerp(W, 0.5), W.clone().lerp(E, nino ? 0.14 : 0.07)], [F.rPierna[0], F.rPierna[0] * 1.02, F.rPierna[1], F.rPierna[2]]); }
        const fr = (yaw === undefined || yaw === null ? V3(s * 0.08, 0, 1) : V3(Math.sin(yaw - giro), 0, Math.cos(yaw - giro))).normalize(); const punta = pies?.[i]?.[4] || 0; const L = nino ? 1 : 1.4; const rp = nino ? 0.052 : 0.066;
        m.sombra.visible = P.y < 0.13; m.sombra.scale.set(0.2 * L * 1.05, 0.34 * L, 1); m.sombra.position.copy(W).addScaledVector(fr, 0.06 * L); m.sombra.position.y = (suelo - raiz.position.y) / raiz.scale.y; m.sombra.rotation.set(-Math.PI / 2, Math.atan2(fr.x, fr.z), 0);
        const arr = V3(0, 1, 0); const t = fr.clone().multiplyScalar(Math.cos(punta)).addScaledVector(arr, -Math.sin(punta)); const alto = nino ? F.rPierna[2] * 1.12 : F.rPierna[2] * 1.04;
        if (m.pie.isGroup) { m.pie.position.copy(W.distanceTo(A) < 0.03 ? A : W); /* la pierna estirada se queda 1 cm corta: el zapato baja hasta el piso */ m.pie.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(arr.clone().cross(fr).normalize(), t.clone().cross(arr.clone().cross(fr)).normalize(), t)); }
        else m.pie.poner([W.clone().lerp(E, nino ? 0.24 : 0.06), W.clone().addScaledVector(arr, 0.012), W.clone().addScaledVector(t, 0.05 * L).addScaledVector(arr, -(F.tobillo - rp) * 0.8), W.clone().addScaledVector(t, 0.145 * L).addScaledVector(arr, -(F.tobillo - rp * 0.86))], [alto, alto * 1.04, rp * 1.05, rp * 0.86]);
      });
      if (bajoDe) (faldon ||= faldonDe(persona, [lat, bajoDe.children[0], ...(tapetaDe ? [tapetaDe] : [])].map((o) => { if (o.parent === bajoDe) { bajoDe.updateMatrix(); o.geometry.applyMatrix4(bajoDe.matrix); bajoDe.position.set(0, 0, 0); bajoDe.rotation.set(0, 0, 0); bajoDe.scale.set(1, 1, 1); } return o; })))(rodillasDe); /* el pantalón no muerde la camisa */
      if (globalThis.RELOJ_TELA?.repaso == null) persona.expresar(cara); /* en el repaso para las telas no se ve la cara */ raiz.updateMatrixWorld(true); return persona;
    },
    /** Punto de la cabeza en el mundo: ojoI, ojoD, boca, o [x,y,z] local de la cabeza. */
    punto(q) { cabeza.updateWorldMatrix(true, false); if (q === 'ojoI' || q === 'ojoD') return cabeza.localToWorld(V3((q === 'ojoI' ? 1 : -1) * OX, OY, ojos[0].g.position.z + RO)); return cabeza.localToWorld(aV3(q)); },
    direccion(v) { return aV3(v).transformDirection(cabeza.matrixWorld); },
    /** Luces y reflejos del globo: se llama una vez por plano. */
    brilloOjos({ ventana = [-0.75, 1, 0.75], reflejo = 1.1, lampara = [0.45, 0.42, 1], lampInt = 0, luz = 1, dirLuz = [-0.5, 0.6] } = {}) { for (const o of ojos) { const { u } = o.globo; u.uVentana.value.set(...ventana); u.uReflejo.value = reflejo; u.uLampInt.value = lampInt; u.uLampara.value.set(...lampara); u.uLuz.value = luz; u.uDirLuz.value.set(...dirLuz); } return persona; },
  };
  if (faldaTela) faldaQueCae(persona, { largo: 1, vuelo: 1, tela: faldaTela, torso }); // se apoya en las piernas: no asoman los muslos
  persona.posar(); medirTelas(raiz);
  return persona;
}
