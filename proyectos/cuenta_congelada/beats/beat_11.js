// Beat 11 — «VA AL TESORO DEL ESTADO» · Acto 3 peligro.
// Edificio neoclásico del Tesoro del Estado con columnas y bóveda redonda
// tragándose los billetes que vuelan en arco.
import { crearBeat, C, crearVapor, crearDecorFondo, crearPegatina, etiquetaVertical } from '../utileria/hielada.js';
import { crearTesoroClasico } from '../utileria/ilustraciones.js';
import { crearBillete, volarEnArco, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat11 = crearBeat(11, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tesoro = crearTesoroClasico(medio);
    const billetes = Array.from({ length: 6 }, () => crearBillete(heroe, { color: C.verde }));
    const vapor = crearVapor(frente, { semilla: 11 });
    const etq = crearPegatina(frente, { fs: 32, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { tesoro, billetes, vapor, etq };
  },
  render(o, t, { sfx, tBomba }) {
    const tPuerta = sfx('puerta_boveda', 2.7);
    const tSuccion = sfx('succion_boveda', tBomba + 0.25);
    const qF = tramo(t, 0, 0.45, ease.out);
    o.tesoro.poner({ x: mezcla(460, 418, qF), y: 586, s: 0.9, r: mezcla(-2, 0.8, qF) });
    etiquetaVertical(o.etq, { texto: '¿Y ADÓNDE VA?', fondo: C.tinta, color: '#FFFFFF', x: 102, y: 586, op: tramo(t, 0.45, 0.8, ease.back) });
    o.billetes.forEach((b, i) => {
      const ini = tPuerta - 0.12 + i * 0.16;
      volarEnArco(b, (t - ini) / 0.75, { x: 120, y: 780 }, { x: 418, y: 636 }, { arco: 75 + (i % 3) * 26, giro: 160 + i * 30, s0: 0.4, s1: 0.15, fase: i * 29 });
    });
    o.vapor.poner(t - tSuccion, { x: 418, y: 405 });
  },
  camara: (t, { sfx, tBomba }) => ({
    zoom: [1.02, 1.07], rot: [-0.5, 0.4], pan: [[-14, 4], [14, -6]],
    punch: [{ t: tBomba + 0.05, amp: 0.08 }],
    sacudidas: [[sfx('succion_boveda', tBomba + 0.25), 0.16, 10]],
  }),
});
