// Capa 2D: título, medidas ancladas a puntos de la escena y subtítulos.
import * as THREE from 'three';
const TINTA = '#2a1712'; const CREMA = '#fff4e2'; const ORO = '#ffd873'; let capa = null;
export async function cargarLetra() { const f = new FontFace('LetraOreja', 'url(/libreria/fuentes/bricolage-grotesque-800.woff2)'); document.fonts.add(await f.load()); }
const letra = 'style="font-family:LetraOreja,sans-serif;font-weight:800"';
const lapiz = document.createElement('canvas').getContext('2d'); const ancho = (s, px) => { lapiz.font = `800 ${px}px LetraOreja`; return lapiz.measureText(s).width; };
/** Placa crema con texto oscuro, como la ficha de una vitrina. */
export const placa = (s, x, y, px, op = 1, k = 1) => { const w = ancho(s, px) + px * 0.8; return op <= 0 ? '' : `<g opacity="${op}" transform="translate(${x} ${y}) scale(${k})"><rect x="${-w / 2}" y="${-px * 0.72}" width="${w}" height="${px * 1.44}" rx="${px * 0.2}" fill="${CREMA}"/><text y="${px * 0.04}" text-anchor="middle" dominant-baseline="central" font-size="${px}" fill="${TINTA}" ${letra}>${s}</text></g>`; };
export const raya = (a, b, op = 1, w = 7) => (op <= 0 ? '' : ['#2a1712', ORO].map((c, i) => `<path d="M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}" stroke="${c}" stroke-width="${i ? w : w + 6}" stroke-linecap="round" stroke-dasharray="20 17" opacity="${i ? op : op * 0.55}"/>`).join(''));
export const flecha = (a, b, op = 1, w = 11) => { if (op <= 0) return ''; const an = Math.atan2(b[1] - a[1], b[0] - a[0]); const p = (d, g) => [b[0] - d * Math.cos(an + g), b[1] - d * Math.sin(an + g)].map((v) => v.toFixed(1)).join(' '); const d = `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} M ${p(30, 0.62)} L ${b[0]} ${b[1]} L ${p(30, -0.62)}`; return [TINTA, ORO].map((c, i) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${i ? w : w + 8}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`).join(''); };
const v = new THREE.Vector3(); export const enPantalla = (camara, p) => { v.set(...p).project(camara); return [(v.x * 0.5 + 0.5) * 720, (0.5 - v.y * 0.5) * 1280]; };
export function pintar(contenedor, t, palabras, dibujo) {
  if (!capa) { capa = document.createElement('div'); capa.style.cssText = 'position:absolute;inset:0;z-index:9000;pointer-events:none'; contenedor.append(capa); }
  const grupos = []; for (const p of palabras) { const u = grupos[grupos.length - 1]; if (!u || u.map((x) => x.txt).join(' ').length + p.txt.length > 20) grupos.push([p]); else u.push(p); }
  const g = grupos.filter((x) => x[0].t0 <= t + 0.02).pop() || grupos[0];
  const sub = g.map((p) => `<tspan fill="${t >= p.t0 - 0.02 && t < p.t1 ? ORO : '#fff'}">${p.txt}</tspan>`).join(' ');
  capa.innerHTML = `<svg viewBox="0 0 720 1280" width="720" height="1280">${dibujo}<text class="subtitulo" x="360" y="930" text-anchor="middle" font-size="52" stroke="${TINTA}" stroke-width="10" stroke-linejoin="round" paint-order="stroke" ${letra}>${sub}</text></svg>`;
}
