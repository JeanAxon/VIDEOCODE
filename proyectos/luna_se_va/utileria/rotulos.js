// Subtítulo por palabra, rótulos y globos en SVG sobre la escena 3D. Zonas de reglas/limites_duros.json: título 64–236, subtítulo 872–960.
import * as THREE from 'three';
import { paso, rebote } from './tiempo.js';
import { TINTA } from './rasgos.js';

export async function cargarLetra() { const f = new FontFace('SoraVideo', 'url(/libreria/fuentes/sora-800.woff2)'); document.fonts.add(await f.load()); }
let unico = null;
const medir = document.createElement('canvas').getContext('2d');
const ancho = (s, px) => { medir.font = `800 ${px}px SoraVideo`; return medir.measureText(s).width; };
const n1 = (x) => x.toFixed(1);
const grupos = new Map();
function agrupar(ps) { // hasta 4 palabras que no cruzan el punto
  if (!grupos.has(ps)) { const g = []; for (const p of ps) { const u = g[g.length - 1]; if (!u || u.length >= 4 || u.map((x) => x.txt).join(' ').length + p.txt.length > 23 || /[.]$/.test(u[u.length - 1].txt)) g.push([p]); else u.push(p); } grupos.set(ps, g); }
  return grupos.get(ps);
}
const texto = (lin, px, color, borde) => lin.map((s, i) => `<text x="0" y="${n1((i - (lin.length - 1) / 2) * px * 1.08)}" text-anchor="middle" dominant-baseline="central" font-size="${px}" fill="${color}" ${borde ? `stroke="${borde}" stroke-width="${n1(px * 0.16)}" stroke-linejoin="round" paint-order="stroke"` : ''} style="font-family:SoraVideo,sans-serif;font-weight:800">${s}</text>`).join('');

/** Rótulo: { texto:'A|B', de, a, y, x, px, color, fondo } */
function rotulo(r, t) {
  if (t < r.de || t > r.a) return '';
  const lin = r.texto.split('|'), px = r.px || 66, k = rebote(t, r.de, 0.32, 1.3), op = Math.min(paso(t, r.de - 0.01, r.de + 0.12), 1 - paso(t, r.a - 0.14, r.a)), W = Math.max(...lin.map((s) => ancho(s, px)));
  const fondo = r.fondo ? `<rect x="${n1(-W / 2 - 20)}" y="${n1(-lin.length * px * 0.54 - 10)}" width="${n1(W + 40)}" height="${n1(lin.length * px * 1.08 + 20)}" rx="16" fill="${r.fondo}" stroke="${TINTA}" stroke-width="6"/>` : '';
  return `<g opacity="${op.toFixed(3)}" transform="translate(${r.x ?? 360} ${r.y ?? 150}) scale(${(0.75 + 0.25 * k).toFixed(3)})">${fondo}${texto(lin, px, r.color || '#fff', r.fondo ? null : TINTA)}</g>`;
}
const v = new THREE.Vector3();
/** Globo: { texto:'A|B', de, a, x, y, px, a_quien:(e) => punto del mundo }. La cola apunta a quien habla. */
function globo(g, t, e, cam) {
  if (t < g.de || t > g.a) return '';
  const lin = g.texto.split('|'), px = g.px || 48, W = Math.max(...lin.map((s) => ancho(s, px))) + 64, H = lin.length * px * 1.08 + 42;
  v.copy(g.a_quien(e)).project(cam); const dx = (v.x * 0.5 + 0.5) * 720 - g.x, dy = (0.5 - v.y * 0.5) * 1280 - g.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const sale = Math.min((W / 2 - 34) / Math.max(1e-3, Math.abs(ux)), (H / 2 - 12) / Math.max(1e-3, Math.abs(uy))), punta = Math.min(L * 0.86, sale + 84), cola = `M${n1(ux * sale - uy * 26)} ${n1(uy * sale + ux * 26)}L${n1(ux * punta)} ${n1(uy * punta)}L${n1(ux * sale + uy * 26)} ${n1(uy * sale - ux * 26)}Z`;
  const caja = `<rect x="${n1(-W / 2)}" y="${n1(-H / 2)}" width="${n1(W)}" height="${n1(H)}" rx="${n1(Math.min(46, H / 2))}"`, k = g.de <= 0 ? 1 : rebote(t, g.de, 0.28, 1.5), op = 1 - paso(t, g.a - 0.1, g.a);
  return `<g opacity="${op.toFixed(3)}" transform="translate(${g.x} ${g.y}) scale(${(0.6 + 0.4 * k).toFixed(3)})"><path d="${cola}" fill="${TINTA}" stroke="${TINTA}" stroke-width="16" stroke-linejoin="round"/>${caja} fill="${TINTA}" stroke="${TINTA}" stroke-width="16"/><path d="${cola}" fill="#fff"/>${caja} fill="#fff"/>${texto(lin, px, TINTA)}</g>`;
}

export function crearRotulos(contenedor) {
  if (unico) return unico;
  const L = 'position:absolute;font-family:SoraVideo,sans-serif;font-weight:800;color:#fff;z-index:9000;', el = (css) => { const d = document.createElement('div'); d.style.cssText = L + css; contenedor.append(d); return d; };
  const capa = el('left:0;top:0;width:720px;height:1280px;'), sub = el(`left:48px;right:48px;top:884px;text-align:center;font-size:42px;line-height:1.14;-webkit-text-stroke:9px ${TINTA};paint-order:stroke fill;`); sub.className = 'subtitulo';
  unico = { pintar(t, ps, { id, rotulos = [], globos = [] }, e, cam) {
    const gs = agrupar(ps), g = gs.filter((x) => x[0].t0 <= t + 0.02).pop() || gs[0];
    sub.innerHTML = g.map((p) => `<span style="color:${t >= p.t0 - 0.02 && t < p.t1 ? '#ffd23f' : '#fff'}">${p.txt}</span>`).join(' ');
    capa.innerHTML = `<svg data-vc-plano="${id}" viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;left:0;top:0">${rotulos.map((r) => rotulo(r, t)).join('')}${globos.map((r) => globo(r, t, e, cam)).join('')}</svg>`;
  } };
  return unico;
}
