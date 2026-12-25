// La PC del dueño no dibuja, no renderiza y no sintetiza voz sin su permiso. Todo eso va a Colab.
//
//   - Los scripts pesados se envían solos a Colab (en_colab.mjs) y abren el navegador únicamente con abrirNavegador().
//   - Para usar la PC, el agente pregunta con AskUserQuestion «Equipo local · <qué>: <motivo>», opciones "Permitir" y
//     "No permitir". El guardián (guardian_reparto.mjs) anota aquí la respuesta: vale para UNA orden y 30 minutos.
//     Con el permiso dado, se repite la orden añadiendo --local.
//   - La protección está activa si .env.local dice VIDEOCODE_RENDER_COLAB=1. Se lee del archivo, no de la variable, para que
//     una orden no pueda apagarla. Sin esa línea (instalación 100 % local) todo corre en la PC, como siempre.
// Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ARCHIVO_PERMISO_LOCAL = 'permiso_local.json';
export const VARIABLE_PERMITIDO = 'VIDEOCODE_LOCAL_PERMITIDO';
const VIGENCIA_MS = 30 * 60 * 1000;
const MOTIVO_MIN = 20;

const rutaPermiso = (raiz) => path.join(raiz, 'salida', '_agente', ARCHIVO_PERMISO_LOCAL);

export const enColab = () => process.env.VIDEOCODE_EN_COLAB === '1' || Boolean(process.env.COLAB_RELEASE_TAG);

