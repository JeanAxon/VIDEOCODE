// Montaje del video: una sola casa compartida. Los beats sin archivo todavía quedan como huecos y no dibujan nada nuevo.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { cargarTiemposAudio, crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { montar } from './utileria/casa.js';
import { cara09 } from './utileria/cara_09.js';
import beat01 from './beats/beat_01.js';
import beat02 from './beats/beat_02.js';
import beat03 from './beats/beat_03.js';
import beat04 from './beats/beat_04.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xf0d2a4, tipoCamara: 'perspectiva', fov: 37, grosorContorno: 0 });
montar(base, contenedor);
const hechos = { beat_01: beat01, beat_02: beat02, beat_03: beat03, beat_04: beat04, beat_09: { id: 'beat_09', actualizar: cara09 } }; // el 09 es solo la prueba de la cara
const beats = Object.keys(ANCLAS).map((id) => ({ ...(hechos[id] || { id, actualizar() {} }), duracion: ANCLAS[id].duracion, preparacionPerezosa: true }));
const tiempos = await cargarTiemposAudio(manifiesto.id);
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto, tiempos), { fpsPorDefecto: 30, idProyecto: manifiesto.id, tiemposAudio: tiempos });
