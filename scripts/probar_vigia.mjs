import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { esperaTexto, quietas, vigilar } from './vigia.mjs';

const VIGIA = fileURLToPath(new URL('./vigia.mjs', import.meta.url));
const MIN = 60_000;

test('frena el cat que congeló al agente y deja pasar los normales', () => {
  for (const o of ["cat >> /dev/null; cat > a.py <<'E'\nx=1\nE\npython3 a.py", 'cat', 'cd x && cat > y', 'cat > salida.txt\necho hola', 'cat | tail -3']) assert.equal(esperaTexto(o), true, o);
  for (const o of ['cat archivo', 'ls | cat', 'ls | cat > x', "cat > a <<'E'\ncat\nE", 'cat <<E > a\nhola; cat\nE\nls', 'cat < a > b', 'echo "a; cat"', "node -e 'x; cat'", 'cat a b | head', 'cat >> x <<< hola', 'cat -n a', 'concat', 'cat "a b.txt"']) assert.equal(esperaTexto(o), false, o);
});

test('por la vía del hook responde deny o nada', () => {
  const correr = (command) => spawnSync(process.execPath, [VIGIA, 'antes'], { input: JSON.stringify({ tool_input: { command } }), encoding: 'utf8' }).stdout;
  assert.match(correr('cat >> /dev/null; ls'), /"deny"/);
  assert.equal(correr('ls'), '');
});

function montaje() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vigia_'));
  const transcript_path = path.join(raiz, 'proy', 's1.jsonl');
  const dir = path.join(raiz, 'proy', 's1', 'subagents');
  fs.mkdirSync(dir, { recursive: true });
  const archivo = path.join(dir, 'agent-a1.jsonl');
  fs.writeFileSync(archivo, '{}');
  const mover = (min) => fs.utimesSync(archivo, new Date(), new Date(Date.now() - min * MIN));
  return { raiz, archivo, mover, ev: { session_id: 's1', transcript_path, background_tasks: [{ id: 'a1', type: 'subagent', description: 'Escenas' }] } };
}

test('avisa del agente quieto, no del que se mueve, y no repite enseguida', async () => {
  const m = montaje();
  m.mover(41);
  assert.match(await vigilar(m.ev, { raiz: m.raiz }), /«Escenas» \(a1\) lleva 41 min/);
  const t = [{ id: 'a1', type: 'subagent', rastro: m.archivo, desde: Date.now() }];
  const avisos = {};
  m.mover(3); assert.equal(quietas(t, avisos).length, 0);
  m.mover(13); assert.equal(quietas(t, avisos).length, 1);
  assert.equal(quietas(t, avisos).length, 0);
  assert.equal(quietas(t, avisos, Date.now() + 12 * MIN).length, 1);
});

test('sin tareas termina, y un vigía nuevo retira al anterior', async () => {
  const m = montaje();
  const viejo = vigilar(m.ev, { raiz: m.raiz, cada: 20 });
  assert.equal(await vigilar({ ...m.ev, background_tasks: [] }, { raiz: m.raiz }), null);
  assert.equal(await viejo, null);
});

test('por la vía del hook sale con código 2, que es lo que despierta a Claude', async () => {
  const m = montaje();
  m.mover(41);
  const p = spawn(process.execPath, [VIGIA, 'vigilar'], { stdio: ['pipe', 'ignore', 'pipe'] });
  p.stdin.end(JSON.stringify({ ...m.ev, session_id: `prueba_${process.pid}` }));
  let err = ''; p.stderr.on('data', (x) => { err += x; });
  assert.equal(await new Promise((r) => { p.on('close', r); }), 2);
  assert.match(err, /Posible cuelgue/);
  const dir = path.join(path.dirname(VIGIA), '..', 'salida', '_agente', 'vigia');
  for (const f of ['turno', 'json']) fs.rmSync(path.join(dir, `prueba_${process.pid}.${f}`), { force: true });
});

test('la cola de Colab respeta el orden de llegada y olvida a los que murieron', async () => {
  const { sacarNumero } = await import('./en_colab.mjs');
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fila_')), 'fila');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, '000000000000001_999999999'), ''); // número de un proceso muerto
  const uno = sacarNumero(dir);
  await new Promise((r) => { setTimeout(r, 5); });
  const dos = sacarNumero(dir, process.ppid);
  assert.equal(dos.toca(), false);
  assert.equal(uno.toca(), true);
  uno.soltar();
  assert.equal(dos.toca(), true);
});

test('en la cola de Colab lo corto pasa delante, salvo que lo largo lleve 15 minutos esperando', async (t) => {
  const { esCorta, sacarNumero } = await import('./en_colab.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_fila_'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let ahora = 1_000_000;
  const largo = sacarNumero(dir, process.pid, { desde: ahora, ahora: () => ahora });
  const corto = sacarNumero(dir, process.ppid, { corta: true, desde: ahora + 1, ahora: () => ahora });
  assert.deepEqual([corto.toca(), largo.toca()], [true, false]);
  ahora += 16 * 60_000;
  assert.deepEqual([corto.toca(), largo.toca()], [false, true]);
  assert.ok(esCorta(['node', 'scripts/fotos.mjs', '--proyecto=x']) && esCorta(['node', 'proyectos/x/motor/preparar.mjs']));
  assert.ok(!esCorta(['node', 'proyectos/x/motor/dibujar.mjs']) && !esCorta(null));
});

test('la gráfica de la PC tiene un solo turno y solo cambia sola lo que dibuja', async (t) => {
  const { gpuConTurno, tomarGpu, vaALaPc } = await import('./en_colab.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_gpu_'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const ruta = path.join(dir, 'turno');
  const soltar = tomarGpu(ruta);
  assert.ok(soltar && gpuConTurno(ruta));
  assert.equal(tomarGpu(ruta), null);
  soltar();
  assert.equal(gpuConTurno(ruta), false);
  fs.writeFileSync(ruta, '999999999'); // de un proceso muerto
  assert.ok(tomarGpu(ruta));
  assert.ok(vaALaPc({ comando: ['node', 'scripts/fotos.mjs'] }) && vaALaPc({ comando: ['node', 'proyectos/x/motor/dibujar.mjs'] }));
  for (const nombre of ['generar_audio', 'generar_anclas_palabras', 'cerrar_video']) assert.ok(!vaALaPc({ comando: ['node', `scripts/${nombre}.mjs`] }), nombre);
  assert.ok(!vaALaPc({ comando: ['node', 'x.mjs'], silencioso: true }) && !vaALaPc({ comando: null }));
});
