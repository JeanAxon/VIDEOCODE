// Gestión dinámica de agentes IA intercambiables, verificación de disponibilidad,
// detección de cuota/caída con pausa automática, respaldo y flujo seguro con snapshots.

import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { actualizarMapaSilencioso } from '../scripts/actualizar_mapa.mjs';
import { construirContextoBeat } from '../scripts/contexto_beat.mjs';
import { crearSnapshot } from '../scripts/snapshots.mjs';
import { iniciarProceso } from './ejecutor_tareas.mjs';

const execFileAsync = promisify(execFile);

const __archivoActual = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__archivoActual);
const RAIZ = path.resolve(__dirname, '..');
const RUTA_CONFIG_AGENTES = path.join(__dirname, 'agentes.json');
const DIR_PROYECTOS = path.join(RAIZ, 'proyectos');
const DIR_SALIDA = path.join(RAIZ, 'salida');

const PAUSA_CUOTA_MS = 10 * 60 * 1000; // 10 minutos
const TIMEOUT_VERIFICACION_API_MS = 3000;
const ADAPTADORES_VALIDOS = new Set(['cli', 'api_openai', 'portapapeles']);
const PATRON_CUOTA_O_CAIDA =
  /\b402\b|\b429\b|rate[\s_-]?limit|quota|free[\s_-]?usage[\s_-]?limit|freeusagelimiterror|insufficient\s+balance|too many requests|ECONNREFUSED|ETIMEDOUT|timeout|timed out/i;

// Subconjunto inequívoco: cuando el proceso termina con código 0 pero aún así
// mencionó uno de estos textos, también se activa el respaldo automático.
const PATRON_CUOTA_FUERTE =
  /\b402\b|\b429\b|rate[\s_-]?limit|quota|free[\s_-]?usage[\s_-]?limit|freeusagelimiterror|insufficient\s+balance/i;

/** Estado de disponibilidad en memoria por id de agente. */
const estadoAgentes = new Map();

/** Caché de rutas resueltas de ejecutables CLI. */
const rutasEjecutables = new Map();

function crearErrorHttp(mensaje, codigoHttp = 400, extras = {}) {
  const err = new Error(mensaje);
  err.codigoHttp = codigoHttp;
  Object.assign(err, extras);
  return err;
}

/**
 * Lee la configuración actual desde `interfaz/agentes.json`.
 */
export function leerConfiguracionAgentes() {
  const crudo = fs.readFileSync(RUTA_CONFIG_AGENTES, 'utf8');
  return JSON.parse(crudo);
}

/**
 * Valida y guarda una nueva configuración en `interfaz/agentes.json`.
 */
