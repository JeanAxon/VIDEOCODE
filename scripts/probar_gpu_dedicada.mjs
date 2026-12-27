// Comprueba que la gráfica integrada no se puede usar en la PC, sin abrir ningún navegador: npm run probar:gpu
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { poner } from './candado_navegador.mjs';
import { enColab } from './equipo_local.mjs';
import { ENTORNO_DEDICADA, bloquearIntegrada, dispositivosIntegrada, exigirDedicada } from './gpu_dedicada.mjs';
import { ejecutarConPermiso } from './permiso_dueno.mjs';

const integrada = process.platform === 'linux' && !enColab() ? dispositivosIntegrada() : [];
const conIntegrada = { skip: !integrada.length };
const MOTIVO = 'prueba del bloqueo de la gráfica integrada';
const carpeta = () => fs.mkdtempSync(path.join(os.tmpdir(), 'vc_gpu_'));
/** Escribe en `salida` qué ve de cada dispositivo de la integrada (1:3 es /dev/null) y con qué controlador arrancaría. */
const espia = (salida) => `{ stat -c %t:%T ${integrada.join(' ')}; echo "$__EGL_VENDOR_LIBRARY_FILENAMES"; } > '${salida}'`;
const esperado = [...integrada.map(() => '1:3'), ENTORNO_DEDICADA.__EGL_VENDOR_LIBRARY_FILENAMES].join('\n');

test('reconoce la integrada por su fabricante, no por su número', () => {
  const raiz = carpeta();
  const [sys, dev] = ['sys', 'dev'].map((d) => path.join(raiz, d));
  fs.mkdirSync(dev);
  for (const [n, marca] of [['card1', '0x10de'], ['card2', '0x8086'], ['renderD128', '0x1002'], ['renderD129', '0x10de'], ['card2-eDP-1', '0x8086']]) {
    fs.mkdirSync(path.join(sys, n, 'device'), { recursive: true });
    fs.writeFileSync(path.join(sys, n, 'device', 'vendor'), `${marca}\n`);
    fs.writeFileSync(path.join(dev, n), '');
  }
  assert.deepEqual(dispositivosIntegrada({ sys, dev }).sort(), [path.join(dev, 'card2'), path.join(dev, 'renderD128')]);
});

test('si no se puede bloquear, no se ejecuta', () => {
  assert.throws(() => bloquearIntegrada(['ls'], { dispositivos: ['/dev/dri/x'], ejecutar: () => ({ status: 1, stderr: 'no' }) }), /no se ejecuta nada/);
  assert.deepEqual(bloquearIntegrada(['ls'], { dispositivos: [] }), ['ls']);
});

test('rechaza dibujar con la integrada o con la CPU', () => {
  exigirDedicada('ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 3050 Laptop GPU/PCIe/SSE2, OpenGL ES 3.2)', { local: true });
  for (const m of ['ANGLE (Intel, Mesa Intel(R) UHD Graphics (TGL GT1), OpenGL ES 3.2)', 'AMD Radeon Graphics', 'Google SwiftShader', 'llvmpipe', '', null]) {
    assert.throws(() => exigirDedicada(m, { local: true }), /dedicada/, String(m));
  }
});

test('una orden con permiso, y sus hijos, no ven la integrada; conserva argumentos y código de salida', conIntegrada, async () => {
  const raiz = carpeta();
  const salida = path.join(raiz, 'visto');
  const codigo = await ejecutarConPermiso({ motivo: MOTIVO, confirmadoEnChat: true, orden: ['sh', '-c', `sh -c "$1"; exit 7`, 'sh', espia(salida)] }, { raiz });
  assert.equal(codigo, 7);
  assert.equal(fs.readFileSync(salida, 'utf8').trim(), esperado);
});

/** Un «Chromium» de mentira detrás del portero real: anota lo que ve, sus argumentos y contesta por la tubería 4, como Playwright. */
function navegadorFalso() {
  const raiz = carpeta();
  fs.writeFileSync(path.join(raiz, '.env.local'), 'VIDEOCODE_RENDER_COLAB=1\n');
  const base = path.join(raiz, 'navegadores');
  const chrome = path.join(base, 'chromium-1', 'chrome-linux64', 'chrome');
  fs.mkdirSync(path.dirname(chrome), { recursive: true });
  fs.writeFileSync(path.join(base, 'chromium-1', 'INSTALLATION_COMPLETE'), '');
  const visto = path.join(raiz, 'visto');
  fs.writeFileSync(chrome, `#!/bin/sh\n${espia(visto)}\nprintf '%s|' "$@" > '${raiz}/args'\n[ -e /proc/self/fd/4 ] && cat <&3 >&4\nexit 0\n`, { mode: 0o755 });
  assert.equal(poner({ base, raiz }).length, 1);
  return { raiz, chrome, visto };
}

test('el portero tapa la integrada también dentro de una orden con permiso', conIntegrada, async () => {
  const { raiz, chrome, visto } = navegadorFalso();
  const guion = `require('child_process').spawnSync(${JSON.stringify(chrome)}, ['--uno', 'dos tres', ''], { stdio: 'inherit' })`;
  assert.equal(await ejecutarConPermiso({ motivo: MOTIVO, confirmadoEnChat: true, orden: ['node', '-e', guion] }, { raiz }), 0);
  assert.equal(fs.readFileSync(visto, 'utf8').trim(), esperado);
  assert.equal(fs.readFileSync(path.join(raiz, 'args'), 'utf8'), '--uno|dos tres||');
});

test('el portero la tapa por sí solo y conserva las tuberías de Playwright', conIntegrada, () => {
  const { raiz, chrome, visto } = navegadorFalso();
  fs.writeFileSync(path.join(raiz, '.env.local'), 'VIDEOCODE_RENDER_COLAB=0\n'); // sin exigir permiso: nadie lo tapó antes
  fs.writeFileSync(path.join(raiz, 'pregunta'), 'hola');
  const [entra, sale] = [fs.openSync(path.join(raiz, 'pregunta'), 'r'), fs.openSync(path.join(raiz, 'respuesta'), 'w')];
  const r = spawnSync(chrome, ['--uno', 'dos tres', ''], { stdio: ['ignore', 'pipe', 'pipe', entra, sale], encoding: 'utf8', timeout: 10000 });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(visto, 'utf8').trim(), esperado);
  assert.equal(fs.readFileSync(path.join(raiz, 'args'), 'utf8'), '--uno|dos tres||');
  assert.equal(fs.readFileSync(path.join(raiz, 'respuesta'), 'utf8'), 'hola');
});

test('al detenerla, la señal llega a la orden y no solo a su envoltura', conIntegrada, async () => {
  const raiz = carpeta();
  const marca = path.join(raiz, 'detenida');
  setTimeout(() => process.kill(process.pid, 'SIGTERM'), 700);
  const codigo = await ejecutarConPermiso({ motivo: MOTIVO, confirmadoEnChat: true, orden: ['sh', '-c', `trap "echo si > '${marca}'; exit 5" TERM; sleep 5 & wait`] }, { raiz });
  assert.equal(codigo, 5);
  assert.equal(fs.readFileSync(marca, 'utf8').trim(), 'si');
});
