// Banco de la retroexcavadora: dos tomas por foto. npm run fotos -- --proyecto=_pruebas/retroexcavadora_3d --pagina=banco --fotos="v:reposo,v:cava2"
import * as THREE from 'three';
import { crearRetroexcavadora } from '@libreria/piezas3d/retroexcavadora.js';
import { crearExcavacion } from '@libreria/piezas3d/excavacion.js';
import { conducir, operarBrazo } from '@libreria/piezas3d/montar.js';
import { crearPersona } from '@libreria/piezas3d/persona.js';

const W = 720; const H = 1280; const canvas = document.createElement('canvas'); document.getElementById('app').appendChild(canvas);
const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(window.devicePixelRatio || 1); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false;
const escena = new THREE.Scene(); escena.background = new THREE.Color('#b9cbd8'); escena.fog = new THREE.Fog('#b9cbd8', 30, 90);
const hemi = new THREE.HemisphereLight('#dcebff', '#6f6a62', 0.95); const sol = new THREE.DirectionalLight('#fff1d8', 2.6); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.bias = -0.0004; escena.add(hemi, sol, sol.target);
const m = crearRetroexcavadora(); const suelo = crearExcavacion(); escena.add(m.grupo, suelo.grupo);
let leo = null; const persona = () => { if (!leo) { leo = crearPersona('hermano'); leo.grupo.updateMatrixWorld(true); leo.grupo.scale.setScalar(1.74 / new THREE.Box3().setFromObject(leo.cabeza).max.y); escena.add(leo.grupo); } return leo; };
/** arma(): pone el estado y devuelve si hay persona. toma: [azimut° (0 = de frente, 90 = su derecha), elevación°, distancia, [x, y, z] mirado, campo] */
const es = (o = {}, zanja = 0, quien = null) => () => { m.explotar(0); m.poner(o); suelo.poner({ avance: zanja }); if (quien) { quien(persona(), m, 1); } return !!quien; };
const cava = (k, z) => es({ apoyos: 1, asiento: 1, trabajo: 1, brazo: m.excavar(k), cargador: { alto: 0, vuelca: 0 } }, z, operarBrazo); const cen = [-0.6, 1.5, 0]; const atras = [-3.2, 0.9, 0.8];
const VISTAS = {
  reposo: [es(), [35, 8, 18, cen], [90, 3, 18, cen]], atras: [es(), [145, 10, 18, cen], [-50, 10, 18, cen]], frente: [es({ faros: 1, direccion: 0.35 }), [0, 5, 14, cen], [40, 6, 8, [1.9, 0.9, 0.3]]],
  cabina: [es({ puertas: 1, faros: 1 }, 0, conducir), [55, 6, 7, [0, 1.8, 0]], [15, 12, 6, [0, 1.9, 0]]], operador: [es({ asiento: 1, puertas: 1, brazo: m.excavar(0.3), apoyos: 1 }, 0.5, operarBrazo), [150, 12, 5, [-0.6, 1.9, 0]], [80, 5, 5, [-0.5, 1.8, 0]]],
  apoyos: [es({ apoyos: 1, brazo: m.excavar(0.3) }, 0.5), [160, 12, 8, [-1.6, 0.9, 0]], [120, 10, 6, [-1.8, 0.8, 0.4]]], brazo: [es({ apoyos: 1, brazo: m.excavar(0) }), [90, 3, 11, [-3.6, 1.6, 0]], [140, 12, 9, [-4, 1.6, 0]]], cuchara: [es({ apoyos: 1, brazo: m.excavar(0.48) }, 0.5), [90, 4, 5, [-4.3, 1.9, 0]], [35, 25, 5, [-4.3, 1.9, 0]]],
  carga0: [es({ cargador: { alto: 0, vuelca: 0 } }), [90, 3, 8, [2.2, 0.9, 0]], [30, 14, 8, [2.4, 0.9, 0]]], carga1: [es({ cargador: { alto: 1, vuelca: -0.8, llena: 1 } }), [90, 3, 13, [1.6, 2.2, 0]], [30, 10, 13, [1.6, 2.2, 0]]], carga2: [es({ cargador: { alto: 1, vuelca: 1 } }), [90, 3, 13, [1.6, 2.2, 0]], [25, 6, 13, [1.6, 2.2, 0]]], carga3: [es({ cargador: { alto: 0.03, vuelca: -1, llena: 1 } }), [90, 3, 8, [2.2, 0.9, 0]], [20, 25, 8, [2.4, 0.9, 0]]],
  ruedas: [es(), [75, 5, 5, [-0.7, 0.8, 0.8]], [75, 5, 5, [1.4, 0.7, 0.8]]], despiece: [() => { m.poner(); m.explotar(1); suelo.poner(); return false; }, [35, 12, 24, cen], [90, 5, 24, cen]],
};
VISTAS.trabajo = [() => { m.explotar(0); suelo.trabajo(m, 2.735); operarBrazo(persona(), m, 1); return true; }, [70, 12, 17, atras], [145, 20, 13, atras]];
[0.08, 0.2, 0.32, 0.5, 0.66, 0.74].forEach((k, i) => { VISTAS[`cava${i}`] = [cava(k, 0.15 * i + 0.1), [70, 12, 17, atras], [145, 20, 13, atras]]; });
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i + 0.5 }])); window.__BANCO__ = { m, suelo, VISTAS, THREE, escena };
const cam = new THREE.PerspectiveCamera(28, W / (H / 2), 0.05, 900);
function dibujar(t) {
  const n = nombres[Math.min(nombres.length - 1, Math.floor(t))]; const [arma, ...tomas] = VISTAS[n]; const hay = arma(); if (leo) leo.grupo.visible = hay; window.__DATOS__ = m.peso;
  const D = Math.min(9, tomas[0][2] * 0.6); const c = tomas[0][3]; sol.position.set(c[0] + D, c[1] + D * 2.2, c[2] + D * 1.7); sol.target.position.set(...c); Object.assign(sol.shadow.camera, { left: -D, right: D, top: D, bottom: -D, near: 0.1, far: D * 6 }); sol.shadow.camera.updateProjectionMatrix(); sol.shadow.normalBias = D * 0.003;
  r.setScissorTest(true); for (const [i, [a0, e0, d, q, fov]] of tomas.entries()) { const y = i ? 0 : H / 2; const a = (a0 * Math.PI) / 180; const e = (e0 * Math.PI) / 180; cam.fov = fov || 28; cam.near = d / 60; cam.far = d * 60; cam.updateProjectionMatrix(); cam.position.set(q[0] + Math.cos(a) * Math.cos(e) * d, q[1] + Math.sin(e) * d, q[2] + Math.sin(a) * Math.cos(e) * d); cam.lookAt(...q); r.setViewport(0, y, W, H / 2); r.setScissor(0, y, W, H / 2); r.clear(); r.render(escena, cam); }
}
window.__TIMELINE_INFO__ = { idProyecto: '_pruebas/retroexcavadora_3d', fpsPorDefecto: 30, duracionTotal: nombres.length, beats: [{ id: 'beat_01', inicio: 0, fin: nombres.length, duracion: nombres.length }] };
window.irAFrame = (f, fps) => dibujar(f / fps); dibujar(0.5); window.__VIDEOCODE_LISTO__ = true;
