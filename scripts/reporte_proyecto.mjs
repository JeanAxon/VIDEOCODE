// Reporte unificado de un proyecto renderizado.
// Combina salida/<proyecto>/metricas_video.json (solo video completo)
// con estadísticas de IA (argumentos CLI o detección automática de la última
// sesión de OpenCode) y escribe salida/<proyecto>/reporte.md.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  RAIZ_REPO as RAIZ,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UNIDAD_MB = 1024 * 1024;

/** Solo se ejecuta como CLI cuando Node invoca directamente este archivo. */
function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'reporte_proyecto.mjs');
}

const USO = [
  'Uso: node scripts/reporte_proyecto.mjs --proyecto=<nombre> [opciones]',
  '  --modelo=<texto>        Modelo de IA usado',
  '  --tokens-in=<n>         Tokens de entrada',
  '  --tokens-out=<n>        Tokens de salida',
  '  --tiempo-ia=<segundos>  Tiempo de generación con IA',
  '  --ayuda                 Muestra esta ayuda',
].join('\n');

function valorArg(argumento, nombre) {
  const prefijo = `${nombre}=`;
  return argumento.startsWith(prefijo) ? argumento.slice(prefijo.length).trim() : null;
}

function parsearArgs(argv) {
  const args = {
    proyecto: null,
    modelo: null,
    tokensIn: null,
    tokensOut: null,
    tiempoIA: null,
    ayuda: false,
  };
  for (const argumento of argv) {
    if (argumento === '--ayuda' || argumento === '--help') {
      args.ayuda = true;
      continue;
    }
    const proyecto = valorArg(argumento, '--proyecto');
    if (proyecto !== null) args.proyecto = proyecto;
    const modelo = valorArg(argumento, '--modelo');
    if (modelo !== null) args.modelo = modelo;
    const tokensIn = valorArg(argumento, '--tokens-in');
    if (tokensIn !== null) args.tokensIn = tokensIn;
    const tokensOut = valorArg(argumento, '--tokens-out');
    if (tokensOut !== null) args.tokensOut = tokensOut;
    const tiempoIA = valorArg(argumento, '--tiempo-ia');
    if (tiempoIA !== null) args.tiempoIA = tiempoIA;
  }
  return args;
}

function aEntero(valor) {
  if (valor === null || valor === undefined) return null;
  const numero = Number.parseInt(String(valor).replace(/[^\d-]/g, ''), 10);
  return Number.isFinite(numero) ? numero : null;
}

function aDecimal(valor) {
  if (valor === null || valor === undefined) return null;
  const numero = Number.parseFloat(String(valor).replace(',', '.').replace(/[^\d.-]/g, ''));
  return Number.isFinite(numero) ? numero : null;
}

function formatearMB(valor) {
  return valor === null || valor === undefined ? '—' : `${Number(valor).toFixed(2)} MB`;
}

function formatearSegundos(valor) {
  if (valor === null || valor === undefined || !Number.isFinite(Number(valor))) return '—';
  const segundos = Number(valor);
  if (segundos < 60) return `${segundos.toFixed(2)} s`;
  const minutos = Math.floor(segundos / 60);
  const resto = Math.round(segundos % 60);
  return `${minutos} min ${resto} s`;
}

function formatearPorcentaje(valor) {
  return valor === null || valor === undefined ? '—' : `${Number(valor).toFixed(1)}%`;
}

function normalizarModelo(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  if (typeof valor === 'string') {
    const texto = valor.trim();
    if (texto.startsWith('{')) {
      try {
        return normalizarModelo(JSON.parse(texto));
      } catch {
        return texto;
      }
    }
    return texto;
  }
  if (typeof valor === 'object') {
    const id = valor.id || valor.modelID || valor.modelId || valor.model || valor.name;
    const proveedor = valor.providerID || valor.provider || valor.proveedor;
    if (id && proveedor && String(id) !== String(proveedor)) {
      return `${proveedor}/${id}`;
    }
    return id ? String(id) : null;
  }
  return String(valor);
}

