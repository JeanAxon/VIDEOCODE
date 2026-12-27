// Montaje del video: una sola casa compartida. 
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { cargarTiemposAudio, crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { montar } from './utileria/casa.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xf0d2a4, tipoCamara: 'perspectiva', fov: 37, grosorContorno: 0 });
montar(base, contenedor);
// Cada archivo beats/beat_XX.js entra solo. Si uno falla, falla todo: un hueco no puede llegar al video.
const hechos = Object.fromEntries(await Promise.all(Object.entries(import.meta.glob('./beats/beat_*.js')).map(async ([ruta, cargar]) => [/beat_\d+/.exec(ruta)[0], (await cargar()).default])));
const faltan = Object.keys(ANCLAS).filter((id) => !hechos[id]);
if (faltan.length) throw new Error(`Faltan beats: ${faltan.join(', ')}`);
const beats = Object.keys(ANCLAS).map((id) => ({ ...hechos[id], duracion: ANCLAS[id].duracion, preparacionPerezosa: true }));
const tiempos = await cargarTiemposAudio(manifiesto.id);
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto, tiempos), { fpsPorDefecto: 30, idProyecto: manifiesto.id, tiemposAudio: tiempos });
