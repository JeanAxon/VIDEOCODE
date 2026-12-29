// Mezclador profesional genérico Float32 48 kHz estéreo para cualquier proyecto de VIDEOCODE.
// Cadena de voz (EQ + de-esser + compresor + loudnorm lineal -16 LUFS) + música con ducking calculado +
// buses SFX con variación determinista, paneo, cola Schroeder y masterización -14 LUFS / <= -1.5 dBTP.
// Uso: node scripts/mezcla_pro.mjs --proyecto=<id> [--publicar] [--movimiento-reducido] [--salida=<ruta.wav>]
//   --salida: copia de escucha en otra ruta; no toca la mezcla del proyecto ni su estado.
//   --musica=<pista>: con --salida, prueba otra versión de la firma sonora sin cambiar el guion.
//   --movimiento-reducido: variante accesible -> mezcla_pro_movimiento_reducido.wav con SFX a -6 dB (50 %).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolverRutasProyecto, RAIZ_REPO } from './nucleo_proyectos.mjs';
import { mezclarPro as mezclarAnterior } from './mezcla_pro_anterior.mjs';
import {
  usaMezclaAnterior, creditosDe, compararConFondo, gananciaNivelado, huellaEfectos, medirBandas, nombreInforme, resolverEfecto, reunirEfectos, variantesDe,
} from './efectos_sonido.mjs';
import { revisarMusicaAjena } from './limites_duros.mjs';
import { componerFirma, esFirma, musicaDelProyecto } from './firma_sonora.mjs';
import { DUCKING_MISTERIO, PISTA_MISTERIO } from './musica_misterio.mjs';
import { DUCKING_HISTORIA, PISTA_HISTORIA } from './musica_historia.mjs';
import {
  verificarCompuertasPublicacion,
  sincronizarEstadoPlanSilencioso,
} from './estado_plan.mjs';

const SR = 48000;
const MAGIA_CACHE_VOZ = 'VCP1';
export const VERSION_CACHE_VOZ_PRO = 'voz_pro/1';
export const CADENA_VOZ_PRO = [
  'highpass=f=80:poles=2',
  'equalizer=f=250:t=q:w=1.0:g=-2.0',
  'equalizer=f=500:t=q:w=1.2:g=-1.0',
  'equalizer=f=3200:t=q:w=1.4:g=2.0',
  'equalizer=f=9000:t=h:w=2000:g=1.0',
  'deesser=i=0.35:m=0.5:f=0.5:s=o',
  'acompressor=threshold=-20dB:ratio=1.8:attack=10:release=120:knee=4:makeup=2',
].join(',');

function hash01(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function dbAGanancia(db) { return Math.pow(10, db / 20); }
function lim(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }

function ejecutarFfmpeg(args) {
  const res = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (res.status !== 0) throw new Error(`ffmpeg fallo: ${res.stderr.slice(-500)}`);
  return res.stderr;
}

export function ejecutarFfmpegAsync(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', ['-hide_banner', '-y', ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
    const trozosErr = [];
    proc.stderr.on('data', (d) => trozosErr.push(d));
    proc.on('error', (err) => reject(new Error(`ffmpeg fallo: ${err.message}`)));
    proc.on('close', (codigo) => {
      const stderr = Buffer.concat(trozosErr).toString('utf8');
      if (codigo !== 0) reject(new Error(`ffmpeg fallo: ${stderr.slice(-500)}`));
      else resolve(stderr);
    });
  });
}

function decodificarBufferFloat32(buf) {
  const cantFloats = Math.floor(buf.byteLength / 4);
  let f32;
  if (buf.byteOffset % 4 === 0) {
    f32 = new Float32Array(buf.buffer, buf.byteOffset, cantFloats);
  } else {
    const copia = Buffer.allocUnsafeSlow(cantFloats * 4);
    buf.copy(copia, 0, 0, cantFloats * 4);
    f32 = new Float32Array(copia.buffer, 0, cantFloats);
  }
  const n = Math.floor(f32.length / 2);
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i += 1) { L[i] = f32[i * 2]; R[i] = f32[i * 2 + 1]; }
  return { L, R, n };
}

function leerAudioFloat32(ruta, filtroExtra = null) {
  const args = ['-i', ruta];
  if (filtroExtra) args.push('-af', filtroExtra);
  args.push('-ar', String(SR), '-ac', '2', '-f', 'f32le', 'pipe:1');
  const res = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], { maxBuffer: 256 * 1024 * 1024 });
  if (res.status !== 0) throw new Error(`No se pudo decodificar ${ruta}`);
  return decodificarBufferFloat32(res.stdout);
}

