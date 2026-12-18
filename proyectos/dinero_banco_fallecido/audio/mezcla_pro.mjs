// Mezclador profesional Float32 48 kHz estéreo para dinero_banco_fallecido (§6.1–§6.11).
// Cadena de voz (sin regenerar caché) + música con ducking calculado + buses SFX con capas,
// variación determinista, paneo, cola de reverb Schroeder y masterización -14 LUFS / <= -1.5 dBTP.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const DIR_AUDIO = path.dirname(fileURLToPath(import.meta.url));
const DIR_PROY = path.resolve(DIR_AUDIO, '..');
const RAIZ = path.resolve(DIR_PROY, '..', '..');
const SALIDA = path.join(RAIZ, 'salida', 'dinero_banco_fallecido');
const DIR_TMP = path.join(DIR_AUDIO, 'tmp');
const DIR_SFX_LOCAL = path.join(DIR_AUDIO, 'sfx');
const DIR_SFX_LIB = path.join(RAIZ, 'libreria', 'audio', 'sfx');
const SR = 48000;

fs.mkdirSync(DIR_TMP, { recursive: true });

function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function dbAGanancia(db) {
  return Math.pow(10, db / 20);
}
function lim(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v));
}

function ejecutarFfmpeg(args) {
  const res = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  if (res.status !== 0) {
    throw new Error(`ffmpeg fallo: ${res.stderr.slice(-500)}`);
  }
  return res.stderr;
}

/** Lee cualquier WAV vía ffmpeg como PCM Float32 estéreo 48 kHz. */
function leerAudioFloat32(ruta, filtroExtra = null) {
  const args = ['-i', ruta];
  if (filtroExtra) args.push('-af', filtroExtra);
  args.push('-ar', String(SR), '-ac', '2', '-f', 'f32le', 'pipe:1');
  const res = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], {
    maxBuffer: 256 * 1024 * 1024,
  });
  if (res.status !== 0) {
    throw new Error(`No se pudo decodificar ${ruta}: ${res.stderr?.toString('utf8')}`);
  }
  const buf = res.stdout;
  const f32 = new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 4));
  const n = Math.floor(f32.length / 2);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    L[i] = f32[i * 2];
    R[i] = f32[i * 2 + 1];
  }
  return { L, R, n };
}

