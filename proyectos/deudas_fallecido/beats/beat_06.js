// Beat 06 — «¿Y SI NO ALCANZA?» · Acto 2: Si la herencia no alcanza, el sobrante queda sin pagar.
import { crearBeat, C, crearDecorFondo, crearSobreDeuda, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat06 = crearBeat(6, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const sobre = crearSobreDeuda(heroe, { monto: '$8.000', banco: 'TU BANCO', etiqueta: 'SIN FONDOS', rojo: true });
    const anillo = crearAnillo(heroe, { color: C.verdeSolucion, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 25, relleno: '6px 14px', radio: 12, borde: 4 });
    return { sobre, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tRasg = sfx('rasgado_ticket', tBomba + 1.2);
    const qIn = tramo(t, 0.05, 0.45, ease.back);
    const qVuela = tramo(t, tRasg - 0.1, tRasg + 0.7, ease.inOut);
    o.sobre.poner({
      x: mezcla(360, 520, qVuela * 0.4),
      y: mezcla(620, 560, qVuela),
      s: 0.90 * mezcla(0.84, 1, qIn) * mezcla(1, 0.88, qVuela),
      r: mezcla(-2, 14, qVuela),
      op: mezcla(1, 0.75, qVuela),
    });
    o.sobre.abrir(tramo(t, 0.3, 0.9, ease.out));
    o.sobre.sellar(tramo(t, tBomba, tBomba + 0.35, ease.back), { texto: 'QUEDA SIN PAGAR', color: C.verdeSolucion });
    o.anillo.poner(t, tBomba, { x: 360, y: 600, r0: 60, r1: 240, dur: 10 / 30, col: C.verdeSolucion });
    o.p1.poner({ texto: 'NO SALE DE TU BOLSILLO', fondo: C.verdeSolucion, color: '#fff', x: 360, y: 806, op: tramo(t, tBomba + 0.2, tBomba + 0.55, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
