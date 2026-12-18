// Beat 21 — «REGÍSTRALOS GRATIS» · Acto 5 segundo botón.
// App genérica AforeMóvil: Mi Perfil > Modificar datos > Beneficiarios, 5 ranuras; sello GRATIS.
import {
  crearBeat, C, crearAppBeneficiarios, crearSello,
} from '../utileria/casita.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat21 = crearBeat(21, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const app = crearAppBeneficiarios(heroe);
    const sello = crearSello(frente, { texto: 'ES GRATIS', color: C.nopal, ancho: 280 });
    return { app, sello };
  },
  render(o, t, { tBomba }) {
    o.app.poner({ x: 330, y: 600, s: 0.96 });
    o.app.agregar(Math.round(tramo(t, 0.2, tBomba + 1.1, ease.out) * 5));

    const qS = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.sello.poner({ x: 545, y: 465, s: mezcla(1.3, 0.88, qS), r: 8, op: qS });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.08],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
