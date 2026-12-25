// Orquestador inicial (fase de piezas): monta las 5 piezas heroicas vía beatBanco mientras se validan antes de animar los 11 beats.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { beatBanco } from './utileria/banco_beats.js';
import manifiesto from './proyecto.json';

const REALES = {};
// Piezas heroicas asignadas a los beats donde debutan (al construir cada beat real, saldrá de aquí).
const PENDIENTES = {
  beat_01: ['ojo_rostro_macro'],
  beat_02: ['gotero_y_mano_cercana'],
  beat_03: ['camara_vitrea_y_grumos'],
  beat_06: ['retina_y_desgarro_laser'],
  beat_10: ['lampara_hendidura_consultorio'],
};

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0c121b, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);

const beats = Object.keys(ANCLAS).map((id) => REALES[id] || beatBanco(id, PENDIENTES[id] || ['ojo_rostro_macro']));
const linea = crearTimeline(
  base,
  crearHUD({ contenedor }),
  sincronizarBeatsConProyecto(beats, manifiesto),
  { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30 }
);
window.__VIDEOCODE_CTX__ = linea?.ctx;
