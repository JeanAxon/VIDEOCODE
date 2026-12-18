// Beat 04 — «NADIE ESCUCHA TU MIC» · Acto 1 · Plantilla A (Micrófono gigante + X roja + sello MITO).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearMicrofonoTachado, crearBocadilloNota,
} from '../utileria/componentesBanco.js';

export const beat04 = armarBeat(4, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { tBomba }) {
    return {
      punch: [{ t: tBomba, amp: 0.09 }],
      sacudidas: [[tBomba, 0.14, 9]],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 4, acento: C.rojo });
    const nota = crearBocadilloNota(capas.medio, { texto: 'TEORÍA DESCARTADA', fondo: C.rojo, ancho: 270 });
    const mic = crearMicrofonoTachado(capas.heroe);
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 10 });
    return { fondo, nota, mic, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tNo = palabra('no', 0, 0.54);
    const tEspia = palabra('espia', 0, 1.54);

    const qX = tramo(t, tNo - 0.04, tNo + 0.25, ease.back);
    const qApaga = tramo(t, tEspia - 0.08, tEspia + 0.30, ease.out);
    const qMito = tramo(t, tBomba - 0.04, tBomba + 0.28, ease.back);

    o.nota.poner({
      x: 360 + Math.sin(t * 2.1) * 5,
      y: 772 + Math.cos(t * 2.4) * 3,
      s: 0.88 * lim(0.35 + 0.65 * qMito),
      op: lim(qMito * 1.2),
    });

    const dtB = Math.max(0, t - tBomba);
    const golpe = t >= tBomba ? 1 + 0.07 * Math.sin(dtB * 15) * Math.exp(-dtB * 3.0) : 1;

    o.mic.apagar(qApaga);
    o.mic.estampar(qX, qMito);
    o.mic.poner({
      x: 360 + Math.sin(t * 2.0) * 3,
      y: 546 + Math.cos(t * 2.2) * 4,
      s: 1.00 * golpe,
      r: Math.sin(t * 2.6) * 2.2,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 562, r0: 60, r1: 270, dur: 0.45, col: C.rojo });
  },
});
