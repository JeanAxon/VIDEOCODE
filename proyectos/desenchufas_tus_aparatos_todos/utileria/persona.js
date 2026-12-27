// `ella`, de 1,62 m, con suéter morado y pantalón oscuro (la misma ropa siempre). Es la persona de la librería a escala 0,6.
//   const p = crearElla(); m.grupo.add(p.grupo); p.actua(t, [POSES.cansada, { t: w('año'), d: 0.8, ...cambios }], { parpadea: [1.2] });
// Poses completas: POSES.cansada (sentada, doblada), .sonrie (sentada, tranquila), .conMaleta (de pie, mano en el asa). Metros del mundo.
// El puf va en PUF_ELLA en las partes 1 y 13: m.casa.puf.position.set(...PUF_ELLA). La maleta, en MALETA_ELLA con el asa en 1.
import * as THREE from 'three';
import { crearPersona, actuar, peloElla } from '@libreria/piezas3d/index.js';
import { COLOR_SUETER } from './mano.js';

const E = 0.6; export const PUF_ELLA = [-1.98, 0, 0.92]; export const MALETA_ELLA = [-0.62, 0, 1.18];
const [px, , pz] = PUF_ELLA; const TOB = 0.09 * E; const g1 = -0.95;
const adelante = (d, l) => [px + Math.sin(g1) * d + Math.cos(g1) * l, pz + Math.cos(g1) * d - Math.sin(g1) * l]; const pie = (d, l) => { const [x, z] = adelante(d, l); return [x, TOB, z]; }; const en = (d, l, y) => { const [x, z] = adelante(d, l); return [x, y, z]; };
const sentada = { pos: [px, 0.485, pz], giro: g1, pies: [pie(0.37, -0.10), pie(0.37, 0.10)] };
export const POSES = {
  cansada: { ...sentada, inclina: 0.62, cabeza: [0.10, 0.10, 0.10], manoI: { en: en(0.33, 0.08, 0.545), dedos: [-0.5, -0.35, 0.5], palma: [0, -1, 0], pose: 'apoyada' }, manoD: { en: en(0.36, -0.15, 0.30), dedos: [-0.5, -0.85, 0.1], palma: [0.3, 0, 0.9], pose: 'relajada' }, cara: { pena: 0.75, ceja: 0.15, abre: 0.62, boca: -0.45, ancho: 0.095, mira: [-0.1, -0.45] } },
  sonrie: { ...sentada, inclina: 0.06, cabeza: [0.06, 0.25, 0.06], manoI: { en: en(0.20, 0.070, 0.545), dedos: [-0.7, -0.15, 0.4], palma: [0, -1, 0], pose: 'apoyada' }, manoD: { en: en(0.20, -0.070, 0.545), dedos: [-0.7, -0.15, 0.4], palma: [0, -1, 0], pose: 'apoyada' }, cara: { ceja: 0.25, abre: 0.95, boca: 0.62, ancho: 0.105, mira: [0.2, -0.1] } },
  conMaleta: { pos: [-0.95, 0.768, 1.05], giro: 0.45, pies: [[-1.02, TOB, 1.08], [-0.88, TOB, 1.03]], inclina: 0.03, cabeza: [0.04, 0.15, 0], manoI: { en: [-0.700, 1.055, 1.115], dedos: [0.55, -0.72, 0.1], palma: [-0.1, -0.6, -0.5], pose: 'agarre' }, cara: { ceja: 0.12, boca: 0.30, ancho: 0.10, mira: [0.15, -0.05] } },
};
export function crearElla() {
  const p = crearPersona('amiga'); p.grupo.scale.setScalar(E); const nuevo = new THREE.Color(COLOR_SUETER); const viejo = new THREE.Color('#2f6b6a').getHex(); p.grupo.traverse((o) => { for (const m of [].concat(o.material || [])) if (m.color?.getHex() === viejo) { m.color.copy(nuevo); m.sheenColor?.copy(nuevo).lerp(new THREE.Color('#fff'), 0.5); } });
  p.pelo.visible = false; p.cabeza.add(peloElla(p.cab, p.ficha.pelo, { largo: -0.42, onda: 0.3, raya: -0.05 })); // media melena por encima del hombro: la larga se clavaba en el cuello
  // Las sombras de los pies de la librería no conocen la escala: se corrige el piso en cada pose.
  const posar = p.posar; p.piso = 0; p.posar = (r = {}) => { const y = (r.pos || [0, p.alto])[1]; return posar({ ...r, piso: y + (p.piso + 0.004 - y) / E }); };
  p.actua = (t, claves, o = {}) => actuar(p, t, claves, o); p.actua(0, [POSES.sonrie]); return p;
}
