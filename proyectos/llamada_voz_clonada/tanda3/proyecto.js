// Solo los beats 11, 12, 13 y 15. Segundo de página = 11: 0 · 12: 6,8 · 13: 14,43 · 15: 21,63.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from '../utileria/montaje.js';
import { cargarLetra } from '../utileria/rotulos.js';
import { crearMundo } from '../utileria/mundo.js';
import manifiesto from './proyecto.json';
import { crear as beat11 } from '../beats/beat_11.js';
import { crear as beat12 } from '../beats/beat_12.js';
import { crear as beat13 } from '../beats/beat_13.js';
import { crear as beat15 } from '../beats/beat_15.js';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15181e, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const mundo = crearMundo(base); window.__E__ = mundo;
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat11, beat12, beat13, beat15].map((crear) => crear(mundo)), manifiesto), { fpsPorDefecto: 30 });
window.irAFrame?.(0, 30);
