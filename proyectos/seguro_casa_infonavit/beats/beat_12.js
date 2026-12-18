// Beat 12 — «3. ACUDE A TU CITA» · Acto 3 los pasos.
// Ventanilla CENTRO DE SERVICIO + ticket de turno que cambia a SU TURNO en tBomba.
import {
  crearBeat, C, crearVentanilla, crearTicket,
} from '../utileria/casita.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat12 = crearBeat(12, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const ventanilla = crearVentanilla(heroe);
    const ticket = crearTicket(frente, { num: '01', label: 'SU TURNO', color: C.turquesa, texto: '#FFFFFF', sub: 'CITA CESI' });
    return { ventanilla, ticket };
  },
  render(o, t, { tBomba }) {
    o.ventanilla.poner({ x: 280, y: 585, s: 0.88 });

    const qT = tramo(t, tBomba - 0.1, tBomba + 0.25, ease.back);
    o.ticket.poner({
      x: 505,
      y: mezcla(460, 565, qT),
      s: mezcla(0.45, 0.78, qT),
      r: 4,
      op: qT,
    });
  },
  camara: (t, { tBomba }) => ({
    roll: { deg: 1.5 },
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
