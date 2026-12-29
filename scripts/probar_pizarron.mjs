// Pruebas del pizarrón automático por proyecto (0 tokens, sin navegador): npm run probar:pizarron
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { actualizarPizarron, construirPizarron, extraerDecisionesRecientes, listarInconclusos } from './pizarron.mjs';
import { huellaVideo } from './directo_graves.mjs';
import { anotarEstilo, anotarRevisa, atenderHook } from './guardian_reparto.mjs';
import { marcarPrueba } from './pruebas.mjs';
import { atenderLecturas } from './guardian_lecturas.mjs';
import { calcularHashBeatDeclarativo } from './esquema_escenas.mjs';

function crearTaller() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_pizarron_'));
  fs.mkdirSync(path.join(raiz, 'proyectos'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'salida'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'reglas'), { recursive: true });
  fs.writeFileSync(path.join(raiz, 'reglas/reparto.json'), '{"exentos":[]}');
  const escribir = (rel, contenido) => {
    const abs = path.join(raiz, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, typeof contenido === 'string' ? contenido : JSON.stringify(contenido, null, 2));
  };
  return { raiz, escribir };
}

test('extrae solo las últimas decisiones relevantes de un AVANCE.md largo sin arrastrar historia vieja', () => {
  const md = [
    '# AVANCE — demo',
    '## Decisión vieja v1: RECHAZADO',
    '> «no me gusta el inicio»',
    '## Notas técnicas intermedias',
    '- detalle interno sin decisión',
    '## Decisión guion v2: APROBADO',
    '> «Apruebo el guion»',
    '## Estilo elegido: «Noche 3D»',
    '- Con rótulos limpios arriba.',
    '## Cierre autorizado: APROBADO',
    '> «Renderiza en Colab sin publicar»',
  ].join('\n');
  const d = extraerDecisionesRecientes(md, 3);
  assert.equal(d.length, 3);
  assert.match(d[0], /Cierre autorizado.*Renderiza en Colab/);
  assert.match(d[1], /Estilo elegido.*rótulos limpios/);
  assert.match(d[2], /guion v2.*Apruebo el guion/);
});

