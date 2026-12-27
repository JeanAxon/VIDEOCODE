// Pruebas del guardián del reparto, en una carpeta temporal: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { anotarEstilo, atenderHook, leerRegistro, motivosReparto, trabajoDe } from './guardian_reparto.mjs';
import { gastarPermiso, huellaCapturas, huellaLibreria, permisoVigente } from './permiso_regresion.mjs';

function taller() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_reparto_'));
  for (const id of ['nuevo', 'viejo']) fs.mkdirSync(path.join(raiz, 'proyectos', id), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'reglas'));
  fs.writeFileSync(path.join(raiz, 'reglas/reparto.json'), '{"exentos":["viejo"]}');
  anotarEstilo('nuevo', { id: 'a', nombre: 'Laboratorio 2D', estilo: 'laboratorio_2d' }, 'pregunta', raiz);
  const accion = (tool_name, tool_input, agent_id, agent_type) => {
    const ev = { tool_name, tool_input, agent_id, agent_type };
    const pre = atenderHook({ ...ev, hook_event_name: 'PreToolUse' }, raiz);
    if (pre) return pre.hookSpecificOutput.permissionDecisionReason;
    if (tool_name === 'Write') fs.writeFileSync(path.join(raiz, tool_input.file_path), `${Math.random()}`);
    atenderHook({ ...ev, hook_event_name: 'PostToolUse', tool_response: {} }, raiz);
    return null;
  };
  const escribir = (id, archivo, agente, tipo) => accion('Write', { file_path: `proyectos/${id}/${archivo}` }, agente, tipo);
  return { raiz, accion, escribir };
}

test('el coordinador no hace estaciones; sí anota decisiones y toca videos anteriores', () => {
  const { escribir, accion } = taller();
  assert.match(escribir('nuevo', 'guion.json'), /reparto:permitir/);
  assert.match(accion('Bash', { command: 'npm run audio -- --proyecto=nuevo' }), /audio/);
  assert.equal(escribir('nuevo', 'AVANCE.md'), null);
  assert.equal(escribir('viejo', 'guion.json'), null);
  assert.equal(accion('Bash', { command: 'npm run cerrar -- --proyecto=nuevo' }), null);
});

test('un agente hace una sola estación y puede ajustar lo que comparte', () => {
  const { escribir } = taller();
  assert.equal(escribir('nuevo', 'guion.json', 'A'), null);
  assert.equal(escribir('nuevo', 'investigacion.md', 'A'), null);
  assert.match(escribir('nuevo', 'escenas.json', 'A'), /otro agente/);
  assert.equal(escribir('nuevo', 'escenas.json', 'D'), null);
  assert.equal(escribir('nuevo', 'direccion.md', 'D'), null);
  assert.equal(escribir('nuevo', 'guion.json', 'D'), null);
  assert.match(escribir('nuevo', 'storyboard.md', 'D'), /direccion/);
  assert.match(escribir('nuevo', 'storyboard.md', 'F', 'fork'), /fork/);
});

test('detecta escrituras por terminal sin confundir lecturas', () => {
  const t = (command) => trabajoDe('Bash', { command }).map((x) => x.archivo);
  assert.deepEqual(t('cat > proyectos/nuevo/guion.json <<E'), ['guion.json']);
  assert.deepEqual(t('P=proyectos/nuevo; sed -i s/a/b/ $P/escenas.json'), ['escenas.json']);
  assert.deepEqual(t("python3 -c \"open('proyectos/nuevo/storyboard.md','w').write('x')\""), ['storyboard.md']);
  assert.deepEqual(t('cat proyectos/nuevo/guion.json > /tmp/copia.txt'), []);
  assert.deepEqual(t('cp proyectos/nuevo/guion.json /tmp/x'), []);
  assert.deepEqual(t('npm run qa -- --proyecto=nuevo'), []);
});

test('el cierre exige autor limpio en cada estación', () => {
  const { raiz, escribir, accion } = taller();
  escribir('nuevo', 'guion.json', 'A'); escribir('nuevo', 'storyboard.md', 'B'); escribir('nuevo', 'direccion.md', 'B');
  assert.match(motivosReparto('nuevo', raiz).join(), /audio/);
  accion('Bash', { command: 'npm run audio -- --proyecto=nuevo' }, 'C'); escribir('nuevo', 'escenas.json', 'D');
  assert.deepEqual(motivosReparto('nuevo', raiz), []);
  fs.writeFileSync(path.join(raiz, 'proyectos/nuevo/escenas.json'), 'cambio oculto');
  assert.match(motivosReparto('nuevo', raiz).join(), /escenas\.json: cambió/);
  assert.deepEqual(motivosReparto('viejo', raiz), []);
});

