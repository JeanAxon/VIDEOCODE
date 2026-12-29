// Muestra de los vehículos de la librería: dos tomas por fotograma (arriba y abajo). Vistas con nombre para `npm run fotos -- --fotos="v:sedan"`.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearCarro } from '@libreria/piezas3d/carro.js';
import { crearAvion } from '@libreria/piezas3d/avion.js';
import { crearHelicoptero } from '@libreria/piezas3d/helicoptero.js';
import manifiesto from './proyecto.json';

const W = 720; const H = 1280; const contenedor = document.getElementById('app'); const canvas = document.getElementById('lienzo3d');
const base = crearEscenaBase({ contenedor, colorFondo: 0xb9cbd8 });
const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(window.devicePixelRatio || 1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.autoClear = false;
const escena = new THREE.Scene(); escena.background = new THREE.Color('#b9cbd8');
const suelo = new THREE.Mesh(new THREE.CircleGeometry(400, 64), new THREE.MeshStandardMaterial({ color: '#8d9298', roughness: 0.95 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo); escena.fog = new THREE.Fog('#b9cbd8', 60, 330);
const hemi = new THREE.HemisphereLight('#dcebff', '#6f6a62', 0.9); const sol = new THREE.DirectionalLight('#fff1d8', 2.6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; escena.add(hemi, sol, sol.target);

const hechos = {}; const FABRICA = {
  sedan: () => crearCarro({ tipo: 'sedan' }), suv: () => crearCarro({ tipo: 'suv' }), deportivo: () => crearCarro({ tipo: 'deportivo' }),
  comercial: () => crearAvion({ tipo: 'comercial', nombre: 'NUBE' }), privado: () => crearAvion({ tipo: 'privado' }), helicoptero: () => crearHelicoptero(),
};
const traer = (n) => { if (!hechos[n]) { const t = performance.now(); hechos[n] = FABRICA[n](); hechos[n].ms = Math.round(performance.now() - t); escena.add(hechos[n].grupo); } return hechos[n]; };
const cam = new THREE.PerspectiveCamera(28, W / (H / 2), 0.1, 900);
/** toma: [azimut°, elevación°, distancia, [x, y, z] mirado, campo] */
const AMBIENTE = { dia: ['#b9cbd8', '#fff1d8', 2.6, 0.9, '#8d9298'], atardecer: ['#d99a6c', '#ffb36b', 2.2, 0.5, '#7d706a'], noche: ['#0b1020', '#9fb6ff', 0.35, 0.14, '#3a3d44'] };
const VISTAS = {
  noche: { v: 'deportivo', luz: 'noche', pose: { faros: 1, frenos: 1, direccion: 0.35 }, tomas: [[28, 9, 9.2, [0, 0.52, 0]], [150, 10, 9.2, [0, 0.52, 0]]] }, tarde: { v: 'suv', luz: 'atardecer', pose: { faros: 0.6 }, tomas: [[34, 10, 9.6, [0, 0.75, 0]], [215, 9, 9.6, [0, 0.75, 0]]] },
  sedan: { v: 'sedan', tomas: [[32, 13, 9.6, [0, 0.62, 0]], [90, 3, 11.0, [0, 0.72, 0]]] }, sedan_atras: { v: 'sedan', pose: { frenos: 1 }, tomas: [[148, 14, 9.6, [0, 0.62, 0]], [180, 6, 7.2, [0, 0.7, 0]]] }, sedan_frente: { v: 'sedan', pose: { faros: 1 }, tomas: [[0, 6, 7.2, [0, 0.7, 0]], [28, 8, 4.4, [1.9, 0.6, 0.4]]] }, sedan_abierto: { v: 'sedan', pose: { puertas: 1, puertasAtras: 0.8, cofre: 1, direccion: 0.45 }, tomas: [[42, 22, 10.5, [0, 0.75, 0]], [95, 12, 6.5, [0, 0.8, 0.5]]] },
  suv: { v: 'suv', tomas: [[32, 13, 9.8, [0, 0.78, 0]], [90, 3, 11.0, [0, 0.85, 0]]] }, suv_atras: { v: 'suv', tomas: [[146, 14, 9.8, [0, 0.78, 0]], [0, 6, 7.4, [0, 0.8, 0]]] },
  deportivo: { v: 'deportivo', tomas: [[32, 11, 9.2, [0, 0.52, 0]], [90, 3, 10.6, [0, 0.6, 0]]] }, deportivo_atras: { v: 'deportivo', tomas: [[146, 13, 9.2, [0, 0.52, 0]], [30, 9, 4.0, [1.6, 0.5, 0.5]]] }, rueda: { v: 'deportivo', tomas: [[75, 5, 2.3, [1.33, 0.4, 0.8]], [60, 30, 5, [0.3, 0.8, 0.2]]] },
  comercial: { v: 'comercial', tomas: [[38, 10, 82, [0, 4, 0]], [90, 2, 88, [0, 5, 0]]] }, comercial_cerca: { v: 'comercial', tomas: [[30, 4, 26, [13.5, 3.2, 0]], [22, 3, 17, [5.6, 1.6, 5.75]]] }, comercial_aire: { v: 'comercial', y: 40, pose: { tren: 0, luces: 1, velocidad: 0.7, giro: 0.4 }, tomas: [[150, 16, 84, [0, 43.6, 0]], [40, 62, 84, [0, 43.6, 0]]] }, comercial_ala: { v: 'comercial', pose: { flaps: 1, timon: 0.6 }, tomas: [[152, 24, 34, [-3, 3, 7]], [100, 6, 13, [-1, 1.8, 3.4]]] },
  privado: { v: 'privado', tomas: [[36, 10, 34, [0, 1.8, 0]], [90, 3, 35, [0, 2, 0]]] }, privado_atras: { v: 'privado', tomas: [[146, 15, 34, [0, 1.8, 0]], [32, 6, 13, [4.5, 1.6, 0]]] },
  helicoptero: { v: 'helicoptero', tomas: [[34, 9, 26, [-1.4, 1.75, 0]], [90, 3, 25, [-2, 1.9, 0]]] }, helicoptero_cerca: { v: 'helicoptero', tomas: [[36, 7, 11, [0.9, 1.4, 0]], [150, 10, 12, [-5.6, 2.1, 0]]] }, helicoptero_vuelo: { v: 'helicoptero', y: 14, pose: { velocidad: 1, rotor: 0.5, luces: 1, enTierra: false }, tomas: [[42, 20, 26, [-1.4, 15.8, 0]], [50, 24, 8, [0, 16.6, 0]]] },
  despiece_sedan: { v: 'sedan', explota: 1, tomas: [[38, 18, 12.5, [0, 0.9, 0]], [140, 24, 13, [0, 0.9, 0]]] }, despiece_aire: { v: 'helicoptero', explota: 1, tomas: [[42, 14, 32, [-1.6, 2, 0]], [90, 4, 30, [-2, 2.2, 0]]] }, despiece_avion: { v: 'comercial', explota: 1, y: 6, tomas: [[42, 26, 104, [0, 9, 0]], [90, 4, 100, [0, 10, 0]]] },
};
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i + 0.5 }]));
window.__PESO__ = () => Object.fromEntries(Object.entries(hechos).map(([n, h]) => [n, { ...h.peso, ms: h.ms }]));

