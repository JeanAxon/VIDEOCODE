// beat_05 — «EJEMPLO: MIL DÓLARES» (Fajo $1,000 + dial 36% anual -> 3% al mes)
import { objeto, ease, tramo, mezcla, componerBeatPapel2D, FUENTE, FUENTE_MONO } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 5);

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[5],
  titular: titularDe(5),
  bomba: bombaDe(5),
  camara: { zoom: [1.0, 1.06] },
  transicion: transicionDe(5),
  construir({ capas }) {
    const ambiente = poblarFondoCinta(capas, 'cuadricula', 505);
    const html = `<svg width="560" height="420" viewBox="0 0 560 420">
      <!-- Pegatina EJEMPLO -->
      <g data-parte="badge" transform="translate(132 70) rotate(-8)">
        <rect x="-86" y="-26" width="172" height="52" rx="12" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.tinta}">EJEMPLO</text>
      </g>
      <!-- Pila de billetes $1,000 -->
      <g data-parte="pila" transform="translate(160 250)">
        ${Array.from({ length: 6 }, (_, i) => `<rect x="-105" y="${46 - i * 24}" width="210" height="46" rx="10" fill="${i % 2 === 0 ? C.verde : '#34D399'}" stroke="${C.tinta}" stroke-width="4"/>`).join('')}
        <rect x="-40" y="-76" width="80" height="168" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="0" y="18" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="${C.tinta}">$1K</text>
      </g>
      <!-- Dial 36% anual -> 3% al mes -->
      <g transform="translate(415 225)">
        <circle r="118" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
        <circle r="96" fill="none" stroke="${C.rojo}" stroke-width="18" stroke-dasharray="140 600" stroke-linecap="round" data-parte="arco"/>
        <g data-parte="aguja" transform="rotate(-110)">
          <polygon points="-8,10 0,-86 8,10" fill="${C.tinta}"/>
          <circle r="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
        </g>
        <text data-parte="tasa" x="0" y="54" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.rojo}">36%</text>
        <text data-parte="subtasa" x="0" y="82" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="18" fill="${C.tinta}">ANUAL</text>
      </g>
    </svg>`;
    const escena = objeto(capas.heroe, html, 560, 420, { sombra: 0 });
    return {
      ambiente,
      escena,
      badge: escena.el.querySelector('[data-parte="badge"]'),
      pila: escena.el.querySelector('[data-parte="pila"]'),
      aguja: escena.el.querySelector('[data-parte="aguja"]'),
      tasa: escena.el.querySelector('[data-parte="tasa"]'),
      subtasa: escena.el.querySelector('[data-parte="subtasa"]'),
    };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[5].palabra) ?? duracion * 0.28;
    const qEnt = tramo(t, 0.05, 0.58, ease.out);
    const qMes = tramo(t, duracion * 0.56, duracion * 0.78, ease.out);

    o.ambiente.actualizar(t, duracion, qMes);
    const ang = mezcla(-110, 45, tramo(t, tB, duracion * 0.65, ease.out)) + Math.sin(t * 6) * 5;
    if (o.aguja) o.aguja.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
    if (o.tasa) o.tasa.textContent = qMes > 0.5 ? '3%' : '36%';
    if (o.subtasa) o.subtasa.textContent = qMes > 0.5 ? 'AL MES' : 'ANUAL';
    if (o.badge) o.badge.setAttribute('transform', `translate(132 70) rotate(${(-8 + Math.sin(t * 3.8) * 6).toFixed(1)}) scale(${(1 + Math.sin(t * 4.5) * 0.06).toFixed(3)})`);
    if (o.pila) o.pila.setAttribute('transform', `translate(160 ${(250 + Math.sin(t * 2.8) * 10).toFixed(1)})`);

    aplicarEntrada2D(o.escena, qEnt, {
      tipo: 'pop',
      x: 360,
      y: 590,
      s: 0.98 + qMes * 0.05,
      r: Math.sin(t * 1.6) * 1.4,
    });
  },
});
