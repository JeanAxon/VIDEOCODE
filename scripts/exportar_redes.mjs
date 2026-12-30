#!/usr/bin/env node
// Caja de herramientas FFmpeg post-render para VIDEOCODE (100 % local, 0 tokens).
// Genera copias optimizadas por red (Facebook Reels, TikTok, YouTube Shorts, WhatsApp),
// teasers cortos con fade limpio y portadas en PNG/JPG desde cualquier segundo.
//
// Uso:
//   npm run exportar:redes -- --proyecto=<id> --perfiles=facebook,tiktok,shorts
//   npm run exportar:redes -- --proyecto=<id> --teaser=18 --portada-seg=0.5
//   npm run exportar:redes -- --proyecto=<id> --teaser-beats=3 --perfiles=whatsapp
//   npm run exportar:redes -- --proyecto=<id> --seco

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { exigirOficial } from './pruebas.mjs';
import { COLCHON_BITS, GRUPO_CERRADO, TECHO_BITS } from './calidad_entrega.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_REPO = path.resolve(__dirname, '..');

const PERFILES_RED = {
  facebook: {
    sufijo: 'facebook_reels',
    ancho: 1080,
    alto: 1920,
    // Facebook vuelve a comprimir lo que se sube: su copia va casi sin pérdida para no sumar otra encima.
    crf: '14',
    maxrate: TECHO_BITS,
    bufsize: COLCHON_BITS,
    perfilH264: 'high',
    audioBitrate: '256k',
    descripcion: 'Facebook Reels 1080x1920 H.264 High BT.709, máxima calidad',
  },
  tiktok: {
    sufijo: 'tiktok',
    ancho: 1080,
    alto: 1920,
    crf: '19',
    maxrate: '8M',
    bufsize: '16M',
    perfilH264: 'high',
    audioBitrate: '192k',
    descripcion: 'TikTok 1080x1920 H.264 High BT.709 + AAC 192k',
  },
  shorts: {
    sufijo: 'youtube_shorts',
    ancho: 1080,
    alto: 1920,
    crf: '17',
    maxrate: '12M',
    bufsize: '24M',
    perfilH264: 'high',
    audioBitrate: '192k',
    descripcion: 'YouTube Shorts 1080x1920 H.264 High BT.709 + AAC 192k',
  },
  whatsapp: {
    sufijo: 'whatsapp_ligero',
    ancho: 720,
    alto: 1280,
    crf: '26',
    maxrate: '2500k',
    bufsize: '5000k',
    perfilH264: 'main',
    audioBitrate: '128k',
    descripcion: 'Revisión ligera móvil 720x1280 H.264 Main + AAC 128k',
  },
};

function parsearArgs(argv) {
  const args = {
    proyecto: null,
    entrada: null,
    perfiles: [],
    teaserSeg: null,
    teaserBeats: null,
    portadaSeg: null,
    seco: false,
    ayuda: false,
  };

  for (const a of argv) {
    if (a === '--seco') args.seco = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') args.ayuda = true;
    else if (a === '--teaser') args.teaserSeg = 18;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--entrada=')) args.entrada = a.slice('--entrada='.length).trim();
    else if (a.startsWith('--perfiles=')) {
      const lista = a.slice('--perfiles='.length).trim().toLowerCase();
      if (lista === 'todos') {
        args.perfiles = Object.keys(PERFILES_RED);
      } else if (lista && lista !== 'ninguno') {
        args.perfiles = lista.split(',').map((s) => s.trim()).filter(Boolean);
      }
    } else if (a.startsWith('--teaser=')) {
      const val = Number(a.slice('--teaser='.length).trim());
      if (Number.isFinite(val) && val > 1) args.teaserSeg = val;
    } else if (a.startsWith('--teaser-beats=')) {
      const val = Number.parseInt(a.slice('--teaser-beats='.length).trim(), 10);
      if (Number.isFinite(val) && val > 0) args.teaserBeats = val;
    } else if (a.startsWith('--portada-seg=')) {
      const val = Number(a.slice('--portada-seg='.length).trim());
      if (Number.isFinite(val) && val >= 0) args.portadaSeg = val;
    }
  }

  // Sin `--perfiles` ni teaser salen los 3 perfiles principales y la portada. Elegir solo el segundo de la
  // portada no quita las versiones: para la portada sola, `--perfiles=ninguno`.
  const eligioPerfiles = argv.some((a) => a.startsWith('--perfiles='));
  if (!eligioPerfiles && args.teaserSeg === null && args.teaserBeats === null) {
    args.perfiles = ['facebook', 'tiktok', 'shorts'];
    args.portadaSeg ??= 0.5;
  }

  return args;
}

