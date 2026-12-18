// Beat 14 — «¿CRÉDITO DE PAREJA?» · Acto 3 matiz.
// Casa partida en dos mitades: izquierda SE LIQUIDA (nopal), derecha OTRA PARTE.
import {
  crearBeat, C, crearCasaMitad, crearPegatina,
} from '../utileria/casita.js';
import { ease, tramo } from '@libreria/papel2d/index.js';

export const beat14 = crearBeat(14, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const mitad = crearCasaMitad(heroe);
    const etq = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14, borde: 5 });
    return { mitad, etq };
  },
  render(o, t, { tBomba }) {
    const qSep = tramo(t, tBomba - 0.05, tBomba + 0.35, ease.back);
    o.mitad.poner({ x: 360, y: 560, s: 1.08 });
    o.mitad.separar(qSep);

    o.etq.poner({
      texto: 'SOLO LA PARTE DE QUIEN FALLECIÓ',
      fondo: C.cobalto,
      color: '#FFFFFF',
      x: 360,
      y: 785,
      op: tramo(t, 0.2, 0.6, ease.out),
    });
  },
  camara: (t, { tBomba }) => ({
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
});
