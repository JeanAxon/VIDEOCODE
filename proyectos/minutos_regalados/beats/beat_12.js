// Beat 12 — Fuga 5: calendario 1X vs libro de La Ley 2X / 3X.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearBillete, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearCalendarioFestivo2X, crearLibroLey, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_12;
const tB = A.tBomba ?? 1.1;

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: '#BAE6FD',
  titular: { texto: 'FUGA 5: FESTIVOS PAGADOS COMO NORMAL', palabraAcento: 'FESTIVOS', colorAcento: C.rojo },
  bomba: { texto: 'PAGO 2X / 3X', fondo: C.verde, color: C.tinta, t: tB },
  transicion: secuenciaTransiciones(11, { semilla: 122 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [0.6, -0.6],
    punch: [{ t: 1.5, amp: 0.07 }, { t: 3.3, amp: 0.08 }, { t: 4.9, amp: 0.09 }],
    sacudidas: [[1.5, 0.14, 9], [4.9, 0.16, 11]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 12 });
    const mancha = crearManchaPapel(fondo, { color: C.crema, n: 12 });
    const cal = crearCalendarioFestivo2X(medio, { colorCab: C.rojo });
    const libro = crearLibroLey(heroe, { color: C.azulMarca });
    const billetes = Array.from({ length: 3 }, () => crearBillete(frente, { color: C.verde, simbolo: '2X' }));
    const anillo = crearAnillo(heroe, { color: C.verde });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, cal, libro, billetes, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qTap = tramo(t, 1.45, 1.7, ease.back);
    const qMove = tramo(t, 3.15, 3.45, ease.out);
    const qLib = tramo(t, 3.25, 3.52, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.cal.poner({
      x: mezcla(360, 200, qMove) + sacudidaLocal(t, 1.5, 7),
      y: 550,
      s: 0.9 * golpe(t, 0.0, 0.14),
      r: -4,
      op: q1,
    });
    o.cal.tapar(qTap);

    o.libro.poner({ x: mezcla(880, 485, qLib), y: 560, s: 0.88 * golpe(t, 3.25, 0.18), r: 3, op: qLib });
    o.libro.revelar(tramo(t, 4.6, 4.95, ease.back));

    o.billetes.forEach((b, i) => {
      const tIni = 4.8 + i * 0.22;
      const qB = tramo(t, tIni, tIni + 0.24, ease.back);
      b.poner({ x: 375 + i * 110, y: 385, s: 0.32 * golpe(t, tIni, 0.16), r: (i - 1) * 14, op: qB });
    });

    o.anillo.poner(t, 4.9, { x: 485, y: 560, r0: 45, r1: 250, dur: 0.36, col: C.verde });
    o.chispas.poner(t, 4.9, { origen: { x: 485, y: 560 }, vel: [160, 360], vida: 0.5, semilla: 122 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.65, duracion: 0.2, cantidad: 14, color: 'rgba(25,212,107,0.32)', centro: [485, 560] });
  },
});
