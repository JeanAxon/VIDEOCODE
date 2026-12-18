// Ejecutor de tareas pesadas y retransmisor SSE para la interfaz local de VIDEOCODE.
// Garantiza como máximo 1 tarea pesada activa simultánea y soporta reutilización
// tanto para scripts del pipeline como para procesos de agentes IA.

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_PROYECTO = path.resolve(__dirname, '..');

const PREFIJO_PROGRESO = '@@PROGRESO@@ ';
const MAX_LOGS_POR_TAREA = 200;
const MAX_TAREAS_HISTORIAL = 50;
const TIEMPO_GRACIA_KILL_MS = 3000;
const INTERVALO_LATIDO_SSE_MS = 15000;

/** Registro en memoria de tareas por ID. */
const tareas = new Map();

/** Identificador de la tarea pesada actualmente en ejecución (o null). */
let idTareaActiva = null;

/**
 * Crea un error con código HTTP adjunto para respuestas REST limpias.
 */
function crearErrorHttp(mensaje, codigoHttp = 500, extras = {}) {
  const error = new Error(mensaje);
  error.codigoHttp = codigoHttp;
  Object.assign(error, extras);
  return error;
}

/**
 * Formatea un evento SSE estándar.
 */
function formatearEventoSSE(evento, datos) {
  return `event: ${evento}\ndata: ${JSON.stringify(datos)}\n\n`;
}

/**
 * Envía un evento SSE a todos los clientes suscritos a una tarea.
 */
function emitirATodosLosClientes(tarea, evento, datos) {
  if (tarea.clientesSSE.size === 0) return;
  const trama = formatearEventoSSE(evento, datos);
  for (const res of tarea.clientesSSE) {
    if (res.writableEnded || res.destroyed) {
      tarea.clientesSSE.delete(res);
      continue;
    }
    try {
      res.write(trama);
    } catch {
      tarea.clientesSSE.delete(res);
    }
  }
}

/**
 * Registra una línea de log en el búfer circular (máximo 200) y la emite por SSE.
 */
function registrarLog(tarea, origen, texto) {
  const entrada = {
    origen,
    texto,
    marcaTiempo: Date.now(),
  };
  tarea.logs.push(entrada);
  if (tarea.logs.length > MAX_LOGS_POR_TAREA) {
    tarea.logs.shift();
  }
  emitirATodosLosClientes(tarea, 'log', entrada);
}

/**
 * Recorta el historial de tareas finalizadas para evitar crecimiento indefinido.
 */
function limpiarHistorialSiExcede() {
  if (tareas.size <= MAX_TAREAS_HISTORIAL) return;
  for (const [id, tarea] of tareas) {
    if (tareas.size <= MAX_TAREAS_HISTORIAL) break;
    if (id !== idTareaActiva && tarea.eventoFin !== null) {
      tareas.delete(id);
    }
  }
}

/**
 * Inicia un proceso hijo gestionado con streaming SSE de logs, progreso y cierre.
 * Función genérica reutilizable por el pipeline y por agentes IA.
 *
 * @param {object} opciones
 * @param {string} opciones.idProyecto
 * @param {string} opciones.tipo
 * @param {string} opciones.comando
 * @param {string[]} [opciones.argumentos]
 * @param {string} [opciones.cwd]
 * @param {boolean} [opciones.parsearProgreso]
 * @param {boolean} [opciones.shell] Ejecuta `comando` como línea literal (necesario para .cmd/.bat en Windows).
 * @param {Function|null} [opciones.alFinalizar]
 * @param {object} [opciones.metadatos]
 */
