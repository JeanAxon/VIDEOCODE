// Orquestador. Las escenas reales viven en beats/; las que faltan enseñan las piezas quietas de banco_piezas.js.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { crearBanco } from './banco_piezas.js';
import manifiesto from './proyecto.json';

// Cada archivo beats/beat_XX.js exporta `beatXX` y entra solo.
const REALES = Object.fromEntries(Object.entries(import.meta.glob('./beats/beat_*.js', { eager: true }))
  .map(([ruta, modulo]) => { const n = ruta.match(/beat_(\d+)\.js$/)[1]; return [`beat_${n}`, modulo[`beat${n}`]]; }));

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x5f9187, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const linea = crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(crearBanco(REALES), manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30 });
window.__VIDEOCODE_CTX__ = linea?.ctx;
