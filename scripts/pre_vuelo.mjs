// Pre-vuelo sin IA: valida sintaxis, imports, JSON y salud del repositorio
// ANTES de invocar a cualquier agente. Todo lo que detecta aquí cuesta 0 tokens.
//
// Uso CLI:
//   node scripts/pre_vuelo.mjs                       (revisión completa del repo)
//   node scripts/pre_vuelo.mjs --proyecto=<id>       (solo un proyecto + núcleo)
//   node scripts/pre_vuelo.mjs --solo-sintaxis       (chequeo rápido de sintaxis)
//   node scripts/pre_vuelo.mjs --estricto --json     (falla también por avisos)
//   node scripts/pre_vuelo.mjs --sin-cache           (ignora la caché de sintaxis)
import { errorDeFoto } from '../motor/fotografias.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import {
  cargarLimitesDuros,
  resolverPerfilProyecto,
  normalizarNombrePerfil,
  estimarDuracionGuion,
  auditarSfxGuion,
  revisarMusicaAjena,
  esProyectoLegado,
} from './limites_duros.mjs';
import { cargarActuaciones, validarSegmentosBeat } from './actuaciones.mjs';
import { auditarLintBeats } from './lint_beats.mjs';
import { detectarModoDeclarativo, leerEscenasProyecto } from './nucleo_proyectos.mjs';
import { validarEscenasJson } from './esquema_escenas.mjs';
import { TEMAS } from '../motor/temas.js';
import { POSTPROCESO_PRESETS } from '../motor/postProceso.js';
import { motivoPrediccion } from './lazo.mjs';
import { REGLAS_PREVUELO_DE_TEXTO, revisaDueno } from './pasos.mjs';
import { PROVEEDORES_VOZ } from './proveedores_voz/registro.mjs';

const ejecutarProceso = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const CARPETA_CACHE = path.join(RAIZ, 'salida', '_pre_vuelo');
const RUTA_CACHE = path.join(CARPETA_CACHE, 'cache_sintaxis.json');
const VERSION_CACHE = 2;

const CARPETAS_IGNORADAS = new Set([
  'node_modules',
  '.git',
  '.snapshots',
  'salida',
  'dist',
  '__pycache__',
  'referencias',
]);

const EXTENSIONES_JS = new Set(['.js', '.mjs']);
const ALIAS = {
  '@motor': path.join(RAIZ, 'motor'),
  '@libreria': path.join(RAIZ, 'libreria'),
  '@proyectos': path.join(RAIZ, 'proyectos'),
};
const DOCS_BASE = new Set([
  'AGENTS.md',
  'README.md',
  'APRENDIZAJES.md',
  'RENDIMIENTO.md',
]);

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'pre_vuelo.mjs');
}

function parsearArgs(argv) {
  const args = {
    proyecto: null,
    soloSintaxis: false,
    estricto: false,
    json: false,
    sinCache: false,
    silencioso: false,
    conQa: false,
  };
  for (const a of argv) {
    if (a === '--solo-sintaxis') args.soloSintaxis = true;
    else if (a === '--estricto') args.estricto = true;
    else if (a === '--json') args.json = true;
    else if (a === '--sin-cache') args.sinCache = true;
    else if (a === '--con-qa') args.conQa = true;
    else if (a === '--silencioso' || a === '--quiet') args.silencioso = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
  }
  return args;
}

function rutaRelativa(ruta) {
  return path.relative(RAIZ, ruta).split(path.sep).join('/');
}

