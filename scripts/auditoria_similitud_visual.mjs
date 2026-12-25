#!/usr/bin/env node
// Auditoría de similitud visual entre beats (SSIM + pHash perceptual).
// Extrae un fotograma representativo por beat del MP4 final (a partir de audio_tiempos.json),
// calcula pHash de 64 bits (DCT 32×32 → 8×8) y SSIM global en bloques 8×8, y marca
// pares de beats casi idénticos (por defecto SSIM ≥ 0.92 o pHash ≥ 0.92).
//
// Uso:
//   node scripts/auditoria_similitud_visual.mjs --proyecto=<id> [--movimiento-reducido]
//   Flags: [--video=<ruta>] [--json] [--sin-guardar] [--umbral-ssim=0.92] [--umbral-phash=0.92]
//
// Guarda salida/<id>/auditoria_similitud_visual.json. Sale con código 1 si hay
// beats consecutivos demasiado similares.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO, resolverRutasProyecto, leerJsonOpcional, rutaRelativaRepo as rutaRelativa } from './nucleo_proyectos.mjs';
import { cargarLimitesDuros } from './limites_duros.mjs';

const LADO = 64;
const BYTES_FOTOGRAMA = LADO * LADO;
const CONCURRENCIA_FFMPEG = 6;

export function parsearArgs(argv) {
  const r = {
    proyecto: null,
    video: null,
    movimientoReducido: false,
    json: false,
    sinGuardar: false,
    umbralSsim: null,
    umbralPhash: null,
    ayuda: false,
  };
  for (const a of argv) {
    if (a === '--json') r.json = true;
    else if (a === '--sin-guardar') r.sinGuardar = true;
    else if (a === '--movimiento-reducido') r.movimientoReducido = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--video=')) r.video = a.slice('--video='.length).trim();
    else if (a.startsWith('--umbral-ssim=')) r.umbralSsim = Number(a.slice('--umbral-ssim='.length));
    else if (a.startsWith('--umbral-phash=')) r.umbralPhash = Number(a.slice('--umbral-phash='.length));
  }
  return r;
}

function ayuda() {
  console.log(`Auditoría de similitud visual entre beats (SSIM + pHash)

Uso:
  node scripts/auditoria_similitud_visual.mjs --proyecto=<id> [--movimiento-reducido]
  node scripts/auditoria_similitud_visual.mjs --proyecto=<id> --video=<ruta.mp4>
Opciones:
  --json                imprime el informe JSON
  --sin-guardar         no escribe salida/<id>/auditoria_similitud_visual.json
  --umbral-ssim=0.92    SSIM máximo entre beats consecutivos
  --umbral-phash=0.92   similitud pHash máxima (1 - Hamming/64) entre beats consecutivos
`);
}

function duracionVideo(rutaVideo) {
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', rutaVideo],
    { encoding: 'utf8' }
  );
  const d = Number(String(r.stdout || '').trim());
  return Number.isFinite(d) && d > 0 ? d : null;
}

function tiemposDeBeats({ rutas, duracion }) {
  const tiempos = rutas ? leerJsonOpcional(rutas.archivoAudioTiempos) : null;
  if (tiempos && Array.isArray(tiempos.beats) && tiempos.beats.length > 0) {
    return tiempos.beats.map((b, idx) => {
      const inicio = Number(b.inicioSeg ?? 0);
      const dur = Number(b.duracionSeg ?? (Number(b.finSeg ?? 0) - inicio));
      const duracionBeat = Number.isFinite(dur) && dur > 0 ? dur : duracion / tiempos.beats.length;
      return {
        id: String(b.id ?? `beat_${String(idx + 1).padStart(2, '0')}`),
        inicioSeg: Number.isFinite(inicio) ? inicio : 0,
        duracionSeg: duracionBeat,
        tMuestraSeg: Math.max(0, Math.min(duracion - 0.05, Number.isFinite(inicio) ? inicio + duracionBeat * 0.55 : 0)),
      };
    });
  }
  const guion = rutas ? leerJsonOpcional(rutas.archivoGuionJson) : null;
  const n = Math.max(1, Number(guion?.beats?.length || 0));
  if (!n) {
    throw new Error('Sin audio_tiempos.json ni guion.json: no se pueden ubicar los beats para muestrear.');
  }
  const dur = duracion / n;
  return Array.from({ length: n }, (_, i) => ({
    id: `beat_${String(i + 1).padStart(2, '0')}`,
    inicioSeg: i * dur,
    duracionSeg: dur,
    tMuestraSeg: Math.max(0, Math.min(duracion - 0.05, i * dur + dur * 0.55)),
  }));
}

