// Parte 09, plano 2: solo los ojos y la boca de la nuera. Se le cae la sonrisa, luego las cejas, y mira su plato.
import * as THREE from 'three';
import { alturaDe, casa, V } from './casa.js';
import { caeSonrisa } from './caras.js';
import { anclas } from './tiempos.js';
const A = anclas('beat_09');
export function cara09(ctx, t) {
  const C = casa(ctx); C.limpio({ suegra: false, pollo: false, ensalada: false }); const p = C.nuera; const a = A('dije'); const b = A('y') - 0.10; const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  C.luz.forEach(({ o }) => { o.intensity *= 0.42; }); ctx.escena.environmentIntensity = 0.24; const e = caeSonrisa(k); p.posar({ pos: [0, alturaDe(p), 0], cabeza: e.cabeza, cara: e.cara }); C.ojos();
  const o = p.cabeza.getWorldPosition(V(0, 0, 0)); const l = C.tener('violeta', () => new THREE.PointLight('#6d3aff', 0, 4, 1.6)); l.intensity = 0.7 + 2.0 * k; l.position.set(0.05, o.y - 0.65 + 0.20 * k, 0.75); C.cam([0, o.y - 0.02, 1.62], [0, o.y - 0.035, 0], 28, 1.35);
}
