// Orquestador de Laboratorio 2D: escenas.json es la partitura y utileria/planos.js dibuja los planos con el personaje.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { construirBeatsPersonajes } from '@libreria/personajes2d/escenas.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';
import { PLANOS } from './utileria/planos.js';
import { PLANOS_06_10 } from './utileria/planos_06_10.js';
import { PLANOS_11_15 } from './utileria/planos_11_15.js';
import tiemposAudio from '../../salida/cristiano_otras_decisiones/audio_tiempos.json';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');
  const base = crearEscenaBase({ contenedor, colorFondo: 0x0c0c10, frustumAltura: 8.4, grosorContorno: 1.3 });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x0c0c10 });
  // Decisión del dueño (beat 04): el nombre del presidente se oye, pero no se escribe; el subtítulo pone puntos suspensivos.
  const callado = { Florentino: '…', 'Pérez': '' };
  const anclas = { ...ANCLAS, beat_04: { ...ANCLAS.beat_04, palabras: ANCLAS.beat_04.palabras.map((p) => ({ ...p, txt: callado[p.txt] ?? p.txt })) } };
  const beats = construirBeatsPersonajes(escenas, anclas, { ...PLANOS, ...PLANOS_06_10, ...PLANOS_11_15 });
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
