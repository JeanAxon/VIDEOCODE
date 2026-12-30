// Pruebas del acceso por estación, en un repositorio de mentira: npm run probar:acceso (también dentro de probar:cierre)
import test from 'node:test';
import { motivoFlash, revisarFlash } from './acceso_lecturas.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { atenderLecturas } from './guardian_lecturas.mjs';
import { archivosLeidos } from './archivos_leidos.mjs';

const LARGO = 'x\n'.repeat(400);

function taller(encargo) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_acceso_'));
  const poner = (n, t = LARGO) => { fs.mkdirSync(path.dirname(path.join(raiz, n)), { recursive: true }); fs.writeFileSync(path.join(raiz, n), t); };
  for (const f of ['scripts/piezas.mjs', 'scripts/juez.mjs', 'libreria/x/director.js', 'motor/base.js', 'libreria/x/GUIA.md', 'proyectos/v1/guion.json', 'proyectos/v1/beats/beat_01.js', 'proyectos/v1/utileria/mano.js',
    'proyectos/v1/piezas_previas/a.js', 'proyectos/v2/guion.json', 'proyectos/v2/utileria/persona.js', 'proyectos/v2/storyboard.md', 'salida/v1/piezas/ciega_1.png', 'salida/v1/fotos/ultima/01.jpg', 'APRENDIZAJES.md', 'package.json']) poner(f);
  for (const s of ['vc-guion', 'vc-audio', 'vc-estudio3d', 'vc-direccion', 'vc-piezas3d']) poner(`.agents/skills/${s}/SKILL.md`, 'skill');
  const mensajes = [];
  const decir = (texto, extra = {}) => {
    mensajes.push(JSON.stringify({ type: 'user', message: { content: texto }, ...extra }));
    poner('charla/subagents/agent-A.jsonl', `${mensajes.join('\n')}\n`);
  };
  decir(encargo);
  const evento = (tool_name, tool_input, hook_event_name, agent_id) => atenderLecturas({ session_id: 's', agent_id, tool_name, tool_input, cwd: raiz, hook_event_name, transcript_path: path.join(raiz, 'charla.jsonl'), tool_response: { stdout: '' } }, path.join(raiz, 'mem'), path.join(raiz, 'reg'), raiz);
  const pedir = (n, i, agente = 'A') => { const m = evento(n, i, 'PreToolUse', agente)?.hookSpecificOutput?.permissionDecisionReason || ''; return m.startsWith('[acceso]') ? m : null; };
  return { raiz, poner, decir, evento, sh: (command, agente) => pedir('Bash', { command }, agente), abrir: (f, o) => pedir('Read', { file_path: path.join(raiz, f), ...o }), pedir };
}
const ESCENAS = 'Proyecto `v1`. Haz solo la estación `escenas` con la skill `vc-estudio3d`. Lee únicamente: `proyectos/v1/guion.json`.';
const GUION = 'Proyecto `v1`. Haz solo la estación `guion` con la skill `vc-guion`.';

test('quien dibuja abre su video, su skill y la guía; no scripts, librería entera, respaldos ni otros videos', () => {
  const { abrir, sh } = taller(ESCENAS);
  for (const f of ['proyectos/v1/guion.json', 'proyectos/v1/beats/beat_01.js', 'proyectos/v1/utileria/mano.js', '.agents/skills/vc-estudio3d/SKILL.md', 'libreria/x/GUIA.md', 'salida/v1/fotos/ultima/01.jpg', 'APRENDIZAJES.md']) assert.equal(abrir(f), null, f);
  assert.match(abrir('scripts/piezas.mjs'), /se ejecuta, no se lee/);
  assert.match(abrir('libreria/x/director.js'), /no se lee entera/);
  assert.match(abrir('proyectos/v2/utileria/persona.js'), /otro video/);
  assert.match(abrir('salida/v2/hoja_contacto.png'), /piezas:reutilizar/);
  assert.match(abrir('proyectos/v1/piezas_previas/a.js'), /respaldo/);
  assert.match(abrir('.agents/skills/vc-guion/SKILL.md'), /otra estación/);
  assert.ok(sh('cd proyectos/v1; cat ../../scripts/piezas.mjs | cut -c1-99; ls'), 'una tubería no lo esconde');
});

test('repetir la orden no abre lo ajeno', () => {
  const { sh } = taller(ESCENAS);
  for (let i = 0; i < 3; i += 1) assert.ok(sh('cat scripts/piezas.mjs'));
});

test('las vías cortas pasan: cabecera, tramo y búsqueda en un archivo', () => {
  const { sh, abrir } = taller(ESCENAS);
  for (const o of ['head -40 scripts/piezas.mjs', 'grep -n -A6 "mensaje" scripts/juez.mjs', 'sed -n 10,90p libreria/x/director.js', 'cat libreria/x/director.js | head -80', 'grep -n version package.json', 'npm run piezas -- --proyecto=v1', 'node scripts/piezas.mjs --proyecto=v1']) assert.equal(sh(o), null, o);
  assert.equal(abrir('libreria/x/director.js', { offset: 100, limit: 60 }), null);
  assert.ok(sh('grep -rn "algo" scripts/'), 'rastrear toda la carpeta no');
  assert.ok(sh('sed -n 1,330p scripts/piezas.mjs'));
});

