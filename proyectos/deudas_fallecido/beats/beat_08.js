// Beat 08 — «NO ES AUTOMÁTICO» · Acto 3: Sobre rojo que sale volando cuando no firmaste.
import { crearBeat, C, crearDecorFondo, crearSobreDeuda, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat08 = crearBeat(8, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const pFamilia = crearPegatina(medio, { fs: 28, relleno: '8px 18px', radio: 14, borde: 5 });
    const sobre = crearSobreDeuda(heroe, { monto: 'URGENTE', banco: 'TU BANCO', etiqueta: 'COBRO', rojo: true });
    const anillo = crearAnillo(heroe, { color: C.verdeSolucion, grosor: 6 });
    const pPie = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { pFamilia, sobre, anillo, pPie };
  },
  render(o, t, { sfx, tBomba }) {
    const tBarr = sfx('barrido_papel', tBomba + 1.0);
    const qIn = tramo(t, 0.06, 0.42, ease.back);
    const qVuela = tramo(t, tBarr - 0.1, tBarr + 0.65, ease.inOut);
    o.pFamilia.poner({ texto: 'HIJO · HERMANO · FAMILIAR', fondo: C.azulNoche, color: '#fff', x: 360, y: 405, s: mezcla(0.7, 1, qIn), op: qIn });
    o.sobre.poner({
      x: mezcla(360, 640, qVuela * 0.55),
      y: mezcla(645, 520, qVuela),
      s: 0.86 * mezcla(0.85, 1, qIn) * mezcla(1, 0.72, qVuela),
      r: mezcla(-2, 24, qVuela),
      op: mezcla(1, 0.35, qVuela),
    });
    o.sobre.sellar(tramo(t, tBomba - 0.05, tBomba + 0.3, ease.back), { texto: 'NO ERES DEUDOR', color: C.verdeSolucion });
    o.anillo.poner(t, tBomba, { x: 360, y: 620, r0: 60, r1: 230, dur: 10 / 30, col: C.verdeSolucion });
    o.pPie.poner({ texto: 'EL PARENTESCO NO TE VUELVE DEUDOR', fondo: C.verdeSolucion, color: '#fff', x: 360, y: 822, op: tramo(t, tBomba + 0.2, tBomba + 0.55, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
