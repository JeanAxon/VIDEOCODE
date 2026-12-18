// Beat 01 · Gancho: el tiempo también se paga. Reloj que se vacía + dinero que gira.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearRelojArena, crearCalendario, crearBillete, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import {
  crearRejillaPuntos, crearManchaPapel, crearNumeroFantasma, crearCintaPapel, crearFlechaCurva,
} from '../utileria/propsPiloto.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_01;

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: '#FBF6EE',
  titular: { texto: 'ESPERAR TAMBIÉN CUESTA', palabraAcento: 'CUESTA', colorAcento: C.rojo },
  bomba: { texto: 'CADA MINUTO', fondo: C.naranja, color: C.tinta, t: A.tBomba },
  transicion: secuenciaTransiciones(0, { semilla: 11 }),
  camara: {
    zoom: [1.0, 1.09],
    rot: [-0.6, 0.6],
    punch: [{ t: A.tBomba, amp: 0.08 }],
    sacudidas: [[A.tBomba, 0.14, 10]],
  },
  construir({ capas }) {
    const { fondo, heroe } = capas;
    const medio = capas.medio;
    const frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 1 });
    const mancha = crearManchaPapel(fondo, { color: C.lila, n: 1 });
    const fantasma = crearNumeroFantasma(fondo, { numero: '01', color: C.violeta });
    const reloj = crearRelojArena(heroe, { etiqueta: 'MINUTOS', colorArena: C.violeta });
    const cal = crearCalendario(medio, { mes: '2026', num: '1', colorCab: C.rojo });
    const flecha = crearFlechaCurva(medio, { color: C.rojo });
    const cinta = crearCintaPapel(frente, { texto: 'EL TIEMPO NO VUELVE', color: C.amarillo });
    const billetes = Array.from({ length: 5 }, (_, i) =>
      crearBillete(frente, { color: i % 2 ? C.verde : C.menta, simbolo: '$' })
    );
    const anillo = crearAnillo(heroe, { color: C.naranja });
    const chispas = crearParticulas(frente, 10, 'moneda');
    return { rejilla, mancha, fantasma, reloj, cal, flecha, cinta, billetes, anillo, chispas };
  },
  render(o, t, { tBomba, duracion }) {
    const p = t / duracion;
    const qEnt = tramo(t, 0, 0.45, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360 + Math.sin(t * 0.7) * 6, y: 600, s: 1.02, r: Math.sin(t * 0.6) * 2, op: 0.9 });
    o.fantasma.poner({ x: 574, y: 452, s: 1, r: -8 + Math.sin(t * 0.9) * 2, op: 0.5 });

    o.reloj.poner({ x: 360, y: 566, s: mezcla(0.82, 1, qEnt), r: mezcla(-8, 0, qEnt), op: qEnt });
    o.reloj.arena(0.08 + p * 0.84); // Fase C: la arena nunca deja de caer.

    o.cal.poner({
      x: 150 + Math.sin(t * 1.3) * 8,
      y: 706,
      s: 0.6,
      r: -7 + Math.sin(t * 1.1) * 2.4,
      op: tramo(t, 0.12, 0.5),
    });
    o.flecha.poner({ x: 548, y: 778, s: 0.82, r: 14 + Math.sin(t * 1.6) * 3, op: tramo(t, 0.35, 0.65) });
    o.cinta.poner({ x: 512, y: 748, s: 0.78, r: 7 + Math.sin(t * 1.5) * 1.6, op: tramo(t, 0.25, 0.6) });

    o.billetes.forEach((b, i) => {
      const a = t * 0.95 + i * 1.25;
      const radio = 196 + i * 13;
      b.poner({
        x: 360 + Math.cos(a) * radio,
        y: 566 + Math.sin(a * 1.35) * (138 + i * 8),
        s: 0.28 + 0.035 * Math.sin(a * 1.7),
        r: ((a * 46) % 360) - 180,
        op: tramo(t, 0.2 + i * 0.05, 0.5 + i * 0.05),
      });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 566, r0: 50, r1: 250, dur: 0.42, col: C.naranja });
    o.chispas.poner(t, tBomba, {
      origen: { x: 360, y: 566 },
      vel: [150, 360],
      vida: 0.62,
      semilla: 7,
      escala: 1.05,
    });
  },
});