function extraerFotogramaAsync(rutaVideo, tSeg) {
  return new Promise((resolver, rechazar) => {
    const hijo = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-ss',
        String(Math.max(0, tSeg)),
        '-i',
        rutaVideo,
        '-frames:v',
        '1',
        '-vf',
        `scale=${LADO}:${LADO}:flags=area,format=gray`,
        '-f',
        'rawvideo',
        '-pix_fmt',
        'gray',
        'pipe:1',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    const trozos = [];
    let stderr = '';
    hijo.stdout.on('data', (d) => trozos.push(d));
    hijo.stderr.setEncoding('utf8').on('data', (d) => { stderr += d; });
    hijo.on('error', (err) => rechazar(new Error(`ffmpeg no disponible: ${err.message}`)));
    hijo.on('close', (codigo) => {
      const stdout = Buffer.concat(trozos);
      if (codigo !== 0 || stdout.length < BYTES_FOTOGRAMA) {
        rechazar(new Error(`No se pudo extraer el fotograma en t=${tSeg.toFixed(2)}s: ${stderr.slice(0, 200)}`));
        return;
      }
      resolver(Buffer.from(stdout.subarray(0, BYTES_FOTOGRAMA)));
    });
  });
}

async function mapearConLimite(elementos, limite, trabajar) {
  const resultados = new Array(elementos.length);
  let siguiente = 0;
  await Promise.all(
    Array.from({ length: Math.min(limite, elementos.length) }, async () => {
      while (siguiente < elementos.length) {
        const indice = siguiente;
        siguiente += 1;
        resultados[indice] = await trabajar(elementos[indice], indice);
      }
    })
  );
  return resultados;
}

// ---- pHash (DCT-II 2D 32×32, coeficientes 8×8 sin DC) ----
const N_DCT = 32;
const tablaCos = (() => {
  const t = new Float64Array(N_DCT * N_DCT);
  for (let u = 0; u < N_DCT; u += 1) {
    for (let x = 0; x < N_DCT; x += 1) {
      t[u * N_DCT + x] = Math.cos(((2 * x + 1) * u * Math.PI) / (2 * N_DCT));
    }
  }
  return t;
})();

export function pHashDesde64(buf) {
  // 64×64 → 32×32 promediando bloques 2×2.
  const m = new Float64Array(N_DCT * N_DCT);
  for (let y = 0; y < N_DCT; y += 1) {
    for (let x = 0; x < N_DCT; x += 1) {
      const y0 = y * 2;
      const x0 = x * 2;
      const a = buf[y0 * LADO + x0];
      const b = buf[y0 * LADO + x0 + 1];
      const c = buf[(y0 + 1) * LADO + x0];
      const d = buf[(y0 + 1) * LADO + x0 + 1];
      m[y * N_DCT + x] = (a + b + c + d) / 4;
    }
  }
  // DCT por filas.
  const tmp = new Float64Array(N_DCT * N_DCT);
  for (let y = 0; y < N_DCT; y += 1) {
    for (let u = 0; u < N_DCT; u += 1) {
      let s = 0;
      const baseT = u * N_DCT;
      for (let x = 0; x < N_DCT; x += 1) s += m[y * N_DCT + x] * tablaCos[baseT + x];
      tmp[y * N_DCT + u] = s;
    }
  }
  // DCT por columnas.
  const coef = new Float64Array(N_DCT * N_DCT);
  for (let v = 0; v < N_DCT; v += 1) {
    for (let u = 0; u < N_DCT; u += 1) {
      let s = 0;
      const baseT = v * N_DCT;
      for (let y = 0; y < N_DCT; y += 1) s += tmp[y * N_DCT + u] * tablaCos[baseT + y];
      coef[v * N_DCT + u] = s;
    }
  }
  const bajos = [];
  for (let v = 0; v < 8; v += 1) {
    for (let u = 0; u < 8; u += 1) {
      if (u === 0 && v === 0) continue;
      bajos.push(coef[v * N_DCT + u]);
    }
  }
  const orden = [...bajos].sort((a, b) => a - b);
  const mediana = orden[Math.floor(orden.length / 2)];
  let bits = 0n;
  for (let i = 0; i < bajos.length; i += 1) {
    bits = (bits << 1n) | (bajos[i] > mediana ? 1n : 0n);
  }
  return bits;
}

