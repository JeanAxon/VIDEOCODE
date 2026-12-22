// Orquestador Papel 2D Cinético enriquecido para `_pruebas/demo_escenas_vivas`.
// 5 beats vectoriales ultra-estables (sin marionetas ni teléfonos/mockups) con temas mixtos,
// `cine16mm`, tipografía editorial mixta, subtítulos S2/S3, tarjetas Liquid Glass y 21 SFX motivados.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes, construirBeatsDeclarativos } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';
import tiemposAudio from '../../../salida/_pruebas/demo_escenas_vivas/audio_tiempos.json';
import { crearBeat01 } from './beats/beat_01.js';
import { crearBeat02 } from './beats/beat_02.js';
import { crearBeat03 } from './beats/beat_03.js';
import { crearBeat04 } from './beats/beat_04.js';
import { crearBeat05 } from './beats/beat_05.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0x071022,
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x071022 });

  const beats = construirBeatsDeclarativos(escenas, ANCLAS, {
    modulosCustom: {
      beat_01: crearBeat01,
      beat_02: crearBeat02,
      beat_03: crearBeat03,
      beat_04: crearBeat04,
      beat_05: crearBeat05,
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
  console.error('[demo_escenas_vivas] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
