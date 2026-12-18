// Beat 02 — «MUCHOS CREEN LO CONTRARIO» · Acto 1 gancho.
// Dos ideas equivocadas: familia con ancla DEUDA, casita con cartel SE VENDE -> tachón rojo en tBomba.
import {
  crearBeat, C, crearCasita, crearAncla,
  crearSiluetaFamilia, crearPegatina,
} from '../utileria/casita.js';
import { objeto, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat02 = crearBeat(2, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const familia = crearSiluetaFamilia(medio);
    const ancla = crearAncla(heroe);
    const casita = crearCasita(medio, { rotulo: 'SE VENDE' });
    const etq = crearPegatina(frente, { fs: 30, relleno: '6px 18px', radio: 14, borde: 5 });
    const tachon = objeto(frente, `<svg width="560" height="280" viewBox="0 0 560 280" style="display:block">
      <line x1="24" y1="30" x2="536" y2="250" stroke="${C.rojo}" stroke-width="24" stroke-linecap="round"/>
      <line x1="536" y1="30" x2="24" y2="250" stroke="${C.rojo}" stroke-width="24" stroke-linecap="round"/>
    </svg>`, 560, 280, { sombra: 0 });
    return { familia, ancla, casita, etq, tachon };
  },
  render(o, t, { tBomba }) {
    const q1 = tramo(t, 0.1, 0.55, ease.back);
    const q2 = tramo(t, 0.5, 1.0, ease.back);

    o.familia.poner({ x: 200, y: 540, s: 0.9 * q1, op: q1 });
    o.ancla.poner({ x: 205, y: 720, s: 0.72 * q1, r: Math.sin(t * 3) * 4, op: q1 });

    o.casita.poner({ x: 515, y: 600, s: 0.78 * q2, op: q2 });
    o.casita.animo('preocupada');

    o.etq.poner({ texto: 'MITO COMÚN', fondo: C.rojo, color: '#FFFFFF', x: 360, y: 790, op: q1 });

    const qT = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.tachon.poner({ x: 360, y: 610, s: mezcla(1.3, 1.0, qT), op: qT });
  },
  camara: (t, { tBomba }) => ({
    rot: [0.6, -0.6],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.16, 10]],
  }),
});
