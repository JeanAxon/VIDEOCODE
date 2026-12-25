// Muestra en 3D procedural: el gancho contado con la comida. Cuatro planos, corte seco en su palabra.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { crearSubtitulosLab } from '@libreria/laboratorio2d/subtitulos.js';
import * as C from './comida.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
await precargarFuentes('/libreria/fuentes');
const base = crearEscenaBase({ contenedor, colorFondo: 0x170703, tipoCamara: 'perspectiva', fov: 30, grosorContorno: 0 });
const { escena, camara, renderizador } = base;
[...escena.children].forEach((o) => { if (o !== camara) escena.remove(o); });
renderizador.toneMapping = THREE.ACESFilmicToneMapping; renderizador.toneMappingExposure = 1.08;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
escena.environment = C.crearReflejos(renderizador);

const luz = new THREE.SpotLight('#ffe3bd', 420, 40, 0.5, 0.7, 2); luz.position.set(-4.5, 9.5, 3.5); luz.castShadow = true;
luz.shadow.mapSize.set(2048, 2048); luz.shadow.camera.near = 3; luz.shadow.camera.far = 25; luz.shadow.bias = -0.0004; luz.shadow.normalBias = 0.02; luz.shadow.radius = 5;
const contra = new THREE.SpotLight('#ff9a4a', 260, 40, 0.6, 0.8, 2); contra.position.set(4.5, 5, -6.5);
const relleno = new THREE.HemisphereLight('#ffe6cc', '#4a2412', 0.5);
const frente = new THREE.DirectionalLight('#fff0dc', 0.5); frente.position.set(0.6, 2.2, 9); escena.add(frente, luz, luz.target, contra, contra.target, relleno);

const { paso, azar } = C, fondoCalido = C.crearFondo(true), fondoFrio = C.crearFondo(false);
escena.add(fondoCalido, fondoFrio);
const poner = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const PISO = 0.52; // altura del centro de un bocado apoyado

// Plano 1: el cuchillo parte la costra
const p1 = new THREE.Group(), hero = C.crearBocado({ semilla: 2, adornos: 30 }), cuchillo = C.crearCuchillo(), migas = C.crearMigas(95, 3), vapor1 = C.crearVapor(7, 0.26);
hero.g.scale.setScalar(1.15); p1.add(C.crearTabla(), poner(C.crearMesa(), 0, -0.33, 0), hero.g, cuchillo, migas.malla, vapor1.g);
// Plano 2: el plato del restaurante
const banosPlato = [];
const p2 = new THREE.Group(), monton = new THREE.Group(), chorro2 = C.crearChorro(0.12), vapor2 = C.crearVapor(8, 0.22);
[[0, 0, 0, 0], [1.45, 0, 0.25, 1], [-1.4, 0, 0.35, 2], [0.65, 0, 1.35, 3], [-0.75, 0, 1.4, 1], [0.8, 0, -1.2, 2], [-0.8, 0, -1.15, 3], [0.62, 0.92, 0.45, 2], [-0.66, 0.9, 0.55, 3], [0, 0.95, -0.55, 1], [0.02, 1.68, 0.2, 0]].forEach(([x, y, z, k], i) => {
  const { g: b, banos } = C.crearEntero(4 + k, { bano: i > 6 }); banosPlato.push(...banos.map((v) => ({ v, tope: i === 10 ? 1.05 : 0.62 }))); b.position.set(x, 0.5 + y, z); b.rotation.set(0, i * 1.7, 0); b.scale.setScalar(0.76); monton.add(b);
});
const rodajas = [[-1.95, 0.62, 1.05, 0.95, 0.5], [2.0, 0.62, 0.75, 0.95, -0.55], [1.75, 0.6, -1.2, 0.9, -0.4]].map(([x, y, z, r, inc]) => { const m = poner(C.crearRodaja(r), x, y, z); m.rotation.set(0.95, 0, inc); return m; });
p2.add(poner(C.crearMesa('#4a2210', '#140602'), 0, 0, 0), C.crearPlato('#20282c', 3.05), poner(C.crearCharco(2.1, C.salsa, 2, 0.09), 0, 0.05, 0), monton, ...rodajas, chorro2.m, vapor2.g);
// Plano 3: el de casa, blando
const p3 = new THREE.Group(), blando = C.crearBocado({ semilla: 9, crujiente: false, adornos: 0, sy: 0.74, sx: 1.2, sz: 1 }), cuchillo3 = C.crearCuchillo(), charco3 = C.crearCharco(1.75, C.salsaAguada, 5, 0.06);
p3.add(poner(C.crearMesa('#8b8176', '#4a4038'), 0, 0, 0), C.crearPlato('#e9e6df', 2.9), poner(charco3, 0, 0.05, 0), blando.g, cuchillo3);
// Plano 4: los dos cortes y la misma salsa
const p4 = new THREE.Group(), duo = [C.crearBocado({ semilla: 2, adornos: 0 }), C.crearBocado({ semilla: 9, crujiente: false, adornos: 0, sy: 0.74, sx: 1.2, sz: 1 })].map(({ mitades }) => mitades[0]);
const chorros = [C.crearChorro(0.1), C.crearChorro(0.1)], charcos = [C.crearCharco(1, C.salsa, 3, 0.07), C.crearCharco(1.1, C.salsa, 8, 0.05)];
const SITIOS = [[0.0, 2.02, -1.1], [0, 0, 0]]; void SITIOS;
p4.add(C.crearTabla(), poner(C.crearMesa(), 0, -0.33, 0), ...chorros.map((c) => c.m), ...charcos);
duo.forEach(({ g }, i) => { g.position.set(i ? 0.98 : -0.98, i ? 0.45 : PISO, 0.2); g.rotation.y = -Math.PI / 2 + (i ? -0.1 : 0.16); g.scale.setScalar(i ? 0.98 : 1.05); p4.add(g); });
const planos = [p1, p2, p3, p4]; planos.forEach((g) => escena.add(g));

