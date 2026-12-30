// Banco de prueba (--paso=banco): una hoja por pieza nueva, antes de usarla en un video, y los fallos que se pueden medir sin mirar.
// La lanza generar.mjs, igual que pagina.js. Celdas: tres cuartos, frente, lado, cerca, fondo claro, fondo oscuro, tamaño real y, si tiene poner(t), cuatro momentos.
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SOLO } from './solo.js';

const MODULOS = import.meta.glob('../../utileria/_reuso/**/*.js');
const TEXTOS = import.meta.glob('../../utileria/_reuso/**/*.js', { query: '?raw', import: 'default' });
const L = 360, R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(L, L); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.localClippingEnabled = true;
const entorno = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const objeto = (r) => (r?.isObject3D ? r : ['grupo', 'g', 'raiz', 'group', 'obj', 'mesh'].map((k) => r?.[k]).find((o) => o?.isObject3D));
const FUERA = new Set(['Mesh', 'SkinnedMesh', 'Line', 'Points', 'Sprite']);
const MEDIO = 0xb9c4cc, CLARO = 0xf1efe9, OSCURO = 0x161d26;
const v = (...a) => new T.Vector3(...a);

function visibles(o) { const l = []; o.traverse((x) => { let ve = FUERA.has(x.type) && Boolean(x.geometry); for (let p = x; p; p = p.parent) ve &&= p.visible; if (ve) l.push(x); }); return l; }
function cajaDe(o) {
  o.updateMatrixWorld(true); const c = new T.Box3(), e = o.userData.efecto;
  if (e) return c.set(v(...e.min), v(...e.max)).applyMatrix4(o.matrixWorld);
  for (const m of visibles(o)) { if (m.isSkinnedMesh) { if (m.geometry.isInstancedBufferGeometry) continue; m.skeleton.update(); m.computeBoundingBox(); } c.expandByObject(m); } // un cuerpo con huesos mide según su postura
  return c;
}
/** Persona de cartón de 1,75 m, o una tarjeta de banco si la pieza es pequeña. */
function medida(alto) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0x59636e, roughness: .9 }), pon = (geo, x, y) => { const o = new T.Mesh(geo, m); o.position.set(x, y, 0); g.add(o); };
  if (alto < .45) { pon(new T.BoxGeometry(.0856, .054, .001), 0, .027); g.userData = { ancho: .0856, dice: 'tarjeta de banco 8,5 cm' }; return g; }
  pon(new T.SphereGeometry(.11, 24, 16), 0, 1.63); pon(new T.CapsuleGeometry(.17, .42, 6, 20), 0, 1.13);
  for (const x of [-1, 1]) { pon(new T.CapsuleGeometry(.07, .74, 6, 14), x * .1, .44); pon(new T.CapsuleGeometry(.045, .52, 6, 12), x * .25, 1.08); }
  g.userData = { ancho: .6, dice: 'persona 1,75 m' }; return g;
}
function dibujar(o, caja, { dir = [.45, .3, 1], fondo = MEDIO, zoom = 1, centro = null, extra = null } = {}) {
  const s = new T.Scene(); s.background = new T.Color(fondo); s.environment = entorno; s.environmentIntensity = .5;
  const c = centro || caja.getCenter(v()), radio = Math.max(.001, caja.getSize(v()).length() / 2);
  const sol = new T.DirectionalLight(0xfff0d8, 2.4); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.normalBias = radio * .01;
  Object.assign(sol.shadow.camera, { left: -radio * 1.3, right: radio * 1.3, top: radio * 1.3, bottom: -radio * 1.3, near: radio * .1, far: radio * 6 });
  sol.position.copy(c).add(v(.8, 1.4, 1.2).multiplyScalar(radio * 1.4)); sol.target.position.copy(c); s.add(o, sol, sol.target); if (extra) s.add(extra);
  const suelo = new T.Mesh(new T.PlaneGeometry(radio * 30, radio * 30).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .3 })); suelo.receiveShadow = true; suelo.position.y = Math.min(0, caja.min.y) - radio * .001; s.add(suelo);
  const cam = new T.PerspectiveCamera(30, 1, radio / 60, radio * 30); cam.position.copy(c).add(v(...dir).normalize().multiplyScalar(radio / Math.sin(Math.PI / 12) * .9 / zoom)); cam.lookAt(c);
  R.render(s, cam); s.remove(o); if (extra) s.remove(extra);
  return R.domElement;
}
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const aux = lienzo(90, 90), ax = aux.getContext('2d', { willReadFrequently: true });
const paso = lienzo(L, L), px = paso.getContext('2d', { willReadFrequently: true });
/** Siempre por el mismo camino (copia y luego reduce): si no, dos imágenes iguales salen algo distintas. */
const puntos = (c) => { px.drawImage(c, 0, 0); ax.drawImage(paso, 0, 0, 90, 90); return ax.getImageData(0, 0, 90, 90).data.slice(); };
/** Cuánto se parecen dos imágenes: parte de los puntos que cambia y cuánto cambian esos. */
function distancia(a, b) { let n = 0, d = 0; for (let i = 0; i < a.length; i += 4) { const x = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (x > 5) { n += 1; d += x; } } return { parte: n / (a.length / 4), cuanto: n ? d / n : 0 }; }
/** Los bordes finos varían unos 9 niveles entre dos dibujos iguales: es ruido de la gráfica, no otra imagen. */
const distinta = (a, b) => { const { parte, cuanto } = distancia(a, b); return parte > .004 && cuanto > 18; };
const sombras = (o) => { for (const m of visibles(o)) if (m.isMesh && !m.material?.transparent) m.castShadow = true; };
/** Grupos de partes que no tocan a los demás: algo que flota. */
function sueltas(o, caja) {
  const margen = caja.getSize(v()).length() * .004, l = visibles(o).filter((m) => m.type === 'Mesh' && !m.isInstancedMesh && !m.isSkinnedMesh).map((m) => new T.Box3().setFromObject(m).expandByScalar(margen));
  if (l.length < 2 || l.length > 400) return [];
  const de = l.map((_, i) => i), raiz = (i) => { while (de[i] !== i) i = de[i]; return i; };
  l.forEach((a, i) => l.forEach((b, j) => { if (j > i && a.intersectsBox(b)) de[raiz(j)] = raiz(i); }));
  const grupos = new Map(); l.forEach((b, i) => { const k = raiz(i); grupos.set(k, (grupos.get(k) || new T.Box3()).union(b)); });
  return [...grupos.values()].filter((b) => b.min.y > caja.min.y + margen * 6).filter((_, i, t) => grupos.size > 1 && t.length);
}

