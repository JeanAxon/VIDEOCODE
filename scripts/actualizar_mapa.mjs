// Generador y vigilante automático de MAPA_PROYECTO.md para VIDEOCODE.
// Escanea motor/, libreria/, scripts/, interfaz/, proyectos/, salida/ y reglas/
// para mantener un documento maestro compacto que ahorra tokens a cualquier agente IA.
//
// Uso CLI:
//   node scripts/actualizar_mapa.mjs            (actualiza solo si hubo cambios)
//   node scripts/actualizar_mapa.mjs --forzar   (reescribe aunque la huella sea igual)
//   node scripts/actualizar_mapa.mjs --vigilar  (observa cambios y regenera automáticamente)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { limpiarTemporalesSilencioso } from './limpiar_proyecto.mjs';

// Generador de catálogo de estilos (T8 del PLAN_TRASLADO_STICKMAN.md)
import generarCatalogoEstilos from './generar_catalogo_estilos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const RUTA_MAPA = path.join(RAIZ, 'MAPA_PROYECTO.md');
const CARPETA_MAPA = path.join(RAIZ, 'mapa');
const RUTA_INDICE_MAPA = path.join(CARPETA_MAPA, 'INDICE.md');
const RUTA_ARQUITECTURA = path.join(RAIZ, 'ARQUITECTURA_ACTUAL.md');

const CARPETAS_IGNORADAS = new Set([
  'node_modules',
  '.git',
  '.agentmesh',
  '.snapshots',
  '__pycache__',
  'referencias',
]);

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'actualizar_mapa.mjs');
}

function rutaRelativa(ruta) {
  return path.relative(RAIZ, ruta).split(path.sep).join('/');
}

function leerTextoOpcional(ruta) {
  if (!fs.existsSync(ruta)) return null;
  try {
    return fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '');
  } catch {
    return null;
  }
}

