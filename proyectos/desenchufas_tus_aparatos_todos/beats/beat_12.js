// Parte 12: el recibo va al refrigerador; se ven los dos que pesan y, al final, cien cargadores juntos en una cinta más fina que un solo chorro.
import * as THREE from 'three';
import { parte } from '../utileria/montaje.js';
import { crearSala } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { crearRefrigerador } from '../utileria/refrigerador.js';
import { crearRecibo } from '../utileria/recibo.js';
import { crearAire, rutaAire } from '../utileria/aire.js';
import { crearClavija, enchufar } from '../utileria/enchufe.js';
import { crearCable, rutaEntre, RADIO } from '../utileria/cable.js';
import { crearFlujo } from '../utileria/flujo.js';
import { enMundo } from '../utileria/materiales.js';
import { crearCien, ESCALA } from '../utileria/prop_b12.js';
import { va, llega, mez, camino, golpe, toma } from '../utileria/ritmo.js';

export default parte('beat_12', (m) => {
  const s = crearSala(m); s.recibo.visible = false; const refri = crearRefrigerador(); refri.position.set(...m.SITIOS.refrigerador); const recibo = crearRecibo({ pegado: true }); refri.sitioRecibo.add(recibo); const aire = crearAire(); aire.position.set(...m.SITIOS.aire); const cR = crearClavija(); const cA = crearClavija({ color: 'claro' }); const cC = crearClavija({ color: 'claro' }); const kR = crearCable({ color: 'oscuro', radio: RADIO.normal }); const kA = crearCable({ radio: RADIO.normal }); const mano = crearMano3();
  const fR = crearFlujo('chorro', { escala: ESCALA }); const fRl = crearFlujo('chorro', { escala: 4 }); const fAl = crearFlujo('chorro', { escala: 4 }); m.grupo.add(refri, aire, cR, cA, cC, kR, kA, fR, fRl, fAl, mano); m.grupo.updateMatrixWorld(true); const E = m.casa.enchufes; enchufar(cR, E.D, 0, 0); enchufar(cA, E.E, 0, 0); enchufar(cC, E.D, 1, 0); m.grupo.updateMatrixWorld(true);
  const rR = rutaEntre(cR.salida, refri.entrada, { suelo: 0, avance: 0.12, radio: RADIO.normal, medio: [[1.47, RADIO.normal, 0.215], [1.53, RADIO.normal, 0.235]] }); kR.poner(rR); fR.poner(rR); fRl.poner(rR); const rA = rutaAire(cA.salida, aire.entrada); kA.poner(rA); fAl.poner(rA); const cien = crearCien(cC.salida); m.grupo.add(cien);
  // Guía del puño, hija de la hoja: sigue el tirador al abrir.
  const tirador = new THREE.Object3D(); tirador.position.set(0.52, 1.78, 0.235); tirador.scale.setScalar(1 / 0.555); refri.puerta.children[0].add(tirador); const imZ = refri.iman.position.clone();
  return (t, w) => {
    const T = w('Tan'); const c1 = T - 0.10; const c2 = w('gasta') + 0.06; m.casa.puf.visible = false; s.tv.encender(0); s.deco.encender(0); s.consola.encender(0); s.hilo.actualizar(t, { fuerza: 0 }); s.chorro.actualizar(t, { fuerza: 0 });
    const n = toma(t, [{ tipo: 'PG', hasta: c1 }, { tipo: 'PM', hasta: c2 }, { tipo: 'PG' }]); const lejos = n === 0; refri.conIman(1); const falta = 1 - va(t, -0.15, w('recibo') + 0.06); const d = [0.10 * falta, -0.05 * falta, 0.24 * falta]; recibo.position.set(...d); recibo.rotation.x = 0.10 * falta; refri.iman.position.set(imZ.x + d[0] / 0.555, imZ.y + d[1] / 0.555, imZ.z + (d[2] + 0.024 * falta) / 0.555); recibo.marcarTotal(va(t, w('recibo') + 0.05, w('recibo') + 0.3));
    const abre = 0.52 * va(t, T + 0.02, T + 0.60) * (1 - va(t, T + 0.72, T + 1.10)); refri.abrir(abre); refri.updateMatrixWorld(true);
    const frio = va(t, w('aire') - 0.05, w('aire') + 0.35) * (t < c1 ? 1 : 1); aire.abrir(frio).piloto(frio).soplar(t, frio); const eR = va(t, w('refrigerador') - 0.05, w('refrigerador') + 0.2);
    fRl.actualizar(t, { fuerza: lejos ? eR : 0, llega: llega(t, w('refrigerador') - 0.05, w('refrigerador') + 0.4), latido: 0.5 }); fAl.actualizar(t, { fuerza: lejos ? frio : 0, llega: llega(t, w('aire') - 0.05, w('aire') + 0.35), latido: 0.5 }); fR.actualizar(t, { fuerza: lejos ? 0 : 1, latido: 0.4 + 1.1 * golpe(t, w('gasta'), 0.9) });
    cC.visible = n === 2; cien.poner(t, w('cien') - 0.10, w('vacíos') - 0.05); m.rotulo.poner('100 cargadores', va(t, w('vacíos') + 0.05, w('vacíos') + 0.35), { color: 'centavos' });
    if (n === 0) {
      const ido = va(t, w('recibo') + 0.16, w('recibo') + 0.72); const p = enMundo(refri.iman, 0, 0, 0.026); mano.visible = t < 1.6; mano.tocar([p.x + 0.26 * ido, p.y - 0.10 * ido, p.z + 0.36 * ido], { hacia: [-0.42, 0.18, -0.88], arriba: [0.1, 0.9, 0.2], codo: [p.x + 0.40 + 0.2 * ido, p.y - 0.30, p.z + 0.62] });
      camino(m, t, [[0, [1.50, 1.46, 2.75], [1.98, 1.17, 0.78], 36], [1.25, [1.54, 1.43, 2.55], [1.98, 1.18, 0.78], 36], [2.15, [0.97, 1.50, 8.9], [0.97, 1.0, 0.6], 37], [c1, [0.97, 1.48, 8.55], [0.97, 1.0, 0.6], 37]]); const k = va(t, 1.2, 2.05); m.luz.enfocar(mez([1.98, 1.15, 0.8], [1.0, 1.15, 0.7], k), mez(0.62, 1.9, k), { noche: 0.15 * k });
    } else if (n === 1) {
      const suelta = va(t, T + 0.44, T + 0.56); const ido = va(t, T + 0.48, T + 0.78); mano.visible = t < T + 0.80; tirador.rotation.set(0, 0, 0); tirador.position.set(0.52 + 0.30 * ido, 1.78 - 0.1 * ido, 0.235 + 0.55 * ido); const p = enMundo(tirador); mano.agarrar(tirador, 'cable', { abre: suelta, codo: [p.x + 0.26, p.y - 0.16, p.z + 0.50] });
      const k = va(t, c1, c2); m.mirar(mez([2.42, 1.42, 3.05], [2.38, 1.40, 2.85], k), [1.98, 0.98, 0.75], 37); m.luz.enfocar([2.0, 1.0, 0.8], 0.95);
    } else {
      mano.visible = false; camino(m, t, [[c2, [1.36, 0.90, 2.10], [1.56, 0.28, 0.30], 38], [w('que') - 0.05, [1.36, 0.92, 2.05], [1.56, 0.28, 0.30], 38], [w('cargadores') + 0.1, [1.38, 2.05, 4.0], [1.40, 0.0, 1.06], 38], [8.83, [1.38, 2.0, 3.82], [1.39, 0.0, 1.03], 38]]); const k = va(t, w('que') - 0.05, w('cargadores') + 0.1); m.luz.enfocar(mez([1.55, 0.3, 0.3], [1.4, 0.2, 0.8], k), mez(0.5, 1.0, k));
    }
  };
});
