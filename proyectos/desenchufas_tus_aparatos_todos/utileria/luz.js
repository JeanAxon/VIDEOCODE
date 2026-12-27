// Luz del video: lámpara cálida lateral + relleno suave + contorno azul de ventana. Nunca negro.
// `luz.enfocar(punto, radio)` es obligatoria en cada plano: ciñe la única sombra al sujeto, así es nítida a cualquier escala.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function crearLuz(base) {
  const { escena, renderizador } = base;
  escena.traverse((o) => { if (o.isLight) o.intensity = 0; });
  renderizador.toneMapping = THREE.ACESFilmicToneMapping; renderizador.toneMappingExposure = 1.0;
  renderizador.shadowMap.enabled = true; renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  const pm = new THREE.PMREMGenerator(renderizador); escena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.26; pm.dispose();
  const g = new THREE.Group(); g.name = 'luces'; escena.add(g);
  const cielo = new THREE.HemisphereLight('#F3E2D6', '#7C6E86', 1.15);
  const clave = new THREE.DirectionalLight('#FFC48A', 2.05); clave.castShadow = true; clave.shadow.mapSize.set(2048, 2048); clave.shadow.radius = 4;
  const relleno = new THREE.DirectionalLight('#FFE7CC', 0.6); const contorno = new THREE.DirectionalLight('#7FA4E6', 1.0);
  g.add(cielo, clave, clave.target, relleno, relleno.target, contorno, contorno.target);
  const p = new THREE.Vector3(); const d = new THREE.Vector3();
  const L = {
    grupo: g, cielo, clave, relleno, contorno,
    /** punto: centro del sujeto · radio: medio tamaño de lo que se ve (m) · desde: de dónde viene la lámpara · fuerza 0..1. */
    enfocar(punto, radio = 0.4, { desde = [0.75, 1.05, 1.25], fuerza = 1, noche = 0 } = {}) {
      p.copy(punto.isVector3 ? punto : new THREE.Vector3(...punto)); const k = radio * 3.2;
      const poner = (l, v, dist) => { l.target.position.copy(p); l.position.copy(p).add(d.set(...v).normalize().multiplyScalar(dist)); };
      poner(clave, desde, k); poner(relleno, [-desde[0] * 1.2, 0.6, 1.6], k); poner(contorno, [-1.5 * Math.sign(desde[0] || 1), 1.3, 0.35], k);
      const c = clave.shadow.camera; c.left = c.bottom = -radio * 1.35; c.right = c.top = radio * 1.35; c.near = k * 0.05; c.far = k * 2.4; c.updateProjectionMatrix();
      clave.shadow.normalBias = (radio * 2.7 / 2048) * 1.6; clave.shadow.bias = -0.0006;
      clave.intensity = 2.05 * fuerza * (1 - 0.5 * noche); cielo.intensity = 0.62 * (1 - 0.2 * noche); relleno.intensity = 0.28 * (1 - 0.3 * noche); contorno.intensity = 0.55 + 0.45 * noche;
      return L;
    },
  };
  return L.enfocar([0, 0, 0], 1);
}
