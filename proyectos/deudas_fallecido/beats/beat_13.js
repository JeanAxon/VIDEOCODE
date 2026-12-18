// Beat 13 — «HASTA LO QUE RECIBES» · Acto 3: Tus bienes personales no se mezclan.
import { crearBeat, C, crearDecorFondo, crearTarjetaHerencia, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat13 = crearBeat(13, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tar = crearTarjetaHerencia(heroe, {
      tituloIzq: 'TUS BIENES',
      valorIzq: 'A SALVO',
      tituloDer: 'TOPE DE PAGO',
      valorDer: 'HERENCIA',
      pie: 'NO SE MEZCLAN PATRIMONIOS',
    });
    const anillo = crearAnillo(heroe, { color: C.azulNoche, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tar, anillo, p1 };
  },
  render(o, t, { tBomba }) {
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.tar.poner({ x: 360, y: 595, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(-2.5, 1, qIn) });
    o.tar.progresoBarra(tramo(t, 0.4, tBomba + 0.4, ease.out), 'SOLO HASTA EL VALOR DE LO QUE RECIBES', C.verdeSolucion);
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 230, dur: 10 / 30, col: C.azulNoche });
    o.p1.poner({ texto: 'TU CASA Y CUENTA SIGUEN A SALVO', fondo: C.azulNoche, color: '#fff', x: 360, y: 806, op: tramo(t, tBomba + 0.1, tBomba + 0.45, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.35, -0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
