// Beat 06 — Fuga 2: comer frente a la pantalla = alerta + sello TRABAJANDO.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearSelloCircular, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel, crearFlechaCurva } from '../utileria/propsPiloto.js';
import { crearLaptopComida, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_06;
const tB = A.tBomba ?? 1.2;

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: '#F5EFE6',
  titular: { texto: 'FUGA 2: COMER EN TU ESCRITORIO', palabraAcento: 'COMER', colorAcento: C.rojo },
  bomba: { texto: 'EN LÍNEA', fondo: C.rojo, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(5, { semilla: 66 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [0.6, -0.6],
    punch: [{ t: 2.2, amp: 0.08 }, { t: 4.4, amp: 0.09 }],
    sacudidas: [[2.2, 0.14, 10], [4.4, 0.16, 12]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 6 });
    const mancha = crearManchaPapel(fondo, { color: C.menta, n: 6 });
    const flecha = crearFlechaCurva(medio, { color: C.rojo });
    const laptop = crearLaptopComida(heroe, { color: C.cielo });
    const sello = crearSelloCircular(frente, { texto: 'TRABAJANDO', color: C.rojo, ancho: 240 });
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 14, 'chispa');
    return { rejilla, mancha, flecha, laptop, sello, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qAl = tramo(t, 2.15, 2.4, ease.out);
    const qSello = tramo(t, 4.35, 4.6, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.laptop.poner({
      x: 360 + sacudidaLocal(t, 2.2, 8) + sacudidaLocal(t, 4.4, 9),
      y: 555,
      s: 1.08 * golpe(t, 0.0, 0.14) * golpe(t, 2.2, 0.12),
      r: Math.sin(t * 2.4) * 2,
      op: q1,
    });
    o.laptop.alerta(qAl);
    o.flecha.poner({ x: 185, y: 400, s: 0.85 * golpe(t, 2.2, 0.15), r: -10, op: qAl });
    o.sello.poner({ x: 475, y: 710, s: mezcla(1.8, 0.82, qSello) * golpe(t, 4.35, 0.2), r: -14, op: qSello });

    o.anillo.poner(t, 4.4, { x: 475, y: 710, r0: 45, r1: 250, dur: 0.36, col: C.rojo });
    o.chispas.poner(t, 4.4, { origen: { x: 475, y: 710 }, vel: [160, 360], vida: 0.5, semilla: 66 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.55, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [475, 710] });
  },
});
