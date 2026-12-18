// Beat 03 — «NADIE ESCUCHA TU MIC» · Acto 1 · Plantilla A (micrófono tachado MITO -> se agrieta y asoma LA LISTA).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/bancos.js';
import {
  crearMicrofonoTachado, crearLista, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat03 = armarBeat(3, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, duracion }) {
    const tIncom = palabra('incomoda', 0, 6.64);
    return {
      closeup: {
        tIni: tIncom - 0.12,
        tFin: duracion - 0.08,
        orig: [380, 600],
        zoom: 1.09,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 3, acento: C.rojo });
    const listaDetras = crearLista(capas.medio, {
      titulo: 'LA LISTA',
      colorCabecera: C.ambar,
      textoTu: '03 · TÚ · EL ORIGEN REAL',
    });
    const microfono = crearMicrofonoTachado(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 33, tipo: 'x', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, listaDetras, microfono, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tEspia = palabra('espia', 0, 2.16);
    const tIncom = palabra('incomoda', 0, 6.64);

    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 450, vel: 105, op: 0.72 });

    const qEspia = tramo(t, tEspia - 0.05, tEspia + 0.25, ease.back);
    const qMito = tramo(t, tBomba - 0.04, tBomba + 0.28, ease.back);
    const qGrieta = tramo(t, tIncom - 0.35, tIncom + 0.32, ease.back);

    // Detrás asoma LA LISTA al agrietarse el micrófono (debajo de bomba y=290)
    o.listaDetras.resaltarTu(qGrieta, 0);
    o.listaDetras.poner({
      x: mezcla(375, 434, qGrieta),
      y: 616 + Math.sin(t * 2.0) * 3,
      s: mezcla(0.64, 0.80, qGrieta),
      r: mezcla(0, 2.4, qGrieta),
      op: lim(0.18 + 0.82 * qGrieta),
    });

    // Micrófono protagonista que se apaga, se tacha con MITO y se agrieta hacia la izq
    o.microfono.apagar(qMito);
    o.microfono.estampar(qEspia, qMito);
    o.microfono.agrietar(qGrieta);
    o.microfono.poner({
      x: mezcla(360, 232, qGrieta) + Math.sin(t * 2.1) * 3,
      y: 594 + Math.cos(t * 1.8) * 3,
      s: mezcla(0.98, 0.78, qGrieta),
      r: mezcla(0, -10, qGrieta) + Math.sin(t * 1.5) * 1.2,
      op: lim(1 - qGrieta * 0.15),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 60, r1: 265, dur: 0.44, col: C.rojo });
  },
});
