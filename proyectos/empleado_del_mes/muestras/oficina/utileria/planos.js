// Muestra A: la oficina de noche como escenario de comedia; todo lo cuenta el cuerpo del empleado.
import { cuerpo, primerPlano, sentar, actor, cam, fondoFijo, dedo, sv, borroso } from '@libreria/personajes2d/index.js';
import { empleado, jefe } from '../../comun/elenco.js';
import { DEFS, vineta, escritorio, portatil, papeles, cartel, relojPared } from '../../comun/piezas.js';
import { estrella, puertaBano, garrafon, silla } from '../../comun/utiles.js';

const lejos = fondoFijo({ lugar: 'oficina', hora: 'noche', camara: { horizonte: 500 }, cosas: [{ tipo: 'estante', x: -1.5, z: 5.2 }] }, 0.35);
const vacia = fondoFijo({ lugar: 'oficina', hora: 'noche', camara: { horizonte: 500 }, cosas: [] }, 0.45);
const tiembla = (t, f, a) => Math.sin(t * f) * a;
const sentado = (cabeza) => ({ ...sentar({ guinada: 0, brazos: 'mesa', cruza: true }), cabeza });

export const PLANOS = { beat_01: [
  { en: 'inicio', svg: (t, v) => {
    const k = v.s('ejemplar'); const pega = sv(t, k - 0.35, k); const fuera = sv(t, k + 0.35, k + 0.7);
    return DEFS + cam(lejos + silla(360, 850)
      + actor('tu', cuerpo(empleado, sentado({ boca: 'sonrisa', ojo: 1, ceja: 0.2, sudor: 0.4 }), { x: 360 + tiembla(t, 26, 1.6), y: 850, e: 0.78, t }))
      + escritorio(590) + papeles(180, 590, 13) + papeles(560, 590, 6) + portatil(360, 590, 0.86)
      + (t > k ? estrella(360, 372, 30 * (1.5 - 0.5 * sv(t, k, k + 0.2)), -8) : '')
      + (t > k - 0.36 && fuera < 1 ? dedo(jefe, 360 + (1 - pega) * 420 + fuera * 460, 372) : ''), 1.05 + t * 0.05, 360, 520) + vineta;
  } },
  { en: 'Llevas', svg: (t) => DEFS + borroso(vacia, 6) + relojPared(360, 150, 118, 6 + 4 * sv(t, 0.15, 1.15))
      + primerPlano(empleado, { boca: 'dientes', ceja: 0.6, sudor: 1, ojo: 1, my: -0.4 }, { x: 360 + tiembla(t, 40, 2), y: 590, e: 1.8, nombre: 'tu' })
      + estrella(350, 356, 40, -8) + vineta },
  { en: 'aguantando', svg: (t, v) => {
    const g = sv(t, v.s('ganas') - 0.2, v.s('ganas') + 0.2);
    const pose = { ...sentar({ guinada: 45, brazos: 'regazo', cruza: true }), incl: 6 + g * 8, cabeza: { gira: g * 25, boca: 'dientes', ceja: 1, sudor: 1 } };
    return DEFS + cam(vacia + puertaBano(500, 370, 130, 430) + cartel(565, 305, 'BAÑO', { w: 170, fondo: '#1F7A4D', tinta: '#F4FFE9', tam: 36 })
      + garrafon(412, 835, t) + silla(205, 860)
      + actor('tu', cuerpo(empleado, pose, { x: 205 + tiembla(t, 30, 4), y: 860, e: 0.78, t })), 1 + sv(t, 0, 2.2) * 0.1, 330, 620) + vineta;
  } },
  { en: 'jefe', svg: (t) => DEFS + vacia + '<path d="M360 -40L-60 1000H780z" fill="#FFE2A0" opacity=".2"/>'
      + primerPlano(jefe, { boca: 'dientes', ceja: 0.1, cabecea: 10, my: 1 }, { x: 360, y: 700 - sv(t, 0, 0.35) * 300, e: 1.75, nombre: 'jefe' })
      + cuerpo(empleado, sentado({ boca: 'dientes', ceja: 1, sudor: 1, my: -1 }), { x: 360 + tiembla(t, 34, 3), y: 965, e: 0.55, sombra: false })
      + escritorio(810, { x0: 40, x1: 680, alto: 400 }) + papeles(150, 810, 16) + papeles(580, 810, 9) + portatil(360, 810, 0.7) + vineta },
  { en: 'vejiga', svg: (t) => {
    const p = 0.5 + 0.5 * Math.sin(t * 14);
    return DEFS + `<rect width="720" height="1280" fill="#16060C"/><circle cx="360" cy="740" r="620" fill="url(#emRojo)" opacity="${0.35 + p * 0.2}"/>`
      + cam(`<g transform="translate(360 1060) scale(1.25)">${silla(0, 0)}</g>` + actor('tu', cuerpo(empleado, { ...sentar({ guinada: 0, brazos: 'regazo', cruza: true }), cabeza: { boca: 'dientes', ceja: 1, sudor: 1, ojo: 1, my: 1, cabecea: 8 } }, { x: 360 + tiembla(t, 46, 5), y: 1060, e: 1.25, sombra: false }))
      + `<circle cx="360" cy="790" r="${130 + p * 45}" fill="url(#emRojo)"/>`, 1 + sv(t, 0, 0.9) * 0.14, 360, 760) + vineta;
  } },
] };
