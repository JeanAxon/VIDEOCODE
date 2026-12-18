// Beat 04 — «PAGA LA HERENCIA» · Acto 2: Lo que dejó el fallecido paga primero.
import { crearBeat, C, crearDecorFondo, crearTarjetaHerencia, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat04 = crearBeat(4, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tar = crearTarjetaHerencia(heroe, {
      tituloIzq: 'LO QUE DEJÓ',
      valorIzq: 'BIENES',
      tituloDer: 'DEUDAS',
      valorDer: '$8.000',
      pie: 'DINERO · CASA · PROPIEDADES',
    });
    const anillo = crearAnillo(heroe, { color: C.ambar, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 25, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tar, anillo, p1 };
  },
  render(o, t, { tBomba }) {
    const qIn = tramo(t, 0.08, 0.5, ease.back);
    o.tar.poner({ x: 360, y: 600, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(3, -1, qIn) });
    o.tar.progresoBarra(tramo(t, 0.5, tBomba + 0.5, ease.out) * 0.75, 'SE PAGA CON SUS PROPIOS BIENES', C.ambar);
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 240, dur: 10 / 30, col: C.ambar });
    o.p1.poner({ texto: 'EN GENERAL: NO SALE DE TU BOLSILLO', fondo: C.verdeSolucion, color: '#fff', x: 360, y: 822, op: tramo(t, tBomba + 0.15, tBomba + 0.5, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.3, 0.35], punch: [{ t: tBomba, amp: 0.06 }] }),
});
