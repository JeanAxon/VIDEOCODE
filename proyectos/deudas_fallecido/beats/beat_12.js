// Beat 12 — «MÉXICO: INVENTARIO» · Acto 3: Beat específico de México (beneficio de inventario).
import { crearBeat, C, crearDecorFondo, crearTarjetaPais, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat12 = crearBeat(12, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tar = crearTarjetaPais(heroe, {
      pais: 'MX',
      titulo: 'MÉXICO',
      subtitulo: 'BENEFICIO DE INVENTARIO',
      detalle: 'En general, toda herencia se entiende aceptada a beneficio de inventario.',
    });
    const anillo = crearAnillo(heroe, { color: C.verdeSolucion, grosor: 7 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tar, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_goma', tBomba + 1.2);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.tar.poner({ x: 360, y: 595, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(3, -1, qIn) });
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 240, dur: 10 / 30, col: C.verdeSolucion });
    o.p1.poner({ texto: 'PROTEGE TU PATRIMONIO PERSONAL', fondo: C.verdeSolucion, color: '#fff', x: 360, y: 806, op: tramo(t, tSello - 0.2, tSello + 0.2, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
