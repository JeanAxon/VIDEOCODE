// Muestra «Los dos lados de la llamada»: la pantalla se parte y se ve a quien contesta y a quien llama.
import { actor, alaCabeza, alOido, amenaza, caido, cam, cuerpo, golpe, llevar, movil, sv, temblor } from '@libreria/personajes2d/index.js';
import { g, txt, rect, K, centro, lin } from '@libreria/personajes2d/trazos.js';
import { agente, comerciante, hombre, tu } from '../../comun/elenco.js';
import { caja, carpeta, cocina, cuartoOscuro, depositoCel, despacho, lampara, llamadaCel, luzCara, luzTibia, mirandoCel, mitades, mostrador, tienda, velo } from '../../comun/piezas.js';

const alPecho = (l) => ({ meta: [l * -6, -140, 92], polo: [l, 0.6, 0.1], mano: { dir: [-l * 0.9, -0.3, 0.1], pulgar: [0, -1, 0.2], cierre: 0.15, abre: 0.3 } });
const mirada = (t) => ({ ojo: 1.12, ceja: 1, sudor: 1, mx: Math.sin(t * 5) * 0.3 });

const cuartoOscuroEn = (x) => g(x - 360, 0, 1, cuartoOscuro);
const busto = (x, e) => ({ x, y: 330 + 700 * e, e, sombra: false });
const ladoHombre = (t, x, gesto, brazos, e = 1.5) => cuartoOscuroEn(x) + luzCara(x, 400, 360, 0.6) + actor('hombre', cuerpo(hombre, { guinada: -14, cabeza: gesto, brazos }, { ...busto(x, e), t, fase: 2 }));
const ladoTu = (t, x, gesto, brazos, guinada = 14, e = 1.5, detras = '') => g(x - 360, 0, 1, cocina) + luzTibia(x, 400, 380, 0.35) + detras + actor('tu', cuerpo(tu, { guinada, cabeza: gesto, brazos }, { ...busto(x, e), t }));
const alOidoDer = alOido(1, movil(0, true));
const celBajo = (l = 1) => mirandoCel(l, movil(0, true), { alto: -70, x: 40 });
const tocaBoton = (p) => ({ meta: [160 + 10 * p, -46 - 10 * p, 110], polo: [0.4, 1, 0], mano: { dir: [0.8, -0.6, 0.2], pulgar: [0, -1, 0.2], cierre: 0.9, senala: 1 } });

