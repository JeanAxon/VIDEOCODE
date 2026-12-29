// Beat 14: una misma curva de noche con dos casas encendidas muy separadas, y el arco de puntos que une sus ventanas.
import * as THREE from 'three';
import { solido, mat, en, manchas, sombra, plano, resplandor, tinta } from './malla.js';
import { crearCasa, crearArbol } from './casa.js';
import { V, lim } from './tiempo.js';

export function crearDosCasas(R = 9, sep = 0.262) {
  const grupo = new THREE.Group(); grupo.add(en(solido(new THREE.SphereGeometry(R, 96, 64), mat(0x2f7d4a, { map: manchas('#ffffff', ['#a8d89a', '#d8ffc4', '#7fae86'], 9, 260, 26) }), 0.09), 0, -R, 0));
  const sobre = (o, a, z = 0, alto = 0) => { const r = Math.sqrt(R * R - z * z) + alto; o.position.set(Math.sin(a) * r, Math.cos(a) * r - R, z); o.rotation.z = -a; grupo.add(o); return o; };
  const casas = [crearCasa(), crearCasa({ pared: 0x8fb3d9, techo: 0x3f8f7a })].map((c, i) => { const a = i ? sep : -sep; sobre(sombra(2.3, 1.6, 0.55), a, 0.35, 0.05); return sobre(c, a, 0, 0.46); });
  const brillos = casas.map((c) => { const b = en(resplandor(0xffc860, 1.6, 0), -0.35, 0.12, 0.9); c.add(b); return b; });
  for (const c of casas) c.add(en(new THREE.PointLight(0xffc860, 3, 5), -0.3, 0.15, 1.8));
  for (const [a, z, k] of [[-0.145, -0.5, 0.75], [-0.385, 0.1, 0.85], [0.385, -0.3, 1.0], [0.15, -0.7, 0.55]]) sobre(crearArbol(k), a, z);
  const ventana = (i) => casas[i].localToWorld(V(-0.35, 0.12, 0.75)), n = 25, g1 = new THREE.SphereGeometry(0.075, 14, 10), g2 = new THREE.SphereGeometry(0.11, 14, 10), oro = plano(0xffd23f), puntos = new THREE.Group();
  const ps = Array.from({ length: n }, () => { const o = new THREE.Group(); o.add(new THREE.Mesh(g1, oro), new THREE.Mesh(g2, tinta)); puntos.add(o); return o; });
  return { grupo, puntos, unir(avance, cima, late = 0) {
    grupo.updateMatrixWorld(true); const a = ventana(0), b = ventana(1), alto = cima - (a.y + b.y) / 2, arco = (s) => { const p = a.clone().lerp(b, s); p.y += alto * (1 - Math.abs(2 * s - 1) ** 2.2); return p; };
    const M = 120, largo = [0]; for (let j = 1; j <= M; j += 1) largo.push(largo[j - 1] + arco(j / M).distanceTo(arco((j - 1) / M))); // puntos a la misma distancia sobre el arco
    ps.forEach((o, i) => { const d = (i + 1) / (n + 1) * largo[M], j = largo.findIndex((x) => x >= d), s = (j - (largo[j] - d) / (largo[j] - largo[j - 1])) / M, k = lim(avance * n - i); o.position.copy(arco(s)); o.visible = k > 0; o.scale.setScalar(Math.max(0.01, k * (1 + 0.22 * Math.max(0, Math.sin(late * 6.2832 - s * 9)) ** 6))); });
    brillos[0].material.opacity = 0.35 + 0.35 * lim(avance * 6); brillos[1].material.opacity = 0.15 + 0.6 * lim(avance * 8 - 7);
  } };
}
