// Beat 07 — «1. SI NO FIRMASTE» · Acto 3: Cosa 1 — sin tu firma, en general no es tu deuda.
import { crearBeat, C, crearDecorFondo, crearContratoFirma, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat07 = crearBeat(7, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const cont = crearContratoFirma(heroe, {
      titulo: 'CRÉDITO BANCARIO',
      linea1: 'TITULAR: FAMILIAR FALLECIDO',
      linea2: 'SIN CODEUDOR NI AVAL',
      firmado: false,
    });
    const anillo = crearAnillo(heroe, { color: C.verdeSolucion, grosor: 7 });
    const p1 = crearPegatina(frente, { fs: 25, relleno: '6px 14px', radio: 12, borde: 4 });
    return { cont, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_llenado', tBomba + 0.8);
    const qIn = tramo(t, 0.08, 0.45, ease.back);
    o.cont.poner({ x: 360, y: 595, s: 0.94 * mezcla(0.84, 1, qIn), r: mezcla(2.5, -1, qIn) });
    o.cont.marcarBadge(tramo(t, tSello - 0.1, tSello + 0.25, ease.back));
    o.anillo.poner(t, tBomba, { x: 360, y: 595, r0: 60, r1: 240, dur: 10 / 30, col: C.verdeSolucion });
    o.p1.poner({ texto: 'NO SALE DE TU BOLSILLO', fondo: C.verdeSolucion, color: '#fff', x: 360, y: 822, op: tramo(t, tSello, tSello + 0.35, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.35, -0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
