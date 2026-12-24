// Objetos del video: avión, linterna, celular, billetera con fotos, cartel de letras, lámpara, pelota, tijera, pulsera.
import * as THREE from 'three';
import { V3, malla, caja, bola, cilindro, tubo, mate, metal, madera, paño, lienzo } from './malla.js';

const plano = (w, h, tex, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.45, ...o })); m.receiveShadow = true; return m; };

/** Resplandor suave con rayos, para lo que se mira a contraluz. */
export const crearHalo = (rayos = false) => new THREE.SpriteMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: lienzo(512, 512, (g) => {
  const im = g.createImageData(512, 512); for (let y = 0; y < 512; y += 1) for (let x = 0; x < 512; x += 1) { const dx = (x - 255.5) / 256; const dy = (y - 255.5) / 256; const r = Math.hypot(dx, dy); const an = Math.atan2(dy, dx); const cae = Math.max(0, 1 - r) ** 2; let v = cae * (0.95 * Math.exp(-r * 9) + 0.34 * Math.exp(-r * 2.4)); if (rayos) v += cae * 0.22 * Math.exp(-r * 1.6) * (0.5 + 0.5 * Math.cos(an * 14)) ** 6 * (0.6 + 0.4 * Math.cos(an * 3 + 1)); const k = (x + y * 512) * 4; im.data[k] = 255; im.data[k + 1] = 226 + 14 * Math.exp(-r * 6); im.data[k + 2] = 165 + 50 * Math.exp(-r * 6); im.data[k + 3] = 255 * Math.min(1, v) + ((x * 7 + y * 13) % 5) * 0.2; } g.putImageData(im, 0, 0);
}) });

/** Avión de madera: nariz hacia +Z, 0.5 m de largo a escala 1. */
export function crearAvion() {
  const g = new THREE.Group(); const am = mate('#f4b92f', { roughness: 0.38, clearcoat: 0.4 }); const bl = mate('#fbf6ea', { roughness: 0.4 }); const az = mate('#2b6fb3', { roughness: 0.38, clearcoat: 0.4 });
  g.add(tubo([V3(0, 0, 0.22), V3(0, 0.005, 0.1), V3(0, 0.012, -0.08), V3(0, 0.03, -0.24)], [0.055, 0.068, 0.056, 0.02], am, 40));
  const ala = caja(0.62, 0.022, 0.13, az, 0, -0.004, 0.045, 0.011); g.add(ala, caja(0.10, 0.0235, 0.131, bl, 0.22, -0.004, 0.045, 0.011), caja(0.10, 0.0235, 0.131, bl, -0.22, -0.004, 0.045, 0.011));
  g.add(caja(0.23, 0.016, 0.075, az, 0, 0.032, -0.225, 0.008), caja(0.016, 0.12, 0.08, az, 0, 0.09, -0.232, 0.008));
  g.add(bola(0.042, mate('#bfe6f2', { roughness: 0.1, clearcoat: 1 }), 0, 0.058, 0.045, 0.85, 0.85, 1.5), bola(0.03, bl, 0, 0, 0.275)); const h = caja(0.23, 0.032, 0.012, madera('#a9713a'), 0, 0, 0.292, 0.006); h.rotation.z = 0.6; g.add(h); g.helice = h;
  for (const s of [-1, 1]) g.add(caja(0.012, 0.05, 0.02, bl, s * 0.06, -0.06, 0.09, 0.005), (() => { const r = cilindro(0.028, 0.028, 0.02, mate('#2b2b31'), s * 0.07, -0.088, 0.09); r.rotation.z = Math.PI / 2; return r; })());
  return g;
}

/** Linterna de bolsillo: alumbra hacia +Z; el origen es el punto donde se sujeta. */
export function crearLinterna() {
  const g = new THREE.Group(); const c = cilindro(0.02, 0.02, 0.34, new THREE.MeshStandardMaterial({ color: '#23262e', roughness: 0.3, metalness: 0.6 })); c.rotation.x = Math.PI / 2; const cab = cilindro(0.03, 0.022, 0.07, metal(), 0, 0, 0.195); cab.rotation.x = Math.PI / 2; const foco = new THREE.Mesh(new THREE.CircleGeometry(0.026, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.7, 3) })); foco.position.z = 0.2315; g.add(c, cab, foco, caja(0.007, 0.012, 0.11, metal(), 0, 0.026, -0.09, 0.003)); g.foco = foco; return g;
}

