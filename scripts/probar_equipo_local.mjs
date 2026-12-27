// Pruebas del bloqueo de la PC y del envío a Colab (sin red ni navegador): npm run probar:equipo
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirNavegador, enColab, estadoGpuLocal, exigirPermisoLocal, ordenProhibida, pcProtegida } from './equipo_local.mjs';
import { colabOcupado, diferencias } from './en_colab.mjs';
import { atenderHook } from './guardian_reparto.mjs';
import { motivoNoAplica } from './permiso_dueno.mjs';

const carpeta = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_equipo_')); fs.writeFileSync(path.join(d, '.env.local'), 'VIDEOCODE_RENDER_COLAB=1\n'); return d; };

test('sin permiso no se abre ningún navegador', { skip: enColab() || !pcProtegida() }, async () => {
  let abierto = false;
  await assert.rejects(abrirNavegador({ launch: () => { abierto = true; } }), /PC del dueño/);
  assert.equal(abierto, false);
});

test('una instalación 100 % local sigue funcionando sin permisos', () => {
  const raiz = carpeta();
  assert.throws(() => exigirPermisoLocal('x', raiz), /PC del dueño/);
  fs.rmSync(path.join(raiz, '.env.local'));
  exigirPermisoLocal('x', raiz);
  assert.equal(ordenProhibida('npx remotion render X', raiz, raiz), null);
});

test('el permiso para usar la PC no se pide en el chat, sino en la ventana', () => {
  const pregunta = { question: 'Equipo local · render: Colab no tiene GPU libre', options: [{ label: 'Permitir' }, { label: 'No permitir' }] };
  const r = atenderHook({ hook_event_name: 'PreToolUse', tool_name: 'AskUserQuestion', tool_input: { questions: [pregunta] } }, carpeta());
  assert.match(r.hookSpecificOutput.permissionDecisionReason, /permiso:local/);
});

test('frena los scripts sueltos que dibujan, no el trabajo normal', () => {
  const raiz = carpeta();
  fs.mkdirSync(path.join(raiz, 'scripts'));
  fs.writeFileSync(path.join(raiz, 'scripts', 'ver_beats.mjs'), "import { chromium } from 'playwright-core';");
  fs.writeFileSync(path.join(raiz, 'fotos.mjs'), "import { chromium } from 'playwright-core';");
  fs.writeFileSync(path.join(raiz, 'fotos.py'), 'from playwright.sync_api import sync_playwright');
  fs.writeFileSync(path.join(raiz, 'datos.mjs'), 'console.log(1)');
  fs.writeFileSync(path.join(raiz, 'captura.mjs'), "import { chromium } from 'playwright-core';\nawait p.screenshot({ path: 'x.png' });");
  const mal = [
    'node fotos.mjs --beat=3', `cd ${raiz} && timeout 90 node fotos.mjs`, 'python3 fotos.py', 'npx hyperframes render salida', 'npx remotion still X',
    "node -e \"require('playwright-core').chromium.launch()\"", "node --input-type=module <<'E'\nimport { chromium } from 'playwright-core';\nE",
    'npm run colab:correr -- --proyecto=x -- node captura.mjs', `S=${raiz}; npm run -s colab:correr -- --proyecto=x -- node --input-type=module -e "$(cat $S/captura.mjs)"`,
    "npm run colab:correr -- --proyecto=x -- node -e 'await p.screenshot()'",
    'VIDEOCODE_RENDER_COLAB=0 npm run render -- --proyecto=x', 'VIDEOCODE_EN_COLAB=1 node scripts/ver_beats.mjs', 'chromium --headless --screenshot http://localhost',
  ];
  for (const o of mal) assert.ok(ordenProhibida(o, raiz, raiz), o);
  const bien = [
    'node scripts/ver_beats.mjs --proyecto=x', 'node datos.mjs', 'grep -rn playwright scripts', 'npm run cerrar -- --proyecto=x', 'cat fotos.mjs', "python3 - <<'E'\nprint(1)\nE\npgrep -fc ms-playwright/chromium",
    'npm run colab:correr -- --proyecto=x -- node fotos.mjs', 'npm run fotos -- --proyecto=x --fotos="04:3.1"', 'npm run colab:correr -- --proyecto=x -- node scripts/ver_beats.mjs', 'node --check fotos_nuevas.mjs',
  ];
  for (const o of bien) assert.equal(ordenProhibida(o, raiz, raiz), null, o);
});

test('solo sube lo que cambió y no borra lo que pesa', () => {
  const d = diferencias({ a: '1', b: '2', c: '3' }, { a: '1', b: 'x', viejo: '9', 'libreria/audio/musica/m.mp3': '5', 'salida/x/exportes/v.mp4': '7' }, (f) => f.includes('/exportes/'));
  assert.deepEqual(d, { subir: ['b', 'c'], borrar: ['viejo'] });
});

test('el permiso permanente vale solo con Colab ocupado por otro trabajo y la gráfica libre', () => {
  const gpu = { libre: true, resumen: 'RTX' };
  assert.equal(motivoNoAplica({ dueno: 'otro' }, gpu), null);
  assert.match(motivoNoAplica(null, gpu), /no está ocupado/);
  assert.match(motivoNoAplica({ dueno: 'otro' }, { ...gpu, libre: false }), /--esperar-cola/);

  const antes = process.env.VIDEOCODE_COLAB_SESSION;
  process.env.VIDEOCODE_COLAB_SESSION = `prueba_${process.pid}`;
  const turno = path.join(os.tmpdir(), `videocode_colab_sesion_prueba_${process.pid}.turno`);
  const con = (texto) => { fs.writeFileSync(turno, texto); return colabOcupado(); };
  try {
    assert.equal(colabOcupado(), null);
    assert.deepEqual(con(`${process.ppid}\notro_video\n`), { dueno: 'otro_video' });
    assert.equal(con(`${process.ppid}\ncalentar\n`), null);
    assert.equal(con('999999999\nmuerto\n'), null);
  } finally {
    fs.rmSync(turno, { force: true });
    if (antes === undefined) delete process.env.VIDEOCODE_COLAB_SESSION; else process.env.VIDEOCODE_COLAB_SESSION = antes;
  }
});

test('estadoGpuLocal distingue gráfica libre, ocupada y ausente', () => {
  const libre = estadoGpuLocal(() => ({ status: 0, stdout: 'NVIDIA GeForce RTX 3050 Laptop GPU, 5, 120, 4096\n' }));
  assert.equal(libre.disponible, true);
  assert.equal(libre.libre, true);
  assert.equal(libre.vramLibreMb, 3976);

  const ocupadaUso = estadoGpuLocal(() => ({ status: 0, stdout: 'NVIDIA GeForce RTX 3050 Laptop GPU, 82, 500, 4096\n' }));
  assert.equal(ocupadaUso.disponible, true);
  assert.equal(ocupadaUso.libre, false);

  const ocupadaVram = estadoGpuLocal(() => ({ status: 0, stdout: 'NVIDIA GeForce RTX 3050 Laptop GPU, 10, 3200, 4096\n' }));
  assert.equal(ocupadaVram.disponible, true);
  assert.equal(ocupadaVram.libre, false);

  const sinGpu = estadoGpuLocal(() => ({ status: 1, stdout: '', error: new Error('ENOENT') }));
  assert.equal(sinGpu.disponible, false);
  assert.equal(sinGpu.libre, false);
});
