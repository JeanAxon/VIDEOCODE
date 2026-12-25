// El baño: pared de azulejo desenfocada, luz de la mañana y espejo ovalado con marco de madera, que siempre cabe entero en cuadro.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
/** Luz principal de siempre, y la misma algo más de frente para los dedos: así la sombra del índice no parte el pulgar en dos. */
export const CLAVE = [-52, 38, 36]; export const CLAVE_DEDOS = [-34, 40, 58];
export function luces(grupo) {
  const luz = (c, i, p, sombra) => { const l = new THREE.DirectionalLight(c, i); l.position.set(...p); l.target.position.set(-2, -3, 2); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(4096, 4096); Object.assign(l.shadow.camera, { left: -26, right: 26, top: 22, bottom: -34, near: 1, far: 160 }); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.03; l.shadow.radius = 5; } grupo.add(l, l.target); return l; };
  const clave = luz('#fff0dc', 2.5, CLAVE, true); luz('#ffb98a', 1.1, [32, 18, -22]); luz('#b4cde8', 0.35, [-30, -4, -40]); grupo.add(new THREE.HemisphereLight('#fff2e4', '#8a6a58', 0.5)); return clave;
}
export function pared() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#cfc6b4'; g.fillRect(0, 0, 1024, 1024); g.filter = 'blur(7px)'; for (let i = 0; i < 8; i += 1) for (let j = 0; j < 8; j += 1) { g.fillStyle = ['#a9bdb8', '#b1c3bd', '#a3b8b4', '#b8c8c1'][(i * 3 + j * 5 + (i * j) % 3) % 4]; g.fillRect(i * 128 + 7, j * 128 + 7, 114, 114); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 2.3); return new THREE.Mesh(new THREE.CylinderGeometry(115, 115, 240, 96, 1, true), new THREE.MeshBasicMaterial({ map: t, color: '#c6c8c2', side: THREE.BackSide }));
}
/** Veta de madera a lo largo: vetas finas desiguales y poros oscuros. */
function veta(rx, ry, depie = false) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); const q = (i) => { const s = Math.sin(i * 91.7 + 5.3) * 9631.7; return s - Math.floor(s); }; g.fillStyle = '#7d5232'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 210; i += 1) { const y = q(i) * 256; const f = 1 + Math.floor(q(i + 400) * 3); g.strokeStyle = q(i + 90) > 0.4 ? `rgba(52,28,14,${0.12 + 0.3 * q(i + 50)})` : `rgba(176,126,82,${0.1 + 0.22 * q(i + 50)})`; g.lineWidth = 0.6 + 2.6 * q(i + 700) ** 2; g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + 5 * Math.sin((x / 1024) * 6.2832 * f + i) * q(i + 20)); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (depie) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; } t.repeat.set(rx, ry); return t;
}
const CRISTAL = `uniform sampler2D tDiffuse; varying vec4 vUv;
void main(){ gl_FragColor = vec4( texture2DProj( tDiffuse, vUv ).rgb * vec3(.95,.985,.98), 1. );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export function espejo(radio = 7.2, alto = 1.42) {
  const G = new THREE.Group(); const vidrio = new Reflector(new THREE.CircleGeometry(radio, 96), { textureWidth: 720, textureHeight: 1280, clipBias: 0.01, multisample: 4, shader: { ...Reflector.ReflectorShader, fragmentShader: CRISTAL } }); vidrio.scale.y = alto; G.add(vidrio);
  const madera = new THREE.MeshStandardMaterial({ map: veta(4, 1), roughness: 0.72 }); const palo = new THREE.MeshStandardMaterial({ map: veta(1, 2, true), roughness: 0.72 }); const aro = new THREE.Mesh(new THREE.TorusGeometry(radio + 0.35, 0.62, 24, 120), madera); aro.scale.set(1, alto, 0.8); aro.castShadow = true; G.add(aro); const filo = new THREE.Mesh(new THREE.TorusGeometry(radio - 0.02, 0.1, 12, 120), new THREE.MeshStandardMaterial({ color: '#d2b27a', roughness: 0.3, metalness: 0.7 })); filo.scale.set(1, alto, 1); filo.position.z = 0.25; G.add(filo);
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 40, 24), palo); pie.position.y = -(radio + 0.6) * alto - 20; pie.castShadow = true; G.add(pie); G.userData = { radio: radio + 1, alto }; return G;
}
