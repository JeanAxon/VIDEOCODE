// Página del catálogo: construye cada pieza sin argumentos, la mide y la retrata.
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const MODULOS = import.meta.glob('../../utileria/_reuso/**/*.js');
const TEXTOS = import.meta.glob('../../utileria/_reuso/**/*.js', { query: '?raw', import: 'default' });
const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(300, 300); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.localClippingEnabled = true;
const entorno = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const objeto = (r) => (r?.isObject3D ? [r, ''] : ['grupo', 'g', 'raiz', 'group', 'obj', 'mesh'].map((k) => [r?.[k], `.${k}`]).find(([o]) => o?.isObject3D));
const FUERA = new Set(['Mesh', 'SkinnedMesh', 'Line', 'Points', 'Sprite']);

function retratar(o) {
  const s = new T.Scene(); s.background = new T.Color(0xb9c4cc); s.environment = entorno; s.environmentIntensity = .5;
  const sol = new T.DirectionalLight(0xfff0d8, 2.4); s.add(o, sol, sol.target); s.updateMatrixWorld(true);
  const caja = new T.Box3(); let mallas = 0; // un cuerpo con huesos mide según su postura; las hebras de pelo no cuentan
  o.traverse((x) => { let v = true; for (let p = x; p; p = p.parent) v &&= p.visible; if (v && FUERA.has(x.type) && x.geometry) { mallas += 1; if (x.isSkinnedMesh) { if (x.geometry.isInstancedBufferGeometry) return; x.skeleton.update(); x.computeBoundingBox(); } caja.expandByObject(x); } });
  const efecto = o.userData.efecto; // agua, vapor o polvo: sus formas se mueven en la gráfica, así que dice él mismo cuánto ocupa
  if (efecto) caja.set(new T.Vector3(...efecto.min), new T.Vector3(...efecto.max)).applyMatrix4(o.matrixWorld);
  if (!mallas || caja.isEmpty()) return null;
  const t = caja.getSize(new T.Vector3()), c = caja.getCenter(new T.Vector3()), radio = t.length() / 2;
  if (!(radio > .001 && radio < 400)) return null;
  sol.position.copy(c).add(new T.Vector3(.8, 1.4, 1.2).multiplyScalar(radio)); sol.target.position.copy(c);
  const cam = new T.PerspectiveCamera(30, 1, radio / 50, radio * 20); cam.position.copy(c).add(new T.Vector3(.45, .3, 1).normalize().multiplyScalar(radio / Math.sin(Math.PI / 12) * .86)); cam.lookAt(c);
  R.render(s, cam);
  if (efecto) { R.setScissorTest(true); R.setScissor(150, 0, 150, 300); s.background = new T.Color(0x1a2430); R.render(s, cam); R.setScissorTest(false); } // lo translúcido se juzga sobre claro y sobre oscuro
  s.remove(o);
  return { foto: R.domElement.toDataURL('image/jpeg', .85), mide: [t.x, t.y, t.z].map((x) => Number(x.toFixed(radio < .1 ? 4 : 2))), base: Number(caja.min.y.toFixed(2)) };
}
const espera = (p, ms) => Promise.race([p, new Promise((_, no) => { setTimeout(() => no(new Error('tarda demasiado')), ms); })]);

for (const [ruta, abre] of Object.entries(MODULOS)) if (/export const taller\b/.test(await TEXTOS[ruta]())) Object.assign((await abre()).taller, { render: R, entorno });
window.modulos = Object.keys(MODULOS);
window.probar = async (ruta) => {
  const lista = [], fallos = [];
  const falla = (nombre, motivo) => { if (!fallos.some((f) => f.nombre === nombre)) fallos.push({ nombre, motivo: motivo.slice(0, 140) }); };
  const mod = await MODULOS[ruta](), texto = await TEXTOS[ruta]();
  const prueba = async (nombre, llamada, hacer) => {
    try {
      const r = await espera(Promise.resolve(hacer()), 15000), h = objeto(r);
      if (!h) { falla(nombre, 'no devuelve un objeto 3D ni { grupo, ... }'); return false; }
      const f = retratar(h[0]);
      if (f) lista.push({ nombre, llamada: llamada + h[1], ...f, partes: r.isObject3D ? undefined : Object.keys(r).slice(0, 14) });
      else falla(nombre, 'no se ve nada al construirla sin argumentos');
      return Boolean(f);
    } catch (e) { falla(nombre, e.message); return false; }
  };
  if (/\/persona\w*\.js$/.test(ruta) && mod.crearPersona) {
    const nombres = [...(texto.match(/const FICHAS\s*=[\s\S]*?\n\};?/)?.[0] || '').matchAll(/^ {2}(\w+):\s*\{/gm), ...texto.matchAll(/FICHAS\.(\w+) = /g)].map((m) => m[1]);
    for (const k of new Set(nombres)) await prueba(`persona ${k}`, `crearPersona('${k}')`, () => mod.crearPersona(k)) || await prueba(`persona ${k}`, `crearPersona('${k}', { ropa: 'vestido' })`, () => mod.crearPersona(k, { ropa: 'vestido' }));
  } else for (const [n, f] of Object.entries(mod)) {
    if (typeof f !== 'function' || /^[A-Z]/.test(n)) continue;
    if (await prueba(n, `${n}()`, () => f())) continue;
    await prueba(n, `${n}(grupo)`, () => { const g = new T.Group(); f(g); return g; });
  }
  return { lista, fallos: fallos.filter((f) => !lista.some((e) => e.nombre === f.nombre)) };
};
window.__VIDEOCODE_LISTO__ = true;
