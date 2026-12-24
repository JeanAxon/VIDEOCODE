// Subtítulo y rótulo 2D grandes sobre la escena 3D (público de 55 años o más).
import { paso } from './piezas.js';

export async function crearRotulos(contenedor, palabras, rotulos = []) {
  const f = new FontFace('SoraMuestra', 'url(/libreria/fuentes/sora-800.woff2)');
  document.fonts.add(await f.load());
  const base = 'position:absolute;left:28px;right:28px;text-align:center;font-family:SoraMuestra,sans-serif;font-weight:800;z-index:9000;';
  const sub = document.createElement('div');
  sub.style.cssText = `${base}bottom:215px;font-size:54px;line-height:1.15;color:#fff;`;
  const rot = document.createElement('div');
  rot.style.cssText = `${base}top:96px;font-size:68px;line-height:1.05;color:#2b1706;`;
  contenedor.append(sub, rot);
  const grupos = [];
  for (const p of palabras) {
    const g = grupos[grupos.length - 1];
    if (!g || g.length >= 3 || /[.]$/.test(g[g.length - 1].txt)) grupos.push([p]); else g.push(p);
  }
  return (t) => {
    const g = grupos.filter((x) => x[0].t0 <= t + 0.02).pop() || grupos[0];
    sub.innerHTML = `<span style="background:rgba(35,18,10,.86);border-radius:18px;padding:6px 22px 10px;display:inline-block">${g.map((p) => `<span style="color:${t >= p.t0 && t < p.t1 ? '#ffc94d' : '#fff'}">${p.txt}</span>`).join(' ')}</span>`;
    const r = rotulos.find((x) => t >= x.t0 && t < x.t1);
    rot.style.opacity = r ? paso(t, r.t0, r.t0 + 0.2) : 0;
    if (r) rot.innerHTML = `<span style="background:#ffc94d;border-radius:14px;padding:8px 24px 12px;display:inline-block;white-space:nowrap">${r.texto}</span>`;
  };
}