export function crearCelular(pintar, ancho = 0.3, alto = 0.6) {
  const g = new THREE.Group(); g.add(caja(ancho, alto, 0.026, mate('#1d2027', { roughness: 0.3, clearcoat: 0.6 }), 0, 0, 0, 0.012)); const tex = lienzo(600, Math.round(600 * (alto - 0.03) / (ancho - 0.03)), pintar); const p = new THREE.Mesh(new THREE.PlaneGeometry(ancho - 0.03, alto - 0.03), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); p.position.z = 0.0136; g.add(p); g.pintar = (clave, fn) => { if (g.clave !== clave) { g.clave = clave; tex.repintar(fn); } }; return g;
}

/** Ojo de dibujo plano y morado, que no es el del niño. a y b: tamaño de cada pupila. */
export const pintarMito = (a, b, tachado) => (g, w, h) => {
  g.fillStyle = '#fff3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2340'; g.beginPath(); g.roundRect(0, 0, w, 96, 0); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(52, 48, 22, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.roundRect(92, 32, 250, 32, 16); g.fill();
  const y = h * 0.44; g.lineWidth = 16; g.strokeStyle = '#2a2340'; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(38, y); g.quadraticCurveTo(w / 2, y - 330, w - 38, y); g.quadraticCurveTo(w / 2, y + 330, 38, y); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#9a6be0'; g.beginPath(); g.arc(w / 2, y, 142, 0, 7); g.fill(); g.lineWidth = 12; g.stroke(); g.fillStyle = '#15101f'; for (const [x, r] of [[-56, a], [60, b]]) { g.beginPath(); g.arc(w / 2 + x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = '#2a2340'; g.lineWidth = 11; g.lineCap = 'round'; const fl = (x, s) => { g.beginPath(); g.moveTo(x, y + 215); g.lineTo(x, y + 285); g.moveTo(x - 22, y + (s > 0 ? 238 : 262)); g.lineTo(x, y + (s > 0 ? 215 : 285)); g.lineTo(x + 22, y + (s > 0 ? 238 : 262)); g.stroke(); }; fl(w / 2 - 60, 1); fl(w / 2 + 60, -1);
  g.fillStyle = '#d8cbb0'; for (let i = 0; i < 3; i += 1) { g.beginPath(); g.roundRect(48, h - 190 + i * 48, [470, 400, 250][i], 24, 12); g.fill(); }
  if (tachado > 0) { g.strokeStyle = '#e5242a'; g.lineWidth = 44; g.lineCap = 'round'; g.beginPath(); g.moveTo(56, y + 235); g.lineTo(56 + (w - 112) * tachado, y + 235 - 470 * tachado); g.stroke(); }
};

/** Miniatura del video: el ojo del niño con sus dos pupilas, de cerca. */
const ojoMiniatura = (g, x, y, w, h) => {
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 20); g.clip(); g.fillStyle = '#df9670'; g.fillRect(x, y, w, h); const cx = x + w / 2; const cy = y + h * 0.54; const R = h * 0.36;
  const forma = () => { g.beginPath(); g.moveTo(cx - w * 0.44, cy + h * 0.06); g.quadraticCurveTo(cx, cy - h * 0.82, cx + w * 0.44, cy + h * 0.02); g.quadraticCurveTo(cx, cy + h * 0.80, cx - w * 0.44, cy + h * 0.06); g.closePath(); };
  g.save(); forma(); g.fillStyle = '#f7f4f0'; g.fill(); g.clip(); const f = g.createRadialGradient(cx, cy, R * 0.15, cx, cy, R); f.addColorStop(0, '#a5e6e4'); f.addColorStop(0.7, '#4dbcc6'); f.addColorStop(1, '#1c6478'); g.fillStyle = f; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  const P = [[-0.27, -0.05, 0.27], [0.36, 0.10, 0.20]]; for (const [a, b, r] of P) { g.fillStyle = '#e0a04e'; g.beginPath(); g.arc(cx + a * R, cy + b * R, (r + 0.10) * R, 0, 7); g.fill(); } for (const [a, b, r] of P) { g.fillStyle = '#0b0b10'; g.beginPath(); g.arc(cx + a * R, cy + b * R, r * R, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(cx - R * 0.62, cy - R * 0.66, R * 0.32, R * 0.32, 6); g.fill(); g.restore();
  g.strokeStyle = '#24140c'; g.lineCap = 'round'; g.lineWidth = 15; g.beginPath(); g.moveTo(cx - w * 0.44, cy + h * 0.06); g.quadraticCurveTo(cx, cy - h * 0.82, cx + w * 0.44, cy + h * 0.02); g.stroke(); g.restore();
};

/** enviado 0..1: la foto está lista abajo (0) y sube hasta quedar como mensaje (1); leido: aparecen las marcas. */
export const pintarChat = (enviado = 1, leido = 1, pulsa = 0) => (g, w, h) => {
  g.fillStyle = '#e8f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f7f78'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 60, 34, 0, 7); g.fill(); g.font = '700 46px sans-serif'; g.fillText('Mi hermana', 130, 77);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(36, h - 120, w - 190, 84, 42); g.fill(); g.fillStyle = pulsa ? '#0f5d57' : '#1f9d92'; g.beginPath(); g.arc(w - 88, h - 78, 48 - 6 * pulsa, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w - 110, h - 100); g.lineTo(w - 60, h - 78); g.lineTo(w - 110, h - 56); g.lineTo(w - 100, h - 78); g.fill();
  // lo que llegó antes y, desde el primer instante, la foto lista para enviar; al pulsar sube y se vuelve mensaje
  g.save(); g.beginPath(); g.rect(0, 120, w, h - 250); g.clip(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(30, 146, 372, 88, 26); g.fill(); g.fillStyle = '#1d4038'; g.font = '700 44px sans-serif'; g.fillText('¿Cómo están?', 58, 205); g.translate(0, 66 + (1 - enviado) * 256);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(90, 190, w - 130, 520, 30); g.fill(); g.globalAlpha = enviado; g.fillStyle = '#c8f0d4'; g.fill(); g.globalAlpha = 1; ojoMiniatura(g, 112, 212, w - 174, 400);
  g.font = '700 48px sans-serif'; g.fillStyle = '#1d4038'; g.fillText('Mira esto', 122, 676); if (leido > 0) { g.globalAlpha = leido; g.strokeStyle = '#1f9d92'; g.lineWidth = 7; for (const d of [0, 20]) { g.beginPath(); g.moveTo(w - 130 + d, 662); g.lineTo(w - 118 + d, 676); g.lineTo(w - 94 + d, 646); g.stroke(); } } g.restore();
};

const carita = (g, x, y, r, { bebe = false } = {}) => {
  g.fillStyle = '#e2a07a'; g.beginPath(); g.ellipse(x, y, r, r * 1.02, 0, 0, 7); g.fill(); g.fillStyle = '#e2a07a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r, y + r * 0.08, r * 0.2, 0, 7); g.fill(); }
  g.fillStyle = '#3a2114'; if (bebe) { g.lineWidth = r * 0.09; g.strokeStyle = '#3a2114'; g.lineCap = 'round'; for (const a of [-0.25, 0, 0.25]) { g.beginPath(); g.moveTo(x + a * r, y - r * 0.98); g.quadraticCurveTo(x + a * r * 1.4, y - r * 1.25, x + a * r * 2.4, y - r * 1.12); g.stroke(); } } else { g.beginPath(); g.moveTo(x - r * 1.06, y); g.quadraticCurveTo(x - r * 1.15, y - r * 1.25, x, y - r * 1.22); g.quadraticCurveTo(x + r * 1.15, y - r * 1.25, x + r * 1.06, y); for (let i = 0; i <= 6; i += 1) { const u = 1 - i / 3; g.lineTo(x + u * r * 0.95, y - r * (i % 2 ? 0.62 : 0.34)); } g.closePath(); g.fill(); }
  for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * r * 0.4, y + r * 0.02, r * 0.27, 0, 7); g.fill(); g.fillStyle = s > 0 ? '#1d5f6c' : '#55bcc4'; g.beginPath(); g.arc(x + s * r * 0.4, y + r * 0.02, r * 0.19, 0, 7); g.fill(); g.fillStyle = '#0b0b10'; if (s > 0) { g.beginPath(); g.arc(x + r * 0.34, y, r * 0.075, 0, 7); g.arc(x + r * 0.48, y + r * 0.05, r * 0.055, 0, 7); g.fill(); } else { g.beginPath(); g.arc(x - r * 0.4, y + r * 0.02, r * 0.08, 0, 7); g.fill(); } }
  g.strokeStyle = '#8a3a2b'; g.lineWidth = r * 0.08; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + r * 0.35, r * 0.27, 0.25, Math.PI - 0.25); g.stroke(); g.fillStyle = '#d17f5c'; g.beginPath(); g.arc(x, y + r * 0.27, r * 0.09, 0, 7); g.fill();
};
export const pintarCumple = (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#f7d98c'); f.addColorStop(1, '#f0b46a'); g.fillStyle = f; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i += 1) { g.fillStyle = ['#e8542f', '#2f9aa6', '#ffffff'][i % 3]; g.beginPath(); g.moveTo(i * w / 6, 0); g.lineTo((i + 1) * w / 6, 0); g.lineTo((i + 0.5) * w / 6, 62); g.fill(); }
  carita(g, w / 2, h * 0.37, w * 0.215); g.fillStyle = '#2f9aa6'; g.beginPath(); g.ellipse(w / 2, h * 0.70, w * 0.26, h * 0.13, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#fff6ea'; g.beginPath(); g.roundRect(w * 0.08, h * 0.71, w * 0.84, h * 0.24, 22); g.fill(); g.fillStyle = '#e97f8f'; g.beginPath(); g.roundRect(w * 0.08, h * 0.71, w * 0.84, h * 0.065, 22); g.fill(); g.fillStyle = '#8a4a2a'; g.fillRect(w * 0.08, h * 0.85, w * 0.84, h * 0.025);
  for (let i = 0; i < 9; i += 1) { const x = w * (0.135 + i * 0.0912); g.fillStyle = i % 2 ? '#2f9aa6' : '#e8542f'; g.fillRect(x - 6, h * 0.625, 12, h * 0.095); g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(x, h * 0.60, 9, 19, 0, 0, 7); g.fill(); g.fillStyle = '#ff8a2a'; g.beginPath(); g.ellipse(x, h * 0.607, 4.5, 10, 0, 0, 7); g.fill(); }
};
export const pintarBebe = (g, w, h) => { g.fillStyle = '#bfe0e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff8ea'; g.beginPath(); g.ellipse(w / 2, h * 1.02, w * 0.46, h * 0.42, 0, 0, 7); g.fill(); carita(g, w / 2, h * 0.45, w * 0.3, { bebe: true }); };

/** Billetera abierta con una foto grande. La foto mira a +Z. */
export function crearBilletera(pintar, ancho = 0.34, alto = 0.42) {
  const g = new THREE.Group(); const cu = mate('#6b3a20', { roughness: 0.55, clearcoat: 0.2 }); g.add(caja(ancho + 0.05, alto + 0.05, 0.02, cu, 0, 0, -0.012, 0.01)); g.add(caja(ancho + 0.015, alto + 0.015, 0.006, mate('#fdfaf2'), 0, 0, 0.0, 0.003)); const f = plano(ancho - 0.02, alto - 0.02, lienzo(512, Math.round(512 * alto / ancho), pintar), { roughness: 0.95, clearcoat: 0 }); f.position.z = 0.0038; g.add(f);
  const otra = new THREE.Group(); otra.add(caja(ancho + 0.05, alto * 0.5, 0.02, cu, 0, -alto * 0.25, 0, 0.01), caja(ancho * 0.6, 0.07, 0.006, mate('#c98f52'), 0, -alto * 0.2, 0.012, 0.003)); otra.position.set(0, -(alto + 0.05) / 2, -0.012); otra.rotation.x = 0.0; otra.scale.y = 0.45; g.add(otra); return g;
}

/** Cartel de letras: `borroso` 0..1 desenfoca solo las filas pequeñas. */
export function crearCartel(borroso = 0, ancho = 0.72, alto = 1.0) {
  const g = new THREE.Group(); g.add(caja(ancho + 0.06, alto + 0.06, 0.04, madera('#c98f52', 2, 1), 0, 0, 0, 0.015)); const FILAS = [['E', 190], ['F P', 132], ['T O Z', 94], ['L P E D', 64], ['P E C F D', 44], ['E D F C Z P', 31]];
  const t = lienzo(720, 1000, (c) => { c.fillStyle = '#fdfcf6'; c.fillRect(0, 0, 720, 1000); c.fillStyle = '#17171c'; c.textAlign = 'center'; let y = 205; FILAS.forEach(([s, px], i) => { c.filter = borroso && i > 2 ? `blur(${(borroso * [0, 0, 0, 7, 8, 8][i]).toFixed(1)}px)` : 'none'; c.font = `800 ${px}px Arial, sans-serif`; c.fillText(s, 360, y); y += [0, 158, 128, 104, 82, 66][Math.min(5, i + 1)] + 14; }); c.filter = 'none'; c.fillStyle = '#e8542f'; c.fillRect(60, 636, 600, 6); });
  const p = plano(ancho, alto, t, { roughness: 0.8 }); p.position.z = 0.0215; g.add(p); g.hoja = p; return g;
}

/** Lámpara de escritorio con brazo. `cabeza` mira al punto dado. */
export function crearLampara({ base = [0, 0, 0], codo = [0, 0.6, 0], cabeza = [0, 1, 0], mira = [0, 0, 1] } = {}) {
  const g = new THREE.Group(); const co = mate('#e8a53a', { roughness: 0.35, clearcoat: 0.5 }); const me = metal(); g.add(cilindro(0.13, 0.145, 0.035, co, base[0], base[1] + 0.018, base[2])); g.add(tubo([V3(...base).add(V3(0, 0.03, 0)), V3(...codo)], [0.013, 0.013], me, 6), tubo([V3(...codo), V3(...cabeza)], [0.013, 0.013], me, 6), bola(0.026, co, ...codo));
  const c = new THREE.Group(); c.position.set(...cabeza); const pant = malla(new THREE.LatheGeometry([[0.03, -0.09], [0.05, -0.085], [0.075, -0.03], [0.12, 0.05], [0.135, 0.075]].map(([x, y]) => new THREE.Vector2(x, y)), 48), mate('#e8a53a', { roughness: 0.35, clearcoat: 0.5, side: THREE.DoubleSide })); pant.rotation.x = Math.PI / 2; const bom = new THREE.Mesh(new THREE.SphereGeometry(0.058, 28, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1) })); bom.position.z = 0.02; c.add(pant, bom, bola(0.034, co, 0, 0, -0.09)); c.lookAt(V3(...mira)); g.add(c); const hal = new THREE.Sprite(crearHalo()); hal.scale.setScalar(0.62); hal.position.copy(c.localToWorld(V3(0, 0, 0.09))); g.add(hal); g.halo = hal; g.bombillo = bom; g.cabeza = c;
  /** 0 apagada · 1 encendida */ g.encender = (k) => { bom.material.color.setRGB(0.55 + 14 * k, 0.45 + 11.5 * k, 0.32 + 7 * k); g.halo.material.opacity = 0.55 * k; return g; }; return g.encender(1);
}

