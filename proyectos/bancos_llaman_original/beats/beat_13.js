// Beat 13 — «LISTAS AL CALL CENTER» · Acto 4 · Plantilla C (Lista de números + marcador automático + cubículos).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearListaContactos, crearMarcadorLlamadas, crearSello,
} from '../utileria/componentesBanco.js';

export const beat13 = armarBeat(13, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba }) {
    return {
      pan: [[0, -14], [0, 14]],
      punch: [{ t: tBomba, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 13, acento: C.ambar });
    const lista = crearListaContactos(capas.heroe);
    const marcador = crearMarcadorLlamadas(capas.medio);
    const sello = crearSello(capas.frente, { texto: 'PRIORIDAD #1', color: C.ambar, colorTexto: C.tinta });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, lista, marcador, sello, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tListas = palabra('listas', 0, 0.64);
    const tCall = palabra('call', 0, 5.30);

    const qLista = tramo(t, tListas - 0.10, tListas + 0.45, ease.out);
    const qMarca = tramo(t, tBomba - 0.50, tBomba + 0.50, ease.out);
    const qSube = tramo(t, tCall - 0.25, tCall + 0.45, ease.back);

    o.lista.marcar(qMarca, qSube);
    o.lista.poner({
      x: 360 + Math.sin(t * 2.0) * 3,
      y: 496 + Math.cos(t * 2.2) * 4,
      s: 1.02 * lim(0.7 + 0.3 * qLista),
      op: 1,
    });

    o.marcador.encender(qMarca, t);
    o.marcador.poner({
      x: 360,
      y: 742 + Math.sin(t * 2.4) * 3,
      s: 1.02 * lim(0.55 + 0.45 * qMarca),
      op: lim(0.6 + 0.4 * qMarca),
    });

    o.sello.poner({
      x: 500,
      y: 636,
      s: 0.86 * qSube,
      r: -5 + Math.sin(t * 2.5) * 1.5,
      op: lim(qSube * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 540, r0: 60, r1: 265, dur: 0.44, col: C.ambar });
  },
});
