// Beat 14 — Giro luminoso: frena esta fuga con 3 respaldos legales.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearTicket, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearEscudoTiempo, golpe, latido } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_14;
const tB = A.tBomba ?? 1.1;

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: '#E3F2FD',
  titular: { texto: 'FRENA LA FUGA HOY MISMO', palabraAcento: 'FRENA', colorAcento: C.verde },
  bomba: { texto: '3 RESPALDOS', fondo: C.verde, color: C.tinta, t: tB },
  transicion: secuenciaTransiciones(13, { semilla: 144 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [0.6, -0.6],
    punch: [{ t: 1.1, amp: 0.08 }, { t: 2.9, amp: 0.07 }, { t: 4.5, amp: 0.08 }],
    sacudidas: [[1.1, 0.14, 10]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 14 });
    const mancha = crearManchaPapel(fondo, { color: C.menta, n: 14 });
    const escudo = crearEscudoTiempo(heroe, { color: C.verde });
    const pasos = ['BITÁCORA', 'CORREO', 'CAPTURAS'].map((txt, i) =>
      crearTicket(i === 0 ? medio : frente, { num: String(i + 1), label: txt, color: C.azulMarca, sub: 'RESPALDO' })
    );
    const anillo = crearAnillo(heroe, { color: C.verde });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, escudo, pasos, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qMove = tramo(t, 2.5, 2.8, ease.out);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.escudo.poner({
      x: mezcla(360, 210, qMove),
      y: 565,
      s: 0.9 * golpe(t, 0.0, 0.16) * latido(t, 3.8, 0.03),
      r: -3,
      op: q1,
    });

    o.pasos.forEach((tk, i) => {
      const tIni = 2.75 + i * 0.85;
      const q = tramo(t, tIni, tIni + 0.25, ease.back);
      tk.poner({ x: mezcla(900, 490, q), y: 455 + i * 112, s: 0.76 * golpe(t, tIni, 0.18), r: 2, op: q });
    });

    o.anillo.poner(t, tBomba, { x: 210, y: 565, r0: 45, r1: 250, dur: 0.36, col: C.verde });
    o.chispas.poner(t, 4.45, { origen: { x: 490, y: 679 }, vel: [160, 360], vida: 0.5, semilla: 144 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.58, duracion: 0.2, cantidad: 14, color: 'rgba(25,212,107,0.32)', centro: [490, 565] });
  },
});
