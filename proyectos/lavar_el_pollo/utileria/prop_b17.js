// Parte 17: brazos cruzados, espuma, vapor suave del agua caliente y bacterias que el agua arrastra a la coladera.
import * as THREE from 'three';
import { crearBacteria } from './bacteria.js';
import { TARJA } from './cocina_casa.js';
import { FONDO, tersa } from './prop_b15.js';
import { asentar, superficie } from './contacto.js';
import { crearEspumaJabon, crearVaporCaliente } from './_reuso/piezas_directo/utileria/efectos.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z); const al = (i) => { const v = Math.sin(i * 12.9898 + 2.3) * 43758.5453; return v - Math.floor(v); };
/** Vapor del agua caliente: hebras que suben de la tarja. `poner(t, k)`. */
export function crearVapor() { const grupo = new THREE.Group(); const vs = [[0.17, -0.02, 0.42, 0.62], [-0.33, -0.10, 0.36, 0.70]].map(([x, z, ancho, alto], i) => { const v = crearVaporCaliente({ ancho, alto, cantidad: 0.62, hebras: 0.25, sombra: '#e4edf1' }); v.grupo.position.set(TARJA.x + x, FONDO + 0.02, TARJA.z + z); grupo.add(v.grupo); return { v, i }; }); return { grupo, poner(t, k) { vs.forEach(({ v, i }) => v.poner(t + i * 3.7, { fuerza: k, llega: 0.35 + 0.65 * k })); } }; }
/** Capa de espuma de la tarja, la que levanta la fibra. */
export const crearEspumaTarja = () => tersa(crearEspumaJabon({ ancho: 0.56, fondo: 0.30, alto: 0.062, semilla: 3, grano: 4.6, sombra: '#cfe2ec' }), 0.0035, 0.7);
/** Brazos cruzados: el izquierdo pegado al cuerpo; la palma derecha descansa de verdad en la manga izquierda. Se calcula una vez (cuerpo recto) y va en coordenadas del cuerpo. */
let cruce = null;
export function brazosCruzados(p) {
  if (cruce) return cruce; const manoI = { loc: true, en: [-0.10, 0.272, 0.236], dedos: [-0.93, 0.12, -0.30], palma: [-0.28, 0, -0.96], pose: 'apoyada', codo: [0.9, -0.7, 0.1] }; const manoD = { loc: true, en: [0.075, 0.510, 0.400], dedos: [0.90, 0.10, -0.42], palma: [0.40, -0.10, -0.91], pose: 'apoyada', codo: [-0.9, -0.40, 0.18] };
  p.posar({ pos: [0, 1.5, 0], giro: 0, inclina: -0.02, manoI, manoD }); p.grupo.updateMatrixWorld(true); const b = p.brazos[1]; const ropa = p.torso.children.filter((o) => o !== p.cabeza && o !== p.cuello); cruce = { manoI, manoD: asentar(p, -1, manoD, superficie([b.manga, b.carne, ...ropa]), { hunde: 0.002 }) }; return cruce;
}
/** Bacterias del fondo de la tarja: `poner(t, k)` con k 0→1 las lleva en remolino a la coladera. */
export function crearArrastre(n = 11) {
  const grupo = new THREE.Group(); const bs = Array.from({ length: n }, (_, i) => { const b = crearBacteria({ largo: 0.058 * (0.8 + 0.4 * al(i)), semilla: 70 + i, brillo: 0.8 }); grupo.add(b.grupo); return b; });
  return { grupo, poner(t, k) { bs.forEach((b, i) => { const a0 = (i / n) * Math.PI * 2 + 0.5; const u = Math.min(1, Math.max(0, k * 1.6 - 0.6 * al(i + 5))); const e = u * u * (3 - 2 * u); const r = 1 - e; const a = a0 + 2.2 * e; const x = TARJA.x + Math.cos(a) * r * 0.29; const z = TARJA.z + Math.sin(a) * r * 0.20; b.apoyar(V(x, FONDO + 0.007, z), V(0, 1, 0), V(-Math.cos(a) - Math.sin(a) * e, 0, -Math.sin(a) + Math.cos(a) * e)); b.grupo.scale.setScalar(Math.max(0.01, Math.min(1, r * 5))); b.grupo.visible = r > 0.03; b.mover(t); }); } };
}
/** Coladera de acero con sus agujeros, sobre el desagüe. */
export function crearColadera() {
  const grupo = new THREE.Group(); const mat = new THREE.MeshPhysicalMaterial({ color: '#b9bec2', metalness: 0.9, roughness: 0.3, envMapIntensity: 1.2 }); const osc = new THREE.MeshBasicMaterial({ color: '#17191b' }); const aro = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.008, 14, 60), mat); aro.rotation.x = Math.PI / 2; aro.position.y = 0.003; const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.004, 48), mat); disco.receiveShadow = true; grupo.add(aro, disco);
  for (const [n, r] of [[1, 0], [6, 0.022], [12, 0.045]]) for (let i = 0; i < n; i += 1) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.0062, 16), osc); h.rotation.x = -Math.PI / 2; h.position.set(Math.cos((i / n) * 6.2832) * r, 0.0027, Math.sin((i / n) * 6.2832) * r); grupo.add(h); } grupo.position.set(TARJA.x, FONDO + 0.003, TARJA.z); return { grupo };
}
