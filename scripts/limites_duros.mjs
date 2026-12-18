// Cargador central de reglas/limites_duros.json, perfiles por estilo, catálogo SFX y utilidades de validación de compuertas.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ_REPO = path.resolve(__dirname, '..');
export const RUTA_LIMITES_DUROS = path.join(RAIZ_REPO, 'reglas', 'limites_duros.json');
export const DIR_SFX = path.join(RAIZ_REPO, 'libreria', 'audio', 'sfx');
export const RUTA_CATALOGO_SFX = path.join(DIR_SFX, 'catalogo_sfx.json');

let cacheLimites = null;
let cacheCatalogoSfx = null;

const ALIAS_PERFILES = {
  stupy_doo: 'stupy_doo',
  stupydoo: 'stupy_doo',
  papel2d: 'stupy_doo',
  '2d': 'stupy_doo',
  editorial2d: 'editorial2d',
  editorial_2d: 'editorial2d',
  '2d_editorial': 'editorial2d',
  '3d': 'ingenieria_3d',
  ingenieria_3d: 'ingenieria_3d',
  ingenieria3d: 'ingenieria_3d',
  tecnico_3d: 'ingenieria_3d',
  hibrido: 'hibrido',
  'híbrido': 'hibrido',
  hybrid: 'hibrido',
};

/**
 * Lee y valida `reglas/limites_duros.json` como fuente única de límites duros del motor.
 */
export function cargarLimitesDuros({ recargar = false } = {}) {
  if (cacheLimites && !recargar) return cacheLimites;
  if (!fs.existsSync(RUTA_LIMITES_DUROS)) {
    throw new Error(`Falta la configuración central: ${RUTA_LIMITES_DUROS}`);
  }
  cacheLimites = JSON.parse(fs.readFileSync(RUTA_LIMITES_DUROS, 'utf8').replace(/^\uFEFF/, ''));
  return cacheLimites;
}

/**
 * Normaliza un nombre de perfil/estilo/modo a uno de los perfiles declarados en `limites_duros.json`.
 */
export function normalizarNombrePerfil(valor, limites = null) {
  const lim = limites || cargarLimitesDuros();
  const perfiles = lim?.perfiles || {};
  const defecto = lim?.perfilPorDefecto || 'stupy_doo';
  if (!valor) return defecto;
  const clave = String(valor)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_');
  if (perfiles[clave]) return clave;
  const mapeado = ALIAS_PERFILES[clave];
  if (mapeado && perfiles[mapeado]) return mapeado;
  return defecto;
}

/**
 * Resuelve el perfil efectivo de un proyecto a partir de `guion.json` (`perfil`/`estilo`)
 * y `proyecto.json` (`perfil`/`modo`), con fallback garantizado a `stupy_doo`.
 */
export function resolverPerfilProyecto({ guion = null, proyectoJson = null, limites = null } = {}) {
  const lim = limites || cargarLimitesDuros();
  const perfiles = lim?.perfiles || {};
  const defecto = lim?.perfilPorDefecto || 'stupy_doo';
  const candidato =
    guion?.perfil ||
    guion?.estilo ||
    proyectoJson?.perfil ||
    proyectoJson?.modo ||
    defecto;
  const nombrePerfil = normalizarNombrePerfil(candidato, lim);
  const perfilBase = perfiles[defecto] || {};
  const perfilSeleccionado = perfiles[nombrePerfil] || perfilBase;

  const vozBase = lim?.voz || {};
  const vozPerfil = perfilSeleccionado?.voz || {};
  const palPerfil = perfilSeleccionado?.palabras_totales || lim?.palabras_totales || {};
  const durPerfil = perfilSeleccionado?.duracion_total || lim?.duracion_total || {};
  const sfxPerfil = {
    ...(perfilBase?.sfx || {}),
    ...(perfilSeleccionado?.sfx || {}),
  };
  const reglasLiterales = {
    ...(perfilBase?.reglasStupyDooLiterales || {}),
    ...(perfilSeleccionado?.reglasStupyDooLiterales || {}),
  };

  const limitesEfectivos = {
    ...lim,
    voz: {
      ...vozBase,
      ...vozPerfil,
      exigirLimitesDuracion:
        vozBase.exigirLimitesDuracion === true ||
        palPerfil.exigir === true ||
        durPerfil.exigir === true,
    },
    palabras_totales: {
      ...(lim?.palabras_totales || {}),
      ...palPerfil,
    },
    duracion_total: {
      ...(lim?.duracion_total || {}),
      ...durPerfil,
    },
    sfx: sfxPerfil,
    reglasStupyDooLiterales: reglasLiterales,
  };

  return {
    nombrePerfil,
    origenPerfil: guion?.perfil
      ? 'guion.perfil'
      : guion?.estilo
        ? 'guion.estilo'
        : proyectoJson?.perfil
          ? 'proyecto.perfil'
          : proyectoJson?.modo
            ? 'proyecto.modo'
            : 'defecto',
    perfil: {
      ...perfilBase,
      ...perfilSeleccionado,
      sfx: sfxPerfil,
      reglasStupyDooLiterales: reglasLiterales,
    },
    limitesEfectivos,
  };
}

