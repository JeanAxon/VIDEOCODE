// Beat 15 — «PIDE POR ESCRITO» · Acto 4: Teléfono con escudo protector y sobre validado.
import { crearBeat, C, crearDecorFondo, crearTelefonoCobrador, crearSobreDeuda, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat15 = crearBeat(15, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tel = crearTelefonoCobrador(medio, { titulo: 'COBRADOR', estado: 'BLOQUEADO' });
    const sobre = crearSobreDeuda(heroe, { monto: 'PRUEBA', banco: 'VALIDACIÓN', etiqueta: 'POR ESCRITO', rojo: false });
    const anillo = crearAnillo(heroe, { color: C.verdeSolucion, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 25, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tel, sobre, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_goma', tBomba + 0.25);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.tel.poner({ x: 205, y: 595, s: 0.80 * mezcla(0.84, 1, qIn), r: -4 });
    o.tel.proteger(tramo(t, tBomba - 0.1, tBomba + 0.25, ease.back));
    o.sobre.poner({ x: 455, y: 625, s: 0.64 * mezcla(0.7, 1, qIn), r: 5 });
    o.sobre.abrir(tramo(t, tBomba - 0.15, tBomba + 0.3, ease.out));
    o.sobre.sellar(tramo(t, tSello - 0.05, tSello + 0.25, ease.back), { texto: 'NO PAGUES', color: C.verdeSolucion });
    o.anillo.poner(t, tBomba, { x: 455, y: 600, r0: 50, r1: 210, dur: 10 / 30, col: C.verdeSolucion });
    o.p1.poner({ texto: 'NUNCA PAGUES CON TU PROPIO DINERO', fondo: C.verdeSolucion, color: '#fff', x: 360, y: 822, op: tramo(t, tSello + 0.1, tSello + 0.45, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.35, -0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
