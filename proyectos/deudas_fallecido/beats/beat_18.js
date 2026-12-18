// Beat 18 — «PASO 2: NO FIRMES NADA» · Acto 5: Paso 2 accionable (no pagar ni firmar por teléfono).
import { crearBeat, C, crearDecorFondo, crearTarjetaPaso, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat18 = crearBeat(18, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const paso = crearTarjetaPaso(heroe, {
      numero: '2',
      titulo: 'NO PAGUES NI FIRMES',
      detalle: 'No uses tu propio dinero ni aceptes acuerdos por teléfono antes de confirmar.',
      color: C.rojoAlerta,
    });
    const anillo = crearAnillo(heroe, { color: C.rojoAlerta, grosor: 7 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { paso, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_goma', tBomba + 0.9);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.paso.poner({ x: 360, y: 590, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(-3, 1, qIn) });
    o.paso.marcar(tramo(t, tSello - 0.1, tSello + 0.25, ease.back));
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 240, dur: 10 / 30, col: C.rojoAlerta });
    o.p1.poner({ texto: 'CONFIRMA SI REALMENTE TE TOCA', fondo: C.rojoAlerta, color: '#fff', x: 360, y: 806, op: tramo(t, tSello - 0.1, tSello + 0.3, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