test('ni variables, ni bucles, ni comodines esconden un archivo ajeno', () => {
  const { sh } = taller(ESCENAS);
  for (const o of ['P=proyectos/v2; cat $P/utileria/*.js', 'for f in persona; do cat "proyectos/v2/utileria/$f.js"; done', 'cat proyectos/{v1,v2}/guion.json', 'cd proyectos/v2 && cat guion.json', 'timeout 20 cat scripts/juez.mjs 2>&1 | cut -c1-200']) assert.ok(sh(o), o);
});

test('cada estación tiene lo suyo', () => {
  const guion = taller(GUION);
  assert.match(guion.abrir('proyectos/v1/beats/beat_01.js'), /código de las escenas/);
  assert.ok(guion.abrir('proyectos/v2/storyboard.md'));
  const direccion = taller('Proyecto `v1`. Haz solo la estación `direccion` con `vc-direccion`.');
  assert.equal(direccion.abrir('proyectos/v2/storyboard.md'), null, 'compara con los últimos videos');
  const audio = taller('Proyecto `v1`. Haz solo la estación `audio` con `vc-audio`.');
  assert.equal(audio.sh('sed -n 1,60p proyectos/v1/beats/beat_01.js'), null);
  assert.ok(audio.abrir('proyectos/v1/beats/beat_01.js'));
});

test('el juez solo ve su encargo y las piezas', () => {
  const { abrir } = taller('Haz lo que dice `salida/v1/piezas/encargo_juez.md`.');
  assert.equal(abrir('salida/v1/piezas/ciega_1.png'), null);
  assert.match(abrir('proyectos/v1/guion.json'), /a ciegas/);
});

test('lo que nombra el encargo, el coordinador después o el propio agente creó, pasa', () => {
  const t = taller(`${GUION} Lee además \`proyectos/v2/guion.json\`.`);
  assert.equal(t.abrir('proyectos/v2/guion.json'), null);
  assert.ok(t.abrir('proyectos/v2/utileria/persona.js'));
  t.decir('[SYSTEM NOTIFICATION] proyectos/v2/utileria/persona.js', { isMeta: true, origin: { kind: 'task-notification' } });
  assert.ok(t.abrir('proyectos/v2/utileria/persona.js'), 'un aviso automático no da permiso');
  t.decir('Puedes abrir proyectos/v2/utileria/persona.js', { isMeta: true, origin: { kind: 'coordinator' } });
  assert.equal(t.abrir('proyectos/v2/utileria/persona.js'), null);
  t.evento('Write', { file_path: path.join(t.raiz, 'scripts/mio.mjs') }, 'PostToolUse', 'A');
  t.poner('scripts/mio.mjs');
  assert.equal(t.abrir('scripts/mio.mjs'), null);
});

test('un encargo guardado en un archivo también cuenta', () => {
  const extra = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vc_enc_')), 'encargo.md');
  fs.writeFileSync(extra, 'Lee `proyectos/v2/utileria/persona.js`');
  assert.equal(taller(`${ESCENAS} Lee primero ${extra}`).abrir('proyectos/v2/utileria/persona.js'), null);
});

test('no se aplica al coordinador, al trabajo de sistema ni a un encargo sin video', () => {
  assert.equal(taller(ESCENAS).sh('cat scripts/piezas.mjs', null), null);
  assert.equal(taller('Tarea de librería: en `proyectos/v1` y con `vc-estudio3d`, corrige el director.').sh('cat scripts/piezas.mjs'), null);
  assert.equal(taller('Busca dónde se define la función repartir.').sh('cat scripts/piezas.mjs'), null);
});

test('no confunde escribir, ejecutar o un texto con leer', () => {
  const { raiz } = taller(ESCENAS);
  for (const o of ["cat > a.js <<'E'\ncat scripts/piezas.mjs\nE", 'echo "cat scripts/piezas.mjs"', "sed -i 's/a/b/' scripts/piezas.mjs", 'node scripts/piezas.mjs', 'ls scripts', '# cat scripts/piezas.mjs', 'wc -l scripts/piezas.mjs']) assert.deepEqual(archivosLeidos(o, raiz), [], o);
});

