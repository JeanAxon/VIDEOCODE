// Beat 15 — «¿Y SI ES DE BANCO?» · Acto 3 matiz.
// Póliza bancaria con lupa, cartel OTRAS REGLAS y chip LEE TU PÓLIZA.
import {
  crearBeat, C, crearPoliza, crearLupa, crearPegatina,
} from '../utileria/casita.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat15 = crearBeat(15, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const poliza = crearPoliza(heroe);
    const lupa = crearLupa(frente, { etiqueta: 'REVISA' });
    const etq = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14, borde: 5 });
    return { poliza, lupa, etq };
  },
  render(o, t, { tBomba }) {
    o.poliza.poner({ x: 340, y: 565, s: 1.05 });

    const xL = mezcla(230, 480, 0.5 + 0.5 * Math.sin(t * 1.8));
    o.lupa.poner({ x: xL, y: 585, s: 0.9, r: -10 });

    o.etq.poner({
      texto: 'PIDE TU PÓLIZA Y LÉELA HOY',
      fondo: C.cobalto,
      color: '#FFFFFF',
      x: 360,
      y: 795,
      op: tramo(t, tBomba + 0.3, tBomba + 0.7, ease.out),
    });
  },
  camara: (t, { tBomba }) => ({
    pan: [15, -15],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
