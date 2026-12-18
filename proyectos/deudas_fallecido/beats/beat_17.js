// Beat 17 — «PASO 1: PIDE LA LISTA» · Acto 5: Paso 1 accionable (lista + seguro de vida).
import { crearBeat, C, crearDecorFondo, crearTarjetaPaso, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat17 = crearBeat(17, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const paso = crearTarjetaPaso(heroe, {
      numero: '1',
      titulo: 'PIDE LA LISTA',
      detalle: 'Solicita al banco por escrito todas las deudas y verifica si tienen seguro de vida.',
      color: C.verdeSolucion,
    });
    const anillo = crearAnillo(heroe, { color: C.verdeSolucion, grosor: 7 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { paso, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_llenado', tBomba + 0.8);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.paso.poner({ x: 360, y: 590, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(3, -1, qIn) });
    o.paso.marcar(tramo(t, tSello - 0.1, tSello + 0.25, ease.back));
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 240, dur: 10 / 30, col: C.verdeSolucion });
    o.p1.poner({ texto: 'MUCHOS CRÉDITOS INCLUYEN SEGURO DE SALDO', fondo: C.azulNoche, color: '#fff', x: 360, y: 822, op: tramo(t, tSello - 0.1, tSello + 0.3, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.35, -0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
