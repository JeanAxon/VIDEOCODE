// Muestra «Cuadro partido»: dos bandos, dos tintas y una línea que se mueve. Las tomas están en utileria/planos.js.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { construirBeatsPersonajes } from '@libreria/personajes2d/escenas.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import anclas from './anclas.json';
import { PLANOS } from './utileria/planos.js';

const contenedor = document.getElementById('app');
await precargarFuentes('/libreria/fuentes');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0c0c10, frustumAltura: 8.4, grosorContorno: 1.3 });
base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x0c0c10 });
const beats = sincronizarBeatsConProyecto(construirBeatsPersonajes(escenas, anclas, PLANOS), manifiesto);
crearTimeline(base, crearHUD({ contenedor }), beats, { fpsPorDefecto: 30, manifiesto, postproceso: 'ninguno' });
