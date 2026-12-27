// Montaje del video en Estudio 3D: una sola casa compartida y trece partes en beats/.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { cargarTiemposAudio, crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { preparar } from './utileria/montaje.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
await precargarFuentes();
const base = crearEscenaBase({ contenedor, colorFondo: 0x3a5688, tipoCamara: 'perspectiva', fov: 37, grosorContorno: 0 });
preparar(base, contenedor);
// Cada beats/beat_XX.js entra solo. Si uno falla, falla todo: un hueco no puede llegar al video.
const hechos = Object.fromEntries(await Promise.all(Object.entries(import.meta.glob('./beats/beat_*.js')).map(async ([ruta, cargar]) => [/beat_\d+/.exec(ruta)[0], (await cargar()).default])));
const faltan = Object.keys(ANCLAS).filter((id) => !hechos[id]);
if (faltan.length) throw new Error(`Faltan partes: ${faltan.join(', ')}`);
const tiempos = await cargarTiemposAudio(manifiesto.id);
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(Object.keys(ANCLAS).map((id) => hechos[id]), manifiesto, tiempos), { fpsPorDefecto: 30, idProyecto: manifiesto.id, tiemposAudio: tiempos });