function resolverDuracionTeaserPorBeats(idProyecto, nBeats) {
  const rutaTiempos = path.join(RAIZ_REPO, 'salida', idProyecto, 'audio_tiempos.json');
  if (!fs.existsSync(rutaTiempos)) return null;
  try {
    const datos = JSON.parse(fs.readFileSync(rutaTiempos, 'utf8'));
    const lista = Array.isArray(datos?.beats) ? datos.beats : [];
    if (lista.length === 0) return null;
    const limite = Math.min(nBeats, lista.length);
    const ultimo = lista[limite - 1];
    const fin = Number(ultimo?.finSeg ?? ultimo?.fin_seg ?? 0);
    if (fin > 1) return Number(fin.toFixed(2));
    const suma = lista
      .slice(0, limite)
      .reduce((acc, b) => acc + Number(b?.duracionSeg ?? b?.duracion_seg ?? 0), 0);
    return suma > 1 ? Number(suma.toFixed(2)) : null;
  } catch {
    return null;
  }
}

function ejecutarFfmpeg(ffmpegArgs, etiqueta, seco) {
  if (seco) {
    console.log(`[seco] ${etiqueta}:`);
    console.log(`  ffmpeg ${ffmpegArgs.join(' ')}`);
    return true;
  }
  console.log(`[ffmpeg] ${etiqueta}...`);
  const res = spawnSync('ffmpeg', ffmpegArgs, { stdio: 'inherit' });
  if (res.error) {
    console.error(`Error al invocar ffmpeg (${etiqueta}): ${res.error.message}`);
    return false;
  }
  if (res.status !== 0) {
    console.error(`ffmpeg terminó con código ${res.status} en: ${etiqueta}`);
    return false;
  }
  return true;
}

/** ¿Sabe este ffmpeg comprimir con la gráfica NVIDIA? En Colab baja de unos 80 s a unos 15 s por copia. */
function hayNvenc() {
  const res = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8', timeout: 8000 });
  return res.status === 0 && /\bh264_nvenc\b/.test(res.stdout);
}

// La escala de calidad no es la misma: con 7 puntos más, la gráfica da el mismo peso y parecido (medido el 26-12-2026: SSIM 0.995 en ambos).
const COMPRESORES = {
  nvenc: (cfg) => ['-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', String(Number(cfg.crf) + 7), '-b:v', '0', '-spatial-aq', '1', '-temporal-aq', '1'],
  x264: (cfg) => ['-c:v', 'libx264', '-crf', cfg.crf, '-preset', 'medium'],
};

/** Datos del original que cambian cómo se copia: su color y si el audio ya sirve tal cual. */
function mirarOriginal(ruta) {
  const res = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,profile,width,sample_rate,channels,color_space,color_range', '-of', 'json', ruta], { encoding: 'utf8' });
  let pistas = [];
  try { pistas = JSON.parse(res.stdout).streams || []; } catch { /* sin datos: se convierte todo */ }
  const v = pistas.find((p) => p.codec_type === 'video') || {};
  const a = pistas.find((p) => p.codec_type === 'audio') || {};
  return {
    // Los videos de Flash 3D hechos en Colab antes del 28-12-2026 llevan color BT.709 con la etiqueta vieja: se corrige la etiqueta, no el color.
    etiquetaVieja: v.width === 1080 && v.color_range === 'tv' && v.color_space === 'bt470bg',
    audioListo: a.codec_name === 'aac' && a.profile === 'LC' && Number(a.sample_rate) === 48000 && a.channels === 2,
  };
}

function mostrarAyuda() {
  console.log(`Uso: npm run exportar:redes -- --proyecto=<id> [opciones]

Opciones:
  --perfiles=<lista>    Perfiles separados por coma: facebook,tiktok,shorts,whatsapp,todos,ninguno
                        (por defecto si no hay otras flags: facebook,tiktok,shorts + portada 0.5s)
  --teaser[=<seg>]      Genera teaser corto con fade-out de 0.45 s (por defecto 18 s)
  --teaser-beats=<N>    Calcula duración del teaser usando los primeros N beats de audio_tiempos.json
  --portada-seg=<seg>   Extrae portada PNG y JPG en el segundo indicado (ej. 0.5)
  --entrada=<ruta.mp4>  Usa un MP4 distinto a salida/<id>/<id>.mp4
  --seco                Muestra comandos FFmpeg sin ejecutarlos
`);
}

