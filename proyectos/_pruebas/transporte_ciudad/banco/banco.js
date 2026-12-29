// Banco de autobús y bicicletas, solos y con personas: dos tomas por foto. npm run fotos -- --proyecto=_pruebas/transporte_ciudad --pagina=banco --fotos="v:urbana,v:bus"
import * as THREE from 'three';
import { crearAutobus } from '@libreria/piezas3d/autobus.js';
import { crearBicicleta } from '@libreria/piezas3d/bicicleta.js';
import { bajarAutobus, conducir, montarBici, pedalear, subirAutobus, viajarDePie, viajarSentado } from '@libreria/piezas3d/montar.js';
import { crearPersona } from '@libreria/piezas3d/persona.js';

const W = 720; const H = 1280; const canvas = document.getElementById('lienzo3d');
const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(window.devicePixelRatio || 1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false;
const escena = new THREE.Scene(); escena.background = new THREE.Color('#b9cbd8'); escena.fog = new THREE.Fog('#b9cbd8', 60, 330);
const suelo = new THREE.Mesh(new THREE.CircleGeometry(400, 64), new THREE.MeshStandardMaterial({ color: '#8d9298', roughness: 0.95 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);
const acera = new THREE.Mesh(new THREE.BoxGeometry(28, 0.16, 5), new THREE.MeshStandardMaterial({ color: '#b9b4a8', roughness: 0.9 })); acera.position.set(0, 0.08, 1.34 + 2.5); acera.receiveShadow = true; escena.add(acera);
const hemi = new THREE.HemisphereLight('#dcebff', '#6f6a62', 0.95); const sol = new THREE.DirectionalLight('#fff1d8', 2.6); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.bias = -0.0004; escena.add(hemi, sol, sol.target);

const hechos = {}; const una = (n, f) => (hechos[n] ||= f());
const persona = (n, alto, o = {}) => una(`p_${n}`, () => { const p = crearPersona(n, o); p.grupo.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(p.cabeza); p.grupo.scale.setScalar(alto / c.max.y); escena.add(p.grupo); return p; });
const GENTE = { ella: () => persona('ella', 1.66), hermano: () => persona('hermano', 1.78), nina: () => persona('nina', 1.22), madre: () => persona('madre', 1.60), vecino: () => persona('vecino', 1.72), amiga: () => persona('amiga', 1.64) };
const bici = (tipo, quien) => una(`b_${tipo}_${quien || ''}`, () => { const b = crearBicicleta({ tipo, para: quien ? GENTE[quien]() : null }); escena.add(b.grupo); return b; });
const bus = () => una('bus', () => { const b = crearAutobus({ letrero: 'CENTRO', ruta: '12' }); escena.add(b.grupo); return b; });

const bi = (tipo, o = {}) => () => { const b = bici(tipo); b.grupo.position.set(0, 0, 0); b.poner({ pata: 1, ...o }); return [b]; };
const pe = (tipo, quien, m, o = {}, op = {}) => () => { const p = GENTE[quien](); const b = bici(tipo, quien); b.grupo.position.set(0, 0, 0); b.poner({ avance: m, ...o }); const q = pedalear(p, b, m / 3.4, { cara: { boca: 0.6 }, ...op }); window.__DATOS__ = { alcance: q.alcance, inclina: q.inclina }; return [b, p]; };
const mo = (tipo, quien, t) => () => { const p = GENTE[quien](); const b = bici(tipo, quien); montarBici(p, b, t, { cara: { boca: 0.4 }, via: () => [0, 0, 0] }); return [b, p]; };
const bu = (o, gente = () => []) => () => { const b = bus(); b.grupo.position.set(0, 0, 0); b.poner(o); return [b, ...gente(b)]; };
const sube = (t, asiento, quien = 'ella') => bu({ puertaDelante: 1 }, (b) => { const p = GENTE[quien](); const q = subirAutobus(p, b, t, { asiento, cara: { boca: 0.4 } }); window.__DATOS__ = { fin: q.fin, dentro: q.dentro }; return [p]; });
const baja = (t, asiento) => bu({ puertaMedio: 1 }, (b) => { const p = GENTE.ella(); const q = bajarAutobus(p, b, t, { asiento }); window.__DATOS__ = { fin: q.fin }; return [p]; });
const lleno = bu({ interior: 1, faros: 0.4 }, (b) => { const g = GENTE; viajarSentado(g.ella(), b, 1, { asiento: 'der1_ventana', mira: [-0.5, 0], cara: { boca: 0.8 } }); viajarSentado(g.nina(), b, 1.4, { asiento: 'der2_ventana', mira: [-0.7, 0], cara: { boca: 1 } }); viajarSentado(g.madre(), b, 2, { asiento: 'der2_pasillo' }); viajarDePie(g.vecino(), b, 1, { poste: 5 }); conducir(g.hermano(), b, 1); return ['ella', 'nina', 'madre', 'vecino', 'hermano'].map((n) => g[n]()); });

/** toma: [azimut° (0 = de frente, 90 = su derecha), elevación°, distancia, [x, y, z] mirado, campo] */
const cerca = [0.05, 0.62, 0];
const VISTAS = {
  urbana: [bi('urbana'), [90, 4, 4.0, cerca], [35, 14, 4.2, cerca]], paseo: [bi('paseo'), [90, 4, 4.0, cerca], [38, 14, 4.2, cerca]], montana: [bi('montana'), [90, 4, 4.0, cerca], [-38, 14, 4.2, cerca]], infantil: [bi('infantil'), [90, 4, 3.0, [0, 0.45, 0]], [38, 14, 3.1, [0, 0.45, 0]]],
  pedalea_urbana: [pe('urbana', 'hermano', 0.4), [90, 3, 5.0, [0, 0.95, 0]], [28, 6, 5.0, [0, 0.95, 0]]], pedalea_urbana2: [pe('urbana', 'hermano', 1.5), [-90, 3, 5.0, [0, 0.95, 0]], [-140, 12, 5.0, [0, 0.95, 0]]], pedalea_paseo: [pe('paseo', 'ella', 0.9), [90, 3, 5.0, [0, 0.95, 0]], [25, 6, 5.0, [0, 0.95, 0]]], pedalea_montana: [pe('montana', 'vecino', 2.0), [90, 3, 5.0, [0, 0.95, 0]], [30, 8, 5.0, [0, 0.95, 0]]], pedalea_nina: [pe('infantil', 'nina', 0.6), [90, 3, 3.8, [0, 0.7, 0]], [28, 6, 3.8, [0, 0.7, 0]]],
  saluda: [pe('paseo', 'ella', 1.6, {}, { saluda: 1, mira: [0.6, 0] }), [-60, 4, 5.0, [0, 1, 0]], [20, 6, 5.0, [0, 1, 0]]], manos: [pe('paseo', 'ella', 0.9, { direccion: 0.25 }), [60, 25, 1.9, [0.15, 1.1, 0.1]], [-50, 20, 1.9, [0.15, 1.1, -0.1]]], pies: [pe('paseo', 'ella', 0.9), [90, 3, 1.7, [-0.03, 0.32, 0.1]], [40, 14, 1.8, [-0.03, 0.32, 0.1]]],
  bus: [bu({}), [38, 9, 23, [0, 1.4, 0]], [90, 3, 23, [0, 1.5, 0]]], bus_atras: [bu({ frenos: 1 }), [145, 12, 23, [0, 1.4, 0]], [-55, 9, 23, [0, 1.4, 0]]], bus_frente: [bu({ faros: 1 }), [0, 4, 12, [5, 1.5, 0]], [40, 6, 8, [4.6, 1.3, 0.8]]], bus_puertas: [bu({ puertas: 1, interior: 1 }), [66, 6, 11, [2.4, 1.4, 1]], [90, 4, 6.5, [4.1, 1.35, 1.2]]],
  bus_dentro: [bu({ interior: 1 }), [0, 4, 4.6, [-1.2, 1.55, 0], 70], [180, 6, 4.6, [0.9, 1.5, 0], 70]], bus_despiece: [bu({}), [38, 14, 26, [0, 1.4, 0]], [90, 60, 24, [0, 1.4, 0]]],
  pasajeros: [lleno, [62, 6, 14, [1.5, 1.5, 0]], [80, 3, 6.5, [0.9, 1.6, 1.2]]], pasajeros_dentro: [lleno, [10, 6, 2.9, [0.2, 1.35, 0.35], 62], [-160, 8, 1.7, [4.3, 1.35, -0.6], 60]],
};
for (const [tipo, quien, n] of [['paseo', 'ella', 'monta'], ['urbana', 'hermano', 'monta_alta']]) [0, 0.35, 0.6, 0.85, 1.1, 1.4, 1.75, 2.1, 2.5].forEach((t, i) => { VISTAS[`${n}${i}`] = [mo(tipo, quien, t), [60, 6, 5, [0, 0.95, 0]], [-35, 8, 5, [0, 0.95, 0]]]; });
[0.2, 1.2, 1.7, 2.2, 3.0, 4.2, 5.0, 5.5, 6.0, 6.5, 7.0].forEach((t, i) => { VISTAS[`sube${i}`] = [sube(t, 'der2_ventana'), [75, 6, 12, [2.4, 1.3, 1]], [-20, 14, 5.5, [1.8, 1.2, 0.3], 60]]; }); [0.3, 0.9, 1.5, 2.2, 3, 3.8, 4.6].forEach((t, i) => { VISTAS[`baja${i}`] = [baja(t, 'der2_pasillo'), [90, 6, 11, [0, 1.3, 1]], [140, 14, 6, [0, 1.2, 1], 50]]; });
VISTAS.volante = [lleno, [-18, 20, 2.2, [4.35, 1.2, -0.7], 50], [35, 35, 2.0, [4.35, 1.2, -0.7], 50]];
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i + 0.5 }])); window.__BANCO__ = { hechos, VISTAS, THREE, escena };
const cam = new THREE.PerspectiveCamera(28, W / (H / 2), 0.05, 900);
function dibujar(t) {
  const n = nombres[Math.min(nombres.length - 1, Math.floor(t))]; const [arma, ...tomas] = VISTAS[n]; const ver = new Set(arma().map((o) => o.grupo)); for (const h of Object.values(hechos)) h.grupo.visible = ver.has(h.grupo); acera.visible = /bus|sube|baja|pasaj/.test(n); if (hechos.bus) hechos.bus.explotar(n === 'bus_despiece' ? 1 : 0);
  const D = Math.min(9, tomas[0][2] * 0.5); const c = tomas[0][3]; sol.position.set(c[0] + D * 1.0, c[1] + D * 2.2, c[2] + D * 1.7); sol.target.position.set(...c); Object.assign(sol.shadow.camera, { left: -D, right: D, top: D, bottom: -D, near: 0.1, far: D * 6 }); sol.shadow.camera.updateProjectionMatrix(); sol.shadow.normalBias = D * 0.003;
  r.setScissorTest(true); for (const [i, [az, el, d, m, fov]] of tomas.entries()) { const y = i ? 0 : H / 2; const a = (az * Math.PI) / 180; const e = (el * Math.PI) / 180; cam.fov = fov || 28; cam.near = d / 60; cam.far = d * 60; cam.updateProjectionMatrix(); cam.position.set(m[0] + Math.cos(a) * Math.cos(e) * d, m[1] + Math.sin(e) * d, m[2] + Math.sin(a) * Math.cos(e) * d); cam.lookAt(...m); r.setViewport(0, y, W, H / 2); r.setScissor(0, y, W, H / 2); r.clear(); r.render(escena, cam); }
}
window.__TIMELINE_INFO__ = { idProyecto: '_pruebas/transporte_ciudad', fpsPorDefecto: 30, duracionTotal: nombres.length, beats: [{ id: 'beat_01', inicio: 0, fin: nombres.length, duracion: nombres.length }] };
window.irAFrame = (f, fps) => dibujar(f / fps); dibujar(0.5); window.__VIDEOCODE_LISTO__ = true;
