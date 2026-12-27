// Pruebas de los pasos manuales, en una carpeta temporal: npm run probar:manual
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { atenderHook, motivosEstilo, motivosReparto } from './guardian_reparto.mjs';
import { aplicarCorrecciones, cortesPorSilencio, guardarGuion, hacerTiempos, partirTexto, repartirImagenes, textoParaRevisar } from './hacer_manual.mjs';
import { filtroPlano, hacerSubtitulos } from './montar_manual.mjs';
import { PASOS, REVISIONES, textoAprobar, esManual, esperaRevision, faltaPreguntar, huellaRevision, motivosPasos, reglasDelDueno, revisaDueno, textoPregunta, textoRevision } from './pasos.mjs';
import { construirPizarron } from './pizarron.mjs';
import { anotarAprobado } from './guardian_reparto.mjs';
import { aprobarFotogramas, aprobarVideo, videoAprobado } from './revision_dueno.mjs';

// «rev_guion» pregunta quién revisa; «guion», quién lo hace.
const pregunta = (k) => (k.startsWith('rev_') ? textoRevision('v', k.slice(4)) : textoPregunta('v', k));

function taller({ preguntarPasos = true } = {}) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_manual_'));
  const poner = (f, t) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), typeof t === 'string' ? t : JSON.stringify(t)); };
  poner('reglas/reparto.json', { exentos: [], preguntarPasos });
  poner('salida/v/.nada', '');
  fs.mkdirSync(path.join(raiz, 'proyectos/v'), { recursive: true });
  const opciones = [{ label: 'Manual' }, { label: 'Automático' }];
  const preguntar = (respuestas, { extra = {}, options = opciones, mas = [], ...ev0 } = {}) => {
    const questions = [...Object.keys(respuestas).map((p) => ({ question: pregunta(p), options })), ...mas];
    const ev = { tool_name: 'AskUserQuestion', tool_input: { questions, ...extra }, ...ev0 };
    const pre = atenderHook({ ...ev, hook_event_name: 'PreToolUse' }, raiz);
    if (pre) return pre.hookSpecificOutput.permissionDecisionReason;
    const answers = Object.fromEntries(Object.entries(respuestas).map(([p, r]) => [pregunta(p), r]));
    return atenderHook({ ...ev, hook_event_name: 'PostToolUse', tool_response: { answers } }, raiz).hookSpecificOutput.additionalContext;
  };
  const intentar = (tool_name, tool_input, agent_id = 'A') => atenderHook({ hook_event_name: 'PreToolUse', tool_name, tool_input, agent_id }, raiz)?.hookSpecificOutput.permissionDecisionReason || null;
  const escribir = (archivo, agente) => intentar('Write', { file_path: `proyectos/v/${archivo}` }, agente);
  return { raiz, poner, preguntar, intentar, escribir, accion: () => construirPizarron('v', { raiz }).accion };
}