function leerJsonOpcional(ruta) {
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

function listarArchivos(carpeta, extensiones) {
  if (!fs.existsSync(carpeta)) return [];
  const lista = [];
  const recorrer = (dir) => {
    let entradas = [];
    try {
      entradas = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entrada of entradas) {
      if (CARPETAS_IGNORADAS.has(entrada.name)) continue;
      const abs = path.join(dir, entrada.name);
      if (entrada.isDirectory()) {
        recorrer(abs);
      } else if (entrada.name === 'main.js' && abs.endsWith(path.join('motor', 'web', 'main.js'))) {
        continue; // lo genera el montaje de Flash 3D: se revisa su origen, escenas.js
      } else if (extensiones.has(path.extname(entrada.name).toLowerCase())) {
        lista.push(abs);
      }
    }
  };
  recorrer(carpeta);
  return lista;
}

/** Recorre un array con un límite de concurrencia fijo. */
async function enParalelo(items, limite, fn) {
  const resultados = new Array(items.length);
  let indice = 0;
  const trabajadores = Array.from(
    { length: Math.max(1, Math.min(limite, items.length)) },
    async () => {
      while (indice < items.length) {
        const actual = indice++;
        resultados[actual] = await fn(items[actual], actual);
      }
    }
  );
  await Promise.all(trabajadores);
  return resultados;
}

function hashContenido(contenido) {
  return crypto.createHash('sha1').update(contenido).digest('hex').slice(0, 16);
}

function leerCacheSintaxis() {
  const cache = leerJsonOpcional(RUTA_CACHE);
  if (!cache || cache.version !== VERSION_CACHE || !cache.archivos) return { archivos: {} };
  return cache;
}

function guardarCacheSintaxis(cache) {
  try {
    fs.mkdirSync(CARPETA_CACHE, { recursive: true });
    fs.writeFileSync(RUTA_CACHE, `${JSON.stringify(cache, null, 2)}\n`, 'utf8');
  } catch {
    // La caché es una optimización: si falla, el pre-vuelo sigue funcionando.
  }
}

/** Verifica la sintaxis de un archivo con `node --check`. */
async function verificarSintaxis(abs) {
  try {
    await ejecutarProceso(process.execPath, ['--check', abs], {
      windowsHide: true,
      timeout: 30000,
      maxBuffer: 1024 * 1024,
    });
    return { ok: true, error: null };
  } catch (error) {
    const salida = String(error.stderr || error.message || '').trim();
    // Fragmentos que se inyectan en la página (`fotos --codigo=`): son el cuerpo de una función, con `return` suelto.
    if (salida.includes('Illegal return statement')) {
      try {
        new vm.Script(`(async () => {${fs.readFileSync(abs, 'utf8')}\n})`);
        return { ok: true, error: null };
      } catch { /* además del return hay otro error: se informa el original */ }
    }
    const lineas = salida.split(/\r?\n/).filter(Boolean).slice(0, 5);
    return { ok: false, error: lineas.join(' ') || 'Error de sintaxis desconocido.' };
  }
}

async function revisarSintaxis(archivos, { sinCache, concurrencia = 4 }) {
  const cachePrevia = sinCache ? { archivos: {} } : leerCacheSintaxis();
  const cacheNueva = { version: VERSION_CACHE, archivos: {} };
  const propiedades = new Set();
  const fallos = [];
  const pendientes = [];
  let reutilizados = 0;

  for (const abs of archivos) {
    propiedades.add(abs);
    try {
      const contenido = fs.readFileSync(abs, 'utf8');
      const hash = hashContenido(contenido);
      const rel = rutaRelativa(abs);
      const previo = cachePrevia.archivos[rel];
      if (previo && previo.hash === hash) {
        cacheNueva.archivos[rel] = previo;
        reutilizados += 1;
        if (!previo.ok) fallos.push({ archivo: rel, error: previo.error });
      } else {
        pendientes.push({ abs, rel, hash });
      }
    } catch (error) {
      fallos.push({ archivo: rutaRelativa(abs), error: error.message });
    }
  }

  const resultados = await enParalelo(pendientes, concurrencia, (tarea) => verificarSintaxis(tarea.abs));
  pendientes.forEach((tarea, i) => {
    const resultado = resultados[i];
    cacheNueva.archivos[tarea.rel] = { hash: tarea.hash, ok: resultado.ok, error: resultado.error };
    if (!resultado.ok) fallos.push({ archivo: tarea.rel, error: resultado.error });
  });

  // Conservar entradas de archivos que hoy no entran en el alcance (p. ej. --proyecto).
  for (const [rel, info] of Object.entries(cachePrevia.archivos)) {
    if (!cacheNueva.archivos[rel] && !propiedades.has(path.join(RAIZ, rel))) {
      cacheNueva.archivos[rel] = info;
    }
  }

  guardarCacheSintaxis(cacheNueva);
  return { fallos, reutilizados, revisados: archivos.length };
}

const REGEX_IMPORT = /(?:^|[\s;}])(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;
const REGEX_IMPORT_DINAMICO = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

/** Quita comentarios y plantillas de texto para no confundir imports generados como código. */
function limpiarParaImports(texto) {
  return texto
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
    .replace(/`(?:\\[\s\S]|[^`\\])*`/g, '``');
}

function extraerEspecificadores(contenido) {
  const limpio = limpiarParaImports(contenido);
  const encontrados = new Set();
  for (const regex of [REGEX_IMPORT, REGEX_IMPORT_DINAMICO]) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(limpio)) !== null) encontrados.add(m[1]);
  }
  return [...encontrados];
}

function existeArchivo(base) {
  return fs.existsSync(base) && fs.statSync(base).isFile();
}

/** Resuelve un import relativo o con alias de Vite a una ruta real. */
function resolverImport(especificador, archivoOrigen) {
  // Vite permite sufijos como `?raw`, `?url`, `?inline`; para resolver el archivo se ignoran.
  const limpio = especificador.split('?')[0].split('#')[0];
  if (
    limpio.startsWith('node:') ||
    limpio.startsWith('http:') ||
    limpio.startsWith('https:') ||
    limpio.startsWith('data:')
  ) {
    return { ok: true, tipo: 'externo' };
  }

  let base = null;
  for (const [alias, carpeta] of Object.entries(ALIAS)) {
    if (limpio === alias || limpio.startsWith(`${alias}/`)) {
      const resto = limpio.slice(alias.length).replace(/^\//, '');
      base = path.join(carpeta, resto);
      break;
    }
  }
  if (!base && limpio.startsWith('.')) {
    base = path.resolve(path.dirname(archivoOrigen), limpio);
  }
  if (!base) return { ok: true, tipo: 'paquete' };

  // Flash 3D: escenas.js se monta dentro de motor/web/main.js, así que sus rutas parten de motor/web/.
  if (limpio.startsWith('.') && /^escenas\w*\.js$/.test(path.basename(archivoOrigen))) {
    const carpeta = path.dirname(archivoOrigen);
    const web = [path.join(carpeta, 'web'), path.join(carpeta, 'motor', 'web')].find((d) => fs.existsSync(d));
    if (web && existeArchivo(path.resolve(web, limpio))) return { ok: true, tipo: 'archivo' };
  }

  if (existeArchivo(base)) return { ok: true, tipo: 'archivo' };
  for (const ext of ['.js', '.mjs', '.json', '.css', '.html']) {
    if (existeArchivo(`${base}${ext}`)) return { ok: true, tipo: 'archivo' };
  }
  for (const indice of ['index.js', 'index.mjs', 'index.json']) {
    if (existeArchivo(path.join(base, indice))) return { ok: true, tipo: 'archivo' };
  }
  return { ok: false, ruta: base };
}

function revisarImports(archivos) {
  const paquete = leerJsonOpcional(path.join(RAIZ, 'package.json')) || {};
  const dependencias = new Set([
    ...Object.keys(paquete.dependencies || {}),
    ...Object.keys(paquete.devDependencies || {}),
  ]);
  const fallos = [];

  for (const abs of archivos) {
    let contenido;
    try {
      contenido = fs.readFileSync(abs, 'utf8');
    } catch {
      continue;
    }
    for (const especificador of extraerEspecificadores(contenido)) {
      const resultado = resolverImport(especificador, abs);
      if (!resultado.ok) {
        fallos.push({
          archivo: rutaRelativa(abs),
          import: especificador,
          error: `No existe: ${rutaRelativa(resultado.ruta)}`,
        });
        continue;
      }
      if (resultado.tipo === 'paquete') {
        const nombre = especificador.startsWith('@')
          ? especificador.split('/').slice(0, 2).join('/')
          : especificador.split('/')[0];
        if (!dependencias.has(nombre) && !fs.existsSync(path.join(RAIZ, 'node_modules', nombre))) {
          fallos.push({
            archivo: rutaRelativa(abs),
            import: especificador,
            error: `Paquete no declarado en package.json: ${nombre}`,
          });
        }
      }
    }
  }
  return fallos;
}

function revisarJson() {
  const rutas = [
    path.join(RAIZ, 'package.json'),
  ];
  const proyectos = path.join(RAIZ, 'proyectos');
  if (fs.existsSync(proyectos)) {
    for (const entrada of fs.readdirSync(proyectos, { withFileTypes: true })) {
      if (!entrada.isDirectory()) continue;
      const carpeta = path.join(proyectos, entrada.name);
      if (entrada.name === '_pruebas') {
        for (const sub of fs.readdirSync(carpeta, { withFileTypes: true })) {
          if (sub.isDirectory()) rutas.push(...listarArchivos(path.join(carpeta, sub.name), new Set(['.json'])));
        }
      } else {
        rutas.push(...listarArchivos(carpeta, new Set(['.json'])));
      }
    }
  }
  const interfaz = path.join(RAIZ, 'interfaz');
  if (fs.existsSync(interfaz)) {
    for (const archivo of fs.readdirSync(interfaz, { withFileTypes: true })) {
      if (archivo.isFile() && archivo.name.endsWith('.json')) rutas.push(path.join(interfaz, archivo.name));
    }
  }

  const fallos = [];
  for (const ruta of new Set(rutas)) {
    try {
      const stat = fs.statSync(ruta);
      if (stat.size > 2 * 1024 * 1024) continue;
      JSON.parse(fs.readFileSync(ruta, 'utf8'));
    } catch (error) {
      fallos.push({ archivo: rutaRelativa(ruta), error: error.message.slice(0, 160) });
    }
  }
  return fallos;
}

function normalizarNombreProyecto(nombre) {
  return nombre
    .toLowerCase()
    .replace(/-/g, '_')
    .replace(/_v\d+$/, '')
    .replace(/_+/g, '_');
}

let _nombresLibreria = null;
function nombresDeLibreria() {
  if (_nombresLibreria) return _nombresLibreria;
  const nombres = new Set();
  const pila = [path.join(RAIZ, 'libreria')];
  while (pila.length) {
    const dir = pila.pop();
    if (!fs.existsSync(dir)) continue;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const ruta = path.join(dir, e.name);
      if (e.isDirectory()) pila.push(ruta);
      else if (/\.m?js$/.test(e.name)) nombres.add(e.name);
    }
  }
  _nombresLibreria = nombres;
  return nombres;
}

/** Avisa si un proyecto copia en utileria/ módulos que ya existen en libreria/. */
function revisarSombreadoUtileria(proyecto) {
  const dir = path.join(RAIZ, 'proyectos', proyecto, 'utileria');
  if (!fs.existsSync(dir)) return [];
  const lib = nombresDeLibreria();
  const sombreados = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.js') && f !== 'anclasPalabras.js' && lib.has(f))
    .sort();
  if (!sombreados.length) return [];
  return [
    `utileria/ sombrea ${sombreados.length} módulo(s) de libreria/: ${sombreados.join(', ')}. ` +
      `Importa @libreria/... en vez de copiar (npm run diagnostico:utileria).`,
  ];
}

function revisarHigiene() {
  const avisos = [];
  const carpetaProyectos = path.join(RAIZ, 'proyectos');
  const ids = [];
  if (fs.existsSync(carpetaProyectos)) {
    for (const entrada of fs.readdirSync(carpetaProyectos, { withFileTypes: true })) {
      if (!entrada.isDirectory() || entrada.name.startsWith('.')) continue;
      if (entrada.name === '_pruebas') {
        for (const sub of fs.readdirSync(path.join(carpetaProyectos, entrada.name), { withFileTypes: true })) {
          if (sub.isDirectory()) ids.push(`_pruebas/${sub.name}`);
        }
      } else {
        ids.push(entrada.name);
      }
    }
  }

  const grupos = new Map();
  for (const id of ids) {
    const clave = normalizarNombreProyecto(path.basename(id));
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave).push(id);
  }
  for (const [clave, lista] of grupos) {
    if (lista.length > 1) {
      avisos.push(
        `Proyectos duplicados (misma idea: ${clave}): ${lista.join(', ')}. Consolida o archiva uno para no confundir al agente.`
      );
    }
  }

  const carpetaSalida = path.join(RAIZ, 'salida');
  if (fs.existsSync(carpetaSalida)) {
    const idsSet = new Set(ids);
    const artefactosSueltos = new Set(['ideas']);
    for (const entrada of fs.readdirSync(carpetaSalida, { withFileTypes: true })) {
      if (!entrada.isDirectory() || entrada.name.startsWith('_')) continue;
      if (artefactosSueltos.has(entrada.name)) continue;
      if (!idsSet.has(entrada.name)) {
        avisos.push(`Salida huérfana sin proyecto: salida/${entrada.name}/ (se borra con npm run limpiar -- --huerfanos).`);
      }
    }
  }

  for (const archivo of fs.readdirSync(RAIZ, { withFileTypes: true })) {
    if (archivo.isFile() && archivo.name.endsWith('.md') && !DOCS_BASE.has(archivo.name)) {
      avisos.push(`Documento raíz no canónico: ${archivo.name} (puede estar desactualizado y confundir al agente).`);
    }
  }

  return avisos;
}

function alcanceArchivos(proyecto) {
  const archivos = [];
  for (const carpeta of ['motor', 'libreria', 'scripts', 'interfaz']) {
    archivos.push(...listarArchivos(path.join(RAIZ, carpeta), EXTENSIONES_JS));
  }
  const proyectos = path.join(RAIZ, 'proyectos');
  if (fs.existsSync(proyectos)) {
    const dirigidos = proyecto ? [proyecto] : null;
    const limitesLegado = cargarLimitesDuros();
    for (const entrada of fs.readdirSync(proyectos, { withFileTypes: true })) {
      if (!entrada.isDirectory() || CARPETAS_IGNORADAS.has(entrada.name)) continue;
      if (dirigidos && !dirigidos.includes(entrada.name)) continue;
      // En la revisión global no se evalúan proyectos legados existentes: las reglas nuevas son para videos nuevos.
      if (!dirigidos && esProyectoLegado(entrada.name, limitesLegado)) continue;
      const base = path.join(proyectos, entrada.name);
      archivos.push(...listarArchivos(base, EXTENSIONES_JS));
      if (entrada.name === '_pruebas' && !dirigidos) {
        for (const sub of fs.readdirSync(base, { withFileTypes: true })) {
          if (sub.isDirectory()) archivos.push(...listarArchivos(path.join(base, sub.name), EXTENSIONES_JS));
        }
      }
    }
  }
  const vite = path.join(RAIZ, 'vite.config.mjs');
  if (fs.existsSync(vite)) archivos.push(vite);
  return [...new Set(archivos)];
}

/**
 * Ejecuta la auditoría QA del proyecto (sin IA) y resume las reglas que fallan.
 * Es opcional (`--con-qa`) porque necesita audio/tiempos ya generados.
 */
async function ejecutarQaProyecto(proyecto) {
  const rutaQa = path.join(__dirname, 'auditoria_qa.mjs');
  try {
    const { stdout } = await ejecutarProceso(
      process.execPath,
      [rutaQa, `--proyecto=${proyecto}`, '--json'],
      { windowsHide: true, timeout: 180000, maxBuffer: 16 * 1024 * 1024 }
    );
    const inicio = stdout.indexOf('{');
    if (inicio < 0) return { ok: false, error: 'La auditoría no devolvió JSON.', reglas: [] };
    const datos = JSON.parse(stdout.slice(inicio));
    const reglas = (datos.reglas || [])
      .filter((r) => r.estado !== 'aprobado')
      .map((r) => ({ id: r.id_regla, estado: r.estado, mensaje: String(r.mensaje || '').slice(0, 140) }));
    return {
      ok: reglas.length === 0,
      resumen: datos.resumen || null,
      reglas,
    };
  } catch (error) {
    const salida = String(error.stdout || '');
    const inicio = salida.indexOf('{');
    if (inicio >= 0) {
      try {
        const datos = JSON.parse(salida.slice(inicio));
        const reglas = (datos.reglas || [])
          .filter((r) => r.estado !== 'aprobado')
          .map((r) => ({ id: r.id_regla, estado: r.estado, mensaje: String(r.mensaje || '').slice(0, 140) }));
        return { ok: reglas.length === 0, resumen: datos.resumen || null, reglas };
      } catch {
        // Cae al error genérico.
      }
    }
    return { ok: false, error: error.message.split('\n')[0], reglas: [] };
  }
}

function coincidePatronArchivo(nombre, patron) {
  const rx = new RegExp('^' + patron.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');
  return rx.test(nombre);
}

/**
 * Valida `guion.json` y archivos prohibidos de un proyecto contra `reglas/limites_duros.json`.
 */
export function revisarGuionProyecto(proyecto) {
  const fallos = revisarGuion(proyecto);
  return revisaDueno(proyecto, 'guion') ? fallos.filter((f) => !REGLAS_PREVUELO_DE_TEXTO.has(f.regla)) : fallos;
}

function revisarGuion(proyecto) {
  const fallos = [];
  if (!proyecto) return fallos;
  const dirProyecto = path.join(RAIZ, 'proyectos', proyecto);
  const rutaGuion = path.join(dirProyecto, 'guion.json');
  const guion = leerJsonOpcional(rutaGuion);
  if (!guion) return fallos;

  const faltaPrediccion = motivoPrediccion(proyecto);
  if (faltaPrediccion) fallos.push({ regla: 'lazo_sin_prediccion', archivo: `proyectos/${proyecto}/prediccion.json`, error: faltaPrediccion });

  const limitesBase = cargarLimitesDuros();
  const rutaProyectoJson = path.join(dirProyecto, 'proyecto.json');
  const proyectoJson = leerJsonOpcional(rutaProyectoJson);
  const { nombrePerfil, perfil, limitesEfectivos: limites } = resolverPerfilProyecto({
    guion,
    proyectoJson,
    limites: limitesBase,
    proyectoId: proyecto,
  });
  const relGuion = rutaRelativa(rutaGuion);

  // Micro-segmentos opcionales por beat (`segmentos`): actuación del catálogo cerrado, concatenación, pausaPostSeg.
  // Se valida siempre (incluidos proyectos `_pruebas`); los beats sin `segmentos` no cambian.
  const actuacionesVocales = cargarActuaciones(RAIZ);
  for (const beat of Array.isArray(guion.beats) ? guion.beats : []) {
    for (const errorSeg of validarSegmentosBeat(beat, actuacionesVocales)) {
      fallos.push({ regla: 'guion_segmentos', archivo: relGuion, error: errorSeg });
    }
  }

  // Validación de motor de voz opcional (`voz.motor`) contra `PROVEEDORES_VOZ`.
  if (guion?.voz?.motor !== undefined && guion.voz.motor !== null) {
    const motorClave = String(guion.voz.motor).trim().toLowerCase();
    if (!PROVEEDORES_VOZ[motorClave]) {
      fallos.push({
        regla: 'guion_motor_voz_invalido',
        archivo: relGuion,
        error: `voz.motor="${guion.voz.motor}" no existe. Motores válidos: ${Object.keys(PROVEEDORES_VOZ).join(', ')}.`,
      });
    }
  }

  // Validación opcional de `voz.referenciasEmocion` y `beats[].emocion` (0 avisos si no se usan).
  const mapaEmociones =
    guion?.voz?.referenciasEmocion && typeof guion.voz.referenciasEmocion === 'object'
      ? guion.voz.referenciasEmocion
      : null;
  if (mapaEmociones) {
    for (const [emocion, ref] of Object.entries(mapaEmociones)) {
      const limpio = String(ref || '').trim();
      const rutaWav = !limpio
        ? null
        : !limpio.includes('/') && !limpio.includes('\\')
          ? path.join(RAIZ, 'libreria', 'audio', 'voces', limpio.toLowerCase().endsWith('.wav') ? limpio : `${limpio}.wav`)
          : path.isAbsolute(limpio)
            ? limpio
            : path.join(RAIZ, limpio);
      if (!rutaWav || !fs.existsSync(rutaWav)) {
        fallos.push({
          regla: 'guion_referencia_emocion_faltante',
          archivo: relGuion,
          error: `voz.referenciasEmocion["${emocion}"] apunta a un WAV inexistente: "${limpio}" (${rutaWav ? rutaRelativa(rutaWav) : 'vacío'}).`,
        });
      }
    }
  }
  for (const beat of Array.isArray(guion.beats) ? guion.beats : []) {
    if (beat?.emocion !== undefined && beat.emocion !== null && String(beat.emocion).trim() !== '') {
      const em = String(beat.emocion).trim();
      if (!mapaEmociones || !Object.prototype.hasOwnProperty.call(mapaEmociones, em)) {
        const disponibles = mapaEmociones ? Object.keys(mapaEmociones).join(', ') : '(ninguna declarada)';
        fallos.push({
          regla: 'guion_beat_emocion_invalida',
          archivo: relGuion,
          error: `Beat ${beat.id || '?'} declara emocion="${em}" que no existe en voz.referenciasEmocion. Disponibles: ${disponibles}.`,
        });
      }
    }
  }

  if (proyecto.startsWith('_pruebas')) return fallos;

  // 1) velocidadVoz
  const vel = guion?.voz?.velocidadVoz;
  if (vel !== undefined && vel !== null) {
    const vNum = Number(vel);
    const vMin = limites?.voz?.velocidadMin ?? 1.0;
    const vMax = limites?.voz?.velocidadMax ?? 1.06;
    const vObjetivo = limites?.voz?.velocidadObjetivo ?? 1.0;
    if (!Number.isFinite(vNum) || vNum < vMin || vNum > vMax) {
      fallos.push({
        regla: 'guion_velocidad_voz',
        archivo: relGuion,
        error:
          `velocidadVoz=${vel} fuera de rango permitido [${vMin}..${vMax}]. ` +
          `Omite velocidadVoz o usa el objetivo ${vObjetivo} (fuente: reglas/limites_duros.json voz.velocidadObjetivo). ` +
          `Ajusta texto/pausas para que ritmo_wpm caiga en ${limites?.voz?.wpmMin ?? 150}–${limites?.voz?.wpmMax ?? 180}.`,
      });
    }
  }

  // 2) Música permitida
  const musica = guion?.musica;
  if (musica) {
    const { autorizada } = revisarMusicaAjena(musica); // solo por video y con aviso; el resto de la lista no cambia
    const pistasOk = new Set(limites?.musica?.pistasPermitidas || []);
    const archivosOk = new Set(
      (limites?.musica?.archivosPermitidos || []).map((a) => a.replace(/\\/g, '/').toLowerCase())
    );
    if (musica.pista && pistasOk.size > 0 && !pistasOk.has(musica.pista) && !autorizada) {
      fallos.push({
        regla: 'guion_musica_no_permitida',
        archivo: relGuion,
        error: `musica.pista="${musica.pista}" no está en la lista permitida de reglas/limites_duros.json (${[...pistasOk].join(', ')}). Usa "${limites?.musica?.pistaRecomendada || 'misterio'}".`,
      });
    }
    if (musica.archivo && archivosOk.size > 0) {
      const normArch = String(musica.archivo).replace(/\\/g, '/').toLowerCase();
      if (!archivosOk.has(normArch) && !(autorizada && /^libreria\/audio\/musica\/[^/]+\.wav$/.test(normArch))) {
        fallos.push({
          regla: 'guion_musica_archivo_no_permitido',
          archivo: relGuion,
          error: `musica.archivo="${musica.archivo}" no está autorizado en reglas/limites_duros.json. Usa una pista oficial en libreria/audio/musica/ (p. ej. misterio.wav).`,
        });
      }
    }

    // 3) Volumen, ducking y fades
    const vol = Number(musica.volumenDb);
    const volMin = limites?.musica?.volumenDbMin ?? -18;
    const volMax = limites?.musica?.volumenDbMax ?? -10;
    if (Number.isFinite(vol) && (vol < volMin || vol > volMax)) {
      fallos.push({
        regla: 'guion_musica_volumen',
        archivo: relGuion,
        error: `musica.volumenDb=${vol} fuera de [${volMin}..${volMax}] dB.`,
      });
    }

    const dk = musica.ducking || {};
    const dkLim = limites?.musica?.ducking || {};
    if (dk.threshold !== undefined && (Number(dk.threshold) < dkLim.thresholdMin || Number(dk.threshold) > dkLim.thresholdMax)) {
      fallos.push({
        regla: 'guion_ducking_threshold',
        archivo: relGuion,
        error: `musica.ducking.threshold=${dk.threshold} fuera de [${dkLim.thresholdMin}..${dkLim.thresholdMax}]. Ajusta a 0.04.`,
      });
    }
    if (dk.ratio !== undefined && (Number(dk.ratio) < dkLim.ratioMin || Number(dk.ratio) > dkLim.ratioMax)) {
      fallos.push({
        regla: 'guion_ducking_ratio',
        archivo: relGuion,
        error: `musica.ducking.ratio=${dk.ratio} fuera de [${dkLim.ratioMin}..${dkLim.ratioMax}]. Ajusta a 4.5.`,
      });
    }
    if (dk.attack !== undefined && (Number(dk.attack) < dkLim.attackMinMs || Number(dk.attack) > dkLim.attackMaxMs)) {
      fallos.push({
        regla: 'guion_ducking_attack',
        archivo: relGuion,
        error: `musica.ducking.attack=${dk.attack} fuera de [${dkLim.attackMinMs}..${dkLim.attackMaxMs}] ms. Ajusta a 15.`,
      });
    }
    if (dk.release !== undefined && (Number(dk.release) < dkLim.releaseMinMs || Number(dk.release) > dkLim.releaseMaxMs)) {
      fallos.push({
        regla: 'guion_ducking_release',
        archivo: relGuion,
        error: `musica.ducking.release=${dk.release} fuera de [${dkLim.releaseMinMs}..${dkLim.releaseMaxMs}] ms. Ajusta a 220.`,
      });
    }

    const fdLim = limites?.musica?.fades || {};
    if (musica.fadeInSeg !== undefined && (Number(musica.fadeInSeg) < fdLim.fadeInMinSeg || Number(musica.fadeInSeg) > fdLim.fadeInMaxSeg)) {
      fallos.push({
        regla: 'guion_fade_in',
        archivo: relGuion,
        error: `musica.fadeInSeg=${musica.fadeInSeg} fuera de [${fdLim.fadeInMinSeg}..${fdLim.fadeInMaxSeg}] s. Ajusta a 0.25.`,
      });
    }
    if (musica.fadeOutSeg !== undefined && (Number(musica.fadeOutSeg) < fdLim.fadeOutMinSeg || Number(musica.fadeOutSeg) > fdLim.fadeOutMaxSeg)) {
      fallos.push({
        regla: 'guion_fade_out',
        archivo: relGuion,
        error: `musica.fadeOutSeg=${musica.fadeOutSeg} fuera de [${fdLim.fadeOutMinSeg}..${fdLim.fadeOutMaxSeg}] s. Ajusta a 0.45.`,
      });
    }
  }

  // 4) Scripts generadores de música no autorizados dentro de proyectos/<id>/
  const patronesProhibidos = limites?.musica?.scriptsGeneradoresProhibidosEnProyecto || [
    'generar_musica.py',
    'generar_musica_*.py',
    'generar_fondo_*.py',
  ];
  if (fs.existsSync(dirProyecto)) {
    for (const ent of fs.readdirSync(dirProyecto, { withFileTypes: true })) {
      if (!ent.isFile()) continue;
      if (patronesProhibidos.some((p) => coincidePatronArchivo(ent.name, p))) {
        fallos.push({
          regla: 'generador_musica_no_autorizado',
          archivo: rutaRelativa(path.join(dirProyecto, ent.name)),
          error: `Existe un script generador de música no autorizado (${ent.name}) dentro del proyecto. Usa una pista oficial de libreria/audio/musica/ y elimina este script.`,
        });
      }
    }
  }

  // 5) Palabras mínimas y duración proyectada antes de TTS (obligatorio en perfiles como ingenieria_3d / hibrido)
  const est = estimarDuracionGuion(guion, limites);
  const palLim = limites?.palabras_totales || {};
  const durLim = limites?.duracion_total || {};
  if (palLim.exigir === true) {
    const pMin = Number(palLim.min ?? 200);
    const pMax = Number(palLim.max ?? 360);
    if (est.palabras < pMin || est.palabras > pMax) {
      fallos.push({
        regla: 'guion_palabras_fuera_rango',
        archivo: relGuion,
        error: `Perfil "${nombrePerfil}": ${est.palabras} palabras fuera de [${pMin}..${pMax}] antes de TTS. Amplía o ajusta el guion antes de sintetizar audio.`,
      });
    }
  }
  if (durLim.exigir === true) {
    const dMin = Number(durLim.min ?? 90);
    const dMax = Number(durLim.max ?? 130);
    if (est.duracionProyectadaSeg < dMin || est.duracionProyectadaSeg > dMax) {
      fallos.push({
        regla: 'guion_duracion_proyectada',
        archivo: relGuion,
        error: `Perfil "${nombrePerfil}": duración proyectada ${est.duracionProyectadaSeg} s (${est.palabras} palabras a ~${est.wpmEstimado} WPM + ${est.pausasTotalSeg} s pausas) fuera de [${dMin}..${dMax}] s.`,
      });
    }
  }

  // 6) Existencia real de archivos SFX en libreria/audio/sfx/ (recursivo)
  const audSfx = auditarSfxGuion({ guion, perfil, dirProyecto });
  for (const falt of audSfx.inexistentes.slice(0, 10)) {
    fallos.push({
      regla: 'guion_sfx_inexistente',
      archivo: relGuion,
      error: `Beat ${falt.beat} referencia SFX inexistente "${falt.nombre}" en libreria/audio/sfx/. Consulta libreria/audio/sfx/catalogo_sfx.json.`,
    });
  }

  // 7) Coherencia cruzada proyecto.json <-> guion.json <-> index.html
  if (proyectoJson) {
    const relProy = rutaRelativa(rutaProyectoJson);
    const beatsProy = Array.isArray(proyectoJson.beats) ? proyectoJson.beats : [];
    const beatsGuion = Array.isArray(guion.beats) ? guion.beats : [];
    if (beatsProy.length > 0 && beatsGuion.length > 0) {
      if (beatsProy.length !== beatsGuion.length) {
        fallos.push({
          regla: 'coherencia_beats_cantidad',
          archivo: relProy,
          error: `proyecto.json declara ${beatsProy.length} beats pero guion.json declara ${beatsGuion.length}.`,
        });
      } else {
        const desajustes = [];
        for (let i = 0; i < beatsProy.length; i += 1) {
          const idP = String(beatsProy[i]?.id || '');
          const idG = String(beatsGuion[i]?.id || '');
          if (idP !== idG) desajustes.push(`#${i + 1}: ${idP}≠${idG}`);
        }
        if (desajustes.length > 0) {
          fallos.push({
            regla: 'coherencia_beats_ids',
            archivo: relProy,
            error: `IDs de beats desalineados entre proyecto.json y guion.json: ${desajustes.slice(0, 6).join(', ')}.`,
          });
        }
      }
    }

    // Coherencia modo (proyecto.json) vs estilo/perfil (guion.json)
    const modoProy = proyectoJson.modo || proyectoJson.perfil || null;
    const estiloGuion = guion.perfil || guion.estilo || null;
    if (modoProy && estiloGuion) {
      const normProy = normalizarNombrePerfil(modoProy, limitesBase);
      const normGuion = normalizarNombrePerfil(estiloGuion, limitesBase);
      if (normProy !== normGuion) {
        fallos.push({
          regla: 'coherencia_modo_estilo',
          archivo: relProy,
          error: `proyecto.json declara modo="${modoProy}" (perfil ${normProy}) pero guion.json declara "${estiloGuion}" (perfil ${normGuion}).`,
        });
      }
    }

    // Coherencia de resolución con index.html (si existe)
    const rutaIndex = path.join(dirProyecto, 'index.html');
    const anchoProy = Number(proyectoJson?.resolucion?.ancho);
    const altoProy = Number(proyectoJson?.resolucion?.alto);
    if (fs.existsSync(rutaIndex) && Number.isFinite(anchoProy) && Number.isFinite(altoProy)) {
      const html = fs.readFileSync(rutaIndex, 'utf8');
      const mVp = html.match(/width\s*=\s*(\d+)\s*,\s*height\s*=\s*(\d+)/i);
      if (mVp) {
        const wHtml = Number(mVp[1]);
        const hHtml = Number(mVp[2]);
        if (wHtml !== anchoProy || hHtml !== altoProy) {
          fallos.push({
            regla: 'coherencia_resolucion_html',
            archivo: rutaRelativa(rutaIndex),
            error: `index.html viewport (${wHtml}×${hHtml}) no coincide con proyecto.json (${anchoProy}×${altoProy}).`,
          });
        }
      }
    }
  }

  // 8) Modo Fábrica declarativo (`escenas.json`): validar esquema y puente en `proyecto.js`
  if (detectarModoDeclarativo(dirProyecto)) {
    const rutaEscenas = path.join(dirProyecto, 'escenas.json');
    const relEscenas = rutaRelativa(rutaEscenas);
    const escenas = leerEscenasProyecto(dirProyecto);
    if (!escenas) {
      fallos.push({
        regla: 'escenas_json_invalido',
        archivo: relEscenas,
        error: 'escenas.json no es un JSON válido.',
      });
    } else {
      const resEsq = validarEscenasJson(escenas, { guionJson: guion, dirProyecto });
      for (const e of resEsq.errores) {
        fallos.push({
          regla: e.regla,
          archivo: relEscenas,
          error: `${e.beat ? `[${e.beat}] ` : ''}${e.mensaje}`,
        });
      }
    }
    const rutaProyJs = path.join(dirProyecto, 'proyecto.js');
    if (fs.existsSync(rutaProyJs)) {
      const txtProy = fs.readFileSync(rutaProyJs, 'utf8');
      if (!/construirBeatsDeclarativos|escenas\.json/.test(txtProy)) {
        fallos.push({
          regla: 'proyecto_js_sin_fabrica',
          archivo: rutaRelativa(rutaProyJs),
          error: 'Proyecto declarativo con escenas.json pero proyecto.js no importa construirBeatsDeclarativos ni escenas.json.',
        });
      }
    }
  }

  return fallos;
}

