// Subtítulo y rótulo 2D sobre la escena 3D, con el estilo de la muestra: ámbar arriba, caja oscura abajo.
// Zonas: rótulo 64–236 px; subtítulo 872–960 px. Lo que hay que mirar queda entre 250 y 856 px.
import { gesto, sube } from './animar.js';
let unico = null;
export async function cargarLetra() { for (const [n, a] of [['SoraVideo', 'sora-800'], ['TintaVideo', 'bricolage-grotesque-700']]) { const f = new FontFace(n, `url(/libreria/fuentes/${a}.woff2)`); document.fonts.add(await f.load()); } }
export function crearRotulos(contenedor = document.getElementById('app')) {
  if (unico) return unico; const el = (css) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;font-family:SoraVideo,sans-serif;font-weight:800;color:#fff;z-index:9000;${css}`; contenedor.append(d); return d; };
  const sub = el('left:24px;right:24px;top:880px;text-align:center;font-size:44px;line-height:1.15;white-space:nowrap;'); sub.className = 'subtitulo'; const capa = el('left:0;top:0;width:720px;height:1280px;');
  const grupos = new Map(); const agrupar = (ps) => { if (!grupos.has(ps)) { const g = []; for (const p of ps) { const u = g[g.length - 1]; if (!u || u.length >= 4 || u.map((x) => x.txt).join(' ').length + p.txt.length > 20 || /[.]$/.test(u[u.length - 1].txt)) g.push([p]); else u.push(p); } grupos.set(ps, g); } return grupos.get(ps); };
  const medir = document.createElement('canvas').getContext('2d'); const ancho = (s, px) => { medir.font = `800 ${px}px SoraVideo`; return medir.measureText(s).width; };
  unico = { pintar(t, palabras, { id, rotulos = [] }) {
    const gs = agrupar(palabras); const g = gs.filter((x) => x[0].t0 <= t + 0.02).pop() || gs[0]; sub.innerHTML = `<span style="background:rgba(35,18,10,.88);border-radius:16px;padding:5px 20px 9px;display:inline-block">${g.map((p) => `<span style="color:${t >= p.t0 - 0.02 && t < p.t1 ? '#ffc94d' : '#fff'}">${p.txt}</span>`).join(' ')}</span>`;
    const r = rotulos.filter((x) => t >= x.de && t < (x.a ?? 99)).pop(); let dentro = '';
    if (r) {
      const lin = r.texto.split('|'); let px = lin.length > 1 ? 64 : 72; while (Math.max(...lin.map((s) => ancho(s, px))) > 612 && px > 56) px -= 2; const W = Math.max(...lin.map((s) => ancho(s, px))); const alto = lin.length * px * 1.06; const H = alto + 24; const y0 = lin.length > 1 ? 152 : 140; const k = r.de <= 0.01 ? 1 : gesto(t, r.de, 0.3, 1.2); const op = r.de <= 0.01 ? 1 : sube(t, r.de, 0.12);
      dentro = `<g opacity="${op.toFixed(3)}" transform="translate(360 ${y0}) scale(${(0.8 + 0.2 * k).toFixed(4)})"><rect x="${-W / 2 - 24}" y="${-H / 2}" width="${W + 48}" height="${H}" rx="16" fill="#ffc94d"/>${lin.map((s, i) => `<text x="0" y="${((i - (lin.length - 1) / 2) * px * 1.06 + 1).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${px}" fill="#2b1706" style="font-family:SoraVideo,sans-serif;font-weight:800">${s}</text>`).join('')}</g>`;
    }
    capa.innerHTML = `<svg data-vc-plano="${id}" viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;left:0;top:0">${dentro}</svg>`;
  } };
  return unico;
}
