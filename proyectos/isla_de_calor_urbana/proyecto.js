// Orquestador declarativo Modo Fábrica (`escenas/1`) para `isla_de_calor_urbana`.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes, construirBeatsDeclarativos } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';

await precargarFuentes();

const contenedor = document.getElementById('app');

const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xfbf6ee,
  frustumAltura: 8.4,
  grosorContorno: 1.3,
});

const hud = crearHUD({ contenedor });

const beats = construirBeatsDeclarativos(escenas, ANCLAS);
const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
  idProyecto: manifiesto.id,
  manifiesto,
  tema: escenas.tema,
  postproceso: escenas.postproceso,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
