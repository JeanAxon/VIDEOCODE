// Render de video con aceleración GPU (NVIDIA + NVENC + todos los núcleos) y caché incremental por beat.
// Uso: node scripts/render_video.mjs --proyecto=<nombre> [--beat=<id>] [--modo=max|normal]
//      [--incremental] [--exigir-qa] [--gpu=auto|nvidia] [--encoder=auto|nvenc|x264]
//      [--workers=N] [--formato=jpeg|png] [--json] [--json-progreso] [--mudo] [--audio=<ruta>]
//      [--movimiento-reducido]  (genera <id>_movimiento_reducido.mp4 sin flashes/animaciones CSS y con SFX -6 dB)
//      [--motion-blur] [--submuestras=1..16] [--obturador=0.05..1.0] [--aislar-red] [--sin-cdp]
import { fotosIguales, medidaFoto } from './comparar_fotos.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { enColab, exigirPermisoLocal, pcProtegida } from './equipo_local.mjs';
import { tienePermiso } from './permiso_dueno.mjs';
import { entornoDedicada, exigirDedicada } from './gpu_dedicada.mjs';
import { procesosDeRender } from './paginas_paralelas.mjs';
import { MonitorTelemetria, detectarWebGL } from './telemetria.mjs';
import { crearEmisorProgreso } from './progreso.mjs';
import { actualizarMapaSilencioso } from './actualizar_mapa.mjs';
import { sincronizarGastoTokensEnRender } from './registrar_tokens.mjs';
import { actualizarAprendizajes } from './aprendizajes.mjs';
import {
  verificarCompuertasPublicacion,
  sincronizarEstadoPlanSilencioso,
} from './estado_plan.mjs';
import {
  RAIZ_REPO as RAIZ,
  cargarTiemposProyecto,
  detectarModoDeclarativo,
  leerEscenasProyecto,
  reconciliarTimeline,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { conMarca, contarMarca, enObjetos, huellaMarca, opcionesObjetos } from './marca.mjs';
import { GRUPO_CERRADO, TECHO } from './calidad_entrega.mjs';
import { calcularHashBeatDeclarativo } from './esquema_escenas.mjs';
import { cargarEnvLocal } from './proveedores_voz/registro.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Lienzo de composición (DOM + WebGL): QA, zonas seguras y escenas se calibran aquí.
const ANCHO = 720;
const ALTO = 1280;
// Entrega: el MP4 final se codifica directo al formato de publicación (Facebook Reels),
// para no depender de un export posterior en `exportar:redes`.
const ANCHO_SALIDA = 1080;
const ALTO_SALIDA = 1920;
// Nitidez: los SVG y textos se rasterizan directo al tamaño de entrega (1080×1920) en vez de ampliar 720p.
// `--escala=1` recupera la captura rápida para pruebas.
const ESCALAS_CAPTURA = [1, 1.5];
const ESCALA_CAPTURA_DEFECTO = 1.5;
const FPS = 30;
const DURACION_LEGACY = 5.0;
const UMBRAL_FRAMES_PARALELO = 40;
const FRAMES_POR_BLOQUE = 40;
const CALIDAD_JPEG = 95;
const MAX_WORKERS = 12;
// Las tarjetas de escritorio limitan los codificadores a la vez; las de Colab (T4, L4, A100) no.
const MAX_WORKERS_NVENC = enColab() ? 12 : 3;
const MODOS = ['normal', 'max'];
const GPUS = ['auto', 'nvidia']; // la integrada está prohibida: gpu_dedicada.mjs
const ENCODERS = ['auto', 'nvenc', 'x264'];
const FORMATOS = ['jpeg', 'png'];

/** Solo se ejecuta como CLI cuando Node invoca directamente este archivo. */
function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'render_video.mjs');
}

/** En modo --json o --json-progreso todo lo demás va a stderr para dejar stdout limpio. */
function crearSalida(modoJson, modoProgreso) {
  const redirigirStderr = modoJson || modoProgreso;
  return {
    log: (...partes) => (redirigirStderr ? console.error(...partes) : console.log(...partes)),
    warn: (...partes) => (redirigirStderr ? console.error(...partes) : console.warn(...partes)),
    error: (...partes) => console.error(...partes),
    json: (evento) => {
      if (modoJson && !modoProgreso) console.log(JSON.stringify(evento));
    },
  };
}

function parsearArgs(argv) {
  const valores = {};
  for (const arg of argv) {
    if (
      arg === '--json' ||
      arg === '--json-progreso' ||
      arg === '--mudo' ||
      arg === '--movimiento-reducido' ||
      arg === '--motion-blur' ||
      arg === '--aislar-red' ||
      arg === '--sin-cdp' ||
      arg === '--incremental' ||
      arg === '--exigir-qa' ||
      arg === '--forzar'
    ) {
      valores[arg] = '1';
      continue;
    }
    const pos = arg.indexOf('=');
    if (!arg.startsWith('--') || pos === -1) continue;
    valores[arg.slice(0, pos)] = arg.slice(pos + 1).trim();
  }

  const modo = (valores['--modo'] ?? 'normal').toLowerCase();
  if (!MODOS.includes(modo)) {
    throw new Error(`Modo inválido para --modo: "${modo}". Usa "normal" o "max".`);
  }
  const esMax = modo === 'max';

  const proyecto = valores['--proyecto'] ?? 'prueba_01';
  const beat = valores['--beat'] || null;

  const gpu = (valores['--gpu'] ?? (esMax ? 'auto' : 'auto')).toLowerCase();
  if (!GPUS.includes(gpu)) {
    throw new Error(`GPU inválida para --gpu: "${gpu}". Usa "auto" o "nvidia": la gráfica integrada está bloqueada.`);
  }

  const encoder = (valores['--encoder'] ?? 'auto').toLowerCase();
  if (!ENCODERS.includes(encoder)) {
    throw new Error(`Encoder inválido para --encoder: "${encoder}". Usa "auto", "nvenc" o "x264".`);
  }

  const workers = Number.parseInt(valores['--workers'] ?? (enColab() ? procesosDeRender() : esMax ? '8' : '4'), 10);
  if (!Number.isInteger(workers) || workers < 1 || workers > MAX_WORKERS) {
    throw new Error(
      `Valor inválido para --workers: "${valores['--workers']}". Debe ser un entero entre 1 y ${MAX_WORKERS}.`
    );
  }

  const formato = (valores['--formato'] ?? 'jpeg').toLowerCase();
  if (!FORMATOS.includes(formato)) {
    throw new Error(`Formato inválido para --formato: "${formato}". Usa "jpeg" o "png".`);
  }

  const escalaCaptura = Number.parseFloat(valores['--escala'] ?? String(ESCALA_CAPTURA_DEFECTO));
  if (!ESCALAS_CAPTURA.includes(escalaCaptura)) {
    throw new Error(`Valor inválido para --escala: "${valores['--escala']}". Usa ${ESCALAS_CAPTURA.join(' o ')}.`);
  }

  const submuestrasDefecto = valores['--motion-blur'] === '1' ? '4' : '1';
  const submuestras = Number.parseInt(valores['--submuestras'] ?? submuestrasDefecto, 10);
  if (!Number.isInteger(submuestras) || submuestras < 1 || submuestras > 16) {
    throw new Error(
      `Valor inválido para --submuestras: "${valores['--submuestras']}". Debe ser un entero entre 1 y 16.`
    );
  }

  const obturador = Number.parseFloat(valores['--obturador'] ?? '0.54');
  if (!Number.isFinite(obturador) || obturador < 0.05 || obturador > 1.0) {
    throw new Error(
      `Valor inválido para --obturador: "${valores['--obturador']}". Debe ser un número entre 0.05 y 1.0.`
    );
  }

  return {
    proyecto,
    beat,
    modo,
    gpu,
    encoder,
    workers,
    formato,
    escalaCaptura,
    submuestras,
    obturador,
    aislarRed: valores['--aislar-red'] === '1',
    sinCdp: valores['--sin-cdp'] === '1',
    incremental: valores['--incremental'] === '1',
    exigirQa: valores['--exigir-qa'] === '1',
    forzar: valores['--forzar'] === '1',
    json: valores['--json'] === '1',
    jsonProgreso: valores['--json-progreso'] === '1',
    mudo: valores['--mudo'] === '1',
    audio: valores['--audio'] ?? null,
    movimientoReducido: valores['--movimiento-reducido'] === '1',
  };
}

/**
 * Resuelve la pista a muxear sin recodificar el video.
 * Prioridad: --mudo > --audio=<ruta> > salida/<proyecto>/mezcla.wav > render mudo.
 */
function resolverAudio({ rutas, mudo, audioManual, movimientoReducido = false }) {
  if (mudo) return { ruta: null, origen: 'mudo' };

  if (audioManual) {
    const ruta = path.resolve(RAIZ, audioManual);
    if (!fs.existsSync(ruta) || !fs.statSync(ruta).isFile()) {
      throw new Error(
        `No se encontró el archivo de audio de --audio: "${audioManual}" (resuelto: ${rutaRelativa(ruta)}).`
      );
    }
    return { ruta, origen: 'manual' };
  }

  if (movimientoReducido) {
    const candidatas = [
      path.join(rutas.carpetaSalida, 'mezcla_pro_movimiento_reducido.wav'),
      path.join(rutas.carpetaSalida, 'mezcla_movimiento_reducido.wav'),
    ];
    for (const rutaVar of candidatas) {
      if (fs.existsSync(rutaVar) && fs.statSync(rutaVar).isFile()) {
        return { ruta: rutaVar, origen: 'automatico_movimiento_reducido' };
      }
    }
  }

  const rutaAutomatica = rutas.archivoMezcla;
  if (fs.existsSync(rutaAutomatica) && fs.statSync(rutaAutomatica).isFile()) {
    return { ruta: rutaAutomatica, origen: 'automatico' };
  }
  return { ruta: null, origen: 'sin_audio' };
}

function ejecutarComando(comando, argumentos, timeout = 8000) {
  try {
    const respuesta = spawnSync(comando, argumentos, {
      encoding: 'utf8',
      timeout,
      windowsHide: true,
    });
    if (respuesta.error || respuesta.status !== 0) return null;
    return respuesta.stdout || '';
  } catch {
    return null;
  }
}

function detectarGpuAutomatica() {
  const raizSistema = process.env.SystemRoot || 'C:\\Windows';
  const comandos = [
    'nvidia-smi',
    'nvidia-smi.exe',
    path.join(raizSistema, 'System32', 'nvidia-smi.exe'),
  ];
  for (const comando of comandos) {
    const salida = ejecutarComando(
      comando,
      ['--query-gpu=name', '--format=csv,noheader'],
      4000
    );
    if (salida && /nvidia|geforce|rtx|quadro|tesla|\bl4\b|\ba100\b|\bv100\b/i.test(salida)) return 'nvidia';
  }
  if (!enColab()) throw new Error('[gpu] No se encontró la gráfica dedicada NVIDIA; no se renderiza con la integrada.');
  return 'ninguna';
}

function detectarNvenc() {
  const salida = ejecutarComando('ffmpeg', ['-hide_banner', '-encoders'], 8000);
  return Boolean(salida && /\bh264_nvenc\b/.test(salida));
}

function revision(carpeta) {
  const coincidencia = carpeta.match(/-(\d+)$/);
  return coincidencia ? Number(coincidencia[1]) : 0;
}

