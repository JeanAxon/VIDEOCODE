// Muestra en Laboratorio 2D: solo se edita escenas.json.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes, construirBeatsLaboratorio } from '@libreria/laboratorio2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
await precargarFuentes('/libreria/fuentes');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0c0c10, frustumAltura: 8.4, grosorContorno: 1.3 });
base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x0c0c10 });
const beats = sincronizarBeatsConProyecto(construirBeatsLaboratorio(escenas, anclas), manifiesto);
crearTimeline(base, crearHUD({ contenedor }), beats, { fpsPorDefecto: 30, manifiesto, postproceso: 'ninguno' });
