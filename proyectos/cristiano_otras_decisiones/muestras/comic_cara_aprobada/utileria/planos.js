// Gancho (beat 01) con la cara aprobada. `gancho(fondo)` comparte personaje entre las dos propuestas: solo cambia el fondo.
import { g, mz, sv, golpe, parpadea, actor, borroso, elipse, calido } from '@libreria/personajes2d/index.js';
import { estadio, cesped, copa, cartel, DEFS_MUESTRA } from '../../comun/estadio.js';
import { jugador } from './cuerpo.js';

export const DEFS = DEFS_MUESTRA + '<defs><filter id="r5Oro" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix values=".25 .3 .1 0 .62  .22 .28 .1 0 .42  .08 .1 .05 0 .08  0 0 0 1 0"/></filter></defs><style>[data-vc-personajes2d] rect[fill="url(#p2Pie)"]{opacity:.22}[data-vc-personajes2d] rect[fill="url(#p2Vineta)"]{opacity:.5}</style>';
/** Coloca al jugador: (x, y) = punto del cuadro donde cae la altura `ancla` del dibujo (80 pelo, 400 ojos, 4335 suelas). */
export const pon = (opciones, x, y, e, ancla = 400) => `<g transform="translate(${(x - (opciones.cara === 'espaldas' ? 463 : 452) * e).toFixed(2)} ${(y - ancla * e).toFixed(2)}) scale(${e.toFixed(4)})">${jugador(opciones)}</g>`;
export const PIES = 822;
export const dePie = (o, x, y, e) => elipse(x, y - 4, 520 * e, 60 * e, '#06190F', 'opacity=".5"') + pon({ tinta: 17, ...o }, x, y, e, 4335);
export const FONDO_ESTADIO = { cerca: () => borroso(estadio(700) + cesped(700), 14) + calido(560, 260, 420, 0.4), medio: () => borroso(estadio(700) + cesped(700), 6), lejos: (h) => estadio(h) + cesped(h) };

export function gancho(fondo) {
  return {
    cara: (t) => DEFS + fondo.cerca() + actor('cristiano', pon({ cara: 'seria', numero: false, piernas: false, tinta: 9, giroCabeza: mz(-1.5, 0.8, sv(t, 0, 1.2)), parpado: parpadea(t, 0.95) }, 360, 400, 0.8 + 0.05 * t)),
    espalda: (t) => { const p = t * 7; return DEFS + fondo.lejos(600) + g(360, 150, 0.72, cartel('1000', 'GOLES · LA META')) + actor('cristiano', `<g transform="rotate(${(1.1 * Math.sin(p)).toFixed(2)} 360 900)">${pon({ cara: 'espaldas', tinta: 13 }, 360, 395 - 5 * Math.abs(Math.sin(p)), 0.33 - 0.02 * t)}</g>`); },
    meta: (t) => { const k = golpe(t, 0.02), s = golpe(t, 0.05); return DEFS + fondo.medio() + actor('meta', g(360, 118, 0.3 + 0.32 * s, cartel('1000', 'GOLES · LA META'))) + actor('cristiano', pon({ cara: 'grito', pose: 'arriba', tinta: 11, giroCabeza: 1.4 * Math.sin(t * 9) }, 360, mz(520, 420, k), 0.44 + 0.02 * t)); },
    duda: (t) => DEFS + fondo.cerca() + actor('cristiano', pon({ cara: 'pensativo', numero: false, piernas: false, tinta: 9, giroCabeza: mz(0, 2.6, sv(t, 0.05, 0.6)), parpado: parpadea(t, 0.6) }, 360, 400, 0.76 + 0.03 * t)),
    equipos: (t) => DEFS + fondo.lejos(560) + [['madrid', 128, 'seria'], ['city', 592, 'espejo'], ['juventus', 360, 'sonrisa']].map(([k, x, cara], i) => { const p = golpe(t, i * 0.14, 0.36), centro = i === 2; return actor(k, dePie({ equipo: k, cara, giroCabeza: Math.sin(t * 2 + i) }, mz(360, x, p), PIES - (centro ? 0 : 26), centro ? 0.166 : 0.156)); }).join(''),
    mayor: (t, v) => { const k = sv(t, 0.05, v.s('grande') + 0.4); return DEFS + fondo.lejos(640) + calido(360, 330, 520, 0.9 * k)
      + `<clipPath id="r5Hor"><rect x="-80" y="-300" width="900" height="940"/></clipPath><g clip-path="url(#r5Hor)"><g filter="url(#r5Oro)" opacity="${(0.92 * k).toFixed(2)}">${pon({ cara: 'seguro', pose: 'arriba', tinta: 14 }, 372, mz(330, 214, k), 0.27)}</g></g>`
      + elipse(590, PIES - 2, 74 * golpe(t, 0.2), 12 * golpe(t, 0.2), '#06190F', 'opacity=".5"') + g(590, PIES - 4, 0.74 * golpe(t, 0.2), copa()) + actor('cristiano', dePie({ cara: 'espaldas', giroCabeza: 2 * k }, 168, PIES, 0.112)); },
  };
}
const p = gancho(FONDO_ESTADIO);
export const PLANOS = { beat_01: [
  { en: 'inicio', svg: p.cara },
  { en: 'paso', svg: p.espalda },
  { en: 'mil', svg: p.meta },
  { en: 'Pero', svg: p.duda },
  { en: 'carrera', svg: p.equipos },
  { en: 'todavía', svg: p.mayor },
] };
