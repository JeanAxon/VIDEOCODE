// Orquestador del short "Qué pasa si sacas dinero del cajero con la tarjeta de tu familiar fallecido".
// Estilo Papel 2D Cinético (@libreria/papel2d/index.js) · 21 beats · fuente única: audio_tiempos.json.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import guion from './guion.json';
import tiemposAudio from '../../salida/cajero_familiar_fallecido/audio_tiempos.json';
import { C_CAJERO, hexNum } from './utileria/escenaCajero.js';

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
import { beat21 } from './beats/beat_21.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');

  await precargarFuentes('/libreria/fuentes');

  const base = crearEscenaBase({
    contenedor,
    colorFondo: hexNum(C_CAJERO.crema),
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });

  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: hexNum(C_CAJERO.crema) });

  const beats = [
    beat01, beat02, beat03, beat04, beat05, beat06, beat07,
    beat08, beat09, beat10, beat11, beat12, beat13, beat14,
    beat15, beat16, beat17, beat18, beat19, beat20, beat21,
  ];

  const titulares = (guion.beats || []).map((b) => b.titularSugerido || '');
  const beatsConTitulares = beats.map((beat) => ({
    ...beat,
    preparar(ctx) {
      ctx.objetos.titulares = titulares;
      if (beat.preparar) beat.preparar.call(this, ctx);
    },
  }));

  const tiemposReales =
    (typeof window !== 'undefined' && window.__VIDEOCODE_AUDIO_TIEMPOS__) || tiemposAudio;
  const beatsSincronizados = sincronizarBeatsConTiempos(
    beatsConTitulares,
    tiemposReales,
    manifiesto
  );

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: tiemposReales?.fps || manifiesto.fps || 30,
    tiemposAudio: tiemposReales,
  });

  lineaTiempo.ctx.objetos.titulares = titulares;
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[cajero_familiar_fallecido] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
