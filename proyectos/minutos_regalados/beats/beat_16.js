// Beat 16 — Paso 3: capturas vuelan dentro de carpeta + candado verde.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearCandado, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel } from '../utileria/propsPiloto.js';
import { crearCarpetaEvidencia, crearBurbujaChat, golpe, latido, sacudidaLocal } from '../utileria/propsMinutos.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_16;
const tB = A.tBomba ?? 1.2;

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: '#FDE68A',
  titular: { texto: 'GUARDA TUS CAPTURAS', palabraAcento: 'CAPTURAS', colorAcento: C.azulMarca },
  bomba: { texto: 'PRUEBA REAL', fondo: C.verde, color: C.tinta, t: tB },
  transicion: secuenciaTransiciones(15, { semilla: 166 }),
  camara: {
    zoom: [1.0, 1.12],
    rot: [0.6, -0.6],
    punch: [{ t: 1.5, amp: 0.06 }, { t: 3.1, amp: 0.07 }, { t: 5.0, amp: 0.09 }],
    sacudidas: [[5.0, 0.16, 11]],
  },
  construir({ capas }) {
    const fondo = capas.fondo, medio = capas.medio, heroe = capas.heroe, frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { n: 16 });
    const mancha = crearManchaPapel(fondo, { color: C.durazno, n: 16 });
    const captura = crearBurbujaChat(medio, { hora: '21:15', texto: 'Captura guardada', color: C.cielo });
    const carpeta = crearCarpetaEvidencia(heroe, { color: C.amarillo });
    const candado = crearCandado(frente, { color: C.verde });
    const anillo = crearAnillo(heroe, { color: C.verde });
    const chispas = crearParticulas(frente, 14, 'moneda');
    return { rejilla, mancha, captura, carpeta, candado, anillo, chispas };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    const q1 = tramo(t, 0.0, 0.25, ease.back);
    const qMete = tramo(t, 2.2, 2.65, ease.out);
    const qCand = tramo(t, 4.95, 5.2, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360, y: 580, s: latido(t, 4, 0.04), r: Math.sin(t * 2) * 4, op: 0.9 });

    o.captura.poner({
      x: 360,
      y: mezcla(415, 565, qMete),
      s: mezcla(0.88, 0.45, qMete) * golpe(t, 0.0, 0.12),
      r: -3,
      op: q1 * (1 - qMete * 0.85),
    });
    o.carpeta.poner({
      x: 360 + sacudidaLocal(t, 5.0, 7),
      y: 590,
      s: 1.08 * golpe(t, 0.0, 0.14) * golpe(t, 5.0, 0.14),
      r: 2,
      op: q1,
    });
    o.carpeta.archivar(tramo(t, 1.5, 4.2));
    o.candado.poner({ x: 515, y: 715, s: mezcla(1.7, 0.82, qCand) * golpe(t, 4.95, 0.2), r: -10, op: qCand });

    o.anillo.poner(t, 5.0, { x: 515, y: 715, r0: 45, r1: 250, dur: 0.36, col: C.verde });
    o.chispas.poner(t, 5.0, { origen: { x: 515, y: 715 }, vel: [160, 360], vida: 0.5, semilla: 166 });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.08 });
    o.fx.lineasImpacto(p, { inicio: 0.65, duracion: 0.2, cantidad: 14, color: 'rgba(25,212,107,0.32)', centro: [515, 715] });
  },
});
