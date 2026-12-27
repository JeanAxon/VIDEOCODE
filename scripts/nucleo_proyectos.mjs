// Módulo único de rutas, validación de IDs, lectura de proyectos y tiempos para VIDEOCODE.
// Centraliza el esquema de salidas de la Mejora 2 y extiende scripts/util_tiempos.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  cargarTiemposProyecto as cargarTiemposBase,
  reconciliarTimeline,
} from './util_tiempos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const RAIZ_REPO = path.resolve(__dirname, '..');
export const CARPETA_PROYECTOS = path.join(RAIZ_REPO, 'proyectos');
export const CARPETA_SALIDA = path.join(RAIZ_REPO, 'salida');

const REGEX_SEGMENTO_PROYECTO = /^[A-Za-z0-9_][A-Za-z0-9_-]*$/;
const REGEX_RESERVADO_WINDOWS = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;
const REGEX_ID_BEAT = /^[A-Za-z0-9_-]+$/;
const TIPOS_METRICAS = new Set(['video', 'preview']);

/**
 * Verifica mediante `fs.realpathSync` que una ruta (o su ancestro existente más cercano)
 * no escape de `dirBase` a través de enlaces simbólicos o junctions.
 */
function verificarSinEscapeRealpath(rutaObjetivo, dirBase, etiqueta, idOriginal) {
  if (!fs.existsSync(dirBase)) return;
  const baseReal = fs.realpathSync(dirBase);
  const prefijoBase = baseReal.endsWith(path.sep) ? baseReal : baseReal + path.sep;

  let actual = rutaObjetivo;
  while (true) {
    if (fs.existsSync(actual)) {
      const actualReal = fs.realpathSync(actual);
      if (actualReal !== baseReal && !actualReal.startsWith(prefijoBase)) {
        throw new Error(
          `Identificador de proyecto rechazado ("${idOriginal}"): la ruta real en ${etiqueta}/ apunta fuera de la raíz del repositorio.`
        );
      }
      return;
    }
    const padre = path.dirname(actual);
    if (padre === actual) return;
    actual = padre;
  }
}

/** Convierte una ruta absoluta a relativa desde la raíz con separadores '/'. */
export function rutaRelativaRepo(ruta, raiz = RAIZ_REPO) {
  return path.relative(raiz, ruta).split(path.sep).join('/');
}

/**
 * Valida y normaliza un ID de proyecto (soporta IDs planos como `ruedas_tren_v2`
 * y anidados como `_pruebas/prueba_02`). Rechaza path traversal, rutas absolutas
 * y caracteres fuera de `[A-Za-z0-9_-]` por segmento.
 */
export function validarIdProyecto(idProyecto, raiz = RAIZ_REPO) {
  if (typeof idProyecto !== 'string' || !idProyecto.trim()) {
    throw new Error('Identificador de proyecto inválido: debe ser una cadena no vacía.');
  }
  if (idProyecto !== idProyecto.trim()) {
    throw new Error(
      `Identificador de proyecto inválido ("${idProyecto}"): no puede comenzar ni terminar en espacio.`
    );
  }

  const crudo = idProyecto;
  if (
    crudo.includes('\0') ||
    path.isAbsolute(crudo) ||
    /^[A-Za-z]:/.test(crudo) ||
    crudo.startsWith('/') ||
    crudo.startsWith('\\')
  ) {
    throw new Error(
      `Identificador de proyecto inválido ("${idProyecto}"): no se permiten rutas absolutas ni prefijos de raíz.`
    );
  }

  const normalizado = crudo.replace(/\\/g, '/').replace(/\/+$/, '');
  const segmentos = normalizado.split('/');
  if (segmentos.length === 0) {
    throw new Error(`Identificador de proyecto vacío: "${idProyecto}".`);
  }

  for (const seg of segmentos) {
    if (!seg || seg === '.' || seg === '..') {
      throw new Error(
        `Identificador de proyecto inválido ("${idProyecto}"): segmento no permitido "${seg}".`
      );
    }
    if (seg.endsWith('.') || seg.endsWith(' ')) {
      throw new Error(
        `Identificador de proyecto inválido ("${idProyecto}"): el segmento "${seg}" no puede terminar en punto ni espacio.`
      );
    }
    if (REGEX_RESERVADO_WINDOWS.test(seg)) {
      throw new Error(
        `Identificador de proyecto inválido ("${idProyecto}"): "${seg}" es un nombre reservado de Windows.`
      );
    }
    if (!REGEX_SEGMENTO_PROYECTO.test(seg)) {
      throw new Error(
        `Identificador de proyecto inválido ("${idProyecto}"): segmento no permitido "${seg}". Usa solo letras, números, "_" o "-".`
      );
    }
  }

  const dirProyectos = path.resolve(raiz, 'proyectos');
  const dirSalida = path.resolve(raiz, 'salida');
  const rutaProy = path.resolve(dirProyectos, normalizado);
  const rutaSal = path.resolve(dirSalida, normalizado);

  if (!rutaProy.startsWith(dirProyectos + path.sep) || !rutaSal.startsWith(dirSalida + path.sep)) {
    throw new Error(
      `Identificador de proyecto fuera de los límites del repositorio: "${idProyecto}".`
    );
  }

  verificarSinEscapeRealpath(rutaProy, dirProyectos, 'proyectos', idProyecto);
  verificarSinEscapeRealpath(rutaSal, dirSalida, 'salida', idProyecto);

  return normalizado;
}

