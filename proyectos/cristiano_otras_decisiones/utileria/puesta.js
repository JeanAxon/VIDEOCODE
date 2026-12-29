// Puesta en escena común: cómo se coloca al jugador, filtros de luz y definiciones que van una vez en cada plano.
import { elipse, g } from '@libreria/personajes2d/index.js';
import { jugador, suelo } from './cuerpo.js';
import { DEFS_TROFEOS } from './trofeos.js';
import { DEFS_LUGARES } from './lugares.js';

const filo = (id, color, r) => `<filter id="${id}" x="-8%" y="-8%" width="116%" height="116%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="m"/><feFlood flood-color="${color}"/><feComposite in2="m" operator="in" result="f"/><feMerge><feMergeNode in="f"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
export const DEFS = `<defs>${DEFS_TROFEOS}${DEFS_LUGARES}${filo('puFilo', '#FFD75E', 5)}${filo('puFiloAzul', '#8FA6FF', 3)}
<filter id="puFigura" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix values=".4 .42 .12 0 .42  .34 .36 .1 0 .22  .1 .1 .04 0 .02  0 0 0 1 0"/></filter>
<filter id="puContraluz" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix in="SourceGraphic" values=".74 .04 .02 0 .0  .04 .75 .04 0 .01  .04 .06 .74 0 .07  0 0 0 1 0" result="o"/><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="m"/><feFlood flood-color="#9DB4FF"/><feComposite in2="m" operator="in" result="f"/><feMerge><feMergeNode in="f"/><feMergeNode in="o"/></feMerge></filter>
<filter id="puSombra" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix in="SourceGraphic" values=".16 .04 .02 0 .02  .03 .18 .03 0 .03  .04 .06 .3 0 .13  0 0 0 1 0" result="o"/><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="m"/><feFlood flood-color="#9DB4FF"/><feComposite in2="m" operator="in" result="f"/><feMerge><feMergeNode in="f"/><feMergeNode in="o"/></feMerge></filter></defs>`
  + '<style>[data-vc-personajes2d] rect[fill="url(#p2Pie)"]{opacity:.22}[data-vc-personajes2d] rect[fill="url(#p2Vineta)"]{opacity:.45}</style>';
const eje = (o) => (o.cara === 'espaldas' || o.cara === 'silueta' ? 463 : 452);
/** (x, y) = punto del cuadro donde cae la altura `ancla` del dibujo: 80 pelo, 400 ojos, 1040 dorsal, 2120 cintura. */
export const pon = (o, x, y, e, ancla = 400) => `<g transform="translate(${(x - eje(o) * e).toFixed(2)} ${(y - ancla * e).toFixed(2)}) scale(${e.toFixed(4)})">${jugador(o)}</g>`;
/** De cuerpo entero con las suelas en y, sea cual sea la pose. `sube` = altura del salto en px. */
export const dePie = (o, x, y, e, sube = 0, ancho = 620, filtro = '') => elipse(x, y - 5, ancho * e * (1 - Math.min(0.5, sube / 400)), 62 * e, '#041209', `opacity="${(0.55 - Math.min(0.3, sube / 500)).toFixed(2)}"`) + (filtro ? `<g filter="url(#${filtro})">` : '') + pon({ tinta: 17, ...o }, x, y - sube, e, suelo(o.pose)) + (filtro ? '</g>' : '');
/** Filo dorado del mundo QUIZÁ y filo frío de la noche. */
export const conFilo = (svg, id = 'puFilo') => `<g filter="url(#${id})">${svg}</g>`;
export const alfa = (o, svg) => (o <= 0.01 ? '' : `<g opacity="${Math.min(1, o).toFixed(3)}">${svg}</g>`);
export const zoom = (svg, z, x = 360, y = 460) => g(x, y, z, g(-x, -y, 1, svg));
