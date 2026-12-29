// Piezas y poses de los beats 15 a 18: comparador de estaturas, sombra en el césped, porterías, copas, cono, huellas y Messi con 39 años.
import * as THREE from 'three';
import './cristiano.js';
import { ELENCO, CEJAS, M } from './persona.js';
import { V3, mate, malla, caja, cilindro, tubo, lienzo } from './base3d.js';
import { peloLiso } from './pelo.js';
import { cinta, maderaPie, R_PELOTA } from './objetos.js';
import { corre } from './futbol.js';
import { cara } from './escena.js';
import { lim, mez } from './base3d.js';
import { mezPose } from './mover.js';
import { brazoCorre } from './futbol.js';

ELENCO.messi_joven = { ...ELENCO.messi, sinCara: '#a9d7f0' };
/* Messi de 39: las mismas facciones, con canas en las sienes */
ELENCO.messi_39 = { ...ELENCO.messi, pelo: (c) => peloLiso(c, '#4b3020', { corte: 'entradas', bajo: 0.012, alto: 0.066, largo: 0.17, lado: 0.9, tupe: 1, revuelo: 0.32, levanta: 0.016, varia: 0.6, canas: 0.55, n: 17000, ancho: 0.0046, seg: 6, lad: 3 }) };
Object.assign(CEJAS, { messi_joven: '#3f281a', messi_39: '#3f281a' });

