// Suéter azul de cuello redondo: cuerpo, cuello acanalado y la manga del brazo que sube a la oreja. En cm.
import * as THREE from 'three';
import { une, elipsoide, capsula, ruido, mez, paso } from './escultor.js';
import { Z0 } from './anatomia_cabeza.js';
const corte = (x, y) => y + 16.4 - 0.3 * (x - 3); // baja por delante y sube en la nuca
export function jerseyF(x, y, z0) {
  const z = Math.abs(z0); let d = elipsoide(x, y, z, [4.2, -35, 0], [9.6, 17, 17]); d = une(d, capsula(x, y, z, [3.4, -18.6, 4.2, 3.0], [4.6, -23.8, 15.5, 5.0]), 4); d = une(d, capsula(x, y, z, [4.6, -23.8, 15.5, 5.0], [5, -44, 19, 4.8]), 2.5);
  d += 0.12 * Math.sin(x * 0.7 + y * 0.35 + 1.2 * ruido(x * 0.2, y * 0.2, z * 0.2)) * paso(-20, -26, y); const R = Math.hypot((x - 2.7) / 1.06, z) - 6.0; const c = corte(x, y); d = Math.max(d, c + 0.3); d = Math.max(d, -(R + 0.35));
  const giro = Math.atan2(z0, x - 2.7); const canal = 0.05 * Math.cos(giro * 62); const cuello = Math.hypot(Math.max(Math.abs(R - 0.12 + 0.05 * c) - 0.1, 0), Math.max(Math.abs(c + 0.1) - 0.85, 0)) - 0.24 + canal; return une(d, cuello, 0.15);
}
export function mangaF(x, y, z) {
  const lz = z - Z0; let d = capsula(x, y, lz, [-5.8, -23.2, 1.55, 3.3], [-17, -43, 5.5, 4.6]); d = une(d, capsula(x, y, lz, [-17, -43, 5.5, 4.6], [3, -34, 9, 5]), 2); const s = ((x + 5.8) * -9.6 + (y + 23.2) * -16.2) / 18.83; d += 0.14 * Math.sin(s * 1.5 + 0.5 * ruido(x * 0.4, y * 0.4, z * 0.4) * 3) * paso(0.5, 3, s); d = Math.max(d, -s - 0.2);
  const g = Math.atan2(lz - 1.55, (x + 5.8) * 0.86 - (y + 23.2) * 0.5); const p = capsula(x, y, lz, [-4.6, -21.2, 1.2, 3.35], [-6.1, -23.9, 1.65, 3.35]); return une(d, Math.max(p + 0.05 * Math.cos(g * 34), -s - 1.7), 0.3);
}
const AZUL = new THREE.Color('#24508f'); export const colorTela = (C, [x, y, z], n, s) => { C.copy(AZUL).multiplyScalar(mez(0.3, 1, s) * (0.94 + 0.06 * ruido(x * 3, y * 3, z * 3))); return 0; };
