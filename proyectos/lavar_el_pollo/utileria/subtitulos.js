// Subtítulos: 2 o 3 palabras a la vez, con la que suena en amarillo. Franja de siempre: y 872–960 (reglas/limites_duros.json).
// `subtitulo('beat_01', t)` después de `limpio` (que los borra). `y`: otra altura cuando ahí estaría tapando lo importante.
import { ANCLAS } from './anclasPalabras.js';
const grupos = {}; let el = null; let puesto = '';
function agrupar(beat) {
  const g = []; let a = []; const cerrar = () => { if (a.length) g.push(a); a = []; };
  for (const p of ANCLAS[beat].palabras) { if (a.length && (a.length === 3 || [...a, p].map((q) => q.txt).join(' ').length > 19)) cerrar(); a.push(p); if (/[.,;:?!]$/.test(p.txt)) cerrar(); }
  cerrar(); return g;
}
export function subtitulo(beat, t = 0, { y = 916 } = {}) {
  if (!el) { if (!beat) return; el = document.createElement('div'); el.dataset.vcSubtitulo = ''; el.style.cssText = "position:absolute;left:50%;width:max-content;z-index:7;text-align:center;white-space:nowrap;color:#fff;font-family:'Bricolage Grotesque','Montserrat',sans-serif;font-weight:800;font-size:52px;line-height:1.1;-webkit-text-stroke:11px #2a1710;paint-order:stroke fill;pointer-events:none;transform:translate(-50%,-50%)"; subtitulo.capa.appendChild(el); }
  const gs = beat ? (grupos[beat] ??= agrupar(beat)) : []; let i = -1; gs.forEach((g, j) => { if (t >= g[0].t0 - 0.04) i = j; }); const g = gs[i]; const u = g?.[g.length - 1]; const fin = u ? Math.max(u.t1 ?? 0, u.t0 + 0.35) + 0.25 : 0;
  if (!g || t > fin) { el.style.display = 'none'; return; }
  let k = 0; g.forEach((p, j) => { if (t >= p.t0 - 0.02) k = j; }); const firma = `${beat}/${i}/${k}`; el.style.display = 'block'; el.style.top = `${y}px`;
  if (firma !== puesto) { puesto = firma; el.innerHTML = g.map((p, j) => `<span${j === k ? ' style="color:#ffd84d"' : ''}>${p.txt}</span>`).join(' '); }
}
