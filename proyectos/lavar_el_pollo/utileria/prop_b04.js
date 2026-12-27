// Parte 04: el equipo de tres científicas distintas, la hoja que se rompe en dos y la bata que tapa el cuadro para pasar a la 05.
import * as THREE from 'three';
import { crearHoja } from './ensalada.js';
import { crearAdulta } from './persona.js';
import { enCintura, POSES } from './manos.js';
import { acomodar, amoldar, deCabeza } from './contacto.js';
import { lerp } from './vida.js';
const BATA = { aire: 0.045 }; const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** De espaldas: melena castaña y alta (la misma de la 05), chongo negro y bajita, rizos rubios. Cada una con su postura. */
export function crearEquipo(Y) {
  const grupo = new THREE.Group(); const gente = [[-2.55, 0.22, 1.06, null], [1.05, -0.16, 0.90, { bob: false, mono: true, cola: false, pelo: '#120c0b', piel: '#c98f66', nar: '#c98f66' }], [3.00, -0.34, 1.0, { bob: false, rizos: true, corto: true, pelo: '#d9a04a', piel: '#d8a27c', nar: '#d8a27c' }]].map(([x, giro, e, cambios]) => { const p = crearAdulta('cientifica', 'laboratorio', cambios); p.grupo.scale.multiplyScalar(e); grupo.add(p.grupo); return { p, x, giro }; });
  grupo.position.set(0, Y, 8);
  /** `sorpresa` 0–1: la bajita señala la ola y la rubia voltea a verla. */
  return { grupo, fuera: true, gente, mover(t, sorpresa = 0) {
    const r = 0.02 * Math.sin(t * 9); const alto = (p) => p.alto * p.grupo.scale.y; const [a, b, c] = gente;
    const ga = { pos: [a.x, alto(a.p), 0], giro: Math.PI + a.giro, lado: 0.03, cabeza: [-0.14, -0.10, 0.12], manoI: enCintura(a.p, 1, BATA) }; a.p.posar(ga); a.p.posar({ ...ga, manoD: amoldar(a.p, -1, acomodar({ loc: true, en: [-0.20 + r, 0.98, -0.40], dedos: [0.75, 0.62, 0.1], palma: [0.2, 0, 1], pose: POSES.sobre, codo: [-1, -0.35, 0.0] }, [-0.5, 0, 0, 0, 0.03], [[0.5, 0.25, 0.15, 0.13], [0.5, 0.05, 0.03, 0.03], [0.35, 0.05, 0.03, -0.07], [0.05, 0.40, 0.24, -0.19]]), deCabeza(a.p)) });
    b.p.posar({ pos: [b.x, alto(b.p), 0], giro: Math.PI + b.giro, cabeza: [-0.22 - 0.10 * sorpresa, 0.12, 0], manoI: { loc: true, ...{ en: lerp([0.35, 0.02, 0.10], [0.52, 1.12, 0.22], sorpresa), dedos: lerp([0, -1, 0.1], [0.45, 0.88, 0.15], sorpresa), palma: lerp([-1, 0, 0], [-0.5, 0, 0.8], sorpresa) }, pose: sorpresa > 0.4 ? 'uno' : 'relajada', codo: [1, -0.3, -0.1] } });
    c.p.posar({ pos: [c.x, alto(c.p), 0], giro: Math.PI + c.giro, lado: -0.05, cabeza: [-0.16, -0.10 + 0.75 * sorpresa, -0.06], manoI: enCintura(c.p, 1, BATA), manoD: enCintura(c.p, -1, BATA) });
  } };
}
/** Una hoja acostada (la punta hacia −X) partida por la mitad con el borde mordido. `poner(k)`: 0 entera, 1 separada `d` a cada lado. */
export function crearHojaRota({ semilla = 1.2, largo = 0.26, ancho = 0.10 } = {}) {
  const grupo = new THREE.Group(); const M = 72; const corte = (i) => 45 + Math.round(3.4 * Math.sin(i * 0.24) + 1.3 * Math.sin(i * 0.61 + 1)); const mitades = [0, 1].map((lado) => { const h = crearHoja(semilla, largo, ancho); const ix = h.geometry.index.array; const q = []; for (let k = 0; k < ix.length; k += 3) { const v = ix[k]; const j = Math.min(Math.floor(ix[k] / (M + 1)), Math.floor(ix[k + 1] / (M + 1)), Math.floor(ix[k + 2] / (M + 1))); if ((j >= corte(v % (M + 1))) === (lado === 1)) q.push(ix[k], ix[k + 1], ix[k + 2]); } h.geometry.setIndex(q); h.rotation.set(-0.5, 0, Math.PI / 2, 'YXZ'); grupo.add(h); return h; });
  return { grupo, /** mitad 0: el tallo (+X); mitad 1: la punta (−X). */ poner(dx) { mitades[0].position.set(dx, 0, 0); mitades[1].position.set(-dx, 0, 0); } };
}
/** Paso 4→5: la bata blanca pasa pegada a la lente. `k` 0 fuera por la izquierda · 1 tapa todo el cuadro · 2 ya salió por la derecha. Llamar después de `C.cam`. */
export function pasarBata(C, k) {
  const c = C.base.camara; const { p } = C.tener('bata', () => { const p1 = crearAdulta('cientifica'); p1.brazos.forEach((m) => { m.carne.visible = false; }); return { grupo: p1.grupo, p: p1 }; }); p.grupo.visible = k > 0.001 && k < 1.999; if (!p.grupo.visible) return;
  const f = V(0, 0, -1).applyQuaternion(c.quaternion); const der = V(1, 0, 0).applyQuaternion(c.quaternion); const o = c.position.clone().addScaledVector(f, 0.50).addScaledVector(der, (k - 1) * 0.66); p.posar({ pos: [o.x, o.y - 0.44, o.z], giro: Math.PI / 2 + Math.atan2(-der.z, der.x), cabeza: [0, 0, 0] });
}
