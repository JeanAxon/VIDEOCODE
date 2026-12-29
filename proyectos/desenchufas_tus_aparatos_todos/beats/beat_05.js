// Parte 5: vuelve la clavija y su hilito; al lado, un chorro lleva hasta la caja negra. Apagarla por fuera no cambia nada.
import { parte } from '../utileria/montaje.js';
import { crearGuia, PISO_CLAVIJA } from '../utileria/sala.js';
import { prepararSala } from '../utileria/prop_b05.js';
import { crearMano3 } from '../utileria/mano.js';
import { va, llega, mez, camino, lim, toma } from '../utileria/ritmo.js';

export default parte('beat_05', (m) => {
  const s = prepararSala(m); const mano = crearMano3(); const guia = crearGuia(m); m.grupo.add(mano); s.meterTv(0); const metida = s.clavijaTv.position.toArray(); const boton = [-0.205, 0.2875, 0.3868];
  return (t, w) => {
    const c1 = w('Ese') - 0.02; const c2 = w('puede') - 0.03; const c3 = w('aunque') - 0.14; const n = toma(t, [{ tipo: 'PM', hasta: c1 }, { tipo: 'PD', hasta: c2 }, { tipo: 'PP', hasta: c3 }, { tipo: 'PD' }]); const pulsa = w('apagado') - 0.05; const dentro = 0.48;
    s.calma(t, { chorro: va(t, w('una'), w('caja') + 0.1), latido: va(t, w('que'), w('gasta')) * (t < c1 ? 1 : 0.35) });
    // La clavija ya viene en la mano y entra.
    const fuera = 0.075 * (1 - va(t, 0.05, dentro)); const p = [metida[0], metida[1] + 0.022 * (1 - va(t, 0, 0.34)), metida[2] + fuera]; s.clavijaTv.position.set(...p); s.clavijaTv.rotation.set(0, 0, 0); s.cablear(); s.hilo.actualizar(t, { llega: llega(t, dentro, dentro + 0.9), fuerza: t < dentro ? 0 : 1 });
    const off = va(t, pulsa + 0.02, pulsa + 0.14); s.deco.encender(1 - off).pulsar(va(t, pulsa - 0.08, pulsa) * (1 - va(t, pulsa + 0.18, pulsa + 0.3)));
    m.rotulo.poner('Puede ser ×20', va(t, w('veinte') - 0.08, w('veinte') + 0.18) * (1 - va(t, pulsa + 0.30, pulsa + 0.50)), { color: 'gasto' });
    if (n === 0) {
      const ido = va(t, dentro + 0.12, dentro + 0.62); mano.visible = t < dentro + 0.62; guia.ir([p[0] + 0.3 * ido, p[1] + 0.25 * ido, p[2] + 0.4 * ido]); mano.agarrar(guia, 'clavija', { gira: 1.9, abre: va(t, dentro + 0.02, dentro + 0.16), codo: [-0.28, 0.52, 0.80] });
      camino(m, t, [[0, [-1.24, 0.50, 0.86], [-0.80, 0.23, 0.06], 38], [0.62, [-1.24, 0.48, 0.90], [-0.80, 0.20, 0.08], 38], [1.18, [-1.16, 0.40, 0.96], [-0.70, 0.08, 0.12], 38], [1.90, [-1.06, 0.60, 2.02], [-0.47, 0.18, 0.26], 38], [c1, [-0.98, 0.58, 1.82], [-0.45, 0.19, 0.28], 38]]);
      const k = va(t, 0.65, 1.85); m.luz.enfocar(mez([-0.80, 0.2, 0.12], [-0.52, 0.2, 0.28], k), mez(0.36, 0.5, k));
    } else if (n === 1) {
      mano.visible = false; camino(m, t, [[c1, [-0.52, 0.46, 1.42], [-0.32, 0.27, 0.34], 32], [c2, [-0.42, 0.40, 1.24], [-0.315, 0.275, 0.34], 32]]); m.luz.enfocar([-0.31, 0.32, 0.34], 0.3);
    } else if (n === 2) {
      mano.visible = false; camino(m, t, [[c2, [-0.99, 0.26, 0.68], [-0.765, 0.030, 0.08], 36], [c3, [-0.95, 0.22, 0.58], [-0.765, 0.026, 0.08], 36]]); m.luz.enfocar([-0.77, 0.06, 0.1], 0.24);
    } else {
      const cerca = va(t, c3, pulsa - 0.04); const lejos = va(t, pulsa + 0.22, pulsa + 0.62); const e = 0.10 * (1 - cerca) + 0.32 * lejos; const h = -0.0028 * va(t, pulsa - 0.08, pulsa) * (1 - va(t, pulsa + 0.18, pulsa + 0.3));
      mano.visible = lejos < 1; mano.tocar([boton[0] + e * 0.75, boton[1] + e * 0.1, boton[2] + e + h], { hacia: [-0.42, -0.10, -0.90], codo: [0.34, 0.40, 1.15] });
      camino(m, t, [[c3, [-0.36, 0.41, 1.04], [-0.235, 0.275, 0.37], 32], [pulsa + 0.2, [-0.35, 0.40, 1.00], [-0.235, 0.275, 0.37], 32], [pulsa + 0.70, [-1.16, 0.64, 2.16], [-0.50, 0.17, 0.25], 38], [7.33, [-1.15, 0.63, 2.10], [-0.50, 0.17, 0.25], 38]]);
      const k = va(t, pulsa + 0.20, pulsa + 0.70); m.luz.enfocar(mez([-0.28, 0.3, 0.38], [-0.54, 0.2, 0.28], k), mez(0.28, 0.5, k));
    }
  };
});
