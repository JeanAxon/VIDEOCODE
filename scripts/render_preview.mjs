// Hoja de contactos determinista de un proyecto o de un beat.
// Uso: node scripts/render_preview.mjs --proyecto=<nombre> [--beat=<id>] [--json] [--json-progreso]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { MonitorTelemetria, detectarWebGL } from './telemetria.mjs';
import { crearEmisorProgreso } from './progreso.mjs';
import { actualizarMapaSilencioso } from './actualizar_mapa.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { abrirProyecto, repartir } from './paginas_paralelas.mjs';
import { confirmarFoto } from './render_video.mjs';
import {
  RAIZ_REPO as RAIZ,
  cargarTiemposProyecto,
  reconciliarTimeline,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ANCHO = 720;
const ALTO = 1280;
const FPS = 30;

function parsearArgs(argv) {
  const args = { proyecto: 'prueba_01', beat: null, json: false, jsonProgreso: false };
  for (const a of argv) {
    if (a === '--json') args.json = true;
    else if (a === '--json-progreso') args.jsonProgreso = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--beat=')) args.beat = a.slice('--beat='.length).trim();
  }
  return args;
}

/** Solo se ejecuta como CLI cuando Node invoca directamente este archivo. */
function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'render_preview.mjs');
}

/** En modo --json o --json-progreso todo lo demás va a stderr para dejar stdout limpio. */
function crearSalida(modoJson, modoProgreso, silencioso = false) {
  const redirigirStderr = modoJson || modoProgreso;
  return {
    log: (...partes) => {
      if (silencioso && !redirigirStderr) return;
      if (redirigirStderr) console.error(...partes);
      else console.log(...partes);
    },
    warn: (...partes) => {
      if (silencioso && !redirigirStderr) return;
      if (redirigirStderr) console.error(...partes);
      else console.warn(...partes);
    },
    error: (...partes) => console.error(...partes),
    json: (evento) => {
      if (modoJson && !modoProgreso) console.log(JSON.stringify(evento));
    },
  };
}

