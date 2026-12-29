// Recorrido de 6 s: del aire sobre el río a la calle del centro, cruzando el puente. Sirve para buscar parpadeos y saltos en movimiento.
import * as THREE from 'three';
import { crearAmbienteCiudad, crearCiudad, crearEstela } from '@libreria/ciudad3d/index.js';
import { crearAcabado } from '../../../.agents/skills/vc-directo/base/web/luz.js';

const DUR = 6, k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.getElementById('app').appendChild(R.domElement);
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 720 / 1280, 0.5, 12000), ciudad = crearCiudad({ semilla: 4 }), amb = crearAmbienteCiudad(escena, R, { acabado: true }), A = crearAcabado(R, 720 * k, 1280 * k); escena.add(ciudad.grupo); amb.hora('atardecer', ciudad);
const V = (l) => new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
const por = V([[-172, 74, 96], [-128, 48, 58], [-88, 24, 18], [-50, 9.5, 2.2], [-8, 7.4, 1.8], [36, 6.4, 1.8], [78, 4.6, 1.8]]), mira = V([[10, 22, -4], [30, 20, -2], [60, 18, 0], [100, 17, 0], [150, 17, 0], [200, 18, 0], [250, 18, 0]]);
const suave = (x) => x * x * (3 - 2 * x), avance = (t) => { const x = Math.min(1, Math.max(0, t / DUR)); return 0.35 * x + 0.65 * suave(x); };
ciudad.toma(Array.from({ length: 13 }, (_, i) => por.getPointAt(i / 12)));
const dibujar = async (t) => {
  const a = avance(t); cam.position.copy(por.getPointAt(a)); cam.lookAt(mira.getPoint(a)); amb.seguir(cam, { alcance: 190, t }); ciudad.ver(cam, amb.sol).actualizar(t);
  await A.dibujar(escena, cam, { sol: amb.sol, hemi: amb.hemi, lugar: { clave: 'recorrido', centro: [135, 8, 30], soloLugar: () => () => {} }, radio: 1.6, contactoK: 1, separa: 1.2, rebote: 0.5, desde: 1e6 });
};
window.__TIMELINE_INFO__ = { idProyecto: '_pruebas/ciudad_3d', fpsPorDefecto: 30, duracionTotal: DUR, beats: [{ id: 'beat_01', inicio: 0, fin: DUR, duracion: DUR }] };
const estela = crearEstela(R, cam);
window.__RECORRIDO__ = { R, dibujar, estela }; // para las comprobaciones
window.irAFrame = (f, fps) => estela.dibujar(f / fps, fps, dibujar);
// Todas las manzanas del recorrido se construyen antes de empezar: ningún fotograma espera.
for (let i = 0; i <= 12; i += 1) await dibujar((i / 12) * DUR);
await dibujar(0);
window.__VIDEOCODE_LISTO__ = true;
