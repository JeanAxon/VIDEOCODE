// Beat 11 — Trituradora destruye ticket + hoja de nómina marca $0.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearTrituradora, crearHojaHoras, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_11;
const tB = A.tBomba ?? 1.0;

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: '#F5EFE6',
  titular: { texto: 'SIN REGISTRO LA NÓMINA MARCA $0', palabraAcento: 'MARCA $0', colorAcento: C.rojo },
  bomba: { texto: 'DESAPARECE', fondo: C.rojo, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(10, { semilla: 111 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [-0.6, 0.6],
    punch: [{ t: 1.6, amp: 0.07 }, { t: 3.1, amp: 0.08 }, { t: 4.8, amp: 0.09 }],
    sacudidas: [[1.6, 0.14, 9], [4.8, 0.16, 11]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 11 });
    const mancha = crearManchaPapel(fondo, { color: C.rosa, n: 11 });
    const trituradora = crearTrituradora(medio, { color: '#CBD5E1' });
    const hoja = crearHojaHoras(heroe, { color: C.rojo });
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 14, 'chispa');
    return { rejilla, mancha, trituradora, hoja, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qMove = tramo(t, 2.9, 3.2, ease.out);
    const q2 = tramo(t, 3.05, 3.32, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.trituradora.poner({
      x: mezcla(360, 215, qMove) + sacudidaLocal(t, 1.6, 6),
      y: 565,
      s: 0.94 * golpe(t, 0.0, 0.14),
      r: -2,
      op: q1,
    });
    o.trituradora.triturar(tramo(t, 0.7, 2.8));

    o.hoja.poner({ x: mezcla(880, 495, q2) + sacudidaLocal(t, 4.8, 7), y: 575, s: 0.9 * golpe(t, 3.05, 0.18), r: 3, op: q2 });
    o.hoja.marcarCero(tramo(t, 3.8, 5.2));

    o.anillo.poner(t, 4.8, { x: 495, y: 575, r0: 45, r1: 245, dur: 0.36, col: C.rojo });
    o.chispas.poner(t, 4.8, { origen: { x: 495, y: 575 }, vel: [160, 360], vida: 0.5, semilla: 111 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.65, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [495, 575] });
  },
});
