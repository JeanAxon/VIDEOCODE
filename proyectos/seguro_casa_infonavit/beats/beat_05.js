// Beat 05 — «LO QUE VAS A SABER» · Acto 1 gancho.
// Mapa de la promesa: 3 fichas (PASOS, PLAZO, 2.º BOTÓN). La ficha PLAZO palpita en tBomba.
import { crearBeat, C } from '../utileria/casita.js';
import { objeto, ease, tramo, mezcla, FUENTE } from '@libreria/papel2d/index.js';

export const beat05 = crearBeat(5, {
  construir(esc) {
    const { heroe } = esc.capas;
    const ficha = (num, titulo, sub, bg, fg = C.tinta) =>
      objeto(heroe, `<div style="width:560px;height:122px;border:6px solid ${C.tinta};border-radius:22px;background:${bg};display:flex;align-items:center;padding:0 22px;box-sizing:border-box;gap:18px;font-family:${FUENTE}">
        <div style="width:62px;height:62px;border-radius:16px;border:5px solid ${C.tinta};background:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:32px;color:${C.tinta};flex-shrink:0">${num}</div>
        <div>
          <div style="font-weight:900;font-size:30px;color:${fg};line-height:1.05">${titulo}</div>
          <div style="font-weight:800;font-size:18px;color:${fg};opacity:.85;margin-top:4px">${sub}</div>
        </div>
      </div>`, 560, 122);
    const f1 = ficha('1', 'LOS 4 PASOS', 'Cómo pedir el Autoseguro', '#FFFFFF');
    const f2 = ficha('2', 'EL PLAZO LÍMITE', 'No lo puedes perder', C.rojo, '#FFFFFF');
    const f3 = ficha('3', 'EL SEGUNDO BOTÓN', 'Beneficiarios de tu Afore', C.cobalto, '#FFFFFF');
    return { f1, f2, f3 };
  },
  render(o, t, { tBomba }) {
    const q1 = tramo(t, 0.15, 0.55, ease.back);
    const q2 = tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back);
    const q3 = tramo(t, tBomba + 0.9, tBomba + 1.35, ease.back);

    o.f1.poner({ x: mezcla(160, 360, q1), y: 440, s: q1, op: q1 });
    const latido = t >= tBomba ? 1 + 0.04 * Math.sin((t - tBomba) * 10) : 1;
    o.f2.poner({ x: mezcla(560, 360, q2), y: 590, s: q2 * latido, op: q2 });
    o.f3.poner({ x: mezcla(160, 360, q3), y: 740, s: q3, op: q3 });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
