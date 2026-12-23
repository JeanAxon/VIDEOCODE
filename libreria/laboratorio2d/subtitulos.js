// Subtítulos del Laboratorio 2D (@libreria/laboratorio2d/subtitulos.js).
// Grupos de 1–3 palabras en grotesca pesada, mayúsculas, blancos con contorno oscuro;
// la palabra en curso se ilumina y las palabras de énfasis van en lima. Siempre dentro de la
// franja exclusiva y=872–960 (los planos nunca ponen caras ni textos ahí).
import { LAB, svgEl, lienzo, normalizar, ZONAS_LAB } from './estilo.js';

function agrupar(palabras, maxPalabras = 3, maxCaracteres = 16) {
  const grupos = [];
  let actual = [];
  for (const p of palabras) {
    const largo = actual.map((x) => x.txt).join(' ').length + p.txt.length + 1;
    const cortaFrase = actual.length && /[.,;:!?]$/.test(actual[actual.length - 1].txt);
    if (actual.length && (actual.length >= maxPalabras || largo > maxCaracteres || cortaFrase)) {
      grupos.push(actual);
      actual = [];
    }
    actual.push(p);
  }
  if (actual.length) grupos.push(actual);
  return grupos.map((g) => ({ palabras: g, t0: Number(g[0].t0), t1: Number(g[g.length - 1].t1) }));
}

/**
 * @param {HTMLElement} capa contenedor UI de subtítulos del beat
 * @param {object} anclasBeat `{ palabras: [{ txt, t0, t1 }] }`
 * @param {object} op `{ enfasis: string[], y }`
 */
export function crearSubtitulosLab(capa, anclasBeat, op = {}) {
  const palabras = Array.isArray(anclasBeat?.palabras) ? anclasBeat.palabras : [];
  const enfasis = new Set((op.enfasis || []).map(normalizar));
  const y = op.y ?? Math.round((ZONAS_LAB.franjaSubtitulo.yMin + ZONAS_LAB.franjaSubtitulo.yMax) / 2) + 22;
  const svg = lienzo(capa, 'subtitulos');
  const grupos = agrupar(palabras);
  const nodos = grupos.map((gr) => {
    const el = svgEl('text', {
      x: 360,
      y,
      'text-anchor': 'middle',
      'font-family': "'Bricolage Grotesque', 'Montserrat', sans-serif",
      'font-size': 60,
      'font-weight': 800,
      'letter-spacing': -0.5,
      stroke: '#08080B',
      'stroke-width': 10,
      'paint-order': 'stroke',
      'stroke-linejoin': 'round',
      opacity: 0,
    }, svg);
    const spans = gr.palabras.map((p) => {
      const ts = svgEl('tspan', {}, el);
      ts.textContent = `${String(p.txt).toUpperCase()} `;
      return { ts, p, enf: enfasis.has(normalizar(p.txt)) };
    });
    // Ajuste de tamaño por largo del grupo (nunca < 44 px).
    const largo = gr.palabras.map((p) => p.txt).join(' ').length;
    el.setAttribute('font-size', String(Math.max(44, Math.min(64, Math.floor(620 / Math.max(1, largo * 0.62))))));
    return { el, spans, gr };
  });
  return {
    poner(t) {
      nodos.forEach(({ el, spans, gr }, i) => {
        const siguiente = grupos[i + 1];
        const fin = siguiente ? siguiente.t0 - 0.03 : gr.t1 + 0.4;
        const vis = t >= gr.t0 - 0.03 && t < fin;
        el.setAttribute('opacity', vis ? '1' : '0');
        if (!vis) return;
        const pop = Math.min(1, (t - gr.t0) / 0.08);
        el.setAttribute('transform', `translate(360 ${y}) scale(${(0.94 + 0.06 * pop).toFixed(3)}) translate(-360 ${-y})`);
        for (const s of spans) {
          const dicha = t >= Number(s.p.t0);
          s.ts.setAttribute('fill', s.enf ? LAB.lima : dicha ? LAB.blanco : '#9C9AA8');
        }
      });
    },
  };
}
