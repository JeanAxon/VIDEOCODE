#!/usr/bin/env node
/**
 * motor_calificador.mjs
 * ---------------------
 * Motor calificador. Convierte reglas QA en CALIFICACIONES, no en puertas bloqueantes.
 * Un guion no se rechaza por estilo; se puntúa. Se retroalimenta con datos de rendimiento
 * (CSVs en `C:\Users\Jean\Desktop\VIDEOCODE\Reportes de rendimiento`, p. ej. Facebook Reels).
 *
 * No bloquea nada. Las puertas duras siguen viviendo en `auditoria_qa.mjs` (es_puerta=true).
 * Salida: salida/<proyecto>/calificaciones.json + salida/_calificador/retroalimentacion.json
 *
 * Uso:
 *   node scripts/motor_calificador.mjs --proyecto=<id> [--reportes="C:\...\Reportes de rendimiento"]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');

/** Reglas que son SOLO calificaciones (es_puerta=false), nunca fallo/alerta bloqueante. */
export const REGLAS_CALIFICACION = new Set([
  'duracion_total',
  'palabras_totales',
  'palabras_por_frase',
  'ritmo_wpm',
  'audio_wpm',
  'pausa_media',
  'pausa',
  'beat_pausa_excesiva',
  'beat_duracion_extrema',
  'duracion_gancho',
  'conectores_giro',
  'cierre_ritual',
  'formula_curva_sfx_crescendo',
  'formula_estructura_gancho',
  'formula_retencion_sin_jerga_inicio',
  'formula_retencion_reenganches_arco',
  'formula_engagement_disparador_comentarios',
  'formula_engagement_cierre_compartible',
]);

const PREFIJOS_CALIFICACION = ['formula_', 'calificacion_'];

export function esCalificacion(idRegla) {
  const id = String(idRegla || '');
  if (REGLAS_CALIFICACION.has(id)) return true;
  if (id === 'formula' || id.toLowerCase().includes('fórmula')) return true;
  return PREFIJOS_CALIFICACION.some((p) => id.startsWith(p));
}

/** Convierte una regla a número 0..100. `aprobado`=100, `alerta`=55, `fallo`=0, `calificada`=calificacion. */
export function calificarRegla(regla) {
  if (!regla || typeof regla !== 'object') return 100;
  if (Number.isFinite(Number(regla.calificacion))) {
    return clamp(Number(regla.calificacion), 0, 100);
  }
  const estado = String(regla.estado || 'aprobado').toLowerCase();
  if (estado === 'fallo') return 0;
  if (estado === 'alerta') return 55;
  if (estado === 'calificada') return 55;
  return 100;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/** Califica una lista de reglas. `pesos` = { id_regla: number } opcional (retrofeed). */
export function motorCalificador(reglas, pesos = {}) {
  const lista = Array.isArray(reglas) ? reglas : [];
  const porRegla = lista.map((r) => {
    const id = String(r?.id_regla || r?.id || '');
    const esOmitida = String(r?.estado || '').toLowerCase() === 'omitida';
    const calificacion = esOmitida ? null : calificarRegla(r);
    const peso = esOmitida ? 0 : (Number.isFinite(Number(pesos[id])) ? Number(pesos[id]) : 1);
    return {
      id_regla: id,
      calificacion,
      peso,
      es_calificacion: !esOmitida && (esCalificacion(id) || r?.es_puerta === false),
      es_puerta: !esOmitida && r?.es_puerta === true,
      estado_original: r?.estado ?? null,
    };
  });

  const totalPeso = porRegla.reduce((a, r) => a + r.peso, 0);
  const global = totalPeso > 0
    ? Number((porRegla.reduce((a, r) => a + (Number(r.calificacion) || 0) * r.peso, 0) / totalPeso).toFixed(2))
    : 100;

  const puertas = porRegla.filter((r) => r.es_puerta);
  const puertasOk = puertas.filter((r) => r.calificacion >= 100).length;

  return {
    version: 'calificador/1',
    global,
    puertas_aprobadas: puertasOk,
    puertas_totales: puertas.length,
    reglas_calificacion: porRegla.filter((r) => r.es_calificacion).length,
    por_regla: porRegla,
  };
}

// ---- CSV robusto (comillas, comas y saltos de línea dentro de campos) ----
export function parseCsv(texto) {
  const filas = [];
  let campo = '';
  let fila = [];
  let enComillas = false;
  const s = String(texto || '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (enComillas) {
      if (c === '"') {
        if (s[i + 1] === '"') { campo += '"'; i++; }
        else enComillas = false;
      } else campo += c;
    } else if (c === '"') enComillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n') { fila.push(campo); filas.push(fila); fila = []; campo = ''; }
    else if (c === '\r') { /* ignorar */ }
    else campo += c;
  }
  if (campo.length > 0 || fila.length > 0) { fila.push(campo); filas.push(fila); }
  if (filas.length === 0) return [];
  const cabecera = filas[0].map((h) => normalizarCabecera(h));
  return filas.slice(1).filter((f) => f.some((x) => x.trim() !== '')).map((f) => {
    const obj = {};
    cabecera.forEach((h, idx) => { obj[h] = (f[idx] ?? '').trim(); });
    return obj;
  });
}

