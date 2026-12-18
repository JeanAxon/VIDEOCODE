import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { crearCesped } from '@libreria/cesped.js';
import { beat01 } from './beat_01.js';
import { beat02 } from './beat_02.js';
import { beat03 } from './beat_03.js';

const contenedor = document.getElementById('app');

// 1. Escena base cel-shaded 720x1280
const base = crearEscenaBase({
  contenedor,
  frustumAltura: 9.2,
  grosorContorno: 1.55,
});

// 2. Capa HUD superior + etiquetas 3D
const hud = crearHUD({ contenedor });

// 3. Césped ilustrado con racimos instanciados deterministas
const cesped = crearCesped({
  tamano: 48,
  cantidadBriznas: 320,
  radioDispersion: 12,
  semilla: 2026,
});
base.escena.add(cesped);

// 4. Timeline modular por Beats (3 beats × 3.0 s = 9.0 s totales a 30 fps)
crearTimeline(base, hud, [beat01, beat02, beat03], {
  fpsPorDefecto: 30,
});