export function iniciarProceso({
  idProyecto,
  tipo,
  comando,
  argumentos = [],
  cwd = RAIZ_PROYECTO,
  parsearProgreso = false,
  shell = false,
  alFinalizar = null,
  metadatos = {},
}) {
  if (idTareaActiva !== null) {
    const activa = tareas.get(idTareaActiva);
    throw crearErrorHttp(
      `Ya existe una tarea activa (${activa?.tipo ?? 'desconocida'} en ${activa?.idProyecto ?? 'desconocido'}). Espera a que termine o cancélala antes de iniciar otra.`,
      409,
      {
        codigo: 'TAREA_ACTIVA_EN_CURSO',
        idTareaActiva,
        tipoActivo: activa?.tipo ?? null,
        proyectoActivo: activa?.idProyecto ?? null,
      }
    );
  }

  if (!comando || typeof comando !== 'string') {
    throw crearErrorHttp('Se requiere un comando válido para iniciar el proceso.', 400);
  }

  const idTarea = crypto.randomUUID();
  const inicioMs = Date.now();

  // `stdin` en 'ignore' es obligatorio: `opencode run` nunca termina si hereda un pipe abierto.
  const proceso = spawn(comando, argumentos, {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    env: { ...process.env },
    shell: Boolean(shell),
  });

  const tarea = {
    idTarea,
    idProyecto,
    tipo,
    estado: 'en_ejecucion',
    inicioMs,
    cancelada: false,
    proceso,
    ultimoProgreso: null,
    logs: [],
    eventoFin: null,
    metadatos: { ...metadatos },
    clientesSSE: new Set(),
    temporizadorKill: null,
    finalizada: false,
  };

  tareas.set(idTarea, tarea);
  idTareaActiva = idTarea;
  limpiarHistorialSiExcede();

  const lectorStdout = readline.createInterface({
    input: proceso.stdout,
    crlfDelay: Infinity,
  });

  lectorStdout.on('line', (linea) => {
    if (parsearProgreso && linea.startsWith(PREFIJO_PROGRESO)) {
      const cargaCruda = linea.slice(PREFIJO_PROGRESO.length).trim();
      try {
        const datosProgreso = JSON.parse(cargaCruda);
        tarea.ultimoProgreso = datosProgreso;
        emitirATodosLosClientes(tarea, 'progreso', datosProgreso);
        return;
      } catch {
        // Si la línea no es JSON válido, se degrada a log normal de stdout.
      }
    }
    registrarLog(tarea, 'stdout', linea);
  });

  const lectorStderr = readline.createInterface({
    input: proceso.stderr,
    crlfDelay: Infinity,
  });

  lectorStderr.on('line', (linea) => {
    registrarLog(tarea, 'stderr', linea);
  });

  const concluirTarea = async (codigoSalida, errorLanzamiento = null) => {
    if (tarea.finalizada) return;
    tarea.finalizada = true;

    if (tarea.temporizadorKill) {
      clearTimeout(tarea.temporizadorKill);
      tarea.temporizadorKill = null;
    }

    lectorStdout.close();
    lectorStderr.close();

    if (errorLanzamiento) {
      registrarLog(tarea, 'stderr', `Error al ejecutar proceso: ${errorLanzamiento.message}`);
    }

    const duracionMs = Date.now() - tarea.inicioMs;
    if (idTareaActiva === idTarea) {
      idTareaActiva = null;
    }

    if (tarea.cancelada) {
      tarea.estado = 'cancelada';
    } else if (codigoSalida === 0 && !errorLanzamiento) {
      tarea.estado = 'completada';
    } else {
      tarea.estado = 'error';
    }

    let metadatosFinales = { ...tarea.metadatos };
    if (typeof alFinalizar === 'function') {
      try {
        const extra = await alFinalizar({
          idTarea,
          idProyecto,
          tipo,
          codigoSalida,
          cancelada: tarea.cancelada,
          duracionMs,
          metadatos: metadatosFinales,
          // Copia plana para que los agentes IA puedan detectar cuota/caída en stderr.
          logs: tarea.logs.map((entrada) => ({ ...entrada })),
        });
        if (extra && typeof extra === 'object') {
          metadatosFinales = { ...metadatosFinales, ...extra };
        }
      } catch (errCallback) {
        registrarLog(tarea, 'stderr', `Error en alFinalizar: ${errCallback.message}`);
      }
    }

    const eventoFin = {
      codigoSalida,
      cancelada: tarea.cancelada,
      duracionMs,
      metadatos: metadatosFinales,
    };
    tarea.eventoFin = eventoFin;

    emitirATodosLosClientes(tarea, 'fin', eventoFin);
    for (const res of Array.from(tarea.clientesSSE)) {
      try {
        if (!res.writableEnded && !res.destroyed) {
          res.end();
        }
      } catch {
        // Ignorar errores de cierre en sockets ya desconectados.
      }
      tarea.clientesSSE.delete(res);
    }
  };

  proceso.on('error', (err) => {
    concluirTarea(-1, err);
  });

  proceso.on('close', (codigoSalida) => {
    concluirTarea(codigoSalida ?? -1, null);
  });

  return {
    idTarea,
    idProyecto,
    tipo,
    estado: tarea.estado,
    inicioMs,
  };
}

/**
 * Inicia una tarea estándar del pipeline de VIDEOCODE.
 * Tipos soportados: generar_audio, render_preview, auditoria_qa, render_video.
 */