export function guardarConfiguracionAgentes(config) {
  if (!config || typeof config !== 'object') {
    throw crearErrorHttp('La configuración debe ser un objeto JSON.', 400);
  }
  if (!config.enrutamientoPorTarea || typeof config.enrutamientoPorTarea !== 'object') {
    throw crearErrorHttp('Falta el objeto "enrutamientoPorTarea".', 400);
  }
  if (!Array.isArray(config.agentes) || config.agentes.length === 0) {
    throw crearErrorHttp('El campo "agentes" debe ser una lista no vacía.', 400);
  }

  const idsVistos = new Set();
  for (const ag of config.agentes) {
    if (!ag || typeof ag !== 'object') {
      throw crearErrorHttp('Cada agente debe ser un objeto.', 400);
    }
    if (!ag.id || typeof ag.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(ag.id)) {
      throw crearErrorHttp(`ID de agente inválido: "${ag.id}".`, 400);
    }
    if (idsVistos.has(ag.id)) {
      throw crearErrorHttp(`ID de agente duplicado: "${ag.id}".`, 400);
    }
    idsVistos.add(ag.id);

    if (!ADAPTADORES_VALIDOS.has(ag.adaptador)) {
      throw crearErrorHttp(
        `Adaptador no soportado en "${ag.id}": "${ag.adaptador}".`,
        400
      );
    }
    if (ag.adaptador === 'cli') {
      if (!ag.comando || typeof ag.comando !== 'string') {
        throw crearErrorHttp(`El agente CLI "${ag.id}" requiere "comando".`, 400);
      }
      if (!Array.isArray(ag.argumentos)) {
        throw crearErrorHttp(`El agente CLI "${ag.id}" requiere lista "argumentos".`, 400);
      }
    }
    if (ag.adaptador === 'api_openai') {
      if (!ag.urlBase || typeof ag.urlBase !== 'string') {
        throw crearErrorHttp(`El agente api_openai "${ag.id}" requiere "urlBase".`, 400);
      }
    }
  }

  fs.writeFileSync(RUTA_CONFIG_AGENTES, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  actualizarMapaSilencioso();
  return config;
}

/**
 * Busca un ejecutable en PATH usando `where` (Windows) o `which` (Linux/macOS).
 */
async function buscarEjecutableEnPath(comando) {
  const esWin = process.platform === 'win32';
  const buscador = esWin ? 'where.exe' : 'which';
  try {
    const { stdout } = await execFileAsync(buscador, [comando], {
      timeout: 3000,
      windowsHide: true,
    });
    const lineas = String(stdout || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lineas.length === 0) return null;

    if (esWin) {
      // Priorizar .exe o .cmd para evitar problemas con ExecutionPolicy de .ps1
      const preferido =
        lineas.find((l) => /\.(exe|cmd|bat)$/i.test(l)) || lineas[0];
      return preferido;
    }
    return lineas[0];
  } catch {
    return null;
  }
}

/**
 * Verifica disponibilidad real de un solo agente sin gastar tokens.
 */
async function verificarUnAgente(agente, { limpiarPausas = false } = {}) {
  const ahora = Date.now();
  const previo = estadoAgentes.get(agente.id);

  if (!agente.habilitado) {
    const nuevo = {
      estado: 'deshabilitado',
      motivo: 'Agente deshabilitado en configuración.',
      pausaHasta: null,
      ultimaVerificacion: new Date(ahora).toISOString(),
    };
    estadoAgentes.set(agente.id, nuevo);
    return nuevo;
  }

  if (previo?.estado === 'ocupado') {
    return previo;
  }

  if (!limpiarPausas && previo?.estado === 'en_pausa_cuota' && previo.pausaHasta > ahora) {
    return previo;
  }

  if (agente.adaptador === 'portapapeles') {
    const nuevo = {
      estado: 'disponible',
      motivo: 'Respaldo universal siempre disponible.',
      pausaHasta: null,
      ultimaVerificacion: new Date(ahora).toISOString(),
    };
    estadoAgentes.set(agente.id, nuevo);
    return nuevo;
  }

  if (agente.adaptador === 'cli') {
    const rutaBin = await buscarEjecutableEnPath(agente.comando);
    if (rutaBin) {
      rutasEjecutables.set(agente.id, rutaBin);
      const nuevo = {
        estado: 'disponible',
        motivo: `Ejecutable encontrado: ${rutaBin}`,
        pausaHasta: null,
        ultimaVerificacion: new Date(ahora).toISOString(),
      };
      estadoAgentes.set(agente.id, nuevo);
      return nuevo;
    }
    rutasEjecutables.delete(agente.id);
    const nuevo = {
      estado: 'no_encontrado',
      motivo: `No se encontró "${agente.comando}" en PATH.`,
      pausaHasta: null,
      ultimaVerificacion: new Date(ahora).toISOString(),
    };
    estadoAgentes.set(agente.id, nuevo);
    return nuevo;
  }

  if (agente.adaptador === 'api_openai') {
    const urlBase = String(agente.urlBase || '').replace(/\/+$/, '');
    const urlModels = `${urlBase}/models`;
    const cabeceras = {};
    if (agente.claveEnv && process.env[agente.claveEnv]) {
      cabeceras.Authorization = `Bearer ${process.env[agente.claveEnv]}`;
    }

    try {
      const resp = await fetch(urlModels, {
        method: 'GET',
        headers: cabeceras,
        signal: AbortSignal.timeout(TIMEOUT_VERIFICACION_API_MS),
      });
      if (resp.ok) {
        const nuevo = {
          estado: 'disponible',
          motivo: `Endpoint activo (${urlModels}).`,
          pausaHasta: null,
          ultimaVerificacion: new Date(ahora).toISOString(),
        };
        estadoAgentes.set(agente.id, nuevo);
        return nuevo;
      }
      const nuevo = {
        estado: 'no_encontrado',
        motivo: `El endpoint respondió HTTP ${resp.status}.`,
        pausaHasta: null,
        ultimaVerificacion: new Date(ahora).toISOString(),
      };
      estadoAgentes.set(agente.id, nuevo);
      return nuevo;
    } catch (err) {
      const nuevo = {
        estado: 'no_encontrado',
        motivo: `No accesible (${err.message}).`,
        pausaHasta: null,
        ultimaVerificacion: new Date(ahora).toISOString(),
      };
      estadoAgentes.set(agente.id, nuevo);
      return nuevo;
    }
  }

  const defecto = {
    estado: 'no_encontrado',
    motivo: 'Adaptador desconocido.',
    pausaHasta: null,
    ultimaVerificacion: new Date(ahora).toISOString(),
  };
  estadoAgentes.set(agente.id, defecto);
  return defecto;
}

/**
 * Verifica todos los agentes configurados y devuelve sus estados actualizados.
 */
export async function verificarAgentes({ limpiarPausas = false } = {}) {
  const config = leerConfiguracionAgentes();
  const resultados = {};
  await Promise.all(
    config.agentes.map(async (agente) => {
      resultados[agente.id] = await verificarUnAgente(agente, { limpiarPausas });
    })
  );
  return resultados;
}

/**
 * Devuelve la configuración de `interfaz/agentes.json` enriquecida con la disponibilidad actual.
 */
export async function obtenerAgentesEnriquecidos() {
  const config = leerConfiguracionAgentes();
  const ahora = Date.now();
  let requiereVerificacion = false;

  for (const ag of config.agentes) {
    const est = estadoAgentes.get(ag.id);
    if (!est || (est.estado === 'en_pausa_cuota' && est.pausaHasta && est.pausaHasta <= ahora)) {
      requiereVerificacion = true;
      break;
    }
  }

  if (requiereVerificacion) {
    await verificarAgentes({ limpiarPausas: false });
  }

  return {
    ...config,
    agentes: config.agentes.map((ag) => ({
      ...ag,
      disponibilidad: estadoAgentes.get(ag.id) || {
        estado: ag.habilitado ? 'no_encontrado' : 'deshabilitado',
        motivo: 'Sin verificar',
        pausaHasta: null,
        ultimaVerificacion: null,
      },
    })),
  };
}

/**
 * Marca un agente en pausa por cuota o caída durante 10 minutos.
 */
function marcarEnPausaCuota(idAgente, motivo) {
  const ahora = Date.now();
  estadoAgentes.set(idAgente, {
    estado: 'en_pausa_cuota',
    motivo: motivo || 'Límite de cuota o fallo de conexión detectado.',
    pausaHasta: ahora + PAUSA_CUOTA_MS,
    ultimaVerificacion: new Date(ahora).toISOString(),
  });
}

/**
 * Toma una instantánea de mtimeMs y tamaño de archivos dentro de proyectos/<id>/ (sin .snapshots).
 */
function fotografiarArchivosProyecto(dirProyecto) {
  const mapa = new Map();
  function recorrer(dirActual, prefijo = '') {
    if (!fs.existsSync(dirActual)) return;
    for (const entrada of fs.readdirSync(dirActual, { withFileTypes: true })) {
      if (entrada.name === '.snapshots' || entrada.name.startsWith('.')) continue;
      const abs = path.join(dirActual, entrada.name);
      const rel = prefijo ? `${prefijo}/${entrada.name}` : entrada.name;
      if (entrada.isDirectory()) {
        recorrer(abs, rel);
      } else if (entrada.isFile()) {
        try {
          const st = fs.statSync(abs);
          mapa.set(rel, { mtimeMs: st.mtimeMs, size: st.size });
        } catch {
          // Ignorar archivos transitorios.
        }
      }
    }
  }
  recorrer(dirProyecto);
  return mapa;
}

/**
 * Compara dos fotografías de archivos y devuelve las rutas modificadas o creadas.
 */
function detectarArchivosModificados(antes, despues) {
  const modificados = [];
  for (const [ruta, info] of despues.entries()) {
    const prev = antes.get(ruta);
    if (!prev || prev.mtimeMs !== info.mtimeMs || prev.size !== info.size) {
      modificados.push(ruta);
    }
  }
  return modificados.sort((a, b) => a.localeCompare(b, 'es'));
}

/**
 * Clasifica los archivos modificados para indicar qué partes del proyecto cambiaron.
 */
function clasificarArchivosModificados(archivosModificados = []) {
  const lista = Array.isArray(archivosModificados) ? archivosModificados : [];
  const cambioGuion = lista.some((r) => r === 'guion.json');
  const cambioUtileria = lista.some((r) => r.startsWith('utileria/') || r === 'proyecto.js');
  const cambioVisual = lista.some(
    (r) => r.startsWith('beats/') || r.startsWith('utileria/') || r === 'proyecto.js'
  );
  return { cambioGuion, cambioVisual, cambioUtileria };
}

function leerJsonOpcional(ruta) {
  if (!fs.existsSync(ruta)) return null;
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
}

function listarArchivosSimples(dir) {
  if (!fs.existsSync(dir)) return [];
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, 'es'));
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------------- */
/* Historial persistente de ediciones IA por proyecto (historial_ia.json).   */
/* ------------------------------------------------------------------------- */

const NOMBRE_ARCHIVO_HISTORIAL_IA = 'historial_ia.json';
const LIMITE_HISTORIAL_IA = 50;
const MAX_ENTRADAS_HISTORIAL_PROMPT = 3;
const TITULO_HISTORIAL_RECIENTE = 'Historial reciente de ediciones IA';
const TITULO_FALLOS_QA = 'Fallos y alertas QA actuales a corregir';
const DIR_LIBRERIA = path.join(RAIZ, 'libreria');

