// Beat 14 — «EE. UU.: COBRADORES» · Acto 4: Beat específico de EE. UU. (reglas FTC/CFPB).
import { crearBeat, C, crearDecorFondo, crearTarjetaPais, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat14 = crearBeat(14, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tar = crearTarjetaPais(heroe, {
      pais: 'US',
      titulo: 'ESTADOS UNIDOS',
      subtitulo: 'REGLAS FEDERALES',
      detalle: 'Los cobradores NO pueden mentirte ni presionarte para pagar lo que no firmaste.',
    });
    const anillo = crearAnillo(heroe, { color: C.azulNoche, grosor: 7 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tar, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tTach = sfx('tachon_marcador', tBomba + 1.2);
    const qIn = tramo(t, 0.06, 0.45, ease.back);
    o.tar.poner({ x: 360, y: 595, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(3, -1, qIn) });
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 240, dur: 10 / 30, col: C.azulNoche });
    o.p1.poner({ texto: 'PROHIBIDO ENGAÑAR O PRESIONAR', fondo: C.rojoAlerta, color: '#fff', x: 360, y: 806, op: tramo(t, tTach - 0.15, tTach + 0.25, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.07 }] }),
});
