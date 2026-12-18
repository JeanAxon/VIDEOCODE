// Servidor HTTP local + middleware Vite para el backend de VIDEOCODE.
// Sirve API REST/SSE (/api/*), artefactos con soporte Range (/salida/*),
// recursos de audio y escenas Three.js vía Vite sin HMR (sin frontend estático).

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createServer as crearServidorVite } from 'vite';

import { actualizarMapaSilencioso } from '../scripts/actualizar_mapa.mjs';
import { construirContextoBeat } from '../scripts/contexto_beat.mjs';
import {
  crearSnapshot,
  listarSnapshots,
  restaurarSnapshot,
} from '../scripts/snapshots.mjs';
import { cargarTiemposProyecto } from '../scripts/util_tiempos.mjs';
import {
  agregarBeat,
  calcularEstadoFlujoProyecto,
  crearProyectoNuevo,
  eliminarBeat,
  obtenerRecursosGlobales,
  reordenarBeats,
} from './gestor_proyectos.mjs';
import {
  CARPETA_SALIDA,
  CARPETA_PROYECTOS,
  leerGuionProyecto,
  leerManifiestoProyecto,
  listarProyectos,
  resolverRutasProyecto,
  validarIdProyecto,
} from '../scripts/nucleo_proyectos.mjs';
import {
  cancelarTarea,
  iniciarTareaPipeline,
  obtenerTareaActiva,
  suscribirSSE,
} from './ejecutor_tareas.mjs';
import { manejarRutasAgentes } from './ejecutor_agentes.mjs';
import {
  HTML_PANEL,
  ejecutarAccionProyecto,
  listarWav,
  esProyectoHyperFrames,
} from '../scripts/panel_simple.mjs';
import {
  ejecutarPaso,
  listarModelosIA,
  verificarEntorno,
} from '../scripts/flujo_proyecto.mjs';

const __archivoActual = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__archivoActual);
const RAIZ = path.resolve(__dirname, '..');
const DIR_PROYECTOS = path.join(RAIZ, 'proyectos');
const DIR_SALIDA = path.join(RAIZ, 'salida');
const DIR_LIBRERIA_AUDIO = path.join(RAIZ, 'libreria', 'audio');
const DIR_REFERENCIAS = path.join(RAIZ, 'referencias');

const HOST_DEFECTO = '127.0.0.1';
const PUERTO_DEFECTO = 3456;
const LIMITE_CUERPO_BYTES = 10 * 1024 * 1024; // 10 MB para archivos de beats/guiones
const DEBOUNCE_CAMBIOS_MS = 250;
const INTERVALO_LATIDO_CAMBIOS_MS = 15000;
const INTERVALO_REFRESCO_WATCHERS_MS = 2000;

const TIPOS_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const DIR_RENDIMIENTOS = path.join(RAIZ, 'Reportes de rendimiento');
const DIR_MINIATURAS = path.join(DIR_SALIDA, '_miniaturas');
const ARCHIVO_ENLACES = path.join(DIR_SALIDA, '_rendimientos_enlaces.json');

/** Devuelve el mapa de enlaces persistidos proyecto → publicación, si existe. */
function leerEnlacesRendimientos() {
  const j = leerJsonOpcional(ARCHIVO_ENLACES);
  return j && j.enlaces && typeof j.enlaces === 'object' ? j.enlaces : {};
}

/** Guarda el mapa de enlaces proyecto → publicación (id/enlace) para futuras actualizaciones. */
function guardarEnlacesRendimientos(enlaces) {
  try {
    fs.writeFileSync(
      ARCHIVO_ENLACES,
      JSON.stringify({ version: 'enlaces/1', actualizadoEn: new Date().toISOString(), enlaces }, null, 2),
      'utf8'
    );
  } catch { /* no es crítico */ }
}

/** Sanea un id de proyecto para usarlo como nombre de archivo de miniatura. */
function sanearIdArchivo(id) {
  return String(id).replace(/[\\/]/g, '__').replace(/[^a-zA-Z0-9_.-]/g, '_');
}

/**
 * Localiza la mejor imagen de origen para la portada de un proyecto:
 * un frame vertical de un beat, luego preview.png, luego ver_beats.png.
 */
function buscarFuentePortada(dirSalidaProy) {
  try {
    const dirBeats = path.join(dirSalidaProy, 'beats');
    if (fs.existsSync(dirBeats) && fs.statSync(dirBeats).isDirectory()) {
      const frames = fs.readdirSync(dirBeats)
        .filter((n) => /_preview\.png$/i.test(n))
        .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
      if (frames.length > 0) {
        const abs = path.join(dirBeats, frames[0]);
        return { abs, mtime: fs.statSync(abs).mtimeMs };
      }
    }
    for (const nombre of ['preview.png', 'ver_beats.png']) {
      const abs = path.join(dirSalidaProy, nombre);
      if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        return { abs, mtime: fs.statSync(abs).mtimeMs };
      }
    }
  } catch { /* sin portada */ }
  return null;
}

/** Devuelve el nombre del MP4 final (el más reciente) en la raíz de salida, o null. */
function buscarVideoFinal(dirSalidaProy) {
  try {
    if (!fs.existsSync(dirSalidaProy) || !fs.statSync(dirSalidaProy).isDirectory()) return null;
    const mp4s = fs.readdirSync(dirSalidaProy)
      .filter((n) => /\.mp4$/i.test(n))
      .map((n) => ({ n, m: fs.statSync(path.join(dirSalidaProy, n)).mtimeMs }))
      .sort((a, b) => b.m - a.m);
    return mp4s.length > 0 ? mp4s[0].n : null;
  } catch {
    return null;
  }
}

/** Genera una miniatura JPEG ligera con ffmpeg (resuelve true si tuvo éxito). */
function generarMiniaturaFfmpeg(origen, destino) {
  return new Promise((resolve) => {
    let terminado = false;
    const fin = (ok) => {
      if (terminado) return;
      terminado = true;
      resolve(ok);
    };
    let proceso;
    try {
      proceso = spawn(
        'ffmpeg',
        ['-y', '-hide_banner', '-loglevel', 'error', '-i', origen,
          '-frames:v', '1', '-vf', 'scale=160:-1', '-q:v', '6', destino],
        { windowsHide: true }
      );
    } catch {
      fin(false);
      return;
    }
    proceso.on('error', () => fin(false));
    proceso.on('close', (codigo) => fin(codigo === 0));
    setTimeout(() => {
      try { proceso.kill('SIGKILL'); } catch { /* ya terminó */ }
      fin(false);
    }, 15000);
  });
}

/** Caché en memoria del resumen de proyectos (evita recalcular tamaños en cada carga). */
const cacheResumenProyectos = { ts: 0, datos: null, firma: '' };
const TTL_RESUMEN_MS = 10000;

/**
 * Firma barata del estado del disco: carpetas de proyectos/ y archivos de rendimientos.
 * Si cambia (nuevo proyecto, archivo nuevo o modificado), se invalida la caché del resumen.
 */
function firmaProyectosRendimientos() {
  let acc = '';
  try {
    for (const e of fs.readdirSync(DIR_PROYECTOS, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith('.')) continue;
      try {
        acc += e.name + ':' + fs.statSync(path.join(DIR_PROYECTOS, e.name)).mtimeMs + ';';
      } catch { /* ignorar */ }
    }
  } catch { /* ignorar */ }
  try {
    for (const f of fs.readdirSync(DIR_RENDIMIENTOS)) {
      try {
        acc += f + ':' + fs.statSync(path.join(DIR_RENDIMIENTOS, f)).mtimeMs + ';';
      } catch { /* ignorar */ }
    }
  } catch { /* ignorar */ }
  return acc;
}

/**
 * Calcula el tamaño total en bytes de una carpeta de forma recursiva.
 */
function calcularTamanioCarpeta(dirCarpeta) {
  if (!fs.existsSync(dirCarpeta)) return 0;
  let total = 0;
  try {
    const entradas = fs.readdirSync(dirCarpeta, { withFileTypes: true });
    for (const entrada of entradas) {
      const abs = path.join(dirCarpeta, entrada.name);
      if (entrada.isDirectory()) {
        total += calcularTamanioCarpeta(abs);
      } else if (entrada.isFile()) {
        try {
          total += fs.statSync(abs).size;
        } catch { /* ignorar */ }
      }
    }
  } catch { /* ignorar */ }
  return total;
}

/**
 * Convierte bytes a una cadena legible (KB, MB, GB).
 */
function formatearTamanio(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const tamaños = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const valor = parseFloat((bytes / Math.pow(k, i)).toFixed(2));
  return valor + ' ' + tamaños[i];
}

/**
 * Convierte una cantidad de tokens a una cadena compacta (p. ej. 2,89 M).
 */
function formatearTokens(n) {
  const v = Number(n) || 0;
  if (v >= 1e9) return (v / 1e9).toFixed(2).replace('.', ',') + ' mil M';
  if (v >= 1e6) return (v / 1e6).toFixed(2).replace('.', ',') + ' M';
  if (v >= 1e3) return (v / 1e3).toFixed(1).replace('.', ',') + ' K';
  return String(v);
}

/**
 * Normaliza texto para comparación: minúsculas, sin acentos, sin espacios ni caracteres especiales.
 */
function normalizarTexto(texto) {
  if (!texto || typeof texto !== 'string') return '';
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quitar acentos
    .replace(/[^a-z0-9]/g, '') // solo alfanumérico
    .trim();
}

/**
 * Divide un ID de proyecto en palabras clave (separadas por guión bajo),
 * descartando palabras vacías y sufijos de versión.
 */
function palabrasClaveId(id) {
  const vacias = new Set([
    'de', 'la', 'el', 'los', 'las', 'y', 'a', 'al', 'en', 'con', 'por', 'para',
    'un', 'una', 'del', 'tu', 'que', 'como', 'original', 'copia', 'test', 'prueba',
  ]);
  return String(id || '')
    .toLowerCase()
    .split(/[_\-\s]+/)
    .filter((p) => p.length > 0 && !vacias.has(p) && !/^v\d+$/.test(p));
}

/**
 * Puntúa qué tan bien un título coincide con las palabras clave de un ID.
 * Devuelve un número entre 0 y 1.
 */
function puntajeCoincidencia(titulo, palabras) {
  const tituloNorm = normalizarTexto(titulo);
  if (!tituloNorm || palabras.length === 0) return 0;
  let coincidencias = 0;
  for (const p of palabras) {
    if (tituloNorm.includes(p)) coincidencias += 1;
  }
  return coincidencias / palabras.length;
}

/**
 * Determina si un título de reporte coincide con un ID de proyecto.
 */
function tituloCoincideConId(titulo, idProyecto) {
  return puntajeCoincidencia(titulo, palabrasClaveId(idProyecto)) >= 0.6;
}

/**
 * Parsea un registro CSV completo (puede abarcar múltiples líneas si hay campos entrecomillados con saltos de línea).
 * Devuelve los campos y el índice donde termina el registro.
 */
function parseRegistroCSV(contenido, inicio, numCamposEsperado) {
  const campos = [];
  let actual = '';
  let enComillas = false;
  let i = inicio;
  let saltosFuera = 0;

  while (i < contenido.length) {
    const c = contenido[i];
    if (c === '"') {
      enComillas = !enComillas;
      actual += c;
    } else if (c === ',' && !enComillas) {
      campos.push(actual);
      actual = '';
    } else if (c === '\n' && !enComillas) {
      campos.push(actual);
      // Si tenemos suficientes campos, este registro está completo
      if (campos.length >= numCamposEsperado) {
        return { campos, siguiente: i + 1 };
      }
      // Si no, continuar acumulando (saltos de línea dentro de un campo no entrecomillado no deberían ocurrir, pero por seguridad)
      actual = '';
      saltosFuera++;
    } else if (c !== '\r') {
      actual += c;
    }
    i++;
  }
  if (actual.trim() || campos.length > 0) {
    campos.push(actual);
  }
  return { campos, siguiente: i };
}

/**
 * Lee y parsea los CSV de rendimiento de la carpeta Reportes de rendimiento.
 * Devuelve un array de objetos con título y métricas clave.
 * Si existe un archivo "Resumen" (una fila por video con métricas completas),
 * se usa ese y se ignoran los desgloses diarios para evitar ruido/duplicados.
 */
function cargarRendimientos() {
  const rendimientos = [];
  if (!fs.existsSync(DIR_RENDIMIENTOS)) return rendimientos;

  const todos = fs.readdirSync(DIR_RENDIMIENTOS).filter((a) => a.toLowerCase().endsWith('.csv'));
  const resumenes = todos.filter((a) => /resumen/i.test(a));
  const archivos = resumenes.length > 0 ? resumenes : todos;

  for (const archivo of archivos) {
    const rutaAbs = path.join(DIR_RENDIMIENTOS, archivo);
    let contenido;
    try {
      contenido = fs.readFileSync(rutaAbs, 'utf8');
    } catch { continue; }

    if (!contenido || contenido.trim().length === 0) continue;

    // Encabezado = primera línea (sin saltos) y datos desde la siguiente.
    const idxPrimerSalto = contenido.indexOf('\n');
    if (idxPrimerSalto < 0) continue;
    const encabezado = contenido.slice(0, idxPrimerSalto).replace(/^\uFEFF/, '');
    const cols = encabezado
      .split(',')
      .map((c) => c.replace(/^"(.*)"$/, '$1').trim());
    if (cols.length === 0) continue;

    const buscar = (re) => cols.findIndex((c) => re.test(c));
    const idxTitulo = buscar(/t[ií]tulo/i);
    const idxVis = buscar(/visualizaci/i);
    const idxEsp = buscar(/espectador/i);
    const idxSeg = buscar(/segundos reproducidos|segundos en promedio/i);
    const idxImp = buscar(/impresi/i);
    const idxInt = buscar(/interacci/i);
    const idxRea = buscar(/reacci/i);
    const idxFecha = buscar(/fecha/i);
    const idxEnlace = buscar(/enlace/i);
    const idxPublicacion = buscar(/identificador de la publicaci/i);
    const idxIngresos = buscar(/ingresos/i);
    const idxMonetizacion = buscar(/monetizaci/i);
    const idxEstrellas = buscar(/estrellas/i);

    const numCampos = cols.length;

    // Parsear cada registro de datos
    let pos = idxPrimerSalto + 1;
    while (pos < contenido.length) {
      const registro = parseRegistroCSV(contenido, pos, numCampos);
      pos = registro.siguiente;
      const campos = registro.campos.map((c) => c.replace(/^"(.*)"$/, '$1'));
      if (campos.length <= Math.max(idxTitulo, idxVis, idxEsp, 0)) continue;

      const titulo = (campos[idxTitulo] || '').trim();
      if (!titulo) continue;

      const fecha = idxFecha >= 0 ? (campos[idxFecha] || '').trim() : '';
      const enlace = idxEnlace >= 0 ? (campos[idxEnlace] || '').trim() : '';
      const publicacionId = idxPublicacion >= 0 ? (campos[idxPublicacion] || '').trim() : '';

      const visualizaciones = idxVis >= 0 ? parseFloat(campos[idxVis]) || 0 : 0;
      const espectadores = idxEsp >= 0 ? parseFloat(campos[idxEsp]) || 0 : 0;
      const segundos = idxSeg >= 0 ? parseFloat(campos[idxSeg]) || 0 : 0;
      const impresiones = idxImp >= 0 ? parseFloat(campos[idxImp]) || 0 : 0;
      const interacciones = idxInt >= 0 ? parseFloat(campos[idxInt]) || 0 : 0;
      const reacciones = idxRea >= 0 ? parseFloat(campos[idxRea]) || 0 : 0;
      const ingresos = idxIngresos >= 0 ? parseFloat(campos[idxIngresos]) || 0 : 0;
      const monetizacion = idxMonetizacion >= 0 ? parseFloat(campos[idxMonetizacion]) || 0 : 0;
      const estrellas = idxEstrellas >= 0 ? parseFloat(campos[idxEstrellas]) || 0 : 0;

      rendimientos.push({
        archivo,
        titulo,
        fecha,
        enlace,
        publicacionId,
        visualizaciones,
        espectadores,
        segundosReproducidos: segundos,
        impresiones,
        interacciones,
        reacciones,
        ingresos,
        monetizacion,
        estrellas,
      });
    }
  }

  return rendimientos;
}

/**
 * Tokeniza un título en palabras significativas (>= 4 letras), sin acentos.
 */
function tokenizarTitulo(texto) {
  return (
    String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .match(/[a-z0-9]+/g) || []
  ).filter((w) => w.length >= 4);
}

/** Raíz ligera de una palabra (primeros 5 caracteres) para tolerar plurales/género/conjugaciones. */
function raizPalabra(token) {
  const t = String(token || '');
  return t.length >= 5 ? t.slice(0, 5) : t;
}

/** Descarta hashtags y todo lo que venga tras '#' en el título de un reel. */
function limpiarTitulo(texto) {
  return String(texto || '').split('#')[0];
}

/** Conjunto de raíces significativas de un texto (título de un reel), sin hashtags. */
function raicesDeTexto(texto) {
  return new Set(tokenizarTitulo(limpiarTitulo(texto)).map(raizPalabra));
}

/** Raíces de un proyecto combinando palabras del ID y de su título real. */
function raicesDeProyecto(idProyecto, tituloProyecto) {
  const palabras = [...palabrasClaveId(idProyecto), ...tokenizarTitulo(limpiarTitulo(tituloProyecto))];
  return new Set(palabras.filter((w) => w.length >= 4).map(raizPalabra));
}

/** Fracción de raíces del proyecto presentes en el reporte. */
function puntajeRaices(raicesProyecto, raicesReporte) {
  if (raicesProyecto.size === 0) return 0;
  let coincidencias = 0;
  for (const r of raicesProyecto) if (raicesReporte.has(r)) coincidencias += 1;
  return coincidencias / raicesProyecto.size;
}

const UMBRAL_RENDIMIENTO = 0.15;

/** Base del proyecto sin sufijo de versión (_v2, _v3, _original). */
function baseVersion(idProyecto) {
  return String(idProyecto).replace(/[_-](?:v\d+|original)$/i, '');
}

/** Número de versión (v2 -> 2, _original/base -> 0). */
function numeroVersion(idProyecto) {
  const m = String(idProyecto).match(/[_-]v(\d+)$/i);
  return m ? parseInt(m[1], 10) : 0;
}

/**
 * Asigna a cada proyecto su reporte de rendimiento.
 * - Emparejamiento por raíces de palabras (tolera plurales/género/conjugaciones).
 * - Los proyectos con el mismo nombre base y versiones (_v2/_v3/_original) se agrupan:
 *   el video con más vistas del grupo se asigna a la versión más alta (la más reciente/exitosa).
 */
