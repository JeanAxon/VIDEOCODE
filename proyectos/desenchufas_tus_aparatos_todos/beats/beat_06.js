// Parte 6: la caja y la consola vieja pasan el día entero gastando; en billetes, uno del televisor contra treinta de la caja.
import { parte } from '../utileria/montaje.js';
import { prepararSala, crearPila, SITIO_PILA } from '../utileria/prop_b05.js';
import { va, cae, mez, camino, toma } from '../utileria/ritmo.js';

const N = 30;
export default parte('beat_06', (m) => {
  const s = prepararSala(m); const pila = crearPila(m, N, SITIO_PILA, -0.06);
  return (t, w) => {
    const c1 = w('Un') - 0.30; const plano = toma(t, [{ tipo: 'PM', hasta: c1 }, { tipo: 'PD' }]); s.calma(t, { latido: 0.6 }); s.deco.encender(0); s.consola.encender(va(t, w('consolas') - 0.05, w('consolas') + 0.2));
    // Un día entero: dos vueltas de la aguja corta; la luz se mueve con ella.
    const k = va(t, w('trabajan') - 0.1, w('día') + 0.1); s.reloj.hora(9 + 18 * k, 41 + 360 * k); const sol = Math.sin(Math.PI * 2 * k) ** 2;
    const a = w('costarte') - 0.06; const paso = 0.030; let n = 0;
    for (let i = 0; i < N; i += 1) { const t0 = a + i * paso; if (t < t0) break; n += 1; const q = pila.sitio(i, 1.6); const f = cae(t, t0, t0 + 0.24); const h = 1 - f; pila.colocar(i, { ...q, y: q.y + 0.34 * h, x: q.x + 0.05 * h * Math.sin(i * 2.1), z: q.z + 0.03 * h, rx: 0.5 * h * Math.sin(i * 1.7), ry: q.ry + 0.7 * h * Math.cos(i), rz: 0.4 * h * Math.cos(i * 2.3) }); }
    pila.mostrar(n).listo(); m.rotulo.poner('Puede costar<br>$30 al año', va(t, w('treinta') - 0.05, w('treinta') + 0.22), { color: 'gasto' });
    if (plano === 0) {
      camino(m, t, [[0, [-1.15, 0.63, 2.10], [-0.50, 0.17, 0.25], 38], [0.85, [-0.06, 0.66, 3.05], [0.02, 0.30, 0.28], 40], [1.45, [-0.05, 0.65, 2.98], [0.02, 0.30, 0.28], 40], [2.35, [0.18, 0.58, 1.86], [0.29, 0.38, 0.34], 36], [c1, [0.22, 0.57, 1.70], [0.29, 0.385, 0.34], 36]]);
      const e = va(t, 0, 0.9); m.luz.enfocar(mez([-0.5, 0.2, 0.28], [0.03, 0.36, 0.3], e), mez(0.5, 0.72, e), { desde: [0.75 - 0.55 * sol, 1.05, 1.25], fuerza: 1 - 0.35 * sol });
    } else {
      camino(m, t, [[c1, [-1.10, 0.34, 1.02], [-0.68, 0.12, 0.18], 38], [5.10, [-0.74, 0.44, 1.46], [-0.36, 0.23, 0.30], 37], [5.85, [-0.62, 0.58, 1.44], [-0.34, 0.31, 0.33], 36], [6.55, [-0.50, 0.90, 1.44], [-0.335, 0.375, 0.36], 35], [w('año') - 0.1, [-0.48, 0.90, 1.38], [-0.335, 0.38, 0.36], 35], [8.7, [-0.45, 0.88, 1.33], [-0.335, 0.385, 0.365], 35]]);
      const e = va(t, 4.55, 6.35); m.luz.enfocar(mez([-0.6, 0.15, 0.2], [-0.33, 0.42, 0.36], e), mez(0.45, 0.33, e));
    }
  };
});
