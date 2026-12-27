// Genera proyectos/<id>/utileria/anclasPalabras.js con tiempos exactos por palabra (faster_whisper + alineación al guion)
// y tiempos reales de SFX para cualquier proyecto de VIDEOCODE.
// Uso: node scripts/generar_anclas_palabras.mjs --proyecto=<id>
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolverRutasProyecto, RAIZ_REPO } from './nucleo_proyectos.mjs';
import { sincronizarEstadoPlanSilencioso } from './estado_plan.mjs';
import { resolverPythonTts } from './util_python.mjs';
import { enColab } from './equipo_local.mjs';
import { aplicarPausas, quitarPausas } from './pausas_voz.mjs';

const PYTHON = resolverPythonTts();
const VERSION_CACHE_WHISPER = 'whisper_small/1';

/** Calcula el hash SHA-256 hexadecimal del archivo WAV indicado. */
export function calcularHashWav(rutaWav) {
  const contenido = fs.readFileSync(rutaWav);
  return crypto.createHash('sha256').update(contenido).digest('hex');
}

/**
 * Separa los beats cuya transcripción de faster_whisper sigue vigente en caché
 * de los beats pendientes de transcribir, verificando versión, idioma y SHA-256 del WAV.
 */
export function planificarTranscripcionWhisper(items, cachePrevio, idioma) {
  const listaItems = Array.isArray(items) ? items : [];
  const cacheValido = Boolean(
    cachePrevio &&
      typeof cachePrevio === 'object' &&
      cachePrevio.version === VERSION_CACHE_WHISPER &&
      cachePrevio.idioma === idioma &&
      cachePrevio.beats &&
      typeof cachePrevio.beats === 'object'
  );
  const reutilizados = {};
  const pendientes = [];
  const hashesPorBeat = {};

  for (const elemento of listaItems) {
    if (!elemento || !elemento.id || !elemento.wav || !fs.existsSync(elemento.wav)) continue;
    const hashWav = calcularHashWav(elemento.wav);
    hashesPorBeat[elemento.id] = hashWav;
    const entrada = cacheValido ? cachePrevio.beats[elemento.id] : null;
    if (entrada && entrada.hashWav === hashWav && Array.isArray(entrada.words)) {
      reutilizados[elemento.id] = entrada.words;
    } else {
      pendientes.push({ id: elemento.id, wav: elemento.wav, hashWav });
    }
  }

  return { reutilizados, pendientes, hashesPorBeat };
}

function parsearArgs(argv) {
  let proyecto = null;
  for (const a of argv) {
    if (a.startsWith('--proyecto=')) proyecto = a.slice('--proyecto='.length).trim();
  }
  return { proyecto };
}

function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
}

function contarSilabas(palabra) {
  const n = norm(palabra);
  if (!n) return 1;
  if (/^\d+$/.test(n)) return Math.max(2, n.length);
  const g = n.match(/[aeiouy]+/g);
  return Math.max(1, g ? g.length : 1);
}

function distanciaEdicion(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[m][n];
}

