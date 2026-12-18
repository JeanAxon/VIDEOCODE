// Beat 05 — 30 min x 5 días = 2.5 horas que desaparecen del recibo.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearReciboNomina, crearContadorAcumulado, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_05;
const tB = A.tBomba ?? 1.1;

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: '#D9F99D',
  titular: { texto: '2.5 HORAS QUE DESAPARECEN', palabraAcento: '2.5 HORAS', colorAcento: C.rojo },
  bomba: { texto: '+2.5H', fondo: C.naranja, color: C.tinta, t: tB },
  transicion: secuenciaTransiciones(4, { semilla: 55 }),
  camara: {
    zoom: [1.0, 1.11],
    rot: [-0.6, 0.6],
    punch: [{ t: 1.5, amp: 0.06 }, { t: 3.2, amp: 0.08 }, { t: 5.0, amp: 0.09 }],
    sacudidas: [[3.2, 0.14, 9], [5.0, 0.15, 10]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 5 });
    const mancha = crearManchaPapel(fondo, { color: C.crema, n: 5 });
    const recibo = crearReciboNomina(heroe, { titulo: '5 DÍAS × 30M', colorCab: C.azulMarca });
    const contador = crearContadorAcumulado(frente, { etiqueta: 'ACUMULADO', valorInicial: '0.0H', color: C.rojo });
    const anillo = crearAnillo(medio, { color: C.naranja });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, recibo, contador, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const q2 = tramo(t, 2.7, 2.98, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 3.8, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.recibo.poner({
      x: mezcla(360, 220, tramo(t, 2.6, 2.9, ease.out)) + sacudidaLocal(t, 5.0, 7),
      y: 555,
      s: 0.94 * golpe(t, 0.0, 0.14),
      r: -2,
      op: q1,
    });
    o.recibo.tachar(tramo(t, 0.8, 4.6));

    o.contador.poner({
      x: mezcla(880, 505, q2),
      y: 555,
      s: 1.0 * golpe(t, 2.7, 0.18) * golpe(t, 5.0, 0.16),
      r: 2,
      op: q2,
    });
    o.contador.valor(t > 4.9 ? '2.5 HORAS' : t > 3.6 ? '1.5 HORAS' : '0.5 HORAS', t > 4.9);

    o.anillo.poner(t, 5.0, { x: 505, y: 555, r0: 45, r1: 245, dur: 0.36, col: C.naranja });
    o.chispas.poner(t, 5.0, { origen: { x: 505, y: 555 }, vel: [160, 360], vida: 0.5, semilla: 55 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.68, duracion: 0.2, cantidad: 14, color: 'rgba(255,159,28,0.32)', centro: [505, 555] });
  },
});
