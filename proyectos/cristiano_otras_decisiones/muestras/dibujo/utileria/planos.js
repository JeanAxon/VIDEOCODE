// Gancho en cómic 2D: túnel de espaldas → pie junto a la línea → la meta → la bifurcación → la sombra más grande.
import { crear, caminar, cam, g, mz, sv, golpe, parpadea, actor, cuerpo, primerPlano, borroso, rect, elipse, txt, txtDecorado, centro, K, caido, llevar, calido } from '@libreria/personajes2d/index.js';
import { estadio, cesped, balon, copa, tunel, cartel, DEFS_MUESTRA } from './estadio.js';

// Camiseta granate con el 7, sin escudo ni marca. Pantalón corto, piel y media: un degradado con cortes secos.
const cristiano = crear({ base: 'hombre', nombre: 'cristiano', lentes: false, hombros: 1.1, grosor: 1.08, cintura: 0.94, piernas: 1.06, peinado: 'corto', prenda: 'camiseta',
  colores: { piel: '#D99A6C', pielOsc: '#A86B43', pielMed: '#CB8B5E', pielLuz: '#EBB48A', pelo: '#1C1412', peloLuz: '#4A352B', ceja: '#1C1412', ropa: '#C22B3A', ropaOsc: '#8A1A2B', puno: '#F5BE45', pantalon: 'url(#mPierna)', pantalonOsc: 'url(#mPiernaOsc)', zapato: '#F7F5EF', zapatoOsc: '#C9C6BC', suela: '#F5BE45' } });

const siete = (y, e, c = K.ambar) => txtDecorado('7', 0, y, e, c, `${centro} stroke="${K.tinta}" stroke-width="7" paint-order="stroke"`);
const con7 = (pose, { x, y, e, t, dy = 0 }) => cuerpo(cristiano, pose, { x, y, e, t }) + g(x, y + dy, e, siete(-430, 150));
const abiertos = (l) => ({ meta: [l * 250, -270, 40], polo: [0, 1, -0.4], mano: { dir: [l, -0.25, 0.3], pulgar: [0, -1, 0.2], cierre: 0.08, abre: 0.7 } });

export const PLANOS = {
  beat_01: [
    { en: 'inicio', svg: (t) => DEFS_MUESTRA + cam(estadio(560) + cesped(560), 1 + t * 0.05, 360, 560) + calido(360, 520, 420, 0.7) + tunel()
      + actor('cristiano', con7(caminar(t * 0.9, { guinada: 180 }), { x: 360, y: 1010 - t * 14, e: 0.92 - t * 0.03, t })) },
    { en: 'paso', svg: (t) => DEFS_MUESTRA + cesped(-200) + `<path d="M 470 -40 L 540 -40 L 700 1320 L 590 1320 Z" fill="${K.blanco}"/>` + elipse(640, 366, 60, 12, '#0B3A22') + g(640, 310, 1.45, balon(t * 40))
      + actor('cristiano', cam(cuerpo(cristiano, { guinada: 60, piernas: [{ flex: mz(4, 30, sv(t, 0, 0.6)), dobla: mz(4, 34, sv(t, 0, 0.6)) }, { flex: -6 }] }, { x: 230, y: 800, e: 1 }), 2.3, 230, 800)) },
    { en: 'mil', svg: (t, v) => { const k = golpe(t, 0.05), a = sv(t, 0, 0.35); return DEFS_MUESTRA + estadio(640) + cesped(640)
      + actor('meta', g(360, 250, 0.7 + 0.3 * k, cartel('1000', 'GOLES · LA META')))
      + actor('cristiano', cuerpo(cristiano, { guinada: 0, brazos: [-1, 1].map((l) => llevar(l, caido(l), abiertos(l), a)), piernas: [{ abd: 9 }, { abd: 9 }], cabeza: { cabecea: -6, ojo: parpadea(t, 0.7), boca: ['calma', 'sonrisa', a] } }, { x: 360, y: 1010, e: 0.72, t }) + g(360, 1010, 0.72, siete(-440, 110))) + g(500, 985, 1, balon(0)); } },
    { en: 'Pero', svg: (t) => DEFS_MUESTRA + borroso(estadio(700) + cesped(700), 14) + primerPlano(cristiano, { gira: mz(0, 18, sv(t, 0.1, 0.7)), cabecea: -6, mx: 0.35, my: -0.4, ojo: parpadea(t, 0.35), ceja: 0.25, boca: 'calma', luz: 0.8 }, { y: 470, e: 2.9, nombre: 'cristiano' }) },
    { en: 'carrera', svg: (t) => DEFS_MUESTRA + estadio(470, 0.35) + cesped(470) + caminos(sv(t, 0, 0.6)) + con7({ guinada: 180, brazos: [caido(-1), caido(1)], piernas: [{ abd: 6 }, { abd: 6 }], cabeza: { gira: mz(-30, 30, sv(t, 0.2, 0.9)) } }, { x: 360, y: 1012, e: 0.66, t }) },
    { en: 'todavía', svg: (t, v) => { const k = sv(t, 0.05, v.s('grande') + 0.4), giga = mz(0.7, 1.06, k); return DEFS_MUESTRA + estadio(700) + cesped(700) + calido(360, 430, 560, 0.9 * k)
      + `<g filter="url(#mOro)" opacity="${(0.85 * k).toFixed(2)}">${g(360, 1050, giga, cristiano.dibuja({ guinada: 0, brazos: [abiertos(-1), abiertos(1)], piernas: [{ abd: 9 }, { abd: 9 }] }))}</g>`
      + elipse(590, 852, 74, 13, '#0B3A22') + g(590, 850, 0.8 * golpe(t, 0.2), copa()) + actor('cristiano', con7({ guinada: 180, brazos: [caido(-1), caido(1)], piernas: [{ abd: 6 }, { abd: 6 }], cabeza: { cabecea: -18 * k } }, { x: 340, y: 1005, e: 0.5, t })); } },
  ],
};

/** Dos caminos que salen de sus pies: blanco y celeste. Los letreros son de madera, sin escudos. */
function caminos(p) {
  const via = (l, c, b) => `<path d="M ${360 + l * 10} 1015 C ${360 + l * 60} 820 ${360 + l * 130} 700 ${360 + l * 330} 480 L ${360 + l * 210} 480 C ${360 + l * 40} 690 ${360 - l * 40} 820 ${360 - l * 90} 1015 Z" fill="${c}" stroke="${b}" stroke-width="5"/>`;
  const letrero = (x, t, c, osc) => g(x, 420, p, elipse(0, 210, 34, 8, '#0B3A22') + rect(-9, 0, 18, 210, '#7A4E2B', `stroke="${K.tinta}" stroke-width="5"`) + rect(-140, -110, 280, 130, c, `rx="14" stroke="${K.tinta}" stroke-width="7"`) + txt(t[0], 0, -52, 46, osc, centro) + txt(t[1], 0, -6, 34, osc, centro));
  return via(-1, '#F7F5EF', '#C9C6BC') + via(1, '#8FD3FF', '#4F9BD0') + letrero(180, ['¿MADRID', 'HASTA 2022?'], '#F7F5EF', '#1E2140') + letrero(540, ['¿CITY', 'EN 2021?'], '#8FD3FF', '#1E2140');
}