test('guía paso a paso las estaciones y prescribe solo los archivos mínimos en cada etapa', () => {
  const { raiz, escribir } = crearTaller();
  fs.mkdirSync(path.join(raiz, 'proyectos/video_x'), { recursive: true });

  // 1) Proyecto recién creado → pide guion
  let p = actualizarPizarron('video_x', { raiz, silencioso: true });
  assert.equal(p.estacionActiva, 'guion');
  assert.ok(fs.existsSync(path.join(raiz, 'proyectos/video_x/PIZARRON.md')));

  // 2) Con guion de 6 beats → pide estilo
  const beats = Array.from({ length: 6 }, (_, i) => ({ id: `beat_0${i + 1}`, texto: 'Hola.' }));
  escribir('proyectos/video_x/guion.json', { titulo: 'Video X', beats, sfx: [{ beatId: 'beat_01' }] });
  p = actualizarPizarron('video_x', { raiz, silencioso: true });
  assert.equal(p.estacionActiva, 'estilo');
  assert.equal(p.skillActiva, 'vc-estilo');

  // 3) Estilo elegido → pide audio (Sonnet / Flash)
  anotarEstilo('video_x', { id: 'p1', nombre: 'Estudio 3D Noche', estilo: 'estudio_3d' }, 'pregunta', raiz);
  p = actualizarPizarron('video_x', { raiz, silencioso: true });
  assert.equal(p.estacionActiva, 'audio');
  assert.match(p.modeloRecomendado, /Sonnet/);

  // 4) Audio listo → pide dirección
  escribir('salida/video_x/audio_tiempos.json', { beats: beats.map((b, i) => ({ id: b.id, inicioSeg: i * 5, duracionSeg: 5 })) });
  escribir('salida/video_x/qa_guion_audio.json', { resumen: { estado_general: 'aprobado', reglas_fallo: 0 } });
  p = actualizarPizarron('video_x', { raiz, silencioso: true });
  assert.equal(p.estacionActiva, 'direccion');

  // 5) Dirección previa lista y 2 beats hechos → pide siguiente tanda de máximo 4 beats (beat_03..beat_06)
  escribir('proyectos/video_x/storyboard.md', '# Storyboard\n');
  escribir('proyectos/video_x/direccion.md', [
    '# Dirección',
    '## Enfoque propio',
    'Diferente a otro_video.',
    '## Alternativas',
    '| Frase | A | B | Elegida |',
    '|---|---|---|---|',
    '| f1 | a | b | A |',
    '| f2 | a | b | B |',
    '| f3 | a | b | A |',
    '## Crítica visual',
    '| F | Mal | Cambio |',
    '|---|---|---|',
    '| 1 | x | y |',
    '| 2 | x | y |',
    '| 3 | x | y |',
  ].join('\n'));
  escribir('proyectos/video_x/FICHA_ESCENAS.md', '# Ficha\n');
  escribir('proyectos/video_x/beats/beat_01.js', 'export default 1;');
  escribir('proyectos/video_x/beats/beat_02.js', 'export default 2;');
  p = construirPizarron('video_x', { raiz });
  assert.equal(p.estacionActiva, 'escenas');
  assert.equal(p.skillActiva, 'vc-estudio3d');
  assert.match(p.accion, /beat_03\.\.beat_06/);
  assert.ok(p.leerSolo.includes('proyectos/video_x/beats/beat_02.js'), 'lee solo el último beat inmediato para continuidad');
  assert.ok(!p.leerSolo.includes('proyectos/video_x/beats/beat_01.js'), 'no arrastra beats anteriores');

  // 6) Todos los beats hechos y fallo de estética solo en beat_04 → Lee SOLO beat_04.js y estetica_peores.png
  for (let i = 3; i <= 6; i += 1) escribir(`proyectos/video_x/beats/beat_0${i}.js`, 'export default 1;');
  escribir('salida/video_x/estetica_peores.png', 'png');
  escribir('salida/video_x/cierre.json', {
    fase: 'final',
    ok: false,
    aprobados: { pre_vuelo: true, qa: true },
    fallos: [{ paso: 'estetica', motivos: ['Estética baja. Peores beats: beat_04 (18.0).'] }],
  });
  p = actualizarPizarron('video_x', { raiz, silencioso: true });
  assert.equal(p.estacionActiva, 'escenas');
  assert.ok(p.leerSolo.includes('proyectos/video_x/beats/beat_04.js'));
  assert.ok(p.leerSolo.includes('salida/video_x/estetica_peores.png'));
  assert.ok(!p.leerSolo.includes('proyectos/video_x/beats/beat_01.js'));

  // 7) No reescribe PIZARRON.md si no hubo ningún cambio
  const mtimeAntes = fs.statSync(path.join(raiz, 'proyectos/video_x/PIZARRON.md')).mtimeMs;
  actualizarPizarron('video_x', { raiz, silencioso: true });
  const mtimeDespues = fs.statSync(path.join(raiz, 'proyectos/video_x/PIZARRON.md')).mtimeMs;
  assert.equal(mtimeAntes, mtimeDespues);

  // 8) Aparece en listarInconclusos hasta que cierre + publicación estén listos
  assert.equal(listarInconclusos({ raiz }).length, 1);
  escribir('salida/video_x/video_x.mp4', 'mp4');
  escribir('salida/video_x/cierre.json', { fase: 'terminado', ok: true, aprobados: {}, fallos: [] });
  escribir('proyectos/video_x/publicacion.md', '# Publicación');
  escribir('salida/video_x/exportes/facebook.mp4', 'mp4');
  assert.equal(listarInconclusos({ raiz }).length, 0);
});

test('Flash 3D: sigue sus propios pasos, no pregunta estilo ni quién hace, y con el MP4 al día queda hecho', () => {
  const { raiz, escribir } = crearTaller();
  escribir('reglas/reparto.json', { exentos: [], preguntarPasos: true });
  const ver = () => construirPizarron('v3d', { raiz });
  const limpio = (p) => { assert.equal(p.directo, true); assert.equal(p.skillActiva, 'vc-directo'); assert.doesNotMatch(p.markdown, /preg[uú]ntale|vc-estilo/); };
  escribir('proyectos/v3d/motor/escenas.js', 'export const VIDEO = {};');
  let p = ver();
  limpio(p);
  assert.equal(p.estacionActiva, 'guion');

  escribir('proyectos/v3d/directo.json', { partes: [{ texto: 'Hola.' }] });
  escribir('proyectos/v3d/plan.json', {});
  assert.match(ver().accion, /--paso=plan/);
  escribir('proyectos/v3d/direccion_flash.md', '# Dirección');
  escribir('proyectos/v3d/guion.json', { titulo: 'V3D', beats: [{ id: 'beat_01', texto: 'Hola.' }] });
  assert.match(ver().accion, /--paso=voz/);
  escribir('salida/v3d/audio_tiempos.json', { beats: [{ id: 'beat_01', inicioSeg: 0, duracionSeg: 5 }] });
  assert.match(ver().accion, /--paso=historia/);
  escribir('proyectos/v3d/historia.json', []);
  assert.match(ver().accion, /--paso=bocetos/);
  fs.mkdirSync(path.join(raiz, 'salida/v3d/fotos/bocetos'), { recursive: true });
  assert.match(ver().accion, /--paso=revisar/);

  const huella = huellaVideo('v3d', raiz);
  escribir('salida/v3d/revision_graves.json', { huella, graves: ['1.0–2.0 s · la silla flota'], leves: [] });
  p = ver();
  limpio(p);
  assert.match(p.accion, /Corregir los avisos graves/);
  assert.match(p.bloqueos.join(), /la silla flota/);
  escribir('salida/v3d/revision_graves.json', { huella, graves: [], leves: [] });
  assert.match(ver().accion, /--paso=video/);

  escribir('salida/v3d/revision_graves.json', { huella, graves: [], leves: [], video: huella });
  escribir('salida/v3d/v3d.mp4', 'mp4');
  p = ver();
  assert.equal(p.mp4Listo, true);
  assert.equal(p.estacionActiva, 'publicacion');
  assert.match(p.estadoGlobal, /^VIDEO LISTO · falta: textos y copias/);
  assert.doesNotMatch(p.markdown, /preg[uú]ntale/);

  escribir('proyectos/v3d/motor/escenas.js', 'export const VIDEO = { otro: 1 };');
  p = ver();
  assert.equal(p.mp4Listo, false, 'un MP4 de otra versión no vale');
  assert.match(p.markdown, /versión anterior/);
});

