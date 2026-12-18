// Beat 11 — «LA LETRA PEQUEÑA» · Acto 4 · Plantilla E (BANCO X sin cuenta -> contrato largo -> zoom 1.35 a letra microscópica).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearContrato, crearSello,
} from '../utileria/componentesBanco.js';

export const beat11 = armarBeat(11, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tLetra = palabra('letra', 0, 5.44);
    return {
      closeup: {
        tIni: tLetra - 0.10,
        tFin: duracion - 0.10,
        orig: [360, 645],
        zoom: 1.24,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 11, acento: C.violeta });
    const contrato = crearContrato(capas.heroe);
    const sello = crearSello(capas.frente, { texto: 'SIN LEER', color: C.violeta, colorTexto: C.blanco });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 9 });
    return { fondo, contrato, sello, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tLetra = palabra('letra', 0, 5.44);

    const qDoc = tramo(t, tLetra - 0.45, tLetra + 0.15, ease.back);
    const qZoom = tramo(t, tBomba - 0.12, tBomba + 0.45, ease.out);

    o.contrato.mostrarDoc(lim(0.35 + 0.65 * qDoc));
    o.contrato.zoomLinea(qZoom, t);
    o.contrato.poner({
      x: 360 + Math.sin(t * 2.0) * 3,
      y: 590 + Math.cos(t * 2.2) * 4,
      s: 0.95,
      op: 1,
    });

    o.sello.poner({
      x: 506,
      y: 770 + Math.sin(t * 2.3) * 3,
      s: 0.85 * qZoom,
      r: -6 + Math.cos(t * 2.1) * 1.6,
      op: lim(qZoom * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 635, r0: 60, r1: 265, dur: 0.44, col: C.violeta });
  },
});