/** Carpetas donde Playwright guarda sus navegadores segun el sistema operativo. */
function basesPlaywright() {
  if (process.platform === 'win32') {
    return [path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')];
  }
  if (process.platform === 'darwin') {
    return [path.join(process.env.HOME || '', 'Library', 'Caches', 'ms-playwright')];
  }
  const cache = process.env.XDG_CACHE_HOME || path.join(process.env.HOME || '', '.cache');
  return [path.join(cache, 'ms-playwright')];
}

/** Devuelve el ejecutable exacto de Chromium que se va a lanzar (Windows, Linux o macOS). */
function encontrarChromiumPlaywright({ soloHeadlessShell = false } = {}) {
  const candidatos = [];

  // 1) Ruta canónica informada por playwright-core (funciona en cualquier sistema).
  try {
    const canonica = chromium.executablePath();
    if (!soloHeadlessShell && canonica && fs.existsSync(canonica)) candidatos.push(canonica);
  } catch {
    // Algunas versiones no exponen executablePath(): se continúa con el escaneo.
  }

  const esWin = process.platform === 'win32';
  const esMac = process.platform === 'darwin';
  const relativosCompletos = esWin
    ? ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']
    : esMac
      ? ['chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium']
      : ['chrome-linux64/chrome', 'chrome-linux/chrome'];
  const relativosHeadless = esWin
    ? ['chrome-headless-shell.exe', 'chrome-win/headless_shell.exe', 'chrome-win64/headless_shell.exe']
    : esMac
      ? ['chrome-headless-shell']
      : ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome-headless-shell'];

  const bases = basesPlaywright().filter((b) => b && fs.existsSync(b));

  // 2) Chromium completo y 3) Chrome headless shell (el escaneo cubre las distintas plataformas).
  for (const base of bases) {
    const carpetas = fs
      .readdirSync(base)
      .sort((a, b) => revision(b) - revision(a));
    for (const carpeta of carpetas) {
      let relativos = null;
      if (!soloHeadlessShell && /^chromium-\d+$/.test(carpeta)) relativos = relativosCompletos;
      else if (/^chromium_headless_shell-\d+$/.test(carpeta)) relativos = relativosHeadless;
      if (!relativos) continue;
      for (const relativo of relativos) {
        const ejecutable = path.join(base, carpeta, ...relativo.split('/'));
        if (fs.existsSync(ejecutable)) candidatos.push(ejecutable);
      }
    }
  }

  const unicos = [...new Set(candidatos)];
  if (unicos.length === 0) {
    if (soloHeadlessShell) return null;
    throw new Error(
      `No se encontró Chromium de Playwright (bases: ${bases.join(', ') || 'ninguna'}). ` +
      'Instálalo con: npx playwright-core install chromium'
    );
  }
  return unicos[0];
}

/** Registra el ejecutable exacto de Chromium para que Windows use la GPU de alto rendimiento. */
function forzarGpuNvidiaWindows(ejecutable, salida) {
  if (process.platform !== 'win32') {
    salida.warn('[gpu] El forzado de GPU por registro de Windows solo aplica en win32.');
    return false;
  }

  const clave = 'HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences';
  const respuesta = spawnSync(
    'reg',
    [
      'add',
      clave,
      '/v',
      ejecutable,
      '/t',
      'REG_SZ',
      '/d',
      'GpuPreference=2;',
      '/f',
    ],
    { encoding: 'utf8', windowsHide: true }
  );

  if (respuesta.error || respuesta.status !== 0) {
    salida.warn(
      `[gpu] No se pudo registrar la preferencia de GPU en Windows: ${respuesta.error?.message || respuesta.stderr?.trim() || 'reg add falló'}`
    );
    return false;
  }

  salida.log(`[gpu] Windows → GpuPreference=2; registrada para ${ejecutable}`);
  return true;
}

function informarWebGL(info, salida) {
  const renderer = String(info?.renderer || 'No disponible');
  const esNvidia = /nvidia|geforce|rtx|quadro|tesla/i.test(renderer);
  const esIntel = /intel|uhd|iris/i.test(renderer);

  if (esNvidia) {
    salida.log(`[gpu] WebGL corriendo en GPU NVIDIA: ${renderer}`);
  } else if (esIntel) {
    salida.log(`[gpu] WebGL corriendo en GPU integrada Intel: ${renderer}`);
  } else {
    salida.log(`[gpu] WebGL corriendo por software/CPU: ${renderer}`);
  }

  return { esNvidia, esIntel };
}

/**
 * Escala el lienzo 720×1280 al tamaño de entrega y fija el color en BT.709 de rango limitado.
 * La captura (JPEG/PNG) llega en rango completo y matriz BT.601 (JPEG), así que se convierte
 * explícitamente para que el archivo etiquetado como BT.709 se vea como debe en las redes.
 * Cuando la captura ya llega a 1080×1920 (`escalaCaptura = 1.5`), usa `flags=neighbor` para
 * convertir color/rango 1:1 sin remuestreo espacial Lanczos innecesario.
 */
export function filtroEntrega(escalaCaptura = ESCALA_CAPTURA_DEFECTO) {
  const esTamanoEntrega =
    Math.round(ANCHO * escalaCaptura) === ANCHO_SALIDA &&
    Math.round(ALTO * escalaCaptura) === ALTO_SALIDA;
  const algoritmoEscala = esTamanoEntrega ? 'neighbor' : 'lanczos';
  return [
    `scale=${ANCHO_SALIDA}:${ALTO_SALIDA}:flags=${algoritmoEscala}:in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709`,
    'setsar=1',
    'format=yuv420p',
  ].join(',');
}

function argsCodificador(codificador, rutaSegmento, escalaCaptura, proyecto) {
  // Parámetros comunes de entrega: mismo perfil y color para todos los codificadores,
  // porque los segmentos se concatenan con `-c copy` y deben ser compatibles.
  const entrega = [
    '-vf',
    conMarca(filtroEntrega(escalaCaptura), proyecto),
    '-profile:v',
    'high',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-color_range',
    'tv',
    ...TECHO,
    ...GRUPO_CERRADO[codificador === 'nvenc' ? 'nvenc' : 'x264'],
    '-pix_fmt',
    'yuv420p',
  ];
  const comun = ['-r', String(FPS), rutaSegmento];
  if (codificador === 'nvenc') {
    return [
      '-c:v',
      'h264_nvenc',
      '-preset',
      'p3',
      '-rc',
      'vbr',
      '-cq',
      '17',
      '-b:v',
      '0',
      ...entrega,
      ...comun,
    ];
  }
  return [
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '16',
    ...entrega,
    ...comun,
  ];
}

function resolverBeat(timelineInfo, filtroBeat) {
  if (!filtroBeat || !timelineInfo) return null;
  const porId = timelineInfo.beats.find((b) => b.id === filtroBeat);
  if (porId) return porId;
  const idx = Number(filtroBeat);
  if (Number.isInteger(idx)) {
    if (timelineInfo.beats[idx]) return timelineInfo.beats[idx];
    if (timelineInfo.beats[idx - 1]) return timelineInfo.beats[idx - 1];
  }
  throw new Error(
    `Beat "${filtroBeat}" no encontrado. Disponibles: ${timelineInfo.beats.map((b) => b.id).join(', ')}`
  );
}

/**
 * Tramos de poco más de 1 s que los procesos van tomando de una cola. Con un tramo fijo por proceso, quien recibía la escena
 * más pesada seguía trabajando solo mientras los demás ya habían terminado.
 */
function dividirEnBloques(frameInicio, frameFin, numWorkers) {
  const totalFrames = frameFin - frameInicio;
  const cuantos = numWorkers === 1 ? 1 : Math.max(numWorkers, Math.ceil(totalFrames / FRAMES_POR_BLOQUE));
  const base = Math.floor(totalFrames / cuantos);
  const resto = totalFrames % cuantos;
  const bloques = [];
  let cursor = frameInicio;

  for (let i = 0; i < cuantos; i++) {
    const cantidad = base + (i < resto ? 1 : 0);
    bloques.push({
      indice: i,
      inicio: cursor,
      fin: cursor + cantidad,
      cantidad,
    });
    cursor += cantidad;
  }

  return bloques;
}

async function abrirPaginaLista(
  navegador,
  url,
  etiqueta,
  tiemposAudioCrudo = null,
  movimientoReducido = false,
  opcionesExtra = {}
) {
  const {
    motionBlur = null,
    aislarRed = false,
    escalaCaptura = ESCALA_CAPTURA_DEFECTO,
    omitirFrameInicial = false,
  } = opcionesExtra || {};
  const pagina = await navegador.newPage(
    capturaSegura ? { viewport: null } : { viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: escalaCaptura }
  );
  if (capturaSegura) {
    // Escala 0 = la nativa de Chrome (--force-device-scale-factor): la superficie ya mide lo que la foto.
    const cdp = await pagina.context().newCDPSession(pagina);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: ANCHO, height: ALTO, deviceScaleFactor: 0, mobile: false });
    sesionesFoto.set(pagina, cdp);
  }

  if (aislarRed) {
    await pagina.route(/^https?:\/\//i, (ruta) => {
      const destino = ruta.request().url();
      if (/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(destino)) {
        return ruta.continue();
      }
      return ruta.abort();
    });
  }

  if (
    tiemposAudioCrudo ||
    movimientoReducido ||
    omitirFrameInicial ||
    (motionBlur && motionBlur.submuestras > 1)
  ) {
    await pagina.addInitScript(
      ({ datosAudio, reducido, blurCfg, omitirInicial }) => {
        if (datosAudio) window.__VIDEOCODE_AUDIO_TIEMPOS__ = datosAudio;
        if (omitirInicial) window.__VIDEOCODE_OMITIR_FRAME_INICIAL__ = true;
        if (blurCfg && blurCfg.submuestras > 1) {
          window.__VIDEOCODE_MOTION_BLUR__ = {
            submuestras: blurCfg.submuestras,
            obturador: blurCfg.obturador,
          };
        }
        window.__VIDEOCODE_MOVIMIENTO_REDUCIDO__ = Boolean(reducido);
        if (!reducido) return;
        const aplicar = () => {
          try {
            document.documentElement.classList.add('movimiento-reducido');
            const estilo = document.createElement('style');
            estilo.id = 'videocode-movimiento-reducido';
            estilo.textContent =
              '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}';
            (document.head || document.documentElement).appendChild(estilo);
          } catch {
            /* DOM aún no disponible */
          }
        };
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', aplicar, { once: true });
        } else {
          aplicar();
        }
      },
      {
        datosAudio: tiemposAudioCrudo,
        reducido: Boolean(movimientoReducido),
        blurCfg: motionBlur,
        omitirInicial: Boolean(omitirFrameInicial),
      }
    );
  }

  pagina.on('pageerror', (err) => console.error(`[video][${etiqueta}][pageerror]`, err));

  await pagina.goto(url, { waitUntil: 'domcontentloaded' });
  await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, {
    timeout: 90000,
  });

  return pagina;
}

let capturaSegura = false;
const MAX_FOTOS_POR_FOTOGRAMA = 8;
let medidaSegura = '';
const sesionesFoto = new WeakMap(); // página → sesión CDP con la que se fotografía en captura segura

/** Se ejecuta en la página: oculta y vuelve a mostrar todo para que Chrome pinte el fotograma de nuevo. */
function repintar() {
  const raiz = document.documentElement;
  const previa = raiz.style.visibility;
  raiz.style.visibility = 'hidden';
  return new Promise((listo) => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      raiz.style.visibility = previa;
      listo();
    }));
  });
}

