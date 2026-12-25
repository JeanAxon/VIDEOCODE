#!/usr/bin/env node
// Verificador dinámico de parpadeo/flash (WCAG 2.2 — 2.3.1, máximo 3 flashes/s).
// Decodifica el MP4 con ffmpeg a gris de baja resolución, mide el cambio de luminancia
// entre fotogramas consecutivos y cuenta pares de cambios opuestos (flashes) en
// ventanas deslizantes de 1 segundo.
//
// Uso:
//   node scripts/auditoria_flashes.mjs --proyecto=<id> [--movimiento-reducido]
//   node scripts/auditoria_flashes.mjs --video=<ruta.mp4> [--proyecto=<id>]
//   Flags: [--json] [--sin-guardar] [--umbral-luma=0.10] [--fps-muestreo=30]
//
// Guarda salida/<id>/auditoria_flashes.json (o *_movimiento_reducido.json) y sale con
// código 1 si se supera el máximo de flashes por segundo.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO, resolverRutasProyecto, rutaRelativaRepo as rutaRelativa } from './nucleo_proyectos.mjs';
import { cargarLimitesDuros } from './limites_duros.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANCHO_MUESTRA = 90;
const ALTO_MUESTRA = 160;
const BYTES_FOTOGRAMA = ANCHO_MUESTRA * ALTO_MUESTRA;

function parsearArgs(argv) {
  const r = {
    proyecto: null,
    video: null,
    movimientoReducido: false,
    json: false,
    sinGuardar: false,
    umbralLuma: null,
    fpsMuestreo: null,
    ayuda: false,
  };
  for (const a of argv) {
    if (a === '--json') r.json = true;
    else if (a === '--sin-guardar') r.sinGuardar = true;
    else if (a === '--movimiento-reducido') r.movimientoReducido = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--video=')) r.video = a.slice('--video='.length).trim();
    else if (a.startsWith('--umbral-luma=')) r.umbralLuma = Number(a.slice('--umbral-luma='.length));
    else if (a.startsWith('--fps-muestreo=')) r.fpsMuestreo = Number(a.slice('--fps-muestreo='.length));
  }
  return r;
}

function ayuda() {
  console.log(`Verificador de flashes (WCAG 2.2, 2.3.1)

Uso:
  node scripts/auditoria_flashes.mjs --proyecto=<id> [--movimiento-reducido]
  node scripts/auditoria_flashes.mjs --video=<ruta.mp4> [--proyecto=<id>]
Opciones:
  --json              imprime el informe JSON
  --sin-guardar       no escribe salida/<id>/auditoria_flashes.json
  --umbral-luma=0.10  cambio mínimo de luminancia relativa (0..1) por transición
  --fps-muestreo=30   fotogramas por segundo a analizar (por defecto ≈ fps real, máx. 30)
`);
}

function rutaVideoProyecto(rutas, movimientoReducido) {
  if (movimientoReducido) {
    const rutaReducida = path.join(rutas.carpetaSalida, `${rutas.nombreBase}_movimiento_reducido.mp4`);
    if (fs.existsSync(rutaReducida)) return rutaReducida;
    throw new Error(
      `No existe ${rutaRelativa(rutaReducida)}. Generalo con: npm run render -- --proyecto=${rutas.id} --movimiento-reducido`
    );
  }
  return rutas.archivoVideo;
}

function sondearVideo(rutaVideo) {
  const r = spawnSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height,r_frame_rate,avg_frame_rate,nb_frames:format=duration',
      '-of',
      'json',
      rutaVideo,
    ],
    { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }
  );
  if (r.error) throw new Error(`No se pudo ejecutar ffprobe: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffprobe falló (${r.status}): ${(r.stderr || '').trim()}`);
  const datos = JSON.parse(r.stdout || '{}');
  const stream = datos.streams?.[0] || {};
  const tasa = String(stream.avg_frame_rate || stream.r_frame_rate || '30/1');
  const [num, den] = tasa.split('/').map(Number);
  const fps = den && Number.isFinite(num / den) && num / den > 0 ? num / den : 30;
  return {
    duracionSeg: Number(datos.format?.duration ?? 0) || null,
    fps,
    ancho: Number(stream.width ?? 0) || null,
    alto: Number(stream.height ?? 0) || null,
  };
}