/** Cadena de voz profesional en 2 pasadas con loudnorm lineal a -16 LUFS (§6.3). */
function procesarVozBeat(rutaWav) {
  const cadenaBase = [
    'highpass=f=80:poles=2',
    'equalizer=f=250:t=q:w=1.0:g=-2.0',
    'equalizer=f=500:t=q:w=1.2:g=-1.0',
    'equalizer=f=3200:t=q:w=1.4:g=2.0',
    'equalizer=f=9000:t=h:w=2000:g=1.0',
    'deesser=i=0.35:m=0.5:f=0.5:s=o',
    'acompressor=threshold=-20dB:ratio=1.8:attack=10:release=120:knee=4:makeup=2',
  ].join(',');

  // Pasada 1: medir con loudnorm
  const err1 = ejecutarFfmpeg([
    '-i', rutaWav,
    '-af', `${cadenaBase},loudnorm=I=-16:TP=-2:LRA=9:print_format=json`,
    '-f', 'null', '-',
  ]);
  const match = err1.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
  let filtroFinal = `${cadenaBase},loudnorm=I=-16:TP=-2:LRA=9`;
  if (match) {
    try {
      const m = JSON.parse(match[0]);
      if (Number.isFinite(Number(m.input_i)) && Number(m.input_i) > -60) {
        filtroFinal = `${cadenaBase},loudnorm=I=-16:TP=-2:LRA=9:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
      }
    } catch (_) {}
  }

  const audio = leerAudioFloat32(rutaWav, filtroFinal);
  // Fundidos de 4 ms en los extremos
  const fade = Math.min(audio.n, Math.round(SR * 0.004));
  for (let i = 0; i < fade; i += 1) {
    const g = i / fade;
    audio.L[i] *= g;
    audio.R[i] *= g;
    audio.L[audio.n - 1 - i] *= g;
    audio.R[audio.n - 1 - i] *= g;
  }
  return audio;
}

/** Remuestreo lineal determinista para variación de tono en semitonos (±3 st). */
function variarTono(audio, semitonos) {
  if (!semitonos || Math.abs(semitonos) < 0.05) return audio;
  const ratio = Math.pow(2, lim(semitonos, -3, 3) / 12);
  const nOut = Math.max(16, Math.round(audio.n / ratio));
  const L = new Float32Array(nOut);
  const R = new Float32Array(nOut);
  for (let i = 0; i < nOut; i += 1) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const frac = pos - i0;
    const i1 = Math.min(audio.n - 1, i0 + 1);
    L[i] = audio.L[i0] * (1 - frac) + audio.L[i1] * frac;
    R[i] = audio.R[i0] * (1 - frac) + audio.R[i1] * frac;
  }
  return { L, R, n: nOut };
}

/** Cola de reverb Schroeder determinista para el bus IMPACTO (§6.8). */
function aplicarReverbSchroeder(L, R, nivelRetornoDb = -18) {
  const n = L.length;
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i += 1) mono[i] = (L[i] + R[i]) * 0.5;

  const combMs = [29.7, 37.1, 41.1, 43.7];
  const wet = new Float32Array(n);
  for (const ms of combMs) {
    const d = Math.round((ms / 1000) * SR);
    const buf = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      buf[i] = mono[i] + (i >= d ? buf[i - d] * 0.72 : 0);
      wet[i] += buf[i] * 0.25;
    }
  }
  // Pre-delay 12 ms + retorno -18 dB + suavizado pasa-bajo simple
  const pre = Math.round(0.012 * SR);
  const gRet = dbAGanancia(nivelRetornoDb);
  let lp = 0;
  for (let i = 0; i < n; i += 1) {
    const src = i >= pre ? wet[i - pre] : 0;
    lp = lp * 0.68 + src * 0.32;
    L[i] += lp * gRet;
    R[i] += lp * gRet * 0.96;
  }
}

/** Escribe WAV 16 bit estéreo 48 kHz con dither TPDF determinista. */
function escribirWavFinal(ruta, L, R) {
  const n = L.length;
  const bytesDatos = n * 4;
  const buf = Buffer.alloc(44 + bytesDatos);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + bytesDatos, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(bytesDatos, 40);
  for (let i = 0; i < n; i += 1) {
    const dith = (hash01(i * 1.13) - hash01(i * 2.71 + 9)) / 32768;
    const vl = lim(L[i] + dith, -0.9999, 0.9999);
    const vr = lim(R[i] + dith, -0.9999, 0.9999);
    buf.writeInt16LE(Math.round(vl * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(vr * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(ruta, buf);
}

function medirEbur128(ruta) {
  const err = ejecutarFfmpeg(['-i', ruta, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const num = (re) => {
    const m = err.match(re);
    return m ? Number(m[1]) : null;
  };
  return {
    lufs: num(/Integrated loudness:\s*\r?\n\s*I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/),
    lra: num(/Loudness range:\s*\r?\n\s*LRA:\s*(-?\d+(?:\.\d+)?)\s*LU/),
    truePeak: num(/True peak:\s*\r?\n\s*Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/),
  };
}

// ---------------------------------------------------------------- Ejecución principal
const tiempos = JSON.parse(fs.readFileSync(path.join(SALIDA, 'audio_tiempos.json'), 'utf8'));
const guion = JSON.parse(fs.readFileSync(path.join(DIR_PROY, 'guion.json'), 'utf8'));
const mapaGuion = new Map((guion.beats || []).map((b) => [b.id, b]));
const durTotal = Number(tiempos.duracionTotalSeg);
const totalMuestras = Math.ceil(durTotal * SR);

const busVozL = new Float32Array(totalMuestras);
const busVozR = new Float32Array(totalMuestras);
const busMusL = new Float32Array(totalMuestras);
const busMusR = new Float32Array(totalMuestras);
const busImpL = new Float32Array(totalMuestras);
const busImpR = new Float32Array(totalMuestras);
const busUiL = new Float32Array(totalMuestras);
const busUiR = new Float32Array(totalMuestras);
const busMovL = new Float32Array(totalMuestras);
const busMovR = new Float32Array(totalMuestras);

// 1. Procesar voz de los 27 beats
console.log('[mezcla_pro] Procesando cadena de voz de 27 beats...');
const intervalosVoz = [];
const infoBeats = [];

for (const b of tiempos.beats) {
  const wavRuta = path.join(RAIZ, b.archivoVoz);
  const voz = procesarVozBeat(wavRuta);
  const iInicio = Math.round((b.inicioSeg + (b.pausaPreSeg ?? 0.08)) * SR);
  for (let i = 0; i < voz.n && iInicio + i < totalMuestras; i += 1) {
    busVozL[iInicio + i] += voz.L[i];
    busVozR[iInicio + i] += voz.R[i];
  }
  const a = ANCLAS[b.id];
  const vIniAbs = b.inicioSeg + (a ? a.vozIni : 0.08);
  const vFinAbs = b.inicioSeg + (a ? a.vozFin : b.duracionSeg - 0.32);
  intervalosVoz.push({ id: b.id, ini: vIniAbs, fin: vFinAbs, tBomba: b.inicioSeg + (a ? a.tBomba : b.duracionSeg * 0.45) });
  infoBeats.push({ id: b.id, inicioSeg: b.inicioSeg, duracionSeg: b.duracionSeg, sfxCount: (mapaGuion.get(b.id)?.sfx || []).length });
}

// 2. Música con loop crossfade 1.0 s + ducking calculado (§6.4)
console.log('[mezcla_pro] Construyendo cama musical con ducking calculado...');
const rutaMusica = path.join(RAIZ, tiempos.musica?.archivo || 'libreria/audio/musica/fondo_adictivo_v1.wav');
const musRaw = leerAudioFloat32(rutaMusica);
const xfade = Math.min(Math.floor(musRaw.n * 0.2), Math.round(1.0 * SR));
const pasoLoop = Math.max(SR, musRaw.n - xfade);
const baseMusGain = dbAGanancia(-14.5); // base controlada para garantizar margen voz >= 14 dB

// Llenar loop con crossfade potencia igual
for (let pos = 0; pos < totalMuestras; pos += pasoLoop) {
  for (let i = 0; i < musRaw.n && pos + i < totalMuestras; i += 1) {
    let g = 1;
    if (pos > 0 && i < xfade) g = Math.sin((i / xfade) * (Math.PI / 2));
    if (pos + musRaw.n < totalMuestras && i >= musRaw.n - xfade) {
      g = Math.cos(((i - (musRaw.n - xfade)) / xfade) * (Math.PI / 2));
    }
    busMusL[pos + i] += musRaw.L[i] * g * baseMusGain;
    busMusR[pos + i] += musRaw.R[i] * g * baseMusGain;
  }
}

// Envolvente de ducking por bloques de 10 ms (suave y exacto)
const pasoEnv = Math.round(SR * 0.01);
const envMus = new Float32Array(Math.ceil(totalMuestras / pasoEnv));
const DUELO_IDS = new Set(['beat_03', 'beat_04', 'beat_06']);

for (let b = 0; b < envMus.length; b += 1) {
  const t = (b * pasoEnv) / SR;
  let db = 0;
  // Verificar si estamos en voz activa o pausa
  let enVoz = false;
  let esDuelo = false;
  let cercaBomba = false;
  for (const iv of intervalosVoz) {
    if (t >= iv.ini - 0.12 && t <= iv.fin + 0.25) {
      enVoz = true;
      if (DUELO_IDS.has(iv.id)) esDuelo = true;
    }
    if (t >= iv.tBomba - 0.32 && t <= iv.tBomba - 0.02) {
      cercaBomba = true;
    }
  }
  if (enVoz) db -= 8.5;
  else db += 1.5; // respira en pausas entre frases
  if (esDuelo) db -= 3.0;
  if (cercaBomba) db -= 2.5; // efecto succión antes del golpe de bomba
  // Fade in 0.4 s y fade out 1.2 s
  let fade = 1;
  if (t < 0.4) fade = t / 0.4;
  if (t > durTotal - 1.2) fade = Math.max(0, (durTotal - t) / 1.2);
  envMus[b] = dbAGanancia(db) * fade;
}

// Suavizado exponencial de la envolvente de música
let envSm = envMus[0];
for (let i = 0; i < totalMuestras; i += 1) {
  const target = envMus[Math.min(envMus.length - 1, Math.floor(i / pasoEnv))];
  const coef = target < envSm ? 0.0006 : 0.00018;
  envSm += (target - envSm) * coef;
  busMusL[i] *= envSm;
  busMusR[i] *= envSm;
}

// 3. Mezcla de SFX por buses con variación, capas y paneo (§6.5–§6.8)
console.log('[mezcla_pro] Mezclando SFX por buses (IMPACTO, UI, MOVIMIENTO)...');
const cacheSfx = new Map();
function cargarSfx(nombre) {
  if (cacheSfx.has(nombre)) return cacheSfx.get(nombre);
  const pLocal = path.join(DIR_SFX_LOCAL, `${nombre}.wav`);
  const pLib = path.join(DIR_SFX_LIB, `${nombre}.wav`);
  const ruta = fs.existsSync(pLocal) ? pLocal : fs.existsSync(pLib) ? pLib : null;
  if (!ruta) {
    console.warn(`[mezcla_pro] SFX no encontrado: ${nombre}`);
    cacheSfx.set(nombre, null);
    return null;
  }
  const aud = leerAudioFloat32(ruta);
  cacheSfx.set(nombre, aud);
  return aud;
}

const TONOS_ROT = [0, 1.5, -1.5, 3, -3];
const contadorPorNombre = new Map();
let totalEventosMezclados = 0;

function mezclarEvento(nombre, tAbs, volDb, clase, { pan = 0, tonoSt = null, gananciaDb = 0, barridoPan = null } = {}) {
  const raw = cargarSfx(nombre);
  if (!raw) return;
  const k = contadorPorNombre.get(nombre) || 0;
  contadorPorNombre.set(nombre, k + 1);

  const st = tonoSt !== null ? tonoSt : TONOS_ROT[k % TONOS_ROT.length];
  const aud = variarTono(raw, st);
  const varDb = (hash01(k * 13 + 7) - 0.5) * 2.0; // ±1 dB determinista
  const desfaseSeg = ((hash01(k * 29 + 3) - 0.5) * 12) / 1000; // ±6 ms

  // Ducking -4 dB en ui/letra/movimiento durante voz activa
  let duckDb = 0;
  if (clase === 'ui' || clase === 'letra' || clase === 'movimiento') {
    for (const iv of intervalosVoz) {
      if (tAbs >= iv.ini && tAbs <= iv.fin) {
        duckDb = -4.0;
        break;
      }
    }
  }

  const gain = dbAGanancia(volDb + gananciaDb + varDb + duckDb - 4.5);
  const i0 = Math.max(0, Math.round((tAbs + desfaseSeg) * SR));

  let dstL = busUiL, dstR = busUiR;
  if (clase === 'impacto' || clase === 'metal' || clase === 'sello' || clase === 'bomba') {
    dstL = busImpL; dstR = busImpR;
  } else if (clase === 'movimiento' || clase === 'trans') {
    dstL = busMovL; dstR = busMovR;
  }

  for (let i = 0; i < aud.n && i0 + i < totalMuestras; i += 1) {
    let p = pan;
    if (barridoPan) {
      const u = i / Math.max(1, aud.n - 1);
      const e = -(Math.cos(Math.PI * u) - 1) / 2;
      p = barridoPan[0] + (barridoPan[1] - barridoPan[0]) * e;
    }
    const ang = ((lim(p, -1, 1) + 1) * Math.PI) / 4;
    const gL = Math.cos(ang) * 1.414 * gain;
    const gR = Math.sin(ang) * 1.414 * gain;
    dstL[i0 + i] += aud.L[i] * gL;
    dstR[i0 + i] += aud.R[i] * gR;
  }
  totalEventosMezclados += 1;
}

for (const b of tiempos.beats) {
  const gb = mapaGuion.get(b.id);
  if (!gb || !Array.isArray(gb.sfx)) continue;
  for (const s of gb.sfx) {
    const tLocal = typeof s.enSeg === 'number' ? s.enSeg : (s.enProgreso ?? 0) * b.duracionSeg;
    const tAbs = b.inicioSeg + tLocal;
    const clase = s.clase || 'ui';
    const pan = typeof s.pan === 'number' ? s.pan : 0;
    const barrido = clase === 'movimiento' ? [-0.65, 0.65] : null;
    mezclarEvento(s.nombre, tAbs, s.volumenDb ?? -8, clase, {
      pan,
      tonoSt: typeof s.tonoSt === 'number' ? s.tonoSt : null,
      gananciaDb: typeof s.gananciaDb === 'number' ? s.gananciaDb : 0,
      barridoPan: barrido,
    });
    // Capas automáticas (§6.6)
    if (s.nombre === 'sello_llenado') {
      mezclarEvento('sello_goma', tAbs, (s.volumenDb ?? -7) - 4, 'sello', { tonoSt: 0 });
    }
  }
}

// 4. Cola de reverb Schroeder solo al bus IMPACTO
aplicarReverbSchroeder(busImpL, busImpR, -18);

// 5. Suma al BUS MAESTRO
const mastL = new Float32Array(totalMuestras);
const mastR = new Float32Array(totalMuestras);
for (let i = 0; i < totalMuestras; i += 1) {
  mastL[i] = busVozL[i] + busMusL[i] + busImpL[i] + busUiL[i] + busMovL[i];
  mastR[i] = busVozR[i] + busMusR[i] + busImpR[i] + busUiR[i] + busMovR[i];
}

// Escribir mezcla cruda temporal y masterizar con ffmpeg (loudnorm lineal -14 LUFS, TP -1.6 dBTP)
const rutaCruda = path.join(DIR_TMP, 'mezcla_cruda.wav');
escribirWavFinal(rutaCruda, mastL, mastR);

const rutaPro = path.join(SALIDA, 'mezcla_pro.wav');
console.log('[mezcla_pro] Masterizando a -14 LUFS / <= -1.5 dBTP...');
const errM1 = ejecutarFfmpeg([
  '-i', rutaCruda,
  '-af', 'loudnorm=I=-14:TP=-1.6:LRA=6:print_format=json',
  '-f', 'null', '-',
]);
const matchM = errM1.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
let filtroMaster = 'loudnorm=I=-14.2:TP=-1.8:LRA=7,alimiter=limit=0.82:level=false:attack=3:release=40';
if (matchM) {
  const m = JSON.parse(matchM[0]);
  filtroMaster = `loudnorm=I=-14.2:TP=-1.8:LRA=7:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.82:level=false:attack=3:release=40`;
}
ejecutarFfmpeg(['-i', rutaCruda, '-af', filtroMaster, '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', rutaPro]);

// 6. Medición final y margen voz / (música + SFX)
const med = medirEbur128(rutaPro);
let sumVoz2 = 0, sumBg2 = 0, cntVoz = 0;
let sumLR = 0, sumL2 = 0, sumR2 = 0;
for (const iv of intervalosVoz) {
  const i0 = Math.max(0, Math.round(iv.ini * SR));
  const i1 = Math.min(totalMuestras, Math.round(iv.fin * SR));
  for (let i = i0; i < i1; i += 4) {
    const v = (busVozL[i] + busVozR[i]) * 0.5;
    const bg = (busMusL[i] + busMusR[i] + busImpL[i] + busImpR[i] + busUiL[i] + busUiR[i] + busMovL[i] + busMovR[i]) * 0.5;
    sumVoz2 += v * v;
    sumBg2 += bg * bg;
    sumLR += mastL[i] * mastR[i];
    sumL2 += mastL[i] * mastL[i];
    sumR2 += mastR[i] * mastR[i];
    cntVoz += 1;
  }
}
const rmsVoz = Math.sqrt(sumVoz2 / Math.max(1, cntVoz));
const rmsBg = Math.sqrt(sumBg2 / Math.max(1, cntVoz));
const margenDb = Number((20 * Math.log10(rmsVoz / Math.max(1e-7, rmsBg))).toFixed(2));
const corrFase = Number((sumLR / Math.max(1e-9, Math.sqrt(sumL2 * sumR2))).toFixed(3));
const sha256 = crypto.createHash('sha256').update(fs.readFileSync(rutaPro)).digest('hex');

const informe = {
  generadoEn: new Date().toISOString(),
  archivo: rutaPro,
  sha256,
  eventosMezclados: totalEventosMezclados,
  medicion: med,
  margenVozSobreFondoDb: margenDb,
  correlacionFase: corrFase,
  beats: infoBeats,
};
fs.writeFileSync(path.join(DIR_AUDIO, 'informe_mezcla.json'), JSON.stringify(informe, null, 2), 'utf8');
const md = `# Informe de mezcla profesional v4 — dinero_banco_fallecido

- **LUFS integrados:** ${med.lufs} LUFS (objetivo −14 ±1)
- **True-peak:** ${med.truePeak} dBTP (objetivo ≤ −1.5 dBTP)
- **LRA:** ${med.lra} LU (objetivo 4–7 LU)
- **Margen voz / (música + SFX):** ${margenDb} dB (objetivo ≥ 14 dB)
- **Correlación de fase estéreo:** ${corrFase} (objetivo ≥ 0.2)
- **Eventos SFX mezclados:** ${totalEventosMezclados}
- **SHA-256:** \`${sha256}\`
`;
fs.writeFileSync(path.join(DIR_AUDIO, 'informe_mezcla.md'), md, 'utf8');

if (process.argv.includes('--publicar')) {
  const rutaMezcla = path.join(SALIDA, 'mezcla.wav');
  const rutaBase = path.join(SALIDA, 'mezcla_base.wav');
  if (fs.existsSync(rutaMezcla) && !fs.existsSync(rutaBase)) {
    fs.copyFileSync(rutaMezcla, rutaBase);
  }
  fs.copyFileSync(rutaPro, rutaMezcla);
  console.log(`[mezcla_pro] Publicado en ${rutaMezcla} (respaldo en ${rutaBase})`);
}

try { fs.unlinkSync(rutaCruda); } catch (_) {}
console.log('[mezcla_pro] Completado:', JSON.stringify({ ...med, margenDb, corrFase, sha256: sha256.slice(0, 16) }));
