// Video completo. Cada beat vive en beats/beat_XX.js y exporta `crear(mundo)`.
// Para añadir una tanda: una línea de import y su nombre en BEATS, en orden. Nada más cambia aquí.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { crearMundo } from './utileria/mundo.js';
import manifiesto from './proyecto.json';
import { crear as beat01 } from './beats/beat_01.js';
import { crear as beat02 } from './beats/beat_02.js';
import { crear as beat03 } from './beats/beat_03.js';
import { crear as beat04 } from './beats/beat_04.js';
import { crear as beat05 } from './beats/beat_05.js';
import { crear as beat06 } from './beats/beat_06.js';
import { crear as beat07 } from './beats/beat_07.js';
import { crear as beat08 } from './beats/beat_08.js';
import { crear as beat09 } from './beats/beat_09.js';
import { crear as beat10 } from './beats/beat_10.js';
import { crear as beat11 } from './beats/beat_11.js';
import { crear as beat12 } from './beats/beat_12.js';
import { crear as beat13 } from './beats/beat_13.js';
import { crear as beat14 } from './beats/beat_14.js';
import { crear as beat15 } from './beats/beat_15.js';
import { crear as beat16 } from './beats/beat_16.js';
import { crear as beat17 } from './beats/beat_17.js';
import { crear as beat18 } from './beats/beat_18.js';
import { crear as beat19 } from './beats/beat_19.js';
import { crear as beat20 } from './beats/beat_20.js';
import { crear as beat21 } from './beats/beat_21.js';
import { crear as beat22 } from './beats/beat_22.js';

const BEATS = [beat01, beat02, beat03, beat04, beat05, beat06, beat07, beat08, beat09, beat10, beat11, beat12, beat13, beat14, beat15, beat16, beat17, beat18, beat19, beat20, beat21, beat22];

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15181e, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const mundo = crearMundo(base); window.__E__ = mundo;
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(BEATS.map((crear) => crear(mundo)), manifiesto), { fpsPorDefecto: 30 });
// Calentamiento: `ver:beats` y el render omiten el fotograma inicial, y el primero que se dibuja en frío sale negro.
window.irAFrame?.(0, 30);
