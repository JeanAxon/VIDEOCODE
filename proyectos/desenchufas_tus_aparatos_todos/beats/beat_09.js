// Parte 9: tirar del cable del calefactor afloja la placa; por la rendija se calientan las patas, sale humo y la mano corta la perilla.
import * as THREE from 'three';
import { parte } from '../utileria/montaje.js';
import { crearGuia } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { crearCalefactor } from '../utileria/calefactor.js';
import { crearClavija, enchufar } from '../utileria/enchufe.js';
import { crearCable } from '../utileria/cable.js';
import { crearFlujo } from '../utileria/flujo.js';
import { crearHumo } from '../utileria/cintas.js';
import { crearCama } from '../utileria/cama.js';
import { enMundo } from '../utileria/materiales.js';
import { TIRA, rutaTirada, orientarGuia } from '../utileria/prop_b09.js';
import { va, llega, mez, camino, golpe, toma } from '../utileria/ritmo.js';

export default parte('beat_09', (m) => {
  const cal = crearCalefactor(); cal.position.set(...m.SITIOS.calefactor); const cama = crearCama(); cama.position.set(...m.SITIOS.cama); const clavija = crearClavija(); const cable = crearCable({ color: 'oscuro', radio: 0.0020 }); const chorro = crearFlujo('chorro', { escala: 0.7 }); const mano = crearMano3(); const guia = crearGuia(m); const humo = crearHumo(); m.grupo.add(cal, cama, clavija, cable, chorro, mano, humo); m.grupo.updateMatrixWorld(true); const C = m.casa.enchufes.C;
  return (t, w) => {
    const c1 = w('contacto') - 0.42; const c2 = w('puede', 2) - 0.10; const A = w('aflojar'); /* tirón fuerte */ const n = toma(t, [{ tipo: 'PD', hasta: c1 }, { tipo: 'PP', hasta: c2 }, { tipo: 'PM' }]); const flojo = 0.18 * va(t, 0.02, 0.2) * (1 - va(t, 0.4, 0.6)) + 0.3 * va(t, 1.45, 1.61) * (1 - va(t, 1.80, 1.95)) + va(t, w('aflojar'), w('aflojar') + 0.24) * (1 + 0.18 * Math.sin((t - A - 0.2) * 26) * golpe(t, A + 0.2, 0.5));
    const k = Math.min(1, flojo); C.aflojar(flojo); const calor = va(t, w('calienta') - 0.15, w('calienta') + 0.55) * (1 - 0.85 * va(t, c2 + 0.95, c2 + 1.55)); C.quemar(va(t, w('calienta') + 0.05, w('corriente') + 0.3));
    enchufar(clavija, C, 0, 0.0125 * va(t, A, A + 0.24)); clavija.rotateY(0.20 * k + 0.09 * Math.sin((t - w('flojo')) * 16) * golpe(t, w('flojo'), 0.7)); clavija.rotateX(0.10 * va(t, A + 1.0, A + 1.35)); clavija.calentar(calor); clavija.updateMatrixWorld(true);
    // Tirones: tensa, afloja, tensa, y el fuerte de «aflojar».
    const tenso = Math.max(va(t, -0.12, 0.16) * (1 - va(t, 0.42, 0.72)), va(t, 1.37, 1.61) * (1 - va(t, 1.80, 2.10)), va(t, A - 0.08, A + 0.14) * (1 - va(t, A + 0.85, A + 1.15))); const a = enMundo(clavija.salida); const suelta = va(t, A + 1.0, A + 1.16);
    const G = a.clone().addScaledVector(TIRA, 0.128 + 0.040 * tenso); G.y -= 0.030 * (1 - tenso) + 0.14 * va(t, A + 1.08, A + 1.5); G.x += 0.02 * va(t, A + 1.08, A + 1.5); const r = rutaTirada(a, G, enMundo(cal.entrada), tenso); cable.poner(r); chorro.poner(r);
    const apaga = va(t, w('incendio'), w('incendio') + 0.42); const brinca = t > w('corriente') - 0.1 && t < c2 + 0.8 ? 0.45 + 0.55 * (Math.sin(t * 31) * Math.sin(t * 17.3) > -0.12 ? 1 : 0) : 1; let cerca = 0; r.puntos.forEach((q, i) => { if (q.distanceToSquared(G) < r.puntos[cerca].distanceToSquared(G)) cerca = i; }); const puno = suelta < 0.4 ? [r.s[cerca] - 0.034, r.s[cerca] + 0.036] : null; /* el puño tapa la luz */ chorro.actualizar(t, { tapa: puno, fuerza: brinca * (1 - va(t, c2 + 1.0, c2 + 1.3)), latido: 0.4 }); cal.calentar(t, 1 - 0.9 * va(t, c2 + 0.95, c2 + 1.55)).girar(0.36 * (1 - apaga));
    humo.position.copy(enMundo(C.tomas[0], 0, 0.013, 0.008)); humo.actualizar(t, 0.95 * va(t, w('puede', 2) - 0.1, w('causar') + 0.25)); m.rotulo.poner('Riesgo de incendio', va(t, w('causar') - 0.05, w('causar') + 0.25));
    if (n === 0) {
      const ido = va(t, A + 1.12, A + 1.62); orientarGuia(guia, G.clone().add(new THREE.Vector3(0.30, 0.30, 0.34).multiplyScalar(ido)), TIRA); mano.visible = t < A + 1.75; mano.agarrar(guia, 'cable', { abre: Math.max(0.10, suelta), codo: [G.x + 0.45 + 0.3 * ido, G.y + 0.30 + 0.3 * ido, G.z + 0.42 + 0.4 * ido] });
      camino(m, t, [[0, [-1.42, 3.22, 1.32], [-0.76, 2.87, 0.15], 38], [1.3, [-1.42, 3.20, 1.22], [-0.78, 2.88, 0.14], 38], [A - 0.05, [-1.38, 3.12, 0.72], [-0.88, 2.96, 0.09], 38], [A + 1.0, [-1.36, 3.11, 0.68], [-0.89, 2.96, 0.08], 38], [c1, [-1.31, 3.09, 0.55], [-0.92, 2.965, 0.05], 38]]);
      const q = va(t, 1.3, A - 0.05); m.luz.enfocar(mez([-0.75, 2.95, 0.2], [-0.88, 2.97, 0.1], q), mez(0.6, 0.36, q));
    } else if (n === 1) {
      mano.visible = false; const q = va(t, c1, c2); m.mirar(mez([-1.170, 3.052, 0.225], [-1.135, 3.046, 0.185], q), [-0.930, 2.980, 0.030], 36); m.luz.enfocar([-0.94, 2.98, 0.03], 0.13);
    } else {
      const viene = va(t, c2 + 0.10, c2 + 0.62); mano.visible = true; const p = enMundo(cal.perilla, 0, 0, 0.012); guia.ir([p.x + 0.26 * (1 - viene), p.y - 0.04 * (1 - viene), p.z + 0.30 * (1 - viene)], [0, 0, cal.perilla.rotation.z]); mano.agarrar(guia, 'clavija', { gira: 0, abre: 1 - va(t, c2 + 0.50, c2 + 0.68), codo: [p.x + 0.34, p.y - 0.24, p.z + 0.52] });
      camino(m, t, [[c2, [-0.84, 3.21, 1.84], [-0.740, 2.950, 0.15], 36], [9.2, [-0.82, 3.20, 1.74], [-0.735, 2.955, 0.15], 36]]); m.luz.enfocar([-0.75, 2.98, 0.2], 0.5);
    }
  };
});
