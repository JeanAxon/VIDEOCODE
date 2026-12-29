// Banco de insectos: npm run fotos -- --proyecto=_pruebas/insectos3d --pagina=banco --fotos="v:hormiga,v:hormiga_cara"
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
/** vista: { hacer() → { S, poner(t) }, cam: [desde, hacia, fov] }. Se retratan ampliados: 1 unidad propia = 1 m. */
const VISTAS = { desfile: null }; // la primera ocupa los segundos 0 a 10: --fotos="s:1..4x45"
const TAM = { hormiga: 0.55, cucaracha: 0.55, mariquita: 0.48, escarabajo: 0.6, arana: 0.5, mariposa: 0.36, abeja: 0.5, mosca: 0.44, mosquito: 0.48, gusano: 0.9, oruga: 0.9 };
const D = { hormiga: 1, cucaracha: 1.15, mariquita: 0.95, escarabajo: 1.1, arana: 1.3, mariposa: 1.15, abeja: 0.95, mosca: 0.9, mosquito: 1.25, gusano: 1.35, oruga: 1.25 };
for (const a of Object.keys(N.INSECTOS)) {
  const F = N.INSECTOS[a]; const d = D[a]; const c = F.cabeza.cine.c; const r = F.cabeza.cine.r;
  const v = (n, cam, pose = () => ({}), o = {}, y = 0) => { VISTAS[`${a}${n}`] = { cam, hacer() { const S = lugar({ radio: 0.6 }); const x = N.crearInsecto(a, { largo: TAM[a], detalle: 'cerca', ...o }); x.grupo.position.y = y; S.add(x.grupo); return { S, poner: (t) => x.poner(t, pose(t, x)) }; } }; };
  const tres = [[d * 0.75, d * 0.5, d * 1.15], [0, 0.13, 0], 36]; const cara = [[c[0] + r * 3, c[1] + r * 1.1, c[2] + r * 7], [c[0], c[1], c[2]], 34];
  v('', tres); v('_lado', [[d * 1.5, 0.3, 0], [0, 0.14, 0], 36]); v('_arriba', [[0.01, d * 1.6, 0], [0, 0, 0], 36]); v('_atras', [[-d * 0.8, d * 0.6, -d], [0, 0.13, 0], 36]); v('_cara', cara); v('_natural', tres, () => ({}), { estilo: 'natural' });
  v('_anda', [[d * 1.5, 0.3, 0.2], [0, 0.14, 0], 36], (t) => ({ avance: t * 0.5 })); for (const g of Object.keys(N.GESTOS)) v(`_g_${g}`, cara, () => ({ gesto: g })); v('_medio', tres, () => ({}), { detalle: 'medio' }); v('_lejos', tres, () => ({}), { detalle: 'lejos' }); v('_muerto', tres, () => ({ muerto: 1 }));
  for (const k of Object.keys(F.razas).slice(1)) v(`_${k}`, tres, () => ({}), { raza: k }); if (F.alas) { v('_vuela', tres, () => ({ vuela: 1 }), {}, 0.12); v('_vuela_lado', [[d * 1.5, 0.45, 0.2], [0, 0.28, 0], 36], () => ({ vuela: 1 }), {}, 0.12); } if (F.cadena) v('_erguido', [[d * 1.2, 0.35, d * 0.9], [0, 0.2, 0.1], 36], () => ({ erguido: 1, gesto: 'alegre' }));
}
const extra = (n, base, pose, cam, o, y) => { VISTAS[n] = { cam: cam || VISTAS[base].cam, hacer() { const S = lugar({ radio: 0.6 }); const x = N.crearInsecto(base, { largo: TAM[base], detalle: 'cerca', ...o }); x.grupo.position.y = y || 0; S.add(x.grupo); return { S, poner: (t) => x.poner(t, pose(t)) }; } }; };
extra('mosquito_pica', 'mosquito', () => ({ pica: 1, lleno: 1 })); extra('arana_cuelga', 'arana', () => ({ cuelga: 1, hilo: 1.4 }), [[0.9, 0.75, 1.7], [0, 0.7, 0], 40], {}, 0.45); extra('mariposa_abiertas', 'mariposa', () => ({ alas: 1 }), [[0.25, 1.25, 0.95], [0, 0.12, 0], 36]); extra('mariposa_cerradas', 'mariposa', () => ({ alas: 0, bebe: 1 }), [[1.3, 0.35, 0.3], [0, 0.25, 0], 36]);
VISTAS.fila = { cam: [[0.02, 0.045, 0.085], [0, 0, 0], 40], hacer() { const S = lugar({ radio: 0.05 }); const x = N.crearFilaInsectos('hormiga', { cuantos: 16, camino: [[-0.06, 0, -0.06], [-0.015, 0, -0.02], [0.012, 0, 0.0], [0.0, 0, 0.035], [0.03, 0, 0.07]] }); S.add(x.grupo); return { S, poner: (t) => x.poner(t, { avance: 0.12 + t * 0.02 }) }; } };
/** Todos juntos y junto a un personaje y a un animal de la librería: ¿son de la misma película? */
VISTAS.todos = { cam: [[0, 4.3, 6.6], [0, 0.1, -0.35], 34], hacer() { const S = lugar({ radio: 3 }); const p = []; const L = { hormiga: [-0.85, -2.2], cucaracha: [0.25, -2.45], mariquita: [1.1, -1.75], arana: [0, -0.95], escarabajo: [-1.0, -0.95], mosca: [1.05, -0.55], mariposa: [-0.8, 0.25], abeja: [0.2, 0.35], mosquito: [1.0, 0.6], gusano: [-0.75, 1.35], oruga: [0.45, 1.55] }; for (const [a, [x, z]] of Object.entries(L)) { const i = N.crearInsecto(a, { largo: TAM[a] * 1.05 }); i.grupo.position.set(x, 0, z); i.grupo.rotation.y = a === 'gusano' ? 0.75 : a === 'oruga' ? 0.55 : -x * 0.3; S.add(i.grupo); p.push([i, a]); } return { S, poner: (t) => p.forEach(([x, a]) => x.poner(t, a === 'mariposa' ? { alas: 0.85 } : {})) }; } };
VISTAS.desfile = { cam: [[0, 1.5, 4.4], [0, 0.62, 0], 34], hacer() { const S = lugar({ radio: 2 }); const L = [['hormiga', 0.55, -0.9, 0.42], ['arana', 0.5, -0.1, 0.42], ['oruga', 0.8, 0.75, 0.2], ['cucaracha', 0.5, 1.45, 0.7]].map(([a, l, z, v]) => { const x = N.crearInsecto(a, { largo: l }); x.grupo.rotation.y = Math.PI / 2; S.add(x.grupo); return { x, z, v }; }); const m = N.crearInsecto('mariposa', { largo: 0.4 }); const b = N.crearInsecto('abeja', { largo: 0.42, semilla: 2 }); S.add(m.grupo, b.grupo); m.grupo.rotation.y = 0.7; b.grupo.rotation.y = -0.6;
  return { S, poner(t) { const u = t - 1; for (const { x, z, v } of L) { const d = u * v; x.grupo.position.set(-v * 1.1 + d, 0, z); x.poner(t, { avance: d }); } m.grupo.position.set(-0.45 + 0.1 * Math.sin(t), 1.2 + 0.06 * Math.sin(t * 5), -0.8); m.poner(t, { vuela: 1 }); b.grupo.position.set(0.5, 1.15 + 0.03 * Math.sin(t * 4), -0.6); b.poner(t, { vuela: 1, gesto: 'alegre' }); } }; } };
