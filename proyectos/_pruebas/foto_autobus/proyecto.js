// Muestra de 16 s: ella se monta en su bicicleta y arranca; él aborda el autobús y se sienta; los dos se cruzan en marcha.
import * as THREE from 'three';
import { crearAmbienteCiudad, crearCiudad, crearEstela } from '@libreria/ciudad3d/index.js';
import { crearAutobus } from '@libreria/piezas3d/autobus.js';
import { crearBicicleta } from '@libreria/piezas3d/bicicleta.js';
import { arranque, conducir, montarBici, pedalear, seguir, subirAutobus, viajarDePie, viajarSentado } from '@libreria/piezas3d/montar.js';
import { crearPersona } from '@libreria/piezas3d/persona.js';
import { gastar } from '@libreria/piezas3d/desgaste.js';
import { crearAcabado } from '../../../.agents/skills/vc-directo/base/web/luz.js';

setTimeout(async () => { // la página se abre primero y se construye después
const DUR = 16.4, k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.getElementById('app').appendChild(R.domElement);
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 720 / 1280, 0.3, 12000), ciudad = crearCiudad({ semilla: 4, libre: [[72, -6.2, 134, 6.2], [72, 5, 112, 10]] }), amb = crearAmbienteCiudad(escena, R, { acabado: true }), A = crearAcabado(R, 720 * k, 1280 * k); escena.add(ciudad.grupo); amb.hora('dia', ciudad); R.toneMappingExposure = 1.3; amb.hemi.intensity = 0.95; // esta banqueta queda a la sombra de los edificios
const actores = new THREE.Group(); escena.add(actores);
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { const q = lim(x); return q * q * (3 - 2 * q); }, tramo = (t, a, b) => suave((t - a) / (b - a)), mez = (a, b, q) => a + (b - a) * q, mezV = (a, b, q) => a.map((x, i) => mez(x, b[i], q));

/* ---------- reparto */
const persona = (n, alto, o) => { const p = crearPersona(n, o); p.grupo.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(p.cabeza); p.grupo.scale.setScalar(alto / c.max.y); actores.add(p.grupo); return p; };
const ella = persona('ella', 1.66), el = persona('hermano', 1.78), nina = persona('nina', 1.22), madre = persona('madre', 1.60), chofer = persona('vecino', 1.72), amiga = persona('amiga', 1.64);
const bici = crearBicicleta({ tipo: 'paseo', para: ella, color: '#58a79b' }), bus = crearAutobus({ letrero: 'CENTRO', ruta: '12' }), otra = crearBicicleta({ tipo: 'urbana', color: '#c4442e' }); actores.add(bici.grupo, bus.grupo, otra.grupo);
otra.grupo.position.set(106.2, 0.16, 7.2); otra.grupo.rotation.y = 0.25; otra.poner({ pata: 1, direccion: 0.3 });
for (const o of actores.children) gastar(o, { nivel: o === bus.grupo ? 1.5 : 1 });
const alegre = (n = 1) => ({ boca: 0.9 * n, ceja: 0.3 * n, abajo: 0.35 * n });

/* ---------- movimientos: tres planos */
const B = { x: 95, z: 4.64 }, C1 = 4.8, C2 = 12.8, CI = 8.65, plano = (t) => (t < C1 ? 0 : t < C2 ? 1 : 2);
const biciA = (t) => arranque(t + 0.1 - 1.45, 3.4), biciC = (t) => 4.3 * (t - C2), busC = (t) => { const x = Math.max(0, t - C2); return 2.2 * x + 0.35 * x * x; };
let puesto = null, n0 = 0;
/** Personas: una vez por fotograma. */
function cuerpos(t) {
  if (puesto === t) return; puesto = t; const n = plano(t); n0 = n; const camina = n === 2 ? busC(t) : 0; bus.grupo.position.set(B.x + camina, 0, B.z);
  bus.poner({ avance: camina, puertaDelante: n === 2 ? 0 : n === 0 ? 0 : 1, interior: 0.8, faros: 0.5, intermitente: n === 1 && t % 0.8 < 0.4 ? 1 : 0, vaiven: n === 2 ? Math.sin(t * 2.1) * 0.6 : 0, baja: n === 1 ? 1 - tramo(t, 11.6, 12.6) : 0 });
  if (n === 0) { montarBici(ella, bici, t, { t0: -0.1, velocidad: 3.4, via: (m) => [86.4 + m, 2.0, 0], cara: alegre(0.4 + 0.6 * tramo(t, 2, 3)), mira: [0.30 * tramo(t, 2.8, 3.5), 0] }); }
  if (n === 1) { const s = subirAutobus(el, bus, t, { t0: C1 - 0.7, asiento: 'izq1_ventana', desde: [6.2, 3.3], cara: alegre(0.5), mira: [0.55 * tramo(t, 12.0, 12.6), 0] }); window.__DATOS__ = s; }
  if (n === 2) { viajarSentado(el, bus, t, { asiento: 'izq1_ventana', cara: alegre(1), mira: [0.55, 0] }); bici.poner({ avance: biciC(t), direccion: 0.02 * Math.sin(t * 3), ladeo: 0.015 * Math.sin(t * 3) }); bici.grupo.position.set(94.3 + biciC(t), 0, 1.75); pedalear(ella, bici, t, { cara: alegre(1), mira: [-0.7 * tramo(t, 13.4, 14), 0] }); }
  ella.grupo.visible = bici.grupo.visible = n !== 1; el.grupo.visible = n !== 0; conducir(chofer, bus, t, { cara: {}, mira: [n === 1 ? -0.6 * (1 - tramo(t, 7, 7.8)) : 0, 0] }); viajarSentado(nina, bus, t, { asiento: 'izq3_ventana', cara: alegre(1), mira: [0.7, 0] }); viajarSentado(madre, bus, t + 1, { asiento: 'izq3_pasillo', cara: alegre(0.4) }); viajarDePie(amiga, bus, t, { poste: 5, cara: {} });
}
/** Vehículos: se adelantan dentro del fotograma y llevan a su gente con ellos. */
function rueda(t) {
  const T = puesto; if (n0 === 0) { const a = biciA(t); bici.grupo.position.x = 86.4 + a; bici.poner({ ...bici.estado, avance: a }); seguir(ella); }
  if (n0 === 2) { const b = busC(t), a = biciC(t); bus.grupo.position.x = B.x + b; for (const p of [el, nina, madre, chofer, amiga]) seguir(p); bici.grupo.position.x = 94.3 + a; bici.poner({ ...bici.estado, avance: a }); seguir(ella); } return T;
}
/* ---------- cámara */
const camaras = [
  (t) => { const a = biciA(t), q = tramo(t, 1.2, 4.8), x = 86.4 + a; return [[x + mez(2.7, 3.6, q), mez(0.95, 1.25, q), 2.0 - mez(3.1, 2.3, q)], [x + 0.05, mez(0.92, 0.98, q), 1.95], 42]; },
  (t) => { if (t < CI) { const q = tramo(t, C1, CI); return [mezV([103.4, 1.75, 9.3], [102.9, 1.7, 8.7], q), mezV([99.4, 1.2, 6.3], [98.9, 1.3, 5.6], q), 50]; } const q = tramo(t, CI, 11.4); return [mezV([98.05, 1.92, 5.46], [97.58, 1.40, 5.42], q), mezV([97.0, 1.40, 4.55], [96.35, 1.22, 3.85], q), mez(66, 56, q)]; }, // banqueta y luego dentro
  (t) => { const x = 94.3 + biciC(t), q = tramo(t, C2, DUR); return [[x + mez(5.2, 4.6, q), mez(1.35, 1.6, q), mez(-1.7, -2.4, q)], [x + mez(0.2, -0.1, q), 1.22, 2.7], 44]; },
];
ciudad.toma([0, 2.4, 4.7, 5, 6.9, 7.2, 12.7, 13, 14.5, 16.4].map((t) => camaras[plano(t)](t)[0]));
const dibujar = async (t) => {
  const T = Math.max(0, Math.round(t * 30) / 30); cuerpos(T); t = T === C1 || T === C2 || T === CI ? Math.max(t, T) : t; rueda(t); const [o, m, f] = camaras[n0](t); cam.position.set(...o); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.lookAt(...m); amb.seguir(cam, { alcance: 40, t }); ciudad.ver(cam, amb.sol).actualizar(t);
  await A.dibujar(escena, cam, { foto: true, t, sol: amb.sol, hemi: amb.hemi, lugar: { clave: 'calle', centro: [96, 3, 2], soloLugar: () => { actores.visible = false; return () => { actores.visible = true; }; } }, radio: 0.55, contactoK: 0.9, separa: 0.5, rebote: 0.55, desde: 1e6 });
};
window.__TIMELINE_INFO__ = { idProyecto: '_pruebas/foto_autobus', fpsPorDefecto: 30, duracionTotal: 6, beats: [{ id: 'beat_01', inicio: 0, fin: 6, duracion: 6 }] };
const estela = crearEstela(R, cam, { muestras: 8 }); window.__MUESTRA__ = { R, escena, cam, dibujar, ciudad, bus, bici, ella, el };
window.irAFrame = (f, fps) => estela.dibujar(f / fps + 6.4, fps, dibujar);
for (const t of [0, 3, 6, 10, 13.4, 16]) await dibujar(t); puesto = null; await dibujar(0);
window.__VIDEOCODE_LISTO__ = true;
}, 0);
