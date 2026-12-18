// proyecto.js — cableado base copiado de demo_estudio3d (@motor/timeline + @motor/escenaBase).
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { pulso01 } from './beats/beat_01.js';
import { pulso02 } from './beats/beat_02.js';
import { pulso03 } from './beats/beat_03.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x2d8e65, tipoCamara: 'perspectiva', fov: 44, grosorContorno: 0 });
const hud = crearHUD({ contenedor });

const lineaTiempo = crearTimeline(base, hud, sincronizarBeatsConProyecto([pulso01, pulso02, pulso03], manifiesto), { fpsPorDefecto: 30 });
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
