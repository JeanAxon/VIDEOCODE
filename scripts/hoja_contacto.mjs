#!/usr/bin/env node
// Extrae el fotograma 0 y una hoja de contacto de N fotogramas (15 por defecto)
// distribuidos a lo largo del MP4 final. Guarda:
//   salida/<id>/frame_0.png
//   salida/<id>/hoja_contacto.png
//   salida/<id>/hoja_contacto.json
//
// Uso:
//   node scripts/hoja_contacto.mjs --proyecto=<id> [--movimiento-reducido]
//   Flags: [--video=<ruta>] [--cuadros=15] [--directorio=<ruta>] [--json]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  RAIZ_REPO,
  resolverRutasProyecto,
  leerJsonOpcional,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { cargarLimitesDuros } from './limites_duros.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parsearArgs(argv) {
  const r = {
    proyecto: null,
    video: null,
    movimientoReducido: false,
    cuadros: null,
    directorio: null,
    json: false,
    ayuda: false,
  };
  for (const a of argv) {
    if (a === '--json') r.json = true;
    else if (a === '--movimiento-reducido') r.movimientoReducido = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--video=')) r.video = a.slice('--video='.length).trim();
    else if (a.startsWith('--cuadros=')) r.cuadros = Number(a.slice('--cuadros='.length));
    else if (a.startsWith('--directorio=')) r.directorio = a.slice('--directorio='.length).trim();
  }
  return r;
}

function ayuda() {
  console.log(`Hoja de contacto y fotograma 0

Uso:
  node scripts/hoja_contacto.mjs --proyecto=<id> [--movimiento-reducido]
  node scripts/hoja_contacto.mjs --proyecto=<id> --video=<ruta.mp4>
Opciones:
  --cuadros=15          número de fotogramas de la hoja (4..30)
  --directorio=<ruta>   carpeta de salida (por defecto salida/<id>/)
  --json                imprime el informe JSON
`);
}

function duracionVideo(rutaVideo) {
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', rutaVideo],
    { encoding: 'utf8' }
  );
  if (r.error) throw new Error(`No se pudo ejecutar ffprobe: ${r.error.message}`);
  const d = Number(String(r.stdout || '').trim());
  if (!Number.isFinite(d) || d <= 0) throw new Error('ffprobe no devolvió una duración válida.');
  return d;
}

function extraerPng(rutaVideo, tSeg, rutaPng, escala = null) {
  const vf = escala ? `scale=${escala}` : 'null';
  const args = ['-v', 'error', '-y'];
  if (tSeg > 0) args.push('-ss', String(tSeg));
  args.push('-i', rutaVideo, '-frames:v', '1', '-vf', vf, rutaPng);
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.error) throw new Error(`ffmpeg no disponible: ${r.error.message}`);
  if (r.status !== 0 || !fs.existsSync(rutaPng)) {
    throw new Error(`No se pudo extraer el fotograma en t=${tSeg}s: ${(r.stderr || '').trim().slice(0, 300)}`);
  }
}

function medirLumaPng(rutaPng) {
  const r = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-i', rutaPng, '-vf', 'scale=32:32:flags=area,format=gray', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'],
    { encoding: 'buffer', maxBuffer: 1024 * 1024 }
  );
  if (r.status !== 0 || !r.stdout || r.stdout.length < 1024) return null;
  let suma = 0;
  let suma2 = 0;
  for (let i = 0; i < 1024; i += 1) {
    const v = r.stdout[i] / 255;
    suma += v;
    suma2 += v * v;
  }
  const media = suma / 1024;
  const varianza = Math.max(0, suma2 / 1024 - media * media);
  return { media: Number(media.toFixed(3)), desviacion: Number(Math.sqrt(varianza).toFixed(3)) };
}

function beatEnTiempo(tiempos, tSeg) {
  const beats = Array.isArray(tiempos?.beats) ? tiempos.beats : [];
  const b = beats.find((x) => {
    const ini = Number(x.inicioSeg ?? 0);
    const fin = Number(x.finSeg ?? ini + Number(x.duracionSeg ?? 0));
    return tSeg >= ini && tSeg < fin;
  });
  return b?.id ? String(b.id) : null;
}

