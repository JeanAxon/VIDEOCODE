// Muestra de 9 s: una semilla de maíz crece en el corte del suelo hasta dar mazorca. Ejemplo de campo, corte, riego y cultivos juntos.
import * as THREE from 'three';
import { crearAmbienteCampo, crearCampo, crearCultivo, sitiosDeSurco } from '@libreria/campo3d/index.js';
import { crearAcabado } from '../../../.agents/skills/vc-directo/base/web/luz.js';

const DUR = 9, k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.getElementById('app').appendChild(R.domElement);
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 720 / 1280, 0.05, 12000), campo = crearCampo({ foco: 'corte', corte: true }), amb = crearAmbienteCampo(escena, R, { acabado: true }), A = crearAcabado(R, 720 * k, 1280 * k); escena.add(campo.grupo); amb.hora('dia', campo);
const s = campo.corte.sitio(), maiz = crearCultivo('maiz', { raiz: 'corte', viento: campo.viento }), filas = crearCultivo('maiz', { sitios: sitiosDeSurco(campo, { separa: 0.25, libre: (x, z) => z < campo.corte.z - 0.7 || Math.abs(x - s.x) > 0.5 }), viento: campo.viento, semilla: 5 }); maiz.grupo.position.set(s.x, s.y, s.z); escena.add(maiz.grupo, filas.grupo);
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mez = (a, b, q) => a + (b - a) * q;
const dibujar = async (t) => {
  const crece = t < 2.4 ? 0.1 * (t / 2.4) ** 1.2 : 0.1 + 0.78 * ((t - 2.4) / 5.4 > 1 ? 1 : (t - 2.4) / 5.4), v = suave(1.2, 6.2, t), d = 0.62 * (3.75 / 0.62) ** v; // la cámara se aleja al ritmo de la planta
  cam.position.set(s.x + mez(0.05, 0.25, v), s.y + mez(0.05, 0.42, v), s.z + d); cam.lookAt(s.x, s.y + mez(-0.05, 0.42, v), s.z);
  campo.corte.riego(suave(0.2, 6, t) * 0.55); maiz.poner(t, { crece, pela: suave(7.7, 8.6, t) * 0.75 }); filas.poner(t, { crece }); amb.seguir(cam, { alcance: 10, t }); campo.poner(t, 1);
  await A.dibujar(escena, cam, { sol: amb.sol, hemi: amb.hemi, lugar: { clave: 'maiz', centro: [s.x, 1, s.z + 3], soloLugar: () => () => {} }, radio: 0.5, contactoK: 0.9, desde: 1e6, separa: 1.2, rebote: 0.45 });
};
window.__TIMELINE_INFO__ = { idProyecto: '_pruebas/campo_3d', fpsPorDefecto: 30, duracionTotal: DUR, beats: [{ id: 'beat_01', inicio: 0, fin: DUR, duracion: DUR }] };
window.irAFrame = (f, fps) => dibujar(f / fps);
await dibujar(0); window.__VIDEOCODE_LISTO__ = true;
