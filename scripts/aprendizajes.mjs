// Genera y mantiene APRENDIZAJES.md: la memoria corta y accionable del repo.
// Lee datos REALES (runs de agentmesh, gasto por proyecto y QA) y escribe reglas
// de 1 línea para que los agentes lean ~40 líneas en vez de todo el historial.
//
// Uso CLI:
//   node scripts/aprendizajes.mjs             (actualiza el archivo)
//   node scripts/aprendizajes.mjs --json      (devuelve métricas y reglas)
//   node scripts/aprendizajes.mjs --silencioso
//
// El bloque manual (entre <!-- manual:inicio --> y <!-- manual:fin -->) nunca se toca.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { leerFilasResumenReportes } from './motor_calificador.mjs';
import { leerRegistro as leerRegistroCanal } from './registro_canal.mjs';
import { leerVersion, partirId } from './versiones.mjs';
import { ejecutarAprendizaje, lineasParaAprendizajes } from './aprender_direccion.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const RUTA_APRENDIZAJES = path.join(RAIZ, 'APRENDIZAJES.md');
const MARCA_INICIO = '<!-- manual:inicio -->';
const MARCA_FIN = '<!-- manual:fin -->';
const MARCA_BITACORA_INICIO = '<!-- bitacora:inicio -->';
const MARCA_BITACORA_FIN = '<!-- bitacora:fin -->';
const MAX_BITACORA = 20;
const MAX_REGLAS = 12;

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'aprendizajes.mjs');
}

function parsearArgs(argv) {
  const args = { json: false, silencioso: false };
  for (const a of argv) {
    if (a === '--json') args.json = true;
    else if (a === '--silencioso' || a === '--quiet') args.silencioso = true;
  }
  return args;
}

