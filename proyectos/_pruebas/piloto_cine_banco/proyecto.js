// Orquestador del piloto cinematográfico multi-plano `_pruebas/piloto_cine_banco`.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0x161a26,
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x161a26 });

  const tiemposReales = typeof window !== 'undefined' ? window.__VIDEOCODE_AUDIO_TIEMPOS__ : null;
  const lineaTiempo = crearTimeline(base, hud, [beat01], {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
    tiemposAudio: tiemposReales,
    manifiesto,
  });

  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[piloto_cine_banco] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