function normalizarCabecera(h) {
  return String(h || '')
    .normalize('NFD').replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace(/[,%]/g, '').replace(/x$/i, ''));
  return Number.isFinite(n) ? n : null;
}

function buscar(obj, ...claves) {
  for (const k of claves) {
    const key = normalizarCabecera(k);
    if (obj[key] !== undefined && obj[key] !== '') return obj[key];
  }
  return null;
}

function normalizarClaveTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Detecta si un CSV corresponde a un desglose diario (no a un resumen por publicación). */
export function esArchivoDesgloseDiario(nombreArchivo) {
  const n = normalizarClaveTexto(nombreArchivo);
  return /desglose[\s_-]*diario|daily[\s_-]*breakdown/.test(n);
}

/** Determina si una fila CSV corresponde a un resumen de video (excluye desglose diario y fotos). */
export function esFilaResumenVideo(fila, nombreArchivo = '') {
  if (!fila || typeof fila !== 'object') return false;
  if (nombreArchivo && esArchivoDesgloseDiario(nombreArchivo)) return false;

  const tieneMetricasResumen =
    'visualizaciones' in fila ||
    'segundos_en_promedio_reproducidos' in fila ||
    'views' in fila ||
    'average_seconds_played' in fila;
  if (!tieneMetricasResumen) return false;

  const fecha = normalizarClaveTexto(buscar(fila, 'fecha', 'date'));
  if (fecha && fecha !== 'total') {
    // Si trae una fecha concreta (p. ej. MM/DD/YYYY o YYYY-MM-DD) sin vistas ni segundos promedio, es desglose diario.
    const vistas = num(buscar(fila, 'visualizaciones', 'views'));
    const segProm = num(buscar(fila, 'segundos_en_promedio_reproducidos', 'average_seconds_played'));
    if (vistas === null && segProm === null) return false;
  }

  const tipo = normalizarClaveTexto(buscar(fila, 'tipo_de_publicacion', 'post_type'));
  if (tipo && (tipo === 'foto' || tipo === 'photo' || tipo === 'imagen' || tipo === 'image')) return false;

  const dur = num(buscar(fila, 'duracion_segundos', 'duracion', 'duration_seconds'));
  if (!dur || dur <= 0) return false;

  return true;
}

/**
 * Lee solo filas de resumen de video desde `Reportes de rendimiento/*.csv`,
 * ignorando desgloses diarios/fotos y deduplicando exportaciones solapadas.
 */
export function leerFilasResumenReportes(dirReportes) {
  const dir = dirReportes || path.join(RAIZ, 'Reportes de rendimiento');
  if (!fs.existsSync(dir)) return [];
  const archivos = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.csv'));
  const unicas = new Map();
  for (const a of archivos) {
    if (esArchivoDesgloseDiario(a)) continue;
    try {
      const txt = fs.readFileSync(path.join(dir, a), 'utf8');
      for (const r of parseCsv(txt)) {
        if (!esFilaResumenVideo(r, a)) continue;
        const idPub = String(buscar(r, 'identificador_de_la_publicacion', 'post_id') || '').trim();
        const titulo = normalizarClaveTexto(buscar(r, 'titulo', 'title'));
        const dur = num(buscar(r, 'duracion_segundos', 'duracion', 'duration_seconds')) ?? 0;
        const clave = idPub || `${titulo}|${Math.round(dur)}`;
        const vistas = num(buscar(r, 'visualizaciones', 'views')) ?? 0;
        const impresiones = num(buscar(r, 'impresiones', 'impressions')) ?? 0;
        const previa = unicas.get(clave);
        const vistasPrev = previa ? (num(buscar(previa, 'visualizaciones', 'views')) ?? 0) : -1;
        const impPrev = previa ? (num(buscar(previa, 'impresiones', 'impressions')) ?? 0) : -1;
        if (!previa || vistas > vistasPrev || (vistas === vistasPrev && impresiones > impPrev)) {
          unicas.set(clave, { _archivo: a, ...r });
        }
      }
    } catch { /* archivo ilegible: ignorar, no romper */ }
  }
  return [...unicas.values()];
}

