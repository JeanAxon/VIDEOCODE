// Genera utileria/anclasPalabras.js con tiempos exactos por palabra (faster_whisper + alineación al guion)
// y tiempos reales de SFX (desde guion.json + salida/dinero_banco_fallecido/audio_tiempos.json).
// Plan B automático: ffmpeg silencedetect + reparto proporcional por sílabas.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR_AUDIO = path.dirname(fileURLToPath(import.meta.url));
const DIR_PROY = path.resolve(DIR_AUDIO, '..');
const RAIZ = path.resolve(DIR_PROY, '..', '..');
const SALIDA = path.join(RAIZ, 'salida', 'dinero_banco_fallecido');
const RUTA_TIEMPOS = path.join(SALIDA, 'audio_tiempos.json');
const RUTA_GUION = path.join(DIR_PROY, 'guion.json');
const RUTA_SALIDA = path.join(DIR_PROY, 'utileria', 'anclasPalabras.js');
const PYTHON = process.env.VIDEOCODE_PYTHON_TTS || path.join(RAIZ, '.venv_qwen3', 'Scripts', 'python.exe');

// Diccionario de palabras clave semánticas por beat (dinero | estado | peligro | familia | bomba)
const CLAVES_SEMANTICAS = {
  dinero: ['dinero', 'plata', 'dolares', 'saldo', 'saldos', 'cobra', 'cobran', 'cobrar', 'doce', 'mil', 'quinientos', 'beneficiarios', 'beneficiario', 'pod', 'carta', 'certificado', 'lista', 'utilidades', 'retiro', 'cuarto', 'sueldo', 'basico', 'comparte'],
  estado: ['estado', 'tesoro', 'nacional', 'notario', 'posesion', 'efectiva', 'anos', 'cinco', 'diez', 'paciencia', 'condusef', 'alguien', 'mas', 'latinoamerica', 'registro', 'civil'],
  peligro: ['no', 'error', 'bloquea', 'congelado', 'fallece', 'fallecimiento', 'deudas', 'primero', 'prohibe', 'limite', 'clave', 'miedo', 'nadie', 'pesima', 'conflictos', 'faltantes', 'basta'],
  familia: ['familia', 'carlos', 'herencia', 'hijo', 'conyuge', 'hermano', 'heredero', 'herederos', 'todos', 'acuerdo', 'regalo', 'tu', 'banco'],
};

const BOMBA_POR_BEAT = {
  beat_01: ['cobra'],
  beat_02: ['alguien', 'mas'],
  beat_03: ['doce', 'mil'],
  beat_04: ['clave'],
  beat_05: ['bloquea'],
  beat_06: ['herencia'],
  beat_07: ['heredero'],
  beat_08: ['carta'],
  beat_09: ['posesion', 'efectiva'],
  beat_10: ['limite'],
  beat_11: ['primero'],
  beat_12: ['queda'],
  beat_13: ['prohibe'],
  beat_14: ['anos'],
  beat_15: ['diez'],
  beat_16: ['estado'],
  beat_17: ['primero'],
  beat_18: ['segundo'],
  beat_19: ['tercero'],
  beat_20: ['cuarto'],
  beat_21: ['paciencia'],
  beat_22: ['beneficiarios'],
  beat_23: ['sin', 'juicio'],
  beat_24: ['pod'],
  beat_25: ['banco'],
  beat_26: ['lista'],
  beat_27: ['comparte'],
};

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

function contarSilabas(palabra) {
  const n = norm(palabra);
  if (!n) return 1;
  if (/^\d+$/.test(n)) return Math.max(2, n.length);
  const grupos = n.match(/[aeiouy]+/g);
  return Math.max(1, grupos ? grupos.length : 1);
}

function clasificarPalabra(beatId, txt) {
  const n = norm(txt);
  if (!n) return null;
  const bombas = BOMBA_POR_BEAT[beatId] || [];
  if (bombas.includes(n)) return 'bomba';
  for (const [tipo, lista] of Object.entries(CLAVES_SEMANTICAS)) {
    if (lista.includes(n)) return tipo;
  }
  return null;
}

function distanciaEdicion(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + c);
    }
  }
  return dp[m][n];
}

