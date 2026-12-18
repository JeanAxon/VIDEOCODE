// Beat 15 — Paso 1 y 2: bitácora anotándose + correo marcado ENVIADO.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearBitacora, crearCorreoConfirmacion, golpe, latido } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_15;
const tB = A.tBomba ?? 1.1;

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: '#D9F99D',
  titular: { texto: 'BITÁCORA Y CORREO DE RESPALDO', palabraAcento: 'BITÁCORA', colorAcento: C.azulMarca },
  bomba: { texto: 'POR ESCRITO', fondo: C.azulMarca, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(14, { semilla: 155 }),
  camara: {
    zoom: [1.0, 1.11],
    rot: [-0.6, 0.6],
    punch: [{ t: 1.2, amp: 0.06 }, { t: 3.3, amp: 0.08 }, { t: 5.1, amp: 0.09 }],
    sacudidas: [[5.1, 0.14, 9]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 15 });
    const mancha = crearManchaPapel(fondo, { color: C.crema, n: 15 });
    const bitacora = crearBitacora(medio, { color: C.amarillo });
    const correo = crearCorreoConfirmacion(heroe, { color: C.verde });
    const anillo = crearAnillo(heroe, { color: C.azulMarca });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, bitacora, correo, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qMove = tramo(t, 3.1, 3.4, ease.out);
    const q2 = tramo(t, 3.25, 3.52, ease.back);
    const qEnv = tramo(t, 5.05, 5.3, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.bitacora.poner({ x: mezcla(360, 215, qMove), y: 565, s: 0.94 * golpe(t, 0.0, 0.14), r: -3, op: q1 });
    o.bitacora.anotar(tramo(t, 0.6, 2.8));

    o.correo.poner({ x: mezcla(880, 495, q2), y: 565, s: 0.94 * golpe(t, 3.25, 0.18), r: 3, op: q2 });
    o.correo.enviar(qEnv);

    o.anillo.poner(t, 5.1, { x: 495, y: 565, r0: 45, r1: 245, dur: 0.36, col: C.azulMarca });
    o.chispas.poner(t, 5.1, { origen: { x: 495, y: 565 }, vel: [160, 360], vida: 0.5, semilla: 155 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.68, duracion: 0.2, cantidad: 14, color: 'rgba(15,38,92,0.28)', centro: [495, 565] });
  },
});
