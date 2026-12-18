// Utilidad de snapshots seguros por proyecto (usable como módulo ES y CLI).
// Acciones: crear, listar, restaurar.
// Respalda guion.json, proyecto.json, proyecto.js, utileria/ y beats/ en:
//   proyectos/<id>/.snapshots/<timestamp>_<etiqueta>/
//
// Uso CLI:
//   node scripts/snapshots.mjs crear --proyecto=<id> [--etiqueta=<texto>] [--descripcion=<texto>] [--json]
//   node scripts/snapshots.mjs listar --proyecto=<id> [--json]
//   node scripts/snapshots.mjs restaurar --proyecto=<id> --snapshot=<nombre> [--respaldo-previo] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { actualizarMapaSilencioso } from './actualizar_mapa.mjs';
import {
  RAIZ_REPO as RAIZ,
  leerJsonOpcional,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ELEMENTOS_RESPALDO = ['guion.json', 'proyecto.json', 'proyecto.js', 'utileria', 'beats'];

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'snapshots.mjs');
}

function resolverCarpetaProyecto(proyecto) {
  const rutas = resolverRutasProyecto(proyecto, RAIZ);
  const { id, carpetaProyecto: carpeta, carpetaSnapshots } = rutas;
  if (!fs.existsSync(carpeta) || !fs.statSync(carpeta).isDirectory()) {
    throw new Error(`No existe el proyecto: proyectos/${id}`);
  }
  return { id, carpeta, carpetaSnapshots };
}

function sanitizarEtiqueta(etiqueta) {
  const base = String(etiqueta || 'manual')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return base || 'manual';
}

function generarTimestamp(fecha = new Date()) {
  const pad = (n, ancho = 2) => String(n).padStart(ancho, '0');
  return (
    `${fecha.getFullYear()}${pad(fecha.getMonth() + 1)}${pad(fecha.getDate())}_` +
    `${pad(fecha.getHours())}${pad(fecha.getMinutes())}${pad(fecha.getSeconds())}_` +
    `${pad(fecha.getMilliseconds(), 3)}`
  );
}

function contarArchivos(ruta) {
  if (!fs.existsSync(ruta)) return 0;
  const stat = fs.statSync(ruta);
  if (stat.isFile()) return 1;
  if (!stat.isDirectory()) return 0;
  let total = 0;
  for (const entrada of fs.readdirSync(ruta, { withFileTypes: true })) {
    total += contarArchivos(path.join(ruta, entrada.name));
  }
  return total;
}

/**
 * Crea un snapshot respaldando guion.json, proyecto.json, proyecto.js, utileria/ y beats/.
 */
export function crearSnapshot({ proyecto, etiqueta = 'manual', descripcion = '' } = {}) {
  const { id, carpeta } = resolverCarpetaProyecto(proyecto);
  const carpetaSnapshots = path.join(carpeta, '.snapshots');
  fs.mkdirSync(carpetaSnapshots, { recursive: true });

  const ahora = new Date();
  const etiquetaLimpia = sanitizarEtiqueta(etiqueta);
  let nombreSnapshot = `${generarTimestamp(ahora)}_${etiquetaLimpia}`;
  let rutaDestino = path.join(carpetaSnapshots, nombreSnapshot);
  let sufijo = 1;
  while (fs.existsSync(rutaDestino)) {
    nombreSnapshot = `${generarTimestamp(ahora)}_${etiquetaLimpia}_${sufijo}`;
    rutaDestino = path.join(carpetaSnapshots, nombreSnapshot);
    sufijo += 1;
  }

  fs.mkdirSync(rutaDestino, { recursive: true });

  const elementosRespaldados = [];
  let archivosTotales = 0;

  for (const elemento of ELEMENTOS_RESPALDO) {
    const origen = path.join(carpeta, elemento);
    if (!fs.existsSync(origen)) continue;
    const destino = path.join(rutaDestino, elemento);
    fs.cpSync(origen, destino, { recursive: true, force: true, preserveTimestamps: true });
    elementosRespaldados.push(elemento);
    archivosTotales += contarArchivos(destino);
  }

  const metadatos = {
    id: nombreSnapshot,
    proyecto: id,
    etiqueta: etiquetaLimpia,
    descripcion: String(descripcion || '').trim(),
    creadoEn: ahora.toISOString(),
    ruta: rutaRelativa(rutaDestino),
    elementos: elementosRespaldados,
    archivosTotales,
  };

  fs.writeFileSync(
    path.join(rutaDestino, 'snapshot.json'),
    `${JSON.stringify(metadatos, null, 2)}\n`,
    'utf8'
  );

  return metadatos;
}