export function iniciarTareaPipeline({ idProyecto, tipo, forzar = false, beat = null }) {
  if (!idProyecto || typeof idProyecto !== 'string') {
    throw crearErrorHttp('Se requiere un idProyecto válido.', 400);
  }

  let scriptRelativo = null;
  const argumentos = [];

  switch (tipo) {
    case 'generar_audio':
      scriptRelativo = 'scripts/generar_audio.mjs';
      argumentos.push(scriptRelativo, `--proyecto=${idProyecto}`, '--json-progreso');
      if (forzar === true) {
        argumentos.push('--forzar');
      }
      break;

    case 'render_preview':
      scriptRelativo = 'scripts/render_preview.mjs';
      argumentos.push(scriptRelativo, `--proyecto=${idProyecto}`, '--json-progreso');
      if (beat) {
        argumentos.push(`--beat=${beat}`);
      }
      break;

    case 'auditoria_qa':
      scriptRelativo = 'scripts/auditoria_qa.mjs';
      argumentos.push(scriptRelativo, `--proyecto=${idProyecto}`, '--json-progreso');
      break;

    case 'render_video':
      scriptRelativo = 'scripts/render_video.mjs';
      argumentos.push(scriptRelativo, `--proyecto=${idProyecto}`, '--json-progreso');
      if (beat) {
        argumentos.push(`--beat=${beat}`);
      }
      break;

    default:
      throw crearErrorHttp(
        `Tipo de tarea no soportado: "${tipo}". Válidos: generar_audio, render_preview, auditoria_qa, render_video.`,
        400
      );
  }

  return iniciarProceso({
    idProyecto,
    tipo,
    comando: process.execPath,
    argumentos,
    cwd: RAIZ_PROYECTO,
    parsearProgreso: true,
    metadatos: {
      idProyecto,
      tipo,
      script: scriptRelativo,
      forzar: Boolean(forzar),
      beat: beat || null,
    },
  });
}

/**
 * Suscribe una respuesta HTTP a los eventos SSE de una tarea existente.
 * Reenvía de inmediato los logs almacenados (hasta 200) y el último progreso.
 */
export function suscribirSSE(idTarea, req, res) {
  const tarea = tareas.get(idTarea);
  if (!tarea) {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: `Tarea no encontrada: ${idTarea}` }));
    return false;
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  // Reenviar historial reciente para clientes que se conectan tarde.
  for (const entradaLog of tarea.logs) {
    res.write(formatearEventoSSE('log', entradaLog));
  }
  if (tarea.ultimoProgreso !== null) {
    res.write(formatearEventoSSE('progreso', tarea.ultimoProgreso));
  }

  // Si la tarea ya concluyó, emitir el evento fin y cerrar el stream.
  if (tarea.eventoFin !== null) {
    res.write(formatearEventoSSE('fin', tarea.eventoFin));
    res.end();
    return true;
  }

  tarea.clientesSSE.add(res);

  const latido = setInterval(() => {
    if (res.writableEnded || res.destroyed) {
      clearInterval(latido);
      tarea.clientesSSE.delete(res);
      return;
    }
    try {
      res.write(': latido\n\n');
    } catch {
      clearInterval(latido);
      tarea.clientesSSE.delete(res);
    }
  }, INTERVALO_LATIDO_SSE_MS);
  latido.unref();

  const limpiar = () => {
    clearInterval(latido);
    tarea.clientesSSE.delete(res);
  };

  req.on('close', limpiar);
  res.on('close', limpiar);
  return true;
}

/**
 * Cancela una tarea activa enviando SIGTERM y escalando a SIGKILL a los 3 segundos.
 */
export function cancelarTarea(idTarea) {
  const tarea = tareas.get(idTarea);
  if (!tarea) {
    throw crearErrorHttp(`Tarea no encontrada: ${idTarea}`, 404);
  }

  if (tarea.finalizada || tarea.eventoFin !== null) {
    return {
      ok: true,
      idTarea,
      estado: tarea.estado,
      yaFinalizada: true,
    };
  }

  tarea.cancelada = true;
  registrarLog(tarea, 'stderr', 'Solicitud de cancelación recibida. Enviando SIGTERM...');

  try {
    tarea.proceso.kill('SIGTERM');
  } catch {
    // El proceso pudo haber cerrado justo antes de la señal.
  }

  if (!tarea.temporizadorKill) {
    tarea.temporizadorKill = setTimeout(() => {
      if (!tarea.finalizada) {
        registrarLog(
          tarea,
          'stderr',
          'El proceso no cerró tras 3 segundos; enviando SIGKILL.'
        );
        try {
          tarea.proceso.kill('SIGKILL');
        } catch {
          // Ignorar si el proceso ya finalizó.
        }
      }
    }, TIEMPO_GRACIA_KILL_MS);
    tarea.temporizadorKill.unref();
  }

  return {
    ok: true,
    idTarea,
    estado: 'cancelando',
    cancelada: true,
  };
}

/**
 * Devuelve un resumen público de la tarea activa actual (si existe).
 */
export function obtenerTareaActiva() {
  if (idTareaActiva === null) return null;
  const tarea = tareas.get(idTareaActiva);
  if (!tarea) return null;
  return {
    idTarea: tarea.idTarea,
    idProyecto: tarea.idProyecto,
    tipo: tarea.tipo,
    estado: tarea.estado,
    inicioMs: tarea.inicioMs,
    ultimoProgreso: tarea.ultimoProgreso,
  };
}
