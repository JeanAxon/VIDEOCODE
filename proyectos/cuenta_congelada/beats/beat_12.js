// Beat 12 — «EL AHORRO SE EVAPORA» · Acto 3 peligro.
// Alcancía de "ahorro de toda una vida" ($12.400) evaporándose en nubes de vapor
// hasta quedar solo una silueta punteada vacía ($0).
import { crearBeat, C, crearVapor, crearDecorFondo, crearPegatina } from '../utileria/hielada.js';
import { crearAlcancíaEvapora } from '../utileria/ilustraciones.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat12 = crearBeat(12, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const alcancia = crearAlcancíaEvapora(heroe);
    const vapor = crearVapor(frente, { semilla: 23 });
    const vida = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { alcancia, vapor, vida };
  },
  render(o, t, { sfx, tBomba, A }) {
    const tVapor = sfx('vapor_silbido', 2.7);
    const tSucc = sfx('succion_vacio', tBomba + 0.2);
    const qE = tramo(t, tSucc, A.duracion - 0.55, ease.inOut);
    o.alcancia.poner({ x: 360, y: 556, s: 1.04, r: -1 });
    o.alcancia.evaporar(qE);
    o.vapor.poner(t - tVapor + 0.2, { x: 360, y: 460 });
    const qV = tramo(t, tBomba + 0.35, tBomba + 0.7, ease.back);
    o.vida.poner({ texto: 'AHORRO DE TODA UNA VIDA', fondo: C.tinta, color: '#FFFFFF', x: 360, y: 780, r: -1.5, s: mezcla(1.3, 1, qV), op: tramo(t, tBomba + 0.35, tBomba + 0.4) });
  },
  camara: (t, { sfx, tBomba }) => {
    const tS = sfx('succion_vacio', tBomba + 0.2);
    return { zoom: [1.08, 1.01], rot: [0.5, -0.5], pullBack: true, punch: [{ t: tBomba, amp: 0.07 }], sacudidas: [[tS, 0.14, 9]] };
  },
});
