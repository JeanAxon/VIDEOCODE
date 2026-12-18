// Beat 16 — «DEPENDE DE TU PAÍS» · Acto 4: Resto de Latinoamérica y estados con bienes gananciales.
import { crearBeat, C, crearDecorFondo, crearTarjetaPais, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat16 = crearBeat(16, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tar = crearTarjetaPais(heroe, {
      pais: 'LATAM',
      titulo: 'LATINOAMÉRICA',
      subtitulo: 'PLAZOS Y REGÍMENES',
      detalle: 'Las reglas y plazos cambian por país o estado, pero siempre revisa antes de firmar.',
    });
    const anillo = crearAnillo(heroe, { color: C.ambar, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tar, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_llenado', tBomba + 1.0);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.tar.poner({ x: 360, y: 595, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(-2.5, 1, qIn) });
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 230, dur: 10 / 30, col: C.ambar });
    o.p1.poner({ texto: 'REVISA TU LEY LOCAL ANTES DE FIRMAR', fondo: C.azulNoche, color: '#fff', x: 360, y: 822, op: tramo(t, tSello - 0.15, tSello + 0.25, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.06 }] }),
});
