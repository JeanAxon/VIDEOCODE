// Beat 07 — «AUNQUE ESTÉ ATRASADO» · Acto 2 la trampa.
// Contador con barra PAGOS ATRASADOS en rojo; el botón se pone verde en tBomba ("aunque").
import {
  crearBeat, C, crearContadorDeuda, crearCajaBoton, crearPegatina,
} from '../utileria/casita.js';
import { objeto, crearAnillo, ease, tramo, mezcla, FUENTE } from '@libreria/papel2d/index.js';

export const beat07 = crearBeat(7, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const contador = crearContadorDeuda(medio);
    const barra = objeto(medio, `<div style="width:420px;height:66px;border:6px solid ${C.tinta};border-radius:16px;background:#fff;overflow:hidden;position:relative;font-family:${FUENTE}">
      <div class="fill" style="position:absolute;left:0;top:0;bottom:0;width:78%;background:${C.rojo}"></div>
      <div style="position:relative;z-index:2;height:100%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:21px;color:${C.tinta}">PAGOS ATRASADOS</div>
    </div>`, 420, 66);
    const boton = crearCajaBoton(heroe, { color: C.rosa, rotulo: 'AUTOSEGURO' });
    const etq = crearPegatina(frente, { fs: 28, relleno: '6px 18px', radio: 14, borde: 5 });
    const anillo = crearAnillo(frente, { color: C.nopal, grosor: 7 });
    return { contador, barra, boton, etq, anillo };
  },
  render(o, t, { tBomba }) {
    o.contador.poner({ x: 360, y: 392, s: 0.85 });
    o.contador.valor(480000);
    o.barra.poner({ x: 360, y: 486, s: 0.94 });

    const qVerde = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.boton.poner({ x: 360, y: 650, s: 0.94 + 0.05 * qVerde });
    o.boton.romperCristal(1);
    o.boton.luz(qVerde);

    o.etq.poner({
      texto: 'NO IMPORTA EL ATRASO',
      fondo: C.nopal,
      color: '#FFFFFF',
      x: 360,
      y: 805,
      op: qVerde,
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 650, r0: 50, r1: 210, dur: 0.35, col: C.nopal });
  },
  camara: (t, { tBomba }) => ({
    whip: { dir: 'der', t: 0.05, dur: 0.25 },
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
