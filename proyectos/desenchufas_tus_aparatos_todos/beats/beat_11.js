// Parte 11: pasó la tormenta. Un dedo corta la regleta y el chorro se apaga; se suma la consola y otro toque apaga las dos cajas.
import { parte } from '../utileria/montaje.js';
import { crearSala, crearGuia } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { crearRegleta } from '../utileria/regleta.js';
import { crearClavija, enchufar } from '../utileria/enchufe.js';
import { crearCable, RADIO } from '../utileria/cable.js';
import { crearFlujo } from '../utileria/flujo.js';
import { crearTormenta } from '../utileria/tormenta.js';
import { PALETA, enMundo } from '../utileria/materiales.js';
import { SITIO_REGLETA, rutaRegleta, rutaAparato } from '../utileria/prop_b11.js';
import { va, mez, camino, lim, toma } from '../utileria/ritmo.js';

export default parte('beat_11', (m) => {
  const s = crearSala(m); const reg = crearRegleta(); reg.position.set(...SITIO_REGLETA); const cReg = crearClavija({ color: 'claro' }); const cCon = crearClavija(); const cableReg = crearCable({ radio: RADIO.normal }); const cableCon = crearCable({ color: 'oscuro', radio: RADIO.normal }); const fReg = crearFlujo('chorro'); const fCon = crearFlujo('hilo', { color: PALETA.ambar, escala: 1.6 }); const mano = crearMano3(); const guia = crearGuia(m); const cielo = crearTormenta(m.casa.ventanas.sala);
  m.grupo.add(reg, cReg, cCon, cableReg, cableCon, fReg, fCon, mano); m.grupo.updateMatrixWorld(true); s.meterTv(0); enchufar(cReg, m.casa.enchufes.B, 1, 0); enchufar(s.clavijaDeco, reg, 2, 0); enchufar(cCon, reg, 4, 0); const metida = cCon.position.clone(); m.grupo.updateMatrixWorld(true);
  const rr = rutaRegleta(cReg.salida, reg.entrada); cableReg.poner(rr); fReg.poner(rr); const rd = rutaAparato(s.clavijaDeco.salida, s.deco.entrada, { fondo: 0.028, entra: 0.085 }); s.cableDeco.poner(rd); s.chorro.poner(rd); let antes = -1;
  return (t, w) => {
    const t1 = w('corta') + 0.06; const t2 = w('Conectas') + 0.08; const entra = 6.12; const t3 = w('apagar') + 0.07; const c1 = 5.62; const c2 = 7.40; const n = toma(t, [{ tipo: 'PD', hasta: c1 }, { tipo: 'PD', hasta: c2 }, { tipo: 'PG' }]); /* corte: abierta, la manga enseñaría su final */ m.casa.puf.visible = false; cielo.poner(t, { nubes: 0.30, gotas: 1, rayo: 0 });
    const pulsa = (a) => va(t, a - 0.08, a) * (1 - va(t, a + 0.10, a + 0.24)); const on = t < t1 ? 1 : t < t2 ? 0 : t < t3 ? 1 : 0; reg.encender(on);
    // El chorro se vacía desde la regleta; la caja se apaga cuando el corte le llega.
    const deco = t < t2 ? 1 - va(t, w('espera') + 0.04, w('espera') + 0.20) : va(t, t2 + 0.75, t2 + 0.98) * (1 - va(t, t3 + 0.58, t3 + 0.72)); s.deco.encender(deco); s.tv.encender(0).reposo(1); s.hilo.actualizar(t, { fuerza: 0 });
    s.chorro.actualizar(t, t < t2 ? { corte: lim((t - t1) / (w('espera') - t1)) } : { llega: lim((t - t2) / 0.8), corte: lim((t - t3) / 0.62) }); fReg.actualizar(t, { fuerza: t < t2 ? 1 - va(t, t1, t1 + 0.12) : va(t, t2, t2 + 0.1) * (1 - va(t, t3, t3 + 0.12)) });
    const fuera = 0.085 * (1 - va(t, c1 + 0.04, entra)) + (t < c1 ? 0.085 : 0) * 0; cCon.visible = cableCon.visible = t >= c1; if (Math.abs(fuera - antes) > 1e-6) { antes = fuera; cCon.position.copy(metida); cCon.position.y += fuera; cCon.updateMatrixWorld(true); const rc = rutaAparato(cCon.salida, s.consola.entrada, { fondo: 0.037, entra: 0.115 }); cableCon.poner(rc); fCon.poner(rc); }
    const con = va(t, entra + 0.20, entra + 0.34) * (1 - va(t, t3 + 0.58, t3 + 0.72)); s.consola.encender(con); fCon.actualizar(t, { fuerza: t < entra ? 0 : 1, llega: lim((t - entra) / 0.30), corte: lim((t - t3) / 0.70) });
    // Mano: el índice en el interruptor, la clavija y otra vez el interruptor.
    const tecla = enMundo(reg.interruptor, 0, -0.006, 0.0036); const toca = (a, sale, viene = 0.55) => { const k = va(t, a - viene, a - 0.12); const g = va(t, a + 0.16, a + sale); const h = pulsa(a); mano.tocar([tecla.x + 0.16 * (1 - k) + 0.18 * g, tecla.y + 0.012 * (1 - h) + 0.13 * (1 - k) + 0.20 * g, tecla.z + 0.20 * (1 - k) + 0.26 * g], { hacia: [-0.30, -0.70, -0.65], arriba: [0, 0.68, -0.73], codo: [-0.66 + 0.2 * g, 0.55 + 0.2 * g, 0.98 + 0.2 * g] }); };
    if (t < 3.3) { mano.visible = t > t1 - 0.60 && t < t1 + 0.48; toca(t1, 0.46); } else if (t < c1) { mano.visible = t > t2 - 0.50 && t < t2 + 0.52; toca(t2, 0.50); } else if (t < entra + 0.34) { mano.visible = true; const p = cCon.position; const ido = va(t, entra + 0.10, entra + 0.36); guia.ir([p.x + 0.05 * ido, p.y + 0.12 * ido, p.z + 0.12 * ido], [-Math.PI / 2, 0, 0]); mano.agarrar(guia, 'clavija', { gira: 0.35, abre: va(t, entra + 0.04, entra + 0.16), codo: [p.x + 0.34, p.y + 0.48, p.z + 0.40] }); } else { mano.visible = t < c2; toca(t3, 0.75, t3 - entra - 0.34); }
    if (n === 0) camino(m, t, [[0, [-1.24, 1.42, 1.93], [-1.20, 1.52, 0.0], 38], [0.22, [-1.24, 1.40, 1.90], [-1.20, 1.48, 0.0], 38], [0.95, [-1.42, 0.50, 1.02], [-1.02, 0.015, 0.30], 38], [2.10, [-1.40, 0.48, 0.97], [-1.02, 0.015, 0.30], 38], [2.66, [-0.50, 0.56, 1.24], [-0.31, 0.26, 0.25], 38], [t2 - 1.02, [-0.49, 0.55, 1.16], [-0.31, 0.26, 0.25], 38], [t2 - 0.48, [-1.42, 0.50, 1.02], [-1.02, 0.015, 0.30], 38], [t2 + 0.46, [-1.40, 0.49, 1.00], [-1.01, 0.015, 0.30], 38], [5.22, [-0.50, 0.56, 1.24], [-0.31, 0.26, 0.25], 38], [c1, [-0.49, 0.55, 1.17], [-0.31, 0.26, 0.25], 38]]);
    else if (n === 2) m.mirar(mez([-2.20, 1.02, 3.60], [-2.12, 0.98, 3.40], va(t, c2, 8.17)), [-0.33, 0.38, 0.30], 43);
    else camino(m, t, [[c1, [-1.30, 0.54, 1.02], [-0.91, 0.06, 0.30], 38], [6.50, [-1.32, 0.54, 1.02], [-0.95, 0.05, 0.30], 38], [c2, [-1.37, 0.53, 0.98], [-1.00, 0.03, 0.29], 38]]);
    const alto = 1 - va(t, 0.2, 0.9); const caja = Math.max(va(t, 2.05, 2.6) * (1 - va(t, t2 - 0.98, t2 - 0.52)), va(t, 4.7, 5.25) * (t < c1 ? 1 : 0)); const final = n === 2 ? 1 : 0; const p = mez(mez(mez([-1.0, 0.06, 0.32], [-1.2, 1.5, 0.1], alto), [-0.33, 0.30, 0.3], caja), [-0.45, 0.3, 0.3], final); m.luz.enfocar(p, mez(mez(0.34, 0.75, alto), 1.0, final));
  };
});