export function leerAudioFloat32Async(ruta, filtroExtra = null) {
  const args = ['-hide_banner', '-loglevel', 'error', '-i', ruta];
  if (filtroExtra) args.push('-af', filtroExtra);
  args.push('-ar', String(SR), '-ac', '2', '-f', 'f32le', 'pipe:1');
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const trozosOut = [];
    const trozosErr = [];
    proc.stdout.on('data', (d) => trozosOut.push(d));
    proc.stderr.on('data', (d) => trozosErr.push(d));
    proc.on('error', (err) => reject(new Error(`No se pudo decodificar ${ruta}: ${err.message}`)));
    proc.on('close', (codigo) => {
      if (codigo !== 0) {
        const stderr = Buffer.concat(trozosErr).toString('utf8').slice(-300);
        reject(new Error(`No se pudo decodificar ${ruta}${stderr ? `: ${stderr}` : ''}`));
        return;
      }
      resolve(decodificarBufferFloat32(Buffer.concat(trozosOut)));
    });
  });
}

/** Clave SHA-256 determinista del audio de voz procesado (versión + cadena DSP + bytes del WAV). */
export function claveCacheVozPro(rutaWav) {
  const h = crypto.createHash('sha256');
  h.update(`${VERSION_CACHE_VOZ_PRO}|${CADENA_VOZ_PRO}|`);
  h.update(fs.readFileSync(rutaWav));
  return h.digest('hex');
}

function leerCacheVozPro(rutaCache) {
  if (!fs.existsSync(rutaCache)) return null;
  try {
    const buf = fs.readFileSync(rutaCache);
    if (buf.byteLength < 8) return null;
    if (buf.subarray(0, 4).toString('ascii') !== MAGIA_CACHE_VOZ) return null;
    const n = buf.readUInt32LE(4);
    if (buf.byteLength !== 8 + n * 8) return null;
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    Buffer.from(L.buffer, L.byteOffset, L.byteLength).set(buf.subarray(8, 8 + n * 4));
    Buffer.from(R.buffer, R.byteOffset, R.byteLength).set(buf.subarray(8 + n * 4, 8 + n * 8));
    return { L, R, n };
  } catch {
    return null;
  }
}

function escribirCacheVozPro(rutaCache, { L, R, n }) {
  fs.mkdirSync(path.dirname(rutaCache), { recursive: true });
  const buf = Buffer.allocUnsafe(8 + n * 8);
  buf.write(MAGIA_CACHE_VOZ, 0, 4, 'ascii');
  buf.writeUInt32LE(n, 4);
  Buffer.from(L.buffer, L.byteOffset, n * 4).copy(buf, 8);
  Buffer.from(R.buffer, R.byteOffset, n * 4).copy(buf, 8 + n * 4);
  const rutaTmp = `${rutaCache}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(rutaTmp, buf);
    fs.renameSync(rutaTmp, rutaCache);
  } catch (err) {
    try { fs.rmSync(rutaTmp, { force: true }); } catch { /* mejor esfuerzo */ }
    throw err;
  }
}

/**
 * Procesa un beat de voz (EQ + de-esser + compresor + loudnorm lineal en 2 pasadas + micro-fade 4 ms)
 * de forma asíncrona con caché binaria `.f32` por SHA-256.
 */
export async function procesarVozBeatAsync(
  rutaWav,
  {
    dirCache = path.join(os.tmpdir(), 'videocode_cache_voz_pro'),
    usarCache = true,
    ejecutarFfmpegFn = ejecutarFfmpegAsync,
    leerAudioFn = leerAudioFloat32Async,
  } = {}
) {
  let rutaCache = null;
  if (usarCache && dirCache) {
    const clave = claveCacheVozPro(rutaWav);
    rutaCache = path.join(dirCache, `${clave.slice(0, 24)}.f32`);
    const enCache = leerCacheVozPro(rutaCache);
    if (enCache) return enCache;
  }

  const err1 = await ejecutarFfmpegFn(['-i', rutaWav, '-af', `${CADENA_VOZ_PRO},loudnorm=I=-16:TP=-2:LRA=9:print_format=json`, '-f', 'null', '-']);
  const match = err1.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
  let filtro = `${CADENA_VOZ_PRO},loudnorm=I=-16:TP=-2:LRA=9`;
  if (match) {
    try {
      const m = JSON.parse(match[0]);
      if (Number.isFinite(Number(m.input_i)) && Number(m.input_i) > -60) {
        filtro = `${CADENA_VOZ_PRO},loudnorm=I=-16:TP=-2:LRA=9:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
      }
    } catch (_) {}
  }
  const aud = await leerAudioFn(rutaWav, filtro);
  const fade = Math.min(aud.n, Math.round(SR * 0.004));
  for (let i = 0; i < fade; i += 1) {
    const g = i / fade;
    aud.L[i] *= g; aud.R[i] *= g; aud.L[aud.n - 1 - i] *= g; aud.R[aud.n - 1 - i] *= g;
  }
  if (rutaCache) {
    try {
      escribirCacheVozPro(rutaCache, aud);
    } catch {
      /* escritura de caché opcional */
    }
  }
  return aud;
}

async function mapearEnParalelo(elementos, concurrencia, fn) {
  const resultados = new Array(elementos.length);
  if (!elementos.length) return resultados;
  const limite = Math.max(1, Math.min(concurrencia, elementos.length));
  let siguiente = 0;
  await Promise.all(Array.from({ length: limite }, async () => {
    while (siguiente < elementos.length) {
      const idx = siguiente;
      siguiente += 1;
      resultados[idx] = await fn(elementos[idx], idx);
    }
  }));
  return resultados;
}

