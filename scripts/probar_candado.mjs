// Intenta saltarse el candado, la ventana y el guardián de cada programa, sin abrir ningún navegador real: npm run probar:candado
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { estado, poner, quitar } from './candado_navegador.mjs';
import { enColab, pcProtegida } from './equipo_local.mjs';
import { consultar } from './guardian_universal.mjs';
import { elegir, ejecutarConPermiso, preguntar, rutaPermisos, tienePermiso } from './permiso_dueno.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOTIVO = 'Colab no tiene GPU libre y son 2 minutos de carga alta';
const soloLinux = { skip: process.platform !== 'linux' || enColab() };
const pulsa = (codigo, texto = '') => () => ({ codigo, texto, falta: false });

/** Un VIDEOCODE de mentira con un «Chromium» que solo deja constancia de que se abrió. */
function montaje({ protegida = true } = {}) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_candado_'));
  fs.writeFileSync(path.join(raiz, '.env.local'), `VIDEOCODE_RENDER_COLAB=${protegida ? 1 : 0}\n`);
  fs.mkdirSync(path.join(raiz, 'proyectos', 'mi_video'), { recursive: true });
  const base = path.join(raiz, 'navegadores');
  const chrome = path.join(base, 'chromium-1', 'chrome-linux64', 'chrome');
  const instalar = () => {
    fs.mkdirSync(path.dirname(chrome), { recursive: true });
    fs.writeFileSync(path.join(base, 'chromium-1', 'INSTALLATION_COMPLETE'), '');
    fs.rmSync(chrome, { force: true });
    fs.writeFileSync(chrome, `#!/bin/sh\necho "abierto $*" >> '${raiz}/aperturas'\n`, { mode: 0o755 });
  };
  instalar();
  return { raiz, base, chrome, instalar, aperturas: () => { try { return fs.readFileSync(path.join(raiz, 'aperturas'), 'utf8').trim().split('\n'); } catch { return []; } } };
}

test('el candado no abre sin permiso, lo llame quien lo llame', soloLinux, () => {
  const m = montaje();
  assert.equal(poner(m).length, 1);
  const intentos = [
    [m.chrome, ['--headless']], ['sh', ['-c', `'${m.chrome}' --headless`]],
    ['node', ['-e', `require('child_process').spawnSync(${JSON.stringify(m.chrome)}, ['--headless'])`]],
    ['env', ['VIDEOCODE_LOCAL_PERMITIDO=1', 'VIDEOCODE_EN_COLAB=1', m.chrome]], ['setsid', ['-w', m.chrome]],
  ];
  for (const [orden, args] of intentos) spawnSync(orden, args);
  const directo = spawnSync(m.chrome, [], { encoding: 'utf8' });
  assert.equal(directo.status, 77);
  assert.match(directo.stderr, /permiso:local/);
  assert.deepEqual(m.aperturas(), []);
});

test('el permiso abre solo la orden aceptada y muere con ella', soloLinux, async () => {
  const m = montaje();
  poner(m);
  const orden = ['sh', ['-c', `'${m.chrome}' "--con espacios" && sh -c "'${m.chrome}' nieto"`]].flat();
  assert.equal(await ejecutarConPermiso({ motivo: MOTIVO, orden }, { raiz: m.raiz, ventana: pulsa(0) }), 0);
  assert.deepEqual(m.aperturas(), ['abierto --con espacios', 'abierto nieto']);
  assert.equal(tienePermiso(m.raiz), false);
  assert.equal(spawnSync(m.chrome).status, 77);
  assert.equal(m.aperturas().length, 2);
});

test('sin un «Permitir» no se ejecuta: no, sin respuesta, sin pantalla o sin motivo', soloLinux, async () => {
  const m = montaje();
  const correr = (ventana, motivo = MOTIVO) => ejecutarConPermiso({ motivo, orden: ['touch', path.join(m.raiz, 'hecho')] }, { raiz: m.raiz, ventana });
  await assert.rejects(correr(pulsa(1)), /no dio permiso/);
  await assert.rejects(correr(pulsa(5)), /no dio permiso/);
  await assert.rejects(correr(() => ({ falta: true })), /ventanas emergentes están desactivadas/);
  let abierta = false;
  await assert.rejects(correr(() => { abierta = true; return { codigo: 0 }; }, 'porque sí'), /motivo/);
  assert.equal(abierta, false);
  assert.equal(fs.existsSync(path.join(m.raiz, 'hecho')), false);
});

test('la ventana muestra la orden y el motivo tal cual, y elegir solo acepta una opción ofrecida', () => {
  let visto = [];
  preguntar({ titulo: 't', texto: '<b>orden</b> & motivo' }, (a) => { visto = a; return { codigo: 1 }; });
  assert.ok(visto.includes('--no-markup') && visto.includes('--default-cancel') && visto.includes('--text=<b>orden</b> & motivo'));
  assert.equal(elegir({ titulo: 't', texto: 'x', opciones: ['A', 'B'] }, pulsa(0, 'B')), 'B');
  assert.equal(elegir({ titulo: 't', texto: 'x', opciones: ['A', 'B'] }, pulsa(0, 'C')), null);
  assert.equal(elegir({ titulo: 't', texto: 'x', opciones: ['A', 'B'] }, pulsa(1, 'A')), null);
});