/** Ver reglas/CAPTURA_SEGURA.md: dos fotos por CDP sin repintar entre ellas saldrían iguales aunque estén dañadas. */
async function fotografiarNativa(pagina, sesion, { type: format, quality }, fotograma) {
  const foto = async () =>
    Buffer.from((await sesion.send('Page.captureScreenshot', { format, quality, fromSurface: true })).data, 'base64');
  let previa = await foto();
  const medida = medidaFoto(previa);
  if (medida !== medidaSegura) throw new Error(`La foto del fotograma ${fotograma} mide ${medida} y debía medir ${medidaSegura}.`);
  for (let n = 2; n <= MAX_FOTOS_POR_FOTOGRAMA; n++) {
    await pagina.evaluate(repintar);
    const actual = await foto();
    if (await fotosIguales(previa, actual, format)) return actual;
    previa = actual;
  }
  throw new Error(`El fotograma ${fotograma} no se estabiliza tras ${MAX_FOTOS_POR_FOTOGRAMA} fotos.`);
}

/**
 * Crea un capturador reutilizable por página usando CDP directo (`Page.captureScreenshot`)
 * para eliminar la sobrecarga de comprobaciones de `pagina.screenshot()` por fotograma.
 * Si la sesión CDP no está disponible o falla al abrirse, devuelve `null` para caer a `pagina.screenshot()`.
 */
export async function crearCapturadorCdp(pagina) {
  try {
    const contexto = typeof pagina?.context === 'function' ? pagina.context() : null;
    if (!contexto || typeof contexto.newCDPSession !== 'function') return null;
    const cdp = await contexto.newCDPSession(pagina);
    if (!cdp || typeof cdp.send !== 'function') return null;

    let abierto = true;
    return {
      async capturar(opcionesCaptura = {}) {
        if (!abierto) {
          throw new Error('La sesión CDP de captura ya fue cerrada.');
        }
        const formatoCdp = opcionesCaptura?.type === 'png' ? 'png' : 'jpeg';
        const calidadCdp = Number.isFinite(Number(opcionesCaptura?.quality))
          ? Number(opcionesCaptura.quality)
          : CALIDAD_JPEG;
        const parametros = {
          format: formatoCdp,
          ...(formatoCdp === 'jpeg' ? { quality: calidadCdp } : {}),
          fromSurface: true,
        };
        const res = await cdp.send('Page.captureScreenshot', parametros);
        if (!res || typeof res.data !== 'string') {
          throw new Error('Page.captureScreenshot devolvió una respuesta inválida sin datos base64.');
        }
        return Buffer.from(res.data, 'base64');
      },
      async cerrar() {
        if (!abierto) return;
        abierto = false;
        try {
          if (typeof cdp.detach === 'function') {
            await cdp.detach();
          }
        } catch {
          // Ignorar errores al desprender la sesión CDP si la página ya cerró.
        }
      },
    };
  } catch {
    return null;
  }
}

/**
 * Foto del fotograma actual vía CDP directo (si está disponible) con degradación automática
 * a `pagina.screenshot()` ante cualquier fallo. En captura segura exige dos seguidas idénticas.
 */
export async function fotografiar(
  pagina,
  opcionesCaptura,
  fotograma,
  capturador = null,
  { segura = capturaSegura } = {}
) {
  if (segura && sesionesFoto.has(pagina)) return fotografiarNativa(pagina, sesionesFoto.get(pagina), opcionesCaptura, fotograma);
  let usarCapturador = Boolean(
    capturador && typeof capturador.capturar === 'function' && !capturador._degradado
  );

  const tomarFoto = async () => {
    if (usarCapturador) {
      try {
        return await capturador.capturar(opcionesCaptura);
      } catch {
        // Degradar limpiamente a pagina.screenshot() sin abortar el render.
        usarCapturador = false;
        try {
          capturador._degradado = true;
        } catch {
          // Ignorar si el capturador es inmutable.
        }
      }
    }
    return pagina.screenshot(opcionesCaptura);
  };

  let previa = await tomarFoto();
  if (!segura) return previa;
  for (let n = 2; n <= MAX_FOTOS_POR_FOTOGRAMA; n++) {
    const actual = await tomarFoto();
    if (actual.equals(previa)) {
      if (n > 2) console.log(`[video] Fotograma ${fotograma}: a medio pintar, estable en la foto ${n}`);
      return actual;
    }
    previa = actual;
  }
  throw new Error(`El fotograma ${fotograma} no se estabiliza tras ${MAX_FOTOS_POR_FOTOGRAMA} fotos.`);
}

const CAIDA_SOSPECHOSA = 0.5; // una foto que pesa menos de la mitad que la anterior puede ser un lienzo sin entregar
const MAX_REDIBUJOS = 6;

/**
 * Con WebGL, Chrome entrega a veces el lienzo en negro un solo fotograma, y repetir la foto sin volver a dibujar da
 * el mismo negro. Si la foto pesa mucho menos que la anterior (o es la primera del bloque), se vuelve a dibujar y se
 * exige que dos dibujos seguidos coincidan. Un fotograma oscuro a propósito sale igual y se conserva.
 */
export async function confirmarFoto(foto, { pesoAnterior = 0, redibujar, fotograma }) {
  if (pesoAnterior && foto.length >= pesoAnterior * CAIDA_SOSPECHOSA) return foto;
  let previa = foto;
  for (let n = 1; n <= MAX_REDIBUJOS; n++) {
    const actual = await redibujar();
    // Dos dibujos del mismo fotograma pueden variar unos bytes en la tarjeta: basta con que pesen casi lo mismo.
    if (Math.abs(actual.length - previa.length) <= Math.max(actual.length, previa.length) * 0.03) {
      if (n > 1) console.log(`[video] Fotograma ${fotograma}: salió vacío y se volvió a dibujar`);
      return actual;
    }
    previa = actual;
  }
  throw new Error(`El fotograma ${fotograma} no se estabiliza tras ${MAX_REDIBUJOS} dibujos.`);
}

async function codificarBloque({
  pagina,
  capturador = null,
  bloque,
  formato,
  escalaCaptura = ESCALA_CAPTURA_DEFECTO,
  rutaSegmento,
  proyecto,
  codificador,
  procesosActivos,
  onProgreso,
  contarProgreso,
}) {
  const vcodecEntrada = formato === 'jpeg' ? 'mjpeg' : 'png';
  const opcionesCaptura =
    formato === 'jpeg'
      ? { type: 'jpeg', quality: CALIDAD_JPEG }
      : { type: 'png' };

  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      vcodecEntrada,
      '-r',
      String(FPS),
      '-i',
      '-',
      ...argsCodificador(codificador, rutaSegmento, escalaCaptura, proyecto),
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  );

  procesosActivos.add(ffmpeg);

  let stderrBuffer = '';
  ffmpeg.stderr.on('data', (chunk) => {
    stderrBuffer += chunk.toString('utf8');
    if (stderrBuffer.length > 8192) stderrBuffer = stderrBuffer.slice(-8192);
  });
  // Si NVENC muere al iniciar, escribir en stdin puede emitir EPIPE.
  ffmpeg.stdin.on('error', () => {});

  let errorFfmpegTemprano = null;
  const promesaFfmpeg = new Promise((resolver, rechazar) => {
    ffmpeg.on('error', (err) => {
      procesosActivos.delete(ffmpeg);
      errorFfmpegTemprano = err;
      rechazar(err);
    });
    ffmpeg.on('close', (codigo) => {
      procesosActivos.delete(ffmpeg);
      if (codigo === 0) resolver();
      else {
        const err = new Error(
          `FFmpeg (worker ${bloque.indice}, ${codificador}) terminó con código ${codigo}.\n${stderrBuffer.trim()}`
        );
        errorFfmpegTemprano = err;
        rechazar(err);
      }
    });
  });
  // Evita UnhandledPromiseRejection si FFmpeg falla antes de llegar a `await promesaFfmpeg`.
  promesaFfmpeg.catch(() => {});

  try {
    let pesoAnterior = 0;
    for (let f = bloque.inicio; f < bloque.fin; f++) {
      if (errorFfmpegTemprano) throw errorFfmpegTemprano;
      await pagina.evaluate(
        ({ frame, fps }) => window.irAFrame(frame, fps),
        { frame: f, fps: FPS }
      );
      const buffer = await confirmarFoto(await fotografiar(pagina, opcionesCaptura, f, capturador), {
        pesoAnterior,
        fotograma: f,
        redibujar: async () => {
          await pagina.evaluate(async ({ frame, fps }) => {
            window.irAFrame(frame, fps);
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          }, { frame: f, fps: FPS });
          return fotografiar(pagina, opcionesCaptura, f, capturador);
        },
      });
      pesoAnterior = buffer.length;
      if (errorFfmpegTemprano) throw errorFfmpegTemprano;

      if (!ffmpeg.stdin.write(buffer)) {
        await new Promise((r) => ffmpeg.stdin.once('drain', r));
      }

      if (contarProgreso) onProgreso();
    }

    ffmpeg.stdin.end();
    await promesaFfmpeg;
    return codificador;
  } catch (err) {
    try {
      ffmpeg.stdin.destroy();
      ffmpeg.kill('SIGKILL');
    } catch {
      // El proceso ya finalizó.
    }
    err.stderr = stderrBuffer;
    throw err;
  }
}

/** Codifica con el codec pedido; si NVENC falla, repite el bloque con libx264 sin abortar. */
async function renderizarBloque(opciones) {
  try {
    return await codificarBloque({ ...opciones, contarProgreso: true });
  } catch (err) {
    if (opciones.codificador !== 'nvenc') throw err;

    const detalle = String(err.stderr || err.message || '')
      .trim()
      .split(/\r?\n/)
      .slice(-5)
      .join(' | ');
    opciones.salida.warn(
      `[video][worker ${opciones.bloque.indice}] NVENC falló; reintentando con libx264. ${detalle}`
    );
    return await codificarBloque({
      ...opciones,
      codificador: 'x264',
      contarProgreso: false,
    });
  }
}

function resumirEncoder(codificadores) {
  const conNvenc = codificadores.filter((c) => c === 'nvenc').length;
  const conX264 = codificadores.length - conNvenc;
  if (conNvenc > 0 && conX264 > 0) return 'h264_nvenc+libx264';
  return conNvenc > 0 ? 'h264_nvenc' : 'libx264';
}

function hashArchivoOpcional(hash, ruta) {
  if (fs.existsSync(ruta) && fs.statSync(ruta).isFile()) {
    hash.update(path.basename(ruta));
    hash.update(fs.readFileSync(ruta));
  }
}

/** Archivos .js de una carpeta y sus subcarpetas, en orden estable. */
function listarJs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((e) => (e.isDirectory() ? listarJs(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []));
}

const PALABRAS_ANTES_DE_REGEX = new Set([
  'return', 'throw', 'case', 'typeof', 'void', 'delete',
  'in', 'of', 'instanceof', 'await', 'yield', 'new', 'else', 'do',
]);

const PUNTUACION_NO_REGEX = new Set([')', ']']);

function puedeIniciarRegex(tokenPrevio) {
  if (!tokenPrevio) return true;
  if (tokenPrevio.tipo === 'puntuacion') return !PUNTUACION_NO_REGEX.has(tokenPrevio.valor);
  if (tokenPrevio.tipo === 'id') return PALABRAS_ANTES_DE_REGEX.has(tokenPrevio.valor);
  return false;
}

function leerCadenaLiteral(codigo, inicio, comilla) {
  let texto = '';
  let i = inicio + 1;
  while (i < codigo.length) {
    const ch = codigo[i];
    if (ch === '\\') {
      const sig = codigo[i + 1] ?? '';
      texto += sig === 'n' ? '\n' : sig === 'r' ? '\r' : sig === 't' ? '\t' : sig;
      i += 2;
      continue;
    }
    if (ch === comilla) return { valor: texto, fin: i + 1 };
    texto += ch;
    i += 1;
  }
  return { valor: texto, fin: codigo.length };
}