function alinearConWhisperDetallado(tokensGuion, palabrasWhisper, pausaPre, duracionVoz) {
  const G = tokensGuion.length, W = palabrasWhisper.length;
  if (W === 0) return null;
  const INF = 1e9;
  const dp = Array.from({ length: G + 1 }, () => new Float64Array(W + 1).fill(INF));
  const bt = Array.from({ length: G + 1 }, () => new Int8Array(W + 1));
  dp[0][0] = 0;
  for (let i = 1; i <= G; i += 1) { dp[i][0] = i * 1.4; bt[i][0] = 1; }
  for (let j = 1; j <= W; j += 1) { dp[0][j] = j * 1.1; bt[0][j] = 2; }
  for (let i = 1; i <= G; i += 1) {
    const ng = norm(tokensGuion[i - 1]);
    for (let j = 1; j <= W; j += 1) {
      const nw = norm(palabrasWhisper[j - 1].word);
      const maxLen = Math.max(1, ng.length, nw.length);
      const costo = ng === nw ? 0 : (distanciaEdicion(ng, nw) / maxLen) * 1.8;
      let mejor = dp[i - 1][j - 1] + costo, dir = 0;
      if (dp[i - 1][j] + 1.35 < mejor) { mejor = dp[i - 1][j] + 1.35; dir = 1; }
      if (dp[i][j - 1] + 1.05 < mejor) { mejor = dp[i][j - 1] + 1.05; dir = 2; }
      dp[i][j] = mejor; bt[i][j] = dir;
    }
  }
  const asign = new Array(G).fill(null);
  let i = G, j = W;
  while (i > 0 || j > 0) {
    const dir = bt[i][j];
    if (dir === 0 && i > 0 && j > 0) { asign[i - 1] = palabrasWhisper[j - 1]; i -= 1; j -= 1; }
    else if (dir === 1 && i > 0) i -= 1;
    else if (j > 0) j -= 1;
    else break;
  }
  const salida = new Array(G);
  const finMax = pausaPre + duracionVoz;
  let idx = 0;
  while (idx < G) {
    if (asign[idx]) {
      const t0 = Math.max(pausaPre, Math.min(finMax - 0.04, pausaPre + asign[idx].start));
      const t1 = Math.max(t0 + 0.04, Math.min(finMax, pausaPre + asign[idx].end));
      salida[idx] = { txt: tokensGuion[idx], t0, t1 };
      idx += 1;
    } else {
      let fin = idx;
      while (fin < G && !asign[fin]) fin += 1;
      const tIni = idx > 0 ? salida[idx - 1].t1 : pausaPre;
      const tFin = fin < G ? Math.max(tIni + 0.06 * (fin - idx), pausaPre + asign[fin].start) : finMax;
      let totSil = 0;
      for (let k = idx; k < fin; k += 1) totSil += contarSilabas(tokensGuion[k]);
      let cur = tIni;
      for (let k = idx; k < fin; k += 1) {
        const dur = ((tFin - tIni) * contarSilabas(tokensGuion[k])) / Math.max(1, totSil);
        salida[k] = { txt: tokensGuion[k], t0: cur, t1: cur + Math.max(0.04, dur) };
        cur = salida[k].t1;
      }
      idx = fin;
    }
  }
  for (let k = 0; k < G; k += 1) {
    if (k > 0 && salida[k].t0 < salida[k - 1].t1) {
      const mid = (salida[k - 1].t1 + salida[k].t0) * 0.5;
      salida[k - 1].t1 = Math.max(salida[k - 1].t0 + 0.03, mid);
      salida[k].t0 = salida[k - 1].t1;
    }
    if (salida[k].t1 <= salida[k].t0 + 0.03) salida[k].t1 = Math.min(finMax, salida[k].t0 + 0.05);
    salida[k].t0 = Number(salida[k].t0.toFixed(3));
    salida[k].t1 = Number(salida[k].t1.toFixed(3));
  }
  return { palabras: salida, asign };
}

function alinearConWhisper(tokensGuion, palabrasWhisper, pausaPre, duracionVoz) {
  const res = alinearConWhisperDetallado(tokensGuion, palabrasWhisper, pausaPre, duracionVoz);
  return res ? res.palabras : null;
}

