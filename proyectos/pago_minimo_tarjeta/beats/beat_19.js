// beat_19 — «¿Y SI NO TE ALCANZA?» (Llamada al banco -> 3 cuotas fijas verdes + alivio)
import { objeto, ease, tramo, componerBeatPapel2D, FUENTE } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearPersonajeCelular,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 19);

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[19],
  titular: titularDe(19),
  bomba: bombaDe(19),
  camara: { pan: [[20, 0], [-16, 0]], zoom: [1.0, 1.05] },
  transicion: transicionDe(19),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'dorado', 1919);
    const pers = crearPersonajeCelular(capas.heroe, { etiqueta: 'TÚ', acento: C.azulBanco });
    const barras = objeto(capas.heroe, `<svg width="300" height="330" viewBox="0 0 300 330">
      <g data-parte="ondas">
        <path d="M30 60 Q70 10 120 60" fill="none" stroke="${C.verde}" stroke-width="8" stroke-linecap="round"/>
        <path d="M10 90 Q70 -20 140 90" fill="none" stroke="${C.verde}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>
      </g>
      ${[0, 1, 2].map((i) => `<g data-parte="barra-${i}"><rect x="20" y="${110 + i * 70}" width="260" height="54" rx="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="150" y="${145 + i * 70}" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">CUOTA FIJA · TASA ↓</text></g>`).join('')}
    </svg>`, 300, 330, { sombra: 0 });
    return { ambiente, pers, barras, b: [0, 1, 2].map((i) => barras.el.querySelector(`[data-parte="barra-${i}"]`)), ondas: barras.el.querySelector('[data-parte="ondas"]') };
  },
  render(o, t, { duracion }) {
    const qEnt = tramo(t, 0.05, 0.55, ease.out);
    const qFijos = tramo(t, duracion * 0.38, duracion * 0.70, ease.out);
    o.ambiente.actualizar(t, duracion, qFijos);
    o.pers.respirar(t, 0.4);
    o.pers.gesto(qFijos > 0.5 ? 'alivio' : 'estres');
    o.pers.iluminarFoco(qFijos);
    aplicarEntrada2D(o.pers.obj, qEnt, { tipo: 'deslizar', direccion: 'izquierda', distancia: 70, x: 200, y: 600, s: 1.05 });
    o.b.forEach((g, i) => {
      const q = ease.out(tramo(t, duracion * (0.36 + i * 0.08), duracion * (0.52 + i * 0.08), ease.out));
      g.setAttribute('opacity', q.toFixed(2));
      g.setAttribute('transform', `translate(${((1 - q) * 70).toFixed(1)} ${(Math.sin(t * 3 + i) * 3 * q).toFixed(1)})`);
    });
    o.ondas.setAttribute('transform', `scale(${(1 + Math.sin(t * 4) * 0.08).toFixed(3)})`);
    aplicarEntrada2D(o.barras, qEnt, { tipo: 'pop', x: 515, y: 600, s: 0.92 + qFijos * 0.06 });
  },
});
