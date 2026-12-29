// PRUEBA, sin aplicar al video: la cabeza aprobada tal cual, con mechones y brillos más finos solo dentro del pelo.
// Contorno, línea del pelo, laterales rapados, facciones y proporciones salen intactos de `utileria/cabezas.js`.
import { CABEZAS } from '../../utileria/cabezas.js';
import { pincel } from '../../utileria/trazo.js';

const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rad = Math.PI / 180;
/** Hacia dónde se peina el pelo en cada punto: casi vertical a la izquierda y tumbado hacia la derecha, como en el dibujo aprobado. */
const rumbo = (x, y) => { const u = Math.min(1, Math.max(0, (x - 300) / 330)); return -(66 - 46 * u) + (y - 190) * 0.06; };
function mechon(x, y, largo, ancho, color, i, op = 1) {
  const pts = [[x, y, 0.6]]; let [a, b] = [x, y];
  for (let k = 1; k <= 5; k += 1) { const g = (rumbo(a, b) + (azar(i + 7) - 0.5) * 16 + k * 2.2) * rad; a += (Math.cos(g) * largo) / 5; b += (Math.sin(g) * largo) / 5; pts.push([a, b, [0, 0.8, 1, 0.85, 0.5, 0.12][k] * ancho]); }
  return pincel(pts, color, op < 1 ? `opacity="${op}"` : '');
}
function textura() {
  let s = '', n = 0;
  // De abajo arriba: masas, separaciones oscuras, hebras y, al final, pocos brillos finos en la zona que mira a la luz.
  const capa = (cuantos, largo, ancho, colores, op, sitio = () => true) => { for (let i = 0; i < cuantos; i += 1) { n += 1; const x = 292 + azar(n) * 345, y = 108 + azar(n + 900) * 190; if (sitio(x, y)) s += mechon(x, y, largo * (0.7 + 0.6 * azar(n + 1800)), ancho * (0.7 + 0.6 * azar(n + 2700)), colores[Math.floor(azar(n + 3600) * colores.length)], n, op); } };
  capa(60, 96, 15, ['#221d21', '#1f1a1e', '#272126'], 1);
  capa(70, 90, 5, ['#0b090c', '#0e0b0f'], 1);
  capa(95, 74, 3, ['#30272a', '#352b2d', '#2b2326'], 1);
  capa(45, 60, 2.2, ['#4a3d3d', '#43383a'], 0.9);
  capa(40, 88, 3.4, ['#0b090c'], 1);
  capa(34, 50, 1.9, ['#84757a', '#6c5f63'], 0.85, (x, y) => Math.abs(y - (172 + 0.1 * (x - 460))) < 34);
  return s;
}
/** Devuelve [recortes, cuello, cabeza] de la vista, con la textura en lugar de los brillos grandes. */
export function cabezaConTextura(vista = 'seria') {
  const [defs, cuello, cabeza] = CABEZAS[vista], base = [...cabeza.matchAll(/<path d="([^"]+)" fill="#17151a" \/>/g)].sort((a, b) => b[1].length - a[1].length)[0];
  const fin = base.index + base[0].length, cierre = cabeza.lastIndexOf('</g>');
  return [defs, cuello, `${cabeza.slice(0, fin)}<clipPath id="peloTextura"><path d="${base[1]}"/></clipPath><g clip-path="url(#peloTextura)">${textura()}</g>${cabeza.slice(cierre)}`];
}
