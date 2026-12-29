// Banco del kit de ciudad: cada vista dura un segundo. npm run fotos -- --proyecto=_pruebas/ciudad_3d --pagina=banco --fotos="v:calle"
import * as THREE from 'three';
import { crearAmbienteCiudad, crearCiudad, crearEdificio, crearPuente, crearRascacielos } from '@libreria/ciudad3d/index.js';
import { crearCasa } from '@libreria/casa3d/index.js';
import { crearAcabado } from '../../../../.agents/skills/vc-directo/base/web/luz.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false;
document.getElementById('app').appendChild(R.domElement);
const cam = new THREE.PerspectiveCamera(45, 720 / 1280, 0.5, 12000), mundos = {};
const mundo = (n, fn, o = {}) => (mundos[n] ??= (() => { const e = new THREE.Scene(), a = crearAmbienteCiudad(e, R, o); return { e, a, ...fn(e) }; })());
let final = false, realce = true; // final: con el acabado de cámara del modo directo, como sale en un video
const ciudad = () => mundo(`ciudad${final ? '_final' : ''}${realce ? '' : '_liso'}`, (e) => { const c = crearCiudad({ semilla: 4, realce }); e.add(c.grupo); return { c }; }, { acabado: final });
/** Barrio de casas con la casa habitable en su solar. dentro: true si la cámara va en un cuarto (medidas desde el centro de la casa). */
const barrio = () => mundo(`barrio${final ? '_final' : ''}`, (e) => { const c = crearCiudad({ semilla: 4, casas: true }), casa = c.solar.poner(crearCasa({ tema: 'barrio' })); e.add(c.grupo, casa.grupo); return { c, casa }; }, { acabado: final });
const enBarrio = (hora, p, m, fov, alcance = 40, dentro = false) => (t = 0) => { const w = barrio(), s = w.c.solar, P = [p[0] + s.x, p[1] + s.y, p[2] + s.z], M = [m[0] + s.x, m[1] + s.y, m[2] + s.z]; w.hora = `${hora}${dentro ? 'dentro' : ''}`; w.centro = dentro ? [s.x - 2, s.y + 1.3, s.z + 2.5] : [s.x, 3, s.z + 14]; w.dentro = dentro; w.a.hora(hora, w.c); w.casa.poner({ hora, t }); mirar(P, M, fov); if (dentro) w.casa.ver([P], M); w.a.seguir(cam, { alcance, t }); w.c.toma([P]).ver(cam, w.a.sol).actualizar(t); return w; };
const piezas = () => mundo('piezas', (e) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a9a59b', roughness: 0.95 })); s.receiveShadow = true; e.add(s); return { s, g: {} }; });
const mirar = (p, m, fov = 45) => { cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...m); };
const enCiudad = (hora, p, m, fov, alcance = 130) => (t = 0) => { const w = ciudad(); w.hora = hora; w.a.hora(hora, w.c); mirar(p, m, fov); w.a.seguir(cam, { alcance, t }); w.c.toma([p]).ver(cam, w.a.sol).actualizar(t); return w; };
const pieza = (n, fn, p, m, fov, alcance = 60, suelo = true) => () => { const w = piezas(); w.a.hora('dia'); w.s.visible = suelo; for (const k in w.g) w.g[k].visible = false; (w.g[n] ??= (() => { const g = fn(); w.e.add(g); return g; })()).visible = true; mirar(p, m, fov); w.a.seguir(cam, { alcance }); return w; };
const fila = (l, sep) => () => { const g = new THREE.Group(); l.forEach((o, i) => { o.grupo.position.x = (i - (l.length - 1) / 2) * sep; g.add(o.grupo); }); return g; };