/** ¿El dueño pidió que su PC no haga el trabajo pesado? */
export function pcProtegida(raiz = RAIZ) {
  try { return /^\s*VIDEOCODE_RENDER_COLAB\s*=\s*["']?1\b/m.test(fs.readFileSync(path.join(raiz, '.env.local'), 'utf8')); } catch { return false; }
}

/* ------------------------------------------------------------------ permiso del dueño */

/** Lee «Equipo local · qué: motivo». null si la pregunta no trata de esto. */
export function leerPreguntaLocal(texto) {
  if (!/^\s*equipo local\b/i.test(texto || '')) return null;
  const m = /^\s*equipo local\s*[·|-]\s*([^:]+?)\s*:\s*([\s\S]+)$/i.exec(texto);
  if (!m || m[2].trim().length < MOTIVO_MIN) return { error: 'usa "Equipo local · <qué se ejecutaría>: <por qué no sirve Colab y cuánto cargará la PC>"' };
  return { que: m[1], motivo: m[2].trim() };
}

export function anotarPermisoLocal({ que, motivo }, raiz = RAIZ) {
  fs.mkdirSync(path.dirname(rutaPermiso(raiz)), { recursive: true });
  fs.writeFileSync(rutaPermiso(raiz), `${JSON.stringify({ que, motivo, fecha: Date.now() }, null, 2)}\n`);
}

/** Usa el permiso si existe y no caducó. Después hay que volver a preguntar. */
export function gastarPermisoLocal(raiz = RAIZ, ahora = Date.now()) {
  let p = null;
  try { p = JSON.parse(fs.readFileSync(rutaPermiso(raiz), 'utf8')); } catch { return false; }
  fs.rmSync(rutaPermiso(raiz), { force: true });
  return Number.isFinite(p?.fecha) && ahora - p.fecha >= 0 && ahora - p.fecha < VIGENCIA_MS;
}

/** Detiene el proceso si va a cargar la PC sin permiso. En Colab no hace nada. */
export function exigirPermisoLocal(que, raiz = RAIZ) {
  if (enColab() || !pcProtegida(raiz) || process.env[VARIABLE_PERMITIDO] === '1') return;
  if (gastarPermisoLocal(raiz)) { process.env[VARIABLE_PERMITIDO] = '1'; return; } // lo heredan los procesos hijos de esta orden
  throw new Error(
    `[equipo-local] «${que}» no puede ejecutarse en la PC del dueño: va siempre a Colab. ` +
    'Si Colab no sirve para esto, pregúntale antes con AskUserQuestion: "Equipo local · <qué>: <motivo>" (opciones "Permitir" y "No permitir").'
  );
}

/* ------------------------------------------------------------------ navegador */

/** ¿El video dibuja con Three.js? Mira proyecto.js y los módulos propios, no las muestras de estilo. */
export function esEscena3D(carpeta) {
  const js = (dir) => { try { return fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'anclasPalabras.js').map((f) => path.join(dir, f)); } catch { return []; } };
  return ['', 'beats', 'escenas', 'utileria'].flatMap((d) => js(path.join(carpeta, d)))
    .some((f) => /from ['"]three['"]|@libreria\/estudio3d/.test(fs.readFileSync(f, 'utf8')));
}

/**
 * Único lugar que abre Chrome. `carpeta` (la del proyecto) o `gpu` deciden si hay 3D: entonces WebGL va en la tarjeta
 * gráfica. El 2D se pinta por software, que da siempre los mismos píxeles. `--use-angle=d3d11` solo existe en Windows: en Linux Chrome lo ignora y dibuja con la CPU.
 */
export async function abrirNavegador(chromium, { carpeta = null, gpu = Boolean(carpeta) && esEscena3D(carpeta), ...opciones } = {}) {
  exigirPermisoLocal('abrir un navegador para dibujar');
  const angle = process.platform === 'win32' ? 'd3d11' : 'gl-egl';
  const args = gpu
    ? ['--use-gl=angle', `--use-angle=${angle}`, '--enable-webgl', '--ignore-gpu-blocklist', '--disable-gpu-rasterization', '--disable-dev-shm-usage', '--no-sandbox']
    : ['--disable-dev-shm-usage', '--no-sandbox'];
  const navegador = await chromium.launch({ headless: true, ...opciones, args });
  if (!gpu) return navegador;
  // Sin esta comprobación, un fallo del controlador pasaría inadvertido y todo el 3D volvería a la CPU.
  const pagina = await navegador.newPage();
  const motor = await pagina.evaluate(() => {
    const g = document.createElement('canvas').getContext('webgl2');
    return g ? g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER) : 'sin WebGL';
  });
  await pagina.close();
  if (/swiftshader|llvmpipe|sin WebGL/i.test(motor)) {
    await navegador.close();
    throw new Error(`[equipo-local] Chrome no está usando la tarjeta gráfica (${motor}); no se dibuja 3D con la CPU.`);
  }
  return navegador;
}

/* ------------------------------------------------------------------ órdenes de los agentes */

// Que lo importe o lo abra, no que lo nombre (contar procesos o buscar texto es inocuo).
const DIBUJA = /chromium\s*\.\s*launch|\b(?:from|import|require)\s*\(?\s*["'`]?(?:playwright|puppeteer|@remotion\/renderer)/;
const RENDER_EXTERNO = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:npx\s+(?:-y\s+|--yes\s+)?)?(?:remotion|hyperframes)(?:@\S+)?\s+(?:render|still|snapshot)\b/;
const EJECUTA = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:(?:timeout|nice|nohup|time)\s+(?:-\S+\s+)*(?:\d\S*\s+)?)*(?:\S*\/)?(node|bun|tsx|python3?)\s+([^\n;&|]*)/g;

/** Motivo para no dejar pasar una orden de Bash que dibujaría en la PC o se saltaría el permiso; null si es inocua. */
export function ordenProhibida(orden, cwd = RAIZ, raiz = RAIZ) {
  if (!pcProtegida(raiz)) return null;
  const pide = 'Va a Colab: `npm run colab:correr -- --proyecto=<id> -- node <script> <opciones>`. Para usar la PC, pregunta antes con "Equipo local · <qué>: <motivo>".';
  if (new RegExp(`(?:^|[\\s;&|(])(?:export\\s+)?(?:${VARIABLE_PERMITIDO}|VIDEOCODE_EN_COLAB|COLAB_RELEASE_TAG|VIDEOCODE_RENDER_COLAB)=`).test(orden)) return '[equipo-local] Esa variable no se escribe a mano: saltaría el permiso del dueño.';
  if (/\bcolab:correr\b|en_colab\.mjs/.test(orden)) return null;
  if (RENDER_EXTERNO.test(orden)) return `[equipo-local] Eso renderiza en la PC del dueño. ${pide}`;
  let base = cwd;
  const cd = /^\s*cd\s+["']?([^"'\s;&|]+)["']?\s*(?:&&|;|\n)/.exec(orden);
  if (cd) base = path.resolve(cwd, cd[1].replace(/^~/, process.env.HOME || '~'));
  for (const [, , resto] of orden.matchAll(EJECUTA)) {
    const enLinea = /(?:^|\s)(?:-e|--eval|-c|-p|--input-type\S*|-)(?=\s|$)|<</.test(resto);
    if (enLinea && DIBUJA.test(orden)) return `[equipo-local] Ese código abre un navegador en la PC del dueño. ${pide}`;
    const archivo = resto.split(/\s+/).map((x) => x.replace(/^["']|["']$/g, '')).find((x) => /\.(m?js|cjs|ts|py)$/.test(x));
    if (!archivo) continue;
    const ruta = path.resolve(base, archivo);
    if (path.dirname(ruta) === path.join(raiz, 'scripts')) continue; // los oficiales ya se envían solos a Colab
    let codigo = '';
    try { codigo = fs.readFileSync(ruta, 'utf8'); } catch { continue; }
    if (DIBUJA.test(codigo)) return `[equipo-local] ${path.basename(ruta)} abre un navegador en la PC del dueño. ${pide}`;
  }
  return null;
}