/**
 * Estima palabras totales y duración proyectada de un guion antes de sintetizar TTS.
 */
export function estimarDuracionGuion(guion, limitesEfectivos = null) {
  const beats = Array.isArray(guion?.beats) ? guion.beats : [];
  const textoCompleto = beats.map((b) => String(b?.texto || '')).join(' ').trim();
  const palabras = textoCompleto ? textoCompleto.split(/\s+/).filter(Boolean).length : 0;
  const pausasTotalSeg = beats.reduce(
    (acc, b) => acc + (Number(b?.pausaPreSeg) || 0) + (Number(b?.pausaPostSeg) || 0),
    0
  );
  const voz = limitesEfectivos?.voz || {};
  const wpmMin = Number(voz.wpmMin ?? 175);
  const wpmMax = Number(voz.wpmMax ?? 208);
  const wpmObjetivo = Number(guion?.voz?.wpmObjetivoBeat);
  const wpmEstimado = Number.isFinite(wpmObjetivo) && wpmObjetivo > 80
    ? wpmObjetivo
    : (wpmMin + wpmMax) / 2;
  const duracionHablaSeg = wpmEstimado > 0 ? (palabras / wpmEstimado) * 60 : 0;
  const duracionProyectadaSeg = Number((duracionHablaSeg + pausasTotalSeg).toFixed(2));
  return {
    palabras,
    pausasTotalSeg: Number(pausasTotalSeg.toFixed(2)),
    wpmEstimado: Number(wpmEstimado.toFixed(1)),
    duracionProyectadaSeg,
  };
}

/**
 * Normaliza un nombre de SFX conservando subcarpeta relativa si la incluye (ej. `banco_cc0/boom_profundo_01`)
 * y quitando prefijos redundantes o extensión `.wav`.
 */
