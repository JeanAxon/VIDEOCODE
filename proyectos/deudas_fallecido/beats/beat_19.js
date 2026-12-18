// Beat 19 — «PASO 3: CONSULTA ANTES» · Acto 5: Paso 3 accionable (notario o abogado antes de aceptar).
import { crearBeat, C, crearDecorFondo, crearTarjetaPaso, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat19 = crearBeat(19, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const paso = crearTarjetaPaso(heroe, {
      numero: '3',
      titulo: 'CONSULTA ANTES',
      detalle: 'Habla con un notario o abogado de tu país para decidir si aceptar o renunciar.',
      color: C.azulNoche,
    });
    const anillo = crearAnillo(heroe, { color: C.azulNoche, grosor: 7 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { paso, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_llenado', tBomba + 1.0);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.paso.poner({ x: 360, y: 590, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(2.5, -1, qIn) });
    o.paso.marcar(tramo(t, tSello - 0.1, tSello + 0.25, ease.back));
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 240, dur: 10 / 30, col: C.azulNoche });
    o.p1.poner({ texto: 'DECIDE CON INFORMACIÓN CLARA', fondo: C.verdeSolucion, color: '#fff', x: 360, y: 822, op: tramo(t, tSello - 0.1, tSello + 0.3, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.35, -0.35], punch: [{ t: tBomba, amp: 0.06 }] }),
});