/** Lee CSVs de `Reportes de rendimiento`, calcula rendimiento real. No inventa correlaciones por regla. */
export function construirRetroalimentacion(dirReportes) {
  const dir = dirReportes || path.join(RAIZ, 'Reportes de rendimiento');
  const registros = leerFilasResumenReportes(dir);

  const n = registros.length;
  let sumaRetencion = 0, nRet = 0, sumaEngagement = 0, nEng = 0, sumaSeg = 0, nSeg = 0;
  for (const r of registros) {
    const dur = num(buscar(r, 'duracion_segundos', 'duracion', 'duration_seconds'));
    const segProm = num(buscar(r, 'segundos_en_promedio_reproducidos', 'average_seconds_played'));
    const impresiones = num(buscar(r, 'impresiones', 'impressions'));
    const interacciones = num(buscar(r, 'interacciones', 'interactions'));
    const reacciones = num(buscar(r, 'reacciones', 'reactions')) ?? 0;
    const comentarios = num(buscar(r, 'comentarios', 'comments')) ?? 0;
    const guardados = num(buscar(r, 'veces_que_se_guardo', 'saves')) ?? 0;
    const compartidos = num(buscar(r, 'veces_que_se_compartio', 'shares')) ?? 0;
    if (dur && dur > 0 && segProm !== null) { sumaRetencion += segProm / dur; nRet++; }
    if (impresiones && impresiones > 0) {
      // `interacciones` en Facebook ya agrupa reacciones/comentarios/compartidos/guardados; no doble-contar.
      const totalInteracciones = interacciones !== null
        ? interacciones
        : (reacciones + comentarios + guardados + compartidos);
      sumaEngagement += totalInteracciones / impresiones;
      nEng++;
    }
    if (segProm !== null) { sumaSeg += segProm; nSeg++; }
  }

  const estadisticas = {
    registros: n,
    retencion_media: nRet ? Number((sumaRetencion / nRet).toFixed(4)) : null,
    engagement_media: nEng ? Number((sumaEngagement / nEng).toFixed(4)) : null,
    segundos_reproducidos_media: nSeg ? Number((sumaSeg / nSeg).toFixed(2)) : null,
  };

  // Retrofeed: pesos por regla. Por defecto 1. Acepta override manual `pesos.json`.
  // Si en el futuro el dataset trae columnas por regla QA, se mapean aquí.
  let pesos = {};
  const rutaPesosManual = path.join(dir, 'pesos.json');
  if (fs.existsSync(rutaPesosManual)) {
    try { pesos = JSON.parse(fs.readFileSync(rutaPesosManual, 'utf8')) || {}; } catch { pesos = {}; }
  }
  const rutaPesosReglas = path.join(RAIZ, 'reglas', 'pesos_calificador.json');
  if (fs.existsSync(rutaPesosReglas)) {
    try { pesos = { ...pesos, ...(JSON.parse(fs.readFileSync(rutaPesosReglas, 'utf8')) || {}) }; } catch { /* noop */ }
  }

  return {
    version: 'retroalimentacion/1',
    dir,
    estadisticas,
    pesos,
    nota: 'Sin correlación por regla en datos crudos; pesos=1 salvo override. `pesos.json` o `reglas/pesos_calificador.json`.',
  };
}

export function escribirCalificaciones({ proyecto, reglas, dirSalida, pesos = {}, retroalimentacion = null }) {
  const cal = motorCalificador(reglas, pesos);
  const dir = dirSalida || path.join(RAIZ, 'salida', proyecto);
  fs.mkdirSync(dir, { recursive: true });
  const salida = { ...cal, proyecto, retroalimentacion, generadoEn: new Date().toISOString() };
  const ruta = path.join(dir, 'calificaciones.json');
  fs.writeFileSync(ruta, JSON.stringify(salida, null, 2), 'utf8');
  return { ruta, calificaciones: salida };
}

function leerJson(ruta) {
  try { return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^﻿/, '')); } catch { return null; }
}

function arg(flag, def = null) {
  const m = process.argv.find((a) => a.startsWith(`--${flag}=`));
  return m ? m.slice(flag.length + 3) : def;
}

const ES_MAIN = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (ES_MAIN) {
  const proyecto = arg('proyecto');
  const dirReportes = arg('reportes', path.join(RAIZ, 'Reportes de rendimiento'));
  const retro = construirRetroalimentacion(dirReportes);

  const dirRetro = path.join(RAIZ, 'salida', '_calificador');
  fs.mkdirSync(dirRetro, { recursive: true });
  fs.writeFileSync(path.join(dirRetro, 'retroalimentacion.json'), JSON.stringify(retro, null, 2), 'utf8');

  if (proyecto) {
    const dirSalida = path.join(RAIZ, 'salida', proyecto);
    const qaC1 = leerJson(path.join(dirSalida, 'qa_guion_audio.json'));
    const qaFull = leerJson(path.join(dirSalida, 'qa_resultados.json'));
    const reglas = (qaC1?.reglas || qaFull?.reglas || []);
    const { ruta, calificaciones } = escribirCalificaciones({
      proyecto, reglas, dirSalida, pesos: retro.pesos, retroalimentacion: retro,
    });
    console.log(`[calificador] ${proyecto}: global=${calificaciones.global} · ${calificaciones.reglas_calificacion} calificaciones · puertas ${calificaciones.puertas_aprobadas}/${calificaciones.puertas_totales}`);
    console.log(`[calificador] -> ${path.relative(RAIZ, ruta)}`);
  }
  console.log(`[calificador] retrofeed: ${retro.estadisticas.registros} registros · retención=${retro.estadisticas.retencion_media} · engagement=${retro.estadisticas.engagement_media}`);
}
