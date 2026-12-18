// proyecto.js — democracia_parche_a_parche (Estilo «Colcha de Parches», 720×1280, 30 fps, español).
// Determinista: sin Math.random / Date.now / performance.now. Carga `precargarFuentes`.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';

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

const base = crearEscenaBase({
  contenedor,
  ancho: 720,
  alto: 1280,
  colorFondo: 0xf8efdd,
});

const hud = crearHUD({ contenedor, ancho: 720, alto: 1280 });

const beats = [
  beat01, beat02, beat03, beat04, beat05,
  beat06, beat07, beat08, beat09, beat10,
  beat11, beat12, beat13, beat14, beat15,
  beat16, beat17, beat18, beat19, beat20,
];

async function iniciar() {
  await precargarFuentes();

  crearTimeline(base, hud, beats, {
    fpsPorDefecto: 30,
    idProyecto: 'democracia_parche_a_parche',
    cargarTiemposAudio: true,
    urlAudioMezcla: '/salida/democracia_parche_a_parche/mezcla.wav',
  });
}

iniciar();
