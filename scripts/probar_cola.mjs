// Pruebas de la cola del canal (npm run probar:cola), en una carpeta temporal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { anotarPublicado, apartarQuietos, calcularCola, pasarAPruebas, ponerEnCola, ponerPrimero, quitarDeCola, siguientePaso, textoCola } from './cola.mjs';
import { cupoLazo, diaTexto, leerPrediccion } from './lazo.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_cola_'));
after(() => fs.rmSync(raiz, { recursive: true, force: true }));
const escribir = (f, x) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), JSON.stringify(x)); };
const video = (id) => { escribir(`proyectos/${id}/prediccion.json`, { lote: 1, tipo: 'formula', retencionPct: 25, cambio: 'x' }); escribir(`proyectos/${id}/proyecto.json`, { titulo: `Título ${id}` }); };
const lazo = JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'reglas/lazo.json'), 'utf8'));
escribir('reglas/lazo.json', { ...lazo, exentos: ['antiguo'] });
for (const id of ['uno', 'dos', 'tres', 'antiguo']) video(id);
const nombres = (l) => l.map((x) => x.id);

test('lo empezado sale por terminar y lo anterior al lazo no sale', () => {
  assert.deepEqual(nombres(calcularCola(raiz).terminar).sort(), ['dos', 'tres', 'uno']);
});

test('el dueño puede poner uno primero', () => {
  ponerPrimero('tres', raiz);
  ponerPrimero('uno', raiz);
  assert.deepEqual(nombres(calcularCola(raiz).terminar).slice(0, 2), ['uno', 'tres']);
  assert.match(siguientePaso(calcularCola(raiz)), /Termina «uno»/);
  assert.throws(() => ponerPrimero('nadie', raiz), /No existe/);
});

test('hay una sola cola: se ordena, se quita y se añade; lo nuevo entra sin mover lo puesto a mano', (t) => {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_cola_unica_'));
  t.after(() => fs.rmSync(r, { recursive: true, force: true }));
  const poner = (f, x) => { fs.mkdirSync(path.dirname(path.join(r, f)), { recursive: true }); fs.writeFileSync(path.join(r, f), JSON.stringify(x)); };
  const enPlan = (id) => { poner(`proyectos/${id}/prediccion.json`, { lote: 1, tipo: 'formula', retencionPct: 25, cambio: 'x' }); poner(`proyectos/${id}/proyecto.json`, { titulo: id }); };
  const cola = () => nombres(calcularCola(r).lista);
  poner('reglas/lazo.json', { ...lazo, exentos: ['viejo'] });
  ['a', 'b', 'c'].forEach(enPlan);
  poner('proyectos/viejo/proyecto.json', { titulo: 'viejo' });
  poner('proyectos/idea/idea.json', { titulo: 'Idea' });
  // Las dos listas de antes se juntan en una.
  poner('reglas/cola.json', { version: 'cola/2', primeros: ['c'], porProducir: ['idea'], publicados: {} });
  assert.equal(cola()[0], 'c');
  assert.ok(cola().includes('idea') && !cola().includes('viejo'));
  ponerEnCola(['idea'], { puesto: 1, raiz: r });
  ponerEnCola(['viejo'], { raiz: r });
  assert.deepEqual([cola()[0], cola().at(-1)], ['idea', 'viejo']);
  const antes = cola();
  ponerEnCola(['c'], { raiz: r }); // ya estaba: no se mueve
  assert.deepEqual(cola(), antes);
  quitarDeCola(['a', 'viejo'], r);
  assert.deepEqual(cola(), antes.filter((x) => !['a', 'viejo'].includes(x)));
  assert.deepEqual(nombres(calcularCola(r).quitados), ['a']);
  const sin = cola();
  enPlan('d');
  assert.deepEqual(cola().filter((x) => x !== 'd'), sin);
  assert.ok(cola().includes('d'));
  ponerEnCola(['a'], { puesto: 2, raiz: r });
  assert.equal(cola()[1], 'a');
  for (const puesto of [0, -1, 1.5, NaN]) assert.throws(() => ponerEnCola(['a'], { puesto, raiz: r }), /puesto/);
  assert.throws(() => quitarDeCola(['viejo'], r), /no está en la cola/);
  anotarPublicado('b', undefined, r);
  assert.ok(!cola().includes('b'));
  assert.throws(() => ponerEnCola(['b'], { raiz: r }), /ya está publicado/);
});

