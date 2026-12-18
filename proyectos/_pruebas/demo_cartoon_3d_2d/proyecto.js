// Orquestador de la demo híbrida 3D + 2D (estilo cartoon).
// Sigue exactamente el patrón de proyectos/_pruebas/armado_mesa/proyecto.js
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';

const contenedor = document.getElementById('app');

// Escena base cel-shaded 720x1280, 30 fps.
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x91aac0,
  frustumAltura: 8.4,
  grosorContorno: 1.3,
});

base.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });

const hud = crearHUD({ contenedor });

// 3 beats ágiles: 4.0 + 4.0 + 4.0 = 12.0 s a 30 fps.
crearTimeline(base, hud, [beat01, beat02, beat03], {
  fpsPorDefecto: 30,
});
