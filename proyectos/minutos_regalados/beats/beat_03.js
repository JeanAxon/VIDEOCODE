// Beat 03 — Cinco fugas invisibles: disparo rápido de los 5 tickets + contador.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearTicket, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearContadorAcumulado, golpe, latido } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_03;
const tB = A.tBomba ?? 1.1;

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: '#FDE68A',
  titular: { texto: 'CINCO FUGAS DE TIEMPO', palabraAcento: 'CINCO', colorAcento: C.rojo },
  bomba: { texto: 'SUMEMOS', fondo: C.violeta, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(2, { semilla: 33 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [-0.6, 0.6],
    punch: [{ t: 1.0, amp: 0.06 }, { t: 2.6, amp: 0.07 }, { t: 4.5, amp: 0.09 }],
    sacudidas: [[4.5, 0.16, 10]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 3 });
    const mancha = crearManchaPapel(fondo, { color: C.durazno, n: 3 });
    const etiquetas = ['HORARIO', 'COMIDA', 'CHATS', 'EXTRAS', 'FESTIVO'];
    const colores = [C.rojo, C.naranja, C.violeta, C.azulMarca, C.verde];
    const tickets = etiquetas.map((et, i) =>
      crearTicket(i < 2 ? medio : heroe, { num: String(i + 1), label: et, color: colores[i], sub: 'FUGA' })
    );
    const contador = crearContadorAcumulado(frente, { etiqueta: 'CUENTA SEMANAL', valorInicial: '0.0H', color: C.rojo });
    const anillo = crearAnillo(heroe, { color: C.violeta });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, tickets, contador, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    // Disparos rápidos de tickets cada 0.65s
    o.tickets.forEach((tk, i) => {
      const tIni = 0.25 + i * 0.65;
      const q = tramo(t, tIni, tIni + 0.24, ease.back);
      const y = 395 + i * 68;
      const xDest = i % 2 === 0 ? 245 : 475;
      tk.poner({
        x: mezcla(i % 2 === 0 ? -180 : 900, xDest, q),
        y: y + Math.sin(t * 3 + i) * 3,
        s: 0.68 * golpe(t, tIni, 0.16),
        r: (i % 2 === 0 ? -3 : 3) + Math.sin(t * 2 + i) * 1.5,
        op: q,
      });
    });

    const qC = tramo(t, 4.4, 4.68, ease.back);
    o.contador.poner({ x: 360, y: mezcla(940, 775, qC), s: 1.05 * golpe(t, 4.4, 0.2), r: 0, op: qC });
    o.contador.valor(t > 5.3 ? '¿CUÁNTO?' : '0.0 HORAS', t > 5.3);

    o.anillo.poner(t, 4.5, { x: 360, y: 775, r0: 45, r1: 260, dur: 0.36, col: C.violeta });
    o.chispas.poner(t, 4.5, { origen: { x: 360, y: 775 }, vel: [160, 360], vida: 0.5, semilla: 33 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.6, duracion: 0.2, cantidad: 14, color: 'rgba(91,46,255,0.28)', centro: [360, 775] });
  },
});