function distanciaHamming(a, b) {
  let x = a ^ b;
  let n = 0;
  while (x > 0n) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
}

// ---- SSIM global en bloques 8×8 no solapados ----
export function ssimGlobal(bufA, bufB) {
  const C1 = (0.01 * 255) ** 2;
  const C2 = (0.03 * 255) ** 2;
  const bloque = 8;
  let suma = 0;
  let nBloques = 0;
  for (let by = 0; by < LADO; by += bloque) {
    for (let bx = 0; bx < LADO; bx += bloque) {
      let sumaA = 0;
      let sumaB = 0;
      for (let dy = 0; dy < bloque; dy += 1) {
        for (let dx = 0; dx < bloque; dx += 1) {
          const idx = (by + dy) * LADO + bx + dx;
          sumaA += bufA[idx];
          sumaB += bufB[idx];
        }
      }
      const n = bloque * bloque;
      const muA = sumaA / n;
      const muB = sumaB / n;
      let varA = 0;
      let varB = 0;
      let cov = 0;
      for (let dy = 0; dy < bloque; dy += 1) {
        for (let dx = 0; dx < bloque; dx += 1) {
          const idx = (by + dy) * LADO + bx + dx;
          const da = bufA[idx] - muA;
          const db = bufB[idx] - muB;
          varA += da * da;
          varB += db * db;
          cov += da * db;
        }
      }
      varA /= n - 1;
      varB /= n - 1;
      cov /= n - 1;
      const ssim =
        ((2 * muA * muB + C1) * (2 * cov + C2)) / ((muA * muA + muB * muB + C1) * (varA + varB + C2));
      suma += ssim;
      nBloques += 1;
    }
  }
  return nBloques ? suma / nBloques : 0;
}

async function analizarSimilitud({ rutaVideo, rutas, umbralSsim, umbralPhash }) {
  const duracion = duracionVideo(rutaVideo);
  if (!duracion) throw new Error('ffprobe no devolvió duración del video.');
  const beats = tiemposDeBeats({ rutas, duracion });
  const analizados = await mapearConLimite(beats, CONCURRENCIA_FFMPEG, async (b) => {
    const buf = await extraerFotogramaAsync(rutaVideo, b.tMuestraSeg);
    return {
      ...b,
      buf,
      hash: pHashDesde64(buf),
    };
  });

  const pares = [];
  for (let i = 0; i < analizados.length; i += 1) {
    for (let j = i + 1; j < analizados.length; j += 1) {
      const a = analizados[i];
      const b = analizados[j];
      const ssim = Number(ssimGlobal(a.buf, b.buf).toFixed(4));
      const distancia = distanciaHamming(a.hash, b.hash);
      const phashSim = Number((1 - distancia / 63).toFixed(4));
      const consecutivo = j === i + 1;
      const supera = ssim >= umbralSsim || phashSim >= umbralPhash;
      if (consecutivo || supera) {
        pares.push({
          beatA: a.id,
          beatB: b.id,
          consecutivo,
          ssim,
          phash: `0x${a.hash.toString(16).padStart(16, '0')}`,
          phashB: `0x${b.hash.toString(16).padStart(16, '0')}`,
          hamming: distancia,
          phashSimilitud: phashSim,
          superaUmbral: supera,
        });
      }
    }
  }

  const consecutivosSimilares = pares.filter((p) => p.consecutivo && p.superaUmbral);
  const noConsecutivosSimilares = pares
    .filter((p) => !p.consecutivo && p.superaUmbral)
    .sort((x, y) => y.ssim + y.phashSimilitud - (x.ssim + x.phashSimilitud));
  const motivos = consecutivosSimilares.map(
    (p) =>
      `${p.beatA}↔${p.beatB} consecutivos demasiado similares: SSIM=${p.ssim}, pHash=${p.phashSimilitud} (umbral SSIM ${umbralSsim}, pHash ${umbralPhash}).`
  );

  return {
    version: 'auditoria_similitud_visual/1',
    video: rutaVideo.startsWith(RAIZ_REPO + path.sep) ? rutaRelativa(rutaVideo) : rutaVideo,
    duracionSeg: Number(duracion.toFixed(3)),
    umbrales: { ssim: umbralSsim, phashSimilitud: umbralPhash },
    beats: analizados.map((b) => ({
      id: b.id,
      tMuestraSeg: Number(b.tMuestraSeg.toFixed(3)),
      phash: `0x${b.hash.toString(16).padStart(16, '0')}`,
    })),
    resumen: {
      aprobado: motivos.length === 0,
      beatsAnalizados: analizados.length,
      paresConsecutivos: Math.max(0, analizados.length - 1),
      paresSimilaresConsecutivos: consecutivosSimilares.length,
      paresSimilaresNoConsecutivos: noConsecutivosSimilares.length,
    },
    motivos,
    consecutivosSimilares,
    noConsecutivosSimilares: noConsecutivosSimilares.slice(0, 30),
    pares: pares.map((p) => ({ ...p, consecutivo: undefined })),
  };
}