const dosEdificios = fila([crearEdificio({ estilo: 'ladrillo', techo: 'cornisa', plantas: 4, ancho: 13, semilla: 3 }), crearEdificio({ estilo: 'estuco', plantas: 5, ancho: 13, semilla: 5 })], 15);
const VISTAS = {
  edificios: pieza('edificios', () => dosEdificios(), [14, 7, 62], [0, 11, 0], 44),
  edificio_cerca: pieza('edificios', () => dosEdificios(), [-3, 5, 21], [-7, 7, 8], 45),
  rascacielos: pieza('rascacielos', () => fila([crearRascacielos({ tipo: 'escalonado', plantas: 48, semilla: 2 }), crearRascacielos({ tipo: 'cristal', plantas: 46, semilla: 4 }), crearRascacielos({ tipo: 'redondo', plantas: 40, semilla: 6 })], 44)(), [90, 40, 330], [0, 92, 0], 42, 260),
  puente: pieza('puente', () => crearPuente({ largo: 134 }).grupo, [95, 34, 190], [2, 14, 0], 48, 130, false),
  calle: enCiudad('dia', [133.4, 1.8, 54], [137, 13, -60], 62, 90), calle2: enCiudad('atardecer', [68, 2.2, 75], [84, 18, -60], 60, 110),
  avenida: enCiudad('dia', [135, 6, 100], [135.5, 40, -80], 60, 150), sobre_puente: enCiudad('dia', [-52, 5.6, 1.6], [60, 20, -2], 60, 120),
  aerea: enCiudad('dia', [-250, 190, 330], [40, 20, -20], 48, 380), aerea_tarde: enCiudad('atardecer', [-190, 85, 260], [70, 50, -40], 50, 330), aerea_noche: enCiudad('noche', [-190, 95, 260], [70, 45, -40], 50, 330),
  calle_noche: enCiudad('noche', [133.4, 1.8, 54], [137, 13, -60], 62, 90), rio: enCiudad('atardecer', [-30, 3, 150], [20, 22, -20], 58, 180),
  barrio: enBarrio('dia', [-9, 1.7, 21], [1, 2.2, 4], 58, 45), barrio_acera: enBarrio('atardecer', [-19, 1.7, 13.5], [8, 2.4, 8], 58, 50), barrio_alto: enBarrio('dia', [-24, 20, 38], [0, 1, 0], 48, 90), barrio_noche: enBarrio('noche', [8, 1.8, 20], [-1, 2, 4], 58, 45), barrio_sala: enBarrio('dia', [-0.35, 1.55, 0.35], [-3.6, 1.1, 4.4], 62, 13, true),
};
const nombres = Object.keys(VISTAS); let A = null;
window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => {
  const s = f / fps + 1e-6, n = nombres[Math.min(nombres.length - 1, Math.floor(s))]; R.info.reset();
  final = true; const w = VISTAS[n](s); final = false; if (!w.c) { R.setRenderTarget(null); R.render(w.e, cam); return; }
  const k = window.devicePixelRatio; A ??= crearAcabado(R, 720 * k, 1280 * k); await A.dibujar(w.e, cam, { sol: w.a.sol, hemi: w.a.hemi, lugar: { clave: w.hora, centro: w.centro || [135, 8, 30], soloLugar: () => () => {} }, radio: w.dentro ? 0.35 : 1.6, contactoK: 1, desde: 1e6, separa: w.dentro ? 0.12 : 1.2, rebote: 0.5 });
};
/** Compara dibujar la ciudad entera con dibujar solo lo visible, en la misma vista. */
window.medirCiudad = (vista, tope = 2000, conRealce = true) => {
  realce = conRealce;
  const gl = R.getContext(), px = new Uint8Array(4), w = VISTAS[vista](), una = () => { R.info.reset(); w.c.ver(cam, w.a.sol); R.render(w.e, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const caso = (si) => { w.c.recortar(si); for (let i = 0; i < 4; i += 1) una(); const l = [], fin = performance.now() + tope; while (l.length < 40 && (l.length < 5 || performance.now() < fin)) { const t = performance.now(); una(); l.push(performance.now() - t); } l.sort((x, y) => x - y); return { ms: +l[l.length >> 1].toFixed(1), muestras: l.length, ordenes: R.info.render.calls, triangulos: R.info.render.triangles, ...w.c.datos() }; };
  const visible = caso(true), entera = caso(false); w.c.recortar(true);
  return { vista, memoriaMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6), geometrias: R.info.memory.geometries, visible, entera };
};
/** Cuántos píxeles cambian al recortar: debe dar 0 (nada visible ni ninguna sombra perdida). */
window.compararCiudad = (vista) => {
  const gl = R.getContext(), W = R.domElement.width, H = R.domElement.height, w = VISTAS[vista](1), foto = (si) => { w.c.recortar(si).ver(cam, w.a.sol); R.render(w.e, cam); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
  const a = foto(true), b = foto(false); w.c.recortar(true); let distintos = 0, peor = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d) distintos += 1; peor = Math.max(peor, d); } return { vista, distintos, peor };
};
/** La vista recién abierta y la misma tras recorrer otras deben ser iguales: el video se reparte entre páginas. Debe dar 0. */
window.ordenCiudad = (vista, antes = ['aerea', 'sobre_puente', 'calle_noche']) => {
  const gl = R.getContext(), W = R.domElement.width, H = R.domElement.height, foto = () => { const w = VISTAS[vista](1); R.setRenderTarget(null); R.render(w.e, cam); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
  delete mundos[`ciudad${realce ? "" : "_liso"}`]; const a = foto(); delete mundos[`ciudad${realce ? "" : "_liso"}`]; for (const v of antes) if (v !== vista) VISTAS[v](1); const b = foto(); let distintos = 0, peor = 0, donde = null; const caja = [W, H, 0, 0]; for (let i = 0; i < a.length; i += 1) { const d = Math.abs(a[i] - b[i]); if (!d) continue; distintos += 1; const x = (i >> 2) % W, y = H - 1 - Math.floor((i >> 2) / W); caja[0] = Math.min(caja[0], x); caja[1] = Math.min(caja[1], y); caja[2] = Math.max(caja[2], x); caja[3] = Math.max(caja[3], y); if (d > peor) { peor = d; donde = [x, y]; } } return { vista, distintos, peor, caja, donde };
};
/** El primer dibujo de una página nueva frente a los siguientes, sin cambiar nada. Debe dar 0. */
window.primeraCiudad = (vista, preparar = false) => {
  const gl = R.getContext(), W = R.domElement.width, H = R.domElement.height, w = VISTAS[vista](1); if (preparar) for (const m of Object.values(w.c.materiales)) for (const k of ['map', 'roughnessMap', 'bumpMap', 'emissiveMap', 'normalMap']) if (m[k]) R.initTexture(m[k]);
  const foto = () => { R.setRenderTarget(null); R.render(w.e, cam); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; }, l = [foto(), foto(), foto()], dif = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) n += 1; return n; };
  return { vista, preparar, primera_segunda: dif(l[0], l[1]), segunda_tercera: dif(l[1], l[2]) };
};
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