function basesPlaywright() {
  if (process.platform === 'win32') return [path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')];
  if (process.platform === 'darwin') return [path.join(process.env.HOME || '', 'Library', 'Caches', 'ms-playwright')];
  const cache = process.env.XDG_CACHE_HOME || path.join(process.env.HOME || '', '.cache');
  return [path.join(cache, 'ms-playwright')];
}

function encontrarChromiumPlaywright() {
  try {
    const canonica = chromium.executablePath();
    if (canonica && fs.existsSync(canonica)) return canonica;
  } catch {
    // continuar con el escaneo
  }
  const esWin = process.platform === 'win32';
  const esMac = process.platform === 'darwin';
  const relativos = esWin
    ? ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']
    : esMac
      ? ['chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium']
      : ['chrome-linux64/chrome', 'chrome-linux/chrome'];
  for (const base of basesPlaywright()) {
    if (!base || !fs.existsSync(base)) continue;
    const carpetas = fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
    for (const carpeta of carpetas) {
      for (const rel of relativos) {
        const candidato = path.join(base, carpeta, ...rel.split('/'));
        if (fs.existsSync(candidato)) return candidato;
      }
    }
  }
  throw new Error('Chromium de Playwright no encontrado. Instálalo con: npx playwright-core install chromium');
}

function resolverBeat(timelineInfo, filtroBeat) {
  if (!filtroBeat || !timelineInfo) return null;
  const porId = timelineInfo.beats.find((b) => b.id === filtroBeat);
  if (porId) return porId;
  const idx = Number(filtroBeat);
  if (Number.isInteger(idx)) {
    // Acepta índice 0-based o 1-based si coincide
    if (timelineInfo.beats[idx]) return timelineInfo.beats[idx];
    if (timelineInfo.beats[idx - 1]) return timelineInfo.beats[idx - 1];
  }
  throw new Error(
    `Beat "${filtroBeat}" no encontrado. Disponibles: ${timelineInfo.beats.map((b) => b.id).join(', ')}`
  );
}

export async function renderizarPreview(opciones = {}) {
  const args = { ...parsearArgs([]), entornoCompartido: null, silencioso: false, ...opciones };
  const { proyecto: proyectoRaw, beat: filtroBeat, json: modoJson, jsonProgreso, entornoCompartido, silencioso } = args;
  const salida = crearSalida(modoJson, jsonProgreso, Boolean(silencioso));
  const progreso = crearEmisorProgreso(jsonProgreso);
  const modoSilenciosoStdout = modoJson || jsonProgreso || Boolean(silencioso);

  const rutas = resolverRutasProyecto(proyectoRaw, RAIZ);
  const proyecto = rutas.id;
  if (!fs.existsSync(rutas.carpetaProyecto) || !fs.statSync(rutas.carpetaProyecto).isDirectory()) {
    throw new Error(`No existe el proyecto: proyectos/${proyecto}`);
  }

  const tiemposDisco = cargarTiemposProyecto(proyecto, RAIZ);
  const rutaPreview = filtroBeat
    ? rutas.rutaPreviewBeat(filtroBeat)
    : rutas.archivoPreview;
  const carpetaTemp = path.join(
    path.dirname(rutaPreview),
    filtroBeat ? `_temp_preview_${filtroBeat}` : '_temp_preview'
  );

  fs.mkdirSync(carpetaTemp, { recursive: true });

  const esCompartido = Boolean(entornoCompartido?.url && entornoCompartido?.navegador);
  let servidor = null;
  let navegador = entornoCompartido?.navegador || null;
  let paginaInicial = null;
  let servidorCerrado = false;
  let navegadorCerrado = false;
  let limpiezaHecha = false;

  const cerrarRecursos = async () => {
    if (paginaInicial) {
      const p = paginaInicial;
      paginaInicial = null;
      try { await p.close?.(); } catch { /* mejor esfuerzo */ }
    }
    if (!esCompartido) {
      if (navegador && !navegadorCerrado) {
        navegadorCerrado = true;
        await navegador.close();
      }
      if (servidor && !servidorCerrado) {
        servidorCerrado = true;
        await servidor.close();
      }
    }
  };

  const limpiarTemporal = () => {
    if (limpiezaHecha) return;
    limpiezaHecha = true;
    fs.rmSync(carpetaTemp, { recursive: true, force: true });
  };

  try {
    salida.log(
      `[preview] Proyecto: ${proyecto}${filtroBeat ? ` | Beat: ${filtroBeat}` : ''}` +
        (tiemposDisco ? ` | Tiempos: ${tiemposDisco.fuente}` : '')
    );
    salida.json({
      tipo: 'inicio',
      proyecto,
      beat: filtroBeat,
      archivo: rutaRelativa(rutaPreview),
    });
    progreso('preparacion', 0, 1, `Iniciando vista previa de ${proyecto}`);

    const monitor = new MonitorTelemetria({
      raiz: RAIZ,
      proyecto,
      tipo: 'preview',
      beat: filtroBeat || null,
      alcance: filtroBeat ? 'beat' : 'completo',
      archivo: rutaPreview,
      fpsObjetivo: FPS,
      modoJson: modoSilenciosoStdout,
      video: {
        resolucion: `${ANCHO}x${ALTO}`,
        duracionSeg: tiemposDisco?.duracionTotalSeg ?? null,
        beats: tiemposDisco?.beats?.length ?? 0,
        beatIds: (tiemposDisco?.beats || []).map((b) => b.id),
        fps: tiemposDisco?.fps ?? FPS,
      },
    });

    let url = entornoCompartido?.url || null;
    if (!esCompartido) {
      const ejecutable = encontrarChromiumPlaywright();
      salida.log(`[preview] Chromium: ${ejecutable}`);

      servidor = await createServer({
        configFile: path.join(RAIZ, 'vite.config.mjs'),
        server: { host: '127.0.0.1', port: 0, strictPort: false },
        logLevel: modoSilenciosoStdout ? 'silent' : 'error',
      });
      await servidor.listen();
      const direccion = servidor.httpServer.address();
      url = `http://127.0.0.1:${direccion.port}/proyectos/${proyecto}/index.html`;
      salida.log(`[preview] Vite listo en ${url}`);

      navegador = await abrirNavegador(chromium, {
        executablePath: ejecutable,
        carpeta: path.join(RAIZ, 'proyectos', proyecto),
      });
    } else {
      salida.log(`[preview] Entorno compartido en ${url}`);
    }

    let tiemposClave = [];
    let columnas = 3;
    let filas = 2;

    try {
      const abrir = () => abrirProyecto(navegador, {
        url, viewport: { width: ANCHO, height: ALTO },
        omitirFrameInicial: true,
        tiempos: tiemposDisco?.fuente === 'audio_tiempos.json' ? tiemposDisco.crudo : null,
        preparar: (p) => {
          p.on('pageerror', (err) => console.error('[preview][pageerror]', err));
          p.on('console', (msg) => {
            if (msg.type() === 'error') console.error('[preview][console.error]', msg.text());
          });
        },
      });
      const pagina = await abrir();
      paginaInicial = pagina;

      const timelineNavegador = await pagina.evaluate(() => window.__TIMELINE_INFO__ || null);
      const timelineInfo = reconciliarTimeline(timelineNavegador, tiemposDisco);
      const fpsEfectivo = timelineInfo?.fpsPorDefecto ?? tiemposDisco?.fps ?? FPS;

      if (timelineInfo) {
        if (filtroBeat) {
          // 6 cuadros espaciados dentro del beat seleccionado (grilla 3x2)
          const b = resolverBeat(timelineInfo, filtroBeat);
          const fracciones = [0.08, 0.24, 0.42, 0.60, 0.78, 0.94];
          tiemposClave = fracciones.map((f) => b.tInicio + b.duracion * f);
          columnas = 3;
          filas = 2;
        } else {
          // 3 cuadros por cada beat (ej. 3 beats -> 9 cuadros en grilla 3x3)
          const fracciones = [0.22, 0.56, 0.88];
          for (const b of timelineInfo.beats) {
            for (const f of fracciones) {
              tiemposClave.push(b.tInicio + b.duracion * f);
            }
          }
          columnas = 3;
          filas = Math.ceil(tiemposClave.length / columnas);
        }
      } else {
        // Modo legacy (prueba_01)
        tiemposClave = [0.2, 1.0, 2.0, 3.0, 4.0, 4.8];
        columnas = 3;
        filas = 2;
      }

      monitor.registrarWebGL(await detectarWebGL(pagina));
      monitor.registrarVideo({
        resolucion: `${ANCHO}x${ALTO}`,
        duracionSeg:
          filtroBeat && timelineInfo
            ? (resolverBeat(timelineInfo, filtroBeat)?.duracion ?? Math.max(...tiemposClave, 0))
            : (timelineInfo?.duracionTotal ?? Math.max(...tiemposClave, 0)),
        beats: timelineInfo?.beats?.length ?? 0,
        beatIds: (timelineInfo?.beats || []).map((b) => b.id),
        fps: fpsEfectivo,
      });

      progreso('preparacion', 1, 1, `Escena lista (${tiemposClave.length} cuadros a capturar)`);
      monitor.marcarInicioCaptura();

      // De tres en tres (un beat): cambiar de beat obliga a construir otra escena.
      const grupos = Array.from({ length: Math.ceil(tiemposClave.length / 3) }, (_, g) => [0, 1, 2].map((k) => g * 3 + k).filter((i) => i < tiemposClave.length));
      let hechas = 0;
      let primera = pagina;
      const tomar = () => { const p = primera; primera = null; return p || abrir(); };
      await repartir(grupos, tomar, async (hoja, indices) => {
        for (const i of indices) {
          const segundos = tiemposClave[i];
          const frame = Math.round(segundos * fpsEfectivo);
          const dibujar = async () => {
            await hoja.evaluate(
              async ({ f, fps }) => {
                window.irAFrame(f, fps);
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              },
              { f: frame, fps: fpsEfectivo }
            );
            return hoja.screenshot({ type: 'png' });
          };
          const rutaFrame = path.join(carpetaTemp, `frame_${i}.png`);
          // El lienzo sale a veces en negro y falsea el brillo y el contraste del QA: dos dibujos deben coincidir.
          fs.writeFileSync(rutaFrame, await confirmarFoto(await dibujar(), { redibujar: dibujar, fotograma: frame }));
          hechas += 1;
          salida.log(`[preview] Capturado #${i + 1} t=${segundos.toFixed(2)}s (frame ${frame})`);
          salida.json({
            tipo: 'progreso',
            frame: hechas,
            total: tiemposClave.length,
            porcentaje: Math.round((hechas / tiemposClave.length) * 100),
          });
          progreso(
            'captura',
            hechas,
            tiemposClave.length,
            `Cuadro ${hechas}/${tiemposClave.length} (t=${segundos.toFixed(2)}s)`
          );
        }
      }, undefined, { cerrarPaginas: esCompartido });
      monitor.registrarFrames(tiemposClave.length);
    } finally {
      await cerrarRecursos();
    }

    try {
      progreso('ensamblaje', 0, 1, 'Armando hoja de contactos PNG con FFmpeg');
      // Armar grilla dinámica columnas x filas con FFmpeg
      const entradas = [];
      for (let i = 0; i < tiemposClave.length; i++) {
        entradas.push('-i', path.join(carpetaTemp, `frame_${i}.png`));
      }

      const pasosFiltro = [];
      const nombresFilas = [];
      for (let r = 0; r < filas; r++) {
        const inicio = r * columnas;
        const fin = Math.min(inicio + columnas, tiemposClave.length);
        const etiquetas = [];
        for (let c = inicio; c < fin; c++) etiquetas.push(`[${c}:v]`);
        const nombreFila = `fila${r}`;
        if (etiquetas.length === 1) {
          pasosFiltro.push(`${etiquetas[0]}copy[${nombreFila}]`);
        } else {
          pasosFiltro.push(`${etiquetas.join('')}hstack=inputs=${etiquetas.length}[${nombreFila}]`);
        }
        nombresFilas.push(`[${nombreFila}]`);
      }

      const anchoFinal = columnas * 360;
      const altoFinal = filas * 640;
      if (nombresFilas.length === 1) {
        pasosFiltro.push(`${nombresFilas[0]}scale=${anchoFinal}:${altoFinal}[out]`);
      } else {
        pasosFiltro.push(
          `${nombresFilas.join('')}vstack=inputs=${nombresFilas.length},scale=${anchoFinal}:${altoFinal}[out]`
        );
      }

      const resFfmpeg = spawnSync(
        'ffmpeg',
        [
          '-y',
          ...entradas,
          '-filter_complex',
          pasosFiltro.join(';'),
          '-map',
          '[out]',
          '-frames:v',
          '1',
          '-update',
          '1',
          rutaPreview,
        ],
        { stdio: modoSilenciosoStdout ? 'ignore' : 'inherit' }
      );

      if (resFfmpeg.status !== 0) {
        throw new Error(`FFmpeg falló con código ${resFfmpeg.status}`);
      }

      monitor.marcarFinCaptura();
      monitor.finalizar();
      actualizarMapaSilencioso();
      salida.log(`[preview] Hoja de contactos generada en: ${rutaRelativa(rutaPreview)}`);
      progreso('completado', tiemposClave.length, tiemposClave.length, rutaRelativa(rutaPreview));
      salida.json({ tipo: 'fin', archivo: rutaRelativa(rutaPreview) });
      return rutaPreview;
    } finally {
      limpiarTemporal();
    }
  } finally {
    try {
      await cerrarRecursos();
    } finally {
      limpiarTemporal();
    }
  }
}

async function ejecutarCLI() {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const args = parsearArgs(process.argv.slice(2));
  try {
    await renderizarPreview(args);
  } catch (error) {
    if (args.json && !args.jsonProgreso) console.log(JSON.stringify({ tipo: 'error', mensaje: error.message }));
    else console.error('[preview] Error fatal:', error);
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