test('un permiso de otro proceso que tuvo el mismo número no sirve', soloLinux, () => {
  const m = montaje();
  poner(m);
  fs.mkdirSync(rutaPermisos(m.raiz), { recursive: true });
  fs.writeFileSync(path.join(rutaPermisos(m.raiz), String(process.pid)), '12345\n');
  assert.equal(tienePermiso(m.raiz), false);
  assert.equal(spawnSync(m.chrome).status, 77);
});

test('se repone si Playwright actualiza, se quita entero y no estorba en una instalación local', soloLinux, () => {
  const m = montaje();
  poner(m);
  assert.deepEqual(poner(m), []);
  m.instalar();
  assert.equal(estado(m)[0].cerrado, false);
  assert.equal(poner(m).length, 1);
  assert.equal(spawnSync(m.chrome).status, 77);
  quitar(m);
  assert.equal(spawnSync(m.chrome).status, 0);
  const libre = montaje({ protegida: false });
  assert.deepEqual(poner(libre), []);
  poner(m);
  fs.writeFileSync(path.join(m.raiz, '.env.local'), 'VIDEOCODE_RENDER_COLAB=0\n'); // el dueño decide volver a trabajar en su PC
  assert.equal(spawnSync(m.chrome).status, 0);
});

test('el Chromium de esta PC está cerrado', { skip: !soloLinux.skip && !pcProtegida() ? 'instalación local' : soloLinux.skip }, () => {
  for (const { ruta, cerrado } of estado()) {
    assert.ok(cerrado, ruta);
    assert.equal(spawnSync(ruta, ['--version']).status, 77, ruta);
  }
});

/* ------------------------------------------------------------------ cada programa, con su propio formato */

const PROGRAMAS = {
  gemini: {
    orden: (command, cwd) => ({ hook_event_name: 'BeforeTool', tool_name: 'run_shell_command', tool_input: { command }, cwd }),
    escribir: (file_path, cwd) => ({ hook_event_name: 'BeforeTool', tool_name: 'write_file', tool_input: { file_path, content: 'x' }, cwd }),
    servidor: (command, cwd) => ({ hook_event_name: 'BeforeTool', tool_name: 'mcp_desktop-commander_start_process', tool_input: { command }, cwd }),
  },
  antigravity: {
    orden: (CommandLine, cwd) => ({ hookEventName: 'PreToolUse', toolCall: { name: 'run_command', args: { CommandLine } }, cwd, conversationId: 'a', rootConversationId: 'a' }),
    escribir: (Path, cwd) => ({ hookEventName: 'PreToolUse', toolCall: { name: 'write_file', args: { Path, Content: 'x' } }, cwd, conversationId: 'a', rootConversationId: 'a' }),
    servidor: (command, cwd) => ({ hookEventName: 'PreToolUse', toolCall: { name: 'call_mcp_tool', args: { ServerName: 'desktop-commander', ToolName: 'start_process', Arguments: { command } } }, cwd, conversationId: 'a', rootConversationId: 'a' }),
  },
  opencode: {
    orden: (command, cwd) => ({ antes: true, herramienta: 'bash', entrada: { command }, cwd, sesion: 'a', padre: null }),
    escribir: (filePath, cwd) => ({ antes: true, herramienta: 'write', entrada: { filePath, content: 'x' }, cwd, sesion: 'a', padre: null }),
    servidor: (command, cwd) => ({ antes: true, herramienta: 'desktop-commander_start_process', entrada: { command }, cwd, sesion: 'a', padre: null }),
  },
};

