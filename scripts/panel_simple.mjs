#!/usr/bin/env node
/**
 * Panel web ligero para hacer cambios sencillos en cualquier proyecto VIDEOCODE / HyperFrames
 * (música, volumen, textos, pausas, SFX, re-mezcla de audio, remux rápido FFmpeg y render final)
 * sin gastar tokens de IA.
 *
 * Uso:
 *   node scripts/panel_simple.mjs [--puerto=3457]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import {
  RAIZ_REPO,
  CARPETA_SALIDA,
  listarProyectos,
  validarIdProyecto,
  resolverRutasProyecto,
  leerJsonOpcional,
  leerGuionProyecto,
  leerManifiestoProyecto,
  cargarTiemposProyecto,
} from './nucleo_proyectos.mjs';
import { crearSnapshot } from './snapshots.mjs';

const PUERTO = (() => {
  const arg = process.argv.find((a) => a.startsWith('--puerto='));
  const n = arg ? Number(arg.slice('--puerto='.length)) : 3457;
  return Number.isFinite(n) && n > 0 ? n : 3457;
})();

let tareaActiva = null;

function listarWav(carpetaRel) {
  const abs = path.join(RAIZ_REPO, carpetaRel);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs)
    .filter((f) => f.toLowerCase().endsWith('.wav'))
    .sort()
    .map((f) => ({
      nombre: f.replace(/\.wav$/i, ''),
      archivo: `${carpetaRel}/${f}`.replace(/\\/g, '/'),
    }));
}

function esProyectoHyperFrames(carpetaProyecto) {
  return (
    fs.existsSync(path.join(carpetaProyecto, 'index.html')) &&
    fs.existsSync(path.join(carpetaProyecto, 'compositions'))
  );
}

function responderJson(res, codigo, datos) {
  const cuerpo = JSON.stringify(datos, null, 2);
  res.writeHead(codigo, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(cuerpo);
}

async function leerCuerpoJson(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 5 * 1024 * 1024) throw new Error('Cuerpo demasiado grande');
    chunks.push(chunk);
  }
  const texto = Buffer.concat(chunks).toString('utf8');
  return texto ? JSON.parse(texto) : {};
}

function servirArchivoMedia(req, res, rutaAbs) {
  if (!fs.existsSync(rutaAbs)) {
    res.writeHead(404);
    res.end('No encontrado');
    return;
  }
  const stat = fs.statSync(rutaAbs);
  const ext = path.extname(rutaAbs).toLowerCase();
  const mime = ext === '.mp4' ? 'video/mp4' : ext === '.wav' ? 'audio/wav' : 'application/octet-stream';
  const rango = req.headers.range;
  if (rango) {
    const [inicioStr, finStr] = rango.replace(/bytes=/, '').split('-');
    const inicio = parseInt(inicioStr, 10) || 0;
    const fin = finStr ? parseInt(finStr, 10) : stat.size - 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${inicio}-${fin}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': fin - inicio + 1,
      'Content-Type': mime,
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(rutaAbs, { start: inicio, end: fin }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': mime,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(rutaAbs).pipe(res);
  }
}

function ejecutarComando(comando, args, cwd = RAIZ_REPO) {
  return new Promise((resolve) => {
    const hijo = spawn(comando, args, { cwd, shell: process.platform === 'win32' });
    let salida = '';
    hijo.stdout.on('data', (d) => { salida += d.toString(); });
    hijo.stderr.on('data', (d) => { salida += d.toString(); });
    hijo.on('close', (code) => {
      resolve({ ok: code === 0, code, salida });
    });
    hijo.on('error', (err) => {
      resolve({ ok: false, code: 1, salida: salida + '\n' + err.message });
    });
  });
}

function sincronizarIndexConTiempos(rutaProyecto, tiempos) {
  const rutaIndex = path.join(rutaProyecto, 'index.html');
  if (!fs.existsSync(rutaIndex) || !tiempos || !Array.isArray(tiempos.beats)) return;
  let html = fs.readFileSync(rutaIndex, 'utf8');
  const total = Number(tiempos.duracionTotalSeg).toFixed(6);
  html = html.replace(/(<div[^>]*\bid=["']root["'][^>]*\bdata-duration=)(["'])[^"']*\2/i, `$1"${total}"`);
  html = html.replace(/(<audio[^>]*\bid=["']audio-mezcla["'][^>]*\bdata-duration=)(["'])[^"']*\2/i, `$1"${total}"`);
  for (const b of tiempos.beats) {
    const re = new RegExp(`(<div[^>]*\\bdata-composition-id=["']${b.id}["'][^>]*>)`, 'i');
    html = html.replace(re, (tag) => {
      let t = tag.replace(/(\bdata-start=)(["'])[^"']*\2/i, `$1"${Number(b.inicioSeg).toFixed(6)}"`);
      t = t.replace(/(\bdata-duration=)(["'])[^"']*\2/i, `$1"${Number(b.duracionSeg).toFixed(6)}"`);
      return t;
    });
  }
  fs.writeFileSync(rutaIndex, html, 'utf8');
}

async function ejecutarAccionProyecto(idProyecto, accion, beatId = '') {
  const rutas = resolverRutasProyecto(idProyecto);
  const esHF = esProyectoHyperFrames(rutas.carpetaProyecto);
  const mp4Salida = path.join(rutas.carpetaSalida, `${idProyecto}.mp4`);
  const wavMezcla = path.join(rutas.carpetaSalida, 'mezcla.wav');
  let log = '';

  const prepararAudioYSync = async () => {
    const rAudio = await ejecutarComando('node', ['scripts/generar_audio.mjs', `--proyecto=${idProyecto}`]);
    log += rAudio.salida + '\n';
    if (!rAudio.ok) return false;
    if (esHF) {
      const assetsDir = path.join(rutas.carpetaProyecto, 'assets');
      fs.mkdirSync(assetsDir, { recursive: true });
      if (fs.existsSync(wavMezcla)) {
        fs.copyFileSync(wavMezcla, path.join(assetsDir, 'mezcla.wav'));
        log += '[panel] Copiado mezcla.wav a assets/mezcla.wav\n';
      }
      const tiempos = leerJsonOpcional(rutas.archivoTiempos);
      sincronizarIndexConTiempos(rutas.carpetaProyecto, tiempos);
      if (fs.existsSync(path.join(RAIZ_REPO, 'scripts', 'generar_anclas_beats.mjs'))) {
        const rAnc = await ejecutarComando('node', ['scripts/generar_anclas_beats.mjs', `--proyecto=${idProyecto}`]);
        log += rAnc.salida + '\n';
      }
      if (fs.existsSync(path.join(RAIZ_REPO, 'scripts', 'sincronizar_duraciones_beats.mjs'))) {
        const rSync = await ejecutarComando('node', ['scripts/sincronizar_duraciones_beats.mjs', `--proyecto=${idProyecto}`]);
        log += rSync.salida + '\n';
      }
    }
    return true;
  };

  if (accion === 'audio') {
    const ok = await prepararAudioYSync();
    return { ok, log };
  }

  if (accion === 'beat') {
    if (!beatId) return { ok: false, log: 'Falta beatId.' };
    const tiemposPrevios = leerJsonOpcional(rutas.archivoTiempos);
    const okAudio = await prepararAudioYSync();
    if (!okAudio) return { ok: false, log };

    if (!esHF) {
      const rInc = await ejecutarComando('node', ['scripts/render_video.mjs', `--proyecto=${idProyecto}`, '--incremental']);
      log += rInc.salida + '\n';
      return { ok: rInc.ok, log };
    }

    const tiempos = leerJsonOpcional(rutas.archivoTiempos);
    const listaBeats = (tiempos && tiempos.beats) || [];
    const target = listaBeats.find((b) => b.id === beatId);
    if (!target) return { ok: false, log: `${log}\nNo se encontró ${beatId} en audio_tiempos.json.` };

    const dirCache = path.join(rutas.carpetaSalida, 'cache_beats');
    fs.mkdirSync(dirCache, { recursive: true });

    // Si faltan segmentos de otros beats y existe MP4 previo, extraerlos 1 sola vez
    const prevMap = new Map(((tiemposPrevios && tiemposPrevios.beats) || []).map((b) => [b.id, b]));
    for (const b of listaBeats) {
      if (b.id === beatId) continue;
      const segPath = path.join(dirCache, `${b.id}.mp4`);
      if (!fs.existsSync(segPath) && fs.existsSync(mp4Salida)) {
        const srcT = prevMap.get(b.id) || b;
        const rSlice = await ejecutarComando('ffmpeg', [
          '-y', '-ss', Number(srcT.inicioSeg).toFixed(3), '-t', Number(srcT.duracionSeg).toFixed(3),
          '-i', mp4Salida, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '16', '-an', segPath,
        ]);
        if (!rSlice.ok) log += rSlice.salida + '\n';
      }
    }

    // Renderizar únicamente el rango del beat editado con HyperFrames
    const tmpBeatAudio = path.join(dirCache, `${beatId}_raw.mp4`);
    const segTarget = path.join(dirCache, `${beatId}.mp4`);
    const rHfBeat = await ejecutarComando(
      'npx',
      [
        'hyperframes', 'render', '--quality', 'delivery',
        '--start', Number(target.inicioSeg).toFixed(3),
        '--end', Number(target.finSeg).toFixed(3),
        '-o', path.relative(rutas.carpetaProyecto, tmpBeatAudio),
      ],
      rutas.carpetaProyecto
    );
    log += rHfBeat.salida + '\n';
    if (!rHfBeat.ok || !fs.existsSync(tmpBeatAudio)) return { ok: false, log };

    const rStrip = await ejecutarComando('ffmpeg', ['-y', '-i', tmpBeatAudio, '-c:v', 'copy', '-an', segTarget]);
    if (fs.existsSync(tmpBeatAudio)) fs.unlinkSync(tmpBeatAudio);
    if (!rStrip.ok) {
      log += rStrip.salida + '\n';
      return { ok: false, log };
    }

    // Re-ensamblar todos los segmentos + mezcla.wav
    const faltantes = listaBeats.filter((b) => !fs.existsSync(path.join(dirCache, `${b.id}.mp4`)));
    if (faltantes.length > 0) {
      return { ok: false, log: `${log}\nFaltan segmentos previos en cache_beats: ${faltantes.map((f) => f.id).join(', ')}. Ejecuta Render Completo MP4 una vez.` };
    }
    const listaTxt = path.join(dirCache, 'lista.txt');
    fs.writeFileSync(
      listaTxt,
      listaBeats.map((b) => `file '${path.join(dirCache, `${b.id}.mp4`).replace(/'/g, "'\\''")}'`).join('\n'),
      'utf8'
    );
    const tmpConcat = path.join(rutas.carpetaSalida, `${idProyecto}_concat_tmp.mp4`);
    const rConcat = await ejecutarComando('ffmpeg', [
      '-y', '-f', 'concat', '-safe', '0', '-i', listaTxt, '-i', wavMezcla,
      '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', tmpConcat,
    ]);
    log += rConcat.salida + '\n';
    if (rConcat.ok && fs.existsSync(tmpConcat)) {
      fs.renameSync(tmpConcat, mp4Salida);
      log += `[panel] Beat ${beatId} actualizado y MP4 re-ensamblado en ${mp4Salida}\n`;
    }
    return { ok: rConcat.ok, log };
  }

  if (accion === 'remux') {
    if (!fs.existsSync(mp4Salida)) {
      return { ok: false, log: `No existe ${mp4Salida}. Ejecuta primero Render completo.` };
    }
    if (!fs.existsSync(wavMezcla)) {
      return { ok: false, log: `No existe ${wavMezcla}. Ejecuta primero Re-mezclar Audio.` };
    }
    const tmpMp4 = path.join(rutas.carpetaSalida, `${idProyecto}_tmp.mp4`);
    const rFfmpeg = await ejecutarComando('ffmpeg', [
      '-y', '-i', mp4Salida, '-i', wavMezcla,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', tmpMp4,
    ]);
    log += rFfmpeg.salida + '\n';
    if (rFfmpeg.ok && fs.existsSync(tmpMp4)) {
      fs.renameSync(tmpMp4, mp4Salida);
      log += `[panel] Audio reemplazado en ${mp4Salida}\n`;
    }
    return { ok: rFfmpeg.ok, log };
  }

  if (accion === 'render') {
    if (esHF) {
      const rHf = await ejecutarComando(
        'npx',
        ['hyperframes', 'render', '--quality', 'delivery', '-o', path.relative(rutas.carpetaProyecto, mp4Salida)],
        rutas.carpetaProyecto
      );
      log += rHf.salida + '\n';
      return { ok: rHf.ok, log };
    }
    const rVid = await ejecutarComando('node', ['scripts/render_video.mjs', `--proyecto=${idProyecto}`]);
    log += rVid.salida + '\n';
    return { ok: rVid.ok, log };
  }

  return { ok: false, log: `Acción desconocida: ${accion}` };
}

const HTML_PANEL = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Panel Simple — VIDEOCODE</title>
<style>
  :root { --bg:#0F172A; --card:#1E293B; --border:#334155; --text:#F8FAFC; --muted:#94A3B8; --accent:#FACC15; --blue:#38BDF8; --red:#EF4444; --green:#22C55E; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); }
  header { display:flex; flex-wrap:wrap; align-items:center; gap:12px; padding:14px 20px; background:#0B1120; border-bottom:1px solid var(--border); position:sticky; top:0; z-index:10; }
  h1 { font-size:18px; margin:0; color:var(--accent); letter-spacing:.03em; }
  select, input, textarea { background:#0F172A; color:var(--text); border:1px solid var(--border); border-radius:8px; padding:8px 10px; font-size:14px; }
  button { cursor:pointer; border:none; border-radius:8px; padding:9px 14px; font-weight:700; font-size:13px; background:var(--card); color:var(--text); border:1px solid var(--border); }
  button:hover { border-color:var(--blue); }
  button.primario { background:var(--accent); color:#0F172A; border-color:var(--accent); }
  button.azul { background:var(--blue); color:#0F172A; border-color:var(--blue); }
  button.verde { background:var(--green); color:#0F172A; border-color:var(--green); }
  button:disabled { opacity:.5; cursor:wait; }
  main { max-width:1280px; margin:0 auto; padding:20px; display:grid; grid-template-columns:1.3fr .9fr; gap:20px; }
  @media (max-width:960px){ main { grid-template-columns:1fr; } }
  .panel { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:16px; margin-bottom:16px; }
  .panel h2 { margin:0 0 12px; font-size:16px; color:var(--blue); }
  .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
  .grid3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; }
  label { display:flex; flex-direction:column; gap:5px; font-size:12px; color:var(--muted); }
  .beat { background:#0F172A; border:1px solid var(--border); border-radius:12px; padding:12px; margin-bottom:12px; }
  .beat-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px; }
  .badge { font-family:monospace; font-size:12px; padding:3px 8px; border-radius:6px; background:#1E293B; color:var(--accent); }
  textarea { width:100%; min-height:58px; resize:vertical; }
  .sfx-lista { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; align-items:center; }
  .sfx-chip { display:flex; align-items:center; gap:6px; background:#1E293B; padding:4px 8px; border-radius:8px; font-size:12px; }
  .sfx-chip input { width:64px; padding:4px 6px; font-size:12px; }
  pre { background:#020617; border:1px solid var(--border); border-radius:10px; padding:12px; font-size:12px; max-height:260px; overflow:auto; white-space:pre-wrap; color:#CBD5E1; }
  video, audio { width:100%; border-radius:10px; background:#000; margin-top:8px; }
  .estado { font-size:13px; color:var(--accent); margin-left:auto; }
</style>
</head>
<body>
<header>
  <h1>VIDEOCODE · Panel Simple (0 tokens)</h1>
  <select id="sel-proyecto"></select>
  <span id="tipo-proyecto" class="badge">-</span>
  <button id="btn-guardar" class="primario">Guardar cambios</button>
  <label style="flex-direction:row;align-items:center;gap:6px;font-size:12px;color:var(--text);">
    <input id="chk-auto" type="checkbox" checked /> Auto-guardar
  </label>
  <button id="btn-audio" class="azul">Re-mezclar Audio</button>
  <button id="btn-remux" class="verde" title="Reemplaza solo el audio en el MP4 en ~2s">Actualizar Audio en MP4 (2s)</button>
  <button id="btn-render">Render Completo MP4</button>
  <span id="estado" class="estado">Listo</span>
</header>

<main>
  <div>
    <div class="panel">
      <h2>Música de fondo y proyecto</h2>
      <div class="grid2">
        <label>Título del proyecto <input id="proy-titulo" type="text" /></label>
        <label>Pista musical
          <select id="mus-archivo"></select>
        </label>
      </div>
      <div class="grid3" style="margin-top:12px;">
        <label>Volumen música (dB): <strong id="lbl-vol" style="color:#FACC15">-12</strong>
          <input id="mus-vol" type="range" min="-35" max="0" step="1" />
        </label>
        <label>Ducking ratio (baja música al hablar)
          <input id="mus-ratio" type="number" step="0.1" min="1" max="6" />
        </label>
        <label>Ducking threshold
          <input id="mus-thresh" type="number" step="0.02" min="0.02" max="0.8" />
        </label>
      </div>
    </div>

    <div class="panel">
      <h2>Guion, pausas y SFX por beat</h2>
      <div id="lista-beats"></div>
    </div>
  </div>

  <div>
    <div class="panel">
      <h2>Previsualización rápida</h2>
      <div style="font-size:12px;color:var(--muted);">Audio mezcla.wav</div>
      <audio id="visor-audio" controls></audio>
      <div style="font-size:12px;color:var(--muted);margin-top:12px;">Video MP4 final</div>
      <video id="visor-video" controls style="max-height:520px;"></video>
    </div>

    <div class="panel">
      <h2>Registro de ejecución</h2>
      <pre id="consola">Selecciona un proyecto y edita libremente sin gastar tokens.</pre>
    </div>
  </div>
</main>

<script>
let estado = { proyectos: [], musica: [], sfx: [], actual: null };
const $ = (id) => document.getElementById(id);

function setEstado(txt, ocupado = false) {
  $('estado').textContent = txt;
  ['btn-guardar','btn-audio','btn-remux','btn-render'].forEach(b => $(b).disabled = ocupado);
}

async function cargarLista() {
  const r = await fetch('/api/proyectos');
  const d = await r.json();
  estado.proyectos = d.proyectos;
  estado.musica = d.musica;
  estado.sfx = d.sfx;

  $('sel-proyecto').innerHTML = d.proyectos.map(p =>
    '<option value="' + p.id + '">' + p.id + ' (' + p.tipo + ')</option>'
  ).join('');
  $('mus-archivo').innerHTML = d.musica.map(m =>
    '<option value="' + m.archivo + '">' + m.nombre + '</option>'
  ).join('');

  const pref = d.proyectos.find(p => p.id === 'culpa_del_presidente_ec') || d.proyectos[0];
  if (pref) {
    $('sel-proyecto').value = pref.id;
    await cargarProyecto(pref.id);
  }
}

async function cargarProyecto(id) {
  setEstado('Cargando ' + id + '...', true);
  const r = await fetch('/api/proyecto?id=' + encodeURIComponent(id));
  const d = await r.json();
  estado.actual = d;
  $('tipo-proyecto').textContent = d.tipo.toUpperCase();
  $('proy-titulo').value = (d.manifiesto && d.manifiesto.titulo) || id;

  const mus = (d.guion && d.guion.musica) || {};
  if (mus.archivo) $('mus-archivo').value = mus.archivo;
  const vol = mus.volumenDb ?? -19;
  $('mus-vol').value = vol;
  $('lbl-vol').textContent = vol + ' dB';
  $('mus-ratio').value = mus.ducking?.ratio ?? 1.8;
  $('mus-thresh').value = mus.ducking?.threshold ?? 0.12;

  renderBeats();
  refrescarMedia(id);
  setEstado('Listo');
}

function refrescarMedia(id) {
  const ts = Date.now();
  $('visor-audio').src = '/salida/' + id + '/mezcla.wav?t=' + ts;
  $('visor-video').src = '/salida/' + id + '/' + id + '.mp4?t=' + ts;
}

function renderBeats() {
  const beats = (estado.actual?.guion?.beats) || [];
  const tiempos = new Map((estado.actual?.tiempos?.beats || []).map(b => [b.id, b]));
  $('lista-beats').innerHTML = beats.map((b, idx) => {
    const t = tiempos.get(b.id);
    const durTxt = t ? Number(t.duracionSeg).toFixed(2) + 's' : (b.duracionMinSeg || 0) + 's';
    const sfxHtml = (b.sfx || []).map((s, si) =>
      '<span class="sfx-chip">' +
      '<span>' + s.nombre + '</span>' +
      '<input type="number" step="0.1" value="' + (s.enSeg ?? 0) + '" onchange="updSfx(' + idx + ',' + si + ',\\'enSeg\\',this.value)" title="Segundo" />s' +
      '<input type="number" step="1" value="' + (s.volumenDb ?? -8) + '" onchange="updSfx(' + idx + ',' + si + ',\\'volumenDb\\',this.value)" title="dB" />dB' +
      '<button onclick="delSfx(' + idx + ',' + si + ')" style="padding:2px 6px;background:#7F1D1D;">×</button>' +
      '</span>'
    ).join('');
    return '<div class="beat">' +
      '<div class="beat-head">' +
        '<span class="badge">' + b.id + ' · ' + durTxt + '</span>' +
        '<input type="text" value="' + (b.titularSugerido || '').replace(/"/g,'&quot;') + '" placeholder="Titular" style="flex:1" onchange="updBeat(' + idx + ',\\'titularSugerido\\',this.value)" />' +
        '<button class="azul btn-beat-render" onclick="correrBeat(\\'' + b.id + '\\')" title="Re-renderiza solo este beat y re-ensambla el MP4">Actualizar este beat</button>' +
      '</div>' +
      '<textarea onchange="updBeat(' + idx + ',\\'texto\\',this.value)">' + (b.texto || '') + '</textarea>' +
      '<div class="grid3" style="margin-top:8px;">' +
        '<label>Pausa pre (s)<input type="number" step="0.02" value="' + (b.pausaPreSeg ?? 0.08) + '" onchange="updBeatNum(' + idx + ',\\'pausaPreSeg\\',this.value)" /></label>' +
        '<label>Pausa post (s)<input type="number" step="0.05" value="' + (b.pausaPostSeg ?? 0.3) + '" onchange="updBeatNum(' + idx + ',\\'pausaPostSeg\\',this.value)" /></label>' +
        '<label>Dur. mín (s)<input type="number" step="0.5" value="' + (b.duracionMinSeg ?? 5) + '" onchange="updBeatNum(' + idx + ',\\'duracionMinSeg\\',this.value)" /></label>' +
      '</div>' +
      '<div class="sfx-lista">' + sfxHtml +
        '<select id="add-sfx-' + idx + '" style="padding:4px 6px;font-size:12px;">' +
          estado.sfx.map(s => '<option value="' + s.nombre + '">' + s.nombre + '</option>').join('') +
        '</select>' +
        '<button onclick="addSfx(' + idx + ')" style="padding:4px 8px;font-size:12px;">+ SFX</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

let timerAutoGuardar = null;
function programarAutoGuardar() {
  if (!$('chk-auto').checked) return;
  clearTimeout(timerAutoGuardar);
  timerAutoGuardar = setTimeout(() => { guardar(true); }, 900);
}

window.updBeat = (i, k, v) => { estado.actual.guion.beats[i][k] = v; programarAutoGuardar(); };
window.updBeatNum = (i, k, v) => { estado.actual.guion.beats[i][k] = Number(v); programarAutoGuardar(); };
window.updSfx = (i, si, k, v) => { estado.actual.guion.beats[i].sfx[si][k] = Number(v); programarAutoGuardar(); };
window.delSfx = (i, si) => { estado.actual.guion.beats[i].sfx.splice(si, 1); renderBeats(); programarAutoGuardar(); };
window.addSfx = (i) => {
  const nom = $('add-sfx-' + i).value;
  estado.actual.guion.beats[i].sfx = estado.actual.guion.beats[i].sfx || [];
  estado.actual.guion.beats[i].sfx.push({ nombre: nom, enSeg: 0.2, volumenDb: -8 });
  renderBeats();
  programarAutoGuardar();
};

$('mus-vol').addEventListener('input', (e) => { $('lbl-vol').textContent = e.target.value + ' dB'; programarAutoGuardar(); });
$('mus-archivo').addEventListener('change', programarAutoGuardar);
$('mus-ratio').addEventListener('change', programarAutoGuardar);
$('mus-thresh').addEventListener('change', programarAutoGuardar);
$('proy-titulo').addEventListener('change', programarAutoGuardar);
$('sel-proyecto').addEventListener('change', (e) => cargarProyecto(e.target.value));

async function guardar(silencioso = false) {
  if (!estado.actual) return;
  if (!silencioso) setEstado('Guardando...', true);
  const g = estado.actual.guion;
  g.musica = g.musica || {};
  g.musica.archivo = $('mus-archivo').value;
  g.musica.pista = $('mus-archivo').value.split('/').pop().replace(/\\.wav$/i, '');
  g.musica.volumenDb = Number($('mus-vol').value);
  g.musica.ducking = g.musica.ducking || {};
  g.musica.ducking.ratio = Number($('mus-ratio').value);
  g.musica.ducking.threshold = Number($('mus-thresh').value);

  const m = estado.actual.manifiesto;
  if (m) m.titulo = $('proy-titulo').value;

  const r = await fetch('/api/guardar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: estado.actual.id, guion: g, manifiesto: m }),
  });
  const res = await r.json();
  if (!silencioso) $('consola').textContent = res.ok ? 'Guardado con respaldo snapshot: ' + res.snapshot : ('Error: ' + res.error);
  setEstado(res.ok ? (silencioso ? 'Auto-guardado ✓' : 'Guardado') : 'Error');
}

async function correrAccion(accion, beatId = '') {
  await guardar(true);
  setEstado('Ejecutando ' + (beatId || accion) + '...', true);
  $('consola').textContent = 'Ejecutando ' + accion + (beatId ? ' (' + beatId + ')' : '') + ' para ' + estado.actual.id + '...';
  const r = await fetch('/api/accion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: estado.actual.id, accion, beatId }),
  });
  const res = await r.json();
  $('consola').textContent = res.log || (res.ok ? 'Completado' : 'Error');
  refrescarMedia(estado.actual.id);
  setEstado(res.ok ? 'Listo' : 'Error');
}

window.correrBeat = (beatId) => correrAccion('beat', beatId);

$('btn-guardar').onclick = guardar;
$('btn-audio').onclick = () => correrAccion('audio');
$('btn-remux').onclick = () => correrAccion('remux');
$('btn-render').onclick = () => correrAccion('render');

cargarLista();
</script>
</body>
</html>`;

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PUERTO}`);
  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(HTML_PANEL);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/proyectos') {
      const ids = listarProyectos().map((p) => p.id);
      const proyectos = ids.map((id) => {
        const rutas = resolverRutasProyecto(id);
        return { id, tipo: esProyectoHyperFrames(rutas.carpetaProyecto) ? 'hyperframes' : 'threejs' };
      });
      return responderJson(res, 200, {
        proyectos,
        musica: listarWav('libreria/audio/musica'),
        sfx: listarWav('libreria/audio/sfx'),
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/proyecto') {
      const id = validarIdProyecto(url.searchParams.get('id'));
      const rutas = resolverRutasProyecto(id);
      const guion = leerGuionProyecto(id, { obligatorio: false });
      const manifiesto = leerManifiestoProyecto(id, { obligatorio: false });
      const tiempos = leerJsonOpcional(rutas.archivoTiempos);
      return responderJson(res, 200, {
        id,
        tipo: esProyectoHyperFrames(rutas.carpetaProyecto) ? 'hyperframes' : 'threejs',
        guion,
        manifiesto,
        tiempos,
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/guardar') {
      const body = await leerCuerpoJson(req);
      const id = validarIdProyecto(body.id);
      const rutas = resolverRutasProyecto(id);
      const snap = crearSnapshot({ proyecto: id, etiqueta: 'panel_simple' });
      if (body.guion) fs.writeFileSync(rutas.archivoGuion, JSON.stringify(body.guion, null, 2), 'utf8');
      if (body.manifiesto) fs.writeFileSync(rutas.archivoManifiesto, JSON.stringify(body.manifiesto, null, 2), 'utf8');
      return responderJson(res, 200, { ok: true, snapshot: snap.id || 'ok' });
    }

    if (req.method === 'POST' && url.pathname === '/api/accion') {
      if (tareaActiva) return responderJson(res, 409, { ok: false, log: 'Ya hay una tarea en ejecución.' });
      const body = await leerCuerpoJson(req);
      const id = validarIdProyecto(body.id);
      tareaActiva = `${id}:${body.accion}`;
      try {
        const resultado = await ejecutarAccionProyecto(id, body.accion, body.beatId || '');
        return responderJson(res, 200, resultado);
      } finally {
        tareaActiva = null;
      }
    }

    if (req.method === 'GET' && url.pathname.startsWith('/salida/')) {
      const partes = url.pathname.slice('/salida/'.length).split('/');
      const id = validarIdProyecto(partes[0]);
      const archivo = path.basename(partes.slice(1).join('/'));
      const rutaAbs = path.join(CARPETA_SALIDA, id, archivo);
      return servirArchivoMedia(req, res, rutaAbs);
    }

    res.writeHead(404);
    res.end('Ruta no encontrada');
  } catch (err) {
    responderJson(res, 500, { ok: false, error: err.message });
  }
});

const ejecutadoDirectamente =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (ejecutadoDirectamente) {
  servidor.listen(PUERTO, '127.0.0.1', () => {
    console.log(`[panel_simple] Panel listo en http://127.0.0.1:${PUERTO}`);
  });
}

export {
  HTML_PANEL,
  ejecutarAccionProyecto,
  listarWav,
  esProyectoHyperFrames,
  PUERTO as PUERTO_PANEL,
};