function leerMetricas(rutas) {
  // Solo se aceptan las métricas del video completo (nunca preview ni renders parciales por beat).
  const ruta = rutas.archivoMetricasVideo;
  if (!fs.existsSync(ruta)) {
    console.warn(
      `[reporte] Aviso: no existe ${rutaRelativa(ruta)} (video completo); no se usarán métricas de preview ni parciales.`
    );
    return { datos: null, ruta: null };
  }
  try {
    const datos = JSON.parse(fs.readFileSync(ruta, 'utf8'));
    if (datos?.tipo && datos.tipo !== 'video') {
      console.warn(
        `[reporte] Aviso: ${rutaRelativa(ruta)} tiene tipo="${datos.tipo}" (esperado "video"); se ignora.`
      );
      return { datos: null, ruta: null };
    }
    if (datos?.alcance && datos.alcance !== 'completo') {
      console.warn(
        `[reporte] Aviso: ${rutaRelativa(ruta)} tiene alcance="${datos.alcance}" (esperado "completo"); se ignora.`
      );
      return { datos: null, ruta: null };
    }
    return { datos, ruta };
  } catch (error) {
    console.warn(`[reporte] Aviso: No se pudo leer ${rutaRelativa(ruta)}: ${error.message}`);
    return { datos: null, ruta: null };
  }
}

function buscarMp4(rutas) {
  // Solo se selecciona el MP4 completo del proyecto, nunca renders parciales por beat.
  const principal = rutas.archivoVideo;
  if (fs.existsSync(principal) && fs.statSync(principal).isFile()) {
    return principal;
  }
  console.warn(
    `[reporte] Aviso: no se encontró el MP4 completo (${rutaRelativa(principal)}); no se usará ningún render parcial.`
  );
  return null;
}

function consultarFFprobe(rutaMp4) {
  if (!rutaMp4) return null;
  try {
    const respuesta = spawnSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=width,height:format=duration',
        '-of',
        'json',
        rutaMp4,
      ],
      { encoding: 'utf8', timeout: 8000, windowsHide: true }
    );
    if (respuesta.error || respuesta.status !== 0) return null;
    const datos = JSON.parse(respuesta.stdout || '{}');
    const stream = datos.streams?.[0] || {};
    return {
      resolucion:
        stream.width && stream.height ? `${stream.width}x${stream.height}` : null,
      duracionSeg: aDecimal(datos.format?.duration),
    };
  } catch {
    return null;
  }
}

/* ------------------ Detección automática de datos de IA ------------------ */

function extraerCamposUso(objeto, profundidad = 0) {
  if (!objeto || typeof objeto !== 'object' || profundidad > 6) return null;
  if (Array.isArray(objeto)) {
    for (let i = objeto.length - 1; i >= 0; i--) {
      const encontrado = extraerCamposUso(objeto[i], profundidad + 1);
      if (encontrado) return encontrado;
    }
    return null;
  }

  const resultado = {
    modelo: null,
    tokensIn: null,
    tokensOut: null,
    tiempoIASeg: null,
  };

  for (const [clave, valor] of Object.entries(objeto)) {
    const normalizada = clave.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (valor && typeof valor === 'object') {
      const hijo = extraerCamposUso(valor, profundidad + 1);
      if (hijo) {
        resultado.modelo ??= hijo.modelo;
        resultado.tokensIn ??= hijo.tokensIn;
        resultado.tokensOut ??= hijo.tokensOut;
        resultado.tiempoIASeg ??= hijo.tiempoIASeg;
      }
    }
    if (['modelo', 'model', 'modelid', 'modelname'].includes(normalizada)) {
      resultado.modelo ??= normalizarModelo(valor);
    }
    if (['tokensinput', 'inputtokens', 'prompttokens', 'tokensin'].includes(normalizada)) {
      resultado.tokensIn ??= aEntero(valor);
    }
    if (
      ['tokensoutput', 'outputtokens', 'completiontokens', 'tokensout'].includes(normalizada)
    ) {
      resultado.tokensOut ??= aEntero(valor);
    }
    if (['tiempoia', 'tiempo', 'durationms', 'timems', 'duration', 'time'].includes(normalizada)) {
      const numero = aDecimal(valor);
      if (numero !== null) {
        resultado.tiempoIASeg ??= /ms/i.test(clave) || numero > 1000 ? numero / 1000 : numero;
      }
    }
  }

  return Object.values(resultado).some((valor) => valor !== null) ? resultado : null;
}

