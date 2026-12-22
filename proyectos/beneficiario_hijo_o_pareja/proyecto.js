// Orquestador declarativo Modo Fábrica (`escenas/1`) para `beneficiario_hijo_o_pareja`.
// 0 archivos en `beats/` y 0 utilería custom: solo `escenas.json` + `anclasPalabras.js`.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes, construirBeatsDeclarativos } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';
import tiemposAudio from '../../salida/beneficiario_hijo_o_pareja/audio_tiempos.json';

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

  const beats = construirBeatsDeclarativos(escenas, ANCLAS);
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
  console.error('[beneficiario_hijo_o_pareja] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
