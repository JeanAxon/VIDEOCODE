// Solo los beats 18, 19, 16 y 17. Segundo de página = 18: 0 · 19: 7,3 · 16: 15,93 · 17: 23,47.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from '../utileria/montaje.js';
import { cargarLetra } from '../utileria/rotulos.js';
import { crearMundo } from '../utileria/mundo.js';
import manifiesto from './proyecto.json';
import { crear as beat18 } from '../beats/beat_18.js';
import { crear as beat19 } from '../beats/beat_19.js';
import { crear as beat16 } from '../beats/beat_16.js';
import { crear as beat17 } from '../beats/beat_17.js';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15181e, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const mundo = crearMundo(base); window.__E__ = mundo;
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat18, beat19, beat16, beat17].map((crear) => crear(mundo)), manifiesto), { fpsPorDefecto: 30 });
window.irAFrame?.(0, 30);
