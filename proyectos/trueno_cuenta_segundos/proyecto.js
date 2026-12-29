// Orquestador: Laboratorio 2D con los planos de personajes de utileria/planos.js encima.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { construirBeatsPersonajes } from '@libreria/personajes2d/escenas.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { PLANOS } from './utileria/planos.js';
import tiemposAudio from '../../salida/trueno_cuenta_segundos/audio_tiempos.json';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');
  const base = crearEscenaBase({ contenedor, colorFondo: 0x0c0c10, frustumAltura: 8.4, grosorContorno: 1.3 });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x0c0c10 });
  const beats = construirBeatsPersonajes(escenas, ANCLAS, PLANOS);
  const tiemposReales = (typeof window !== 'undefined' && window.__VIDEOCODE_AUDIO_TIEMPOS__) || tiemposAudio;
  const beatsSincronizados = sincronizarBeatsConTiempos(beats, tiemposReales, manifiesto);
  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: tiemposReales?.fps || manifiesto.fps || 30,
    tiemposAudio: tiemposReales,
    manifiesto,
    postproceso: 'ninguno',
  });
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[personajes2d] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
