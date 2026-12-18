// Beat 20 — «DECIDE LA LEY» · Acto 5 segundo botón.
// Dos carriles con figuritas animadas recorriendo el camino largo vs directo a Afore.
import { crearBeat, C, crearDosCarriles, crearSello } from '../utileria/casita.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat20 = crearBeat(20, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const carriles = crearDosCarriles(heroe);
    const sello = crearSello(frente, { texto: 'DECIDE LA LEY', color: C.rojo, ancho: 300 });
    return { carriles, sello };
  },
  render(o, t, { A, tBomba }) {
    const dur = A.duracion || 6.5;
    o.carriles.poner({ x: 360, y: 585, s: 1.02 });
    o.carriles.avanzar(tramo(t, 0.2, dur - 0.6, ease.inOut));

    const qS = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.sello.poner({ x: 215, y: 440, s: mezcla(1.3, 0.85, qS), r: -10, op: qS });
  },
  camara: (t, { tBomba }) => ({
    pan: [-12, 12],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
});