/** Valida un ID de beat (ej. `beat_01`). */
export function validarIdBeat(idBeat) {
  if (typeof idBeat !== 'string' || !idBeat.trim()) {
    throw new Error('Identificador de beat inválido: debe ser una cadena no vacía.');
  }
  const limpio = idBeat.trim();
  if (limpio.includes('\0') || !REGEX_ID_BEAT.test(limpio)) {
    throw new Error(
      `Identificador de beat inválido ("${idBeat}"): usa solo letras, números, "_" o "-".`
    );
  }
  return limpio;
}

/**
 * Resuelve todas las rutas de entrada y salida de un proyecto según el esquema
 * explícito de nombres de VIDEOCODE (sin sobrescritura entre completo y beat).
 */
export function resolverRutasProyecto(idProyecto, raiz = RAIZ_REPO) {
  const id = validarIdProyecto(idProyecto, raiz);
  const nombreBase = path.basename(id);
  const carpetaProyecto = path.join(raiz, 'proyectos', id);
  const carpetaSalida = path.join(raiz, 'salida', id);
  const carpetaSalidaBeats = path.join(carpetaSalida, 'beats');
  const carpetaCacheAudio = path.join(carpetaSalida, 'cache_audio');

  const rutaPreviewBeat = (idBeat) =>
    path.join(carpetaSalidaBeats, `${validarIdBeat(idBeat)}_preview.png`);

  const rutaMetricasPreviewBeat = (idBeat) =>
    path.join(carpetaSalidaBeats, `${validarIdBeat(idBeat)}_metricas_preview.json`);

  const rutaVideoBeat = (idBeat) =>
    path.join(carpetaSalidaBeats, `${validarIdBeat(idBeat)}.mp4`);

  const rutaMetricasVideoBeat = (idBeat) =>
    path.join(carpetaSalidaBeats, `${validarIdBeat(idBeat)}_metricas_video.json`);

  const rutaMetricasRender = (tipo, idBeat = null) => {
    if (!TIPOS_METRICAS.has(tipo)) {
      throw new Error(`Tipo de métricas inválido: "${tipo}". Usa "video" o "preview".`);
    }
    if (idBeat) {
      return path.join(carpetaSalidaBeats, `${validarIdBeat(idBeat)}_metricas_${tipo}.json`);
    }
    return path.join(carpetaSalida, `metricas_${tipo}.json`);
  };

  const rutaCodigoBeat = (idBeat, archivoRelativo = null) => {
    const beatValido = validarIdBeat(idBeat);
    const rel = archivoRelativo
      ? String(archivoRelativo).replace(/\\/g, '/').replace(/^\/+/, '')
      : `beats/${beatValido}.js`;
    const abs = path.resolve(carpetaProyecto, rel);
    if (!abs.startsWith(carpetaProyecto + path.sep)) {
      throw new Error(`Ruta de beat fuera del proyecto ("${id}"): "${rel}".`);
    }
    return abs;
  };

  return {
    id,
    nombreBase,
    raiz,
    carpetaProyecto,
    archivoProyectoJson: path.join(carpetaProyecto, 'proyecto.json'),
    archivoGuionJson: path.join(carpetaProyecto, 'guion.json'),
    archivoIndexHtml: path.join(carpetaProyecto, 'index.html'),
    archivoProyectoJs: path.join(carpetaProyecto, 'proyecto.js'),
    carpetaBeats: path.join(carpetaProyecto, 'beats'),
    carpetaUtileria: path.join(carpetaProyecto, 'utileria'),
    carpetaSnapshots: path.join(carpetaProyecto, '.snapshots'),
    carpetaSalida,
    carpetaSalidaBeats,
    carpetaCacheAudio,
    archivoHashesAudio: path.join(carpetaCacheAudio, 'hashes_audio.json'),
    archivoAudioTiempos: path.join(carpetaSalida, 'audio_tiempos.json'),
    archivoMezcla: path.join(carpetaSalida, 'mezcla.wav'),
    archivoPreview: path.join(carpetaSalida, 'preview.png'),
    archivoMetricasPreview: path.join(carpetaSalida, 'metricas_preview.json'),
    archivoVideo: path.join(carpetaSalida, `${nombreBase}.mp4`),
    archivoMetricasVideo: path.join(carpetaSalida, 'metricas_video.json'),
    archivoQa: path.join(carpetaSalida, 'qa_resultados.json'),
    archivoReporte: path.join(carpetaSalida, 'reporte.md'),
    rutaPreviewBeat,
    rutaMetricasPreviewBeat,
    rutaVideoBeat,
    rutaMetricasVideoBeat,
    rutaMetricasRender,
    rutaCodigoBeat,
  };
}

