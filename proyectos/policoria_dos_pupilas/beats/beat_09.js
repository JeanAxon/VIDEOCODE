// La pupila falsa: dos agujeros iguales a la vista; llega la luz y solo se cierra el que tiene cordón.
// @modo infografico
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { consultorio, luces } from '../utileria/lugares.js';
import { montarTaller } from '../utileria/taller_tela.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { encuadreOjo, enfocar } from '../utileria/poses.js';

const w = palabras('beat_09'); const SIMPLE = w('simple'); const ENG = w('engañan'); const SON = w('Son'); const AGU = w('agujeros'); const SIN = w('sin'); const CIERRE = w('cierre');
const CAM = [[0.10, 1.32, 3.75], [0.03, 0.62, 0.12], 34];
export const beat09 = armarBeat({
  id: 'beat_09',
  construir(ctx, { grupo }) {
    const cuarto = new THREE.Group(); grupo.add(cuarto); cuarto.add(consultorio({ lado: 'ventana', camilla: false })); luces(cuarto, {}); const otra = crearPersona('otra', { ropa: 'sueter' }); cuarto.add(otra.grupo);
    const mesa = new THREE.Group(); grupo.add(mesa); const taller = montarTaller(mesa, { color: 'gris', agujeros: [{ x: -0.18, y: 0.03, r: 0.125, cordon: true }, { x: 0.18, y: 0.03, r: 0.125 }], fondo: '#7a5a86', foco: [-0.05, 2.25, -1.2], lampara: false });
    return { cuarto, otra, mesa, taller, marcas: { rostros: [otra], apoyos: [apoyoDe('bastidor', taller.tela.grupo, 0)], superficies: [mesaMarca('escritorio', 0, 0, 1.9, 8, 6, mesa)] } };
  },
  rotulos: [{ texto: 'SIN ANILLO', de: SIN - 0.02 }],
  planos: [
    { tipo: 'PP', en: 'Pero', cuadros: [['09a', 'Otro ojo, otra persona', 0.9]],
      montar(e, camara, t) { e.cuarto.visible = true; e.mesa.visible = false; actuar(e.otra, t, [{ pos: [0, 1.33, 0], cara: { ceja: 0.3, boca: 0.2, abre: 0.95, luz: 0.25 } }], { parpadea: [1.25] }); e.otra.brilloOjos({ luz: 1.5, ventana: [-0.8, 1.05, 0.8] }); enfocar(camara, viaje(t, [[0, ...encuadreOjo(e.otra, 1.30)], [1.7, ...encuadreOjo(e.otra, 0.74)]])); } },
    { tipo: 'PM', en: 'simple', cuadros: [['09b', 'Se ven iguales', 2.9], ['09c', 'Una no se cierra', 5.5]], ambiente: 0.18,
      montar(e, camara, t) { tela(e, t); const c = (i) => e.taller.tela.centro(i); const ver = (i, d) => { const p = c(i); return [[p.x + 0.04, p.y + 0.16, p.z + d], [p.x, p.y - 0.10, p.z], 34]; }; enfocar(camara, viaje(t, [[SIMPLE, ...CAM], [ENG, ...ver(0, 1.5)], [w('cualquiera') + 0.2, ...ver(1, 1.5)], [SON + 0.2, ...CAM], [6, [0.0, 1.30, 3.65], [0.03, 0.62, 0.12], 34]])); } },
    { tipo: 'PD', en: 'sin', cuadros: [['09d', 'Sin anillo', 6.5]], ambiente: 0.2,
      montar(e, camara, t) { tela(e, t); const p = e.taller.tela.centro(1); enfocar(camara, viaje(t, [[SIN - 0.06, [p.x + 0.42, p.y + 0.12, p.z + 0.95], [p.x - 0.01, p.y - 0.03, p.z], 34], [w('que', 2) + 0.05, [p.x + 0.20, p.y + 0.12, p.z + 0.92], [p.x - 0.03, p.y - 0.03, p.z], 34], [CIERRE + 0.45, [0.05, 1.62, 3.75], [0.03, 0.52, 0.2], 34]])); } },
  ],
});
/** El cordón de la pupila verdadera se insinúa desde el principio; la luz lo enciende y aprieta. La falsa nunca cambia. */
function tela(e, t) { e.cuarto.visible = false; e.mesa.visible = true; const luz = 0.12 + 0.88 * sube(t, SON + 0.05, 0.45); e.taller.poner({ luz, aprieta: [sube(t, AGU + 0.05, 0.8), 0], cordon: 0.12 + 0.88 * sube(t, SON, 0.45), sol: 0.9 + 0.2 * luz }); }
