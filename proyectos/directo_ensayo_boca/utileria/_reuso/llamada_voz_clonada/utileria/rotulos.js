// Rótulos, etiquetas, cuenta y subtítulos 2D sobre la escena 3D. Letra Sora 800, la de la muestra elegida.
// Zonas de reglas/limites_duros.json: título 64–236 px, subtítulo 872–960 px. Los rótulos son texto SVG con contorno.
import * as THREE from 'three';
import { gesto, sube } from './animar.js';
let unico = null;
export async function cargarLetra() { const f = new FontFace('SoraVideo', 'url(/libreria/fuentes/sora-800.woff2)'); document.fonts.add(await f.load()); }
export function crearRotulos(contenedor = document.getElementById('app')) {
  if (unico) return unico; const L = 'position:absolute;font-family:SoraVideo,sans-serif;font-weight:800;color:#fff;z-index:9000;'; const el = (css) => { const d = document.createElement('div'); d.style.cssText = L + css; contenedor.append(d); return d; };
  const sub = el('left:48px;right:48px;bottom:322px;text-align:center;font-size:42px;line-height:1.14;-webkit-text-stroke:7px #1d1210;paint-order:stroke fill;text-shadow:0 2px 6px rgba(0,0,0,.55);'); sub.className = 'subtitulo';
  const caja = el('left:0;top:0;width:720px;height:1280px;'); const v = new THREE.Vector3();
  const grupos = new Map(); const agrupar = (ps) => { if (!grupos.has(ps)) { const g = []; for (const p of ps) { const u = g[g.length - 1]; if (!u || u.length >= 4 || u.map((x) => x.txt).join(' ').length + p.txt.length > 23 || /[.]$/.test(u[u.length - 1].txt)) g.push([p]); else u.push(p); } grupos.set(ps, g); } return grupos.get(ps); };
  const medir = document.createElement('canvas').getContext('2d'); const ancho = (s, px) => { medir.font = `800 ${px}px SoraVideo`; return medir.measureText(s).width; };
  unico = { pintar(t, palabras, plano, camara) {
    const gs = agrupar(palabras); const g = !gs.length ? [] : gs.filter((x) => x[0].t0 <= t + 0.02).pop() || gs[0]; sub.innerHTML = g.map((p) => `<span style="color:${t >= p.t0 - 0.02 && t < p.t1 ? '#ffd23f' : '#fff'}">${p.txt}</span>`).join(' ');
    const partes = plano.rotulos.map((r) => {
      const de = r.de ?? -1; const a = r.a ?? 99; if (t < de || t > a) return ''; const k = de <= 0 ? 1 : gesto(t, de, 0.32, 1.4); const op = Math.min(de <= 0 ? 1 : sube(t, de, 0.14), 1 - sube(t, a - 0.16, 0.16)); let px = r.px || 76; let x = r.x ?? 360; let y = r.y ?? 122;
      if (r.en) { v.set(...r.en).project(camara); x = (v.x * 0.5 + 0.5) * 720 + (r.dx || 0); y = (0.5 - v.y * 0.5) * 1280 + (r.dy || 0); } const lin = r.texto.split('|'); let W = Math.max(...lin.map((s) => ancho(s, px))); const cabe = r.fondo ? 592 : 624; if (!r.en && W > cabe) { px *= cabe / W; W = cabe; } /* antes se corría a la derecha */ const cx = r.en ? x : Math.max(48 + W / 2 + (r.fondo ? 16 : 0), Math.min(672 - W / 2 - (r.fondo ? 16 : 0), x)); const y0 = y - ((lin.length - 1) * px * 1.04) / 2;
      const caj = r.fondo ? `<rect x="${(-W / 2 - 16).toFixed(1)}" y="${(-px * 0.86).toFixed(1)}" width="${(W + 32).toFixed(1)}" height="${(px * 1.72 + (lin.length - 1) * px * 1.04).toFixed(1)}" rx="12" fill="${r.fondo}"/>` : '';
      return `<g opacity="${op.toFixed(3)}" transform="translate(${cx.toFixed(1)} ${y0.toFixed(1)}) scale(${(0.72 + 0.28 * k).toFixed(4)})">${caj}${lin.map((s, i) => `<text x="0" y="${(i * px * 1.04).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${px}" fill="${r.color || '#fff'}" ${r.fondo ? '' : `stroke="${r.borde || '#1d1210'}" stroke-width="${(px * 0.13).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"`} style="font-family:SoraVideo,sans-serif;font-weight:800">${s}</text>`).join('')}</g>`;
    }).join('');
    const c = plano.cuenta; const puntos = c > 0 ? [0, 1, 2].map((i) => { const q = Math.max(0, Math.min(1, c - i)); return `<circle cx="${360 + (i - 1) * 74}" cy="122" r="${(20 + 5 * Math.sin(Math.PI * q)).toFixed(1)}" fill="${q > 0.02 ? '#ffd23f' : '#3a2c26'}" fill-opacity="${(0.55 + 0.45 * q).toFixed(2)}" stroke="#fff" stroke-width="6"/>`; }).join('') : '';
    const rb = plano.rebobina; const kr = rb ? Math.min(sube(t, rb[0], 0.12), 1 - sube(t, rb[1] - 0.12, 0.12)) : 0;
    const rebob = kr > 0 ? `<g opacity="${kr.toFixed(3)}">${[0, 1, 2].map((i) => { const y = (1500 - ((t - rb[0]) * 1500 + i * 470) % 1500) - 60; return `<rect x="0" y="${y.toFixed(1)}" width="720" height="${[26, 9, 15][i]}" fill="#fff" fill-opacity="${[0.20, 0.30, 0.16][i]}"/>`; }).join('')}<g transform="translate(${(92 - 10 * Math.min(1, (t - rb[0]) / 0.5)).toFixed(1)} 300)" fill="#fff" stroke="#1d1210" stroke-width="7" stroke-linejoin="round" paint-order="stroke"><path d="M0,0 L44,-32 L44,32 Z"/><path d="M46,0 L90,-32 L90,32 Z"/></g></g>` : '';
    caja.innerHTML = `<svg data-vc-plano="${plano.id}" viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;left:0;top:0">${rebob}${partes}${puntos}</svg>`;
  } };
  return unico;
}
