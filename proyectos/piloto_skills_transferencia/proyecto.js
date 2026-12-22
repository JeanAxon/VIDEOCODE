import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import { crearEntornoCieloIBL } from './utileria/texturasPBR.js';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';

const contenedor = document.getElementById('app');

const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xc8dff2,
  tipoCamara: 'perspectiva',
  fov: 44,
  grosorContorno: 0,
});

// Configurar renderizador PBR + sombras suaves + IBL de cielo (video-3d-procedural-remotion)
const renderizador = base.renderizador || base.renderer;
if (renderizador) {
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  renderizador.toneMapping = THREE.ACESFilmicToneMapping;
  renderizador.toneMappingExposure = 1.08;
  base.escena.environment = crearEntornoCieloIBL(renderizador);
}

const hud = crearHUD({ contenedor });

const beats = [beat01, beat02, beat03, beat04];
const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
