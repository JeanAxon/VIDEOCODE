import * as THREE from 'three';
import { crearAire, rutaAire } from '../../utileria/aire.js';
import { crearCalefactor } from '../../utileria/calefactor.js';
import { crearCalentador } from '../../utileria/calentador.js';
import { crearMaleta } from '../../utileria/maleta.js';
import { crearRefrigerador } from '../../utileria/refrigerador.js';
import { crearCama } from '../../utileria/cama.js';
import { crearCelular } from '../../utileria/celular.js';
import { crearTormenta } from '../../utileria/tormenta.js';
import { crearCargadores } from '../../utileria/cargadores.js';
import { crearRecibo } from '../../utileria/recibo.js';
import { crearVentana } from '../../utileria/casa.js';
import { crearEnchufe, crearClavija, crearPunta, enchufar } from '../../utileria/enchufe.js';
import { crearCable, rutaEntre, RADIO } from '../../utileria/cable.js';
import { crearFlujo } from '../../utileria/flujo.js';

const conCable = (m, x, en, toma = 0, hacer = null) => { const e = crearEnchufe(); e.position.set(...en); const c = crearClavija(); m.grupo.add(x, e, c); m.grupo.updateMatrixWorld(true); enchufar(c, e, toma, 0); m.grupo.updateMatrixWorld(true); const r = hacer ? hacer(c.salida, x.entrada) : rutaEntre(c.salida, x.entrada, { avance: 0.10, radio: RADIO.normal, onda: 0.02 }); const k = crearCable({ color: 'oscuro', radio: RADIO.normal }); const f = crearFlujo('chorro'); k.poner(r); f.poner(r); m.grupo.add(k, f); return f; };
const aire = (k) => (m) => { const a = crearAire().abrir(k).piloto(k); a.position.set(0, 2.15, 0); const f = conCable(m, a, [0.58, 2.02, 0], 0, rutaAire); return (t) => { a.soplar(t + 3, k); f.actualizar(t, { fuerza: k }); }; };
const cale = (k) => (m) => { const a = crearCalefactor().girar(k * 0.8); a.position.set(0, 0, 0.28); const f = conCable(m, a, [-0.55, 0.35, 0]); return (t) => { a.calentar(t + 3, k); f.actualizar(t, { fuerza: k }); }; };
const cali = (k) => (m) => { const a = crearCalentador(); a.position.set(0, 0, 0.32); const f = conCable(m, a, [-0.50, 0.35, 0]); return (t) => { a.calentar(t + 3, k); f.actualizar(t, { fuerza: k }); }; };
const cielo = (o) => (m) => { const v = crearVentana(0.84, 1.02, { cortinas: true }); v.position.set(0, 1.62, 0); m.grupo.add(v); const c = crearTormenta(v); return (t) => c.poner(t + 4, o); };
const cel = (e) => (m) => { const c = crearCelular().estado(e); c.position.set(0, 0.095, 0); c.rotation.x = -0.12; const p = crearPunta(); m.grupo.add(c); c.puerto.add(p); m.grupo.updateMatrixWorld(true); };
const VE = { pos: [0, 1.62, 2.2], mira: [0, 1.62, 0], radio: 0.7 };
export default {
  b_aire: { pos: [-0.55, 1.75, 2.0], mira: [0.06, 2.06, 0.1], fov: 36, radio: 0.65, crear: aire(1) }, b_aire_cerrado: { pos: [0.5, 2.0, 1.9], mira: [0.05, 2.12, 0.1], fov: 34, radio: 0.6, crear: aire(0) },
  b_calefactor: { pos: [-0.35, 0.75, 1.95], mira: [-0.06, 0.40, 0.2], fov: 33, radio: 0.6, crear: cale(1) }, b_calefactor_cerca: { pos: [-0.40, 0.62, 0.95], mira: [-0.12, 0.40, 0.28], fov: 34, radio: 0.35, crear: cale(0) },
  b_calentador: { pos: [-0.7, 1.35, 3.4], mira: [0, 0.82, 0.3], fov: 33, radio: 1.0, crear: cali(1) }, b_calentador_arriba: { pos: [-0.35, 1.62, 1.6], mira: [0, 1.25, 0.25], fov: 34, radio: 0.5, crear: cali(1) },
  b_maleta: { pos: [-0.65, 0.95, 1.75], mira: [0, 0.48, 0.3], fov: 34, radio: 0.6, crear: (m) => { const a = crearMaleta().asa(1); a.position.set(0, 0, 0.3); m.grupo.add(a); } },
  b_refri: { pos: [-0.6, 1.25, 3.9], mira: [0, 0.88, 0.3], fov: 33, radio: 1.1, crear: (m) => { const a = crearRefrigerador().conIman(1); a.position.set(0, 0, 0.4); a.sitioRecibo.add(crearRecibo()); conCable(m, a, [-0.58, 0.35, 0]).actualizar(0.3); } },
  b_refri_abierto: { pos: [0.55, 1.35, 3.6], mira: [-0.1, 0.85, 0.3], fov: 36, radio: 1.1, crear: (m) => { const a = crearRefrigerador().abrir(0.8); a.position.set(0, 0, 0.4); m.grupo.add(a); } },
  b_refri_iman: { pos: [-0.25, 1.38, 1.65], mira: [-0.05, 1.28, 0.7], fov: 34, radio: 0.3, crear: (m) => { const a = crearRefrigerador().conIman(1); a.position.set(0, 0, 0.4); a.sitioRecibo.add(crearRecibo()); m.grupo.add(a); } },
  b_cama: { pos: [1.6, 1.5, 3.6], mira: [0, 0.40, 0.8], fov: 34, radio: 1.2, crear: (m) => { const a = crearCama(); a.position.set(0, 0, 0.95); m.grupo.add(a); } },
  b_celular: { escenario: 'mesa', pos: [0.02, 0.13, 0.42], mira: [0, 0.088, 0], fov: 28, radio: 0.12, crear: cel({ modo: 'chat' }) }, b_celular_enviado: { escenario: 'mesa', pos: [0.02, 0.13, 0.42], mira: [0, 0.088, 0], fov: 28, radio: 0.12, crear: cel({ modo: 'chat', enviado: 1 }) }, b_celular_carga: { escenario: 'mesa', pos: [0.14, 0.13, 0.42], mira: [0, 0.088, 0], fov: 28, radio: 0.12, crear: cel({ modo: 'carga' }) },
  b_nubes_lejos: { ...VE, crear: cielo({ nubes: 0.35 }) }, b_nubes: { ...VE, crear: cielo({ nubes: 1 }) }, b_rayo: { ...VE, crear: cielo({ nubes: 1, rayo: 1 }) }, b_gotas: { ...VE, crear: cielo({ nubes: 0.15, gotas: 1 }) },
  b_cien: { pos: [-0.5, 0.75, 1.9], mira: [0, 0.03, 0.6], fov: 30, radio: 0.6, crear: (m) => { const c = crearCargadores(100); c.position.set(0, 0, 0.6); m.grupo.add(c); } },
};
