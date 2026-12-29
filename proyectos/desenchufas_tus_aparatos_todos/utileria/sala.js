// La sala ya montada, igual en todas las partes. Cada parte crea la suya: const s = crearSala(m);
// s.mueble .tv .deco .consola · s.recibo y s.moneda en la mesita (SITIO_RECIBO, SITIO_MONEDA) · s.hilo y s.chorro = flujos del televisor y del decodificador
// s.clavijaTv: muévela y llama a s.cablear(); s.meterTv(fuera) la pone en la toma de arriba del enchufe B.
// crearCargadorSuelto(m): cargador con cable, punta libre en el piso e hilo. .meter(fuera), .en([x,y,z]), .cablear()
import * as THREE from 'three';
import { crearMueble, crearTelevisor, rutaMueble } from './televisor.js';
import { crearDecodificador } from './decodificador.js';
import { crearConsola } from './consola.js';
import { crearClavija, crearCargador, crearPunta, enchufar } from './enchufe.js';
import { crearCable, ruta, RADIO } from './cable.js';
import { crearFlujo } from './flujo.js';
import { crearRecibo, INCLINA } from './recibo.js';
import { crearReloj } from './reloj.js';
import { crearMoneda, GRUESO_MONEDA } from './dinero.js';
import { MESA_ALTO } from './mesita.js';
import { enMundo } from './materiales.js';

export const SITIO_RECIBO = [-1.655, MESA_ALTO + 0.001, 0.320]; export const SITIO_MONEDA = [-1.86, MESA_ALTO + GRUESO_MONEDA / 2, 0.352];
export const SITIO_RELOJ = [0.34, 0.4502, 0.375]; export const SITIO_BILLETE = [-0.43, 0.4506, 0.372]; export const PISO_CLAVIJA = [-0.90, 0.0127, 0.26]; export const PISO_CARGADOR = [-2.20, 0.0292, 0.24]; export const PUNTA = [-2.26, 0.0042, 0.58];

/** El cable sale y se curva enseguida hacia la izquierda, para rodear la mano en vez de atravesar la palma. */
const rizo = (a, y, alto) => [[-0.020, 0.004, 0.012], [-0.058, 0.002, 0.034], [-0.086, -0.035 * alto, 0.054], [-0.088, -0.12 * alto, 0.062]].map(([x, h, z]) => [a.x + x, Math.max(y, a.y + h), a.z + z]).concat([[a.x - 0.080, y + 0.05 * alto, a.z + 0.070], [a.x - 0.070, y, a.z + 0.085]]);

