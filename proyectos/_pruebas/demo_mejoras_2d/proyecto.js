import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import { beat01, beat02, beat03, beat04 } from './beats/escenas.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  await precargarFuentes('/libreria/fuentes');
  const base = crearEscenaBase({ contenedor, colorFondo: 0x161a26, frustumAltura: 8.4, grosorContorno: 1.3 });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x161a26 });

  const lineaTiempo = crearTimeline(base, hud, [beat01, beat02, beat03, beat04], {
    idProyecto: manifiesto.id,
    fpsPorDefecto: 30,
    manifiesto,
  });
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[demo_mejoras_2d]', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
