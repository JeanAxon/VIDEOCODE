// Beat 03 — «UN SEGURO ESCONDIDO» · Acto 1 gancho.
// Closeup a la caja del botón: se limpia el polvo y se estampa AUTOSEGURO POR DEFUNCIÓN.
import {
  crearBeat, C, crearCajaBoton, crearSello,
} from '../utileria/casita.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat03 = crearBeat(3, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const boton = crearCajaBoton(heroe, { color: C.rosa, rotulo: 'AUTOSEGURO POR DEFUNCIÓN' });
    const sello = crearSello(frente, { texto: 'INCLUIDO', color: C.nopal, ancho: 300 });
    const anillo = crearAnillo(frente, { color: C.rosa, grosor: 7 });
    return { boton, sello, anillo };
  },
  render(o, t, { tBomba }) {
    const qLimpia = tramo(t, 0.3, tBomba, ease.out);
    const pulso = 1 + 0.025 * Math.sin(t * 3.5);
    o.boton.poner({ x: 360, y: 580, s: 1.48 * pulso });
    o.boton.polvo(1 - qLimpia);
    o.boton.romperCristal(tramo(t, tBomba, tBomba + 0.3, ease.out));

    const qS = tramo(t, tBomba - 0.04, tBomba + 0.22, ease.back);
    o.sello.poner({ x: 520, y: 745, s: mezcla(1.35, 0.85, qS), r: -12, op: qS });
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 240, dur: 0.35, col: C.rosa });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.18],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
