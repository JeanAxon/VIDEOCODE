// Beat 06 — «POR QUÉ EXISTE EL HIELO» · Acto 2.
// Escena práctica anti-robo: una mano con guante intenta tomar el ahorro familiar
// y un escudo de hielo gigante cae para frenarla.
import { crearBeat, C, crearDecorFondo, crearPegatina } from '../utileria/hielada.js';
import { crearEscenaEscudo } from '../utileria/ilustraciones.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat06 = crearBeat(6, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const escena = crearEscenaEscudo(heroe);
    const anillo = crearAnillo(heroe, { color: C.cian, grosor: 7 });
    const etq = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { escena, anillo, etq };
  },
  render(o, t, { sfx, tBomba, A }) {
    const tChoque = sfx('impacto_suave', A.duracion - 1.2);
    o.escena.poner({ x: 360, y: 560, s: 1.0, r: -0.5 });
    const qMano = tramo(t, 0.35, tBomba - 0.15, ease.out);
    const qEscudo = tramo(t, tBomba - 0.12, tBomba + 0.28, ease.back);
    o.escena.animar(qMano, qEscudo);
    o.anillo.poner(t, tBomba + 0.06, { x: 360, y: 560, r0: 70, r1: 260, dur: 10 / 30, col: C.cian });
    const qE = tramo(t, tChoque - 0.1, tChoque + 0.25, ease.back);
    o.etq.poner({ texto: 'EL HIELO PROTEGE EL AHORRO', fondo: C.tinta, color: '#FFFFFF', x: 360, y: 780, r: -1.5, s: mezcla(1.3, 1, qE), op: tramo(t, tChoque - 0.1, tChoque - 0.05) });
  },
  camara: (t, { sfx, tBomba, A }) => ({
    zoom: [1.0, 1.05], rot: [0.4, -0.6], pan: [[-12, 0], [12, 4]],
    punch: [{ t: tBomba + 0.05, amp: 0.08 }],
    sacudidas: [[sfx('impacto_suave', A.duracion - 1.2), 0.12, 8]],
  }),
});
