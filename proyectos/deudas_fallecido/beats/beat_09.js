// Beat 09 — «2. SI SÍ FIRMASTE» · Acto 3: Aval o codeudor -> el sobre rojo sí se pega a ti.
import { crearBeat, C, crearDecorFondo, crearContratoFirma, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat09 = crearBeat(9, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const cont = crearContratoFirma(heroe, {
      titulo: 'PRÉSTAMO FIRMADO',
      linea1: 'AVAL / CODEUDOR SOLIDARIO',
      linea2: 'RESPONSABILIDAD DIRECTA',
      firmado: true,
    });
    const anillo = crearAnillo(heroe, { color: C.rojoAlerta, grosor: 7 });
    const p1 = crearPegatina(frente, { fs: 25, relleno: '6px 14px', radio: 12, borde: 4 });
    return { cont, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_goma', tBomba + 0.25);
    const qIn = tramo(t, 0.08, 0.45, ease.back);
    o.cont.poner({ x: 360, y: 595, s: 0.94 * mezcla(0.84, 1, qIn), r: mezcla(-3, 1.5, qIn) });
    o.cont.marcarBadge(tramo(t, tSello - 0.08, tSello + 0.25, ease.back));
    o.anillo.poner(t, tBomba, { x: 360, y: 595, r0: 60, r1: 240, dur: 10 / 30, col: C.rojoAlerta });
    o.p1.poner({ texto: 'EL BANCO SÍ PUEDE COBRÁRTELO', fondo: C.rojoAlerta, color: '#fff', x: 360, y: 822, op: tramo(t, tSello + 0.1, tSello + 0.45, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.05, 1.0], rot: [0.4, -0.4], punch: [{ t: tBomba, amp: 0.08 }], sacudidas: [[tBomba, 0.14, 8]] }),
});
