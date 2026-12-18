// Beat 05 — «APENAS LLEGA LA NOTICIA» · Acto 2.
// Diagrama práctico automático: [REGISTRO] envía señal de aviso → [SISTEMA BANCO]
// y el interruptor gigante cambia solo de verde ACTIVA a azul BAJO CERO.
import { crearBeat, C, crearDecorFondo, crearPegatina } from '../utileria/hielada.js';
import { crearCadenaBloqueo } from '../utileria/ilustraciones.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat05 = crearBeat(5, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const cadena = crearCadenaBloqueo(heroe);
    const anillo = crearAnillo(heroe, { color: C.cian, grosor: 7 });
    const auto = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { cadena, anillo, auto };
  },
  render(o, t, { sfx, tBomba }) {
    const tPing = sfx('alerta_ping', 1.4);
    const qIn = tramo(t, 0.1, 0.5, ease.out);
    o.cadena.poner({ x: 360, y: 568, s: mezcla(0.92, 1.0, qIn), r: 0.5 });
    const qSenal = tramo(t, tPing - 0.1, tBomba - 0.1, ease.inOut);
    const qSwitch = tramo(t, tBomba - 0.12, tBomba + 0.25, ease.back);
    o.cadena.estado(qSenal, qSwitch);
    o.anillo.poner(t, tBomba + 0.05, { x: 360, y: 660, r0: 60, r1: 240, dur: 10 / 30, col: C.cian });
    const qA = tramo(t, tBomba + 0.3, tBomba + 0.65, ease.back);
    o.auto.poner({ texto: 'BLOQUEO 100% AUTOMÁTICO', fondo: C.tinta, color: '#FFFFFF', x: 360, y: 786, r: -1.5, s: mezcla(1.3, 1, qA), op: tramo(t, tBomba + 0.3, tBomba + 0.35) });
  },
  camara: (t, { sfx, tBomba }) => ({
    zoom: [1.06, 1.0], rot: [-0.5, 0.5], pullBack: true,
    punch: [{ t: tBomba, amp: 0.07 }],
    sacudidas: [[sfx('clank_metal', tBomba + 0.3), 0.12, 8]],
  }),
});