function saltarLiteralRegex(codigo, inicio) {
  let i = inicio + 1;
  let enClase = false;
  while (i < codigo.length) {
    const ch = codigo[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '\n' || ch === '\r') return i + 1;
    if (ch === '[') enClase = true;
    else if (ch === ']') enClase = false;
    else if (ch === '/' && !enClase) {
      i += 1;
      while (i < codigo.length && /[A-Za-z]/.test(codigo[i])) i += 1;
      return i;
    }
    i += 1;
  }
  return codigo.length;
}

function tokenizarRangoJs(codigo, inicio = 0, cerrarEnLlave = false) {
  const tokens = [];
  let i = inicio;
  let llavesInternas = 0;

  while (i < codigo.length) {
    const ch = codigo[i];
    if (/\s/.test(ch) || ch === '\uFEFF') {
      i += 1;
      continue;
    }
    if (ch === '/' && codigo[i + 1] === '/') {
      const nl = codigo.indexOf('\n', i + 2);
      i = nl === -1 ? codigo.length : nl + 1;
      continue;
    }
    if (ch === '/' && codigo[i + 1] === '*') {
      const fin = codigo.indexOf('*/', i + 2);
      i = fin === -1 ? codigo.length : fin + 2;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      const cad = leerCadenaLiteral(codigo, i, ch);
      tokens.push({ tipo: 'cadena', valor: cad.valor });
      i = cad.fin;
      continue;
    }
    if (ch === '`') {
      let j = i + 1;
      let texto = '';
      let esDinamica = false;
      const tokensInterpolados = [];
      while (j < codigo.length) {
        const c = codigo[j];
        if (c === '\\') {
          texto += codigo[j + 1] ?? '';
          j += 2;
          continue;
        }
        if (c === '`') {
          j += 1;
          break;
        }
        if (c === '$' && codigo[j + 1] === '{') {
          esDinamica = true;
          const sub = tokenizarRangoJs(codigo, j + 2, true);
          tokensInterpolados.push(...sub.tokens);
          j = sub.fin;
          continue;
        }
        texto += c;
        j += 1;
      }
      if (!esDinamica) {
        tokens.push({ tipo: 'cadena', valor: texto });
      } else {
        tokens.push({ tipo: 'plantilla_dinamica', valor: '' });
        if (tokensInterpolados.length > 0) {
          tokens.push({ tipo: 'puntuacion', valor: '(' }, ...tokensInterpolados, { tipo: 'puntuacion', valor: ')' });
        }
      }
      i = j;
      continue;
    }
    if (ch === '/' && codigo[i + 1] !== '/' && codigo[i + 1] !== '*' && puedeIniciarRegex(tokens[tokens.length - 1])) {
      i = saltarLiteralRegex(codigo, i);
      tokens.push({ tipo: 'regex', valor: '' });
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < codigo.length && /[A-Za-z0-9_$]/.test(codigo[j])) j += 1;
      tokens.push({ tipo: 'id', valor: codigo.slice(i, j) });
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(codigo[i + 1] || ''))) {
      let j = i + 1;
      while (j < codigo.length && /[0-9A-Za-z_.]/.test(codigo[j])) j += 1;
      tokens.push({ tipo: 'numero', valor: codigo.slice(i, j) });
      i = j;
      continue;
    }
    if (cerrarEnLlave) {
      if (ch === '{') llavesInternas += 1;
      else if (ch === '}') {
        if (llavesInternas === 0) return { tokens, fin: i + 1 };
        llavesInternas -= 1;
      }
    }
    if (ch === '?' && codigo[i + 1] === '.' && !/[0-9]/.test(codigo[i + 2] || '')) {
      tokens.push({ tipo: 'puntuacion', valor: '?.' });
      i += 2;
      continue;
    }
    if (ch === '.' && codigo[i + 1] === '.' && codigo[i + 2] === '.') {
      tokens.push({ tipo: 'puntuacion', valor: '...' });
      i += 3;
      continue;
    }
    tokens.push({ tipo: 'puntuacion', valor: ch });
    i += 1;
  }

  return { tokens, fin: codigo.length };
}

function extraerBindingsClausulaImport(tokens, inicio, finExclusivo) {
  const bindings = [];
  let i = inicio;
  while (i < finExclusivo) {
    const tok = tokens[i];
    if (tok.tipo === 'puntuacion' && tok.valor === ',') {
      i += 1;
      continue;
    }
    if (tok.tipo === 'id' && tok.valor === 'type' && tokens[i + 1] && tokens[i + 1].valor !== 'from' && tokens[i + 1].valor !== ',') {
      i += 1;
      continue;
    }
    if (tok.tipo === 'puntuacion' && tok.valor === '*') {
      if (tokens[i + 1]?.valor === 'as' && tokens[i + 2]?.tipo === 'id') {
        bindings.push({ tipo: 'namespace', importado: '*', local: tokens[i + 2].valor });
        i += 3;
        continue;
      }
      i += 1;
      continue;
    }
    if (tok.tipo === 'puntuacion' && tok.valor === '{') {
      i += 1;
      while (i < finExclusivo && !(tokens[i].tipo === 'puntuacion' && tokens[i].valor === '}')) {
        if (tokens[i].tipo === 'puntuacion' && tokens[i].valor === ',') {
          i += 1;
          continue;
        }
        if (tokens[i].tipo === 'id' && tokens[i].valor === 'type' && tokens[i + 1]?.tipo === 'id' && tokens[i + 1].valor !== 'as') {
          i += 1;
        }
        const imp = tokens[i];
        if (imp && (imp.tipo === 'id' || imp.tipo === 'cadena')) {
          if (tokens[i + 1]?.tipo === 'id' && tokens[i + 1].valor === 'as' && tokens[i + 2]?.tipo === 'id') {
            bindings.push({ tipo: 'nombrado', importado: imp.valor, local: tokens[i + 2].valor });
            i += 3;
            continue;
          }
          bindings.push({ tipo: 'nombrado', importado: imp.valor, local: imp.valor });
        }
        i += 1;
      }
      i += 1;
      continue;
    }
    if (tok.tipo === 'id') {
      bindings.push({ tipo: 'default', importado: 'default', local: tok.valor });
    }
    i += 1;
  }
  return bindings;
}

function analizarModuloJs(codigo) {
  const { tokens } = tokenizarRangoJs(codigo, 0, false);
  const importaciones = [];
  let importDinamico = false;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const prev = tokens[i - 1];
    if (prev?.tipo === 'puntuacion' && (prev.valor === '.' || prev.valor === '?.')) continue;

    if (tok.tipo === 'id' && tok.valor === 'import') {
      const sig = tokens[i + 1];
      if (!sig || (sig.tipo === 'puntuacion' && sig.valor === '.')) continue;

      if (sig.tipo === 'puntuacion' && sig.valor === '(') {
        const arg = tokens[i + 2];
        const cierre = tokens[i + 3];
        if (arg?.tipo === 'cadena' && cierre?.tipo === 'puntuacion' && (cierre.valor === ')' || cierre.valor === ',')) {
          importaciones.push({
            especificador: arg.valor,
            modo: 'dinamico_literal',
            bindings: [],
            rangoTokens: [i, i + 3],
          });
        } else {
          importDinamico = true;
        }
        continue;
      }

      if (sig.tipo === 'cadena') {
        importaciones.push({
          especificador: sig.valor,
          modo: 'efecto',
          bindings: [],
          rangoTokens: [i, i + 1],
        });
        i += 1;
        continue;
      }

      let llaves = 0;
      let j = i + 1;
      while (j < tokens.length) {
        const actual = tokens[j];
        if (actual.tipo === 'puntuacion' && actual.valor === '{') llaves += 1;
        else if (actual.tipo === 'puntuacion' && actual.valor === '}') llaves = Math.max(0, llaves - 1);
        else if (llaves === 0) {
          if (actual.tipo === 'puntuacion' && actual.valor === ';') break;
          if (actual.tipo === 'id' && actual.valor === 'from' && tokens[j + 1]?.tipo === 'cadena') {
            importaciones.push({
              especificador: tokens[j + 1].valor,
              modo: 'estatico',
              bindings: extraerBindingsClausulaImport(tokens, i + 1, j),
              rangoTokens: [i, j + 1],
            });
            i = j + 1;
            break;
          }
        }
        j += 1;
      }
      continue;
    }

    if (tok.tipo === 'id' && tok.valor === 'export') {
      let cursor = i + 1;
      if (tokens[cursor]?.tipo === 'id' && tokens[cursor].valor === 'type') cursor += 1;
      const inicioExport = tokens[cursor];
      if (!inicioExport || inicioExport.tipo !== 'puntuacion') continue;

      if (inicioExport.valor === '*') {
        let j = cursor + 1;
        if (tokens[j]?.tipo === 'id' && tokens[j].valor === 'as' && tokens[j + 1]?.tipo === 'id') j += 2;
        if (tokens[j]?.tipo === 'id' && tokens[j].valor === 'from' && tokens[j + 1]?.tipo === 'cadena') {
          importaciones.push({
            especificador: tokens[j + 1].valor,
            modo: 'reexport',
            bindings: [],
            rangoTokens: [i, j + 1],
          });
          i = j + 1;
        }
        continue;
      }

      if (inicioExport.valor === '{') {
        let llaves = 1;
        let j = cursor + 1;
        while (j < tokens.length && llaves > 0) {
          if (tokens[j].tipo === 'puntuacion' && tokens[j].valor === '{') llaves += 1;
          else if (tokens[j].tipo === 'puntuacion' && tokens[j].valor === '}') llaves -= 1;
          j += 1;
        }
        if (llaves === 0 && tokens[j]?.tipo === 'id' && tokens[j].valor === 'from' && tokens[j + 1]?.tipo === 'cadena') {
          importaciones.push({
            especificador: tokens[j + 1].valor,
            modo: 'reexport',
            bindings: [],
            rangoTokens: [i, j + 1],
          });
          i = j + 1;
        }
      }
    }
  }

  return { tokens, importaciones, importDinamico };
}

