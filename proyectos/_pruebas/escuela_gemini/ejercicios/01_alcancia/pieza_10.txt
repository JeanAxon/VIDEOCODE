import * as THREE from 'three';
import { mate, bola, cilindro, caja, tubo, malla, V3 } from '../../material/malla.js';

export function crear() {
  const g = new THREE.Group();
  const ceramica = mate('#f29cb0', { roughness: 0.48 });
  const rosadoClaro = mate('#f7b5c5', { roughness: 0.52 });
  const oscuro = mate('#1c1618', { roughness: 0.35 });
  const ojoMat = mate('#161214', { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 });
  const oro = mate('#f8cc46', { roughness: 0.30, metalness: 0.28 });

  // Cuerpo y cabeza en un solo volumen ovalado continuo (sin costura)
  g.add(bola(0.128, ceramica, 0, 0.148, 0.012, 0.95, 0.92, 1.32));

  // Hocico plano con borde redondo y orificios nasales
  const hocico = cilindro(0.044, 0.052, 0.062, rosadoClaro, 0, 0.140, 0.178);
  hocico.rotation.x = Math.PI / 2;
  hocico.scale.set(1.18, 1, 0.88);
  g.add(hocico);
  g.add(bola(0.044, rosadoClaro, 0, 0.140, 0.205, 1.18, 0.88, 0.28));

  // Cuatro patas cortas apoyadas en y = 0, metidas dentro de la panza
  for (const sx of [-1, 1]) {
    for (const z of [0.054, -0.070]) {
      g.add(cilindro(0.026, 0.022, 0.105, ceramica, sx * 0.048, 0.0525, z));
    }
  }

  // Geometría de oreja: hoja gruesa de cerámica con base ancha, punta redonda y hueco frontal
  const geoOreja = new THREE.SphereGeometry(1, 32, 24);
  const pO = geoOreja.attributes.position;
  for (let i = 0; i < pO.count; i += 1) {
    const x = pO.getX(i), y = pO.getY(i), z = pO.getZ(i);
    const v = (y + 1) * 0.5;
    const hueco = z > 0 ? 0.0085 * Math.exp(-((x / 0.72) ** 2 + ((y - 0.05) / 0.68) ** 2) * 1.9) * z : 0;
    pO.setXYZ(i, x * 0.034 * (1.2 - 0.32 * v), y * 0.036 + 0.016, z * 0.013 + 0.013 * v * v - hueco);
  }
  pO.needsUpdate = true;
  geoOreja.computeVertexNormals();

  // Rasgos simétricos: fosas nasales, ojos y orejas
  for (const s of [-1, 1]) {
    g.add(bola(0.0085, oscuro, s * 0.017, 0.141, 0.214, 0.72, 1.25, 0.45));
    g.add(bola(0.014, ojoMat, s * 0.046, 0.184, 0.160));

    const oreja = malla(geoOreja, ceramica, s * 0.058, 0.214, 0.088);
    oreja.rotation.set(0.32, s * 0.35, s * -0.48);
    g.add(oreja);
  }

  // Cola rizada en espiral en la parte trasera (-Z)
  const ptsCola = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const a = t * Math.PI * 2.4;
    ptsCola.push(V3(0.015 * Math.sin(a), 0.166 + 0.015 * (1 - Math.cos(a)), -0.152 - 0.042 * t));
  }
  g.add(tubo(ptsCola, [0.009, 0.008, 0.007, 0.0055], ceramica, 32, 14));

  // Ranura curva que sigue exactamente el lomo y moneda dorada asomada
  const arco = (z0, z1, dy) => Array.from({ length: 9 }, (_, i) => {
    const z = z0 + (z1 - z0) * (i / 8);
    return V3(0, 0.148 + 0.1178 * Math.sqrt(Math.max(0, 1 - ((z - 0.012) / 0.169) ** 2)) + dy, z);
  });
  const labio = tubo(arco(-0.042, 0.048, -0.003), [0.007, 0.007], ceramica, 24, 14);
  labio.scale.x = 1.9;
  g.add(labio, tubo(arco(-0.036, 0.042, -0.001), [0.0055, 0.0055], oscuro, 20, 12));

  const moneda = new THREE.Group();
  const disco = cilindro(0.036, 0.036, 0.006, oro); disco.rotation.z = Math.PI / 2;
  const borde = malla(new THREE.TorusGeometry(0.034, 0.0028, 10, 32), oro); borde.rotation.y = Math.PI / 2;
  moneda.add(disco, borde); moneda.position.set(0, 0.279, 0.003); moneda.rotation.x = 0.08;
  g.add(moneda);

  return g;
}
