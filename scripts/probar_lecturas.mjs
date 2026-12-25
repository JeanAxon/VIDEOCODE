// Pruebas del guardián de lecturas, en una carpeta temporal: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { atenderLecturas, lecturasBash } from './guardian_lecturas.mjs';
import { esTiempoAgotado } from './cerrar_video.mjs';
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
  for (const o of ['sleep 300; ls', 'sleep 60', 'timeout 570 bash -c "until ls x/*final.png >/dev/null 2>&1; do sleep 15; done"; sleep 20', 'while [ ! -f a ]; do sleep 5; done', 'for i in 1 2 3; do sleep 10; ls; done', 'tail -f salida.log', 'tail -n 5 -f salida.log']) {
    assert.match(sh(o), /esperas a ciegas/, o);
    assert.equal(sh(o, { agente: null }), null, o);
  }
  for (const o of ['for f in a b; do ls $f; done', 'tail -n 20 salida.log', 'npm run exportar:redes -- --proyecto=x']) assert.equal(sh(o), null, o);
  for (const o of ['npm run ver:beats -- --proyecto=x --beats=1..5', 'npm run cerrar -- --proyecto=x --simular', 'grep -n "npm run ritmo" AGENTS.md', 'npm run auditar:visual -- --proyecto=x', 'sleep 30']) assert.equal(sh(o), null, o);
});

test('lo que ya recibió llega resumido, y al repetir la orden sale entero', () => {
  const { cwd, poner } = taller();
  const codigo = Array.from({ length: 60 }, (_, i) => `const pieza${i} = construir(${i}, 'texto de la línea');`);
  poner('a.js', codigo.join('\n'));
  const pasar = (command, stdout, agente = 'A') => {
    const ev = { session_id: 's', agent_id: agente, tool_name: 'Bash', tool_input: { command }, cwd, tool_response: { stdout, stderr: '', interrupted: false, isImage: false } };
    return atenderLecturas({ ...ev, hook_event_name: 'PostToolUse' }, path.join(cwd, 'mem'), path.join(cwd, 'reg'))?.hookSpecificOutput?.updatedToolOutput;
  };
  const texto = codigo.join('\n');
  assert.equal(pasar('cat a.js | head -60', texto), undefined);
  const cambiado = [...codigo.slice(0, 40), 'const nueva = 1;', ...codigo.slice(40)].join('\n');
  const corto = pasar('cut -c1-200 a.js', cambiado);
  assert.match(corto.stdout, /líneas idénticas/);
  assert.match(corto.stdout, /const nueva = 1;/, 'lo nuevo siempre se ve');
  assert.ok(corto.stdout.endsWith(codigo.at(-1)), 'el final siempre se ve');
  assert.equal(corto.isImage, false, 'conserva la forma de la respuesta');
  assert.equal(pasar('cut -c1-200 a.js', cambiado), undefined, 'la segunda vez sale entero');
  assert.equal(pasar('cat a.js | head -60', texto, 'B'), undefined, 'otro agente no lo ha visto');
  assert.equal(pasar('sort a.js', [...codigo].reverse().join('\n')), undefined, 'en otro orden no es lo mismo');
  atenderLecturas({ session_id: 's', agent_id: 'A', hook_event_name: 'PreCompact' }, path.join(cwd, 'mem'));
  assert.equal(pasar('cat a.js | tail -60', texto), undefined, 'tras compactar vuelve a salir entero');
});

test('un registro largo se guarda completo y enseña el principio, los errores y el final', () => {
  const { cwd } = taller();
  const registro = Array.from({ length: 500 }, (_, i) => (i === 200 ? '✗ ERROR beat_07 vacío' : `fotograma ${i} dibujado correctamente`)).join('\n');
  const pasar = (command) => atenderLecturas({ session_id: 's', agent_id: command, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command }, cwd, tool_response: { stdout: registro, stderr: '' } }, path.join(cwd, 'mem'), path.join(cwd, 'reg'))?.hookSpecificOutput?.updatedToolOutput?.stdout;
  const corto = pasar('npm run ver:beats -- --proyecto=x');
  assert.ok(corto.length < registro.length / 5);
  assert.match(corto, /fotograma 0 [\s\S]*beat_07 vacío[\s\S]*fotograma 499/);
  assert.equal(fs.readFileSync(/en (\S+\.txt)/.exec(corto)[1], 'utf8'), registro);
  assert.equal(pasar('cat registro.txt'), undefined, 'lo que pide leer no se recorta por largo');
});

test('primero la hoja y después las fotos que haya que juzgar; las piezas se abren siempre directas', () => {
  const { cwd, poner, usar } = taller();
  const abrir = (f, o) => usar('Read', { file_path: path.join(cwd, f) }, { respuesta: { type: 'image', file: {} }, ...o });
  const tanda = (dir, conjunto, n) => { for (let i = 1; i <= n; i += 1) poner(`${dir}/0${i}_1.jpg`, `${i}`); poner(`${dir}/${conjunto}.jpg`, dir); };
  tanda('salida/v/fotos/ultima', 'hoja', 5);
  assert.match(abrir('salida/v/fotos/ultima/01_1.jpg'), /Mira primero .*hoja\.jpg/);
  assert.equal(abrir('salida/v/fotos/ultima/01_1.jpg'), null, 'al repetir pasa');
  assert.equal(abrir('salida/v/fotos/ultima/hoja.jpg', { agente: 'B' }), null);
  assert.equal(abrir('salida/v/fotos/ultima/03_1.jpg', { agente: 'B' }), null, 'vista la hoja, elige las que quiera');
  tanda('salida/v/fotos/banco', 'comparar', 6);
  assert.equal(abrir('salida/v/fotos/banco/01_1.jpg', { agente: 'C' }), null, 'una pieza nunca espera a la hoja');
  poner('salida/v/piezas/ciega_1.png', 'x');
  assert.equal(abrir('salida/v/piezas/ciega_1.png', { agente: 'C' }), null);
  tanda('salida/v/fotos/corta', 'hoja', 2);
  assert.equal(abrir('salida/v/fotos/corta/01_1.jpg', { agente: 'C' }), null, 'con pocas fotos no hace falta');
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
});
