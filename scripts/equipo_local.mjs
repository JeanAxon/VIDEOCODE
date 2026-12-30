// La PC del dueño no dibuja, no renderiza y no sintetiza voz sin su permiso. Todo eso va a Colab.
//
//   - Los scripts pesados se envían solos a Colab (en_colab.mjs) y abren el navegador únicamente con abrirNavegador().
//   - Para usar la PC, la orden se lanza con `npm run permiso:local` (permiso_dueno.mjs): con --colab-ocupado si otro trabajo
//     tiene Colab (permiso permanente del dueño, 2026-12-27) o, si no, cuando él lo aprueba en el chat. Vale para UNA orden. Es igual en todos los programas de agentes. Además, candado_navegador.mjs cierra el Chromium de VIDEOCODE.
//   - La protección está activa si .env.local dice VIDEOCODE_RENDER_COLAB=1. Se lee del archivo, no de la variable, para que
//     una orden no pueda apagarla. Sin esa línea (instalación 100 % local) todo corre en la PC, como siempre.
// Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { entornoDedicada, exigirDedicada } from './gpu_dedicada.mjs';
import { tienePermiso } from './permiso_dueno.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const enColab = () => process.env.VIDEOCODE_EN_COLAB === '1' || Boolean(process.env.COLAB_RELEASE_TAG);