function leerJsonOpcional(ruta) {
  const texto = leerTextoOpcional(ruta);
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

/** Extrae el primer bloque de comentarios descriptivos de un archivo JS/MJS/PY. */
function extraerDescripcion(contenido, esPython = false) {
  if (!contenido) return '';
  const lineas = contenido.split(/\r?\n/);

  if (esPython) {
    const matchDoc = contenido.match(/^"""([\s\S]*?)"""/);
    if (matchDoc) {
      return matchDoc[1].trim().split(/\r?\n/)[0].trim();
    }
    return '';
  }

  for (const linea of lineas.slice(0, 12)) {
    const limpia = linea.trim();
    if (!limpia) continue;
    if (limpia.startsWith('//')) {
      const texto = limpia.replace(/^\/\/\s*/, '').trim();
      if (texto && !texto.startsWith('Uso:') && !texto.startsWith('Uso CLI:')) return texto;
    } else if (limpia.startsWith('/**')) {
      continue;
    } else if (limpia.startsWith('*')) {
      const texto = limpia.replace(/^\*+\s*/, '').replace(/\*\/$/, '').trim();
      if (texto && !texto.startsWith('@')) return texto;
    } else {
      break;
    }
  }
  return '';
}

/** Extrae exportaciones públicas de un archivo ES module con firmas compactas. */
function extraerExportacionesJS(contenido) {
  if (!contenido) return [];
  const resultados = [];

  const regexFn = /export\s+(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(([^)]*)\)/g;
  let m;
  while ((m = regexFn.exec(contenido)) !== null) {
    const params = m[2].replace(/\s+/g, ' ').trim();
    resultados.push(`${m[1]}(${params})`);
  }

  const regexConst = /export\s+(?:const|let|var|class)\s+([A-Za-z0-9_$]+)/g;
  while ((m = regexConst.exec(contenido)) !== null) {
    resultados.push(m[1]);
  }

  return [...new Set(resultados)];
}

/** Extrae flags CLI (--flag) que el script realmente parsea, más los ejemplos del encabezado. */
function extraerFlagsCLI(contenido) {
  if (!contenido) return [];
  const flags = new Set();
  const lineas = contenido.split(/\r?\n/);
  const esLineaDeParseo = (linea) =>
    /process\.argv|argv\b|startsWith\('--|=== '--|includes\('--|find\(\(a\)/.test(linea);
  const esEjemploDeUso = (linea, indice) => indice < 20 && /^\s*\/\//.test(linea) && linea.includes('--');

  lineas.forEach((linea, indice) => {
    if (!esLineaDeParseo(linea) && !esEjemploDeUso(linea, indice)) return;
    for (const m of linea.matchAll(/--[a-z][a-z0-9-]*/g)) {
      const flag = m[0];
      // Filtrar flags internas de Chromium/FFmpeg y nombres genéricos usados en comentarios.
      if (
        flag === '--force' ||
        flag.startsWith('--use-') ||
        flag.startsWith('--enable-') ||
        flag.startsWith('--ignore-') ||
        flag.startsWith('--no-sandbox') ||
        flag.startsWith('--force_') ||
        flag.startsWith('--query-') ||
        flag.startsWith('--format')
      ) {
        continue;
      }
      flags.add(flag);
    }
  });
  return [...flags].sort();
}

function listarArchivosRecursivo(carpeta, extensiones = null) {
  if (!fs.existsSync(carpeta)) return [];
  const lista = [];
  const recorrer = (dir) => {
    const entradas = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entrada of entradas) {
      if (CARPETAS_IGNORADAS.has(entrada.name)) continue;
      const ruta = path.join(dir, entrada.name);
      if (entrada.isDirectory()) {
        recorrer(ruta);
      } else if (entrada.isFile()) {
        if (!extensiones || extensiones.includes(path.extname(entrada.name).toLowerCase())) {
          lista.push(ruta);
        }
      }
    }
  };
  recorrer(carpeta);
  return lista;
}

function recopilarModulos(carpetaRelativa, { incluirSubcarpetas = false } = {}) {
  const dir = path.join(RAIZ, carpetaRelativa);
  if (!fs.existsSync(dir)) return [];

  const archivos = [];
  const explorar = (actual) => {
    for (const entrada of fs.readdirSync(actual, { withFileTypes: true })) {
      if (entrada.isDirectory()) {
        if (incluirSubcarpetas && !CARPETAS_IGNORADAS.has(entrada.name)) {
          explorar(path.join(actual, entrada.name));
        }
        continue;
      }
      if (entrada.isFile() && /\.(m?js|py)$/.test(entrada.name)) {
        archivos.push(path.join(actual, entrada.name));
      }
    }
  };
  explorar(dir);

  return archivos
    .sort((a, b) => rutaRelativa(a).localeCompare(rutaRelativa(b)))
    .map((ruta) => {
      const nombre = path.basename(ruta);
      const contenido = leerTextoOpcional(ruta) || '';
      const esPy = nombre.endsWith('.py');
      const lineas = contenido ? contenido.split(/\r?\n/).length : 0;
      return {
        nombre,
        ruta: rutaRelativa(ruta),
        lineas,
        descripcion: extraerDescripcion(contenido, esPy),
        exports: esPy ? [] : extraerExportacionesJS(contenido),
        flags: extraerFlagsCLI(contenido),
      };
    });
}

function descubrirProyectos() {
  const carpetaProyectos = path.join(RAIZ, 'proyectos');
  if (!fs.existsSync(carpetaProyectos)) return [];

  const encontrados = [];
  const inspeccionar = (dir, prefijo = '') => {
    const entradas = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entrada of entradas) {
      if (!entrada.isDirectory() || CARPETAS_IGNORADAS.has(entrada.name)) continue;
      const subDir = path.join(dir, entrada.name);
      const id = prefijo ? `${prefijo}/${entrada.name}` : entrada.name;
      const esProyecto =
        fs.existsSync(path.join(subDir, 'proyecto.json')) ||
        fs.existsSync(path.join(subDir, 'index.html')) ||
        fs.existsSync(path.join(subDir, 'guion.json'));

      if (esProyecto) {
        const proyectoJson = leerJsonOpcional(path.join(subDir, 'proyecto.json'));
        const guionJson = leerJsonOpcional(path.join(subDir, 'guion.json'));
        const carpetaSalida = path.join(RAIZ, 'salida', id);
        const tiemposJson = leerJsonOpcional(path.join(carpetaSalida, 'audio_tiempos.json'));
        const qaJson = leerJsonOpcional(path.join(carpetaSalida, 'qa_resultados.json'));

        const carpetaBeats = path.join(subDir, 'beats');
        const beatsArchivos = fs.existsSync(carpetaBeats)
          ? fs.readdirSync(carpetaBeats).filter((n) => n.endsWith('.js')).sort()
          : fs.readdirSync(subDir).filter((n) => /^beat_\d+\.js$/.test(n)).sort();

        const carpetaUtileria = path.join(subDir, 'utileria');
        const utileria = fs.existsSync(carpetaUtileria)
          ? fs.readdirSync(carpetaUtileria).filter((n) => n.endsWith('.js')).sort()
          : [];

        const duracionSeg =
          Number(tiemposJson?.duracionTotalSeg) ||
          Number(proyectoJson?.duracionSeg) ||
          null;
        const fuenteDuracion = tiemposJson?.duracionTotalSeg
          ? 'audio_tiempos.json'
          : proyectoJson?.duracionSeg
            ? 'proyecto.json'
            : 'sin_dato';

        const salidas = [];
        if (fs.existsSync(path.join(carpetaSalida, 'mezcla.wav'))) salidas.push('mezcla.wav');
        if (fs.existsSync(path.join(carpetaSalida, 'audio_tiempos.json'))) salidas.push('audio_tiempos.json');
        if (fs.existsSync(path.join(carpetaSalida, 'cache_audio', 'hashes_audio.json'))) salidas.push('cache_audio');
        if (fs.existsSync(path.join(carpetaSalida, 'preview.png'))) salidas.push('preview.png');
        if (fs.existsSync(path.join(carpetaSalida, 'qa_resultados.json'))) {
          const r = qaJson?.resumen;
          salidas.push(r ? `qa(${r.puertas_aprobadas}/${r.puertas_totales})` : 'qa_resultados.json');
        }
        const nombreMp4 = `${path.basename(id)}.mp4`;
        if (fs.existsSync(path.join(carpetaSalida, nombreMp4))) salidas.push(nombreMp4);

        encontrados.push({
          id,
          titulo: proyectoJson?.titulo || id,
          estado: proyectoJson?.estado || (prefijo ? 'prueba' : 'activo'),
          numBeats: beatsArchivos.length || guionJson?.beats?.length || proyectoJson?.beats?.length || 0,
          duracionSeg,
          fuenteDuracion,
          tieneGuion: Boolean(guionJson),
          tieneIndex: fs.existsSync(path.join(subDir, 'index.html')),
          utileria,
          salidas,
        });
      } else if (entrada.name.startsWith('_')) {
        inspeccionar(subDir, id);
      }
    }
  };

  inspeccionar(carpetaProyectos);
  return encontrados;
}

function escaparCelda(texto) {
  return String(texto || '—').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim() || '—';
}

/** Genera el contenido completo de MAPA_PROYECTO.md y su huella SHA-256 (sin timestamp). */
export function construirContenidoMapa() {
  const pkg = leerJsonOpcional(path.join(RAIZ, 'package.json')) || {};
  const modulosMotor = recopilarModulos('motor');
  const modulosLibreria = recopilarModulos('libreria', { incluirSubcarpetas: true });
  const modulosScripts = recopilarModulos('scripts');
  const proyectos = descubrirProyectos();
  const archivosInterfaz = listarArchivosRecursivo(path.join(RAIZ, 'interfaz'));
  const archivosReglas = listarArchivosRecursivo(path.join(RAIZ, 'reglas'));
  const sfxBase = listarArchivosRecursivo(path.join(RAIZ, 'libreria', 'audio', 'sfx'), ['.wav']).map(
    (r) => path.basename(r)
  );

  const lineas = [];
  lineas.push('# MAPA DEL PROYECTO — VIDEOCODE');
  lineas.push('');
  lineas.push(
    '> **Documento maestro autogenerado** para que cualquier agente IA comprenda la arquitectura, APIs, proyectos activos y contratos JSON en una sola lectura sin recorrer el repositorio.'
  );
  lineas.push(
    '> **Actualización automática:** mantenido por `scripts/actualizar_mapa.mjs` (se refresca al ejecutar scripts CLI, al arrancar/editar con Vite o en modo continuo con `npm run mapa:vigilar`).'
  );
  lineas.push(
    '> **Lectura selectiva (ahorra tokens):** usa `mapa/INDICE.md` y lee solo el archivo del área que vas a tocar. Este documento completo queda como referencia.'
  );
  lineas.push('');

  // 1. Resumen rápido y reglas
  lineas.push('## 1. Reglas obligatorias y convenciones');
  lineas.push('');
  lineas.push('- **Idioma:** Todo el código, rutas, variables, comentarios, eventos JSON y documentación van en **español**.');
  lineas.push('- **Formato:** composición `720×1280` (9:16) y entrega final `1080×1920` H.264 High BT.709, `30 fps`, Three.js cel-shaded/toon determinista (`window.irAFrame(frame, fps)`). Prohibido `Date.now()`, `performance.now()` o `Math.random()` dentro de animaciones de beats.');
  lineas.push('- **Alias Vite (`vite.config.mjs`):** `@motor` → `motor/`, `@libreria` → `libreria/`, `@proyectos` → `proyectos/`.');
  lineas.push('- **Memoria y pre-vuelo:** lee `APRENDIZAJES.md` (reglas aprendidas) y corre `npm run pre:vuelo` antes de invocar agentes. Para el mapa, usa `mapa/INDICE.md` y lee solo el área que vas a tocar.');
  lineas.push('- **Fuente única de duraciones:** `proyectos/<id>/proyecto.json` es solo manifiesto editable de configuración/intención (nunca sobrescrito por audio). Las duraciones reales viven en `salida/<id>/audio_tiempos.json` y `proyecto.json` se usa solo como respaldo.');
  lineas.push('- **Edición de beats asistida por IA:** usar `node scripts/contexto_beat.mjs <proyecto> <beat>` para obtener un paquete JSON acotado y `node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<tag>` antes de cambios riesgosos.');
  lineas.push('- **Retrocompatibilidad:** mantener intactos los comandos CLI, `--json` (NDJSON) y `window.irAFrame(frame, fps)` para Playwright.');
  lineas.push('');

  // 2. Estructura de carpetas y comandos npm
  lineas.push('## 2. Estructura del repositorio y comandos `npm`');
  lineas.push('');
  lineas.push('| Carpeta | Responsabilidad |');
  lineas.push('|---|---|');
  lineas.push('| `motor/` | Núcleo determinista WebGL, materiales toon, HUD + zona segura y timeline con puente interactivo. |');
  lineas.push('| `libreria/` | Primitivas 3D reutilizables (`@libreria/*`) y biblioteca base de SFX (`libreria/audio/sfx/`). |');
  lineas.push('| `scripts/` | CLI y módulos Node/Python: audio incremental, preview, QA, render MP4, snapshots, contexto IA y mapa automático. |');
  lineas.push('| `proyectos/<id>/` | Escenas por proyecto (`index.html`, `proyecto.js`, `proyecto.json`, `guion.json`, `beats/`, `utileria/`, `.snapshots/`). |');
  lineas.push('| `salida/<id>/` | Artefactos generados: `cache_audio/`, `audio_tiempos.json`, `mezcla.wav`, `preview.png`, `qa_resultados.json`, `<id>.mp4`, métricas. |');
  lineas.push(`| \`interfaz/\` | Espacio de la interfaz web local (${archivosInterfaz.length} archivo(s): ${archivosInterfaz.map((f) => `\`${rutaRelativa(f)}\``).join(', ') || 'vacío'}). |`);
  lineas.push('| `reglas/` | Contratos y biblia visual (' + (archivosReglas.map((f) => `\`${rutaRelativa(f)}\``).join(', ') || '—') + '). |');
  lineas.push('| `mapa/` | Vista dividida de este mapa por área (`INDICE.md` + `01_reglas.md` … `07_contratos.md`) para lectura selectiva. |');
  lineas.push('| `archivo/` | Proyectos duplicados retirados con su código y salidas intactos (`archivo/CONSOLIDACION.md`). |');
  lineas.push('');
  lineas.push(
    '**Documentos raíz:** `AGENTS.md` (guía), `APRENDIZAJES.md` (memoria), `MAPA_PROYECTO.md` y `ARQUITECTURA_ACTUAL.md` (autogenerados).'
  );
  lineas.push('');

  const scriptsNpm = Object.entries(pkg.scripts || {});
  if (scriptsNpm.length > 0) {
    lineas.push('**Comandos `package.json`:**');
    lineas.push('');
    lineas.push('| Comando | Ejecuta |');
    lineas.push('|---|---|');
    for (const [nombre, cmd] of scriptsNpm) {
      lineas.push(`| \`npm run ${nombre}\` | \`${escaparCelda(cmd)}\` |`);
    }
    lineas.push('');
  }

  const deps = Object.entries(pkg.dependencies || {}).map(([k, v]) => `\`${k}@${v}\``);
  const devDeps = Object.entries(pkg.devDependencies || {}).map(([k, v]) => `\`${k}@${v}\``);
  lineas.push(`**Dependencias:** ${deps.join(', ') || '—'} · **Dev:** ${devDeps.join(', ') || '—'}`);
  lineas.push('');

  // 3. Motor
  lineas.push('## 3. Núcleo `@motor/*` (`motor/`)');
  lineas.push('');
  lineas.push('| Archivo | Líneas | Exportaciones públicas | Rol |');
  lineas.push('|---|---:|---|---|');
  for (const mod of modulosMotor) {
    const exp = mod.exports.length ? mod.exports.map((e) => `\`${e}\``).join(', ') : '—';
    lineas.push(`| \`${mod.ruta}\` | ${mod.lineas} | ${escaparCelda(exp)} | ${escaparCelda(mod.descripcion)} |`);
  }
  lineas.push('');

  // 4. Librería
  lineas.push('## 4. Primitivas `@libreria/*` y SFX base (`libreria/`)');
  lineas.push('');
  lineas.push('| Archivo | Líneas | Exportaciones públicas | Rol |');
  lineas.push('|---|---:|---|---|');
  for (const mod of modulosLibreria) {
    const exp = mod.exports.length ? mod.exports.map((e) => `\`${e}\``).join(', ') : '—';
    lineas.push(`| \`${mod.ruta}\` | ${mod.lineas} | ${escaparCelda(exp)} | ${escaparCelda(mod.descripcion)} |`);
  }
  lineas.push('');
  if (sfxBase.length > 0) {
    lineas.push(`**SFX compartidos en \`libreria/audio/sfx/\` (${sfxBase.length}):** ${sfxBase.map((s) => `\`${s}\``).join(', ')}`);
    lineas.push('');
  }

  // 5. Scripts
  lineas.push('## 5. Scripts CLI y utilidades (`scripts/`)');
  lineas.push('');
  lineas.push('| Archivo | Líneas | Exportaciones / Flags CLI | Función |');
  lineas.push('|---|---:|---|---|');
  for (const mod of modulosScripts) {
    const partes = [];
    if (mod.exports.length) partes.push(`Exports: ${mod.exports.map((e) => `\`${e}\``).join(', ')}`);
    if (mod.flags.length) partes.push(`Flags: ${mod.flags.map((f) => `\`${f}\``).join(', ')}`);
    lineas.push(
      `| \`${mod.ruta}\` | ${mod.lineas} | ${escaparCelda(partes.join(' · ') || '—')} | ${escaparCelda(mod.descripcion)} |`
    );
  }
  lineas.push('');

  // 6. Proyectos activos y estado de salidas
  lineas.push('## 6. Proyectos actuales y estado de `salida/`');
  lineas.push('');
  lineas.push('| Proyecto (`--proyecto=...`) | Beats | Duración (fuente) | Guion | Utilería propia | Salidas disponibles |');
  lineas.push('|---|---:|---|---|---|---|');
  for (const p of proyectos) {
    const durTexto = p.duracionSeg ? `${p.duracionSeg.toFixed(2)} s (${p.fuenteDuracion})` : '—';
    const utilTexto = p.utileria.length ? p.utileria.map((u) => `\`${u}\``).join(', ') : '—';
    const salTexto = p.salidas.length ? p.salidas.map((s) => `\`${s}\``).join(', ') : '—';
    lineas.push(
      `| \`${p.id}\` | ${p.numBeats} | ${escaparCelda(durTexto)} | ${p.tieneGuion ? 'Sí' : 'No'} | ${escaparCelda(utilTexto)} | ${escaparCelda(salTexto)} |`
    );
  }
  lineas.push('');

  // 7. Contratos JSON y APIs para la interfaz web
  lineas.push('## 7. Contratos JSON y puente web (base de la GUI)');
  lineas.push('');
  lineas.push('### 7.1 Caché incremental de audio (`salida/<id>/cache_audio/`)');
  lineas.push('- WAV individuales en `salida/<id>/cache_audio/<beat>.wav` + manifiesto `salida/<id>/cache_audio/hashes_audio.json`.');
  lineas.push('- Hash SHA-256 por beat calculado sobre: `texto` + configuración de `voz` + parámetros `sfx` del beat.');
  lineas.push('- `generar_audio.mjs` sintetiza solo beats cambiados (o todos con `--forzar`), reensambla `mezcla.wav` y `audio_tiempos.json` con FFmpeg y **nunca modifica `proyecto.json`**.');
  lineas.push('');

  lineas.push('### 7.2 `salida/<id>/qa_resultados.json` (`scripts/auditoria_qa.mjs`)');
  lineas.push('```json');
  lineas.push('{');
  lineas.push('  "version": "qa/1",');
  lineas.push('  "proyecto": "<id>",');
  lineas.push('  "fuenteTiempos": "audio_tiempos.json | proyecto.json | null",');
  lineas.push('  "resumen": {');
  lineas.push('    "puertas_aprobadas": 15, "puertas_totales": 15, "porcentaje_puertas": 100,');
  lineas.push('    "reglas_aprobadas": 15, "reglas_alerta": 0, "reglas_fallo": 0, "reglas_totales": 15,');
  lineas.push('    "estado_general": "aprobado | alerta | fallo"');
  lineas.push('  },');
  lineas.push('  "reglas": [{ "id_regla": "...", "nombre": "...", "es_puerta": true, "estado": "aprobado|alerta|fallo", "valor_actual": 0, "objetivo": "...", "alcance": "global|beat_XX", "mensaje": "..." }]');
  lineas.push('}');
  lineas.push('```');
  lineas.push('');

  lineas.push('### 7.3 Progreso parseable por `stdout` (`--json-progreso`)');
  lineas.push('- Soportado en `generar_audio.mjs`, `render_preview.mjs`, `auditoria_qa.mjs` y `render_video.mjs` (logs humanos pasan a `stderr`).');
  lineas.push('- Formato exacto de cada línea en `stdout`:');
  lineas.push('```text');
  lineas.push('@@PROGRESO@@ {"fase":"render","actual":120,"total":3600,"porcentaje":3.3,"detalle":"Frame 120/3600"}');
  lineas.push('```');
  lineas.push('- Fases por script: `generar_audio` (`preparacion`, `sintesis`, `mezcla`, `completado`), `render_preview` (`preparacion`, `captura`, `ensamblaje`, `completado`), `auditoria_qa` (`lectura`, `analisis_visual`, `evaluacion`, `completado`), `render_video` (`preparacion`, `render`, `concatenacion`, `completado`).');
  lineas.push('');

  lineas.push('### 7.4 Control interactivo `window.VIDEOCODE_CONTROL` y `window.postMessage`');
  lineas.push('- Canal obligatorio: `"canal": "videocode"`. No altera el render determinista `window.irAFrame(frame, fps)` de Playwright.');
  lineas.push('- **Comandos (Padre → Iframe):** `{ "canal": "videocode", "tipo": "comando", "idSolicitud": "req_1", "comando": "<cmd>", "parametros": { ... } }`');
  lineas.push('  - `irATiempo({ segundos })` · `irABeat({ idBeat })` · `reproducir()` · `pausar()` · `alternarZonaSegura({ activo? })` · `recargarBeat({ idBeat, forzarRecargaPagina? })` · `obtenerEstado()`');
  lineas.push('- **Eventos (Iframe → Padre):**');
  lineas.push('  - `listo`: `{ canal, tipo: "listo", estado }`');
  lineas.push('  - `respuesta`: `{ canal, tipo: "respuesta", idSolicitud, comando, ok, resultado?, estado?, error? }`');
  lineas.push('  - `tiempo`: `{ canal, tipo: "tiempo", tiempoActual, frameActual, duracionTotal, beatActual, indiceBeatActual, progresoBeat, reproduciendo }`');
  lineas.push('  - `cambio_beat`: `{ canal, tipo: "cambio_beat", beatAnterior, beatActual, tiempoActual, estado }`');
  lineas.push('  - `estado`: `{ canal, tipo: "estado", estado }`');
  lineas.push('  - `error`: `{ canal, tipo: "error", origen: "runtime|promesa|beat|comando", beatActual, tiempoActual, mensaje, archivo?, linea?, columna?, pila? }`');
  lineas.push('- En modo navegador interactivo, `reproducir()` sincroniza automáticamente con `/salida/<id>/mezcla.wav` (o reloj local si no existe audio).');
  lineas.push('');

  lineas.push('### 7.5 Snapshots y contexto IA por beat');
  lineas.push('- `scripts/snapshots.mjs <crear|listar|restaurar> --proyecto=<id> [--etiqueta=<tag>] [--snapshot=<id>] [--json]` → respalda/restaura `guion.json`, `proyecto.json`, `proyecto.js`, `utileria/` y `beats/` en `proyectos/<id>/.snapshots/<timestamp>_<etiqueta>/`.');
  lineas.push('- `scripts/contexto_beat.mjs <id_proyecto> <id_beat> [--salida=<ruta>] [--incluir-api]` → devuelve JSON compacto con `codigo`, `guion`, `tiempos`, `qa` (alertas filtradas), `preview` y `referenciaApi` (`reglas/API_MOTOR.md`).');
  lineas.push('');

  const cuerpoSinFecha = `${lineas.join('\n')}\n`;
  const huella = crypto.createHash('sha256').update(cuerpoSinFecha, 'utf8').digest('hex').slice(0, 16);
  const marcaTiempo = new Date().toISOString();
  const contenidoFinal =
    `<!-- huella:${huella} -->\n` +
    `<!-- actualizado:${marcaTiempo} -->\n` +
    cuerpoSinFecha;

  return { contenidoFinal, huella, marcaTiempo };
}