function actualizarEscena(t) {
  const V = VISTAS[nombres[Math.min(nombres.length - 1, Math.floor(t))]]; const x = traer(V.v); for (const h of Object.values(hechos)) h.grupo.visible = h === x; x.explotar(0); x.poner(V.pose || {}); if (V.explota) x.explotar(V.explota); x.grupo.position.y = V.y || 0; const [cielo, cs, is, ih, piso] = AMBIENTE[V.luz || 'dia']; if (x.luz !== (V.luz || 'dia')) { x.luz = V.luz || 'dia'; x.cambiarEntorno(x.luz); } escena.background.set(cielo); escena.fog.color.set(cielo); sol.color.set(cs); sol.intensity = is; hemi.intensity = ih; suelo.material.color.set(piso);
  const D = V.tomas[0][2] * 0.42; const c = V.tomas[0][3]; sol.position.set(c[0] + D * 1.0, c[1] + D * 2.2, c[2] + D * 1.5); sol.target.position.set(...c); Object.assign(sol.shadow.camera, { left: -D, right: D, top: D, bottom: -D, near: 0.1, far: D * 6 }); sol.shadow.camera.updateProjectionMatrix(); sol.shadow.normalBias = D * 0.004;
  r.setScissorTest(true); for (const [i, [az, el, d0, m, fov]] of V.tomas.entries()) { const y = i ? 0 : H / 2; const d = d0 * 0.86; const a = (az * Math.PI) / 180; const e = (el * Math.PI) / 180; cam.fov = fov || 28; cam.near = d / 60; cam.far = d * 40; cam.updateProjectionMatrix(); cam.position.set(m[0] + Math.cos(a) * Math.cos(e) * d, m[1] + Math.sin(e) * d, m[2] + Math.sin(a) * Math.cos(e) * d); cam.lookAt(...m); r.setViewport(0, y, W, H / 2); r.setScissor(0, y, W, H / 2); r.clear(); r.render(escena, cam); }
}
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([{ id: 'beat_01', duracion: 40, actualizar(_c, t) { actualizarEscena(t); } }], manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: 30 });
