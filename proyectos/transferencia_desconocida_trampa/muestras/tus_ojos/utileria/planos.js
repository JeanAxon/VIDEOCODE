// Muestra «Visto con tus ojos»: la cámara eres tú. Son tus manos y te miran a ti.
import { actor, alOido, borroso, cam, caido, cuerpo, dedo, golpe, movil, sostiene, sv, temblor } from '@libreria/personajes2d/index.js';
import { g, rect, txt, K, centro, lin } from '@libreria/personajes2d/trazos.js';
import { agente, comerciante, tu } from '../../comun/elenco.js';
import { caja, carpeta, cocina, cuentaCel, depositoCel, despacho, lampara, llamadaCel, mostrador, tienda, velo } from '../../comun/piezas.js';

const empuja = (l, p) => ({ meta: [l * 134, -222 + 26 * p, 90], polo: [l, 0.6, 0], mano: { dir: [l * 0.35, -0.9, 0.2], pulgar: [-l * 0.8, -0.2, 0.3], cierre: 0.2, abre: 0.5 } });
const alPecho = (l) => ({ meta: [l * -6, -140, 92], polo: [l, 0.6, 0.1], mano: { dir: [-l * 0.9, -0.3, 0.1], pulgar: [0, -1, 0.2], cierre: 0.15, abre: 0.3 } });
const apoyada = (l) => ({ meta: [l * 104, -40, 110], polo: [l, 0.4, 0], mano: { dir: [-l * 0.3, 0.3, 0.9], pulgar: [-l, 0, 0], cierre: 0.1, abre: 0.4 } });
const enTusManos = (pantalla, y, manos = [-1, 1]) => sostiene(tu, g(360, y, 1.28, pantalla), { x: 360, y: y + 150, medio: 196, e: 2.6, manos });

export const PLANOS = {
  beat_01: [
    // Quien investiga te mira y te pone delante la carpeta con tu nombre.
    { en: 'inicio', svg: (t) => { const p = sv(t, 0, 0.5), cae = golpe(t, 0.34, 0.26); return cam(despacho + lampara(110, 120, 380) + actor('agente', cuerpo(agente, { incl: 5 * p, cabeza: { ceja: -0.8, boca: 'seria', cabecea: 6, parpado: 0.2 }, brazos: [empuja(-1, p), empuja(1, p)] }, { x: 360, y: 1150, e: 1.28, t, sombra: false })) + mostrador(610, '#6E5136', '#4A3422') + g(360, 600 + 44 * sv(t, 0, 0.3), 0.94 + 0.06 * sv(t, 0, 0.3), carpeta(tu, { sella: cae }), 1.5), 1.02 + 0.09 * sv(t, 0, 1.3), 360, 420); } },
    // Lo que hiciste: querer devolverlo.
    { en: 'por', svg: (t, v) => { const llega = sv(t, 0.15, v.s('devolver') + 0.2); return borroso(cocina, 6) + enTusManos(depositoCel({ pulsa: sv(t, v.s('devolver') + 0.15, v.s('devolver') + 0.3) }), 440, [-1]) + dedo(tu, 380 + 150 * (1 - llega), 620 + 260 * (1 - llega), { e: 2.5, l: 1 }); } },
    // De dónde salió: cayó solo.
    { en: 'dinero', svg: (t, v) => { const c = v.s('cayó'), cae = golpe(t, c, 0.36); return cam(borroso(cocina, 6) + enTusManos(cuentaCel(), 440) + (t > c - 0.02 ? g(360, 520 - 640 * (1 - cae), 1, rect(-250, -100, 500, 200, K.verde, `rx="34" ${lin}`) + txt('+$900', 0, 22, 140, K.tinta, centro) + txt('POR ERROR', 0, 78, 46, K.tinta, centro), -4) : ''), 1 + 0.1 * v.p, 360, 440, temblor(t, 3 * sv(t, c, c + 0.1) * (1 - sv(t, c + 0.3, c + 0.7)))); } },
  ],
  beat_02: [
    // Estás en su tienda, del lado del cliente.
    { en: 'inicio', svg: (t, v) => { const si = Math.max(0, Math.sin((t - v.s('aceptó')) * 9)) * sv(t, v.s('aceptó') - 0.1, v.s('aceptó') + 0.1); return cam(tienda + actor('comerciante', cuerpo(comerciante, { guinada: -10, cabeza: { boca: ['media', 'sonrisa', sv(t, 0.6, 1.2)], ceja: 0.6, cabecea: 14 * si }, brazos: [alPecho(-1), alOido(1, movil(0, true))] }, { x: 360, y: 1130, e: 1.34, t, sombra: false })) + mostrador(730) + caja(120, 734, 1.1), 1 + 0.04 * v.p, 360, 420); } },
    // Mismo sitio, misma cámara: se apaga la luz y ya hay alguien investigando. Al decir «a ti», las dos te miran.
    { en: 'terminó', svg: (t, v) => { const inv = v.s('investigación'), ti = v.s('A'), m = sv(t, ti, ti + 0.35), cae = golpe(t, inv - 0.1, 0.34);
      return cam(tienda + velo('#0A0E26', 0.62) + lampara(360, 50, 360)
        + actor('comerciante', cuerpo(comerciante, { guinada: 20 * (1 - m), cabeza: { ojo: 1.12, ceja: 1, sudor: 1, boca: ['seria', 'abierta', sv(t, 0.6, 1) * (1 - m)], cabecea: 12 * (1 - m), my: 0.6 * (1 - m) }, brazos: [alPecho(-1), alPecho(1)] }, { x: 200, y: 1130, e: 1.22, t, sombra: false }))
        + cuerpo(agente, { guinada: -28 * (1 - m), cabeza: { ceja: -0.7, boca: 'seria', gira: -14 * (1 - m) }, brazos: [apoyada(-1), caido(1)] }, { x: 530, y: 1110, e: 1.22, t, fase: 3, sombra: false })
        + mostrador(630) + g(360, 650 - 260 * (1 - cae), 0.86, carpeta(comerciante, { sella: sv(t, inv + 0.3, inv + 0.5) }), 2 - 14 * (1 - cae)), 1 + 0.1 * m, 360, 470); } },
    // Y suena el tuyo.
    { en: 'una#3', svg: (t) => { const sube = golpe(t, 0, 0.4), vib = temblor(t, 5, 14); return borroso(cocina, 6) + velo('#0A0E26', 0.3) + g(vib, 700 * (1 - sube), 1, actor('llamada', enTusManos(llamadaCel(t), 440))); } },
  ],
};
