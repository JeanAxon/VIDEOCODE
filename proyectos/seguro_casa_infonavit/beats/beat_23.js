// Beat 23 — «LA HOJA PARA TU FAMILIA» · Acto 6 cierre.
// La hoja con 5 renglones que se marcan en orden (NSS, Infonavit, Afore, 800 008 3900, 55 1328 5000).
import {
  crearBeat, C, crearHoja, crearPegatina,
} from '../utileria/casita.js';
import { ease, tramo } from '@libreria/papel2d/index.js';

export const beat23 = crearBeat(23, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const hoja = crearHoja(heroe);
    const etq = crearPegatina(frente, { fs: 26, relleno: '8px 18px', radio: 14, borde: 5 });
    return { hoja, etq };
  },
  render(o, t, { A, tBomba }) {
    o.hoja.poner({ x: 360, y: 565, s: 1.02 });
    const dur = A.duracion || 8.8;
    const cuantos = Math.round(tramo(t, 0.4, dur - 1.6, ease.out) * 5);
    o.hoja.escribir(cuantos);

    o.etq.poner({
      texto: 'GUÁRDALA DONDE LA ENCUENTREN',
      fondo: C.cobalto,
      color: '#FFFFFF',
      x: 360,
      y: 825,
      op: tramo(t, tBomba + 1.0, tBomba + 1.5, ease.out),
    });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.05],
    punch: [{ t: tBomba, amp: 0.06 }],
  }),
});