/** Alinea tokens del guion contra palabras detectadas por faster_whisper con DP monótono. */
function alinearConWhisper(tokensGuion, palabrasWhisper, pausaPre, duracionVoz) {
  const G = tokensGuion.length;
  const W = palabrasWhisper.length;
  if (W === 0) return null;

  // Matriz de similitud para emparejar cada palabra del guion con la mejor de Whisper en orden
  const INF = 1e9;
  const dp = Array.from({ length: G + 1 }, () => new Float64Array(W + 1).fill(INF));
  const bt = Array.from({ length: G + 1 }, () => new Int8Array(W + 1));
  dp[0][0] = 0;
  for (let i = 1; i <= G; i += 1) {
    dp[i][0] = i * 1.4;
    bt[i][0] = 1; // saltar guion
  }
  for (let j = 1; j <= W; j += 1) {
    dp[0][j] = j * 1.1;
    bt[0][j] = 2; // saltar whisper
  }
  for (let i = 1; i <= G; i += 1) {
    const ng = norm(tokensGuion[i - 1]);
    for (let j = 1; j <= W; j += 1) {
      const nw = norm(palabrasWhisper[j - 1].word);
      const maxLen = Math.max(1, ng.length, nw.length);
      const costoSub = ng === nw ? 0 : (distanciaEdicion(ng, nw) / maxLen) * 1.8;
      let mejor = dp[i - 1][j - 1] + costoSub;
      let dir = 0;
      if (dp[i - 1][j] + 1.35 < mejor) {
        mejor = dp[i - 1][j] + 1.35;
        dir = 1;
      }
      if (dp[i][j - 1] + 1.05 < mejor) {
        mejor = dp[i][j - 1] + 1.05;
        dir = 2;
      }
      dp[i][j] = mejor;
      bt[i][j] = dir;
    }
  }

  const asign = new Array(G).fill(null);
  let i = G;
  let j = W;
  while (i > 0 || j > 0) {
    const dir = bt[i][j];
    if (dir === 0 && i > 0 && j > 0) {
      asign[i - 1] = palabrasWhisper[j - 1];
      i -= 1;
      j -= 1;
    } else if (dir === 1 && i > 0) {
      i -= 1;
    } else if (j > 0) {
      j -= 1;
    } else {
      break;
    }
  }

  // Rellenar huecos sin asignar por interpolación proporcional a sílabas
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

  // Garantizar estricta monotonía y límites válidos
  for (let k = 0; k < G; k += 1) {
    if (k > 0 && salida[k].t0 < salida[k - 1].t1) {
      const mid = (salida[k - 1].t1 + salida[k].t0) * 0.5;
      salida[k - 1].t1 = Math.max(salida[k - 1].t0 + 0.03, mid);
      salida[k].t0 = salida[k - 1].t1;
    }
    if (salida[k].t1 <= salida[k].t0 + 0.03) {
      salida[k].t1 = Math.min(finMax, salida[k].t0 + 0.05);
    }
    salida[k].t0 = Number(salida[k].t0.toFixed(3));
    salida[k].t1 = Number(salida[k].t1.toFixed(3));
  }
  return salida;
}

/** Plan B: reparto por sílabas si Whisper falla en algún beat. */
function planBSilabas(tokensGuion, pausaPre, duracionVoz) {
  const totalSil = tokensGuion.reduce((acc, w) => acc + contarSilabas(w), 0);
  let cur = pausaPre;
  return tokensGuion.map((txt) => {
    const d = (duracionVoz * contarSilabas(txt)) / Math.max(1, totalSil);
    const t0 = Number(cur.toFixed(3));
    const t1 = Number((cur + Math.max(0.05, d)).toFixed(3));
    cur += d;
    return { txt, t0, t1 };
  });
}

