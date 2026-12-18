import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearMaterialToon } from '@motor/materiales.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';

const contenedor = document.getElementById('app');

const COLOR_SUELO = 0xf3f0e9;

// Escena base cel-shaded 720x1280, 30 fps, con alto contraste para madera y tinta.
const base = crearEscenaBase({
  contenedor,
  colorFondo: COLOR_SUELO,
  frustumAltura: 9.4,
  grosorContorno: 1.6,
});

base.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });

const hud = crearHUD({ contenedor });

// Suelo plano claro mate sin ruido de contornos.
const suelo = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  crearMaterialToon(COLOR_SUELO)
);
suelo.rotation.x = -Math.PI / 2;
suelo.position.y = -0.02;
suelo.receiveShadow = true;
base.escena.add(suelo);

// 4 beats ágiles: 3.0 + 3.2 + 3.0 + 3.2 = 12.4 s a 30 fps.
crearTimeline(base, hud, [beat01, beat02, beat03, beat04], {
  fpsPorDefecto: 30,
});
