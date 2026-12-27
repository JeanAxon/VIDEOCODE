// Recibo de luz de 0,21 × 0,28 m, con dos dobleces. Origen: centro del borde de abajo; de pie, cara a +Z.
// .teñir(k) 0..1 lo baña de coral · .marcarTotal(k) 0..1 resalta el total · recostarlo: rotation.x negativa (≈ -0.22).
import * as THREE from 'three';
import { MAT, PALETA, pieza, grupo, lienzo, propio } from './materiales.js';

export const RECIBO = { w: 0.21, h: 0.28 };
const F = 'SoraVideo, system-ui, sans-serif';
function pintar(c, W, H, k = 0) {
  c.fillStyle = PALETA.papel; c.fillRect(0, 0, W, H); c.fillStyle = PALETA.noche; c.fillRect(0, 0, W, 250);
  c.fillStyle = '#FFC777'; c.beginPath(); [[150, 40], [72, 142], [124, 142], [98, 218], [190, 106], [134, 106], [172, 40]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill();
  c.fillStyle = '#FFF8EA'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 92px ${F}`; c.fillText('RECIBO', 240, 88); c.font = `600 62px ${F}`; c.fillText('DE LUZ', 242, 172);
  const linea = (x, y, w) => { c.fillStyle = '#D8CDBA'; c.beginPath(); c.roundRect(x, y, w, 20, 10); c.fill(); }; linea(70, 300, 420); linea(70, 342, 300); linea(640, 300, 290); linea(700, 342, 230);
  // Consumo: doce meses en barras
  const v = [0.42, 0.40, 0.46, 0.55, 0.70, 0.86, 1, 0.96, 0.78, 0.58, 0.48, 0.62]; const y0 = 780; c.fillStyle = '#EFE5D2'; c.beginPath(); c.roundRect(60, 410, W - 120, 420, 26); c.fill();
  v.forEach((a, i) => { c.fillStyle = i === 11 ? PALETA.noche : '#93A6C6'; c.beginPath(); c.roundRect(94 + i * 69, y0 - 320 * a, 48, 320 * a, [10, 10, 0, 0]); c.fill(); }); c.fillStyle = '#8B7E6C'; c.fillRect(84, y0, W - 168, 6);
  if (k > 0) { c.fillStyle = `rgba(255,199,119,${0.75 * k})`; c.beginPath(); c.roundRect(48, 880, W - 96, 350, 30); c.fill(); }
  c.strokeStyle = PALETA.tinta; c.lineWidth = 9; c.beginPath(); c.roundRect(60, 892, W - 120, 326, 26); c.stroke(); c.fillStyle = PALETA.tinta; c.font = `800 74px ${F}`; c.fillText('TOTAL', 104, 962); c.textAlign = 'right'; c.font = `800 226px ${F}`; c.fillText('$100', W - 96, 1090);
  linea(70, 1262, 520); linea(70, 1300, 360);
}
const doblez = (y) => { const k = y / RECIBO.h; const pico = (c, a) => Math.max(0, 1 - Math.abs(k - c) / 0.33) * a; return pico(1 / 3, 0.0055) - pico(2 / 3, 0.0045); };
export function crearRecibo() {
  const { w, h } = RECIBO; const mapa = lienzo(1000, 1334, (c, W, H) => pintar(c, W, H));
  const cara = new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.82 }); const canto = propio(MAT.claroMate); const geo = new THREE.BoxGeometry(w, h, 0.0009, 1, 48, 1); geo.translate(0, h / 2, 0); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) p.setZ(i, p.getZ(i) + doblez(p.getY(i))); geo.computeVertexNormals();
  const hoja = pieza(geo, [canto, canto, canto, canto, cara, canto]); const g = grupo(hoja); const blanco = new THREE.Color('#fff'); const coral = new THREE.Color('#FFA38E'); let ult = 0;
  g.teñir = (k = 0) => { cara.color.copy(blanco).lerp(coral, k); cara.emissive.set(PALETA.gasto); cara.emissiveIntensity = 0.16 * k; return g; };
  g.marcarTotal = (k = 0) => { const q = Math.round(k * 20) / 20; if (q !== ult) { ult = q; mapa.repintar((c, W, H) => pintar(c, W, H, q)); } return g; };
  return g;
}