/**
 * Emite avisos no bloqueantes de calidad de SFX (repetición excesiva, pertinencia semántica y relleno en escalera).
 */
export function revisarAvisosGuionProyecto(proyecto) {
  const avisos = [];
  if (!proyecto || proyecto.startsWith('_pruebas')) return avisos;
  const dirProyecto = path.join(RAIZ, 'proyectos', proyecto);
  const guion = leerJsonOpcional(path.join(dirProyecto, 'guion.json'));
  if (!guion) return avisos;
  const proyectoJson = leerJsonOpcional(path.join(dirProyecto, 'proyecto.json'));
  const limitesBase = cargarLimitesDuros();
  const { nombrePerfil, perfil } = resolverPerfilProyecto({ guion, proyectoJson, limites: limitesBase, proyectoId: proyecto });
  const aud = auditarSfxGuion({ guion, perfil, dirProyecto });
  const { aviso: avisoMusica } = revisarMusicaAjena(guion.musica);
  if (avisoMusica) avisos.push(`[musica_ajena] ${avisoMusica}`);

  if (aud.repetidos.length > 0) {
    const muestra = aud.repetidos
      .slice(0, 5)
      .map((r) => `${r.nombre} (${r.veces}× / ${r.pctBeats}% beats)`)
      .join(', ');
    avisos.push(
      `[sfx_repeticion] Perfil "${nombrePerfil}": SFX repetidos en exceso (> ${aud.resumen.maxRepeticiones}× o > ${Math.round(aud.resumen.maxPorcentajeBeats * 100)}% beats): ${muestra}.`
    );
  }
  if (aud.incompatibles.length > 0) {
    const muestra = aud.incompatibles
      .slice(0, 6)
      .map((i) => `${i.beat}:${i.nombre} [${i.categoria}]`)
      .join(', ');
    avisos.push(
      `[sfx_pertinencia] Perfil "${nombrePerfil}": ${aud.incompatibles.length} SFX incoherente(s) con el perfil (${muestra}). Sustituye o declara excepción explícita.`
    );
  }
  if (aud.escalera.detectado) {
    avisos.push(
      `[sfx_escalera] Posible relleno artificial de SFX en escalera: ${aud.escalera.beatsEscalera.length}/${aud.resumen.totalBeats} beats (${aud.escalera.pctBeatsEscalera}%) usan enProgreso casi uniforme.`
    );
  }
  return avisos;
}