test('nadie empieza un paso nuevo sin preguntar quién lo hace', () => {
  const { raiz, escribir, intentar, preguntar, accion } = taller();
  assert.match(escribir('guion.json'), /Paso · v · guion/);
  assert.match(intentar('Bash', { command: 'npm run audio -- --proyecto=v' }), /Paso · v · voz/);
  assert.match(accion(), /Paso · v · guion/);
  assert.match(accion(), /Revisión · v · guion/);
  assert.match(preguntar({ guion: 'Automático' }), /recorrido normal/);
  assert.match(escribir('guion.json'), /confirma con el dueño en el chat quién lo hace y quién lo revisa.*"Revisión · v · guion/);
  assert.match(preguntar({ rev_guion: 'Automático' }), /controles normales/);
  assert.equal(escribir('guion.json'), null);
  assert.equal(esManual('v', 'guion', raiz), false);
});

test('los videos ya empezados y la regla apagada no preguntan', () => {
  const viejo = taller();
  viejo.poner('proyectos/v/guion.json', { beats: [{ id: 'beat_01', texto: 'Hola.' }] });
  assert.equal(viejo.escribir('guion.json'), null);
  assert.equal(faltaPreguntar('v', 'voz', viejo.raiz), true);
  const apagada = taller({ preguntarPasos: false });
  assert.equal(apagada.escribir('guion.json'), null);
});

test('la elección solo vale si la da el dueño, con las opciones exactas', () => {
  const { raiz, preguntar } = taller();
  assert.match(preguntar({ voz: 'Manual' }, { extra: { answers: {} } }), /la da el dueño/);
  assert.match(preguntar({ voz: 'Manual' }, { agent_id: 'A' }), /coordinador/);
  assert.match(preguntar({ voz: 'Manual' }, { options: [{ label: 'Manual' }, { label: 'Tú' }] }), /opciones exactas/);
  assert.match(preguntar({ voz: 'Manual' }, { mas: [{ question: '¿Otra cosa?', options: [] }] }), /No mezcles/);
  assert.match(preguntar({ voz: 'no sé' }), /no eligió/);
  assert.equal(esManual('v', 'voz', raiz), false);
  preguntar({ voz: 'Manual', guion: 'Automático' });
  assert.equal(esManual('v', 'voz', raiz), true);
  assert.equal(esManual('v', 'guion', raiz), false);
});

test('en un paso manual no trabaja ningún agente ni el coordinador', () => {
  const { raiz, preguntar, escribir, intentar } = taller();
  assert.match(preguntar({ guion: 'Manual', imagenes: 'Manual', voz: 'Manual', publicacion: 'Manual' }), /No lances ningún agente/);
  for (const f of ['guion.json', 'storyboard.md', 'escenas.json', 'beats/beat_01.js', 'estilo.json', 'publicacion.md']) {
    assert.match(escribir(f), /lo hace el dueño/);
    assert.match(escribir(f, null), /lo hace el dueño/);
  }
  assert.match(intentar('Bash', { command: 'npm run audio -- --proyecto=v' }), /lo hace el dueño/);
  assert.equal(intentar('Bash', { command: 'npm run manual -- --proyecto=v --paso=voz' }, null), null);
  assert.equal(revisaDueno('v', 'imagenes', raiz), true); // con sus imágenes, la revisión también es suya
  assert.deepEqual(motivosEstilo('v', raiz), []);
});

test('el texto del dueño se guarda tal cual, se completa con efectos y no se puede cambiar', () => {
  const { raiz, preguntar, escribir, poner } = taller();
  preguntar({ guion: 'Manual', imagenes: 'Automático', rev_imagenes: 'Automático', voz: 'Manual' });
  const g = guardarGuion('v', 'Título: Mi video\nPrimera parte, con 2 frases. Así.\n\nSegunda parte.', raiz);
  assert.deepEqual(g.beats.map((b) => b.texto), ['Primera parte, con 2 frases. Así.', 'Segunda parte.']);
  assert.equal(g.titulo, 'Mi video');
  assert.equal(escribir('guion.json', 'A'), null); // escenas añade efectos
  g.beats[0].sfx = [{ nombre: 'pop' }];
  poner('proyectos/v/guion.json', g);
  assert.deepEqual(motivosPasos('v', raiz), []);
  assert.equal(guardarGuion('v', 'Título: Mi video\nPrimera parte, con 2 frases. Así.\n\nSegunda parte.', raiz).beats[0].sfx.length, 1);
  g.beats[1].texto = 'Otra cosa.';
  poner('proyectos/v/guion.json', g);
  assert.match(motivosReparto('v', raiz).join(), /cambió después de que lo aprobara/);
  assert.equal(motivosReparto('v', raiz).some((m) => /no consta|audio/.test(m)), false);
  assert.ok(reglasDelDueno('v', raiz).has('gancho_palabras'));
});

test('un texto sin líneas en blanco se parte por frases', () => {
  const { partes } = partirTexto('Uno dos tres cuatro cinco seis siete ocho nueve diez. Once doce trece catorce quince dieciséis diecisiete dieciocho. Otra frase distinta que ya no cabe con las anteriores.');
  assert.equal(partes.length, 2);
  assert.equal(partirTexto('  ').partes.length, 0);
});

test('una sola grabación se corta en las pausas que tocan y en orden', () => {
  const textos = ['a'.repeat(50), 'b'.repeat(50), 'c'.repeat(100)];
  const s = (ini, fin) => ({ ini, fin });
  assert.deepEqual(cortesPorSilencio(textos, 20, [s(2, 2.2), s(4.8, 5.8), s(9.5, 10.5), s(15, 15.2)]), [5.3, 10]);
  assert.equal(cortesPorSilencio(textos, 20, [s(5, 6)]), null);
  assert.deepEqual(cortesPorSilencio(['uno'], 5, []), []);
  assert.deepEqual(cortesPorSilencio(textos, 20, [s(9, 9.4), s(9.8, 10.2)]), [9.2, 10]);
});

const tiempos = hacerTiempos('v', { beats: [1, 2, 3].map((n) => ({ id: `beat_0${n}`, texto: `Parte ${n}, con algo más que decir.` })) }, [1, 2, 3].map(() => ({ archivoVoz: 'x.wav', duracionVozSeg: 3.75, pausaPostSeg: 0.25 })));

test('las imágenes cubren todo el video sin huecos', () => {
  assert.equal(tiempos.framesTotales, 360);
  const cubre = (plan) => { let f = 0; for (const p of plan) { assert.equal(p.inicioFrame, f); f += p.frames; } assert.equal(f, 360); return plan.map((p) => `${p.archivo}:${p.frames}`); };
  assert.deepEqual(cubre(repartirImagenes(['10.jpg', '2b.mp4', '1.jpg', '2a.jpg'].slice(1), tiempos)), ['1.jpg:120', '2a.jpg:120', '2b.mp4:120']); // la 3 no tiene: sigue la 2
  assert.deepEqual(cubre(repartirImagenes(['2.jpg'], tiempos)), ['2.jpg:360']);
  assert.deepEqual(cubre(repartirImagenes(['IMG_9.jpg', 'IMG_10.jpg', 'foto.png'], tiempos)), ['foto.png:120', 'IMG_9.jpg:120', 'IMG_10.jpg:120']);
  assert.deepEqual(cubre(repartirImagenes(['20251225_1.jpg', '20251225_2.jpg'], tiempos)), ['20251225_1.jpg:180', '20251225_2.jpg:180']);
  assert.throws(() => repartirImagenes(Array.from({ length: 90 }, (_, i) => `f${i}.jpg`), tiempos), /demasiadas/);
});

test('subtítulos en su parte; una foto apaisada no se recorta', () => {
  const lineas = hacerSubtitulos(tiempos.beats).split('\n').filter((l) => l.startsWith('Dialogue'));
  assert.match(lineas[0], /0:00:00\.00,/);
  assert.ok(lineas.some((l) => /0:00:04\.00,.*Parte 2,/.test(l)));
  const plano = { tipo: 'foto', frames: 90 };
  assert.match(filtroPlano(plano, { ancho: 4000, alto: 3000, giro: '' }, 0), /gblur/);
  assert.doesNotMatch(filtroPlano(plano, { ancho: 3000, alto: 4000, giro: '' }, 0), /gblur/);
});

test('la revisión manual la decide el dueño y solo su visto bueno termina el video', async () => {
  const { raiz, poner, preguntar, accion } = taller();
  preguntar({ guion: 'Manual', imagenes: 'Manual', voz: 'Manual' });
  guardarGuion('v', 'Hola.\n\nAdiós.', raiz);
  assert.match(accion(), /--paso=voz/);
  const guion = JSON.parse(fs.readFileSync(path.join(raiz, 'proyectos/v/guion.json'), 'utf8'));
  poner('salida/v/audio_tiempos.json', hacerTiempos('v', guion, [1, 2].map(() => ({ archivoVoz: 'x.wav', duracionVozSeg: 2, pausaPostSeg: 0.25 }))));
  assert.match(accion(), /--paso=imagenes/);
  poner('salida/v/v.mp4', 'x');
  const fase = () => JSON.parse(fs.readFileSync(path.join(raiz, 'salida/v/cierre.json'), 'utf8'));
  const no = (a) => (a[0] === '--entry' ? { codigo: 0, texto: 'la segunda foto' } : { codigo: 1, texto: '' });
  assert.equal(aprobarVideo('v', 'h', { raiz, ventana: no }), false);
  assert.match(fase().fallos[0].motivos[0], /la segunda foto/);
  assert.match(accion(), /--paso=imagenes/);
  assert.equal(aprobarVideo('v', 'h', { raiz, ventana: () => ({ codigo: 5, texto: '' }) }), false); // sin respuesta no es un sí
  assert.equal(aprobarVideo('v', 'h', { raiz, ventana: () => ({ codigo: 0, texto: '' }) }), true);
  assert.equal(fase().fase, 'terminado');
  assert.match(accion(), /Paso · v · publicacion/);

  let hechos = 0;
  const preparar = async () => { hechos += 1; return true; };
  const si = { raiz, ventana: () => ({ codigo: 0, texto: '' }) };
  assert.equal(await aprobarFotogramas('v', () => 'a', preparar, si), true);
  assert.equal(await aprobarFotogramas('v', () => 'a', preparar, si), true);
  assert.equal(hechos, 1); // las mismas escenas no se preguntan dos veces
  assert.equal(await aprobarFotogramas('v', () => 'b', preparar, { raiz, ventana: no }), false);
});

test('cerrar no corre controles de calidad si revisa el dueño, y se aparta si las imágenes son suyas', () => {
  const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { raiz, poner, preguntar } = taller();
  for (const d of ['scripts', 'motor', 'reglas']) fs.cpSync(path.join(REPO, d), path.join(raiz, d), { recursive: true });
  for (const d of ['libreria', 'node_modules']) fs.symlinkSync(path.join(REPO, d), path.join(raiz, d));
  poner('package.json', { type: 'module' });
  poner('proyectos/v/guion.json', { beats: [{ id: 'beat_01', texto: 'Hola.' }] });
  poner('salida/v/audio_tiempos.json', { beats: [{ id: 'beat_01', texto: 'Hola.', inicioSeg: 0, duracionSeg: 2 }] });
  const lanzar = (script, ...args) => { const s = spawnSync(process.execPath, [path.join(raiz, 'scripts', script), '--proyecto=v', ...args], { encoding: 'utf8' }); return s.stdout + s.stderr; };
  const calidad = /ritmo|contraste|estética|qa/;
  assert.match(lanzar('cerrar_video.mjs', '--simular'), calidad);
  preguntar({ imagenes: 'Automático', rev_imagenes: 'Manual', voz: 'Manual' });
  const manual = lanzar('cerrar_video.mjs', '--simular');
  assert.match(manual, /ver_beats → mezcla → compuertas[\s\S]*aprueba el video/);
  assert.doesNotMatch(manual, calidad);
  assert.match(lanzar('generar_audio.mjs'), /la pone el dueño/);
  preguntar({ imagenes: 'Manual' });
  assert.match(lanzar('cerrar_video.mjs'), /las pone el dueño/);
  fs.rmSync(raiz, { recursive: true, force: true });
});

test('cada paso tiene su pregunta', () => {
  assert.deepEqual(Object.keys(PASOS), Object.keys(REVISIONES));
  for (const p of Object.keys(PASOS)) {
    assert.match(textoPregunta('v', p), new RegExp(`^Paso · v · ${p}: ¿`));
    assert.match(textoRevision('v', p), new RegExp(`^Revisión · v · ${p}: ¿`));
  }
});

test('lo hace un agente y lo revisa el dueño: nada sigue hasta su visto bueno', () => {
  const { raiz, poner, preguntar, escribir, intentar, accion } = taller();
  preguntar({ guion: 'Automático', rev_guion: 'Manual', voz: 'Automático', rev_voz: 'Manual' });
  preguntar({ imagenes: 'Automático', rev_imagenes: 'Manual' });
  assert.equal(escribir('guion.json'), null);
  const hecho = { titulo: 'T', beats: [{ id: 'beat_01', texto: 'Uno.', sfx: [1] }, { id: 'beat_02', texto: 'Dos.', sfx: [2] }] };
  poner('proyectos/v/guion.json', hecho);
  assert.ok(reglasDelDueno('v', raiz).has('gancho_palabras')); // sin rondas de calidad del texto
  assert.match(accion(), /npm run revisar -- --proyecto=v --paso=guion/);
  const voz = () => intentar('Bash', { command: 'npm run audio -- --proyecto=v' }, 'B');
  assert.match(voz(), /espera el visto bueno/);
  assert.equal(escribir('guion.json'), null); // el agente todavía puede corregirlo

  assert.equal(aplicarCorrecciones('v', textoParaRevisar(hecho), raiz), 0);
  assert.equal(voz(), null);
  assert.equal(aplicarCorrecciones('v', 'Título: T\n\nUno.\n\nDos, corregido.', raiz), 1);
  const g = JSON.parse(fs.readFileSync(path.join(raiz, 'proyectos/v/guion.json'), 'utf8'));
  assert.deepEqual(g.beats.map((b) => [b.texto, b.sfx[0]]), [['Uno.', 1], ['Dos, corregido.', 2]]);
  assert.equal(esperaRevision('v', 'guion', raiz), false);

  const audio = (hash) => poner('salida/v/audio_tiempos.json', { beats: g.beats.map((b) => ({ ...b, hash, inicioSeg: 0, duracionSeg: 1, duracionVozSeg: 1 })) });
  audio('a');
  assert.match(accion(), /--paso=voz/);
  assert.match(motivosPasos('v', raiz).join(), /voz: falta que lo apruebe/);
  assert.match(escribir('escenas.json', 'C'), /«voz» de «v» espera/);
  anotarAprobado('v', 'voz', { huella: huellaRevision('v', 'voz', raiz) }, raiz);
  assert.deepEqual(motivosPasos('v', raiz), []);
  audio('b'); // se repitió la voz: hay que escucharla otra vez
  assert.equal(esperaRevision('v', 'voz', raiz), true);
});

test('quien respondió una sola revisión para todo el video no tiene que repetirla', () => {
  const { raiz, poner } = taller();
  poner('proyectos/v/.reparto.json', { permisos: [], archivos: {}, agentes: {}, acciones: {}, pasos: { guion: { quien: 'auto' }, revision: { quien: 'manual' } } });
  for (const p of Object.keys(PASOS)) assert.equal(revisaDueno('v', p, raiz), true);
});

test('en Claude Code el dueño aprueba en el chat, sin ventanas', async () => {
  const antes = process.env.CLAUDECODE;
  process.env.CLAUDECODE = '1';
  try {
    const { raiz, poner, preguntar } = taller();
    const opciones = [{ label: 'Aprobar' }, { label: 'Cambiar algo' }];
    const evento = (que, extra = {}) => ({ tool_name: 'AskUserQuestion', tool_input: { questions: [{ question: textoAprobar('v', que), options: opciones }], ...extra } });
    const antesDe = (que, extra, mas = {}) => atenderHook({ ...evento(que, extra), ...mas, hook_event_name: 'PreToolUse' }, raiz)?.hookSpecificOutput.permissionDecisionReason || null;
    const responde = (que, r) => atenderHook({ ...evento(que), hook_event_name: 'PostToolUse', tool_response: { answers: { [textoAprobar('v', que)]: r } } }, raiz).hookSpecificOutput.additionalContext;
    const cierre = () => JSON.parse(fs.readFileSync(path.join(raiz, 'salida/v/cierre.json'), 'utf8'));
    preguntar({ guion: 'Automático', rev_guion: 'Manual' });
    const guion = (texto) => poner('proyectos/v/guion.json', { beats: [{ id: 'beat_01', texto }] });

    assert.match(antesDe('guion'), /no espera/); // todavía no hay nada que aprobar
    guion('Uno.');
    assert.match(antesDe('guion', { answers: { x: 'Aprobar' } }), /la da el dueño/);
    assert.match(antesDe('guion', {}, { agent_id: 'A' }), /coordinador/);
    assert.equal(antesDe('guion'), null);
    assert.match(responde('guion', 'Más corto'), /Pidió: "Más corto"/);
    assert.equal(esperaRevision('v', 'guion', raiz), true);
    assert.equal(antesDe('guion'), null);
    guion('Otro.'); // cambió mientras contestaba: su sí era para lo anterior
    responde('guion', 'Aprobar');
    assert.equal(esperaRevision('v', 'guion', raiz), true);
    assert.equal(antesDe('guion'), null);
    responde('guion', 'Aprobar');
    assert.equal(esperaRevision('v', 'guion', raiz), false);

    const mirar = (h) => aprobarFotogramas('v', () => h, async () => true, { raiz });
    assert.match(antesDe('fotogramas'), /no espera/);
    assert.equal(await mirar('a'), false); // se detiene a esperarlo
    assert.equal(antesDe('fotogramas'), null);
    responde('fotogramas', 'Quita el billete');
    assert.match(cierre().fallos[0].motivos[0], /Quita el billete/);
    responde('fotogramas', 'Aprobar');
    assert.equal(await mirar('a'), true);
    assert.equal(await mirar('b'), false);

    assert.equal(aprobarVideo('v', 'a', { raiz }), false);
    assert.equal(videoAprobado('v', 'a', raiz), false);
    assert.match(responde('video', 'Aprobar'), /aprobó «video»/);
    assert.equal(cierre().fase, 'terminado');
    assert.equal(videoAprobado('v', 'a', raiz), true);
  } finally { if (antes === undefined) delete process.env.CLAUDECODE; else process.env.CLAUDECODE = antes; }
});
