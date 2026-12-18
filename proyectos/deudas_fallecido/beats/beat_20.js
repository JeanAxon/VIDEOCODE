// Beat 20 — «DEJA TU LISTA HOY» · Acto 6: Cierre preventivo + CTA compartir + aviso informativo.
import { crearBeat, C, crearDecorFondo, crearListaPreventiva, crearAvisoLegal } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat20 = crearBeat(20, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const lista = crearListaPreventiva(heroe);
    const aviso = crearAvisoLegal(frente);
    const anillo = crearAnillo(heroe, { color: C.verdeSolucion, grosor: 7 });
    return { lista, aviso, anillo };
  },
  render(o, t, { A, tBomba }) {
    const qIn = tramo(t, 0.08, 0.48, ease.back);
    o.lista.poner({ x: 360, y: 558, s: 0.90 * mezcla(0.84, 1, qIn), r: mezcla(-2, 0.5, qIn) });
    o.lista.marcar(0, tramo(t, 1.1, 1.4, ease.out));
    o.lista.marcar(1, tramo(t, 2.0, 2.3, ease.out));
    o.lista.marcar(2, tramo(t, 2.9, 3.2, ease.out));

    o.anillo.poner(t, tBomba, { x: 360, y: 558, r0: 60, r1: 250, dur: 10 / 30, col: C.ambar });
    // Aviso legal en zona segura (y=795, libre de subtítulos en y=872..960)
    const qAv = tramo(t, Math.max(tBomba + 0.4, A.duracion - 3.6), Math.max(tBomba + 0.8, A.duracion - 3.1), ease.back);
    o.aviso.poner({ x: 360, y: 798, s: mezcla(0.85, 1, qAv), op: qAv });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.04], rot: [-0.25, 0.25], punch: [{ t: tBomba, amp: 0.06 }] }),
});
