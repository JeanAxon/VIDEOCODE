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

const contenedor = document.getElementById('app');

// 1. Escena base cel-shaded 720x1280 en Modo A pastel brillante (brillo > 0.55, contraste <= 0.25)
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xdee7d4,
  frustumAltura: 10.0,
  grosorContorno: 1.4,
});

// 2. HUD superior + etiquetas 3D en zona segura
const hud = crearHUD({ contenedor });

// 3. Línea de tiempo determinista sincronizada con audio_tiempos.json (respaldo proyecto.json)
const beats = [
  beat01,
  beat02,
  beat03,
  beat04,
  beat05,
  beat06,
  beat07,
  beat08,
  beat09,
];

const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
  idProyecto: manifiesto.id,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
