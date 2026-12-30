// Pelotas y bate para personajes3d/deportes.js. En metros, apoyados en y = 0. familia: deporte
import * as THREE from 'three';
import { aV3, lim, suave } from './malla.js';

const PHI = (1 + Math.sqrt(5)) / 2;
const PENTA = [[0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI], [1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, 1], [-PHI, 0, -1]].map((v) => aV3(v).normalize());
const HEXA = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1], [0, 1 / PHI, PHI], [0, 1 / PHI, -PHI], [0, -1 / PHI, PHI], [0, -1 / PHI, -PHI], [1 / PHI, PHI, 0], [1 / PHI, -PHI, 0], [-1 / PHI, PHI, 0], [-1 / PHI, -PHI, 0], [PHI, 0, 1 / PHI], [PHI, 0, -1 / PHI], [-PHI, 0, 1 / PHI], [-PHI, 0, -1 / PHI]].map((v) => aV3(v).normalize());
/** Costura de una pelota de béisbol o de tenis: una sola curva que da la vuelta. */
const COSTURA = Array.from({ length: 260 }, (_, i) => { const t = (i / 260) * Math.PI * 2; const a = 0.44; return new THREE.Vector3(Math.cos(t) * (1 - a) + a * Math.cos(3 * t), Math.sin(t) * (1 - a) - a * Math.sin(3 * t), 2 * Math.sqrt(a * (1 - a)) * Math.sin(2 * t)).normalize(); });
const rgb = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b].map((x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)); };
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** [color, altura] en la dirección d de la esfera. */
const PIELES = {
  futbol({ color = '#f6f4ee', detalle = '#20242b' }) { const A = rgb(color); const B = rgb(detalle); const J = rgb('#8d8f92'); return (d) => { let m = -1; let n = -1; let pent = false; const mira = (c, k, p) => { const v = d.dot(c) * k; if (v > m) { n = m; m = v; pent = p; } else if (v > n) n = v; }; for (const c of PENTA) mira(c, 1, true); for (const c of HEXA) mira(c, 0.985, false); const j = 1 - suave((m - n) / 0.022); return [mezcla(pent ? B : A, J, j * 0.75), 1 - j]; }; },
  beisbol({ color = '#f4efe2', detalle = '#c3262b' }) { const A = rgb(color); const B = rgb(detalle); return (d) => { let m = -1; let k = 0; COSTURA.forEach((c, i) => { const v = d.dot(c); if (v > m) { m = v; k = i; } }); const a = Math.acos(lim(m, -1, 1)); const surco = 1 - suave(a / 0.03); const lado = a > 0.028 && a < 0.135; const T = COSTURA[(k + 1) % 260].clone().sub(COSTURA[k]).normalize(); const s = d.clone().sub(COSTURA[k]).dot(T.clone().cross(COSTURA[k])); const q = ((k + Math.abs(s) * 26) % 5) / 5; const hilo = lado && Math.abs(q - 0.5) < 0.21 ? 1 : 0; return [mezcla(mezcla(A, rgb('#b9ae99'), surco * 0.8), B, hilo), 0.6 - surco * 0.6 + hilo * 0.4]; }; },
  tenis({ color = '#d6e63c', detalle = '#f7f7ee' }) { const A = rgb(color); const B = rgb(detalle); return (d, i) => { let m = -1; for (const c of COSTURA) m = Math.max(m, d.dot(c)); const k = 1 - suave((Math.acos(lim(m, -1, 1)) - 0.05) / 0.03); const p = 0.9 + 0.1 * Math.sin(i * 12.9898); return [mezcla(A.map((v) => v * p), B, k), p - k * 0.4]; }; },
  basquet({ color = '#d2692a', detalle = '#221a17' }) { const A = rgb(color); const B = rgb(detalle); return (d, i) => { const l = Math.min(Math.abs(d.x), Math.abs(d.y), Math.abs(Math.hypot(d.x - 1.15, d.z) - 0.78), Math.abs(Math.hypot(d.x + 1.15, d.z) - 0.78)); const k = 1 - suave((l - 0.012) / 0.016); return [mezcla(A, B, k), 0.75 + 0.25 * Math.sin(i * 1.7) * Math.sin(i * 0.013) - k * 0.75]; }; },
};
/** Radio real de cada una, en metros. */
export const PELOTAS = { beisbol: 0.037, tenis: 0.033, futbol: 0.11, basquet: 0.12 };
const TEXTURAS = new Map();
function pintada(tipo, o) {
  const k = JSON.stringify([tipo, o]); if (TEXTURAS.has(k)) return TEXTURAS.get(k); const W = 768; const H = 384; const f = PIELES[tipo](o);
  const [c, b] = [0, 1].map(() => { const q = document.createElement('canvas'); q.width = W; q.height = H; return q; }); const [gc, gb] = [c, b].map((q) => q.getContext('2d')); const ic = gc.createImageData(W, H); const ib = gb.createImageData(W, H); const d = new THREE.Vector3();
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const u = ((x + 0.5) / W) * Math.PI * 2; const v = ((y + 0.5) / H) * Math.PI; d.set(-Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v)); const i = y * W + x; const [col, alto] = f(d, i); for (let q = 0; q < 3; q += 1) { ic.data[i * 4 + q] = col[q]; ib.data[i * 4 + q] = 255 * lim(alto); } ic.data[i * 4 + 3] = ib.data[i * 4 + 3] = 255; }
  gc.putImageData(ic, 0, 0); gb.putImageData(ib, 0, 0); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const bumpMap = new THREE.CanvasTexture(b); const r = { map, bumpMap }; TEXTURAS.set(k, r); return r;
}
/** Pelota de béisbol, fútbol, tenis o básquet. tipo: 'beisbol' | 'futbol' | 'tenis' | 'basquet'. radio en metros (para un niño, futbol de 0.08). */
export function crearPelota({ tipo = 'beisbol', radio = null, ...colores } = {}) {
  if (!PIELES[tipo]) throw new Error(`crearPelota: no existe «${tipo}». Hay: ${Object.keys(PIELES).join(', ')}`); const r = radio ?? PELOTAS[tipo]; const grupo = new THREE.Group(); grupo.name = `pelota_${tipo}`;
  const mat = new THREE.MeshPhysicalMaterial({ ...pintada(tipo, colores), roughness: { futbol: 0.42, beisbol: 0.62, tenis: 0.95, basquet: 0.7 }[tipo], bumpScale: { futbol: 1.6, beisbol: 1.2, tenis: 0.8, basquet: 1.2 }[tipo], clearcoat: tipo === 'futbol' ? 0.35 : 0, clearcoatRoughness: 0.35 });
  const bola = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat); bola.position.y = r; bola.castShadow = bola.receiveShadow = true; grupo.add(bola); return { grupo, bola, radio: r };
}