function analizarFlashes({ rutaVideo, umbralLuma, fpsMuestreoSolicitado, maxPorSegundo }) {
  const meta = sondearVideo(rutaVideo);
  const fpsMuestreo = Math.max(
    5,
    Number.isFinite(fpsMuestreoSolicitado) && fpsMuestreoSolicitado > 0
      ? Math.min(60, fpsMuestreoSolicitado)
      : Math.min(30, meta.fps || 30)
  );
  const filtro = `fps=${fpsMuestreo},scale=${ANCHO_MUESTRA}:${ALTO_MUESTRA}:flags=area,format=gray`;
  const r = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-i', rutaVideo, '-vf', filtro, '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'],
    { maxBuffer: 512 * 1024 * 1024, encoding: 'buffer' }
  );
  if (r.error) throw new Error(`No se pudo ejecutar ffmpeg: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg falló (${r.status}): ${String(r.stderr || '').slice(0, 400)}`);
  const bytes = r.stdout;
  if (!bytes || bytes.length < BYTES_FOTOGRAMA) throw new Error('El video no produjo fotogramas analizables.');
  const totalFotogramas = Math.floor(bytes.length / BYTES_FOTOGRAMA);
  const duracion = meta.duracionSeg || totalFotogramas / fpsMuestreo;

  const luminancias = new Float32Array(totalFotogramas);
  for (let f = 0; f < totalFotogramas; f += 1) {
    const base = f * BYTES_FOTOGRAMA;
    let suma = 0;
    for (let i = 0; i < BYTES_FOTOGRAMA; i += 1) suma += bytes[base + i];
    luminancias[f] = suma / (BYTES_FOTOGRAMA * 255);
  }

  const transiciones = [];
  const flashes = [];
  let previaLuma = luminancias[0];
  let previaDireccion = 0;
  let previaTransicion = null;

  for (let f = 1; f < totalFotogramas; f += 1) {
    const luma = luminancias[f];
    const baseActual = f * BYTES_FOTOGRAMA;
    const basePrevia = (f - 1) * BYTES_FOTOGRAMA;
    let sumaPos = 0;
    let sumaNeg = 0;
    let pixelesCambiados = 0;
    for (let i = 0; i < BYTES_FOTOGRAMA; i += 1) {
      const d = (bytes[baseActual + i] - bytes[basePrevia + i]) / 255;
      const abs = Math.abs(d);
      if (abs >= 0.10) pixelesCambiados += 1;
      if (abs >= umbralLuma * 0.5) {
        if (d > 0) sumaPos += d;
        else sumaNeg += -d;
      }
    }
    const deltaMedio = luma - previaLuma;
    const cambioMedioAbs = (sumaPos + sumaNeg) / BYTES_FOTOGRAMA;
    const areaCambiada = pixelesCambiados / BYTES_FOTOGRAMA;
    const amplitud = Math.max(Math.abs(deltaMedio), cambioMedioAbs);
    const lumaOscura = Math.min(previaLuma, luma);
    const cambioSignificativo = amplitud >= umbralLuma && lumaOscura < 0.80;

    if (cambioSignificativo) {
      let direccion = 0;
      if (Math.abs(deltaMedio) >= umbralLuma * 0.5) direccion = Math.sign(deltaMedio);
      else if (sumaPos !== sumaNeg) direccion = Math.sign(sumaPos - sumaNeg);
      else direccion = Math.sign(deltaMedio) || 1;

      const t = f / fpsMuestreo;
      const transicion = {
        fotograma: f,
        tSeg: Number(t.toFixed(3)),
        direccion: direccion > 0 ? 'sube' : 'baja',
        amplitud: Number(amplitud.toFixed(3)),
        deltaMedio: Number(deltaMedio.toFixed(3)),
        areaCambiadaPct: Number((areaCambiada * 100).toFixed(1)),
      };
      transiciones.push(transicion);

      if (previaTransicion && previaDireccion !== 0 && direccion !== previaDireccion) {
        flashes.push({
          tSeg: transicion.tSeg,
          inicioSeg: previaTransicion.tSeg,
          direccionPrevia: previaTransicion.direccion,
          direccion: transicion.direccion,
          amplitudMin: Number(Math.min(previaTransicion.amplitud, transicion.amplitud).toFixed(3)),
          amplitudMax: Number(Math.max(previaTransicion.amplitud, transicion.amplitud).toFixed(3)),
        });
      }
      previaDireccion = direccion;
      previaTransicion = transicion;
    }
    previaLuma = luma;
  }

  // Máximo de flashes en cualquier ventana deslizante de 1 segundo.
  let maxFlashesVentana = 0;
  let peorInicio = null;
  for (let i = 0; i < flashes.length; i += 1) {
    let j = i;
    while (j < flashes.length && flashes[j].tSeg - flashes[i].tSeg < 1.0) j += 1;
    const cuenta = j - i;
    if (cuenta > maxFlashesVentana) {
      maxFlashesVentana = cuenta;
      peorInicio = flashes[i].tSeg;
    }
  }
  let maxTransicionesVentana = 0;
  for (let i = 0; i < transiciones.length; i += 1) {
    let j = i;
    while (j < transiciones.length && transiciones[j].tSeg - transiciones[i].tSeg < 1.0) j += 1;
    maxTransicionesVentana = Math.max(maxTransicionesVentana, j - i);
  }

  const motivos = [];
  if (maxFlashesVentana > maxPorSegundo) {
    motivos.push(
      `Se detectaron ${maxFlashesVentana} flashes en una ventana de 1 s (máximo WCAG 2.3.1: ${maxPorSegundo}/s), cerca de t=${peorInicio ?? 0}s.`
    );
  }

  return {
    version: 'auditoria_flashes/1',
    muestreo: {
      fps: fpsMuestreo,
      ancho: ANCHO_MUESTRA,
      alto: ALTO_MUESTRA,
      fotogramasAnalizados: totalFotogramas,
      duracionVideoSeg: Number(duracion.toFixed(3)),
      umbralLuma,
      maxFlashesPorSegundoPermitido: maxPorSegundo,
    },
    resumen: {
      aprobado: motivos.length === 0,
      flashesTotales: flashes.length,
      flashesPorSegundoMax: maxFlashesVentana,
      ventanaPeorInicioSeg: peorInicio,
      transicionesSignificativas: transiciones.length,
      transicionesPorSegundoMax: maxTransicionesVentana,
    },
    motivos,
    flashes: flashes.slice(0, 500),
    transiciones: transiciones.slice(0, 500),
  };
}

