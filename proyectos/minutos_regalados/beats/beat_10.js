// Beat 10 — Fuga 4: horas extra de favor + sello SIN REGISTRO con golpe seco.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearBurbujaChat, crearPortapapeles, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_10;
const tB = A.tBomba ?? 1.1;

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: '#FDE68A',
  titular: { texto: 'FUGA 4: HORAS EXTRA DE FAVOR', palabraAcento: 'DE FAVOR', colorAcento: C.rojo },
  bomba: { texto: 'SIN FIRMA', fondo: C.naranja, color: C.tinta, t: tB },
  transicion: secuenciaTransiciones(9, { semilla: 101 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [0.6, -0.6],
    punch: [{ t: 1.8, amp: 0.07 }, { t: 4.5, amp: 0.09 }],
    sacudidas: [[1.8, 0.14, 9], [4.5, 0.16, 12]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 10 });
    const mancha = crearManchaPapel(fondo, { color: C.durazno, n: 10 });
    const pedido = crearBurbujaChat(medio, { hora: '18:00', texto: '¿Echas una mano?', color: C.naranja });
    const portapapeles = crearPortapapeles(heroe, { titulo: 'HORAS EXTRA', color: C.naranja });
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 14, 'chispa');
    return { rejilla, mancha, pedido, portapapeles, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const q2 = tramo(t, 1.75, 2.02, ease.back);
    const q3 = tramo(t, 4.45, 4.7, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.pedido.poner({ x: mezcla(-180, 215, q1), y: 475, s: 0.8 * golpe(t, 0.0, 0.14), r: -4, op: q1 });
    o.portapapeles.poner({
      x: mezcla(880, 485, q2) + sacudidaLocal(t, 4.5, 8),
      y: 595,
      s: 0.98 * golpe(t, 1.75, 0.16) * golpe(t, 4.5, 0.12),
      r: 3,
      op: q2,
    });
    o.portapapeles.sellar(q3);

    o.anillo.poner(t, 4.5, { x: 485, y: 615, r0: 45, r1: 250, dur: 0.36, col: C.rojo });
    o.chispas.poner(t, 4.5, { origen: { x: 485, y: 615 }, vel: [160, 360], vida: 0.5, semilla: 101 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.62, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [485, 615] });
  },
});
