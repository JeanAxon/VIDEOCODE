#!/usr/bin/env node
/**
 * Sincroniza los atributos `data-duration` de todos los elementos `.clip` internos
 * de cada `compositions/beat_NN.html` con la duración real asignada al host en `index.html`.
 *
 * Uso:
 *   node scripts/sincronizar_duraciones_beats.mjs --proyecto=<id> [--simular] [--json]
 *
 * Nota: debe ejecutarse cada vez que se regenere el audio o se actualice `index.html`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolverRutasProyecto, validarIdProyecto } from './nucleo_proyectos.mjs';

function analizarArgumentos(argv) {
  const resultado = {
    proyecto: '',
    simular: false,
    json: false,
    ayuda: false,
  };
  for (const arg of argv) {
    if (arg === '--simular' || arg === '--dry-run') resultado.simular = true;
    else if (arg === '--json') resultado.json = true;
    else if (arg === '--ayuda' || arg === '-h' || arg === '--help') resultado.ayuda = true;
    else if (arg.startsWith('--proyecto=')) resultado.proyecto = arg.slice('--proyecto='.length).trim();
  }
  return resultado;
}

/**
 * Extrae el mapa { idBeat: { duracionStr, archivoRel } } desde `index.html`.
 */
function extraerHostsDesdeIndex(contenidoIndex) {
  const mapa = new Map();
  const regexTag = /<div\b[^>]*>/gi;
  let coincidencia;
  while ((coincidencia = regexTag.exec(contenidoIndex)) !== null) {
    const tag = coincidencia[0];
    const mCompId = tag.match(/\bdata-composition-id\s*=\s*["']([^"']+)["']/i);
    const mDur = tag.match(/\bdata-duration\s*=\s*["']([^"']+)["']/i);
    const mSrc = tag.match(/\bdata-composition-src\s*=\s*["']([^"']+)["']/i);
    if (!mCompId || !mDur || !mSrc) continue;
    const idBeat = mCompId[1].trim();
    if (idBeat === 'main') continue;
    const duracionNum = Number(mDur[1]);
    if (!Number.isFinite(duracionNum) || duracionNum <= 0) continue;
    mapa.set(idBeat, {
      idBeat,
      duracionStr: mDur[1].trim(),
      duracionNum,
      archivoRel: mSrc[1].trim(),
    });
  }
  return mapa;
}

/**
 * Reemplaza `data-duration="..."` en todas las etiquetas que tengan la clase `clip`.
 */
function sincronizarClipsEnHtml(contenidoHtml, duracionObjetivo) {
  let reemplazos = 0;
  let clipsTotales = 0;

  const nuevoHtml = contenidoHtml.replace(/<([a-zA-Z0-9:-]+)\b([^>]*)>/g, (completo, etiqueta, attrs) => {
    const mClase = attrs.match(/\bclass\s*=\s*["']([^"']*)["']/i);
    if (!mClase) return completo;
    const clases = mClase[1].trim().split(/\s+/);
    if (!clases.includes('clip')) return completo;

    clipsTotales += 1;
    const mDur = attrs.match(/\bdata-duration\s*=\s*(["'])([^"']*)\1/i);
    if (!mDur) {
      reemplazos += 1;
      return `<${etiqueta}${attrs} data-duration="${duracionObjetivo}">`;
    }
    if (mDur[2].trim() === duracionObjetivo) {
      return completo;
    }
    reemplazos += 1;
    const nuevosAttrs = attrs.replace(
      /(\bdata-duration\s*=\s*)(["'])([^"']*)\2/i,
      `$1"${duracionObjetivo}"`
    );
    return `<${etiqueta}${nuevosAttrs}>`;
  });

  return { nuevoHtml, reemplazos, clipsTotales };
}

export function sincronizarDuracionesBeats({ proyecto, simular = false } = {}) {
  const idProyecto = validarIdProyecto(proyecto);
  const rutas = resolverRutasProyecto(idProyecto);
  const rutaIndex = path.join(rutas.carpetaProyecto, 'index.html');

  if (!fs.existsSync(rutaIndex)) {
    throw new Error(`No existe index.html en ${rutas.carpetaProyecto}`);
  }

  const contenidoIndex = fs.readFileSync(rutaIndex, 'utf8');
  const hosts = extraerHostsDesdeIndex(contenidoIndex);
  const detalle = [];
  let archivosModificados = 0;
  let clipsActualizados = 0;

  for (const [idBeat, info] of hosts.entries()) {
    const rutaBeat = path.join(rutas.carpetaProyecto, info.archivoRel);
    if (!fs.existsSync(rutaBeat)) {
      detalle.push({ idBeat, archivo: info.archivoRel, estado: 'no_encontrado', reemplazos: 0, clips: 0 });
      continue;
    }
    const htmlOriginal = fs.readFileSync(rutaBeat, 'utf8');
    const { nuevoHtml, reemplazos, clipsTotales } = sincronizarClipsEnHtml(htmlOriginal, info.duracionStr);
    if (reemplazos > 0) {
      archivosModificados += 1;
      clipsActualizados += reemplazos;
      if (!simular) {
        fs.writeFileSync(rutaBeat, nuevoHtml, 'utf8');
      }
    }
    detalle.push({
      idBeat,
      archivo: info.archivoRel,
      duracion: info.duracionStr,
      clips: clipsTotales,
      reemplazos,
      estado: reemplazos > 0 ? (simular ? 'pendiente_simulado' : 'actualizado') : 'sin_cambios',
    });
  }

  return {
    ok: true,
    proyecto: idProyecto,
    simular,
    beatsDetectados: hosts.size,
    archivosModificados,
    clipsActualizados,
    detalle,
  };
}

function main() {
  const args = analizarArgumentos(process.argv.slice(2));
  if (args.ayuda || !args.proyecto) {
    console.log('Uso: node scripts/sincronizar_duraciones_beats.mjs --proyecto=<id> [--simular] [--json]');
    process.exit(args.ayuda ? 0 : 1);
  }
  const resultado = sincronizarDuracionesBeats(args);
  if (args.json) {
    console.log(JSON.stringify(resultado, null, 2));
    return;
  }
  const modo = resultado.simular ? ' (SIMULACIÓN)' : '';
  console.log(
    `[sincronizar_duraciones_beats]${modo} Proyecto: ${resultado.proyecto} | Beats: ${resultado.beatsDetectados} | Archivos modificados: ${resultado.archivosModificados} | Clips actualizados: ${resultado.clipsActualizados}`
  );
  for (const item of resultado.detalle) {
    if (item.reemplazos > 0 || item.estado === 'no_encontrado') {
      console.log(`  - ${item.idBeat} (${item.archivo}): ${item.estado} | duracion=${item.duracion || '-'} | clips=${item.clips} | reemplazos=${item.reemplazos}`);
    }
  }
}

const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (esPrincipal) {
  try {
    main();
  } catch (err) {
    console.error('[sincronizar_duraciones_beats] Error:', err.message);
    process.exit(1);
  }
}
