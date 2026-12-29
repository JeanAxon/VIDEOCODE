// Ayudas comunes de los beats: elenco compartido, decorados que se encienden de uno en uno, gestos y manos.
import { persona } from './persona.js';
import { apoyoDe, mesaMarca } from './base3d.js';
import * as THREE from 'three';
import './agarres_propios.js';
export { persona };

/** Aplana una silueta delante de la pared, sin que la perspectiva la agrande. Va después de `posar`. Debe quedar entera por delante del marco (que llega a z = 0,115): pegada a él, su canto la partía con una línea clara. */
export function sombraPlana(p, z = 0.19, escala = 1) { p.grupo.scale.set(p.escala * escala, p.escala * escala, p.escala * escala * 0.05); p.grupo.position.y = p.alto * escala; p.grupo.position.z = z; p.grupo.updateMatrixWorld(true); }
/** De puntillas: baja a la persona hasta que las puntas tocan el piso de verdad. `pose(alza)` devuelve lo que recibe `posar`. */
export function puntillas(p, pose, piso = 0) { p.posar(pose(0)); let y = Infinity; for (const m of p.piernas) { m.pie.updateWorldMatrix(true, true); y = Math.min(y, new THREE.Box3().setFromObject(m.pie, true).min.y); } return p.posar(pose(piso - y)); }

/** Enseña un solo decorado y le pasa los actores del plano; los demás se ocultan. */
export function entrar(e, set, actores = []) { for (const s of Object.values(e.sets)) s.visible = s === e.sets[set]; for (const a of e.actores) { const o = a.grupo || a; o.visible = actores.includes(a); if (o.visible && o.parent !== e.sets[set]) e.sets[set].add(o); } return e.sets[set]; }
/** Plano quieto (solo fotogramas): la pose se calcula una vez al entrar. Al animar, se posa en cada fotograma. */
let enEscena = null;
export function quieto(e, clave, fn) { if (enEscena !== e || e.puesto !== clave) { enEscena = e; e.puesto = clave; fn(); } }
/** Pies plantados: [x, z, giro] de cada uno (derecho y luego izquierdo del personaje). */
export const pies = (p, a, b) => [a, b].map(([x, z, g = 0, alza = 0, punta = 0]) => [x, p.tobillo + alza, z, g, punta]);
export const mano = (en, dedos, palma, pose = 'relajada', codo = undefined) => ({ en, dedos, palma, pose, codo });
/** Marcas para la revisión visual: rostros y pies en el piso. */
export const marcasDe = (gente, piso = 0) => ({ rostros: gente, superficies: [mesaMarca('piso', 0, piso, 0, 14, 14)], apoyos: gente.flatMap((p) => p.piernas.map((m, i) => ({ ...apoyoDe(`${p.tipo}_pie_${i}`, m.pie, piso, 0.05, () => m.sombra.visible) }))) });

/** Gestos: se distinguen tapando la boca. */
export const CARA = {
  neutra: {},
  sereno: { boca: 0.18, abre: 0.94 },
  inseguro: { boca: -0.40, ancho: 0.074, pena: 0.75, ceja: 0.25, abre: 1.05, abajo: 0.05 },
  duda: { boca: -0.45, ancho: 0.082, aprieta: 0.65, pena: 0.45, enojo: 0.25, cejaI: 0.35, abre: 0.88, abajo: 0.15 },
  asombro: { boca: 0.05, ancho: 0.064, abreBoca: 0.040, dientes: 0.4, ceja: 0.75, abre: 1.12 },
  burla_amable: { boca: 0.75, ladeo: 0.35, ancho: 0.094, ceja: 0.35, abre: 0.86, abajo: 0.35 },
  contiene_risa: { boca: 0.85, ancho: 0.096, aprieta: 0.7, ceja: 0.50, abre: 0.72, abajo: 0.6 },
  risa: { boca: 1.05, ancho: 0.098, abreBoca: 0.034, arriba: 0.40, dientes: 1, ceja: 0.60, pena: 0.15, abre: 0.84, abajo: 0.55 },
  extrano: { boca: -0.15, ladeo: 0.25, ancho: 0.070, cejaI: 0.75, cejaD: -0.05, abre: 1.0 },
  valiente: { boca: 0.10, ancho: 0.078, aprieta: 0.45, enojo: 0.18, pena: 0.20, abre: 0.92 },
  carino: { boca: 0.45, ancho: 0.092, pena: 0.40, ceja: 0.15, abre: 0.86, abajo: 0.25 },
  cansada: { boca: -0.30, ancho: 0.080, pena: 0.65, abre: 0.72, mira: [0, -0.25] },
  preocupada: { boca: -0.42, ancho: 0.078, aprieta: 0.30, pena: 1.0, ceja: 0.10, abre: 0.70, abajo: 0.25, mira: [0, -0.30] },
  se_recompone: { boca: 0.72, ancho: 0.100, pena: 0.85, ceja: 0.20, abre: 0.88, abajo: 0.35 },
};
export const cara = (nombre, mas = {}) => ({ ...CARA[nombre], ...mas });
