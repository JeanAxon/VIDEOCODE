// Beat 11 — «LOS CUATRO DOCUMENTOS» · Acto 3 los pasos.
// 4 documentos entran en orden y se marcan; chip de crédito conyugal si aplica.
import {
  crearBeat, C, crearCuatroDocs, crearPegatina,
} from '../utileria/casita.js';
import { ease, tramo } from '@libreria/papel2d/index.js';

export const beat11 = crearBeat(11, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const docs = crearCuatroDocs(heroe);
    const etq = crearPegatina(frente, { fs: 22, relleno: '6px 14px', radio: 12, borde: 4 });
    return { docs, etq };
  },
  render(o, t, { A, tBomba }) {
    o.docs.poner({ x: 360, y: 565, s: 0.96 });
    const dur = A.duracion || 6.9;
    for (let i = 0; i < 4; i += 1) {
      const tIn = tBomba + i * ((dur - tBomba - 0.8) / 4);
      const q = tramo(t, tIn - 0.25, tIn + 0.2, ease.back);
      o.docs.entrar(i, q, t >= tIn + 0.15);
    }
    o.etq.poner({
      texto: '+ CARTA CRÉDITO CONYUGAL SI APLICA',
      fondo: C.amarillo,
      color: C.tinta,
      x: 360,
      y: 805,
      op: tramo(t, dur - 1.6, dur - 1.1, ease.out),
    });
  },
  camara: (t, { tBomba }) => ({
    pan: [-12, 12],
    punch: [{ t: tBomba, amp: 0.06 }],
  }),
});
