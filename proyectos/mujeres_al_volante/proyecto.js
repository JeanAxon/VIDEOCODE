// Orquestador. Las escenas reales viven en beats/ y las piezas en utileria/. El banco completo de piezas: banco/index.html.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { beatBanco } from './utileria/banco_beats.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';
import { beat07 } from './beats/beat_07.js';
import { beat08 } from './beats/beat_08.js';

const REALES = { beat_01: beat01, beat_02: beat02, beat_03: beat03, beat_04: beat04, beat_05: beat05, beat_06: beat06, beat_07: beat07, beat_08: beat08 };
// Mientras un beat no tenga escena real, guarda las piezas que saldrán en él. Al construirlo, sale de esta lista y se actualiza `seg` en piezas.json.
const PENDIENTES = { beat_10: ['tablero'], beat_11: ['cabina', 'cabina_volante', 'mano_llaves'], beat_12: ['mano_celular'], beat_13: ['susto_ella'], beat_15: ['cabina_guantera'] };

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15101f, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const beats = Object.keys(ANCLAS).map((id) => REALES[id] || beatBanco(id, PENDIENTES[id] || ['pareja']));
const linea = crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30 });
window.__VIDEOCODE_CTX__ = linea?.ctx;
