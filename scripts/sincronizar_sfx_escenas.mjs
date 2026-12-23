#!/usr/bin/env node
/**
 * Puente determinista de SFX declarativos:
 * Lee los SFX ligados a elementos en `proyectos/<id>/escenas.json`, los valida contra
 * `libreria/audio/sfx/catalogo_sfx.json` y actualiza ÚNICAMENTE `beat.sfx[]` en `guion.json`
 * preservando intactos el texto, voz y música (0 % invalidación del caché SHA-256 de Qwen3-TTS).
 *
 * Uso:
 *   node scripts/sincronizar_sfx_escenas.mjs --proyecto=<id> [--solo-verificar] [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  cargarCatalogoSfx,
  normalizarNombreSfx,
} from './limites_duros.mjs';
import {
  RAIZ_REPO as RAIZ,
  cargarTiemposProyecto,
  leerEscenasProyecto,
  leerJsonOpcional,
  resolverRutasProyecto,
} from './nucleo_proyectos.mjs';
import {
  validarEscenasJson,
  extraerEventosSfxDeclarativos,
} from './esquema_escenas.mjs';

function inferirClaseSfx(origenElemento = '') {
  const o = String(origenElemento || '').toLowerCase();
  if (o.includes('bomba')) return 'bomba';
  if (o.includes('sello') || o.includes('overlay') || o.includes('tachon') || o.includes('cortina') || o.includes('balanza')) {
    return 'impacto';
  }
  if (o.includes('notificacion') || o.includes('interruptor') || o.includes('boton') || o.includes('candado') || o.includes('umbral')) {
    return 'ui';
  }
  if (o.includes('paso') || o.includes('pin') || o.includes('punto') || o.includes('lado')) {
    return 'movimiento';
  }
  return 'ui';
}

function sfxExisteEnCatalogo(nombre, catalogo) {
  const norm = normalizarNombreSfx(nombre);
  if (!norm) return false;
  if (catalogo.indiceCatalogo?.has(norm)) return true;
  if (catalogo.archivosDisco?.has(norm)) return true;
  if (catalogo.aliasDisco?.has(norm)) return true;
  return false;
}

async function cargarAnclasDesdeProyecto(dirProyecto, idProyecto = null) {
  const rutaAnclas = path.join(dirProyecto, 'utileria', 'anclasPalabras.js');
  if (fs.existsSync(rutaAnclas)) {
    try {
      const mod = await import(pathToFileURL(rutaAnclas).href);
      if (mod && mod.ANCLAS && typeof mod.ANCLAS === 'object') {
        return mod.ANCLAS;
      }
    } catch {
      // Respaldo a audio_tiempos.json
    }
  }
  if (idProyecto) {
    const tiempos = cargarTiemposProyecto(idProyecto, RAIZ);
    if (tiempos && Array.isArray(tiempos.beats)) {
      const mapa = {};
      for (const b of tiempos.beats) {
        if (b && b.id) {
          mapa[b.id] = {
            duracion: Number(b.duracionSeg ?? b.duracion) || 6.0,
            palabras: [],
          };
        }
      }
      return mapa;
    }
  }
  return null;
}

/**
 * Valida y sincroniza los SFX declarativos de `escenas.json` hacia `guion.json`.
 */
