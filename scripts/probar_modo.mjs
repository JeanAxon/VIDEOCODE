// Pruebas de los modos rápido y pesado, en una carpeta temporal: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { atenderHook, leerRegistro, motivosEstilo } from './guardian_reparto.mjs';
import { cambio, esRapido, inventario, motivosModo, reutilizar } from './modo_rapido.mjs';
import { revisarStoryboardRapido } from './cerrar_video.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function taller() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_modo_'));
  const poner = (f, t) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), t); };
  poner('reglas/reparto.json', '{"exentos":[]}');
  fs.copyFileSync(path.join(REPO, 'reglas/estilos.json'), path.join(raiz, 'reglas/estilos.json'));
  poner('salida/origen/cierre.json', '{"fase":"terminado"}');
  poner('proyectos/origen/utileria/persona.js', "// Persona adulta de cuerpo entero.\nimport * as THREE from 'three';\nimport { malla } from './base/malla.js';\nimport { t } from './animar.js';\nexport function crearPersona() { return malla(t); }\n");
  poner('proyectos/origen/utileria/base/malla.js', 'export const malla = (x) => x;\nexport const a = 1;\nexport const b = 2;\nexport const c = 3;\n');
  poner('proyectos/origen/utileria/animar.js', "import { ANCLAS } from './anclasPalabras.js';\nexport const t = ANCLAS.beat_01;\n");
  poner('proyectos/origen/utileria/anclasPalabras.js', 'export const ANCLAS = { beat_01: "vieja" };\n');
  poner('proyectos/nuevo/utileria/anclasPalabras.js', 'export const ANCLAS = { beat_01: "nueva" };\n');
  const preguntar = (respuestas, extra = {}) => {
    const questions = [{ question: 'Modo · nuevo: ¿cómo lo producimos?', options: [{ label: 'Rápido' }, { label: 'Pesado' }] }, { question: 'Estilo · nuevo: ¿con qué estilo?', options: [{ label: 'Laboratorio 2D' }, { label: 'Estudio 3D' }] }];
    const ev = { tool_name: 'AskUserQuestion', tool_input: { questions, ...extra } };
    const pre = atenderHook({ ...ev, hook_event_name: 'PreToolUse' }, raiz);
    if (pre) return pre.hookSpecificOutput.permissionDecisionReason;
    const answers = Object.fromEntries(questions.map((q, i) => [q.question, respuestas[i]]));
    return atenderHook({ ...ev, hook_event_name: 'PostToolUse', tool_response: { answers } }, raiz).hookSpecificOutput.additionalContext;
  };
  const escribir = (archivo, agent_id) => {
    const ev = { tool_name: 'Write', tool_input: { file_path: `proyectos/nuevo/${archivo}` }, agent_id };
    const pre = atenderHook({ ...ev, hook_event_name: 'PreToolUse' }, raiz);
    if (pre) return pre.hookSpecificOutput.permissionDecisionReason;
    poner(`proyectos/nuevo/${archivo}`, `${Math.random()}`);
    atenderHook({ ...ev, hook_event_name: 'PostToolUse', tool_response: {} }, raiz);
    return null;
  };
  return { raiz, poner, preguntar, escribir };
}

test('el modo y el estilo los elige el dueño en una sola pregunta, sin muestras', () => {
  const { raiz, preguntar } = taller();
  assert.equal(esRapido('nuevo', raiz), false);
  assert.match(preguntar([], { answers: {} }), /la da el dueño/);
  assert.match(preguntar(['Rápido', 'Estudio 3D']), /rapido.*Estudio 3D/s);
  assert.equal(esRapido('nuevo', raiz), true);
  assert.equal(leerRegistro('nuevo', raiz).estilo.estilo, 'estudio_3d');
  assert.deepEqual(motivosEstilo('nuevo', raiz), []);
});

test('en pesado el estilo sigue pidiendo muestras', () => {
  const { raiz, preguntar } = taller();
  assert.match(preguntar(['Pesado', 'Estudio 3D']), /muestras/);
  assert.equal(leerRegistro('nuevo', raiz).estilo, undefined);
  assert.match(motivosEstilo('nuevo', raiz).join(), /vc-estilo/);
});

