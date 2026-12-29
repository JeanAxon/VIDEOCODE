// Parte 13: mismo encuadre del inicio. La mano se arrepiente, ella sonríe y ese cable carga el celular con el que manda el video.
import { parte } from '../utileria/montaje.js';
import { crearSala, crearCargadorSuelto, crearGuia } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { crearElla, POSES, PUF_ELLA } from '../utileria/persona.js';
import { crearCelular } from '../utileria/celular.js';
import { crearPunta } from '../utileria/enchufe.js';
import { crearCable } from '../utileria/cable.js';
import { crearFlujo } from '../utileria/flujo.js';
import { sostener, rutaCelular } from '../utileria/prop_b13.js';
import { va, mez, camino, toma } from '../utileria/ritmo.js';

const CEL = [-2.115, 0.47, 0.62];
export default parte('beat_13', (m) => {
  const s = crearSala(m); const c = crearCargadorSuelto(m); const mano = crearMano3(); const guia = crearGuia(m); const ella = crearElla(); const cel = crearCelular(); const punta = crearPunta(); const cable = crearCable(); const hilo = crearFlujo('hilo'); const otra = crearMano3({ lado: -1 }); m.grupo.add(mano, ella.grupo, cel, punta, cable, hilo, otra); c.meter(0); const p0 = c.cuerpo.position.toArray(); cel.position.set(...CEL); let antes = -1;
  return (t, w) => {
    const c1 = w('cargador') - 0.04; const c2 = w('centavos') - 0.10; const c3 = w('Mándaselo') - 0.25; const c4 = w('luz') - 0.10; const n = toma(t, [{ tipo: 'PD', hasta: c1 }, { tipo: 'PM', hasta: c2 }, { tipo: 'PD', hasta: c3 }, { tipo: 'PD' }]); const inicio = n === 0; const conElla = n === 1; const conCel = n === 3;
    s.tv.encender(0); s.hilo.actualizar(t, { fuerza: 0 }); s.chorro.actualizar(t, { fuerza: 0 }); s.moneda.visible = true; ella.grupo.visible = conElla; m.casa.puf.visible = conElla; m.casa.puf.position.set(...PUF_ELLA); c.hilo.actualizar(t); c.cable.visible = c.punta.visible = !conCel; if (conCel) c.hilo.visible = false; cel.visible = punta.visible = cable.visible = otra.visible = conCel; mano.visible = inicio || conCel; hilo.visible = false;
    if (inicio) {
      // Va hacia el cargador, duda a un palmo y se retira.
      const viene = va(t, -0.25, w('pelear') + 0.10); const ido = va(t, w('noche') + 0.12, c1); const tiembla = 0.004 * Math.sin(t * 15) * va(t, 0.45, 0.6) * (1 - ido); const f = 0.095 + 0.28 * (1 - viene) + 0.42 * ido; // Muñeca recta: el antebrazo sigue la línea de los dedos.
      const d = [-0.70, -0.16, -0.70]; const yema = [p0[0] + 0.015 + f * 0.50 + tiembla, p0[1] + 0.005 + f * 0.18, p0[2] + f * 0.85]; const en = yema.map((v, i) => v - 0.165 * d[i]); mano.poner({ en, dedos: d, palma: [-0.62, -0.42, 0.66], pose: 'suelta', codo: en.map((v, i) => v - 0.5 * d[i] - (i === 1 ? 0.06 : 0)) });
      m.mirar(mez([-2.68, 0.50, 0.88], [-2.69, 0.52, 0.96], va(t, 0, c1)), [-2.20, 0.25, 0.10], 38); m.luz.enfocar([-2.26, 0.2, 0.15], 0.34);
    } else if (conElla) { ella.actua(t, [{ ...POSES.cansada, inclina: 0.40 }, { t: c1 + 0.12, d: 0.62, ...POSES.sonrie }], { parpadea: [c1 + 0.95] }); const k = va(t, c1, c2); m.mirar(mez([-2.46, 1.06, 3.20], [-2.44, 1.04, 2.85], k), [-2.12, 0.74, 0.8], 34); m.luz.enfocar([-2.0, 0.7, 0.7], 0.95); }
    else if (n === 2) { const k = va(t, c2, c3); s.moneda.rotation.y = 0.5 + 0.0 * k; m.mirar(mez([-2.02, 0.71, 0.70], [-1.965, 0.655, 0.57], k), mez([-1.862, 0.525, 0.352], [-1.850, 0.515, 0.352], k), 32); m.luz.enfocar([-1.80, 0.54, 0.35], 0.20); }
    else {
      const f = 0; punta.position.set(CEL[0], CEL[1] - 0.0775 - 0.0195 - f, CEL[2] - 0.0007); punta.rotation.set(Math.PI / 2, 0, 0); punta.updateMatrixWorld(true); if (Math.abs(f - antes) > 1e-6) { antes = f; const r = rutaCelular(c.cuerpo.salida, punta.salida); cable.poner(r); hilo.poner(r); } hilo.actualizar(t, { fuerza: 1 });
      const toca = w('desenchufa') + 0.28; const pulsa = va(t, toca - 0.10, toca) * (1 - va(t, toca + 0.14, toca + 0.30)); const chat = t >= w('familia') - 0.12; cel.estado({ modo: t < w('Mándaselo') + 0.08 ? 'apagado' : chat ? 'chat' : 'carga', enviado: va(t, toca + 0.10, w('esperando') + 0.18), pulsa: pulsa > 0.6 ? 1 : 0 });
      sostener(mano, CEL, pulsa, [CEL[0] + 0.40, CEL[1] - 0.42, CEL[2] + 0.02]); const ido = va(t, c3 + 0.02, c3 + 0.60); otra.visible = t < c3 + 0.62; guia.ir([punta.position.x - 0.20 * ido, punta.position.y - 0.022 - 0.30 * ido, punta.position.z + 0.10 * ido], [Math.PI / 2, 0, 0]); otra.agarrar(guia, 'clavija', { gira: 0, abre: 0.9 * va(t, c3 - 0.05, c3 + 0.22), codo: [CEL[0] - 0.30, CEL[1] - 0.55, CEL[2] + 0.40] });
      camino(m, t, [[c3, [-2.165, 0.47, 1.27], [-2.150, 0.43, 0.62], 36], [c3 + 1.0, [-2.165, 0.47, 1.22], [-2.150, 0.435, 0.62], 36], [c3 + 1.7, [-2.168, 0.48, 1.18], [-2.156, 0.440, 0.62], 36], [c4 - 0.30, [-2.168, 0.48, 1.14], [-2.158, 0.442, 0.62], 36], [c4 + 0.12, [-2.36, 0.475, 0.92], [-2.30, 0.25, 0.07], 37], [c4 + 0.56, [-2.64, 0.47, 0.60], [-2.30, 0.25, 0.07], 38]]); const z = va(t, c4 - 0.1, c4 + 0.54); m.luz.enfocar(mez([-2.14, 0.42, 0.55], [-2.26, 0.2, 0.15], z), mez(0.30, 0.34, z)); /* sin corte: el cable lleva de vuelta al encuadre del inicio */
    }
  };
});