function transcribirBatchWhisper(beats) {
  const pyCode = `
import sys, json
from faster_whisper import WhisperModel
items = json.load(open(sys.argv[1], encoding='utf-8'))
model = WhisperModel("small", device="cpu", compute_type="int8")
out = {}
for it in items:
    segs, _ = model.transcribe(it["wav"], language="es", word_timestamps=True, vad_filter=False, beam_size=5)
    words = []
    for s in segs:
        if s.words:
            for w in s.words:
                words.append({"word": w.word.strip(), "start": round(float(w.start), 4), "end": round(float(w.end), 4)})
    out[it["id"]] = words
print(json.dumps(out, ensure_ascii=False))
`;
  const tmpLista = path.join(SALIDA, '_whisper_batch.json');
  const items = beats.map((b) => ({
    id: b.id,
    wav: path.join(RAIZ, b.archivoVoz),
  }));
  fs.writeFileSync(tmpLista, JSON.stringify(items, null, 2), 'utf8');
  console.log(`[anclas] Transcribiendo ${items.length} beats con faster_whisper (small, es)...`);
  const res = spawnSync(PYTHON, ['-c', pyCode, tmpLista], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  try { fs.unlinkSync(tmpLista); } catch (_) {}
  if (res.status !== 0) {
    console.warn('[anclas] faster_whisper falló, usando Plan B por sílabas:', res.stderr.slice(0, 400));
    return null;
  }
  const lineas = res.stdout.trim().split(/\r?\n/);
  return JSON.parse(lineas[lineas.length - 1]);
}

const tiempos = JSON.parse(fs.readFileSync(RUTA_TIEMPOS, 'utf8'));
const guion = JSON.parse(fs.readFileSync(RUTA_GUION, 'utf8'));
const mapaGuion = new Map((guion.beats || []).map((b) => [b.id, b]));

const whisperData = transcribirBatchWhisper(tiempos.beats);

const anclas = {};
const filasTabla = [];

for (const b of tiempos.beats) {
  const gb = mapaGuion.get(b.id) || {};
  const texto = String(b.texto || gb.texto || '').trim();
  const tokens = texto.split(/\s+/).filter(Boolean);
  const pausaPre = Number(b.pausaPreSeg ?? 0.08);
  const durVoz = Number(b.duracionVozSeg ?? Math.max(0.5, b.duracionSeg - 0.4));
  const duracion = Number(Number(b.duracionSeg).toFixed(4));

  let palabras = null;
  let metodo = 'silabas';
  if (whisperData && Array.isArray(whisperData[b.id]) && whisperData[b.id].length > 0) {
    palabras = alinearConWhisper(tokens, whisperData[b.id], pausaPre, durVoz);
    metodo = 'whisper';
  }
  if (!palabras) {
    palabras = planBSilabas(tokens, pausaPre, durVoz);
  }

  // Anotar clave semántica y asegurar última palabra acotada
  const palabrasFinal = palabras.map((w) => ({
    txt: w.txt,
    t0: w.t0,
    t1: w.t1,
    clave: clasificarPalabra(b.id, w.txt),
  }));

  // Mapear SFX del beat desde guion.json (tiempos locales en segundos)
  const sfxMapa = {};
  for (const s of gb.sfx || []) {
    const tSfx =
      typeof s.enSeg === 'number'
        ? Number(s.enSeg.toFixed(4))
        : Number(((s.enProgreso ?? 0) * b.duracionSeg).toFixed(4));
    if (!sfxMapa[s.nombre]) sfxMapa[s.nombre] = [];
    sfxMapa[s.nombre].push(tSfx);
  }

  const vozIni = palabrasFinal.length ? palabrasFinal[0].t0 : pausaPre;
  const vozFin = palabrasFinal.length ? palabrasFinal[palabrasFinal.length - 1].t1 : Number((pausaPre + durVoz).toFixed(3));

  // Localizar instante tb de la palabra bomba
  const bombasClave = BOMBA_POR_BEAT[b.id] || [];
  let tBomba = Number((duracion * 0.45).toFixed(3));
  if (bombasClave.length > 0) {
    const encontrada = palabrasFinal.find((w) => norm(w.txt) === bombasClave[0]);
    if (encontrada) tBomba = encontrada.t0;
  }

  anclas[b.id] = {
    duracion,
    vozIni,
    vozFin,
    tBomba,
    titular: gb.titularSugerido || '',
    palabras: palabrasFinal,
    sfx: sfxMapa,
  };

  filasTabla.push({
    beat: b.id,
    metodo,
    dur: duracion.toFixed(2),
    palabras: palabrasFinal.length,
    vozIni: vozIni.toFixed(2),
    vozFin: vozFin.toFixed(2),
    tBomba: tBomba.toFixed(2),
  });
}

const codigo = `// ARCHIVO AUTOGENERADO por audio/generar_anclas_palabras.mjs — NO editar a mano.
// Tiempos exactos por palabra (segundos dentro de cada beat) y tiempos de SFX.
export const ANCLAS = ${JSON.stringify(anclas, null, 2)};
`;

fs.writeFileSync(RUTA_SALIDA, codigo, 'utf8');
console.log(`[anclas] Escrito: ${RUTA_SALIDA}`);
console.table(filasTabla);