export function normalizarNombreSfx(nombre) {
  return String(nombre || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/^libreria\/audio\/sfx\//i, '')
    .replace(/^\.?\//, '')
    .replace(/\.wav$/i, '');
}

/**
 * Carga el catálogo semántico de SFX (`libreria/audio/sfx/catalogo_sfx.json`) y recorre
 * recursivamente `libreria/audio/sfx/` (incluyendo subcarpetas como `banco_cc0/`).
 */
export function cargarCatalogoSfx({ recargar = false } = {}) {
  if (cacheCatalogoSfx && !recargar) return cacheCatalogoSfx;
  const archivosDisco = new Set();
  const aliasDisco = new Map();

  const recorrer = (dirActual) => {
    if (!fs.existsSync(dirActual)) return;
    for (const ent of fs.readdirSync(dirActual, { withFileTypes: true })) {
      const abs = path.join(dirActual, ent.name);
      if (ent.isDirectory()) {
        recorrer(abs);
      } else if (ent.isFile() && ent.name.toLowerCase().endsWith('.wav')) {
        const rel = path.relative(DIR_SFX, abs).split(path.sep).join('/');
        const claveRel = normalizarNombreSfx(rel);
        const base = normalizarNombreSfx(path.basename(ent.name));
        archivosDisco.add(claveRel);
        if (!aliasDisco.has(base)) aliasDisco.set(base, claveRel);
      }
    }
  };
  recorrer(DIR_SFX);

  let catalogo = { version: 'catalogo_sfx/2', categorias: [], sfx: {} };
  if (fs.existsSync(RUTA_CATALOGO_SFX)) {
    try {
      catalogo = JSON.parse(fs.readFileSync(RUTA_CATALOGO_SFX, 'utf8').replace(/^\uFEFF/, ''));
    } catch {
      catalogo = { version: 'catalogo_sfx/2', categorias: [], sfx: {} };
    }
  }

  const indiceCatalogo = new Map();
  for (const [clave, meta] of Object.entries(catalogo?.sfx || {})) {
    const claveNorm = normalizarNombreSfx(clave);
    indiceCatalogo.set(claveNorm, { clave: claveNorm, ...meta });
    if (meta?.alias) {
      const aliasNorm = normalizarNombreSfx(meta.alias);
      if (!indiceCatalogo.has(aliasNorm)) indiceCatalogo.set(aliasNorm, { clave: claveNorm, ...meta });
    }
    const base = normalizarNombreSfx(path.basename(claveNorm));
    if (!indiceCatalogo.has(base)) indiceCatalogo.set(base, { clave: claveNorm, ...meta });
  }

  cacheCatalogoSfx = { catalogo, archivosDisco, aliasDisco, indiceCatalogo };
  return cacheCatalogoSfx;
}

/**
 * Audita los SFX declarados en `guion.json`:
 * - existencia real en `libreria/audio/sfx/` (recursivo: raíz + subcarpetas como `banco_cc0/`, y opcional `audio/sfx/` local)
 * - repetición excesiva dentro del proyecto (> maxRepeticiones o > maxPorcentajeBeats)
 * - pertinencia semántica según categorías prohibidas del perfil
 * - patrón artificial de relleno en escalera (`enProgreso` casi uniforme en demasiados beats)
 */
export function auditarSfxGuion({ guion = null, perfil = null, dirProyecto = null } = {}) {
  const beats = Array.isArray(guion?.beats) ? guion.beats : [];
  const { archivosDisco, aliasDisco, indiceCatalogo } = cargarCatalogoSfx();
  const cfgSfx = perfil?.sfx || {};

  const maxRep = Number.isFinite(Number(cfgSfx.maxRepeticionesMismoSfx))
    ? Number(cfgSfx.maxRepeticionesMismoSfx)
    : 4;
  const maxPctBeats = Number.isFinite(Number(cfgSfx.maxPorcentajeBeatsMismoSfx))
    ? Number(cfgSfx.maxPorcentajeBeatsMismoSfx)
    : 0.25;
  const categoriasProhibidas = new Set(Array.isArray(cfgSfx.prohibirCategorias) ? cfgSfx.prohibirCategorias : []);
  const excepcionesProyecto = new Set(
    (Array.isArray(guion?.sfxExcepciones) ? guion.sfxExcepciones : []).map(normalizarNombreSfx)
  );

  const inexistentes = [];
  const conteoTotal = new Map();
  const beatsPorSfx = new Map();
  const incompatibles = [];
  const beatsEscalera = [];
  let totalEventos = 0;
  let totalEnProgreso = 0;

  for (const beat of beats) {
    const idBeat = String(beat?.id || 'beat');
    const listaSfx = Array.isArray(beat?.sfx) ? beat.sfx : [];
    const progresosBeat = [];

    for (const s of listaSfx) {
      totalEventos += 1;
      const nombreNorm = normalizarNombreSfx(s?.nombre || s?.archivo);
      if (!nombreNorm) continue;

      const existeLocal = Boolean(
        dirProyecto && fs.existsSync(path.join(dirProyecto, 'audio', 'sfx', `${nombreNorm}.wav`))
      );
      const claveResuelta = archivosDisco.has(nombreNorm)
        ? nombreNorm
        : aliasDisco.get(nombreNorm) || null;

      if (!claveResuelta && !existeLocal) {
        inexistentes.push({ beat: idBeat, nombre: s?.nombre || s?.archivo || '' });
      }

      const claveConteo = claveResuelta || nombreNorm;
      conteoTotal.set(claveConteo, (conteoTotal.get(claveConteo) || 0) + 1);
      if (!beatsPorSfx.has(claveConteo)) beatsPorSfx.set(claveConteo, new Set());
      beatsPorSfx.get(claveConteo).add(idBeat);

      const meta = indiceCatalogo.get(claveConteo) || indiceCatalogo.get(nombreNorm);
      const cat = meta?.categoria || null;
      const permitidoExplicito =
        s?.permitirCategoria === true ||
        s?.excepcionSemantica === true ||
        excepcionesProyecto.has(nombreNorm) ||
        excepcionesProyecto.has(claveConteo);
      if (cat && categoriasProhibidas.has(cat) && !permitidoExplicito) {
        incompatibles.push({ beat: idBeat, nombre: claveConteo, categoria: cat });
      }

      if (s?.enProgreso !== undefined && s?.enProgreso !== null && (s?.enSeg === undefined || s?.enSeg === null)) {
        const val = Number(s.enProgreso);
        if (Number.isFinite(val)) {
          totalEnProgreso += 1;
          progresosBeat.push(val);
        }
      }
    }

    // Detector de relleno en escalera: >= 3 SFX por enProgreso espaciados casi uniformemente
    if (progresosBeat.length >= 3) {
      const ord = [...progresosBeat].sort((a, b) => a - b);
      const difs = [];
      for (let i = 1; i < ord.length; i += 1) difs.push(ord[i] - ord[i - 1]);
      const media = difs.reduce((a, b) => a + b, 0) / difs.length;
      const desvMax = Math.max(...difs.map((d) => Math.abs(d - media)));
      const rango = ord[ord.length - 1] - ord[0];
      if (rango >= 0.40 && media >= 0.10 && desvMax <= 0.065) {
        beatsEscalera.push({
          beat: idBeat,
          cantidad: ord.length,
          pasoMedio: Number(media.toFixed(3)),
          desvMax: Number(desvMax.toFixed(3)),
        });
      }
    }
  }

  const totalBeats = Math.max(1, beats.length);
  const repetidos = [];
  for (const [nombre, veces] of conteoTotal.entries()) {
    const numBeats = beatsPorSfx.get(nombre)?.size || 0;
    const pctBeats = numBeats / totalBeats;
    if (veces > maxRep || pctBeats > maxPctBeats) {
      repetidos.push({
        nombre,
        veces,
        beats: numBeats,
        pctBeats: Number((pctBeats * 100).toFixed(1)),
      });
    }
  }
  repetidos.sort((a, b) => b.veces - a.veces || a.nombre.localeCompare(b.nombre));

  const umbralBeatsEscalera = Math.max(3, Math.ceil(totalBeats * 0.4));
  const esEscalera = beats.length >= 4 && beatsEscalera.length >= umbralBeatsEscalera;

  return {
    inexistentes,
    repetidos,
    incompatibles,
    escalera: {
      detectado: esEscalera,
      beatsEscalera,
      pctBeatsEscalera: Number(((beatsEscalera.length / totalBeats) * 100).toFixed(1)),
      pctEventosEnProgreso: totalEventos > 0 ? Number(((totalEnProgreso / totalEventos) * 100).toFixed(1)) : 0,
      umbralBeats: umbralBeatsEscalera,
    },
    resumen: {
      totalEventos,
      totalBeats: beats.length,
      maxRepeticiones: maxRep,
      maxPorcentajeBeats: maxPctBeats,
    },
  };
}

/**
 * Calcula un hash SHA-1 determinista sobre `proyecto.js` y todos los `.js` dentro de `utileria/`
 * ordenados alfabéticamente, excluyendo explícitamente `anclasPalabras.js` (dato generado de audio).
 */
export function calcularHashUtileria(dirProyecto) {
  const h = crypto.createHash('sha1');
  const archivos = [];
  if (!dirProyecto || !fs.existsSync(dirProyecto)) {
    return { hash: h.update('SIN_PROYECTO').digest('hex').slice(0, 12), archivos };
  }

  const rutaProyectoJs = path.join(dirProyecto, 'proyecto.js');
  if (fs.existsSync(rutaProyectoJs) && fs.statSync(rutaProyectoJs).isFile()) {
    const txt = fs.readFileSync(rutaProyectoJs, 'utf8');
    h.update(`proyecto.js:${txt}\n`);
    archivos.push('proyecto.js');
  }

  const dirUtileria = path.join(dirProyecto, 'utileria');
  if (fs.existsSync(dirUtileria) && fs.statSync(dirUtileria).isDirectory()) {
    const lista = fs
      .readdirSync(dirUtileria, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.js') && e.name !== 'anclasPalabras.js')
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b));
    for (const nombre of lista) {
      const txt = fs.readFileSync(path.join(dirUtileria, nombre), 'utf8');
      h.update(`utileria/${nombre}:${txt}\n`);
      archivos.push(`utileria/${nombre}`);
    }
  }

  if (archivos.length === 0) {
    h.update('SIN_UTILERIA');
  }
  return { hash: h.digest('hex').slice(0, 12), archivos };
}

/**
 * Registra cada uso de `--forzar` en `salida/_agente/forzados.jsonl` para auditoría.
 */
export function registrarUsoForzar({ comando, proyecto, motivos = [] }) {
  const dir = path.join(RAIZ_REPO, 'salida', '_agente');
  fs.mkdirSync(dir, { recursive: true });
  const linea = JSON.stringify({
    fecha: new Date().toISOString(),
    comando,
    proyecto,
    motivos,
  });
  fs.appendFileSync(path.join(dir, 'forzados.jsonl'), `${linea}\n`, 'utf8');
}
