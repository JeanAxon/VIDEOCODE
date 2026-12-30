// Limpieza automática y segura de logs, temporales y residuos de depuración en VIDEOCODE.
// Uso: node scripts/limpiar_proyecto.mjs [--simular] [--completo] [--publicados] [--huerfanos] [--dias=7] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO as RAIZ, CARPETA_PROYECTOS, CARPETA_SALIDA, rutaRelativaRepo } from './nucleo_proyectos.mjs';
import { leerRegistro } from './registro_canal.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SUBCARPETAS_REGENERABLES = new Set([
  'cache_render',
  'cache_audio',
  '_ver_beats_tmp',
  'cierre',
  'planos',
  'sin_audio',
  'piezas',
  'muestras',
]);
const SALIDA_RESERVADAS = new Set(['ideas', 'exportes']);

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'limpiar_proyecto.mjs');
}

function parsearArgs(argv) {
  const args = {
    simular: false,
    completo: false,
    publicados: false,
    terminados: false,
    huerfanos: false,
    dias: 7,
    json: false,
  };
  for (const a of argv) {
    if (a === '--simular' || a === '--dry-run') args.simular = true;
    else if (a === '--completo') args.completo = true;
    else if (a === '--publicados') args.publicados = true;
    else if (a === '--terminados') args.terminados = true;
    else if (a === '--huerfanos') args.huerfanos = true;
    else if (a.startsWith('--dias=')) {
      const n = Number(a.slice('--dias='.length));
      if (Number.isFinite(n) && n >= 0) args.dias = n;
    }
    else if (a === '--json') args.json = true;
  }
  return args;
}

function tamanoRuta(ruta) {
  try {
    const st = fs.statSync(ruta);
    if (!st.isDirectory()) return st.size;
    let total = 0;
    for (const entrada of fs.readdirSync(ruta, { withFileTypes: true })) {
      total += tamanoRuta(path.join(ruta, entrada.name));
    }
    return total;
  } catch {
    return 0;
  }
}

function recolectarEnSalida(carpeta, incluirBak, edadMinimaMs, ahoraMs, encontrados) {
  if (!fs.existsSync(carpeta)) return;
  for (const entrada of fs.readdirSync(carpeta, { withFileTypes: true })) {
    const ruta = path.join(carpeta, entrada.name);
    if (entrada.isDirectory()) {
      // No tocar cache_audio, cache_render ni beats renderizados
      if (entrada.name === 'cache_audio' || entrada.name === 'cache_render' || entrada.name === 'beats') continue;
      recolectarEnSalida(ruta, incluirBak, edadMinimaMs, ahoraMs, encontrados);
      continue;
    }
    const esTmp = entrada.name.startsWith('.tmp_') || entrada.name.endsWith('.tmp') || entrada.name.endsWith('.log');
    const esBak = incluirBak && (entrada.name.endsWith('.bak.json') || entrada.name.endsWith('.bak.wav'));
    if (!esTmp && !esBak) continue;
    try {
      const st = fs.statSync(ruta);
      if (edadMinimaMs > 0 && ahoraMs - st.mtimeMs < edadMinimaMs) continue;
      encontrados.push({ ruta, tipo: 'archivo', bytes: st.size });
    } catch {
      // Ignorar si desapareció entre lecturas.
    }
  }
}

/**
 * Limpia logs sueltos en la raíz, temporales en salida/ y cachés de Python en scripts/.
 */
