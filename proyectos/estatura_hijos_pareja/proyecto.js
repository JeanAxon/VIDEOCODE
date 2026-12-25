// Orquestador. Las escenas reales viven en beats/; las que faltan enseñan las piezas quietas de banco_piezas.js.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { crearBanco } from './banco_piezas.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';

const REALES = { beat_01: beat01, beat_02: beat02, beat_03: beat03, beat_04: beat04, beat_05: beat05 };

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x5f9187, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const linea = crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(crearBanco(REALES), manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30 });
window.__VIDEOCODE_CTX__ = linea?.ctx;
