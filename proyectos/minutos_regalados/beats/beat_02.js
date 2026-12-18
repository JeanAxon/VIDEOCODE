// Beat 02 — El caso de Laura: firma 40h, trabaja 48h sin pago extra.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearDocumento, crearSelloCircular, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearFichaPersona, crearBloqueHoras, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_02;
const tB = A.tBomba ?? 1.1;

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: '#EBF3F9',
  titular: { texto: 'EL CASO DE LAURA', palabraAcento: 'LAURA', colorAcento: C.azulMarca },
  bomba: { texto: '48 HORAS', fondo: C.rojo, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(1, { semilla: 22 }),
  camara: {
    zoom: [1.0, 1.11],
    rot: [0.6, -0.6],
    punch: [{ t: 1.0, amp: 0.07 }, { t: 3.1, amp: 0.08 }, { t: 5.2, amp: 0.09 }],
    sacudidas: [[3.1, 0.14, 9], [5.2, 0.16, 11]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 2 });
    const mancha = crearManchaPapel(fondo, { color: C.cielo, n: 2 });
    const laura = crearFichaPersona(heroe, { nombre: 'LAURA', sub: 'FIRMA 40H', color: C.cielo });
    const contrato = crearDocumento(medio, { titulo: 'CONTRATO', sub: '40 HORAS', acento: C.verde, conFirmas: 1 });
    const bloqueExtra = crearBloqueHoras(frente, { etiqueta: '48H REAL', sub: '+8H GRATIS', color: C.rojo });
    const sello = crearSelloCircular(frente, { texto: '$0 EXTRA', color: C.rojo, ancho: 230 });
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 14, 'chispa');
    return { rejilla, mancha, laura, contrato, bloqueExtra, sello, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const q2 = tramo(t, 1.0, 1.28, ease.back);
    const q3 = tramo(t, 3.05, 3.32, ease.back);
    const q4 = tramo(t, 5.15, 5.4, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 3.8, 0.04), r: Math.sin(t * 2) * 4, op: 0.88 });

    o.laura.poner({
      x: mezcla(-160, 210, q1) + sacudidaLocal(t, 5.2, 8),
      y: 530,
      s: 0.96 * golpe(t, 0.0, 0.14) * golpe(t, 3.1, 0.1),
      r: -3 + Math.sin(t * 2.5) * 2,
      op: q1,
    });
    o.laura.estado(t > 3.1 ? 'TRABAJA 48H' : 'FIRMA 40H', t > 3.1);

    o.contrato.poner({ x: mezcla(880, 495, q2), y: 525, s: 0.84 * golpe(t, 1.0, 0.16), r: 4, op: q2 });
    o.bloqueExtra.poner({ x: 485, y: mezcla(290, 705, q3), s: 0.98 * golpe(t, 3.05, 0.2), r: -2, op: q3 });
    o.sello.poner({ x: 245, y: 715, s: mezcla(1.8, 0.78, q4) * golpe(t, 5.15, 0.18), r: -14, op: q4 });

    o.anillo.poner(t, 3.1, { x: 485, y: 705, r0: 45, r1: 250, dur: 0.36, col: C.rojo });
    o.chispas.poner(t, 5.2, { origen: { x: 245, y: 715 }, vel: [160, 360], vida: 0.5, semilla: 22 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.68, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [245, 715] });
  },
});
