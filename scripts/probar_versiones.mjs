// Pruebas de las versiones de un video (npm run probar:versiones), en una carpeta temporal.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { crearAdministracion } from '../interfaz/administracion.mjs';
import { crearDatos } from '../interfaz/datos.mjs';
import { listarRendimiento } from './aprendizajes.mjs';
import { calcularCola } from './cola.mjs';
import { aplicaReparto } from './guardian_reparto.mjs';
import { cupoLazo, motivoPrediccion } from './lazo.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { construirPizarron } from './pizarron.mjs';
import { estadoPrueba, marcarPrueba } from './pruebas.mjs';
import { leerRegistro } from './registro_canal.mjs';
import { crearVersion, leerVersion } from './versiones.mjs';

const GUION = { titulo: 'El pollo naranja', beats: [{ id: 'beat_01', texto: 'El pollo naranja no es natural y tu carnicero lo sabe.' }] };
const huella = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const foto = (dir) => Object.fromEntries(fs.readdirSync(dir, { recursive: true }).filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort().map((f) => [f, huella(path.join(dir, f))]));

function taller(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_versiones_'));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  const poner = (f, x) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), typeof x === 'string' ? x : JSON.stringify(x)); };
  const leer = (f) => JSON.parse(fs.readFileSync(path.join(raiz, f), 'utf8'));
  poner('reglas/lazo.json', { ...JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'reglas/lazo.json'), 'utf8')), exentos: [] });
  poner('reglas/reparto.json', { exentos: ['antiguo'] });
  poner('proyectos/pollo/guion.json', GUION);
  poner('proyectos/pollo/proyecto.json', { id: 'pollo', titulo: GUION.titulo });
  poner('proyectos/pollo/beats/beat_01.js', "import '/proyectos/pollo/utileria/x.js'; import '/proyectos/pollo_naranja/y.js';");
  poner('proyectos/pollo/prediccion.json', { lote: 1, tipo: 'formula', retencionPct: 25, cambio: 'x' });
  poner('proyectos/pollo/rendimiento/captura.png', 'x');
  poner('proyectos/pollo/.snapshots/a.txt', 'x');
  poner('proyectos/pollo/.reparto.json', { version: 'reparto/1', agentes: {}, acciones: {}, permisos: [], archivos: { 'proyecto.json': { autor: 'a', limpio: true, huella: huella(path.join(raiz, 'proyectos/pollo/proyecto.json')).slice(0, 24) } } });
  poner('salida/pollo/pollo.mp4', 'video');
  poner('salida/pollo/cierre.json', { fase: 'terminado', ok: true });
  poner('salida/pollo/audio_tiempos.json', { mezcla: 'salida/pollo/mezcla.wav', duracionTotalSeg: 60, beats: [{ id: 'beat_01', texto: GUION.beats[0].texto, inicioSeg: 0, duracionSeg: 60 }] });
  poner('salida/pollo/cache_audio/beat_01.wav', 'voz');
  poner('reglas/cola.json', { version: 'cola/3', orden: [], publicados: { pollo: '2026-12-20' } });
  const administracion = crearAdministracion({ raiz });
  const rendimiento = { calcular: () => ({ porProyecto: new Map() }) };
  const ficha = async (id) => (await crearDatos({ raiz, administracion, rendimiento }).biblioteca()).find((p) => p.id === id);
  return { raiz, poner, leer, ficha, hay: (f) => fs.existsSync(path.join(raiz, f)) };
}

