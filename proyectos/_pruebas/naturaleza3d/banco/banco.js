// Banco de naturaleza: cada vista enseña una pieza con luz de día. npm run fotos -- --proyecto=_pruebas/naturaleza3d --pagina=banco --fotos="v:roble,v:rosa"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearPersona } from '@libreria/piezas3d/index.js';
import * as N from '@libreria/piezas3d/naturaleza/index.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(window.devicePixelRatio); R.setSize(720, 1280); document.body.append(R.domElement);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
const entorno = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;

/** Escena de día a la medida de la pieza. */
function lugar({ radio = 4, piso = '#8fa765', fondo = '#a9cfe6', de = [-0.6, 0.9, 0.7], contra = 1.1 } = {}) {
  const S = new THREE.Scene(); S.background = new THREE.Color(fondo); S.fog = new THREE.Fog(fondo, radio * 7, radio * 22); S.environment = entorno; S.environmentIntensity = 0.32;
  const sol = new THREE.DirectionalLight('#fff0d4', 3.1); sol.position.set(...de).multiplyScalar(radio * 3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -radio * 1.4, right: radio * 1.4, top: radio * 1.6, bottom: -radio * 1.4, near: 0.01, far: radio * 8 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = radio * 0.004; sol.shadow.radius = 4;
  const tras = new THREE.DirectionalLight('#cfe6ff', contra); tras.position.set(1.5, 1.2, -2); S.add(sol, tras, new THREE.HemisphereLight('#d6ebff', '#7c7a52', 0.5));
  if (piso) { const p = new THREE.Mesh(new THREE.CircleGeometry(radio * 30, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: piso, roughness: 1 })); p.receiveShadow = true; S.add(p); }
  return S;
}
/** vista: { hacer() → { S, poner(t) }, cam: [desde, hacia, fov] } */
const VISTAS = {};
const arbol = (nombre, cam, o = {}) => { VISTAS[nombre] = { cam, hacer() { const S = lugar({ radio: 5 }); const a = N.crearArbol(o.especie || nombre, o); S.add(a.grupo); return { S, poner: (t) => a.poner(t, 1) }; } }; };
const lejos = (h, d) => [[d * 0.35, h * 0.32, d], [0, h * 0.5, 0], 34];
arbol('roble', lejos(7.4, 21)); arbol('abedul', lejos(8.4, 19)); arbol('cerezo', lejos(5.4, 18)); arbol('sauce', lejos(6.6, 20)); arbol('pino', lejos(8.8, 19)); arbol('palmera', [[4, 2.5, 19], [0.7, 4, 0], 34]); arbol('arbusto', lejos(1.3, 4.6));
arbol('otono', lejos(7.4, 17), { especie: 'roble', estacion: 'otono', semilla: 3 }); arbol('invierno', lejos(7.4, 17), { especie: 'roble', estacion: 'invierno' });
arbol('roble_cerca', [[1.6, 1.5, 4.4], [0.1, 3.1, 0], 44], { especie: 'roble' }); arbol('cerezo_cerca', [[1.2, 2.6, 4.2], [0.3, 3.5, 0], 36], { especie: 'cerezo' });
const ALTO = { rosa: 0.5, girasol: 1.42, margarita: 0.34, tulipan: 0.46, amapola: 0.46, lavanda: 0.48 };
for (const [f, h] of Object.entries(ALTO)) {
  const hacer = (abre) => () => { const S = lugar({ radio: h }); const x = N.crearFlor(f); S.add(x.grupo); return { S, poner: (t) => x.poner(t, { abre }) }; };
  VISTAS[f] = { cam: [[h * 0.5, h * 0.85, h * 2.1], [0, h * 0.5, 0], 34], hacer: hacer(1) };
  const y = { rosa: 0.44, girasol: 1.27, margarita: 0.305, tulipan: 0.395, amapola: 0.41, lavanda: 0.37 }[f]; const d = { rosa: 0.24, girasol: 0.62, margarita: 0.17, tulipan: 0.27, amapola: 0.24, lavanda: 0.36 }[f];
  VISTAS[`${f}_cerca`] = { cam: [[d * 0.3, y + d * 0.5, d], [0.008, y, 0.005], 32], hacer: hacer(1) }; VISTAS[`${f}_capullo`] = { ...VISTAS[`${f}_cerca`], hacer: hacer(0.15) };
}
VISTAS.pradera = { cam: [[0.3, 0.75, 4.6], [0, 0.9, -3], 44], hacer() {
  const S = lugar({ radio: 7, piso: '#5d7a35' }); const aire = N.crearViento(); const poner = []; const mas = (x) => { S.add(x.grupo); poner.push(x); };
  mas(N.crearPasto({ ancho: 14, fondo: 16, densidad: 640, centro: [0, -3.5], viento: aire })); let k = 0; for (const [f, n] of [['amapola', 90], ['margarita', 150], ['lavanda', 40]]) mas(N.crearFlor(f, { viento: aire, sitios: N.siembra({ ancho: 8, fondo: 8, cuantos: n, centro: [0, -0.5], semilla: k += 1, separa: 0.16, escala: [0.8, 1.15] }) }));
  mas(N.crearArbol('roble', { viento: aire, sitios: [{ x: -4.5, z: -9 }, { x: 5.5, z: -12, giro: 2, escala: 1.1 }] })); mas(N.crearArbol('abedul', { viento: aire, sitios: [{ x: 3.2, z: -8 }, { x: 1.2, z: -14, giro: 1 }] }));
  return { S, poner: (t) => poner.forEach((x) => x.poner(t, x.grupo.name.startsWith('flor') ? { fuerza: 1 } : 1)) };
} };
for (const [a, h] of Object.entries({ perro: 0.8, gato: 0.38, zorro: 0.52, conejo: 0.34, oso: 1.3 })) {
  const v = (nombre, cam, pose = () => ({}), o = {}) => { VISTAS[`${a}${nombre}`] = { cam, hacer() { const S = lugar({ radio: h * 1.1 }); const x = N.crearAnimal(a, o); S.add(x.grupo); return { S, poner: (t) => x.poner(t, pose(t, x)) }; } }; };
  const cab = { perro: [0, 0.68, 0.42], gato: [0, 0.32, 0.24], zorro: [0, 0.44, 0.34], conejo: [0, 0.21, 0.17], oso: [0, 0.98, 0.85] }[a]; const d = h * 0.95;
  v('', [[h * 2, h * 1.0, h * 2.7], [0, h * 0.42, h * 0.03], 40]); v('_lado', [[h * 3.7, h * 0.6, 0], [0, h * 0.42, 0], 42]); v('_cara', [[cab[0] + d * 0.5, cab[1] + d * 0.12, cab[2] + d * 1.25], cab, 32]); v('_boca', [[cab[0] + d * 0.6, cab[1], cab[2] + d * 0.9], cab, 32], () => ({ boca: 1, mira: [10, 5] }));
  v('_sentado', [[h * 1.6, h * 0.8, h * 2], [0, h * 0.5, 0.05], 40], () => ({ sentado: 1, mira: [15, 0] })); v('_anda', [[h * 3.7, h * 0.6, 0], [0, h * 0.42, 0], 42], (t) => ({ avance: t * 0.7 })); v('_piel', [[h * 2, h * 1.0, h * 2.7], [0, h * 0.42, h * 0.03], 40], () => ({}), { largoPelo: 0.001 });
  for (const g of Object.keys(N.GESTOS)) v(`_g_${g}`, [[cab[0] + d * 0.5, cab[1] + d * 0.2, cab[2] + d * 1.3], [cab[0], cab[1] + d * 0.06, cab[2]], 32], () => ({ gesto: g }));
  for (const p of [0, 50, 100]) v(`_parpado${p}`, [[cab[0] + d * 0.25, cab[1] + d * 0.1, cab[2] + d * 0.85], [cab[0], cab[1] + d * 0.05, cab[2]], 30], () => ({ parpado: p / 100 }), a === 'gato' ? { raza: 'naranja' } : {});
  v('_natural', [[h * 2, h * 1.0, h * 2.7], [0, h * 0.42, h * 0.03], 40], () => ({}), { estilo: 'natural' });
  for (const k of [25, 50, 100]) v(`_tumbado${k}`, [[h * 2.4, h * 0.7, h * 2], [0, h * 0.35, 0.05], 40], () => ({ tumbado: k / 100 })); v('_dormido', [[h * 2.4, h * 0.7, h * 2], [0, h * 0.35, 0.05], 40], () => ({ dormido: 1 }));
  for (const k of [18, 32, 50, 68, 82]) v(`_salta${k}`, [[h * 4.6, h * 0.8, h * 0.7], [0, h * 0.6, h * 0.7], 44], () => ({ salto: k / 100 }));
  for (const de of ['medio', 'lejos']) v(`_${de}`, [[h * 2, h * 1.0, h * 2.7], [0, h * 0.42, h * 0.03], 40], () => ({}), { detalle: de });
  v('_trota', [[h * 3.7, h * 0.6, 0], [0, h * 0.42, 0], 42], (t) => ({ avance: t * h * 3, trote: 1, boca: 0.6 }));
  for (const r of Object.keys(N.RAZAS[a]).slice(1)) v(`_${r}`, [[h * 2, h * 1.0, h * 2.7], [0, h * 0.42, h * 0.03], 40], () => ({ parpado: 0 }), { raza: r });
}