function extraerUsoDeTexto(texto) {
  try {
    return extraerCamposUso(JSON.parse(texto));
  } catch {
    // Formato JSONL: se revisa cada línea que parezca un objeto.
    const objetos = texto
      .split(/\r?\n/)
      .map((linea) => linea.trim())
      .filter((linea) => linea.startsWith('{'))
      .slice(-200)
      .map((linea) => {
        try {
          return JSON.parse(linea);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    for (let i = objetos.length - 1; i >= 0; i--) {
      const encontrado = extraerCamposUso(objetos[i]);
      if (encontrado) return encontrado;
    }
    return null;
  }
}

function recorrerArchivos(carpeta, profundidad, acumulador) {
  if (profundidad > 3 || acumulador.length > 200) return;
  let entradas;
  try {
    entradas = fs.readdirSync(carpeta, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entrada of entradas) {
    if (!entrada.isDirectory() && !entrada.isFile()) continue;
    const ruta = path.join(carpeta, entrada.name);
    if (entrada.isDirectory()) {
      if (!/^(node_modules|blob|tool-output|snapshot)$/.test(entrada.name)) {
        recorrerArchivos(ruta, profundidad + 1, acumulador);
      }
      continue;
    }
    if (!/\.(json|jsonl|ndjson)$/i.test(entrada.name)) continue;
    try {
      const estado = fs.statSync(ruta);
      if (estado.size > 5 * UNIDAD_MB) continue;
      acumulador.push({ ruta, fecha: estado.mtimeMs });
    } catch {
      // Archivo inaccesible: se ignora.
    }
  }
}

function detectarEnArchivosJSON() {
  const hogar = process.env.USERPROFILE || os.homedir();
  const carpetas = [
    path.join(hogar, '.local', 'share', 'opencode'),
    process.env.APPDATA ? path.join(process.env.APPDATA, 'opencode') : null,
    path.join(hogar, '.config', 'opencode'),
    path.join(hogar, '.opencode'),
  ].filter(Boolean);

  const archivos = [];
  for (const carpeta of carpetas) {
    if (fs.existsSync(carpeta)) recorrerArchivos(carpeta, 0, archivos);
  }
  archivos.sort((a, b) => b.fecha - a.fecha);

  for (const archivo of archivos.slice(0, 40)) {
    try {
      const datos = extraerUsoDeTexto(fs.readFileSync(archivo.ruta, 'utf8'));
      if (datos) return { ...datos, origen: archivo.ruta, sesion: null };
    } catch {
      // Se prueba con el siguiente archivo.
    }
  }
  return null;
}

async function detectarEnSQLite() {
  let sqlite;
  try {
    sqlite = await import('node:sqlite');
  } catch {
    return null; // Node sin soporte de node:sqlite: se usa el fallback JSON.
  }

  const hogar = process.env.USERPROFILE || os.homedir();
  const candidatos = [
    path.join(hogar, '.local', 'share', 'opencode', 'opencode.db'),
    process.env.APPDATA ? path.join(process.env.APPDATA, 'opencode', 'opencode.db') : null,
    process.env.LOCALAPPDATA
      ? path.join(process.env.LOCALAPPDATA, 'opencode', 'opencode.db')
      : null,
    path.join(hogar, '.config', 'opencode', 'opencode.db'),
    path.join(hogar, '.opencode', 'opencode.db'),
  ].filter(Boolean);

  const patronDirectorio = `%${RAIZ.replace(/\\/g, '/').toLowerCase()}%`;

  for (const ruta of candidatos) {
    if (!fs.existsSync(ruta)) continue;
    let base = null;
    try {
      base = new sqlite.DatabaseSync(ruta, { readOnly: true });
      const tablas = base
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
        .all()
        .map((fila) => fila.name);
      if (!tablas.includes('session_v2')) continue;

      // Preferir la sesión más reciente de este directorio; si no, la última global.
      let sesion = base
        .prepare(
          "SELECT * FROM session_v2 WHERE directory IS NOT NULL AND LOWER(REPLACE(directory, '\\', '/')) LIKE ? ORDER BY time_updated DESC LIMIT 1"
        )
        .get(patronDirectorio);
      if (!sesion) {
        sesion = base.prepare('SELECT * FROM session_v2 ORDER BY time_updated DESC LIMIT 1').get();
      }
      if (!sesion) continue;

      const creada = aDecimal(sesion.time_created);
      const actualizada = aDecimal(sesion.time_updated);
      const duracionSeg =
        creada !== null && actualizada !== null && actualizada > creada
          ? (actualizada - creada) / 1000
          : null;

      return {
        modelo: normalizarModelo(sesion.model),
        tokensIn: aEntero(sesion.tokens_input),
        tokensOut: aEntero(sesion.tokens_output),
        tiempoIASeg: duracionSeg,
        sesion: sesion.title || sesion.id || null,
        origen: ruta,
      };
    } catch {
      // Esquema distinto, base bloqueada o versión incompatible: no es fatal.
    } finally {
      if (base) {
        try {
          base.close();
        } catch {
          // La base ya estaba cerrada.
        }
      }
    }
  }
  return null;
}

async function detectarDatosIA() {
  try {
    const desdeSQLite = await detectarEnSQLite();
    if (desdeSQLite) return desdeSQLite;
  } catch {
    // La detección es best-effort: nunca debe impedir generar el reporte.
  }
  try {
    return detectarEnArchivosJSON();
  } catch {
    return null;
  }
}

/* ---------------------------- Generación MD ---------------------------- */

function tablaMarkdown(filas) {
  const limpio = (valor) =>
    String(valor ?? '—').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
  return [
    '| Métrica | Valor |',
    '|---|---|',
    ...filas.map(([etiqueta, valor]) => `| ${limpio(etiqueta)} | ${limpio(valor)} |`),
  ].join('\n');
}

function generarMarkdown({ proyecto, metricas, nombreMetricas, rutaMp4, ia }) {
  const video = metricas?.video || {};
  const cpu = metricas?.cpu || {};
  const ram = metricas?.ram || {};
  const gpu = metricas?.gpu || {};
  const sonda = consultarFFprobe(rutaMp4);

  const resolucion = video.resolucion || sonda?.resolucion || '—';
  const duracion = video.duracionSeg ?? sonda?.duracionSeg ?? null;
  const beats = video.beats ?? null;
  const beatIds = Array.isArray(video.beatIds) ? video.beatIds : [];
  const pesoMp4 = rutaMp4 ? fs.statSync(rutaMp4).size / UNIDAD_MB : null;
  const nombreMp4 = rutaMp4 ? path.relative(RAIZ, rutaMp4).split(path.sep).join('/') : null;
  const tipoRender = metricas
    ? `${metricas.tipo || 'video'} (${metricas.alcance || 'completo'})`
    : 'sin métricas de video completo';

  const nvidiaTexto = gpu.nvidiaSmiDisponible
    ? `${gpu.nombre || 'GPU NVIDIA'} · uso pico ${formatearPorcentaje(gpu.usoPicoPct)} · VRAM pico ${formatearMB(gpu.vramPicoMB)} · ${gpu.temperaturaPicoC ?? '—'} °C`
    : 'nvidia-smi no disponible';

  const tokensIn = ia.tokensIn;
  const tokensOut = ia.tokensOut;
  const tokensTotales =
    tokensIn !== null && tokensOut !== null ? tokensIn + tokensOut : null;
  const rutaCorta = ia.origenCompleto
    ? path.relative(RAIZ, ia.origenCompleto).split(path.sep).join('/')
    : null;

  const seccionVideo = tablaMarkdown([
    ['Proyecto', `\`${proyecto}\``],
    ['Resolución', resolucion],
    ['Duración', formatearSegundos(duracion)],
    [
      'Beats',
      beats === null
        ? '—'
        : `${beats}${beatIds.length ? ` (\`${beatIds.join('`, `')}\`)` : ''}`,
    ],
    ['Peso MP4', pesoMp4 === null ? 'No disponible (sin MP4 completo)' : `${formatearMB(pesoMp4)} (\`${nombreMp4}\`)`],
    [
      'Archivo de render',
      metricas?.archivo
        ? `\`${metricas.archivo}\` (${formatearMB(metricas.archivoTamanoMB)}, ${tipoRender})`
        : '—',
    ],
  ]);

  const seccionPC = tablaMarkdown([
    ['GPU detectada (WebGL)', gpu.webglRenderer || '—'],
    ['Renderer NVIDIA (nvidia-smi)', nvidiaTexto],
    [
      'CPU sistema (prom / pico)',
      `${formatearPorcentaje(cpu.sistemaPromedioPct)} / ${formatearPorcentaje(cpu.sistemaPicoPct)}`,
    ],
    [
      'CPU proceso (prom / pico)',
      `${formatearPorcentaje(cpu.procesoPromedioPct)} / ${formatearPorcentaje(cpu.procesoPicoPct)}`,
    ],
    [
      'RAM pico',
      `proceso ${formatearMB(ram.procesoPicoMB)} · sistema ${formatearMB(ram.sistemaPicoMB)} (${formatearPorcentaje(ram.sistemaPicoPct)})`,
    ],
    ['Tiempo total de render', formatearSegundos(metricas?.tiempoTotalSeg)],
    [
      'FPS efectivos',
      metricas?.fpsRender === null || metricas?.fpsRender === undefined
        ? '—'
        : `${Number(metricas.fpsRender).toFixed(2)} fps (objetivo ${metricas.fpsObjetivo ?? '—'})`,
    ],
    ['FPS de captura', metricas?.fpsCaptura === null || metricas?.fpsCaptura === undefined ? '—' : `${Number(metricas.fpsCaptura).toFixed(2)} fps`],
    ['Ms promedio por frame', metricas?.msPromedioPorFrame === null || metricas?.msPromedioPorFrame === undefined ? '—' : `${Number(metricas.msPromedioPorFrame).toFixed(1)} ms`],
    ['Frames renderizados', metricas?.framesTotales ?? '—'],
    ['Workers paralelos', metricas?.workers ?? '—'],
    ['Formato de captura', metricas?.formatoCaptura || '—'],
    ['Modo de potencia', metricas?.modoPotencia || '—'],
    ['Codificador usado', metricas?.encoderUsado || '—'],
    [
      'Archivo de métricas',
      metricas
        ? `\`salida/${proyecto}/${nombreMetricas || 'metricas_video.json'}\``
        : `No disponible (sin \`salida/${proyecto}/metricas_video.json\` de video completo)`,
    ],
  ]);

  const seccionIA = tablaMarkdown([
    ['Modelo usado', ia.modelo || '—'],
    ['Tokens de entrada', tokensIn ?? '—'],
    ['Tokens de salida', tokensOut ?? '—'],
    ['Tokens totales', tokensTotales ?? '—'],
    ['Tiempo de generación', formatearSegundos(ia.tiempoIASeg)],
    [
      'Origen de datos IA',
      ia.origen
        ? `${ia.origen}${rutaCorta ? ` · \`${rutaCorta}\`` : ''}${ia.sesion ? ` · sesión: ${ia.sesion}` : ''}`
        : 'no detectado',
    ],
  ]);

  return [
    `# Reporte de proyecto — \`${proyecto}\``,
    '',
    `Generado: ${new Date().toLocaleString('es-ES')} · Tipo de render: \`${tipoRender}\``,
    '',
    '## 1. Resumen del video',
    '',
    seccionVideo,
    '',
    '## 2. Rendimiento del PC',
    '',
    seccionPC,
    '',
    '## 3. Consumo de IA',
    '',
    seccionIA,
    '',
  ].join('\n');
}

export async function generarReporte(opciones = {}) {
  const args = { ...parsearArgs([]), ...opciones };
  if (args.ayuda) {
    console.log(USO);
    return;
  }
  if (!args.proyecto) {
    console.error('[reporte] Error: falta --proyecto=<nombre>.\n' + USO);
    process.exitCode = 1;
    return;
  }

  const rutas = resolverRutasProyecto(args.proyecto, RAIZ);
  const proyecto = rutas.id;
  if (!fs.existsSync(rutas.carpetaProyecto) && !fs.existsSync(rutas.carpetaSalida)) {
    throw new Error(`No existe el proyecto: proyectos/${proyecto}`);
  }
  const { datos: metricas, ruta: rutaMetricas } = leerMetricas(rutas);
  const rutaMp4 = buscarMp4(rutas);
  const detectado = await detectarDatosIA();

  const usaCli =
    args.modelo !== null ||
    args.tokensIn !== null ||
    args.tokensOut !== null ||
    args.tiempoIA !== null;

  const ia = {
    modelo: args.modelo ?? detectado?.modelo ?? null,
    tokensIn: args.tokensIn !== null ? aEntero(args.tokensIn) : (detectado?.tokensIn ?? null),
    tokensOut: args.tokensOut !== null ? aEntero(args.tokensOut) : (detectado?.tokensOut ?? null),
    tiempoIASeg:
      args.tiempoIA !== null ? aDecimal(args.tiempoIA) : (detectado?.tiempoIASeg ?? null),
    origen: [
      usaCli ? 'argumentos CLI' : null,
      detectado ? `OpenCode (${path.basename(detectado.origen || 'datos locales')})` : null,
    ]
      .filter(Boolean)
      .join(' + ') || null,
    origenCompleto: detectado?.origen || null,
    sesion: detectado?.sesion || null,
  };

  const contenido = generarMarkdown({
    proyecto,
    metricas,
    nombreMetricas: rutaMetricas ? path.basename(rutaMetricas) : null,
    rutaMp4,
    ia,
  });
  const carpeta = rutas.carpetaSalida;
  const rutaReporte = rutas.archivoReporte;
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(rutaReporte, contenido, 'utf8');

  console.log(
    `[reporte] Render: ${rutaRelativa(rutaMetricas || rutas.archivoMetricasVideo)}${metricas ? ` (${metricas.tipo})` : ' (sin métricas)'}`
  );
  console.log(
    `[reporte] IA: modelo=${ia.modelo || '—'} · tokens=${ia.tokensIn ?? '—'}/${ia.tokensOut ?? '—'} · tiempo=${formatearSegundos(ia.tiempoIASeg)} · origen=${ia.origen || '—'}`
  );
  console.log(`[reporte] Reporte generado: ${rutaRelativa(rutaReporte)}`);
  return { ruta: rutaReporte, metricas, rutaMp4, ia };
}

if (esInvocacionDirecta()) {
  generarReporte(parsearArgs(process.argv.slice(2))).catch((error) => {
    console.error('[reporte] Error fatal:', error);
    process.exitCode = 1;
  });
}
