// Beat 04 — «VUELVE A CERO» · Acto 2 · Movimiento lo devuelve a 00:00; moneda de comisión no lo mueve.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/reloj.js';
import {
  crearRelojGigante, crearMonedaComision, crearParticulas,
} from '../utileria/componentesReloj.js';

export const beat04 = armarBeat(4, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tCom = palabra('comisiones', 0, 5.78);
    return {
      closeup: {
        tIni: tCom - 0.15,
        tFin: duracion - 0.08,
        orig: [360, 600],
        zoom: 1.06,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.07 },
        { t: tCom, amp: 0.06 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 4, acento: C.verde });
    const medioChispas = crearParticulas(capas.medio, { n: 4, semilla: 42, tipo: 'destello', color: C.verdePapel });
    const reloj = crearRelojGigante(capas.heroe, { etiqueta: 'VUELVE A CERO', colorAro: C.verde, mostrarMeta: true });
    const comision = crearMonedaComision(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 41, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, medioChispas, reloj, comision, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tMov = palabra('movimiento', 0, 2.70);
    const tCom = palabra('comisiones', 0, 5.78);
    const tCuentan = palabra('cuentan', 0, 7.12);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 440, vel: 55, op: 0.35 });
    o.particulas.actualizar(t, { xMin: 80, xMax: 640, yMin: 355, alto: 450, vel: 120, op: 0.80 });

    const qReset = tramo(t, tMov - 0.10, tBomba + 0.15, ease.back);
    const qCom = tramo(t, tCom - 0.15, tCom + 0.35, ease.back);
    const qX = tramo(t, tCuentan - 0.25, tCuentan + 0.18, ease.back);

    // Manecilla avanza al inicio y al decir movimiento/cero regresa a 00:00; luego sigue un poco
    const angBase = 135 + t * 18;
    const angReset = mezcla(angBase, 0, qReset);
    const angFinal = angReset + Math.max(0, t - tBomba - 0.3) * 14;
    o.reloj.actualizar({
      ang1: angFinal * 0.4,
      ang2: angFinal,
      progresoArco: lim(mezcla(0.38, 0.02, qReset)),
      color: qReset > 0.5 ? C.verde : C.ambar,
      textoBadge: qReset > 0.5 ? 'A CERO' : 'EN MARCHA',
    });
    o.reloj.poner({
      x: 360,
      y: 515 + Math.sin(t * 2.1) * 3,
      s: 0.72,
      op: 1,
    });

    const rebote = t >= tCom ? Math.sin((t - tCom) * 14) * Math.exp(-Math.max(0, t - tCom) * 3.5) * 18 : 0;
    o.comision.actualizar({ qX, rebote });
    o.comision.poner({
      x: 360,
      y: 770 + Math.sin(t * 2.4) * 2.5,
      s: lim(0.82 + 0.08 * qCom),
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 515, r0: 55, r1: 235, dur: 0.44, col: C.verde });
  },
});
