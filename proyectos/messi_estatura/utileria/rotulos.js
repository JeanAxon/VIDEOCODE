// Rótulos y subtítulos 2D sobre la escena 3D. Letra Sora 800.
// Zonas (720 × 1280): título en y 64–236, subtítulo en y 872–960. Subtítulo de 58 px, una línea de 2 a 4 palabras.
import { gesto, sube } from './animar.js';
let unico = null;
export const PX_SUBTITULO = 58; const ANCHO_SUB = 612;
export async function cargarLetra() { const f = new FontFace('SoraVideo', 'url(/libreria/fuentes/sora-800.woff2)'); document.fonts.add(await f.load()); }

export function crearRotulos(contenedor = document.getElementById('app')) {
  if (unico) return unico;
  const el = (css) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;font-family:SoraVideo,sans-serif;font-weight:800;color:#fff;z-index:9000;${css}`; contenedor.append(d); return d; };
  const sub = el(`left:20px;width:680px;top:880px;height:74px;line-height:74px;text-align:center;white-space:nowrap;font-size:${PX_SUBTITULO}px;-webkit-text-stroke:8px #14202a;paint-order:stroke fill;text-shadow:0 3px 8px rgba(0,0,0,.5);`); sub.className = 'subtitulo';
  const caja = el('left:0;top:0;width:720px;height:1280px;');
  const lapiz = document.createElement('canvas').getContext('2d'); const ancho = (s, px) => { lapiz.font = `800 ${px}px SoraVideo`; return lapiz.measureText(s).width; };
  const grupos = new Map(); // corta por ancho real, por punto y con un máximo de cuatro palabras
  const agrupar = (ps) => {
    if (grupos.has(ps)) return grupos.get(ps); const g = [];
    for (const p of ps) { const u = g[g.length - 1]; if (!u || u.length >= 4 || ancho([...u, p].map((x) => x.txt).join(' '), PX_SUBTITULO) > ANCHO_SUB || /[.]$/.test(u[u.length - 1].txt)) g.push([p]); else u.push(p); }
    for (let i = 1; i < g.length; i += 1) if (g[i].length === 1 && g[i - 1].length > 2 && !/[.]$/.test(g[i - 1][g[i - 1].length - 1].txt) && ancho([g[i - 1][g[i - 1].length - 1], ...g[i]].map((x) => x.txt).join(' '), PX_SUBTITULO) <= ANCHO_SUB) g[i].unshift(g[i - 1].pop()); // nadie queda solo
    grupos.set(ps, g); return g;
  };
  /** rotulos: [{ texto (con | para saltar de línea), de, a, y, px, color, fondo }] */
  const pintar = (t, palabras, plano) => {
    const gs = agrupar(palabras); const g = gs.filter((x) => x[0].t0 <= t + 0.02).pop() || gs[0];
    sub.innerHTML = g.map((p) => `<span style="color:${t >= p.t0 - 0.02 && t < p.t1 ? '#ffd23f' : '#fff'}">${p.txt}</span>`).join(' ');
    const partes = plano.rotulos.map((r) => {
      const de = r.de ?? -1; const a = r.a ?? 99; if (t < de || t >= a) return ''; const k = de <= 0 ? 1 : gesto(t, de, 0.32, 1.4); const op = de <= 0 ? 1 : sube(t, de, 0.14);
      const px = r.px || 76; const lin = r.texto.split('|'); const W = Math.max(...lin.map((s) => ancho(s, px))); const m = r.fondo ? 18 : 0; const cx = Math.max(40 + W / 2 + m, Math.min(680 - W / 2 - m, r.x ?? 360)); const y0 = (r.y ?? 140) - ((lin.length - 1) * px * 1.06) / 2;
      const f = r.fondo ? `<rect x="${(-W / 2 - m).toFixed(1)}" y="${(-px * 0.80).toFixed(1)}" width="${(W + 2 * m).toFixed(1)}" height="${(px * 1.60 + (lin.length - 1) * px * 1.06).toFixed(1)}" rx="12" fill="${r.fondo}"/>` : '';
      return `<g opacity="${op.toFixed(3)}" transform="translate(${cx.toFixed(1)} ${y0.toFixed(1)}) scale(${(0.72 + 0.28 * k).toFixed(4)})">${f}${lin.map((s, i) => `<text x="0" y="${(i * px * 1.06).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${px}" fill="${r.color || '#fff'}" ${r.fondo ? '' : `stroke="#14202a" stroke-width="${(px * 0.14).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"`} style="font-family:SoraVideo,sans-serif;font-weight:800">${s}</text>`).join('')}</g>`;
    }).join('');
    caja.innerHTML = `<svg data-vc-plano="${plano.id}" viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;left:0;top:0">${partes}</svg>`;
  };
  unico = { pintar, ocultar() { sub.innerHTML = ''; caja.innerHTML = ''; } };
  return unico;
}