test('la copia trae el trabajo, no los resultados, y el original no cambia', async (t) => {
  const { raiz, leer, hay, ficha } = taller(t);
  const antes = [foto(path.join(raiz, 'proyectos/pollo')), foto(path.join(raiz, 'salida/pollo'))];
  assert.equal(crearVersion('pollo', { nota: ' que camine mejor ', raiz }), 'pollo_v2');
  assert.deepEqual([foto(path.join(raiz, 'proyectos/pollo')), foto(path.join(raiz, 'salida/pollo'))], antes);
  for (const f of ['proyectos/pollo_v2/guion.json', 'salida/pollo_v2/cache_audio/beat_01.wav']) assert.ok(hay(f), f);
  for (const f of ['proyectos/pollo_v2/prediccion.json', 'proyectos/pollo_v2/rendimiento', 'proyectos/pollo_v2/.snapshots', 'salida/pollo_v2/pollo.mp4', 'salida/pollo_v2/cierre.json']) assert.ok(!hay(f), f);
  assert.equal(leer('proyectos/pollo_v2/proyecto.json').id, 'pollo_v2');
  assert.equal(leer('salida/pollo_v2/audio_tiempos.json').mezcla, 'salida/pollo_v2/mezcla.wav');
  assert.equal(fs.readFileSync(path.join(raiz, 'proyectos/pollo_v2/beats/beat_01.js'), 'utf8'), "import '/proyectos/pollo_v2/utileria/x.js'; import '/proyectos/pollo_naranja/y.js';");
  assert.equal(leer('proyectos/pollo_v2/.reparto.json').archivos['proyecto.json'].huella, huella(path.join(raiz, 'proyectos/pollo_v2/proyecto.json')).slice(0, 24));
  assert.deepEqual([leerVersion('pollo_v2', raiz).de, leerVersion('pollo_v2', raiz).nota], ['pollo', 'que camine mejor']);
  assert.match(construirPizarron('pollo_v2', { raiz }).markdown, /Versión 2 de `pollo`.*que camine mejor/);
  assert.deepEqual(fs.readdirSync(path.join(raiz, 'proyectos')).sort(), ['pollo', 'pollo_v2']);
  const original = await ficha('pollo');
  assert.deepEqual([original.fase, original.titulo], ['publicado', 'Versión 1 · El pollo naranja']);
  assert.deepEqual(original.versiones, [{ id: 'pollo', numero: 1, fase: 'publicado' }, { id: 'pollo_v2', numero: 2, fase: 'produccion' }]);
  const p = await ficha('pollo_v2');
  assert.equal(p.porCorregir, true);
  const pieza = path.join(raiz, 'proyectos/pollo_v2/beats/beat_01.js');
  const luego = new Date(Date.now() + 2000);
  fs.utimesSync(pieza, luego, luego);
  assert.equal((await ficha('pollo_v2')).porCorregir, false);
  assert.deepEqual([p.fase, p.titulo, p.video], ['produccion', 'Versión 2 · El pollo naranja', null]);
});

test('la siguiente se numera sola, también desde una versión', (t) => {
  const { raiz } = taller(t);
  crearVersion('pollo', { raiz });
  assert.equal(crearVersion('pollo_v2', { raiz }), 'pollo_v3');
  assert.equal(leerVersion('pollo_v3', raiz).de, 'pollo_v2');
  assert.equal(crearVersion('pollo', { raiz }), 'pollo_v4');
  // Una que está en la papelera conserva su número.
  fs.mkdirSync(path.join(raiz, 'salida/_papelera/20261229120000000__pollo_v7'), { recursive: true });
  assert.equal(crearVersion('pollo', { raiz }), 'pollo_v8');
});

test('no ocupa sitio en el plan, y con su video nuevo pasa a publicarse y a medirse', async (t) => {
  const { raiz, poner, ficha } = taller(t);
  const { libres } = cupoLazo(raiz);
  crearVersion('pollo', { raiz });
  assert.equal(cupoLazo(raiz).libres, libres);
  assert.equal(motivoPrediccion('pollo_v2', raiz), null);
  assert.deepEqual(calcularCola(raiz).terminar.map((x) => x.id), ['pollo_v2']);
  poner('salida/pollo_v2/pollo_v2.mp4', 'nuevo');
  poner('salida/pollo_v2/cierre.json', { fase: 'terminado', ok: true });
  const despues = new Date(Date.now() + 5000);
  fs.utimesSync(path.join(raiz, 'salida/pollo_v2/pollo_v2.mp4'), despues, despues);
  assert.equal((await ficha('pollo_v2')).fase, 'por_publicar');
  assert.deepEqual(calcularCola(raiz).publicar.map((x) => x.id), ['pollo_v2']);
});