const azar = (i) => { const s = Math.sin(i * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };

/** COMPARADOR: tablón de pie con dos topes rojos, uno sobre cada cabeza, y cinta solo en la diferencia. `.sube(k)` de 0 a 1; `.topes(k)`: 0 levantados, 1 sobre las cabezas. */
export function comparador(a = 1.69, b = 1.84) {
  const g = new THREE.Group(); const md = maderaPie('#c79a62'); md.roughness = 0.65; g.add(caja(0.44, 2.0 * M, 0.055, md, 0, M, -0.03, 0.012), caja(0.70, 0.09, 0.46, maderaPie('#9a6a3c'), 0, 0.045, -0.04, 0.02));
  const ro = mate('#e2402a', { roughness: 0.5 }); const y = [a, b].map((m) => m * M + 0.035); const to = [caja(0.86, 0.036, 0.20, ro, -0.43, y[0], 0.10, 0.008), caja(0.86, 0.036, 0.20, ro, 0.43, y[1], 0.10, 0.008)]; g.add(...to); g.topes = (k) => { to.forEach((q, i) => { q.position.y = y[i] + 0.30 * (1 - k); }); return g; };
  const c = cinta(2.0, { cifras: false }); c.position.z = 0.012; g.add(c); g.sube = (k) => { c.visible = k > 0; c.tramo(a, a + (b - a) * Math.max(0.05, k)); return g; }; return g.sube(1);
}

let mancha;
/** Sombra en el césped de quien está en el aire. alto: metros del mundo sobre el piso (más alto, más ancha y más clara). */
export function sombraSuelo() {
  mancha ||= lienzo(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(4,16,6,.95)'); q.addColorStop(0.5, 'rgba(4,16,6,.6)'); q.addColorStop(1, 'rgba(4,16,6,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, depthTest: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; const g = new THREE.Group(); g.add(m); m.position.y = 0.02;
  g.bajo = (x, z, alto = 1, ancho = 1) => { g.position.set(x, 0, z); m.scale.set((1.0 + 0.25 * alto) * ancho, (0.55 + 0.15 * alto) * ancho, 1); m.material.opacity = 1 / (1 + 0.12 * alto); return g; }; return g;
}

/** Pose en el aire: como `corre`, subida `y`. Los pies cuelgan. */
export function salta(p, { y, ...o }) { const q = corre(p, { baja: 0, inclina: 0, ...o }); q.pos[1] += y; for (const f of q.pies) f[1] += y; return q; }
/** Agachado antes de saltar o al caer: los dos brazos atrás. */
export const carga = (p, x, z, r, mas = {}) => corre(p, { x, z, r, baja: 0.30, inclina: 0.42, pies: [{ d: 0.10, l: 0.11 }, { d: -0.06, l: 0.11 }], manoD: brazoCorre(p, -1, -1, 0.03), manoI: brazoCorre(p, 1, -1, 0.03), cabeza: [-0.42, 0, 0], ...mas });
/** Del piso al aire. k: 0 apoyado, 1 arriba. Primero se estiran las piernas; los pies dejan el piso después, de punta. */
export function despega(p, tierra, aire, k) {
  if (k <= 0) return tierra; const q = mezPose(p, tierra, aire, Math.min(k, 0.9999)); const u = lim((k - 0.28) / 0.72); const pie = 0.22 * p.ficha.pie * p.escala;
  q.pies = tierra.pies.map((f, i) => { const g = aire.pies[i]; const pu = mez(f[4] || 0, g[4] || 0, lim(k / 0.28)); const m = (j) => mez(f[j] || 0, g[j] || 0, u); return [m(0), Math.max(m(1), p.tobillo + pie * Math.sin(Math.max(0, pu)) * (1 - u)), m(2), m(3), pu]; }); return q;
}
/** La misma pose, `h` más arriba y con los pies colgando. */
export const enAire = (q, h, punta = 0.7) => ({ ...q, pos: [q.pos[0], q.pos[1] + h, q.pos[2]], pies: q.pies.map((f) => [f[0], f[1] + h * 0.85, f[2], f[3] || 0, punta]) });
/** Altura de un salto corto: 0 a 1 a 0. */
export const parabola = (t, a, d) => { const x = lim((t - a) / d); return 4 * x * (1 - x); };
/** Brazo abierto en el plano del pecho: hombro, codo y mano legibles. s: 1 izquierdo, −1 derecho. abre: hacia fuera; sube: alto de la mano desde la cadera. */
export const brazoAbierto = (s, abre = 0.66, sube = 0.34, frente = 0.10, pose = 'relajada') => ({ loc: true, en: [s * abre, sube, frente], dedos: [s * 0.8, -0.35, 0.35], palma: [0, -1, 0.2], codo: [s * 0.25, -0.8, -0.5], pose });
export const abiertos = (abre, sube, frente) => ({ manoD: brazoAbierto(-1, abre, sube, frente), manoI: brazoAbierto(1, abre, sube, frente) });
/** Defensa plantado con los brazos abiertos. */
export const planta = (p, x, z, r, mas = {}) => corre(p, { x, z, r, baja: 0.09, inclina: 0.10, pies: [{ d: 0.06, l: 0.22 }, { d: -0.04, l: 0.22 }], cara: cara('valiente'), ...abiertos(0.62, 0.24, 0.16), ...mas });

/** Tercer defensa del beat 18: mismo equipo crema, otra cara y otro pelo. */
ELENCO.defensa_tercero = { ...ELENCO.defensa_a, alto: 1.82 * M, cara: 'recio', piel: '#c68e66', labio: '#a5604a', pelo: (c) => peloLiso(c, '#2a1b14', { corte: 'corto', alto: 0.036, largo: 0.11, lado: -0.5, revuelo: 0.12, levanta: 0.003, varia: 0.6, n: 13000, ancho: 0.0048, seg: 5, lad: 3 }) }; CEJAS.defensa_tercero = '#241712';

let mallaRed;
/** PORTERÍA con red. Origen en el piso, al centro de la línea; la red cae hacia −Z. */
export function porteria({ w = 1.8, h = 1.35, d = 0.95 } = {}) {
  mallaRed ||= lienzo(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 9; c.strokeRect(0, 0, 128, 128); });
  const g = new THREE.Group(); const blanco = mate('#f5f4ee', { roughness: 0.45 }); const r = 0.042; const x = w / 2;
  g.add(cilindro(r, r, h, blanco, -x, h / 2, 0), cilindro(r, r, h, blanco, x, h / 2, 0)); const tr = cilindro(r, r, w + r * 2, blanco, 0, h, 0); tr.rotation.z = Math.PI / 2; g.add(tr);
  const paño = (a, b, pos, rot) => { const t = mallaRed.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.round(a / 0.12), Math.round(b / 0.12)); t.anisotropy = 8; t.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })); m.position.set(...pos); m.rotation.set(...rot); g.add(m); };
  paño(w, h, [0, h / 2, -d], [0, 0, 0]); paño(w, d, [0, h, -d / 2], [-Math.PI / 2, 0, 0]); for (const s of [-1, 1]) paño(d, h, [s * x, h / 2, -d / 2], [0, Math.PI / 2, 0]); return g;
}
/** Montón de balones apoyados unos en otros: 4 × 2 en el piso, 3 en los huecos y los que falten arriba. */
export function monton(crear, n) {
  const g = new THREE.Group(); const D = R_PELOTA * 2.02; const P = []; for (const j of [0, 1]) for (let i = 0; i < 4; i += 1) P.push([(i - 1.5) * D, R_PELOTA, -0.24 - (1 - j) * D]); for (let i = 0; i < 3; i += 1) P.push([(i - 1) * D, R_PELOTA * 2.43, -0.24 - D / 2]); for (let i = 0; i < 2; i += 1) P.push([(i - 0.5) * D, R_PELOTA * 4.17, -0.24 - D / 2]);
  g.balones = P.slice(0, n).map((p, i) => { const b = crear(); b.position.set(...p); b.userData.sitio = p; b.rotation.set(azar(i) * 6, azar(i + 9) * 6, azar(i + 20) * 6); g.add(b); return b; }); return g;
}
/** COPA plateada de dos asas, genérica. Origen en la base; mide 0,66. */
export function copa() {
  const pl = mate('#d9dfe8', { metalness: 0.78, roughness: 0.24 }); const g = new THREE.Group(); const perfil = [[0, 0.10], [0.035, 0.10], [0.030, 0.17], [0.024, 0.21], [0.045, 0.25], [0.095, 0.32], [0.118, 0.42], [0.112, 0.52], [0.122, 0.62], [0.140, 0.66], [0.128, 0.655], [0.105, 0.60], [0, 0.40]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(cilindro(0.085, 0.100, 0.09, mate('#2b2e38', { roughness: 0.5 }), 0, 0.045, 0), cilindro(0.055, 0.080, 0.03, pl, 0, 0.10, 0), malla(new THREE.LatheGeometry(perfil, 48), Object.assign(pl.clone(), { side: THREE.DoubleSide })));
  for (const s of [-1, 1]) g.add(tubo([V3(s * 0.118, 0.58, 0), V3(s * 0.175, 0.60, 0), V3(s * 0.190, 0.50, 0), V3(s * 0.160, 0.38, 0), V3(s * 0.090, 0.32, 0)], [0.013, 0.013, 0.013, 0.012, 0.010], pl, 28, 10)); return g;
}
/** CONO naranja con banda blanca. Origen en el piso. */
export function cono() {
  const g = new THREE.Group(); const na = mate('#f0701f', { roughness: 0.6 }); const r = (y) => 0.185 - (0.155 * (y - 0.03)) / 0.55; g.add(caja(0.50, 0.035, 0.50, na, 0, 0.018, 0, 0.012), cilindro(r(0.58), r(0.03), 0.55, na, 0, 0.305, 0), cilindro(r(0.44) + 0.003, r(0.30) + 0.003, 0.14, mate('#f6f3ea', { roughness: 0.6 }), 0, 0.37, 0)); return g;
}
/** Césped que salta al frenar o al caer: hojas y terrones alrededor de (x, z). k: 0 a 1. */
export function salpica(n = 46, semilla = 0) {
  const g = new THREE.Group(); const hoja = mate('#3f8a35', { side: THREE.DoubleSide }); const tierra = mate('#5a3d26'); for (let i = 0; i < n; i += 1) { const m = i % 4 ? malla(new THREE.ConeGeometry(0.007, 0.075, 4), hoja) : malla(new THREE.DodecahedronGeometry(0.013 + 0.012 * azar(i + semilla)), tierra); g.add(m); }
  g.en = (x, z, k, ancho = 1) => { g.visible = k > 0 && k < 1; g.position.set(x, 0, z); g.children.forEach((m, i) => { const a = azar(i + 3 + semilla) * 6.283; const v = 0.4 + 0.6 * azar(i + 60 + semilla); const r = (0.16 + 0.42 * v * k) * ancho; m.position.set(Math.cos(a) * r, Math.max(0.02, 1.3 * v * k - 1.25 * k * k), Math.sin(a) * r * 0.6); m.rotation.set(i + 5 * k, i * 2, i * 3 + 4 * k); }); return g; }; return g;
}
/** Estelas blancas detrás de un balón. */
export function estelas() { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false }); for (const [y, z, l] of [[0.13, 0, 0.42], [0, 0.10, 0.56], [-0.13, 0, 0.40]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.016, l, 10), m); c.rotation.z = Math.PI / 2; c.position.set(-0.27 - l / 2, y, z); g.add(c); } return g; }