/**
 * Comprueba si el proyecto ya tiene trabajo visual (beats o utilería no autogenerada)
 * y, si no existe un snapshot reciente, crea uno automáticamente antes de reescribir.
 */
export function asegurarSnapshotAntesDeReescribir({
  proyecto,
  motivo = 'auto_pre_reescritura',
  maxEdadMinutos = 60,
  silencioso = false,
} = {}) {
  const { id, carpeta, carpetaSnapshots } = resolverCarpetaProyecto(proyecto);
  const dirBeats = path.join(carpeta, 'beats');
  const dirUtileria = path.join(carpeta, 'utileria');
  const tieneBeats =
    fs.existsSync(dirBeats) && fs.readdirSync(dirBeats).some((f) => /^beat_\d+\.js$/.test(f));
  const tieneUtileria =
    fs.existsSync(dirUtileria) &&
    fs.readdirSync(dirUtileria).some((f) => f.endsWith('.js') && f !== 'anclasPalabras.js');

  if (!tieneBeats && !tieneUtileria) {
    return { creado: false, motivo: 'proyecto_sin_visual_previo', snapshot: null };
  }

  // Verificar si ya existe un snapshot reciente
  if (fs.existsSync(carpetaSnapshots)) {
    const limiteMs = Date.now() - Math.max(1, maxEdadMinutos) * 60 * 1000;
    const recientes = fs
      .readdirSync(carpetaSnapshots, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => ({ nombre: e.name, mtimeMs: fs.statSync(path.join(carpetaSnapshots, e.name)).mtimeMs }))
      .filter((s) => s.mtimeMs >= limiteMs)
      .sort((a, b) => b.mtimeMs - a.mtimeMs);
    if (recientes.length > 0) {
      return { creado: false, motivo: 'snapshot_reciente_existente', snapshot: recientes[0].nombre };
    }
  }

  const snap = crearSnapshot({
    proyecto: id,
    etiqueta: motivo,
    descripcion: `Respaldo automático obligatorio antes de modificar beats/utilería (${motivo}).`,
  });
  if (!silencioso) {
    console.log(`[snapshots] Respaldo automático creado antes de reescribir "${id}": ${snap.id} (${snap.archivosTotales} archivos)`);
  }
  return { creado: true, motivo: 'creado_automaticamente', snapshot: snap.id };
}

/**
 * Lista los snapshots disponibles de un proyecto ordenados del más reciente al más antiguo.
 */
export function listarSnapshots({ proyecto } = {}) {
  const { id, carpeta } = resolverCarpetaProyecto(proyecto);
  const carpetaSnapshots = path.join(carpeta, '.snapshots');
  if (!fs.existsSync(carpetaSnapshots)) {
    return { proyecto: id, total: 0, snapshots: [] };
  }

  const entradas = fs
    .readdirSync(carpetaSnapshots, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => {
      const rutaSnap = path.join(carpetaSnapshots, e.name);
      const meta = leerJsonOpcional(path.join(rutaSnap, 'snapshot.json'));
      const stat = fs.statSync(rutaSnap);
      return {
        id: e.name,
        proyecto: id,
        etiqueta: meta?.etiqueta || e.name.split('_').slice(3).join('_') || 'sin_etiqueta',
        descripcion: meta?.descripcion || '',
        creadoEn: meta?.creadoEn || stat.mtime.toISOString(),
        ruta: rutaRelativa(rutaSnap),
        elementos:
          Array.isArray(meta?.elementos)
            ? meta.elementos
            : ELEMENTOS_RESPALDO.filter((el) => fs.existsSync(path.join(rutaSnap, el))),
        archivosTotales: meta?.archivosTotales ?? contarArchivos(rutaSnap),
      };
    })
    .sort((a, b) => b.id.localeCompare(a.id));

  return {
    proyecto: id,
    total: entradas.length,
    snapshots: entradas,
  };
}

/**
 * Restaura un snapshot previamente creado dentro de proyectos/<id>/.snapshots/.
 */
