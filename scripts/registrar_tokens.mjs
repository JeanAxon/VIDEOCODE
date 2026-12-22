// Registro acumulativo de gasto de tokens de IA por proyecto (creación + modificaciones).
// Genera y mantiene siempre actualizados:
//   - salida/<id>/gasto_tokens.json
//   - salida/<id>/gasto_tokens.md
//
// Uso CLI:
//   node scripts/registrar_tokens.mjs --proyecto=<id> --fase=creacion|correccion|guion|beat|qa [--presupuesto=produccion|exploracion]
//        --modelo=<nombre> --tokens-in=<N> --tokens-out=<N> [--nota="..."]
//   node scripts/registrar_tokens.mjs --proyecto=<id> --sincronizar
//   node scripts/registrar_tokens.mjs --importar-runs            (real, desde .agentmesh/runs/)
//   node scripts/registrar_tokens.mjs --proyecto=<id> --importar-runs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  RAIZ_REPO as RAIZ,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXTENSIONES_CODIGO = new Set(['.js', '.mjs', '.json', '.html', '.css', '.md']);
const CHARS_POR_TOKEN = 3.8;
const FACTOR_CONTEXTO_CREACION = 4.5;
const FACTOR_CONTEXTO_CORRECCION = 3.5;

function esInvocacionDirecta() {
  return (
    Boolean(process.argv[1]) &&
    path.resolve(process.argv[1]) === path.join(__dirname, 'registrar_tokens.mjs')
  );
}

function parsearArgs(argv) {
  const args = {
    proyecto: null,
    fase: 'correccion',
    presupuesto: null,
    modelo: 'desconocido',
    tokensIn: 0,
    tokensOut: 0,
    nota: '',
    sincronizar: false,
    importarRuns: false,
    json: false,
  };
  for (const a of argv) {
    if (a === '--sincronizar') args.sincronizar = true;
    else if (a === '--importar-runs') args.importarRuns = true;
    else if (a === '--json') args.json = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--fase=')) args.fase = a.slice('--fase='.length).trim().toLowerCase();
    else if (a.startsWith('--presupuesto=')) args.presupuesto = a.slice('--presupuesto='.length).trim().toLowerCase();
    else if (a.startsWith('--modelo=')) args.modelo = a.slice('--modelo='.length).trim();
    else if (a.startsWith('--tokens-in=')) args.tokensIn = Math.max(0, Number.parseInt(a.slice('--tokens-in='.length), 10) || 0);
    else if (a.startsWith('--tokens-out=')) args.tokensOut = Math.max(0, Number.parseInt(a.slice('--tokens-out='.length), 10) || 0);
    else if (a.startsWith('--nota=')) args.nota = a.slice('--nota='.length).trim();
  }
  return args;
}

function escanearArchivosProyecto(carpetaProyecto) {
  const mapa = {};
  if (!fs.existsSync(carpetaProyecto)) return mapa;

  const recorrer = (dir) => {
    for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entrada.name === '.snapshots' || entrada.name === 'node_modules') continue;
      const abs = path.join(dir, entrada.name);
      if (entrada.isDirectory()) {
        recorrer(abs);
        continue;
      }
      const ext = path.extname(entrada.name).toLowerCase();
      if (!EXTENSIONES_CODIGO.has(ext)) continue;
      try {
        const contenido = fs.readFileSync(abs, 'utf8');
        const st = fs.statSync(abs);
        const rel = path.relative(carpetaProyecto, abs).replace(/\\/g, '/');
        mapa[rel] = {
          hash: crypto.createHash('sha256').update(contenido).digest('hex').slice(0, 16),
          chars: contenido.length,
          lineas: contenido.split(/\r?\n/).length,
          mtimeMs: Math.round(st.mtimeMs),
        };
      } catch {
        // Ignorar archivos ilegibles puntuales.
      }
    }
  };
  recorrer(carpetaProyecto);
  return mapa;
}