/** Normaliza el id de proyecto para evitar rutas fuera de `salida/<id>`. */
function normalizarIdProyecto(idProyecto) {
  return path.basename(String(idProyecto ?? '').trim());
}

/** Ruta absoluta de `salida/<id>/historial_ia.json`. */
function rutaHistorialIa(idProyecto) {
  return path.join(DIR_SALIDA, normalizarIdProyecto(idProyecto), NOMBRE_ARCHIVO_HISTORIAL_IA);
}

/**
 * Lee `salida/<id>/historial_ia.json` y devuelve un array (más reciente primero; `[]` si no existe).
 */
export function leerHistorialIa(idProyecto) {
  const ruta = rutaHistorialIa(idProyecto);
  if (!fs.existsSync(ruta)) return [];
  try {
    const datos = JSON.parse(fs.readFileSync(ruta, 'utf8'));
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

/**
 * Inserta una entrada al inicio del historial (máximo 50 entradas) y escribe JSON formateado.
 * Entrada normalizada: `{ id, fecha, alcance, idBeat, tipoTarea, agente, instruccion, ok, archivosModificados, snapshotPrevio, resumen }`.
 */
export function registrarEntradaHistorialIa(idProyecto, entrada = {}) {
  const idLimpio = normalizarIdProyecto(idProyecto);
  const dirSalida = path.join(DIR_SALIDA, idLimpio);
  fs.mkdirSync(dirSalida, { recursive: true });

  const registro = {
    id: entrada.id ?? `ia_${Date.now().toString(36)}_${randomUUID().replace(/-/g, '').slice(0, 8)}`,
    fecha: entrada.fecha ?? new Date().toISOString(),
    alcance: entrada.alcance ?? 'general',
    idBeat: entrada.idBeat ?? null,
    tipoTarea: entrada.tipoTarea ?? null,
    agente: entrada.agente ?? null,
    instruccion: typeof entrada.instruccion === 'string' ? entrada.instruccion : String(entrada.instruccion ?? ''),
    ok: Boolean(entrada.ok),
    archivosModificados: Array.isArray(entrada.archivosModificados) ? entrada.archivosModificados : [],
    snapshotPrevio: entrada.snapshotPrevio ?? null,
    resumen: typeof entrada.resumen === 'string' ? entrada.resumen : String(entrada.resumen ?? ''),
  };

  const historial = leerHistorialIa(idLimpio);
  historial.unshift(registro);
  const recortado = historial.slice(0, LIMITE_HISTORIAL_IA);
  fs.writeFileSync(
    path.join(dirSalida, NOMBRE_ARCHIVO_HISTORIAL_IA),
    `${JSON.stringify(recortado, null, 2)}\n`,
    'utf8'
  );
  return registro;
}

/** Escribe `[]` en `salida/<id>/historial_ia.json`. */
export function limpiarHistorialIa(idProyecto) {
  const idLimpio = normalizarIdProyecto(idProyecto);
  const dirSalida = path.join(DIR_SALIDA, idLimpio);
  fs.mkdirSync(dirSalida, { recursive: true });
  fs.writeFileSync(path.join(dirSalida, NOMBRE_ARCHIVO_HISTORIAL_IA), `${JSON.stringify([], null, 2)}\n`, 'utf8');
}

/** Bloque breve "Historial reciente de ediciones IA" con las últimas 3 entradas. */
function construirBloqueHistorialIa(idProyecto, { alcance = 'general', idBeat = null } = {}) {
  const historial = leerHistorialIa(idProyecto);
  let entradas = historial;
  if (alcance === 'beat') {
    entradas = historial.filter(
      (e) => e && e.alcance === 'beat' && (!idBeat || e.idBeat === idBeat)
    );
  }
  const ultimas = entradas.slice(0, MAX_ENTRADAS_HISTORIAL_PROMPT);
  const lineas = [`## ${TITULO_HISTORIAL_RECIENTE}`];
  if (ultimas.length === 0) {
    lineas.push('Sin entradas previas.');
  } else {
    lineas.push('```json', JSON.stringify(ultimas, null, 2), '```');
  }
  lineas.push('');
  return lineas;
}

/** Sección explícita con fallos y alertas QA actuales a corregir (`estado === 'fallo' || estado === 'alerta'`). */
function construirBloqueFallosQa(dirSalidaProy) {
  const qa = leerJsonOpcional(path.join(dirSalidaProy, 'qa_resultados.json'));
  const reglas = Array.isArray(qa?.reglas) ? qa.reglas : [];
  const fallos = reglas
    .filter((r) => r && (r.estado === 'fallo' || r.estado === 'alerta'))
    .map((r) => ({
      id_regla: r.id_regla ?? null,
      alcance: r.alcance ?? null,
      valor_actual: r.valor_actual ?? null,
      objetivo: r.objetivo ?? null,
      mensaje: r.mensaje ?? null,
    }));
  return [`## ${TITULO_FALLOS_QA}`, '```json', JSON.stringify(fallos, null, 2), '```', ''];
}

/** Lista de primitivas disponibles en `libreria/*.js`. */
function listarPrimitivasLibreria() {
  return listarArchivosSimples(DIR_LIBRERIA)
    .filter((nombre) => nombre.toLowerCase().endsWith('.js'))
    .map((nombre) => `libreria/${nombre}`);
}

/** Nombres de SFX disponibles en `libreria/audio/sfx/`. */
function listarSfxLibreria() {
  return listarArchivosSimples(path.join(DIR_LIBRERIA, 'audio', 'sfx'));
}

/** Secciones con recursos reales del repositorio para diseñar guion y escenas 3D. */
function construirBloqueRecursosGuionYBeats() {
  const primitivas = listarPrimitivasLibreria();
  const sfx = listarSfxLibreria();
  const lineasPrimitivas =
    primitivas.length > 0 ? primitivas.map((p) => `- \`${p}\``) : ['- Ninguna primitiva disponible.'];
  const lineasSfx = sfx.length > 0 ? sfx.map((s) => `- \`${s}\``) : ['- Ningún SFX disponible.'];
  return [
    '## Primitivas disponibles en libreria/*.js',
    ...lineasPrimitivas,
    '',
    '## SFX disponibles en libreria/audio/sfx',
    ...lineasSfx,
    '',
  ];
}

/**
 * Construye el contenido Markdown del prompt compacto de alcance GENERAL y lo guarda en disco.
 */
async function prepararPromptGeneral({
  idProyecto,
  tipoTarea,
  instruccion,
  incluirApi = false,
  archivosUtileria = [],
  ultimoErrorIframe = null,
}) {
  const dirProyecto = path.resolve(DIR_PROYECTOS, idProyecto);
  const dirSalidaProy = path.join(DIR_SALIDA, idProyecto);

  const manifiesto = leerJsonOpcional(path.join(dirProyecto, 'proyecto.json'));
  const guion = leerJsonOpcional(path.join(dirProyecto, 'guion.json'));
  const qa = leerJsonOpcional(path.join(dirSalidaProy, 'qa_resultados.json'));
  const listaBeats = listarArchivosSimples(path.join(dirProyecto, 'beats'));
  const listaUtileria = listarArchivosSimples(path.join(dirProyecto, 'utileria'));

  const resumenQa = qa
    ? {
        fuenteTiempos: qa.fuenteTiempos ?? null,
        resumen: qa.resumen ?? null,
        metricas: qa.metricas ?? null,
        reglasNoAprobadas: (qa.reglas || []).filter((r) => r.estado !== 'aprobado'),
      }
    : null;

  const dirUtileria = path.join(dirProyecto, 'utileria');
  const utileriaAdjunta = [];
  for (const nombre of Array.isArray(archivosUtileria) ? archivosUtileria : []) {
    if (typeof nombre !== 'string' || !nombre.trim()) continue;
    const limpio = path.basename(nombre.trim());
    const rutaAbs = path.resolve(dirUtileria, limpio);
    if (!rutaAbs.startsWith(dirUtileria + path.sep)) continue;
    if (fs.existsSync(rutaAbs) && fs.statSync(rutaAbs).isFile()) {
      utileriaAdjunta.push({
        ruta: `proyectos/${idProyecto}/utileria/${limpio}`,
        contenido: fs.readFileSync(rutaAbs, 'utf8'),
      });
    }
  }

  const secciones = [
    `# Tarea VIDEOCODE — Alcance GENERAL (${tipoTarea || 'editar_guion_general'})`,
    '',
    `- **Proyecto:** \`${idProyecto}\``,
    '- **Alcance:** General del proyecto (sin volcar los archivos `beats/*.js` completos para ahorrar tokens).',
    '- **Instrucciones de edición:** Edita **únicamente** los archivos necesarios (`guion.json`, `proyecto.json`, `utileria/*` o los `beats/beat_XX.js` afectados) respetando `MAPA_PROYECTO.md` y `reglas/FORMULA_STUPY_DOO.md`.',
    '- **Reglas estrictas:** Todo el código y comentarios en español; animaciones 100% deterministas (prohibido `Date.now()`, `performance.now()`, `Math.random()`); no romper `window.irAFrame(frame, fps)`.',
    '',
    '## Instrucción del usuario',
    instruccion?.trim() || 'Revisar y mejorar el proyecto de forma coherente con las reglas de VIDEOCODE.',
    '',
    '## Inventario de archivos del proyecto',
    `- **beats/ (${listaBeats.length}):** ${listaBeats.join(', ') || 'ninguno'}`,
    `- **utileria/ (${listaUtileria.length}):** ${listaUtileria.join(', ') || 'ninguno'}`,
    '',
  ];

  if (ultimoErrorIframe && typeof ultimoErrorIframe === 'object') {
    secciones.push(
      '## Último error reportado por el visor',
      '```json',
      JSON.stringify(ultimoErrorIframe, null, 2),
      '```',
      ''
    );
  }

  if (manifiesto) {
    secciones.push('## proyecto.json', '```json', JSON.stringify(manifiesto, null, 2), '```', '');
  }

  if (guion) {
    secciones.push('## guion.json', '```json', JSON.stringify(guion, null, 2), '```', '');
  }

  if (resumenQa) {
    secciones.push(
      '## Resumen y alertas de qa_resultados.json',
      '```json',
      JSON.stringify(resumenQa, null, 2),
      '```',
      ''
    );
  }

  if (incluirApi) {
    const rutaApi = path.join(RAIZ, 'reglas', 'API_MOTOR.md');
    if (fs.existsSync(rutaApi)) {
      secciones.push('## Referencia reglas/API_MOTOR.md', fs.readFileSync(rutaApi, 'utf8'), '');
    }
  }

  if (utileriaAdjunta.length > 0) {
    secciones.push('## Archivos de utilería adjuntos');
    for (const u of utileriaAdjunta) {
      secciones.push(`### \`${u.ruta}\``, '```javascript', u.contenido, '```', '');
    }
  }

  // Historial reciente de ediciones IA (últimas 3 entradas del proyecto).
  secciones.push(...construirBloqueHistorialIa(idProyecto, { alcance: 'general' }));

  // Prompt especializado: corregir fallos y alertas QA actuales.
  if (tipoTarea === 'corregir_qa') {
    secciones.push(...construirBloqueFallosQa(dirSalidaProy));
  }

  // Prompt especializado: generar guion y beats con recursos reales del repositorio.
  if (tipoTarea === 'generar_guion_y_beats') {
    secciones.push(...construirBloqueRecursosGuionYBeats());
  }

  const contenidoPrompt = secciones.join('\n');
  const dirPrompts = path.join(dirSalidaProy, '.prompts_ia');
  fs.mkdirSync(dirPrompts, { recursive: true });

  const marcaTiempo = new Date().toISOString().replace(/[:.]/g, '-');
  const nombreArchivo = `${marcaTiempo}_general.md`;
  const rutaPromptAbs = path.join(dirPrompts, nombreArchivo);
  fs.writeFileSync(rutaPromptAbs, contenidoPrompt, 'utf8');

  const rutaPromptRel = path.relative(RAIZ, rutaPromptAbs).split(path.sep).join('/');
  return {
    rutaPromptAbs,
    rutaPromptRel,
    contenidoPrompt,
  };
}

/**
 * Construye el contenido Markdown del prompt acotado para el beat y lo guarda en disco.
 */
async function prepararPromptBeat({
  idProyecto,
  idBeat,
  tipoTarea,
  instruccion,
  incluirApi = false,
  archivosUtileria = [],
  ultimoErrorIframe = null,
}) {
  const contexto = await construirContextoBeat({
    proyecto: idProyecto,
    beat: idBeat,
    incluirContenidoApi: Boolean(incluirApi),
  });

  const dirProyecto = path.resolve(DIR_PROYECTOS, idProyecto);
  const dirUtileria = path.join(dirProyecto, 'utileria');
  const utileriaAdjunta = [];

  for (const nombre of Array.isArray(archivosUtileria) ? archivosUtileria : []) {
    if (typeof nombre !== 'string' || !nombre.trim()) continue;
    const limpio = path.basename(nombre.trim());
    const rutaAbs = path.resolve(dirUtileria, limpio);
    if (!rutaAbs.startsWith(dirUtileria + path.sep)) continue;
    if (fs.existsSync(rutaAbs) && fs.statSync(rutaAbs).isFile()) {
      utileriaAdjunta.push({
        ruta: `proyectos/${idProyecto}/utileria/${limpio}`,
        contenido: fs.readFileSync(rutaAbs, 'utf8'),
      });
    }
  }

  const secciones = [
    `# Tarea VIDEOCODE (${tipoTarea || 'editar_beat_3d'})`,
    '',
    `- **Proyecto:** \`${idProyecto}\``,
    `- **Beat objetivo:** \`${idBeat}\` (\`proyectos/${idProyecto}/beats/${idBeat}.js\`)`,
    '- **Reglas estrictas:** Todo el código y comentarios en español; animaciones 100% deterministas (prohibido `Date.now()`, `performance.now()`, `Math.random()`); no romper `window.irAFrame(frame, fps)`.',
    '',
    '## Instrucción del usuario',
    instruccion?.trim() || 'Revisar y mejorar el beat respetando la estética y reglas del proyecto.',
    '',
  ];

  if (ultimoErrorIframe && typeof ultimoErrorIframe === 'object') {
    secciones.push(
      '## Último error reportado por el visor',
      '```json',
      JSON.stringify(ultimoErrorIframe, null, 2),
      '```',
      ''
    );
  }

  secciones.push(
    '## Contexto acotado del beat',
    '```json',
    JSON.stringify(contexto, null, 2),
    '```',
    ''
  );

  if (utileriaAdjunta.length > 0) {
    secciones.push('## Archivos de utilería adjuntos');
    for (const u of utileriaAdjunta) {
      secciones.push(`### \`${u.ruta}\``, '```javascript', u.contenido, '```', '');
    }
  }

  // Historial reciente de ediciones IA (últimas 3 entradas del proyecto o del beat).
  secciones.push(...construirBloqueHistorialIa(idProyecto, { alcance: 'beat', idBeat }));

  // Prompt especializado: corregir fallos y alertas QA actuales.
  if (tipoTarea === 'corregir_qa') {
    secciones.push(...construirBloqueFallosQa(path.join(DIR_SALIDA, idProyecto)));
  }

  // Prompt especializado: generar guion y beats con recursos reales del repositorio.
  if (tipoTarea === 'generar_guion_y_beats') {
    secciones.push(...construirBloqueRecursosGuionYBeats());
  }

  const contenidoPrompt = secciones.join('\n');
  const dirPrompts = path.join(DIR_SALIDA, idProyecto, '.prompts_ia');
  fs.mkdirSync(dirPrompts, { recursive: true });

  const marcaTiempo = new Date().toISOString().replace(/[:.]/g, '-');
  const nombreArchivo = `${marcaTiempo}_${idBeat}.md`;
  const rutaPromptAbs = path.join(dirPrompts, nombreArchivo);
  fs.writeFileSync(rutaPromptAbs, contenidoPrompt, 'utf8');

  const rutaPromptRel = path.relative(RAIZ, rutaPromptAbs).split(path.sep).join('/');
  return {
    rutaPromptAbs,
    rutaPromptRel,
    contenidoPrompt,
  };
}

/**
 * Sustituye placeholders en los argumentos CLI, eliminando `--file {archivo_imagen}` si no hay imagen.
 */
function construirArgumentosCli(plantillaArgs, variables) {
  const resultado = [];
  for (let i = 0; i < plantillaArgs.length; i += 1) {
    const token = String(plantillaArgs[i]);
    if (token === '{archivo_imagen}' && !variables.archivo_imagen) {
      // Quitar también la bandera --file o -f inmediatamente anterior si existe.
      const anterior = resultado[resultado.length - 1];
      if (anterior === '--file' || anterior === '-f') {
        resultado.pop();
      }
      continue;
    }

    let sustituido = token;
    for (const [clave, valor] of Object.entries(variables)) {
      sustituido = sustituido.replaceAll(`{${clave}}`, valor ?? '');
    }
    if (sustituido !== '') {
      resultado.push(sustituido);
    }
  }
  return resultado;
}

/**
 * Envuelve un argumento entre comillas dobles válidas para `cmd.exe`.
 * Las comillas internas se duplican para que no corten el token (rutas con espacios y prompts).
 */
function citarArgumentoCmd(valor) {
  return `"${String(valor ?? '').replace(/"/g, '""')}"`;
}

/**
 * Resuelve el comando y argumentos finales para spawn en Windows (.cmd/.bat -> cmd.exe /c).
 * En Windows los scripts .cmd/.bat lanzados sin shell producen EINVAL, por eso se
 * construye una línea citada y se delega a `shell: true` de Node (que añade /d /s /c).
 */
function prepararSpawnCli(agente, argumentos) {
  const rutaBin = rutasEjecutables.get(agente.id) || agente.comando;
  if (process.platform === 'win32' && /\.(cmd|bat)$/i.test(rutaBin)) {
    const linea = [rutaBin, ...argumentos].map(citarArgumentoCmd).join(' ');
    return {
      comando: linea,
      argumentos: [],
      shell: true,
    };
  }
  return {
    comando: rutaBin,
    argumentos,
    shell: false,
  };
}

/**
 * Detecta cuota/caída en los logs SSE del proceso y decide si hay que activar un respaldo.
 */
function detectarCuotaOCaida({ codigoSalida, logs = [] }) {
  const texto = (Array.isArray(logs) ? logs : [])
    .map((entrada) => (entrada && typeof entrada.texto === 'string' ? entrada.texto : ''))
    .join('\n');
  if (
    codigoSalida === 42 ||
    PATRON_CUOTA_FUERTE.test(texto) ||
    (codigoSalida !== 0 && PATRON_CUOTA_O_CAIDA.test(texto))
  ) {
    return texto || `Código de salida ${codigoSalida}`;
  }
  return null;
}

/**
 * Busca el siguiente agente de respaldo habilitado y disponible para el tipo de tarea.
 */
function buscarSiguienteRespaldo(config, tipoTarea, idsIntentados) {
  const ruta = config.enrutamientoPorTarea?.[tipoTarea];
  const candidatos = [];
  if (ruta?.preferido) candidatos.push(ruta.preferido);
  if (Array.isArray(ruta?.respaldos)) candidatos.push(...ruta.respaldos);
  if (!candidatos.includes('modo_portapapeles')) candidatos.push('modo_portapapeles');

  for (const idCand of candidatos) {
    if (idsIntentados.has(idCand)) continue;
    const ag = config.agentes.find((a) => a.id === idCand);
    if (!ag || !ag.habilitado) continue;
    const est = estadoAgentes.get(ag.id);
    if (!est || est.estado === 'disponible') {
      return ag;
    }
  }
  return null;
}

/**
 * Lanza la ejecución de un agente específico (CLI, api_openai o portapapeles).
 */
async function lanzarConAgente({
  config,
  agente,
  idProyecto,
  alcance = 'beat',
  idBeat = null,
  tipoTarea,
  instruccion,
  adjuntarPreview,
  autoRespaldo,
  rutaPromptAbs,
  rutaPromptRel,
  contenidoPrompt,
  snapshotPrevio,
  idsIntentados,
}) {
  idsIntentados.add(agente.id);

  // 1. Adaptador portapapeles
  if (agente.adaptador === 'portapapeles') {
    try {
      registrarEntradaHistorialIa(idProyecto, {
        alcance,
        idBeat,
        tipoTarea,
        agente: agente.id,
        instruccion,
        ok: true,
        archivosModificados: [],
        snapshotPrevio: snapshotPrevio?.nombre || snapshotPrevio?.snapshot || snapshotPrevio || null,
        resumen: 'Prompt preparado en modo portapapeles; no se ejecutó ningún agente externo.',
      });
    } catch {
      // Un fallo al escribir el historial nunca debe romper la tarea IA.
    }
    return {
      ok: true,
      modo: 'portapapeles',
      alcance,
      agenteUsado: agente.id,
      rutaPrompt: rutaPromptRel,
      contenidoPrompt,
      snapshotPrevio,
    };
  }

  // 2. Adaptador CLI
  if (agente.adaptador === 'cli') {
    const dirProyecto = path.resolve(DIR_PROYECTOS, idProyecto);
    let snap = snapshotPrevio;
    if (!snap) {
      const etiquetaSnap = alcance === 'general' ? 'pre_ia_general' : `pre_ia_${idBeat}`;
      snap = await crearSnapshot({
        proyecto: idProyecto,
        etiqueta: etiquetaSnap,
        descripcion: String(instruccion || '').slice(0, 80),
      });
    }

    const fotoAntes = fotografiarArchivosProyecto(dirProyecto);
    const rutaPreviewAbs =
      alcance === 'general'
        ? path.join(DIR_SALIDA, idProyecto, 'preview.png')
        : path.join(DIR_SALIDA, idProyecto, 'beats', `${idBeat}_preview.png`);
    const imagenDisponible =
      Boolean(adjuntarPreview) &&
      Boolean(agente.soportaImagenes) &&
      fs.existsSync(rutaPreviewAbs);

    const variables = {
      archivo_prompt: rutaPromptAbs,
      archivo_imagen: imagenDisponible ? rutaPreviewAbs : '',
      id_proyecto: idProyecto,
      id_beat: idBeat || 'general',
      ruta_beat: idBeat ? `proyectos/${idProyecto}/beats/${idBeat}.js` : `proyectos/${idProyecto}`,
    };

    const argsExpandidos = construirArgumentosCli(agente.argumentos || [], variables);
    const { comando, argumentos, shell } = prepararSpawnCli(agente, argsExpandidos);

    const estadoPrevio = estadoAgentes.get(agente.id);
    estadoAgentes.set(agente.id, {
      estado: 'ocupado',
      motivo: `Ejecutando en ${idProyecto}/${alcance === 'general' ? 'general' : idBeat}`,
      pausaHasta: null,
      ultimaVerificacion: new Date().toISOString(),
    });

    const tarea = iniciarProceso({
      idProyecto,
      tipo: `ia_${agente.id}`,
      comando,
      argumentos,
      cwd: RAIZ,
      parsearProgreso: false,
      shell,
      metadatos: {
        agenteUsado: agente.id,
        alcance,
        tipoTarea,
        idBeat,
        rutaPrompt: rutaPromptRel,
        snapshotPrevio: snap?.nombre || snap?.snapshot || null,
      },
      alFinalizar: async ({ codigoSalida, cancelada, logs }) => {
        const motivoCuota = detectarCuotaOCaida({ codigoSalida, logs });
        const fotoDespues = fotografiarArchivosProyecto(dirProyecto);
        const archivosModificados = detectarArchivosModificados(fotoAntes, fotoDespues);
        const clasificacion = clasificarArchivosModificados(archivosModificados);
        if (archivosModificados.length > 0) {
          actualizarMapaSilencioso();
        }

        if ((codigoSalida === 0 && !motivoCuota) || cancelada) {
          estadoAgentes.set(
            agente.id,
            estadoPrevio?.estado === 'disponible'
              ? estadoPrevio
              : {
                  estado: 'disponible',
                  motivo: 'Última ejecución finalizada.',
                  pausaHasta: null,
                  ultimaVerificacion: new Date().toISOString(),
                }
          );
          try {
            registrarEntradaHistorialIa(idProyecto, {
              alcance,
              idBeat,
              tipoTarea,
              agente: agente.id,
              instruccion,
              ok: true,
              archivosModificados,
              snapshotPrevio: snap?.nombre || snap?.snapshot || null,
              resumen: cancelada
                ? `Ejecución cancelada; ${archivosModificados.length} archivo(s) modificado(s).`
                : `Ejecución correcta; ${archivosModificados.length} archivo(s) modificado(s).`,
            });
          } catch {
            // Un fallo al escribir el historial nunca debe romper la tarea IA.
          }
          return {
            snapshotPrevio: snap?.nombre || snap?.snapshot || null,
            archivosModificados,
            ...clasificacion,
            agenteUsado: agente.id,
            alcance,
          };
        }

        // Fallo de ejecución: pausar por cuota/caída y evaluar auto-respaldo
        marcarEnPausaCuota(
          agente.id,
          motivoCuota
            ? `Cuota/caída detectada: ${motivoCuota.slice(0, 160)}. En pausa 10 min.`
            : `Ejecución fallida (código ${codigoSalida}). En pausa 10 min.`
        );

        let respaldoAutomatico = null;
        if (autoRespaldo) {
          const siguiente = buscarSiguienteRespaldo(config, tipoTarea, idsIntentados);
          if (siguiente) {
            try {
              respaldoAutomatico = await lanzarConAgente({
                config,
                agente: siguiente,
                idProyecto,
                alcance,
                idBeat,
                tipoTarea,
                instruccion,
                adjuntarPreview,
                autoRespaldo,
                rutaPromptAbs,
                rutaPromptRel,
                contenidoPrompt,
                snapshotPrevio: snap,
                idsIntentados,
              });
            } catch (errResp) {
              respaldoAutomatico = { ok: false, error: errResp.message };
            }
          }
        }

        try {
          registrarEntradaHistorialIa(idProyecto, {
            alcance,
            idBeat,
            tipoTarea,
            agente: agente.id,
            instruccion,
            ok: false,
            archivosModificados,
            snapshotPrevio: snap?.nombre || snap?.snapshot || null,
            resumen: `Ejecución fallida (código ${codigoSalida})${motivoCuota ? `; cuota/caída: ${motivoCuota.slice(0, 160)}` : ''}.`,
          });
        } catch {
          // Un fallo al escribir el historial nunca debe romper la tarea IA.
        }
        return {
          snapshotPrevio: snap?.nombre || snap?.snapshot || null,
          archivosModificados,
          ...clasificacion,
          agenteUsado: agente.id,
          alcance,
          respaldoAutomatico,
        };
      },
    });

    return {
      ok: true,
      modo: 'sse',
      alcance,
      idTarea: tarea.idTarea,
      agenteUsado: agente.id,
      rutaPrompt: rutaPromptRel,
      snapshotPrevio: snap?.nombre || snap?.snapshot || null,
    };
  }

  // 3. Adaptador api_openai (ejecutado vía worker Node en iniciarProceso para compartir motor SSE sin tocar archivos)
  if (agente.adaptador === 'api_openai') {
    const dirTmp = path.join(DIR_SALIDA, idProyecto, '.prompts_ia');
    fs.mkdirSync(dirTmp, { recursive: true });
    const archivoTrabajo = path.join(dirTmp, `.trabajo_openai_${Date.now()}.json`);
    fs.writeFileSync(
      archivoTrabajo,
      JSON.stringify({
        urlBase: agente.urlBase,
        modelo: agente.modelo,
        claveEnv: agente.claveEnv || 'OPENAI_API_KEY',
        rutaPromptAbs,
      }),
      'utf8'
    );

    estadoAgentes.set(agente.id, {
      estado: 'ocupado',
      motivo: `Consultando API ${agente.urlBase}`,
      pausaHasta: null,
      ultimaVerificacion: new Date().toISOString(),
    });

    const tarea = iniciarProceso({
      idProyecto,
      tipo: `ia_${agente.id}`,
      comando: process.execPath,
      argumentos: [__archivoActual, '--worker-openai', archivoTrabajo],
      cwd: RAIZ,
      parsearProgreso: false,
      metadatos: {
        agenteUsado: agente.id,
        alcance,
        tipoTarea,
        idBeat,
        rutaPrompt: rutaPromptRel,
        archivosModificados: [],
        cambioGuion: false,
        cambioVisual: false,
        cambioUtileria: false,
        snapshotPrevio: null,
      },
      alFinalizar: async ({ codigoSalida, cancelada, logs }) => {
        const motivoCuota = detectarCuotaOCaida({ codigoSalida, logs });
        try {
          fs.unlinkSync(archivoTrabajo);
        } catch {
          // Ignorar si ya fue eliminado.
        }

        if ((codigoSalida === 0 && !motivoCuota) || cancelada) {
          estadoAgentes.set(agente.id, {
            estado: 'disponible',
            motivo: 'API respondió correctamente.',
            pausaHasta: null,
            ultimaVerificacion: new Date().toISOString(),
          });
          try {
            registrarEntradaHistorialIa(idProyecto, {
              alcance,
              idBeat,
              tipoTarea,
              agente: agente.id,
              instruccion,
              ok: true,
              archivosModificados: [],
              snapshotPrevio: null,
              resumen: cancelada
                ? 'Ejecución cancelada; sin cambios de archivos.'
                : 'Ejecución correcta en API OpenAI; sin cambios de archivos.',
            });
          } catch {
            // Un fallo al escribir el historial nunca debe romper la tarea IA.
          }
          return {
            agenteUsado: agente.id,
            alcance,
            archivosModificados: [],
            cambioGuion: false,
            cambioVisual: false,
            cambioUtileria: false,
            snapshotPrevio: null,
          };
        }

        marcarEnPausaCuota(
          agente.id,
          motivoCuota
            ? `Cuota/caída detectada en API OpenAI: ${motivoCuota.slice(0, 160)}. En pausa 10 min.`
            : `Error en API OpenAI (código ${codigoSalida}). En pausa 10 min.`
        );

        let respaldoAutomatico = null;
        if (autoRespaldo) {
          const siguiente = buscarSiguienteRespaldo(config, tipoTarea, idsIntentados);
          if (siguiente) {
            respaldoAutomatico = await lanzarConAgente({
              config,
              agente: siguiente,
              idProyecto,
              alcance,
              idBeat,
              tipoTarea,
              instruccion,
              adjuntarPreview,
              autoRespaldo,
              rutaPromptAbs,
              rutaPromptRel,
              contenidoPrompt,
              snapshotPrevio,
              idsIntentados,
            });
          }
        }

        try {
          registrarEntradaHistorialIa(idProyecto, {
            alcance,
            idBeat,
            tipoTarea,
            agente: agente.id,
            instruccion,
            ok: false,
            archivosModificados: [],
            snapshotPrevio: null,
            resumen: `Ejecución fallida en API OpenAI (código ${codigoSalida})${motivoCuota ? `; cuota/caída: ${motivoCuota.slice(0, 160)}` : ''}.`,
          });
        } catch {
          // Un fallo al escribir el historial nunca debe romper la tarea IA.
        }
        return {
          agenteUsado: agente.id,
          alcance,
          archivosModificados: [],
          cambioGuion: false,
          cambioVisual: false,
          cambioUtileria: false,
          snapshotPrevio: null,
          respaldoAutomatico,
        };
      },
    });

    return {
      ok: true,
      modo: 'sse',
      alcance,
      idTarea: tarea.idTarea,
      agenteUsado: agente.id,
      rutaPrompt: rutaPromptRel,
      snapshotPrevio: null,
    };
  }

  throw crearErrorHttp(`Adaptador no soportado: "${agente.adaptador}".`, 400);
}

/**
 * Punto de entrada unificado para ejecutar agentes IA con alcance "beat" o "general".
 */
export async function ejecutarAgenteEnProyecto({
  idProyecto,
  alcance = 'beat',
  idBeat = null,
  tipoTarea = null,
  idAgente = null,
  instruccion = '',
  incluirApi = false,
  adjuntarPreview = false,
  archivosUtileria = [],
  ultimoErrorIframe = null,
  autoRespaldo = true,
}) {
  const alcanceNorm = alcance === 'general' ? 'general' : 'beat';
  if (alcanceNorm === 'beat' && !idBeat) {
    throw crearErrorHttp('Se requiere "idBeat" cuando el alcance es "beat".', 400);
  }

  const tipoFinal =
    tipoTarea || (alcanceNorm === 'general' ? 'editar_guion_general' : 'editar_beat_3d');

  const config = leerConfiguracionAgentes();
  await obtenerAgentesEnriquecidos();

  let agente = idAgente ? config.agentes.find((a) => a.id === idAgente) : null;
  if (!agente) {
    const idsIntentados = new Set();
    agente = buscarSiguienteRespaldo(config, tipoFinal, idsIntentados);
  }
  if (!agente) {
    throw crearErrorHttp('No se encontró ningún agente disponible.', 400);
  }

  const est = estadoAgentes.get(agente.id);
  const idsIntentados = new Set();
  if (
    autoRespaldo &&
    est &&
    (est.estado === 'en_pausa_cuota' || est.estado === 'no_encontrado' || est.estado === 'deshabilitado')
  ) {
    idsIntentados.add(agente.id);
    const respaldo = buscarSiguienteRespaldo(config, tipoFinal, idsIntentados);
    if (respaldo) {
      agente = respaldo;
    }
  }

  const { rutaPromptAbs, rutaPromptRel, contenidoPrompt } =
    alcanceNorm === 'general'
      ? await prepararPromptGeneral({
          idProyecto,
          tipoTarea: tipoFinal,
          instruccion,
          incluirApi,
          archivosUtileria,
          ultimoErrorIframe,
        })
      : await prepararPromptBeat({
          idProyecto,
          idBeat,
          tipoTarea: tipoFinal,
          instruccion,
          incluirApi,
          archivosUtileria,
          ultimoErrorIframe,
        });

  return lanzarConAgente({
    config,
    agente,
    idProyecto,
    alcance: alcanceNorm,
    idBeat,
    tipoTarea: tipoFinal,
    instruccion,
    adjuntarPreview,
    autoRespaldo: Boolean(autoRespaldo),
    rutaPromptAbs,
    rutaPromptRel,
    contenidoPrompt,
    snapshotPrevio: null,
    idsIntentados,
  });
}

/**
 * Compatibilidad directa para llamadas centradas en un beat.
 */
export function ejecutarAgenteEnBeat(opciones) {
  return ejecutarAgenteEnProyecto({ ...opciones, alcance: 'beat' });
}

/**
 * Manejador HTTP para registrar en `interfaz/servidor.mjs` vía `registrarRutasAgentes`.
 */
export async function manejarRutasAgentes(req, res, { segmentos, enviarJson, leerCuerpoJson }) {
  const metodo = req.method || 'GET';

  // GET /api/agentes
  if (metodo === 'GET' && segmentos.length === 2 && segmentos[1] === 'agentes') {
    const datos = await obtenerAgentesEnriquecidos();
    enviarJson(res, 200, datos);
    return true;
  }

  // PUT /api/agentes
  if (metodo === 'PUT' && segmentos.length === 2 && segmentos[1] === 'agentes') {
    const cuerpo = await leerCuerpoJson(req, { obligatorio: true });
    guardarConfiguracionAgentes(cuerpo);
    await verificarAgentes({ limpiarPausas: false });
    const datos = await obtenerAgentesEnriquecidos();
    enviarJson(res, 200, { ok: true, ...datos });
    return true;
  }

  // POST /api/agentes/verificar
  if (
    metodo === 'POST' &&
    segmentos.length === 3 &&
    segmentos[1] === 'agentes' &&
    segmentos[2] === 'verificar'
  ) {
    const cuerpo = await leerCuerpoJson(req);
    await verificarAgentes({ limpiarPausas: Boolean(cuerpo.limpiarPausas) });
    const datos = await obtenerAgentesEnriquecidos();
    enviarJson(res, 200, { ok: true, ...datos });
    return true;
  }

  // POST /api/proyectos/:id/ejecutar-ia (soporta alcance "beat" y "general")
  if (
    metodo === 'POST' &&
    segmentos.length === 4 &&
    segmentos[1] === 'proyectos' &&
    segmentos[3] === 'ejecutar-ia'
  ) {
    const idProyecto = segmentos[2];
    const cuerpo = await leerCuerpoJson(req);
    const resultado = await ejecutarAgenteEnProyecto({
      idProyecto,
      alcance: cuerpo.alcance || (cuerpo.idBeat ? 'beat' : 'general'),
      idBeat: cuerpo.idBeat || null,
      tipoTarea: cuerpo.tipoTarea,
      idAgente: cuerpo.idAgente,
      instruccion: cuerpo.instruccion,
      incluirApi: cuerpo.incluirApi,
      adjuntarPreview: cuerpo.adjuntarPreview,
      archivosUtileria: cuerpo.archivosUtileria,
      ultimoErrorIframe: cuerpo.ultimoErrorIframe,
      autoRespaldo: cuerpo.autoRespaldo !== false,
    });
    enviarJson(res, resultado.modo === 'sse' ? 202 : 200, resultado);
    return true;
  }

  // POST /api/proyectos/:id/beats/:idBeat/ejecutar-ia (retrocompatibilidad)
  if (
    metodo === 'POST' &&
    segmentos.length === 6 &&
    segmentos[1] === 'proyectos' &&
    segmentos[3] === 'beats' &&
    segmentos[5] === 'ejecutar-ia'
  ) {
    const idProyecto = segmentos[2];
    const idBeat = segmentos[4];
    const cuerpo = await leerCuerpoJson(req);
    const resultado = await ejecutarAgenteEnBeat({
      idProyecto,
      idBeat,
      tipoTarea: cuerpo.tipoTarea,
      idAgente: cuerpo.idAgente,
      instruccion: cuerpo.instruccion,
      incluirApi: cuerpo.incluirApi,
      adjuntarPreview: cuerpo.adjuntarPreview,
      archivosUtileria: cuerpo.archivosUtileria,
      ultimoErrorIframe: cuerpo.ultimoErrorIframe,
      autoRespaldo: cuerpo.autoRespaldo !== false,
    });
    enviarJson(res, resultado.modo === 'sse' ? 202 : 200, resultado);
    return true;
  }

  // GET /api/proyectos/:id/historial-ia
  if (
    metodo === 'GET' &&
    segmentos.length === 4 &&
    segmentos[1] === 'proyectos' &&
    segmentos[3] === 'historial-ia'
  ) {
    const idProyecto = segmentos[2];
    enviarJson(res, 200, { ok: true, proyecto: idProyecto, historial: leerHistorialIa(idProyecto) });
    return true;
  }

  // DELETE /api/proyectos/:id/historial-ia
  if (
    metodo === 'DELETE' &&
    segmentos.length === 4 &&
    segmentos[1] === 'proyectos' &&
    segmentos[3] === 'historial-ia'
  ) {
    const idProyecto = segmentos[2];
    limpiarHistorialIa(idProyecto);
    enviarJson(res, 200, { ok: true, proyecto: idProyecto, historial: [] });
    return true;
  }

  return false;
}

// Modo worker interno para adaptador api_openai (invocado vía iniciarProceso)
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__archivoActual) &&
  process.argv[2] === '--worker-openai' &&
  process.argv[3]
) {
  (async () => {
    try {
      const cfg = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
      const prompt = fs.readFileSync(cfg.rutaPromptAbs, 'utf8');
      const urlBase = String(cfg.urlBase || '').replace(/\/+$/, '');
      const cabeceras = { 'Content-Type': 'application/json' };
      if (cfg.claveEnv && process.env[cfg.claveEnv]) {
        cabeceras.Authorization = `Bearer ${process.env[cfg.claveEnv]}`;
      }

      const resp = await fetch(`${urlBase}/chat/completions`, {
        method: 'POST',
        headers: cabeceras,
        body: JSON.stringify({
          model: cfg.modelo || 'default',
          messages: [
            {
              role: 'system',
              content:
                'Eres un asistente técnico experto en VIDEOCODE (Three.js determinista en español). Propón cambios claros y acotados sin romper window.irAFrame.',
            },
            { role: 'user', content: prompt },
          ],
        }),
        signal: AbortSignal.timeout(120000),
      });

      const texto = await resp.text();
      if (!resp.ok) {
        const msg = `HTTP ${resp.status}: ${texto.slice(0, 400)}`;
        console.error(msg);
        process.exit(PATRON_CUOTA_O_CAIDA.test(msg) ? 42 : 1);
      }

      const datos = JSON.parse(texto);
      const respuestaTexto =
        datos?.choices?.[0]?.message?.content || JSON.stringify(datos, null, 2);
      console.log(respuestaTexto);
      process.exit(0);
    } catch (err) {
      console.error(`Error en worker api_openai: ${err.message}`);
      process.exit(1);
    }
  })();
}