async function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.ayuda) {
    ayuda();
    return;
  }
  const limites = cargarLimitesDuros();
  const cuadrosPorDefecto = Number(limites?.accesibilidad?.cuadrosHojaContacto ?? 15);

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
  const cantidad = Math.max(
    4,
    Math.min(
      30,
      Number.isFinite(args.cuadros) && args.cuadros > 0 ? Math.floor(args.cuadros) : Math.floor(cuadrosPorDefecto)
    )
  );
  const dirSalida = args.directorio
    ? path.isAbsolute(args.directorio)
      ? args.directorio
      : path.resolve(process.cwd(), args.directorio)
    : rutas.carpetaSalida;
  fs.mkdirSync(dirSalida, { recursive: true });

  const duracion = duracionVideo(rutaVideo);
  const tiempos = rutas ? leerJsonOpcional(rutas.archivoAudioTiempos) : null;

  // 1) Fotograma 0 real.
  const rutaFrame0 = path.join(dirSalida, 'frame_0.png');
  extraerPng(rutaVideo, 0, rutaFrame0);
  const lumaFrame0 = medirLumaPng(rutaFrame0);

  // 2) Fotogramas de la hoja de contacto.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'videocode_hoja_'));
  const columnas = Math.min(5, cantidad);
  const filas = Math.ceil(cantidad / columnas);
  const muestras = [];
  try {
    for (let i = 0; i < cantidad; i += 1) {
      const tSeg = Math.max(
        0,
        Math.min(duracion - 0.02, ((i + 0.5) * duracion) / cantidad)
      );
      const rutaTmp = path.join(tmp, `f_${String(i + 1).padStart(2, '0')}.png`);
      extraerPng(rutaVideo, tSeg, rutaTmp, '240:-2');
      const luma = medirLumaPng(rutaTmp);
      muestras.push({
        indice: i + 1,
        tSeg: Number(tSeg.toFixed(3)),
        beat: beatEnTiempo(tiempos, tSeg),
        luminanciaMedia: luma?.media ?? null,
        contrasteLuma: luma?.desviacion ?? null,
      });
    }
    // Si la cuadrícula no se llena exacta, repetir el último cuadro para que tile cierre.
    const totalCeldas = columnas * filas;
    if (totalCeldas > cantidad) {
      const ultimo = path.join(tmp, `f_${String(cantidad).padStart(2, '0')}.png`);
      for (let i = cantidad + 1; i <= totalCeldas; i += 1) {
        fs.copyFileSync(ultimo, path.join(tmp, `f_${String(i).padStart(2, '0')}.png`));
      }
    }
    const rutaHoja = path.join(dirSalida, 'hoja_contacto.png');
    const patron = path.join(tmp, 'f_%02d.png');
    const filtroTile = `tile=${columnas}x${filas}:padding=8:margin=8:color=0x141414`;
    const rTile = spawnSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-framerate',
        '1',
        '-start_number',
        '1',
        '-i',
        patron,
        '-frames:v',
        '1',
        '-vf',
        filtroTile,
        rutaHoja,
      ],
      { encoding: 'utf8' }
    );
    if (rTile.error) throw new Error(`ffmpeg no disponible: ${rTile.error.message}`);
    if (rTile.status !== 0 || !fs.existsSync(rutaHoja)) {
      throw new Error(`No se pudo montar la hoja de contacto: ${(rTile.stderr || '').trim().slice(0, 300)}`);
    }

    const frame0PosibleVacio = !lumaFrame0 || lumaFrame0.media < 0.05 || lumaFrame0.desviacion < 0.015;
    const informe = {
      version: 'hoja_contacto/1',
      proyecto,
      generadoEn: new Date().toISOString(),
      video: rutaVideo.startsWith(RAIZ_REPO + path.sep) ? rutaRelativa(rutaVideo) : rutaVideo,
      duracionSeg: Number(duracion.toFixed(3)),
      cuadros: cantidad,
      columnas,
      filas,
      celdasRelleno: Math.max(0, columnas * filas - cantidad),
      frame0: {
        archivo: rutaFrame0.startsWith(RAIZ_REPO + path.sep) ? rutaRelativa(rutaFrame0) : rutaFrame0,
        luminanciaMedia: lumaFrame0?.media ?? null,
        contrasteLuma: lumaFrame0?.desviacion ?? null,
        posibleVacio: frame0PosibleVacio,
        nota: 'Revisar visualmente que el frame 0 contenga la pregunta/conflicto (no solo fondo).',
      },
      hoja: {
        archivo: rutaHoja.startsWith(RAIZ_REPO + path.sep) ? rutaRelativa(rutaHoja) : rutaHoja,
        muestras,
      },
    };
    const rutaJson = path.join(dirSalida, 'hoja_contacto.json');
    fs.writeFileSync(rutaJson, `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
    informe.archivoInforme = rutaJson.startsWith(RAIZ_REPO + path.sep) ? rutaRelativa(rutaJson) : rutaJson;

    if (args.json) {
      console.log(JSON.stringify(informe, null, 2));
    } else {
      console.log(
        `[hoja_contacto] ${proyecto}: frame 0 + ${cantidad} cuadros (${columnas}×${filas}) · ${informe.duracionSeg}s`
      );
      console.log(`[hoja_contacto] frame: ${informe.frame0.archivo}`);
      console.log(`[hoja_contacto] hoja:  ${informe.hoja.archivo}`);
      console.log(`[hoja_contacto] informe: ${informe.archivoInforme}`);
      if (informe.frame0.posibleVacio) {
        console.log('[hoja_contacto] AVISO: el frame 0 parece casi vacío/oscuro; revisar que muestre la pregunta o el conflicto inicial.');
      }
    }
  } finally {
    try {
      fs.rmSync(tmp, { recursive: true, force: true });
    } catch {
      /* limpieza best-effort */
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  main().catch((err) => {
    console.error('[hoja_contacto] Error:', err.message);
    process.exit(1);
  });
}
