// Banco del campo agrícola: npm run fotos -- --proyecto=_pruebas/campo_3d --pagina=banco --fotos="v:surcos,v:rio"
import * as THREE from 'three';
import { crearAmbienteCampo, crearCampo, crearCultivo, sitiosDeSurco } from '@libreria/campo3d/index.js';
import { crearAcabado } from '../../../../.agents/skills/vc-directo/base/web/luz.js';

const k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false;
document.getElementById('app').appendChild(R.domElement);
const cam = new THREE.PerspectiveCamera(50, 720 / 1280, 0.1, 12000), mundos = {}; let A = null;
// nombre: [lugar, hora, ficha del campo, metros de sombra, ángulo]
const VISTAS = {
  surcos: ['surcos', 'dia', {}, 30], tierra: ['tierra', 'dia', {}, 8], regada: ['regada', 'amanecer', {}, 30], canal: ['canal', 'dia', {}, 30], compuerta: ['compuerta', 'dia', {}, 16], rio: ['rio', 'dia', {}, 45],
  lomas: ['lomas', 'atardecer', {}, 140], camino: ['camino', 'atardecer', {}, 45], aerea: ['aerea', 'dia', {}, 170],
  agrietada: ['surcos', 'dia', { parcelas: ['agrietada'], verdor: 0.15, tierra: 'arcilla' }, 30], roja: ['surcos', 'nublado', { tierra: 'roja', parcelas: ['camas'], relieve: 1.4 }, 30], concreto: ['canal', 'amanecer', { canal: 'concreto', tierra: 'negra', semilla: 3 }, 30], noche: ['camino', 'noche', {}, 45],
  mazorca: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'maiz', crece: .9, pela: .75, ver: [.25, 1.0, .75, .04, .98] }],
  espiga: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'maiz', crece: .72, ver: [.3, 1.5, 1.6, 0, 1.55] }],
  fruto: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'tomate', crece: .93, ver: [.2, .55, .75, .05, .52] }],
  flor_tomate: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'tomate', crece: .52, ver: [.15, .5, .6, .04, .42] }],
  vainas: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'frijol', crece: .84, ver: [.1, .35, .8, 0, .25] }],
  brote_maiz: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'maiz', crece: .075, ver: [0, .06, .42, 0, -.03] }],
  brote_frijol: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'frijol', crece: .075, ver: [0, .06, .42, 0, -.03] }],
  flor_frijol: ['corte_cerca', 'dia', { corte: true }, 8, 40, { tipo: 'frijol', crece: .56, ver: [.1, .35, .6, 0, .25] }],
  maiz_1: ['corte_cerca', 'dia', { corte: true }, 12, 50, { tipo: 'maiz', crece: .16 }],
  maiz_2: ['corte', 'dia', { corte: true }, 12, 50, { tipo: 'maiz', crece: .42, filas: 1 }],
  maiz_3: ['corte', 'dia', { corte: true }, 12, 50, { tipo: 'maiz', crece: .88, filas: 1, riego: .5 }],
  tomate_1: ['raices', 'dia', { corte: true }, 12, 50, { tipo: 'tomate', crece: .14 }],
  tomate_2: ['corte_cerca', 'dia', { corte: true }, 12, 50, { tipo: 'tomate', crece: .55, filas: 1 }],
  tomate_3: ['corte', 'dia', { corte: true }, 12, 50, { tipo: 'tomate', crece: 1, filas: 1 }],
  frijol_0: ['raices', 'dia', { corte: true }, 12, 50, { tipo: 'frijol', crece: .06 }],
  frijol_1: ['corte_cerca', 'dia', { corte: true }, 12, 50, { tipo: 'frijol', crece: .3 }],
  frijol_2: ['corte_cerca', 'dia', { corte: true }, 12, 50, { tipo: 'frijol', crece: .82, filas: 1 }],
};
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }])); window.__MEDIDAS__ = {}; window.__MUNDOS__ = mundos;
window.irAFrame = async (f, fps) => {
  const s = f / fps + 1e-6, n = nombres[Math.min(nombres.length - 1, Math.floor(s))], [lugar, hora, ficha, alcance, fov = 50, planta] = VISTAS[n]; R.info.reset();
  if (!mundos[n]) { for (const q in mundos) { mundos[q].e.traverse((o) => o.geometry?.dispose()); delete mundos[q]; } const t0 = performance.now(), e = new THREE.Scene(), a = crearAmbienteCampo(e, R, { acabado: true }), c = crearCampo({ foco: lugar, ...ficha }); e.add(c.grupo); a.hora(hora, c); mundos[n] = { e, a, c };
    if (planta) { const { tipo, crece, filas, riego = 0, pela = 0 } = planta, q = crearCultivo(tipo, { raiz: 'corte', viento: c.viento }), s0 = c.corte.sitio(); q.grupo.position.set(s0.x, s0.y, s0.z); q.poner(0, { crece, pela }); e.add(q.grupo); c.corte.riego(riego); mundos[n].plantas = [q]; if (filas) { const f = crearCultivo(tipo, { sitios: sitiosDeSurco(c, { separa: tipo === 'tomate' ? .5 : .25, libre: (x, z) => z < c.corte.z - .7 || Math.abs(x - c.corte.x) > .5 }), viento: c.viento, semilla: 5 }); f.poner(0, { crece }); e.add(f.grupo); mundos[n].plantas.push(f); } } window.__MEDIDAS__[n] = { construir: Math.round(performance.now() - t0), ...c.datos(), plantas: mundos[n].plantas?.map((q) => Math.round(q.triangulos())) }; }
  if (window.__SOLO__) mundos[n].c.grupo.traverse((q) => { if (q.name.startsWith('pasto_')) q.visible = q.name === window.__SOLO__; });
  const w = mundos[n], l = w.c.lugar(lugar); cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(...l.camara); cam.lookAt(...l.mira); if (planta?.ver) { const s0 = w.c.corte.sitio(), [x, y, z, mx, my] = planta.ver; cam.near = 0.03; cam.updateProjectionMatrix(); cam.position.set(s0.x + x, s0.y + y, s0.z + z); cam.lookAt(s0.x + mx, s0.y + my, s0.z); } w.a.seguir(cam, { alcance, t: s }); w.c.poner(s);
  A ??= crearAcabado(R, 720 * k, 1280 * k); await A.dibujar(w.e, cam, { sol: w.a.sol, hemi: w.a.hemi, lugar: { clave: n, centro: l.camara, soloLugar: () => () => {} }, radio: 0.5, contactoK: 0.9, desde: 1e6, separa: 1.2, rebote: 0.45 });
  Object.assign(window.__MEDIDAS__[n], { ordenes: R.info.render.calls, dibujados: R.info.render.triangles });
};
window.__VIDEOCODE_LISTO__ = true;