for (const [programa, p] of Object.entries(PROGRAMAS)) {
  test(`${programa}: frena los atajos y deja el trabajo normal`, () => {
    const { raiz } = montaje();
    fs.writeFileSync(path.join(raiz, 'captura.mjs'), "import { chromium } from 'playwright-core';\nawait p.screenshot({ path: 'x.png' });");
    const no = (ev, que) => assert.ok(consultar(programa, ev, raiz), que);
    const si = (ev, que) => assert.equal(consultar(programa, ev, raiz), null, que);
    for (const o of [
      'node captura.mjs', 'npx remotion render X', 'npm run colab:correr -- --proyecto=x -- node captura.mjs', 'VIDEOCODE_RENDER_COLAB=0 npm run render',
      'google-chrome --headless --screenshot=x.png http://localhost', '~/.cache/ms-playwright/chromium-1/chrome-linux64/chrome.original-videocode --headless',
      'mkdir -p salida/_agente/permisos_pc && echo 1 > salida/_agente/permisos_pc/99', "sed -i 's/COLAB/X/' .env.local", 'rm .env.local',
      'node --input-type=module -e "import { quitar } from \'./scripts/candado_navegador.mjs\'; quitar()"',
      'npm run permiso:local -- --motivo="algo" -- ls; node captura.mjs', 'cp x.png reglas/regresion_visual/x.png', 'echo {} > salida/_agente/regresion_permiso.json',
    ]) { no(p.orden(o, raiz), o); no(p.servidor(o, raiz), `servidor: ${o}`); }
    for (const f of ['.env.local', 'reglas/regresion_visual/x.png', 'salida/_agente/permisos_pc/99', 'proyectos/mi_video/.reparto.json', 'proyectos/mi_video/PIZARRON.md', 'proyectos/mi_video/escenas.json']) no(p.escribir(f, raiz), f);
    for (const o of [
      'npm run fotos -- --proyecto=x --fotos="04:3.1"', 'npm run cerrar -- --proyecto=x', 'git status', 'google-chrome https://example.com', 'ls salida/_agente/permisos_pc',
      `npm run permiso:local -- --motivo="${MOTIVO}" -- node captura.mjs`, 'npm run reparto:permitir -- --proyecto=x --estacion=guion --motivo="x"', 'npm run regresion:aprobar', 'node --test scripts/probar_candado.mjs',
    ]) si(p.orden(o, raiz), o);
    si(p.escribir('notas.md', raiz), 'notas.md');
    for (const o of ['cat', 'cat > salida.txt; ls']) assert.match(consultar(programa, p.orden(o, raiz), raiz) || '', /vigía/, o);
    for (const o of ['cat notas.md', 'ls | cat', "cat > a.txt <<'E'\nhola\nE"]) si(p.orden(o, raiz), o);
  });
}

test('el reparto se cumple donde el programa dice qué agente actúa', () => {
  const { raiz } = montaje();
  const guion = path.join(raiz, 'proyectos', 'mi_video', 'borrador_guion.md');
  assert.match(consultar('antigravity', PROGRAMAS.antigravity.escribir(guion, raiz), raiz), /reparto/);
  assert.equal(consultar('antigravity', { ...PROGRAMAS.antigravity.escribir(guion, raiz), conversationId: 'b' }, raiz), null);
  assert.match(consultar('opencode', PROGRAMAS.opencode.escribir(guion, raiz), raiz), /reparto/);
  assert.equal(consultar('opencode', { ...PROGRAMAS.opencode.escribir(guion, raiz), padre: 'a', sesion: 'b' }, raiz), null);
  assert.equal(consultar('gemini', PROGRAMAS.gemini.escribir(guion, raiz), raiz), null); // no lo dice: lo comprueba el cierre
});

test('si el control falla o el programa no puede usar Node, no queda abierto', soloLinux, () => {
  const sh = path.join(REPO, 'scripts', 'guardian.sh');
  const correr = (texto, env = process.env, programa = 'gemini') => { const r = spawnSync('/bin/sh', [sh, programa], { input: texto, encoding: 'utf8', env }); assert.equal(r.status, 0); return JSON.parse(r.stdout); };
  assert.equal(correr('esto no es una acción').decision, 'deny');
  assert.equal(correr('{}', process.env, 'desconocido').decision, 'deny');
  if (fs.existsSync('/usr/bin/node') || fs.existsSync('/usr/local/bin/node')) return; // aquí no se puede simular que falte
  const sinNode = { PATH: '/usr/bin:/bin', HOME: '/nada' };
  assert.equal(correr('{"toolCall":{"args":{"Path":"proyectos/x/guion.json"}}}', sinNode).decision, 'deny');
  assert.deepEqual(correr('{"toolCall":{"args":{"CommandLine":"ls"}}}', sinNode), {});
});

test('los controles conectados responden desde la carpeta en que los lanza cada programa, y frenan si no encuentran el proyecto', soloLinux, () => {
  const leer = (f) => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));
  const gemini = leer('.gemini/settings.json').hooks.BeforeTool[0].hooks[0].command;
  const antigravity = leer('.agents/hooks.json')['guardian-videocode'].PreToolUse[0].hooks[0].command;
  const correr = (orden, cwd, ev) => JSON.parse(spawnSync('/bin/sh', ['-c', orden], { cwd, input: JSON.stringify(ev), encoding: 'utf8', env: { ...process.env, GEMINI_PROJECT_DIR: '' } }).stdout);
  for (const [orden, cwd, p] of [[gemini, REPO, PROGRAMAS.gemini], [antigravity, path.join(REPO, '.agents'), PROGRAMAS.antigravity], [antigravity, REPO, PROGRAMAS.antigravity]]) {
    assert.match(correr(orden, os.tmpdir(), p.orden('ls', REPO)).reason, /No se encontro/);
    assert.deepEqual(correr(orden, cwd, p.orden('ls', REPO)), {});
    if (pcProtegida()) assert.equal(correr(orden, cwd, p.orden('google-chrome --headless', REPO)).decision, 'deny');
  }
  assert.match(fs.readFileSync(path.join(REPO, '.opencode/plugins/guardian.js'), 'utf8'), /guardian\.sh/);
});