function leerJson(ruta) {
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function fmtPct(parte, total) {
  if (!total) return '0%';
  return `${((parte / total) * 100).toFixed(0)}%`;
}

function listarRuns() {
  const carpeta = path.join(RAIZ, '.agentmesh', 'runs');
  if (!fs.existsSync(carpeta)) return [];
  const runs = [];
  for (const archivo of fs.readdirSync(carpeta)) {
    if (!archivo.endsWith('.json')) continue;
    const datos = leerJson(path.join(carpeta, archivo));
    if (!datos || !datos.runId) continue;
    runs.push(datos);
  }
  return runs;
}

function listarGastos() {
  const carpeta = path.join(RAIZ, 'salida');
  if (!fs.existsSync(carpeta)) return [];
  const gastos = [];
  for (const entrada of fs.readdirSync(carpeta, { withFileTypes: true })) {
    if (!entrada.isDirectory() || entrada.name.startsWith('_')) continue;
    const datos = leerJson(path.join(carpeta, entrada.name, 'gasto_tokens.json'));
    if (!datos || !datos.totales) continue;
    gastos.push({ proyecto: entrada.name, ...datos });
  }
  return gastos;
}

function listarQa() {
  const carpeta = path.join(RAIZ, 'salida');
  if (!fs.existsSync(carpeta)) return [];
  const informes = [];
  for (const entrada of fs.readdirSync(carpeta, { withFileTypes: true })) {
    if (!entrada.isDirectory() || entrada.name.startsWith('_')) continue;
    const datos = leerJson(path.join(carpeta, entrada.name, 'qa_resultados.json'));
    if (!datos || !Array.isArray(datos.reglas)) continue;
    informes.push({ proyecto: entrada.name, ...datos });
  }
  return informes;
}

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const STOPWORDS_ES = new Set([
  'que', 'con', 'para', 'por', 'como', 'cuando', 'una', 'uno', 'unos', 'unas',
  'las', 'los', 'del', 'pero', 'mas', 'muy', 'son', 'esta', 'este', 'esto',
  'ese', 'esa', 'esos', 'esas', 'sus', 'tus', 'sin', 'sobre', 'solo', 'aqui',
  'hay', 'puede', 'pueden', 'pasa', 'todo', 'todos', 'toda', 'todas', 'algo',
  'donde', 'quien', 'cual', 'hacer', 'tiene', 'tienes', 'tienen', 'como',
  'porque', 'entonces', 'asi', 'hoy', 'dia', 'dias', 'vez', 'cada', 'entre',
  'desde', 'hasta', 'hace', 'ser', 'fue', 'era', 'eres', 'estan', 'habia',
  'tus', 'mis', 'nos', 'les', 'mas', 'menos', 'mejor', 'peor', 'siempre',
  'nunca', 'antes', 'despues', 'mismo', 'otra', 'otro', 'otros', 'otras',
  'aqui', 'abajo', 'casi', 'nadie', 'alguien', 'sabes', 'sabe', 'crees',
  'video', 'consejos', 'informacion', 'curiosidades', 'datos',
]);

function tokensTitulo(texto, { quitarHashtags = false } = {}) {
  const base = quitarHashtags ? String(texto || '').replace(/#[^\s#]+/g, ' ') : String(texto || '');
  return new Set(
    normalizarTexto(base)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !STOPWORDS_ES.has(w))
  );
}

function tokensCoinciden(a, b) {
  if (a === b) return true;
  if (`${a}s` === b || `${b}s` === a || `${a}es` === b || `${b}es` === a) return true;
  if (a.length >= 6 && b.length >= 6 && a.slice(0, 6) === b.slice(0, 6)) return true;
  return false;
}

function similitudConjuntos(origen, destino) {
  if (!origen.size || !destino.size) return 0;
  let aciertos = 0;
  for (const t of origen) {
    for (const d of destino) {
      if (tokensCoinciden(t, d)) {
        aciertos += 1;
        break;
      }
    }
  }
  return aciertos / origen.size;
}

function parsearFechaPublicacionMs(texto) {
  const s = String(texto || '').trim();
  if (!s) return null;
  // Formato Facebook: MM/DD/YYYY HH:mm (o ISO)
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (m) {
    const [, mes, dia, anio, hh = '12', mm = '00'] = m;
    const ms = Date.UTC(Number(anio), Number(mes) - 1, Number(dia), Number(hh), Number(mm));
    return Number.isFinite(ms) ? ms : null;
  }
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? ms : null;
}

function duracionProyectoSeg(idProyecto, manifiesto, raiz = RAIZ) {
  const audio = leerJson(path.join(raiz, 'salida', idProyecto, 'audio_tiempos.json'));
  const durAudio = Number(audio?.duracionTotalSeg ?? audio?.duracion_total_seg);
  if (Number.isFinite(durAudio) && durAudio > 0) return durAudio;
  if (Array.isArray(audio?.beats) && audio.beats.length > 0) {
    const suma = audio.beats.reduce((acc, b) => acc + (Number(b.duracionSeg ?? b.duracion) || 0), 0);
    if (suma > 0) return suma;
  }
  const durMan = Number(manifiesto?.duracionSeg ?? manifiesto?.duracion_seg);
  return Number.isFinite(durMan) && durMan > 0 ? durMan : null;
}

function fechaCreacionProyectoMs(dirProyecto) {
  const candidatos = [
    path.join(dirProyecto, 'guion.json'),
    path.join(dirProyecto, 'proyecto.json'),
  ];
  let menor = null;
  for (const ruta of candidatos) {
    try {
      const st = fs.statSync(ruta);
      const ms = st.birthtimeMs && st.birthtimeMs > 0 ? Math.min(st.birthtimeMs, st.mtimeMs) : st.mtimeMs;
      if (menor === null || ms < menor) menor = ms;
    } catch {
      // ignorar si no existe
    }
  }
  return menor;
}

const DIA_MS = 86_400_000;
/** Una versión dice lo mismo que su original: no puede ser suyo un reel anterior a ella o a su video. Un día de margen por la zona horaria. */
function versionImposible(p, fechaMs) {
  if (!p.versionDesdeMs || !fechaMs) return false;
  return fechaMs + DIA_MS < p.versionDesdeMs || (!p.publicado && !(p.videoMs && p.videoMs <= fechaMs + DIA_MS));
}
/** Desempate entre versiones igual de parecidas: la que el dueño marcó publicada por esos días; si no, la más nueva. */
const preferencia = (p, fechaMs) => (Math.abs(Date.parse(p.publicado) - fechaMs) < 2 * DIA_MS ? 0.002 : 0) + Math.min(p.numero, 9) * 0.0001;

function listarTitulosProyectos(raiz = RAIZ) {
  const carpeta = path.join(raiz, 'proyectos');
  if (!fs.existsSync(carpeta)) return [];
  const { publicados } = leerRegistroCanal(raiz);
  const lista = [];
  for (const entrada of fs.readdirSync(carpeta, { withFileTypes: true })) {
    if (!entrada.isDirectory() || entrada.name.startsWith('_')) continue;
    const dirProyecto = path.join(carpeta, entrada.name);
    const manifiesto = leerJson(path.join(dirProyecto, 'proyecto.json'));
    const guion = leerJson(path.join(dirProyecto, 'guion.json'));
    const titulo = manifiesto?.titulo || guion?.titulo || entrada.name;
    const beats = Array.isArray(guion?.beats) ? guion.beats : [];
    const textoGancho = beats
      .slice(0, 2)
      .map((b) => b.texto || b.narracion || '')
      .join(' ');
    const textoGuion = beats.map((b) => b.texto || b.narracion || '').join(' ');
    const nombreLimpio = entrada.name.replace(/_v\d+$|_original$/i, '').replace(/_/g, ' ');
    lista.push({
      proyecto: entrada.name,
      titulo,
      duracionSeg: duracionProyectoSeg(entrada.name, manifiesto, raiz),
      fechaCreacionMs: fechaCreacionProyectoMs(dirProyecto),
      versionDesdeMs: Date.parse(leerVersion(entrada.name, raiz)?.creada) || 0,
      numero: partirId(entrada.name).numero,
      publicado: publicados[entrada.name] || null,
      videoMs: fs.statSync(path.join(raiz, 'salida', entrada.name, `${entrada.name}.mp4`), { throwIfNoEntry: false })?.mtimeMs ?? null,
      tokensTitulo: tokensTitulo(`${titulo} ${nombreLimpio}`),
      tokensGancho: tokensTitulo(textoGancho),
      tokensGuion: tokensTitulo(`${titulo} ${nombreLimpio} ${textoGuion}`),
    });
  }
  return lista;
}

/**
 * Lee los CSV de resumen de `Reportes de rendimiento` y empareja cada video con su proyecto.
 * La interfaz lo usa con `enlazados: false` y aplica ella los enlaces a mano, que cambian a cada clic.
 */
export function listarRendimiento(raiz = RAIZ, { enlazados = true } = {}) {
  const dir = path.join(raiz, 'Reportes de rendimiento');
  if (!fs.existsSync(dir)) return { filas: [], mapeadas: 0, sinMapa: 0 };
  const crudas = leerFilasResumenReportes(dir);
  const proyectos = listarTitulosProyectos(raiz);
  const corregidas = leerJson(path.join(raiz, 'reglas', 'publicaciones_proyecto.json'))?.publicaciones || {};
  // Lo que el dueño enlaza a mano en la interfaz manda sobre cualquier otra asignación.
  if (enlazados) Object.assign(corregidas, leerJson(path.join(raiz, 'salida', '_rendimientos_enlaces.json'))?.publicaciones);
  const confirmados = new Set(Object.values(corregidas).filter(Boolean));
  const filas = [];
  for (const fila of crudas) {
    const titulo = fila.titulo || '';
    const vistas = Number(fila.visualizaciones) || 0;
    const duracionSeg = Number(fila.duracion_segundos) || 0;
    const segundosMedios = Number(fila.segundos_en_promedio_reproducidos) || 0;
    if (!titulo || !duracionSeg) continue;

    const tokensVideo = tokensTitulo(titulo, { quitarHashtags: true });
    const tokensVideoConTags = tokensTitulo(titulo, { quitarHashtags: false });
    const fechaPubMs = parsearFechaPublicacionMs(fila.hora_de_publicacion);

    let mejor = null;
    let mejorPuntaje = 0;
    let mejorOrden = 0;
    for (const p of proyectos) {
      if (versionImposible(p, fechaPubMs)) continue;
      let bonoDur = 0;
      if (p.duracionSeg !== null) {
        const diffDur = Math.abs(p.duracionSeg - duracionSeg);
        // La duración exportada puede diferir de la del audio (silencios/recortes): si coincide da un
        // bono pequeño, pero no descarta al candidato (el título/gancho/guion decide el emparejamiento).
        if (diffDur <= 3.5) bonoDur = 0.15 * (1 - diffDur / 3.5);
      }

      const simTitVid = similitudConjuntos(tokensVideo, p.tokensTitulo);
      const simTitProy = similitudConjuntos(p.tokensTitulo, tokensVideo);
      const simTit = Math.max(simTitVid, simTitProy);
      const simGancho = Math.max(
        similitudConjuntos(tokensVideo, p.tokensGancho),
        similitudConjuntos(p.tokensGancho, tokensVideo)
      );
      const simGuion = similitudConjuntos(tokensVideoConTags, p.tokensGuion);
      const senalLexica = Math.max(simTit, simGancho, simGuion);

      // Sin señal léxica mínima, la sola coincidencia de duración no basta.
      if (senalLexica < 0.15) continue;

      // La fecha de archivo no es fiable como filtro (los proyectos pueden copiarse/migrarse
      // después de publicarse): el emparejamiento se decide por título, gancho, guion y duración.
      const puntaje = simTit * 0.45 + simGancho * 0.30 + simGuion * 0.25 + bonoDur;
      const orden = puntaje + preferencia(p, fechaPubMs);
      if (orden > mejorOrden) {
        mejorOrden = orden;
        mejorPuntaje = puntaje;
        mejor = p;
      }
    }

    const decidida = fila.identificador_de_la_publicacion in corregidas;
    const parecido = mejor && mejorPuntaje >= 0.32 ? mejor : null;
    // El dueño también publica videos hechos fuera, a menudo del mismo tema: el parecido del texto no basta. Sin confirmar, solo vale
    // si dura lo mismo y ese proyecto no tiene ya su reel. La interfaz (`enlazados: false`) sí quiere la sugerencia: allí la confirma él.
    const seguro = !enlazados || (parecido && !confirmados.has(parecido.proyecto) && parecido.duracionSeg !== null && Math.abs(parecido.duracionSeg - duracionSeg) <= 2);

    filas.push({
      idPublicacion: fila.identificador_de_la_publicacion || '',
      titulo,
      fecha: fila.hora_de_publicacion || fila.fecha || '',
      vistas,
      duracionSeg,
      segundosMedios,
      retencion: duracionSeg > 0 ? segundosMedios / duracionSeg : 0,
      archivo: fila._archivo || null,
      // En null: el dueño dijo que no es de ningún proyecto.
      proyecto: decidida ? corregidas[fila.identificador_de_la_publicacion] : parecido && seguro ? parecido.proyecto : null,
      porConfirmar: !decidida && !(parecido && seguro),
      sugerido: parecido?.proyecto ?? null,
      coincidencia: Number(Math.max(0, mejorPuntaje).toFixed(2)),
      ingresosUsd: Number(fila.ingresos_aproximados_usd) || 0,
      compartidos: Number(fila.veces_que_se_compartio) || 0,
      comentarios: Number(fila.comentarios) || 0,
      guardados: Number(fila.veces_que_se_guardo) || 0,
      reacciones: Number(fila.reacciones) || 0,
      impresiones: Number(fila.impresiones) || 0,
      distribucion: fila.distribucion || '',
      enlace: fila.enlace_permanente || '',
      compartidosPor1k: vistas > 0 ? Number(((Number(fila.veces_que_se_compartio) || 0) / vistas * 1000).toFixed(3)) : 0,
      comentariosPor1k: vistas > 0 ? Number(((Number(fila.comentarios) || 0) / vistas * 1000).toFixed(3)) : 0,
      rpmUsd: vistas > 0 ? Number(((Number(fila.ingresos_aproximados_usd) || 0) / vistas * 1000).toFixed(4)) : 0,
    });
  }
  const mapeadas = filas.filter((f) => f.proyecto).length;
  return { filas, mapeadas, sinMapa: filas.length - mapeadas };
}

function clasificarError(run) {
  const texto = String(run.error || '').toLowerCase();
  if (run.timedOut || texto.includes('timeout')) return 'timeout';
  if (texto.includes('usage limit') || texto.includes('cuota')) return 'limite';
  if (texto.includes('content safety') || texto.includes('seguridad')) return 'seguridad';
  if (texto.includes('limit') || texto.includes('rate')) return 'limite';
  return 'otro';
}

function calcularMetricas() {
  const runs = listarRuns();
  const gastos = listarGastos();
  const informesQa = listarQa();

  const tokensDe = (run) => Number(run?.usageNormalized?.totalTokens ?? run?.usage?.total ?? 0) || 0;
  const cacheDe = (run) => Number(run?.usageNormalized?.cacheReadTokens ?? run?.usage?.cache?.read ?? 0) || 0;

  const metricasRuns = {
    total: runs.length,
    correctos: runs.filter((r) => r.ok).length,
    fallidos: runs.filter((r) => !r.ok).length,
    timeouts: runs.filter((r) => r.timedOut).length,
    porTipo: { timeout: 0, limite: 0, seguridad: 0, otro: 0 },
    tokens: 0,
    tokensPerdidos: 0,
    cacheLeida: 0,
    duracionMs: 0,
    modelos: {},
    presupuestoEntrada: 150000,
    sobrePresupuesto: 0,
    entradaMedia: 0,
  };

  for (const run of runs) {
    const tokens = tokensDe(run);
    metricasRuns.tokens += tokens;
    metricasRuns.cacheLeida += cacheDe(run);
    metricasRuns.duracionMs += Number(run.durationMs) || 0;
    const entrada = Number(run?.usageNormalized?.inputTokens ?? run?.usage?.input ?? 0) || 0;
    metricasRuns.entradaMedia += entrada;
    if (entrada > metricasRuns.presupuestoEntrada) metricasRuns.sobrePresupuesto += 1;
    if (!run.ok) metricasRuns.tokensPerdidos += tokens;
    if (!run.ok) metricasRuns.porTipo[clasificarError(run)] += 1;

    const modelo = String(run.model || 'desconocido');
    if (!metricasRuns.modelos[modelo]) {
      metricasRuns.modelos[modelo] = { runs: 0, correctos: 0, tokens: 0, perdidos: 0 };
    }
    const registro = metricasRuns.modelos[modelo];
    registro.runs += 1;
    if (run.ok) registro.correctos += 1;
    registro.tokens += tokens;
    if (!run.ok) registro.perdidos += tokens;
  }

  metricasRuns.entradaMedia = runs.length
    ? Math.round(metricasRuns.entradaMedia / runs.length)
    : 0;

  const metricasGasto = {
    proyectos: gastos.length,
    tokens: 0,
    exactos: 0,
    estimados: 0,
    perdidos: 0,
    rehechos: [],
    rondasAltas: [],
  };
  for (const gasto of gastos) {
    const t = gasto.totales;
    metricasGasto.tokens += Number(t.tokensTotal) || 0;
    metricasGasto.exactos += Number(t.tokensExactos) || 0;
    metricasGasto.estimados += Number(t.tokensEstimados) || 0;
    metricasGasto.perdidos += Number(t.tokensPerdidos) || 0;
    if (
      Number(t.rondasModificacion) === 0 &&
      Number(t.tokensTotal) > 150000
    ) {
      metricasGasto.rehechos.push({ proyecto: gasto.proyecto, tokens: Number(t.tokensTotal) });
    }
    if (Number(t.rondasModificacion) > 2) {
      metricasGasto.rondasAltas.push({
        proyecto: gasto.proyecto,
        rondas: Number(t.rondasModificacion),
        tokens: Number(t.tokensTotal),
      });
    }
  }
  metricasGasto.rehechos.sort((a, b) => b.tokens - a.tokens);
  metricasGasto.rondasAltas.sort((a, b) => b.rondas - a.rondas || b.tokens - a.tokens);

  const reglasQa = {};
  for (const informe of informesQa) {
    for (const regla of informe.reglas) {
      if (regla.estado === 'aprobado') continue;
      const clave = String(regla.id_regla || regla.nombre || 'desconocida');
      if (!reglasQa[clave]) reglasQa[clave] = { proyectos: new Set(), estado: regla.estado, nombre: regla.nombre };
      reglasQa[clave].proyectos.add(informe.proyecto);
      if (regla.estado === 'fallo') reglasQa[clave].estado = 'fallo';
    }
  }
  const qaProblematicas = Object.entries(reglasQa)
    .map(([id, datos]) => ({
      id,
      nombre: String(datos.nombre || id),
      estado: datos.estado,
      proyectos: datos.proyectos.size,
    }))
    .sort((a, b) => b.proyectos - a.proyectos || (a.estado === 'fallo' ? -1 : 1));

  const rendimientoCrudo = listarRendimiento();
  const conVistas = [...rendimientoCrudo.filas].sort((a, b) => b.vistas - a.vistas);
  const conRetencion = [...rendimientoCrudo.filas].sort((a, b) => b.retencion - a.retencion);
  const retencionMedia =
    rendimientoCrudo.filas.length > 0
      ? rendimientoCrudo.filas.reduce((acc, f) => acc + f.retencion, 0) / rendimientoCrudo.filas.length
      : 0;
  const rendimiento = {
    total: rendimientoCrudo.filas.length,
    mapeadas: rendimientoCrudo.mapeadas,
    sinMapa: rendimientoCrudo.sinMapa,
    retencionMedia: Number(retencionMedia.toFixed(4)),
    vistasTop: conVistas[0] || null,
    retencionTop: conRetencion[0] || null,
    topVistas: conVistas.slice(0, 5),
    topRetencion: conRetencion.slice(0, 5),
    filas: rendimientoCrudo.filas,
  };

  // Tablero mínimo del plan P0/P2 (datos reales, no impresiones).
  const filasRend = rendimientoCrudo.filas;
  const vistasOrdenadas = filasRend.map((f) => f.vistas).sort((a, b) => a - b);
  const mediana = (arr) => (arr.length === 0 ? 0 : arr.length % 2 ? arr[(arr.length - 1) / 2] : (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2);
  const indicadores = {
    totalVideos: filasRend.length,
    videosCon5SharesPor1k: filasRend.filter((f) => f.compartidosPor1k >= 5).length,
    videosCon2ComentariosPor1k: filasRend.filter((f) => f.comentariosPor1k >= 2).length,
    videosCon0Comentarios: filasRend.filter((f) => f.comentarios === 0).length,
    medianaVistas: mediana(vistasOrdenadas),
    retencionMedia: Number(retencionMedia.toFixed(4)),
    ingresosTotalesUsd: Number(filasRend.reduce((a, f) => a + (f.ingresosUsd || 0), 0).toFixed(2)),
  };
  // Guardia de cadencia P0: máximo 1 publicación por día (detecta lotes).
  const conteoPorDia = new Map();
  for (const f of filasRend) {
    const dia = String(f.fecha || '').slice(0, 10);
    if (!dia) continue;
    if (!conteoPorDia.has(dia)) conteoPorDia.set(dia, []);
    conteoPorDia.get(dia).push(f);
  }
  const diasConLote = [...conteoPorDia.entries()]
    .filter(([, lista]) => lista.length > 1)
    .map(([dia, lista]) => ({
      dia,
      publicaciones: lista.length,
      proyectos: lista.map((x) => x.proyecto || x.titulo?.split('\n')[0]?.slice(0, 50) || 'sin proyecto'),
    }));
  indicadores.maxPublicacionesPorDia = [...conteoPorDia.values()].reduce((m, l) => Math.max(m, l.length), 0);
  indicadores.diasConMasDeUnaPublicacion = diasConLote.length;
  indicadores.detalleLotesPorDia = diasConLote;
  rendimiento.indicadores = indicadores;

  return {
    generadoEn: new Date().toISOString(),
    runs: metricasRuns,
    gasto: metricasGasto,
    qa: { proyectosConInforme: informesQa.length, problematicas: qaProblematicas.slice(0, 8) },
    rendimiento,
  };
}

function construirReglas(metricas) {
  const reglas = [];
  const { runs, gasto, qa, rendimiento } = metricas;

  reglas.push(
    'Antes de invocar a cualquier agente corre `npm run pre:vuelo`: sintaxis, imports y JSON cuestan 0 tokens.'
  );

  if (rendimiento?.vistasTop) {
    const v = rendimiento.vistasTop;
    const tituloLinea = v.titulo.split('\n')[0].trim().slice(0, 70);
    reglas.push(
      `El video con más vistas fue «${tituloLinea}»${v.proyecto ? ` (\`${v.proyecto}\`)` : ''}: ${fmtNum(
        v.vistas
      )} vistas y ${(v.retencion * 100).toFixed(1)} % de retención. Copia su gancho y estructura, no solo el tema.`
    );
  }
  if (rendimiento?.retencionTop && rendimiento.retencionTop !== rendimiento.vistasTop) {
    const r = rendimiento.retencionTop;
    const tituloLinea = r.titulo.split('\n')[0].trim().slice(0, 70);
    reglas.push(
      `Mejor retención: «${tituloLinea}»${r.proyecto ? ` (\`${r.proyecto}\`)` : ''} con ${(r.retencion * 100).toFixed(
        1
      )} % (${r.segundosMedios} s vistos). La retención mide el video, las vistas miden el tema.`
    );
  }

  const indRend = rendimiento?.indicadores;
  if (indRend && indRend.maxPublicacionesPorDia > 1) {
    reglas.push(
      `Cadencia: hubo hasta ${indRend.maxPublicacionesPorDia} publicaciones el mismo día (${indRend.diasConMasDeUnaPublicacion} día(s) con lote). Límite operativo: 1 Reel/día; espacia las publicaciones para medir retención y comentarios sin canibalizarse.`
    );
  }

  if (runs.fallidos > 0) {
    reglas.push(
      `Las corridas fallidas quemaron ${fmtNum(runs.tokensPerdidos)} tokens (${fmtPct(
        runs.tokensPerdidos,
        runs.tokens
      )} del gasto de agente). Cierra el bucle antes de reintentar: revisa el error en \`.agentmesh/runs/*.json\`.`
    );
  }

  if (runs.porTipo.timeout > 0) {
    reglas.push(
      `${runs.porTipo.timeout} corrida(s) agotaron el timeout de 15 min. Divide tareas largas en subtareas de <8 min y usa render incremental.`
    );
  }

  if (runs.porTipo.limite > 0) {
    reglas.push(
      `${runs.porTipo.limite} corrida(s) murieron por límite de uso gratuito. Consulta \`mesh_models\` antes de lanzar y evita reintentos ciegos.`
    );
  }

  if (runs.sobrePresupuesto > 0) {
    reglas.push(
      `${runs.sobrePresupuesto} corrida(s) superaron el presupuesto de ${fmtNum(
        runs.presupuestoEntrada
      )} tokens de entrada (media ${fmtNum(runs.entradaMedia)}). Parte la tarea en subtareas de <8 min y usa \`npm run contexto\`.`
    );
  }

  if (gasto.rondasAltas.length > 0) {
    const top = gasto.rondasAltas[0];
    reglas.push(
      `${gasto.rondasAltas.length} proyecto(s) acumulan más de 2 rondas de corrección (el mayor: \`${top.proyecto}\`, ${top.rondas} rondas, ${fmtNum(
        top.tokens
      )} tokens). Define "hecho" y valida con QA antes de la primera ronda.`
    );
  }

  if (gasto.tokens > 0 && gasto.estimados / gasto.tokens > 0.3) {
    reglas.push(
      `${fmtPct(gasto.estimados, gasto.tokens)} del gasto registrado es estimado. Importa el uso real con \`npm run tokens:runs\` antes de optimizar.`
    );
  }

  if (qa.problematicas.length > 0) {
    const top = qa.problematicas[0];
    reglas.push(
      `QA: la regla \`${top.id}\` (${top.nombre}) falla o alerta en ${top.proyectos} proyecto(s). Revisa \`salida/<id>/qa_resultados.json\` antes del render.`
    );
  }

  if (gasto.rehechos.length > 0) {
    const top = gasto.rehechos[0];
    reglas.push(
      `${gasto.rehechos.length} proyecto(s) se rehicieron sin rondas de corrección (el mayor: \`${top.proyecto}\`, ${fmtNum(
        top.tokens
      )} tokens). Usa \`npm run contexto\` + \`npm run render:rapido\` en lugar de reescribir.`
    );
  }

  if (runs.cacheLeida > runs.tokens * 2 && runs.tokens > 0) {
    reglas.push(
      `La caché de contexto ahorra: ${fmtNum(runs.cacheLeida)} tokens leídos de caché. Continúa sesiones en vez de abrir una nueva por cada ajuste.`
    );
  }

  const modelos = Object.entries(runs.modelos).sort((a, b) => b[1].runs - a[1].runs);
  const mejor = modelos.find(([, m]) => m.correctos > 0);
  if (mejor) {
    reglas.push(
      `Modelo con mejor historial: \`${mejor[0]}\` (${mejor[1].correctos}/${mejor[1].runs} corridas OK, ${fmtNum(
        mejor[1].perdidos
      )} tokens perdidos).`
    );
  }

  // Fallos de dirección repetidos en varios proyectos (registro de los jueces).
  try {
    ejecutarAprendizaje();
    reglas.push(...lineasParaAprendizajes().slice(0, 2));
  } catch { /* el registro es ayuda: nunca rompe los aprendizajes */ }

  return reglas.slice(0, MAX_REGLAS);
}

function extraerBloque(texto, inicio, fin) {
  const i = texto.indexOf(inicio);
  if (i < 0) return null;
  const j = texto.indexOf(fin, i + inicio.length);
  if (j < 0) return null;
  return texto.slice(i + inicio.length, j).trim();
}

function construirBitacora(metricas, anterior) {
  const firma = crypto
    .createHash('sha1')
    .update(
      JSON.stringify({
        runs: metricas.runs.total,
        ok: metricas.runs.correctos,
        tokens: metricas.runs.tokens,
        perdidos: metricas.runs.tokensPerdidos,
        gasto: metricas.gasto.tokens,
        qa: metricas.qa.problematicas,
        rendimiento: metricas.rendimiento
          ? {
              vistas: metricas.rendimiento.vistasTop?.vistas ?? 0,
              retencion: metricas.rendimiento.retencionTop?.retencion ?? 0,
            }
          : null,
      })
    )
    .digest('hex')
    .slice(0, 12);

  const bloquePrevio = extraerBloque(anterior || '', MARCA_BITACORA_INICIO, MARCA_BITACORA_FIN) || '';
  const firmaPrevia = (bloquePrevio.match(/<!--\s*firma:([a-f0-9]+)\s*-->/) || [])[1] || null;
  const entradasPrevias = bloquePrevio
    .split(/\r?\n/)
    .filter((l) => l.startsWith('- '))
    .slice(0, MAX_BITACORA);

  if (firmaPrevia === firma) {
    return entradasPrevias.length ? entradasPrevias.join('\n') : '- Sin datos todavía.';
  }

  const fecha = new Date().toISOString().slice(0, 10);
  const topQa = metricas.qa.problematicas[0];
  const nueva =
    `- ${fecha} · ${metricas.runs.total} corridas (${metricas.runs.correctos} OK) · ` +
    `${fmtNum(metricas.runs.tokens)} tokens de agente · ${fmtNum(metricas.runs.tokensPerdidos)} perdidos · ` +
    `${metricas.runs.porTipo.timeout} timeout(s) · ${metricas.runs.porTipo.limite} límite(s)` +
    (topQa ? ` · QA débil: ${topQa.id} (${topQa.proyectos})` : '') +
    `<!-- firma:${firma} -->`;

  return [nueva, ...entradasPrevias].slice(0, MAX_BITACORA).join('\n');
}

function bloqueManualPorDefecto() {
  return [
    '## Reglas manuales (no se sobrescriben)',
    '',
    'Añade aquí aprendizajes que un script no puede deducir. Una línea por regla, con el coste evitado:',
    '',
    '- Ejemplo: «No reescribas `proyecto.js` completo; edita solo el bloque del beat.»',
    '',
  ].join('\n');
}

function construirContenido(metricas, anterior) {
  const reglas = construirReglas(metricas);
  const bitacora = construirBitacora(metricas, anterior);
  const manual = extraerBloque(anterior || '', MARCA_INICIO, MARCA_FIN) || bloqueManualPorDefecto();

  const { runs, gasto, qa } = metricas;
  const modelos = Object.entries(runs.modelos).sort((a, b) => b[1].runs - a[1].runs);

  const lineas = [
    '# APRENDIZAJES — VIDEOCODE',
    '',
    '> **Memoria corta del repo.** Léela al empezar (≈40 líneas) en vez de reconstruir el historial.',
    '> Autogenerada por `npm run aprendizajes` desde `.agentmesh/runs/`, `salida/*/gasto_tokens.json`, `salida/*/qa_resultados.json` y `Reportes de rendimiento/*.csv`.',
    '',
    '## Reglas activas (leer solo esto)',
    '',
    ...reglas.map((r) => `- ${r}`),
    '',
    '## Datos reales acumulados',
    '',
    '| Métrica | Valor |',
    '|---|---:|',
    `| Corridas de agente | ${fmtNum(runs.total)} (${fmtNum(runs.correctos)} OK · ${fmtNum(runs.fallidos)} fallidas) |`,
    `| Tokens de agente | ${fmtNum(runs.tokens)} |`,
    `| Tokens perdidos en fallos/timeouts | ${fmtNum(runs.tokensPerdidos)} (${fmtPct(runs.tokensPerdidos, runs.tokens)}) |`,
    `| Tokens leídos de caché (no sumados) | ${fmtNum(runs.cacheLeida)} |`,
    `| Gasto por proyecto (${gasto.proyectos} con registro) | ${fmtNum(gasto.tokens)} |`,
    `| Medición exacta vs estimada | ${fmtNum(gasto.exactos)} exactos · ${fmtNum(gasto.estimados)} estimados |`,
    `| Proyectos con informe QA | ${fmtNum(qa.proyectosConInforme)} |`,
    '',
  ];

  if (modelos.length > 0) {
    lineas.push('| Modelo | Corridas | OK | Tokens | Perdidos |');
    lineas.push('|---|---:|---:|---:|---:|');
    for (const [modelo, m] of modelos) {
      lineas.push(`| \`${modelo}\` | ${m.runs} | ${m.correctos} | ${fmtNum(m.tokens)} | ${fmtNum(m.perdidos)} |`);
    }
    lineas.push('');
  }

  if (qa.problematicas.length > 0) {
    lineas.push('**Reglas QA que más fallan:**');
    lineas.push('');
    for (const r of qa.problematicas.slice(0, 5)) {
      lineas.push(`- \`${r.id}\` — ${r.nombre} · ${r.estado} en ${r.proyectos} proyecto(s)`);
    }
    lineas.push('');
  }

  const rend = metricas.rendimiento;
  if (rend && rend.topVistas.length > 0) {
    lineas.push(
      `**Rendimiento real (Facebook):** ${fmtNum(rend.total)} video(s), retención media ${(rend.retencionMedia * 100).toFixed(
        1
      )} % · ${rend.mapeadas} mapeado(s) a proyecto (${rend.sinMapa} sin mapa).`
    );
    lineas.push('');
    lineas.push('| Video | Proyecto | Vistas | Retención |');
    lineas.push('|---|---|---:|---:|');
    for (const v of rend.topVistas) {
      const titulo = v.titulo.split('\n')[0].slice(0, 48).replace(/\|/g, '/');
      lineas.push(
        `| ${titulo} | ${v.proyecto ? `\`${v.proyecto}\`` : '—'} | ${fmtNum(v.vistas)} | ${(v.retencion * 100).toFixed(1)} % |`
      );
    }
    lineas.push('');
    lineas.push('> Emparejamiento video → proyecto por duración, título/gancho y fecha (excluye desgloses diarios y fotos).');
    lineas.push('');
  }

  lineas.push('## Bitácora automática (últimas sesiones)');
  lineas.push('');
  lineas.push(MARCA_BITACORA_INICIO);
  lineas.push(bitacora);
  lineas.push(MARCA_BITACORA_FIN);
  lineas.push('');
  lineas.push(MARCA_INICIO);
  lineas.push(manual);
  lineas.push(MARCA_FIN);
  lineas.push('');

  return lineas.join('\n');
}

/** Momento en que se exportó el CSV: marca la edad real de los datos aunque se procesen días después. */
function exportadoEn(archivo) {
  try { return archivo ? fs.statSync(path.join(RAIZ, 'Reportes de rendimiento', archivo)).mtime.toISOString() : null; } catch { return null; }
}

/** Una publicación pertenece a un solo proyecto: aparta los rendimiento.json viejos que la repiten. */
function apartarDuplicados(porProyecto) {
  const duenos = new Map();
  for (const [proyecto, pubs] of porProyecto) for (const p of pubs) if (p.idPublicacion) duenos.set(p.idPublicacion, proyecto);
  const dirSalida = path.join(RAIZ, 'salida');
  if (!fs.existsSync(dirSalida)) return;
  for (const id of fs.readdirSync(dirSalida)) {
    if (porProyecto.has(id)) continue;
    const ruta = path.join(dirSalida, id, 'rendimiento.json');
    const pubs = leerJson(ruta)?.publicaciones || [];
    if (pubs.length && pubs.every((p) => duenos.has(p.idPublicacion))) fs.renameSync(ruta, path.join(dirSalida, id, 'rendimiento_obsoleto.json'));
  }
}

/** Escribe salida/<proyecto>/rendimiento.json emparejando cada publicación real con su proyecto. */
function escribirRendimientoPorProyecto(metricas) {
  const filas = Array.isArray(metricas?.rendimiento?.filas) ? metricas.rendimiento.filas : [];
  const porProyecto = new Map();
  for (const f of filas) {
    if (!f.proyecto) continue;
    if (!porProyecto.has(f.proyecto)) porProyecto.set(f.proyecto, []);
    porProyecto.get(f.proyecto).push({
      idPublicacion: f.idPublicacion,
      titulo: f.titulo,
      fecha: f.fecha,
      vistas: f.vistas,
      duracionSeg: f.duracionSeg,
      segundosMedios: f.segundosMedios,
      retencion: Number(f.retencion.toFixed(4)),
      retencionPct: Number((f.retencion * 100).toFixed(1)),
      compartidos: f.compartidos,
      comentarios: f.comentarios,
      guardados: f.guardados,
      reacciones: f.reacciones,
      compartidosPor1k: f.compartidosPor1k,
      comentariosPor1k: f.comentariosPor1k,
      ingresosUsd: f.ingresosUsd,
      rpmUsd: f.rpmUsd,
      distribucion: f.distribucion,
      enlace: f.enlace,
      coincidenciaMapa: f.coincidencia,
      datosHasta: exportadoEn(f.archivo),
    });
  }
  apartarDuplicados(porProyecto);
  // El CSV solo cubre unas semanas: las publicaciones que ya no trae se conservan con su última lectura.
  const enCsv = new Set(filas.map((f) => f.idPublicacion));
  for (const [proyecto, pubs] of porProyecto) {
    const previo = leerJson(path.join(RAIZ, 'salida', proyecto, 'rendimiento.json'));
    for (const p of previo?.publicaciones || []) if (p.idPublicacion && !enCsv.has(p.idPublicacion)) pubs.push({ ...p, datosHasta: p.datosHasta || previo.datosHasta || previo.generadoEn });
  }
  const rutas = [];
  for (const [proyecto, publicaciones] of porProyecto.entries()) {
    const dir = path.join(RAIZ, 'salida', proyecto);
    if (!fs.existsSync(path.join(RAIZ, 'proyectos', proyecto)) && !fs.existsSync(dir)) continue;
    fs.mkdirSync(dir, { recursive: true });
    const vistas = publicaciones.reduce((a, p) => a + p.vistas, 0);
    const ingresos = publicaciones.reduce((a, p) => a + p.ingresosUsd, 0);
    const retMedia = publicaciones.reduce((a, p) => a + p.retencion, 0) / Math.max(1, publicaciones.length);
    const datos = {
      version: 'rendimiento/1',
      proyecto,
      generadoEn: new Date().toISOString(),
      fuente: 'Reportes de rendimiento/*.csv (Resumen por publicación)',
      publicaciones,
      totales: {
        publicaciones: publicaciones.length,
        vistas,
        ingresosUsd: Number(ingresos.toFixed(2)),
        rpmUsd: vistas > 0 ? Number((ingresos / vistas * 1000).toFixed(4)) : 0,
        retencionMedia: Number(retMedia.toFixed(4)),
        retencionMediaPct: Number((retMedia * 100).toFixed(1)),
        compartidos: publicaciones.reduce((a, p) => a + p.compartidos, 0),
        comentarios: publicaciones.reduce((a, p) => a + p.comentarios, 0),
      },
    };
    const ruta = path.join(dir, 'rendimiento.json');
    fs.writeFileSync(ruta, JSON.stringify(datos, null, 2) + '\n', 'utf8');
    rutas.push(path.relative(RAIZ, ruta).split(path.sep).join('/'));
  }
  try {
    const dirGlobal = path.join(RAIZ, 'salida', '_calificador');
    fs.mkdirSync(dirGlobal, { recursive: true });
    fs.writeFileSync(
      path.join(dirGlobal, 'rendimiento_global.json'),
      JSON.stringify({ version: 'rendimiento_global/1', generadoEn: new Date().toISOString(), indicadores: metricas?.rendimiento?.indicadores || {}, filas }, null, 2) + '\n',
      'utf8'
    );
  } catch {
    // El tablero global es un extra; los rendimientos por proyecto ya quedaron escritos.
  }
  return rutas;
}

/**
 * Recalcula APRENDIZAJES.md a partir de los datos reales del repositorio.
 */
export function actualizarAprendizajes({ raiz = RAIZ, silencioso = false } = {}) {
  const ruta = path.join(raiz, 'APRENDIZAJES.md');
  const anterior = fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : '';
  const metricas = calcularMetricas();
  const rutasRendimiento = escribirRendimientoPorProyecto(metricas);
  const contenido = construirContenido(metricas, anterior);

  const rutaTmp = `${ruta}.tmp_${process.pid}`;
  try {
    fs.writeFileSync(rutaTmp, contenido, 'utf8');
    fs.renameSync(rutaTmp, ruta);
  } finally {
    if (fs.existsSync(rutaTmp)) fs.rmSync(rutaTmp, { force: true });
  }

  if (!silencioso) {
    console.log(
      `[aprendizajes] ${metricas.runs.total} corridas · ${fmtNum(metricas.runs.tokens)} tokens · ` +
        `${fmtNum(metricas.runs.tokensPerdidos)} perdidos · ${metricas.qa.problematicas.length} regla(s) QA débiles -> APRENDIZAJES.md`
    );
  }
  return { ruta, metricas, rutasRendimiento };
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  try {
    const resultado = actualizarAprendizajes({ silencioso: args.json || args.silencioso });
    if (args.json) console.log(JSON.stringify(resultado.metricas, null, 2));
  } catch (error) {
    console.error('[aprendizajes] Error fatal:', error.message);
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
