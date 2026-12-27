// Orquestador: Estudio 3D con rótulos. Las escenas viven en beats/ y las piezas en utileria/ (mapa en FICHA_ESCENAS.md).
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase, dura } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0b0a10, tipoCamara: 'perspectiva', fov: 40, grosorContorno: 0 });
prepararBase(base);
const beats = [beat01, beat02, beat03, beat04];
// mientras falten beats, el manifiesto se recorta a los que ya existen; la duración la manda la voz
const hechos = { ...manifiesto, beats: manifiesto.beats.filter((b) => beats.some((x) => x.id === b.id)).map((b) => ({ ...b, duracion: dura(b.id) })) };
const linea = crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, hechos), { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30 });
window.__VIDEOCODE_CTX__ = linea?.ctx;
