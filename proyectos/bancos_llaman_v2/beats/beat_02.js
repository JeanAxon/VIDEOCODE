// Beat 02 — «ES UNA LISTA» · Acto 1 · Plantilla A (LA LISTA gigante + chips tachados + closeup a tu línea).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/bancos.js';
import {
  crearLista, crearBocadilloNota, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat02 = armarBeat(2, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tNombre = palabra('nombre', 0, 4.70);
    return {
      closeup: {
        tIni: tNombre - 0.08,
        tFin: duracion - 0.08,
        orig: [360, 595],
        zoom: 1.09,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 2, acento: C.azul });
    const chipSuerte = crearBocadilloNota(capas.medio, { texto: 'NO ES MALA SUERTE', fondo: C.rojo, ancho: 270 });
    const chipVend = crearBocadilloNota(capas.medio, { texto: 'NO ES VENDEDOR', fondo: C.ambar, color: C.tinta, ancho: 250 });
    const lista = crearLista(capas.heroe, {
      titulo: 'LA LISTA',
      colorCabecera: C.azul,
      textoTu: '03 · TÚ · •••-8910',
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 22, tipo: 'destello', color: C.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, chipSuerte, chipVend, lista, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSuerte = palabra('suerte', 0, 0.76);
    const tVend = palabra('vendedor', 0, 1.54);
    const tNombre = palabra('nombre', 0, 4.70);

    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 450, vel: 110, op: 0.85 });

    const qSuerte = tramo(t, tSuerte - 0.45, tSuerte + 0.10, ease.back);
    const qVend = tramo(t, tVend - 0.25, tVend + 0.15, ease.back);
    const qLista = tramo(t, tBomba - 0.12, tBomba + 0.35, ease.back);
    const qNombre = tramo(t, tNombre - 0.05, tNombre + 0.34, ease.out);

    // Chips tachados que se retiran al entrar LA LISTA
    const retiroChips = lim(1 - qLista * 0.90);
    o.chipSuerte.poner({
      x: 205,
      y: 416 + Math.sin(t * 2.2) * 4,
      s: 0.94 * lim(0.65 + 0.35 * qSuerte),
      r: -4,
      op: lim(0.65 + 0.35 * qSuerte) * retiroChips,
    });
    o.chipVend.poner({
      x: 510,
      y: 432 + Math.cos(t * 2.1) * 4,
      s: 0.94 * qVend,
      r: 4,
      op: qVend * retiroChips,
    });

    // LA LISTA se despliega en "lista" y resalta tu nombre en oro (sin tocar la bomba y=290)
    o.lista.resaltarTu(qNombre, 0, qNombre > 0.4 ? '03 · TÚ · EN LA LISTA' : '03 · TÚ · •••-8910');
    o.lista.poner({
      x: 360,
      y: mezcla(632, 608, qLista) + Math.sin(t * 1.9) * 3,
      s: mezcla(0.58, 0.88, qLista) * (1 + 0.015 * Math.sin(t * 3)),
      r: mezcla(3, 0, qLista) + Math.sin(t * 1.2) * 0.6,
      op: lim(0.45 + 0.55 * qLista),
    });

    o.anillo.poner(t, tNombre, { x: 360, y: 560, r0: 55, r1: 255, dur: 0.45, col: C.oro });
  },
});
