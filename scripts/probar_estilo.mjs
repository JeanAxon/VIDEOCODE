// Pruebas de la elección de estilo, en una carpeta temporal: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { atenderHook, motivosEstilo, trabajoDe } from './guardian_reparto.mjs';
import { huellaMuestras, preparar } from './muestras_estilo.mjs';

function taller() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_estilo_'));
  for (const id of ['nuevo', 'viejo']) fs.mkdirSync(path.join(raiz, 'proyectos', id), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'reglas'));
  fs.writeFileSync(path.join(raiz, 'reglas/reparto.json'), '{"exentos":["viejo"]}');
  fs.copyFileSync(new URL('../reglas/estilos.json', import.meta.url), path.join(raiz, 'reglas/estilos.json'));
  /** Motivo del bloqueo, o null si se permite. */
  const intentar = (tool_name, tool_input, agent_id) => atenderHook({ hook_event_name: 'PreToolUse', tool_name, tool_input, agent_id }, raiz)?.hookSpecificOutput.permissionDecisionReason ?? null;
  const escribir = (archivo, agente) => intentar('Write', { file_path: `proyectos/nuevo/${archivo}` }, agente);
  return { raiz, dir: path.join(raiz, 'proyectos/nuevo'), intentar, escribir };
}

test('sin estilo elegido no hay storyboard ni escenas; el guion y la voz sí avanzan', () => {
  const { raiz, intentar, escribir } = taller();
  assert.equal(escribir('guion.json', 'A'), null);
  assert.equal(escribir('muestras/lab/escenas.json', 'E'), null);
  assert.equal(intentar('Bash', { command: 'npm run audio -- --proyecto=nuevo' }, 'C'), null);
  assert.match(escribir('storyboard.md', 'B'), /vc-estilo/);
  assert.match(escribir('beats/beat_01.js', 'D'), /vc-estilo/);
  assert.match(escribir('muestras/lab/escenas.json'), /coordinador/);
  assert.match(motivosEstilo('nuevo', raiz).join(), /no ha elegido/);
  assert.deepEqual(motivosEstilo('viejo', raiz), []);
  assert.equal(intentar('Bash', { command: 'npm run estilo:elegir -- --proyecto=nuevo' }), null); // abre la ventana del dueño
  assert.match(intentar('Bash', { command: 'npm run estilo:muestras -- --proyecto=nuevo' }), /coordinador/);
  assert.equal(intentar('Bash', { command: 'npm run estilo:muestras -- --proyecto=no_existe' }), null);
});

test('las muestras son de la estación estilo aunque sus archivos se llamen como los del video', () => {
  const t = (command) => trabajoDe('Bash', { command }).map((x) => `${x.archivo}:${x.estaciones[0]}`);
  assert.deepEqual(t('cat > proyectos/nuevo/muestras/lab/escenas.json <<E'), ['null:estilo']);
  assert.deepEqual(t('cat proyectos/nuevo/muestras/lab/escenas.json'), []);
  assert.deepEqual(t('cp proyectos/nuevo/muestras/lab/escenas.json proyectos/nuevo/escenas.json'), ['escenas.json:escenas']);
});

test('la elección pide muestras reales y al día, y guarda solo lo que respondió el dueño', () => {
  const { raiz, dir, escribir } = taller();
  const propuesta = (id, nombre, estilo, extra) => ({ id, nombre, estilo, por_que: 'x', costo: 'x', riesgo: 'x', ...extra });
  const guardar = (...propuestas) => fs.writeFileSync(path.join(dir, 'estilo.json'), JSON.stringify({ recomendada: 'lab', propuestas }));
  const question = 'Estilo · nuevo: ¿cuál prefieres?';
  const preguntar = (evento, respuesta, etiquetas = ['Laboratorio 2D', 'Estudio 3D']) => atenderHook({ hook_event_name: evento, tool_name: 'AskUserQuestion', tool_input: { questions: [{ question, options: etiquetas.map((label) => ({ label })) }] }, tool_response: { answers: { [question]: respuesta } } }, raiz)?.hookSpecificOutput;
  const motivo = (etiquetas) => preguntar('PreToolUse', null, etiquetas)?.permissionDecisionReason;

  guardar(propuesta('lab', 'Laboratorio 2D', 'laboratorio_2d'));
  assert.match(motivo(), /de 2 a 3/);
  guardar(propuesta('lab', 'Laboratorio 2D', 'laboratorio_2d', { combinacion: 'laboratorio_con_escenas_3d' }), propuesta('est', 'Estudio 3D', 'papel_2d'));
  assert.match(motivo(), /todavía no se puede.*papel_2d/s);

  guardar(propuesta('lab', 'Laboratorio 2D', 'laboratorio_2d'), propuesta('est', 'Estudio 3D', 'estudio_3d'));
  fs.writeFileSync(path.join(dir, 'guion.json'), JSON.stringify({ beats: [{ id: 'beat_01', texto: 'Pagar solo el mínimo sale caro.' }] }));
  preparar('nuevo', raiz);
  assert.match(motivo(), /plantilla de partida/);
  fs.writeFileSync(path.join(dir, 'muestras/lab/escenas.json'), JSON.stringify({ beats: [{ id: 'beat_01', acciones: [{}, {}, {}] }] }));
  fs.appendFileSync(path.join(dir, 'muestras/est/proyecto.js'), '// trabajada');
  assert.match(motivo(), /Falta dibujar/);
  const salida = path.join(raiz, 'salida/nuevo/muestras');
  fs.mkdirSync(salida, { recursive: true });
  fs.writeFileSync(path.join(salida, 'comparacion.png'), '');
  fs.writeFileSync(path.join(salida, 'comparacion.json'), JSON.stringify({ huella: huellaMuestras('nuevo', raiz) }));
  assert.equal(motivo(), undefined);
  assert.match(motivo(['Laboratorio 2D']), /Estudio 3D/);

  assert.match(preguntar('PostToolUse', 'la 2 pero más oscura').additionalContext, /más oscura/);
  assert.ok(escribir('storyboard.md', 'B'));
  assert.match(preguntar('PostToolUse', 'Estudio 3D').additionalContext, /eligió/);
  assert.equal(escribir('storyboard.md', 'B'), null);
  assert.deepEqual(motivosEstilo('nuevo', raiz), []);
  fs.writeFileSync(path.join(dir, 'escenas.json'), '{"motor":"laboratorio2d"}');
  assert.match(motivosEstilo('nuevo', raiz).join(), /eligió «Estudio 3D»/);
  fs.appendFileSync(path.join(dir, 'muestras/est/proyecto.js'), '// otro cambio');
  assert.match(motivo(), /cambiaron/);
});