function leerHuellaActual() {
  const actual = leerTextoOpcional(RUTA_MAPA);
  if (!actual) return null;
  const match = actual.match(/^<!--\s*huella:([a-f0-9]+)\s*-->/);
  return match ? match[1] : null;
}

function leerHuellaDe(ruta) {
  const actual = leerTextoOpcional(ruta);
  if (!actual) return null;
  const match = actual.match(/^<!--\s*huella:([a-f0-9]+)\s*-->/);
  return match ? match[1] : null;
}

function listarArchivados() {
  const carpeta = path.join(RAIZ, 'archivo', 'proyectos');
  if (!fs.existsSync(carpeta)) return [];
  return fs
    .readdirSync(carpeta, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !CARPETAS_IGNORADAS.has(e.name))
    .map((e) => e.name)
    .sort();
}

/**
 * Genera `ARQUITECTURA_ACTUAL.md` a partir del mismo inventario que el mapa.
 * Todo dato numérico se calcula en cada ejecución: el documento nunca queda obsoleto.
 */
function construirContenidoArquitectura(marcaTiempo) {
  const pkg = leerJsonOpcional(path.join(RAIZ, 'package.json')) || {};
  const modulosMotor = recopilarModulos('motor');
  const modulosLibreria = recopilarModulos('libreria', { incluirSubcarpetas: true });
  const modulosScripts = recopilarModulos('scripts');
  const proyectos = descubrirProyectos();
  const activos = proyectos.filter((p) => !p.id.startsWith('_'));
  const pruebas = proyectos.filter((p) => p.id.startsWith('_'));
  const archivados = listarArchivados();
  const archivosInterfaz = listarArchivosRecursivo(path.join(RAIZ, 'interfaz'));
  const archivosReglas = listarArchivosRecursivo(path.join(RAIZ, 'reglas'));
  const totalBeats = activos.reduce((acc, p) => acc + p.numBeats, 0);
  const carpetaLibreria = path.join(RAIZ, 'libreria');
  const subcarpetasLibreria = fs.existsSync(carpetaLibreria)
    ? fs
        .readdirSync(carpetaLibreria, { withFileTypes: true })
        .filter((e) => e.isDirectory() && !CARPETAS_IGNORADAS.has(e.name)).length
    : 0;

  const lineas = [];
  lineas.push('# Arquitectura actual — VIDEOCODE');
  lineas.push('');
  lineas.push(
    '> **Documento autogenerado.** Lo escribe `scripts/actualizar_mapa.mjs` en cada `npm run mapa` (y tras cada render). No editar a mano.'
  );
  lineas.push(
    '> Para leer solo lo necesario usa [`mapa/INDICE.md`](mapa/INDICE.md); el inventario completo está en [`MAPA_PROYECTO.md`](MAPA_PROYECTO.md).'
  );
  lineas.push('');

  lineas.push('## 1. Resumen ejecutivo');
  lineas.push('');
  lineas.push('| Métrica | Valor |');
  lineas.push('|---|---:|');
  lineas.push(`| Módulos en \`motor/\` | ${modulosMotor.length} |`);
  lineas.push(`| Módulos en la raíz de \`libreria/\` | ${modulosLibreria.length} (${subcarpetasLibreria} subcarpeta(s) más) |`);
  lineas.push(`| Scripts y utilidades en \`scripts/\` | ${modulosScripts.length} |`);
  lineas.push(`| Documentos de reglas | ${archivosReglas.length} |`);
  lineas.push(`| Archivos de interfaz | ${archivosInterfaz.length} |`);
  lineas.push(`| Proyectos activos | ${activos.length} |`);
  lineas.push(`| Beats en proyectos activos | ${totalBeats} |`);
  lineas.push(`| Pruebas y demos (\`proyectos/_pruebas/\`) | ${pruebas.length} |`);
  lineas.push(`| Proyectos archivados en \`archivo/\` | ${archivados.length} |`);
  lineas.push(`| Integridad | ${archivados.length === 0 ? 'Sin proyectos retirados' : `Ver \`archivo/CONSOLIDACION.md\``} |`);
  lineas.push('');

  lineas.push('## 2. Capas y dirección de las dependencias');
  lineas.push('');
  lineas.push('```text');
  lineas.push('interfaz/  →  contratos web (postMessage, --json, @@PROGRESO@@)');
  lineas.push('scripts/   →  orquesta: audio, QA, preview, render, mapa, tokens, snapshots');
  lineas.push('proyectos/<id>/  →  beats + utilería local + guion.json');
  lineas.push('libreria/  →  primitivas 3D reutilizables y SFX base');
  lineas.push('motor/     →  WebGL determinista, materiales toon, HUD, timeline');
  lineas.push('```');
  lineas.push('');
  lineas.push('- `motor/` no importa de `libreria/` ni de `proyectos/`: es la base sin dependencias internas.');
  lineas.push('- `libreria/` importa de `motor/` (materiales y utilidades de escena) y, en casos puntuales, de otras primitivas.');
  lineas.push('- `proyectos/<id>/` importa de `motor/`, de `libreria/` y de su propia `utileria/`.');
  lineas.push('- `scripts/` habla con todo por CLI y sistema de archivos, nunca por import de beats.');
  lineas.push('- `interfaz/` consume los contratos de §5; no conoce detalles de los beats.');
  lineas.push('');

  lineas.push('## 3. Inventario de módulos');
  lineas.push('');
  for (const [titulo, modulos] of [
    ['3.1 `motor/`', modulosMotor],
    ['3.2 `libreria/`', modulosLibreria],
  ]) {
    lineas.push(`### ${titulo}`);
    lineas.push('');
    lineas.push('| Archivo | Líneas | Exportaciones públicas | Rol |');
    lineas.push('|---|---:|---|---|');
    for (const mod of modulos) {
      const exp = mod.exports.length ? mod.exports.map((e) => `\`${e}\``).join(', ') : '—';
      lineas.push(`| \`${mod.ruta}\` | ${mod.lineas} | ${escaparCelda(exp)} | ${escaparCelda(mod.descripcion)} |`);
    }
    lineas.push('');
  }

  lineas.push('### 3.3 `scripts/`');
  lineas.push('');
  lineas.push('| Archivo | Líneas | Flags CLI | Función |');
  lineas.push('|---|---:|---|---|');
  for (const mod of modulosScripts) {
    const flags = mod.flags.length ? mod.flags.map((f) => `\`${f}\``).join(', ') : '—';
    lineas.push(`| \`${mod.ruta}\` | ${mod.lineas} | ${escaparCelda(flags)} | ${escaparCelda(mod.descripcion)} |`);
  }
  lineas.push('');

  lineas.push('## 4. Proyectos y estado de sus salidas');
  lineas.push('');

  const tablaProyectos = (lista) => {
    lineas.push('| Proyecto | Beats | Duración (fuente) | Guion | MP4 | QA |');
    lineas.push('|---|---:|---|---|---|---|');
    for (const p of lista) {
      const dur = p.duracionSeg ? `${p.duracionSeg.toFixed(2)} s (${p.fuenteDuracion})` : '—';
      const mp4 = p.salidas.some((s) => s.endsWith('.mp4')) ? 'Sí' : 'No';
      const qa = p.salidas.find((s) => s.startsWith('qa(')) || (p.salidas.includes('qa_resultados.json') ? 'Sí' : 'No');
      lineas.push(`| \`${p.id}\` | ${p.numBeats} | ${escaparCelda(dur)} | ${p.tieneGuion ? 'Sí' : 'No'} | ${mp4} | ${escaparCelda(qa)} |`);
    }
    lineas.push('');
  };

  tablaProyectos(activos);

  let numeroSub = 1;
  if (pruebas.length > 0) {
    lineas.push(`### 4.${numeroSub} Pruebas y demos (\`proyectos/_pruebas/\`)`);
    lineas.push('');
    tablaProyectos(pruebas);
    numeroSub += 1;
  }

  if (archivados.length > 0) {
    lineas.push(`### 4.${numeroSub} Proyectos archivados`);
    lineas.push('');
    lineas.push(
      `Retirados del flujo activo sin borrar código ni artefactos. Registro: \`archivo/CONSOLIDACION.md\` · restaurar: \`node scripts/consolidar_duplicados.mjs --restaurar=<id>\`.`
    );
    lineas.push('');
    lineas.push(`| Proyecto archivado |`);
    lineas.push('|---|');
    for (const id of archivados) lineas.push(`| \`${id}\` |`);
    lineas.push('');
  }

  lineas.push('## 5. Contratos que no se pueden romper');
  lineas.push('');
  lineas.push('- **Render determinista:** `window.irAFrame(frame, fps)` y `window.__VIDEOCODE_LISTO__` / `window.__TIMELINE_INFO__`. Playwright depende de ellos.');
  lineas.push('- **CLI con `--json`:** un objeto JSON por línea en `stdout`; los logs humanos van a `stderr`.');
  lineas.push('- **Progreso parseable:** líneas `@@PROGRESO@@ {"fase":"...","actual":N,"total":M,"porcentaje":P}`.');
  lineas.push('- **Rutas de salida:** `salida/<id>/{audio_tiempos.json, qa_resultados.json, gasto_tokens.json, preview.png, <id>.mp4}`.');
  lineas.push('- **Manifiesto editable:** `proyectos/<id>/proyecto.json` nunca lo sobrescribe el audio; las duraciones reales viven en `salida/<id>/audio_tiempos.json`.');
  lineas.push('- **Idioma:** código, rutas, variables, eventos JSON y documentación en español.');
  lineas.push('');

  lineas.push('## 6. Estado y deuda visible (calculado)');
  lineas.push('');
  const sinGuion = activos.filter((p) => !p.tieneGuion);
  const sinAudio = activos.filter((p) => !p.salidas.includes('audio_tiempos.json'));
  const sinQa = activos.filter((p) => !p.salidas.some((s) => s.startsWith('qa')));
  const sinVideo = activos.filter((p) => !p.salidas.some((s) => s.endsWith('.mp4')));
  const lista = (arr) => (arr.length ? arr.map((p) => `\`${p.id}\``).join(', ') : 'ninguno');
  lineas.push(`- **Sin \`guion.json\`:** ${lista(sinGuion)}.`);
  lineas.push(`- **Sin \`audio_tiempos.json\`:** ${lista(sinAudio)}.`);
  lineas.push(`- **Sin auditoría QA:** ${lista(sinQa)}.`);
  lineas.push(`- **Sin MP4 final:** ${lista(sinVideo)}.`);
  lineas.push('- **Duplicados:** los detecta `npm run pre:vuelo`; se archivan con `node scripts/consolidar_duplicados.mjs --aplicar`.');
  lineas.push(`- **Pruebas y demos:** ${pruebas.length} proyecto(s) en \`proyectos/_pruebas/\` (listados en §4, fuera del cómputo de deuda).`);
  lineas.push('- **Reglas de estilo:** `reglas/ESTILO.md`, `reglas/API_MOTOR.md`, `reglas/DIRECCION_2D_EDITORIAL.md`, `reglas/ESTUDIO_PAPEL2D.md`.');
  lineas.push('');

  lineas.push('## 7. Cómo se mantiene actualizado');
  lineas.push('');
  lineas.push('```bash');
  lineas.push('npm run mapa          # regenera MAPA_PROYECTO.md, mapa/INDICE.md y este documento');
  lineas.push('npm run mapa:vigilar  # modo continuo mientras trabaja el agente');
  lineas.push('npm run pre:vuelo     # verifica sintaxis, imports, JSON y salud del repo');
  lineas.push('```');
  lineas.push('');

  const cuerpo = lineas.join('\n');
  const huella = crypto.createHash('sha256').update(cuerpo, 'utf8').digest('hex').slice(0, 16);
  const contenidoFinal =
    `<!-- huella:${huella} -->\n` +
    `<!-- actualizado:${marcaTiempo} -->\n` +
    cuerpo +
    `\n_Generado: ${marcaTiempo}_\n`;
  return { contenidoFinal, huella };
}