/** Calcula RMS global y de los últimos 40 ms de un WAV PCM 16-bit estándar (sin dependencias externas). */
function medirEnergiaFinalWav(rutaWav) {
  try {
    if (!rutaWav || !fs.existsSync(rutaWav)) return null;
    const buf = fs.readFileSync(rutaWav);
    if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
      return null;
    }
    let offset = 12;
    let canales = 1;
    let sampleRate = 24000;
    let bitsPorMuestra = 16;
    let dataOffset = -1;
    let dataSize = 0;
    while (offset + 8 <= buf.length) {
      const id = buf.toString('ascii', offset, offset + 4);
      const sz = buf.readUInt32LE(offset + 4);
      if (id === 'fmt ' && offset + 24 <= buf.length) {
        const audioFormat = buf.readUInt16LE(offset + 8);
        if (audioFormat !== 1) return null;
        canales = Math.max(1, buf.readUInt16LE(offset + 10));
        sampleRate = Math.max(1, buf.readUInt32LE(offset + 12));
        bitsPorMuestra = buf.readUInt16LE(offset + 22);
      } else if (id === 'data') {
        dataOffset = offset + 8;
        dataSize = Math.min(sz, buf.length - dataOffset);
        break;
      }
      offset += 8 + sz + (sz % 2);
    }
    if (dataOffset < 0 || bitsPorMuestra !== 16 || dataSize <= 0) return null;
    const bytesPorFrame = 2 * canales;
    const totalFrames = Math.floor(dataSize / bytesPorFrame);
    if (totalFrames < 10) return null;
    const frames40ms = Math.min(totalFrames, Math.max(1, Math.round(sampleRate * 0.04)));
    const inicioCola = totalFrames - frames40ms;
    let sumSqTotal = 0;
    let sumSqCola = 0;
    for (let f = 0; f < totalFrames; f += 1) {
      let acc = 0;
      const base = dataOffset + f * bytesPorFrame;
      for (let c = 0; c < canales; c += 1) {
        acc += buf.readInt16LE(base + c * 2) / 32768;
      }
      const val = acc / canales;
      const sq = val * val;
      sumSqTotal += sq;
      if (f >= inicioCola) sumSqCola += sq;
    }
    const rmsGlobal = Math.sqrt(sumSqTotal / totalFrames);
    const rmsFinal40ms = Math.sqrt(sumSqCola / frames40ms);
    return {
      rmsGlobal: Number(rmsGlobal.toFixed(4)),
      rmsFinal40ms: Number(rmsFinal40ms.toFixed(4)),
      ratioFinal: Number((rmsFinal40ms / Math.max(1e-6, rmsGlobal)).toFixed(3)),
    };
  } catch {
    return null;
  }
}

const CONECTORES_CORTOS_FIN = new Set(['y', 'a', 'o', 'u', 'e', 'de', 'la', 'el', 'un', 'en', 'si', 'se', 'no', 'tu', 'su', 'al', 'mi', 'lo', 'ni']);

/**
 * Evalúa un beat contra defectos típicos de Qwen3-TTS: frase truncada y pausas internas anómalas.
 */