export function crearPelota(r = 0.12) { const g = new THREE.Group(); g.add(bola(r, lienzoPelota(r))); return g; }
const lienzoPelota = () => mate('#ffffff', { roughness: 0.5, map: lienzo(256, 128, (g) => { g.fillStyle = '#e0412f'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#fbf3df'; g.fillRect(0, 52, 256, 24); g.fillStyle = '#2b6fb3'; g.fillRect(0, 59, 256, 10); }) });

/** Tijera pequeña abierta: las puntas miran a +Z. */
export function crearTijera(abre = 0.28) {
  const g = new THREE.Group(); const me = metal(); for (const s of [-1, 1]) { const h = new THREE.Group(); h.rotation.y = s * abre; const hoja = malla(new THREE.ConeGeometry(0.019, 0.24, 4), me, 0, 0, 0.12); hoja.rotation.x = Math.PI / 2; hoja.scale.set(1, 1, 0.35); h.add(hoja); h.add(tubo([V3(0, 0, 0.01), V3(-s * 0.012, 0, -0.08), V3(-s * 0.02, 0, -0.13)], [0.011, 0.011, 0.012], me, 12)); const an = malla(new THREE.TorusGeometry(0.045, 0.013, 14, 40), mate('#2b6fb3', { roughness: 0.35, clearcoat: 0.4 }), -s * 0.03, 0, -0.175); an.rotation.x = Math.PI / 2; h.add(an); g.add(h); } g.add(bola(0.014, me, 0, 0.006, 0)); return g;
}

/** Pulsera de recién nacido, de pie sobre la mesa. */
export function crearPulsera(r = 0.085) { const g = new THREE.Group(); const a = malla(new THREE.CylinderGeometry(r, r, 0.042, 64, 1, true), mate('#f6fbff', { roughness: 0.35, side: THREE.DoubleSide, clearcoat: 0.4 }), 0, 0.021, 0); const e = malla(new THREE.CylinderGeometry(r + 0.003, r + 0.003, 0.05, 24, 1, true, -0.6, 1.2), mate('#ffffff', { side: THREE.DoubleSide, map: lienzo(256, 96, (c) => { c.fillStyle = '#8fd0ea'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(14, 14, 228, 68, 12); c.fill(); c.fillStyle = '#2b5f86'; c.font = '700 40px sans-serif'; c.textAlign = 'center'; c.fillText('BEBÉ', 128, 62); }) }), 0, 0.025, 0); g.add(a, e, bola(0.012, mate('#8fd0ea'), 0, 0.022, -r - 0.004)); return g; }
void paño;
