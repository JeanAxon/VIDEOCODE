// Genera proyectos/<id>/utileria/anclasPalabras.js con tiempos exactos por palabra (faster_whisper + alineación al guion)
// y tiempos reales de SFX para cualquier proyecto de VIDEOCODE.
// Uso: node scripts/generar_anclas_palabras.mjs --proyecto=<id>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolverRutasProyecto, RAIZ_REPO } from './nucleo_proyectos.mjs';
import { sincronizarEstadoPlanSilencioso } from './estado_plan.mjs';
import { resolverPythonTts } from './util_python.mjs';

const PYTHON = resolverPythonTts();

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

function alinearConWhisper(tokensGuion, palabrasWhisper, pausaPre, duracionVoz) {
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
  return salida;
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
  const mapaGuion = new Map((guion.beats || []).map((b) => [b.id, b]));

  const idiomaRaw = String(guion.voz?.idioma || guion.idioma || 'es').trim().toLowerCase();
  const idiomaWhisper = idiomaRaw.startsWith('en') ? 'en' : idiomaRaw.startsWith('es') ? 'es' : idiomaRaw.slice(0, 2) || 'es';

  const pyCode = `
import sys, json
from faster_whisper import WhisperModel
items = json.load(open(sys.argv[1], encoding='utf-8'))
lang = sys.argv[2] if len(sys.argv) > 2 else "es"
model = WhisperModel("small", device="cpu", compute_type="int8")
out = {}
for it in items:
    segs, _ = model.transcribe(it["wav"], language=lang, word_timestamps=True, vad_filter=False, beam_size=5)
    words = []
    for s in segs:
        if s.words:
            for w in s.words:
                words.append({"word": w.word.strip(), "start": round(float(w.start), 4), "end": round(float(w.end), 4)})
    out[it["id"]] = words
print(json.dumps(out, ensure_ascii=False))
`;
  const tmpLista = path.join(rutas.carpetaSalida, '_whisper_batch.json');
  const items = (tiempos.beats || []).filter((b) => b.archivoVoz).map((b) => ({ id: b.id, wav: path.join(RAIZ_REPO, b.archivoVoz) }));
  fs.writeFileSync(tmpLista, JSON.stringify(items), 'utf8');
  console.log(`[anclas_palabras] Alineando ${items.length} beats de "${proyecto}" con faster_whisper (idioma=${idiomaWhisper})...`);
  const res = spawnSync(PYTHON, ['-c', pyCode, tmpLista, idiomaWhisper], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  try { fs.unlinkSync(tmpLista); } catch (_) {}
  let whisperData = null;
  if (res.status === 0) {
    const lineas = res.stdout.trim().split(/\r?\n/);
    try { whisperData = JSON.parse(lineas[lineas.length - 1]); } catch (_) {}
  } else {
    console.warn('[anclas_palabras] faster_whisper no disponible, usando Plan B por sílabas.');
  }

  const anclas = {};
  for (const b of tiempos.beats || []) {
    const gb = mapaGuion.get(b.id) || {};
    const texto = String(b.texto || gb.texto || '').trim();
    const tokens = texto.split(/\s+/).filter(Boolean);
    const pausaPre = Number(b.pausaPreSeg ?? 0.08);
    const durVoz = Number(b.duracionVozSeg ?? Math.max(0.5, b.duracionSeg - 0.4));
    const duracion = Number(Number(b.duracionSeg).toFixed(4));
    let palabras = whisperData && whisperData[b.id]?.length ? alinearConWhisper(tokens, whisperData[b.id], pausaPre, durVoz) : null;
    if (!palabras) palabras = planBSilabas(tokens, pausaPre, durVoz);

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

  const dirUtileria = path.join(rutas.carpetaProyecto, 'utileria');
  fs.mkdirSync(dirUtileria, { recursive: true });
  const rutaOut = path.join(dirUtileria, 'anclasPalabras.js');
  fs.writeFileSync(rutaOut, `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs\nexport const ANCLAS = ${JSON.stringify(anclas, null, 2)};\n`, 'utf8');
  sincronizarEstadoPlanSilencioso(proyecto);
  console.log(`[anclas_palabras] Escrito: ${rutaOut} (${Object.keys(anclas).length} beats)`);
  return rutaOut;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { proyecto } = parsearArgs(process.argv.slice(2));
  generarAnclasPalabras({ proyecto });
}