function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.ayuda || !args.proyecto) {
    mostrarAyuda();
    process.exit(args.ayuda ? 0 : 1);
  }

  const idProyecto = args.proyecto;
  const rutaEntrada = args.entrada
    ? path.resolve(args.entrada)
    : path.join(RAIZ_REPO, 'salida', idProyecto, `${idProyecto}.mp4`);

  if (!args.seco && !fs.existsSync(rutaEntrada)) {
    console.error(`Error: no existe el video de entrada ${rutaEntrada}. Renderiza primero con npm run render:rapido -- --proyecto=${idProyecto}`);
    process.exit(1);
  }

  const dirExportes = path.join(RAIZ_REPO, 'salida', idProyecto, 'exportes');
  if (!args.seco) {
    fs.mkdirSync(dirExportes, { recursive: true });
  }

  let todoOk = true;

  // 1) Perfiles optimizados por plataforma
  const conNvenc = args.perfiles.length > 0 && hayNvenc();
  const original = mirarOriginal(rutaEntrada);
  const color = `${original.etiquetaVieja ? 'setparams=colorspace=bt709,' : ''}`;
  for (const clave of args.perfiles) {
    const cfg = PERFILES_RED[clave];
    if (!cfg) {
      console.error(`Perfil desconocido: "${clave}". Disponibles: ${Object.keys(PERFILES_RED).join(', ')}`);
      todoOk = false;
      continue;
    }
    const salida = path.join(dirExportes, `${idProyecto}_${cfg.sufijo}.mp4`);
    const vf = `${color}scale=${cfg.ancho}:${cfg.alto}:flags=lanczos:force_original_aspect_ratio=decrease:out_color_matrix=bt709:out_range=tv,pad=${cfg.ancho}:${cfg.alto}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709`;
    const exportar = (compresor) => ejecutarFfmpeg(
      [
        '-y',
        '-i', rutaEntrada,
        '-vf', vf,
        ...COMPRESORES[compresor](cfg),
        ...GRUPO_CERRADO[compresor],
        '-profile:v', cfg.perfilH264,
        '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709',
        '-color_primaries', 'bt709',
        '-color_trc', 'bt709',
        '-maxrate', cfg.maxrate,
        '-bufsize', cfg.bufsize,
        // El audio que ya cumple se copia tal cual: volver a comprimirlo solo le quitaría calidad.
        ...(original.audioListo && clave !== 'whatsapp' ? ['-c:a', 'copy'] : ['-c:a', 'aac', '-b:a', cfg.audioBitrate, '-ar', '48000', '-ac', '2']),
        '-movflags', '+faststart',
        salida,
      ],
      `${cfg.descripcion} -> ${path.relative(RAIZ_REPO, salida)}`,
      args.seco
    );
    // Si la gráfica no responde, se comprime con el procesador, como siempre.
    const ok = (conNvenc && exportar('nvenc')) || exportar('x264');
    if (!ok) todoOk = false;
  }

  // 2) Teaser corto con fade-out de video y audio
  let durTeaser = args.teaserSeg;
  if (args.teaserBeats !== null) {
    const calculado = resolverDuracionTeaserPorBeats(idProyecto, args.teaserBeats);
    if (calculado) {
      durTeaser = calculado;
      console.log(`[teaser] Primeros ${args.teaserBeats} beats = ${durTeaser} s (desde audio_tiempos.json).`);
    } else {
      durTeaser = durTeaser || 18;
      console.warn(`[teaser] No se pudo leer audio_tiempos.json; usando ${durTeaser} s.`);
    }
  }
  if (durTeaser !== null) {
    const fadeDur = 0.45;
    const inicioFade = Math.max(0.2, Number((durTeaser - fadeDur).toFixed(2)));
    const salidaTeaser = path.join(dirExportes, `${idProyecto}_teaser_${Math.round(durTeaser)}s.mp4`);
    const ok = ejecutarFfmpeg(
      [
        '-y',
        '-i', rutaEntrada,
        '-t', String(durTeaser),
        '-vf', `fade=t=out:st=${inicioFade}:d=${fadeDur}`,
        '-af', `afade=t=out:st=${inicioFade}:d=${fadeDur}`,
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-crf', '18',
        '-preset', 'medium',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-ar', '48000',
        '-movflags', '+faststart',
        salidaTeaser,
      ],
      `Teaser ${durTeaser}s -> ${path.relative(RAIZ_REPO, salidaTeaser)}`,
      args.seco
    );
    if (!ok) todoOk = false;
  }

  // 3) Portada PNG + JPG en segundo exacto
  if (args.portadaSeg !== null) {
    const salidaPng = path.join(dirExportes, `${idProyecto}_portada.png`);
    const salidaJpg = path.join(dirExportes, `${idProyecto}_portada.jpg`);
    const okPng = ejecutarFfmpeg(
      ['-y', '-ss', String(args.portadaSeg), '-i', rutaEntrada, '-frames:v', '1', salidaPng],
      `Portada PNG (${args.portadaSeg}s) -> ${path.relative(RAIZ_REPO, salidaPng)}`,
      args.seco
    );
    const okJpg = ejecutarFfmpeg(
      ['-y', '-ss', String(args.portadaSeg), '-i', rutaEntrada, '-frames:v', '1', '-q:v', '2', salidaJpg],
      `Portada JPG (${args.portadaSeg}s) -> ${path.relative(RAIZ_REPO, salidaJpg)}`,
      args.seco
    );
    if (!okPng || !okJpg) todoOk = false;
  }

  if (!todoOk) process.exit(1);
  console.log(`Exportación finalizada en: salida/${idProyecto}/exportes/`);
}

exigirOficial((process.argv.find((a) => a.startsWith('--proyecto=')) || '').slice(11));
if (!process.argv.includes('--seco')) await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
main();
