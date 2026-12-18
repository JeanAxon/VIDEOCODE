// Beat 04 — Fuga 1: entrar 15 min antes + salir 15 min después = 30 min/día.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearRelojMuro, crearChecador, crearBloqueHoras, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_04;
const tB = A.tBomba ?? 1.2;

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: '#BAE6FD',
  titular: { texto: 'FUGA 1: ENTRAR ANTES Y SALIR TARDE', palabraAcento: '15 MIN', colorAcento: C.rojo },
  bomba: { texto: '30 MIN / DÍA', fondo: C.rojo, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(3, { semilla: 44 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [0.6, -0.6],
    punch: [{ t: 1.1, amp: 0.07 }, { t: 3.1, amp: 0.08 }, { t: 5.0, amp: 0.09 }],
    sacudidas: [[3.1, 0.14, 9], [5.0, 0.16, 11]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 4 });
    const mancha = crearManchaPapel(fondo, { color: C.crema, n: 4 });
    const checador = crearChecador(medio, { color: C.cielo });
    const reloj = crearRelojMuro(heroe, { etiqueta: '+15m +15m', colorZona: C.rojo });
    const bloque = crearBloqueHoras(frente, { etiqueta: '30 MIN', sub: 'SIN ESCRITO', color: C.rojo });
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 14, 'chispa');
    return { rejilla, mancha, checador, reloj, bloque, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const q2 = tramo(t, 2.2, 2.48, ease.back);
    const q3 = tramo(t, 4.95, 5.22, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.checador.poner({
      x: mezcla(360, 205, tramo(t, 2.1, 2.4, ease.out)) + sacudidaLocal(t, 3.1, 7),
      y: 540,
      s: 0.88 * golpe(t, 0.0, 0.14) * golpe(t, 3.1, 0.12),
      r: -3,
      op: q1,
    });
    const yTarj = tramo(t, 0.6, 0.9, ease.out) * 35 - tramo(t, 3.1, 3.4, ease.back) * 35;
    o.checador.registrar(yTarj, t > 3.1 ? '18:15' : '08:45', t > 3.1 ? '18:15' : '08:45');

    o.reloj.poner({ x: mezcla(880, 500, q2), y: 530, s: 0.92 * golpe(t, 2.2, 0.16), r: 4, op: q2 });
    o.reloj.marcar(260 + p * 220, p * 900, 30 + p * 240);

    o.bloque.poner({ x: 360, y: mezcla(290, 770, q3), s: 1.04 * golpe(t, 4.95, 0.2), r: -1, op: q3 });

    o.anillo.poner(t, 5.0, { x: 360, y: 770, r0: 45, r1: 250, dur: 0.36, col: C.rojo });
    o.chispas.poner(t, 5.0, { origen: { x: 360, y: 770 }, vel: [160, 360], vida: 0.5, semilla: 44 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.62, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [360, 770] });
  },
});