export function restaurarSnapshot({ proyecto, snapshot, crearRespaldoPrevio = false } = {}) {
  const { id, carpeta } = resolverCarpetaProyecto(proyecto);
  if (!snapshot || typeof snapshot !== 'string' || !snapshot.trim()) {
    throw new Error('Debes indicar el nombre del snapshot a restaurar (--snapshot=<id>).');
  }
  const nombreLimpio = snapshot.trim();
  if (nombreLimpio.includes('..') || nombreLimpio.includes('/') || nombreLimpio.includes('\\')) {
    throw new Error(`Nombre de snapshot inválido: "${snapshot}".`);
  }

  const carpetaSnapshots = path.join(carpeta, '.snapshots');
  const rutaOrigen = path.resolve(carpetaSnapshots, nombreLimpio);
  if (!rutaOrigen.startsWith(carpetaSnapshots + path.sep) || !fs.existsSync(rutaOrigen)) {
    throw new Error(`Snapshot no encontrado: ${nombreLimpio} en proyectos/${id}/.snapshots/`);
  }

  let respaldoPrevio = null;
  if (crearRespaldoPrevio) {
    respaldoPrevio = crearSnapshot({
      proyecto: id,
      etiqueta: 'pre_restauracion',
      descripcion: `Respaldo automático antes de restaurar ${nombreLimpio}`,
    });
  }

  const restaurados = [];
  for (const elemento of ELEMENTOS_RESPALDO) {
    const origen = path.join(rutaOrigen, elemento);
    const destino = path.join(carpeta, elemento);
    if (!fs.existsSync(origen)) continue;

    const esDirectorio = fs.statSync(origen).isDirectory();
    if (esDirectorio && fs.existsSync(destino)) {
      fs.rmSync(destino, { recursive: true, force: true });
    }
    fs.cpSync(origen, destino, { recursive: true, force: true, preserveTimestamps: true });
    restaurados.push(elemento);
  }

  actualizarMapaSilencioso();

  return {
    ok: true,
    proyecto: id,
    snapshot: nombreLimpio,
    rutaSnapshot: rutaRelativa(rutaOrigen),
    elementosRestaurados: restaurados,
    respaldoPrevio,
    restauradoEn: new Date().toISOString(),
  };
}

function parsearArgs(argv) {
  const posicionales = [];
  const flags = {};
  for (const arg of argv) {
    if (arg === '--json' || arg === '--respaldo-previo') {
      flags[arg] = true;
      continue;
    }
    const idx = arg.indexOf('=');
    if (arg.startsWith('--') && idx !== -1) {
      flags[arg.slice(0, idx)] = arg.slice(idx + 1).trim();
    } else if (!arg.startsWith('--')) {
      posicionales.push(arg.trim());
    }
  }

  const accion = (posicionales[0] || flags['--accion'] || '').toLowerCase();
  const proyecto = flags['--proyecto'] || posicionales[1] || null;
  const tercero = posicionales[2] || null;

  return {
    accion,
    proyecto,
    etiqueta: flags['--etiqueta'] || (accion === 'crear' ? tercero : null) || 'manual',
    descripcion: flags['--descripcion'] || '',
    snapshot: flags['--snapshot'] || (accion === 'restaurar' ? tercero : null),
    crearRespaldoPrevio: flags['--respaldo-previo'] === true,
    json: flags['--json'] === true,
  };
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  try {
    let resultado;
    if (args.accion === 'crear') {
      resultado = crearSnapshot({
        proyecto: args.proyecto,
        etiqueta: args.etiqueta,
        descripcion: args.descripcion,
      });
      if (!args.json) {
        console.log(
          `[snapshots] Creado: ${resultado.id} (${resultado.archivosTotales} archivos en ${resultado.ruta})`
        );
      }
    } else if (args.accion === 'listar') {
      resultado = listarSnapshots({ proyecto: args.proyecto });
      if (!args.json) {
        if (resultado.total === 0) {
          console.log(`[snapshots] No hay snapshots para ${resultado.proyecto}.`);
        } else {
          console.log(`[snapshots] ${resultado.total} snapshot(s) en ${resultado.proyecto}:`);
          for (const s of resultado.snapshots) {
            console.log(`  - ${s.id} (${s.creadoEn}) [${s.elementos.join(', ')}]`);
          }
        }
      }
    } else if (args.accion === 'restaurar') {
      resultado = restaurarSnapshot({
        proyecto: args.proyecto,
        snapshot: args.snapshot,
        crearRespaldoPrevio: args.crearRespaldoPrevio,
      });
      if (!args.json) {
        console.log(
          `[snapshots] Restaurado ${resultado.snapshot} en ${resultado.proyecto} (${resultado.elementosRestaurados.join(', ')}).`
        );
      }
    } else {
      throw new Error(
        'Acción inválida. Usa: node scripts/snapshots.mjs <crear|listar|restaurar> --proyecto=<id> [...]'
      );
    }

    if (args.json) {
      console.log(JSON.stringify(resultado, null, 2));
    }
  } catch (error) {
    if (args.json) {
      console.log(JSON.stringify({ ok: false, error: error.message }));
    } else {
      console.error('[snapshots] Error:', error.message);
    }
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
