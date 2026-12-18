// Beat 05 — «PRIMERO LAS DEUDAS» · Acto 2: Orden de pago antes de repartir herencia.
import { crearBeat, C, crearDecorFondo, crearTarjetaHerencia, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat05 = crearBeat(5, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tar = crearTarjetaHerencia(heroe, {
      tituloIzq: '1° DEUDAS',
      valorIzq: '-$8.000',
      tituloDer: '2° FAMILIA',
      valorDer: 'RESTO',
      pie: 'ORDEN DE LA HERENCIA',
    });
    const anillo = crearAnillo(heroe, { color: C.azulNoche, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 25, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tar, anillo, p1 };
  },
  render(o, t, { tBomba }) {
    const qIn = tramo(t, 0.08, 0.48, ease.back);
    o.tar.poner({ x: 360, y: 600, s: 0.95 * mezcla(0.85, 1, qIn), r: mezcla(-2.5, 1, qIn) });
    o.tar.progresoBarra(tramo(t, 0.4, tBomba + 0.4, ease.out) * 0.85, 'PRIMERO SE CUBREN LOS SOBRES', C.azulNoche);
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 55, r1: 230, dur: 10 / 30, col: C.azulNoche });
    o.p1.poner({ texto: 'DESPUÉS SE REPARTE LO QUE QUEDA', fondo: C.azulNoche, color: '#fff', x: 360, y: 822, op: tramo(t, tBomba + 0.2, tBomba + 0.55, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.3, -0.35], punch: [{ t: tBomba, amp: 0.06 }] }),
});
