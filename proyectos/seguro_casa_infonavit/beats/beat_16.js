// Beat 16 — «LA CASA SÍ SE HEREDA» · Acto 4 la casa.
// Casita con ancla DEUDA que se corta y cae en tBomba; casita sube ligera.
import {
  crearBeat, C, crearCasita, crearAncla, crearSiluetaFamilia,
} from '../utileria/casita.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat16 = crearBeat(16, {
  construir(esc) {
    const { medio, heroe } = esc.capas;
    const casita = crearCasita(heroe, { rotulo: 'SE HEREDA' });
    const ancla = crearAncla(medio);
    const familia = crearSiluetaFamilia(medio);
    return { casita, ancla, familia };
  },
  render(o, t, { tBomba }) {
    const qCae = tramo(t, tBomba - 0.05, tBomba + 0.45, ease.in);

    o.casita.poner({ x: 360, y: mezcla(520, 475, qCae), s: 0.92 });
    o.casita.animo(t >= tBomba ? 'libre' : 'calma');

    o.ancla.poner({
      x: 360,
      y: mezcla(725, 1180, qCae),
      s: 0.85,
      op: 1 - qCae,
    });
    o.familia.poner({ x: 360, y: 760, s: 0.85, op: tramo(t, tBomba + 0.1, tBomba + 0.5, ease.out) });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.07],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
