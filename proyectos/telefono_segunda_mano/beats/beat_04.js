// beat_04 — «EL IMPUESTO DEL SELLO» · Tanda 1 (Papel 2D Cinético)
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente, etiquetaVertical,
} from '../utileria/etiqueta.js';
import { crearEtiquetaPrecio } from '../utileria/ilustraciones.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[4],
  titular: { texto: 'EL IMPUESTO DEL SELLO', palabraAcento: 'IMPUESTO', colorAcento: C.rojo },
  bomba: BOMBAS[4],
  transicion: transicionDeBeat(4),
  camara: (t, dur, tBomba) => ({
    zoom: [1.04, 0.99],
    rot: [-0.4, 0.4],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 10]],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 44 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.rojo, semilla: 44 }),
      tag: crearEtiquetaPrecio(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.rojo, semilla: 44 }),
      etiq: etiquetaVertical(capas.frente, 104, 605, 'EJEMPLO DE MERCADO', { fondo: C.tinta, color: C.blanco }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    const qVal = tramo(t, 2.0, tBomba, ease.out);
    const sello = tramo(t, tBomba - 0.08, tBomba + 0.3, ease.back);
    o.tag.actualizar({
      x: 370,
      y: 605,
      valor: mezcla(1000, 820, qVal),
      sello,
      osc: Math.sin(t * 2.2) * 2.5,
    });
  },
});
