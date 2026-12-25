// Beat 05 · «Pero él contesta que ellas chocan más y no lo inventó. Por kilómetro un estudio viejo les contó más choques en total.»
// Es otra cuenta que la del 04: todos los choques, no solo los mortales; por eso cambian el lugar y el objeto. La pila de ellas supera a la otra por poco (sin cifras).
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, tapaCerveza, sombraApoyo, rocio, pila } from '../utileria/objetos.js';
import { cofreY } from '../utileria/carro.js';
import { lucesNoche } from '../utileria/lugar.js';
import { caja, mate, madera, grano, lienzo } from '../utileria/malla.js';
import { decorado, persona, entrar, posarEl, gesto, NARANJA, AZUL } from '../utileria/escena.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';

const w = palabras('beat_05');
const CX = -2.45; const alt = (x, z) => cofreY(x - CX, z);
const altRocio = (x, z) => alt(x, z) - (Math.abs(z) > 1.14 - 0.42 * Math.max(0, (x - 0.35) / 0.45) ** 2 ? 0.09 : 0);

/* 1 · el barrido: las tapas están como quedaron en el 04; cada una sale cuando la mano llega a ella */
const EL1 = [
  { pos: [-0.36, 0, -1.56], giro: 0.12, inclina: 0.24, punto: [0.15, 2.02, -1.10], cara: gesto('verguenza', { cabeza: [0.22, 0.02, 0], pena: 0.2, enojo: 0.3, abre: 0.80, mira: [0.04, -0.30], boca: -0.35, aprieta: 0.4 }), manoD: { en: [-0.46, 1.52, -0.74], dedos: [0.20, -0.20, 0.95], palma: [0.75, -0.60, -0.28], pose: 'copa', codo: [-0.9, 0.2, 0.1] } },
  { t: 0.08, d: 0.22, giro: 0.02, inclina: 0.30, cara: gesto('hartazgo', { cabeza: [0.16, -0.04, 0], enojo: 0.6, ceja: -0.2, cejaI: 0, abre: 0.80, mira: [0.02, -0.28] }), manoD: { en: [-0.60, 1.50, -0.72], dedos: [0.30, -0.12, 0.95], palma: [0.95, -0.20, -0.28] } },
  { t: 0.32, d: 0.36, giro: 0.20, inclina: 0.44, punto: [0.20, 2.20, -1.10], cara: gesto('hartazgo', { cabeza: [-0.20, 0.18, 0.02], enojo: 0.55, ceja: -0.15, cejaI: 0.1, abre: 0.86, boca: -0.15, abreBoca: 0.022, aprieta: 0, mira: [0.26, 0.06] }), manoD: { en: [0.02, 1.435, -0.70], dedos: [0.42, -0.08, 0.90], palma: [0.92, -0.15, -0.38] } },
  { t: 0.74, d: 0.28, q: 0.4, inclina: 0.40, manoD: { en: [-0.10, 1.455, -0.76], dedos: [0.30, -0.08, 0.95], palma: [0.95, -0.15, -0.28] } },
];
const FILAS = [...Array.from({ length: 7 }, (_, i) => [-0.30 + i * 0.10, -0.46]), ...Array.from({ length: 3 }, (_, i) => [-0.30 + i * 0.10, -0.84])];
let salen = null; const salidas = () => (salen ||= FILAS.map(([x]) => { const tope = Math.min(x, -0.02); let s = 0.33; while (s < 0.70 && poses(s, EL1).manoD.en[0] + 0.07 < tope) s += 1 / 240; return s + Math.max(0, x + 0.02) / 2.6; })); // las de más allá salen empujadas por las primeras
const hoja = (i, k) => { const v = Math.sin(i * 61.7 + k * 17.3) * 9143.7; return v - Math.floor(v); };
function barre(e, t) { // salto corto, un rebote y a resbalar hacia el lado de ella
  FILAS.forEach(([x0, z0], i) => { const q = e.tapas[i]; const s = Math.max(0, t - salidas()[i]); const vx = 0.80 + 0.55 * hoja(i, 1); const vz = (z0 < -0.6 ? 0.30 : -0.12) + 0.35 * (hoja(i, 2) - 0.5); const vy = 0.55 + 1.0 * hoja(i, 3); const x = x0 + vx * s * (1 - 0.35 * s); const z = z0 + vz * s; const h = alt(x, z); const T = (2 * vy) / 9.8; const v2 = vy * 0.42; const T2 = (2 * v2) / 9.8;
    const y = s <= 0 ? 0 : s < T ? vy * s - 4.9 * s * s : s < T + T2 ? v2 * (s - T) - 4.9 * (s - T) ** 2 : 0; const an = Math.sin(Math.PI * Math.min(1, s / (T + T2))) * (0.7 + 0.9 * hoja(i, 4)); q.rotation.order = 'XYZ'; q.position.set(x, h + 0.003 + y + 0.022 * Math.abs(Math.sin(an)), z); q.rotation.set(an * (hoja(i, 5) - 0.3), i * 1.9 + s * 9, -an * 0.8); q.sombra.visible = y < 0.07; q.sombra.position.set(x, h + 0.004 + i * 1e-5, z); });
}
const ELLA1 = [
  { pos: [0.66, 0, -2.02], giro: -0.52, inclina: 0.0, cara: gesto('hartazgo', { cabeza: [-0.02, 0.05, 0.06], cejaI: 0.9, boca: 0.2, ladeo: 0.4, mira: [-0.30, 0] }), manoD: { loc: true, en: [-0.22, 0.10, 0.16], dedos: [0.15, -0.8, 0.5], palma: [0.8, 0, -0.2], pose: 'relajada', codo: [-0.9, -0.6, -0.4] } },
  { t: 0.46, d: 0.26, q: 0.5, pos: [0.72, 0, -2.05], giro: -0.45, inclina: -0.06, cara: gesto('susto', { cabeza: [0.10, -0.10, 0.04], mira: [-0.10, -0.30], abre: 1.08, abreBoca: 0.035 }), manoD: { loc: true, en: [0.02, 0.50, 0.28], dedos: [0.35, 0.85, 0.2], palma: [0.2, -0.2, 1], codo: [-0.9, -0.6, 0] } },
];
/* 2 · ruedan de canto en curva, pierden fuerza y se acuestan. [desde, control, hasta, sale, dura, cae] */
const R = 0.0245 * 1.35;
const RUEDAN = [
  [[-0.95, -0.10], [-0.45, 0.42], [-0.02, 0.36], 0.86, 0.90, true], [[-0.90, 0.30], [-0.35, 0.36], [0.02, 0.14], 1.10, 0.62, true], [[-0.95, 1.02], [-0.25, 1.12], [0.26, 0.91], 1.02, 1.00, true], [[-1.05, 1.10], [-0.45, 1.12], [0.04, 0.95], 1.28, 0.85, true], [[-0.70, -0.40], [0.10, 0.36], [0.33, 0.34], 1.30, 0.95, true],
  [[-0.95, 0.05], [-0.50, 0.12], [-0.20, 0.10], 1.20, 0.90, true], [[-0.60, -0.45], [0.05, -0.05], [0.32, 0.02], 0.84, 1.10, true], [[-1.05, 0.95], [-0.10, 1.30], [0.62, 0.98], 1.50, 1.30, false], [[-1.00, 0.98], [-0.55, 1.02], [-0.18, 0.88], 0.90, 0.90, true], [[-0.75, -0.30], [-0.45, -0.18], [-0.30, -0.12], 0.80, 0.70, true],
];
const vq = new THREE.Quaternion(); const EJE = new THREE.Vector3(); const UP = new THREE.Vector3(0, 1, 0);
function ruedan(e, t) {
  RUEDAN.forEach(([a, c, b, sale, dura, cae], i) => { const q = e.tapas[i]; const u = Math.min(1, Math.max(0, (t - sale) / dura)); const k = 1 - (1 - u) ** 1.9; const P = (v) => [0, 1].map((j) => (1 - v) ** 2 * a[j] + 2 * v * (1 - v) * c[j] + v * v * b[j]); const [x, z] = P(k); const d = [0, 1].map((j) => 2 * (1 - k) * (c[j] - a[j]) + 2 * k * (b[j] - c[j])); const rumbo = Math.atan2(-d[1], d[0]); let L = 0; { let p = P(0); for (let n = 1; n <= 12; n += 1) { const r = P((k * n) / 12); L += Math.hypot(r[0] - p[0], r[1] - p[1]); p = r; } }
    const s = t - sale - dura * 0.93; const fin = !cae || s <= 0 ? 0 : s < 0.20 ? (s / 0.20) ** 2 : 1 - 0.20 * Math.exp(-(s - 0.20) * 12) * Math.abs(Math.sin((s - 0.20) * 34)); /* se acuesta y repiquetea */ const canto = (Math.PI / 2) * (1 - fin);
    q.quaternion.setFromAxisAngle(UP, rumbo).multiply(vq.setFromAxisAngle(EJE.set(1, 0, 0), canto - 0.10 * Math.sin(Math.min(1, fin * 4) * Math.PI) - (fin ? 0 : 0.10 * k))).multiply(vq.setFromAxisAngle(UP, -L / R)); q.position.set(x, 0.003 + R * Math.sin(canto), z); q.sombra.visible = true; q.sombra.position.set(x, 0.006 + i * 1e-5, z); });
}
const paso = (t, a, d, de, hasta) => { const k = curva((t - a) / d); return [de[0] + (hasta[0] - de[0]) * k, 0.09 + 0.055 * Math.sin(Math.PI * k), de[1] + (hasta[1] - de[1]) * k, de[2] + (hasta[2] - de[2]) * k, 0.22 * Math.sin(Math.PI * k)]; }; // [x, z, rumbo]
/* 3 · lo dice en serio */
const EL3 = [
  { giro: 0.24, inclina: 0.09, punto: [0.29, 2.05, -1.25], cara: gesto('hartazgo', { cabeza: [0.02, 0.02, 0.02], enojo: 0.35, abre: 0.85, boca: -0.2, mira: [0.32, 0.02] }), manoD: { en: [-0.36, 1.60, -1.34], dedos: [0.30, -0.10, 0.90], palma: [0.80, -0.30, -0.2], pose: ['relajada', 'ofrecer', 0], codo: [-0.8, -0.8, -0.1] } },
  { t: 2.44, d: 0.18, cara: gesto('neutra', { cabeza: [0.02, 0.16, 0], ceja: 0.2, pena: 0.2, abre: 0.9, abreBoca: 0.012, mira: [0.24, 0.02] }) },
  { t: 2.62, d: 0.20, cara: gesto('neutra', { cabeza: [0.02, -0.07, -0.02], ceja: 0.3, pena: 0.3, abre: 0.92, abreBoca: 0.020, dientes: 0.6, mira: [0.40, 0.02] }) },
  { t: 2.64, d: 0.36, q: 0.6, giro: 0.30, inclina: 0.05, punto: [0.29, 2.02, -1.25], manoD: { en: [-0.27, 1.82, -1.26], dedos: [0.12, 0.42, 0.90], palma: [0.25, 0.95, -0.2], pose: ['relajada', 'ofrecer', 1] } },
  { t: 2.80, d: 0.22, cara: gesto('neutra', { cabeza: [0.0, 0.05, -0.05], ceja: 0.35, pena: 0.35, abre: 0.95, boca: 0.0, abreBoca: 0.030, dientes: 0.6, mira: [0.32, 0.02] }) },
  { t: 3.22, d: 0.30, q: 0.4, inclina: 0.0, cara: gesto('neutra', { cabeza: [-0.04, 0.02, -0.14], ceja: 0.75, pena: 0.45, abre: 1.0, boca: -0.25, abreBoca: 0.0, aprieta: 0.3, mira: [0.32, 0.0] }), manoD: { en: [-0.23, 1.88, -1.24], dedos: [0.02, 0.50, 0.86], palma: [0.25, 0.90, -0.3] } },
];
/* 4 · caen las carpetas, una y una; empatan a seis y la séptima es de ellas */
const YA = 3; const CAEN = { a: [3.90, 4.36, 4.82], b: [4.13, 4.59, 5.05, w('más', 2) + 0.06] }; const BAJA = 0.24;
const polvareda = [[0, 3.90], [1, 4.13], [0, 4.36], [1, 4.59], [0, 4.82], [1, 5.05], [1, w('más', 2) + 0.06]];
const MESA = 1.42; // mesón alto: las dos pilas quedan enteras por encima del subtítulo

