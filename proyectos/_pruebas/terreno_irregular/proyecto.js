// Muestra de 16 s: una persona y la retroexcavadora cruzan los surcos. El terreno se nota en el cuerpo y en la máquina.
import * as THREE from 'three';
import { crearAmbienteCampo, crearCampo } from '@libreria/campo3d/index.js';
import { crearRetroexcavadora } from '@libreria/piezas3d/retroexcavadora.js';
import { crearCarro } from '@libreria/piezas3d/carro.js';
import { conducir } from '@libreria/piezas3d/montar.js';
import { crearPersona } from '@libreria/piezas3d/persona.js';
import { andar } from '@libreria/piezas3d/andar.js';
import { crearAcabado } from '../../../.agents/skills/vc-directo/base/web/luz.js';

const DUR = 16, k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.getElementById('app').appendChild(R.domElement);
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 720 / 1280, 0.05, 12000), amb = crearAmbienteCampo(escena, R, { acabado: true }), A = crearAcabado(R, 720 * k, 1280 * k);
const campo = crearCampo({ foco: [[2, 5], [6, 5], [4, -3], [9, -5]], ruta: [[[-5, 0], [16, -2]], [[-5, -9], [16, -12]]] }); escena.add(campo.grupo); amb.hora('dia', campo);
const gente = (n) => { const p = crearPersona(n); p.grupo.updateMatrixWorld(true); p.grupo.scale.setScalar(1.74 / new THREE.Box3().setFromObject(p.cabeza).max.y); escena.add(p.grupo); return p; };
const leo = gente('hermano'), ana = gente('madre'), retro = crearRetroexcavadora(), carro = crearCarro({ tipo: 'suv', color: '#8c2f26' }); escena.add(retro.grupo, carro.grupo);
const PASEO = { de: [0.2, 5], a: [8.6, 4.4], t0: 0.3, suelo: campo.altura }, V = new THREE.Vector3();
const suave = (x) => { const q = Math.min(1, Math.max(0, x)); return q * q * (3 - 2 * q); }, arranca = (v, t0) => (t) => { const u = Math.max(0, t - t0); return u < 1.2 ? v * u * u / 2.4 : v * (u - 0.6); };
const mRetro = arranca(1.5, 8.3), mCarro = arranca(2.6, 16);
const mira = (de, a) => { cam.position.set(...de); cam.lookAt(...a); };
export const escenaEn = (t) => {
  const p = andar(ana, t, PASEO); ana.posar({ ...p, cara: { mira: [0, -0.2] } });
  campo.rutas[0].andar(retro, mRetro, { cargador: { alto: 0.14, vuelca: -0.8 } }, { t }); conducir(leo, retro, t); campo.rutas[1].andar(carro, mCarro, { faros: 0.4 }, { t }); return p;
};
const dibujar = async (t) => {
  carro.grupo.visible = t >= 16; // la camioneta solo se usa para medir: aún no lleva conductor
  const p = escenaEn(t), [x, y, z] = p.via.en(p.via.s);
  if (t < 4.6) { cam.fov = 38; mira([x + 0.9, y + 1.15, z + 4.3], [x + 0.25, y + 0.82, z]); }                       // de lado, cuerpo entero
  else if (t < 8.3) { cam.fov = 38; mira([x + 3.3, y + 1.75, z + 1.9], [x + 0.1, y + 0.72, z]); }                   // de frente y algo desde arriba: se ven los pies
  else if (t < 12.6) { cam.fov = 34; const e = campo.ruta.en(mRetro(t)); mira([e.x + 1.4, 2.6, e.z + 20], [e.x, 1.7, e.z]); }
  else if (t < 16) { cam.fov = 38; const e = campo.ruta.en(mRetro(t)); mira([e.x + 10.5, 1.7, e.z + 4.4], [e.x + 0.9, 1.35, e.z]); }
  else { cam.fov = 38; const e = campo.rutas[1].en(mCarro(t)); mira([e.x + 7.6, 1.5, e.z + 6.4], [e.x + 0.1, 0.75, e.z]); }
  cam.updateProjectionMatrix(); amb.seguir(cam, { alcance: 24, t }); campo.poner(t, 1);
  await A.dibujar(escena, cam, { sol: amb.sol, hemi: amb.hemi, lugar: { clave: 'surcos', centro: [4, 1.5, 6], soloLugar: () => () => {} }, radio: 0.5, contactoK: 0.9, desde: 1e6, separa: 1.2, rebote: 0.45 });
};
Object.assign(window, { __PRUEBA__: { campo, ana, leo, retro, carro, PASEO, escenaEn, andar, mRetro, mCarro, V } });
window.__TIMELINE_INFO__ = { idProyecto: '_pruebas/terreno_irregular', fpsPorDefecto: 30, duracionTotal: DUR, beats: [{ id: 'beat_01', inicio: 0, fin: DUR, duracion: DUR }] };
window.irAFrame = (f, fps) => dibujar(f / fps);
await dibujar(0); window.__VIDEOCODE_LISTO__ = true;
