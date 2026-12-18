// Beat 22 — «¿NO SABES TU AFORE?» ★ ESTRELLA · Acto 5 segundo botón.
// Teléfono gigante con pantalla 55 1328 5000 en JetBrains Mono 58 px (estático ≥ 1.5 s) + chip CURP SIN COSTO.
import { crearBeat, C, crearTelefono, crearPegatina } from '../utileria/casita.js';
import { ease, tramo } from '@libreria/papel2d/index.js';

export const beat22 = crearBeat(22, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const tel = crearTelefono(heroe, { numero: '55 1328 5000', etiqueta: 'SARTEL' });
    const etq = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14, borde: 5 });
    return { tel, etq };
  },
  render(o, t, { tBomba }) {
    o.tel.poner({ x: 360, y: 575, s: 1.0 });
    o.tel.digitos(tramo(t, 0.08, Math.min(1.4, tBomba), ease.out));
    o.tel.timbre(t);

    o.etq.poner({
      texto: 'SIN COSTO · CON TU CURP EN LA MANO',
      fondo: C.nopal,
      color: '#FFFFFF',
      x: 360,
      y: 825,
      op: tramo(t, tBomba + 0.1, tBomba + 0.45, ease.back),
    });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.04, 1.0],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