export function crearSala(m) {
  const g = m.grupo; const mueble = crearMueble(); mueble.position.set(...m.SITIOS.mueble); const tv = crearTelevisor(); const deco = crearDecodificador(); const consola = crearConsola();
  mueble.sitios.televisor.add(tv); mueble.sitios.decodificador.add(deco); mueble.sitios.consola.add(consola); g.add(mueble);
  const recibo = crearRecibo(); recibo.position.set(...SITIO_RECIBO); recibo.rotation.x = INCLINA; const moneda = crearMoneda(); moneda.position.set(...SITIO_MONEDA); moneda.visible = false; const reloj = crearReloj({ mesa: true, diametro: 0.14 }); reloj.position.set(...SITIO_RELOJ); reloj.rotation.y = -0.12; reloj.hora(9, 41); g.add(recibo, moneda, reloj);
  const B = m.casa.enchufes.B; const clavijaTv = crearClavija(); const clavijaDeco = crearClavija(); const cableTv = crearCable({ color: 'oscuro', radio: RADIO.fino }); const cableDeco = crearCable({ color: 'oscuro', radio: RADIO.normal }); const hilo = crearFlujo('hilo'); const chorro = crearFlujo('chorro');
  g.add(clavijaTv, clavijaDeco, cableTv, cableDeco, hilo, chorro); m.casa.updateMatrixWorld(true); g.updateMatrixWorld(true);
  enchufar(clavijaDeco, B, 1, 0); const rd = rutaMueble(clavijaDeco.salida, deco.entrada, { radio: RADIO.normal, fondo: 0.028 }); cableDeco.poner(rd); chorro.poner(rd);
  let antes = '';
  const s = { mueble, tv, deco, consola, recibo, moneda, reloj, clavijaTv, clavijaDeco, cableTv, cableDeco, hilo, chorro,
    cablear() {
      const llave = [...clavijaTv.position.toArray(), clavijaTv.rotation.y].map((v) => v.toFixed(5)).join(); if (llave === antes) return s; antes = llave;
      const a = enMundo(clavijaTv.salida); const alto = Math.min(1, Math.max(0, (a.y - 0.02) / 0.3)); const b = enMundo(tv.entrada); const y = RADIO.fino; const f = 0.014;
      // Baja separado del cable del decodificador (hacia la izquierda) y se mete detrás del mueble.
      const r = ruta([a, ...rizo(a, y, alto), [a.x - 0.03, y, a.z + 0.115], [-0.76, y, 0.105], [-0.67, y, 0.075], [-0.60, y, 0.045], [-0.50, y, f], [-0.42, y, f], [b.x - 0.10, y + 0.012, f], [b.x - 0.055, y + 0.12, f], [b.x - 0.075, y + 0.25, f], [b.x - 0.035, y + 0.36, f], [b.x + 0.030, y + 0.44, f], [b.x + 0.022, b.y - 0.045, f], [b.x, b.y - 0.006, Math.max(f + 0.012, b.z - 0.035)], b], { suelo: 0, pared: 0, radio: RADIO.fino, n: 160 });
      cableTv.poner(r); hilo.poner(r); return s;
    },
    meterTv(fuera = 0) { enchufar(clavijaTv, B, 0, fuera); return s.cablear(); } };
  return s.meterTv(0);
}

export function crearCargadorSuelto(m) {
  const A = m.casa.enchufes.A; const cuerpo = crearCargador(); const punta = crearPunta(); punta.position.set(...PUNTA); punta.rotation.y = -2.214; const cable = crearCable({ radio: RADIO.fino }); const hilo = crearFlujo('hilo'); m.grupo.add(cuerpo, punta, cable, hilo); m.casa.updateMatrixWorld(true); let antes = '';
  const c = { cuerpo, punta, cable, hilo,
    cablear() {
      const llave = [...cuerpo.position.toArray(), ...cuerpo.rotation.toArray().slice(0, 3)].map((v) => v.toFixed(5)).join(); if (llave === antes) return c; antes = llave;
      const a = enMundo(cuerpo.salida); const y = RADIO.fino; const p = punta.position;
      const r = ruta([a, ...rizo(a, y, Math.min(1, Math.max(0, (a.y - 0.03) / 0.3))), [-2.40, y, 0.27], [-2.485, y, 0.37], [-2.44, y, 0.475], [p.x - 0.09, y, p.z - 0.062], [p.x - 0.03, p.y, p.z - 0.0225], p], { suelo: 0, radio: RADIO.fino, n: 120 }); cable.poner(r); hilo.poner(r); return c;
    },
    meter(fuera = 0) { cuerpo.rotation.set(0, 0, 0); enchufar(cuerpo, A, 0, fuera); return c.cablear(); },
    en(p, giro = [0, 0, 0]) { cuerpo.position.set(...p); cuerpo.rotation.set(...giro); return c.cablear(); } };
  return c.meter(0);
}
/** Guía invisible para que la mano llegue, sujete y se vaya sin arrastrar el objeto. */
export function crearGuia(m) { const o = new THREE.Object3D(); m.grupo.add(o); o.ir = (p, giro = [0, 0, 0]) => { o.position.set(...(p.isVector3 ? p.toArray() : p)); o.rotation.set(...giro); return o; }; return o; };