async function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.ayuda) {
    ayuda();
    return;
  }
  const limites = cargarLimitesDuros();
  const umbralSsim =
    Number.isFinite(args.umbralSsim) && args.umbralSsim > 0
      ? args.umbralSsim
      : Number(limites?.accesibilidad?.similitudMaximaSSIM ?? 0.92);
  const umbralPhash =
    Number.isFinite(args.umbralPhash) && args.umbralPhash > 0
      ? args.umbralPhash
      : Number(limites?.accesibilidad?.similitudMaximaPHash ?? 0.92);

  let rutas = null;
  let rutaVideo = null;
  if (args.video) {
    rutaVideo = path.isAbsolute(args.video) ? args.video : path.resolve(process.cwd(), args.video);
    if (args.proyecto) rutas = resolverRutasProyecto(args.proyecto);
  } else {
    if (!args.proyecto) throw new Error('Indica --proyecto=<id> o --video=<ruta.mp4>.');
    rutas = resolverRutasProyecto(args.proyecto);
    rutaVideo = args.movimientoReducido
      ? path.join(rutas.carpetaSalida, `${rutas.nombreBase}_movimiento_reducido.mp4`)
      : rutas.archivoVideo;
  }
  if (!fs.existsSync(rutaVideo)) {
    throw new Error(
      `No existe el video ${rutaVideo}. Renderiza primero: npm run render -- --proyecto=${args.proyecto || '<id>'}`
    );
  }
  const proyecto = args.proyecto || rutas?.id || path.basename(rutaVideo).replace(/\.[^.]+$/, '');
  const informe = await analizarSimilitud({ rutaVideo, rutas, umbralSsim, umbralPhash });
  const salida = { ...informe, proyecto, generadoEn: new Date().toISOString() };

  if (!args.sinGuardar && rutas) {
    const nombre = args.movimientoReducido
      ? 'auditoria_similitud_visual_movimiento_reducido.json'
      : 'auditoria_similitud_visual.json';
    const rutaInforme = path.join(rutas.carpetaSalida, nombre);
    fs.mkdirSync(rutas.carpetaSalida, { recursive: true });
    fs.writeFileSync(rutaInforme, `${JSON.stringify(salida, null, 2)}\n`, 'utf8');
    salida.archivoInforme = rutaRelativa(rutaInforme);
  }

  if (args.json) {
    console.log(JSON.stringify(salida, null, 2));
  } else {
    const r = salida.resumen;
    console.log(
      `[similitud] ${proyecto}: ${r.aprobado ? 'OK' : 'FALLO'} · ${r.beatsAnalizados} beats · ` +
        `${r.paresSimilaresConsecutivos} par(es) consecutivo(s) similar(es) · ${r.paresSimilaresNoConsecutivos} no consecutivo(s)`
    );
    if (salida.archivoInforme) console.log(`[similitud] Informe: ${salida.archivoInforme}`);
    for (const m of salida.motivos) console.log(`  - ${m}`);
  }
  if (!salida.resumen.aprobado) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  main().catch((err) => {
    console.error('[similitud] Error:', err.message);
    process.exit(1);
  });
}
