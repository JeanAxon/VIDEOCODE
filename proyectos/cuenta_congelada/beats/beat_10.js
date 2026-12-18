// Beat 10 — «CINCO O DIEZ AÑOS» · Acto 3 peligro.
// Calendario contando años (2026 → 2036) sobre una línea de tiempo práctica:
// BANCO → 5 AÑOS (INACTIVA) → 10 AÑOS (AL ESTADO).
import { crearBeat, C, crearDecorFondo, crearPegatina } from '../utileria/hielada.js';
import { crearLineaTiempoAnos } from '../utileria/ilustraciones.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat10 = crearBeat(10, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const linea = crearLineaTiempoAnos(heroe);
    const anillo = crearAnillo(heroe, { color: C.azul, grosor: 7 });
    const nota = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { linea, anillo, nota };
  },
  render(o, t, { sfx, tBomba, A }) {
    const tOdo = sfx('odometro_rodar', A.duracion - 2.0);
    o.linea.poner({ x: 360, y: 548, s: 0.98, r: -0.5 });
    o.linea.avanzar(tramo(t, 0.4, A.duracion - 0.8, ease.inOut));
    o.anillo.poner(t, tBomba, { x: 360, y: 548, r0: 70, r1: 260, dur: 10 / 30, col: C.azul });
    const qN = tramo(t, tOdo, tOdo + 0.35, ease.back);
    o.nota.poner({ texto: 'SALE DE LA BANCA COMERCIAL', fondo: '#FFFFFF', color: C.tinta, x: 360, y: 780, r: -1.5, s: mezcla(1.3, 1, qN), op: tramo(t, tOdo, tOdo + 0.05) });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.04, 1.0], rot: [0.5, -0.4],
    punch: [{ t: tBomba, amp: 0.07 }],
    sacudidas: [[tBomba, 0.1, 7]],
  }),
});
