import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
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

await precargarFuentes();

const contenedor = document.getElementById('app');

// Cámara telefoto limpia (fov: 18) para estética arquitectónica en corte transversal sin distorsión
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x5596cf,
  tipoCamara: 'perspectiva',
  fov: 18,
  grosorContorno: 0,
});

// Renderizado PBR de estudio con tone mapping cinematográfico + sombras suaves
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 0.78;
base.renderizador.shadowMap.enabled = true;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;

// IBL de estudio (RoomEnvironment via PMREM) calibrado para reflejos sin lavar sombras
const pmrem = new THREE.PMREMGenerator(base.renderizador);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
base.escena.environment = envTex;
base.escena.environmentIntensity = 0.28;
pmrem.dispose();

// Iluminación de 3 puntos con contraste rico estilo Un Dato
if (base.luzSol) {
  base.luzSol.position.set(8, 15, 11);
  base.luzSol.intensity = 1.38;
  base.luzSol.color.setHex(0xfff4e0);
  base.luzSol.castShadow = true;
  base.luzSol.shadow.mapSize.set(2048, 2048);
  base.luzSol.shadow.bias = -0.0004;
  base.luzSol.shadow.normalBias = 0.02;
}
if (base.luzHemi) {
  base.luzHemi.color.setHex(0x9ecff5);
  base.luzHemi.groundColor.setHex(0x4a311e);
  base.luzHemi.intensity = 0.42;
}

const luzContraluz = new THREE.DirectionalLight(0xbae6fd, 0.25);
luzContraluz.position.set(-9, 8, 5);
base.escena.add(luzContraluz);

const hud = crearHUD({ contenedor });

const beats = [
  beat01, beat02, beat03, beat04, beat05, beat06,
  beat07, beat08, beat09, beat10, beat11, beat12,
  beat13, beat14, beat15, beat16,
];

const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
  idProyecto: manifiesto.id,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