function variarTono(audio, semitonos) {
  if (!semitonos || Math.abs(semitonos) < 0.05) return audio;
  const ratio = Math.pow(2, lim(semitonos, -3, 3) / 12);
  const nOut = Math.max(16, Math.round(audio.n / ratio));
  const L = new Float32Array(nOut), R = new Float32Array(nOut);
  for (let i = 0; i < nOut; i += 1) {
    const pos = i * ratio, i0 = Math.floor(pos), f = pos - i0, i1 = Math.min(audio.n - 1, i0 + 1);
    L[i] = audio.L[i0] * (1 - f) + audio.L[i1] * f;
    R[i] = audio.R[i0] * (1 - f) + audio.R[i1] * f;
  }
  return { L, R, n: nOut };
}

function aplicarReverbSchroeder(L, R, nivelRetornoDb = -18) {
  const n = L.length, mono = new Float32Array(n), wet = new Float32Array(n);
  for (let i = 0; i < n; i += 1) mono[i] = (L[i] + R[i]) * 0.5;
  for (const ms of [29.7, 37.1, 41.1, 43.7]) {
    const d = Math.round((ms / 1000) * SR), buf = new Float32Array(n);
    for (let i = 0; i < n; i += 1) { buf[i] = mono[i] + (i >= d ? buf[i - d] * 0.72 : 0); wet[i] += buf[i] * 0.25; }
  }
  const pre = Math.round(0.012 * SR), gRet = dbAGanancia(nivelRetornoDb);
  let lp = 0;
  for (let i = 0; i < n; i += 1) {
    lp = lp * 0.68 + (i >= pre ? wet[i - pre] : 0) * 0.32;
    L[i] += lp * gRet; R[i] += lp * gRet * 0.96;
  }
}

