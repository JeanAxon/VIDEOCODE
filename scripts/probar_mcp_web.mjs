// Pruebas del MCP para chats web (npm run probar:mcp). Usa un video falso en una carpeta temporal: no abre el túnel,
// no toca la clave real ni los proyectos.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { crearServidor, crearTaller } from './mcp_web.mjs';
import { preparar, rutas } from './modo_chat.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

const CLAVE = 'clave-de-prueba';
const anotado = [];
const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_mcp_'));
const r = rutas('video', raiz);
let servidor;
let base;
let crear;
let viva = false; // ¿la producción falsa sigue en marcha?
const lanzadas = [];
let revisar; // cada prueba decide qué contesta la revisión

before(async () => {
  fs.mkdirSync(path.join(raiz, 'reglas'));
  fs.mkdirSync(path.join(raiz, 'proyectos'));
  fs.writeFileSync(path.join(raiz, 'reglas/reparto.json'), '{"exentos":[]}');
  for (const f of ['estilos.json', 'lazo.json']) fs.copyFileSync(path.join(RAIZ_REPO, 'reglas', f), path.join(raiz, 'reglas', f));
  assert.throws(() => crearTaller({ id: 'video', raiz }), /no es un video empezado/);
  assert.throws(() => crearTaller({ id: '../otro', raiz }), /no es un video empezado/);
  const taller = crearTaller({ raiz, crear: (...x) => crear(...x), revisar: (...x) => revisar(...x), viva: () => viva, lanzar: (id, opciones, registro, automatico) => { lanzadas.push(automatico ? 'auto' : opciones); fs.writeFileSync(registro, 'empieza\n'); viva = true; return 1; } });
  servidor = crearServidor({ clave: CLAVE, taller, anotar: (t) => anotado.push(t) });
  await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
after(() => {
  servidor.close();
  fs.rmSync(raiz, { recursive: true, force: true });
});

const enviar = (cuerpo, ruta = `/${CLAVE}/mcp`) =>
  fetch(base + ruta, { method: 'POST', body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) });
const pedir = async (method, params) => (await enviar({ jsonrpc: '2.0', id: 1, method, params })).json();
const llamar = async (name, args = {}) => {
  const { result } = await pedir('tools/call', { name, arguments: args });
  return { texto: result.content[0].text, error: result.isError };
};

test('saludo y versión del protocolo', async () => {
  const igual = await pedir('initialize', { protocolVersion: '2025-06-18', clientInfo: { name: 'x' } });
  assert.equal(igual.result.protocolVersion, '2025-06-18');
  assert.equal((await pedir('initialize', { protocolVersion: '1999-01-01' })).result.protocolVersion, '2025-11-25');
  assert.equal((await enviar({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202);
});

test('solo hay las acciones previstas', async () => {
  const { result } = await pedir('tools/list');
  assert.deepEqual(result.tools.map((t) => t.name), ['preparar_ideas', 'empezar_video', 'pedir_encargo', 'entregar_guion', 'producir_video', 'abrir_video', 'ver_cola', 'anotar_en_cola', 'ver_estado']);
  assert.ok((await pedir('tools/call', { name: 'producir' })).error);
});

test('de la idea al video empezado', async () => {
  for (const x of ['pedir_encargo', 'entregar_guion', 'producir_video']) assert.match((await llamar(x)).texto, /ningún video empezado/);
  fs.mkdirSync(path.join(raiz, 'proyectos/viejo'));
  fs.writeFileSync(path.join(raiz, 'proyectos/viejo/proyecto.json'), '{"titulo":"Un video anterior"}');
  const ideas = (await llamar('preparar_ideas')).texto;
  assert.match(ideas, /- Un video anterior/);
  assert.match(ideas, /perdida_inmediata/);

  crear = async () => assert.fail('no debe crear nada con datos malos');
  const recetas = 'amenaza: el ladrón espera a que se vaya; perdida_inmediata: el saldo ya bajó ese día';
  assert.match((await llamar('empezar_video', { tema: 'corto', recetas })).texto, /10 a 200/);
  assert.match((await llamar('empezar_video', { tema: 'Un tema de prueba', recetas: 'inventada: motivo bastante largo' })).texto, /Revisa/);

  crear = async (id, tema) => {
    assert.match(id, /^[a-z0-9_]+$/);
    preparar({ id: 'video', tema, raiz });
    fs.symlinkSync(path.join(raiz, 'proyectos/video'), path.join(raiz, 'proyectos', id));
    return { ok: true, dicho: '' };
  };
  const hecho = await llamar('empezar_video', { tema: 'Un tema de\nprueba', recetas });
  assert.ok(!hecho.error, hecho.texto);
  assert.match(hecho.texto, /TEMA: Un tema de prueba/);
  assert.match((await llamar('empezar_video', { tema: 'Otro tema distinto', recetas })).texto, /Hay un video a medias/);
});

test('el recorrido entero: encargo, fallos, corrección y aprobación del dueño', async () => {
  const encargo = await llamar('pedir_encargo');
  assert.match(encargo.texto, /TEMA: Un tema de prueba/);
  assert.match(encargo.texto, /entregar_guion/);
  assert.match((await llamar('ver_estado')).texto, /primera entrega/);

  revisar = async (id, archivo) => {
    assert.equal(id, 'tema_prueba');
    assert.equal(fs.readFileSync(archivo, 'utf8'), '{"a":1}');
    fs.writeFileSync(r.corregir, 'Beat 3: falta una acción');
    return { ok: false, dicho: '' };
  };
  assert.match((await llamar('entregar_guion', { respuesta: '{"a":1}' })).texto, /Beat 3/);
  assert.match((await llamar('ver_estado')).texto, /Beat 3/);

  revisar = async () => {
    fs.rmSync(r.corregir);
    fs.writeFileSync(r.leer, 'guion');
    return { ok: true, dicho: '' };
  };
  assert.match((await llamar('entregar_guion', { respuesta: '{}' })).texto, /Pregúntale si lo aprueba[^]*guion$/);
});

test('aprobar, producir, ver los fotogramas y recibir el video', async () => {
  const suyas = rutas('tema_prueba', raiz);
  const registro = path.join(r.chat, 'produccion.log');
  const parar = (texto) => { fs.appendFileSync(registro, `${texto}\n`); viva = false; };
  const producir = (aprueba, palabras_del_dueno) => llamar('producir_video', { aprueba, palabras_del_dueno });

  // Nada se aprueba sin las palabras del dueño ni antes de tiempo.
  assert.match((await producir('guion')).texto, /palabras_del_dueno/);
  assert.ok((await producir('fotogramas', 'sí')).error);
  assert.ok((await producir('nada')).error);
  assert.equal(lanzadas.length, 0);

  assert.match((await producir('guion', 'sí, me gusta')).texto, /En marcha/);
  assert.deepEqual(lanzadas.at(-1), ['--aprobar-guion']);
  assert.match(fs.readFileSync(path.join(r.chat, 'aprobaciones.txt'), 'utf8'), /guion · desde el chat web · «sí, me gusta»/);
  fs.writeFileSync(path.join(r.base, 'proyecto.json'), '{"lecturaEnFrioRevision":{"aprobado":true}}');
  assert.match((await llamar('ver_estado')).texto, /se está produciendo/);
  assert.ok((await producir('nada')).error);
  assert.ok((await llamar('entregar_guion', { respuesta: '{}' })).error);

  // Un fallo de red se puede repetir.
  parar('[chat] Timeout de Colab');
  assert.match((await llamar('ver_estado')).texto, /se detuvo[^]*Timeout/);
  await producir('nada');
  assert.deepEqual(lanzadas.at(-1), []);

  fs.mkdirSync(suyas.salida, { recursive: true });
  fs.writeFileSync(path.join(suyas.salida, 'ver_beats.png'), 'foto');
  parar('[chat] Fotogramas listos en salida/tema_prueba/ver_beats.png.');
  const fotos = (await llamar('ver_estado')).texto;
  const ruta = /\/ver\/[\w-]+\/fotogramas\.png/.exec(fotos)[0];
  assert.equal(await (await fetch(base + ruta)).text(), 'foto');
  assert.equal((await fetch(base + ruta.replace(/ver\/[\w-]+/, 'ver/otra'))).status, 404);
  assert.equal((await fetch(base + ruta.replace('fotogramas.png', 'video.mp4'))).status, 404);
  assert.ok((await producir('nada')).error);

  await producir('fotogramas', 'apruebo');
  assert.deepEqual(lanzadas.at(-1), ['--aprobar-fotogramas']);
  fs.writeFileSync(path.join(suyas.salida, 'tema_prueba.mp4'), '0123456789');
  fs.writeFileSync(path.join(r.base, 'publicacion.md'), 'texto para redes');
  parar('[chat] Video terminado: salida/tema_prueba/tema_prueba.mp4');
  const fin = (await llamar('ver_estado')).texto;
  assert.match(fin, /texto para redes/);
  const video = base + /\/ver\/[\w-]+\/video\.mp4/.exec(fin)[0];
  const trozo = await fetch(video, { headers: { range: 'bytes=2-4' } });
  assert.deepEqual([trozo.status, trozo.headers.get('content-range'), await trozo.text()], [206, 'bytes 2-4/10', '234']);
  assert.equal(await (await fetch(video, { headers: { range: 'bytes=-3' } })).text(), '789');
  assert.equal((await fetch(video, { headers: { range: 'bytes=50-' } })).status, 416);

  // Un cambio pedido después: si el texto sigue aprobado, se continúa sin volver a preguntar por él.
  revisar = async () => ({ ok: true, dicho: '' });
  assert.match((await llamar('entregar_guion', { respuesta: '{}' })).texto, /aprueba=nada/);
  assert.match((await llamar('ver_estado')).texto, /Sigue con producir_video/);
});

test('en automático no pide aprobaciones y la producción empieza sola', async () => {
  const recetas = 'amenaza: el ladrón espera a que se vaya; perdida_inmediata: el saldo ya bajó ese día';
  assert.ok((await llamar('empezar_video', { tema: 'Un video sin preguntas', recetas, modo: 'otro' })).error);
  crear = async (id, tema, _, automatico) => {
    assert.equal(automatico, true);
    preparar({ id, tema, raiz, modo: 'auto' });
    fs.appendFileSync(rutas(id, raiz).pegar, '\nDÓNDE SE ESCRIBE\n- proyectos/x/chat/respuesta.json');
    return { ok: true, dicho: '' };
  };
  const { texto } = await llamar('empezar_video', { tema: 'Un video sin preguntas', recetas, modo: 'automatico' });
  assert.match(texto, /en automático[^]*no pidas ninguna aprobación/);
  assert.doesNotMatch(texto, /DÓNDE SE ESCRIBE/);
  const suyas = rutas(/«(\w+)»/.exec(texto)[1], raiz);
  const antes = lanzadas.length;
  revisar = async () => {
    fs.writeFileSync(suyas.leer, 'guion');
    return { ok: true, dicho: '' };
  };
  assert.match((await llamar('entregar_guion', { respuesta: '{}' })).texto, /haciendo solo/);
  assert.deepEqual(lanzadas.slice(antes), ['auto']);

  // Si se corta, se sigue; nunca pide una aprobación.
  viva = false;
  assert.match((await llamar('ver_estado')).texto, /se detuvo/);
  assert.ok((await llamar('producir_video', { aprueba: 'guion', palabras_del_dueno: 'sí' })).error);
  assert.match((await llamar('producir_video', { aprueba: 'nada' })).texto, /En marcha/);
  viva = false;
  await llamar('abrir_video', { nombre: 'tema_prueba' });
});

test('retoma un video de la lista y ningún otro', async () => {
  assert.match((await llamar('abrir_video')).texto, /- tema_prueba/);
  assert.doesNotMatch((await llamar('abrir_video')).texto, /viejo/);
  assert.ok((await llamar('abrir_video', { nombre: 'viejo' })).error);
  assert.ok((await llamar('abrir_video', { nombre: '../viejo' })).error);
  assert.match((await llamar('abrir_video', { nombre: 'tema_prueba' })).texto, /Abierto/);
});

test('una entrega vacía, doble o que falla no rompe nada ni enseña rutas de la PC', async () => {
  assert.ok((await llamar('entregar_guion')).error);
  let soltar;
  revisar = () => new Promise((listo) => { soltar = () => listo({ ok: false, dicho: `error en ${raiz}/proyectos/video` }); });
  const primera = llamar('entregar_guion', { respuesta: '{}' });
  while (!soltar) await new Promise((x) => setTimeout(x, 5));
  assert.match((await llamar('entregar_guion', { respuesta: '{}' })).texto, /entrega anterior/);
  soltar();
  const { texto, error } = await primera;
  assert.ok(error);
  assert.ok(texto.includes('No se pudo revisar') && !texto.includes(raiz));
});

test('la cola se ve y se anota desde el chat', async () => {
  assert.match((await llamar('ver_cola')).texto, /^AHORA TOCA: /);
  assert.match((await llamar('anotar_en_cola', { nombre: 'viejo', que: 'primero' })).texto, /Anotado/);
  for (const que of ['quitar', 'poner']) assert.match((await llamar('anotar_en_cola', { nombre: 'viejo', que })).texto, /Anotado/);
  for (const malo of [{ nombre: '../x', que: 'primero' }, { nombre: 'viejo', que: 'borrar' }, { nombre: 'viejo', que: 'publicado', fecha: '2999-01-01' }]) assert.ok((await llamar('anotar_en_cola', malo)).error);
});

test('rechaza enlaces sin clave, otros métodos y mensajes malos', async () => {
  assert.equal((await enviar({}, '/mcp')).status, 404);
  assert.equal((await enviar({}, '/otra/mcp')).status, 404);
  assert.equal((await fetch(`${base}/.well-known/oauth-protected-resource`)).status, 404);
  assert.equal((await fetch(`${base}/${CLAVE}/mcp`)).status, 405);
  assert.equal((await enviar('{')).status, 400);
  assert.equal((await enviar('x'.repeat(300 * 1024))).status, 413);
  for (const malo of [null, 5, [], {}]) assert.equal((await (await enviar(malo)).json()).error.code, -32600);
  assert.ok(anotado.every((linea) => !linea.includes(CLAVE)));
});