/** HUELLAS vistas desde arriba: van hacia el fondo, rodean el cono (origen) y vuelven. radio: del giro; paso: entre pisadas; largo: recta de entrada y salida. */
export function huellas(color, { radio = 0.6, paso = 0.55, largo = 1.6, corre: dx = 0, desfase = 0 } = {}) {
  const f = new THREE.Shape(); f.moveTo(-0.045, -0.13); f.bezierCurveTo(-0.05, -0.18, 0.05, -0.18, 0.045, -0.13); f.bezierCurveTo(0.035, -0.04, 0.05, 0, 0.062, 0.06); f.bezierCurveTo(0.07, 0.17, -0.06, 0.18, -0.062, 0.07); f.bezierCurveTo(-0.058, 0, -0.035, -0.04, -0.045, -0.13); const geo = new THREE.ShapeGeometry(f, 20);
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.96, depthTest: false, depthWrite: false, toneMapped: false }); const giro = Math.PI * radio; const total = largo * 2 + giro; g.lista = [];
  for (let s = desfase, i = 0; s <= total; s += paso, i += 1) { let x; let z; let r; if (s < largo) { x = -radio; z = largo - s; r = Math.PI; } else if (s < largo + giro) { const a = (s - largo) / radio; x = -radio * Math.cos(a); z = -radio * Math.sin(a); r = Math.PI - a; } else { x = radio; z = s - largo - giro; r = 0; }
    const l = (i % 2 ? 1 : -1) * 0.085; const h = new THREE.Mesh(geo, m); h.position.set(x + dx + Math.cos(r) * l, 0.03, z - Math.sin(r) * l); h.rotation.set(-Math.PI / 2, 0, r + Math.PI, 'YXZ'); h.rotation.set(-Math.PI / 2, r + Math.PI, 0, 'YXZ'); h.renderOrder = 5; g.add(h); g.lista.push(h); }
  /** Cuántas se ven, de 0 a 1. */ g.hasta = (k) => { g.lista.forEach((h, i) => { h.visible = i < k * g.lista.length; }); return g; }; return g;
}