test('solo la respuesta «Permitir» del dueño, con razones, levanta el bloqueo', () => {
  const { raiz, escribir, accion } = taller();
  const question = 'Reparto · nuevo · guion: la herramienta de agentes falla y esperar retrasa todo el video un día';
  const questions = [{ question, options: [{ label: 'Permitir' }, { label: 'No, repártelo' }] }];
  const responder = (r) => atenderHook({ hook_event_name: 'PostToolUse', tool_name: 'AskUserQuestion', tool_input: { questions }, tool_response: { answers: { [question]: r } } }, raiz);
  assert.match(accion('AskUserQuestion', { questions: [{ ...questions[0], question: 'Reparto · nuevo · guion: es más fácil' }] }), /razones/);
  assert.match(accion('AskUserQuestion', { questions, answers: { [question]: 'Permitir' } }), /dueño/);
  assert.equal(atenderHook({ hook_event_name: 'PreToolUse', tool_name: 'AskUserQuestion', tool_input: { questions } }, raiz), null);
  responder('No, repártelo');
  assert.ok(escribir('nuevo', 'guion.json'));
  responder('Permitir');
  assert.equal(escribir('nuevo', 'guion.json'), null);
  assert.ok(escribir('nuevo', 'escenas.json'));
  assert.equal(leerRegistro('nuevo', raiz).permisos[0].via, 'pregunta');
  assert.match(accion('Write', { file_path: 'proyectos/nuevo/.reparto.json' }), /registro/);
  assert.match(accion('Bash', { command: 'echo {} > proyectos/nuevo/.reparto.json' }), /registro/);
  // Pedirlo se puede: abre la ventana del dueño. Anotar la respuesta por código, no.
  assert.equal(accion('Bash', { command: 'npm run reparto:permitir -- --proyecto=nuevo' }), null);
  assert.match(accion('Bash', { command: `node -e "import('./scripts/guardian_reparto.mjs').then((m) => m.anotarEstilo('nuevo', {}))"` }), /a mano/);
  // Nombrarlos en la documentación no es usarlos.
  assert.equal(accion('Write', { file_path: 'proyectos/nuevo/AVANCE.md', content: 'cita .reparto.json' }), null);
  assert.equal(accion('Bash', { command: 'python3 - <<E\nopen("AGENTS.md","w").write("no edites `.reparto.json`; usa `npm run reparto:permitir`")\nE' }), null);
});

test('los dibujos de la librería solo se aprueban con la respuesta del dueño, una vez y para lo que vio', () => {
  const { raiz, accion } = taller();
  const w = (r, t) => { fs.mkdirSync(path.dirname(path.join(raiz, r)), { recursive: true }); fs.writeFileSync(path.join(raiz, r), t); };
  const revisar = (ok = false) => w('salida/_agente/regresion_visual.json', JSON.stringify({ ok, huellaLibreria: huellaLibreria(raiz), huellaCapturas: huellaCapturas(raiz), hojaDiferencias: 'salida/_agente/hoja.png' }));
  w('libreria/a.js', '1'); w('salida/_agente/regresion_visual/f.png', 'x'); w('salida/_agente/hoja.png', 'x');
  const question = 'Dibujos · librería: ¿quedan como referencia?';
  const entrada = { questions: [{ question, multiSelect: false, options: [{ label: 'Aprobar' }, { label: 'No aprobar' }] }] };
  const antes = (extra = {}, ev = {}) => atenderHook({ hook_event_name: 'PreToolUse', tool_name: 'AskUserQuestion', tool_input: { ...entrada, ...extra }, ...ev }, raiz)?.hookSpecificOutput.permissionDecisionReason;
  const despues = (dicho) => atenderHook({ hook_event_name: 'PostToolUse', tool_name: 'AskUserQuestion', tool_input: entrada, tool_response: { answers: { [question]: dicho } } }, raiz).hookSpecificOutput.additionalContext;
  const aprobado = () => Boolean(permisoVigente(raiz));

  assert.match(antes(), /regresion:visual/); // sin revisión no se pregunta
  revisar(true); assert.match(antes(), /verde/);
  revisar();
  assert.match(antes({ answers: { [question]: 'Aprobar' } }), /no la rellenes/);
  assert.match(antes({}, { agent_id: 'A' }), /coordinador/);
  assert.match(despues('Aprobar'), /Sin aprobación/); // respuesta sin pregunta previa
  assert.equal(aprobado(), false);

  assert.equal(antes(), undefined);
  assert.equal(aprobado(), false); // preguntado no es aprobado
  assert.match(despues('No aprobar'), /Sin aprobación/);
  assert.equal(aprobado(), false);

  antes(); w('libreria/a.js', '2'); // la librería cambia mientras responde
  assert.match(despues('Aprobar'), /Sin aprobación/);

  revisar(); antes(); assert.match(despues('Aprobar'), /aprobó/);
  assert.equal(aprobado(), true);
  w('salida/_agente/regresion_visual/f.png', 'otro'); assert.equal(aprobado(), false); // otros fotogramas
  w('salida/_agente/regresion_visual/f.png', 'x');
  assert.ok(gastarPermiso(raiz)); assert.equal(gastarPermiso(raiz), null); // un solo uso
  assert.equal(aprobado(), false);

  assert.equal(accion('Bash', { command: 'npm run regresion:aprobar' }), null); // abre su ventana
  assert.match(accion('Bash', { command: "node --input-type=module -e \"import { anotarRespuesta } from './scripts/permiso_regresion.mjs'\"" }), /a mano/);
  assert.match(accion('Write', { file_path: 'salida/_agente/regresion_permiso.json' }), /a mano/);
  assert.match(accion('Bash', { command: 'cp x.png reglas/regresion_visual/f.png' }), /a mano/);
  assert.match(accion('Bash', { command: 'rm -rf reglas/regresion_visual' }), /a mano/);
  assert.equal(accion('Bash', { command: 'cp reglas/regresion_visual/f.png /tmp/x.png' }), null);
  assert.equal(accion('Edit', { file_path: 'scripts/regresion_visual.mjs' }), null);
  assert.equal(accion('Bash', { command: 'cat salida/_agente/regresion_permiso.json' }), null);
  assert.equal(accion('Bash', { command: 'npm run regresion:visual' }), null);
});