// Letras 2D
const capa = document.createElement('div'); Object.assign(capa.style, { position: 'absolute', inset: '0', zIndex: 5000, pointerEvents: 'none' }); contenedor.appendChild(capa);
const letra = (y, tam, color) => { const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: '40px', width: '640px', top: `${y}px`, textAlign: 'center', color, font: `800 ${tam}px/1.04 'Bricolage Grotesque','Montserrat',sans-serif`, letterSpacing: '-1px', textShadow: '0 3px 0 rgba(20,6,0,.55), 0 6px 26px rgba(20,6,0,.75)' }); capa.appendChild(d); return d; };
const titular = letra(84, 62, '#fff7ea'), rotulos = [letra(372, 50, '#ffd36b'), letra(372, 50, '#e3e6e8')];
titular.textContent = '¿Por qué el tuyo no cruje así?'; rotulos[0].textContent = 'Crujiente'; rotulos[1].textContent = 'Blando';
Object.assign(rotulos[0].style, { left: '60px', width: '290px' }); Object.assign(rotulos[1].style, { left: '370px', width: '290px' });
const capaSub = document.createElement('div'); Object.assign(capaSub.style, { position: 'absolute', inset: '0' }); capa.appendChild(capaSub);
const subtitulos = crearSubtitulosLab(capaSub, anclas.beat_01, { enfasis: ['cruje', 'blando', 'salsa'] });

const T = { cruje: 0.25, naranja: 1.5, tuyo: 3.25, blando: 4.13, solo: 4.69, salsa: 5.63 };
const mirar = (pos, obj, foco, radio = 9) => {
  camara.position.set(...pos); camara.lookAt(...obj); camara.updateMatrixWorld(true);
  const d = new THREE.Vector3(); camara.getWorldDirection(d);
  for (const f of [fondoCalido, fondoFrio]) { f.position.copy(camara.position).addScaledVector(d, 32); f.quaternion.copy(camara.quaternion); }
  base.configurarDesenfoqueOptico({ activo: true, autoFoco: false, distanciaFoco: foco ?? camara.position.distanceTo(new THREE.Vector3(...obj)), zonaNitida: 2.2, rangoDesenfoque: 7, radioMaxPx: radio, bloomIntensidad: 0.12, vinetaIntensidad: 0.5, granoIntensidad: 0 });
};
const mz = THREE.MathUtils.lerp;

