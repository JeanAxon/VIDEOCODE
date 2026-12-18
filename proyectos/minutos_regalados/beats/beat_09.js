// Beat 09 — Balanza + chats + sábado: cuenta sube rápido a 9.5 HORAS.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearBalanza, crearBurbujaChat, crearContadorAcumulado, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_09;
const tB = A.tBomba ?? 1.1;

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: '#DDD6FE',
  titular: { texto: 'SUBE A 9.5 HORAS POR SEMANA', palabraAcento: '9.5 HORAS', colorAcento: C.rojo },
  bomba: { texto: '9.5 HORAS', fondo: C.rojo, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(8, { semilla: 99 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [-0.6, 0.6],
    punch: [{ t: 1.4, amp: 0.07 }, { t: 2.9, amp: 0.08 }, { t: 4.8, amp: 0.09 }],
    sacudidas: [[2.9, 0.14, 10], [4.8, 0.16, 12]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 9 });
    const mancha = crearManchaPapel(fondo, { color: C.crema, n: 9 });
    const chatNoche = crearBurbujaChat(medio, { hora: 'LUN-VIE', texto: 'Chats +1.5H', color: C.violeta });
    const chatSab = crearBurbujaChat(medio, { hora: 'SÁBADO', texto: 'Audio +30m', color: C.naranja });
    const balanza = crearBalanza(heroe, { color: C.azulMarca });
    const contador = crearContadorAcumulado(frente, { etiqueta: 'TOTAL SEMANA', valorInicial: '7.5H', color: C.rojo });
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, chatNoche, chatSab, balanza, contador, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qSab = tramo(t, 1.35, 1.62, ease.back);
    const qBal = tramo(t, 2.8, 3.08, ease.back);
    const qC = tramo(t, 4.7, 4.98, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.chatNoche.poner({ x: mezcla(-160, 195, q1), y: 425, s: 0.68 * golpe(t, 0.0, 0.14), r: -4, op: q1 });
    o.chatSab.poner({ x: mezcla(880, 525, qSab), y: 425, s: 0.68 * golpe(t, 1.35, 0.16), r: 4, op: qSab });

    o.balanza.poner({ x: 360 + sacudidaLocal(t, 2.9, 7), y: 585, s: 0.98 * golpe(t, 2.8, 0.16), r: 0, op: qBal });
    o.balanza.inclinar(-20 * tramo(t, 2.9, 3.3, ease.back) + Math.sin(t * 3.5) * 2);

    o.contador.poner({ x: 360, y: mezcla(940, 775, qC), s: 1.05 * golpe(t, 4.7, 0.22), r: 0, op: qC });
    o.contador.valor(t > 4.75 ? '9.5 HORAS' : '7.5 HORAS', t > 4.75);

    o.anillo.poner(t, 4.8, { x: 360, y: 775, r0: 45, r1: 250, dur: 0.36, col: C.rojo });
    o.chispas.poner(t, 4.8, { origen: { x: 360, y: 775 }, vel: [160, 360], vida: 0.5, semilla: 99 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.62, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [360, 775] });
  },
});
