// Automatiza por completo el flujo de Stupy Doo sin gastar tokens de ningún LLM.
// Uso:
//   node scripts/actualizar_stupy_doo.mjs                (flujo completo, borra los mp4 al terminar)
//   node scripts/actualizar_stupy_doo.mjs --conservar    (no borra los mp4 descargados)
//   node scripts/actualizar_stupy_doo.mjs --sin-audio    (omite Demucs/analisis acustico TOP_40)
//   node scripts/actualizar_stupy_doo.mjs --sin-visual   (omite analisis visual TOP_40+BOTTOM_40)
//   node scripts/actualizar_stupy_doo.mjs --simular      (muestra el plan sin ejecutar nada)
//   node scripts/actualizar_stupy_doo.mjs --solo-lista   (solo regenera lista_videos.json, sin red)
//   node scripts/actualizar_stupy_doo.mjs --video=<id|url> (descarga un short concreto en referencias/Stupy_Doo_shorts)
//
// Fases (todas incrementales: solo trabajan lo pendiente):
//   1. Descarga shorts nuevos del canal con yt-dlp (archivo de descargas en raw_metadata/shorts_descargados.txt)
//   2. 01_metadata.py       -> ffprobe + metadatos de YouTube + canal_stats.csv
//   3. 02_transcribir.py    -> transcripciones con faster-whisper (solo mp4 sin transcripcion)
//   4. 02b_filtrar_top.py   -> ranking TOP_40 / MEDIO / BOTTOM_40
//   5. 03_audio_demucs_acustica.py -> analisis acustico de TOP_40 (baja por id los mp4 que falten)
//   6. 04_visual_escenas.py -> cortes, storyboards y paleta de TOP_40+BOTTOM_40 (baja por id los que falten)
//   7. 05_unificar_dataset.py, 06_preparar_muestra_visual.py y 08_consolidar_catalogo_visual.py (si hay lotes)
//   8. lista_videos.json    -> indice compacto y actualizado de todos los videos
//   9. Limpieza de mp4 (salvo --conservar)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolverPythonTts } from './util_python.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const PYTHON = resolverPythonTts();

const DIR_SHORTS = path.join(RAIZ, 'referencias', 'Stupy_Doo_shorts');
const DIR_DATASET = path.join(RAIZ, 'referencias', 'Stupy_Doo_dataset');
const DIR_META = path.join(DIR_DATASET, 'raw_metadata');
const DIR_EXTRACCION = path.join(__dirname, 'extraccion_stupy_doo');

const RUTA_YT = path.join(DIR_META, 'youtube_metadata.json');
const RUTA_TECH = path.join(DIR_META, 'ffprobe_tech.json');
const RUTA_GRUPOS = path.join(DIR_META, 'grupos_rendimiento.json');
const RUTA_CSV = path.join(DIR_META, 'canal_stats.csv');
const RUTA_LISTA = path.join(DIR_DATASET, 'lista_videos.json');
const ARCHIVO_DESCARGA = path.join(DIR_META, 'shorts_descargados.txt');

const DIR_TRANSCRIPCIONES = path.join(DIR_DATASET, 'transcripts');
const DIR_AUDIO = path.join(DIR_DATASET, 'audio_analysis');
const DIR_VISUAL = path.join(DIR_DATASET, 'visual_analysis');
const DIR_STORYBOARDS = path.join(DIR_DATASET, 'storyboards');
const DIR_VOCES_TOP15 = path.join(DIR_DATASET, 'audio_samples', 'voice_top15');

const URL_CANAL = 'https://www.youtube.com/@Stupy_Doo/shorts';
const URL_SHORT = (id) => `https://www.youtube.com/shorts/${id}`;
const PATRON_MP4 = /^(\d{8}) - (.+) \[([A-Za-z0-9_-]{11})\]\.mp4$/;
const PLANTILLA_SALIDA = path.join(DIR_SHORTS, '%(upload_date)s - %(title)s [%(id)s].%(ext)s');

const argumentos = process.argv.slice(2);
const opciones = {
  conservar: argumentos.includes('--conservar'),
  sinAudio: argumentos.includes('--sin-audio'),
  sinVisual: argumentos.includes('--sin-visual'),
  simular: argumentos.includes('--simular'),
  soloLista: argumentos.includes('--solo-lista'),
  video: leerOpcionVideo(argumentos),
};

