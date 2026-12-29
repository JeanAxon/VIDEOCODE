// Muestra 3D de la casa típica de EE. UU. modular: armada, framing de madera, despiece (explosión) y trasera.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearCasaUSA, crearEntornoSuburbioUSA } from '@libreria/piezas3d/casa_usa.js';
import { crearLuces } from '@libreria/piezas3d/luces.js';
import { paso } from '@libreria/piezas3d/malla.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const canvas = document.getElementById('lienzo3d');
const W = 1080;
const H = 1350;

const base = crearEscenaBase({ contenedor, colorFondo: 0xa4c8e8 });

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const escena = new THREE.Scene();
escena.background = new THREE.Color('#a4c8e8');
escena.fog = new THREE.Fog('#c8ddf0', 32, 75);

const cam = new THREE.PerspectiveCamera(34, W / H, 0.2, 120);
const luces = crearLuces(escena);
luces.poner('sol');

// Luz de relleno cálida suave para leer detalles bajo el alero y el porche
const hemi = new THREE.HemisphereLight('#d6ebff', '#6d7a58', 0.55);
escena.add(hemi);

const sol = new THREE.DirectionalLight('#fff2da', 1.45);
sol.position.set(16, 22, 18);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.camera.near = 2;
sol.shadow.camera.far = 65;
const d = 14;
sol.shadow.camera.left = -d;
sol.shadow.camera.right = d;
sol.shadow.camera.top = d;
sol.shadow.camera.bottom = -d;
sol.shadow.bias = -0.0005;
escena.add(sol);

const casa = crearCasaUSA({
  colorSiding: '#d7e0e8',
  colorTecho: '#2f3640',
  colorPuerta: '#a62c2b',
  colorShutter: '#243a4d',
});
escena.add(casa.grupo);

const entorno = crearEntornoSuburbioUSA({
  mostrarVecinos: true,
  mostrarCerca: true,
  mostrarCielo: true,
});
escena.add(entorno);

function actualizarEscena(t) {
  // Línea de tiempo clara de 12 s para inspeccionar todos los estados:
  // 0..2.5s -> armada 3/4 frontal CON entorno suburbano completo
  // 2.5..5.5s -> despiece explosionado (modo maqueta limpia)
  // 5.5..8.5s -> solo esqueleto estructural de madera (framing)
  // 8.5..12s -> armada vista desde el lado opuesto CON entorno suburbano
  if (t < 2.5) {
    entorno.visible = true;
    casa.armar(1);
    const a = 0.56 + t * 0.08;
    cam.position.set(Math.sin(a) * 28.5, 9.6, Math.cos(a) * 28.5);
    cam.lookAt(0.0, 2.8, 0.4);
  } else if (t < 5.5) {
    entorno.visible = false;
    const k = paso(t, 2.6, 4.1);
    casa.explorar(k * 0.90);
    const a = 0.62 + (t - 2.5) * 0.06;
    cam.position.set(Math.sin(a) * 33.0, 14.5, Math.cos(a) * 33.0);
    cam.lookAt(0.4, 5.4, 0.2);
  } else if (t < 8.5) {
    entorno.visible = false;
    casa.solo(['terreno', 'cimentacion', 'estructura_pb', 'piso_pb', 'entrepiso', 'estructura_pa'], { explosion: 0 });
    const a = -0.58 + (t - 5.5) * 0.14;
    cam.position.set(Math.sin(a) * 22.0, 8.6, Math.cos(a) * 22.0);
    cam.lookAt(-1.0, 2.9, 0.0);
  } else {
    entorno.visible = true;
    const k = paso(t, 8.6, 11.4);
    casa.armar(k);
    // Cámara en el corredor de la calle (entre la casa y las vecinas de enfrente)
    cam.position.set(-14.5 + (t - 8.5) * 0.6, 6.2, 16.2);
    cam.lookAt(0.4, 2.8, 0.4);
  }
  renderer.render(escena, cam);
}

const beat = {
  id: 'beat_01',
  duracion: 12,
  actualizar(_ctx, t) {
    actualizarEscena(t);
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat], manifiesto), {
  idProyecto: manifiesto.id,
  fpsPorDefecto: 30,
});
