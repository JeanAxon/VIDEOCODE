// Orquestador principal de gusanos_transparentes_ojo (Estudio 3D + POV).
// Tandas 1–3 activas: beat_01..beat_12 con cámara continua y empalmes exactos entre beats.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import { cargarLetra } from './utileria/capaPOV.js';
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

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x0e1c2f,
  tipoCamara: 'perspectiva',
  fov: 40,
  grosorContorno: 0,
});

const r = base.renderizador || base.renderer;
if (r) {
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.08;
}

const beats = [
  beat01, beat02, beat03, beat04,
  beat05, beat06, beat07, beat08,
  beat09, beat10, beat11, beat12,
];
const linea = crearTimeline(
  base,
  crearHUD({ contenedor }),
  sincronizarBeatsConProyecto(beats, manifiesto),
  { idProyecto: manifiesto.id, fpsPorDefecto: manifiesto.fps || 30 },
);
window.__VIDEOCODE_CTX__ = linea?.ctx;
