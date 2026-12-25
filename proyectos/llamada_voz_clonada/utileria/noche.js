// La misma entrada de noche: luna por una ventana fuera de cuadro, resplandor del celular y la raya de luz bajo la puerta.
import * as THREE from 'three';
import { lienzo } from './malla.js';
import { PUERTA } from './entrada.js';

/** Raya de luz con la sombra de dos pies parados del otro lado. El foco proyecta esta imagen sobre el piso: respeta el mosaico y el tapete. */
const huella = (pies) => lienzo(1024, 1024, (c, W, H) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const x0 = W * 0.312; const x1 = W * 0.688; /* 1 px = 4,5 mm del mundo: la puerta mide 386 px */ const f = c.createLinearGradient(0, H * 0.487, 0, H * 0.96); f.addColorStop(0, '#ffffff'); f.addColorStop(0.12, '#c9d4e2'); f.addColorStop(0.45, '#4d5662'); f.addColorStop(1, '#000000');
  c.filter = 'blur(7px)'; c.fillStyle = f; c.beginPath(); c.moveTo(x0, H * 0.487); c.lineTo(x1, H * 0.487); c.lineTo(x1 + 60, H * 0.96); c.lineTo(x0 - 60, H * 0.96); c.fill();
  if (pies) for (const s of [-1, 1]) { const x = W / 2 + s * 49; for (const [bl, al, ex] of [[9, 0.55, 9], [4, 1, 0]]) { c.filter = `blur(${bl}px)`; c.fillStyle = `rgba(0,0,0,${al})`; c.beginPath(); c.moveTo(x - 19 - ex, H * 0.47); c.lineTo(x + 19 + ex, H * 0.47); c.bezierCurveTo(x + 27 + ex + s * 6, H * 0.60, x + 27 + ex + s * 14, H * (0.72 + ex / 300), x + s * 14, H * (0.735 + ex / 300)); c.bezierCurveTo(x - 27 - ex + s * 14, H * (0.72 + ex / 300), x - 27 - ex + s * 6, H * 0.60, x - 19 - ex, H * 0.47); c.fill(); } }
  c.filter = 'none';
});
/** Raya visible bajo la hoja: el hueco encendido, cortado por los dos pies. */
export function rendija() {
  const g = new THREE.Group(); const tira = new THREE.Mesh(new THREE.PlaneGeometry(PUERTA.ancho, 0.075), new THREE.MeshBasicMaterial({ toneMapped: false, map: lienzo(1024, 48, (c, W, H) => { c.fillStyle = '#eef4fb'; c.fillRect(0, 0, W, H); c.filter = 'blur(5px)'; c.fillStyle = '#05070a'; for (const s of [-1, 1]) c.fillRect(W / 2 + s * 130 - 50, -20, 100, H + 40); }) })); tira.position.set(PUERTA.x, 0.0375, PUERTA.z + 0.09); g.add(tira);
  const foco = new THREE.SpotLight('#dfe9f5', 0, 12, 0.42, 0, 0); foco.position.set(PUERTA.x, 5.2, PUERTA.z + 0.15); foco.target.position.set(PUERTA.x, 0, PUERTA.z + 0.15); foco.up.set(0, 0, -1); foco.map = huella(true); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.up.set(0, 0, -1); foco.shadow.camera.near = 1; foco.shadow.bias = -0.001; g.add(foco, foco.target);
  g.encender = (k) => { tira.visible = k > 0; foco.intensity = 13 * k; }; return g;
}
export function lucesNoche(g) {
  const l = (c, i, p, q, s) => { const o = new THREE.DirectionalLight(c, i); o.position.set(...p); o.target.position.set(...q); if (s) { o.castShadow = true; o.shadow.mapSize.set(2048, 2048); Object.assign(o.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.2, near: 0.3, far: 22 }); o.shadow.bias = -0.0006; o.shadow.normalBias = 0.018; o.shadow.radius = 5; } g.add(o, o.target); return o; };
  const r = { luna: l('#7fa4e0', 0.95, [-3.4, 5.4, 4.6], [0.2, 1.2, -2.0], true), borde: l('#5f86cf', 0.55, [4.2, 3.4, -1.5], [0, 1.8, -1.0]), celular: new THREE.PointLight('#cfe4ff', 0, 3.2, 1.7) }; g.add(r.celular, new THREE.HemisphereLight('#5674ad', '#1a2030', 0.42)); return r;
}
