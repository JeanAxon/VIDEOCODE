// Beat 06 — «SI NADIE AVISA» · Acto 2 la trampa.
// Casita apagada, reloj girando, sobres rojos AVISO DE COBRO apilándose frente a la puerta.
import {
  crearBeat, C, crearCasita, crearSiluetaFamilia,
} from '../utileria/casita.js';
import { objeto, ease, tramo, mezcla, FUENTE } from '@libreria/papel2d/index.js';

export const beat06 = crearBeat(6, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const casita = crearCasita(medio, { rotulo: 'SIN AVISO' });
    const familia = crearSiluetaFamilia(medio);
    const sobres = Array.from({ length: 4 }, (_, i) =>
      objeto(frente, `<div style="width:230px;height:86px;border:5px solid ${C.tinta};border-radius:14px;background:${C.rojo};display:flex;align-items:center;justify-content:center;color:#fff;font-family:${FUENTE};font-weight:900;font-size:21px;letter-spacing:.03em">AVISO DE COBRO</div>`, 230, 86)
    );
    return { casita, familia, sobres };
  },
  render(o, t, { tBomba }) {
    o.casita.poner({ x: 245, y: 555, s: 0.86 });
    o.casita.animo('preocupada');
    o.familia.poner({ x: 175, y: 760, s: 0.72 });

    o.sobres.forEach((s, i) => {
      const tIni = tBomba - 0.5 + i * 0.16;
      const q = tramo(t, tIni, tIni + 0.28, ease.back);
      s.poner({
        x: mezcla(680, 495 + (i % 2) * 14, q),
        y: mezcla(420, 725 - i * 48, q),
        r: (i % 2 ? -5 : 5),
        s: q,
        op: q,
      });
    });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.08],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.16, 10]],
  }),
});
