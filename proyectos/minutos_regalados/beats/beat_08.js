// Beat 08 — Fuga 3: WhatsApp a las 9 PM con vibración y alertas rápidas.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel, crearCintaPapel } from '../utileria/propsPiloto.js';
import { crearTelefonoNoche, crearBurbujaChat, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_08;
const tB = A.tBomba ?? 1.2;

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: '#E3F2FD',
  titular: { texto: 'FUGA 3: MENSAJES DE NOCHE', palabraAcento: 'DE NOCHE', colorAcento: C.violeta },
  bomba: { texto: '21:00 HRS', fondo: C.violeta, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(7, { semilla: 88 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [0.6, -0.6],
    punch: [{ t: 1.5, amp: 0.07 }, { t: 3.1, amp: 0.08 }, { t: 5.1, amp: 0.09 }],
    sacudidas: [[3.1, 0.16, 11], [5.1, 0.14, 9]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 8 });
    const mancha = crearManchaPapel(fondo, { color: C.lila, n: 8 });
    const telefono = crearTelefonoNoche(medio, { color: C.pizarra });
    const chat = crearBurbujaChat(heroe, { hora: '21:00', texto: '¿Lo envías hoy?', color: C.verde });
    const cinta = crearCintaPapel(frente, { texto: 'CORTA TU DESCANSO', color: C.amarillo });
    const anillo = crearAnillo(heroe, { color: C.violeta });
    const chispas = crearParticulas(frente, 14, 'chispa');
    return { rejilla, mancha, telefono, chat, cinta, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qMove = tramo(t, 2.9, 3.2, ease.out);
    const q2 = tramo(t, 3.05, 3.32, ease.back);
    const q3 = tramo(t, 5.05, 5.3, ease.back);
    const vib = sacudidaLocal(t, 1.5, 6) + sacudidaLocal(t, 3.1, 8);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.telefono.poner({
      x: mezcla(360, 215, qMove) + vib,
      y: 575,
      s: 0.94 * golpe(t, 0.0, 0.14) * golpe(t, 1.5, 0.1),
      r: -3 + vib * 0.4,
      op: q1,
    });
    o.telefono.notifs(tramo(t, 0.6, 3.2));

    o.chat.poner({ x: mezcla(880, 465, q2), y: 500, s: 0.88 * golpe(t, 3.05, 0.18), r: 4, op: q2 });
    o.chat.leido(t > 4.2);

    o.cinta.poner({ x: 360, y: mezcla(920, 795, q3), s: 0.9 * golpe(t, 5.05, 0.18), r: -2, op: q3 });

    o.anillo.poner(t, 3.1, { x: 465, y: 500, r0: 45, r1: 250, dur: 0.36, col: C.violeta });
    o.chispas.poner(t, 3.1, { origen: { x: 465, y: 500 }, vel: [160, 360], vida: 0.5, semilla: 88 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.36, duracion: 0.2, cantidad: 14, color: 'rgba(91,46,255,0.28)', centro: [465, 500] });
  },
});
