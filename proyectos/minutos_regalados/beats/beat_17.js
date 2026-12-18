// Beat 17 — Cierre ritual vibrante: escudo + billetera llenándose + pregunta.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearBillete, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel, crearCintaPapel } from '../utileria/propsPiloto.js';
import { crearEscudoTiempo, crearBilleteraVacia, golpe, latido } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_17;
const tB = A.tBomba ?? 1.1;

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: '#FBF6EE',
  titular: { texto: 'FELICIDADES, YA PUEDES DEFENDERLO', palabraAcento: 'FELICIDADES', colorAcento: C.verde },
  bomba: { texto: 'TU TIEMPO', fondo: C.verde, color: C.tinta, t: tB },
  transicion: secuenciaTransiciones(16, { semilla: 177 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [-0.6, 0.6],
    punch: [{ t: tB, amp: 0.08 }, { t: 2.9, amp: 0.07 }, { t: 4.8, amp: 0.09 }],
    sacudidas: [[tB, 0.14, 10], [4.8, 0.14, 9]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 17 });
    const mancha = crearManchaPapel(fondo, { color: C.menta, n: 17 });
    const escudo = crearEscudoTiempo(heroe, { color: C.verde });
    const billetera = crearBilleteraVacia(medio, { color: '#92400E' });
    const cinta = crearCintaPapel(frente, { texto: '¿CUÁNTAS HORAS TE DEBEN?', color: C.amarillo });
    const billetes = Array.from({ length: 6 }, (_, i) =>
      crearBillete(frente, { color: i % 2 ? C.verde : C.menta, simbolo: '$' })
    );
    const anillo = crearAnillo(heroe, { color: C.verde });
    const chispas = crearParticulas(frente, 16, 'confeti');
    return { rejilla, mancha, escudo, billetera, cinta, billetes, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qMove = tramo(t, 2.3, 2.6, ease.out);
    const q2 = tramo(t, 2.5, 2.78, ease.back);
    const q3 = tramo(t, 4.7, 4.98, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4.2, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.escudo.poner({ x: mezcla(360, 220, qMove), y: 540, s: 0.92 * golpe(t, 0.0, 0.16) * latido(t, 3.8, 0.03), r: -3, op: q1 });
    o.billetera.poner({ x: mezcla(880, 505, q2), y: 560, s: 0.84 * golpe(t, 2.5, 0.18), r: 4, op: q2 });
    o.cinta.poner({ x: 360, y: mezcla(920, 775, q3), s: 0.94 * golpe(t, 4.7, 0.2), r: -1.5, op: q3 });

    o.billetes.forEach((b, i) => {
      const ciclo = ((t * 0.95 + i * 0.24) % 1.2) / 1.2;
      b.poner({
        x: mezcla(220, 505, ciclo),
        y: mezcla(400 + (i % 3) * 45, 560, ciclo),
        s: 0.3,
        r: (1 - ciclo) * 50,
        op: q2 * Math.sin(ciclo * Math.PI),
      });
    });

    o.anillo.poner(t, 4.8, { x: 360, y: 540, r0: 50, r1: 265, dur: 0.4, col: C.verde });
    o.chispas.poner(t, 4.8, { origen: { x: 360, y: 540 }, vel: [180, 400], vida: 0.6, semilla: 177 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.64, duracion: 0.22, cantidad: 16, color: 'rgba(25,212,107,0.34)', centro: [360, 540] });
  },
});
