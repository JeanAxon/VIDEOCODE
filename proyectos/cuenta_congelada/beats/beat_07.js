// Beat 07 — «NO ES HEREDAR, ES FRAUDE» · Acto 2.
// Escena práctica de consecuencias: cámara REC + pantalla PIN **** + mazo legal
// golpeando al caer el sello FRAUDE.
import { crearBeat, C, crearSelloOval, crearDecorFondo, crearPegatina } from '../utileria/hielada.js';
import { crearEscenaFraude } from '../utileria/ilustraciones.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat07 = crearBeat(7, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const escena = crearEscenaFraude(medio);
    const anillo = crearAnillo(heroe, { color: C.rojo, grosor: 8 });
    const sello = crearSelloOval(frente, { texto: 'FRAUDE', color: C.rojo });
    const paga = crearPegatina(frente, { fs: 30, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { escena, anillo, sello, paga };
  },
  render(o, t, { sfx, tBomba, A }) {
    const tPing = sfx('alerta_ping', A.duracion - 1.6);
    o.escena.poner({ x: 360, y: 556, s: 1.0, r: -0.5 });
    o.escena.golpear(t, tramo(t, tBomba - 0.18, tBomba + 0.12, ease.in));
    const qS = tramo(t, tBomba - 0.1, tBomba + 0.3, ease.back);
    o.anillo.poner(t, tBomba + 0.04, { x: 360, y: 560, r0: 80, r1: 280, dur: 11 / 30, col: C.rojo });
    o.sello.poner({ x: 360, y: mezcla(160, 560, qS), s: mezcla(1.9, 0.92, qS), r: mezcla(-32, -8, qS), op: qS > 0.01 ? 1 : 0 });
    const qP = tramo(t, tPing, tPing + 0.35, ease.back);
    o.paga.poner({ texto: 'LO TERMINA PAGANDO LA FAMILIA', fondo: C.tinta, color: '#FFFFFF', x: 360, y: 782, r: -1.5, s: mezcla(1.3, 1, qP), op: tramo(t, tPing, tPing + 0.05) });
  },
  camara: (t, { sfx, tBomba, A }) => ({
    zoom: [1.05, 1.09], rot: [0.5, -0.4],
    punch: [{ t: tBomba, amp: 0.09 }],
    sacudidas: [[tBomba, 0.16, 11], [sfx('tachon_marcador', 2.2), 0.1, 6]],
  }),
});
