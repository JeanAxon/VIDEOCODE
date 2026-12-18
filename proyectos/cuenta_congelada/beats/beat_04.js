// Beat 04 — «DEJA DE SER SUYO» · Acto 1 gancho.
// Escena práctica: el dinero pasa a una urna blindada "MASA HEREDITARIA" con cinta
// legal "SIN DUEÑO LEGAL · EN ESPERA" mientras la familia espera afuera.
import { crearBeat, C, crearPersonaFam, crearDecorFondo } from '../utileria/hielada.js';
import { crearUrnaHerencia } from '../utileria/ilustraciones.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat04 = crearBeat(4, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const urna = crearUrnaHerencia(heroe);
    const familia = [
      crearPersonaFam(frente, { color: C.ambar }),
      crearPersonaFam(frente, { color: '#E8894B' }),
      crearPersonaFam(frente, { color: '#C96A2E' }),
    ];
    const anillo = crearAnillo(medio, { color: C.ambar, grosor: 7 });
    return { urna, familia, anillo };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_goma', tBomba + 0.05);
    // Urna legal "MASA HEREDITARIA" (despejada de HERENCIA bomba)
    const qU = tramo(t, 0.15, 0.7, ease.back);
    o.urna.poner({ x: 360, y: 516, s: mezcla(0.76, 0.9, qU), r: 1 });
    o.urna.ponerCinta(tramo(t, tSello - 0.12, tSello + 0.25, ease.back));
    o.anillo.poner(t, tSello, { x: 360, y: 516, r0: 80, r1: 270, dur: 10 / 30, col: C.ambar });
    // La familia mira desde abajo sin poder tocarla (pies sobre ~810, libre de subtítulos)
    [1.4, 1.7, 2.0].forEach((t0, i) => {
      const q = tramo(t, t0, t0 + 0.45, ease.back);
      o.familia[i].poner({ x: 200 + i * 160, y: mezcla(850, 754, q), s: 0.48, r: (i - 1) * 3, op: q > 0.01 ? 1 : 0 });
    });
  },
  camara: (t, { sfx, tBomba, A }) => {
    const tSello = sfx('sello_goma', tBomba + 0.05);
    return { zoom: [1.06, 1.01], rot: [0.5, -0.5], pullBack: true, closeup: { tIni: 1.5, tFin: A.duracion - 0.6, orig: [360, 540], zoom: 1.07, vuelta: true }, punch: [{ t: tSello, amp: 0.08 }], sacudidas: [[tSello, 0.12, 8]] };
  },
});
