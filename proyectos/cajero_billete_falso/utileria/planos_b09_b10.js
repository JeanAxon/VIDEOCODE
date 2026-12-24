// Tomas 33 a 40 · beats 9 y 10: tal vez sea bueno, y el cajón que espera.
import { mz, sv, ida, golpe, parpadea, actor, cuerpo, primerPlano, caminar, brillo, calido, borroso, cam, g, rect, elipse, txt, centro, K, lin, cajeroDePie, dedo, fondoFijo } from '@libreria/personajes2d/index.js';
import { senor } from './elenco.js';
import { billeteK, papel, bolsa, selloFalso, cajonDentro } from './piezas.js';
import { cieloBanco, fachada, placaFaro } from './lugares.js';
import { pose, pasar, manoEn, pulgarEncima, VACIA, reposo, muestra, cerca, alto, lleva } from './poses.js';

const cocina = fondoFijo({ lugar: 'cocina', hora: 'noche', cosas: [{ tipo: 'nevera', x: 1.25, z: 4.4 }, { tipo: 'reloj', x: -1.1, z: 4.55, alto: 210, hora: 11, minuto: 20 }] }, 0.18);
const CUARTO = (hora) => fondoFijo({ lugar: 'dormitorio', hora, cosas: [{ tipo: 'cama', x: -0.9, z: 4.25 }], suelo: { tipo: 'cuarto', pared: '#B7A6DA', piso: '#8C6A58', ventana: { x: -0.35, w: 1.3, cortina: '#7C5AC6' } } }, hora === 'noche' ? 0.22 : 0);
const amanecer = fondoFijo({ lugar: 'calle', hora: 'amanecer' });
/** Cómoda con un cajón que deja ver un resplandor verde. y = suelo. */
const comoda = (x, y, brilla) => g(x, y, 1, elipse(0, 0, 190, 18, '#05060D', 'opacity=".45"') + rect(-160, -300, 320, 290, '#8A5A3B', lin) + rect(-176, -322, 352, 30, '#B98452', lin) + [-276, -186, -96].map((d, i) => rect(-140, d, 280, 76, i ? '#754A2F' : '#9C6A47', `rx="8" ${lin}`) + `<circle cy="${d + 40}" r="11" fill="${K.ambar}" ${lin}/>`).join('')
  + (brilla > 0 ? `<g opacity="${brilla.toFixed(2)}">${rect(-134, -284, 268, 13, K.lima, 'rx="6"')}<linearGradient id="cbfResplandor" gradientUnits="userSpaceOnUse" x1="0" y1="-271" x2="0" y2="-60"><stop offset="0" stop-color="${K.lima}" stop-opacity=".34"/><stop offset=".45" stop-color="${K.lima}" stop-opacity=".12"/><stop offset="1" stop-color="${K.lima}" stop-opacity="0"/></linearGradient><path d="M -134 -271 H 134 L 160 -150 V -60 H -160 V -150 Z" fill="url(#cbfResplandor)"/></g>` : '') + rect(-150, -392, 12, 72, K.ambarOsc, lin) + `<path d="M -186 -392 L -170 -452 H -118 L -102 -392 Z" fill="${K.ambar}" ${lin}/>`);
const calcetin = (x, y, e, c, rot) => g(x, y, e, `<path d="M -26 -70 H 26 V 6 Q 30 26 62 34 Q 88 42 80 66 Q 72 82 30 78 Q -26 74 -26 30 Z" fill="${c}" ${lin}/><path d="M -26 -46 H 26 M -26 -28 H 26" stroke="${K.blanco}" stroke-width="8"/>`, rot);
const lampara = (y) => rect(354, -60, 12, y + 40, K.tinta) + `<path d="M 300 ${y} H 420 L 500 ${y + 100} H 220 Z" fill="${K.naranja}" ${lin}/>` + elipse(360, y + 102, 138, 18, '#FFF3CF', lin) + `<circle cx="360" cy="${y + 118}" r="40" fill="#FFF8E2"/>`;

