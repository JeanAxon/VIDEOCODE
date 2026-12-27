// Solo parte 12: los cien cargadores en 10 × 10, sus diez hilos y la cinta verde que los junta desde el mismo enchufe del refrigerador.
import * as THREE from 'three';
import { crearCargadores, ALTO_CARGADOR } from './cargadores.js';
import { crearCable, ruta, RADIO } from './cable.js';
import { crearFlujo } from './flujo.js';
import { enMundo } from './materiales.js';
import { va, lim } from './ritmo.js';

const PASO = 0.085; const CX = 1.25; const Z0 = 0.88; const NODO = [CX, 0, 0.68];
/** Todo a la misma escala: chorro 18 mm × E; cinta de cien hilos, 12 mm × E (44 % de su sección). */
export const ESCALA = 1.6; const CINTA = 3 * ESCALA;
export function crearCien(salida) {
  const g = new THREE.Group(); const cien = crearCargadores(100); g.add(cien); const y = RADIO.fino; const hilos = [];
  for (let c = 0; c < 10; c += 1) { const x = CX + (c - 4.5) * PASO + 0.034; const r = ruta([[NODO[0], y, NODO[2]], [NODO[0] + (x - NODO[0]) * 0.35, y, NODO[2] + 0.035], [x - (x - NODO[0]) * 0.10, y, NODO[2] + 0.095], [x, y, Z0 - 0.03], [x, y, Z0 + 0.3], [x, y, Z0 + 9 * PASO + 0.03]], { suelo: 0, radio: y, n: 70 }); const k = crearCable({ radio: y }); k.poner(r); const f = crearFlujo('hilo', { escala: ESCALA }); f.poner(r); hilos.push(f); g.add(k, f); g.userData[c] = k; }
  const a = enMundo(salida); const rc = ruta([a, [a.x - 0.012, a.y - 0.006, a.z + 0.03], [a.x - 0.07, a.y - 0.10, a.z + 0.07], [a.x - 0.13, 0.05, a.z + 0.11], [a.x - 0.21, y, a.z + 0.19], [1.16, y, 0.37], [1.18, y, 0.50], [NODO[0] - 0.015, y, NODO[2] - 0.08], [NODO[0], y, NODO[2]]], { suelo: 0, pared: 0, radio: y, n: 130 });
  const cable = crearCable({ radio: RADIO.normal }); cable.poner(rc); const cinta = crearFlujo('hilo', { escala: CINTA }); cinta.poner(rc); g.add(cable, cinta);
  g.poner = (t, t0, t1) => {
    g.visible = t > t0 - 0.05; if (!g.visible) return g;
    for (let i = 0; i < 100; i += 1) { const c = i % 10; const f = Math.floor(i / 10); const k = va(t, t0 + 0.045 * f + 0.012 * c, t0 + 0.045 * f + 0.012 * c + 0.16); cien.colocar(i, { x: CX + (c - 4.5) * PASO, y: ALTO_CARGADOR, z: Z0 + f * PASO, escala: k * (1 + 0.18 * Math.sin(Math.PI * k)) }); } cien.listo();
    for (let c = 0; c < 10; c += 1) { g.userData[c].visible = t > t0 + 0.3; hilos[c].actualizar(t, { corte: 1 - lim((t - t1) / 0.42), fuerza: t < t1 ? 0 : 1 }); } cinta.actualizar(t, { corte: 1 - lim((t - t1 - 0.38) / 0.5), fuerza: t < t1 + 0.38 ? 0 : 1 }); cable.visible = t > t0 + 0.3; return g;
  };
  return g;
}
