// Orquestador del video "El seguro de vida que cobra tu ex" (seguro_vida_ex_pareja)
// Estilo Cómic Pro Articulado (@libreria/papel2d/index.js + personajeComicArticulado.js) · 20 beats.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import guion from './guion.json';
import { hexNum } from './utileria/escenaComicPro.js';

import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';
import { beat07 } from './beats/beat_07.js';
import { beat08 } from './beats/beat_08.js';
import { beat09 } from './beats/beat_09.js';
import { beat10 } from './beats/beat_10.js';
import { beat11 } from './beats/beat_11.js';
import { beat12 } from './beats/beat_12.js';
import { beat13 } from './beats/beat_13.js';
import { beat14 } from './beats/beat_14.js';
import { beat15 } from './beats/beat_15.js';
import { beat16 } from './beats/beat_16.js';
import { beat17 } from './beats/beat_17.js';
import { beat18 } from './beats/beat_18.js';
import { beat19 } from './beats/beat_19.js';
import { beat20 } from './beats/beat_20.js';

const contenedor = document.getElementById('app');

async function cargarTiemposAudio() {
  if (typeof window !== 'undefined' && window.__VIDEOCODE_AUDIO_TIEMPOS__) {
    return window.__VIDEOCODE_AUDIO_TIEMPOS__;
  }
  try {
    const resp = await fetch('/salida/seguro_vida_ex_pareja/audio_tiempos.json');
    if (resp.ok) return await resp.json();
  } catch {
    // Sin audio aún: el timeline usará duraciones estimadas por beat
  }
  return null;
}

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');

  const base = crearEscenaBase({
    contenedor,
    colorFondo: hexNum('#0B132B'),
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });

  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: hexNum('#0B132B') });

  const beats = [
    beat01, beat02, beat03, beat04, beat05,
    beat06, beat07, beat08, beat09, beat10,
    beat11, beat12, beat13, beat14, beat15,
    beat16, beat17, beat18, beat19, beat20,
  ];

  const titulares = (guion.beats || []).map((b) => b.titularSugerido || '');
  const beatsConTitulares = beats.map((beat) => ({
    ...beat,
    preparar(ctx) {
      ctx.objetos.titulares = titulares;
      if (beat.preparar) beat.preparar.call(this, ctx);
    },
  }));

  const tiemposReales = await cargarTiemposAudio();
  const beatsSincronizados = tiemposReales
    ? sincronizarBeatsConTiempos(beatsConTitulares, tiemposReales, manifiesto)
    : beatsConTitulares;

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: tiemposReales?.fps || manifiesto.fps || 30,
    tiemposAudio: tiemposReales || undefined,
  });

  lineaTiempo.ctx.objetos.titulares = titulares;
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[seguro_vida_ex_pareja] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