async function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.ayuda) {
    ayuda();
    return;
  }
  const limites = cargarLimitesDuros();
  const maxPorSegundo = Math.max(1, Number(limites?.accesibilidad?.maxFlashesPorSegundo ?? 3));
  const umbralLuma =
    Number.isFinite(args.umbralLuma) && args.umbralLuma > 0 && args.umbralLuma < 1 ? args.umbralLuma : 0.10;

  let rutas = null;
  let rutaVideo = null;
  if (args.video) {
    rutaVideo = path.isAbsolute(args.video) ? args.video : path.resolve(process.cwd(), args.video);
  } else {
    if (!args.proyecto) throw new Error('Indica --proyecto=<id> o --video=<ruta.mp4>.');
    rutas = resolverRutasProyecto(args.proyecto);
    rutaVideo = rutaVideoProyecto(rutas, args.movimientoReducido);
  }
  if (!fs.existsSync(rutaVideo)) {
    throw new Error(
      `No existe el video ${rutaVideo}. Renderiza primero: npm run render -- --proyecto=${args.proyecto || '<id>'}`
    );
  }
  const proyecto = args.proyecto || rutas?.id || path.basename(rutaVideo).replace(/\.[^.]+$/, '');
  const informe = analizarFlashes({
    rutaVideo,
    umbralLuma,
    fpsMuestreoSolicitado: args.fpsMuestreo,
    maxPorSegundo,
  });
  const relVideo = rutaVideo.startsWith(RAIZ_REPO + path.sep) ? rutaRelativa(rutaVideo) : rutaVideo;
  const salida = {
    ...informe,
    proyecto,
    video: relVideo,
    generadoEn: new Date().toISOString(),
  };

  if (!args.sinGuardar && rutas) {
    const nombre = args.movimientoReducido
      ? 'auditoria_flashes_movimiento_reducido.json'
      : 'auditoria_flashes.json';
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
      `[flashes] ${proyecto}: ${r.aprobado ? 'OK' : 'FALLO'} · ${r.flashesPorSegundoMax}/${maxPorSegundo} flashes/s máx · ` +
        `${r.flashesTotales} flash(es) · ${r.transicionesSignificativas} transición(es) significativa(s)`
    );
    if (salida.archivoInforme) console.log(`[flashes] Informe: ${salida.archivoInforme}`);
    for (const m of salida.motivos) console.log(`  - ${m}`);
  }
  if (!salida.resumen.aprobado) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  main().catch((err) => {
    console.error('[flashes] Error:', err.message);
    process.exit(1);
  });
}
