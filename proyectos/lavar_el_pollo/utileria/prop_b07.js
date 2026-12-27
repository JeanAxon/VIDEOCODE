// Parte 07: la linterna que busca, los dedos cruzados y la mano que tapa el plato.
import * as THREE from 'three';
import { crearPlatoEnsalada } from './platos.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Índice y medio cruzados; los otros dos recogidos con el pulgar encima. */
export const CRUZADOS = { d: [[0.10, 0.16, 0.10, -0.17], [-0.06, 0.12, 0.08, 0.17], [1.25, 1.40, 0.85, -0.05], [1.25, 1.40, 0.85, -0.14]], p: [[0.52, -0.72, 0.46], [-0.42, -0.72, 0.55]] };
/** Uña a la boca: índice doblado hacia los labios, los demás recogidos. */
export const UÑA = { d: [[0.35, 0.75, 0.55, 0.05], [1.05, 1.25, 0.80, 0.0], [1.20, 1.35, 0.85, -0.05], [1.25, 1.40, 0.85, -0.14]], p: [[0.62, -0.62, 0.48], [0.05, -0.75, 0.66]] };
/** Mano abierta que tapa una ensalada: dedos separados para que se escape la luz. */
export const TAPA = { d: [[0.26, 0.26, 0.16, 0.24], [0.20, 0.24, 0.16, 0.06], [0.24, 0.26, 0.18, -0.12], [0.34, 0.30, 0.20, -0.32]], p: [[0.88, -0.24, 0.42], [0.72, -0.40, 0.56]] };
/** Luz de búsqueda: un cono tenue y su mancha. Azulada, no violeta, para que los platos limpios no parezcan contaminados. */
export function crearBusca() {
  const grupo = new THREE.Group(); const l = new THREE.SpotLight('#8f9dff', 0, 3, 0.30, 0.55, 1.2); const cono = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 48, 1, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying float y; varying vec3 n; varying vec3 v; void main(){ y = -position.y; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float k; varying float y; varying vec3 n; varying vec3 v; void main(){ float b = pow(abs(dot(n, v)), 2.2); gl_FragColor = vec4(vec3(.42, .48, 1.) * b * k * mix(.40, .03, y), 1.); }' })); grupo.add(l, l.target, cono);
  return { grupo, /** de `a` a `b`, con `r` metros de mancha. */ poner(a, b, k, { r = 0.26, fuerza = 9, niebla = 1 } = {}) { const L = a.distanceTo(b); l.position.copy(a); l.target.position.copy(b); l.target.updateMatrixWorld(); l.angle = Math.atan(r / L); l.intensity = fuerza * k; cono.position.copy(a); cono.scale.set(r, L, r); cono.quaternion.setFromUnitVectors(V(0, -1, 0), b.clone().sub(a).normalize()); cono.material.uniforms.k.value = k * niebla; cono.visible = niebla > 0; } };
}
/** Cuatro platos en cuadro (dos y dos). Orden de conteo: 0 delante izquierda, 1 delante derecha, 2 atrás derecha, 3 atrás izquierda (el que se enciende). */
export const LUGARES = [[-0.31, 0.62], [0.31, 0.62], [0.31, 0], [-0.31, 0]];
export function crearCuatro() { const grupo = new THREE.Group(); const platos = LUGARES.map(([x, z], i) => { const p = crearPlatoEnsalada({ duena: 'suegra', semilla: i + 1, giro: i }); p.grupo.position.set(x, 0, z); grupo.add(p.grupo); return p; }); return { grupo, platos }; }