test('en rápido un agente lleva la historia y las escenas; la voz es de otro y el coordinador no escribe', () => {
  const { preguntar, escribir } = taller();
  preguntar(['Rápido', 'Laboratorio 2D']);
  assert.match(escribir('guion.json'), /coordinador/);
  for (const f of ['investigacion.md', 'guion.json', 'storyboard.md', 'escenas.json']) assert.equal(escribir(f, 'A'), null);
  assert.match(escribir('publicacion.md', 'A'), /otro agente/);
  assert.equal(escribir('publicacion.md', 'B'), null);
});

test('la biblioteca de piezas sale en el inventario aunque no sea un video', () => {
  const { raiz, poner } = taller();
  poner('proyectos/piezas_directo/utileria/efectos.js', "// Agua.\nimport * as T from 'three';\nexport const crearAgua = () => new T.Group();\n");
  poner('proyectos/a_medias/utileria/cosa.js', "// Cosa.\nimport * as T from 'three';\nexport const crearCosa = () => new T.Group();\n");
  const hay = inventario({ raiz }).map((p) => p.pieza);
  assert.ok(hay.includes('piezas_directo/efectos.js')); assert.ok(!hay.includes('a_medias/cosa.js'));
});

test('reutilizar trae la pieza con lo que importa y usa los tiempos del video nuevo', async () => {
  const { raiz } = taller();
  assert.deepEqual(inventario({ raiz }).map((p) => [p.pieza, p.tipo, p.dimension]), [['origen/base/malla.js', 'objeto', '2d'], ['origen/persona.js', 'personaje', '3d']]);
  assert.equal(reutilizar({ id: 'nuevo', piezas: ['origen/persona.js'], raiz }).length, 4);
  const dir = path.join(raiz, 'proyectos/nuevo/utileria/_reuso/origen/utileria');
  assert.match(fs.readFileSync(path.join(dir, 'anclasPalabras.js'), 'utf8'), /from '\.\.\/\.\.\/\.\.\/anclasPalabras\.js'/);
  fs.writeFileSync(path.join(raiz, 'package.json'), '{"type":"module"}');
  assert.equal((await import(path.join(dir, 'animar.js'))).t, 'nueva');
  assert.equal(reutilizar({ id: 'nuevo', piezas: ['origen/persona.js'], raiz }).length, 0);
  assert.throws(() => reutilizar({ id: 'nuevo', piezas: ['origen/nada.js'], raiz }), /No existe/);
  assert.throws(() => reutilizar({ id: 'nuevo', piezas: ['tres_comidas_al_dia/x.js'], raiz }), /no quiere/);
});

test('el cierre rápido frena piezas nuevas o rehechas, y deja adaptar y componer', () => {
  const { raiz, poner, preguntar } = taller();
  poner('proyectos/nuevo/utileria/robot.js', 'export const robot = 1;\n');
  assert.deepEqual(motivosModo('nuevo', raiz), []); // sin modo elegido es pesado
  preguntar(['Rápido', 'Estudio 3D']);
  assert.match(motivosModo('nuevo', raiz).join(), /robot\.js: es una pieza nueva/);
  fs.rmSync(path.join(raiz, 'proyectos/nuevo/utileria/robot.js'));
  poner('proyectos/nuevo/utileria/planos_b01.js', 'export default [];\n');
  reutilizar({ id: 'nuevo', piezas: ['origen/base/malla.js'], raiz });
  const copia = 'proyectos/nuevo/utileria/_reuso/origen/utileria/base/malla.js';
  poner(copia, 'export const malla = (x) => x;\nexport const a = 9;\nexport const b = 2;\nexport const c = 3;\n');
  assert.deepEqual(motivosModo('nuevo', raiz), []);
  poner(copia, 'export const otra = 1;\nexport const cosa = 2;\n');
  assert.match(motivosModo('nuevo', raiz).join(), /cambió el 100 %/);
  assert.equal(cambio('a\nb', 'a\nb'), 0);
});

test('el storyboard rápido necesita sus filas', () => {
  const fila = '| 1 | "x" | y | z | `p` |\n';
  assert.equal(revisarStoryboardRapido('').length, 1);
  assert.deepEqual(revisarStoryboardRapido(`| Beat | Frase | Qué | Por qué | Piezas |\n|---|---|---|---|---|\n${fila.repeat(3)}`), []);
});