function asignarRendimientos(listaProyectos, rendimientos, enlacesPrevios = {}) {
  const reels = rendimientos.map((r) => ({ ...r, _raices: raicesDeTexto(r.titulo) }));

  // Peso IDF por raíz: las palabras distintivas pesan más que "banco"/"cuando"/"dinero".
  const totalReels = reels.length || 1;
  const df = new Map();
  for (const r of reels) for (const s of r._raices) df.set(s, (df.get(s) || 0) + 1);
  const pesoIdf = (s) => Math.log((totalReels + 1) / ((df.get(s) || 0) + 1));
  // Similitud de Jaccard ponderada por IDF: inter / unión (con pesos por rareza).
  const scoreIdf = (raicesProyecto, raicesReporte) => {
    let inter = 0;
    let union = 0;
    for (const s of raicesProyecto) {
      const w = pesoIdf(s);
      union += w;
      if (raicesReporte.has(s)) inter += w;
    }
    for (const s of raicesReporte) {
      if (!raicesProyecto.has(s)) union += pesoIdf(s);
    }
    return union > 0 ? inter / union : 0;
  };

  // Candidatos por proyecto
  const candidatos = new Map();
  for (const p of listaProyectos) {
    const raicesP = raicesDeProyecto(p.id, p.titulo || '');
    const lista = [];
    reels.forEach((r, idx) => {
      const score = scoreIdf(raicesP, r._raices);
      if (score >= UMBRAL_RENDIMIENTO) lista.push({ idx, score });
    });
    lista.sort((a, b) =>
      b.score - a.score || (reels[b.idx].visualizaciones || 0) - (reels[a.idx].visualizaciones || 0)
    );
    candidatos.set(p.id, lista);
  }

  const resultado = new Map();
  const reelsUsados = new Set();

  const clonarReel = (idx, coincidencia) => {
    const reel = { ...reels[idx] };
    delete reel._raices;
    reel.coincidencia = Math.round((coincidencia || 0) * 100);
    return reel;
  };

  // Fase 0: enlaces persistidos (por id de publicación / enlace) para mantener estable
  // el emparejamiento entre actualizaciones de los archivos de rendimiento.
  const reelsPorPublicacion = new Map();
  reels.forEach((r, idx) => {
    if (r.publicacionId && !reelsPorPublicacion.has(r.publicacionId)) {
      reelsPorPublicacion.set(r.publicacionId, idx);
    }
  });
  for (const p of listaProyectos) {
    const prev = enlacesPrevios[p.id];
    if (!prev) continue;
    let idx;
    if (prev.publicacionId && reelsPorPublicacion.has(prev.publicacionId)) {
      idx = reelsPorPublicacion.get(prev.publicacionId);
    } else if (prev.enlace) {
      idx = reels.findIndex((r) => r.enlace && r.enlace === prev.enlace);
    }
    if (idx === undefined || idx < 0 || reelsUsados.has(idx)) continue;
    resultado.set(p.id, clonarReel(idx, 1));
    reelsUsados.add(idx);
  }

  // Fase A: grupos por versión (mismo base con _v2/_v3/_original).
  // Solo reels con coincidencia FUERTE (>= 0.25) entran al pool del grupo,
  // para que un match débil no se lleve por error el reel más exitoso.
  const UMBRAL_GRUPO = 0.25;
  const grupos = new Map();
  for (const p of listaProyectos) {
    const base = baseVersion(p.id);
    if (!grupos.has(base)) grupos.set(base, []);
    grupos.get(base).push(p);
  }
  for (const miembros of grupos.values()) {
    if (miembros.length < 2) continue;
    const reelsDelGrupo = new Map();
    for (const m of miembros) {
      for (const c of candidatos.get(m.id) || []) {
        if (c.score < UMBRAL_GRUPO) continue;
        if (!reelsDelGrupo.has(c.idx) || c.score > reelsDelGrupo.get(c.idx)) {
          reelsDelGrupo.set(c.idx, c.score);
        }
      }
    }
    if (reelsDelGrupo.size === 0) continue;

    // El reel más exitoso del grupo va a la versión más alta (la más reciente/exitosa).
    const reelsOrdenados = [...reelsDelGrupo.keys()].sort(
      (a, b) => (reels[b].visualizaciones || 0) - (reels[a].visualizaciones || 0)
    );
    const miembrosOrdenados = [...miembros].sort((a, b) => numeroVersion(b.id) - numeroVersion(a.id));

    for (let k = 0; k < miembrosOrdenados.length && k < reelsOrdenados.length; k += 1) {
      const m = miembrosOrdenados[k];
      const idx = reelsOrdenados[k];
      if (reelsUsados.has(idx) || resultado.has(m.id)) continue;
      resultado.set(m.id, clonarReel(idx, reelsDelGrupo.get(idx)));
      reelsUsados.add(idx);
    }
  }

  // Fase B: resto de proyectos, asignación global por mejor puntaje (no por orden de listado).
  const restantes = [];
  for (const p of listaProyectos) {
    if (resultado.has(p.id)) continue;
    for (const c of candidatos.get(p.id) || []) {
      if (reelsUsados.has(c.idx)) continue;
      restantes.push({ idProyecto: p.id, idx: c.idx, score: c.score });
    }
  }
  restantes.sort((a, b) =>
    b.score - a.score || (reels[b.idx].visualizaciones || 0) - (reels[a.idx].visualizaciones || 0)
  );
  for (const c of restantes) {
    if (resultado.has(c.idProyecto) || reelsUsados.has(c.idx)) continue;
    resultado.set(c.idProyecto, clonarReel(c.idx, c.score));
    reelsUsados.add(c.idx);
  }

  // Fase C (rescate): proyectos aún sin enlazar. Si un reel libre comparte una palabra
  // distintiva (rara) y la cobertura es alta, se enlaza. Evita que títulos redactados
  // muy distinto (pero del mismo tema) queden sin publicar.
  const rescate = [];
  for (const p of listaProyectos) {
    if (resultado.has(p.id)) continue;
    const raicesP = raicesDeProyecto(p.id, p.titulo || '');
    let pesoTotalP = 0;
    for (const s of raicesP) pesoTotalP += pesoIdf(s);
    if (pesoTotalP <= 0) continue;
    reels.forEach((r, idx) => {
      if (reelsUsados.has(idx)) return;
      let inter = 0;
      let tieneDistintiva = false;
      for (const s of raicesP) {
        if (r._raices.has(s)) {
          inter += pesoIdf(s);
          // Distintiva = palabra que aparece en un solo reel (nombre propio / término único).
          if ((df.get(s) || 0) === 1) tieneDistintiva = true;
        }
      }
      const cobertura = inter / pesoTotalP;
      if (cobertura >= 0.3 && tieneDistintiva) {
        rescate.push({ idProyecto: p.id, idx, cobertura });
      }
    });
  }
  rescate.sort((a, b) =>
    b.cobertura - a.cobertura || (reels[b.idx].visualizaciones || 0) - (reels[a.idx].visualizaciones || 0)
  );
  for (const c of rescate) {
    if (resultado.has(c.idProyecto) || reelsUsados.has(c.idx)) continue;
    resultado.set(c.idProyecto, clonarReel(c.idx, c.cobertura));
    reelsUsados.add(c.idx);
  }

  return resultado;
}

/**
 * Determina el estado de un proyecto según su salida real (sin depender del comando `hecho`):
 * - publicado: ya tiene video generado Y aparece en rendimientos (fue publicado)
 * - verde (Terminado): ya tiene su video generado (MP4)
 * - amarillo (A medio hacer): tiene salida parcial (audio/preview/QA) pero aún no hay video
 * - rojo (Sin iniciar): solo estructura básica, sin salida significativa
 */
function determinarEstadoProyecto(idProyecto, dirProyecto, dirSalidaProy, publicado = false) {
  const tieneMezcla = fs.existsSync(path.join(dirSalidaProy, 'mezcla.wav')) && fs.statSync(path.join(dirSalidaProy, 'mezcla.wav')).isFile();
  const tienePreview = fs.existsSync(path.join(dirSalidaProy, 'preview.png')) && fs.statSync(path.join(dirSalidaProy, 'preview.png')).isFile();
  const rutaQa = path.join(dirSalidaProy, 'qa_resultados.json');
  const tieneQa = fs.existsSync(rutaQa) && fs.statSync(rutaQa).isFile();

  // Verificar si hay video final generado (MP4 en la raíz de salida/).
  // Los MP4 de salida/beats/ son segmentos sueltos, no el video terminado.
  let tieneVideo = false;
  if (fs.existsSync(dirSalidaProy) && fs.statSync(dirSalidaProy).isDirectory()) {
    try {
      for (const nombre of fs.readdirSync(dirSalidaProy)) {
        if (nombre.toLowerCase().endsWith('.mp4')) { tieneVideo = true; break; }
      }
    } catch { /* ignorar */ }
  }

  let qaEstado = null;
  if (tieneQa) {
    try {
      const qa = JSON.parse(fs.readFileSync(rutaQa, 'utf8'));
      qaEstado = qa.resumen?.estado_general || null;
    } catch { qaEstado = null; }
  }

  const base = { tieneVideo, tieneAudio: tieneMezcla, tieneQa, qaEstado };

  // Contenido base = el proyecto ya está empezado (tiene plan, guion, beats, escena o manifiesto).
  let tieneContenidoBase = false;
  try {
    tieneContenidoBase =
      fs.existsSync(path.join(dirProyecto, 'proyecto.json')) ||
      fs.existsSync(path.join(dirProyecto, 'guion.json')) ||
      fs.existsSync(path.join(dirProyecto, 'proyecto.js')) ||
      fs.existsSync(path.join(dirProyecto, 'beats')) ||
      fs.readdirSync(dirProyecto).some((n) => /^plan_maestro.*\.md$/i.test(n));
  } catch { tieneContenidoBase = false; }

  if (publicado) {
    return { estado: 'publicado', texto: 'Publicado', ...base };
  }
  if (tieneVideo) {
    return { estado: 'verde', texto: 'Terminado', ...base };
  }
  if (tieneMezcla || tienePreview || tieneQa || tieneContenidoBase) {
    return { estado: 'amarillo', texto: 'A medio hacer', ...base };
  }
  return { estado: 'rojo', texto: 'Sin iniciar', ...base, tieneVideo: false, tieneAudio: false };
}

/** Punto de registro limpio para rutas /api/agentes* y ejecutar-ia (Paso 3). */
let manejadorRutasAgentes = null;

/** Conexiones SSE abiertas al stream de cambios (para cerrarlas al apagar el servidor). */
const conexionesCambios = new Set();

/**
 * Registra un manejador asíncrono para despachar peticiones bajo `/api/agentes*`.
 * El manejador recibe `(req, res, contexto)` y debe devolver `true` si atendió la ruta.
 */
export function registrarRutasAgentes(manejador) {
  manejadorRutasAgentes = typeof manejador === 'function' ? manejador : null;
}

// Registrar el módulo nativo de agentes por defecto.
registrarRutasAgentes(manejarRutasAgentes);

/**
 * Crea un error con código HTTP adjunto.
 */
function crearErrorHttp(mensaje, codigoHttp = 400, extras = {}) {
  const err = new Error(mensaje);
  err.codigoHttp = codigoHttp;
  Object.assign(err, extras);
  return err;
}

/**
 * Determina el puerto desde --puerto=, process.env.PORT o 3456 por defecto.
 */
function resolverPuertoDesdeEntorno(argv = process.argv.slice(2)) {
  let valorCrudo = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--puerto=')) {
      valorCrudo = arg.slice('--puerto='.length);
      break;
    }
    if (arg === '--puerto' && argv[i + 1]) {
      valorCrudo = argv[i + 1];
      break;
    }
  }
  if (valorCrudo === null && process.env.PORT) {
    valorCrudo = process.env.PORT;
  }
  if (valorCrudo === null) return PUERTO_DEFECTO;

  const puerto = Number.parseInt(valorCrudo, 10);
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error(`Puerto inválido: "${valorCrudo}".`);
  }
  return puerto;
}

/**
 * Envía una respuesta JSON con cabeceras sin caché.
 */
function enviarJson(res, codigoEstado, datos) {
  if (res.headersSent) return;
  const cuerpo = JSON.stringify(datos);
  res.writeHead(codigoEstado, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(cuerpo),
  });
  res.end(cuerpo);
}

/**
 * Lee y parsea un cuerpo JSON opcional de la petición HTTP.
 */
async function leerCuerpoJson(req, { obligatorio = false } = {}) {
  return new Promise((resolve, reject) => {
    const fragmentos = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > LIMITE_CUERPO_BYTES) {
        reject(crearErrorHttp('El cuerpo de la petición excede el límite permitido.', 413));
        req.destroy();
        return;
      }
      fragmentos.push(chunk);
    });

    req.on('error', (err) => reject(err));

    req.on('end', () => {
      const texto = Buffer.concat(fragmentos).toString('utf8').trim();
      if (!texto) {
        if (obligatorio) {
          reject(crearErrorHttp('Se requiere un cuerpo JSON.', 400));
        } else {
          resolve({});
        }
        return;
      }
      try {
        resolve(JSON.parse(texto));
      } catch {
        reject(crearErrorHttp('El cuerpo de la petición no es JSON válido.', 400));
      }
    });
  });
}

/**
 * Lee un archivo JSON si existe; devuelve null si no existe o falla el parseo.
 */