test('publicados, archivados, antiguos y ensayos no salen a medias; uno que se rehace, sí', () => {
  const { raiz, escribir } = crearTaller();
  for (const id of ['pub', 'csv', 'arch', 'viejo', 'directo_x', 'vivo', 'rehecho']) escribir(`proyectos/${id}/AVANCE.md`, '# Avance');
  escribir('reglas/lazo.json', { exentos: ['viejo', 'csv'] });
  escribir('reglas/cola.json', { publicados: { pub: '2026-12-20', rehecho: '2026-12-01' }, archivados: { arch: true } });
  escribir('salida/csv/rendimiento.json', { publicaciones: [{ fecha: '2026-12-05', vistas: 10 }] });
  escribir('proyectos/rehecho/guion.json', { titulo: 'R', beats: [{ id: 'beat_01', texto: 'Texto nuevo.' }] });
  anotarRevisa('rehecho', 'guion', 'manual', 'chat', raiz);
  const estado = (id) => construirPizarron(id, { raiz }).estadoGlobal;
  assert.equal(estado('pub'), 'PUBLICADO el 2026-12-20');
  assert.equal(estado('csv'), 'PUBLICADO el 2026-12-05');
  assert.match(estado('arch'), /^ARCHIVADO/);
  assert.match(estado('viejo'), /^ANTIGUO/);
  assert.match(estado('directo_x'), /^ENSAYO/);
  escribir('reglas/cola.json', { empezados: { viejo: '2026-12-28T00:00:00.000Z' } });
  assert.match(estado('viejo'), /^EN CURSO/);
  escribir('reglas/cola.json', { publicados: { pub: '2026-12-20', rehecho: '2026-12-01' }, archivados: { arch: true } });
  assert.match(estado('rehecho'), /^NUEVA VERSIÓN EN CURSO/);
  assert.deepEqual(listarInconclusos({ raiz }).map((p) => p.id).sort(), ['rehecho', 'vivo']);
  assert.doesNotMatch(construirPizarron('pub', { raiz }).markdown, /vc-guion/);
});

test('TERMINADO solo sin nada pendiente; una prueba con video no pide publicación', () => {
  const { raiz, escribir } = crearTaller();
  for (const id of ['v', 'pr']) {
    escribir(`proyectos/${id}/guion.json`, { titulo: id, beats: [{ id: 'beat_01', texto: 'Hola.' }] });
    escribir(`salida/${id}/${id}.mp4`, 'mp4');
    escribir(`salida/${id}/cierre.json`, { fase: 'terminado', ok: true, aprobados: {}, fallos: [] });
  }
  const v = () => construirPizarron('v', { raiz });
  assert.equal(v().estadoGlobal, 'VIDEO LISTO · falta: textos y copias para cada red');
  escribir('proyectos/v/publicacion.md', '# Textos');
  assert.equal(v().estadoGlobal, 'VIDEO LISTO · falta: copias para cada red');
  assert.equal(v().terminado, false);
  assert.equal(v().conTextos, true);
  escribir('salida/v/exportes/facebook.mp4', 'mp4');
  assert.equal(v().estadoGlobal, 'TERMINADO');
  anotarRevisa('v', 'publicacion', 'manual', 'chat', raiz);
  assert.match(v().estadoGlobal, /falta: revisión de los textos/);
  marcarPrueba('pr', { raiz });
  const pr = construirPizarron('pr', { raiz });
  assert.match(pr.estadoGlobal, /^PRUEBA CON VIDEO/);
  assert.equal(pr.terminado, true);
});