function leerRegistroExistente(rutaJson, idProyecto) {
  if (fs.existsSync(rutaJson)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(rutaJson, 'utf8'));
      if (parsed && Array.isArray(parsed.sesiones)) return parsed;
    } catch {
      // Regenerar estructura limpia si el JSON estaba corrupto.
    }
  }
  return {
    version: 'gasto_tokens/1',
    proyecto: idProyecto,
    creadoEn: new Date().toISOString(),
    actualizadoEn: new Date().toISOString(),
    totales: {
      tokensIn: 0,
      tokensOut: 0,
      tokensTotal: 0,
      tokensExactos: 0,
      tokensEstimados: 0,
      tokensCreacion: 0,
      tokensModificaciones: 0,
      tokensAgente: 0,
      tokensPerdidos: 0,
      tokensCache: 0,
      tokensExploracion: 0,
      tokensProduccion: 0,
      sesionesExploracion: 0,
      sesionesProduccion: 0,
      runsImportados: 0,
      sesionesTotales: 0,
      rondasModificacion: 0,
    },
    estadoCodigo: {
      archivos: 0,
      lineas: 0,
      caracteres: 0,
      tokensCodigoActual: 0,
      huellas: {},
    },
    sesiones: [],
  };
}

function recalcularTotales(registro) {
  let tokensIn = 0;
  let tokensOut = 0;
  let tokensExactos = 0;
  let tokensEstimados = 0;
  let tokensCreacion = 0;
  let tokensModificaciones = 0;
  let tokensAgente = 0;
  let tokensPerdidos = 0;
  let tokensCache = 0;
  let runsImportados = 0;
  let rondasModificacion = 0;
  let tokensExploracion = 0;
  let tokensProduccion = 0;
  let sesionesExploracion = 0;
  let sesionesProduccion = 0;

  for (const s of registro.sesiones) {
    const tin = Number(s.tokensIn) || 0;
    const tout = Number(s.tokensOut) || 0;
    const tot = tin + tout;
    s.tokensTotal = tot;

    tokensIn += tin;
    tokensOut += tout;
    tokensCache += Number(s.tokensCache) || 0;
    if (s.perdido) tokensPerdidos += tot;
    if (s.origen === 'run') runsImportados += 1;

    if (String(s.origen || '').startsWith('estimado')) tokensEstimados += tot;
    else tokensExactos += tot;

    const esExploracion = s.presupuesto === 'exploracion' || s.fase === 'exploracion';
    if (esExploracion) {
      tokensExploracion += tot;
      sesionesExploracion += 1;
    } else {
      tokensProduccion += tot;
      sesionesProduccion += 1;
    }

    if (s.fase === 'creacion' || s.fase === 'guion') {
      tokensCreacion += tot;
    } else if (s.fase === 'agente') {
      tokensAgente += tot;
    } else {
      tokensModificaciones += tot;
      rondasModificacion += 1;
    }
  }

  registro.actualizadoEn = new Date().toISOString();
  registro.totales = {
    tokensIn,
    tokensOut,
    tokensTotal: tokensIn + tokensOut,
    tokensExactos,
    tokensEstimados,
    tokensCreacion,
    tokensModificaciones,
    tokensAgente,
    tokensPerdidos,
    tokensCache,
    tokensExploracion,
    tokensProduccion,
    sesionesExploracion,
    sesionesProduccion,
    runsImportados,
    sesionesTotales: registro.sesiones.length,
    rondasModificacion,
  };
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function construirMarkdown(registro) {
  const t = registro.totales;
  const c = registro.estadoCodigo;
  const pctMod =
    t.tokensTotal > 0 ? ((t.tokensModificaciones / t.tokensTotal) * 100).toFixed(1) : '0.0';

  const lineas = [
    `# Gasto de tokens de IA — \`${registro.proyecto}\``,
    '',
    `> Actualizado automáticamente: \`${registro.actualizadoEn}\``,
    '',
    '## Resumen acumulado (creación + modificaciones)',
    '',
    '| Métrica | Valor |',
    '|---|---:|',
    `| **Tokens totales acumulados** | **${fmtNum(t.tokensTotal)}** |`,
    `| Tokens de entrada (input) | ${fmtNum(t.tokensIn)} |`,
    `| Tokens de salida (output) | ${fmtNum(t.tokensOut)} |`,
    `| Creación inicial / guion | ${fmtNum(t.tokensCreacion)} |`,
    `| Corridas de agente importadas (${t.runsImportados}) | ${fmtNum(t.tokensAgente || 0)} |`,
    `| Modificaciones / correcciones (${t.rondasModificacion} ronda(s)) | ${fmtNum(t.tokensModificaciones)} (${pctMod}%) |`,
    `| Tokens perdidos en fallos/timeouts | ${fmtNum(t.tokensPerdidos || 0)} |`,
    `| Caché de contexto leída (aparte, no sumada) | ${fmtNum(t.tokensCache || 0)} |`,
    `| Presupuesto de exploración (${t.sesionesExploracion || 0} sesión(es)) | ${fmtNum(t.tokensExploracion || 0)} |`,
    `| Presupuesto de producción (${t.sesionesProduccion || 0} sesión(es)) | ${fmtNum(t.tokensProduccion || 0)} |`,
    `| Fuente exacta (medición real) | ${fmtNum(t.tokensExactos)} |`,
    `| Fuente estimada (cambios detectados en código) | ${fmtNum(t.tokensEstimados)} |`,
    `| Código actual del proyecto | ${c.archivos} archivos · ${fmtNum(c.lineas)} líneas (~${fmtNum(c.tokensCodigoActual)} tokens de código) |`,
    '',
    '## Historial de sesiones y modificaciones',
    '',
    '| # | Fecha | Fase | Origen | Modelo | Input | Output | Caché | Total | Estado | Detalle |',
    '|---:|---|---|---|---|---:|---:|---:|---:|---|---|',
  ];

  registro.sesiones.forEach((s, idx) => {
    const fechaCorta = String(s.fecha || '').replace('T', ' ').slice(0, 19);
    const nota = String(s.nota || '—').replace(/\|/g, '/');
    const estado = s.perdido ? 'perdido' : s.estado || '—';
    lineas.push(
      `| ${idx + 1} | ${fechaCorta} | ${s.fase} | ${s.origen} | ${s.modelo || '—'} | ${fmtNum(s.tokensIn)} | ${fmtNum(s.tokensOut)} | ${fmtNum(s.tokensCache || 0)} | **${fmtNum(s.tokensTotal)}** | ${estado} | ${nota} |`
    );
  });

  lineas.push(
    '',
    '---',
    '_Para sumar gasto exacto tras una sesión o corrección:_',
    '```bash',
    `node scripts/registrar_tokens.mjs --proyecto=${registro.proyecto} --fase=correccion --presupuesto=produccion --modelo=<modelo> --tokens-in=<N> --tokens-out=<N> --nota="Ajuste beat_02"`,
    '# O importa la medición real de las corridas de agentmesh:',
    `node scripts/registrar_tokens.mjs --proyecto=${registro.proyecto} --importar-runs`,
    '```',
    ''
  );
  return lineas.join('\n');
}

function guardarRegistro(rutas, registro) {
  fs.mkdirSync(rutas.carpetaSalida, { recursive: true });
  const rutaJson = path.join(rutas.carpetaSalida, 'gasto_tokens.json');
  const rutaMd = path.join(rutas.carpetaSalida, 'gasto_tokens.md');
  recalcularTotales(registro);
  fs.writeFileSync(rutaJson, `${JSON.stringify(registro, null, 2)}\n`, 'utf8');
  fs.writeFileSync(rutaMd, construirMarkdown(registro), 'utf8');
  return { rutaJson, rutaMd, registro };
}

function actualizarEstadoCodigo(registro, huellasActuales) {
  const entradas = Object.values(huellasActuales);
  const caracteres = entradas.reduce((acc, e) => acc + e.chars, 0);
  const lineas = entradas.reduce((acc, e) => acc + e.lineas, 0);
  registro.estadoCodigo = {
    archivos: entradas.length,
    lineas,
    caracteres,
    tokensCodigoActual: Math.round(caracteres / CHARS_POR_TOKEN),
    huellas: huellasActuales,
  };
}

/**
 * Registra explícitamente una sesión o ronda de corrección con tokens exactos.
 */
export function registrarGastoTokens({
  proyecto,
  fase = 'correccion',
  presupuesto = 'produccion',
  modelo = 'desconocido',
  tokensIn = 0,
  tokensOut = 0,
  nota = '',
  origen = 'exacto',
  raiz = RAIZ,
} = {}) {
  if (!proyecto) throw new Error('Debes indicar --proyecto=<id>.');
  const rutas = resolverRutasProyecto(proyecto, raiz);
  const rutaJson = path.join(rutas.carpetaSalida, 'gasto_tokens.json');
  const registro = leerRegistroExistente(rutaJson, rutas.id);
  const huellasActuales = escanearArchivosProyecto(rutas.carpetaProyecto);

  const presupuestoNormalizado = String(presupuesto || '').toLowerCase() === 'exploracion' ? 'exploracion' : 'produccion';
  registro.sesiones.push({
    fecha: new Date().toISOString(),
    fase,
    presupuesto: presupuestoNormalizado,
    origen,
    modelo,
    tokensIn: Math.max(0, Math.round(Number(tokensIn) || 0)),
    tokensOut: Math.max(0, Math.round(Number(tokensOut) || 0)),
    tokensTotal: 0,
    nota,
  });

  actualizarEstadoCodigo(registro, huellasActuales);
  return guardarRegistro(rutas, registro);
}

/**
 * Lee el uso REAL de los runs de agentmesh (.agentmesh/runs/*.json).
 * Es la fuente de verdad: input/output/caché/duración y si el run se perdió.
 */
function leerRunsAgente(raiz) {
  const carpeta = path.join(raiz, '.agentmesh', 'runs');
  if (!fs.existsSync(carpeta)) return [];
  const runs = [];
  for (const archivo of fs.readdirSync(carpeta)) {
    if (!archivo.endsWith('.json')) continue;
    try {
      const datos = JSON.parse(fs.readFileSync(path.join(carpeta, archivo), 'utf8'));
      if (datos && datos.runId) runs.push(datos);
    } catch {
      // Ignorar runs corruptos puntuales.
    }
  }
  return runs.sort((a, b) => String(a.startedAt || '').localeCompare(String(b.startedAt || '')));
}

/** Infiere a qué proyecto pertenece un run leyendo su prompt (si lo menciona). */
function inferirProyectoDeRun(run) {
  if (!run.promptPath || !fs.existsSync(run.promptPath)) return null;
  try {
    const texto = fs.readFileSync(run.promptPath, 'utf8');
    const match = texto.match(/proyectos[\\/]([A-Za-z0-9_-]+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function tokensDeRun(run) {
  return Number(run?.usageNormalized?.totalTokens ?? run?.usage?.total ?? 0) || 0;
}

function cacheDeRun(run) {
  return Number(run?.usageNormalized?.cacheReadTokens ?? run?.usage?.cache?.read ?? 0) || 0;
}

/**
 * Importa la medición real de los runs de agentmesh a gasto_tokens.json.
 * - Sin `proyecto`: los runs sin proyecto se acumulan en `salida/_agente/`.
 * - Con `proyecto`: solo importa runs cuyo prompt menciona `proyectos/<id>`.
 * - Deduplica por `runId`, marca timeouts/fallos como gasto perdido.
 */
export function importarGastoRuns({ proyecto = null, raiz = RAIZ } = {}) {
  const runs = leerRunsAgente(raiz);
  const porDestino = new Map();
  let ignorados = 0;
  let archivados = 0;

  for (const run of runs) {
    const tokens = tokensDeRun(run);
    if (tokens <= 0) {
      ignorados += 1; // Sin uso medible: no aporta al gasto.
      continue;
    }
    const inferido = inferirProyectoDeRun(run);
    if (proyecto) {
      if (inferido !== proyecto) continue;
    }
    const destino = inferido || '_agente';
    // Si el proyecto se archivó, su gasto real ya se heredó al proyecto vigente:
    // reimportarlo recrearía `salida/<archivado>/` y duplicaría la medición.
    if (destino !== '_agente' && !fs.existsSync(path.join(raiz, 'proyectos', destino))) {
      if (fs.existsSync(path.join(raiz, 'archivo', 'proyectos', destino))) {
        archivados += 1;
        continue;
      }
    }
    if (!porDestino.has(destino)) porDestino.set(destino, []);
    porDestino.get(destino).push(run);
  }

  const detalle = {};
  let totalImportados = 0;

  for (const [destino, lista] of porDestino) {
    const rutas = resolverRutasProyecto(destino, raiz);
    const rutaJson = path.join(rutas.carpetaSalida, 'gasto_tokens.json');
    const registro = leerRegistroExistente(rutaJson, rutas.id);
    const yaImportados = new Set(registro.sesiones.map((s) => s.runId).filter(Boolean));
    let importados = 0;

    for (const run of lista) {
      if (yaImportados.has(run.runId)) continue;
      const estado = run.timedOut ? 'timeout' : run.ok ? 'ok' : String(run.status || 'fallido');
      const nota = run.ok
        ? `Run ${run.runId} · ${Math.round((Number(run.durationMs) || 0) / 1000)} s`
        : `Run ${run.runId} fallido (${estado}): ${String(run.error || '').slice(0, 120)}`;
      registro.sesiones.push({
        fecha: run.finishedAt || run.startedAt || new Date().toISOString(),
        fase: 'agente',
        origen: 'run',
        modelo: run.model || 'desconocido',
        tokensIn: Number(run.usageNormalized?.inputTokens ?? run.usage?.input ?? 0) || 0,
        tokensOut: Number(run.usageNormalized?.outputTokens ?? run.usage?.output ?? 0) || 0,
        tokensTotal: 0,
        tokensCache: cacheDeRun(run),
        runId: run.runId,
        estado,
        perdido: !run.ok,
        duracionMs: Number(run.durationMs) || 0,
        nota,
      });
      importados += 1;
    }

    if (importados > 0) {
      registro.sesiones.sort((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
      actualizarEstadoCodigo(registro, escanearArchivosProyecto(rutas.carpetaProyecto));
      guardarRegistro(rutas, registro);
    }
    detalle[destino] = importados;
    totalImportados += importados;
  }

  return {
    importados: totalImportados,
    ignorados,
    archivados,
    porProyecto: detalle,
    runsLeidos: runs.length,
  };
}

/**
 * Hereda el gasto REAL de un proyecto archivado al proyecto que lo reemplaza.
 *
 * Solo traslada sesiones medidas (`run` o `exacto`): las estimadas se recalculan desde
 * el código actual y duplicarlas inflaría el historial con costes que nunca se pagaron.
 * Deduplica por `runId` para poder ejecutarse varias veces sin efecto acumulativo.
 */
export function heredarGasto({ desde, hacia, raiz = RAIZ, motivo = '' } = {}) {
  if (!desde || !hacia) throw new Error('heredarGasto requiere los ids de origen y destino.');
  const rutasDesde = resolverRutasProyecto(desde, raiz);
  const rutasHacia = resolverRutasProyecto(hacia, raiz);
  const rutaDesde = path.join(rutasDesde.carpetaSalida, 'gasto_tokens.json');
  const rutaHacia = path.join(rutasHacia.carpetaSalida, 'gasto_tokens.json');
  if (!fs.existsSync(rutaDesde)) {
    return {
      heredadas: 0,
      tokensHeredados: 0,
      origen: rutasDesde.id,
      destino: rutasHacia.id,
      motivo: 'sin registro de gasto en el origen',
    };
  }

  const origen = leerRegistroExistente(rutaDesde, rutasDesde.id);
  const destino = leerRegistroExistente(rutaHacia, rutasHacia.id);
  const yaPresentes = new Set(destino.sesiones.map((s) => s.runId).filter(Boolean));
  let heredadas = 0;
  let tokensHeredados = 0;

  for (const sesion of origen.sesiones) {
    const esMedicionReal = sesion.origen === 'run' || sesion.origen === 'exacto';
    if (!esMedicionReal) continue;
    if (sesion.runId && yaPresentes.has(sesion.runId)) continue;
    const sufijo = motivo ? ` · ${motivo}` : '';
    destino.sesiones.push({
      ...sesion,
      heredadoDe: origen.proyecto,
      nota: `[heredado de ${origen.proyecto}] ${String(sesion.nota || '').trim()}${sufijo}`.replace(/\s+/g, ' ').trim(),
    });
    if (sesion.runId) yaPresentes.add(sesion.runId);
    heredadas += 1;
    tokensHeredados += Number(sesion.tokensTotal) || 0;
  }

  if (heredadas > 0) {
    destino.sesiones.sort((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
    actualizarEstadoCodigo(destino, escanearArchivosProyecto(rutasHacia.carpetaProyecto));
    guardarRegistro(rutasHacia, destino);
  }

  return { heredadas, tokensHeredados, origen: origen.proyecto, destino: destino.proyecto };
}

/**
 * Se ejecuta automáticamente al finalizar cada render de video.
 * Garantiza que salida/<id>/gasto_tokens.json y gasto_tokens.md siempre acompañen al MP4
 * y detecta automáticamente modificaciones en el código si no se registraron manualmente.
 */
export function sincronizarGastoTokensEnRender({ proyecto, raiz = RAIZ } = {}) {
  if (!proyecto) return null;
  const rutas = resolverRutasProyecto(proyecto, raiz);
  const rutaJson = path.join(rutas.carpetaSalida, 'gasto_tokens.json');
  const importacion = importarGastoRuns({ proyecto, raiz });
  const existia = fs.existsSync(rutaJson);
  const registro = leerRegistroExistente(rutaJson, rutas.id);
  const huellasPrevias = registro.estadoCodigo?.huellas || {};
  const huellasActuales = escanearArchivosProyecto(rutas.carpetaProyecto);

  // Si hay medición real de runs, manda ella: no se estima nada en este render.
  if (importacion.importados > 0) {
    actualizarEstadoCodigo(registro, huellasActuales);
    return guardarRegistro(rutas, registro);
  }

  if (!existia && registro.sesiones.length === 0) {
    const totalChars = Object.values(huellasActuales).reduce((acc, e) => acc + e.chars, 0);
    const estOut = Math.round(totalChars / CHARS_POR_TOKEN);
    const estIn = Math.round(estOut * FACTOR_CONTEXTO_CREACION);
    registro.sesiones.push({
      fecha: new Date().toISOString(),
      fase: 'creacion',
      origen: 'estimado_codigo',
      modelo: 'auto_render',
      tokensIn: estIn,
      tokensOut: estOut,
      tokensTotal: estIn + estOut,
      nota: `Estimación automática inicial sobre ${Object.keys(huellasActuales).length} archivo(s) del proyecto.`,
    });
  } else {
    // Detectar archivos nuevos o modificados desde el último registro/render
    const modificados = [];
    let charsAfectados = 0;
    for (const [rel, info] of Object.entries(huellasActuales)) {
      const prev = huellasPrevias[rel];
      if (!prev || prev.hash !== info.hash) {
        modificados.push(rel);
        charsAfectados += info.chars;
      }
    }
    if (modificados.length > 0) {
      const estOut = Math.max(150, Math.round(charsAfectados / CHARS_POR_TOKEN));
      const estIn = Math.round(estOut * FACTOR_CONTEXTO_CORRECCION);
      const listaCorta =
        modificados.length <= 4
          ? modificados.join(', ')
          : `${modificados.slice(0, 4).join(', ')} (+${modificados.length - 4} más)`;
      registro.sesiones.push({
        fecha: new Date().toISOString(),
        fase: 'correccion',
        origen: 'estimado_diff',
        modelo: 'auto_render',
        tokensIn: estIn,
        tokensOut: estOut,
        tokensTotal: estIn + estOut,
        nota: `Modificación detectada en render: ${listaCorta}`,
      });
    }
  }

  actualizarEstadoCodigo(registro, huellasActuales);
  return guardarRegistro(rutas, registro);
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  if (!args.proyecto && !args.importarRuns) {
    console.error('[tokens] Error: debes indicar --proyecto=<id> (o --importar-runs para el agregado).');
    process.exitCode = 1;
    return;
  }
  try {
    if (args.importarRuns) {
      const res = importarGastoRuns({ proyecto: args.proyecto || null });
      if (args.json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        const detalle = Object.entries(res.porProyecto)
          .map(([destino, n]) => `${destino}: ${n}`)
          .join(', ');
        console.log(
          `[tokens] Runs leídos: ${res.runsLeidos} · importados: ${res.importados} · sin uso: ${res.ignorados}` +
            (res.archivados ? ` · de proyectos archivados: ${res.archivados}` : '') +
            (detalle ? ` (${detalle})` : ' (nada nuevo)')
        );
        if (res.importados > 0) {
          console.log('[tokens] Siguiente: npm run aprendizajes  (actualiza las reglas con datos reales).');
        }
      }
      return;
    }

    const res = args.sincronizar
      ? sincronizarGastoTokensEnRender({ proyecto: args.proyecto })
      : registrarGastoTokens(args);
    if (args.json) {
      console.log(JSON.stringify(res.registro, null, 2));
    } else {
      const t = res.registro.totales;
      console.log(
        `[tokens] ${res.registro.proyecto}: total acumulado ${fmtNum(t.tokensTotal)} tokens ` +
          `(${fmtNum(t.tokensCreacion)} creación + ${fmtNum(t.tokensModificaciones)} modificaciones + ` +
          `${fmtNum(t.tokensAgente || 0)} agente · ${fmtNum(t.tokensPerdidos || 0)} perdidos) -> ${rutaRelativa(res.rutaMd)}`
      );
    }
  } catch (err) {
    console.error('[tokens] Error fatal:', err.message);
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
