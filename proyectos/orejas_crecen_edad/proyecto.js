// Banco de las dos primeras piezas: cada medio segundo de los beats 01 y 02 enseña una vista quieta. Aquí no hay animación ni rótulos.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { crearJulian, Z0 } from './utileria/julian.js';
import { luces, pared, espejo, CLAVE, CLAVE_DEDOS } from './utileria/lugar.js';
import guion from './guion.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xb9c4bb, tipoCamara: 'perspectiva', fov: 26, grosorContorno: 0 });
const { renderizador: R, escena } = base; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.95; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } else if (o.isMesh) o.visible = false; });
escena.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.34;
const mundo = new THREE.Group(); escena.add(mundo); const clave = luces(mundo); const julian = await crearJulian(); const cristal = espejo(); mundo.add(julian, pared(), cristal);

const ver = (c, pos, obj, fov) => { c.position.set(...pos); c.fov = fov; c.near = 1; c.far = 500; c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true); };
const cara = (gesto, lado = 1) => (c) => { julian.pon({ gesto }); ver(c, [-62, 2.5, 27 * lado], [-3.2, -2.2, 0], 27); };
const VISTAS = {
  oreja_dedos: (c) => { julian.pon({ conMano: true }); clave.position.set(...CLAVE_DEDOS); ver(c, [0, 1.0, 46], [-0.8, -2.5, Z0], 23); },
  oreja_oido: (c) => { julian.pon({}); ver(c, [5, 0.5, 40], [0.35, -0.2, Z0], 14.5); },
  cara_sorpresa: cara('sorpresa'), cara_triunfo: cara('triunfo'), cara_susto: cara('susto'), cara_risa: cara('risa'),
  espejo_entero: (c) => { julian.pon({ gesto: { parpado: 0.13, ceja: 0.85, mandibula: 0.07, labios: 0.2, redonda: 0.4, mira: [-0.1, 0] }, conMano: true }); cristal.visible = true; ver(c, [30, 5, 37], [-21.2, -2.2, 0.6], 52); const P = new THREE.Vector3(-34.5, 0.5, 3.2); cristal.position.copy(P); const n = c.position.clone().sub(P).normalize().add(new THREE.Vector3(-7, -0.9, 2.2).sub(P).normalize()).normalize(); cristal.lookAt(P.clone().add(n)); },
  cara_reposo: cara('reposo'), perfil: (c) => { julian.pon({}); ver(c, [-14, 1, 80], [-1, -2, 0], 24); }, pulgar: (c) => { julian.pon({ conMano: true }); ver(c, [30, 0, 38], [0.4, -3.6, Z0], 13); }, oreja_veinte: (c) => { julian.pon({ edad: 0 }); ver(c, [5, 0.5, 40], [0.35, -0.2, Z0], 14.5); },
};
const ORDEN = Object.keys(VISTAS); window.__medida = (edad) => { julian.pon({ edad }); return julian.medidaOreja(); };
const dibuja = (desde) => ({ camara }, t) => { cristal.visible = false; clave.position.set(...CLAVE); VISTAS[ORDEN[Math.min(ORDEN.length - 1, desde + Math.floor(t / 0.5 + 0.02))]](camara); };
const beats = guion.beats.map((b, i) => ({ id: b.id, duracion: 4, actualizar: dibuja(i === 1 ? 6 : 0) }));
crearTimeline(base, crearHUD({ contenedor }), beats, { fpsPorDefecto: 30 });
