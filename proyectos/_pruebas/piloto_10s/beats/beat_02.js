// Beat 02 · Desarrollo: ahorrar no es lo mismo que poner el dinero a trabajar.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearBarraLimite, crearDocumento, crearLupa, crearSelloCircular, crearBillete,
  crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearRejillaPuntos, crearManchaPapel, crearNumeroFantasma } from '../utileria/propsPiloto.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_02;

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: C.cielo,
  titular: { texto: 'AHORRAR NO ES HACERLO TRABAJAR', palabraAcento: 'TRABAJAR', colorAcento: C.violeta },
  bomba: { texto: 'INTERÉS COMPUESTO', fondo: C.verde, color: C.tinta, t: A.tBomba },
  transicion: secuenciaTransiciones(1, { semilla: 23 }),
  camara: {
    zoom: [1.0, 1.07],
    rot: [0.5, -0.5],
    punch: [{ t: A.tBomba, amp: 0.07 }],
    sacudidas: [[A.tBomba, 0.12, 8]],
  },
  construir({ capas }) {
    const { fondo, heroe } = capas;
    const medio = capas.medio;
    const frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { color: 'rgba(20,18,31,0.14)', n: 2 });
    const mancha = crearManchaPapel(fondo, { color: C.amarillo, n: 2 });
    const fantasma = crearNumeroFantasma(fondo, { numero: '02', color: C.rojo });
    const barra = crearBarraLimite(heroe, { etiqueta: 'CAPITAL', color: C.verde, ancho: 190, alto: 430 });
    const doc = crearDocumento(medio, { titulo: 'BANCO', sub: 'interés anual', acento: C.violeta, conFirmas: 2 });
    const lupa = crearLupa(heroe, { etiqueta: '+ 7 %' });
    const sello = crearSelloCircular(frente, { texto: 'COMPUESTO', color: C.violeta, ancho: 330 });
    const billetes = Array.from({ length: 4 }, (_, i) =>
      crearBillete(frente, { color: i % 2 ? C.menta : C.amarillo, simbolo: '%' })
    );
    const anillo = crearAnillo(heroe, { color: C.verde });
    const chispas = crearParticulas(frente, 9, 'chispa');
    return { rejilla, mancha, fantasma, barra, doc, lupa, sello, billetes, anillo, chispas };
  },
  render(o, t, { tBomba, duracion }) {
    const p = t / duracion;
    const qEnt = tramo(t, 0, 0.45, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360 + Math.cos(t * 0.8) * 7, y: 604, s: 1.0, r: -Math.sin(t * 0.7) * 2, op: 0.88 });
    o.fantasma.poner({ x: 540, y: 430, s: 1, r: 7 + Math.cos(t * 0.8) * 2, op: 0.45 });

    o.doc.poner({
      x: 152 + Math.sin(t * 1.2) * 10,
      y: 664,
      s: 0.72,
      r: -8 + Math.sin(t * 1.4) * 2.5,
      op: tramo(t, 0.1, 0.45),
    });
    o.barra.poner({ x: 374, y: 610, s: mezcla(0.8, 1, qEnt), r: mezcla(6, 0, qEnt), op: qEnt });
    o.barra.nivel(0.08 + p * 0.9); // Fase C: el capital sube sin parar.

    const aLupa = t * 1.35;
    o.lupa.poner({
      x: 374 + Math.cos(aLupa) * 168,
      y: 578 + Math.sin(aLupa) * 122,
      s: 0.7,
      r: Math.sin(aLupa) * 12,
      op: tramo(t, 0.25, 0.55),
    });

    o.billetes.forEach((b, i) => {
      const a = t * 1.1 + i * 1.6;
      b.poner({
        x: 360 + Math.cos(a) * (210 + i * 16),
        y: 610 + Math.sin(a * 1.2) * (150 + i * 10),
        s: 0.26 + 0.03 * Math.cos(a),
        r: ((a * 52) % 360) - 180,
        op: tramo(t, 0.2 + i * 0.06, 0.5 + i * 0.06),
      });
    });

    const qSello = tramo(t, tBomba - 0.05, tBomba + 0.22, ease.back);
    o.sello.poner({
      x: 360,
      y: 800,
      s: mezcla(1.55, 1, qSello),
      r: -8,
      op: qSello,
    });

    o.anillo.poner(t, tBomba, { x: 374, y: 610, r0: 46, r1: 250, dur: 0.42, col: C.verde });
    o.chispas.poner(t, tBomba, {
      origen: { x: 374, y: 610 },
      vel: [150, 340],
      vida: 0.6,
      semilla: 13,
    });
  },
});