function leerOpcionVideo(lista) {
  const i = lista.findIndex((a) => a === '--video' || a.startsWith('--video='));
  if (i < 0) return null;
  const actual = lista[i];
  if (actual.includes('=')) return actual.slice(actual.indexOf('=') + 1);
  return lista[i + 1] || '';
}

function extraerId(entrada) {
  const texto = String(entrada || '').trim();
  const patrones = [
    /\/shorts\/([A-Za-z0-9_-]{11})/,
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const p of patrones) {
    const m = texto.match(p);
    if (m) return m[1];
  }
  return null;
}

function existe(ruta) {
  try {
    return fs.existsSync(ruta);
  } catch {
    return false;
  }
}

function leerJson(ruta, defecto) {
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return defecto;
  }
}

function listarArchivos(dir) {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

function correr(programa, args, opc = {}) {
  const res = spawnSync(programa, args, {
    cwd: RAIZ,
    stdio: opc.capturar ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    encoding: 'utf8',
  });
  if (res.error) {
    if (opc.tolerarError) return res;
    throw res.error;
  }
  if (res.status !== 0 && !opc.tolerarError) {
    throw new Error(`El comando fallo (codigo ${res.status}): ${programa} ${args.join(' ')}`);
  }
  return res;
}

function ejecutarFase(nombre, archivo) {
  console.log(`\n==> [stupy] ${nombre}`);
  correr(PYTHON, [path.join(DIR_EXTRACCION, archivo)]);
}

function ytDlp(args, opc = {}) {
  return correr(PYTHON, ['-m', 'yt_dlp', ...args], opc);
}

function idsLocales() {
  const ids = new Set();
  for (const nombre of listarArchivos(DIR_SHORTS)) {
    if (!nombre.endsWith('.mp4') || /\.f\d+\.mp4$/.test(nombre)) continue;
    const m = nombre.match(PATRON_MP4);
    if (m) ids.add(m[3]);
  }
  return ids;
}

function idsDeCarpetaJson(dir) {
  const ids = new Set();
  for (const nombre of listarArchivos(dir)) {
    if (!nombre.endsWith('.json')) continue;
    const m = nombre.match(/^([A-Za-z0-9_-]{11})\.json$/);
    if (m) ids.add(m[1]);
  }
  return ids;
}

function idsDeStoryboards() {
  const ids = new Set();
  for (const nombre of listarArchivos(DIR_STORYBOARDS)) {
    const m = nombre.match(/^([A-Za-z0-9_-]{11})_grid\.webp$/);
    if (m) ids.add(m[1]);
  }
  return ids;
}

function idsDeVocesTop15() {
  const ids = new Set();
  for (const nombre of listarArchivos(DIR_VOCES_TOP15)) {
    const m = nombre.match(/^rank\d{2}_([A-Za-z0-9_-]{11})_vocals\.mp3$/);
    if (m) ids.add(m[1]);
  }
  return ids;
}

function asegurarArchivoDescarga() {
  fs.mkdirSync(DIR_META, { recursive: true });
  if (existe(ARCHIVO_DESCARGA)) return;
  // Si falta el archivo de descargas, se siembra con los ids ya registrados para no rebajar los 181 antiguos.
  const yt = leerJson(RUTA_YT, {});
  const lineas = Object.keys(yt).map((id) => `youtube ${id}`);
  fs.writeFileSync(ARCHIVO_DESCARGA, lineas.join('\n') + (lineas.length ? '\n' : ''), 'utf8');
  console.log(`[stupy] Archivo de descargas creado con ${lineas.length} ids ya registrados.`);
}

function listarIdsCanal() {
  const res = ytDlp(['--flat-playlist', '--ignore-errors', '--print', '%(id)s', URL_CANAL], {
    capturar: true,
    tolerarError: true,
  });
  if (res.status !== 0 || !res.stdout) {
    console.warn('[stupy] No se pudo consultar el canal (red/yt-dlp); se continua con los datos locales.');
    return [];
  }
  const ids = res.stdout
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter((linea) => /^[A-Za-z0-9_-]{11}$/.test(linea));
  return [...new Set(ids)];
}

function descargarNuevosDelCanal() {
  fs.mkdirSync(DIR_SHORTS, { recursive: true });
  asegurarArchivoDescarga();
  console.log('\n==> [stupy] Descargando shorts nuevos del canal (yt-dlp)');
  const res = ytDlp([
    '-f', 'bv*+ba/b',
    '--merge-output-format', 'mp4',
    '--windows-filenames',
    '--ignore-errors',
    '--no-overwrites',
    '-N', '4',
    '--download-archive', ARCHIVO_DESCARGA,
    '-o', PLANTILLA_SALIDA,
    URL_CANAL,
  ], { tolerarError: true });
  if (res.status !== 0) console.warn(`[stupy] yt-dlp termino con codigo ${res.status}; se continua con lo descargado.`);
}

function descargarPorId(id) {
  fs.mkdirSync(DIR_SHORTS, { recursive: true });
  console.log(`[stupy] Descargando video puntual ${id}...`);
  const res = ytDlp([
    '-f', 'bv*+ba/b',
    '--merge-output-format', 'mp4',
    '--windows-filenames',
    '--no-overwrites',
    '-o', PLANTILLA_SALIDA,
    URL_SHORT(id),
  ], { tolerarError: true });
  if (res.status !== 0) console.warn(`[stupy] No se pudo descargar ${id}.`);
}

function planTrabajoPendiente() {
  const yt = leerJson(RUTA_YT, {});
  const conocidos = Object.keys(yt);
  const locales = idsLocales();
  const transcripciones = idsDeCarpetaJson(DIR_TRANSCRIPCIONES);
  const audio = idsDeCarpetaJson(DIR_AUDIO);
  const visual = idsDeCarpetaJson(DIR_VISUAL);
  const storyboards = idsDeStoryboards();
  const voces = idsDeVocesTop15();
  const grupos = leerJson(RUTA_GRUPOS, {});
  const top40 = Array.isArray(grupos.TOP_40_ids) ? grupos.TOP_40_ids : [];
  const bottom40 = Array.isArray(grupos.BOTTOM_40_ids) ? grupos.BOTTOM_40_ids : [];

  const faltanTranscripcion = conocidos.filter((id) => !transcripciones.has(id));
  const faltanAudio = top40
    .map((id, i) => ({ id, rank: i + 1 }))
    .filter(({ id, rank }) => !audio.has(id) || (rank <= 15 && !voces.has(id)))
    .map(({ id }) => id);
  const faltanVisual = [...new Set([...top40, ...bottom40])]
    .filter((id) => !visual.has(id) || !storyboards.has(id));

  return {
    conocidos, locales, transcripciones, audio, visual, storyboards, voces,
    top40, bottom40, faltanTranscripcion, faltanAudio, faltanVisual,
  };
}

function generarListaVideos() {
  const yt = leerJson(RUTA_YT, {});
  const tech = leerJson(RUTA_TECH, {});
  const grupos = leerJson(RUTA_GRUPOS, {});
  const ranking = new Map((grupos.ranking || []).map((r) => [r.id, r]));
  const transcripciones = idsDeCarpetaJson(DIR_TRANSCRIPCIONES);
  const audio = idsDeCarpetaJson(DIR_AUDIO);
  const visual = idsDeCarpetaJson(DIR_VISUAL);
  const storyboards = idsDeStoryboards();

  const videos = Object.keys(yt).map((id) => {
    const y = yt[id] || {};
    const t = tech[id] || {};
    const r = ranking.get(id) || {};
    const trRuta = path.join(DIR_TRANSCRIPCIONES, `${id}.json`);
    const tr = transcripciones.has(id) ? leerJson(trRuta, {}) : {};
    return {
      id,
      url: URL_SHORT(id),
      fecha: y.upload_date || r.upload_date || '',
      titulo: r.title_es || y.title || '',
      vistas: y.view_count || r.view_count || 0,
      likes: y.like_count || r.like_count || 0,
      duracion_s: t.duration_s || r.duration_s || y.duration || 0,
      grupo: r.grupo || 'SIN_GRUPO',
      rank: r.rank || null,
      wpm: tr.metrics ? tr.metrics.wpm : null,
      tiene_transcripcion: transcripciones.has(id),
      tiene_audio: audio.has(id),
      tiene_visual: visual.has(id) && storyboards.has(id),
      ruta_transcripcion: transcripciones.has(id)
        ? `referencias/Stupy_Doo_dataset/transcripts/${id}.json`
        : null,
    };
  }).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || a.id.localeCompare(b.id));

  const resumen = {
    total: videos.length,
    top_40: videos.filter((v) => v.grupo === 'TOP_40').length,
    bottom_40: videos.filter((v) => v.grupo === 'BOTTOM_40').length,
    con_transcripcion: videos.filter((v) => v.tiene_transcripcion).length,
    con_audio: videos.filter((v) => v.tiene_audio).length,
    con_visual: videos.filter((v) => v.tiene_visual).length,
  };

  const salida = {
    descripcion: 'Listado actualizado de Shorts de @Stupy_Doo. Generado automaticamente por scripts/actualizar_stupy_doo.mjs',
    actualizado_en: new Date().toISOString(),
    canal: 'https://www.youtube.com/@Stupy_Doo/shorts',
    dataset: 'referencias/Stupy_Doo_dataset',
    resumen,
    videos,
  };
  fs.mkdirSync(DIR_DATASET, { recursive: true });
  fs.writeFileSync(RUTA_LISTA, JSON.stringify(salida, null, 2), 'utf8');
  console.log(`\n[stupy] Lista actualizada: ${RUTA_LISTA} (${resumen.total} videos, ${resumen.top_40} TOP_40, ${resumen.bottom_40} BOTTOM_40).`);
  return salida;
}

