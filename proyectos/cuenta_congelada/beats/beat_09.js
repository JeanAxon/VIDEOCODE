// Beat 09 — «SI NADIE RECLAMA» · Acto 3 peligro.
// Reloj de arena helado gigante drenando monedas grano a grano: el banco no
// puede guardar ese dinero para siempre.
import { crearBeat, C, crearDecorFondo, crearPegatina } from '../utileria/hielada.js';
import { crearRelojArenaHielo } from '../utileria/ilustraciones.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat09 = crearBeat(9, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const reloj = crearRelojArenaHielo(heroe);
    const anillo = crearAnillo(heroe, { color: C.azul, grosor: 7 });
    const nota = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { reloj, anillo, nota };
  },
  render(o, t, { tBomba, A }) {
    const qIn = tramo(t, 0.1, 0.55, ease.back);
    o.reloj.poner({ x: 360, y: 562, s: mezcla(0.75, 0.96, qIn), r: Math.sin(t * 1.4) * 1.5 });
    o.reloj.progreso(tramo(t, 0.3, A.duracion - 0.5, ease.lineal), t);
    o.anillo.poner(t, tBomba, { x: 360, y: 562, r0: 70, r1: 260, dur: 11 / 30, col: C.azul });
    const qN = tramo(t, tBomba + 0.15, tBomba + 0.5, ease.back);
    o.nota.poner({ texto: 'NO LO GUARDA PARA SIEMPRE', fondo: C.tinta, color: '#FFFFFF', x: 360, y: 786, r: -1.5, s: mezcla(1.3, 1, qN), op: tramo(t, tBomba + 0.15, tBomba + 0.2) });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.05], rot: [-0.4, 0.5],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