VISTAS.bosque = { cam: [[0.25, 0.75, 3.5], [0.02, 0.62, -0.4], 44], hacer() {
  const S = lugar({ radio: 5, piso: '#5d7a35' }); const aire = N.crearViento(); const poner = []; const mas = (x, f) => { S.add(x.grupo); poner.push((t) => f(x, t)); return x; };
  mas(N.crearPasto({ ancho: 14, fondo: 16, densidad: 900, alto: 0.12, centro: [0, -4], viento: aire }), (x, t) => x.poner(t)); mas(N.crearArbol('cerezo', { viento: aire, sitios: [{ x: -2.6, z: -5 }, { x: 3.4, z: -8, giro: 2 }] }), (x, t) => x.poner(t, 1));
  let k = 3; for (const [f, n] of [['margarita', 60], ['amapola', 40], ['lavanda', 14]]) mas(N.crearFlor(f, { viento: aire, sitios: N.siembra({ ancho: 6, fondo: 5, cuantos: n, centro: [0, -2.4], semilla: k += 1, separa: 0.2 }) }), (x, t) => x.poner(t, { fuerza: 1 }));
  const pon = (e, x, z, g, o, pose) => { const a = mas(N.crearAnimal(e, o), (b, t) => b.poner(t, pose(t))); a.grupo.position.set(x, 0, z); a.grupo.rotation.y = g; };
  pon('perro', -0.38, 0, 0.35, {}, () => ({ sentado: 1, boca: 0.8, cola: 1, mira: [-10, 0] })); pon('gato', 0.42, 0.55, -0.45, { raza: 'naranja', detalle: 'medio' }, () => ({ sentado: 1 })); pon('zorro', 0.75, -1.3, -0.9, { detalle: 'medio' }, () => ({ orejas: 1 })); pon('conejo', -0.02, 0.95, 0.5, { detalle: 'medio' }, () => ({ mira: [-15, 0] }));
  return { S, poner: (t) => poner.forEach((f) => f(t)) };
} };