export function limpiarProyecto({
  raiz = RAIZ,
  incluirBak = false,
  incluirFramesCheck = false,
  incluirPublicados = false,
  incluirTerminados = false,
  incluirHuerfanos = false,
  diasAntiguedad = 7,
  edadMinimaMs = 0,
  simular = false,
  silencioso = false,
} = {}) {
  const ahoraMs = Date.now();
  const objetivos = [];
  const rutasRegistradas = new Set();
  const agregarObjetivo = (item) => {
    if (rutasRegistradas.has(item.ruta)) return;
    rutasRegistradas.add(item.ruta);
    objetivos.push(item);
  };

  // 1) Archivos *.log en la raíz del repositorio
  if (fs.existsSync(raiz)) {
    for (const entrada of fs.readdirSync(raiz, { withFileTypes: true })) {
      if (!entrada.isFile()) continue;
      if (!entrada.name.toLowerCase().endsWith('.log')) continue;
      const ruta = path.join(raiz, entrada.name);
      try {
        const st = fs.statSync(ruta);
        if (edadMinimaMs > 0 && ahoraMs - st.mtimeMs < edadMinimaMs) continue;
        objetivos.push({ ruta, tipo: 'archivo', bytes: st.size });
      } catch {
        // Ignorar errores de acceso puntuales.
      }
    }
  }

  // 2) Temporales (.tmp_*, *.tmp, *.log) y opcionalmente *.bak.* en salida/
  const carpetaSalida = path.isAbsolute(CARPETA_SALIDA) ? CARPETA_SALIDA : path.join(raiz, 'salida');
  recolectarEnSalida(carpetaSalida, incluirBak, edadMinimaMs, ahoraMs, objetivos);

  // 3) Carpetas __pycache__ dentro de scripts/
  const carpetaScripts = path.join(raiz, 'scripts');
  if (fs.existsSync(carpetaScripts)) {
    const buscarPycache = (dir) => {
      for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entrada.isDirectory()) continue;
        const ruta = path.join(dir, entrada.name);
        if (entrada.name === '__pycache__') {
          objetivos.push({ ruta, tipo: 'carpeta', bytes: tamanoRuta(ruta) });
        } else {
          buscarPycache(ruta);
        }
      }
    };
    buscarPycache(carpetaScripts);
  }

  // 4) Carpeta frames_check/ en la raíz (solo en limpieza completa o manual)
  if (incluirFramesCheck) {
    const rutaFrames = path.join(raiz, 'frames_check');
    if (fs.existsSync(rutaFrames)) {
      agregarObjetivo({ ruta: rutaFrames, tipo: 'carpeta', bytes: tamanoRuta(rutaFrames) });
    }
  }

  // 5) Cachés regenerables de proyectos publicados o terminados con MP4 (conserva siempre <id>.mp4 y todos los JSON)
  const carpetaProyectos = path.isAbsolute(CARPETA_PROYECTOS) ? CARPETA_PROYECTOS : path.join(raiz, 'proyectos');
  if ((incluirPublicados || incluirTerminados) && fs.existsSync(carpetaSalida)) {
    const { publicados = {} } = incluirPublicados ? (leerRegistro(raiz) || {}) : {};
    const idsCandidatos = new Set(Object.keys(publicados));
    if (incluirTerminados) {
      for (const entrada of fs.readdirSync(carpetaSalida, { withFileTypes: true })) {
        if (!entrada.isDirectory() || entrada.name.startsWith('_') || SALIDA_RESERVADAS.has(entrada.name)) continue;
        const mp4 = path.join(carpetaSalida, entrada.name, `${entrada.name}.mp4`);
        if (fs.existsSync(mp4)) idsCandidatos.add(entrada.name);
      }
    }
    const margenMs = Math.max(0, Number(diasAntiguedad) || 0) * 86_400_000;
    for (const id of idsCandidatos) {
      const dirSal = path.join(carpetaSalida, id);
      if (!fs.existsSync(dirSal)) continue;
      for (const entrada of fs.readdirSync(dirSal, { withFileTypes: true })) {
        if (!entrada.isDirectory() || !SUBCARPETAS_REGENERABLES.has(entrada.name)) continue;
        const ruta = path.join(dirSal, entrada.name);
        try {
          const st = fs.statSync(ruta);
          if (margenMs > 0 && ahoraMs - st.mtimeMs < margenMs) continue;
          agregarObjetivo({ ruta, tipo: 'carpeta', bytes: tamanoRuta(ruta) });
        } catch {
          // Ignorar si desapareció entre lecturas.
        }
      }
    }
  }

  // 6) Carpetas huérfanas en salida/ sin proyecto correspondiente en proyectos/
  if (incluirHuerfanos && fs.existsSync(carpetaSalida)) {
    for (const entrada of fs.readdirSync(carpetaSalida, { withFileTypes: true })) {
      if (!entrada.isDirectory()) continue;
      if (entrada.name.startsWith('_') || SALIDA_RESERVADAS.has(entrada.name)) continue;
      if (fs.existsSync(path.join(carpetaProyectos, entrada.name))) continue;
      const ruta = path.join(carpetaSalida, entrada.name);
      agregarObjetivo({ ruta, tipo: 'carpeta', bytes: tamanoRuta(ruta) });
    }
  }

  const eliminados = [];
  const errores = [];
  let bytesLiberados = 0;

  for (const item of objetivos) {
    if (!simular) {
      try {
        fs.rmSync(item.ruta, { recursive: item.tipo === 'carpeta', force: true });
        eliminados.push({ ruta: rutaRelativaRepo(item.ruta, raiz), tipo: item.tipo, bytes: item.bytes });
        bytesLiberados += item.bytes;
      } catch (err) {
        errores.push({ ruta: rutaRelativaRepo(item.ruta, raiz), mensaje: err.message });
      }
    } else {
      eliminados.push({ ruta: rutaRelativaRepo(item.ruta, raiz), tipo: item.tipo, bytes: item.bytes });
      bytesLiberados += item.bytes;
    }
  }

  const resumen = {
    simular,
    totalEliminados: eliminados.length,
    bytesLiberados,
    mbLiberados: Number((bytesLiberados / (1024 * 1024)).toFixed(2)),
    eliminados,
    errores,
  };

  if (!silencioso) {
    const verbo = simular ? 'Se eliminarían' : 'Eliminados';
    console.log(`[limpiar] ${verbo} ${resumen.totalEliminados} elemento(s) (${resumen.mbLiberados} MB).`);
  }

  return resumen;
}

/**
 * Limpieza automática segura pensada para ejecutarse en segundo plano tras scripts del pipeline.
 * Respeta archivos modificados en los últimos 10 minutos para no interferir con procesos activos.
 */
export function limpiarTemporalesSilencioso() {
  try {
    return limpiarProyecto({
      incluirBak: false,
      incluirFramesCheck: false,
      edadMinimaMs: 10 * 60 * 1000,
      simular: false,
      silencioso: true,
    });
  } catch {
    return null;
  }
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  const res = limpiarProyecto({
    incluirBak: args.completo,
    incluirFramesCheck: args.completo,
    incluirPublicados: args.publicados,
    incluirTerminados: args.terminados,
    incluirHuerfanos: args.huerfanos,
    diasAntiguedad: args.dias,
    edadMinimaMs: 0,
    simular: args.simular,
    silencioso: args.json,
  });
  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
