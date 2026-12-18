// Beat 24 — «INFORMACIÓN GENERAL» · Acto 6 cierre.
// Sello INFORMACIÓN GENERAL · NO ES ASESORÍA LEGAL y referencia infonavit.org.mx.
import {
  crearBeat, C, crearSello, crearPegatina,
} from '../utileria/casita.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat24 = crearBeat(24, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const sello = crearSello(heroe, { texto: 'AVISO GENERAL', color: C.cobalto, ancho: 360 });
    const etq1 = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14, borde: 5 });
    const etq2 = crearPegatina(frente, { fs: 26, relleno: '8px 18px', radio: 14, borde: 5 });
    return { sello, etq1, etq2 };
  },
  render(o, t, { tBomba }) {
    const qS = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.sello.poner({ x: 360, y: 540, s: mezcla(1.25, 1.0, qS), r: -6, op: 1 });

    o.etq1.poner({
      texto: 'NO ES ASESORÍA LEGAL',
      fondo: C.blanco,
      color: C.tinta,
      x: 360,
      y: 725,
      op: tramo(t, 0.2, 0.55, ease.out),
    });
    o.etq2.poner({
      texto: 'CONFIRMA EN INFONAVIT.ORG.MX',
      fondo: C.cobalto,
      color: '#FFFFFF',
      x: 360,
      y: 805,
      op: tramo(t, 0.35, 0.7, ease.out),
    });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.02],
    punch: [{ t: tBomba, amp: 0.05 }],
  }),
});
