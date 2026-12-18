// Beat 19 — «MÁS DEL 90 %» · Acto 5 segundo botón.
// Waffle 10×10: 90 personas sin beneficiarios y 10 con beneficiario; cifra 90 % arriba.
import {
  crearBeat, C, crearWaffle100, crearPegatina,
} from '../utileria/casita.js';
import { objeto, ease, tramo, FUENTE_MONO } from '@libreria/papel2d/index.js';

export const beat19 = crearBeat(19, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const waffle = crearWaffle100(heroe);
    const cifra = objeto(frente, `<div style="font-family:'JetBrains Mono',monospace;font-weight:900;font-size:68px;color:${C.rojo};text-shadow:0 4px 0 #fff">&gt; 90 %</div>`, 320, 84, { sombra: 0 });
    const etq = crearPegatina(frente, { fs: 26, relleno: '6px 18px', radio: 14, borde: 5 });
    return { waffle, cifra, etq };
  },
  render(o, t, { tBomba }) {
    o.waffle.poner({ x: 360, y: 620, s: 0.84 });
    o.waffle.llenar(tramo(t, 0.15, tBomba + 0.7, ease.out));

    o.cifra.poner({ x: 360, y: 390, s: 0.9, op: tramo(t, tBomba - 0.1, tBomba + 0.2, ease.back) });
    o.etq.poner({
      texto: 'SIN BENEFICIARIOS DESIGNADOS',
      fondo: C.rojo,
      color: '#FFFFFF',
      x: 360,
      y: 825,
      op: tramo(t, tBomba + 0.2, tBomba + 0.55, ease.out),
    });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.1, 1.0],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
