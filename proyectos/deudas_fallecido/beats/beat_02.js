// Beat 02 — «TRES COSAS CLAVE» · Acto 1: Promesa y bucle abierto + cobradores.
import { crearBeat, C, crearDecorFondo, crearTelefonoCobrador, crearPegatina, etiquetaVertical } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat02 = crearBeat(2, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const p1 = crearPegatina(medio, { fs: 28, relleno: '8px 18px', radio: 14, borde: 5 });
    const p2 = crearPegatina(medio, { fs: 28, relleno: '8px 18px', radio: 14, borde: 5 });
    const p3 = crearPegatina(medio, { fs: 28, relleno: '8px 18px', radio: 14, borde: 5 });
    const tel = crearTelefonoCobrador(heroe, { titulo: 'COBRADOR', estado: 'LLAMANDO...' });
    const anillo = crearAnillo(heroe, { color: C.rojoAlerta, grosor: 6 });
    const etq = crearPegatina(frente, { fs: 28, relleno: '6px 14px', radio: 12, borde: 5 });
    return { p1, p2, p3, tel, anillo, etq };
  },
  render(o, t, { sfx, tBomba }) {
    const tPing = sfx('alerta_ping', tBomba - 0.5);
    const q1 = tramo(t, 0.35, 0.7, ease.back);
    const q2 = tramo(t, 0.65, 1.0, ease.back);
    const q3 = tramo(t, 0.95, 1.3, ease.back);
    o.p1.poner({ texto: '1. TU FIRMA', fondo: C.verdeSolucion, color: '#fff', x: 242, y: 475, s: mezcla(0.5, 1, q1), r: -2, op: q1 });
    o.p2.poner({ texto: '2. SI FIRMASTE', fondo: C.rojoAlerta, color: '#fff', x: 242, y: 585, s: mezcla(0.5, 1, q2), r: 2, op: q2 });
    o.p3.poner({ texto: '3. LA HERENCIA', fondo: C.ambar, color: C.tinta, x: 242, y: 695, s: mezcla(0.5, 1, q3), r: -2, op: q3 });

    const qTel = tramo(t, tPing - 0.25, tPing + 0.2, ease.back);
    const vib = t > tPing ? Math.sin(t * 42) * 3.5 * Math.exp(-Math.max(0, t - tBomba) * 1.4) : 0;
    o.tel.poner({ x: 495 + vib, y: 605, s: 0.82 * mezcla(0.6, 1, qTel), r: 3 + vib * 0.4, op: qTel });
    o.anillo.poner(t, tBomba, { x: 495, y: 560, r0: 50, r1: 200, dur: 10 / 30, col: C.rojoAlerta });
    etiquetaVertical(o.etq, { texto: 'REVISA ESTO PRIMERO', fondo: C.azulNoche, color: '#fff', x: 70, y: 600, op: tramo(t, 0.4, 0.8, ease.out) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