test('una prueba da una prueba, y un video anterior al reparto no lo estrena', (t) => {
  const { raiz, poner } = taller(t);
  poner('proyectos/ensayo/guion.json', GUION);
  marcarPrueba('ensayo', { raiz });
  crearVersion('ensayo', { raiz });
  assert.equal(estadoPrueba('ensayo_v2', raiz), 'prueba');
  assert.equal(leerRegistro(raiz).empezados.ensayo_v2, undefined);
  poner('proyectos/antiguo/guion.json', GUION);
  crearVersion('antiguo', { raiz });
  assert.equal(aplicaReparto('antiguo_v2', raiz), false);
  crearVersion('pollo', { raiz });
  assert.equal(aplicaReparto('pollo_v2', raiz), true);
});

test('un reel anterior a la versión sigue siendo del original', (t) => {
  const { raiz, poner } = taller(t);
  crearVersion('pollo', { raiz });
  // Aunque el original no esté, no se le puede dar a la copia.
  const csv = (dia) => `Identificador de la publicación,Título,Duración (segundos),Hora de publicación,Visualizaciones\n1,${GUION.beats[0].texto},60,${dia} 06:46,100\n`;
  poner('Reportes de rendimiento/Resumen.csv', csv('12/20/2026'));
  const filas = () => listarRendimiento(raiz, { enlazados: false }).filas.map((f) => f.proyecto);
  assert.deepEqual(filas(), ['pollo']);
  fs.rmSync(path.join(raiz, 'proyectos/pollo'), { recursive: true });
  assert.deepEqual(filas(), [null]);
});

test('el reel nuevo es de la versión publicada, y el del original no cambia de dueño', (t) => {
  const { raiz, poner } = taller(t);
  crearVersion('pollo', { raiz });
  const dia = (n) => new Date(Date.now() + n * 86_400_000);
  const texto = (d) => `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  poner('Reportes de rendimiento/Resumen.csv', `Identificador de la publicación,Título,Duración (segundos),Hora de publicación,Visualizaciones\n1,${GUION.beats[0].texto},60,12/20/2026 06:46,100\n2,${GUION.beats[0].texto},60,${texto(dia(4))} 06:46,100\n`);
  const filas = () => Object.fromEntries(listarRendimiento(raiz, { enlazados: false }).filas.map((f) => [f.idPublicacion, f.proyecto]));
  assert.deepEqual(filas(), { 1: 'pollo', 2: 'pollo' }); // la versión aún no tiene video: no puede estar publicada
  poner('salida/pollo_v2/pollo_v2.mp4', 'nuevo');
  assert.deepEqual(filas(), { 1: 'pollo', 2: 'pollo_v2' });
});

test('sin el original, la versión sigue entera', async (t) => {
  const { raiz, ficha } = taller(t);
  crearVersion('pollo', { raiz });
  for (const d of ['proyectos', 'salida']) fs.rmSync(path.join(raiz, d, 'pollo'), { recursive: true });
  const p = await ficha('pollo_v2');
  assert.deepEqual([p.titulo, p.fase, p.versiones.length], ['Versión 2 · El pollo naranja', 'produccion', 1]);
});

test('sin nada hecho o sin existir, se niega y no deja restos', (t) => {
  const { raiz, poner } = taller(t);
  poner('proyectos/idea/idea.json', { titulo: 'Una idea' });
  assert.throws(() => crearVersion('idea', { raiz }), /Todavía no hay nada hecho/);
  assert.throws(() => crearVersion('nada', { raiz }), /No existe/);
  assert.throws(() => crearVersion('../pollo', { raiz }), /Indica/);
  assert.deepEqual(fs.readdirSync(path.join(raiz, 'proyectos')).sort(), ['idea', 'pollo']);
});