/**
 * Valida las claves opcionales `tema` y `postproceso` de un `proyecto.json`
 * (raíz y elementos de `beats[]`) contra `TEMAS` y `POSTPROCESO_PRESETS`.
 * Si no existen esas claves, devuelve arreglo vacío sin avisos.
 */
export function validarEstilosProyectoJson(proyectoJson, relArchivo = 'proyecto.json') {
  const fallos = [];
  if (!proyectoJson || typeof proyectoJson !== 'object') return fallos;

  const temasValidos = Object.keys(TEMAS);
  const presetsValidos = Object.keys(POSTPROCESO_PRESETS);

  const validarTema = (valor, ubicacion) => {
    if (valor === undefined || valor === null) return;
    if (typeof valor === 'string') {
      const clave = valor.trim();
      if (!TEMAS[clave]) {
        fallos.push({
          regla: 'proyecto_tema_invalido',
          archivo: relArchivo,
          error: `${ubicacion}: tema "${valor}" no existe. Válidos: ${temasValidos.join(', ')}.`,
        });
      }
      return;
    }
    if (typeof valor === 'object' && !Array.isArray(valor)) {
      const ref = valor.base ?? valor.id;
      if (ref !== undefined && ref !== null && !TEMAS[String(ref).trim()]) {
        fallos.push({
          regla: 'proyecto_tema_invalido',
          archivo: relArchivo,
          error: `${ubicacion}: tema.base/id "${ref}" no existe. Válidos: ${temasValidos.join(', ')}.`,
        });
      }
      return;
    }
    fallos.push({
      regla: 'proyecto_tema_invalido',
      archivo: relArchivo,
      error: `${ubicacion}: tema debe ser string o objeto ({ base, paleta, ... }). Válidos: ${temasValidos.join(', ')}.`,
    });
  };

  const validarPostProceso = (valor, ubicacion) => {
    if (valor === undefined || valor === null) return;
    if (typeof valor === 'string') {
      const clave = valor.trim();
      if (!POSTPROCESO_PRESETS[clave]) {
        fallos.push({
          regla: 'proyecto_postproceso_invalido',
          archivo: relArchivo,
          error: `${ubicacion}: postproceso "${valor}" no existe. Válidos: ${presetsValidos.join(', ')}.`,
        });
      }
      return;
    }
    if (typeof valor === 'object' && !Array.isArray(valor)) {
      const ref = valor.preset ?? valor.id;
      if (ref !== undefined && ref !== null && !POSTPROCESO_PRESETS[String(ref).trim()]) {
        fallos.push({
          regla: 'proyecto_postproceso_invalido',
          archivo: relArchivo,
          error: `${ubicacion}: postproceso.preset "${ref}" no existe. Válidos: ${presetsValidos.join(', ')}.`,
        });
      }
      if (valor.alcance !== undefined && !['escena', 'todo', 'canvas3d'].includes(valor.alcance)) {
        fallos.push({
          regla: 'proyecto_postproceso_invalido',
          archivo: relArchivo,
          error: `${ubicacion}: postproceso.alcance "${valor.alcance}" inválido. Válidos: escena, todo, canvas3d.`,
        });
      }
      return;
    }
    fallos.push({
      regla: 'proyecto_postproceso_invalido',
      archivo: relArchivo,
      error: `${ubicacion}: postproceso debe ser string o objeto ({ preset, intensidad, alcance }). Válidos: ${presetsValidos.join(', ')}.`,
    });
  };

  validarTema(proyectoJson.tema, 'raíz');
  validarPostProceso(proyectoJson.postproceso, 'raíz');
  const validarFoto = (valor, ubicacion) => { if (errorDeFoto(valor)) fallos.push({ regla: 'proyecto_foto_invalida', archivo: relArchivo, error: `${ubicacion}: ${errorDeFoto(valor)}` }); };
  validarFoto(proyectoJson.foto, 'raíz');

  if (Array.isArray(proyectoJson.beats)) {
    proyectoJson.beats.forEach((beat, idx) => {
      if (!beat || typeof beat !== 'object') return;
      const etiqueta = `beats[${beat.id || idx}]`;
      validarTema(beat.tema, etiqueta);
      validarPostProceso(beat.postproceso, etiqueta);
      validarFoto(beat.foto, etiqueta);
    });
  }

  return fallos;
}

