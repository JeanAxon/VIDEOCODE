// Beat 09 — «1. LLAMA A INFONATEL» ★ ESTRELLA · Acto 3 los pasos.
// Teléfono gigante con pantalla 800 008 3900 en JetBrains Mono 58 px (estático ≥ 1.5 s).
import { crearBeat, C, crearTelefono, crearPegatina } from '../utileria/casita.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat09 = crearBeat(9, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const tel = crearTelefono(heroe, { numero: '800 008 3900', etiqueta: 'INFONATEL' });
    const etq = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14, borde: 5 });
    return { tel, etq };
  },
  render(o, t, { tBomba }) {
    // Teléfono panorámico centrado: número en 58 px 100% legible sin nada encima
    o.tel.poner({ x: 360, y: 575, s: 1.0 });
    o.tel.digitos(tramo(t, 0.08, Math.min(1.4, tBomba + 0.15), ease.out));
    o.tel.timbre(t);

    const qCaso = tramo(t, tBomba + 0.15, tBomba + 0.55, ease.back);
    o.etq.poner({
      texto: 'PIDE NÚMERO DE CASO · AUTOSEGURO',
      fondo: C.amarillo,
      color: C.tinta,
      x: 360,
      y: 825,
      s: mezcla(0.75, 0.96, qCaso),
      op: qCaso,
    });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.04, 1.0],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