export async function sincronizarSfxEscenas({
  proyecto = null,
  dirProyecto = null,
  soloVerificar = false,
  silencioso = false,
  json = false,
} = {}) {
  if (!proyecto && !dirProyecto) {
    throw new Error('Indica --proyecto=<id> o dirProyecto para sincronizar SFX declarativos.');
  }

  const carpetaProyecto = dirProyecto
    ? path.resolve(dirProyecto)
    : resolverRutasProyecto(proyecto, RAIZ).carpetaProyecto;
  const etiqueta = proyecto || path.basename(carpetaProyecto);

  const escenas = leerEscenasProyecto(carpetaProyecto);
  if (!escenas) {
    return {
      ok: false,
      proyecto: etiqueta,
      soloVerificar,
      errores: [{ regla: 'escenas_ausente', mensaje: `No existe escenas.json válido en ${carpetaProyecto}.` }],
      totalBeats: 0,
      totalSfx: 0,
      sfxPorBeat: {},
    };
  }

  const rutaGuion = path.join(carpetaProyecto, 'guion.json');
  const guionJson = leerJsonOpcional(rutaGuion);
  if (!guionJson || !Array.isArray(guionJson.beats)) {
    return {
      ok: false,
      proyecto: etiqueta,
      soloVerificar,
      errores: [{ regla: 'guion_ausente', mensaje: `No existe guion.json válido con beats en ${carpetaProyecto}.` }],
      totalBeats: escenas.beats?.length || 0,
      totalSfx: 0,
      sfxPorBeat: {},
    };
  }

  const anclas = await cargarAnclasDesdeProyecto(carpetaProyecto, proyecto);
  const resValidacion = validarEscenasJson(escenas, { guionJson, anclas, dirProyecto: carpetaProyecto });
  if (!resValidacion.ok) {
    return {
      ok: false,
      proyecto: etiqueta,
      soloVerificar,
      errores: resValidacion.errores,
      totalBeats: escenas.beats.length,
      totalSfx: 0,
      sfxPorBeat: {},
    };
  }

  const eventos = extraerEventosSfxDeclarativos(escenas, anclas);
  const catalogo = cargarCatalogoSfx();
  const erroresCatalogo = [];

  for (const ev of eventos) {
    if (!sfxExisteEnCatalogo(ev.sfx, catalogo)) {
      erroresCatalogo.push({
        regla: 'sfx_no_en_catalogo',
        beat: ev.beatId,
        origenElemento: ev.origenElemento,
        sfx: ev.sfx,
        mensaje: `SFX "${ev.sfx}" (en ${ev.beatId} · elemento "${ev.origenElemento}") no existe en catalogo_sfx.json.`,
      });
    }
  }

  if (erroresCatalogo.length > 0) {
    return {
      ok: false,
      proyecto: etiqueta,
      soloVerificar,
      errores: erroresCatalogo,
      totalBeats: escenas.beats.length,
      totalSfx: eventos.length,
      sfxPorBeat: {},
    };
  }

  // Agrupar por beat preservando orden cronológico determinista
  const porBeat = new Map();
  for (const ev of eventos) {
    if (!porBeat.has(ev.beatId)) porBeat.set(ev.beatId, []);
    porBeat.get(ev.beatId).push({
      nombre: ev.sfx,
      enSeg: Number(ev.tSeg.toFixed(3)),
      volumenDb: -7,
      clase: inferirClaseSfx(ev.origenElemento),
      origenElemento: ev.origenElemento,
    });
  }

  const sfxPorBeat = {};
  for (const beat of guionJson.beats) {
    const lista = porBeat.get(beat.id) || [];
    sfxPorBeat[beat.id] = lista.length;
    if (!soloVerificar) {
      beat.sfx = lista;
    }
  }

  if (!soloVerificar) {
    fs.writeFileSync(rutaGuion, `${JSON.stringify(guionJson, null, 2)}\n`, 'utf8');
  }

  const resultado = {
    ok: true,
    proyecto: etiqueta,
    soloVerificar,
    escrito: !soloVerificar,
    errores: [],
    totalBeats: guionJson.beats.length,
    totalSfx: eventos.length,
    sfxPorBeat,
  };

  if (!silencioso) {
    if (json) {
      console.log(JSON.stringify(resultado, null, 2));
    } else {
      console.log(
        `[sincronizar_sfx] ${etiqueta}: ${resultado.totalSfx} SFX en ${resultado.totalBeats} beat(s) · ` +
          `catalogo=OK · ${soloVerificar ? 'solo-verificar (sin escribir)' : 'guion.json actualizado (voz/caché intactos)'}`
      );
    }
  }

  return resultado;
}

// --- CLI directo ---
const esDirecto =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (esDirecto) {
  const args = process.argv.slice(2);
  const leerArg = (prefijo) => {
    const hallado = args.find((a) => a.startsWith(prefijo));
    return hallado ? hallado.slice(prefijo.length) : null;
  };
  const proyecto = leerArg('--proyecto=');
  const dirProyecto = leerArg('--dir=');
  const soloVerificar = args.includes('--solo-verificar');
  const json = args.includes('--json');

  if (!proyecto && !dirProyecto) {
    console.error('Uso: node scripts/sincronizar_sfx_escenas.mjs --proyecto=<id> [--solo-verificar] [--json]');
    process.exit(1);
  }

  const res = await sincronizarSfxEscenas({ proyecto, dirProyecto, soloVerificar, json });
  if (!res.ok) {
    if (!json) {
      for (const e of res.errores) {
        console.error(`  ✗ [${e.regla}]${e.beat ? ` (${e.beat})` : ''} ${e.mensaje}`);
      }
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
    process.exit(1);
  }
}
