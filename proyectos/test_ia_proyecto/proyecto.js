import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';

const contenedor = document.getElementById('app');

const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xf2ede4,
  frustumAltura: 9.2,
  grosorContorno: 1.35,
});
base.configurarEntorno('maqueta_diorama');

const hud = crearHUD({ contenedor });
const beatsSincronizados = sincronizarBeatsConProyecto(
  [beat01],
  manifiesto
);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
  idProyecto: manifiesto.id,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;