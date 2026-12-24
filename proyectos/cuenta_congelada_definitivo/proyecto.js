// Orquestador: 17 beats en Estudio 3D con rótulos 2D. Las escenas viven en beats/ y las piezas en utileria/.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import manifiesto from './proyecto.json';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xc98a5a, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const modulos = import.meta.glob('./beats/beat_*.js', { eager: true });
const beats = Object.keys(modulos).sort().map((k) => modulos[k].default);
const linea = crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30 });
window.__VIDEOCODE_CTX__ = linea?.ctx;
