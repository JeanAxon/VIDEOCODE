// Beat 07 — «TU PERFIL SE ACTUALIZA» · Acto 2 · Plantilla F (Tarjeta de perfil + barras + engranaje algoritmo).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearPerfil, crearEngranaje, crearDestellosOro,
} from '../utileria/componentesBanco.js';

export const beat07 = armarBeat(7, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tPerf = palabra('perfil', 0, 5.60);
    return {
      closeup: {
        tIni: tPerf - 0.12,
        tFin: tPerf + 1.15,
        orig: [360, 440],
        zoom: 1.14,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.07 },
        { t: tPerf, amp: 0.065 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 7, acento: C.violeta });
    const perfil = crearPerfil(capas.heroe, { modo: 'barras' });
    const eng = crearEngranaje(capas.frente, { color: C.violeta, etiqueta: 'ALGORITMO' });
    const destellos = crearDestellosOro(capas.frente, { n: 5, semilla: 77 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, perfil, eng, destellos, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    o.destellos.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 450, vel: 95, op: 0.78 });

    const tConst = palabra('constante', 0, 1.38);
    const tAlto = palabra('alto', 0, 2.92);
    const tPerf = palabra('perfil', 0, 5.60);

    const qReg = tramo(t, tConst - 0.15, tConst + 0.55, ease.out);
    const qAlto = tramo(t, tAlto - 0.12, tAlto + 0.45, ease.back);
    const qEng = tramo(t, tBomba - 0.10, tBomba + 0.30, ease.back);
    const qVerde = tramo(t, tPerf - 0.12, tPerf + 0.30, ease.out);

    o.perfil.barras(qReg, qAlto);
    o.perfil.estado(qVerde);
    o.perfil.poner({
      x: 360 + Math.sin(t * 1.9) * 3,
      y: 568 + Math.cos(t * 2.1) * 4,
      s: 1.04,
      op: 1,
    });

    o.eng.girar(t, t >= tBomba ? 130 : 45);
    o.eng.poner({
      x: 545 + Math.sin(t * 2.5) * 4,
      y: 748 + Math.cos(t * 2.3) * 4,
      s: 0.96 * lim(0.4 + 0.6 * qEng),
      op: lim(0.55 + 0.45 * qEng),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 568, r0: 60, r1: 265, dur: 0.44, col: C.violeta });
  },
});
