// Banco de mecánica: npm run fotos -- --proyecto=_pruebas/mecanica_3d --pagina=banco --fotos="v:motor,v:vano"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as K from '@libreria/mecanica3d/index.js';
import { crearAcabado } from '../../../../.agents/skills/vc-directo/base/web/luz.js';

const k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
document.getElementById('app').appendChild(R.domElement); const cam = new THREE.PerspectiveCamera(30, 720 / 1280, 0.02, 60); const entorno = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; let A = null; const mundos = {}; const PI = Math.PI;
const enTaller = (f) => (e) => { e.add(K.crearTaller().grupo); return f(e); };
const carro = (o, estado, extra) => (e) => { const c = K.crearCarroTaller(o); e.add(c.grupo); c.poner(estado); extra?.(e, c); return c; };
const DELANTE = { x: 1.44, y: 0.35, z: 0.85 };
const fila = (lista) => (e) => { const mesa = new THREE.Mesh(new THREE.BoxGeometry(3, 0.02, 3), new THREE.MeshStandardMaterial({ color: '#8f9498', roughness: 0.8 })); mesa.position.y = -0.0101; mesa.receiveShadow = true; e.add(mesa); for (const [n, x, z, r = 0, o] of lista) { const p = K[n](o); p.grupo.position.x += x; p.grupo.position.z += z; p.grupo.rotation.y += r; e.add(p.grupo); } };
const golpe = { zona: { centro: [0.35, 0.68, 0.9], radio: 0.34 } };
// nombre: [montar, cámara, mira, ángulo de lente, metros de sombra]
const V = {
  motor: [(e) => { const m = K.crearMotor(); e.add(m.grupo); fila([])(e); }, [1.1, 0.95, 1.5], [0.02, 0.28, 0], 34, 1],
  motor_atras: [(e) => { const m = K.crearMotor(); e.add(m.grupo); fila([])(e); }, [-1.0, 0.8, -1.5], [0.02, 0.28, 0], 34, 1],
  corte: [(e) => { const m = K.crearMotor(); e.add(m.grupo); m.poner({ corte: 1, giro: 0.7 }); fila([])(e); }, [0.35, 0.5, 1.9], [0.02, 0.28, 0], 32, 1],
  corte2: [(e) => { const m = K.crearMotor(); e.add(m.grupo); m.poner({ corte: 1, giro: 0.7 + PI }); fila([])(e); }, [0.12, 0.38, 0.9], [0.09, 0.31, 0], 30, 1],
  despiece: [(e) => { const m = K.crearMotor(); e.add(m.grupo); m.grupo.position.y = 0.3; m.poner({ explotar: 1, giro: 0.7 }); }, [1.7, 1.3, 2.6], [0.05, 0.6, 0], 36, 1.6],
  vano: [enTaller(carro({}, { carro: { cofre: 1 } })), [4.0, 2.3, 1.6], [1.45, 0.85, 0], 36, 3],
  vano_arriba: [enTaller(carro({}, { carro: { cofre: 1 } })), [2.75, 2.6, 0.35], [1.65, 0.75, 0], 32, 3],
  vano_suv: [enTaller(carro({ tipo: 'suv' }, { carro: { cofre: 1 } })), [3.4, 2.4, -1.3], [1.5, 0.88, 0], 30, 3],
  suv: [enTaller(carro({ tipo: 'suv' }, { carro: { direccion: 0.25 } })), [5.4, 1.5, 4.0], [0.9, 0.7, 0], 34, 4],
  deportivo: [enTaller(carro({ tipo: 'deportivo' }, { carro: { cofre: 1 } })), [4.2, 1.9, 3.4], [1.2, 0.7, 0], 34, 4],
  final: [enTaller(carro({}, { pintura: { ...golpe, dano: 1, lijado: 1, masilla: 1, fondo: 1, color: 1, barniz: 1 } })), [1.2, 1.1, 3.4], [0.35, 0.68, 0.9], 24, 2],
  taller: [(e) => { e.add(K.crearTaller({ elevador: true }).grupo); const c = K.crearCarroTaller({}); e.add(c.grupo); c.grupo.position.y = 1.05; }, [4.2, 1.9, 7.2], [0, 1.4, -0.5], 42, 5],
  humo: [enTaller(carro({}, { carro: { cofre: 0.75 }, vano: { refrigerante: 0.05 } }, (e, c) => { const h = K.crearHumoAveria({ tipo: 'vapor', tam: 0.75 }); e.add(h.grupo); const p = c.punto('tapaRadiador'); p.z = 0; h.poner(5, { en: p, hacia: [0.1, 0.9, 0.05], desde: 0 }); })), [5.6, 1.7, 3.4], [1.2, 1.15, 0], 34, 4],
  colores: [enTaller((e) => { ['vapor', 'azul', 'negro', 'gris'].forEach((n, i) => { const h = K.crearHumoAveria({ tipo: n, tam: 0.3 }); e.add(h.grupo); h.poner(5, { en: [-0.75 + i * 0.5, 0.05, 0], hacia: [0, 0.5, 0] }); }); }), [0, 0.9, 4.6], [0, 0.75, 0], 34, 3],
  pinchada: [enTaller(carro({}, { llanta: { pinchada: 1 } })), [2.4, 0.75, 4.6], [1.3, 0.42, 0.85], 26, 2.5],
  tuercas: [enTaller(carro({}, { llanta: { pinchada: 1, llave: 0, giraLlave: 0.5 } })), [2.1, 0.65, 2.3], [1.44, 0.36, 0.95], 26, 2],
  levantado: [enTaller(carro({}, { llanta: { pinchada: 1, gato: 1, tuercas: 0.5 } })), [2.3, 0.6, 3.6], [1.1, 0.42, 0.85], 28, 2.5],
  quitada: [enTaller(carro({}, { llanta: { pinchada: 1, gato: 1, tuercas: 1, quitada: 1, verRepuesto: true } })), [2.6, 1.1, 5.4], [1.35, 0.42, 0.9], 34, 2.5],
  buje: [enTaller(carro({}, { llanta: { pinchada: 1, gato: 1, tuercas: 1, quitada: 1 } })), [1.7, 0.6, 2.2], [1.44, 0.44, 0.8], 22, 2],
  repuesto: [enTaller(carro({}, { llanta: { gato: 1, tuercas: 1, quitada: 1, repuesto: 0.72 } })), [2.6, 1.1, 5.4], [1.35, 0.42, 0.9], 34, 2.5],
  izquierda: [enTaller(carro({ esquina: 'traseraIzq' }, { llanta: { pinchada: 1, gato: 1, tuercas: 1, quitada: 0.7, llave: null } })), [-2.2, 0.8, -2.55], [-1.42, 0.42, -0.8], 40, 2.5],
  dano: [enTaller(carro({}, { pintura: { ...golpe, dano: 1 } })), [1.2, 1.1, 3.4], [0.35, 0.68, 0.9], 24, 2],
  masilla: [enTaller(carro({}, { pintura: { ...golpe, dano: 1, lijado: 1, masilla: 1 } })), [1.2, 1.1, 3.4], [0.35, 0.68, 0.9], 24, 2],
  fondo: [enTaller(carro({}, { pintura: { ...golpe, dano: 1, lijado: 1, masilla: 1, fondo: 0.55 } })), [1.2, 1.1, 3.4], [0.35, 0.68, 0.9], 24, 2],
  color: [enTaller(carro({}, { pintura: { ...golpe, dano: 1, lijado: 1, masilla: 1, fondo: 1, color: 0.6 } }, (e) => { const p = K.crearPistolaPintura(); p.grupo.position.set(0.50, 0.55, 1.35); p.grupo.rotation.y = PI / 2; p.poner({ gatillo: 1 }); e.add(p.grupo); const r = K.crearRocio({ color: '#27508c' }); e.add(r.grupo); r.poner(3, { en: [0.5, 0.715, 1.27], hacia: [0, 0, -1] }); })), [1.6, 1.1, 3.4], [0.4, 0.68, 0.95], 24, 2],
  entero: [enTaller(carro({}, { pintura: { zona: 'todo', lijado: 1, fondo: 1, color: 0.62, barniz: 0.3, tono: '#b3201c' } })), [3.6, 1.7, 5.4], [0, 0.65, 0], 36, 4],
  herramientas: [fila([['crearGatoTijera', -0.3, -0.35], ['crearTorre', 0.12, -0.38], ['crearLlaveCruz', 0.42, -0.35], ['crearCajaHerramientas', -0.22, 0.0], ['crearLlaveFija', 0.2, 0.0, 0.3], ['crearMatraca', 0.15, 0.12], ['crearDestornillador', 0.16, 0.24, 0.2], ['crearAlicate', 0.2, 0.36, -0.2], ['crearManometro', -0.02, 0.3], ['crearBujia', -0.12, 0.34], ['crearTacoLija', -0.26, 0.32, 0.4], ['crearEspatula', -0.26, 0.46, 0.3]]), [0.3, 1.25, 2.3], [0.03, 0.1, 0.0], 32, 1],
  equipo: [fila([['crearCompresor', -0.32, -0.2], ['crearExtintor', 0.30, -0.25], ['crearTriangulo', 0.38, 0.25, -0.3], ['crearBidonAceite', -0.36, 0.45, 0.2], ['crearRefrigerante', -0.14, 0.42, 0], ['crearEmbudo', 0.02, 0.36], ['crearAerosol', 0.1, 0.5], ['crearPistolaPintura', 0.2, 0.62, 0.5], ['crearBandejaAceite', -0.1, 0.85]]), [0.4, 1.35, 3.2], [0, 0.22, 0.15], 32, 1.4],
  bujias: [fila([['crearBujia', -0.05, 0, 0.4], ['crearManometro', 0.05, 0, -0.1]]), [0.08, 0.17, 0.6], [0, 0.06, 0], 24, 0.3],
  tablero: [(e) => { const t = K.crearTableroAvisos(); e.add(t.grupo); t.poner({ temperatura: 0.95, rpm: 2100, velocidad: 42, testigos: ['temperatura', 'motor', 'aceite'] }); }, [0.1, 0.2, 1.6], [0, 0.09, 0], 26, 0.5],
  fugas: [fila([]), [0.3, 1.0, 1.6], [0, 0.05, 0], 32, 1],
  cables: [enTaller(carro({}, { carro: { cofre: 1 } }, (e, c) => { const h = K.crearCablesCorriente(); e.add(h.grupo); const m = c.punto('bateriaMas').toArray(); const n = c.punto('bateriaMenos').toArray(); h.poner({ de: [m, n], a: [[2.9, 0.0, 0.9], [2.9, 0, 1.1]], cuelga: 0.1 }); })), [3.4, 2.1, -1.2], [1.6, 0.8, -0.2], 30, 3],
};
V.fugas[0] = (e) => { fila([])(e); ['aceite', 'refrigerante', 'agua', 'transmision'].forEach((l, i) => { const f = K.crearFuga({ liquido: l, semilla: i + 1 }); e.add(f.grupo); f.poner(14.3, { en: [i % 2 ? 0.24 : -0.24, 0.3, i > 1 ? 0.24 : -0.24] }); }); };
const nombres = Object.keys(V); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }])); window.__MEDIDAS__ = {};
window.irAFrame = async (f, fps) => {
  const n = nombres[Math.min(nombres.length - 1, Math.floor(f / fps + 1e-6))]; const [montar, cama, mira, fov, sombra] = V[n];
  if (!mundos[n]) { for (const q in mundos) delete mundos[q]; const e = new THREE.Scene(); e.background = new THREE.Color('#aab4bc'); e.environment = entorno; e.environmentIntensity = 0.45; const hemi = new THREE.HemisphereLight('#e8f0fa', '#6b6258', 0.7); const sol = new THREE.DirectionalLight('#fff1dc', 2.6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.normalBias = 0.012 * Math.min(1, sombra); sol.shadow.bias = -0.0003; Object.assign(sol.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, near: 0.1, far: sombra * 8 }); sol.position.set(...mira).add(new THREE.Vector3(0.9, 1.7, Math.sign(cama[2]) * 1.2).multiplyScalar(sombra * 1.4)); sol.target.position.set(...mira); e.add(hemi, sol, sol.target); const t0 = performance.now(); montar(e); let tri = 0; e.traverse((o) => { if (o.isMesh) tri += (o.geometry.index?.count ?? o.geometry.attributes.position?.count ?? 0) / 3; }); window.__MEDIDAS__[n] = { ms: Math.round(performance.now() - t0), tri: Math.round(tri) }; mundos[n] = { e, sol, hemi }; }
  const w = mundos[n]; cam.fov = fov; cam.position.set(...cama); cam.lookAt(...mira); cam.updateProjectionMatrix(); w.e.updateMatrixWorld(true);
  A ??= crearAcabado(R, 720 * k, 1280 * k); await A.dibujar(w.e, cam, { sol: w.sol, hemi: w.hemi, lugar: { clave: n, centro: [cama[0], Math.max(0.5, cama[1]), cama[2]], soloLugar: () => () => {} }, radio: Math.min(0.3, sombra * 0.1), contactoK: 0.8, separa: 0.35, rebote: 0.4 });
};
window.medirMecanica = () => {
  const r = {}; const v = new THREE.Vector3(); const abajo = (o) => { let y = 9; o.updateWorldMatrix(true, true); o.traverse((m) => { if (!m.isMesh || !m.visible) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) y = Math.min(y, v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y); }); return Math.round(y * 1000); };
  for (const [tipo, esquina, nombre] of [['sedan', 'delanteraDer', 'ruedaDer'], ['suv', 'delanteraIzq', 'ruedaIzq'], ['deportivo', 'traseraDer', 'ruedaAtrasDer']]) { const c = K.crearCarroTaller({ tipo, esquina }); const eje = c.parte(`eje_${nombre}`); const rueda = eje.children.find((x) => x.goma);
    for (const [n, l] of [['normal', {}], ['pinchada', { pinchada: 1 }], ['levantada', { pinchada: 1, gato: 1 }], ['fuera', { pinchada: 1, gato: 1, tuercas: 1, quitada: 1 }]]) { c.poner({ llanta: l }); r[`${tipo} ${n}`] = { ruedaMm: abajo(rueda), otras: ['ruedaDer', 'ruedaIzq', 'ruedaAtrasDer', 'ruedaAtrasIzq'].filter((x) => x !== nombre).map((x) => { const o = c.parte(x); const a = o.visible; o.visible = true; const y = abajo(o); o.visible = a; return y; }) }; }
    let t = 0, m = 0; c.grupo.traverse((o) => { if (o.isMesh) { m += 1; t += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } }); r[`${tipo} peso`] = [Math.round(t), m]; }
  const mo = K.crearMotor(); r.motor = mo.peso; r.orden = [0, 180, 360, 540].map((g) => [1, 2, 3, 4].find((q) => mo.tiempoDe(q, (g + 5) * PI / 180) === 'expansion')); let tr = 0; K.crearTaller().grupo.traverse((o) => { if (o.isMesh) tr += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; }); r.taller = Math.round(tr); return r;
};
window.__VIDEOCODE_LISTO__ = true;
