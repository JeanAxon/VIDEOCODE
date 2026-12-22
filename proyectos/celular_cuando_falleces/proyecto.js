// Orquestador Modo Fábrica (`escenas/1`) + 2 beats ★ estrella (`custom`, pantalla de bloqueo real)
// para `celular_cuando_falleces`. Resto declarativo en `escenas.json` + `anclasPalabras.js`.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes, construirBeatsDeclarativos } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import tiemposAudio from '../../salida/celular_cuando_falleces/audio_tiempos.json';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0xfbf6ee,
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0xfbf6ee });

  const beats = construirBeatsDeclarativos(escenas, ANCLAS, {
    modulosCustom: {
      beat_01: beat01,
      beat_02: beat02,
    },
  });
  const tiemposReales =
    (typeof window !== 'undefined' && window.__VIDEOCODE_AUDIO_TIEMPOS__) || tiemposAudio;
  const beatsSincronizados = sincronizarBeatsConTiempos(beats, tiemposReales, manifiesto);

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: tiemposReales?.fps || manifiesto.fps || 30,
    tiemposAudio: tiemposReales,
    manifiesto,
    tema: escenas.tema,
    postproceso: escenas.postproceso,
  });

  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[celular_cuando_falleces] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