/** Bate de madera a la medida de quien lo usa (`para`, ya con su escala). Origen en el pomo, eje hacia +y. largo en metros. */
export function crearBate({ para = null, largo = null, color = '#c98a4b', puño = '#26211f' } = {}) {
  const F = para?.ficha; const L = largo ?? (F ? (F.brazo[0] + F.brazo[1]) * para.grupo.scale.y * 1.62 : 0.84); const k = L / 0.84; const grupo = new THREE.Group(); grupo.name = 'bate';
  const perfil = [[0, 0], [0.018, 0], [0.0245, 0.006], [0.0235, 0.015], [0.0140, 0.026], [0.0125, 0.05], [0.0125, 0.20], [0.0140, 0.32], [0.0190, 0.45], [0.0270, 0.58], [0.0320, 0.68], [0.0330, 0.76], [0.0310, 0.81], [0.0230, 0.834], [0.0100, 0.840], [0, 0.840]].map(([x, y]) => new THREE.Vector2(x * k, y * k));
  const curva = new THREE.SplineCurve(perfil).getPoints(120).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
  const veta = document.createElement('canvas'); veta.width = 256; veta.height = 512; const g = veta.getContext('2d'); const base = rgb(color); const im = g.createImageData(256, 512);
  for (let y = 0; y < 512; y += 1) for (let x = 0; x < 256; x += 1) { const a = (x / 256) * Math.PI * 2; const v = 0.90 + 0.10 * Math.sin(Math.cos(a) * 21 + 1.4 * Math.sin(y / 90)) + 0.025 * Math.sin(x * 78.2 + Math.floor(y / 9) * 3.1); const i = (y * 256 + x) * 4; for (let q = 0; q < 3; q += 1) im.data[i + q] = Math.min(255, base[q] * v); im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const map = new THREE.CanvasTexture(veta); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping;
  const palo = new THREE.Mesh(new THREE.LatheGeometry(curva, 40), new THREE.MeshPhysicalMaterial({ map, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 })); grupo.add(palo);
  const cinta = Array.from({ length: 90 }, (_, i) => { const y = 0.03 + (i / 89) * 0.24; return new THREE.Vector2((0.0140 + 0.0009 * Math.abs(Math.sin((y / 0.018) * Math.PI)) + 0.0015 * lim((y - 0.20) / 0.07)) * k, y * k); });
  grupo.add(new THREE.Mesh(new THREE.LatheGeometry(cinta, 32), new THREE.MeshStandardMaterial({ color: puño, roughness: 0.9, side: THREE.DoubleSide }))); grupo.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { grupo, largo: L };
}
