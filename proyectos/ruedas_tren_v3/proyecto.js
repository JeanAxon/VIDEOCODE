import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';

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
import { beat22 } from './beats/beat_22.js';
import { beat23 } from './beats/beat_23.js';
import { beat24 } from './beats/beat_24.js';

const contenedor = document.getElementById('app');

// Escena 3D cel-shaded 720x1280 con cámara perspectiva cinematográfica y DoF sutil
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xb8d4e3,
  tipoCamara: 'perspectiva',
  fov: 34,
  grosorContorno: 1.4,
  desenfoqueOptico: {
    activo: true,
    autoFoco: true,
    zonaNitida: 3.2,
    rangoDesenfoque: 14.0,
    radioMaxPx: 4.0,
  },
});

const hud = crearHUD({ contenedor });

const beats = [
  beat01, beat02, beat03, beat04, beat05, beat06,
  beat07, beat08, beat09, beat10, beat11, beat12,
  beat13, beat14, beat15, beat16, beat17, beat18,
  beat19, beat20, beat21, beat22, beat23, beat24,
];

const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  idProyecto: manifiesto.id,
  fpsPorDefecto: manifiesto.fps || 30,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