/** Juntos: la mano de una persona de la librería sobre el lomo del perro. */
const junto = (estilo) => ({ cam: [[0.95, 1.25, 2.9], [0.02, 0.86, 0.1], 34], hacer() {
  const S = lugar({ radio: 2 }); const p = crearPersona('ella', { cabeza: 'cine' }); const caja = new THREE.Box3().setFromObject(p.cabeza); const k = 1.66 / caja.max.y; const G = new THREE.Group(); G.scale.setScalar(k); G.add(p.grupo); G.position.set(-0.28, 0, -0.12); S.add(G); const a = N.crearAnimal('perro', { estilo }); a.grupo.position.set(0.2, 0, 0.02); a.grupo.rotation.y = 0.3; S.add(a.grupo);
  return { S, poner(t) { a.poner(t, { gesto: 'alegre', mira: [-25, 18] }); const q = a.dondeTocar('cabeza', 0.022); a.poner(t, { gesto: 'alegre', mira: [-25, 18], toca: [{ p: q, r: 0.024 }, { p: q.clone().add(new THREE.Vector3(-0.05, 0.004, 0)), r: 0.028 }] }); G.updateMatrixWorld(true); p.posar({ inclina: 0.44, lado: -0.27, cabeza: [0.05, 0.45, 0], cara: { boca: 0.6 }, manoI: { en: q.clone().add(new THREE.Vector3(-0.085, -0.004, 0.02)).toArray(), dedos: [1, -0.25, 0.1], palma: [0, -1, 0], pose: 'abierta' } }); } };
} }); VISTAS.junto = junto('cine'); VISTAS.junto_natural = junto('natural');
VISTAS.rutina = { cam: [[5.4, 1.2, 2.6], [0, 0.5, 0.4], 34], hacer() { const S = lugar({ radio: 1.6 }); const a = N.crearAnimal('perro'); S.add(a.grupo); const k = (t, x, y) => { const q = Math.max(0, Math.min(1, (t - x) / (y - x))); return q * q * (3 - 2 * q); };
  return { S, poner(t) { const j = t < 6.6 ? 0 : Math.min(1, (t - 6.6) / a.tiempoSalto()); a.poner(t, { sentado: k(t, 0.4, 1.3) * (1 - k(t, 2, 2.9)), tumbado: k(t, 2, 3) * (1 - k(t, 5.3, 6.3)), dormido: k(t, 3.2, 4) * (1 - k(t, 4.6, 5.1)), salto: j || null, largoSalto: 0.8, gesto: t > 5.6 ? 'alegre' : 'neutro', fuerzaGesto: k(t, 5.6, 6) }); } }; } };