export const PLANOS = {
  beat_01: [
    // La consecuencia primero: ya está al otro lado del escritorio y la carpeta lleva su cara.
    { en: 'inicio', svg: (t) => { const cae = golpe(t, 0.34, 0.26); return cam(despacho + lampara(118, 120, 380) + actor('tu', cuerpo(tu, { cabeza: { ...mirada(t), boca: 'abierta', cabecea: 5 }, brazos: [alaCabeza(-1), alaCabeza(1)] }, { x: 372 + temblor(t, 1.8), y: 1150, e: 1.28, t, sombra: false })) + mostrador(610, '#6E5136', '#4A3422') + g(360, 640, 0.98, carpeta(tu, { sella: cae }), -2), 1.02 + 0.06 * sv(t, 0, 0.9), 360, 420); } },
    // El motivo: solo quería devolverlo.
    { en: 'por', svg: (t, v) => { const d = v.s('devolver'), toca = sv(t, d - 0.1, d + 0.15); return ladoTu(t, 180, { boca: ['calma', 'sonrisa', sv(t, 0, 0.3)], ceja: 0.6, gira: 22, cabecea: 10, mx: 0.6, my: 0.5 }, [caido(-1), tocaBoton(toca)], 16, 1.35, g(540, 500, 1.1, depositoCel({ pulsa: toca }), 3)); } },
    // Se abre la línea: al otro lado hay alguien esperando.
    { en: 'dinero', svg: (t, v) => { const x = 760 - 400 * golpe(t, 0.02, 0.36), c = v.s('cayó'), cae = golpe(t, c, 0.3);
      return mitades(ladoTu(t, 175, { boca: 'sonrisa', ceja: 0.7, gira: 8, cabecea: 9, my: 0.4 }, [caido(-1), celBajo()]),
        ladoHombre(t, 528, amenaza(sv(t, 0.3, 0.9), { gira: -18 }), [caido(-1), alOidoDer], 1.38), x, t)
        + (t > c ? g(196, 590 - 700 * (1 - cae), 1, rect(-172, -66, 344, 132, K.verde, `rx="26" ${lin}`) + txt('+$900', 0, 34, 98, K.tinta, centro), -4) : ''); } },
  ],
  beat_02: [
    { en: 'inicio', svg: (t, v) => { const a = v.s('aceptó'), si = Math.max(0, Math.sin((t - a) * 9)) * sv(t, a - 0.1, a + 0.1);
      return mitades(tienda + actor('comerciante', cuerpo(comerciante, { guinada: 12, cabeza: { boca: ['media', 'sonrisa', sv(t, 0.5, 1)], ceja: 0.6, cabecea: 16 * si }, brazos: [alOido(-1, movil(0, true)), alPecho(1)] }, { x: 215, y: 1230, e: 1.32, t, sombra: false })) + mostrador(740) + caja(92, 744, 0.95),
        cuartoOscuroEn(560) + velo('#7F86D6', 0.42) + `<g filter="url(#p2Negro)">${cuerpo(hombre, { guinada: -14, brazos: [caido(-1), alOidoDer] }, { ...busto(560, 1.4), t })}</g>`, 440 - 30 * v.p, t); } },
    { en: 'terminó', svg: (t, v) => { const inv = v.s('investigación'), cae = golpe(t, inv - 0.12, 0.3);
      return cam(despacho + lampara(200, 90, 300) + actor('comerciante', cuerpo(comerciante, { guinada: 22, cabeza: { ojo: 1.12, ceja: 1, boca: ['seria', 'abierta', sv(t, 0.6, 1)], cabecea: 12, my: 0.6, sudor: 1 }, brazos: [alPecho(-1), alPecho(1)] }, { x: 205, y: 1150, e: 1.25, t, sombra: false }))
        + cuerpo(agente, { guinada: -28, cabeza: { ceja: -0.5, boca: 'seria', gira: -10 }, brazos: [caido(-1), caido(1)] }, { x: 548, y: 1120, e: 1.25, t, fase: 3, sombra: false })
        + mostrador(640, '#6E5136', '#4A3422') + g(360, 668 - 260 * (1 - cae), 0.86, carpeta(comerciante, { sella: sv(t, inv + 0.2, inv + 0.4) }), 2 - 14 * (1 - cae)), 1 + 0.05 * v.p, 360, 520); } },
    { en: 'A', svg: (t, v) => { const mira = sv(t, 0.1, 0.4); return cam(ladoTu(t, 360, { gira: 26 * (1 - mira), cabecea: 14 * (1 - mira), ojo: 1 + 0.12 * mira, ceja: mira, boca: ['calma', 'seria', mira] }, [caido(-1), llevar(1, caido(1), alPecho(1), mira)], 0, 1.7), 1.12 + 0.12 * v.p, 360, 330); } },
    { en: 'una#3', svg: (t) => { const vib = temblor(t, 4, 14);
      return mitades(g(0, -70, 1, ladoTu(t, 158, { gira: 14, cabecea: 12, ceja: 1, ojo: 1.1, boca: 'seria', mx: 0.6, my: 0.6 }, [caido(-1), caido(1)], 14, 1.35)),
        g(0, -70, 1, ladoHombre(t, 545, amenaza(1, { gira: -16 }), [caido(-1), alOidoDer], 1.3)), 760 - 400 * golpe(t, 0.02, 0.36), t)
        + g(360 + vib, 632 + 260 * (1 - golpe(t, 0.1, 0.32)), 0.87, llamadaCel(t), vib * 0.6); } },
  ],
};
