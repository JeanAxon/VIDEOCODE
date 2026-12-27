// Pruebas del acceso por estación, en un repositorio de mentira: npm run probar:acceso (también dentro de probar:cierre)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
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
