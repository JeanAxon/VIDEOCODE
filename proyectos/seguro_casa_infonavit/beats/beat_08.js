// Beat 08 — «YA ESTÁ EN TU CRÉDITO» · Acto 2 la trampa.
// Contador baja a $0, sello CUBRE EL TOTAL, caja del botón dentro del recibo del crédito.
import {
  crearBeat, C, crearContadorDeuda, crearCajaBoton, crearSello,
} from '../utileria/casita.js';
import { objeto, ease, tramo, mezcla, FUENTE } from '@libreria/papel2d/index.js';

export const beat08 = crearBeat(8, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const contador = crearContadorDeuda(medio);
    const recibo = objeto(medio, `<div style="width:520px;height:360px;border:6px solid ${C.tinta};border-radius:22px;background:#fff;padding:20px;box-sizing:border-box;font-family:${FUENTE}">
      <div style="font-weight:900;font-size:26px;color:${C.tinta};border-bottom:4px solid ${C.tinta};padding-bottom:10px">TU CRÉDITO INFONAVIT</div>
      <div style="margin-top:14px;font-weight:800;font-size:18px;color:${C.nopal}">INCLUYE SIN COSTO EXTRA:</div>
    </div>`, 520, 360);
    const boton = crearCajaBoton(heroe, { color: C.rosa, rotulo: 'AUTOSEGURO' });
    const sello = crearSello(frente, { texto: 'CUBRE EL TOTAL', color: C.nopal, ancho: 320 });
    return { contador, recibo, boton, sello };
  },
  render(o, t, { tBomba }) {
    const qBaja = tramo(t, tBomba - 0.1, tBomba + 0.5, ease.out);
    o.contador.poner({ x: 360, y: 412, s: 0.86 });
    o.contador.valor(mezcla(480000, 0, qBaja));

    o.recibo.poner({ x: 360, y: 655, s: 0.92 });
    o.boton.poner({ x: 360, y: 695, s: 0.80 });
    o.boton.romperCristal(1);
    o.boton.luz(qBaja);

    const qS = tramo(t, tBomba + 0.25, tBomba + 0.55, ease.back);
    o.sello.poner({ x: 525, y: 545, s: mezcla(1.3, 0.78, qS), r: -10, op: qS });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.08],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