function nombreArchivoSeccion(titulo, indice) {
  const NOMBRES = {
    1: 'reglas',
    2: 'estructura',
    3: 'motor',
    4: 'libreria',
    5: 'scripts',
    6: 'proyectos',
    7: 'contratos',
  };
  const match = titulo.match(/^(\d+)\.\s*(.+)$/);
  if (match && NOMBRES[Number(match[1])]) {
    return `${String(match[1]).padStart(2, '0')}_${NOMBRES[Number(match[1])]}.md`;
  }
  const numero = String(match ? match[1] : indice).padStart(2, '0');
  const base = (match ? match[2] : titulo)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[`*_/()]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return `${numero}_${base || 'seccion'}.md`;
}

/**
 * Divide MAPA_PROYECTO.md en `mapa/<NN>_<area>.md` + `mapa/INDICE.md`.
 * Mantiene el mapa completo por retrocompatibilidad, pero permite lectura selectiva.
 */
function escribirMapaDividido(contenidoFinal, huella, marcaTiempo) {
  const lineas = contenidoFinal.split('\n');
  const secciones = [];
  let actual = null;
  for (const linea of lineas) {
    const match = linea.match(/^##\s+(.+)$/);
    if (match) {
      if (actual) secciones.push(actual);
      actual = { titulo: match[1].trim(), lineas: [linea] };
    } else if (actual) {
      actual.lineas.push(linea);
    }
  }
  if (actual) secciones.push(actual);

  fs.mkdirSync(CARPETA_MAPA, { recursive: true });
  const vigentes = new Set();
  let indice = 0;
  const filas = [
    '# Índice del mapa — VIDEOCODE',
    '',
    `> Actualizado: \`${marcaTiempo}\` (huella \`${huella}\`).`,
    '> Lee solo el archivo del área que vas a modificar; no cargues el mapa completo.',
    '',
    '| Archivo | Contenido | Líneas | ~Tokens |',
    '|---|---|---:|---:|',
  ];

  for (const seccion of secciones) {
    indice += 1;
    const archivo = nombreArchivoSeccion(seccion.titulo, indice);
    vigentes.add(archivo);
    const cuerpo = `${seccion.lineas.join('\n').trimEnd()}\n`;
    const ruta = path.join(CARPETA_MAPA, archivo);
    const previo = leerTextoOpcional(ruta);
    if (previo !== cuerpo) {
      const temporal = `${ruta}.tmp_${process.pid}`;
      try {
        fs.writeFileSync(temporal, cuerpo, 'utf8');
        fs.renameSync(temporal, ruta);
      } finally {
        if (fs.existsSync(temporal)) fs.rmSync(temporal, { force: true });
      }
    }
    filas.push(
      `| \`mapa/${archivo}\` | ${seccion.titulo.replace(/\|/g, '/')} | ${cuerpo.split('\n').length} | ~${Math.round(
        cuerpo.length / 3.8
      )} |`
    );
  }

  // Limpiar solo los archivos generados que ya no correspondan a una sección.
  for (const archivo of fs.readdirSync(CARPETA_MAPA)) {
    if (!/^\d{2}_.*\.md$/.test(archivo) || vigentes.has(archivo)) continue;
    fs.rmSync(path.join(CARPETA_MAPA, archivo), { force: true });
  }

  const contenidoIndice = `${filas.join('\n')}\n`;
  if (leerTextoOpcional(RUTA_INDICE_MAPA) !== contenidoIndice) {
    fs.writeFileSync(RUTA_INDICE_MAPA, contenidoIndice, 'utf8');
  }
  return [...vigentes];
}

