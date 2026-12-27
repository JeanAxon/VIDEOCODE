import { crearMueble, crearTelevisor, rutaMueble } from '../../utileria/televisor.js';
import { crearDecodificador } from '../../utileria/decodificador.js';
import { crearConsola } from '../../utileria/consola.js';
import { crearRegleta } from '../../utileria/regleta.js';
import { crearReloj } from '../../utileria/reloj.js';
import { crearEnchufe, crearClavija, enchufar } from '../../utileria/enchufe.js';
import { crearCable, RADIO } from '../../utileria/cable.js';
import { crearFlujo } from '../../utileria/flujo.js';

/** Mueble en su sitio con los tres aparatos y sus cables, como irá en la sala. */
const conjunto = (m, { tv = 0, flujos = false } = {}) => {
  const g = m.grupo; const mu = crearMueble(); mu.position.set(0, 0, 0.245); const a = crearTelevisor().encender(tv); const d = crearDecodificador(); const c = crearConsola(); mu.sitios.televisor.add(a); mu.sitios.decodificador.add(d); mu.sitios.consola.add(c);
  const e1 = crearEnchufe(); e1.position.set(-0.85, 0.35, 0); g.add(mu, e1); g.updateMatrixWorld(true); const lista = [];
  [[a, 0, RADIO.fino, 'hilo'], [d, 1, RADIO.normal, 'chorro']].forEach(([x, toma, radio, tipo]) => { const p = crearClavija(); g.add(p); enchufar(p, e1, toma, 0); g.updateMatrixWorld(true); const r = rutaMueble(p.salida, x.entrada, { radio, fondo: toma ? 0.028 : 0.014 }); const k = crearCable({ color: 'oscuro', radio }); k.poner(r); g.add(k); if (flujos) { const f = crearFlujo(tipo); f.poner(r); g.add(f); lista.push(f); } });
  return (t) => lista.forEach((f) => f.actualizar(t));
};
const sola = (crear) => (m) => { m.grupo.add(crear()); };
const conRegleta = (k) => (m) => { const r = crearRegleta().encender(k); const c = crearClavija(); m.grupo.add(r, c); m.grupo.updateMatrixWorld(true); enchufar(c, r, 1, 0); };
export default {
  a_tv_frente: { pos: [0, 0.75, 4.1], mira: [0, 0.58, 0.2], fov: 30, radio: 0.85, crear: (m) => conjunto(m) },
  a_tv_lado: { pos: [-2.1, 1.25, 3.0], mira: [-0.1, 0.52, 0.2], fov: 30, radio: 0.9, crear: (m) => conjunto(m, { flujos: true }) },
  a_tv_encendida: { pos: [1.7, 1.1, 3.3], mira: [0, 0.60, 0.2], fov: 30, radio: 0.9, crear: (m) => conjunto(m, { tv: 1 }) },
  a_repisa: { pos: [-0.25, 0.50, 1.75], mira: [-0.02, 0.30, 0.3], fov: 34, radio: 0.6, crear: (m) => conjunto(m, { flujos: true }) },
  a_tv_atras: { escenario: 'mesa', pos: [-0.75, 0.6, -1.1], mira: [0, 0.35, 0], fov: 50, radio: 0.7, desde: [-0.7, 1, -1.2], crear: sola(crearTelevisor) },
  a_deco_frente: { escenario: 'mesa', pos: [0, 0.075, 0.90], mira: [0, 0.028, 0], fov: 26, radio: 0.2, crear: sola(crearDecodificador) },
  a_deco_lado: { escenario: 'mesa', pos: [-0.38, 0.34, 0.62], mira: [0, 0.018, 0], fov: 28, radio: 0.22, crear: sola(crearDecodificador) },
  a_deco_apagado: { escenario: 'mesa', pos: [0.24, 0.13, 0.42], mira: [0.06, 0.024, 0.05], fov: 28, radio: 0.16, crear: sola(() => crearDecodificador().encender(0).pulsar(1)) },
  a_consola_frente: { escenario: 'mesa', pos: [0.07, 0.16, 1.05], mira: [0.07, 0.03, 0], fov: 28, radio: 0.27, crear: sola(() => crearConsola()) },
  a_consola_lado: { escenario: 'mesa', pos: [-0.36, 0.44, 0.72], mira: [0.07, 0.015, 0], fov: 30, radio: 0.27, crear: sola(() => crearConsola()) },
  a_consola_arriba: { escenario: 'mesa', pos: [0.40, 0.42, 0.42], mira: [0.17, 0.01, 0.03], fov: 28, radio: 0.2, crear: sola(() => crearConsola()) },
  a_regleta_frente: { escenario: 'mesa', pos: [0, 0.30, 0.62], mira: [0, 0.018, 0], fov: 32, radio: 0.21, crear: conRegleta(1) },
  a_regleta_lado: { escenario: 'mesa', pos: [-0.30, 0.20, 0.26], mira: [-0.06, 0.022, 0], fov: 30, radio: 0.18, crear: conRegleta(1) },
  a_regleta_apagada: { escenario: 'mesa', pos: [-0.24, 0.17, 0.16], mira: [-0.11, 0.028, 0], fov: 24, radio: 0.10, crear: conRegleta(0) },
  a_reloj_frente: { pos: [0, 1.62, 0.95], mira: [0, 1.6, 0], fov: 28, radio: 0.2, crear: (m) => { const r = crearReloj(); r.position.set(0, 1.6, 0); m.grupo.add(r); } },
  a_reloj_lado: { pos: [-0.52, 1.74, 0.62], mira: [0, 1.6, 0.01], fov: 28, radio: 0.2, crear: (m) => { const r = crearReloj().hora(3, 25); r.position.set(0, 1.6, 0); m.grupo.add(r); } },
  a_reloj_mesa: { escenario: 'mesa', pos: [-0.17, 0.17, 0.42], mira: [0, 0.078, 0], fov: 28, radio: 0.12, crear: sola(() => crearReloj({ mesa: true })) },
};
