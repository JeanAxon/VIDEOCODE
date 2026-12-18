// Beat 01 — «CAMBIAS DE TRABAJO» · Acto 1 · Caja de oficina y tarjeta sueldo -> corte seco al reloj gigante.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/reloj.js';
import {
  crearCajaOficina, crearRelojGigante, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat01 = armarBeat(1, {
  fxImpacto: false,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tSueldo = palabra('sueldo', 0, 2.16);
    return {
      closeup: {
        tIni: tBomba - 0.12,
        tFin: duracion - 0.08,
        orig: [360, 580],
        zoom: 1.10,
        vuelta: true,
      },
      punch: [
        { t: tSueldo, amp: 0.05 },
        { t: tBomba, amp: 0.09 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 1, acento: C.ambar });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 12, tipo: 'destello', color: C.papel });
    const caja = crearCajaOficina(capas.heroe);
    const reloj = crearRelojGigante(capas.heroe, { etiqueta: 'CORRE UN RELOJ', colorAro: C.ambar, mostrarMeta: true });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 11, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, medioChispas, caja, reloj, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSueldo = palabra('sueldo', 0, 2.16);
    const tDinero = palabra('dinero', 0, 5.12);
    const tCorre = palabra('corre', 0, 5.94);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 450, vel: t >= tBomba ? 135 : 85, op: 0.80 });

    const qSueldo = tramo(t, tSueldo - 0.10, tSueldo + 0.32, ease.back);
    const qCorte = tramo(t, tBomba - 0.18, tBomba + 0.10, ease.out);
    const qTick = tramo(t, tCorre - 0.25, tBomba + 0.65, ease.out);

    // Frame 0 legible: caja de oficina + tarjeta sueldo grande desde t = 0
    o.caja.actualizar({ qSueldo, t });
    o.caja.poner({
      x: 360,
      y: mezcla(580, 460, qCorte) + Math.sin(t * 2.1) * 3,
      s: mezcla(0.98, 0.54, qCorte),
      r: Math.sin(t * 1.5) * 0.8,
      op: lim(1 - qCorte * 0.96),
    });

    // En «reloj»: corte seco al reloj gigante con manecilla avanzando hacia TU DINERO
    const ang = mezcla(10, 68, qTick) + Math.max(0, t - tBomba) * 38;
    o.reloj.actualizar({
      ang1: ang * 0.45,
      ang2: ang,
      progresoArco: lim(0.08 + 0.22 * qTick + Math.max(0, t - tBomba) * 0.08),
    });
    o.reloj.poner({
      x: 360,
      y: mezcla(620, 588, qCorte) + Math.sin(t * 2.4) * 3,
      s: mezcla(0.62, 0.96, qCorte) * (1 + 0.03 * Math.sin(tramo(t, tDinero, tBomba, ease.out) * Math.PI)),
      r: Math.sin(t * 10) * (t >= tBomba && t < tBomba + 0.35 ? 1.5 : 0),
      op: qCorte,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 588, r0: 60, r1: 270, dur: 0.44, col: C.ambar });
  },
});
