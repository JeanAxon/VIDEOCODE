// Beat 13 — Clímax: 38 horas regaladas al mes = casi una semana gratis.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearBillete, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel, crearCintaPapel } from '../utileria/propsPiloto.js';
import { crearBloqueHoras, crearContadorAcumulado, crearBilleteraVacia, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_13;
const tB = A.tBomba ?? 1.2;

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: '#FCE7F3',
  titular: { texto: '38 HORAS REGALADAS AL MES', palabraAcento: '38 HORAS', colorAcento: C.rojo },
  bomba: { texto: '1 SEMANA GRATIS', fondo: C.rojo, color: C.blanco, t: tB },
  transicion: secuenciaTransiciones(12, { semilla: 133 }),
  camara: {
    zoom: [1.0, 1.14],
    rot: [-0.8, 0.8],
    punch: [{ t: 1.0, amp: 0.06 }, { t: 2.8, amp: 0.08 }, { t: 4.9, amp: 0.1 }, { t: 6.4, amp: 0.09 }],
    sacudidas: [[2.8, 0.14, 10], [4.9, 0.18, 14]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 13 });
    const mancha = crearManchaPapel(fondo, { color: C.lila, n: 13 });
    const bloques = [
      crearBloqueHoras(medio, { etiqueta: '10H', sub: 'ENTRADAS', color: C.azulMarca }),
      crearBloqueHoras(medio, { etiqueta: '20H', sub: 'COMIDAS', color: C.naranja }),
      crearBloqueHoras(heroe, { etiqueta: '8H+', sub: 'CHATS+EXT', color: C.violeta }),
    ];
    const contador = crearContadorAcumulado(heroe, { etiqueta: 'TOTAL AL MES', valorInicial: '0H', color: C.rojo });
    const billetera = crearBilleteraVacia(frente, { color: '#92400E' });
    const cinta = crearCintaPapel(frente, { texto: 'CASI 1 SEMANA GRATIS', color: C.amarillo });
    const billetes = Array.from({ length: 6 }, () => crearBillete(frente, { color: C.verde, simbolo: '$' }));
    const anillo = crearAnillo(heroe, { color: C.rojo });
    const chispas = crearParticulas(frente, 16, 'chispa');
    return { rejilla, mancha, bloques, contador, billetera, cinta, billetes, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4.5, 0.05), r: Math.sin(t * 2.5) * 5, op: 0.9 });

    // 3 bloques caen rápido cada 0.7s
    o.bloques.forEach((b, i) => {
      const tIni = 0.25 + i * 0.75;
      const q = tramo(t, tIni, tIni + 0.24, ease.back);
      b.poner({
        x: 215 + sacudidaLocal(t, 4.9, 6),
        y: mezcla(290, 680 - i * 82, q),
        s: 0.94 * golpe(t, tIni, 0.18),
        r: i % 2 ? 2 : -2,
        op: q,
      });
    });

    const qC = tramo(t, 2.75, 3.0, ease.back);
    o.contador.poner({ x: 515, y: 495, s: 1.0 * golpe(t, 2.75, 0.18) * golpe(t, 4.9, 0.22), r: 0, op: qC });
    o.contador.valor(t > 4.9 ? '38 HORAS' : t > 3.6 ? '28 HORAS' : '10 HORAS', t > 4.9);

    const qBill = tramo(t, 4.2, 4.45, ease.back);
    o.billetera.poner({ x: 515, y: 670, s: 0.74 * golpe(t, 4.2, 0.16), r: 3, op: qBill });

    const qCinta = tramo(t, 6.2, 6.45, ease.back);
    o.cinta.poner({ x: 360, y: mezcla(920, 805, qCinta), s: 0.92 * golpe(t, 6.2, 0.18), r: -1.5, op: qCinta });

    o.billetes.forEach((b, i) => {
      const ciclo = ((t * 0.9 + i * 0.25) % 1.3) / 1.3;
      b.poner({
        x: 515 + (i - 2.5) * 48 * ciclo,
        y: mezcla(640, 360, ciclo),
        s: 0.28,
        r: ((t * 140 + i * 50) % 360) - 180,
        op: qBill * Math.sin(ciclo * Math.PI),
      });
    });

    o.anillo.poner(t, 4.9, { x: 360, y: 575, r0: 50, r1: 270, dur: 0.4, col: C.rojo });
    o.chispas.poner(t, 4.9, { origen: { x: 360, y: 575 }, vel: [180, 400], vida: 0.55, semilla: 133 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.55, duracion: 0.22, cantidad: 16, color: 'rgba(255,59,48,0.34)', centro: [515, 495] });
  },
});