/** Lee un JSON si existe; devuelve null si no existe o si no se puede parsear. */
export function leerJsonOpcional(ruta) {
  if (!ruta || !fs.existsSync(ruta)) return null;
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

/** Lee un JSON obligatorio con mensaje de error claro en español. */
export function leerJsonEstricto(ruta, etiqueta, raiz = RAIZ_REPO) {
  if (!ruta || !fs.existsSync(ruta)) {
    throw new Error(`No se encontró ${etiqueta}: ${rutaRelativaRepo(ruta, raiz)}`);
  }
  const texto = fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '');
  try {
    return JSON.parse(texto);
  } catch (error) {
    throw new Error(`JSON inválido en ${etiqueta} (${rutaRelativaRepo(ruta, raiz)}): ${error.message}`);
  }
}

/** Lee `proyectos/<id>/proyecto.json`. */
export function leerManifiestoProyecto(idProyecto, { obligatorio = false, raiz = RAIZ_REPO } = {}) {
  const rutas = resolverRutasProyecto(idProyecto, raiz);
  return obligatorio
    ? leerJsonEstricto(rutas.archivoProyectoJson, 'proyecto.json', raiz)
    : leerJsonOpcional(rutas.archivoProyectoJson);
}

/** Lee `proyectos/<id>/guion.json`. */
export function leerGuionProyecto(idProyecto, { obligatorio = false, raiz = RAIZ_REPO } = {}) {
  const rutas = resolverRutasProyecto(idProyecto, raiz);
  return obligatorio
    ? leerJsonEstricto(rutas.archivoGuionJson, 'guion.json', raiz)
    : leerJsonOpcional(rutas.archivoGuionJson);
}

/**
 * Devuelve `true` si la carpeta del proyecto contiene `escenas.json` (Modo Fábrica declarativo).
 */
export function detectarModoDeclarativo(dirProyecto) {
  if (!dirProyecto || typeof dirProyecto !== 'string') return false;
  const ruta = path.join(dirProyecto, 'escenas.json');
  return fs.existsSync(ruta) && fs.statSync(ruta).isFile();
}

/**
 * Lee y parsea `escenas.json` dentro de `dirProyecto` (devuelve `null` si no existe o falla).
 */
export function leerEscenasProyecto(dirProyecto) {
  if (!detectarModoDeclarativo(dirProyecto)) return null;
  return leerJsonOpcional(path.join(dirProyecto, 'escenas.json'));
}

/**
 * Lista los proyectos disponibles dentro de `proyectos/` (incluyendo anidados como `_pruebas/*`).
 */
export function listarProyectos({ raiz = RAIZ_REPO } = {}) {
  const dirProyectos = path.join(raiz, 'proyectos');
  if (!fs.existsSync(dirProyectos)) return [];

  const encontrados = [];
  const recorrer = (dirActual, prefijo = '') => {
    const entradas = fs
      .readdirSync(dirActual, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));

    for (const entrada of entradas) {
      if (!entrada.isDirectory()) continue;
      if (entrada.name === '.snapshots' || entrada.name.startsWith('.')) continue;

      const subDir = path.join(dirActual, entrada.name);
      const id = prefijo ? `${prefijo}/${entrada.name}` : entrada.name;
      const tieneManifiesto = fs.existsSync(path.join(subDir, 'proyecto.json'));
      const tieneIndex = fs.existsSync(path.join(subDir, 'index.html'));
      const tieneGuion = fs.existsSync(path.join(subDir, 'guion.json'));

      if (tieneManifiesto || tieneIndex || tieneGuion) {
        const rutas = resolverRutasProyecto(id, raiz);
        const manifiesto = leerJsonOpcional(rutas.archivoProyectoJson);
        encontrados.push({
          id,
          nombreBase: rutas.nombreBase,
          titulo: manifiesto?.titulo || manifiesto?.nombre || id,
          tieneManifiesto,
          tieneIndex,
          tieneGuion,
          rutas,
        });
      } else {
        recorrer(subDir, id);
      }
    }
  };

  recorrer(dirProyectos);
  return encontrados.sort((a, b) => a.id.localeCompare(b.id, 'es'));
}

/**
 * Carga las duraciones reales (`audio_tiempos.json` con respaldo en `proyecto.json`)
 * validando previamente el identificador del proyecto.
 */
export function cargarTiemposProyecto(idProyecto, raiz = RAIZ_REPO) {
  const id = validarIdProyecto(idProyecto, raiz);
  return cargarTiemposBase(id, raiz);
}

export { reconciliarTimeline };

/** Voz de un video: la que ya tenía su guion.json o, si es nuevo, `vozVideosNuevos` de libreria/audio/catalogo.json. */
export function vozDeProyecto(guionPrevio = null) {
  const catalogo = leerJsonOpcional(path.join(RAIZ_REPO, 'libreria', 'audio', 'catalogo.json'));
  if (!guionPrevio) return catalogo?.vozVideosNuevos || 'narrador_principal';
  const previa = guionPrevio.voz || {};
  if (previa.referenciaWav) return path.basename(previa.referenciaWav, '.wav');
  return catalogo?.voces?.[previa.perfil] ? previa.perfil : 'narrador_principal';
}