test('un publicado espera su semana y después toca medirlo antes que nada', () => {
  const hoy = Date.now();
  anotarPublicado('dos', diaTexto(hoy), raiz);
  assert.deepEqual(nombres(calcularCola(raiz, hoy).esperar), ['dos']);
  const luego = calcularCola(raiz, hoy + 8 * 86_400_000);
  assert.deepEqual(nombres(luego.medir), ['dos']);
  assert.match(textoCola(luego), /^AHORA TOCA: Mira si «dos»/);
  // Sus capturas valen en cualquier momento: primero hay que leerlas y con eso queda medido.
  fs.mkdirSync(path.join(raiz, 'proyectos/dos/rendimiento'), { recursive: true });
  fs.writeFileSync(path.join(raiz, 'proyectos/dos/rendimiento/a.png'), 'x');
  assert.match(siguientePaso(calcularCola(raiz, hoy)), /Lee las capturas de «dos»/);
  escribir('proyectos/dos/rendimiento/datos.json', { publicado: diaTexto(hoy), capturasLeidas: [{ archivo: 'a.png' }], lecturas: [{ fecha: diaTexto(hoy), vistas: 100, retencionPct: 30 }] });
  const medida = calcularCola(raiz, hoy);
  assert.deepEqual([...nombres(medida.medir), ...nombres(medida.esperar)], []);
  for (const mala of ['ayer', '2026-02-31', '2999-01-01']) assert.throws(() => anotarPublicado('uno', mala, raiz));
});

test('un video del plan quieto y sin publicar pasa solo a pruebas y libera su sitio; los publicados y los recientes, no', () => {
  const dia = 86_400_000;
  const luego = Date.now() + 4 * dia;
  assert.deepEqual(apartarQuietos(raiz), []);
  const reciente = new Date(luego - dia);
  fs.utimesSync(path.join(raiz, 'proyectos/uno/proyecto.json'), reciente, reciente);
  const antes = cupoLazo(raiz).libres;
  assert.deepEqual(apartarQuietos(raiz, luego), ['tres']);
  assert.equal(leerPrediccion('tres', raiz).retirado, true);
  assert.equal(cupoLazo(raiz).libres, antes + 1);
  assert.deepEqual(calcularCola(raiz, luego).pruebas, ['tres']);
  assert.deepEqual(apartarQuietos(raiz, luego), []);
  pasarAPruebas('uno', 'lo pide el dueño', raiz);
  assert.throws(() => pasarAPruebas('dos', 'x', raiz), /ya está publicado/);
  assert.throws(() => pasarAPruebas('uno', 'x', raiz), /ya es de prueba/);
});

test('un Flash 3D con su video sale para publicar; un ensayo, no', (t) => {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_flash3d_'));
  t.after(() => fs.rmSync(r, { recursive: true, force: true }));
  const poner = (f, x) => { fs.mkdirSync(path.dirname(path.join(r, f)), { recursive: true }); fs.writeFileSync(path.join(r, f), JSON.stringify(x)); };
  poner('reglas/lazo.json', { ...lazo, exentos: [] });
  for (const id of ['ventilador', 'directo_ensayo']) { poner(`proyectos/${id}/directo.json`, { partes: [] }); poner(`salida/${id}/${id}.mp4`, 'x'); }
  const cola = calcularCola(r);
  assert.deepEqual(cola.publicar.map((x) => [x.id, x.sinTextos]), [['ventilador', true]]);
  assert.deepEqual(cola.fuera, ['directo_ensayo']);
});
