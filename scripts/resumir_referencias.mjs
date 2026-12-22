// Resume `referencias/` en un JSON compacto para que los agentes IA no lean
// imágenes, videos ni JSON crudos (ahorro directo de tokens de entrada).
//
// Uso CLI:
//   node scripts/resumir_referencias.mjs
//   node scripts/resumir_referencias.mjs --json
//   node scripts/resumir_referencias.mjs --salida=salida/_agente/referencias_indice.json
//   node scripts/resumir_referencias.mjs --sin-ffprobe --max=500
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const RUTA_REFERENCIAS = fs.existsSync(path.join(RAIZ, 'Referencias'))
  ? path.join(RAIZ, 'Referencias')
  : path.join(RAIZ, 'referencias');
const RUTA_SALIDA_DEFECTO = path.join(RAIZ, 'salida', '_agente', 'referencias_indice.json');

const EXT_IMAGEN = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const EXT_VIDEO = new Set(['.mp4', '.webm', '.mov', '.mkv']);
const EXT_AUDIO = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.flac']);

function parsearArgs(argv) {
  const args = { json: false, salida: RUTA_SALIDA_DEFECTO, ffprobe: true, max: 2000 };
  for (const a of argv) {
    if (a === '--json') args.json = true;
    else if (a === '--sin-ffprobe') args.ffprobe = false;
    else if (a.startsWith('--salida=')) args.salida = path.resolve(a.slice('--salida='.length));
    else if (a.startsWith('--max=')) args.max = Math.max(1, Number(a.slice('--max='.length)) || 2000);
  }
  return args;
}

function listarArchivos(dir) {
  const salida = [];
  const pila = [dir];
  while (pila.length) {
    const actual = pila.pop();
    let entradas;
    try {
      entradas = fs.readdirSync(actual, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entradas) {
      const ruta = path.join(actual, e.name);
      if (e.isDirectory()) pila.push(ruta);
      else if (e.isFile()) salida.push(ruta);
    }
  }
  return salida;
}

function dimensionesImagen(ruta) {
  try {
    const buf = fs.readFileSync(ruta);
    if (buf.length < 24) return null;
    const ext = path.extname(ruta).toLowerCase();
    if (ext === '.png' && buf.toString('ascii', 1, 4) === 'PNG') {
      return { ancho: buf.readUInt32BE(16), alto: buf.readUInt32BE(20) };
    }
    if (ext === '.jpg' || ext === '.jpeg') {
      let i = 2;
      while (i < buf.length - 9) {
        if (buf[i] !== 0xff) { i += 1; continue; }
        const marcador = buf[i + 1];
        const largo = buf.readUInt16BE(i + 2);
        if (marcador >= 0xc0 && marcador <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marcador)) {
          return { alto: buf.readUInt16BE(i + 5), ancho: buf.readUInt16BE(i + 7) };
        }
        i += 2 + largo;
      }
    }
  } catch {
    // Archivo ilegible: se resume solo con tamaño.
  }
  return null;
}

function duracionMedia(ruta) {
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ruta],
    { encoding: 'utf8', windowsHide: true, timeout: 15000 }
  );
  if (r.status !== 0) return null;
  const n = Number(String(r.stdout).trim());
  return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
}

function resumirJson(ruta) {
  try {
    const datos = JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
    if (Array.isArray(datos)) return { tipo: 'array', elementos: datos.length };
    if (datos && typeof datos === 'object') {
      const claves = Object.keys(datos);
      return { tipo: 'objeto', claves: claves.slice(0, 12), totalClaves: claves.length };
    }
    return { tipo: typeof datos };
  } catch {
    return { tipo: 'json_invalido' };
  }
}

/**
 * Construye el índice compacto de referencias.
 */
export function resumirReferencias({ salida = RUTA_SALIDA_DEFECTO, ffprobe = true, max = 2000, silencioso = false } = {}) {
  if (!fs.existsSync(RUTA_REFERENCIAS)) {
    throw new Error(`No existe la carpeta de referencias: ${RUTA_REFERENCIAS}`);
  }
  const rutas = listarArchivos(RUTA_REFERENCIAS).sort();
  const archivos = [];
  const porExtension = {};
  const porCarpeta = {};
  let bytesTotal = 0;

  for (const ruta of rutas.slice(0, max)) {
    const stat = fs.statSync(ruta);
    const ext = path.extname(ruta).toLowerCase() || '(sin extensión)';
    const rel = path.relative(RAIZ, ruta).replace(/\\/g, '/');
    const carpeta = path.relative(RUTA_REFERENCIAS, path.dirname(ruta)).split(path.sep)[0] || '.';
    bytesTotal += stat.size;

    if (!porExtension[ext]) porExtension[ext] = { archivos: 0, bytes: 0 };
    porExtension[ext].archivos += 1;
    porExtension[ext].bytes += stat.size;
    if (!porCarpeta[carpeta]) porCarpeta[carpeta] = { archivos: 0, bytes: 0 };
    porCarpeta[carpeta].archivos += 1;
    porCarpeta[carpeta].bytes += stat.size;

    const item = { ruta: rel, ext, bytes: stat.size };
    if (ext === '.json') item.resumen = resumirJson(ruta);
    else if (EXT_IMAGEN.has(ext)) {
      const dim = dimensionesImagen(ruta);
      if (dim) Object.assign(item, dim);
    } else if (ffprobe && (EXT_VIDEO.has(ext) || EXT_AUDIO.has(ext))) {
      const duracion = duracionMedia(ruta);
      if (duracion !== null) item.duracionSeg = duracion;
    }
    archivos.push(item);
  }

  const indice = {
    version: 'referencias_indice/1',
    generadoEn: new Date().toISOString(),
    raiz: 'referencias/',
    totalArchivos: rutas.length,
    resumidos: archivos.length,
    truncado: rutas.length > archivos.length,
    bytesTotal,
    porExtension,
    porCarpeta,
    archivos,
  };

  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.writeFileSync(salida, `${JSON.stringify(indice, null, 2)}\n`, 'utf8');
  if (!silencioso) {
    console.log(
      `[referencias] ${indice.resumidos}/${indice.totalArchivos} archivo(s) · ${(bytesTotal / 1024 / 1024).toFixed(1)} MB -> ${path.relative(RAIZ, salida)}`
    );
  }
  return { ruta: salida, indice };
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  try {
    const { indice } = resumirReferencias({
      salida: args.salida,
      ffprobe: args.ffprobe,
      max: args.max,
      silencioso: args.json,
    });
    if (args.json) {
      console.log(
        JSON.stringify(
          {
            totalArchivos: indice.totalArchivos,
            resumidos: indice.resumidos,
            bytesTotal: indice.bytesTotal,
            porExtension: indice.porExtension,
          },
          null,
          2
        )
      );
    }
  } catch (error) {
    console.error('[referencias] Error:', error.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ejecutarCLI();
}