function escribirAtomico(ruta, contenido) {
  const temporal = `${ruta}.tmp_${process.pid}_${Date.now()}`;
  try {
    fs.writeFileSync(temporal, contenido, 'utf8');
    fs.renameSync(temporal, ruta);
  } finally {
    if (fs.existsSync(temporal)) fs.rmSync(temporal, { force: true });
  }
}

/**
 * Actualiza MAPA_PROYECTO.md, `mapa/*` y ARQUITECTURA_ACTUAL.md solo si cambió algo
 * relevante (o si `forzar: true`). Usa escritura atómica para evitar archivos truncados.
 */
export function actualizarMapa({ forzar = false, silencioso = false } = {}) {
  const { contenidoFinal, huella, marcaTiempo } = construirContenidoMapa();
  const huellaPrevia = leerHuellaActual();
  const faltaSplit = !fs.existsSync(RUTA_INDICE_MAPA);
  const mapaAlDia = !forzar && huellaPrevia === huella && !faltaSplit;

  const arquitectura = construirContenidoArquitectura(marcaTiempo);
  const arquitecturaAlDia =
    !forzar &&
    fs.existsSync(RUTA_ARQUITECTURA) &&
    leerHuellaDe(RUTA_ARQUITECTURA) === arquitectura.huella;

  if (mapaAlDia && arquitecturaAlDia) {
    if (!silencioso) {
      console.error(`[mapa] Sin cambios (huella ${huella}): MAPA_PROYECTO.md y ARQUITECTURA_ACTUAL.md ya están al día.`);
    }
    return {
      actualizado: false,
      huella,
      ruta: RUTA_MAPA,
      secciones: [],
      arquitectura: { actualizado: false, huella: arquitectura.huella, ruta: RUTA_ARQUITECTURA },
    };
  }

  let secciones = [];
  if (!mapaAlDia) {
    escribirAtomico(RUTA_MAPA, contenidoFinal);
    secciones = escribirMapaDividido(contenidoFinal, huella, marcaTiempo);
  }
  if (!arquitecturaAlDia) {
    escribirAtomico(RUTA_ARQUITECTURA, arquitectura.contenidoFinal);
  }

  // Generar catálogo de estilos automáticamente (T8 del PLAN_TRASLADO_STICKMAN.md)
  let catalogoResultado = { actualizado: false, ruta: null };
  if (typeof generarCatalogoEstilos === 'function') {
    try {
      generarCatalogoEstilos();
      catalogoResultado = { actualizado: true, ruta: './generar_catalogo_estilos.mjs' };
    } catch {
      catalogoResultado = { actualizado: false, ruta: './generar_catalogo_estilos.mjs' };
    }
  }

  if (!silencioso) {
    if (!mapaAlDia) {
      console.error(`[mapa] MAPA_PROYECTO.md actualizado (huella ${huella}).`);
      console.error(`[mapa] Lectura selectiva lista: mapa/INDICE.md + ${secciones.length} archivo(s) de área.`);
    }
    if (!arquitecturaAlDia) {
      console.error(`[mapa] ARQUITECTURA_ACTUAL.md regenerado (huella ${arquitectura.huella}).`);
    }
    if (catalogoResultado.actualizado) {
      console.error(`[mapa] reglas/CATALOGO_ESTILOS.md actualizado automáticamente.`);
    }
  }
  return {
    actualizado: !mapaAlDia,
    huella,
    ruta: RUTA_MAPA,
    secciones,
    arquitectura: { actualizado: !arquitecturaAlDia, huella: arquitectura.huella, ruta: RUTA_ARQUITECTURA },
    catalogo: catalogoResultado,
  };
}

