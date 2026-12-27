// Orquestador: 15 beats 3D (escenas.js) sobre la línea de tiempo de VIDEOCODE.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import manifiesto from './proyecto.json';
await cargarLetra(); await document.fonts.load('800 40px SoraVideo');
const { BEATS } = await import('./escenas.js');
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15101f, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const linea = crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(BEATS, manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: 30 });
window.__VIDEOCODE_CTX__ = linea?.ctx;
