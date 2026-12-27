// Parte 1: arranca el cargador y se corta un hilito; la lámpara sigue igual; ella, doblada; tres monedas en la palma.
import { POSES_MANO } from '@libreria/piezas3d/index.js';
import { parte } from '../utileria/montaje.js';
import { crearSala, crearCargadorSuelto, crearGuia, PISO_CARGADOR } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { crearElla, POSES, PUF_ELLA } from '../utileria/persona.js';
import { crearMoneda, GRUESO_MONEDA } from '../utileria/dinero.js';
import { va, llega, cae, mez, camino, lim, toma } from '../utileria/ritmo.js';

export default parte('beat_01', (m) => {
  const s = crearSala(m); const c = crearCargadorSuelto(m); const mano = crearMano3(); const guia = crearGuia(m); const ella = crearElla(); const palma = crearMano3(); const monedas = [0, 1, 2].map(() => crearMoneda()); m.grupo.add(mano, ella.grupo, palma, ...monedas);
  c.meter(0); const metido = c.cuerpo.position.toArray(); const lista = [{ ...POSES.cansada, inclina: 0.34 }, { t: 3.4, d: 0.5, inclina: 0.66 }, { t: 4.12, d: 0.42, inclina: 0.45, cabeza: [0.20, 0.02, 0.05] }];
  return (t, w) => {
    const corteElla = 3.12; const cortePalma = w('por') + 0.02; const n = toma(t, [{ tipo: 'PD', hasta: corteElla }, { tipo: 'PM', hasta: cortePalma }, { tipo: 'PD' }]); const cerca = n === 0; const dedos = n === 2;
    s.tv.encender(1); s.hilo.actualizar(t, { fuerza: 0 }); s.chorro.actualizar(t, { fuerza: 0 });
    ella.grupo.visible = !cerca && !dedos; mano.visible = cerca; palma.visible = dedos; for (const q of monedas) q.visible = dedos && t > w('apenas') + 0.24; m.casa.puf.visible = !cerca && !dedos; m.casa.puf.position.set(...PUF_ELLA);
    // Cargador: tirón, sale y baja al piso.
    const tira = 0.007 * va(t, 0.05, 0.22) + 0.10 * llega(t, 0.24, 0.48); const baja = va(t, 0.62, 1.26);
    const alto = [PISO_CARGADOR[0], 0.135, PISO_CARGADOR[2]]; const p = mez([metido[0], metido[1], metido[2] + tira], alto, baja); p[2] += 0.05 * Math.sin(Math.PI * baja);
    // Lo suelta a un palmo del piso (la mano no cabe debajo), cae y da un saltito.
    const cayo = cae(t, 1.34, 1.49); const salto = 0.012 * Math.max(0, Math.sin(Math.PI * lim((t - 1.49) / 0.14))); c.en([p[0], mez(p[1], PISO_CARGADOR[1], cayo) + salto, p[2]]);
    c.hilo.actualizar(t, { corte: lim((t - 0.26) / 0.85) });
    if (cerca) {
      const suelta = va(t, 1.26, 1.40); const ido = va(t, 1.36, 1.95); guia.ir([p[0] + 0.45 * ido, p[1] + 0.05 * suelta + 0.32 * ido, p[2] + 0.42 * ido]); mano.agarrar(guia, 'cargador', { abre: suelta, codo: [-1.62 + 0.4 * ido, 0.50 + 0.3 * ido, 0.80 + 0.4 * ido] });
      camino(m, t, [[0, [-2.64, 0.47, 0.60], [-2.30, 0.25, 0.07], 38], [0.75, [-2.65, 0.48, 0.66], [-2.26, 0.23, 0.10], 38], [1.35, [-2.65, 0.44, 0.80], [-2.215, 0.045, 0.22], 38], [1.95, [-2.65, 0.44, 0.81], [-2.215, 0.045, 0.22], 38], [2.75, [-2.62, 0.74, 1.20], [-1.73, 0.62, 0.21], 42], [3.12, [-2.61, 0.75, 1.17], [-1.715, 0.635, 0.21], 42]]);
      const sube = va(t, 1.95, 2.7); m.luz.enfocar(mez([-2.26, 0.2, 0.15], [-1.85, 0.5, 0.2], sube), mez(0.34, 0.62, sube));
    } else if (!dedos) {
      ella.actua(t, lista, { parpadea: [3.9] }); const k = va(t, corteElla, cortePalma); m.mirar(mez([-2.46, 1.05, 3.35], [-2.44, 1.02, 3.0], k), [-2.10, 0.70, 0.8], 34); m.luz.enfocar([-2.0, 0.7, 0.7], 0.95);
    } else {
      const k = t - cortePalma; const en = [-1.90, 0.60 + 0.012 * llega(k, 0, 0.5), 0.72]; const o = { en, dedos: [-1, 0, -0.30], codo: [-1.42, 0.55, 1.02] }; const q = palma.ofrecer(o);
      palma.poner({ ...o, palma: [0, 1, 0.12], pose: POSES_MANO.puño, hacia: POSES_MANO.copa, k: va(t, w('apenas') + 0.08, w('monedas') + 0.02) });
      [[-0.012, 0, 0.006], [0.015, 0, -0.005], [0.001, 1, 0.004]].forEach(([x, y, z], i) => { monedas[i].position.set(q.x + x, q.y + (y + 0.5) * GRUESO_MONEDA, q.z + z); monedas[i].rotation.y = 0.6 + i * 1.3; });
      const j = va(t, cortePalma, 6.06); m.mirar(mez([-2.13, 0.88, 1.10], [-2.10, 0.82, 1.02], j), [-1.99, 0.595, 0.71], 36); m.luz.enfocar([-1.95, 0.6, 0.7], 0.22);
    }
  };
});