/** ¿El dueño pidió que su PC no haga el trabajo pesado? */
export function pcProtegida(raiz = RAIZ) {
  try { return /^\s*VIDEOCODE_RENDER_COLAB\s*=\s*["']?1\b/m.test(fs.readFileSync(path.join(raiz, '.env.local'), 'utf8')); } catch { return false; }
}

/**
 * Comprueba con nvidia-smi si la gráfica local existe y está libre (uso ≤ 35 % y ≥ 1500 MB de VRAM libres).
 * No ejecuta nada pesado: solo consulta telemetría en milisegundos.
 */
export function estadoGpuLocal(ejecutar = spawnSync) {
  if (enColab()) return { disponible: false, libre: false, resumen: 'en Colab' };
  const r = ejecutar('nvidia-smi', ['--query-gpu=name,utilization.gpu,memory.used,memory.total', '--format=csv,noheader,nounits'], { encoding: 'utf8', timeout: 3000 });
  if (r.error || r.status !== 0 || !r.stdout?.trim()) return { disponible: false, libre: false, resumen: 'sin gráfica NVIDIA disponible' };
  const [nombre, usoRaw, usadaRaw, totalRaw] = r.stdout.trim().split('\n')[0].split(',').map((s) => s.trim());
  const usoGpuPct = Number(usoRaw);
  const vramUsadaMb = Number(usadaRaw);
  const vramTotalMb = Number(totalRaw);
  if ([usoGpuPct, vramUsadaMb, vramTotalMb].some((n) => !Number.isFinite(n))) return { disponible: false, libre: false, resumen: 'lectura de GPU no válida' };
  const vramLibreMb = Math.max(0, vramTotalMb - vramUsadaMb);
  const libre = usoGpuPct <= 35 && vramLibreMb >= 1500;
  return {
    disponible: true,
    libre,
    nombre,
    usoGpuPct,
    vramUsadaMb,
    vramTotalMb,
    vramLibreMb,
    resumen: `${nombre} (${usoGpuPct}% uso, ${vramUsadaMb}/${vramTotalMb} MB VRAM)`,
  };
}

/** La voz en la PC: el modelo local (0,6B; el de Colab, 1,7B, no cabe en 4 GB) y las librerías CUDA del entorno. */
export function entornoVozLocal(base = process.env, raiz = RAIZ) {
  const lib = path.join(raiz, '.venv_qwen3', 'lib');
  const cuda = fs.existsSync(lib) ? fs.readdirSync(lib).flatMap((v) => ['cublas', 'cudnn'].map((n) => path.join(lib, v, 'site-packages', 'nvidia', n, 'lib'))).filter((d) => fs.existsSync(d)) : [];
  return { ...base, VIDEOCODE_TTS_MOTOR: 'qwen3tts', VIDEOCODE_TTS_MODEL: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base', LD_LIBRARY_PATH: [...cuda, base.LD_LIBRARY_PATH].filter(Boolean).join(':') };
}

/* ------------------------------------------------------------------ permiso del dueño */

const PIDE_PERMISO = 'Si Colab está ocupado, no preguntes: `npm run permiso:local -- --colab-ocupado -- <orden>`. Si falla o no sirve para esto, confírmalo con el dueño en el chat (si aún no lo indicó) y ejecuta `npm run permiso:local -- --confirmado-en-chat --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>`.';

/** Detiene el proceso si va a cargar la PC sin permiso. En Colab no hace nada. */
export function exigirPermisoLocal(que, raiz = RAIZ) {
  if (enColab() || !pcProtegida(raiz) || tienePermiso(raiz)) return;
  throw new Error(`[equipo-local] «${que}» no puede ejecutarse en la PC del dueño: va siempre a Colab. ${PIDE_PERMISO}`);
}

/* ------------------------------------------------------------------ navegador */

/** ¿El video dibuja con Three.js? Mira proyecto.js y los módulos propios, no las muestras de estilo. */
export function esEscena3D(carpeta) {
  const js = (dir) => { try { return fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'anclasPalabras.js').map((f) => path.join(dir, f)); } catch { return []; } };
  return ['', 'beats', 'escenas', 'utileria'].flatMap((d) => js(path.join(carpeta, d)))
    .some((f) => /from ['"]three['"]|@libreria\/(?:estudio3d|piezas3d)/.test(fs.readFileSync(f, 'utf8')));
}

/**
 * Chromium completo, el mismo del render. Sin `executablePath`, Playwright abre sin ventana otro programa
 * (chrome-headless-shell): quien compare capturas entre pasos debe usar siempre este.
 */
export function encontrarChromiumOpcional(chromium) {
  try {
    const canonica = chromium.executablePath();
    if (canonica && fs.existsSync(canonica)) return canonica;
  } catch {
    /* continuar con búsqueda local */
  }
  const esWin = process.platform === 'win32';
  const esMac = process.platform === 'darwin';
  const bases = esWin
    ? [path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')]
    : esMac
      ? [path.join(process.env.HOME || '', 'Library', 'Caches', 'ms-playwright')]
      : [path.join(process.env.XDG_CACHE_HOME || path.join(process.env.HOME || '', '.cache'), 'ms-playwright')];
  const relativos = esWin
    ? ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']
    : esMac
      ? ['chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium']
      : ['chrome-linux64/chrome', 'chrome-linux/chrome'];
  for (const base of bases) {
    if (!base || !fs.existsSync(base)) continue;
    const carpetas = fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
    for (const c of carpetas) {
      for (const rel of relativos) {
        const candidato = path.join(base, c, ...rel.split('/'));
        if (fs.existsSync(candidato)) return candidato;
      }
    }
  }
  return undefined;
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
  const navegador = await chromium.launch({ headless: true, ...opciones, args, env: entornoDedicada(opciones.env) });
  if (!gpu) return navegador;
  // Sin esta comprobación, un fallo del controlador pasaría inadvertido y el 3D volvería a la CPU o a la integrada.
  const pagina = await navegador.newPage();
  const motor = await pagina.evaluate(() => {
    const g = document.createElement('canvas').getContext('webgl2');
    return g ? g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER) : 'sin WebGL';
  });
  await pagina.close();
  try { exigirDedicada(motor); } catch (e) { await navegador.close(); throw e; }
  return navegador;
}

/* ------------------------------------------------------------------ órdenes de los agentes */

// Que lo importe o lo abra, no que lo nombre (contar procesos o buscar texto es inocuo).
const DIBUJA = /chromium\s*\.\s*launch|\b(?:from|import|require)\s*\(?\s*["'`]?(?:playwright|puppeteer|@remotion\/renderer)/;
// Saca fotos con un script propio: para eso está `npm run fotos`. Medir o depurar con el navegador, sin fotos, sigue permitido en Colab.
const FOTOGRAFIA = /\.\s*screenshot\s*\(/;
const USA_FOTOS = 'Las fotos del video se sacan solo con `npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:palabra,13:2..4x6"` (en Colab, varias a la vez; opciones --limpio, --recorte, --escala, --pagina y --codigo al inicio de scripts/fotos.mjs).';
const RENDER_EXTERNO = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:npx\s+(?:-y\s+|--yes\s+)?)?(?:remotion|hyperframes)(?:@\S+)?\s+(?:render|still|snapshot)\b/;
// El Chrome del dueño no lleva candado: aquí se frena solo si se le pide dibujar sin ventana, que es como lo usan los agentes.
const NAVEGADOR_OCULTO = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:(?:timeout|nice|nohup|time|exec|xvfb-run)\s+(?:-\S+\s+)*(?:\d\S*\s+)?)*["']?(?:\S*\/)?(?:google-chrome(?:-\w+)?|chromium(?:-browser)?|chrome|chrome-headless-shell|headless_shell|firefox|brave(?:-browser)?)(?:\.original-videocode)?["']?\s[^\n;&|]*--?(?:headless|screenshot|print-to-pdf)/;
const CON_PERMISO = /((?:^|[;&|(\n])\s*)(?:npm run (?:-s |--silent )*permiso:local|node \S*scripts\/permiso_dueno\.mjs)\s(?:"[^"]*"|'[^']*'|[^\n;&|])*/g;
const EJECUTA = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:(?:timeout|nice|nohup|time)\s+(?:-\S+\s+)*(?:\d\S*\s+)?)*(?:\S*\/)?(node|bun|tsx|python3?)\s+([^\n;&|]*)/g;

/** ¿La orden manda a Colab un script propio, en archivo o escrito en la misma orden, que saca fotos? */
function fotografiaPorSuCuenta(orden, cwd, raiz) {
  if (FOTOGRAFIA.test(orden)) return true;
  const variables = Object.fromEntries([...orden.matchAll(/(?:^|[;&|\n]|\s)(\w+)=["']?([^\s;&|"']+)/g)].map((m) => [m[1], m[2]]));
  const cd = /(?:^|[;&|\n])\s*cd\s+["']?([^"'\s;&|]+)/.exec(orden);
  const base = cd ? path.resolve(cwd, cd[1]) : cwd;
  for (const [archivo] of orden.replace(/\$\{?(\w+)\}?/g, (t, n) => variables[n] ?? t).matchAll(/[^\s"'()=;&|<>]+\.(?:m?js|cjs|ts|py)\b/g)) {
    for (const ruta of [path.resolve(base, archivo), path.resolve(raiz, archivo)]) {
      if (path.dirname(ruta) === path.join(raiz, 'scripts')) continue;
      try { if (FOTOGRAFIA.test(fs.readFileSync(ruta, 'utf8'))) return true; } catch { /* no existe en esta PC */ }
    }
  }
  return false;
}

/** Motivo para no dejar pasar una orden de Bash que dibujaría en la PC o se saltaría el permiso; null si es inocua. */
export function ordenProhibida(orden, cwd = RAIZ, raiz = RAIZ) {
  if (!pcProtegida(raiz)) return null;
  const pide = `${USA_FOTOS} Otro trabajo con navegador va a Colab: \`npm run colab:correr -- --proyecto=<id> -- node <script> <opciones>\`. ${PIDE_PERMISO}`;
  if (new RegExp(`(?:^|[\\s;&|(])(?:export\\s+)?(?:VIDEOCODE_EN_COLAB|COLAB_RELEASE_TAG|VIDEOCODE_RENDER_COLAB)=`).test(orden)) return '[equipo-local] Esa variable no se escribe a mano: saltaría el permiso del dueño.';
  orden = orden.replace(CON_PERMISO, '$1'); // esa parte la decide el dueño en su ventana
  if (NAVEGADOR_OCULTO.test(orden)) return `[equipo-local] Eso dibuja con un navegador en la PC del dueño. ${pide}`;
  if (/\bcolab:correr\b|en_colab\.mjs/.test(orden)) return fotografiaPorSuCuenta(orden, cwd, raiz) ? `[fotos] Ese script saca sus propias fotos. ${USA_FOTOS}` : null;
  if (RENDER_EXTERNO.test(orden)) return `[equipo-local] Eso renderiza en la PC del dueño. ${pide}`;
  let base = cwd;
  const cd = /^\s*cd\s+["']?([^"'\s;&|]+)["']?\s*(?:&&|;|\n)/.exec(orden);
  if (cd) base = path.resolve(cwd, cd[1].replace(/^~/, process.env.HOME || '~'));
  for (const [, , resto] of orden.matchAll(EJECUTA)) {
    const enLinea = /(?:^|\s)(?:-e|--eval|-c|-p|--input-type\S*|-)(?=\s|$)|<</.test(resto);
    const usaHeredoc = /<</.test(resto);
    if (enLinea && DIBUJA.test(usaHeredoc ? orden : resto)) return `[equipo-local] Ese código abre un navegador en la PC del dueño. ${pide}`;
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
