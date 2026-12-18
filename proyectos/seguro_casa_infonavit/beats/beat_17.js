// Beat 17 — «DEJA UN TESTAMENTO» · Acto 4 la casa.
// Comparación: sin testamento (largo) vs con testamento (directo) + sello TESTAMENTO.
import {
  crearBeat, C, crearSello,
} from '../utileria/casita.js';
import { objeto, ease, tramo, mezcla, FUENTE } from '@libreria/papel2d/index.js';

export const beat17 = crearBeat(17, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const comp = objeto(heroe, `<div style="width:600px;height:360px;display:flex;gap:18px;font-family:${FUENTE}">
      <div style="flex:1;border:6px solid ${C.tinta};border-radius:22px;background:#FFF0EE;padding:18px;box-sizing:border-box">
        <div style="font-weight:900;font-size:21px;color:${C.rojo};text-align:center">SIN TESTAMENTO</div>
        <div style="margin-top:22px;display:flex;flex-direction:column;gap:12px">
          ${[1, 2, 3, 4].map((k) => `<div style="height:38px;border:4px solid ${C.tinta};border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px">TRÁMITE ${k}</div>`).join('')}
        </div>
      </div>
      <div style="flex:1;border:6px solid ${C.tinta};border-radius:22px;background:#E2F7E9;padding:18px;box-sizing:border-box">
        <div style="font-weight:900;font-size:21px;color:${C.nopal};text-align:center">CON TESTAMENTO</div>
        <div style="margin-top:64px;padding:24px 12px;border:5px solid ${C.tinta};border-radius:16px;background:${C.nopal};color:#fff;font-weight:900;font-size:24px;text-align:center">MENOS TRÁMITES</div>
      </div>
    </div>`, 600, 360);
    const sello = crearSello(frente, { texto: 'TESTAMENTO', color: C.cobalto, ancho: 300 });
    return { comp, sello };
  },
  render(o, t, { tBomba }) {
    o.comp.poner({ x: 360, y: 580, s: 0.98 });

    const qS = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.sello.poner({ x: 515, y: 455, s: mezcla(1.3, 0.85, qS), r: -10, op: qS });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