function revisarEstilosProyectos(proyecto = null) {
  const fallos = [];
  const rutas = [];
  if (proyecto) {
    const ruta = path.join(RAIZ, 'proyectos', proyecto, 'proyecto.json');
    if (fs.existsSync(ruta)) rutas.push(ruta);
  } else {
    const dirProyectos = path.join(RAIZ, 'proyectos');
    if (fs.existsSync(dirProyectos)) {
      for (const entrada of fs.readdirSync(dirProyectos, { withFileTypes: true })) {
        if (!entrada.isDirectory()) continue;
        const ruta = path.join(dirProyectos, entrada.name, 'proyecto.json');
        if (fs.existsSync(ruta)) rutas.push(ruta);
      }
    }
  }
  for (const ruta of rutas) {
    const datos = leerJsonOpcional(ruta);
    if (!datos) continue;
    fallos.push(...validarEstilosProyectoJson(datos, rutaRelativa(ruta)));
  }
  return fallos;
}

/**
 * Ejecuta el pre-vuelo completo y devuelve un informe estructurado.
 */
export async function ejecutarPreVuelo(opciones = {}) {
  const {
    proyecto = null,
    soloSintaxis = false,
    estricto = false,
    json = false,
    sinCache = false,
    silencioso = false,
    conQa = false,
  } = opciones;

  const archivos = alcanceArchivos(proyecto);
  const concurrencia = Math.min(8, Math.max(2, os.cpus().length));
  const sintaxis = await revisarSintaxis(archivos, { sinCache, concurrencia });
  const imports = soloSintaxis ? [] : revisarImports(archivos);
  const jsonInvalido = soloSintaxis ? [] : revisarJson();
  const estilosFallos = soloSintaxis ? [] : revisarEstilosProyectos(proyecto);
  const guionFallos = !soloSintaxis && proyecto ? revisarGuionProyecto(proyecto) : [];
  const lintRes = !soloSintaxis && proyecto ? auditarLintBeats({ proyecto, silencioso: true }) : null;
  const lintFallos = lintRes ? lintRes.fallos : [];
  const avisos = soloSintaxis ? [] : revisarHigiene();
  if (!soloSintaxis && proyecto) {
    avisos.push(...revisarSombreadoUtileria(proyecto));
    avisos.push(...revisarAvisosGuionProyecto(proyecto));
  }
  const qa = conQa && proyecto && !soloSintaxis ? await ejecutarQaProyecto(proyecto) : null;
  if (qa) {
    if (qa.error) avisos.push(`QA no ejecutada: ${qa.error}`);
    for (const regla of qa.reglas.slice(0, 8)) {
      avisos.push(`QA ${regla.id} (${regla.estado}): ${regla.mensaje}`);
    }
  }

  const errores =
    sintaxis.fallos.length +
    imports.length +
    jsonInvalido.length +
    estilosFallos.length +
    guionFallos.length +
    lintFallos.length;
  const informe = {
    version: 'pre_vuelo/2',
    proyecto,
    archivosRevisados: archivos.length,
    sintaxis: { revisados: sintaxis.revisados, reutilizadosCache: sintaxis.reutilizados, fallos: sintaxis.fallos },
    imports,
    jsonInvalido,
    estilosFallos,
    guionFallos,
    lintFallos,
    qa,
    avisos,
    errores,
    avisosTotal: avisos.length,
    ok: estricto ? errores === 0 && avisos.length === 0 : errores === 0,
  };

  if (json) {
    console.log(JSON.stringify(informe, null, 2));
  } else if (!silencioso) {
    console.log(
      `[pre-vuelo] ${archivos.length} archivo(s) JS · ${sintaxis.fallos.length} error(es) de sintaxis · ` +
        `${imports.length} import(s) roto(s) · ${jsonInvalido.length} JSON inválido(s)` +
        (estilosFallos.length > 0 ? ` · ${estilosFallos.length} fallo(s) estilos` : '') +
        (proyecto ? ` · ${guionFallos.length} fallo(s) guion · ${lintFallos.length} fallo(s) lint_beats` : '') +
        ` · ${avisos.length} aviso(s)` +
        (qa ? ` · QA: ${qa.reglas.length} regla(s) pendiente(s)` : '')
    );
    const detalles = [
      ...sintaxis.fallos.map((f) => `  ✗ sintaxis ${f.archivo}: ${f.error}`),
      ...imports.map((f) => `  ✗ import ${f.archivo} → ${f.import} (${f.error})`),
      ...jsonInvalido.map((f) => `  ✗ JSON ${f.archivo}: ${f.error}`),
      ...estilosFallos.map((f) => `  ✗ [${f.regla}] ${f.archivo}: ${f.error}`),
      ...guionFallos.map((f) => `  ✗ [${f.regla}] ${f.archivo}: ${f.error}`),
      ...lintFallos.map((f) => `  ✗ [${f.regla}] ${f.archivo}: ${f.mensaje}`),
      ...avisos.map((a) => `  ⚠ ${a}`),
    ];
    for (const linea of detalles.slice(0, 35)) console.log(linea);
    if (detalles.length > 35) console.log(`  … y ${detalles.length - 35} más.`);
    console.log(
      informe.ok
        ? '[pre-vuelo] OK: puedes invocar agentes sin gastar tokens en errores evitables.'
        : '[pre-vuelo] BLOQUEADO: corrige los errores ✗ antes de invocar agentes.'
    );
  }

  return informe;
}

async function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  try {
    const informe = await ejecutarPreVuelo(args);
    if (!informe.ok) process.exitCode = 1;
  } catch (error) {
    console.error('[pre-vuelo] Error fatal:', error.message);
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
