// Beat 07 — Suma +5h de comida: apilado rápido 2.5H + 5.0H = 7.5H.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearBloqueHoras, crearContadorAcumulado, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_07;
const tB = A.tBomba ?? 1.3;

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: '#FCE7F3',
  titular: { texto: 'YA VAN 7.5 HORAS GRATIS', palabraAcento: '7.5 HORAS', colorAcento: C.rojo },
  bomba: { texto: '7.5 HORAS', fondo: C.rojo, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(6, { semilla: 77 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [-0.6, 0.6],
    punch: [{ t: 2.0, amp: 0.08 }, { t: 4.8, amp: 0.09 }],
    sacudidas: [[2.0, 0.14, 10], [4.8, 0.16, 12]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 7 });
    const mancha = crearManchaPapel(fondo, { color: C.lila, n: 7 });
    const base = crearBloqueHoras(medio, { etiqueta: '+2.5H', sub: 'HORARIO', color: C.azulMarca });
    const nuevo = crearBloqueHoras(heroe, { etiqueta: '+5.0H', sub: 'COMIDA', color: C.rojo });
    const contador = crearContadorAcumulado(frente, { etiqueta: 'SUBE A:', valorInicial: '2.5H', color: C.rojo });
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, base, nuevo, contador, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const q2 = tramo(t, 1.95, 2.22, ease.back);
    const q3 = tramo(t, 4.7, 4.98, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4.2, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.base.poner({ x: 220 + sacudidaLocal(t, 2.0, 7), y: 650, s: 0.98 * golpe(t, 0.0, 0.14), r: -2, op: q1 });
    o.nuevo.poner({ x: 220, y: mezcla(290, 560, q2), s: 1.0 * golpe(t, 1.95, 0.2), r: 2, op: q2 });
    o.contador.poner({
      x: 515 + sacudidaLocal(t, 4.8, 7),
      y: 605,
      s: 1.04 * golpe(t, 4.7, 0.22),
      r: 0,
      op: q1,
    });
    o.contador.valor(t > 4.7 ? '7.5 HORAS' : '2.5 HORAS', t > 4.7);

    o.anillo.poner(t, 4.8, { x: 515, y: 605, r0: 45, r1: 250, dur: 0.36, col: C.rojo });
    o.chispas.poner(t, 4.8, { origen: { x: 515, y: 605 }, vel: [160, 360], vida: 0.5, semilla: 77 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.55, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [515, 605] });
  },
});
