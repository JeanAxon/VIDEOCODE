// Pollo a la naranja: seguimos un solo trozo, de la tabla a la mesa. 3D procedural con rótulos 2D.
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearEstudio } from './utileria/estudio.js';
import manifiesto from './proyecto.json';
import b01 from './beats/beat_01.js';
import b02 from './beats/beat_02.js';
import b03 from './beats/beat_03.js';
import b04 from './beats/beat_04.js';
import b05 from './beats/beat_05.js';
import b06 from './beats/beat_06.js';
import b07 from './beats/beat_07.js';
import b08 from './beats/beat_08.js';
import b09 from './beats/beat_09.js';
import b10 from './beats/beat_10.js';
import b11 from './beats/beat_11.js';
import b12 from './beats/beat_12.js';
import b13 from './beats/beat_13.js';
import b14 from './beats/beat_14.js';
import b15 from './beats/beat_15.js';
import b16 from './beats/beat_16.js';
import b17 from './beats/beat_17.js';
import b18 from './beats/beat_18.js';
import b19 from './beats/beat_19.js';
import b20 from './beats/beat_20.js';
import b21 from './beats/beat_21.js';

const contenedor = document.getElementById('app'), estudio = await crearEstudio(contenedor);
crearTimeline(estudio.base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([b01, b02, b03, b04, b05, b06, b07, b08, b09, b10, b11, b12, b13, b14, b15, b16, b17, b18, b19, b20, b21], manifiesto), { fpsPorDefecto: 30, postproceso: 'ninguno' });