const { id, duracion } = manifiesto.beats[0];
const gancho = { id, duracion, actualizar(ctx, t) {
  const n = t < T.naranja ? 0 : t < T.tuyo ? 1 : t < T.solo ? 2 : 3;
  planos.forEach((g, i) => { g.visible = i === n; }); fondoFrio.visible = n === 2; fondoCalido.visible = n !== 2;
  luz.color.set(n === 2 ? '#e6eef2' : '#ffe3bd'); contra.intensity = n === 2 ? 60 : 260; relleno.intensity = n === 2 ? 0.8 : 0.5;
  if (n === 0) {
    const q = t - T.cruje, corte = paso(0, 0.1, q), abre = 1 - Math.pow(1 - paso(0.06, 0.8, q), 2);
    hero.mitades.forEach(({ bano }) => { bano.malla.visible = false; }); hero.g.position.y = PISO * 1.15; hero.g.rotation.y = 0.1;
    hero.mitades.forEach(({ g }, k) => { const s = k ? 1 : -1; g.position.set(s * (0.03 * corte + 0.62 * abre), 0, abre * (k ? -0.35 : 0.25)); g.rotation.set(0, s * abre * (k ? 0.95 : 1.2), -s * 0.05 * corte); });
    const baja = mz(1.02, 0.02, corte) + 3.4 * paso(0.18, 0.6, q); cuchillo.position.set(0.02, baja, -0.25); cuchillo.rotation.x = -0.1 * (1 - corte);
    migas.poner(q); vapor1.g.visible = q > 0.15; vapor1.poner(t);
    const s = q > 0 && q < 0.3 ? Math.sin(q * 90) * 0.035 * (1 - q / 0.3) : 0;
    mirar([2.4 - t * 0.7, 3.2, 9 + t * 0.8 + s], [0 + s, 0.45, 0.1]);
  } else if (n === 1) {
    const q = t - T.naranja; p2.rotation.y = 0.15 + q * 0.16; vapor2.poner(t + 2);
    banosPlato.forEach(({ v, tope }) => { v.value = mz(-0.3, tope, paso(tope > 1 ? 0.15 : 0.5, 1.6, q)); }); chorro2.poner(t, 6.5, mz(6.5, 2.1, paso(0, 0.22, q)), true); chorro2.m.position.set(0.05, 0, 0.25);
    mirar([0.3, 5.1 - q * 0.5, 11.3 - q * 1.1], [0, 1.0, 0.1]);
  } else if (n === 2) {
    const q = t - T.tuyo, hunde = paso(0.35, 0.95, q), r = 1 + 0.12 * hunde;
    blando.mitades.forEach(({ bano }) => { bano.malla.visible = false; }); blando.g.position.y = 0.08 + 0.44 * (1 - 0.34 * hunde); blando.g.scale.set(r, 1 - 0.34 * hunde, r); blando.g.rotation.y = 0.35;
    blando.mitades.forEach(({ g }, k) => { const s = k ? 1 : -1; g.rotation.z = s * 0.13 * hunde; g.position.set(0, 0, 0); });
    charco3.scale.set(1 + 0.16 * hunde, 1, 1 + 0.16 * hunde); cuchillo3.position.set(0.02, mz(2.1, 0.62, hunde), -0.3); cuchillo3.rotation.set(0.0, 0.35, 0);
    mirar([1.9, 3.3, 8.6 - q * 0.6], [0, 0.55, 0]);
  } else {
    const q = t - T.solo, cae = paso(0.3, 0.6, q), av = mz(-0.3, 1.0, paso(0.55, 2.0, q));
    duo.forEach(({ bano }, i) => { bano.avance.value = av; chorros[i].m.position.set(i ? 1.5 : -1.5, 0, -0.35); chorros[i].poner(t + i, 6.5, mz(6.5, i ? 0.95 : 1.15, cae), q > 0.3); charcos[i].position.set(i ? 1.0 : -1.0, 0, -0.1); charcos[i].scale.setScalar(Math.max(0.001, paso(0.9, 2.1, q))); });
    mirar([0, 3.0, 13.2 - q * 0.6], [0, 0.75, 0], undefined, 0);
  }
  titular.style.opacity = n === 3 || n === 0 ? 1 : 0; rotulos.forEach((r, i) => { r.style.opacity = n === 3 ? paso(0.1 + i * 0.25, 0.3 + i * 0.25, t - T.solo) : 0; });
  void azar; subtitulos.poner(t);
} };
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30, postproceso: 'ninguno' });
