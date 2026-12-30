// Muestra técnica: personajes, lugares y cosas de la biblioteca pedidos por su nombre, con el director de Flash 2D.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { precargarFuentes, construirBeatsLaboratorio } from '@libreria/laboratorio2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';
const contenedor = document.getElementById('app');
(async () => {
  await precargarFuentes('/libreria/fuentes');
  const base = crearEscenaBase({ contenedor, colorFondo: 0x0c0c10, frustumAltura: 8.4, grosorContorno: 1.3 }), hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x0c0c10 });
  crearTimeline(base, hud, construirBeatsLaboratorio(escenas, ANCLAS), { idProyecto: manifiesto.id, fpsPorDefecto: 30, manifiesto, postproceso: 'ninguno' });
})().catch((e) => { console.error(e); window.__VIDEOCODE_ERROR_INICIO__ = String(e.message || e); });
