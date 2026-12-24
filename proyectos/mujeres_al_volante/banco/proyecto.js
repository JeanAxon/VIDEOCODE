// BANCO COMPLETO DE PIEZAS: todas las vistas de `utileria/banco.js`, quietas, una por segundo. No forma parte del video.
// Se abre en `banco/index.html`. `window.__VISTAS__[nombre]` dice en qué beat y segundo está cada una.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { prepararBase } from '../utileria/montaje.js';
import { VISTAS } from '../utileria/banco.js';
import { beatBanco } from '../utileria/banco_beats.js';
import manifiesto from '../proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15101f, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const ids = Object.keys(ANCLAS); const reparto = Object.fromEntries(ids.map((id) => [id, []])); window.__VISTAS__ = {};
Object.keys(VISTAS).forEach((n, i) => { const id = ids[Math.floor(i / 5)]; reparto[id].push(n); window.__VISTAS__[n] = { beat: id, seg: 0.5 + (i % 5) }; });
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(ids.map((id) => beatBanco(id, reparto[id])), manifiesto), { fpsPorDefecto: 30 });
