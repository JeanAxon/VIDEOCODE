// Solo los beats 20 a 22, para mirarlo sin depender de los demás.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from '../utileria/montaje.js';
import { cargarLetra } from '../utileria/rotulos.js';
import { crearMundo } from '../utileria/mundo.js';
import manifiesto from './proyecto.json';
import { crear as beat20 } from '../beats/beat_20.js';
import { crear as beat21 } from '../beats/beat_21.js';
import { crear as beat22 } from '../beats/beat_22.js';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15181e, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const mundo = crearMundo(base); window.__E__ = mundo;
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat20, beat21, beat22].map((crear) => crear(mundo)), manifiesto), { fpsPorDefecto: 30 });
window.irAFrame?.(0, 30);
