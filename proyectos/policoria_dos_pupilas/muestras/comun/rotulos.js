// Rótulo y subtítulo de las muestras, iguales en las tres para comparar solo el estilo.
const suave = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

export async function crearRotulos(contenedor, palabras, { rotulos = [], acento = '#ffd23f' } = {}) {
  const f = new FontFace('SoraMuestra', 'url(/libreria/fuentes/sora-800.woff2)');
  document.fonts.add(await f.load());
  const base = 'position:absolute;left:40px;right:40px;text-align:center;font-family:SoraMuestra,sans-serif;font-weight:800;color:#fff;z-index:9000;';
  const sub = document.createElement('div');
  sub.style.cssText = `${base}bottom:205px;font-size:42px;line-height:1.2;text-shadow:0 2px 4px rgba(0,0,0,.75),0 0 24px rgba(0,0,0,.65);`;
  const rot = document.createElement('div');
  rot.style.cssText = `${base}top:120px;font-size:76px;line-height:1;letter-spacing:-.01em;text-shadow:0 3px 6px rgba(0,0,0,.6),0 0 34px rgba(0,0,0,.6);`;
  contenedor.append(sub, rot);
  // Grupos de hasta 4 palabras que no cruzan el punto.
  const grupos = [];
  for (const p of palabras) {
    const g = grupos[grupos.length - 1];
    if (!g || g.length >= 4 || /[.]$/.test(g[g.length - 1].txt)) grupos.push([p]); else g.push(p);
  }
  return (t) => {
    const g = grupos.filter((x) => x[0].t0 <= t + 0.02).pop() || grupos[0];
    sub.innerHTML = g.map((p) => `<span style="color:${t >= p.t0 && t < p.t1 ? acento : '#fff'}">${p.txt}</span>`).join(' ');
    const r = rotulos.find((x) => t >= x.t0 && t < x.t1);
    rot.style.opacity = r ? suave((t - r.t0) / 0.25) : 0;
    if (r) { rot.textContent = r.texto; rot.style.transform = `scale(${(0.86 + 0.14 * suave((t - r.t0) / 0.3)).toFixed(3)})`; }
  };
}

export const paso = (t, a, b) => suave((t - a) / (b - a));
export const mez = (a, b, k) => a + (b - a) * k;
