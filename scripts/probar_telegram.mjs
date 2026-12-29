// Pruebas del bot de Telegram y de las ideas (npm run probar:telegram), sin conexión y en una carpeta temporal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { calcularCola, textoCola } from './cola.mjs';
import { anotarIdea, leerIdeas, quitarIdea } from './ideas.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { atender, nuevoCodigo, responder } from './telegram.mjs';

const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_telegram_'));
after(() => fs.rmSync(raiz, { recursive: true, force: true }));
const escribir = (f, x) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), typeof x === 'string' ? x : JSON.stringify(x)); };
escribir('reglas/lazo.json', fs.readFileSync(path.join(RAIZ_REPO, 'reglas/lazo.json'), 'utf8'));
for (const id of ['pollo_frito', 'pollo_crudo']) escribir(`proyectos/${id}/proyecto.json`, { titulo: `Título ${id}` });
const todo = (r) => r.map((x) => x.texto || '').join('\n');
const mensaje = (text, id = 7, type = 'private') => ({ text, chat: { id, type } });

test('las ideas se anotan una vez, salen en la cola y se quitan', () => {
  assert.equal(anotarIdea('  Por qué   se raya la sartén ', raiz).texto, 'Por qué se raya la sartén');
  assert.equal(anotarIdea('por qué se raya la sartén', raiz).repetida, true);
  assert.equal(anotarIdea('La sal', raiz).n, 2);
  assert.match(textoCola(calcularCola(raiz)), /IDEAS ANOTADAS[\s\S]*La sal/);
  quitarIdea(1, raiz);
  assert.equal(anotarIdea('El pan', raiz).n, 3);
  assert.throws(() => anotarIdea('   ', raiz), /vacía/);
  assert.throws(() => quitarIdea(99, raiz), /No hay/);
});

test('un archivo de ideas dañado no se sobrescribe', () => {
  const f = path.join(raiz, 'reglas/ideas.json');
  const bueno = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, '{roto');
  assert.match(todo(responder('/idea otra', raiz)), /dañado/);
  assert.equal(fs.readFileSync(f, 'utf8'), '{roto');
  fs.writeFileSync(f, bueno);
});

test('solo responde a quien se vinculó con el código', () => {
  let estado = { vinculo: nuevoCodigo(1000) };
  const paso = (m, ahora = 2000) => { const r = atender(m, estado, raiz, ahora); estado = r.estado; return r.respuestas; };
  const { codigo } = estado.vinculo;
  assert.deepEqual(paso(mensaje('/idea intrusa')), []);
  assert.deepEqual(paso(mensaje(`/vincular ${codigo}`, 7, 'group')), []);
  assert.deepEqual(paso(mensaje('/vincular 1')), []);
  assert.match(todo(paso(mensaje(`/vincular ${codigo}`))), /Vinculado/);
  assert.deepEqual(paso(mensaje('/ideas', 8)), []);
  assert.deepEqual(paso(mensaje(`/vincular ${codigo}`, 8)), []);
  assert.match(todo(paso(mensaje('idea: el vinagre'))), /Anotada/);
  assert.ok(leerIdeas(raiz).every((i) => i.texto !== 'intrusa'));
});

test('el código caduca y se agota tras cinco fallos', () => {
  const v = nuevoCodigo(0);
  assert.equal(atender(mensaje(`/vincular ${v.codigo}`), { vinculo: v }, raiz, 4_000_000).estado.chat, undefined);
  assert.equal(atender(mensaje(`/vincular ${v.codigo}`), { vinculo: { ...v, intentos: 5 } }, raiz, 1).estado.chat, undefined);
});

test('consultas: busca por parte del nombre y no sale de proyectos/', () => {
  assert.match(todo(responder('/ver frito', raiz)), /Título pollo_frito/);
  assert.match(todo(responder('/ver pollo', raiz)), /Hay varios/);
  assert.match(todo(responder('/ver ../reglas', raiz)), /No encuentro/);
  assert.match(todo(responder('/video frito', raiz)), /todavía no tiene video/);
  escribir('salida/pollo_frito/pollo_frito.mp4', 'x');
  assert.ok(responder('/video frito', raiz)[0].video.endsWith('pollo_frito.mp4'));
  fs.truncateSync(path.join(raiz, 'salida/pollo_frito/pollo_frito.mp4'), 60 * 1024 * 1024);
  assert.ok(responder('/video frito', raiz)[0].comprimir.endsWith('pollo_frito.mp4'));
  escribir('salida/pollo_frito/pollo_frito_telegram.mp4', 'x');
  assert.ok(responder('/video frito', raiz)[0].video.endsWith('_telegram.mp4'));
  assert.match(todo(responder('/cola', raiz)), /AHORA TOCA/);
  assert.match(todo(responder('/avance', raiz)), /pollo_crudo: \d+ de \d+ pasos/);
  assert.match(todo(responder('/ahora', raiz)), /últimas 24 h/);
  assert.match(todo(responder('hola', raiz)), /\/cola/);
});
