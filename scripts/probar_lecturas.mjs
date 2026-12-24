// Pruebas del guardián de lecturas, en una carpeta temporal: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { atenderLecturas, lecturasBash } from './guardian_lecturas.mjs';
import { clasificarFalloRender, esTiempoAgotado } from './cerrar_video.mjs';
import { costo, leerConsumo } from './informe_gasto.mjs';

function taller() {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_lecturas_'));
  const poner = (n, t) => { fs.mkdirSync(path.dirname(path.join(cwd, n)), { recursive: true }); fs.writeFileSync(path.join(cwd, n), t); };
  const usar = (tool_name, tool_input, { agente = 'A', respuesta = { stdout: 'x' } } = {}) => {
    const ev = { session_id: 's', agent_id: agente, tool_name, tool_input, cwd };
    const pre = atenderLecturas({ ...ev, hook_event_name: 'PreToolUse' }, path.join(cwd, 'mem'));
    if (pre) return pre.hookSpecificOutput.permissionDecisionReason;
    return atenderLecturas({ ...ev, hook_event_name: 'PostToolUse', tool_response: respuesta }, path.join(cwd, 'mem'))?.hookSpecificOutput.additionalContext ?? null;
  };
  return { cwd, poner, usar, sh: (command, o) => usar('Bash', { command }, o) };
}

test('frena una relectura sin cambios una vez, y al repetirla pasa', () => {
  const { poner, sh } = taller();
  poner('a.js', 'uno\ndos\n');
  assert.equal(sh('cat a.js'), null);
  assert.match(sh('cat a.js'), /no ha cambiado/);
  assert.equal(sh('cat a.js'), null);
  assert.match(sh('sed -n 1,2p a.js'), /no ha cambiado/, 'un tramo ya incluido también cuenta');
});

test('si el archivo cambió, es otro agente u otro tramo, se lee sin aviso', () => {
  const { poner, sh } = taller();
  poner('a.js', 'uno\n');
  assert.equal(sh('sed -n 1,5p a.js'), null);
  assert.equal(sh('sed -n 6,9p a.js'), null);
  assert.equal(sh('cat a.js', { agente: 'B' }), null);
  poner('a.js', 'uno cambiado\n');
  assert.equal(sh('sed -n 1,5p a.js'), null);
});

test('una lectura nueva junto a otra repetida pasa, y una salida recortada no cuenta', () => {
  const { poner, sh } = taller();
  poner('a.js', 'a'); poner('b.js', 'b');
  sh('cat a.js');
  assert.equal(sh('cat a.js b.js'), null);
  poner('c.js', 'c');
  sh('cat c.js', { respuesta: { stdout: '<persisted-output> Output too large' } });
  assert.equal(sh('cat c.js'), null);
});

test('Read recuerda solo las líneas que devolvió', () => {
  const { poner, usar, cwd } = taller();
  poner('g.js', 'x\n'.repeat(100));
  const file_path = path.join(cwd, 'g.js');
  const respuesta = { file: { startLine: 1, numLines: 40, totalLines: 100 } };
  assert.equal(usar('Read', { file_path, limit: 40 }, { respuesta }), null);
  assert.equal(usar('Read', { file_path, offset: 41 }, { respuesta: { file: { startLine: 41, numLines: 60, totalLines: 100 } } }), null);
  assert.match(usar('Read', { file_path, offset: 5, limit: 10 }), /no ha cambiado/);
});

test('no interpreta órdenes que hacen algo más que leer', () => {
  for (const o of ['cat a.js | grep x', 'cat a.js > b.js', 'node a.mjs', 'cat *.js', 'cat a.js; npm test', 'cat $F']) assert.equal(lecturasBash(o, '/'), null, o);
  assert.deepEqual(lecturasBash('cd /p && cat "a b.js"', '/'), [{ archivo: '/p/a b.js', desde: 1, hasta: Number.MAX_SAFE_INTEGER }]);
});

test('propone la vía corta en archivos enormes, sin prohibirlos', () => {
  const { poner, sh } = taller();
  poner('libreria/x/grande.js', 'x'.repeat(30_000));
  assert.match(sh('cat libreria/x/grande.js'), /API_LIBRERIA/);
  assert.equal(sh('cat libreria/x/grande.js'), null);
  assert.equal(sh('sed -n 1,40p libreria/x/grande.js', { agente: 'B' }), null);
});

test('un subagente no espera controles largos; el coordinador sí los lanza', () => {
  const { sh } = taller();
  for (const o of ['npm run ritmo -- --proyecto=x', 'cd /p && npm run -s cerrar -- --proyecto=x --solo-previo', 'timeout 900 node scripts/auditoria_ritmo.mjs --proyecto=x', 'npm run render:rapido -- --proyecto=x']) {
    assert.match(sh(o), /coordinador/, o);
    assert.equal(sh(o, { agente: null }), null, o);
  }
  assert.match(sh('sleep 300; ls'), /subagente/);
  for (const o of ['npm run ver:beats -- --proyecto=x --beats=1..5', 'npm run cerrar -- --proyecto=x --simular', 'grep -n "npm run ritmo" AGENTS.md', 'npm run auditar:visual -- --proyecto=x', 'sleep 30']) assert.equal(sh(o), null, o);
});

test('avisa al pasar de cinco escenas, una sola vez y sin bloquear', () => {
  const { usar } = taller();
  const r = [1, 2, 3, 4, 5, 6, 7].map((n) => usar('Edit', { file_path: `/r/proyectos/x/beats/beat_0${n}.js` }));
  assert.deepEqual(r.map(Boolean), [false, false, false, false, false, true, false]);
});

test('el informe de gasto cuenta cada mensaje una vez y mide lo recargado', () => {
  const l = (id, lectura, escritura, salida) => JSON.stringify({ type: 'assistant', message: { id, model: 'claude-opus-5-6', usage: { input_tokens: 0, cache_read_input_tokens: lectura, cache_creation_input_tokens: escritura, output_tokens: salida } } });
  const r = leerConsumo([l('a', 0, 100_000, 5), l('a', 0, 100_000, 50), l('b', 100_000, 1000, 10), l('c', 20_000, 85_000, 10), 'roto "usage"'].join('\n'));
  assert.equal(r.llamadas, 3);
  assert.equal(r.recargado, 81_000);
  assert.equal(r.porModelo['claude-opus-5-6'].salida, 70);
  assert.equal(costo({ 'claude-opus-5-6': { entrada: 0, escritura5m: 1e6, escritura1h: 0, lectura: 0, salida: 1e6 } }, { 'claude-opus-5-6': { entrada: 4, escritura5m: 5, escritura1h: 8, lectura: 0.2, salida: 20 } }), 25);
  assert.equal(costo({ otro: r.porModelo['claude-opus-5-6'] }, {}), null);
});

test('un tiempo agotado se distingue de un fallo del video', () => {
  assert.ok(esTiempoAgotado('page.waitForFunction: Timeout 30000ms exceeded.'));
  assert.ok(!esTiempoAgotado('✗ beat_02 vacío'));
  assert.equal(clasificarFalloRender('RuntimeError: Connection was lost.'), 'red');
});
