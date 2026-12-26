// Orquestador: planetas en Estudio 3D con globos y rótulos 2D. Las escenas viven en beats/ y las piezas en utileria/.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';
import { beat07 } from './beats/beat_07.js';
import { beat08 } from './beats/beat_08.js';
import { beat09 } from './beats/beat_09.js';
import { beat10 } from './beats/beat_10.js';
import { beat11 } from './beats/beat_11.js';
import { beat12 } from './beats/beat_12.js';
import { beat13 } from './beats/beat_13.js';
import { beat14 } from './beats/beat_14.js';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0a0d3a, tipoCamara: 'perspectiva', fov: 36, grosorContorno: 0 });
prepararBase(base);
const beats = [beat01, beat02, beat03, beat04, beat05, beat06, beat07, beat08, beat09, beat10, beat11, beat12, beat13, beat14];
const linea = crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30, postproceso: 'ninguno' });
window.__VIDEOCODE_CTX__ = linea?.ctx;
