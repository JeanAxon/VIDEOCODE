import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import { escena01 } from './escenas/escena_01.js';
import { escena02 } from './escenas/escena_02.js';
import { escena03 } from './escenas/escena_03.js';
import { escena04 } from './escenas/escena_04.js';
import { escena05 } from './escenas/escena_05.js';
import { escena06 } from './escenas/escena_06.js';
import { escena07 } from './escenas/escena_07.js';
import { escena08 } from './escenas/escena_08.js';
import { escena09 } from './escenas/escena_09.js';
import { escena10 } from './escenas/escena_10.js';
import { escena11 } from './escenas/escena_11.js';

const contenedor = document.getElementById('app');

const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x5d9ce6,
  tipoCamara: 'perspectiva',
  fov: 42,
  grosorContorno: 0,
});

const hud = crearHUD({ contenedor });

const escenas = [
  escena01, escena02, escena03, escena04, escena05, escena06,
  escena07, escena08, escena09, escena10, escena11,
];

const beatsSincronizados = sincronizarBeatsConProyecto(escenas, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
