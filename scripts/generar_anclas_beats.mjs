#!/usr/bin/env node
/**
 * Genera `proyectos/<id>/utileria/anclas.js` combinando `guion.json` y
 * `salida/<id>/audio_tiempos.json` para sincronizar voz, SFX y subtítulos por palabra.
 *
 * Uso:
 *   node scripts/generar_anclas_beats.mjs --proyecto=<id> [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  leerGuionProyecto,
  cargarTiemposProyecto,
  resolverRutasProyecto,
  validarIdProyecto,
} from './nucleo_proyectos.mjs';

function analizarArgumentos(argv) {
  const res = { proyecto: '', json: false, ayuda: false };
  for (const arg of argv) {
    if (arg === '--json') res.json = true;
    else if (arg === '--ayuda' || arg === '-h' || arg === '--help') res.ayuda = true;
    else if (arg.startsWith('--proyecto=')) res.proyecto = arg.slice('--proyecto='.length).trim();
  }
  return res;
}

function redondear(valor, decimales = 4) {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}

/**
 * Distribuye las palabras del texto proporcionalmente a su número de caracteres
 * dentro del intervalo [vozInicio, vozFin].
 */
function calcularPalabras(texto, vozInicio, vozFin) {
  const limpias = String(texto || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (limpias.length === 0) return [];

  const duracionVoz = Math.max(0.1, vozFin - vozInicio);
  const pesos = limpias.map((p) => {
    const soloLetras = p.replace(/[¿?¡!,.;:…"'()]/g, '');
    return Math.max(1, soloLetras.length);
  });
  const totalPeso = pesos.reduce((a, b) => a + b, 0);

  let acumulado = 0;
  return limpias.map((txt, idx) => {
    const t0 = vozInicio + (acumulado / totalPeso) * duracionVoz;
    acumulado += pesos[idx];
    const t1 = idx === limpias.length - 1 ? vozFin : vozInicio + (acumulado / totalPeso) * duracionVoz;
    return {
      txt,
      t0: redondear(t0, 4),
      t1: redondear(t1, 4),
    };
  });
}

export function generarAnclasBeats({ proyecto } = {}) {
  const idProyecto = validarIdProyecto(proyecto);
  const rutas = resolverRutasProyecto(idProyecto);
  const guion = leerGuionProyecto(idProyecto, { obligatorio: true });
  const tiempos = cargarTiemposProyecto(idProyecto);

  const mapaTiempos = new Map((tiempos.beats || []).map((b) => [b.id, b]));
  const anclas = {};

  for (const beatGuion of guion.beats || []) {
    const id = beatGuion.id;
    const tBeat = mapaTiempos.get(id) || {};
    const pausaPre = Number.isFinite(tBeat.pausaPreSeg) ? tBeat.pausaPreSeg : (beatGuion.pausaPreSeg ?? 0.08);
    const duracionVoz = Number.isFinite(tBeat.duracionVozSeg) ? tBeat.duracionVozSeg : 6.0;
    const duracion = Number.isFinite(tBeat.duracionSeg) ? tBeat.duracionSeg : (beatGuion.duracionMinSeg ?? 7.0);

    const vozInicio = redondear(pausaPre, 4);
    const vozFin = redondear(pausaPre + duracionVoz, 4);
    const sfx = (beatGuion.sfx || []).map((item) => ({
      nombre: item.nombre,
      t: redondear(Number(item.enSeg) || 0, 4),
    }));
    const palabras = calcularPalabras(beatGuion.texto, vozInicio, vozFin);

    anclas[id] = {
      duracion: redondear(duracion, 6),
      vozInicio,
      vozFin,
      sfx,
      palabras,
    };
  }

  const carpetaUtileria = path.join(rutas.carpetaProyecto, 'utileria');
  fs.mkdirSync(carpetaUtileria, { recursive: true });
  const rutaSalida = path.join(carpetaUtileria, 'anclas.js');

  const contenido = `/**
 * Anclas deterministas de voz, SFX y palabras por beat.
 * Generado automáticamente por scripts/generar_anclas_beats.mjs.
 */
(function (global) {
  'use strict';
  global.ANCLAS = ${JSON.stringify(anclas, null, 2)};
})(window);
`;

  fs.writeFileSync(rutaSalida, contenido, 'utf8');
  return {
    ok: true,
    proyecto: idProyecto,
    rutaSalida,
    beats: Object.keys(anclas).length,
    anclas,
  };
}

function main() {
  const args = analizarArgumentos(process.argv.slice(2));
  if (args.ayuda || !args.proyecto) {
    console.log('Uso: node scripts/generar_anclas_beats.mjs --proyecto=<id> [--json]');
    process.exit(args.ayuda ? 0 : 1);
  }
  const res = generarAnclasBeats(args);
  if (args.json) {
    console.log(JSON.stringify({ ok: res.ok, proyecto: res.proyecto, beats: res.beats, rutaSalida: res.rutaSalida }, null, 2));
    return;
  }
  console.log(`[generar_anclas_beats] Generado ${res.rutaSalida} (${res.beats} beats).`);
}

const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (esPrincipal) {
  try {
    main();
  } catch (err) {
    console.error('[generar_anclas_beats] Error:', err.message);
    process.exit(1);
  }
}
