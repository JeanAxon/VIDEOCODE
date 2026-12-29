// Los mismos planos del gancho para las dos variantes del rostro. Los pies quedan por encima de los subtítulos.
import { caminar, g, mz, sv, golpe, parpadea, actor, cuerpo, borroso, elipse, caido, llevar, calido } from '@libreria/personajes2d/index.js';
import { estadio, cesped, balon, copa, cartel, DEFS_MUESTRA } from './estadio.js';
import { jugador, DEFS_ROPA } from './jugador.js';
export const DEFS = DEFS_MUESTRA + DEFS_ROPA;
const PIES = 862;
const abiertos = (l) => ({ meta: [l * 262, -262, 40], polo: [0, 1, -0.4], mano: { dir: [l, -0.2, 0.3], pulgar: [0, -1, 0.2], cierre: 0.08, abre: 0.6 } });
export const firme = { brazos: [-1, 1].map((l) => ({ ...caido(l), meta: [l * 112, 0, 26] })), piernas: [{ abd: 7 }, { abd: 7 }] };
const arriba = (l) => ({ meta: [l * 146, -418, 70], polo: [l, 0.5, -0.3], mano: { dir: [-l * 0.1, -1, 0.15], pulgar: [-l, 0, 0.3], cierre: 1, abre: 0 } });
export const celebra = { brazos: [arriba(-1), arriba(1)], piernas: [{ abd: 11 }, { abd: 11 }] };
/** Plano cercano: el mismo cuerpo, acercado hasta que la cara manda. (x, y) = centro de la cabeza. */
export const busto = (quien, gesto, { x = 360, y = 330, e = 3, guinada = 0, pose = firme } = {}) => { const h = quien.huesos; return cuerpo(quien, { ...pose, guinada, cabeza: gesto }, { x, y: y + (h.muslo + h.pierna + 26 - h.cabezaY) * e, e, sombra: false }); };

export function planos(variante) {
  const q = Object.fromEntries(['portugal', 'madrid', 'juventus', 'city'].map((k) => [k, jugador(k, variante)]));
  const cerca = jugador('portugal', variante, false); // en primer plano el 7 caería bajo los subtítulos
  return {
    cara: (t) => DEFS + borroso(estadio(700) + cesped(700), 14) + calido(560, 260, 420, 0.5) + actor('cristiano', busto(cerca, { gira: mz(-10, -4, sv(t, 0, 1)), ojo: parpadea(t, 0.95), boca: 'seguro' }, { y: 420, e: 2.9 + 0.1 * t, guinada: -8 })),
    espalda: (t) => DEFS + estadio(600) + cesped(600) + g(360, 160, 0.8, cartel('1000', 'GOLES · LA META')) + actor('cristiano', cuerpo(q.portugal, caminar(t * 0.9, { guinada: 180 }), { x: 360, y: PIES - 10 * t, e: 0.7, t })),
    meta: (t) => { const k = golpe(t, 0.05), a = sv(t, 0, 0.35), sube = celebra.brazos.map((b, i) => llevar(i ? 1 : -1, firme.brazos[i], b, a)); return DEFS + borroso(estadio(700) + cesped(700), 8) + actor('meta', g(360, 130, 0.5 + 0.2 * k, cartel('1000', 'GOLES · LA META')))
      + actor('cristiano', busto(q.portugal, { boca: 'grito', gira: 5, ojo: parpadea(t, 0.9) }, { y: 480, e: 1.75 + 0.06 * t, pose: { ...celebra, brazos: sube } })); },
    duda: (t) => DEFS + borroso(estadio(700) + cesped(700), 14) + actor('cristiano', busto(cerca, { gira: mz(24, 30, sv(t, 0.05, 0.5)), boca: 'pensativo', ojo: parpadea(t, 0.8) }, { y: 420, e: 2.7, guinada: 6 })),
    equipos: (t) => DEFS + estadio(560) + cesped(560) + [['madrid', 140], ['city', 580], ['juventus', 360]].map(([k, x], i) => { const p = golpe(t, i * 0.14, 0.36), centro = i === 2; return cuerpo(q[k], { ...firme, guinada: (360 - x) * 0.07, cabeza: { boca: centro ? 'sonrisa' : 'seguro' } }, { x: mz(360, x, p), y: PIES - (centro ? 0 : 34), e: centro ? 0.74 : 0.66, t, fase: i }); }).join(''),
    mayor: (t, v) => { const k = sv(t, 0.05, v.s('grande') + 0.4); return DEFS + estadio(640) + cesped(640) + calido(360, 400, 560, 0.9 * k)
      + `<g filter="url(#mOro)" opacity="${(0.85 * k).toFixed(2)}">${g(360, PIES + 20, mz(0.7, 1, k), q.portugal.dibuja({ ...firme, brazos: [abiertos(-1), abiertos(1)], piernas: [{ abd: 11 }, { abd: 11 }] }))}</g>`
      + elipse(596, PIES - 28, 70, 12, '#0B3A22') + g(596, PIES - 30, 0.72 * golpe(t, 0.2), copa()) + actor('cristiano', cuerpo(q.portugal, { ...firme, guinada: 180, cabeza: { cabecea: -6 * k } }, { x: 340, y: PIES, e: 0.52, t })); },
  };
}