const espera = (p, ms) => Promise.race([p, new Promise((_, no) => { setTimeout(() => no(new Error('tarda demasiado')), ms); })]);
async function hoja(f) {
  const r = await espera(Promise.resolve(f()), 15000), o = objeto(r); if (!o) return null;
  sombras(o);
  const caja = cajaDe(o); if (caja.isEmpty()) throw new Error('no se ve nada al construirla sin argumentos');
  const t = caja.getSize(v()), avisos = [], celdas = [], pon = (c, dice) => { const k = lienzo(L, L); k.getContext('2d').drawImage(c, 0, 0); celdas.push([k, dice]); return k; };
  if (!(t.length() > .002 && t.length() < 800)) throw new Error(`mide ${t.length().toFixed(3)} m: revisa la escala`);
  const base = puntos(pon(dibujar(o, caja), 'tres cuartos'));
  pon(dibujar(o, caja, { dir: [0, .08, 1] }), 'frente'); pon(dibujar(o, caja, { dir: [1, .08, .02] }), 'lado');
  pon(dibujar(o, caja, { zoom: 2.4, centro: caja.getCenter(v()).add(v(0, t.y * .18, t.z * .2)) }), 'de cerca');
  for (const [color, dice] of [[CLARO, 'fondo claro'], [OSCURO, 'fondo oscuro']]) {
    const c = puntos(pon(dibujar(o, caja, { fondo: color }), dice)), nada = new T.Group(), { parte, cuanto } = distancia(c, puntos(dibujar(nada, caja, { fondo: color })));
    if (parte < .01 || cuanto < 14) avisos.push(`sobre ${dice} casi no se ve`);
  }
  const m = medida(Math.max(t.x, t.y, t.z)), junto = caja.clone(); m.position.set(caja.min.x - m.userData.ancho * .75, Math.max(0, caja.min.y), caja.getCenter(v()).z); m.updateMatrixWorld(true); junto.union(new T.Box3().setFromObject(m));
  pon(dibujar(o, junto, { dir: [0, .12, 1], extra: m }), `junto a ${m.userData.dice}`);
  const otra = objeto(await f()); sombras(otra); if (distinta(base, puntos(dibujar(otra, caja)))) avisos.push('construida dos veces sale distinta: quita Math.random');
  if (!o.userData.efecto && caja.min.y < -.01 - t.y * .02) avisos.push(`se hunde ${(-caja.min.y * 100).toFixed(0)} cm bajo el suelo (y = 0)`);
  if (!o.userData.efecto) { const l = sueltas(o, caja).map((b) => `[${b.getCenter(v()).toArray().map((x) => x.toFixed(2)).join(', ')}]`); if (l.length) avisos.push(`${l.length} parte(s) que no tocan nada, en ${l.slice(0, 3).join(' ')}${l.length > 3 ? '…' : ''}`); }
  const mover = ['poner', 'mover', 'animar', 'actualizar'].map((k) => r?.[k]).find((x) => typeof x === 'function'); let mueve = false;
  if (mover) {
    const fotos = [], SEG = [.2, .8, 1.6, 3], todo = caja.clone();
    try { for (const s of SEG) { mover.call(r, s); todo.union(cajaDe(o)); } for (const s of SEG) { mover.call(r, s); const c = lienzo(L, L); c.getContext('2d').drawImage(dibujar(o, todo), 0, 0); fotos.push([c, `segundo ${String(s).replace('.', ',')}`]); } } catch { fotos.length = 0; }
    mueve = fotos.length > 0 && fotos.some(([c], i) => i && distancia(puntos(fotos[i - 1][0]), puntos(c)).parte > .003);
    if (mueve) { mover.call(r, .2); if (distinta(puntos(fotos[0][0]), puntos(dibujar(o, todo)))) avisos.push('el mismo segundo no da la misma imagen'); celdas.push(...fotos); }
  }
  const filas = Math.ceil(celdas.length / 4), h = lienzo(L * 4, L * filas), x = h.getContext('2d'); x.fillStyle = '#333'; x.fillRect(0, 0, h.width, h.height); x.font = '20px sans-serif';
  celdas.forEach(([c, dice], i) => { const px = (i % 4) * L, py = Math.floor(i / 4) * L; x.drawImage(c, px, py); x.fillStyle = 'rgba(0,0,0,.65)'; x.fillRect(px, py, x.measureText(dice).width + 14, 28); x.fillStyle = '#fff'; x.fillText(dice, px + 7, py + 20); });
  let triangulos = 0; for (const p of visibles(o)) triangulos += ((p.geometry.index?.count ?? p.geometry.attributes.position?.count ?? 0) / 3) * (p.count ?? 1);
  if (triangulos > 400000) avisos.push(`${Math.round(triangulos / 1000)} mil triángulos: pesa demasiado`);
  return { foto: h.toDataURL('image/jpeg', .88), mide: t.toArray().map((n) => Number(n.toFixed(2))), avisos, mueve };
}

for (const [ruta, abre] of Object.entries(MODULOS)) if (/export const taller\b/.test(await TEXTOS[ruta]())) Object.assign((await abre()).taller, { render: R, entorno });
window.modulos = Object.keys(MODULOS);
window.probar = async (ruta) => {
  const lista = [], fallos = [];
  for (const [nombre, f] of Object.entries(await MODULOS[ruta]())) {
    if (typeof f !== 'function' || !/^crear/.test(nombre) || (SOLO.length && !SOLO.includes(nombre))) continue;
    try { const h = await hoja(f); if (h) lista.push({ nombre, ...h }); else fallos.push({ nombre, motivo: 'no devuelve un objeto 3D ni { grupo, ... }' }); } catch (e) { fallos.push({ nombre, motivo: e.message.slice(0, 160) }); }
  }
  return { lista, fallos };
};
window.__VIDEOCODE_LISTO__ = true;