/** Cuarto del estudio viejo: mesa, lámpara encendida, estante con carpetas y polvo en el aire. */
function archivo() {
  const g = new THREE.Group(); const muro = mate('#7a4a62', { roughness: 0.95, bumpMap: grano('pared', 6, 6), bumpScale: 0.6 }); const mad = madera('#6b4128', 2, 1); const est = madera('#4f3024', 2, 1);
  g.add(caja(9, 6, 0.2, muro, 0, 2.5, -2.1, 0.02), caja(3.0, 0.09, 1.05, mad, 0, MESA - 0.045, 0, 0.03), caja(2.8, 1.0, 0.05, mad, 0, MESA - 0.58, 0.40, 0.01)); for (const s of [-1, 1]) g.add(caja(0.10, MESA, 0.10, mad, s * 1.35, MESA / 2, -0.4, 0.02));
  for (const s of [-1, 1]) g.add(caja(0.86, 0.34, 0.03, mad, s * 0.46, MESA - 0.36, 0.435, 0.012), caja(0.22, 0.07, 0.012, mate('#b98a3c', { roughness: 0.35, metalness: 0.6 }), s * 0.46, MESA - 0.34, 0.456, 0.004), caja(0.18, 0.045, 0.004, mate('#efe5d0', { roughness: 0.95 }), s * 0.46, MESA - 0.34, 0.464, 0.001)); // cajones del mesón
  for (const y of [1.42, 2.12, 2.82]) { g.add(caja(4.4, 0.06, 0.46, est, 0, y, -1.75, 0.012)); for (let i = 0; i < 17; i += 1) { const h = 0.40 + 0.10 * Math.abs(Math.sin(i * 2.7 + y)); if ((i * 7 + Math.round(y * 10)) % 11 === 0) continue; const c = caja(0.15, h, 0.32, mate(['#8a5a34', '#2f5f6b', '#7a3344', '#a58a5e', '#3d3a5c'][(i * 3 + Math.round(y * 10)) % 5], { roughness: 0.9 }), -1.76 + i * 0.22, y + 0.03 + h / 2, -1.74, 0.012); c.rotation.z = (i % 5 === 2 ? 0.10 : 0); g.add(c, caja(0.09, 0.10, 0.004, mate('#e9dcc0', { roughness: 0.95 }), -1.76 + i * 0.22, y + 0.03 + h * 0.68, -1.575, 0.001)); } }
  g.luces = lucesNoche(g, { clave: 1.6, naranja: 1.6, azul: 1.6, relleno: 1.3 }); const foco = new THREE.SpotLight('#ffcf8a', 11, 7, 0.62, 0.7, 1.6); foco.position.set(0, 3.5, 0.55); foco.target.position.set(0, 1.2, 0.0); g.add(foco, foco.target); g.foco = foco; const cara = new THREE.PointLight('#ffe3c4', 3.4, 4, 1.3); cara.position.set(0.10, 1.95, 1.35); g.add(cara); g.cara = cara; /* de frente: sin ella el foco de arriba le ennegrecía los ojos */
  const motas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe2b0', transparent: true, opacity: 0.55 }), 90); const m = new THREE.Matrix4(); const az = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); }; for (let i = 0; i < 90; i += 1) { const r = 0.0022 + 0.0042 * az(i + 400) ** 2; motas.setMatrixAt(i, m.makeScale(r, r, r).setPosition((az(i) - 0.5) * 1.7, 1.45 + 0.85 * az(i + 100), 0.10 + 0.55 * az(i + 200))); } g.add(motas); g.motas = motas; return g;
}
/** Capa de polvo sobre la carpeta de arriba, con el rastro de unos dedos si `limpia`. */
const bocanada = lienzo(128, 128, (c) => { const f = c.createRadialGradient(64, 64, 2, 64, 64, 62); f.addColorStop(0, 'rgba(240,222,192,.95)'); f.addColorStop(0.5, 'rgba(232,212,180,.45)'); f.addColorStop(1, 'rgba(226,206,172,0)'); c.fillStyle = f; c.fillRect(0, 0, 128, 128); });
const polvo = (limpia) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.41, 0.30), mate('#ffffff', { map: lienzo(512, 384, (c) => { for (let i = 0; i < 2600; i += 1) { const a = Math.sin(i * 12.9) * 43758.5; const b = Math.sin(i * 78.2) * 12543.1; const x = (a - Math.floor(a)) * 512; const y = (b - Math.floor(b)) * 384; c.fillStyle = `rgba(226,212,188,${0.10 + 0.16 * (i % 3)})`; c.beginPath(); c.arc(x, y, 4 + (i % 9), 0, 7); c.fill(); } if (limpia) { c.globalCompositeOperation = 'destination-out'; c.lineWidth = 26; c.lineCap = 'round'; for (const y of [150, 190, 232]) { c.beginPath(); c.moveTo(120, y); c.quadraticCurveTo(250, y - 26, 390, y + 4); c.stroke(); } } }), transparent: true, roughness: 1, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };

export const beat05 = armarBeat({
  id: 'beat_05', ambiente: 0.16,
  rotulos: [{ texto: 'POR KILÓMETRO', de: 4.15, a: 4.91, y: 92, px: 56 }, { texto: 'ESTUDIO VIEJO', de: 4.91, a: 6.09, y: 92, px: 56 }, { texto: 'TODOS LOS CHOQUES', de: 6.09, y: 92, px: 54, color: '#ffd23f' }, { texto: 'NO SOLO LOS MORTALES', de: 6.29, y: 158, px: 40 }, { texto: 'ELLOS', de: 4.15, en: [-0.31, MESA - 0.05, 0.53], dy: 34, px: 46, color: NARANJA }, { texto: 'ELLAS', de: 4.15, en: [0.31, MESA - 0.05, 0.53], dy: 34, px: 46, color: AZUL }],
  construir(ctx, { grupo }) {
    const noche = decorado({ sitioCarro: [CX, 0, 0] }); const piso = decorado({ sitioCarro: [-0.55, 0, -1.75], luces: { clave: 3.0, relleno: 2.2 } }); piso.traverse((o) => { if (o.isLight) o.castShadow = false; }); // la sombra de la falda le cortaba el tobillo y ennegrecía el piso; cada cosa ya lleva su sombra de contacto
    const cuarto = archivo(); grupo.add(noche, piso, cuarto); for (const [x, c, f, y, z] of [[-0.8, '#b06a78', 0.6, 0.55, -0.75], [0.7, '#8a5f9c', 0.5, 0.55, -0.75], [-0.6, '#c07a6a', 2.4, 0.42, -2.1], [0.1, '#9a6aa8', 2.6, 0.42, -2.3], [-0.5, '#9a6aa8', 3.0, 0.6, -3.4], [0.8, '#9a6aa8', 3.0, 0.6, -3.4], [0.9, '#9a6aa8', 2.4, 0.42, -2.1]]) { const l = new THREE.PointLight(c, f, 4, 1.2); l.position.set(x, y, z); piso.add(l); } // luz de la fiesta que se cuela bajo el carro
    const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88); const liso = rocio(altRocio, { x0: -0.95, x1: 0.74, z0: -1.36, z1: 0.80 });
    const tapas = Array.from({ length: 10 }, () => { const t = tapaCerveza(); t.scale.setScalar(1.35); t.sombra = sombraApoyo(0.036 * 1.35); return t; });
    const a = pila(6, '#c7772e'); a.scale.setScalar(0.86); a.position.set(-0.33, MESA, 0.12); const b = pila(7, '#2a8196'); b.scale.setScalar(0.86); a.alto *= 0.86; b.alto *= 0.86; b.position.set(0.33, MESA, 0.12); const pa = polvo(false); pa.position.set(-0.33, MESA + a.alto + 0.0015, 0.12); const pb = polvo(true); const pl = polvo(false); pb.position.set(0.33, MESA + b.alto + 0.0015, 0.12); pl.position.copy(pb.position); for (const q of [pa, pb, pl]) q.scale.setScalar(0.86); cuarto.add(a, b, pa, pb, pl); for (const q of [a, b]) q.children.forEach((c) => { c.userData.y = c.position.y; c.userData.z = c.rotation.z; });
    const nubes = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bocanada, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 6; cuarto.add(m); return m; });
    return { sets: { noche, piso, cuarto }, actores: [el, ella, ll, liso, ...tapas, ...tapas.map((t) => t.sombra)], el, ella, ll, liso, tapas, a, b, pa, pb, pl, nubes, altoB: b.alto, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PM', en: 'Pero', cuadros: [['b05_p1', 'barre las tapas', 0.95]], montar(e, camara, t) { // desde el cofre: él llena el cuadro y barre con el antebrazo; las tapas saltan hacia el lado de ella
      const { el, ella, ll } = e; entrar(e, 'noche', [el, ella, ll, e.liso, ...e.tapas, ...e.tapas.map((q) => q.sombra)]); barre(e, t);
      const q = viva(poses(t, EL1), t, { ojos: [0.30] }); q.pos = [q.pos[0], el.alto, q.pos[2]]; posarEl(el, { ...q, dedos: [0.45, -0.25, 0.80], palma: [0.2, -0.95, -0.2], llaves: ll, encara: -0.45 }); mecerLlaves(ll, t, 0, (s) => { const p = poses(s, EL1); return [p.punto[0] + 0.25 * p.giro, 0, p.punto[2] + 0.2 * p.inclina]; }, { x0: [0.02, 0], tope: 0.4, topeZ: 0.3 });
      const h = viva(poses(t, ELLA1), t, { fase: 0.4 }); h.pos = [h.pos[0], ella.alto, h.pos[2]]; ella.posar(abrir(h)); mecerPelo(ella, t, 0, (s) => { const p = poses(s, ELLA1); return [p.giro + p.cara.cabeza[1], p.pos[0], p.pos[2]]; }, { k: 1.6 });
      const g = golpe(t, 0.46, 0.006); camara([0.06, 2.06 + g, 1.12], [0.04, 1.905 + g, -1.4], 46);
    } },
    { tipo: 'PD', en: 'ellas', cuadros: [['b05_p2', 'a sus zapatos', 1.95]], montar(e, camara, t) { // a ras del piso: ruedan hasta sus zapatos y ella da dos pasos atrás
      const { el, ella } = e; entrar(e, 'piso', [el, ella, ...e.tapas, ...e.tapas.map((q) => q.sombra)]); ruedan(e, t);
      const k = sube(t, 1.36, 0.62); ella.posar({ pos: [0.32 + 0.02 * k, ella.alto - 0.012 - 0.012 * Math.sin(Math.PI * k), 0.16 - 0.14 * k], giro: -0.35, pies: [paso(t, 1.64, 0.32, [0.17, 0.28, -0.32], [0.19, 0.18, -0.45]), paso(t, 1.34, 0.32, [0.44, 0.22, 0.04], [0.44, 0.0, 0.04])], ...gesto('hartazgo') });
      el.posar({ pos: [-0.42, el.alto, -0.85], giro: 0.7, ...gesto('neutra') }); camara([0.10, 0.44, 1.75], [0.19, 0.07, 0.1], 38);
    } },
    { tipo: 'PP', en: 'no', cuadros: [['b05_p3', 'lo dice en serio', 2.95]], montar(e, camara, t) { // niega apenas y abre la mano: esta vez no se burla
      const { el, ll } = e; entrar(e, 'noche', [el, ll]); posarEl(el, { ...viva(poses(t, EL3), t, { ojos: [3.20] }), pos: [-0.10, el.alto, -1.75], dedos: [0.50, -0.25, 0.75], palma: [0.2, -0.95, -0.2], llaves: ll, encara: -0.3 });
      mecerLlaves(ll, t, 2.43, (s) => { const p = poses(s, EL3); return [p.punto[0] + 0.5 * p.giro, 0, p.punto[2] + 0.4 * p.inclina]; }, { x0: [0.03, 0], tope: 0.4, topeZ: 0.3 }); const k = curva((t - 2.45) / 1.2); camara(camina([0.25, 1.98, 1.02], [0.24, 1.98, 0.93], k), [0.0, 2.00, -1.62], 36);
    } },
    { tipo: 'PM', en: 'Por', cuadros: [['b05_p4', 'todos los choques', 6.95]], montar(e, camara, t) { // otra cuenta, en otro lugar: dos pilas casi iguales; ella toca la suya y reconoce que es verdad
      const { ella, a, b } = e; entrar(e, 'cuarto', [ella]); const g = e.sets.cuarto; const luz = 0.35 + 0.65 * sube(t, 3.80, 0.22); g.foco.intensity = 11 * luz; g.luces.clave.intensity = 1.6 * luz; g.motas.position.set(0.02 * Math.sin(t * 0.9), -0.02 * (t - 5.5), 0);
      for (const [q, cl] of [[a, 'a'], [b, 'b']]) q.children.forEach((c, i) => { const T = CAEN[cl][i - YA]; if (T === undefined) return; const s = t - T; c.visible = s > -BAJA; const f = s < 0 ? 1 - Math.max(0, (s + BAJA) / BAJA) ** 2 : 0; const h = s < 0 ? 0.34 * Math.sqrt(f) : 0.012 * Math.exp(-s * 14) * Math.abs(Math.sin(s * 30)); c.position.y = c.userData.y + h; c.userData.x ??= c.position.x; c.position.x = c.userData.x + (cl === 'a' ? -1 : 1) * 0.95 * f; /* entran por el costado: desde arriba cruzaban el rótulo */ c.rotation.z = (i % 2 ? 0.16 : -0.16) * Math.min(1, h * 1.6); });
      const yaA = t >= CAEN.a[2]; const yaB = t >= CAEN.b[3]; e.pa.visible = yaA; e.pl.visible = e.pb.visible = yaB; const lim = sube(t, 6.66, 0.34); e.pl.material.opacity = 1 - lim; e.pb.material.opacity = lim;
      e.nubes.forEach((n) => { n.visible = false; }); polvareda.forEach(([lado, T], j) => { const s = t - T; if (s < 0 || s > 0.75) return; const n0 = (j % 4) * 6; const grande = j === 6 ? 1.5 : 1; const pil = lado ? b : a; const idx = YA + (lado ? CAEN.b : CAEN.a).indexOf(T); const y = MESA + 0.86 * pil.children[idx].userData.y; for (let i = 0; i < 6; i += 1) { const n = e.nubes[n0 + i]; const r = (i - 2.5) / 2.5; const v = 1 - Math.exp(-s * 6); n.visible = true; n.position.set(pil.position.x + r * (0.15 + 0.13 * v), y + 0.02 + 0.10 * s * hoja(i, j), 0.29 + 0.05 * v); n.scale.setScalar(grande * (0.05 + 0.15 * v)); n.material.opacity = 0.50 * (1 - s / 0.75) ** 1.4; } });
      const y = MESA + e.altoB; const Y = ella.alto - 0.17; const H = [
        { giro: 0.02, inclina: 0.22, cara: gesto('hartazgo', { cabeza: [0.10, -0.20, 0.0], enojo: 0.2, ceja: 0.1, abre: 0.85, mira: [-0.24, -0.20] }), manoI: { en: [0.10, MESA + 0.035, -0.02], dedos: [-0.20, -0.05, 1], palma: [0, -1, -0.05], pose: 'relajada', codo: [0.9, 0, -0.4] }, manoD: { en: [-0.05, MESA + 0.035, -0.06], dedos: [0.25, -0.05, 1], palma: [0, -1, -0.05], pose: 'relajada', codo: [-0.9, 0, -0.4] } },
        { t: 4.02, d: 0.20, cara: gesto('hartazgo', { cabeza: [0.10, 0.20, 0.0], enojo: 0.2, ceja: 0.15, abre: 0.88, mira: [0.24, -0.20] }) }, { t: 4.26, d: 0.20, cara: gesto('hartazgo', { cabeza: [0.10, -0.18, 0.0], enojo: 0.15, ceja: 0.2, abre: 0.88, mira: [-0.24, -0.20] }) }, { t: 4.50, d: 0.20, cara: gesto('hartazgo', { cabeza: [0.10, 0.20, 0.0], enojo: 0.1, ceja: 0.25, abre: 0.9, mira: [0.24, -0.20] }) },
        { t: 5.10, d: 0.22, inclina: 0.14, cara: gesto('hartazgo', { cabeza: [-0.04, -0.16, -0.08], enojo: 0.6, ceja: 0.0, abre: 0.36, boca: -0.5, aprieta: 0.8, mira: [0.10, -0.10] }), manoI: { en: [0.17, 1.86, 0.02], dedos: [-0.45, 0.80, 0.30], palma: [-0.2, -0.2, 1], codo: [0.9, -0.7, 0] } }, { t: 5.32, d: 0.13, manoI: { en: [0.25, 1.88, 0.02], dedos: [0.25, 0.90, 0.30] } }, { t: 5.45, d: 0.13, manoI: { en: [0.16, 1.87, 0.02], dedos: [-0.45, 0.80, 0.30] } }, { t: 5.58, d: 0.13, manoI: { en: [0.24, 1.88, 0.02], dedos: [0.25, 0.90, 0.30] } }, // el polvo le llega: lo aparta con la mano
        { t: 5.74, d: 0.26, inclina: 0.24, cara: gesto('neutra', { cabeza: [0.10, 0.10, 0.03], ceja: 0.3, abre: 0.95, mira: [0.16, -0.16] }), manoI: { en: [0.12, 1.66, -0.06], dedos: [-0.20, 0.20, 1], palma: [-0.3, -1, 0] } },
        { t: 6.12, d: 0.16, q: 0.8, inclina: 0.20, cara: gesto('susto', { cabeza: [0.02, 0.24, 0.04], abre: 1.06, ceja: 0.7, abreBoca: 0.010, boca: -0.4, mira: [0.24, -0.20] }) },
        { t: 6.40, d: 0.26, inclina: 0.34, manoI: { en: [0.29, y + 0.045, -0.02], dedos: [-0.10, -0.08, 1], palma: [0, -1, -0.08], codo: [0.9, -0.1, -0.4] } }, { t: 6.50, d: 0.36, cara: gesto('verguenza', { cabeza: [0.06, 0.24, 0.05], pena: 0.55, abre: 0.80, aprieta: 0.6, boca: -0.5, mira: [0.22, -0.26] }) }, { t: 6.66, d: 0.34, manoI: { en: [0.36, y + 0.045, -0.02] } },
      ];
      ella.posar({ pos: [0.02, Y, -0.86], ...abrir(viva(poses(t, H), t, { ojos: [4.86, 7.02] })) }); mecerPelo(ella, t, 3.75, (s) => { const p = poses(s, H); return [p.giro + p.cara.cabeza[1], 0, p.inclina * 0.8]; }, { k: 1.4 });
      const gol = polvareda.reduce((m, [, T], j) => m + golpe(t, T, j === 6 ? 0.007 : 0.003), 0); const k = curva((t - 3.75) / 1.3); camara([0.0, 2.14 + gol, 2.78 + 0.17 * k], [0.0, 1.72 + gol, 0], 38);
    } },
  ],
});