function escribirWav(ruta, L, R) {
  const n = L.length, bytes = n * 4, buf = Buffer.alloc(44 + bytes);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + bytes, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(bytes, 40);
  for (let i = 0; i < n; i += 1) {
    const d = (hash01(i * 1.13) - hash01(i * 2.71 + 9)) / 32768;
    buf.writeInt16LE(Math.round(lim(L[i] + d, -0.9999, 0.9999) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(lim(R[i] + d, -0.9999, 0.9999) * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(ruta, buf);
}

export async function mezclarPro({ proyecto, publicar = false, forzar = false, movimientoReducido = false, salida = null, musica = null }) {
  if (usaMezclaAnterior(proyecto)) {
    if (salida) throw new Error('--salida solo existe en la mezcla nueva y este video conserva la anterior (reglas/mezcla_anterior.json).');
    return mezclarAnterior({ proyecto, publicar, forzar, movimientoReducido });
  }
  if (publicar && salida) throw new Error('--salida es una copia de escucha: no se combina con --publicar.');
  if (musica && !salida) throw new Error('--musica solo prueba una copia: añade --salida=<ruta.wav>. Para cambiarla de verdad, edita musica.pista en guion.json.');
  if (musica && !esFirma(musica)) throw new Error(`--musica=${musica} no es una versión de la firma sonora.`);
  if (!proyecto) throw new Error('Indica --proyecto=<id>');
  if (publicar) {
    await verificarCompuertasPublicacion({
      proyecto,
      comando: 'mezcla:pro --publicar',
      forzar: Boolean(forzar),
      exigirLint: true,
    });
  }
  const rutas = resolverRutasProyecto(proyecto, RAIZ_REPO);
  const tiempos = JSON.parse(fs.readFileSync(path.join(rutas.carpetaSalida, 'audio_tiempos.json'), 'utf8'));
  const guion = JSON.parse(fs.readFileSync(path.join(rutas.carpetaProyecto, 'guion.json'), 'utf8'));
  let proyectoJson = {};
  try {
    proyectoJson = JSON.parse(fs.readFileSync(rutas.archivoProyectoJson, 'utf8'));
  } catch {
    proyectoJson = {};
  }
  const proyectoReducido = proyectoJson?.movimientoReducido === true;
  const aplicarReduccion = Boolean(movimientoReducido) || proyectoReducido;
  const factorSfxReducido = aplicarReduccion ? 0.5 : 1;
  const reunidos = reunirEfectos({ guion, tiempos, dirProyecto: rutas.carpetaProyecto });
  if (reunidos.faltantes.length) {
    throw new Error(`[mezcla_pro] Falta el archivo de ${reunidos.faltantes.length} efecto(s) y no se mezcla sin ellos:\n- ${reunidos.faltantes.join('\n- ')}`);
  }

  const durTotal = Number(tiempos.duracionTotalSeg);
  const totalMuestras = Math.ceil(durTotal * SR);
  const busVozL = new Float32Array(totalMuestras), busVozR = new Float32Array(totalMuestras);
  const busMusL = new Float32Array(totalMuestras), busMusR = new Float32Array(totalMuestras);
  const busImpL = new Float32Array(totalMuestras), busImpR = new Float32Array(totalMuestras);
  const busUiL = new Float32Array(totalMuestras), busUiR = new Float32Array(totalMuestras);
  const busMovL = new Float32Array(totalMuestras), busMovR = new Float32Array(totalMuestras);

  const beats = tiempos.beats || [];
  const concurrenciaVoz = Math.min(8, Math.max(2, os.availableParallelism?.() ?? 4));
  console.log(`[mezcla_pro] Procesando voz de "${proyecto}" (${beats.length} beats, concurrencia ${concurrenciaVoz})...`);
  const vocesProcesadas = await mapearEnParalelo(beats, concurrenciaVoz, async (b) => {
    if (!b.archivoVoz) return null;
    return procesarVozBeatAsync(path.join(RAIZ_REPO, b.archivoVoz));
  });
  const intervalosVoz = [];
  const totalBeatsVoz = Math.max(1, beats.length);
  beats.forEach((b, idxBeat) => {
    const voz = vocesProcesadas[idxBeat];
    if (!voz) return;
    // Curva dinámica editorial por arco narrativo (evita ladrillo plano LRA < 3 LU sin perder claridad)
    const frac = totalBeatsVoz > 1 ? idxBeat / (totalBeatsVoz - 1) : 0;
    let arcoDb = 0;
    if (frac <= 0.12) arcoDb = 1.4;           // Gancho firme
    else if (frac <= 0.38) arcoDb = -2.0;     // Explicación íntima
    else if (frac <= 0.56) arcoDb = 1.5;      // Debate / revelación central
    else if (frac <= 0.74) arcoDb = -1.8;     // Respiración / contraste
    else if (frac <= 0.88) arcoDb = 1.6;      // Clímax / giro #2
    else arcoDb = -0.6;                       // Cierre cálido
    const gArco = dbAGanancia(arcoDb);
    const i0 = Math.round((b.inicioSeg + (b.pausaPreSeg ?? 0.08)) * SR);
    for (let i = 0; i < voz.n && i0 + i < totalMuestras; i += 1) {
      busVozL[i0 + i] += voz.L[i] * gArco;
      busVozR[i0 + i] += voz.R[i] * gArco;
    }
    intervalosVoz.push({ ini: b.inicioSeg + (b.pausaPreSeg ?? 0.08), fin: b.inicioSeg + (b.pausaPreSeg ?? 0.08) + (b.duracionVozSeg ?? b.duracionSeg - 0.4) });
  });

  // Precarga en paralelo (concurrencia 6) de música, ambientes y efectos SFX únicos (incluidas sus variantes).
  // La firma sonora se compone a la medida del guion; las demás pistas se repiten desde su archivo.
  const firma = await musicaDelProyecto({ guion, tiempos, dirProyecto: rutas.carpetaProyecto, voz: busVozL, ...(musica ? { pista: musica } : {}) });
  const rutaMus = firma ? null : tiempos.musica?.archivo ? path.join(RAIZ_REPO, tiempos.musica.archivo) : null;
  const musicaAjena = revisarMusicaAjena(guion.musica, rutaMus);
  if (/stupy_doo/.test(rutaMus || '') && !musicaAjena.autorizada) throw new Error('[mezcla_pro] Esa música es de otro canal y puede quitarte la monetización: pon "misterio" en musica.pista de guion.json. Solo si el dueño la pide para este video: musica.autorizadaPorDueno = true, con esa pista y su archivo en guion.json.');
  // Autorizada en el guion, pero la voz se generó con otra pista: sin esto sonaría la anterior sin decir nada.
  if (!firma && musicaAjena.ajena && !/stupy_doo/.test(rutaMus || '')) throw new Error('[mezcla_pro] guion.json pide una pista que audio_tiempos.json no tiene. Ejecuta antes: npm run audio -- --proyecto=' + proyecto);
  if (rutaMus && musicaAjena.aviso) console.warn(`[mezcla_pro] ⚠ ${musicaAjena.aviso}`);
  const tieneMusica = Boolean(firma || (rutaMus && fs.existsSync(rutaMus)));
  const rutasSfxUnicas = new Set();
  const contPrevio = new Map();
  for (const s of reunidos.efectos) {
    const k = contPrevio.get(s.nombre) || 0;
    contPrevio.set(s.nombre, k + 1);
    const variantes = s.sinRotar ? [s.nombre] : variantesDe(s.nombre);
    const nombreEfectivo = variantes[k % variantes.length];
    const rutaEfecto = nombreEfectivo === s.nombre
      ? s.ruta
      : resolverEfecto(nombreEfectivo, rutas.carpetaProyecto) || s.ruta;
    if (rutaEfecto) rutasSfxUnicas.add(rutaEfecto);
  }
  const rutasAmbUnicas = new Set(reunidos.ambientes.map((a) => a.ruta).filter(Boolean));
  const listaPrecarga = [...new Set([
    ...(tieneMusica && rutaMus ? [rutaMus] : []),
    ...rutasAmbUnicas,
    ...rutasSfxUnicas,
  ])];
  const audiosPrecargados = new Map();
  const decodificados = await mapearEnParalelo(listaPrecarga, 6, (ruta) => leerAudioFloat32Async(ruta));
  listaPrecarga.forEach((ruta, idx) => {
    audiosPrecargados.set(ruta, decodificados[idx]);
  });

  // Música con loop crossfade + ducking calculado
  if (tieneMusica) {
    // Un segundo de más evita que el bucle de abajo la vuelva a empezar al final.
    const mus = firma ? componerFirma({ ...firma, voz: busVozL, muestras: totalMuestras + SR + 1 }) : audiosPrecargados.get(rutaMus) || leerAudioFloat32(rutaMus);
    const volMusDb = Number.isFinite(Number(guion.musica?.volumenDb)) ? Number(guion.musica.volumenDb) : -8;
    const xfade = Math.min(Math.floor(mus.n * 0.2), SR), paso = Math.max(SR, mus.n - xfade), baseG = dbAGanancia(volMusDb);
    for (let pos = 0; pos < totalMuestras; pos += paso) {
      for (let i = 0; i < mus.n && pos + i < totalMuestras; i += 1) {
        let g = 1;
        if (pos > 0 && i < xfade) g = Math.sin((i / xfade) * (Math.PI / 2));
        if (pos + mus.n < totalMuestras && i >= mus.n - xfade) g = Math.cos(((i - (mus.n - xfade)) / xfade) * (Math.PI / 2));
        busMusL[pos + i] += mus.L[i] * g * baseG; busMusR[pos + i] += mus.R[i] * g * baseG;
      }
    }
    const duckVozDb = firma?.version === PISTA_HISTORIA ? DUCKING_HISTORIA.duckingVozDb : Number.isFinite(Number(guion.musica?.duckingVozDb))
      ? lim(Number(guion.musica.duckingVozDb), -14, -4)
      : firma?.version === PISTA_MISTERIO ? DUCKING_MISTERIO.duckingVozDb : -8.5;
    const duckPausaDb = firma?.version === PISTA_HISTORIA ? DUCKING_HISTORIA.duckingPausaDb : Number.isFinite(Number(guion.musica?.duckingPausaDb))
      ? lim(Number(guion.musica.duckingPausaDb), -2, 3)
      : firma?.version === PISTA_MISTERIO ? DUCKING_MISTERIO.duckingPausaDb : 1.5;
    const suspensos = beats.flatMap((b) => (b.suspenso || []).map((x) => x.map((t) => t + b.inicioSeg)));
    const pasoEnv = Math.round(SR * 0.01), env = new Float32Array(Math.ceil(totalMuestras / pasoEnv));
    for (let b = 0; b < env.length; b += 1) {
      const t = (b * pasoEnv) / SR;
      const enVoz = intervalosVoz.some((iv) => t >= iv.ini - 0.12 && t <= iv.fin + 0.25);
      let fade = 1;
      if (t < 0.4) fade = t / 0.4;
      if (t > durTotal - 1.2) fade = Math.max(0, (durTotal - t) / 1.2);
      const suspenso = suspensos.some(([a, z]) => t >= a - 0.05 && t <= z - 0.02); // la música también contiene el aliento
      env[b] = dbAGanancia(suspenso ? -26 : enVoz ? duckVozDb : duckPausaDb) * fade;
    }
    let sm = env[0];
    for (let i = 0; i < totalMuestras; i += 1) {
      const tgt = env[Math.min(env.length - 1, Math.floor(i / pasoEnv))];
      sm += (tgt - sm) * (tgt < sm ? 0.0006 : sm < 0.12 ? 0.0012 : 0.00018);
      busMusL[i] *= sm; busMusR[i] *= sm;
    }
  }

  // Cuánto sobresale la voz sobre la música, medido en los buses reales y solo mientras alguien habla.
  let vozMusicaDb = null, vozPalabrasDb = null;
  if (firma) {
    let ev = 0, em = 0, cv = 0, cm = 0; // c*: solo la zona donde se entienden las palabras (300-3400 Hz)
    const a1 = 1 - Math.exp((-2 * Math.PI * 300) / SR), a2 = 1 - Math.exp((-2 * Math.PI * 3400) / SR), f = [0, 0, 0, 0];
    for (let i = 0; i + 480 <= totalMuestras; i += 480) {
      let v = 0, m = 0, w = 0, u = 0;
      for (let j = i; j < i + 480; j += 1) {
        const x = (busVozL[j] + busVozR[j]) / 2, y = (busMusL[j] + busMusR[j]) / 2;
        f[0] += a2 * (x - f[0]); f[1] += a1 * (f[0] - f[1]); f[2] += a2 * (y - f[2]); f[3] += a1 * (f[2] - f[3]);
        w += (f[0] - f[1]) ** 2; u += (f[2] - f[3]) ** 2; v += busVozL[j] ** 2 + busVozR[j] ** 2; m += busMusL[j] ** 2 + busMusR[j] ** 2;
      }
      if (10 * Math.log10(v / 960 + 1e-12) > -38) { ev += v; em += m; cv += w; cm += u; }
    }
    if (ev && em) vozMusicaDb = Number((10 * Math.log10(ev / em)).toFixed(1));
    if (cv && cm) vozPalabrasDb = Number((10 * Math.log10(cv / cm)).toFixed(1));
    for (const c of firma.choques || []) console.warn(`[mezcla_pro] Choque con la música: ${c}`);
  }

  // Ingeniería SFX: cada efecto se nivela, varía solo entre equivalentes y se ajusta a lo que suena a la vez.
  const inferirClaseSfx = (nombre, claseExplicita) => {
    if (claseExplicita) return claseExplicita;
    const n = String(nombre || '').toLowerCase();
    if (/bomba|impacto|sello|puerta|clank|gong|vidrio|latido|disco_drop|hielo|glitch|rugido/.test(n)) return 'impacto';
    if (/whoosh|barrido|pagina|rasgado|succion|viento|aire|escoba|solari|vapor/.test(n)) return 'movimiento';
    return 'ui';
  };

  // Filtro one-pole paso-bajo ligero para variación de color espectral (evita copias robóticas)
  const aplicarColorTonal = (aud, alpha) => {
    if (alpha >= 0.99) return aud;
    const L = new Float32Array(aud.n), R = new Float32Array(aud.n);
    let pL = 0, pR = 0;
    for (let i = 0; i < aud.n; i += 1) {
      pL += alpha * (aud.L[i] - pL);
      pR += alpha * (aud.R[i] - pR);
      L[i] = pL;
      R[i] = pR;
    }
    return { L, R, n: aud.n };
  };

  // SFX por buses con variación equivalente, paneo estéreo y micro-Haas
  const cache = new Map(), contNombre = new Map();
  for (const ruta of rutasSfxUnicas) {
    const a = audiosPrecargados.get(ruta);
    if (a) cache.set(ruta, { ...a, nivelDb: gananciaNivelado(a.L, a.R, SR) });
  }
  const tonosUi = [0, 1.4, -1.2, 2.2, -2.0, 0.8, -0.7];
  const tonosImp = [0, -0.8, 0.7, -1.4, 1.1, -0.4];
  const cargarSfx = (ruta) => {
    if (!cache.has(ruta)) {
      const a = audiosPrecargados.get(ruta) || leerAudioFloat32(ruta);
      cache.set(ruta, { ...a, nivelDb: gananciaNivelado(a.L, a.R, SR) });
    }
    return cache.get(ruta);
  };

  // Ambiente continuo del lugar: unos 20 dB bajo la voz, un poco más presente en las pausas y con entradas suaves.
  const busAmbL = new Float32Array(totalMuestras), busAmbR = new Float32Array(totalMuestras);
  for (const a of reunidos.ambientes) {
    const son = audiosPrecargados.get(a.ruta) || leerAudioFloat32(a.ruta);
    let e = 0;
    for (let i = 0; i < son.n; i += 1) e += son.L[i] ** 2 + son.R[i] ** 2;
    const base = dbAGanancia(-36 + lim(a.volumenDb, -6, 6) - 10 * Math.log10(e / (2 * son.n) + 1e-12)) * factorSfxReducido;
    const i0 = Math.max(0, Math.round((a.iniSeg - 0.3) * SR)), i1 = Math.min(totalMuestras, Math.round((a.finSeg + 0.3) * SR));
    const fundido = 0.8 * SR;
    let pausa = 1, meta = 1;
    for (let i = i0; i < i1; i += 1) {
      if ((i - i0) % 480 === 0) { const t = i / SR; meta = intervalosVoz.some((iv) => t >= iv.ini - 0.1 && t <= iv.fin + 0.1) ? 1 : 1.5; }
      pausa += (meta - pausa) * 0.0001;
      const g = base * pausa * Math.min(1, (i - i0) / fundido, (i1 - i) / fundido), k = (i - i0) % son.n;
      busAmbL[i] += son.L[k] * g; busAmbR[i] += son.R[k] * g;
    }
  }

  const fondoL = new Float32Array(totalMuestras), fondoR = new Float32Array(totalMuestras);
  for (let i = 0; i < totalMuestras; i += 1) { fondoL[i] = busVozL[i] + busMusL[i] + busAmbL[i]; fondoR[i] = busVozR[i] + busMusR[i] + busAmbR[i]; }
  const fondo = medirBandas(fondoL, fondoR, SR);

  let idxGlobalSfx = 0;
  const colocados = [];
  for (const s of reunidos.efectos) {
    const k = contNombre.get(s.nombre) || 0; contNombre.set(s.nombre, k + 1);
    idxGlobalSfx += 1;

    // El primer uso respeta el archivo elegido; las repeticiones alternan con sonidos que significan lo mismo.
    const variantes = s.sinRotar ? [s.nombre] : variantesDe(s.nombre);
    const nombreEfectivo = variantes[k % variantes.length];
    const raw = cargarSfx(nombreEfectivo === s.nombre ? s.ruta : resolverEfecto(nombreEfectivo, rutas.carpetaProyecto) || s.ruta);

    const clase = inferirClaseSfx(nombreEfectivo, s.clase);
    const esImp = ['impacto', 'metal', 'sello', 'bomba'].includes(clase);
    const esMov = ['movimiento', 'trans'].includes(clase);
    const tablaTono = esImp ? tonosImp : tonosUi;
    const st = typeof s.tonoSt === 'number' ? s.tonoSt : tablaTono[(k + idxGlobalSfx) % tablaTono.length];
    let aud = variarTono(raw, st);

    // Variación sutil de brillo espectral (0.64..1.0) para que ningún golpe suene clonado
    const alphaColor = 0.64 + hash01(idxGlobalSfx * 41 + k * 17) * 0.36;
    aud = aplicarColorTonal(aud, alphaColor);

    const tAbs = s.tAbs;
    const enVoz = intervalosVoz.some((iv) => tAbs >= iv.ini && tAbs <= iv.fin);
    const duckDb = (clase === 'ui' || clase === 'letra' || clase === 'movimiento') && enVoz ? -4.5 : esImp && enVoz ? -1.5 : 0;
    const pedidoDb = lim((s.volumenDb ?? -8) + (s.gananciaDb ?? 0), -16, -2);
    let gananciaDb = raw.nivelDb + pedidoDb + (hash01(idxGlobalSfx * 13 + 7) - 0.5) * 2.2 + duckDb - 4.2;
    // Ajuste a su momento: se sube si quedaría tapado y se baja si pisaría la voz (esto último manda).
    const r = compararConFondo(medirBandas(aud.L, aud.R, SR), fondo, tAbs, aud.n / SR, true);
    const ajusteDb = lim(3 - (r.audible + gananciaDb), 0, 15);
    let pico = 1e-6;
    for (let i = 0; i < aud.n; i += 1) pico = Math.max(pico, Math.abs(aud.L[i]), Math.abs(aud.R[i]));
    gananciaDb = Math.min(gananciaDb + ajusteDb, (esImp ? 4 : 0) - r.exceso, -20 * Math.log10(pico));
    const gain = dbAGanancia(gananciaDb) * factorSfxReducido;
    const i0 = Math.max(0, Math.round((tAbs + ((hash01(idxGlobalSfx * 29 + 3) - 0.5) * 14) / 1000) * SR));
    const [dL, dR] = esImp ? [busImpL, busImpR] : esMov ? [busMovL, busMovR] : [busUiL, busUiR];
    colocados.push({ beatId: s.beatId, nombre: s.nombre, usado: nombreEfectivo, tAbs, duracionSeg: aud.n / SR });

    // Paneo estéreo orgánico (alterna L/R dejando el centro limpio para la voz; impactos más centrados)
    const panAuto = esImp
      ? (hash01(idxGlobalSfx * 19 + 5) - 0.5) * 0.34
      : (idxGlobalSfx % 2 === 0 ? 1 : -1) * (0.18 + hash01(idxGlobalSfx * 23 + 11) * 0.32);
    const pan = lim(typeof s.pan === 'number' ? s.pan : panAuto, -1, 1);
    const ang = ((pan + 1) * Math.PI) / 4;
    const gL = Math.cos(ang) * 1.414 * gain;
    const gR = Math.sin(ang) * 1.414 * gain;

    // Micro-desfase Haas estéreo (0..55 muestras ≈ 0..1.1 ms) en UI y movimiento para amplitud espacial
    const haas = esImp ? 0 : Math.round((hash01(idxGlobalSfx * 37 + 1) - 0.5) * 90);
    const offL = haas > 0 ? haas : 0;
    const offR = haas < 0 ? -haas : 0;
    for (let i = 0; i < aud.n; i += 1) {
      const idxL = i0 + i + offL;
      const idxR = i0 + i + offR;
      if (idxL >= 0 && idxL < totalMuestras) dL[idxL] += aud.L[i] * gL;
      if (idxR >= 0 && idxR < totalMuestras) dR[idxR] += aud.R[i] * gR;
    }
  }

  // Espacio acústico diferenciado por bus (reverb corta en impactos y muy sutil en UI/movimiento)
  aplicarReverbSchroeder(busImpL, busImpR, -19);
  aplicarReverbSchroeder(busUiL, busUiR, -27);
  aplicarReverbSchroeder(busMovL, busMovR, -24);
  const mastL = new Float32Array(totalMuestras), mastR = new Float32Array(totalMuestras);
  for (let i = 0; i < totalMuestras; i += 1) {
    mastL[i] = fondoL[i] + busImpL[i] + busUiL[i] + busMovL[i];
    mastR[i] = fondoR[i] + busImpR[i] + busUiR[i] + busMovR[i];
  }

  const rutaPro = salida ? path.resolve(salida) : path.join(
    rutas.carpetaSalida,
    aplicarReduccion ? 'mezcla_pro_movimiento_reducido.wav' : 'mezcla_pro.wav'
  );
  fs.mkdirSync(path.dirname(rutaPro), { recursive: true });
  const rutaCruda = path.join(path.dirname(rutaPro), `_${path.basename(rutaPro, '.wav')}_cruda_tmp.wav`);
  escribirWav(rutaCruda, mastL, mastR);
  const errM1 = await ejecutarFfmpegAsync(['-i', rutaCruda, '-af', 'loudnorm=I=-14.2:TP=-1.8:LRA=7:print_format=json', '-f', 'null', '-']);
  const mm = errM1.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
  let fm = 'loudnorm=I=-14.2:TP=-1.8:LRA=7,alimiter=limit=0.82:level=false:attack=3:release=40';
  if (mm) {
    const m = JSON.parse(mm[0]);
    fm = `loudnorm=I=-14.2:TP=-1.8:LRA=7:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.82:level=false:attack=3:release=40`;
  }
  await ejecutarFfmpegAsync(['-i', rutaCruda, '-af', fm, '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', rutaPro]);
  try { fs.unlinkSync(rutaCruda); } catch (_) {}

  const errMed = await ejecutarFfmpegAsync(['-i', rutaPro, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const num = (re) => { const m = errMed.match(re); return m ? Number(m[1]) : null; };
  const med = {
    lufs: num(/Integrated loudness:\s*\r?\n\s*I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/),
    lra: num(/Loudness range:\s*\r?\n\s*LRA:\s*(-?\d+(?:\.\d+)?)\s*LU/),
    truePeak: num(/True peak:\s*\r?\n\s*Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/),
  };
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(rutaPro)).digest('hex');

  // Medición sobre los buses ya mezclados (con reverb y solapes), no sobre lo que se pretendía.
  for (let i = 0; i < totalMuestras; i += 1) { mastL[i] -= fondoL[i]; mastR[i] -= fondoR[i]; }
  const soloEfectos = medirBandas(mastL, mastR, SR);
  const efectos = colocados.map((e) => {
    const { audible, exceso } = compararConFondo(soloEfectos, fondo, e.tAbs, e.duracionSeg);
    return { ...e, tAbs: Number(e.tAbs.toFixed(3)), duracionSeg: Number(e.duracionSeg.toFixed(3)), audible: Number(audible.toFixed(1)), exceso: Number(exceso.toFixed(1)) };
  });
  const rutaInforme = salida ? rutaPro.replace(/\.wav$/i, '') + '_efectos.json' : path.join(rutas.carpetaSalida, nombreInforme(aplicarReduccion));
  fs.writeFileSync(rutaInforme, `${JSON.stringify({ version: 'efectos_mezcla/1', proyecto, mezclaSha256: sha256, huella: huellaEfectos(reunidos), ambientes: reunidos.ambientes.map((a) => a.nombre), ...(firma ? { musica: firma, vozMusicaDb, vozPalabrasDb } : {}), efectos }, null, 2)}\n`);

  if (!salida) {
    const creditos = creditosDe([...colocados.map((c) => c.usado), ...reunidos.ambientes.map((a) => a.nombre)]);
    const rutaCreditos = path.join(rutas.carpetaSalida, 'creditos_sonido.txt');
    if (creditos.length) fs.writeFileSync(rutaCreditos, `Sonidos:\n${creditos.join('\n')}\n`);
    else fs.rmSync(rutaCreditos, { force: true });
  }

  if (publicar) {
    const dest = path.join(rutas.carpetaSalida, aplicarReduccion ? 'mezcla_movimiento_reducido.wav' : 'mezcla.wav');
    const resp = path.join(rutas.carpetaSalida, aplicarReduccion ? 'mezcla_base_movimiento_reducido.wav' : 'mezcla_base.wav');
    if (fs.existsSync(dest) && !fs.existsSync(resp)) fs.copyFileSync(dest, resp);
    fs.copyFileSync(rutaPro, dest);
  }
  if (!salida) sincronizarEstadoPlanSilencioso(proyecto);
  console.log(
    `[mezcla_pro] Listo (${proyecto}${aplicarReduccion ? ' · movimiento reducido' : ''}):`,
    JSON.stringify({ ...med, publicado: publicar, efectos: efectos.length, ambientes: reunidos.ambientes.length, sfxFactor: factorSfxReducido, sha256: sha256.slice(0, 16) })
  );
  return { rutaPro, med, sha256, movimientoReducido: aplicarReduccion, sfxFactor: factorSfxReducido };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  if (!process.argv.includes('--forzar')) await (await import('./en_colab.mjs')).pasarAColab(import.meta.url); // --forzar pide la terminal del dueño
  let proyecto = null, publicar = false, forzar = false, movimientoReducido = false, salida = null, musica = null;
  for (const a of process.argv.slice(2)) {
    if (a.startsWith('--proyecto=')) proyecto = a.slice('--proyecto='.length).trim();
    if (a.startsWith('--salida=')) salida = a.slice('--salida='.length).trim();
    if (a.startsWith('--musica=')) musica = a.slice('--musica='.length).trim();
    if (a === '--publicar') publicar = true;
    if (a === '--forzar') forzar = true;
    if (a === '--movimiento-reducido') movimientoReducido = true;
  }
  try {
    await mezclarPro({ proyecto, publicar, forzar, movimientoReducido, salida, musica });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