function limpiarMp4() {
  if (opciones.conservar) {
    console.log('[stupy] --conservar activo: se dejan los mp4 en referencias/Stupy_Doo_shorts.');
    return;
  }
  let borrados = 0;
  let bytes = 0;
  for (const nombre of listarArchivos(DIR_SHORTS)) {
    if (!/\.(mp4|part|ytdl|temp)$/i.test(nombre)) continue;
    const ruta = path.join(DIR_SHORTS, nombre);
    try {
      const st = fs.statSync(ruta);
      if (st.isFile()) {
        fs.unlinkSync(ruta);
        if (/\.mp4$/i.test(nombre)) borrados += 1;
        bytes += st.size;
      }
    } catch {
      // continuar con el siguiente
    }
  }
  console.log(`[stupy] Limpieza: ${borrados} mp4 borrados (${(bytes / (1024 * 1024)).toFixed(1)} MB liberados).`);
}

function flujoCompleto() {
  console.log(`[stupy] Python: ${PYTHON}`);

  if (opciones.soloLista) {
    generarListaVideos();
    return;
  }

  if (opciones.simular) {
    const yt = leerJson(RUTA_YT, {});
    const conocidos = new Set(Object.keys(yt));
    const idsCanal = listarIdsCanal();
    const nuevos = idsCanal.filter((id) => !conocidos.has(id));
    const p = planTrabajoPendiente();
    console.log('\n[stupy] SIMULACION (no se ejecuta nada):');
    console.log(`  canal: ${idsCanal.length} shorts listados | nuevos: ${nuevos.length}${nuevos.length ? ' -> ' + nuevos.join(', ') : ''}`);
    console.log(`  conocidos: ${p.conocidos.length} | mp4 locales: ${p.locales.size}`);
    console.log(`  faltan transcripciones: ${p.faltanTranscripcion.length}`);
    console.log(`  faltan analisis de audio TOP_40: ${opciones.sinAudio ? 0 : p.faltanAudio.length}`);
    console.log(`  faltan analisis visuales TOP_40+BOTTOM_40: ${opciones.sinVisual ? 0 : p.faltanVisual.length}`);
    return;
  }

  // Fase 1: shorts nuevos del canal
  descargarNuevosDelCanal();

  // Fase 2: metadatos y lista (01) + transcripcion (02) + ranking (02b)
  ejecutarFase('Metadatos de YouTube y ffprobe (01)', '01_metadata.py');
  ejecutarFase('Transcripciones con faster-whisper (02)', '02_transcribir.py');
  ejecutarFase('Ranking TOP_40 / BOTTOM_40 (02b)', '02b_filtrar_top.py');

  // Fase 3: analisis acustico TOP_40 (baja por id los mp4 que hagan falta)
  if (!opciones.sinAudio) {
    let p = planTrabajoPendiente();
    for (const id of p.faltanAudio) {
      if (!idsLocales().has(id)) descargarPorId(id);
    }
    ejecutarFase('Analisis acustico TOP_40 con Demucs (03)', '03_audio_demucs_acustica.py');
  } else {
    console.log('\n==> [stupy] --sin-audio: se omite 03_audio_demucs_acustica.py');
  }

  // Fase 4: analisis visual TOP_40 + BOTTOM_40
  if (!opciones.sinVisual) {
    const p = planTrabajoPendiente();
    for (const id of p.faltanVisual) {
      if (!idsLocales().has(id)) descargarPorId(id);
    }
    ejecutarFase('Analisis visual y storyboards (04)', '04_visual_escenas.py');
  } else {
    console.log('\n==> [stupy] --sin-visual: se omite 04_visual_escenas.py');
  }

  // Fase 5: consolidacion del dataset
  ejecutarFase('Unificacion del dataset (05)', '05_unificar_dataset.py');
  ejecutarFase('Muestra visual 20 vs 20 (06)', '06_preparar_muestra_visual.py');
  const lotes = ['lote_top_01_10.json', 'lote_top_11_20.json', 'lote_bottom_01_10.json', 'lote_bottom_11_20.json'];
  if (lotes.every((n) => existe(path.join(DIR_VISUAL, n)))) {
    ejecutarFase('Consolidacion del catalogo visual VL (08)', '08_consolidar_catalogo_visual.py');
  } else {
    console.log('\n==> [stupy] Sin los 4 lotes del pase visual VL: se omite 08_consolidar_catalogo_visual.py (requiere LLM, fuera del flujo automatico).');
  }

  // Fase 6: indice compacto actualizado
  generarListaVideos();

  // Fase 7: limpieza de mp4
  limpiarMp4();

  const resumenFinal = leerJson(RUTA_GRUPOS, {});
  const pFinal = planTrabajoPendiente();
  console.log('\n[stupy] Flujo terminado.');
  console.log(`  videos en la lista: ${pFinal.conocidos.length} | TOP_40: ${(resumenFinal.TOP_40_ids || []).length} | BOTTOM_40: ${(resumenFinal.BOTTOM_40_ids || []).length}`);
  console.log(`  pendientes -> transcripciones: ${pFinal.faltanTranscripcion.length}, audio: ${pFinal.faltanAudio.length}, visual: ${pFinal.faltanVisual.length}`);
  if (pFinal.faltanTranscripcion.length || pFinal.faltanAudio.length || pFinal.faltanVisual.length) {
    console.log('  (si quedaron pendientes, vuelve a ejecutar el flujo; es incremental y reintenta solo lo que falta)');
  }
}

// Sin guarda, importar este módulo ejecutaba el flujo completo (con efectos en disco).
const esInvocacionDirecta =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'actualizar_stupy_doo.mjs');

if (esInvocacionDirecta) {
  try {
    (await import('./equipo_local.mjs')).exigirPermisoLocal('análisis de referencias con la tarjeta gráfica'); // transcripción y Demucs
    if (opciones.video !== null) {
      const id = extraerId(opciones.video);
      if (!id) throw new Error('Uso: node scripts/actualizar_stupy_doo.mjs --video=<id|url de YouTube>');
      descargarPorId(id);
      const locales = [...listarArchivos(DIR_SHORTS)].filter((n) => n.includes(`[${id}]`) && n.endsWith('.mp4'));
      if (locales.length) console.log(`[stupy] Video listo: ${path.join(DIR_SHORTS, locales[0])}`);
      else process.exitCode = 1;
    } else {
      flujoCompleto();
    }
  } catch (error) {
    console.error(`\n[stupy] ERROR: ${error.message}`);
    process.exitCode = 1;
  }
}
