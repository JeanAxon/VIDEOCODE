// Parte 3: lo arranca otra vez y el medidor ni se entera; persigue una moneda mientras el chorro corre por detrás y tiñe el recibo.
import { parte } from '../utileria/montaje.js';
import { crearSala, crearCargadorSuelto, crearGuia, SITIO_MONEDA, PISO_CARGADOR } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { RADIO_MONEDA } from '../utileria/dinero.js';
import { va, llega, cae, mez, camino, lim, toma } from '../utileria/ritmo.js';

/** Moneda de canto: cruza la mesa, cae, rebota una vez y rueda hasta la pata del mueble (x = -0,593). Compartida con la parte 4. */
export function rodar(moneda, t) {
  const R = RADIO_MONEDA; const z0 = 0.392; const zF = 0.385; const borde = -1.505; const tb = 0.42; const alto = 0.52; const tc = 0.30; const tr = 0.20; const x0 = SITIO_MONEDA[0]; const vx = 0.42;
  let x; let y; if (t < tb) { x = x0 + (borde - x0) * lim(t / tb) ** 1.6; y = alto + R; } else if (t < tb + tc) { const k = (t - tb) / tc; x = borde + vx * tc * k; y = alto * (1 - k * k) + R; } else if (t < tb + tc + tr) { const k = (t - tb - tc) / tr; x = borde + vx * (tc + tr * k); y = R + 0.045 * 4 * k * (1 - k); } else { const u = t - tb - tc - tr; x = Math.min(-0.593, borde + vx * (tc + tr) + 0.36 * u - 0.012 * u * u); y = R; }
  moneda.position.set(x, y, z0 + (zF - z0) * lim((x - borde) / 0.9)); moneda.rotation.set(Math.PI / 2, 0, 0, 'ZXY'); moneda.rotation.z = -(x - x0) / R; return x;
}
export default parte('beat_03', (m) => {
  const s = crearSala(m); const c = crearCargadorSuelto(m); const mano = crearMano3(); const guia = crearGuia(m); m.grupo.add(mano); c.meter(0); const metido = c.cuerpo.position.toArray();
  return (t, w) => {
    const P = w('Persigues'); const c1 = P - 0.02; const c2 = w('inflan') + 0.28; const n = toma(t, [{ tipo: 'PD', hasta: c1 }, { tipo: 'PM', hasta: c2 }, { tipo: 'PD' }]); m.casa.puf.visible = false; m.casa.medidor.poner(t * 0.45); s.tv.encender(1); s.hilo.actualizar(t); s.moneda.visible = true;
    const tira = 0.007 * va(t, 0.02, 0.14) + 0.10 * llega(t, 0.16, 0.38); s.chorro.actualizar(t, { fuerza: va(t, c1, c1 + 0.2), latido: 0.7 });
    if (n === 0) {
      c.en([metido[0], metido[1], metido[2] + tira]); c.hilo.actualizar(t, { corte: lim((t - 0.18) / 0.7) }); mano.visible = t < 1.75; mano.agarrar(c.cuerpo, 'cargador', { codo: [-1.62, 0.50, 0.80] });
      camino(m, t, [[0, [-2.64, 0.47, 0.60], [-2.30, 0.31, 0.07], 38], [0.75, [-2.64, 0.47, 0.64], [-2.26, 0.27, 0.10], 38], [1.42, [-2.72, 1.15, 3.75], [-2.70, 0.95, 1.6], 40], [2.12, [-3.23, 1.53, 3.86], [-3.27, 1.44, 2.86], 32], [2.45, [-3.235, 1.525, 3.80], [-3.27, 1.44, 2.88], 32], [2.95, [-3.255, 1.49, 3.40], [-3.27, 1.435, 2.92], 30], [c1, [-3.258, 1.487, 3.36], [-3.27, 1.432, 2.92], 30]]);
      const k = va(t, 0.9, 1.5); m.luz.enfocar(mez([-2.26, 0.2, 0.15], [-3.2, 1.42, 2.85], k), mez(0.34, 0.42, k));
    } else if (n === 1) {
      c.en(PISO_CARGADOR); c.hilo.actualizar(t, { fuerza: 0 }); const x = rodar(s.moneda, t - w('Persigues') + 0.10); const u = t - w('centavos'); mano.visible = u > 0.1; const mx = Math.min(x - 0.20, -1.95 + 0.80 * Math.max(0, u)) - 0.25 * va(t, P + 2.45, P + 3.1); const an = 0.012 * Math.sin(t * 9); mano.poner({ en: [mx, 0.102 + an, 0.42], dedos: [1, -0.28, -0.04], palma: [-0.25, -1, 0], pose: 'relajada', codo: [mx - 0.42, 0.42, 0.86] });
      camino(m, t, [[c1, [-1.62, 0.84, 1.55], [-1.64, 0.50, 0.36], 38], [P + 0.45, [-1.45, 0.62, 1.50], [-1.50, 0.34, 0.36], 38], [P + 1.10, [-1.05, 0.36, 1.45], [-1.24, 0.06, 0.34], 36], [P + 2.10, [-0.72, 0.36, 1.32], [-0.90, 0.02, 0.28], 36], [P + 2.80, [-0.98, 0.46, 1.16], [-0.78, 0.13, 0.05], 38], [c2, [-1.0, 0.45, 1.08], [-0.78, 0.13, 0.04], 38]]);
      const k = va(t, P + 0.3, P + 2.0); m.luz.enfocar(mez([-1.6, 0.35, 0.35], [-0.95, 0.15, 0.25], k), 0.5);
    } else {
      c.en(PISO_CARGADOR); c.hilo.actualizar(t, { fuerza: 0 }); mano.visible = false; s.moneda.visible = false; const k = va(t, c2, 7.43); const tinte = va(t, w('recibo') - 0.1, w('recibo') + 0.35); s.recibo.teñir(0.9 * tinte).marcarTotal(1 - tinte > 0.5 ? 0 : 1); m.mirar(mez([-1.93, 0.72, 0.98], [-1.86, 0.70, 0.86], k), [-1.655, 0.605, 0.32], 34); m.luz.enfocar([-1.66, 0.64, 0.34], 0.28);
    }
  };
});
