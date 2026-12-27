// Tenedor de mesa: cuatro dientes hacia +Z, mango hacia −Z, cóncavo hacia +Y.
import * as THREE from 'three';
import { acero } from './cocina_casa.js';
import { V, perfil } from './base_objetos.js';
export function crearTenedor({ L = 0.52 } = {}) {
  const grupo = new THREE.Group(); const g = new THREE.Group(); g.scale.setScalar(L); grupo.add(g); const mat = Object.assign(acero(), { roughness: 0.18, envMapIntensity: 1.6 }); g.add(perfil([[-0.622, 0, 0.030, 0.004, 0.002], [-0.617, 0, 0.030, 0.034, 0.009], [-0.60, 0, 0.030, 0.060, 0.015], [-0.50, 0, 0.026, 0.066, 0.018], [-0.30, 0, 0.022, 0.046, 0.018], [-0.10, 0, 0.032, 0.030, 0.020], [0.0, 0, 0.034, 0.034, 0.019], [0.06, 0, 0.022, 0.080, 0.016], [0.12, 0, 0.006, 0.128, 0.014], [0.19, 0, -0.003, 0.135, 0.012], [0.212, 0, -0.003, 0.133, 0.009], [0.222, 0, -0.003, 0.128, 0.002]], mat, { pasos: 120, exp: 2.6 }));
  for (let i = 0; i < 4; i += 1) { const x = (i - 1.5) * 0.0368; g.add(perfil([[0.13, x * 0.9, 0.002, 0.012, 0.002], [0.17, x, -0.002, 0.022, 0.010], [0.21, x, -0.003, 0.0245, 0.0125], [0.27, x, 0.000, 0.021, 0.012], [0.33, x, 0.010, 0.018, 0.011], [0.375, x * 0.99, 0.023, 0.011, 0.008], [0.385, x * 0.99, 0.027, 0.004, 0.004]], mat, { N: 18, pasos: 40 })); }
  return { grupo, /** Donde se clava la hoja, en local. */ punta: V(0, 0.01 * L, 0.33 * L) };
}
