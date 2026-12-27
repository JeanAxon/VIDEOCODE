// Une mundos, cámara y rótulos. Cada mundo se construye una sola vez, la primera vez que un beat lo pide.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { palabras } from './animar.js';
import { crearRotulos } from './rotulos.js';
import { crearSala, crearBocaSala } from './sala.js';
import { crearMacro } from './varilla.js';
import { crearBordeTapa } from './columna.js';
import { crearCasa } from './casa.js';
import { crearCalle } from './calle.js';
import { crearFamilia } from './familia.js';
import { crearEstudioCorte } from './corte_columna.js';
import { crearLluviaCorte } from './lluvia_corte.js';

let base = null; const mundos = {};
const HACER = { sala: crearSala, macro: () => crearMacro({ bocaSala: crearBocaSala(), bordeTapa: crearBordeTapa() }), casa: crearCasa, calle: crearCalle, familia: crearFamilia, corte: crearEstudioCorte, lluvia: crearLluviaCorte };
export const mundo = (n) => { if (!mundos[n]) { mundos[n] = HACER[n](); mundos[n].visible = false; base.escena.add(mundos[n]); } return mundos[n]; };
/** Deja a la vista solo los mundos nombrados y fija la luz de ambiente. */
export const ver = (nombres, ambiente) => { nombres.forEach(mundo); for (const k of Object.keys(mundos)) mundos[k].visible = nombres.includes(k); base.escena.environmentIntensity = ambiente; return nombres.map((n) => mundos[n]); };
export function prepararBase(b) {
  base = b; b.renderizador.toneMapping = THREE.ACESFilmicToneMapping; b.renderizador.toneMappingExposure = 1.0; b.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } }); b.escena.environment = new THREE.PMREMGenerator(b.renderizador).fromScene(new RoomEnvironment(), 0.04).texture;
}
/** cam(pos, mira, fov, giro, sacudida, cerca): coloca la cámara en el segundo t. */
export const camaraDe = (ctx, t) => (pos, obj, fov = 40, giro = 0, sac = 0, cerca = 0.02) => { const c = ctx.camara; const s = (a, b) => sac * (Math.sin(t * 41 + a) * 0.6 + Math.sin(t * 67 + b) * 0.4); c.position.set(pos[0] + s(0, 1), pos[1] + s(2, 5), pos[2]); c.fov = fov; c.near = cerca; c.far = cerca < 0.01 ? 14 : 200; c.up.set(Math.sin(giro + s(3, 2) * 0.3), Math.cos(giro), 0); c.updateProjectionMatrix(); c.lookAt(obj[0] + s(4, 3) * 1.4, obj[1] + s(1, 7) * 1.4, obj[2]); c.updateMatrixWorld(true); return c; };
/** pintar(t, w, cam): w('palabra') da su segundo. rotulos: (w) => [...] */
export function armarBeat(id, rotulos, pintar) {
  const { duracion } = ANCLAS[id]; const w = palabras(id); const lista = rotulos(w);
  return componerEscena3D({ id, duracion, atmosfera: null, construir: () => ({}), actualizar(ctx, t) { pintar(t, w, camaraDe(ctx, t)); crearRotulos(ctx.contenedor).pintar(t, ANCLAS[id].palabras, { id, rotulos: lista, cuenta: 0 }, ctx.camara); } });
}
export const dura = (id) => ANCLAS[id].duracion;
/** Interpolación con velocidad de acercamiento pareja: a cada instante el tamaño crece en la misma proporción. */
export const acercar = (a, b, k) => a * (b / a) ** k;