export default {
  beat_09: [
    { n: 33, titulo: '¿Y si es bueno?', foto: ['bueno', 0.22], en: 'inicio', svg: (t, v) => {
      // El sello levanta una esquina en «billete», se suelta y cae acelerando hasta salir del cuadro.
      const q = sv(t, v.s('billete'), v.s('bueno') + 0.35), pela = sv(t, v.s('billete') - 0.05, v.s('billete') + 0.28), cae = Math.max(0, (t - v.s('billete') - 0.28) / 0.44), i = golpe(t, v.s('bueno'), 0.3), duda = sv(t, v.s('bueno') + 0.4, v.s('bueno') + 0.6), c = { x: 270, y: 1330, e: 1.5 };
      const p = pose(senor, { guinada: 16, cabeza: { gira: 10, cabecea: 8, mx: 0.55 + 0.15 * duda, my: mz(0.55, -0.7, duda), ojo: 1.08 * parpadea(t, 0.35, v.s('bueno') + 0.45), ceja: 0.6 + 0.3 * duda, boca: ['seria', 'media', q] } }, reposo(-1, 16), { ...muestra(1), objeto: VACIA }, t), [x, y] = manoEn(senor, p, c, 1);
      return cocina + calido(360, 300, 480, 0.55) + actor('senor', cuerpo(senor, p, c)) + actor('billete', billeteK(x + 34, y - 28, 1.28, 6)) + pulgarEncima(senor, p, c, 1)
        + g(mz(x + 40, 605, Math.min(1.4, cae)), mz(y - 28, 762, cae * cae), 1.1, selloFalso(1, mz(-5, 2, pela) + 29.5 * cae) + (pela > 0.05 ? `<path d="M 66 24 L ${66 - 28 * pela} 24 L 66 ${24 - 22 * pela} Z" fill="#B83A1B" stroke="${K.blanco}" stroke-width="3" transform="rotate(${mz(-5, 2, pela) + 29.5 * cae})"/>` : '')) + (i > 0 ? g(600, 205, 0.4 + 0.6 * i, txt('?', 0, 70, 210, K.lima, `${centro} stroke="${K.tinta}" stroke-width="16" paint-order="stroke"`), 8) : '');
    } },
    { n: 34, titulo: 'Lo mira con calma', foto: ['raro', 0.25], en: 'parezca', svg: (t, v) => {
      const r = sv(t, v.s('raro') - 0.15, v.s('raro') + 0.25), llega = sv(t, 0, 0.3), rev = sv(t, v.s('raro') + 0.32, v.s('raro') + 0.62), c = { x: 226, y: 1660, e: mz(1.9, 1.98, llega) + 0.1 * r, sombra: false };
      const p = pose(senor, { guinada: 10, cabeza: { ladea: 11 * r, gira: 8, cabecea: 10, mx: 0.45 + 0.3 * rev, my: 0.7 - 0.25 * rev, ojo: mz(1, 0.72, r) * parpadea(t, 0.16), parpado: 0.55 * r, ceja: mz(0.4, -0.1, r), boca: 'media' } }, reposo(-1, 10), { ...muestra(1), objeto: VACIA }, t), [x, y] = manoEn(senor, p, c, 1);
      return borroso(cocina, 6) + calido(360, 260, 460, 0.7) + actor('senor', cuerpo(senor, p, c)) + actor('billete', billeteK(x - 30, y - 58, 1.5, -6 + 11 * rev)) + pulgarEncima(senor, p, c, 1);
    } },
    { n: 35, titulo: 'Toca el relieve', foto: ['relieve', 0.2], en: 'Toca', svg: (t, v) => {
      // Los surcos se levantan solo por donde ya pasó la yema; al final vuelve atrás para comprobarlo.
      const p = sv(t, 0.12, v.s('relieve') + 0.35), vuelve = sv(t, v.s('relieve') + 0.36, v.dur + 0.05), x = mz(180, 430, p) - 150 * vuelve, llega = golpe(t, -0.04, 0.22), corte = mz(40, 620, p), alza = sv(t, 0.2, v.s('relieve') + 0.1), papelon = (relieve) => billeteK(700, 380, 7.4, -4, { relieve, tinta: 2.5 });
      return cam(actor('billete', papelon(0) + (alza > 0 ? `<clipPath id="cbfSurcos"><rect x="-60" y="-60" width="${(corte + 60).toFixed(1)}" height="1400"/></clipPath><g clip-path="url(#cbfSurcos)">${papelon(alza)}</g>` : '')), 1.02, 360, 400) + brillo(300, 300, 380, 0.35) + dedo(senor, x, 430 + Math.sin(t * 7) * 6 + 420 * (1 - llega), { e: 4.2 });
    } },
    { n: 36, titulo: 'A contraluz', foto: ['contraluz', 0.38], en: 'compáralo', svg: (t, v) => {
      const sube = sv(t, 0.02, 0.5), f = sv(t, v.s('contraluz') - 0.05, v.s('contraluz') + 0.3), nos = sv(t, v.dur - 0.42, v.dur - 0.22), otro = sv(t, v.s('igual') - 0.1, v.s('igual') + 0.2) * (1 - nos), c = // tras mirar el faro vuelve al billete que no lo tiene: duda, sin veredicto
        { x: 360, y: 1290, e: 1.34, sombra: false };
      const p = pose(senor, { guinada: 0, cabeza: { cabecea: mz(6, -6, sube), my: mz(0.4, -0.75, sube), mx: mz(0.6, -0.6, otro), gira: mz(10, -10, otro), ojo: 1.1 * parpadea(t, v.dur - 0.36), ceja: 0.5 + 0.35 * nos, boca: ['media', 'seria', 0.5 * nos], luz: 0.1 } }, pasar({ ...cerca(-1), ante: [-0.4, -0.12, 0.6], objeto: VACIA }, alto(-1), sube), pasar({ ...cerca(1), ante: [0.4, -0.12, 0.6], objeto: VACIA }, alto(1), sube), t), [ax, ay] = manoEn(senor, p, c, -1), [bx, by] = manoEn(senor, p, c, 1), luz = sv(t, 0.3, v.s('contraluz') + 0.1);
      return borroso(cocina, 14) + rect(-60, -60, 840, 1400, '#1A1430', 'opacity=".35"') + calido(360, 210, 520, 1.3) + lampara(-6) + actor('senor', cuerpo(senor, p, c))
        + g(ax - 4, ay - 46, 1, `<g transform="scale(1.6)">${papel({ numero: 'F2 716 904' })}<g opacity="${luz.toFixed(2)}">${papel({ luz: 1, faro: f, numero: 'F2 716 904' })}</g></g>`, -4) + g(bx + 4, by - 46, 1, `<g transform="scale(1.6)">${actor('billete', `${papel()}<g opacity="${luz.toFixed(2)}">${papel({ luz: 1 })}</g>`)}</g>`, 4) + pulgarEncima(senor, p, c, -1) + pulgarEncima(senor, p, c, 1);
    } },
  ],
  beat_10: [
    { n: 37, titulo: 'Pasan los días', foto: ['días', 0.1], en: 'inicio', svg: (t, v) => {
      // Día, noche, día y noche: solo tres cambios de luz, cada uno un fundido de 0,32 s (con cortes secos parpadeaba más de lo que permite WCAG).
      const cambios = [v.s('solo') - 0.04, v.s('para') - 0.04, v.s('reclamar') + 0.23], f = cambios.map((a) => sv(t, a, a + 0.32)), foto = v.s('días') + 0.1;
      const x = [mz(190, 330, t / 0.84), 303.875 - 150 * (t - foto), mz(130, 300, (t - cambios[1]) / 0.87)];
      const cuarto = (i) => cam(CUARTO(i % 2 ? 'noche' : 'dia'), 1.3, 330, 752, 0, -140) + (i % 2 ? calido(440, 520, 260, 0.7) : ''), vela = (s, o) => (o > 0.999 ? s : o > 0.001 ? `<g opacity="${o.toFixed(3)}">${s}</g>` : '');
      const el = (i, o) => { // se va en la primera mitad del fundido y vuelve en la segunda; la última noche ya no hay nadie: la cámara va hacia el cajón que brilla
        const s = i < 3 && o > 0.001 ? cuerpo(senor, { ...caminar(t * 1.6, { guinada: i % 2 ? -66 : 66 }), cabeza: { cabecea: 4, ojo: i % 2 ? 0.6 : 1, boca: i % 2 ? 'seria' : 'calma' } }, { x: x[i], y: 1000, e: 0.86 }) : '';
        return s && vela(o >= 0.5 ? actor('senor', s) : s, o);
      };
      const i = f.filter((p) => p > 0.999).length, p = f[i] || 0, entra = sv(t, v.s('reclamar') + 0.05, v.dur), brilla = mz(0.5 + 0.36 * f[0], 0.8 + 0.2 * Math.cos((t - cambios[2]) * 9), f[2]);
      return cam(cuarto(i) + (p > 0 ? vela(cuarto(i + 1), p) : '') + el(i, 1 - sv(p, 0, 0.55)) + el(i + 1, sv(p, 0.45, 1)) + comoda(546, 960, brilla), 1 + 0.75 * entra, 546, 700, -150 * entra, -170 * entra);
    } },
    { n: 38, titulo: 'Sigue en tu cajón', foto: ['cajón', 0.3], en: 'Pero', svg: (t, v) => {
      // Una rendija, dos tirones porque está atascado, luego el cajón se abre entero con la habitación vacía, y la cara sube de golpe ya con la boca del cajón despejada.
      const s = v.s('sigue'), a = 0.16 * sv(t, 0.02, 0.3) + 0.12 * ida(t, 0.42, 0.5, 0.53, 0.64) + 0.16 * ida(t, 0.7, 0.78, 0.81, 0.93) + 0.84 * sv(t, s - 0.12, s + 0.22), asoma = golpe(t, v.s('cajón') - 0.16, 0.26), o = golpe(t, v.s('cajón'), 0.25), abre = sv(t, v.s('cajón') - 0.02, v.s('cajón') + 0.14);
      const fuera = rect(-60, -60, 840, 1000, '#FFE2A0') + (asoma > 0 ? primerPlano(senor, { cabecea: 10, my: 0.75, ojo: mz(0.7, 1.35, o) * parpadea(t, v.s('cajón') + 0.62), ceja: 1, boca: ['seria', 'abierta', abre], luz: 0.2 }, { x: 360, y: 318 + 420 * (1 - asoma), e: 1.42, nombre: 'senor' }) : '');
      return cajonDentro(a, actor('senor', fuera), calcetin(120, 770, 1.35, K.azul, -24) + calcetin(600, 800, 1.3, K.naranja, 28) + rect(-60, 520, 840, 900, '#05040A', `opacity="${Math.max(0, 0.42 - a * 0.5).toFixed(2)}"`) + `<ellipse cx="362" cy="742" rx="230" ry="34" fill="#05040A" opacity=".45"/>` + g(360, 676, 1, actor('billete', papel()), -5).replace('scale(1.0000)', 'scale(2.15)'), { y0: 110, y1: 500 });
    } },
    { n: 39, titulo: 'Sale hoy mismo', foto: ['mismo', 0.1], en: 'Ve', svg: (t, v) => {
      const k = t / v.dur, m = ida(t, v.s('mismo') - 0.05, v.s('mismo') + 0.1, v.dur, v.dur + 1), c = { x: mz(250, 320, k), y: 1030, e: mz(1.02, 1.12, k) }, andar = caminar(0.1 + t * 1.5, { guinada: 40, enojo: 0.25 });
      const p = pose(senor, { ...andar, cabeza: { gira: -14, mx: 0.4 * m, my: 0.4 * m, ceja: -0.55, boca: 'seria' } }, reposo(-1, 40), lleva(1, g(0, 78, 0.84, actor('billete', bolsa(g(0, 8, 1.2, papel()))), 3 + 4 * Math.sin((t - v.s('mismo') - 0.1) * 9))), t); p.brazos[0] = caminar(1.25 - 0.25 * Math.cos((t - v.s('mismo') - 0.1) * 9.4), { guinada: 40, enojo: 0.25 }).brazos[0]; // el brazo libre va hacia atrás y vuelve: nunca cruza el vientre
      return cam(amanecer, 1.08 + k * 0.06, 360 - k * 60, 500) + rect(-60, -60, 840, 1400, '#FF9D6B', 'opacity=".12"') + actor('senor', cuerpo(senor, p, c));
    } },
    { n: 40, titulo: 'El mismo faro', foto: ['cajero', 0.25], en: 'banco', svg: (t, v) => {
      const p = sv(t, 0.05, v.s('cajero')), k = sv(t, v.s('cajero') - 0.05, v.s('cajero') + 0.15), z = 5.4 ** (1 - p), va = sv(t, v.s('cajero') - 0.02, v.s('cajero') + 0.16), une = sv(t, v.s('cajero') + 0.1, v.s('cajero') + 0.2), late = (t - v.s('cajero') - 0.27) / 0.42, aro = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${K.lima}" stroke-width="11" opacity="${o.toFixed(2)}"/>` + (late > 0 && late < 1 ? `<circle cx="${x}" cy="${y}" r="${r + 60 * late}" fill="none" stroke="${K.lima}" stroke-width="7" opacity="${(1 - late).toFixed(2)}"/>` : '');
      // Primero se enciende el faro del cajero, los puntos viajan y encienden el de la fachada.
      return `<g transform="translate(${mz(360, 552, p).toFixed(2)} ${mz(400, 452, p).toFixed(2)}) scale(${z.toFixed(4)}) translate(-552 -452)">` + cieloBanco + actor('banco', g(-60, 20, 0.86, fachada())) + rect(-60, 890, 840, 500, '#A8AEBF') + brillo(552, 640, 260, 0.6) + actor('cajero', cajeroDePie(552, 1040, 0.66, { etiqueta: 'Tu retiro', saldo: '100', lejos: true }) + placaFaro(552, 452, 0.86)) + aro(249.6, 137, 66, une) + aro(552, 452, 66, k)
        + `<clipPath id="cbfUne"><rect x="280" y="${mz(400, 120, va).toFixed(1)}" width="300" height="300"/></clipPath><path clip-path="url(#cbfUne)" d="M 316 156 Q 500 190 540 376" fill="none" stroke="${K.lima}" stroke-width="10" stroke-dasharray="4 24" stroke-linecap="round" opacity="${k.toFixed(2)}"/></g>`;
    } },
  ],
};

