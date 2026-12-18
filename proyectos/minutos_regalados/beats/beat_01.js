// Beat 01 — Gancho rápido: trabajas 8 horas, sueldo no rinde, regalas 2 horas diarias.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D,
  crearBarraLimite, crearBillete, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel, crearCintaPapel } from '../utileria/propsPiloto.js';
import { crearRelojArenaMinutos, crearBloqueHoras, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_01;
const tB = A.tBomba ?? 1.2;

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: '#FBF6EE',
  titular: { texto: 'REGALAS 2 HORAS AL DÍA', palabraAcento: '2 HORAS', colorAcento: C.rojo },
  bomba: { texto: 'CADA DÍA', fondo: C.naranja, color: C.tinta, t: tB },
  transicion: { entra: null, sale: 'X2' },
  camara: {
    zoom: [1.0, 1.12],
    rot: [-0.8, 0.8],
    punch: [{ t: tB, amp: 0.08 }, { t: 2.8, amp: 0.07 }, { t: 4.9, amp: 0.08 }],
    sacudidas: [[tB, 0.14, 10], [4.9, 0.16, 11]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 1 });
    const mancha = crearManchaPapel(fondo, { color: C.lila, n: 1 });
    const barra = crearBarraLimite(medio, { etiqueta: '8H JORNADA', color: C.azulMarca, ancho: 190, alto: 320 });
    const reloj = crearRelojArenaMinutos(heroe, { etiqueta: '2H FUGA', colorArena: C.rojo });
    const bloque = crearBloqueHoras(frente, { etiqueta: '-2H / DÍA', sub: 'REGALADAS', color: C.rojo });
    const cinta = crearCintaPapel(medio, { texto: 'SUELDO NO RINDE', color: C.amarillo });
    const billetes = Array.from({ length: 6 }, (_, i) =>
      crearBillete(frente, { color: i % 2 ? C.verde : C.menta, simbolo: '$' })
    );
    const anillo = crearAnillo(heroe, { color: C.naranja });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, barra, reloj, bloque, cinta, billetes, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    // Eventos rápidos cada ~1s
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qMove = tramo(t, 1.1, 1.45, ease.out);
    const q2 = tramo(t, 1.15, 1.45, ease.back);
    const qCinta = tramo(t, 2.55, 2.85, ease.back);
    const q3 = tramo(t, 4.75, 5.05, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360 + Math.sin(t * 2.2) * 12, y: 580, s: latido(t, 3.5, 0.04), r: Math.sin(t * 1.8) * 5, op: 0.9 });

    o.barra.poner({
      x: mezcla(360, 195, qMove) + sacudidaLocal(t, 2.8, 7),
      y: 540,
      s: 0.94 * golpe(t, 0.0, 0.14) * golpe(t, 2.8, 0.1),
      r: -3,
      op: q1,
    });
    o.barra.nivel(1 - 0.25 * tramo(t, 2.7, 3.3, ease.out));

    o.reloj.poner({
      x: mezcla(820, 495, q2) + sacudidaLocal(t, 4.9, 8),
      y: 535,
      s: 0.98 * golpe(t, 1.15, 0.18) * latido(t, 4.5, 0.03),
      r: 4 + Math.sin(t * 3) * 2.5,
      op: q2,
    });
    o.reloj.arena(0.08 + p * 0.88);

    o.cinta.poner({ x: 200, y: mezcla(920, 745, qCinta), s: 0.72 * golpe(t, 2.55, 0.14), r: -2, op: qCinta });
    o.bloque.poner({ x: 485, y: mezcla(290, 745, q3), s: 0.98 * golpe(t, 4.75, 0.2), r: 2, op: q3 });

    o.billetes.forEach((b, i) => {
      const ciclo = ((t * 0.85 + i * 0.28) % 1.4) / 1.4;
      b.poner({
        x: 495 + (i - 2.5) * 62 * ciclo,
        y: mezcla(510, 325, ciclo),
        s: 0.28,
        r: ((t * 120 + i * 45) % 360) - 180,
        op: q2 * Math.sin(ciclo * Math.PI),
      });
    });

    o.anillo.poner(t, tBomba, { x: 495, y: 535, r0: 45, r1: 260, dur: 0.36, col: C.naranja });
    o.chispas.poner(t, 4.9, { origen: { x: 485, y: 745 }, vel: [160, 380], vida: 0.5, semilla: 11 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.62, duracion: 0.2, cantidad: 14, color: 'rgba(255,59,48,0.28)', centro: [485, 650] });
  },
});