/**
 * Versión segura y no bloqueante para invocar desde otros scripts o Vite sin romper nunca el flujo.
 */
export function actualizarMapaSilencioso() {
  try {
    limpiarTemporalesSilencioso();
    return actualizarMapa({ forzar: false, silencioso: true });
  } catch {
    return { actualizado: false, huella: null, ruta: RUTA_MAPA };
  }
}

/**
 * Modo vigilante continuo (`--vigilar`): observa cambios en el repositorio y actualiza MAPA_PROYECTO.md
 * automáticamente con debounce de 350 ms.
 */
export function vigilarYActualizar({ debounceMs = 350 } = {}) {
  actualizarMapa({ forzar: false, silencioso: false });

  const objetivos = [
    'motor',
    'libreria',
    'scripts',
    'proyectos',
    'interfaz',
    'reglas',
    'package.json',
    'vite.config.mjs',
  ];

  let temporizador = null;
  const programar = (origen) => {
    if (temporizador) clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      try {
        const res = actualizarMapa({ forzar: false, silencioso: true });
        if (res.actualizado || res.arquitectura?.actualizado) {
          console.error(`[mapa][vigilar] Documentación actualizada por cambio en ${origen} (huella ${res.huella}).`);
        }
      } catch (error) {
        console.error(`[mapa][vigilar] Error al actualizar: ${error.message}`);
      }
    }, debounceMs);
  };

  const vigilantes = [];
  for (const rel of objetivos) {
    const abs = path.join(RAIZ, rel);
    if (!fs.existsSync(abs)) continue;
    const esDir = fs.statSync(abs).isDirectory();
    try {
      const watcher = fs.watch(abs, { recursive: esDir }, (_evento, archivo) => {
        const texto = String(archivo || rel).replace(/\\/g, '/');
        if (
          texto.includes('.snapshots/') ||
          texto.includes('node_modules/') ||
          texto.includes('.tmp_') ||
          texto.endsWith('MAPA_PROYECTO.md')
        ) {
          return;
        }
        programar(`${rel}/${texto}`);
      });
      vigilantes.push(watcher);
    } catch {
      // Ignorar si alguna ruta no soporta watch en el sistema actual.
    }
  }

  console.error(
    `[mapa][vigilar] Observando ${vigilantes.length} rutas. Presiona Ctrl+C para detener.`
  );

  const cerrar = () => {
    for (const w of vigilantes) {
      try {
        w.close();
      } catch {}
    }
    process.exit(0);
  };
  process.on('SIGINT', cerrar);
  process.on('SIGTERM', cerrar);
  return vigilantes;
}

function ejecutarCLI() {
  const argv = process.argv.slice(2);
  const forzar = argv.includes('--forzar');
  const vigilar = argv.includes('--vigilar');

  try {
    if (vigilar) {
      vigilarYActualizar();
    } else {
      actualizarMapa({ forzar, silencioso: false });
    }
  } catch (error) {
    console.error('[mapa] Error fatal:', error.message);
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