VISTAS.toca = { cam: [[1.1, 0.95, 1.2], [0, 0.45, 0], 30], hacer() { const S = lugar({ radio: 1 }); const a = N.crearAnimal('perro'); S.add(a.grupo); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 24), new THREE.MeshStandardMaterial({ color: '#2f7fd6' })); b.castShadow = true; S.add(b); return { S, poner(t) { a.poner(t, {}); const p = a.dondeTocar('lomo', 0.063); b.position.copy(p); a.poner(t, { toca: [{ p, r: 0.06 }] }); } }; } };

const vivas = new Map(); const cam = new THREE.PerspectiveCamera(34, 720 / 1280, 0.01, 200); const nombres = Object.keys(VISTAS);
window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i * 10 + 1 }]));
window.irAFrame = (f, fps) => {
  const seg = f / fps; const n = nombres[Math.min(nombres.length - 1, Math.floor(seg / 10 + 1e-6))]; const v = VISTAS[n]; let antes = 0;
  if (!vivas.has(n)) { vivas.clear(); const t0 = performance.now(); vivas.set(n, v.hacer()); antes = performance.now() - t0; }
  const { S, poner } = vivas.get(n); window.__ESCENA__ = { S, poner, THREE, nombre: n }; const t = seg % 10; const c = v.cam; cam.position.set(...c[0]); cam.fov = c[2]; cam.updateProjectionMatrix(); cam.lookAt(...c[1]);
  const t1 = performance.now(); poner(t); R.render(S, cam); const cpu = performance.now() - t1; R.getContext().finish(); const px = new Uint8Array(4); R.getContext().readPixels(0, 0, 1, 1, R.getContext().RGBA, R.getContext().UNSIGNED_BYTE, px);
  window.__MEDIDA__ = { vista: n, dibujos: R.info.render.calls, triangulos: R.info.render.triangles, construirMs: Math.round(antes), cpuMs: +cpu.toFixed(1), totalMs: +(performance.now() - t1).toFixed(1) };
};
window.__VIDEOCODE_LISTO__ = true;