test('guardian_reparto protege PIZARRON.md de edición manual y lo actualiza solo tras cada paso', () => {
  const { raiz } = crearTaller();
  fs.mkdirSync(path.join(raiz, 'proyectos/auto_v'), { recursive: true });
  anotarEstilo('auto_v', { id: 'a', nombre: 'Lab 2D', estilo: 'laboratorio_2d' }, 'pregunta', raiz);

  const preManual = atenderHook({
    hook_event_name: 'PreToolUse',
    tool_name: 'Write',
    tool_input: { file_path: 'proyectos/auto_v/PIZARRON.md', content: 'manual' },
  }, raiz);
  assert.match(preManual.hookSpecificOutput.permissionDecisionReason, /PIZARRON\.md/);

  fs.writeFileSync(path.join(raiz, 'proyectos/auto_v/guion.json'), JSON.stringify({ titulo: 'Auto', beats: [{ id: 'beat_01', texto: 'Uno.' }] }));
  atenderHook({
    hook_event_name: 'PostToolUse',
    tool_name: 'Write',
    agent_id: 'ag_guion',
    tool_input: { file_path: 'proyectos/auto_v/guion.json' },
    tool_response: {},
  }, raiz);
  const textoPizarron = fs.readFileSync(path.join(raiz, 'proyectos/auto_v/PIZARRON.md'), 'utf8');
  assert.match(textoPizarron, /1\. Guion \| ✅/);
});

test('guardian_lecturas redirige archivos basura/largos a PIZARRON.md y avisa en sesiones de >42 llamadas', () => {
  const { raiz, escribir } = crearTaller();
  const mem = path.join(raiz, 'mem');
  escribir('proyectos/p1/AVANCE.md', 'x'.repeat(7000));
  escribir('salida/p1/qa_resultados.json', 'x'.repeat(15000));
  escribir('proyectos/p1/.snapshots/viejo.js', 'basura');

  const leer = (rel) => atenderLecturas({
    hook_event_name: 'PreToolUse',
    session_id: 's1',
    agent_id: 'sub1',
    tool_name: 'Read',
    cwd: raiz,
    tool_input: { file_path: path.join(raiz, rel) },
  }, mem)?.hookSpecificOutput.permissionDecisionReason || null;

  assert.match(leer('proyectos/p1/AVANCE.md'), /PIZARRON\.md/);
  assert.equal(leer('proyectos/p1/AVANCE.md'), null, 'si de verdad lo necesita y repite, pasa');
  assert.match(leer('salida/p1/qa_resultados.json'), /PIZARRON\.md/);
  assert.match(leer('proyectos/p1/.snapshots/viejo.js'), /basura de contexto/);

  let aviso42 = null;
  for (let i = 1; i <= 42; i += 1) {
    const r = atenderLecturas({
      hook_event_name: 'PostToolUse',
      session_id: 's1',
      agent_id: 'sub_largo',
      tool_name: 'Bash',
      cwd: raiz,
      tool_input: { command: 'echo ok' },
      tool_response: { stdout: 'ok' },
    }, mem);
    if (i === 42) aviso42 = r?.hookSpecificOutput?.additionalContext;
  }
  assert.match(aviso42, /42 llamadas/);
});

test('calcularHashBeatDeclarativo en escenas/2 conserva caché antes del beat editado y actualiza desde él', () => {
  const base = () => ({
    version: 'escenas/2',
    motor: 'laboratorio2d',
    actores: { cajero: { tipo: 'cajero' } },
    beats: [
      { id: 'beat_01', acciones: [{ hacer: 'aparecer', actor: 'cajero' }] },
      { id: 'beat_02', acciones: [{ hacer: 'enfocar', actor: 'cajero' }] },
      { id: 'beat_03', acciones: [{ hacer: 'mover', actor: 'cajero' }] },
    ],
  });
  const a = base();
  const b = base();
  b.beats[1].acciones.push({ hacer: 'resaltar', actor: 'cajero' });

  assert.equal(calcularHashBeatDeclarativo(a, 'beat_01'), calcularHashBeatDeclarativo(b, 'beat_01'), 'beat_01 conserva caché');
  assert.notEqual(calcularHashBeatDeclarativo(a, 'beat_02'), calcularHashBeatDeclarativo(b, 'beat_02'), 'beat_02 se regenera');
  assert.notEqual(calcularHashBeatDeclarativo(a, 'beat_03'), calcularHashBeatDeclarativo(b, 'beat_03'), 'beat_03 hereda estado de plano secuencia');
});

