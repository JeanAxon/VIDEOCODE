// 4 ejercicios en silla: un maniquí hace la ronda y el rojo dice qué trabaja. La postura es función del segundo global.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { cargarTiemposAudio, crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararEscena } from './utileria/escena.js';
import beat01 from './beats/beat_01.js';
import beat02 from './beats/beat_02.js';
import beat03 from './beats/beat_03.js';
import beat04 from './beats/beat_04.js';
import beat05 from './beats/beat_05.js';
import beat06 from './beats/beat_06.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const tiempos = await cargarTiemposAudio(manifiesto.id);
const base = crearEscenaBase({ contenedor, colorFondo: 0x0b2027 });
await prepararEscena(contenedor);
const beats = sincronizarBeatsConProyecto([beat01, beat02, beat03, beat04, beat05, beat06], manifiesto, tiempos);
crearTimeline(base, crearHUD({ contenedor }), beats, { idProyecto: manifiesto.id, fpsPorDefecto: 30 });
