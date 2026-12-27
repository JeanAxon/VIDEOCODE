// Recibo de luz de 0,21 × 0,28 m, hoja fina con dos dobleces, comba y esquinas levantadas. Origen: centro del borde de abajo; de pie, cara a +Z.
// .teñir(k) 0..1 lo baña de coral · .marcarTotal(k) 0..1 resalta el total · recostarlo: rotation.x negativa (INCLINA, con sombra al pie) · crearRecibo({ pegado: true }): plano contra una puerta, sin sombra.
import * as THREE from 'three';
import { sombraContacto } from './sombra.js';
import { MAT, PALETA, pieza, grupo, lienzo, propio } from './materiales.js';

export const INCLINA = -0.42; // recostado en el cuerpo de la lámpara
export const RECIBO = { w: 0.21, h: 0.28 };
const Y1 = 861; const Y2 = 393; const D1 = 1 - Y1 / 1334; const D2 = 1 - Y2 / 1334; // dobleces: píxel del dibujo y alto de la hoja
const F = "'Bricolage Grotesque', 'Montserrat', SoraVideo, system-ui, sans-serif";
function pintar(c, W, H, k = 0) {
  c.fillStyle = PALETA.papel; c.fillRect(0, 0, W, H); c.fillStyle = PALETA.noche; c.fillRect(44, 44, W - 88, 216); c.save(); c.translate(40, 42); c.scale(0.92, 0.88);
  c.fillStyle = '#FFC777'; c.beginPath(); [[150, 40], [72, 142], [124, 142], [98, 218], [190, 106], [134, 106], [172, 40]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill();
  c.fillStyle = '#FFF8EA'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 92px ${F}`; c.fillText('RECIBO', 240, 88); c.font = `600 62px ${F}`; c.fillText('DE LUZ', 242, 172); c.restore();
  const linea = (x, y, w) => { c.fillStyle = '#D8CDBA'; c.beginPath(); c.roundRect(x, y, w, 20, 10); c.fill(); }; linea(70, 300, 420); linea(70, 342, 300); linea(640, 300, 290); linea(700, 342, 230);
  // Consumo: doce meses en barras
  const v = [0.42, 0.40, 0.46, 0.55, 0.70, 0.86, 1, 0.96, 0.78, 0.58, 0.48, 0.62]; const y0 = 780; c.fillStyle = '#EFE5D2'; c.beginPath(); c.roundRect(60, 410, W - 120, 420, 26); c.fill();
  v.forEach((a, i) => { c.fillStyle = i === 11 ? PALETA.noche : '#6F86B0'; c.beginPath(); c.roundRect(94 + i * 69, y0 - 320 * a, 48, 320 * a, [10, 10, 0, 0]); c.fill(); }); c.fillStyle = '#8B7E6C'; c.fillRect(84, y0, W - 168, 6);
  if (k > 0) { c.fillStyle = `rgba(255,199,119,${0.75 * k})`; c.beginPath(); c.roundRect(48, 880, W - 96, 350, 30); c.fill(); }
  c.strokeStyle = PALETA.tinta; c.lineWidth = 9; c.beginPath(); c.roundRect(60, 892, W - 120, 326, 26); c.stroke(); c.fillStyle = PALETA.tinta; c.font = `800 74px ${F}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('TOTAL', 104, 962); c.textAlign = 'right'; c.font = `800 226px ${F}`; c.fillText('$100', W - 96, 1090);
  linea(70, 1254, 520); linea(70, 1290, 360);
  // Talón de puntos y marca de los dos dobleces: lado en sombra, lomo claro
  c.strokeStyle = '#A89A84'; c.lineWidth = 5; c.setLineDash([22, 16]); c.beginPath(); c.moveTo(0, Y1); c.lineTo(W, Y1); c.stroke(); c.setLineDash([]);
  for (const [y, s] of [[Y1, 1], [Y2, -1]]) { const d = c.createLinearGradient(0, y, 0, y + 95 * s); d.addColorStop(0, 'rgba(92,70,44,.34)'); d.addColorStop(0.35, 'rgba(92,70,44,.13)'); d.addColorStop(1, 'rgba(92,70,44,0)'); c.fillStyle = d; c.fillRect(0, Math.min(y, y + 95 * s), W, 95); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(0, y - (s > 0 ? 6 : 0), W, 6); }
}
/** Forma de la hoja: x de -1 a 1, k de 0 (pie) a 1. Devuelve [avance en z, baja en y]. */
const suave = (a, b, v) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
function forma(x, k, pegado) {
  const pico = (c, a) => Math.max(0, k < c ? k / c : 1 - (k - c) / (1 - c)) * a; const der = suave(0.25, 1.15, x * 0.62 + (k - 0.5) * 1.05); const izq = suave(0.35, 1.15, -x * 0.62 + (0.5 - k) * 1.05);
  if (pegado) return [0.0015 + pico(D1, 0.006) + 0.022 * izq + 0.012 * suave(0.55, 0, k) * Math.max(0, x) ** 2, 0.004 * izq];
  const cae = Math.max(0, (k - 0.66) / 0.34) ** 2; const z = pico(D1, 0.010) - pico(D2, 0.006) - 0.020 * Math.sin(Math.PI * k) - 0.030 * x * x * (1 - 0.35 * k) + 0.040 * cae + 0.034 * der * der + 0.010 * izq; // cede por el centro y la punta se vence hacia delante
  return [z, 0.447 * z * (1 - k) ** 3 + 0.016 * cae + 0.016 * der * der];
}
export function crearRecibo({ pegado = false } = {}) {
  const { w, h } = RECIBO; const mapa = lienzo(1000, 1334, (c, W, H) => pintar(c, W, H));
  const cara = new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.82 }); const canto = propio(MAT.claroMate); const geo = new THREE.BoxGeometry(w, h, 0.0004, 28, 96, 1); geo.translate(0, h / 2, 0); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const [z, baja] = forma(p.getX(i) / (w / 2), p.getY(i) / h, pegado); p.setZ(i, p.getZ(i) + z); p.setY(i, p.getY(i) - baja); } geo.computeVertexNormals();
  const hoja = pieza(geo, [canto, canto, canto, canto, cara, canto]); const g = grupo(hoja); if (!pegado) for (const [rx, rz, dz, fuerza] of [[0.112, 0.024, -0.010, 0.75], [0.130, 0.075, -0.050, 0.42]]) { const q = sombraContacto(rx, rz, { fuerza }); q.rotation.x -= INCLINA; q.position.set(0, 0.0004 * Math.cos(INCLINA) + dz * Math.sin(INCLINA), dz * Math.cos(INCLINA) - 0.0004 * Math.sin(INCLINA)); g.add(q); } const blanco = new THREE.Color('#fff'); const coral = new THREE.Color('#FFA38E'); let ult = 0;
  g.teñir = (k = 0) => { cara.color.copy(blanco).lerp(coral, k); cara.emissive.set(PALETA.gasto); cara.emissiveIntensity = 0.16 * k; return g; };
  g.marcarTotal = (k = 0) => { const q = Math.round(k * 20) / 20; if (q !== ult) { ult = q; mapa.repintar((c, W, H) => pintar(c, W, H, q)); } return g; };
  return g;
}