function resolverRutaModulo(especificador, archivoOrigen, raiz) {
  if (typeof especificador !== 'string' || !especificador) return null;
  const limpio = especificador.split(/[?#]/)[0];
  if (!limpio) return null;

  let base = null;
  if (limpio.startsWith('./') || limpio.startsWith('../')) {
    base = path.resolve(path.dirname(archivoOrigen), limpio);
  } else if (limpio.startsWith('@libreria/')) {
    base = path.resolve(raiz, 'libreria', limpio.slice('@libreria/'.length));
  } else if (limpio.startsWith('@motor/')) {
    base = path.resolve(raiz, 'motor', limpio.slice('@motor/'.length));
  } else if (limpio.startsWith('@proyectos/')) {
    base = path.resolve(raiz, 'proyectos', limpio.slice('@proyectos/'.length));
  } else if (limpio.startsWith('/libreria/') || limpio.startsWith('/motor/') || limpio.startsWith('/proyectos/')) {
    base = path.resolve(raiz, limpio.slice(1));
  } else {
    return null;
  }

  const candidatos = [
    base,
    `${base}.js`,
    `${base}.mjs`,
    `${base}.json`,
    path.join(base, 'index.js'),
    path.join(base, 'index.mjs'),
  ];
  for (const cand of candidatos) {
    try {
      if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return path.resolve(cand);
    } catch {
      // Continuar con el siguiente candidato.
    }
  }
  return null;
}

function verificarUsoAnclasSoloBeat(tokens, infoImport, idBeat) {
  if (!infoImport || infoImport.modo !== 'estatico' || infoImport.bindings.length === 0) return false;
  const locales = new Set();
  for (const b of infoImport.bindings) {
    if (b.tipo !== 'nombrado' || b.importado !== 'ANCLAS') return false;
    locales.add(b.local);
  }
  const [iniRango, finRango] = infoImport.rangoTokens;

  for (let k = 0; k < tokens.length; k++) {
    if (k >= iniRango && k <= finRango) continue;
    const tok = tokens[k];
    if (tok.tipo !== 'id' || !locales.has(tok.valor)) continue;
    const prev = tokens[k - 1];
    if (prev?.tipo === 'puntuacion' && (prev.valor === '.' || prev.valor === '?.')) continue;

    // 1) ANCLAS.beat_XX o ANCLAS?.beat_XX
    const sig = tokens[k + 1];
    if (sig?.tipo === 'puntuacion' && (sig.valor === '.' || sig.valor === '?.') && tokens[k + 2]?.tipo === 'id') {
      if (tokens[k + 2].valor === idBeat) continue;
      return false;
    }

    // 2) ANCLAS['beat_XX'] o ANCLAS?.['beat_XX']
    if (sig?.tipo === 'puntuacion' && sig.valor === '[' && tokens[k + 2]?.tipo === 'cadena' && tokens[k + 3]?.valor === ']') {
      if (tokens[k + 2].valor === idBeat) continue;
      return false;
    }
    if (
      sig?.tipo === 'puntuacion' &&
      sig.valor === '?.' &&
      tokens[k + 2]?.valor === '[' &&
      tokens[k + 3]?.tipo === 'cadena' &&
      tokens[k + 4]?.valor === ']'
    ) {
      if (tokens[k + 3].valor === idBeat) continue;
      return false;
    }

    // 3) Helpers oficiales de @libreria/papel2d: sfxEn(ANCLAS, n) y tiempoPalabra(ANCLAS, n, ...)
    const fn = tokens[k - 2];
    if (
      fn?.tipo === 'id' &&
      (fn.valor === 'sfxEn' || fn.valor === 'tiempoPalabra') &&
      prev?.valor === '(' &&
      sig?.valor === ','
    ) {
      const argBeat = tokens[k + 2];
      const sep = tokens[k + 3];
      if (sep?.tipo === 'puntuacion' && (sep.valor === ',' || sep.valor === ')')) {
        if (argBeat?.tipo === 'cadena' && argBeat.valor === idBeat) continue;
        if (argBeat?.tipo === 'numero') {
          const num = Number(argBeat.valor);
          if (Number.isInteger(num) && `beat_${String(num).padStart(2, '0')}` === idBeat) continue;
        }
      }
      return false;
    }

    return false;
  }

  return true;
}

const FUNCIONES_CONSTRUCTOR_DECLARATIVO = new Set([
  'construirBeatsDeclarativos',
  'construirBeatsLaboratorio',
  'construirBeatsPersonajes',
]);

function verificarUsoAnclasSoloDeclarativo(tokens, infoImport) {
  if (!infoImport || infoImport.modo !== 'estatico' || infoImport.bindings.length === 0) return false;
  const locales = new Set();
  for (const b of infoImport.bindings) {
    if (b.tipo !== 'nombrado' || b.importado !== 'ANCLAS') return false;
    locales.add(b.local);
  }
  const [iniRango, finRango] = infoImport.rangoTokens;
  for (let k = 0; k < tokens.length; k++) {
    if (k >= iniRango && k <= finRango) continue;
    const tok = tokens[k];
    if (tok.tipo !== 'id' || !locales.has(tok.valor)) continue;
    const prev = tokens[k - 1];
    if (prev?.tipo === 'puntuacion' && (prev.valor === '.' || prev.valor === '?.')) continue;
    // construirBeats*(escenas, ANCLAS, ...)
    const fn = tokens[k - 4];
    const par = tokens[k - 3];
    const comaPrev = tokens[k - 1];
    const sepSig = tokens[k + 1];
    if (
      fn?.tipo === 'id' &&
      FUNCIONES_CONSTRUCTOR_DECLARATIVO.has(fn.valor) &&
      par?.valor === '(' &&
      comaPrev?.valor === ',' &&
      (sepSig?.valor === ')' || sepSig?.valor === ',')
    ) {
      continue;
    }
    return false;
  }
  return true;
}

function extraerMapaAnclas(rutaAnclas) {
  try {
    if (!fs.existsSync(rutaAnclas) || !fs.statSync(rutaAnclas).isFile()) return null;
    const crudo = fs.readFileSync(rutaAnclas, 'utf8').replace(/^\uFEFF/, '');
    let i = 0;
    while (i < crudo.length) {
      if (/\s/.test(crudo[i])) {
        i += 1;
        continue;
      }
      if (crudo.startsWith('//', i)) {
        const nl = crudo.indexOf('\n', i + 2);
        i = nl === -1 ? crudo.length : nl + 1;
        continue;
      }
      if (crudo.startsWith('/*', i)) {
        const fin = crudo.indexOf('*/', i + 2);
        if (fin === -1) return null;
        i = fin + 2;
        continue;
      }
      break;
    }
    const resto = crudo.slice(i);
    const cabecera = /^export\s+const\s+ANCLAS\s*=\s*/.exec(resto);
    if (!cabecera) return null;
    let cuerpoJson = resto.slice(cabecera[0].length).trim();
    if (cuerpoJson.endsWith(';')) cuerpoJson = cuerpoJson.slice(0, -1).trim();
    if (!cuerpoJson.startsWith('{') || !cuerpoJson.endsWith('}')) return null;
    const objeto = JSON.parse(cuerpoJson);
    return objeto && typeof objeto === 'object' && !Array.isArray(objeto) ? objeto : null;
  } catch {
    return null;
  }
}

function recorrerGrafoImports({
  entradas,
  raiz = RAIZ,
  carpetaProyecto,
  ignorarArchivo = null,
  idBeatAnclas = null,
}) {
  const raizAbs = path.resolve(raiz);
  const dirProyectoAbs = path.resolve(raizAbs, carpetaProyecto);
  const prefijoProyecto = dirProyectoAbs.endsWith(path.sep) ? dirProyectoAbs : dirProyectoAbs + path.sep;
  const dirUtileriaAbs = path.join(dirProyectoAbs, 'utileria');
  const prefijoUtileria = dirUtileriaAbs.endsWith(path.sep) ? dirUtileriaAbs : dirUtileriaAbs + path.sep;
  const rutaAnclasAbs = path.join(dirUtileriaAbs, 'anclasPalabras.js');

  const cola = entradas.map((e) => path.resolve(e));
  const visitados = new Set();
  let importDinamico = false;
  let usaAnclas = false;
  let anclasSoloBeatActual = true;
  let anclasSoloPasadoADeclarativo = true;

  while (cola.length > 0) {
    const actual = cola.shift();
    if (visitados.has(actual)) continue;
    if (ignorarArchivo && ignorarArchivo(actual)) continue;
    if (!fs.existsSync(actual) || !fs.statSync(actual).isFile()) continue;

    visitados.add(actual);
    if (!actual.endsWith('.js') && !actual.endsWith('.mjs')) continue;
    // Evitar tokenizar archivos gigantes autogenerados que no tienen imports (ej. anclasPalabras.js).
    if (actual === rutaAnclasAbs) continue;

    const analisis = analizarModuloJs(fs.readFileSync(actual, 'utf8'));
    if (analisis.importDinamico) importDinamico = true;

    for (const imp of analisis.importaciones) {
      const destino = resolverRutaModulo(imp.especificador, actual, raizAbs);
      if (!destino) continue;
      if (ignorarArchivo && ignorarArchivo(destino)) continue;
      if (destino === rutaAnclasAbs) {
        usaAnclas = true;
        if (idBeatAnclas && !verificarUsoAnclasSoloBeat(analisis.tokens, imp, idBeatAnclas)) {
          anclasSoloBeatActual = false;
        }
        if (!verificarUsoAnclasSoloDeclarativo(analisis.tokens, imp)) {
          anclasSoloPasadoADeclarativo = false;
        }
      }
      if (!visitados.has(destino)) cola.push(destino);
    }
  }

  const archivos = [...visitados].sort();
  return {
    archivos,
    archivosProyecto: archivos.filter((a) => a.startsWith(prefijoProyecto)),
    archivosUtileria: archivos.filter((a) => a.startsWith(prefijoUtileria)),
    importDinamico,
    usaAnclas,
    anclasSoloBeatActual: usaAnclas && anclasSoloBeatActual && !importDinamico,
    anclasSoloPasadoADeclarativo: usaAnclas && anclasSoloPasadoADeclarativo && !importDinamico,
  };
}

/**
 * Analiza estáticamente el grafo de `import` / `export ... from` / `import('...')` literales
 * partiendo de `beats/${idBeat}.js` sobre archivos locales (`./`, `../`, `@libreria/`, `@motor/`).
 */
export function resolverDependenciasBeat({ raiz = RAIZ, carpetaProyecto, idBeat }) {
  const raizAbs = path.resolve(raiz);
  const dirProyectoAbs = path.resolve(raizAbs, carpetaProyecto);
  const entrada = path.join(dirProyectoAbs, 'beats', `${idBeat}.js`);
  const existeEntrada = fs.existsSync(entrada) && fs.statSync(entrada).isFile();
  const grafo = recorrerGrafoImports({
    entradas: existeEntrada ? [entrada] : [],
    raiz: raizAbs,
    carpetaProyecto: dirProyectoAbs,
    idBeatAnclas: idBeat,
  });
  return {
    entrada,
    existeEntrada,
    ...grafo,
  };
}

export function calcularHashComunProyecto(rutas, formato, encoderResuelto, fpsEfectivo, escalaCaptura = ESCALA_CAPTURA_DEFECTO, marca = []) {
  const raizEfectiva = path.resolve(rutas.raiz || RAIZ);
  const carpetaProyectoAbs = path.resolve(rutas.carpetaProyecto);
  const hash = crypto.createHash('sha256');
  hash.update(
    `v4|${capturaSegura ? 'segura-nativa|' : ''}captura=${escalaCaptura}|entrada=${ANCHO}x${ALTO}|salida=${ANCHO_SALIDA}x${ALTO_SALIDA}|${fpsEfectivo}|${formato}|${encoderResuelto}|marca=${huellaMarca(path.basename(carpetaProyectoAbs), marca || [])}`
  );
  // Un cambio en la librería o el motor también invalida los segmentos cacheados del render incremental.
  for (const dir of ['motor', 'libreria']) {
    for (const archivo of listarJs(path.join(raizEfectiva, dir))) hashArchivoOpcional(hash, archivo);
  }
  const rutaIndexHtml = path.join(carpetaProyectoAbs, 'index.html');
  const rutaProyectoJs = path.join(carpetaProyectoAbs, 'proyecto.js');
  const rutaProyectoJson = path.resolve(rutas.archivoProyectoJson);
  hashArchivoOpcional(hash, rutaIndexHtml);
  hashArchivoOpcional(hash, rutaProyectoJs);
  hashArchivoOpcional(hash, rutaProyectoJson);

  const dirBeats = path.join(carpetaProyectoAbs, 'beats');
  const prefijoBeats = dirBeats.endsWith(path.sep) ? dirBeats : dirBeats + path.sep;
  const dirEscenas = path.join(carpetaProyectoAbs, 'escenas');
  const prefijoEscenas = dirEscenas.endsWith(path.sep) ? dirEscenas : dirEscenas + path.sep;
  const dirUtileria = path.join(carpetaProyectoAbs, 'utileria');
  const rutaAnclas = path.join(dirUtileria, 'anclasPalabras.js');

  const grafoComun = recorrerGrafoImports({
    entradas: [rutaProyectoJs],
    raiz: raizEfectiva,
    carpetaProyecto: carpetaProyectoAbs,
    ignorarArchivo: (ruta) => ruta.startsWith(prefijoBeats),
  });

  if (grafoComun.importDinamico) {
    // Fallback conservador ante `import(...)` dinámico no literal: hashear toda `utileria/`.
    if (fs.existsSync(dirUtileria) && fs.statSync(dirUtileria).isDirectory()) {
      for (const archivo of listarJs(dirUtileria)) {
        hashArchivoOpcional(hash, archivo);
      }
    }
  } else {
    const yaHasheados = new Set([rutaIndexHtml, rutaProyectoJs, rutaProyectoJson]);
    const esDeclarativo = detectarModoDeclarativo(carpetaProyectoAbs);
    for (const archivo of grafoComun.archivosProyecto) {
      if (yaHasheados.has(archivo) || archivo.startsWith(prefijoEscenas)) continue;
      if (
        esDeclarativo &&
        archivo === rutaAnclas &&
        grafoComun.anclasSoloPasadoADeclarativo &&
        extraerMapaAnclas(rutaAnclas) !== null
      ) {
        continue;
      }
      const rel = path.relative(carpetaProyectoAbs, archivo).split(path.sep).join('/');
      hash.update(rel);
      hash.update(fs.readFileSync(archivo));
    }
  }

  if (fs.existsSync(dirEscenas) && fs.statSync(dirEscenas).isDirectory()) {
    for (const archivo of listarJs(dirEscenas)) {
      hashArchivoOpcional(hash, archivo);
    }
  }
  return hash.digest('hex');
}

function hashearDependenciasCodigoBeat({ hash, rutas, raiz, idBeat }) {
  const carpetaProyectoAbs = path.resolve(rutas.carpetaProyecto);
  const deps = resolverDependenciasBeat({
    raiz,
    carpetaProyecto: carpetaProyectoAbs,
    idBeat,
  });

  if (!deps.existeEntrada) {
    hashArchivoOpcional(hash, rutas.rutaCodigoBeat(idBeat));
    return;
  }

  const dirUtileria = path.join(carpetaProyectoAbs, 'utileria');
  if (deps.importDinamico) {
    // Fallback conservador cuando el beat o sus dependencias usan `import(variable)`.
    const respaldo = new Set(deps.archivosProyecto);
    if (fs.existsSync(dirUtileria) && fs.statSync(dirUtileria).isDirectory()) {
      for (const archivo of listarJs(dirUtileria)) respaldo.add(path.resolve(archivo));
    }
    for (const archivo of [...respaldo].sort()) {
      const rel = path.relative(carpetaProyectoAbs, archivo).split(path.sep).join('/');
      hash.update(rel);
      hash.update(fs.readFileSync(archivo));
    }
    return;
  }

  const rutaAnclas = path.join(dirUtileria, 'anclasPalabras.js');
  for (const archivo of deps.archivosProyecto) {
    if (archivo === rutaAnclas && deps.anclasSoloBeatActual) {
      const mapaAnclas = extraerMapaAnclas(rutaAnclas);
      if (mapaAnclas !== null) {
        hash.update(`utileria/anclasPalabras.js#${idBeat}`);
        hash.update(JSON.stringify(mapaAnclas[idBeat] ?? null));
        continue;
      }
    }
    const rel = path.relative(carpetaProyectoAbs, archivo).split(path.sep).join('/');
    hash.update(rel);
    hash.update(fs.readFileSync(archivo));
  }
}

export function calcularHashBeatRender({ rutas, idBeat, hashComun, frameInicio, frameFin }) {
  const raizEfectiva = path.resolve(rutas.raiz || RAIZ);
  const carpetaProyectoAbs = path.resolve(rutas.carpetaProyecto);
  const hash = crypto.createHash('sha256');
  hash.update(`${hashComun}|${idBeat}|${frameInicio}..${frameFin}`);
  if (detectarModoDeclarativo(carpetaProyectoAbs)) {
    const escenas = leerEscenasProyecto(carpetaProyectoAbs);
    const idxBeat =
      escenas && Array.isArray(escenas.beats)
        ? escenas.beats.findIndex((b) => b && b.id === idBeat)
        : -1;
    const nodoBeat = idxBeat >= 0 ? escenas.beats[idxBeat] : null;
    if (nodoBeat) {
      hash.update(calcularHashBeatDeclarativo(escenas, idBeat));
      const rutaAnclas = path.join(carpetaProyectoAbs, 'utileria', 'anclasPalabras.js');
      if (fs.existsSync(rutaAnclas)) {
        const mapaAnclas = extraerMapaAnclas(rutaAnclas);
        if (mapaAnclas !== null) {
          const alcanceAnclas =
            escenas.version === 'escenas/2'
              ? escenas.beats.slice(0, idxBeat + 1).map((b) => [b.id, mapaAnclas[b.id] ?? null])
              : (mapaAnclas[idBeat] ?? null);
          hash.update(`utileria/anclasPalabras.js#${idBeat}`);
          hash.update(JSON.stringify(alcanceAnclas));
        } else {
          hashArchivoOpcional(hash, rutaAnclas);
        }
      }
      if (nodoBeat.plantilla === 'custom') {
        hashearDependenciasCodigoBeat({ hash, rutas, raiz: raizEfectiva, idBeat });
      }
      return hash.digest('hex');
    }
  }
  hashearDependenciasCodigoBeat({ hash, rutas, raiz: raizEfectiva, idBeat });
  return hash.digest('hex');
}

function verificarQaAntesDeRender({ rutas, exigirQa, filtroBeat, salida }) {
  if (filtroBeat) return;
  if (!fs.existsSync(rutas.archivoQa)) return;
  try {
    const qa = JSON.parse(fs.readFileSync(rutas.archivoQa, 'utf8'));
    const puntaje = qa?.formula_stupy_doo?.puntaje_100;
    const puertasOk = qa?.resumen?.puertas_aprobadas;
    const puertasTot = qa?.resumen?.puertas_totales;
    if (Number.isFinite(puntaje) && puntaje < 85) {
      const msg = `[qa] Aviso: Fórmula Stupy Doo en ${puntaje}/100 (puertas ${puertasOk}/${puertasTot}). Recomendado >= 85/100 antes de render final.`;
      if (exigirQa) throw new Error(`${msg} Abortado por --exigir-qa.`);
      salida.warn(msg);
    }
  } catch (err) {
    if (exigirQa) throw err;
  }
}

async function concatenarSegmentos(rutasSegmentos, rutaLista, rutaVideo, audio = null) {
  const lineasLista = rutasSegmentos.map((ruta) => {
    const abs = path.resolve(ruta).replace(/\\/g, '/').replace(/'/g, "'\\''");
    return `file '${abs}'`;
  });
  fs.writeFileSync(rutaLista, `${lineasLista.join('\n')}\n`, 'utf8');

  await new Promise((resolver, rechazar) => {
    const argumentos = ['-y', '-f', 'concat', '-safe', '0', '-i', rutaLista];

    if (audio?.ruta) {
      // El recorte del beat se aplica como opción de entrada, antes del -i del audio.
      const recorte = audio.tInicio !== undefined && audio.duracion !== undefined;
      if (recorte) {
        if (
          !Number.isFinite(audio.tInicio) ||
          !Number.isFinite(audio.duracion) ||
          audio.duracion <= 0
        ) {
          throw new Error(
            `Recorte de audio inválido para el beat: tInicio=${audio.tInicio}, duracion=${audio.duracion}.`
          );
        }
        argumentos.push(
          '-ss',
          String(Number(audio.tInicio.toFixed(6))),
          '-t',
          String(Number(audio.duracion.toFixed(6)))
        );
      }
      // El video se copia tal cual; sólo la pista de audio se codifica a AAC.
      argumentos.push(
        '-i',
        audio.ruta,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-shortest'
      );
    } else {
      argumentos.push('-c', 'copy');
    }
    argumentos.push('-movflags', '+faststart', rutaVideo);

    const ffmpeg = spawn('ffmpeg', argumentos, { stdio: ['ignore', 'ignore', 'pipe'] });

    let stderrBuffer = '';
    ffmpeg.stderr.on('data', (chunk) => {
      stderrBuffer += chunk.toString('utf8');
      if (stderrBuffer.length > 8192) stderrBuffer = stderrBuffer.slice(-8192);
    });

    ffmpeg.on('error', rechazar);
    ffmpeg.on('close', (codigo) => {
      if (codigo === 0) resolver();
      else rechazar(new Error(`FFmpeg concat terminó con código ${codigo}.\n${stderrBuffer.trim()}`));
    });
  });
}

export async function renderizarVideo(opciones = {}) {
  const args = { ...parsearArgs([]), ...opciones };
  const {
    proyecto: proyectoRaw,
    beat: filtroBeat,
    modo,
    gpu: gpuSolicitada,
    encoder: encoderSolicitado,
    workers: workersSolicitados,
    formato,
    escalaCaptura = ESCALA_CAPTURA_DEFECTO,
    submuestras: submuestrasCli = 1,
    obturador: obturadorCli = 0.54,
    aislarRed = false,
    sinCdp = false,
    incremental,
    exigirQa,
    forzar,
    json: modoJson,
    jsonProgreso,
    mudo,
    audio: audioManual,
    movimientoReducido = false,
  } = args;
  const salida = crearSalida(modoJson, jsonProgreso);
  const progreso = crearEmisorProgreso(jsonProgreso);
  const modoSilenciosoStdout = modoJson || jsonProgreso;

  const rutas = resolverRutasProyecto(proyectoRaw, RAIZ);
  const proyecto = rutas.id;
  if (!fs.existsSync(rutas.carpetaProyecto) || !fs.statSync(rutas.carpetaProyecto).isDirectory()) {
    throw new Error(`No existe el proyecto: proyectos/${proyecto}`);
  }
  let proyectoJsonRender = {};
  try {
    proyectoJsonRender = JSON.parse(fs.readFileSync(rutas.archivoProyectoJson, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    proyectoJsonRender = {};
  }
  // Variante accesible si se pide por CLI o si el proyecto la declara en proyecto.json.
  const modoReducido = Boolean(movimientoReducido) || proyectoJsonRender?.movimientoReducido === true;
  const submuestrasEfectivas =
    submuestrasCli > 1
      ? submuestrasCli
      : Math.max(1, Math.min(16, Math.round(Number(proyectoJsonRender?.motionBlur?.submuestras) || 1)));
  const obturadorEfectivo =
    submuestrasCli > 1
      ? obturadorCli
      : Math.max(0.05, Math.min(1.0, Number(proyectoJsonRender?.motionBlur?.obturador) || 0.54));
  const usarCdp = !sinCdp;
  const opcionesPagina = {
    motionBlur: submuestrasEfectivas > 1 ? { submuestras: submuestrasEfectivas, obturador: obturadorEfectivo } : null,
    aislarRed: Boolean(aislarRed),
    escalaCaptura,
  };
  const opcionesPaginaWorker = {
    ...opcionesPagina,
    omitirFrameInicial: true,
  };

  if (!filtroBeat) {
    await verificarCompuertasPublicacion({
      proyecto,
      comando: incremental ? 'render:rapido' : 'render',
      forzar: Boolean(forzar),
      exigirLint: true,
    });
  }

  verificarQaAntesDeRender({ rutas, exigirQa, filtroBeat, salida });

  const tiemposDisco = cargarTiemposProyecto(proyecto, RAIZ);
  const tiemposAudioInyectar =
    tiemposDisco?.fuente === 'audio_tiempos.json' ? tiemposDisco.crudo : null;

  const audio = resolverAudio({ rutas, mudo, audioManual, movimientoReducido: modoReducido });
  salida.log(
    audio.ruta
      ? `[audio] Mux ${audio.origen}: ${rutaRelativa(audio.ruta)}`
      : `[audio] Render sin pista de audio (${audio.origen}).`
  );
  if (tiemposDisco) {
    salida.log(
      `[tiempos] Fuente: ${tiemposDisco.fuente} (${tiemposDisco.duracionTotalSeg.toFixed(3)} s, ${tiemposDisco.beats.length} beats)`
    );
  }

  const carpetaProyecto = rutas.carpetaSalida;
  const nombreArchivoProyecto = rutas.nombreBase;
  const sufijoBeat = filtroBeat ? `_${filtroBeat}` : '';
  const rutaVideo = filtroBeat
    ? rutas.rutaVideoBeat(filtroBeat)
    : modoReducido
      ? path.join(rutas.carpetaSalida, `${rutas.nombreBase}_movimiento_reducido.mp4`)
      : rutas.archivoVideo;

  fs.mkdirSync(path.dirname(rutaVideo), { recursive: true });

  salida.log(`[video] Proyecto: ${proyecto}${filtroBeat ? ` | Beat: ${filtroBeat}` : ''} | Formato: ${formato}${formato === 'jpeg' ? ` (q=${CALIDAD_JPEG})` : ''}`);
  salida.json({
    tipo: 'inicio',
    proyecto,
    beat: filtroBeat,
    archivo: rutaRelativa(rutaVideo),
  });
  progreso('preparacion', 0, 1, `Configurando render de ${proyecto}`);

  const gpuResuelta = gpuSolicitada === 'auto' ? detectarGpuAutomatica() : gpuSolicitada;
  const nvencDisponible = detectarNvenc();

  let encoderResuelto = 'x264';
  if (encoderSolicitado === 'nvenc') {
    if (nvencDisponible) encoderResuelto = 'nvenc';
    else salida.warn('[encoder] ffmpeg no expone h264_nvenc; se usará libx264.');
  } else if (encoderSolicitado === 'auto') {
    encoderResuelto = nvencDisponible ? 'nvenc' : 'x264';
  }

  salida.log(
    `[video] Modo potencia: ${modo} | GPU: ${gpuResuelta} (solicitada: ${gpuSolicitada}) | Encoder: ${encoderSolicitado} → ${encoderResuelto} | Workers máx: ${workersSolicitados}`
  );

  const monitor = new MonitorTelemetria({
    raiz: RAIZ,
    proyecto,
    tipo: 'video',
    beat: filtroBeat || null,
    alcance: filtroBeat ? 'beat' : 'completo',
    archivo: rutaVideo,
    fpsObjetivo: FPS,
    workers: workersSolicitados,
    formatoCaptura: formato,
    modoJson: modoSilenciosoStdout,
    camposExtra: {
      modoPotencia: modo,
      gpuSeleccionada: gpuResuelta,
      audioIncluido: Boolean(audio.ruta),
      archivoAudio: audio.ruta ? rutaRelativa(audio.ruta) : null,
      fuenteTiempos: tiemposDisco?.fuente || 'navegador',
    },
    video: {
      resolucion: `${ANCHO_SALIDA}x${ALTO_SALIDA}`,
      duracionSeg: tiemposDisco?.duracionTotalSeg ?? DURACION_LEGACY,
      beats: tiemposDisco?.beats?.length ?? 0,
      beatIds: (tiemposDisco?.beats || []).map((b) => b.id),
      fps: tiemposDisco?.fps ?? FPS,
    },
  });

  const ejecutable = encontrarChromiumPlaywright();
  salida.log(`[video] Chromium: ${ejecutable}`);

  if (gpuResuelta === 'nvidia') {
    forzarGpuNvidiaWindows(ejecutable, salida);
  }

  const argumentosChromium =
    process.platform === 'win32'
      ? [
          '--use-gl=angle',
          '--use-angle=d3d11',
          '--enable-webgl',
          '--ignore-gpu-blocklist',
          '--no-sandbox',
        ]
      : [
          '--use-gl=angle',
          '--use-angle=gl-egl',
          '--enable-webgl',
          '--ignore-gpu-blocklist',
          '--no-sandbox',
          '--disable-dev-shm-usage',
        ];
  if (gpuResuelta === 'nvidia') {
    argumentosChromium.unshift('--force_high_performance_gpu');
  }
  // `capturaSegura: true` en proyecto.json: con muchas capas 2D, Chrome puede entregar la foto antes de acabar
  // de pintar y dejar bloques vacíos. Pinta el 2D por CPU y repite cada foto hasta que dos seguidas coinciden.
  const rutaFicha = path.join(RAIZ, 'proyectos', proyecto, 'proyecto.json');
  capturaSegura = fs.existsSync(rutaFicha) && JSON.parse(fs.readFileSync(rutaFicha, 'utf8')).capturaSegura === true;
  medidaSegura = `${ANCHO * escalaCaptura}x${ALTO * escalaCaptura}`;
  const headlessShell = capturaSegura ? encontrarChromiumPlaywright({ soloHeadlessShell: true }) : null;
  if (capturaSegura) {
    // La ventana y la escala nativas evitan que cada foto redimensione y repinte la superficie.
    argumentosChromium.push(`--force-device-scale-factor=${escalaCaptura}`, `--window-size=${ANCHO},${ALTO}`);
    // chrome-headless-shell pinta con la GPU sin daños; el Chromium completo solo es fiable componiendo por CPU.
    if (!headlessShell) argumentosChromium.push('--disable-gpu-rasterization', '--disable-gpu-compositing');
    salida.log(`[video] Captura segura: cada fotograma se comprueba dos veces (${headlessShell ? 'headless-shell, GPU' : 'Chromium completo, CPU'}).`);
  }

  const servidor = await createServer({
    configFile: path.join(RAIZ, 'vite.config.mjs'),
    server: { host: '127.0.0.1', port: 0, strictPort: false },
    logLevel: modoSilenciosoStdout ? 'silent' : 'error',
  });
  await servidor.listen();
  const direccion = servidor.httpServer.address();
  const url = `http://127.0.0.1:${direccion.port}/proyectos/${proyecto}/index.html`;
  salida.log(`[video] Vite listo en ${url}`);

  exigirPermisoLocal('render de video');
  const navegador = await chromium.launch({
    executablePath: headlessShell || ejecutable,
    headless: true,
    args: argumentosChromium,
    env: entornoDedicada(),
  });

  const temporales = [];
  const procesosActivos = new Set();
  const capturadoresCdp = new Set();
  const crearCapturadorPagina = async (pagina) => {
    if (!usarCdp) return null;
    const capturador = await crearCapturadorCdp(pagina);
    if (capturador) capturadoresCdp.add(capturador);
    return capturador;
  };

  try {
    const paginaInicial = await abrirPaginaLista(
      navegador,
      url,
      'w0',
      tiemposAudioInyectar,
      modoReducido,
      opcionesPagina
    );
    const timelineNavegador = await paginaInicial.evaluate(() => window.__TIMELINE_INFO__ || null);
    const timelineInfo = reconciliarTimeline(timelineNavegador, tiemposDisco);
    const fpsEfectivo = timelineInfo?.fpsPorDefecto ?? tiemposDisco?.fps ?? FPS;

    const webgl = await detectarWebGL(paginaInicial);
    monitor.registrarWebGL(webgl);
    informarWebGL(webgl, salida);
    if (!enColab()) exigirDedicada(webgl?.renderer);

    monitor.registrarVideo({
      resolucion: `${ANCHO_SALIDA}x${ALTO_SALIDA}`,
      duracionSeg: timelineInfo?.duracionTotal ?? DURACION_LEGACY,
      beats: timelineInfo?.beats?.length ?? 0,
      beatIds: (timelineInfo?.beats || []).map((b) => b.id),
      fps: fpsEfectivo,
    });

    // La marca del dueño en objetos 3D: se elige en la primera página y se repite igual en las demás.
    let marca = null;
    if (enObjetos(path.basename(rutas.carpetaProyecto)) && timelineInfo) {
      const dura = timelineInfo.duracionTotal;
      const cuantos = Math.min(70, Math.max(1, Math.floor(dura / 1.1)));
      const momentos = Array.from({ length: cuantos }, (_, i) => (i + 0.5) * dura / cuantos);
      marca = await paginaInicial.evaluate(async ([m, o, fps]) => {
        if (!window.__VIDEOCODE_ESCENA__) return []; // Flash 2D: no hay objetos 3D
        return (await import(/* @vite-ignore */ '/motor/marcaEnObjetos.js')).estampadorDelMotor(o, fps).elegir(m);
      }, [momentos, opcionesObjetos(path.basename(rutas.carpetaProyecto)), fpsEfectivo]);
    }
    const ponerMarca = async (pagina) => {
      if (marca?.length) await pagina.evaluate(async ([e, o, fps]) => { await (await import(/* @vite-ignore */ '/motor/marcaEnObjetos.js')).estampadorDelMotor(o, fps).poner(e); }, [marca, opcionesObjetos(path.basename(rutas.carpetaProyecto)), fpsEfectivo]);
      return pagina;
    };
    await ponerMarca(paginaInicial);
    salida.log(contarMarca(path.basename(rutas.carpetaProyecto), marca));

    let frameInicio = 0;
    let frameFin = Math.round(DURACION_LEGACY * fpsEfectivo);
    let beatSeleccionado = null;

    if (timelineInfo) {
      if (filtroBeat) {
        const b = resolverBeat(timelineInfo, filtroBeat);
        beatSeleccionado = b;
        frameInicio = Math.round(b.tInicio * fpsEfectivo);
        frameFin = Math.round(b.tFin * fpsEfectivo);
      } else {
        frameInicio = 0;
        frameFin = Math.round(timelineInfo.duracionTotal * fpsEfectivo);
      }
    }

    const totalFrames = Math.max(1, frameFin - frameInicio);
    const usarIncremental = Boolean(incremental && !filtroBeat && Array.isArray(timelineInfo?.beats) && timelineInfo.beats.length > 0);
    let rutasSegmentos = [];
    let codificadoresUsados = [];

    const rutaLista = path.join(
      carpetaProyecto,
      `.tmp_${nombreArchivoProyecto}${sufijoBeat}_lista.txt`
    );
    temporales.push(rutaLista);

    if (usarIncremental) {
      const dirCacheRender = path.join(carpetaProyecto, 'cache_render');
      fs.mkdirSync(dirCacheRender, { recursive: true });
      const rutaHashes = path.join(dirCacheRender, 'hashes_render.json');
      let hashesPrevios = {};
      if (fs.existsSync(rutaHashes)) {
        try {
          hashesPrevios = JSON.parse(fs.readFileSync(rutaHashes, 'utf8')) || {};
        } catch {
          hashesPrevios = {};
        }
      }

      const hashComun = calcularHashComunProyecto(rutas, formato, encoderResuelto, fpsEfectivo, escalaCaptura, marca);
      const tareasPendientes = [];
      const nuevosHashes = {};
      let framesARenderizar = 0;

      for (let i = 0; i < timelineInfo.beats.length; i++) {
        const b = timelineInfo.beats[i];
        const fIni = Math.round(b.tInicio * fpsEfectivo);
        const fFin = Math.max(fIni + 1, Math.round(b.tFin * fpsEfectivo));
        const rutaBeatMp4 = path.join(dirCacheRender, `${b.id}.mp4`);
        const hashBeat = calcularHashBeatRender({
          rutas,
          idBeat: b.id,
          hashComun,
          frameInicio: fIni,
          frameFin: fFin,
        });
        nuevosHashes[b.id] = hashBeat;
        rutasSegmentos.push(rutaBeatMp4);

        const enCache = hashesPrevios[b.id] === hashBeat && fs.existsSync(rutaBeatMp4) && fs.statSync(rutaBeatMp4).size > 0;
        if (!enCache) {
          tareasPendientes.push({
            idBeat: b.id,
            bloque: { indice: i, inicio: fIni, fin: fFin },
            rutaSegmento: rutaBeatMp4,
          });
          framesARenderizar += fFin - fIni;
        }
      }

      const reusados = timelineInfo.beats.length - tareasPendientes.length;
      salida.log(
        `[video][incremental] ${reusados}/${timelineInfo.beats.length} beats en caché; renderizando ${tareasPendientes.length} beat(s) (${framesARenderizar} frames).`
      );

      monitor.registrarVideo({ duracionSeg: totalFrames / fpsEfectivo });
      const workersInc = Math.max(1, Math.min(workersSolicitados, Math.max(1, tareasPendientes.length)));
      monitor.registrarRender({ workers: workersInc, formatoCaptura: formato });

      progreso(
        'preparacion',
        1,
        1,
        `Incremental: ${reusados} en caché, ${tareasPendientes.length} por renderizar`
      );
      monitor.marcarInicioCaptura();

      if (tareasPendientes.length > 0) {
        const paginasExtra =
          workersInc > 1
            ? await Promise.all(
                Array.from({ length: workersInc - 1 }, (_, idx) =>
                  abrirPaginaLista(
                    navegador,
                    url,
                    `w${idx + 1}`,
                    tiemposAudioInyectar,
                    modoReducido,
                    opcionesPaginaWorker
                  ).then(ponerMarca)
                )
              )
            : [];
        const paginas = [paginaInicial, ...paginasExtra];
        const capturadores = await Promise.all(paginas.map((p) => crearCapturadorPagina(p)));

        let completados = 0;
        const pasoProgreso = framesARenderizar > 150 ? 10 : 1;
        const onProgreso = () => {
          completados += 1;
          if (completados % pasoProgreso === 0 || completados === framesARenderizar) {
            progreso('render', completados, framesARenderizar, `Frame ${completados}/${framesARenderizar}`);
          }
          if (completados % 30 === 0 || completados === framesARenderizar) {
            salida.log(`[video][incremental] Progreso: ${completados}/${framesARenderizar} frames`);
          }
        };

        let cursor = 0;
        const ejecutarWorker = async (idxWorker) => {
          const cod = encoderResuelto === 'nvenc' && idxWorker < MAX_WORKERS_NVENC ? 'nvenc' : 'x264';
          const usados = [];
          while (cursor < tareasPendientes.length) {
            const tarea = tareasPendientes[cursor];
            cursor += 1;
            const usado = await renderizarBloque({
              pagina: paginas[idxWorker],
              capturador: capturadores[idxWorker],
              bloque: { ...tarea.bloque, indice: idxWorker },
              formato,
              escalaCaptura,
              rutaSegmento: tarea.rutaSegmento,
              proyecto: path.basename(rutas.carpetaProyecto),
              codificador: cod,
              procesosActivos,
              onProgreso,
              salida,
            });
            usados.push(usado);
          }
          return usados;
        };

        const resultadosWorkers = await Promise.all(
          Array.from({ length: workersInc }, (_, idx) => ejecutarWorker(idx))
        );
        codificadoresUsados = resultadosWorkers.flat();
      } else {
        codificadoresUsados = [encoderResuelto];
      }

      fs.writeFileSync(rutaHashes, `${JSON.stringify(nuevosHashes, null, 2)}\n`, 'utf8');
    } else {
      const numWorkers =
        totalFrames < UMBRAL_FRAMES_PARALELO
          ? 1
          : Math.max(1, Math.min(workersSolicitados, totalFrames));

      monitor.registrarVideo({ duracionSeg: totalFrames / fpsEfectivo });
      monitor.registrarRender({ workers: numWorkers, formatoCaptura: formato });

      salida.log(
        `[video] Rango: frames ${frameInicio}..${frameFin - 1} (${totalFrames} frames a ${fpsEfectivo} fps) | Workers: ${numWorkers}`
      );

      const codificadoresIniciales = Array.from({ length: numWorkers }, (_, idx) =>
        encoderResuelto === 'nvenc' && idx < MAX_WORKERS_NVENC ? 'nvenc' : 'x264'
      );
      if (encoderResuelto === 'nvenc' && numWorkers > MAX_WORKERS_NVENC) {
        salida.log(
          `[encoder] Workers ${MAX_WORKERS_NVENC + 1}..${numWorkers} usan libx264 (límite de ${MAX_WORKERS_NVENC} sesiones NVENC).`
        );
      }

      const bloques = dividirEnBloques(frameInicio, frameFin, numWorkers);

      // Abrir el resto de páginas en paralelo reutilizando la página inicial como worker 0.
      const paginasExtra =
        numWorkers > 1
          ? await Promise.all(
              Array.from({ length: numWorkers - 1 }, (_, idx) =>
                abrirPaginaLista(
                  navegador,
                  url,
                  `w${idx + 1}`,
                  tiemposAudioInyectar,
                  modoReducido,
                  opcionesPaginaWorker
                ).then(ponerMarca)
              )
            )
          : [];
      const paginas = [paginaInicial, ...paginasExtra];
      const capturadores = await Promise.all(paginas.map((p) => crearCapturadorPagina(p)));

      rutasSegmentos = bloques.map((b) => {
        const ruta = path.join(
          carpetaProyecto,
          `.tmp_${nombreArchivoProyecto}${sufijoBeat}_w${b.indice}.mp4`
        );
        temporales.push(ruta);
        return ruta;
      });

      progreso('preparacion', 1, 1, `Renderizando ${totalFrames} frames con ${numWorkers} worker(s)`);

      let completados = 0;
      const pasoProgreso = totalFrames > 150 ? 10 : 1;
      const onProgreso = () => {
        completados += 1;
        salida.json({
          tipo: 'progreso',
          frame: completados,
          total: totalFrames,
          porcentaje: Math.round((completados / totalFrames) * 100),
        });
        if (completados % pasoProgreso === 0 || completados === totalFrames) {
          progreso('render', completados, totalFrames, `Frame ${completados}/${totalFrames}`);
        }
        if (completados % 30 === 0 || completados === totalFrames) {
          salida.log(`[video] Progreso: ${completados}/${totalFrames} frames`);
        }
      };

      monitor.marcarInicioCaptura();

      let siguiente = 0;
      const codificadoresPorBloque = await Promise.all(
        paginas.map(async (pagina, idx) => {
          const usados = [];
          while (siguiente < bloques.length) {
            const bloque = bloques[siguiente];
            siguiente += 1;
            usados.push(await renderizarBloque({
              pagina,
              capturador: capturadores[idx],
              bloque,
              formato,
              escalaCaptura,
              rutaSegmento: rutasSegmentos[bloque.indice],
              proyecto: path.basename(rutas.carpetaProyecto),
              codificador: codificadoresIniciales[idx],
              procesosActivos,
              onProgreso,
              salida,
            }));
          }
          return usados;
        })
      );
      codificadoresUsados = codificadoresPorBloque.flat();
    }

    const encoderPorWorker = codificadoresUsados.map((c) =>
      c === 'nvenc' ? 'h264_nvenc' : 'libx264'
    );
    const encoderUsado = resumirEncoder(codificadoresUsados);
    monitor.registrarRender({ encoderUsado, encoderPorWorker });
    salida.log(`[encoder] Codificador final: ${encoderUsado}`);

    const recorteAudio = beatSeleccionado
      ? {
          tInicio: beatSeleccionado.tInicio,
          duracion:
            beatSeleccionado.duracion ??
            beatSeleccionado.tFin - beatSeleccionado.tInicio,
        }
      : null;
    const audioParaMux = audio.ruta ? { ruta: audio.ruta, ...recorteAudio } : null;
    progreso('concatenacion', 0, 1, audioParaMux ? 'Concatenando video y muxeando audio' : 'Concatenando segmentos');
    await concatenarSegmentos(rutasSegmentos, rutaLista, rutaVideo, audioParaMux);
    progreso('concatenacion', 1, 1, 'Video ensamblado');

    monitor.registrarFrames(totalFrames);
    monitor.marcarFinCaptura();
  } finally {
    for (const proc of procesosActivos) {
      try {
        proc.kill('SIGKILL');
      } catch {
        // Ya terminado.
      }
    }
    for (const archivoTemp of temporales) {
      try {
        fs.rmSync(archivoTemp, { force: true });
      } catch {
        // Ignorar errores de limpieza si no llegó a crearse.
      }
    }
    for (const capturador of capturadoresCdp) {
      try {
        await capturador.cerrar();
      } catch {
        // Ignorar errores al cerrar sesiones CDP en limpieza.
      }
    }
    await navegador.close();
    await servidor.close();
  }

  monitor.finalizar();
  try {
    const resTokens = sincronizarGastoTokensEnRender({ proyecto, raiz: RAIZ });
    if (resTokens?.registro?.totales) {
      const t = resTokens.registro.totales;
      salida.log(
        `[tokens] Gasto acumulado: ${t.tokensTotal.toLocaleString('en-US')} tokens ` +
          `(${t.rondasModificacion} modificación(es)) -> ${rutaRelativa(resTokens.rutaMd)}`
      );
    }
  } catch (err) {
    salida.warn(`[tokens] No se pudo actualizar gasto_tokens: ${err.message}`);
  }
  try {
    actualizarAprendizajes({ silencioso: true });
  } catch (err) {
    salida.warn(`[aprendizajes] No se pudo actualizar APRENDIZAJES.md: ${err.message}`);
  }
  actualizarMapaSilencioso();
  sincronizarEstadoPlanSilencioso(proyecto);
  salida.log(`[video] Video generado en: ${rutaRelativa(rutaVideo)}`);
  progreso('completado', 1, 1, rutaRelativa(rutaVideo));
  salida.json({ tipo: 'fin', archivo: rutaRelativa(rutaVideo) });
  return rutaVideo;
}

function manejarErrorCLI(error, modoJson) {
  if (modoJson) console.log(JSON.stringify({ tipo: 'error', mensaje: error.message }));
  else console.error('[video] Error fatal:', error);
  process.exitCode = 1;
}

async function ejecutarCLI() {
  cargarEnvLocal();
  const argv = process.argv.slice(2);
  let args;
  try {
    args = parsearArgs(argv);
  } catch (error) {
    manejarErrorCLI(error, argv.includes('--json') && !argv.includes('--json-progreso'));
    return;
  }
  try {
    if (!enColab() && pcProtegida()) {
      if (!argv.includes('--local') && !tienePermiso()) {
        const { ejecutarRenderColab } = await import('./render_colab.mjs');
        process.exitCode = await ejecutarRenderColab(argv);
        return;
      }
      exigirPermisoLocal('render de video');
    }
    await renderizarVideo(args);
  } catch (error) {
    manejarErrorCLI(error, args.json === true && !args.jsonProgreso);
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