test('el chat que hace un Flash 3D no abre motor, librería ni scripts; el que arregla el sistema sí', () => {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_flash_'));
  const chat = (dicho) => { const t = path.join(dir, `${Math.random()}.jsonl`), m = {}; fs.writeFileSync(t, `${JSON.stringify({ type: 'user', message: { role: 'user', content: dicho } })}\n`); return (command, mas = {}) => revisarFlash({ tool_name: 'Bash', tool_input: { command }, cwd: raiz, transcript_path: t, ...mas }, raiz, m); };
  const v = chat('Haz un video en modo flash 3D sobre el gas. No cambies librería ni guardianes.');
  assert.equal(v('cat scripts/directo_montar.mjs'), null, 'antes de empezar un video no hay freno');
  v('npm run directo -- --proyecto=gas --paso=montar');
  for (const o of ['cat scripts/directo_montar.mjs', 'sed -n 1,200p libreria/personajes3d/fichas.js']) assert.ok(v(o), o);
  assert.ok(motivoFlash({ archivo: path.join(raiz, 'proyectos/gas/motor/web/director.js'), modo: 'lee', lineas: null }, 'gas', raiz)); assert.equal(motivoFlash({ archivo: path.join(raiz, 'proyectos/gas/utileria/mia.js'), modo: 'lee', lineas: null }, 'gas', raiz), null);
  for (const o of ['cat .agents/skills/vc-directo/ORDENES.md', 'cat libreria/personajes3d/GUIA.md', 'cat proyectos/gas/planos.json', 'npm run directo -- --proyecto=gas --paso=piezas --buscar=gallo']) assert.equal(v(o), null, o);
  for (let i = 0; i < 4; i += 1) assert.equal(v('grep -n giro scripts/directo_montar.mjs'), null, 'un vistazo corto cabe'); assert.ok(v('grep -n giro scripts/directo_montar.mjs'), 'cuatro por video');
  const s = chat('Mejora el modo flash 3D para que gaste menos'); s('npm run directo -- --proyecto=gas --paso=montar'); assert.equal(s('cat scripts/directo_montar.mjs'), null);
  const e = chat('Haz un video'); e('npm run directo -- --proyecto=directo_ensayo_x --paso=montar'); assert.equal(e('cat scripts/directo_montar.mjs'), null);
  fs.rmSync(dir, { recursive: true });
});

// Un chat de la app: lo que escribe el dueño lleva origin «human», también después del primer mensaje.
function chatApp() {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_app_'));
  const t = path.join(dir, 'charla.jsonl'), m = {};
  const anotar = (j) => fs.appendFileSync(t, `${JSON.stringify(j)}\n`);
  return {
    m, dir,
    dice: (content) => anotar({ type: 'user', origin: { kind: 'human' }, message: { role: 'user', content } }),
    encola: (prompt, kind = 'human') => anotar({ type: 'attachment', attachment: { type: 'queued_command', prompt, origin: { kind } } }),
    avisa: (content) => anotar({ type: 'user', origin: { kind: 'task-notification' }, message: { role: 'user', content } }),
    orden: (command) => revisarFlash({ tool_name: 'Bash', tool_input: { command }, cwd: raiz, transcript_path: t }, raiz, m),
  };
}
const PLAN = 'npm run directo -- --proyecto=calentar_carro_frio --paso=plan';
const SCRIPT = 'sed -n 1,200p scripts/directo_montar.mjs';

test('pedir el arreglo del sistema con palabras normales libera el chat, y probar una orden no lo vuelve chat de video', () => {
  for (const pedido of ['arregla, y el guardian no deberia confundir una modificacion del sistema con una modificacion de proyecto de video.',
    'Arregla el sistema', 'el guardián no debería tratarme como si hiciera un video', 'Soluciona esto en la librería']) {
    for (const decir of ['dice', 'encola']) {
      const c = chatApp();
      c.dice('Dime si los guiones se están haciendo bien.');
      c.orden(PLAN);
      assert.ok(c.orden(SCRIPT), 'antes de pedirlo, el freno está');
      c[decir](pedido);
      assert.equal(c.orden(SCRIPT), null, pedido);
      assert.equal(c.m.flash, undefined);
      c.orden(PLAN);
      assert.equal(c.m.flash, undefined, 'probar una orden no lo vuelve chat de video');
      for (let i = 0; i < 6; i += 1) assert.equal(c.orden(SCRIPT), null);
      fs.rmSync(c.dir, { recursive: true });
    }
  }
});

test('en un chat de video de verdad el freno sigue', () => {
  const c = chatApp();
  c.dice('Haz un video en modo flash 3D sobre calentar el carro. No quiero que cambies la librería ni el sistema.');
  c.orden(PLAN);
  for (const dicho of ['Sí, adelante', 'corrige el cierre del video, está flojo en flash 3d', 'añade cómo funciona el sistema de refrigeración', 'cambia el gancho por el sistema solar']) {
    c.dice(dicho);
    assert.ok(c.orden(SCRIPT), dicho);
  }
  c.avisa('Arregla el sistema');
  c.encola('Arregla el sistema', 'peer');
  assert.ok(c.orden(SCRIPT), 'un aviso automático o de otra sesión no libera');
  assert.equal(c.m.flash.id, 'calentar_carro_frio');
  fs.rmSync(c.dir, { recursive: true });
});

test('un video sobre bancos también tiene freno', () => {
  const c = chatApp();
  c.dice('Haz un video en modo flash 3D sobre lo que pasa si tu banco quiebra.');
  c.orden('npm run directo -- --proyecto=dinero_banco_quiebra --paso=plan');
  assert.ok(c.orden(SCRIPT));
  fs.rmSync(c.dir, { recursive: true });
});
