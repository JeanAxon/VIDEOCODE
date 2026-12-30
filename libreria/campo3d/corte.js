// Corte del suelo: una zanja abierta en la parcela. La pared del fondo (mira hacia +z) enseña las capas, las piedras y las raíces.
import * as THREE from 'three';
import { crearAzar } from '../piezas3d/naturaleza/comun.js';
import { materialCorte, materialPiedra } from './materiales.js';
import { repartirPiedras } from './piedras.js';
import { nubeRuido } from './plano.js';

/** x cae siempre en el lomo de surco más cercano. */
export function medirCorte({ x = 3.6, z = 2, ancho = 4.4, hondo = 1.15, largo = 4.6 } = {}, M) { const cx = M.x0 + Math.round((x - M.x0) / 0.8) * 0.8; return { cx, x0: cx - ancho / 2, x1: cx + ancho / 2, z0: z, z1: z + largo, hondo }; }

export function crearCorte({ cx, x0, x1, z0, z1, hondo }, altura, { tierra, semilla }) {
  const grupo = new THREE.Group(), mat = materialCorte({ tierra }), r = crearAzar(semilla * 17 + 5); grupo.name = 'corte';
  // Cada pared es una rejilla: arriba sigue el surco y hacia abajo se mete un poco, nunca sale, para que las raíces queden siempre delante.
  const pared = (a0, b0, dentro, paso) => {
    const L0 = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), e = [(b0[0] - a0[0]) / L0 * 0.03, (b0[1] - a0[1]) / L0 * 0.03], a = [a0[0] - e[0], a0[1] - e[1]], b = [b0[0] + e[0], b0[1] + e[1]]; // se cruzan 3 cm en las esquinas: si no, por la rendija se ve el cielo
    const L = L0 + 0.06, n = Math.round(L / paso), m = Math.round(hondo / paso), P = [], D = [], I = [];
    for (let j = 0; j <= m; j += 1) for (let i = 0; i <= n; i += 1) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, h = altura(x, z), y = h + (-hondo - h) * (j / m), k = Math.min(1, (h - y) * 14), s = k * 0.02 * nubeRuido((x + z) * 5.5 + 3, y * 5.5 + 9, 4); P.push(x + dentro[0] * s, y, z + dentro[1] * s); D.push(h - y); if (i && j) { const v = P.length / 3 - 1, w = v - n - 1; I.push(v, w, v - 1, w, w - 1, v - 1); } }
    // Labio: sigue el suelo hacia dentro y tapa la rendija entre la pared y el terreno; en las laderas sube un poco para que la mirada no se cuele bajo tierra.
    [[0, 0], [0.024, 0], [0.046, -0.018, 0.006], [0.09, -0.03], [0.6, -0.04]].forEach(([s, llano, ladera = llano], j) => { for (let i = 0; i <= n; i += 1) { const x = a[0] + (b[0] - a[0]) * i / n + dentro[0] * s, z = a[1] + (b[1] - a[1]) * i / n + dentro[1] * s; const cuesta = Math.min(1, Math.max(0, (Math.abs(altura(x + 0.02, z) - altura(x - 0.02, z)) / 0.04 - 0.35) * 2.5)); P.push(x, altura(x, z) + llano + (ladera - llano) * cuesta, z); D.push(0); if (i && j) { const v = P.length / 3 - 1, w = v - n - 1; I.push(v, v - 1, w, w, v - 1, w - 1); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aProf', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, mat); o.receiveShadow = true; o.castShadow = false; grupo.add(o);
  };
  pared([x0, z0], [x1, z0], [0, -1], 0.016); pared([x0, z1], [x0, z0], [-1, 0], 0.05); pared([x1, z0], [x1, z1], [1, 0], 0.05); pared([x1, z1], [x0, z1], [0, 1], 0.1);
  const g = new THREE.PlaneGeometry(x1 - x0 + 0.1, z1 - z0 + 0.1, 40, 40).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, -hondo + 0.01, (z0 + z1) / 2), a = g.attributes.position; for (let i = 0; i < a.count; i += 1) a.setY(i, a.getY(i) + 0.05 * (nubeRuido(a.getX(i) * 3, a.getZ(i) * 3, 3) - 0.5)); g.computeVertexNormals(); g.setAttribute('aProf', new THREE.Float32BufferAttribute(new Float32Array(a.count).fill(hondo), 1)); const piso = new THREE.Mesh(g, mat); piso.receiveShadow = true; grupo.add(piso);
  // Piedras metidas en la pared, más y mayores cuanto más hondo; ninguna estorba en el centro, donde baja la raíz.
  const l = []; for (let i = 0; i < 230; i += 1) { const d = 0.16 + r() ** 0.6 * (hondo - 0.2), x = x0 + r() * (x1 - x0), k = r() ** 3 * 0.055 * (0.35 + d) + 0.008; if (Math.abs(x - cx) < 0.3 && k > 0.011) continue; l.push({ x, y: Math.min(-d, altura(x, z0) - 0.05 - k * 2), z: z0 - 0.02 - k * 0.45, r: k }); }
  grupo.add(repartirPiedras(l, materialPiedra({ fina: true }), { semilla: semilla + 8, detalle: 6 }));
  const api = { grupo, x: cx, z: z0, hondo, medidas: { x0, x1, z0, z1 },
    /** Dónde va una planta cortada: el lomo número n contando desde el del centro. */
    sitio: (n = 0) => { const x = cx + n * 0.8; return { x, y: altura(x, z0), z: z0 + 0.003 }; },
    /** 0 seco · 1 el agua llegó al fondo. */
    riego: (k = 0) => { mat.userData.u.uRiego.value = k; return api; } };
  return api;
}
