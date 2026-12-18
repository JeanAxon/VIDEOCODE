// Beat 11 — «3. ACEPTAR HERENCIA» · Acto 3: Aceptar la herencia cambia las reglas según país/estado.
import { crearBeat, C, crearDecorFondo, crearBuzon, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat11 = crearBeat(11, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const buzon = crearBuzon(heroe, { etiqueta: 'HERENCIA' });
    const anillo = crearAnillo(heroe, { color: C.ambar, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 25, relleno: '6px 14px', radio: 12, borde: 4 });
    return { buzon, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tClank = sfx('clank_metal', tBomba - 0.4);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.buzon.poner({ x: 365, y: 615, s: 0.94 * mezcla(0.84, 1, qIn), r: mezcla(-3, 1, qIn) });
    o.buzon.animar(tramo(t, tClank, tClank + 0.3, ease.back), tramo(t, tBomba, tBomba + 0.35, ease.back));
    o.anillo.poner(t, tBomba, { x: 365, y: 560, r0: 60, r1: 230, dur: 10 / 30, col: C.ambar });
    o.p1.poner({ texto: 'LOS LÍMITES DEPENDEN DE TU PAÍS O ESTADO', fondo: C.azulNoche, color: '#fff', x: 360, y: 822, op: tramo(t, tBomba + 0.15, tBomba + 0.5, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.35, -0.35], punch: [{ t: tBomba, amp: 0.06 }] }),
});
