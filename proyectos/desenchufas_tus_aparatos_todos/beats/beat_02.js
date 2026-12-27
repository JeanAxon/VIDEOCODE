// Parte 2: la moneda junto al recibo de cien; el cargador vuelve a la pared sin celular en la punta y su hilo cuesta centavos.
import { parte } from '../utileria/montaje.js';
import { crearSala, crearCargadorSuelto, crearGuia, PISO_CARGADOR, SITIO_MONEDA, PUNTA } from '../utileria/sala.js';
import { INCLINA } from '../utileria/recibo.js';
import { crearMano3 } from '../utileria/mano.js';
import { va, llega, mez, camino, golpe, toma } from '../utileria/ritmo.js';

export default parte('beat_02', (m) => {
  const s = crearSala(m); const c = crearCargadorSuelto(m); const mano = crearMano3(); const guia = crearGuia(m); m.grupo.add(mano);
  c.meter(0); const metido = c.cuerpo.position.toArray();
  return (t, w) => {
    const c1 = 3.62; const c2 = w('cuesta') + 0.06; const c3 = w('año') - 0.14; const n = toma(t, [{ tipo: 'PD', hasta: c1 }, { tipo: 'PD', hasta: c2 }, { tipo: 'PP', hasta: c3 }, { tipo: 'PD' }]); m.casa.puf.visible = false; s.tv.encender(1); s.hilo.actualizar(t, { fuerza: 0 }); s.chorro.actualizar(t, { fuerza: 0 }); s.moneda.visible = true; mano.visible = true;
    const rotulo = va(t, w('cincuenta') - 0.12, w('cincuenta') + 0.18); m.rotulo.poner('Menos de 50 ¢ al año', rotulo, { color: 'centavos' });
    if (n === 0 || n === 2) c.en(n === 0 ? PISO_CARGADOR : metido);
    if (n === 0) {
      const cayo = w('ponle') + 0.06; const k = va(t, -0.1, 1.05); const b = va(t, 1.2, cayo); const p = mez(mez([-1.99, 0.70, 0.66], [SITIO_MONEDA[0], 0.60, SITIO_MONEDA[2] + 0.01], k), SITIO_MONEDA, b); s.moneda.position.set(...p); s.moneda.rotation.set(0, 0.5, 0);
      const ab = va(t, cayo + 0.03, cayo + 0.22); const ido = va(t, cayo + 0.14, cayo + 0.75); guia.ir([p[0] - 0.40 * ido, p[1] + 0.03 * ab + 0.24 * ido, p[2] + 0.42 * ido], [0, 0, 0]); mano.agarrar(guia, 'moneda', { abre: ab, gira: Math.PI, inclina: -0.5, codo: [p[0] - 0.55, p[1] + 0.25, p[2] + 0.22] });
      s.recibo.rotation.x = INCLINA + 0.035 * Math.sin((t - 0.6) * 11) * golpe(t, 0.6, 0.7);
      camino(m, t, [[0, [-1.70, 1.00, 1.66], [-1.83, 0.62, 0.45], 37], [0.8, [-1.72, 0.96, 1.62], [-1.755, 0.60, 0.36], 37], [2.3, [-1.74, 0.92, 1.58], [-1.755, 0.595, 0.36], 37], [3.15, [-1.80, 0.760, 1.40], [-1.708, 0.600, 0.35], 38], [c1, [-1.80, 0.745, 1.33], [-1.708, 0.600, 0.35], 38]]);
      m.luz.enfocar([-1.76, 0.62, 0.36], 0.34); s.recibo.marcarTotal(va(t, w('cien'), w('cien') + 0.3));
    } else if (n === 1) {
      const entra = va(t, c1, 4.24); c.meter(0.13 * (1 - entra) ** 1.0); const p = c.cuerpo.position; const ab = va(t, 4.36, 4.54); const ido = va(t, 4.46, 4.98); guia.ir([p.x + 0.40 * ido, p.y + 0.18 * ido, p.z + 0.02 * ab + 0.45 * ido]); mano.agarrar(guia, 'cargador', { abre: ab, codo: [-1.70 + 0.3 * ido, 0.48 + 0.3 * ido, 0.70 + 0.4 * ido] });
      c.hilo.actualizar(t, { llega: t < 4.26 ? 0 : llega(t, 4.26, 5.45) });
      camino(m, t, [[c1, [-2.64, 0.47, 0.60], [-2.29, 0.25, 0.07], 38], [4.45, [-2.64, 0.46, 0.62], [-2.30, 0.25, 0.08], 38], [5.3, [-2.58, 0.36, 1.10], [PUNTA[0] - 0.05, -0.05, PUNTA[2] - 0.03], 34], [c2, [-2.56, 0.33, 1.05], [PUNTA[0] - 0.045, -0.045, PUNTA[2] - 0.03], 34]]); const k = va(t, 4.5, 5.3); m.luz.enfocar(mez([-2.27, 0.25, 0.1], [-2.32, 0.05, 0.42], k), 0.34);
    } else if (n === 2) {
      c.hilo.actualizar(t); mano.visible = false; const k = va(t, c2, c3); s.moneda.rotation.y = 0.5; s.recibo.marcarTotal(1); m.mirar(mez([-1.99, 0.685, 0.62], [-1.965, 0.655, 0.57], k), [-1.835, 0.505, 0.35], 30); const b = golpe(t, w('cincuenta'), 0.5); m.luz.enfocar([-1.80, 0.54, 0.35], 0.18, { fuerza: 1 + 0.55 * b });
    } else {
      const v = va(t, 7.62, 8.12); c.meter(0); c.hilo.actualizar(t); const p = c.cuerpo.position; guia.ir([p.x + 0.30 * (1 - v), p.y + 0.10 * (1 - v), p.z + 0.34 * (1 - v)]); mano.agarrar(guia, 'cargador', { abre: 1 - va(t, 7.98, 8.16), codo: [-1.62, 0.50, 0.80] });
      m.mirar([-2.64, 0.47, 0.60], [-2.30, 0.31, 0.07], 38); m.luz.enfocar([-2.26, 0.2, 0.15], 0.34);
    }
  };
});
