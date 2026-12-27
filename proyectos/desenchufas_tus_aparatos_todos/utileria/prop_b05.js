// Lo que comparten las partes 5 a 8: la sala como quedó en la 4, el reloj del mueble, el fajo de 100, los tres aparatos de clima y sus chorros hasta la mesita.
import { crearSala, crearCargadorSuelto, PISO_CARGADOR, SITIO_BILLETE } from './sala.js';
import { crearBilletes } from './dinero.js';
import { crearAire, rutaAire } from './aire.js';
import { crearCalefactor } from './calefactor.js';
import { crearCalentador } from './calentador.js';
import { crearCama } from './cama.js';
import { crearRefrigerador } from './refrigerador.js';
import { crearClavija, enchufar } from './enchufe.js';
import { crearCable, ruta, rutaEntre, RADIO } from './cable.js';
import { crearFlujo } from './flujo.js';
import { MESA_ALTO } from './mesita.js';
import { PISO2 } from './casa.js';
import { enMundo } from './materiales.js';
import * as THREE from 'three';

export const SITIO_PILA = [-0.235, 0.4502, 0.374]; export const SITIO_FAJO = [-1.845, MESA_ALTO + 0.0006, 0.322];
/** Sala de la parte 5 en adelante: televisor en reposo, un billete sobre el mueble, cargador en el piso y reloj. */
export function prepararSala(m) {
  const s = crearSala(m); const c = crearCargadorSuelto(m); c.en(PISO_CARGADOR); const billete = crearBilletes(1); billete.colocar(0, { x: SITIO_BILLETE[0], y: SITIO_BILLETE[1], z: SITIO_BILLETE[2], ry: 0.10 }).listo(); m.grupo.add(billete);
  return Object.assign(s, { billete, cargador: c, calma(t, { hilo = 1, chorro = 1, latido = 0 } = {}) { m.casa.puf.visible = false; c.hilo.actualizar(t, { fuerza: 0 }); s.tv.encender(0).reposo(1); s.hilo.actualizar(t, { fuerza: hilo }); s.chorro.actualizar(t, { fuerza: chorro, latido }); return s; } });
}
/** Pila de n billetes ya apilada en un sitio, con giro. */
export function crearPila(m, n, sitio, giro = 0) { const p = crearBilletes(n); p.position.set(...sitio); p.rotation.y = giro; m.grupo.add(p); return p; }
/** Aire, calefactor y calentador en su sitio con cable y chorro propio; más cama y refrigerador para que la casa esté amueblada. */
export function crearClima(m) {
  const g = m.grupo; const S = m.SITIOS; const E = m.casa.enchufes; const aire = crearAire(); aire.position.set(...S.aire); const calef = crearCalefactor(); calef.position.set(...S.calefactor); const calen = crearCalentador(); calen.position.set(...S.calentador); const cama = crearCama(); cama.position.set(...S.cama); const refri = crearRefrigerador(); refri.position.set(...S.refrigerador); g.add(aire, calef, calen, cama, refri); m.casa.updateMatrixWorld(true); g.updateMatrixWorld(true);
  const con = (enchufe, hacer) => { const k = crearClavija(); g.add(k); enchufar(k, enchufe, 0, 0); g.updateMatrixWorld(true); const r = hacer(k.salida); const c = crearCable({ color: 'oscuro', radio: RADIO.normal }); const f = crearFlujo('chorro'); c.poner(r); f.poner(r); g.add(c, f); return f; };
  const fAire = con(E.E, (s) => rutaAire(s, aire.entrada)); const fCalef = con(E.C, (s) => rutaEntre(s, calef.entrada, { suelo: PISO2, avance: 0.1, radio: RADIO.normal, onda: 0.02 })); const fCalen = con(E.F, (s) => rutaEntre(s, calen.entrada, { suelo: PISO2, avance: 0.1, radio: RADIO.normal, onda: 0.02 }));
  return { aire, calef, calen, cama, refri, fAire, fCalef, fCalen };
}
/** Luz de color de cada cuarto vista de lejos: un velo en la boca del cuarto. velos.poner('sala', color, k). Solo con la cámara fuera de la casa. */
export function crearVelos(m) {
  const v = {}; for (const [id, c] of Object.entries(m.casa.cuartos)) { const p = new THREE.Mesh(new THREE.PlaneGeometry(c.w, 2.5), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); p.position.set((c.x0 + c.x1) / 2, c.y + 1.25, 2.975); p.renderOrder = 9; p.visible = false; m.grupo.add(p); v[id] = p; }
  return { poner(id, color, k) { v[id].visible = k > 0.004; v[id].material.color.set(color); v[id].material.opacity = k; } };
}
/** Tres chorros del fajo a cada aparato, por la pared (cruzan por dentro del entrepiso y salen a la derecha de la cama). Con corte 1 → 0 aparecen desde el aparato y bajan hasta la mesa. */
export function crearRepartos(m, clima, escala = 1) {
  const y = MESA_ALTO + 0.012; const z = 0.012 + 0.009 * escala; const a = enMundo(clima.calef.entrada); const b = enMundo(clima.calen.entrada); const sale = (x, col) => [[-1.858, y, 0.300], [x + 0.022, y, 0.258], [x, y, 0.200], [x - 0.012, y, 0.130], [x - 0.025, y, 0.070], [(x + col) / 2, y + 0.03, z + 0.012], [col, y + 0.16, z]];
  const lista = [
    [...sale(-1.913, -2.02), [-2.02, 1.4, z], [-2.02, 2.28, z], [-1.90, 2.395, z], [-1.2, 2.395, z], [-0.62, 2.395, z], [-0.50, 2.32, 0.05], [-0.40, 2.20, 0.08]],
    [...sale(-1.934, -2.16), [-2.16, 1.4, z], [-2.16, 2.47, z], [-2.10, 2.56, z], [-1.6, 2.56, z], [-1.28, 2.56, z], [-1.22, 2.66, z], [-1.22, 3.08, z], [-1.12, 3.20, z], [-0.84, 3.20, z], [-0.74, 3.08, 0.08], [-0.72, 2.84, 0.22], [a.x, a.y, a.z]],
    [...sale(-1.955, -2.30), [-2.30, 1.4, z], [-2.30, 2.47, z], [-2.24, 2.56, z], [-1.8, 2.56, z], [-1.42, 2.56, z], [-1.36, 2.66, z], [-1.36, 3.22, z], [-1.24, 3.35, z], [-0.8, 3.35, z], [0.4, 3.35, z], [1.02, 3.35, z], [1.14, 3.22, 0.08], [1.34, 2.86, 0.26], [b.x, b.y, b.z]],
  ];
  return lista.map((p) => { const f = crearFlujo('chorro', { escala }); f.poner(ruta(p, { suelo: null, pared: 0.002, radio: 0.009 * escala, n: 220 })); f.children.forEach((x, i) => { x.renderOrder = 11 - i; }); m.grupo.add(f); return f; });
}