function leerJsonOpcional(rutaArchivo) {
  if (!fs.existsSync(rutaArchivo)) return null;
  try {
    return JSON.parse(fs.readFileSync(rutaArchivo, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Valida y normaliza un ID de proyecto (soporta IDs anidados como _pruebas/test_audio).
 */
function resolverDirectorioProyecto(idProyecto) {
  if (!idProyecto || typeof idProyecto !== 'string') {
    throw crearErrorHttp('ID de proyecto inválido.', 400);
  }
  const normalizado = idProyecto.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!normalizado) {
    throw crearErrorHttp('ID de proyecto vacío.', 400);
  }

  const partes = normalizado.split('/');
  for (const parte of partes) {
    if (!parte || parte === '.' || parte === '..' || parte.startsWith('.')) {
      throw crearErrorHttp(`ID de proyecto no permitido: "${idProyecto}".`, 400);
    }
  }

  const dirProyecto = path.resolve(DIR_PROYECTOS, normalizado);
  if (!dirProyecto.startsWith(DIR_PROYECTOS + path.sep)) {
    throw crearErrorHttp('Ruta de proyecto fuera de los límites permitidos.', 403);
  }
  if (!fs.existsSync(dirProyecto) || !fs.statSync(dirProyecto).isDirectory()) {
    throw crearErrorHttp(`Proyecto no encontrado: "${normalizado}".`, 404);
  }
  return { id: normalizado, dirProyecto };
}

/**
 * Valida y resuelve una ruta relativa dentro de proyectos/<id>/ bloqueando .snapshots y path traversal.
 */
function resolverArchivoDentroProyecto(dirProyecto, rutaRelativa) {
  if (!rutaRelativa || typeof rutaRelativa !== 'string') {
    throw crearErrorHttp('Se requiere el parámetro "ruta".', 400);
  }
  const limpia = rutaRelativa.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!limpia || limpia.includes('\0')) {
    throw crearErrorHttp('Ruta de archivo inválida.', 400);
  }

  const segmentos = limpia.split('/');
  for (const seg of segmentos) {
    if (!seg || seg === '.' || seg === '..' || seg === '.snapshots') {
      throw crearErrorHttp(`Acceso denegado a la ruta: "${rutaRelativa}".`, 403);
    }
  }

  const rutaAbsoluta = path.resolve(dirProyecto, limpia);
  if (!rutaAbsoluta.startsWith(dirProyecto + path.sep)) {
    throw crearErrorHttp('Intento de acceso fuera del directorio del proyecto.', 403);
  }

  return { rutaRelativa: limpia, rutaAbsoluta };
}

/**
 * Lista archivos directos de una subcarpeta (ej. beats/ o utileria/) ordenados alfabéticamente.
 */
function listarArchivosCarpeta(dirCarpeta) {
  if (!fs.existsSync(dirCarpeta)) return [];
  try {
    return fs
      .readdirSync(dirCarpeta, { withFileTypes: true })
      .filter((entrada) => entrada.isFile() && !entrada.name.startsWith('.'))
      .map((entrada) => entrada.name)
      .sort((a, b) => a.localeCompare(b, 'es'));
  } catch {
    return [];
  }
}

/**
 * Indica si un directorio parece un proyecto aunque no tenga proyecto.json
 * (tiene plan, guion, beats, escena o utilería).
 */
function carpetaLuceProyecto(dir) {
  try {
    const entradas = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entradas) {
      const n = e.name.toLowerCase();
      if (e.isFile() && (n === 'guion.json' || n === 'proyecto.js' || n === 'index.html' || /^plan_maestro.*\.md$/.test(n))) {
        return true;
      }
      if (e.isDirectory() && (n === 'beats' || n === 'utileria')) return true;
    }
  } catch { /* ignorar */ }
  return false;
}

/** Deriva un título legible del PLAN_MAESTRO.md (primera línea '# ...') o del id. */
function tituloDesdePlan(dir, idRelativo) {
  try {
    const archivos = fs.readdirSync(dir).filter((n) => /^plan_maestro.*\.md$/i.test(n));
    if (archivos.length > 0) {
      const contenido = fs.readFileSync(path.join(dir, archivos[0]), 'utf8');
      const linea = contenido.split(/\r?\n/).map((l) => l.trim()).find((l) => l.startsWith('#'));
      if (linea) {
        const titulo = linea.replace(/^#+\s*/, '').replace(/\s*—.*$/, '').trim();
        // Si el encabezado es genérico (p. ej. "PLAN MAESTRO EN 2 COMPUERTAS"), usar el id.
        if (titulo && !/^plan\s+maestro/i.test(titulo)) return titulo;
      }
    }
  } catch { /* ignorar */ }
  return idRelativo;
}

/**
 * Escanea recursivamente proyectos/ buscando carpetas de proyecto (con proyecto.json
 * o, al menos, con plan/guion/beats), ignorando .snapshots y carpetas con '.'.
 */
function escanearProyectos(dirActual = DIR_PROYECTOS, prefijo = '', acumulados = []) {
  if (!fs.existsSync(dirActual)) return acumulados;

  const entradas = fs.readdirSync(dirActual, { withFileTypes: true });
  for (const entrada of entradas) {
    if (!entrada.isDirectory()) continue;
    if (entrada.name === '.snapshots' || entrada.name.startsWith('.')) continue;

    const rutaHijo = path.join(dirActual, entrada.name);
    const idRelativo = prefijo ? `${prefijo}/${entrada.name}` : entrada.name;
    const rutaManifiesto = path.join(rutaHijo, 'proyecto.json');
    const tieneManifiesto = fs.existsSync(rutaManifiesto);

    if (tieneManifiesto || carpetaLuceProyecto(rutaHijo)) {
      const manifiesto = tieneManifiesto ? leerJsonOpcional(rutaManifiesto) : null;
      const dirSalidaProy = path.join(DIR_SALIDA, idRelativo);
      const rutaAudio = path.join(dirSalidaProy, 'mezcla.wav');
      const rutaPreview = path.join(dirSalidaProy, 'preview.png');
      const rutaQa = path.join(dirSalidaProy, 'qa_resultados.json');
      const rutaGuion = path.join(rutaHijo, 'guion.json');
      const beats = listarArchivosCarpeta(path.join(rutaHijo, 'beats'));

      acumulados.push({
        id: idRelativo,
        titulo: manifiesto?.titulo || manifiesto?.nombre || tituloDesdePlan(rutaHijo, idRelativo),
        fps: manifiesto?.fps ?? 30,
        cantidadBeats: beats.length,
        tieneGuion: fs.existsSync(rutaGuion),
        tieneManifiesto,
        audioDisponible: fs.existsSync(rutaAudio),
        previewDisponible: fs.existsSync(rutaPreview),
        qaDisponible: fs.existsSync(rutaQa),
      });
    } else {
      escanearProyectos(rutaHijo, idRelativo, acumulados);
    }
  }

  return acumulados.sort((a, b) => a.id.localeCompare(b.id, 'es'));
}

/**
 * Construye el estado consolidado de un proyecto para GET /api/proyectos/:id/estado.
 */
function construirEstadoProyecto(idProyecto) {
  const { id, dirProyecto } = resolverDirectorioProyecto(idProyecto);
  const dirSalidaProy = path.join(DIR_SALIDA, id);

  const manifiesto = leerJsonOpcional(path.join(dirProyecto, 'proyecto.json'));
  const guion = leerJsonOpcional(path.join(dirProyecto, 'guion.json'));
  const qa = leerJsonOpcional(path.join(dirSalidaProy, 'qa_resultados.json'));

  let tiempos = null;
  try {
    tiempos = cargarTiemposProyecto(id, RAIZ);
  } catch {
    tiempos = null;
  }

  const audioDisponible = fs.existsSync(path.join(dirSalidaProy, 'mezcla.wav'));
  const rutaAudio = audioDisponible ? `/salida/${id}/mezcla.wav` : null;
  const previewDisponible = fs.existsSync(path.join(dirSalidaProy, 'preview.png'));
  const entregables = construirEntregablesProyecto(id);
  const videoDisponible = entregables.video.disponible;

  const archivos = {
    beats: listarArchivosCarpeta(path.join(dirProyecto, 'beats')),
    utileria: listarArchivosCarpeta(path.join(dirProyecto, 'utileria')),
  };

  return {
    id,
    manifiesto,
    guion,
    tiempos,
    qa,
    audioDisponible,
    rutaAudio,
    previewDisponible,
    videoDisponible,
    archivos,
    flujoTrabajo: calcularEstadoFlujoProyecto(RAIZ, id),
  };
}

/**
 * Construye una URL pública bajo /salida/ con cada segmento codificado.
 */
function urlArchivoSalida(idProyecto, rutaRelativa) {
  const codificar = (valor) => valor.split('/').map(encodeURIComponent).join('/');
  return `/salida/${codificar(idProyecto)}/${codificar(rutaRelativa)}`;
}

/**
 * Describe un entregable real con tamaño y fecha de modificación.
 */
function describirEntregable(rutaAbsoluta, url, nombre = null) {
  const estadisticas = fs.statSync(rutaAbsoluta);
  const datos = {
    url,
    tamanoBytes: estadisticas.size,
    actualizadoEn: new Date(estadisticas.mtimeMs).toISOString(),
  };
  return nombre === null ? { disponible: true, ...datos } : { disponible: true, nombre, ...datos };
}

/** Entregable inexistente, con la misma forma que uno disponible. */
function entregableAusente(conNombre = false) {
  const datos = { url: null, tamanoBytes: 0, actualizadoEn: null };
  return conNombre ? { disponible: false, nombre: null, ...datos } : { disponible: false, ...datos };
}

/**
 * Extrae el id de beat de un nombre como beat_01.js, beat_01_preview.png o beat_01.mp4.
 */
function extraerIdBeatDesdeNombre(nombreArchivo) {
  const nombre = String(nombreArchivo || '').split(/[\\/]/).pop() || '';
  const base = nombre
    .replace(/\.[^.]+$/, '')
    .replace(/_preview$/i, '');
  const coincidencia = /^(beat[_-][\w-]+)$/i.exec(base);
  return coincidencia ? coincidencia[1].replace(/-/g, '_') : null;
}

/**
 * Catálogo de entregables disponibles en salida/<id>/ para el visor integrado.
 */
function construirEntregablesProyecto(idProyecto) {
  const { id } = resolverDirectorioProyecto(idProyecto);
  const dirSalidaProy = path.join(DIR_SALIDA, id);
  const resultado = {
    ok: true,
    proyecto: id,
    preview: entregableAusente(),
    previewsBeats: [],
    video: entregableAusente(true),
    videosBeats: [],
    audio: entregableAusente(true),
  };
  if (!fs.existsSync(dirSalidaProy) || !fs.statSync(dirSalidaProy).isDirectory()) {
    return resultado;
  }

  const rutaPreview = path.join(dirSalidaProy, 'preview.png');
  if (fs.existsSync(rutaPreview) && fs.statSync(rutaPreview).isFile()) {
    resultado.preview = describirEntregable(
      rutaPreview,
      urlArchivoSalida(id, 'preview.png')
    );
  }

  const rutaAudio = path.join(dirSalidaProy, 'mezcla.wav');
  if (fs.existsSync(rutaAudio) && fs.statSync(rutaAudio).isFile()) {
    resultado.audio = describirEntregable(
      rutaAudio,
      urlArchivoSalida(id, 'mezcla.wav'),
      'mezcla.wav'
    );
  }

  const videosRaiz = listarArchivosCarpeta(dirSalidaProy)
    .filter((nombre) => /\.mp4$/i.test(nombre))
    .map((nombre) => {
      const ruta = path.join(dirSalidaProy, nombre);
      return { nombre, ruta, mtimeMs: fs.statSync(ruta).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs || a.nombre.localeCompare(b.nombre, 'es'));
  if (videosRaiz.length > 0) {
    const elegido = videosRaiz[0];
    resultado.video = describirEntregable(
      elegido.ruta,
      urlArchivoSalida(id, elegido.nombre),
      elegido.nombre
    );
  }

  const dirBeats = path.join(dirSalidaProy, 'beats');
  for (const nombre of listarArchivosCarpeta(dirBeats)) {
    const ruta = path.join(dirBeats, nombre);
    const idBeat = extraerIdBeatDesdeNombre(nombre);
    if (!idBeat || !fs.statSync(ruta).isFile()) continue;
    if (/\.png$/i.test(nombre)) {
      const info = describirEntregable(ruta, urlArchivoSalida(id, `beats/${nombre}`));
      resultado.previewsBeats.push({
        idBeat,
        nombre,
        url: info.url,
        tamanoBytes: info.tamanoBytes,
        actualizadoEn: info.actualizadoEn,
      });
    } else if (/\.mp4$/i.test(nombre)) {
      const info = describirEntregable(ruta, urlArchivoSalida(id, `beats/${nombre}`));
      resultado.videosBeats.push({
        idBeat,
        nombre,
        url: info.url,
        tamanoBytes: info.tamanoBytes,
        actualizadoEn: info.actualizadoEn,
      });
    }
  }
  const ordenBeats = (a, b) => a.idBeat.localeCompare(b.idBeat, 'es', { numeric: true });
  resultado.previewsBeats.sort(ordenBeats);
  resultado.videosBeats.sort(ordenBeats);

  return resultado;
}

/**
 * Normaliza una ruta vigilada a una ruta relativa con separadores '/'.
 */
function rutaRelativaVigilada(rutaAbsoluta, directorioBase) {
  return path.relative(directorioBase, rutaAbsoluta).split(path.sep).join('/').replace(/^\.\//, '');
}

/**
 * Ignora snapshots, ocultos, temporales y archivos de editor marcados con '~'.
 */
function esRutaCambioIgnorada(rutaRelativa) {
  const partes = rutaRelativa.split('/').filter(Boolean);
  if (partes.some((parte) => parte === '.snapshots' || parte.startsWith('.'))) return true;
  const nombre = partes[partes.length - 1] || '';
  return /\.(tmp|swp)$/i.test(nombre) || nombre.includes('~');
}

/**
 * Clasifica un cambio para que el frontend sepa qué parte debe recargar.
 */
function clasificarCambioArchivo(origen, rutaRelativa) {
  const rel = rutaRelativa.replace(/\\/g, '/');
  if (origen === 'proyecto') {
    if (rel.startsWith('beats/')) return /\.js$/i.test(rel) ? 'beat' : 'otro';
    if (rel.startsWith('utileria/')) return 'utileria';
    if (/(^|\/)proyecto\.js$/i.test(rel) || /\.html$/i.test(rel)) return 'escena';
    if (/(^|\/)guion\.json$/i.test(rel)) return 'guion';
    if (/(^|\/)proyecto\.json$/i.test(rel)) return 'manifiesto';
    return 'otro';
  }
  if (/(^|\/)preview\.png$/i.test(rel) || /^beats\/.+preview\.png$/i.test(rel)) return 'preview';
  if (/\.mp4$/i.test(rel)) return 'video';
  if (
    /(^|\/)mezcla\.wav$/i.test(rel) ||
    rel.startsWith('cache_audio/') ||
    /(^|\/)audio_tiempos\.json$/i.test(rel)
  ) {
    return 'audio';
  }
  if (/qa/i.test(rel)) return 'qa';
  return 'otro';
}

/**
 * SSE de cambios: observa proyectos/<id>/ y salida/<id>/ con debounce por archivo.
 */
function manejarCambiosSSE(idProyecto, req, res) {
  const { id, dirProyecto } = resolverDirectorioProyecto(idProyecto);
  const dirSalidaProy = path.join(DIR_SALIDA, id);

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  if (typeof res.flushHeaders === 'function') res.flushHeaders();
  res.write(': conectado\n\n');

  const watchers = new Set();
  const pendientes = new Map();
  const directoriosVigilados = new Set();
  let cerrado = false;

  function crearWatcherSeguro(dir, alCambiar) {
    if (!fs.existsSync(dir) || directoriosVigilados.has(dir)) return false;
    directoriosVigilados.add(dir);
    const plataformasRecursivas = process.platform === 'win32' || process.platform === 'darwin';
    if (plataformasRecursivas) {
      try {
        const watcher = fs.watch(dir, { recursive: true }, alCambiar);
        watchers.add(watcher);
        return true;
      } catch {
        // Algunas unidades no soportan recursive: se degrada a watchers por carpeta.
      }
    }
    try {
      const watcher = fs.watch(dir, alCambiar);
      watchers.add(watcher);
    } catch {
      directoriosVigilados.delete(dir);
      return false;
    }
    return false;
  }

  function procesarEvento(dirVigilado, nombreArchivo) {
    if (!nombreArchivo || cerrado) return;
    const nombre = String(nombreArchivo);
    const abs = path.isAbsolute(nombre) ? nombre : path.resolve(dirVigilado, nombre);
    let rutaAbsoluta;
    try {
      rutaAbsoluta = path.resolve(abs);
    } catch {
      return;
    }

    const relProyecto = rutaRelativaVigilada(rutaAbsoluta, dirProyecto);
    const relSalida = rutaRelativaVigilada(rutaAbsoluta, dirSalidaProy);
    let origen = null;
    let rutaRelativa = null;
    if (relProyecto !== '' && !relProyecto.startsWith('../') && relProyecto !== '..') {
      origen = 'proyecto';
      rutaRelativa = relProyecto;
    } else if (relSalida !== '' && !relSalida.startsWith('../') && relSalida !== '..') {
      origen = 'salida';
      rutaRelativa = relSalida;
    }
    if (!origen || esRutaCambioIgnorada(rutaRelativa)) return;
    try {
      if (fs.existsSync(rutaAbsoluta) && fs.statSync(rutaAbsoluta).isDirectory()) return;
    } catch {
      // El archivo pudo desaparecer durante el evento; se notifica igualmente.
    }

    const clave = `${origen}:${rutaRelativa}`;
    if (pendientes.has(clave)) clearTimeout(pendientes.get(clave));
    pendientes.set(
      clave,
      setTimeout(() => {
        pendientes.delete(clave);
        if (cerrado || res.writableEnded || res.destroyed) return;
        const evento = {
          tipo: 'cambio_archivo',
          origen,
          categoria: clasificarCambioArchivo(origen, rutaRelativa),
          rutaRelativa,
          idBeat: extraerIdBeatDesdeNombre(rutaRelativa),
          timestamp: Date.now(),
        };
        try {
          res.write(`event: cambio_archivo\ndata: ${JSON.stringify(evento)}\n\n`);
        } catch {
          limpiar();
        }
      }, DEBOUNCE_CAMBIOS_MS)
    );
  }

  const alCambiarProyecto = (evento, nombre) => {
    void evento;
    procesarEvento(dirProyecto, nombre);
  };
  const alCambiarSalida = (evento, nombre) => {
    void evento;
    procesarEvento(dirSalidaProy, nombre);
  };
  const alCambiarSalidaPadre = (evento, nombre) => {
    void evento;
    if (!nombre) return;
    const relPadre = String(nombre).replace(/\\/g, '/');
    const prefijo = `${id}/`;
    if (relPadre === id || relPadre.startsWith(prefijo)) {
      procesarEvento(DIR_SALIDA, relPadre);
    }
  };

  let proyectoRecursivo = crearWatcherSeguro(dirProyecto, alCambiarProyecto);
  crearWatcherSeguro(DIR_SALIDA, alCambiarSalidaPadre);
  let salidaRecursiva = false;

  function vigilarSalidaSiExiste() {
    if (!fs.existsSync(dirSalidaProy) || !fs.statSync(dirSalidaProy).isDirectory()) return;
    salidaRecursiva = crearWatcherSeguro(dirSalidaProy, alCambiarSalida) || salidaRecursiva;
  }
  vigilarSalidaSiExiste();

  /** Fallback para sistemas sin `recursive`: vigila cada carpeta ya existente. */
  function agregarWatchersPorCarpeta(base) {
    if (!fs.existsSync(base)) return;
    function recorrer(dir) {
      let entradas = [];
      try {
        entradas = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entrada of entradas) {
        if (!entrada.isDirectory() || entrada.name.startsWith('.')) continue;
        const abs = path.join(dir, entrada.name);
        crearWatcherSeguro(abs, (evento, nombre) => {
          void evento;
          procesarEvento(abs, nombre);
        });
        recorrer(abs);
      }
    }
    recorrer(base);
  }

  if (!proyectoRecursivo) agregarWatchersPorCarpeta(dirProyecto);
  if (fs.existsSync(dirSalidaProy) && !salidaRecursiva) {
    agregarWatchersPorCarpeta(dirSalidaProy);
  }

  const latido = setInterval(() => {
    if (res.writableEnded || res.destroyed) {
      limpiar();
      return;
    }
    try {
      res.write(': latido\n\n');
    } catch {
      limpiar();
    }
  }, INTERVALO_LATIDO_CAMBIOS_MS);
  latido.unref();

  const refresco = setInterval(() => {
    if (cerrado) return;
    const salidaExiste = fs.existsSync(dirSalidaProy);
    if (salidaExiste && !directoriosVigilados.has(dirSalidaProy)) vigilarSalidaSiExiste();
    if (!proyectoRecursivo) agregarWatchersPorCarpeta(dirProyecto);
    if (salidaExiste && !salidaRecursiva) {
      agregarWatchersPorCarpeta(dirSalidaProy);
    }
  }, INTERVALO_REFRESCO_WATCHERS_MS);
  refresco.unref();

  function limpiar() {
    if (cerrado) return;
    cerrado = true;
    clearInterval(latido);
    clearInterval(refresco);
    for (const temporizador of pendientes.values()) clearTimeout(temporizador);
    pendientes.clear();
    for (const watcher of watchers) {
      try {
        watcher.close();
      } catch {
        // El watcher ya estaba cerrado.
      }
    }
    watchers.clear();
    directoriosVigilados.clear();
    conexionesCambios.delete(res);
  }

  conexionesCambios.add(res);
  req.on('close', limpiar);
  res.on('close', limpiar);
}

/**
 * Escanea archivos con ciertas extensiones dentro de un directorio (sin fallar si no existe).
 */
function escanearArchivosPorExtension(dirBase, extensiones, { recursivo = false, ignorarDirs = [] } = {}) {
  const encontrados = [];
  if (!dirBase || !fs.existsSync(dirBase)) return encontrados;

  const setIgnorar = new Set(ignorarDirs);
  function recorrer(actual) {
    let entradas = [];
    try {
      entradas = fs.readdirSync(actual, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entrada of entradas) {
      if (entrada.name.startsWith('.')) continue;
      const abs = path.join(actual, entrada.name);
      if (entrada.isDirectory()) {
        if (recursivo && !setIgnorar.has(entrada.name)) {
          recorrer(abs);
        }
      } else if (entrada.isFile()) {
        const ext = path.extname(entrada.name).toLowerCase();
        if (extensiones.includes(ext)) {
          encontrados.push(abs);
        }
      }
    }
  }

  recorrer(dirBase);
  return encontrados;
}

/**
 * Construye el catálogo real de recursos de audio disponibles para un proyecto:
 * SFX (librería + proyecto), voces de referencia y pistas de música.
 */
function construirRecursosAudio(idProyecto) {
  const { id, dirProyecto } = resolverDirectorioProyecto(idProyecto);
  const guion = leerJsonOpcional(path.join(dirProyecto, 'guion.json'));

  const aRelativa = (abs) => path.relative(RAIZ, abs).split(path.sep).join('/');

  // 1. SFX: libreria/audio/sfx/ + proyectos/<id>/audio/sfx/ + proyectos/<id>/sfx/ + proyectos/<id>/audio/*.wav
  const sfx = [];
  const rutasSfxVistas = new Set();

  const registrarSfx = (abs, origen) => {
    const rel = aRelativa(abs);
    if (rutasSfxVistas.has(rel)) return;
    rutasSfxVistas.add(rel);
    const nombre = path.basename(abs, path.extname(abs));
    sfx.push({
      nombre,
      origen,
      rutaRelativa: rel,
      url: `/${rel}`,
    });
  };

  for (const abs of escanearArchivosPorExtension(path.join(DIR_LIBRERIA_AUDIO, 'sfx'), ['.wav'])) {
    registrarSfx(abs, 'libreria');
  }
  for (const sub of [
    path.join(dirProyecto, 'audio', 'sfx'),
    path.join(dirProyecto, 'sfx'),
    path.join(dirProyecto, 'audio'),
  ]) {
    for (const abs of escanearArchivosPorExtension(sub, ['.wav'])) {
      registrarSfx(abs, 'proyecto');
    }
  }
  sfx.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.origen.localeCompare(b.origen, 'es'));

  // 2. Voces de referencia (.wav)
  const voces = [];
  const rutasVocesVistas = new Set();
  const registrarVoz = (abs) => {
    const rel = aRelativa(abs);
    if (rutasVocesVistas.has(rel)) return;
    rutasVocesVistas.add(rel);
    voces.push({
      nombre: path.basename(abs, path.extname(abs)),
      rutaRelativa: rel,
    });
  };

  const carpetasVoces = [
    path.join(RAIZ, 'Stupy_Doo_dataset', 'voice_top15'),
    path.join(DIR_LIBRERIA_AUDIO, 'voces'),
    DIR_LIBRERIA_AUDIO,
  ];
  if (typeof guion?.voz?.referenciaWav === 'string' && guion.voz.referenciaWav.trim()) {
    const absRef = path.resolve(RAIZ, guion.voz.referenciaWav.trim());
    if (absRef.startsWith(RAIZ + path.sep)) {
      if (fs.existsSync(absRef) && fs.statSync(absRef).isFile()) {
        registrarVoz(absRef);
      }
      carpetasVoces.push(path.dirname(absRef));
    }
  }
  for (const dirVoz of carpetasVoces) {
    for (const abs of escanearArchivosPorExtension(dirVoz, ['.wav'])) {
      registrarVoz(abs);
    }
  }
  voces.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  // 3. Músicas (.wav / .mp3)
  const musicas = [];
  const rutasMusicasVistas = new Set();
  const registrarMusica = (abs) => {
    const rel = aRelativa(abs);
    if (rutasMusicasVistas.has(rel)) return;
    rutasMusicasVistas.add(rel);
    const puedeServirUrl =
      rel.startsWith('libreria/audio/') ||
      rel.startsWith('proyectos/') ||
      rel.startsWith('referencias/');
    musicas.push({
      nombre: path.basename(abs, path.extname(abs)),
      rutaRelativa: rel,
      url: puedeServirUrl ? `/${rel}` : null,
    });
  };

  const carpetasMusica = [
    path.join(DIR_LIBRERIA_AUDIO, 'musica'),
    DIR_LIBRERIA_AUDIO,
    path.join(dirProyecto, 'audio', 'musica'),
    dirProyecto,
  ];
  if (typeof guion?.musica?.archivo === 'string' && guion.musica.archivo.trim()) {
    const absMus = path.resolve(RAIZ, guion.musica.archivo.trim());
    if (absMus.startsWith(RAIZ + path.sep)) {
      if (fs.existsSync(absMus) && fs.statSync(absMus).isFile()) {
        registrarMusica(absMus);
      }
      carpetasMusica.push(path.dirname(absMus));
    }
  }
  for (const dirMus of carpetasMusica) {
    for (const abs of escanearArchivosPorExtension(dirMus, ['.wav', '.mp3'])) {
      registrarMusica(abs);
    }
  }
  musicas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  return {
    ok: true,
    proyecto: id,
    sfx,
    voces,
    musicas,
  };
}

/**
 * Obtiene el tipo MIME a partir de la extensión del archivo.
 */
function obtenerTipoMime(rutaArchivo) {
  const ext = path.extname(rutaArchivo).toLowerCase();
  return TIPOS_MIME[ext] || 'application/octet-stream';
}

/**
 * Sirve un archivo estático de forma segura dentro de un directorio base,
 * con soporte completo para peticiones HTTP Range (206 Partial Content).
 */
function servirArchivoConRange(req, res, dirBase, rutaRelativaUrl, { soportarRange = true } = {}) {
  const metodo = req.method || 'GET';
  if (metodo !== 'GET' && metodo !== 'HEAD') {
    enviarJson(res, 405, { ok: false, error: 'Método no permitido.' });
    return;
  }

  let decodificada;
  try {
    decodificada = rutaRelativaUrl
      .split('/')
      .filter((s) => s.length > 0)
      .map((s) => decodeURIComponent(s))
      .join('/');
  } catch {
    enviarJson(res, 400, { ok: false, error: 'URL malformada.' });
    return;
  }

  if (!decodificada || decodificada.includes('\0')) {
    enviarJson(res, 404, { ok: false, error: 'Archivo no encontrado.' });
    return;
  }

  const rutaAbsoluta = path.resolve(dirBase, decodificada);
  if (!rutaAbsoluta.startsWith(dirBase + path.sep)) {
    enviarJson(res, 403, { ok: false, error: 'Acceso denegado.' });
    return;
  }

  if (!fs.existsSync(rutaAbsoluta)) {
    enviarJson(res, 404, { ok: false, error: 'Archivo no encontrado.' });
    return;
  }

  const estadisticas = fs.statSync(rutaAbsoluta);
  if (!estadisticas.isFile()) {
    enviarJson(res, 404, { ok: false, error: 'Recurso no es un archivo.' });
    return;
  }

  const tamanoTotal = estadisticas.size;
  const tipoMime = obtenerTipoMime(rutaAbsoluta);
  const cabeceraRange = req.headers.range;

  if (soportarRange && cabeceraRange) {
    const coincidencia = /^bytes=(\d*)-(\d*)$/.exec(cabeceraRange.trim());
    if (!coincidencia) {
      res.writeHead(416, {
        'Content-Range': `bytes */${tamanoTotal}`,
        'Cache-Control': 'no-store',
      });
      res.end();
      return;
    }

    let inicio = coincidencia[1] === '' ? null : Number.parseInt(coincidencia[1], 10);
    let fin = coincidencia[2] === '' ? null : Number.parseInt(coincidencia[2], 10);

    if (inicio === null && fin !== null) {
      // Sufijo: bytes=-N
      inicio = Math.max(0, tamanoTotal - fin);
      fin = tamanoTotal - 1;
    } else if (inicio !== null && fin === null) {
      fin = tamanoTotal - 1;
    }

    if (
      inicio === null ||
      fin === null ||
      Number.isNaN(inicio) ||
      Number.isNaN(fin) ||
      inicio < 0 ||
      fin >= tamanoTotal ||
      inicio > fin
    ) {
      res.writeHead(416, {
        'Content-Range': `bytes */${tamanoTotal}`,
        'Cache-Control': 'no-store',
      });
      res.end();
      return;
    }

    const longitudParcial = fin - inicio + 1;
    res.writeHead(206, {
      'Content-Type': tipoMime,
      'Content-Length': longitudParcial,
      'Content-Range': `bytes ${inicio}-${fin}/${tamanoTotal}`,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
    });

    if (metodo === 'HEAD') {
      res.end();
      return;
    }

    const flujo = fs.createReadStream(rutaAbsoluta, { start: inicio, end: fin });
    flujo.on('error', () => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    flujo.pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Type': tipoMime,
    'Content-Length': tamanoTotal,
    'Accept-Ranges': soportarRange ? 'bytes' : 'none',
    'Cache-Control': 'no-store',
  });

  if (metodo === 'HEAD') {
    res.end();
    return;
  }

  const flujo = fs.createReadStream(rutaAbsoluta);
  flujo.on('error', () => {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
  flujo.pipe(res);
}

/**
 * Responde en la raíz `/` con estado JSON del backend (sin frontend estático).
 */
function servirRaizEstado(req, res) {
  const metodo = req.method || 'GET';
  if (metodo !== 'GET' && metodo !== 'HEAD') {
    enviarJson(res, 405, { ok: false, error: 'Método no permitido.' });
    return;
  }
  const cuerpo = JSON.stringify({
    ok: true,
    servicio: 'videocode-backend',
    mensaje: 'Backend local de VIDEOCODE activo (sin frontend estático).',
    endpoints: {
      proyectos: '/api/proyectos',
      catalogoLibreria: '/api/catalogo-libreria',
      recursosGlobales: '/api/recursos-globales',
    },
  });
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(cuerpo),
  });
  res.end(metodo === 'HEAD' ? undefined : cuerpo);
}

/**
 * Construye el catálogo de primitivas @libreria/* y de SFX base compartidos.
 */
function obtenerCatalogoLibreria() {
  const dirLibreria = path.join(RAIZ, 'libreria');
  const primitivas = [];
  const expresionExport =
    /^export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|^export\s+const\s+([A-Za-z_$][\w$]*)/gm;

  for (const entrada of fs.readdirSync(dirLibreria, { withFileTypes: true })) {
    if (!entrada.isFile() || !entrada.name.toLowerCase().endsWith('.js')) continue;
    const contenido = fs.readFileSync(path.join(dirLibreria, entrada.name), 'utf8');
    const descripcion =
      contenido
        .split(/\r?\n/)
        .map((linea) => linea.trim())
        .find((linea) => linea.startsWith('//'))
        ?.slice(2)
        .trim() || '';
    const exportaciones = [];
    for (const coincidencia of contenido.matchAll(expresionExport)) {
      exportaciones.push(coincidencia[1] || coincidencia[2]);
    }

    primitivas.push({
      archivo: entrada.name,
      modulo: `@libreria/${entrada.name}`,
      descripcion,
      exportaciones,
    });
  }

  const dirSfx = path.join(dirLibreria, 'audio', 'sfx');
  const sfx = [];
  if (fs.existsSync(dirSfx)) {
    for (const nombre of fs.readdirSync(dirSfx)) {
      if (!nombre.toLowerCase().endsWith('.wav')) continue;
      sfx.push({
        nombre,
        rutaRelativa: `libreria/audio/sfx/${nombre}`,
        url: `/libreria/audio/sfx/${nombre}`,
      });
    }
  }

  return { ok: true, primitivas, sfx };
}

/**
 * Maneja todas las rutas REST y SSE bajo `/api/*`.
 */
async function manejarApi(req, res, url) {
  const metodo = req.method || 'GET';

  // Dividir pathname por '/' ANTES de decodificar cada segmento para preservar '%2F' en :id.
  let segmentos;
  try {
    segmentos = url.pathname
      .split('/')
      .filter((s) => s.length > 0)
      .map((s) => decodeURIComponent(s));
  } catch {
    enviarJson(res, 400, { ok: false, error: 'Segmento de URL malformado.' });
    return;
  }

  try {
    // Punto de extensión para Paso 3 / Modo Director:
    // /api/agentes*, POST /api/proyectos/:id/ejecutar-ia y POST /api/proyectos/:id/beats/:idBeat/ejecutar-ia
    const esRutaEjecutarIaGeneral =
      metodo === 'POST' &&
      segmentos.length === 4 &&
      segmentos[1] === 'proyectos' &&
      segmentos[3] === 'ejecutar-ia';

    const esRutaEjecutarIaBeat =
      metodo === 'POST' &&
      segmentos.length === 6 &&
      segmentos[1] === 'proyectos' &&
      segmentos[3] === 'beats' &&
      segmentos[5] === 'ejecutar-ia';

    // Rutas de historial persistente IA: /api/proyectos/:id/historial-ia (GET y DELETE)
    const esRutaHistorialIa =
      (metodo === 'GET' || metodo === 'DELETE') &&
      segmentos.length === 4 &&
      segmentos[1] === 'proyectos' &&
      segmentos[3] === 'historial-ia';

    if (segmentos[1] === 'agentes' || esRutaEjecutarIaGeneral || esRutaEjecutarIaBeat || esRutaHistorialIa) {
      if (esRutaEjecutarIaGeneral || esRutaEjecutarIaBeat) {
        resolverDirectorioProyecto(segmentos[2]);
      }
      if (manejadorRutasAgentes) {
        const atendido = await manejadorRutasAgentes(req, res, {
          url,
          segmentos,
          enviarJson,
          leerCuerpoJson,
        });
        if (atendido) return;
      }
      enviarJson(res, 501, {
        ok: false,
        error: 'Módulo de agentes aún no registrado en esta instancia.',
      });
      return;
    }

    // GET /api/catalogo-libreria (primitivas @libreria/* y SFX base)
    if (metodo === 'GET' && segmentos.length === 2 && segmentos[1] === 'catalogo-libreria') {
      enviarJson(res, 200, obtenerCatalogoLibreria());
      return;
    }

    // GET /api/recursos-globales (entornos, voces y músicas disponibles en la raíz)
    if (metodo === 'GET' && segmentos.length === 2 && segmentos[1] === 'recursos-globales') {
      enviarJson(res, 200, obtenerRecursosGlobales(RAIZ));
      return;
    }

    // GET /api/proyectos
    if (metodo === 'GET' && segmentos.length === 2 && segmentos[1] === 'proyectos') {
      const proyectos = escanearProyectos();
      enviarJson(res, 200, {
        ok: true,
        proyectos,
        tareaActiva: obtenerTareaActiva(),
      });
      return;
    }

    // GET /api/proyectos/resumen → lista de proyectos con estado, tamaño, fecha y puntuación cruzada con rendimientos
    if (metodo === 'GET' && segmentos.length === 3 && segmentos[1] === 'proyectos' && segmentos[2] === 'resumen') {
      const forzar = url.searchParams.get('forzar') === '1';
      const firma = firmaProyectosRendimientos();
      if (
        !forzar &&
        cacheResumenProyectos.datos &&
        cacheResumenProyectos.firma === firma &&
        Date.now() - cacheResumenProyectos.ts < TTL_RESUMEN_MS
      ) {
        enviarJson(res, 200, cacheResumenProyectos.datos);
        return;
      }

      // Excluir proyectos de prueba: carpetas con "_" (p. ej. _pruebas/...) o ids que empiezan con test_.
      const esProyectoDePrueba = (id) => {
        const segmentos = String(id).split('/');
        return segmentos.some((s) => s.startsWith('_')) || segmentos[segmentos.length - 1].startsWith('test_');
      };
      const listaProyectos = escanearProyectos().filter((p) => !esProyectoDePrueba(p.id));
      const rendimientos = cargarRendimientos();

      // Asignación global proyecto ↔ reel (con enlaces persistidos y reparto por versiones)
      const enlacesPrevios = leerEnlacesRendimientos();
      const rendimientosAsignados = asignarRendimientos(listaProyectos, rendimientos, enlacesPrevios);

      // Persistir enlaces (proyecto → publicación) para estabilidad en futuras actualizaciones.
      try {
        const nuevosEnlaces = {};
        for (const [idProy, reel] of rendimientosAsignados.entries()) {
          if (!reel) continue;
          nuevosEnlaces[idProy] = {
            publicacionId: reel.publicacionId || '',
            enlace: reel.enlace || '',
            titulo: (reel.titulo || '').slice(0, 120),
          };
        }
        guardarEnlacesRendimientos(nuevosEnlaces);
      } catch { /* no crítico */ }

      // Calcular tamaño y estado de cada proyecto
      const proyectosConDetalle = listaProyectos.map((p) => {
        const dirProyecto = path.join(DIR_PROYECTOS, p.id);
        const dirSalidaProy = path.join(DIR_SALIDA, p.id);

        let tamañoBytes = 0;
        try {
          tamañoBytes = calcularTamanioCarpeta(dirProyecto) + calcularTamanioCarpeta(dirSalidaProy);
        } catch { tamañoBytes = 0; }

        let fecha = null;
        try {
          const estadistica = fs.statSync(dirProyecto);
          fecha = estadistica.mtimeMs;
        } catch { fecha = null; }

        const rendimiento = rendimientosAsignados.get(p.id) || null;
        const estadoInfo = determinarEstadoProyecto(p.id, dirProyecto, dirSalidaProy, Boolean(rendimiento));

        // Portada: miniatura JPEG ligera servida por /miniatura (generada y cacheada con ffmpeg).
        const fuentePortada = buscarFuentePortada(dirSalidaProy);
        const idUrl = p.id.split('/').map(encodeURIComponent).join('/');
        const portada = fuentePortada ? `/api/proyectos/${idUrl}/miniatura` : null;

        // Video final para reproducir al hacer clic en la portada.
        const nombreVideo = buscarVideoFinal(dirSalidaProy);
        const video = nombreVideo ? urlArchivoSalida(p.id, nombreVideo) : null;

        // Cantidad de beats: preferir guion.json (autoritativo), luego proyecto.json, luego archivos en beats/.
        let cantidadBeats = p.cantidadBeats || 0;
        try {
          const guion = leerJsonOpcional(path.join(dirProyecto, 'guion.json'));
          if (guion && Array.isArray(guion.beats) && guion.beats.length > 0) {
            cantidadBeats = guion.beats.length;
          } else {
            const manifiesto = leerJsonOpcional(path.join(dirProyecto, 'proyecto.json'));
            if (manifiesto && Array.isArray(manifiesto.beats) && manifiesto.beats.length > 0) {
              cantidadBeats = manifiesto.beats.length;
            }
          }
        } catch { /* mantener el conteo por archivos */ }

        // Gasto de tokens del proyecto (salida/<id>/gasto_tokens.json).
        let tokens = null;
        try {
          const gasto = leerJsonOpcional(path.join(dirSalidaProy, 'gasto_tokens.json'));
          if (gasto && gasto.totales) {
            const t = gasto.totales;
            tokens = {
              total: t.tokensTotal || 0,
              totalLegible: formatearTokens(t.tokensTotal || 0),
              entrada: t.tokensIn || 0,
              salida: t.tokensOut || 0,
              sesiones: t.sesionesTotales || 0,
              rondas: t.rondasModificacion || 0,
              perdidos: t.tokensPerdidos || 0,
              cache: t.tokensCache || 0,
              actualizadoEn: gasto.actualizadoEn || null,
            };
          }
        } catch { tokens = null; }

        // Duración del video: audio_tiempos.json (real), luego proyecto.json, luego suma del guion.
        let duracionSeg = 0;
        try {
          const tiempos = leerJsonOpcional(path.join(dirSalidaProy, 'audio_tiempos.json'));
          if (tiempos && Number.isFinite(tiempos.duracionTotalSeg) && tiempos.duracionTotalSeg > 0) {
            duracionSeg = tiempos.duracionTotalSeg;
          } else {
            const manifiesto = leerJsonOpcional(path.join(dirProyecto, 'proyecto.json'));
            if (manifiesto && Number.isFinite(manifiesto.duracionSeg) && manifiesto.duracionSeg > 0) {
              duracionSeg = manifiesto.duracionSeg;
            } else {
              const guionDur = leerJsonOpcional(path.join(dirProyecto, 'guion.json'));
              if (guionDur && Array.isArray(guionDur.beats)) {
                duracionSeg = guionDur.beats.reduce((s, b) => s + (b.duracionMinSeg || 0), 0);
              }
            }
          }
        } catch { duracionSeg = 0; }

        // Progreso por etapas: Plan → Guion → Beats → Audio → QA → Render final.
        let progreso = null;
        try {
          const tienePlan =
            fs.existsSync(path.join(dirProyecto, 'proyecto.json')) ||
            fs.existsSync(path.join(dirProyecto, 'guion.json')) ||
            fs.readdirSync(dirProyecto).some((n) => /^plan_maestro.*\.md$/i.test(n));
          const tieneGuion = fs.existsSync(path.join(dirProyecto, 'guion.json'));
          const tieneBeats = listarArchivosCarpeta(path.join(dirProyecto, 'beats')).some((n) => /\.js$/i.test(n));
          const tieneAudio =
            fs.existsSync(path.join(dirSalidaProy, 'mezcla.wav')) ||
            fs.existsSync(path.join(dirSalidaProy, 'audio_tiempos.json'));
          const tieneQa = fs.existsSync(path.join(dirSalidaProy, 'qa_resultados.json'));
          const fases = [
            { label: 'Plan', ok: tienePlan },
            { label: 'Guion', ok: tieneGuion },
            { label: 'Beats', ok: tieneBeats },
            { label: 'Audio', ok: tieneAudio },
            { label: 'QA', ok: tieneQa },
            { label: 'Render final', ok: estadoInfo.tieneVideo },
          ];
          const completadas = fases.filter((f) => f.ok).length;
          const enCurso = fases.find((f) => !f.ok);
          progreso = {
            etapa: enCurso ? enCurso.label : 'Completado',
            pct: Math.round((completadas / fases.length) * 100),
            completadas,
            total: fases.length,
          };
        } catch { progreso = null; }

        return {
          id: p.id,
          titulo: p.titulo || p.id,
          fecha: fecha ? new Date(fecha).toISOString() : null,
          tamañoBytes,
          tamañoLegible: formatearTamanio(tamañoBytes),
          portada,
          video,
          estado: estadoInfo.estado,
          estadoTexto: estadoInfo.texto,
          tieneVideo: estadoInfo.tieneVideo,
          tieneAudio: estadoInfo.tieneAudio,
          tieneQa: estadoInfo.tieneQa,
          qaEstado: estadoInfo.qaEstado,
          rendimiento: rendimiento || null,
          tokens,
          duracionSeg,
          progreso,
          cantidadBeats,
          tipo: p.tipo || 'desconocido',
        };
      });

      // Herencia entre versiones (mismo video): portada y video final si faltan.
      for (const p of proyectosConDetalle) {
        const base = baseVersion(p.id);
        if (!p.portada) {
          const hermano = proyectosConDetalle.find(
            (o) => o.id !== p.id && baseVersion(o.id) === base && o.portada
          );
          if (hermano) p.portada = hermano.portada;
        }
        if (!p.video) {
          const hermano = proyectosConDetalle.find(
            (o) => o.id !== p.id && baseVersion(o.id) === base && o.video
          );
          if (hermano) p.video = hermano.video;
        }
        if (!p.duracionSeg || p.duracionSeg <= 0) {
          const hermano = proyectosConDetalle.find(
            (o) => o.id !== p.id && baseVersion(o.id) === base && o.duracionSeg > 0
          );
          if (hermano) p.duracionSeg = hermano.duracionSeg;
        }
      }

      // Calcular puntuación 1-10 basada en visualizaciones del proyecto más exitoso
      const proyectosConRendimiento = proyectosConDetalle.filter((p) => p.rendimiento && p.rendimiento.visualizaciones > 0);
      let maxVisualizaciones = 0;
      let proyectoMasExitoso = null;
      if (proyectosConRendimiento.length > 0) {
        const mejor = proyectosConRendimiento.reduce((a, b) =>
          (b.rendimiento.visualizaciones || 0) > (a.rendimiento.visualizaciones || 0) ? b : a
        );
        maxVisualizaciones = mejor.rendimiento.visualizaciones;
        proyectoMasExitoso = mejor.id;
      }

      const proyectosConPuntuacion = proyectosConDetalle.map((p) => {
        let puntuacion = 0;
        if (p.rendimiento && p.rendimiento.visualizaciones > 0 && maxVisualizaciones > 0) {
          puntuacion = Math.round(((p.rendimiento.visualizaciones / maxVisualizaciones) * 10) * 10) / 10;
          if (puntuacion < 1) puntuacion = 1;
          if (puntuacion > 10) puntuacion = 10;
        }
        return { ...p, puntuacion };
      });

      // Ordenar: primero los que tienen rendimiento (por puntuación desc), luego los demás
      proyectosConPuntuacion.sort((a, b) => {
        const pa = a.puntuacion || 0;
        const pb = b.puntuacion || 0;
        if (pb !== pa) return pb - pa;
        return (b.tamañoBytes || 0) - (a.tamañoBytes || 0);
      });

      const respuestaResumen = {
        ok: true,
        proyectos: proyectosConPuntuacion,
        puntuacionMaxima: 10,
        proyectoMasExitoso,
        maxVisualizaciones,
        totalProyectos: proyectosConPuntuacion.length,
      };
      cacheResumenProyectos.ts = Date.now();
      cacheResumenProyectos.datos = respuestaResumen;
      cacheResumenProyectos.firma = firma;
      enviarJson(res, 200, respuestaResumen);
      return;
    }

    // POST /api/proyectos (creación de proyecto con beats plantilla)
    if (metodo === 'POST' && segmentos.length === 2 && segmentos[1] === 'proyectos') {
      const cuerpo = await leerCuerpoJson(req, { obligatorio: true });
      const creado = await crearProyectoNuevo(RAIZ, cuerpo);
      enviarJson(res, 201, {
        ok: true,
        id: creado.id,
        estado: construirEstadoProyecto(creado.id),
      });
      return;
    }

    // Rutas bajo /api/proyectos/:id/...
    if (segmentos[1] === 'proyectos' && segmentos.length >= 4) {
      const idProyecto = segmentos[2];
      const recurso = segmentos[3];

      // POST /api/proyectos/:id/beats (agregar o clonar un beat)
      if (metodo === 'POST' && segmentos.length === 4 && recurso === 'beats') {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const cuerpo = await leerCuerpoJson(req);
        const agregado = await agregarBeat(RAIZ, id, cuerpo);
        enviarJson(res, 201, {
          ok: true,
          idBeat: agregado.idBeat,
          estado: construirEstadoProyecto(id),
        });
        return;
      }

      // PUT /api/proyectos/:id/beats/orden (reordenar beats)
      if (
        metodo === 'PUT' &&
        segmentos.length === 5 &&
        recurso === 'beats' &&
        segmentos[4] === 'orden'
      ) {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const cuerpo = await leerCuerpoJson(req, { obligatorio: true });
        const reordenado = await reordenarBeats(RAIZ, id, cuerpo.orden);
        enviarJson(res, 200, {
          ok: true,
          orden: reordenado.orden,
          estado: construirEstadoProyecto(id),
        });
        return;
      }

      // DELETE /api/proyectos/:id/beats/:idBeat (eliminar un beat)
      if (metodo === 'DELETE' && segmentos.length === 5 && recurso === 'beats') {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const eliminado = await eliminarBeat(RAIZ, id, segmentos[4]);
        enviarJson(res, 200, {
          ok: true,
          eliminado: eliminado.eliminado,
          estado: construirEstadoProyecto(id),
        });
        return;
      }

      // GET /api/proyectos/:id/cambios (SSE de auto-recarga en caliente)
      if (metodo === 'GET' && segmentos.length === 4 && recurso === 'cambios') {
        manejarCambiosSSE(idProyecto, req, res);
        return;
      }

      // GET /api/proyectos/:id/entregables (catálogo para el visor integrado)
      if (metodo === 'GET' && segmentos.length === 4 && recurso === 'entregables') {
        enviarJson(res, 200, construirEntregablesProyecto(idProyecto));
        return;
      }

      // GET /api/proyectos/:id/miniatura → miniatura JPEG ligera (cacheada) de la portada
      if (metodo === 'GET' && segmentos.length === 4 && recurso === 'miniatura') {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const dirSalidaProy = path.join(DIR_SALIDA, id);
        const fuente = buscarFuentePortada(dirSalidaProy);
        if (!fuente) {
          enviarJson(res, 404, { ok: false, error: 'Este proyecto no tiene portada.' });
          return;
        }
        fs.mkdirSync(DIR_MINIATURAS, { recursive: true });
        const destino = path.join(DIR_MINIATURAS, sanearIdArchivo(id) + '.jpg');
        let usarCache = false;
        try {
          if (fs.existsSync(destino) && fs.statSync(destino).mtimeMs >= fuente.mtime) usarCache = true;
        } catch { usarCache = false; }
        if (!usarCache) {
          const ok = await generarMiniaturaFfmpeg(fuente.abs, destino);
          if (!ok) {
            // Respaldo: servir el origen tal cual (raro; solo si ffmpeg falla).
            const rel = path.relative(dirSalidaProy, fuente.abs).split(path.sep).join('/');
            servirArchivoConRange(req, res, dirSalidaProy, rel);
            return;
          }
        }
        let buffer;
        try {
          buffer = fs.readFileSync(destino);
        } catch {
          enviarJson(res, 500, { ok: false, error: 'No se pudo leer la miniatura.' });
          return;
        }
        res.writeHead(200, {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'no-store',
          'Content-Length': buffer.length,
        });
        res.end(buffer);
        return;
      }

      // GET /api/proyectos/:id/estado
      if (metodo === 'GET' && segmentos.length === 4 && recurso === 'estado') {
        const estado = construirEstadoProyecto(idProyecto);
        enviarJson(res, 200, estado);
        return;
      }

      // GET /api/proyectos/:id/recursos-audio
      if (metodo === 'GET' && segmentos.length === 4 && recurso === 'recursos-audio') {
        const recursos = construirRecursosAudio(idProyecto);
        enviarJson(res, 200, recursos);
        return;
      }

      // GET /api/proyectos/:id/archivo?ruta=...
      if (metodo === 'GET' && segmentos.length === 4 && recurso === 'archivo') {
        const { dirProyecto } = resolverDirectorioProyecto(idProyecto);
        const rutaParam = url.searchParams.get('ruta');
        const { rutaRelativa, rutaAbsoluta } = resolverArchivoDentroProyecto(
          dirProyecto,
          rutaParam
        );
        if (!fs.existsSync(rutaAbsoluta) || !fs.statSync(rutaAbsoluta).isFile()) {
          throw crearErrorHttp(`Archivo no encontrado: "${rutaRelativa}".`, 404);
        }
        const contenido = fs.readFileSync(rutaAbsoluta, 'utf8');
        enviarJson(res, 200, {
          ok: true,
          ruta: rutaRelativa,
          contenido,
          bytes: Buffer.byteLength(contenido, 'utf8'),
        });
        return;
      }

      // PUT /api/proyectos/:id/archivo
      if (metodo === 'PUT' && segmentos.length === 4 && recurso === 'archivo') {
        const { dirProyecto } = resolverDirectorioProyecto(idProyecto);
        const cuerpo = await leerCuerpoJson(req, { obligatorio: true });
        if (typeof cuerpo.ruta !== 'string' || typeof cuerpo.contenido !== 'string') {
          throw crearErrorHttp(
            'El cuerpo debe incluir "ruta" (string) y "contenido" (string).',
            400
          );
        }
        const { rutaRelativa, rutaAbsoluta } = resolverArchivoDentroProyecto(
          dirProyecto,
          cuerpo.ruta
        );

        if (rutaRelativa.toLowerCase().endsWith('.json')) {
          try {
            JSON.parse(cuerpo.contenido);
          } catch (errJson) {
            throw crearErrorHttp(`JSON inválido en "${rutaRelativa}": ${errJson.message}`, 400);
          }
        }

        fs.mkdirSync(path.dirname(rutaAbsoluta), { recursive: true });
        fs.writeFileSync(rutaAbsoluta, cuerpo.contenido, 'utf8');
        actualizarMapaSilencioso();

        enviarJson(res, 200, {
          ok: true,
          ruta: rutaRelativa,
          bytes: Buffer.byteLength(cuerpo.contenido, 'utf8'),
        });
        return;
      }

      // GET /api/proyectos/:id/snapshots
      if (metodo === 'GET' && segmentos.length === 4 && recurso === 'snapshots') {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const resultado = await listarSnapshots({ proyecto: id });
        enviarJson(res, 200, resultado);
        return;
      }

      // POST /api/proyectos/:id/snapshots
      if (metodo === 'POST' && segmentos.length === 4 && recurso === 'snapshots') {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const cuerpo = await leerCuerpoJson(req);
        const resultado = await crearSnapshot({
          proyecto: id,
          etiqueta: cuerpo.etiqueta || 'manual',
          descripcion: cuerpo.descripcion || '',
        });
        enviarJson(res, 201, resultado);
        return;
      }

      // POST /api/proyectos/:id/snapshots/:nombre/restaurar
      if (
        metodo === 'POST' &&
        segmentos.length === 6 &&
        recurso === 'snapshots' &&
        segmentos[5] === 'restaurar'
      ) {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const nombreSnapshot = segmentos[4];
        const resultado = await restaurarSnapshot({
          proyecto: id,
          snapshot: nombreSnapshot,
          crearRespaldoPrevio: true,
        });
        actualizarMapaSilencioso();
        enviarJson(res, 200, resultado);
        return;
      }

      // GET /api/proyectos/:id/beats/:idBeat/contexto?incluirApi=1
      if (
        metodo === 'GET' &&
        segmentos.length === 6 &&
        recurso === 'beats' &&
        segmentos[5] === 'contexto'
      ) {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const idBeat = segmentos[4];
        const incluirParam = url.searchParams.get('incluirApi');
        const incluirContenidoApi = incluirParam === '1' || incluirParam === 'true';
        const contexto = await construirContextoBeat({
          proyecto: id,
          beat: idBeat,
          incluirContenidoApi,
        });
        enviarJson(res, 200, contexto);
        return;
      }

      // POST /api/proyectos/:id/tareas/:tipo
      if (metodo === 'POST' && segmentos.length === 5 && recurso === 'tareas') {
        const { id } = resolverDirectorioProyecto(idProyecto);
        const tipo = segmentos[4];
        const cuerpo = await leerCuerpoJson(req);
        const tarea = iniciarTareaPipeline({
          idProyecto: id,
          tipo,
          forzar: Boolean(cuerpo.forzar),
          beat: typeof cuerpo.beat === 'string' && cuerpo.beat.trim() ? cuerpo.beat.trim() : null,
        });
        enviarJson(res, 202, {
          ok: true,
          idTarea: tarea.idTarea,
          tipo: tarea.tipo,
          proyecto: id,
        });
        return;
      }
    }

    // Rutas bajo /api/tareas/:idTarea/...
    if (segmentos[1] === 'tareas' && segmentos.length === 4) {
      const idTarea = segmentos[2];
      const accion = segmentos[3];

      // GET /api/tareas/:idTarea/eventos (SSE)
      if (metodo === 'GET' && accion === 'eventos') {
        suscribirSSE(idTarea, req, res);
        return;
      }

      // POST /api/tareas/:idTarea/cancelar
      if (metodo === 'POST' && accion === 'cancelar') {
        const resultado = cancelarTarea(idTarea);
        enviarJson(res, 200, resultado);
        return;
      }
    }

    // --- Rutas del Flujo de Trabajo (pasos del pipeline) ---
    // GET /api/flujo/pasos → lista pasos disponibles
    if (
      metodo === 'GET' &&
      segmentos.length === 3 &&
      segmentos[1] === 'flujo' &&
      segmentos[2] === 'pasos'
    ) {
      const pasos = [
        { id: 'snapshots', nombre: 'Respaldar proyecto', descripcion: 'Crea snapshot del proyecto antes de cambios' },
        { id: 'pre:vuelo', nombre: 'Pre-vuelo', descripcion: 'Valida sintaxis, imports, JSON y límites duros (0 tokens)' },
        { id: 'anclas', nombre: 'Alinear palabras', descripcion: 'Alineación palabra por palabra con faster_whisper' },
        { id: 'qa', nombre: 'Auditoría QA', descripcion: 'Valida guion, audio, subtítulos karaoke y reglas' },
        { id: 'mezcla:pro', nombre: 'Mezcla Pro', descripcion: 'Mezcla profesional con LUFS, ducking y fades' },
        { id: 'ver:beats', nombre: 'Visualizar beats', descripcion: 'Fotogramas clave + detector de congelamiento' },
        { id: 'estado:plan', nombre: 'Estado del plan', descripcion: 'Marca beats vistos en PLAN_MAESTRO' },
        { id: 'render', nombre: 'Render MP4', descripcion: 'Render final incremental del video' },
        { id: 'tokens:runs', nombre: 'Gasto de tokens', descripcion: 'Importa uso real de .agentmesh/runs/' },
        { id: 'aprendizajes', nombre: 'Reglas aprendidas', descripcion: 'Regenera APRENDIZAJES.md con métricas nuevas' },
      ];
      enviarJson(res, 200, { ok: true, pasos, nota: 'El audio se genera automáticamente como parte del flujo estándar (no es seleccionable)' });
      return;
    }

    // GET /api/flujo/modelos-ia → lista modelos IA disponibles (locales y AgentMesh)
    if (
      metodo === 'GET' &&
      segmentos.length === 3 &&
      segmentos[1] === 'flujo' &&
      segmentos[2] === 'modelos-ia'
    ) {
      const modelos = await listarModelosIA();
      enviarJson(res, 200, { ok: true, modelos });
      return;
    }

    // GET /api/flujo/entorno → verifica dependencias críticas
    if (
      metodo === 'GET' &&
      segmentos.length === 3 &&
      segmentos[1] === 'flujo' &&
      segmentos[2] === 'entorno'
    ) {
      const entorno = await verificarEntorno();
      enviarJson(res, 200, { ok: true, entorno });
      return;
    }

    // POST /api/flujo/ejecutar → ejecuta un paso del flujo
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'flujo' &&
      segmentos[2] === 'ejecutar'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const { paso, proyecto, forzar, beat, modeloIA, proveedorIA, gpu } = body;
      if (!paso || !proyecto) {
        enviarJson(res, 400, { ok: false, error: 'Faltan parámetros: paso y proyecto' });
        return;
      }
      const resultado = await ejecutarPaso(paso, { proyecto, forzar, beat, modeloIA, proveedorIA, gpu });
      const codigoHttp = resultado.ok ? 200 : 500;
      enviarJson(res, codigoHttp, resultado);
      return;
    }

    // --- Rutas de Línea de Tiempo y Edición de Beats ---
    // GET /api/linea-tiempo/proyecto?id=<id> → estado de línea de tiempo de todos los beats
    if (
      metodo === 'GET' &&
      segmentos.length === 3 &&
      segmentos[1] === 'linea-tiempo' &&
      segmentos[2] === 'proyecto'
    ) {
      const id = validarIdProyecto(url.searchParams.get('id'));
      const rutas = resolverRutasProyecto(id);
      const guion = leerGuionProyecto(id, { obligatorio: false });
      const manifiesto = leerManifiestoProyecto(id, { obligatorio: false });
      const tiempos = cargarTiemposProyecto(id, RAIZ);

      const beats = [];
      const listaBeats = (guion && guion.beats) || [];
      const listaTiempos = (tiempos && tiempos.beats) || [];

      for (let i = 0; i < listaBeats.length; i++) {
        const b = listaBeats[i];
        const t = listaTiempos.find((tt) => tt.id === b.id) || {};
        const beatIndex = i;

        // Verificar si existe audio de este beat
        const archivoVoz = t.archivoVoz ? path.join(RAIZ, t.archivoVoz) : null;
        const audioOk = archivoVoz && fs.existsSync(archivoVoz);

        // Verificar si existe segmento de video de este beat
        const rutaSegmento = path.join(rutas.carpetaSalida, 'cache_beats', `${b.id}.mp4`);
        const videoOk = fs.existsSync(rutaSegmento);

        beats.push({
          id: b.id,
          indice: beatIndex,
          texto: b.texto || '',
          titular: b.titularSugerido || '',
          duracionMinSeg: b.duracionMinSeg || 0,
          pausaPreSeg: b.pausaPreSeg || 0,
          pausaPostSeg: b.pausaPostSeg || 0,
          tInicio: t.inicioSeg || 0,
          tFin: t.finSeg || 0,
          duracionSeg: t.duracionSeg || 0,
          audioOk,
          videoOk,
          archivoVoz: t.archivoVoz || null,
          sfx: (b.sfx || []).map((s) => ({ nombre: s.nombre, enSeg: s.enSeg, volumenDb: s.volumenDb })),
          archivoBeat: b.archivo || `beats/${b.id}.js`,
        });
      }

      const duracionTotal = beats.reduce((sum, b) => sum + b.duracionSeg, 0);

      enviarJson(res, 200, {
        ok: true,
        id,
        nombre: manifiesto?.titulo || id,
        fps: manifiesto?.fps || 30,
        duracionTotal,
        beats,
        tieneMezcla: rutas.existeMezcla,
        tieneMp4: rutas.existeMp4,
        tieneAudioTiempos: rutas.existeAudio,
      });
      return;
    }

    // POST /api/linea-tiempo/editar-beat → editar texto de un beat y re-procesar solo ese segmento
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'linea-tiempo' &&
      segmentos[2] === 'editar-beat'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const { id, beatId, nuevoTexto, nuevoTitular, nuevoSfx, regenerarAudio, reRenderizarVideo } = body;

      if (!id || !beatId) {
        enviarJson(res, 400, { ok: false, error: 'Faltan parámetros: id y beatId' });
        return;
      }

      const rutas = resolverRutasProyecto(id);
      const guion = leerGuionProyecto(id, { obligatorio: false });
      if (!guion) {
        enviarJson(res, 404, { ok: false, error: 'No se encontró guion.json' });
        return;
      }

      // Encontrar y editar el beat
      const beatIndex = guion.beats.findIndex((b) => b.id === beatId);
      if (beatIndex === -1) {
        enviarJson(res, 404, { ok: false, error: `Beat ${beatId} no encontrado` });
        return;
      }

      const beatOriginal = guion.beats[beatIndex];
      const cambios = [];

      if (nuevoTexto !== undefined && nuevoTexto !== beatOriginal.texto) {
        guion.beats[beatIndex].texto = nuevoTexto;
        cambios.push('texto');
      }
      if (nuevoTitular !== undefined && nuevoTitular !== beatOriginal.titularSugerido) {
        guion.beats[beatIndex].titularSugerido = nuevoTitular;
        cambios.push('titular');
      }
      if (nuevoSfx !== undefined) {
        guion.beats[beatIndex].sfx = nuevoSfx;
        cambios.push('sfx');
      }

      // Guardar guion modificado con snapshot
      const snap = crearSnapshot({ proyecto: id, etiqueta: `edicion_beat_${beatId}` });
      fs.writeFileSync(rutas.archivoGuionJson, JSON.stringify(guion, null, 2), 'utf8');
      actualizarMapaSilencioso();

      const resultado = { ok: true, id, beatId, cambios, snapshot: snap.id };

      // Regenerar audio si se pidió y el texto cambió
      if (regenerarAudio && cambios.includes('texto')) {
        const resAudio = await ejecutarPaso('audio', { proyecto: id, forzar: true });
        resultado.audio = resAudio;
      }

      // Re-renderizar video de este beat si se pidió
      if (reRenderizarVideo) {
        const resRender = await ejecutarPaso('render', { proyecto: id, beat: beatId });
        resultado.render = resRender;
      }

      // Re-ensamblar video completo si hay mezcla y al menos un beat modificado
      if (rutas.existeMezcla && (regenerarAudio || reRenderizarVideo)) {
        const resRemux = await ejecutarAccionProyecto(id, 'remux');
        resultado.remux = resRemux;
      }

      enviarJson(res, 200, resultado);
      return;
    }

    // POST /api/linea-tiempo/remasterizar → reprocesar todo el proyecto
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'linea-tiempo' &&
      segmentos[2] === 'remasterizar'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const { id, pasos = ['pre:vuelo', 'audio', 'anclas', 'qa', 'mezcla:pro', 'render'] } = body;

      if (!id) {
        enviarJson(res, 400, { ok: false, error: 'Falta parámetro: id' });
        return;
      }

      const resultados = [];
      for (const paso of pasos) {
        const r = await ejecutarPaso(paso, { proyecto: id, forzar: true });
        resultados.push({ paso, ok: r.ok, salida: r.salida, code: r.code });
        if (!r.ok) {
          enviarJson(res, 500, { ok: false, error: `Fallo en paso ${paso}`, resultados });
          return;
        }
      }

      enviarJson(res, 200, { ok: true, id, resultados, mensaje: 'Remasterización completa' });
      return;
    }

    // --- Rutas de Ideación con IA (Sección 1: Corazón del video) ---
    // POST /api/ia/guion → crear proyecto + plan .md + guion con IA (AgentMesh)
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'ia' &&
      segmentos[2] === 'guion'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const { id, idea, tipo, modeloIA, proveedorIA } = body;

      if (!id || !idea) {
        enviarJson(res, 400, { ok: false, error: 'Faltan parametros: id e idea' });
        return;
      }

      const proveedor = proveedorIA || 'agentmesh';
      const modelo = modeloIA || 'agentmesh-texto';

      // Crear carpeta del proyecto si no existe
      const carpetaProyecto = path.join(RAIZ, 'proyectos', id);
      const carpetaBeats = path.join(carpetaProyecto, 'beats');
      const carpetaUtileria = path.join(carpetaProyecto, 'utileria');
      const carpetaSalida = path.join(RAIZ, 'salida', id);

      fs.mkdirSync(carpetaProyecto, { recursive: true });
      fs.mkdirSync(carpetaBeats, { recursive: true });
      fs.mkdirSync(carpetaUtileria, { recursive: true });
      fs.mkdirSync(carpetaSalida, { recursive: true });

      // Crear proyecto.json (manifiesto) si no existe
      const rutaProyectoJson = path.join(carpetaProyecto, 'proyecto.json');
      if (!fs.existsSync(rutaProyectoJson)) {
        const manifiesto = {
          id: id,
          titulo: idea.substring(0, 60),
          descripcion: 'Video generado por IA via AgentMesh. Plan en PLAN_MAESTRO.md.',
          resolucion: { ancho: 720, alto: 1280 },
          fps: 30,
          duracionSeg: 150,
          estado: 'produccion',
          motor: 'papel2d',
          idioma: 'es',
          paleta: {
            arenaPlano: '#F7ECD8',
            ladrilloSuave: '#FADBD5',
            salviaClaro: '#D7F2E3',
            ocreAlerta: '#FCE7B8',
            azulPlano: '#D6E9FF',
            piedraClara: '#F5EFE2',
            terracota: '#D93829',
            esmeralda: '#119E59',
            dorado: '#EAB308',
            azulFuerte: '#1D4ED8',
            tinta: '#161B26',
            blanco: '#FFFFFF'
          },
          audio: {
            pista: 'fondo_adictivo_v1',
            volumenDb: -12,
            ducking: { threshold: 0.04, ratio: 4.5, attack: 20, release: 220 },
            fadeInSeg: 0.3,
            fadeOutSeg: 0.45,
            objetivoLufs: -14,
            picoMaxDbtp: -1.5
          },
          beats: []
        };
        fs.writeFileSync(rutaProyectoJson, JSON.stringify(manifiesto, null, 2), 'utf8');
      }

      // Crear guion.json vacío si no existe
      const rutaGuionJson = path.join(carpetaProyecto, 'guion.json');
      if (!fs.existsSync(rutaGuionJson)) {
        const guionVacio = {
          proyecto: id,
          idioma: 'es',
          formato: { ancho: 720, alto: 1280, fps: 30 },
          voz: { perfil: 'narrador_principal', idioma: 'es', velocidadVoz: 1.1 },
          musica: { pista: 'fondo_adictivo_v1', loop: true, volumenDb: -12 },
          sfx: [],
          beats: []
        };
        fs.writeFileSync(rutaGuionJson, JSON.stringify(guionVacio, null, 2), 'utf8');
      }

      // Crear index.html si no existe
      const rutaIndexHtml = path.join(carpetaProyecto, 'index.html');
      if (!fs.existsSync(rutaIndexHtml)) {
        const indexHtml = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=720, height=1280, initial-scale=1.0" />
    <link rel="icon" href="data:," />
    <title>VIDEOCODE - ${id}</title>
    <style>
      * { box-sizing: border-box; margin: 0; }
      html, body { width: 720px; height: 1280px; overflow: hidden; background: #f2ede4; }
      #app { position: relative; width: 720px; height: 1280px; overflow: hidden; }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./proyecto.js"></script>
  </body>
</html>`;
        fs.writeFileSync(rutaIndexHtml, indexHtml, 'utf8');
      }

      // Crear proyecto.js si no existe
      const rutaProyectoJs = path.join(carpetaProyecto, 'proyecto.js');
      if (!fs.existsSync(rutaProyectoJs)) {
        const proyectoJs = `import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';

const contenedor = document.getElementById('app');

const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xf2ede4,
  frustumAltura: 9.2,
  grosorContorno: 1.35,
});
base.configurarEntorno('maqueta_diorama');

const hud = crearHUD({ contenedor });
const beatsSincronizados = sincronizarBeatsConProyecto(
  [beat01],
  manifiesto
);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
  idProyecto: manifiesto.id,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;`;
        fs.writeFileSync(rutaProyectoJs, proyectoJs, 'utf8');
      }

      // Crear beat_01.js si no existe
      const rutaBeat01 = path.join(carpetaBeats, 'beat_01.js');
      if (!fs.existsSync(rutaBeat01)) {
        const beat01 = `import { easing, progresoTramo, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';

export const beat01 = {
  id: 'beat_01',
  duracion: 5.0,
  preparar(ctx) {
    // Inicializar elementos del beat
  },
  actualizar(ctx, tLocal, progreso) {
    ctx.hud.fijarTitular('${id.toUpperCase()}', 'negro', Math.min(1, progreso * 4));
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: 0.16, dollyZ: -0.15 });
  },
};`;
        fs.writeFileSync(rutaBeat01, beat01, 'utf8');
      }

      // Crear PLAN_MAESTRO.md con el plan que la IA seguirá
      const rutaPlanMaestro = path.join(carpetaProyecto, 'PLAN_MAESTRO.md');
      if (!fs.existsSync(rutaPlanMaestro)) {
        const planMaestro = `# PLAN MAESTRO — ${id}

> Generado por IA (AgentMesh) en la ideación del guion.
> Este archivo es el plan que la IA debe seguir para crear el video.

## 1. Idea del video

${idea}

## 2. Tipo de video

${tipo || 'editorial'}

## 3. Estructura del guion

- Formato: 720x1280 (9:16), 30 fps
- Duración objetivo: 136-177 segundos
- Palabras objetivo: 436-559
- Motor: papel2d (Papel 2D Cinético)

## 4. Beats planificados

Por definir durante la ideación detallada.

## 5. Estilo visual

Por definir (3D toon, 2D editorial, híbrido).

## 6. Audio

- Voz: Qwen3-TTS local (narrador_principal)
- Música: fondo_adictivo_v1 (de libreria/audio/musica/)
- SFX: libreria/audio/sfx/

## 7. Flujo de producción

1. Ideación con IA (este archivo)
2. Generación de guion y audio
3. Creación de beats visuales
4. QA y auditoría
5. Mezcla Pro y render

---
*Plan generado automáticamente por VIDEOCODE + AgentMesh.*`;
        fs.writeFileSync(rutaPlanMaestro, planMaestro, 'utf8');
      }

      // Construir prompt para AgentMesh (solo texto, no Qwen)
      let promptIA = '';
      switch (tipo) {
        case 'idear_guion':
          promptIA = 'Eres un experto en guion para videos explicativos verticales 9:16. Crea un guion completo basado en esta idea: "' + idea + '". Devuelve JSON con: titulo, descripcion, beats (array con id, texto, duracionMinSeg, pausaPreSeg, pausaPostSeg, sfx, titularSugerido). Formato de video: 720x1280, 30fps, duracion total 136-177s, palabras totales 436-559. Incluye SFX de libreria/audio/sfx/.';
          break;
        case 'idear_visual':
          promptIA = 'Eres un experto en direccion de arte 3D toon. Para la idea: "' + idea + '", sugiere: Estilo visual (3D toon, 2D editorial, híbrido), Paleta de colores, Metáforas visuales por beat, Personajes necesarios, Camara y encuadre. Devuelve sugerencias en JSON.';
          break;
        case 'refinar_guion':
          promptIA = 'Refina este guion existente para mejorar retencion y claridad. Idea de mejora: ' + idea + '. Devuelve JSON con el guion refinado.';
          break;
        default:
          promptIA = 'Ayuda con: ' + idea + '. Contexto: proyecto ' + id + ', tipo ' + tipo + '.';
      }

      const resultado = {
        ok: true,
        id: id,
        tipo: tipo || 'idear_guion',
        idea: idea,
        modeloIA: modelo,
        proveedorIA: proveedor,
        guionCreado: false,
        planCreado: true,
        rutaPlanMaestro: 'proyectos/' + id + '/PLAN_MAESTRO.md',
        rutaProyecto: 'proyectos/' + id,
        sugerenciaIA: null,
        mensaje: 'Proyecto creado con plan en PLAN_MAESTRO.md. La IA de texto usa AgentMesh (Qwen es solo audio local).',
      };

      // Llamar a AgentMesh para generar el guion/plan
      if (proveedor === 'agentmesh') {
        try {
          const resultadoIA = await ejecutarComando('npx', ['-y', 'agentmesh', 'mesh_route', '--tarea=ideacion_guion', '--descripcion=' + encodeURIComponent(promptIA), '--tipo=' + (tipo || 'idear_guion'), '--modelo=' + modelo], RAIZ);
          if (resultadoIA.ok && resultadoIA.salida) {
            resultado.sugerenciaIA = resultadoIA.salida.slice(0, 10000);
            resultado.guionCreado = true;
          }
        } catch {
          // AgentMesh no disponible, el plan .md ya está creado
        }
      }

      enviarJson(res, 200, resultado);
      return;
    }

    // GET /api/flujo/estado-progreso?id=<id> → estado actual de todas las fases
    if (
      metodo === 'GET' &&
      segmentos.length === 3 &&
      segmentos[1] === 'flujo' &&
      segmentos[2] === 'estado-progreso'
    ) {
      const id = validarIdProyecto(url.searchParams.get('id'));
      const rutas = resolverRutasProyecto(id);
      const guion = leerGuionProyecto(id, { obligatorio: false });
      const tiempos = cargarTiemposProyecto(id, RAIZ);

      const fases = [
        { id: 'pre:vuelo', nombre: 'Pre-vuelo', estado: rutas.existeGuion ? 'completado' : 'pendiente', descripcion: 'Validacion de sintaxis y límites' },
        { id: 'audio', nombre: 'Generar audio', estado: rutas.existeAudio ? 'completado' : 'pendiente', descripcion: 'Voz Qwen3-TTS + mezcla' },
        { id: 'anclas', nombre: 'Alinear palabras', estado: rutas.existeAudio ? 'completado' : 'pendiente', descripcion: 'faster_whisper alineacion' },
        { id: 'qa', nombre: 'Auditoria QA', estado: 'pendiente', descripcion: 'Validacion de reglas y calidad' },
        { id: 'mezcla:pro', nombre: 'Mezcla Pro', estado: rutas.existeMezcla ? 'completado' : 'pendiente', descripcion: 'LUFS, ducking, fades' },
        { id: 'render', nombre: 'Render MP4', estado: rutas.existeMp4 ? 'completado' : 'pendiente', descripcion: 'Video final incremental' },
      ];

      const rutaQa = path.join(rutas.carpetaSalida, 'qa_resultados.json');
      if (fs.existsSync(rutaQa)) {
        const qaFase = fases.find(f => f.id === 'qa');
        if (qaFase) qaFase.estado = 'completado';
      }

      enviarJson(res, 200, {
        ok: true,
        id: id,
        nombre: (guion && guion.titulo) || id,
        duracionTotal: (tiempos && tiempos.duracionTotalSeg) || 0,
        palabrasTotales: guion ? guion.beats?.reduce((s, b) => s + (b.texto?.split(' ').length || 0), 0) : 0,
        fases: fases,
        progreso: fases.filter(f => f.estado === 'completado').length / fases.length * 100,
      });
      return;
    }

    // --- Rutas de IA para Visual y Beats ---
    // POST /api/ia/visual → crear o editar elementos visuales usando AgentMesh + PLAN_MAESTRO.md como contexto
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'ia' &&
      segmentos[2] === 'visual'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const { id, tarea, descripcion, aplicarAutomatico } = body;

      if (!id || !tarea || !descripcion) {
        enviarJson(res, 400, { ok: false, error: 'Faltan parámetros: id, tarea y descripcion' });
        return;
      }

      const rutas = resolverRutasProyecto(id);
      if (!rutas.existeProyecto) {
        enviarJson(res, 404, { ok: false, error: 'Proyecto no encontrado: ' + id });
        return;
      }

      // Leer PLAN_MAESTRO.md como contexto para la IA
      const rutaPlanMaestro = path.join(RAIZ, 'proyectos', id, 'PLAN_MAESTRO.md');
      const planMaestro = fs.existsSync(rutaPlanMaestro)
        ? fs.readFileSync(rutaPlanMaestro, 'utf8')
        : null;

      // Leer guion.json para contexto
      const guion = leerGuionProyecto(id, { obligatorio: false });

      // Construir prompt para AgentMesh con el plan maestro como contexto
      const contextoPlan = planMaestro
        ? '\n\n=== PLAN MAESTRO DEL PROYECTO (debes seguir este plan exactamente) ===\n\n' + planMaestro
        : '';

      const contextoGuion = guion
        ? '\n\n=== GUIÓN ACTUAL ===\n\n' + JSON.stringify(guion, null, 2)
        : '';

      const promptVisual = `Eres un experto en crear elementos visuales para videos VIDEOCODE (720x1280, 30fps, motor Papel 2D Cinético / Three.js toon).

TAREA: ${tarea}

DESCRIPCIÓN: ${descripcion}

${contextoPlan}

${contextoGuion}

Instrucciones:
1. Genera código JavaScript/Three.js/Papel 2D que se pueda usar directamente en el proyecto.
2. Usa las librerías de @libreria/* cuando sea apropiado (camara3d, mecanismos, graficosDatos, fx, papel2d, etc.).
3. Sigue estrictamente el PLAN MAESTRO del proyecto para mantener consistencia visual.
4. El código debe ser determinista (sin Math.random, Date.now, performance.now).
5. Todo en español.
6. Devuelve solo el código, sin explicaciones adicionales.

Código:`;

      const resultado = {
        ok: true,
        id: id,
        tarea: tarea,
        descripcion: descripcion,
        aplicarAutomatico: Boolean(aplicarAutomatico),
        promptEnviado: promptVisual.slice(0, 2000),
        codigoGenerado: null,
        archivosAfectados: [],
        mensaje: 'Tarea visual recibida. La IA usará AgentMesh y el PLAN_MAESTRO.md como contexto.',
      };

      // Llamar a AgentMesh para generar código visual
      try {
        const resultadoIA = await ejecutarComando('npx', ['-y', 'agentmesh', 'mesh_route', '--tarea=creacion_visual', '--descripcion=' + encodeURIComponent(promptVisual), '--tipo=' + tarea], RAIZ);
        if (resultadoIA.ok && resultadoIA.salida) {
          resultado.codigoGenerado = resultadoIA.salida.slice(0, 10000);
        }
      } catch {
        // AgentMesh no disponible
      }

      // Si se aplica automáticamente, intentar guardar el código generado
      if (aplicarAutomatico && resultado.codigoGenerado) {
        const nombreArchivo = 'ia_generado_' + tarea + '_' + Date.now() + '.js';
        const rutaArchivo = path.join(RAIZ, 'proyectos', id, 'utileria', nombreArchivo);
        try {
          fs.writeFileSync(rutaArchivo, resultado.codigoGenerado, 'utf8');
          resultado.archivosAfectados.push('proyectos/' + id + '/utileria/' + nombreArchivo);
          resultado.mensaje = 'Código visual generado y guardado automáticamente.';
        } catch {
          // No se pudo guardar
        }
      }

      enviarJson(res, 200, resultado);
      return;
    }

    // POST /api/ia/beat → crear o editar un beat específico con código visual usando IA
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'ia' &&
      segmentos[2] === 'beat'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const { id, beatId, descripcion, aplicarAutomatico } = body;

      if (!id || !beatId || !descripcion) {
        enviarJson(res, 400, { ok: false, error: 'Faltan parámetros: id, beatId y descripcion' });
        return;
      }

      const rutas = resolverRutasProyecto(id);
      if (!rutas.existeProyecto) {
        enviarJson(res, 404, { ok: false, error: 'Proyecto no encontrado: ' + id });
        return;
      }

      // Leer PLAN_MAESTRO.md como contexto
      const rutaPlanMaestro = path.join(RAIZ, 'proyectos', id, 'PLAN_MAESTRO.md');
      const planMaestro = fs.existsSync(rutaPlanMaestro)
        ? fs.readFileSync(rutaPlanMaestro, 'utf8')
        : null;

      // Leer guion.json
      const guion = leerGuionProyecto(id, { obligatorio: false });
      const beatExistente = guion ? guion.beats.find(b => b.id === beatId) : null;

      const contextoPlan = planMaestro
        ? '\n\n=== PLAN MAESTRO ===\n\n' + planMaestro
        : '';

      const contextoBeat = beatExistente
        ? '\n\n=== BEAT ACTUAL ===\n\n' + JSON.stringify(beatExistente, null, 2)
        : '';

      const promptBeat = `Eres un experto en crear beats para videos VIDEOCODE (Papel 2D Cinético, 720x1280, 30fps).

TAREA: ${descripcion}

BEAT: ${beatId}

${contextoPlan}

${contextoBeat}

Genera el código JavaScript completo del beat (archivo beat_XX.js) que se pueda usar directamente en el proyecto.
El beat debe:
- Exportar un objeto con id, duracion, preparar(ctx), actualizar(ctx, tLocal, progreso)
- Usar @libreria/* cuando sea apropiado
- Ser determinista (sin Math.random, Date.now, performance.now)
- Seguir el PLAN MAESTRO del proyecto
- Todo en español

Devuelve solo el código.`;

      const resultado = {
        ok: true,
        id: id,
        beatId: beatId,
        descripcion: descripcion,
        aplicarAutomatico: Boolean(aplicarAutomatico),
        codigoGenerado: null,
        archivo: 'proyectos/' + id + '/beats/' + beatId + '.js',
        mensaje: 'Beat recibido. La IA usará AgentMesh y el PLAN_MAESTRO.md como contexto.',
      };

      try {
        const resultadoIA = await ejecutarComando('npx', ['-y', 'agentmesh', 'mesh_route', '--tarea=creacion_beat', '--descripcion=' + encodeURIComponent(promptBeat), '--beat=' + beatId], RAIZ);
        if (resultadoIA.ok && resultadoIA.salida) {
          resultado.codigoGenerado = resultadoIA.salida.slice(0, 10000);
        }
      } catch {
        // AgentMesh no disponible
      }

      if (aplicarAutomatico && resultado.codigoGenerado) {
        const rutaBeat = path.join(RAIZ, 'proyectos', id, 'beats', beatId + '.js');
        try {
          fs.writeFileSync(rutaBeat, resultado.codigoGenerado, 'utf8');
          resultado.mensaje = 'Beat generado y guardado automáticamente.';
        } catch {
          // No se pudo guardar
        }
      }

      enviarJson(res, 200, resultado);
      return;
    }

    // --- Rutas del Panel Simple (ajustes rápidos, 0 tokens de IA) ---
    // GET /api/panel/proyectos  → lista proyectos simples + música + sfx
    if (
      metodo === 'GET' &&
      segmentos.length === 3 &&
      segmentos[1] === 'panel' &&
      segmentos[2] === 'proyectos'
    ) {
      const ids = listarProyectos().map((p) => p.id);
      const proyectos = ids.map((id) => {
        const rutas = resolverRutasProyecto(id);
        return {
          id,
          tipo: esProyectoHyperFrames(rutas.carpetaProyecto) ? 'hyperframes' : 'threejs',
        };
      });
      enviarJson(res, 200, {
        proyectos,
        musica: listarWav('libreria/audio/musica'),
        sfx: listarWav('libreria/audio/sfx'),
      });
      return;
    }

    // GET /api/panel/proyecto?id=<id> → guion, manifiesto, tiempos de un proyecto
    if (
      metodo === 'GET' &&
      segmentos.length === 3 &&
      segmentos[1] === 'panel' &&
      segmentos[2] === 'proyecto'
    ) {
      const id = validarIdProyecto(url.searchParams.get('id'));
      const rutas = resolverRutasProyecto(id);
      const guion = leerGuionProyecto(id, { obligatorio: false });
      const manifiesto = leerManifiestoProyecto(id, { obligatorio: false });
      const tiempos = cargarTiemposProyecto(id, RAIZ);
      enviarJson(res, 200, {
        id,
        tipo: esProyectoHyperFrames(rutas.carpetaProyecto) ? 'hyperframes' : 'threejs',
        guion,
        manifiesto,
        tiempos,
      });
      return;
    }

    // POST /api/panel/guardar → guardar guion y manifiesto con snapshot
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'panel' &&
      segmentos[2] === 'guardar'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const id = validarIdProyecto(body.id);
      const rutas = resolverRutasProyecto(id);
      const snap = crearSnapshot({ proyecto: id, etiqueta: 'panel_unificado' });
      if (body.guion) fs.writeFileSync(rutas.archivoGuion, JSON.stringify(body.guion, null, 2), 'utf8');
      if (body.manifiesto) fs.writeFileSync(rutas.archivoManifiesto, JSON.stringify(body.manifiesto, null, 2), 'utf8');
      actualizarMapaSilencioso();
      enviarJson(res, 200, { ok: true, snapshot: snap.id || 'ok' });
      return;
    }

    // POST /api/panel/accion → ejecutar acción (audio, beat, remux, render)
    if (
      metodo === 'POST' &&
      segmentos.length === 3 &&
      segmentos[1] === 'panel' &&
      segmentos[2] === 'accion'
    ) {
      const body = await leerCuerpoJson(req, { obligatorio: true });
      const id = validarIdProyecto(body.id);
      const resultado = await ejecutarAccionProyecto(id, body.accion, body.beatId || '');
      enviarJson(res, 200, resultado);
      return;
    }

    enviarJson(res, 404, { ok: false, error: `Ruta API no encontrada: ${metodo} ${url.pathname}` });
  } catch (err) {
    const codigo = Number.isInteger(err?.codigoHttp) ? err.codigoHttp : 500;
    const carga = {
      ok: false,
      error: err?.message || 'Error interno en el servidor.',
    };
    if (err?.codigo) carga.codigo = err.codigo;
    if (err?.idTareaActiva) carga.idTareaActiva = err.idTareaActiva;
    enviarJson(res, codigo, carga);
  }
}

/**
 * Crea e inicia el servidor HTTP integrado con Vite en modo middleware.
 */
export async function crearServidorInterfaz({
  puerto = resolverPuertoDesdeEntorno(),
  host = HOST_DEFECTO,
} = {}) {
  const vite = await crearServidorVite({
    configFile: path.resolve(RAIZ, 'vite.config.mjs'),
    server: {
      middlewareMode: true,
      hmr: false,
    },
    appType: 'custom',
  });

  const servidorHttp = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || `${host}:${puerto}`}`);
    const { pathname } = url;

    // 1. /api/* -> REST y SSE
    if (pathname === '/api' || pathname.startsWith('/api/')) {
      await manejarApi(req, res, url);
      return;
    }

    // 2. /salida/* -> estáticos propios sin caché y con soporte Range
    if (pathname.startsWith('/salida/')) {
      const rutaRelativa = pathname.slice('/salida/'.length);
      servirArchivoConRange(req, res, DIR_SALIDA, rutaRelativa, { soportarRange: true });
      return;
    }

    // 2b. Recursos de audio reproducibles con Range (206):
    // /libreria/audio/*, .wav/.mp3 dentro de /proyectos/* y /referencias/*
    if (pathname.startsWith('/libreria/audio/')) {
      const rutaRelativa = pathname.slice('/libreria/audio/'.length);
      servirArchivoConRange(req, res, DIR_LIBRERIA_AUDIO, rutaRelativa, { soportarRange: true });
      return;
    }

    if (
      pathname.startsWith('/proyectos/') &&
      (pathname.toLowerCase().endsWith('.wav') || pathname.toLowerCase().endsWith('.mp3'))
    ) {
      const rutaRelativa = pathname.slice('/proyectos/'.length);
      servirArchivoConRange(req, res, DIR_PROYECTOS, rutaRelativa, { soportarRange: true });
      return;
    }

    if (
      pathname.startsWith('/referencias/') &&
      (pathname.toLowerCase().endsWith('.wav') || pathname.toLowerCase().endsWith('.mp3'))
    ) {
      const rutaRelativa = pathname.slice('/referencias/'.length);
      servirArchivoConRange(req, res, DIR_REFERENCIAS, rutaRelativa, { soportarRange: true });
      return;
    }

    // /panel -> interfaz ligera del panel de producción (0 tokens de IA)
    if (pathname === '/panel' || pathname === '/panel/') {
      const rutaPanel = path.join(RAIZ, 'interfaz', 'panel.html');
      if (!fs.existsSync(rutaPanel)) {
        enviarJson(res, 500, { ok: false, error: 'panel.html no encontrado' });
        return;
      }
      const htmlPanel = fs.readFileSync(rutaPanel, 'utf8');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Length': Buffer.byteLength(htmlPanel),
      });
      res.end(htmlPanel);
      return;
    }


      // Inyectar CSS y secciones del flujo de trabajo antes de </body>
      const seccionFlujo = `
<!-- ===== ESTADO DEL ENTORNO ===== -->
<div class="panel">
  <h2>Estado del Entorno</h2>
  <div class="grid4" id="estado-entorno">
    <div class="env-item"><span class="env-dot" id="env-node">●</span> Node.js</div>
    <div class="env-item"><span class="env-dot" id="env-npm">●</span> npm</div>
    <div class="env-item"><span class="env-dot" id="env-ffmpeg">●</span> FFmpeg</div>
    <div class="env-item"><span class="env-dot" id="env-python">●</span> Python</div>
    <div class="env-item"><span class="env-dot" id="env-qwen">●</span> Qwen3-TTS</div>
    <div class="env-item"><span class="env-dot" id="env-rx580">●</span> RX 580 / AMD</div>
    <div class="env-item"><span class="env-dot" id="env-gpu">●</span> GPU detectada</div>
    <div class="env-item"><button id="btn-verificar-entorno" class="azul" style="padding:6px 10px;font-size:12px;">Verificar</button></div>
  </div>
  <div id="detalle-entorno" style="margin-top:10px;font-size:12px;color:var(--muted);"></div>
</div>

<!-- ===== MODELOS IA ===== -->
<div class="panel">
  <h2>Modelos IA Disponibles</h2>
  <div style="margin-bottom:10px;">
    <label>Proveedor: <select id="sel-proveedor-ia" style="padding:6px 8px;font-size:13px;">
      <option value="local">Local (Qwen3-TTS)</option>
      <option value="agentmesh">AgentMesh (remoto/CLI)</option>
    </select></label>
    <label>Modelo: <select id="sel-modelo-ia" style="padding:6px 8px;font-size:13px;"></select></label>
    <label>GPU: <select id="sel-gpu" style="padding:6px 8px;font-size:13px;">
      <option value="auto">Auto</option>
      <option value="amd">AMD / RX 580 (ROCm)</option>
      <option value="nvidia">NVIDIA (CUDA)</option>
      <option value="cpu">Solo CPU</option>
    </select></label>
  </div>
  <div id="lista-modelos-ia" style="font-size:12px;color:var(--muted);"></div>
</div>

<!-- ===== FLUJO DE TRABAJO ===== -->
<div class="panel">
  <h2>Flujo de Trabajo del Proyecto</h2>
  <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">Ejecuta los pasos en orden. Cada paso muestra su salida en la consola de abajo.</p>
  <div class="grid3" id="botones-flujo"></div>
  <div style="margin-top:12px;">
    <label>Beat específico (opcional): <input id="input-beat-flujo" type="text" placeholder="beat_01" style="padding:6px 8px;font-size:12px;" /></label>
  </div>
</div>

<!-- ===== LÍNEA DE TIEMPO ===== -->
<div class="panel">
  <h2>⏱ Línea de Tiempo del Proyecto</h2>
  <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">Cada bloque representa un beat. Haz clic en un beat para editar su texto y re-procesar solo ese segmento.</p>
  <div id="linea-tiempo" style="display:flex; flex-direction:column; gap:8px; max-height:400px; overflow-y:auto; background:#020617; border:1px solid var(--border); border-radius:10px; padding:12px;"></div>
  <div style="margin-top:10px; font-size:12px; color:var(--muted);" id="info-linea-tiempo"></div>
</div>

<!-- ===== EDICIÓN DE BEAT ===== -->
<div class="panel">
  <h2>✏ Editar Beat Individual</h2>
  <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">Modifica el texto de un beat y selecciona qué re-procesar. Los demás beats se mantienen intactos.</p>
  <div style="display:flex; flex-direction:column; gap:10px;">
    <label>Beat a editar: <select id="sel-beat-editar" style="padding:6px 8px;font-size:13px;"></select></label>
    <label>Nuevo texto: <textarea id="input-nuevo-texto" rows="3" style="width:100%;padding:6px 8px;font-size:13px;font-family:monospace;"></textarea></label>
    <label>Nuevo titular: <input id="input-nuevo-titular" type="text" style="padding:6px 8px;font-size:13px;" /></label>
    <div style="display:flex; gap:10px; align-items:center;">
      <label style="font-size:12px;display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="chk-regenerar-audio" checked /> Regenerar audio
      </label>
      <label style="font-size:12px;display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="chk-renderizar-video" checked /> Re-renderizar video del beat
      </label>
      <label style="font-size:12px;display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="chk-remux" checked /> Re-ensamblar MP4 final
      </label>
    </div>
    <button id="btn-editar-beat" class="primario" style="width:100%;padding:12px;font-size:14px;">Guardar cambios y re-procesar beat</button>
    <div id="resultado-edicion" style="margin-top:10px;font-size:12px;color:var(--muted);"></div>
  </div>
</div>

<!-- ===== REMASTERIZACIÓN ===== -->
<div class="panel">
  <h2>🔄 Remasterización Completa</h2>
  <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">Reprocesa todo el proyecto desde cero. El audio se genera automáticamente como parte del flujo estándar.</p>
  <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
    <button class="btn-paso" data-paso="pre:vuelo">🛫 Pre-vuelo</button>
    <button class="btn-paso" data-paso="anclas">🔗 Anclas</button>
    <button class="btn-paso" data-paso="qa">📋 QA</button>
    <button class="btn-paso" data-paso="mezcla:pro">🎚️ Mezcla Pro</button>
    <button class="btn-paso" data-paso="render">🎬 Render MP4</button>
  </div>
  <button id="btn-remasterizar" class="primario" style="width:100%;padding:12px;font-size:14px;">Ejecutar remasterización completa</button>
  <div id="resultado-remasterizacion" style="margin-top:10px;font-size:12px;color:var(--muted);"></div>
</div>

<!-- ===== IA PARA ANIMACIONES ===== -->
<div class="panel">
  <h2>🤖 IA para Animaciones y Gráficos</h2>
  <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">Usa la IA solo para crear elementos nuevos o editar código de animaciones. El audio se genera automáticamente con el guion.</p>
  <div style="display:flex; flex-direction:column; gap:10px;">
    <label>Tipo de tarea:
      <select id="sel-tarea-ia" style="padding:6px 8px;font-size:13px;">
        <option value="crear_personaje">Crear personaje stickman/3D</option>
        <option value="crear_escena">Crear escena o fondo 3D</option>
        <option value="crear_grafico">Crear gráfico o diagrama 3D</option>
        <option value="editar_beat">Editar código de un beat (animación)</option>
        <option value="crear_utileria">Crear utilería SVG/3D personalizada</option>
      </select>
    </label>
    <label>Descripción de lo que necesitas:
      <textarea id="input-descripcion-ia" rows="3" style="width:100%;padding:6px 8px;font-size:13px;font-family:monospace;" placeholder="Ej: Crea un personaje de repartidor con mochila y casco para el beat_03..."></textarea>
    </label>
    <div style="display:flex; gap:10px; align-items:center;">
      <label style="font-size:12px;display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="chk-aplicar-automatico" checked /> Aplicar cambios automáticamente
      </label>
      <label style="font-size:12px;display:flex;align-items:center;gap:6px;">
        <select id="sel-proveedor-ia-anim" style="padding:6px 8px;font-size:13px;">
          <option value="local">Local (Qwen3-TTS)</option>
          <option value="agentmesh">AgentMesh (remoto/CLI)</option>
        </select>
      </label>
    </div>
    <button id="btn-ejecutar-ia" class="primario" style="width:100%;padding:12px;font-size:14px;">Ejecutar tarea de IA</button>
    <div id="resultado-ia" style="margin-top:10px;font-size:12px;color:var(--muted);"></div>
  </div>
</div>

<!-- ===== CONSOLA ===== -->
<div class="panel">
  <h2>Consola de Ejecución</h2>
  <pre id="consola-flujo">Listo. Selecciona un proyecto y ejecuta un paso.</pre>
</div>

<style>
.env-item { display:flex; align-items:center; gap:8px; font-size:12px; }
.env-dot { width:8px; height:8px; border-radius:50%; display:inline-block; }
.env-dot.estado-ok { background:var(--green); box-shadow:0 0 6px var(--green); }
.env-dot.estado-mal { background:var(--red); box-shadow:0 0 6px var(--red); }
.env-dot.estado-desconocida { background:var(--muted); }
.btn-paso { width:100%; padding:10px 8px; font-size:12px; text-align:left; border:1px solid var(--border); border-radius:8px; background:var(--card); color:var(--text); cursor:pointer; }
.btn-paso:hover { border-color:var(--blue); background:#1E293B; }
.btn-paso.ejecutando { background:var(--blue); color:#0F172A; border-color:var(--blue); animation: pulso 1.5s infinite; }
@keyframes pulso { 0%,100%{opacity:1} 50%{opacity:0.7} }
.grid4 { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
@media (max-width:960px){ .grid4 { grid-template-columns:1fr 1fr; } .grid3 { grid-template-columns:1fr; } }
.beat-block { display:flex; align-items:center; gap:10px; padding:8px; background:#1E293B; border:1px solid var(--border); border-radius:8px; cursor:pointer; }
.beat-block:hover { border-color:var(--blue); }
.beat-block.audio-ok { border-left:3px solid var(--green); }
.beat-block.audio-mal { border-left:3px solid var(--red); }
.beat-block.video-ok { border-right:3px solid var(--green); }
.beat-block.video-mal { border-right:3px solid var(--red); }
.beat-duracion { font-family:monospace; font-size:11px; color:var(--muted); min-width:50px; text-align:right; }
.beat-texto { flex:1; font-size:12px; color:var(--text); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.beat-estado { font-size:10px; text-transform:uppercase; letter-spacing:0.5px; }
.beat-estado.ok { color:var(--green); }
.beat-estado.pendiente { color:var(--muted); }
.beat-estado.error { color:var(--red); }
</style>
.env-dot { width:8px; height:8px; border-radius:50%; display:inline-block; }
.env-dot.estado-ok { background:var(--green); box-shadow:0 0 6px var(--green); }
.env-dot.estado-mal { background:var(--red); box-shadow:0 0 6px var(--red); }
.env-dot.estado-desconocida { background:var(--muted); }
.btn-paso { width:100%; padding:10px 8px; font-size:12px; text-align:left; border:1px solid var(--border); border-radius:8px; background:var(--card); color:var(--text); cursor:pointer; }
.btn-paso:hover { border-color:var(--blue); background:#1E293B; }
.btn-paso.ejecutando { background:var(--blue); color:#0F172A; border-color:var(--blue); animation: pulso 1.5s infinite; }
@keyframes pulso { 0%,100%{opacity:1} 50%{opacity:0.7} }
.grid4 { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
@media (max-width:960px){ .grid4 { grid-template-columns:1fr 1fr; } .grid3 { grid-template-columns:1fr; } }
</style>

<script>
// ===== FLUJO DE TRABAJO =====
let estadoFlujo = { proyectos: [], modelosIA: [], proyectoActual: null };

async function cargarProyectosFlujo() {
  try {
    const r = await fetch('/api/panel/proyectos');
    const d = await r.json();
    estadoFlujo.proyectos = d.proyectos;
    const sel = document.getElementById('sel-proyecto');
    if (sel) {
      sel.innerHTML = d.proyectos.map(p => '<option value="' + p.id + '">' + p.id + ' (' + p.tipo + ')</option>').join('');
    }
  } catch (e) { console.error('Error cargando proyectos:', e); }
}

async function cargarModelosIA() {
  try {
    const r = await fetch('/api/flujo/modelos-ia');
    const d = await r.json();
    estadoFlujo.modelosIA = d.modelos;
    const sel = document.getElementById('sel-modelo-ia');
    if (sel) {
      sel.innerHTML = d.modelos.map(m => '<option value="' + m.id + '">' + m.nombre + ' (' + m.proveedor + ')' + (m.local ? ' [local]' : '') + '</option>').join('');
    }
    const lista = document.getElementById('lista-modelos-ia');
    if (lista) {
      lista.innerHTML = d.modelos.map(m => '<div class="env-item"><span class="env-dot ' + (m.local ? 'estado-ok' : 'estado-mal') + '"></span> ' + m.nombre + ' — ' + m.descripcion + '</div>').join('');
    }
  } catch (e) { console.error('Error cargando modelos IA:', e); }
}

async function verificarEntorno() {
  try {
    const btn = document.getElementById('btn-verificar-entorno');
    if (btn) { btn.disabled = true; btn.textContent = 'Verificando...'; }
    const r = await fetch('/api/flujo/entorno');
    const d = await r.json();
    const detalle = document.getElementById('detalle-entorno');
    const items = {
      'env-node': d.entorno.node,
      'env-npm': d.entorno.npm,
      'env-ffmpeg': d.entorno.ffmpeg,
      'env-python': d.entorno.python,
      'env-qwen': d.entorno.qwenTts,
      'env-rx580': d.entorno.rx580,
      'env-gpu': d.entorno.gpu !== 'desconocida',
    };
    for (const [id, ok] of Object.entries(items)) {
      const el = document.getElementById(id);
      if (el) {
        el.className = 'env-dot ' + (ok ? 'estado-ok' : 'estado-mal');
      }
    }
    if (detalle) {
      detalle.textContent = 'GPU: ' + d.entorno.gpu + ' | Python: ' + (d.entorno.python ? 'sí' : 'no') + ' | Qwen3-TTS: ' + (d.entorno.qwenTts ? 'sí' : 'no') + ' | FFmpeg: ' + (d.entorno.ffmpeg ? 'sí' : 'no');
    }
    if (btn) { btn.disabled = false; btn.textContent = 'Verificar'; }
  } catch (e) {
    console.error('Error verificando entorno:', e);
    if (btn) { btn.disabled = false; btn.textContent = 'Verificar'; }
  }
}

async function ejecutarPasoFlujo(paso) {
  const selProyecto = document.getElementById('sel-proyecto');
  const selModelo = document.getElementById('sel-modelo-ia');
  const selGPU = document.getElementById('sel-gpu');
  const inputBeat = document.getElementById('input-beat-flujo');
  const consola = document.getElementById('consola-flujo');
  const btns = document.querySelectorAll('.btn-paso');

  if (!selProyecto || !selProyecto.value) {
    consola.textContent = 'Error: selecciona un proyecto primero.';
    return;
  }

  const proyecto = selProyecto.value;
  const btn = Array.from(btns).find(b => b.textContent.includes(paso.split(':')[0]) || b.dataset.paso === paso);
  if (btn) { btn.classList.add('ejecutando'); btn.disabled = true; }

  consola.textContent = 'Ejecutando ' + paso + ' para ' + proyecto + '...';

  try {
    const r = await fetch('/api/flujo/ejecutar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paso,
        proyecto,
        forzar: false,
        beat: inputBeat ? inputBeat.value : '',
        modeloIA: selModelo ? selModelo.value : '',
        proveedorIA: document.getElementById('sel-proveedor-ia') ? document.getElementById('sel-proveedor-ia').value : 'local',
        gpu: selGPU ? selGPU.value : 'auto',
      }),
    });
    const d = await r.json();
    consola.textContent = (d.salida || '') + '\n' + (d.error || '') + '\nCódigo: ' + d.code + '\nOK: ' + d.ok;
    if (btn) { btn.classList.remove('ejecutando'); btn.disabled = false; }
  } catch (e) {
    consola.textContent = 'Error de red: ' + e.message;
    if (btn) { btn.classList.remove('ejecutando'); btn.disabled = false; }
  }
}

function construirBotonesFlujo() {
  const contenedor = document.getElementById('botones-flujo');
  if (!contenedor) return;
  const pasos = [
    { id: 'snapshots', nombre: '📦 Respaldar' },
    { id: 'pre:vuelo', nombre: '🛫 Pre-vuelo' },
    { id: 'audio', nombre: '🎙️ Audio' },
    { id: 'anclas', nombre: '🔗 Anclas' },
    { id: 'qa', nombre: '📋 QA' },
    { id: 'mezcla:pro', nombre: '🎚️ Mezcla Pro' },
    { id: 'ver:beats', nombre: '👁️ Ver Beats' },
    { id: 'estado:plan', nombre: '✅ Estado Plan' },
    { id: 'render', nombre: '🎬 Render MP4' },
    { id: 'tokens:runs', nombre: '🪙 Tokens' },
    { id: 'aprendizajes', nombre: '📚 Aprendizajes' },
  ];
  contenedor.innerHTML = pasos.map(p =>
    '<button class="btn-paso" data-paso="' + p.id + '" onclick="ejecutarPasoFlujo(\'' + p.id + '\')">' + p.nombre + '</button>'
  ).join('');
}

// Inicializar cuando se carga el panel
document.addEventListener('DOMContentLoaded', () => {
  cargarProyectosFlujo();
  cargarModelosIA();
  verificarEntorno();
  construirBotonesFlujo();
});

// Re-cargar proyectos al cambiar el selector
const selProy = document.getElementById('sel-proyecto');
if (selProy) selProy.addEventListener('change', cargarProyectosFlujo);
const btnVerificar = document.getElementById('btn-verificar-entorno');
if (btnVerificar) btnVerificar.addEventListener('click', verificarEntorno);
</script>

<script>
// ===== LÍNEA DE TIEMPO Y EDICIÓN DE BEATS =====
let estadoLineaTiempo = { proyectoActual: null, beats: [] };

async function cargarLineaTiempo(idProyecto) {
  try {
    const r = await fetch(\`/api/linea-tiempo/proyecto?id=\${encodeURIComponent(idProyecto)}\`);
    const d = await r.json();
    if (!d.ok) {
      console.error('Error cargando línea de tiempo:', d.error);
      return;
    }
    estadoLineaTiempo.proyectoActual = d.id;
    estadoLineaTiempo.beats = d.beats;
    renderLineaTiempo(d);
    cargarSelectBeatEditar(d.beats);
  } catch (e) {
    console.error('Error de red cargando línea de tiempo:', e);
  }
}

function renderLineaTiempo(d) {
  const contenedor = document.getElementById('linea-tiempo');
  const info = document.getElementById('info-linea-tiempo');
  if (!contenedor) return;

  contenedor.innerHTML = d.beats.map((b, i) => {
    const audioCls = b.audioOk ? 'audio-ok' : 'audio-mal';
    const videoCls = b.videoOk ? 'video-ok' : 'video-mal';
    const audioEstado = b.audioOk ? 'Audio ✓' : 'Audio ✗';
    const videoEstado = b.videoOk ? 'Video ✓' : 'Video ✗';
    const progresoPx = ((b.tInicio / d.duracionTotal) * 100).toFixed(2);
    const anchoPx = ((b.duracionSeg / d.duracionTotal) * 100).toFixed(2);
    return \`
      <div class="beat-block \${audioCls} \${videoCls}" onclick="seleccionarBeatParaEditar('\${b.id}')" style="left:\${progresoPx}%; width:\${anchoPx}%;">
        <div class="beat-duracion">\${b.duracionSeg.toFixed(1)}s</div>
        <div class="beat-texto" title="\${b.texto}">\${b.titular || b.id}</div>
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span class="beat-estado \${b.audioOk ? 'ok' : 'pendiente'}">\${audioEstado}</span>
          <span class="beat-estado \${b.videoOk ? 'ok' : 'pendiente'}">\${videoEstado}</span>
        </div>
      </div>
    \`;
  }).join('');

  if (info) {
    info.textContent = \`Total: \${d.beats.length} beats | Duración: \${d.duracionTotal.toFixed(1)}s | Audio: \${d.beats.filter(b=>b.audioOk).length}/\${d.beats.length} | Video: \${d.beats.filter(b=>b.videoOk).length}/\${d.beats.length}\`;
  }
}

function cargarSelectBeatEditar(beats) {
  const sel = document.getElementById('sel-beat-editar');
  if (!sel) return;
  sel.innerHTML = beats.map(b => \`<option value="\${b.id}">\${b.id} — \${b.titular || b.texto.substring(0,40)}</option>\`).join('');
}

function seleccionarBeatParaEditar(beatId) {
  const sel = document.getElementById('sel-beat-editar');
  if (sel) sel.value = beatId;
  const beat = estadoLineaTiempo.beats.find(b => b.id === beatId);
  if (beat) {
    const txt = document.getElementById('input-nuevo-texto');
    const tit = document.getElementById('input-nuevo-titular');
    if (txt) txt.value = beat.texto;
    if (tit) tit.value = beat.titular || '';
  }
}

async function editarBeatIndividual() {
  const selProyecto = document.getElementById('sel-proyecto');
  const selBeat = document.getElementById('sel-beat-editar');
  const txtNuevo = document.getElementById('input-nuevo-texto');
  const titNuevo = document.getElementById('input-nuevo-titular');
  const chkAudio = document.getElementById('chk-regenerar-audio');
  const chkVideo = document.getElementById('chk-renderizar-video');
  const resultado = document.getElementById('resultado-edicion');

  if (!selProyecto || !selProyecto.value) {
    resultado.textContent = 'Error: selecciona un proyecto primero.';
    return;
  }
  if (!selBeat || !selBeat.value) {
    resultado.textContent = 'Error: selecciona un beat para editar.';
    return;
  }

  const btn = document.getElementById('btn-editar-beat');
  btn.disabled = true;
  btn.textContent = 'Procesando...';
  resultado.textContent = 'Enviando cambios...';

  try {
    const r = await fetch('/api/linea-tiempo/editar-beat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selProyecto.value,
        beatId: selBeat.value,
        nuevoTexto: txtNuevo ? txtNuevo.value : undefined,
        nuevoTitular: titNuevo ? titNuevo.value : undefined,
        regenerarAudio: chkAudio ? chkAudio.checked : false,
        reRenderizarVideo: chkVideo ? chkVideo.checked : false,
      }),
    });
    const d = await r.json();
    resultado.textContent = JSON.stringify(d, null, 2);
    if (d.ok) {
      await cargarLineaTiempo(selProyecto.value);
    }
  } catch (e) {
    resultado.textContent = 'Error de red: ' + e.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Guardar cambios y re-procesar beat';
  }
}

async function remasterizarCompleta() {
  const selProyecto = document.getElementById('sel-proyecto');
  const resultado = document.getElementById('resultado-remasterizacion');
  const btn = document.getElementById('btn-remasterizar');

  if (!selProyecto || !selProyecto.value) {
    resultado.textContent = 'Error: selecciona un proyecto primero.';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Remasterizando...';
  resultado.textContent = 'Iniciando remasterización...';

  try {
    const r = await fetch('/api/linea-tiempo/remasterizar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selProyecto.value,
        pasos: ['pre:vuelo', 'audio', 'anclas', 'qa', 'mezcla:pro', 'render'],
      }),
    });
    const d = await r.json();
    resultado.textContent = JSON.stringify(d, null, 2);
    if (d.ok) {
      await cargarLineaTiempo(selProyecto.value);
    }
  } catch (e) {
    resultado.textContent = 'Error de red: ' + e.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Ejecutar remasterización completa';
  }
}

async function ejecutarTareaIA() {
  const selProyecto = document.getElementById('sel-proyecto');
  const selTarea = document.getElementById('sel-tarea-ia');
  const inputDescripcion = document.getElementById('input-descripcion-ia');
  const chkAplicar = document.getElementById('chk-aplicar-automatico');
  const selProveedor = document.getElementById('sel-proveedor-ia-anim');
  const resultado = document.getElementById('resultado-ia');
  const btn = document.getElementById('btn-ejecutar-ia');

  if (!selProyecto || !selProyecto.value) {
    resultado.textContent = 'Error: selecciona un proyecto primero.';
    return;
  }
  if (!selTarea || !selTarea.value) {
    resultado.textContent = 'Error: selecciona un tipo de tarea.';
    return;
  }
  if (!inputDescripcion || !inputDescripcion.value.trim()) {
    resultado.textContent = 'Error: describe lo que necesitas crear o editar.';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Procesando con IA...';
  resultado.textContent = 'Enviando tarea a la IA...';

  try {
    const r = await fetch('/api/ia/animacion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selProyecto.value,
        tarea: selTarea.value,
        descripcion: inputDescripcion.value,
        aplicarAutomatico: chkAplicar ? chkAplicar.checked : false,
        proveedorIA: selProveedor ? selProveedor.value : 'local',
      }),
    });
    const d = await r.json();
    resultado.textContent = JSON.stringify(d, null, 2);
    if (d.ok && d.codigoGenerado) {
      resultado.textContent += '\n\n---\nCódigo generado (revisar antes de aplicar):\n' + d.codigoGenerado;
    }
  } catch (e) {
    resultado.textContent = 'Error de red: ' + e.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Ejecutar tarea de IA';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const btnEditar = document.getElementById('btn-editar-beat');
  if (btnEditar) btnEditar.addEventListener('click', editarBeatIndividual);

  const btnRemasterizar = document.getElementById('btn-remasterizar');
  if (btnRemasterizar) btnRemasterizar.addEventListener('click', remasterizarCompleta);

  const btnIA = document.getElementById('btn-ejecutar-ia');
  if (btnIA) btnIA.addEventListener('click', ejecutarTareaIA);

  const selProyecto = document.getElementById('sel-proyecto');
  if (selProyecto) {
    selProyecto.addEventListener('change', () => {
      cargarLineaTiempo(selProyecto.value);
    });
  }
});

window.cargarLineaTiempo = cargarLineaTiempo;

</script>
`;

    // 3. / -> estado JSON del backend (sin frontend estático)
    if (pathname === '/') {
      servirRaizEstado(req, res);
      return;
    }

    // 4. Resto de rutas -> Vite middlewares (/proyectos/*, /motor/*, /libreria/*, /@vite/*, /node_modules/*)
    if (pathname.startsWith('/proyectos/')) {
      res.setHeader('Cache-Control', 'no-store');
    }

    vite.middlewares(req, res, async (errMiddleware) => {
      if (errMiddleware) {
        if (!res.headersSent) {
          enviarJson(res, 500, {
            ok: false,
            error: errMiddleware.message || 'Error en middleware de Vite.',
          });
        }
        return;
      }

      // En appType: 'custom', Vite no transforma automáticamente archivos .html;
      // si la ruta apunta a un HTML válido dentro de la raíz (ej. /proyectos/<id>/index.html),
      // lo transformamos con vite.transformIndexHtml.
      if ((req.method === 'GET' || req.method === 'HEAD') && pathname.endsWith('.html')) {
        try {
          const relativa = pathname
            .split('/')
            .filter((s) => s.length > 0)
            .map((s) => decodeURIComponent(s))
            .join('/');
          const rutaHtml = path.resolve(RAIZ, relativa);
          if (
            rutaHtml.startsWith(RAIZ + path.sep) &&
            fs.existsSync(rutaHtml) &&
            fs.statSync(rutaHtml).isFile()
          ) {
            const crudo = fs.readFileSync(rutaHtml, 'utf8');
            const transformado = await vite.transformIndexHtml(req.url || pathname, crudo);
            res.writeHead(200, {
              'Content-Type': 'text/html; charset=utf-8',
              ...(pathname.startsWith('/proyectos/') ? { 'Cache-Control': 'no-store' } : {}),
              'Content-Length': Buffer.byteLength(transformado),
            });
            res.end(req.method === 'HEAD' ? undefined : transformado);
            return;
          }
        } catch (errHtml) {
          vite.ssrFixStacktrace(errHtml);
          if (!res.headersSent) {
            enviarJson(res, 500, {
              ok: false,
              error: `Error al procesar HTML: ${errHtml.message}`,
            });
          }
          return;
        }
      }

      if (!res.headersSent) {
        enviarJson(res, 404, { ok: false, error: `Recurso no encontrado: ${pathname}` });
      }
    });
  });

  await new Promise((resolve, reject) => {
    servidorHttp.once('error', reject);
    servidorHttp.listen(puerto, host, () => {
      servidorHttp.off('error', reject);
      resolve();
    });
  });

  let cerrando = false;
  const cerrar = async () => {
    if (cerrando) return;
    cerrando = true;
    for (const resCambios of Array.from(conexionesCambios)) {
      try {
        if (!resCambios.writableEnded && !resCambios.destroyed) resCambios.end();
      } catch {
        // Conexión ya cerrada por el cliente.
      }
    }
    await new Promise((resolve) => {
      servidorHttp.close(() => resolve());
    });
    await vite.close();
  };

  return {
    host,
    puerto,
    url: `http://${host}:${puerto}`,
    servidorHttp,
    vite,
    cerrar,
  };
}

// Arranque directo vía CLI (`node interfaz/servidor.mjs [--puerto=3456]`).
const ejecutadoDirectamente =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__archivoActual);

if (ejecutadoDirectamente) {
  crearServidorInterfaz()
    .then((instancia) => {
      console.log(`[VIDEOCODE] Interfaz local escuchando en ${instancia.url}`);

      const manejarSenal = async (senal) => {
        console.log(`\n[VIDEOCODE] Recibida señal ${senal}, cerrando servidor y Vite...`);
        try {
          await instancia.cerrar();
        } finally {
          process.exit(0);
        }
      };

      process.once('SIGINT', () => manejarSenal('SIGINT'));
      process.once('SIGTERM', () => manejarSenal('SIGTERM'));
    })
    .catch((err) => {
      console.error(`[VIDEOCODE] Error al iniciar el servidor: ${err.message}`);
      process.exit(1);
    });
}

