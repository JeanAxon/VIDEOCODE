import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';

const contenedor = document.getElementById('app');

// 1. Escena base cel-shaded 720x1280
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xeae5dd,
  frustumAltura: 9.0,
  grosorContorno: 1.45,
});

// 2. Capa HUD superior + etiquetas 3D
const hud = crearHUD({ contenedor });

// 3. Timeline modular por Beats (6 beats × 4.0 s = 24.0 s totales a 30 fps)
crearTimeline(base, hud, [beat01, beat02, beat03, beat04, beat05, beat06], {
  fpsPorDefecto: 30,
});