export function diagnosticarVozBeat({ id, tokensGuion, asign, pausaPre = 0, rutaWav = null }) {
  const tokens = Array.isArray(tokensGuion) ? tokensGuion : [];
  const total = tokens.length;
  const energia = rutaWav ? medirEnergiaFinalWav(rutaWav) : null;
  const corteEnergiaFinal = Boolean(
    energia && energia.rmsFinal40ms > Math.max(0.035, energia.rmsGlobal * 0.45)
  );

  const palabrasFaltantesFinal = [];
  if (Array.isArray(asign) && total > 0) {
    const ultIdx = total - 1;
    const penIdx = total - 2;
    const ultNorm = norm(tokens[ultIdx]);
    if (ultNorm && !asign[ultIdx]) {
      palabrasFaltantesFinal.push(tokens[ultIdx]);
    }
    if (penIdx >= 0) {
      const penNorm = norm(tokens[penIdx]);
      const esCortoIgnorable = penNorm.length <= 2 && CONECTORES_CORTOS_FIN.has(penNorm) && Boolean(asign[ultIdx]);
      if (penNorm && !esCortoIgnorable && !asign[penIdx]) {
        palabrasFaltantesFinal.unshift(tokens[penIdx]);
      }
    }
  }

  const fraseTruncada = palabrasFaltantesFinal.length > 0 || corteEnergiaFinal;

  const pausasAnomalas = [];
  if (Array.isArray(asign) && total > 1) {
    for (let k = 1; k < total; k += 1) {
      if (!asign[k - 1] || !asign[k]) continue;
      const prevTxt = String(tokens[k - 1] || '');
      if (/[.?!:;…]["»”)\]]*$/.test(prevTxt)) continue;
      const hueco = Number((Number(asign[k].start) - Number(asign[k - 1].end)).toFixed(3));
      if (hueco > 0.45) {
        pausasAnomalas.push({
          desde: tokens[k - 1],
          hasta: tokens[k],
          desdeIdx: k - 1,
          hastaIdx: k,
          duracionSeg: hueco,
          enSeg: Number((Number(pausaPre) + Number(asign[k - 1].end)).toFixed(3)),
        });
      }
    }
  }

  return {
    id,
    totalPalabras: total,
    fraseTruncada,
    palabrasFaltantesFinal,
    corteEnergiaFinal,
    energiaFinal: energia,
    pausasAnomalas,
  };
}

function planBSilabas(tokens, pausaPre, durVoz) {
  const tot = tokens.reduce((a, w) => a + contarSilabas(w), 0);
  let cur = pausaPre;
  return tokens.map((txt) => {
    const d = (durVoz * contarSilabas(txt)) / Math.max(1, tot);
    const r = { txt, t0: Number(cur.toFixed(3)), t1: Number((cur + Math.max(0.05, d)).toFixed(3)) };
    cur += d;
    return r;
  });
}

export function generarAnclasPalabras({ proyecto }) {
  if (!proyecto) throw new Error('Indica --proyecto=<id>');
  const rutas = resolverRutasProyecto(proyecto, RAIZ_REPO);
  const tiempos = JSON.parse(fs.readFileSync(path.join(rutas.carpetaSalida, 'audio_tiempos.json'), 'utf8').replace(/^\uFEFF/, ''));
  const guion = JSON.parse(fs.readFileSync(path.join(rutas.carpetaProyecto, 'guion.json'), 'utf8').replace(/^\uFEFF/, ''));
  const habiaPausas = quitarPausas(tiempos);
  const mapaGuion = new Map((guion.beats || []).map((b) => [b.id, b]));

  const idiomaRaw = String(guion.voz?.idioma || guion.idioma || 'es').trim().toLowerCase();
  const idiomaWhisper = idiomaRaw.startsWith('en') ? 'en' : idiomaRaw.startsWith('es') ? 'es' : idiomaRaw.slice(0, 2) || 'es';

  const pyCode = `
import sys, json
from faster_whisper import WhisperModel

elementos = json.load(open(sys.argv[1], encoding="utf-8"))
idioma = sys.argv[2] if len(sys.argv) > 2 else "es"

def cargar_cpu():
    return WhisperModel("small", device="cpu", compute_type="int8")

try:
    import ctranslate2
    hay_cuda = ctranslate2.get_cuda_device_count() > 0
except Exception:
    hay_cuda = False

modelo = None
en_cuda = False
if hay_cuda:
    try:
        modelo = WhisperModel("small", device="cuda", compute_type="float16")
        en_cuda = True
        sys.stderr.write("[anclas_palabras] faster_whisper cargado en GPU CUDA (float16).\\n")
    except Exception as err_cuda:
        sys.stderr.write(f"[anclas_palabras] Respaldo a CPU (int8) tras fallo al iniciar CUDA: {err_cuda}\\n")
        modelo = cargar_cpu()
        en_cuda = False
else:
    sys.stderr.write("[anclas_palabras] Sin GPU CUDA disponible; faster_whisper en CPU (int8).\\n")
    modelo = cargar_cpu()

def transcribir_beat(ruta_wav):
    global modelo, en_cuda
    try:
        segmentos, _ = modelo.transcribe(
            ruta_wav,
            language=idioma,
            word_timestamps=True,
            vad_filter=False,
            beam_size=5,
        )
        return list(segmentos)
    except Exception as err_tx:
        if not en_cuda:
            raise
        sys.stderr.write(f"[anclas_palabras] Respaldo a CPU (int8) tras fallo CUDA al transcribir: {err_tx}\\n")
        modelo = cargar_cpu()
        en_cuda = False
        segmentos, _ = modelo.transcribe(
            ruta_wav,
            language=idioma,
            word_timestamps=True,
            vad_filter=False,
            beam_size=5,
        )
        return list(segmentos)

salida = {}
for elemento in elementos:
    segmentos_beat = transcribir_beat(elemento["wav"])
    palabras = []
    for seg in segmentos_beat:
        if seg.words:
            for pal in seg.words:
                palabras.append({
                    "word": pal.word.strip(),
                    "start": round(float(pal.start), 4),
                    "end": round(float(pal.end), 4),
                })
    salida[elemento["id"]] = palabras
print(json.dumps(salida, ensure_ascii=False))
`;
  const carpetaCacheAudio = path.join(rutas.carpetaSalida, 'cache_audio');
  const rutaCacheWhisper = path.join(carpetaCacheAudio, 'hashes_whisper.json');
  let cacheWhisperPrevio = null;
  if (fs.existsSync(rutaCacheWhisper)) {
    try {
      cacheWhisperPrevio = JSON.parse(fs.readFileSync(rutaCacheWhisper, 'utf8').replace(/^\uFEFF/, ''));
    } catch {
      cacheWhisperPrevio = null;
    }
  }

  const items = (tiempos.beats || [])
    .filter((b) => b.archivoVoz)
    .map((b) => ({ id: b.id, wav: path.join(RAIZ_REPO, b.archivoVoz) }));
  const { reutilizados, pendientes, hashesPorBeat } = planificarTranscripcionWhisper(
    items,
    cacheWhisperPrevio,
    idiomaWhisper
  );
  const totalReutilizados = Object.keys(reutilizados).length;

  let whisperData = null;
  if (pendientes.length === 0) {
    whisperData = reutilizados;
    console.log(
      `[anclas_palabras] Caché Whisper al 100 % para "${proyecto}": ${totalReutilizados}/${items.length} beats reutilizados de caché (0 subprocesos Python).`
    );
  } else {
    const tmpLista = path.join(rutas.carpetaSalida, '_whisper_batch.json');
    fs.writeFileSync(tmpLista, JSON.stringify(pendientes), 'utf8');
    console.log(
      `[anclas_palabras] Alineando ${pendientes.length} beat(s) pendiente(s) de "${proyecto}" con faster_whisper (reutilizados=${totalReutilizados}, idioma=${idiomaWhisper})...`
    );
    const res = spawnSync(PYTHON, ['-c', pyCode, tmpLista, idiomaWhisper], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    });
    try { fs.unlinkSync(tmpLista); } catch (_) {}
    if (res.stderr) {
      for (const lineaErr of res.stderr.split(/\r?\n/)) {
        if (lineaErr.includes('[anclas_palabras]')) console.error(lineaErr.trim());
      }
    }
    let nuevos = null;
    if (res.status === 0) {
      const lineas = res.stdout.trim().split(/\r?\n/);
      try { nuevos = JSON.parse(lineas[lineas.length - 1]); } catch (_) { nuevos = null; }
    }
    if (nuevos && typeof nuevos === 'object') {
      whisperData = { ...reutilizados, ...nuevos };
      const beatsCache = {};
      for (const [idBeat, palabrasBeat] of Object.entries(reutilizados)) {
        if (hashesPorBeat[idBeat] && Array.isArray(palabrasBeat)) {
          beatsCache[idBeat] = { hashWav: hashesPorBeat[idBeat], words: palabrasBeat };
        }
      }
      for (const [idBeat, palabrasBeat] of Object.entries(nuevos)) {
        if (hashesPorBeat[idBeat] && Array.isArray(palabrasBeat)) {
          beatsCache[idBeat] = { hashWav: hashesPorBeat[idBeat], words: palabrasBeat };
        }
      }
      fs.mkdirSync(carpetaCacheAudio, { recursive: true });
      const rutaCacheTmp = `${rutaCacheWhisper}.${process.pid}.tmp`;
      fs.writeFileSync(
        rutaCacheTmp,
        `${JSON.stringify({ version: VERSION_CACHE_WHISPER, idioma: idiomaWhisper, beats: beatsCache }, null, 2)}\n`,
        'utf8'
      );
      fs.renameSync(rutaCacheTmp, rutaCacheWhisper);
    } else {
      // En Colab Whisper siempre se instala: si falla es un error, no un motivo para aproximar los tiempos en silencio.
      if (enColab()) {
        throw new Error(
          `[anclas_palabras] Whisper falló en Colab: ${(res.stderr || res.error?.message || '').trim().slice(-1500)}`
        );
      }
      console.warn('[anclas_palabras] faster_whisper no disponible, usando Plan B por sílabas en beats pendientes.');
      if (totalReutilizados > 0) {
        whisperData = { ...reutilizados };
      }
    }
  }

  const anclas = {};
  const diagnosticosBeats = [];
  for (const b of tiempos.beats || []) {
    const gb = mapaGuion.get(b.id) || {};
    const texto = String(b.texto || gb.texto || '').trim();
    const tokens = texto.split(/\s+/).filter(Boolean);
    const pausaPre = Number(b.pausaPreSeg ?? 0.08);
    const durVoz = Number(b.duracionVozSeg ?? Math.max(0.5, b.duracionSeg - 0.4));
    const duracion = Number(Number(b.duracionSeg).toFixed(4));
    const alineacion = whisperData && whisperData[b.id]?.length
      ? alinearConWhisperDetallado(tokens, whisperData[b.id], pausaPre, durVoz)
      : null;
    let palabras = alineacion ? alineacion.palabras : null;
    if (!palabras) palabras = planBSilabas(tokens, pausaPre, durVoz);

    const rutaWavBeat = b.archivoVoz ? path.join(RAIZ_REPO, b.archivoVoz) : null;
    diagnosticosBeats.push(
      diagnosticarVozBeat({
        id: b.id,
        tokensGuion: tokens,
        asign: alineacion ? alineacion.asign : null,
        pausaPre,
        rutaWav: rutaWavBeat,
      })
    );

    const sfxMapa = {};
    for (const s of gb.sfx || []) {
      const tSfx = typeof s.enSeg === 'number' ? Number(s.enSeg.toFixed(4)) : Number(((s.enProgreso ?? 0) * b.duracionSeg).toFixed(4));
      if (!sfxMapa[s.nombre]) sfxMapa[s.nombre] = [];
      sfxMapa[s.nombre].push(tSfx);
    }

    anclas[b.id] = {
      duracion,
      vozIni: palabras.length ? palabras[0].t0 : pausaPre,
      vozFin: palabras.length ? palabras[palabras.length - 1].t1 : Number((pausaPre + durVoz).toFixed(3)),
      titular: gb.titularSugerido || '',
      palabras: palabras.map((w) => ({ ...w, clave: null })),
      sfx: sfxMapa,
    };
  }

  // Las pausas que marcó el guion: silencio exacto en la voz y todos los tiempos rehechos.
  const pausas = aplicarPausas({ guion, tiempos, anclas, raiz: RAIZ_REPO, habia: habiaPausas });
  if (pausas.length || habiaPausas) {
    fs.writeFileSync(path.join(rutas.carpetaSalida, 'audio_tiempos.json'), `${JSON.stringify(tiempos, null, 2)}\n`, 'utf8');
    for (const p of pausas.filter((x) => x.deCorrido)) console.warn(`[pausas] ${p.id}, tras «${p.tras}»: la voz lo dijo de corrido y ahí no cabe una pausa sin partir la palabra. Cierra la frase con un punto o mueve la seña.`);
    console.log(`[pausas] ${pausas.filter((x) => !x.deCorrido).length} puestas en la voz: ${pausas.filter((x) => !x.deCorrido).map((p) => `${p.id} «${p.tras}» ${p.seg.toFixed(2)} s`).join(' · ')}`);
  }

  const beatsConCorte = diagnosticosBeats.filter((d) => d.fraseTruncada);
  const beatsConPausa = diagnosticosBeats.filter((d) => d.pausasAnomalas.length > 0);
  const beatsAfectados = [...new Set([...beatsConCorte.map((d) => d.id), ...beatsConPausa.map((d) => d.id)])];
  const comandoSugerido = beatsAfectados.length
    ? `npm run audio -- --proyecto=${proyecto} --forzar-beats=${beatsAfectados.join(',')} --desfase-semilla=1`
    : null;
  const diagnosticoVoz = {
    version: 'diagnostico_voz/1',
    proyecto,
    generadoEn: new Date().toISOString(),
    resumen: {
      totalBeats: diagnosticosBeats.length,
      beatsConCorte: beatsConCorte.length,
      beatsConPausaAnomala: beatsConPausa.length,
      beatsAfectados,
    },
    comandoSugerido,
    whisperDisponible: Boolean(whisperData),
    beats: diagnosticosBeats,
  };
  const rutaDiag = path.join(rutas.carpetaSalida, 'diagnostico_voz.json');
  fs.writeFileSync(rutaDiag, `${JSON.stringify(diagnosticoVoz, null, 2)}\n`, 'utf8');

  const dirUtileria = path.join(rutas.carpetaProyecto, 'utileria');
  fs.mkdirSync(dirUtileria, { recursive: true });
  const rutaOut = path.join(dirUtileria, 'anclasPalabras.js');
  fs.writeFileSync(rutaOut, `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs\nexport const ANCLAS = ${JSON.stringify(anclas, null, 2)};\n`, 'utf8');
  sincronizarEstadoPlanSilencioso(proyecto);
  console.log(`[anclas_palabras] Escrito: ${rutaOut} (${Object.keys(anclas).length} beats)`);
  if (beatsAfectados.length === 0) {
    console.log(`[guardian_voz] OK: 0 cortes y 0 pausas internas anómalas (${diagnosticosBeats.length} beats) -> ${rutaDiag}`);
  } else {
    console.warn(`[guardian_voz] Hallazgos en ${beatsAfectados.length} beat(s): cortes=${beatsConCorte.length}, pausas_anomalas=${beatsConPausa.length} -> ${rutaDiag}`);
    for (const d of diagnosticosBeats) {
      if (d.fraseTruncada) {
        const mot = [];
        if (d.palabrasFaltantesFinal.length) mot.push(`faltan al final: ${d.palabrasFaltantesFinal.join(' ')}`);
        if (d.corteEnergiaFinal) mot.push(`corte abrupto (rmsFinal=${d.energiaFinal?.rmsFinal40ms}, ratio=${d.energiaFinal?.ratioFinal})`);
        console.warn(`  ⚠ [frase_truncada] ${d.id}: ${mot.join(' · ')}`);
      }
      for (const p of d.pausasAnomalas) {
        console.warn(`  ⚠ [pausa_interna_anomala] ${d.id}: "${p.desde}" -> "${p.hasta}" (${p.duracionSeg} s @ ${p.enSeg} s)`);
      }
    }
    console.warn(`  Sugerido: ${comandoSugerido}`);
  }
  return rutaOut;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  // Whisper transcribe en GPU CUDA si está disponible (Colab T4) con respaldo limpio a CPU.
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { paquetes: ['faster-whisper==1.2.1', 'av==18.1.0', 'ctranslate2==4.8.5'] });
  const { proyecto } = parsearArgs(process.argv.slice(2));
  generarAnclasPalabras({ proyecto });
  // Con pausas nuevas la mezcla provisional ya no cuadra: se rehace aquí mismo.
  const { carpetaSalida } = resolverRutasProyecto(proyecto, RAIZ_REPO), tiempos = JSON.parse(fs.readFileSync(path.join(carpetaSalida, 'audio_tiempos.json'), 'utf8'));
  if (tiempos.beats.some((b) => b.sinPausas)) {
    const r = spawnSync(process.execPath, [path.join(RAIZ_REPO, 'scripts', 'mezcla_pro.mjs'), `--proyecto=${proyecto}`, `--salida=${path.join(carpetaSalida, 'mezcla.wav')}`], { cwd: RAIZ_REPO, stdio: 'inherit' });
    if (r.status !== 0) process.exit(1);
  }
}