VISTAS.junto = { cam: [[0.25, 1.15, 4.2], [0.02, 0.82, 0], 36], hacer() { const S = lugar({ radio: 2 }); const q = crearPersona('ella', { cabeza: 'cine' }); const caja = new THREE.Box3().setFromObject(q.cabeza); const G = new THREE.Group(); G.add(q.grupo); G.scale.setScalar(1.66 / caja.max.y); G.position.set(-0.3, 0, -0.4); S.add(G); const L = [['hormiga', 0.5, 0.32, 0, 0.35, -0.3], ['mariquita', 0.36, -0.05, 0, 0.75, 0.1], ['mariposa', 0.3, 0.42, 1.25, -0.2, -0.5]].map(([a, l, x, y, z, g]) => { const i = N.crearInsecto(a, { largo: l }); i.grupo.position.set(x, y, z); i.grupo.rotation.y = g; S.add(i.grupo); return i; }); return { S, poner(t) { L[0].poner(t, { gesto: 'alegre' }); L[1].poner(t, {}); L[2].poner(t, { vuela: 1 }); q.posar?.({}); } }; } };

const vivas = new Map(); const cam = new THREE.PerspectiveCamera(34, 720 / 1280, 0.002, 200); const nombres = Object.keys(VISTAS);
window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i * 10 + 1 }]));
window.irAFrame = (f, fps) => {
  const seg = f / fps; const n = nombres[Math.min(nombres.length - 1, Math.floor(seg / 10 + 1e-6))]; const v = VISTAS[n]; let antes = 0;
  if (!vivas.has(n)) { vivas.clear(); const t0 = performance.now(); vivas.set(n, v.hacer()); antes = performance.now() - t0; }
  const { S, poner } = vivas.get(n); window.__ESCENA__ = { S, poner, THREE, nombre: n }; const t = seg % 10; const c = v.cam; cam.position.set(...c[0]); cam.fov = c[2]; cam.updateProjectionMatrix(); cam.lookAt(...c[1]);
  const t1 = performance.now(); poner(t); R.render(S, cam); const cpu = performance.now() - t1; R.getContext().finish(); const px = new Uint8Array(4); R.getContext().readPixels(0, 0, 1, 1, R.getContext().RGBA, R.getContext().UNSIGNED_BYTE, px);
  window.__MEDIDA__ = { vista: n, dibujos: R.info.render.calls, triangulos: R.info.render.triangles, construirMs: Math.round(antes), cpuMs: +cpu.toFixed(1), totalMs: +(performance.now() - t1).toFixed(1) };
};
window.__VIDEOCODE_LISTO__ = true;
