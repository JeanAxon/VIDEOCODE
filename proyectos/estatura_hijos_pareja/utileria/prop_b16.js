// Escena 16: el plato de antes, el jarabe, manos de otros niños y los últimos hombres de la fila del siglo.
import * as THREE from 'three';
import { V3, aV3, caja, cilindro, malla, mate, lienzo, crearTubo } from './malla.js';
import { tela } from './ropa.js';
import { crearMano } from './mano.js';
import { crearMuneco, CM } from './papel.js';
import { MESA } from './comedor.js';
import { centroPuño } from './agarres.js';

/** Velo de recuerdo: una lámina delante del lente que apaga los colores. `poner(camara, k)`: 0 = nada. */
export function crearVelo(color = '#b9a68a') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 999; m.frustumCulled = false; m.visible = false;
  m.poner = (cam, k) => { m.visible = k > 0.004; m.material.opacity = k; const D = V3(0, 0, -1).applyQuaternion(cam.quaternion); m.position.copy(cam.position).addScaledVector(D, 0.1); m.quaternion.copy(cam.quaternion); m.scale.setScalar(0.4); return m; }; return m;
}

/** Frasco de jarabe: vidrio ámbar, tapa blanca y etiqueta. La base queda en y = 0. */
export function crearJarabe() {
  const g = new THREE.Group(); const perfil = [[0, 0.002], [0.044, 0.002], [0.049, 0.010], [0.049, 0.125], [0.044, 0.148], [0.022, 0.166], [0.021, 0.188], [0, 0.188]].map(([a, b]) => new THREE.Vector2(a, b));
  g.add(malla(new THREE.LatheGeometry(perfil, 48), mate('#6e2c0c', { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }))); const tapa = cilindro(0.028, 0.029, 0.040, mate('#c4472f', { roughness: 0.5 }), 0, 0.204, 0); g.add(tapa);
  const et = lienzo(768, 256, (c, W, H) => { c.fillStyle = '#f7f1e2'; c.fillRect(0, 0, W, H); c.fillStyle = '#c4472f'; c.fillRect(0, 0, W, 46); c.fillRect(0, H - 22, W, 22); c.fillStyle = '#5a2a1c'; c.font = '800 86px SoraVideo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [W * 0.25, W * 0.75]) c.fillText('JARABE', x, 142, 280); });
  const e = malla(new THREE.CylinderGeometry(0.0502, 0.0502, 0.088, 60, 1, true), mate('#ffffff', { map: et, roughness: 0.85 }), 0, 0.070, 0); g.add(e); return g;
}

/** Brazo suelto que entra desde fuera de cuadro: mano, antebrazo y manga. `poner({ en, dedos, palma, pose, desde })`. */
export function crearBrazo({ s = -1, piel = '#c08158', manga = '#c98a2c', escala = 1.04, larga = false } = {}) {
  const g = new THREE.Group(); const p = mate(piel, { roughness: 0.58, vertexColors: true }); const r = 0.034 * (escala / 1.04); const mano = crearMano(p, { lado: s < 0 ? 1 : -1, escala, muneca: r }); const carne = crearTubo(mate(piel, { roughness: 0.58 }), { seg: 30 }); const tm = crearTubo(tela(manga, { rx: 3, ry: 5, side: THREE.DoubleSide }), { seg: 30, lados: 40, tapa: [-0.2, 1], alLargo: true }); g.add(mano, carne, tm); g.mano = mano;
  g.poner = ({ en, dedos, palma, pose = 'relajada', desde }) => { const W = aV3(en); const E = aV3(desde); mano.position.copy(W); mano.orientar(aV3(dedos).normalize(), aV3(palma)); mano.antebrazo(E.clone().sub(W).normalize().applyQuaternion(mano.quaternion.clone().invert())); if (Array.isArray(pose)) mano.poner(...pose); else mano.poner(pose);
    const L = W.distanceTo(E); const q = (d) => W.clone().lerp(E, d / L); carne.poner([q(0.05 * escala), q(L * 0.35), q(L * 0.7), E], [r * 0.97, r * 1.25, r * 1.45, r * 1.5]); const m0 = larga ? 0.10 * escala : L * 0.52; tm.poner([q(m0), q(m0 + 0.04), q(L * 0.8), E], [r * (larga ? 1.55 : 2.0), r * (larga ? 1.6 : 2.05), r * 2.1, r * 2.2]); return g; };
  return g;
}
/** Muñeca para que el centro del puño quede en `punto`. */
export const muñecaDe = (punto, { dedos, palma, escala = 1, lado = 1 }, q) => aV3(punto).sub(centroPuño({ en: [0, 0, 0], dedos, palma, escala, lado }, q)).toArray();

/** Hombres nacidos en el siglo: once centímetros entre el primero y el último, y los escalones se apagan al final. */
export const SIGLO = [158, 159.0, 160.6, 162.7, 164.9, 166.7, 167.9, 168.5, 168.8, 168.95, 169];
export function crearFila({ paso = 0.150, x0 = -0.86, z = 0.34 } = {}) {
  const g = new THREE.Group(); const hombres = SIGLO.map((cm) => crearMuneco('hombre', { cm })); g.add(...hombres); const hilo = crearTubo(mate('#e8871e', { roughness: 0.7, emissive: new THREE.Color('#e8871e'), emissiveIntensity: 0.25 }), { seg: 90, lados: 10 }); g.add(hilo);
  const trazo = (fin = 99) => { const todos = hombres.filter((m) => m.visible).map((m) => m.position.clone().setY(m.position.y + m.alto() + 0.010).add(V3(0, 0, 0.004))); const n = Math.floor(fin); const v = todos.slice(0, n + 1); if (n >= 0 && n < todos.length - 1 && fin - n > 0.02) v.push(todos[n].clone().lerp(todos[n + 1], fin - n)); hilo.visible = v.length > 1; if (v.length > 1) hilo.poner(v, [0.0055, 0.0055]); };
  /** Todos en línea, de izquierda a derecha. `fin`: hasta qué hombre llega el hilo; `sale(m, i)`: cómo se levanta cada uno. */
  g.enLinea = (fin = 99, sale = null) => { hombres.forEach((m, i) => { m.visible = true; m.colocar(x0 + i * paso, MESA, z + (i % 2 ? 0.02 : 0), 0.06); }); trazo(fin); if (sale) hombres.forEach(sale); return g; };
  /** Solo los últimos `n`, sobre una recta que va de `a` a `b` y miran hacia `giro`. */
  g.ultimos = (n, a, b, giro) => { hombres.forEach((m, i) => { const k = i - (hombres.length - n); m.visible = k >= 0; m.hundir(0); m.rotation.x = 0; if (k >= 0) { const u = k / (n - 1); m.colocar(a[0] + (b[0] - a[0]) * u, MESA, a[1] + (b[1] - a[1]) * u, giro); } }); trazo(); return g; };
  g.x = (i) => x0 + i * paso; g.hombres = hombres; g.hilo = hilo; return g;
}
export { CM };
