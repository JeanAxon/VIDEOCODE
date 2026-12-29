// Parte 4: la moneda topa con el mueble, el televisor se apaga y queda un hilito; sacar la clavija un año entero vale un billete.
import { parte } from '../utileria/montaje.js';
import { crearSala, crearGuia, PISO_CLAVIJA, SITIO_BILLETE } from '../utileria/sala.js';
import { crearCargadorSuelto, PISO_CARGADOR } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { crearBilletes, RADIO_MONEDA, GRUESO_MONEDA } from '../utileria/dinero.js';
import { va, cae, llega, mez, camino, lim, toma } from '../utileria/ritmo.js';

export default parte('beat_04', (m) => {
  const s = crearSala(m); const c = crearCargadorSuelto(m); c.en(PISO_CARGADOR); const mano = crearMano3(); const guia = crearGuia(m); const billete = crearBilletes(1); m.grupo.add(mano, billete); s.meterTv(0); const metida = s.clavijaTv.position.toArray();
  return (t, w) => {
    const corte = w('apenas') - 0.02; const n = toma(t, [{ tipo: 'PM', hasta: corte }, { tipo: 'PD' }]); m.casa.puf.visible = false; c.hilo.actualizar(t, { fuerza: 0 }); s.chorro.actualizar(t, { fuerza: 0 }); s.moneda.visible = true;
    // Moneda: llega rodando, topa con la pata y se acuesta.
    const topa = 0.22; const x = Math.min(-0.593, -0.593 - 0.36 * (topa - t)); const cayo = va(t, topa + 0.04, topa + 0.42); s.moneda.rotation.set(Math.PI / 2 * (1 - cayo), 0, 0, 'XZY'); s.moneda.position.set(x - 0.03 * va(t, topa, topa + 0.35), mez(RADIO_MONEDA, GRUESO_MONEDA / 2, cayo), 0.385 + 0.012 * cayo);
    const off = w('reposo') + 0.12; const img = t < off ? 1 : Math.max(0, 1 - (t - off) / 0.14); s.tv.encender(img).reposo(va(t, off + 0.12, off + 0.35));
    // Clavija del televisor: tirón limpio y al piso.
    const t0 = w('Desconectarlo') + 0.12; const tira = 0.006 * va(t, t0 - 0.12, t0) + 0.085 * llega(t, t0, t0 + 0.24); const baja = va(t, t0 + 0.36, t0 + 0.92); const p = mez([metida[0], metida[1], metida[2] + tira], [PISO_CLAVIJA[0], 0.125, PISO_CLAVIJA[2]], baja); p[2] += 0.04 * Math.sin(Math.PI * baja); const suelta = t0 + 0.94; const enPiso = cae(t, suelta + 0.07, suelta + 0.22); const salto = 0.010 * Math.max(0, Math.sin(Math.PI * lim((t - suelta - 0.22) / 0.13))); s.clavijaTv.position.set(p[0], mez(p[1], PISO_CLAVIJA[1], enPiso) + salto, p[2]); s.clavijaTv.rotation.set(0, 0, 0); s.cablear();
    s.hilo.actualizar(t, { llega: t < w('consume') ? 0 : llega(t, w('consume'), w('consume') + 1.1), corte: lim((t - t0) / (w('noches') + 0.25 - t0)) });
    const r1 = va(t, w('vatio') - 0.12, w('vatio') + 0.16) * (1 - va(t, t0 - 0.26, t0 - 0.08)); const r2 = va(t, w('dólar') - 0.06, w('dólar') + 0.24); m.rotulo.poner(r2 > 0 ? '1 dólar al año' : 'Menos de 1 vatio', r2 > 0 ? r2 : r1);
    if (n === 0) {
      const viene = va(t, t0 - 0.70, t0 - 0.14); const ab = Math.max(1 - va(t, t0 - 0.26, t0 - 0.10), va(t, suelta, suelta + 0.12)); const ido = va(t, suelta + 0.1, suelta + 0.62); mano.visible = t > t0 - 0.70; guia.ir([p[0] + 0.32 * (1 - viene) + 0.3 * ido, p[1] + 0.12 * (1 - viene) + 0.25 * ido, p[2] + 0.42 * (1 - viene) + 0.4 * ido]); mano.agarrar(guia, 'clavija', { gira: 1.9, abre: ab, codo: [-0.28, 0.52, 0.80] });
      camino(m, t, [[0, [-1.02, 0.30, 1.20], [-0.68, 0.0, 0.34], 36], [0.26, [-1.0, 0.32, 1.25], [-0.65, 0.03, 0.34], 36], [1.42, [-0.18, 0.94, 3.62], [0, 0.72, 0.2], 37], [2.10, [-0.16, 0.94, 3.45], [0, 0.72, 0.2], 37], [3.02, [-1.26, 0.52, 0.92], [-0.79, 0.21, 0.05], 38], [t0 - 0.22, [-1.24, 0.50, 0.86], [-0.80, 0.23, 0.06], 38], [t0 + 0.38, [-1.24, 0.48, 0.86], [-0.80, 0.20, 0.09], 38], [t0 + 0.88, [-1.27, 0.50, 1.02], [-0.83, 0.04, 0.18], 38], [corte, [-1.27, 0.50, 1.02], [-0.83, 0.035, 0.18], 38]]);
      const lejos = va(t, 0.3, 1.36) * (1 - va(t, 2.06, 2.8)); m.luz.enfocar(mez([-0.74, 0.22, 0.2], [0, 0.6, 0.3], lejos), mez(0.42, 0.95, lejos)); billete.mostrar(0);
    } else {
      mano.visible = false; billete.mostrar(1); const f = lim((t - corte) / (w('dólar') + 0.02 - corte)); const h = (1 - f) ** 1.15; billete.colocar(0, { x: SITIO_BILLETE[0] + 0.05 * Math.sin(f * 7.5) * h, y: SITIO_BILLETE[1] + 0.40 * h, z: SITIO_BILLETE[2] + 0.03 * h, rx: 0.35 * Math.sin(f * 9) * h, ry: 0.10 + 0.9 * h, rz: 0.40 * Math.cos(f * 7.5) * h }).listo();
      camino(m, t, [[corte, [-0.62, 0.80, 1.18], [-0.38, 0.56, 0.32], 36], [w('dólar'), [-0.60, 0.76, 1.10], [-0.41, 0.52, 0.34], 36], [w('meses') + 0.45, [-0.56, 0.66, 0.80], [-0.43, 0.475, 0.365], 34], [8.77, [-0.555, 0.655, 0.77], [-0.43, 0.475, 0.367], 34]]); m.luz.enfocar([-0.43, 0.5, 0.35], 0.32);
    }
  };
});
