// Reparte los fotogramas de una revisión entre varias páginas del navegador.
//
// Preparar un fotograma 3D es trabajo de UN núcleo de la CPU, y la tarjeta gráfica termina en una décima parte del tiempo:
// una sola página deja casi todo parado. Cada fotograma se dibuja solo (irAFrame es determinista), así que da igual qué
// página lo haga. Los resultados vuelven en el orden pedido: el informe es el mismo con 1 página que con 6.
import os from 'node:os';
import { enColab } from './equipo_local.mjs';

const nucleos = () => os.availableParallelism?.() ?? os.cpus().length;

/** Páginas por revisión. En la PC, siempre una: lo que se permita allí no debe acapararla. */
export const paginasPorRevision = () => (enColab() ? Math.max(1, Math.floor(nucleos() * 3 / 8)) : 1);
/** Revisiones a la vez dentro del cierre. */
export const revisionesALaVez = () => (enColab() && nucleos() >= 6 ? 5 : 2);
/** Procesos del render final: deja un par de núcleos para Chrome, ffmpeg y el servidor. */
export const procesosDeRender = () => (enColab() ? Math.max(2, nucleos() - 2) : 2);

/** Página con el proyecto cargado y listo para irAFrame(). `preparar(pagina)` corre antes de cargar. */
export async function abrirProyecto(navegador, { url, tiempos = null, preparar = null, omitirFrameInicial = false, esperaMs = 90000, ...opciones }) {
  const pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1, ...opciones });
  await preparar?.(pagina);
  if (omitirFrameInicial === true) {
    await pagina.addInitScript(() => { window.__VIDEOCODE_OMITIR_FRAME_INICIAL__ = true; });
  }
  if (tiempos) await pagina.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, tiempos);
  try {
    await pagina.goto(url, { waitUntil: 'domcontentloaded' });
    await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, { timeout: esperaMs });
  } catch (e) { await pagina.close().catch(() => {}); throw e; }
  return pagina;
}

/**
 * Ejecuta `trabajar(pagina, tarea, indice)` para cada tarea y devuelve los resultados en el orden de `tareas`.
 * Conviene que una tarea sea un beat entero: cambiar de beat obliga a construir otra escena.
 * Con `cerrarPaginas: true`, cierra cada pestaña abierta al terminar (evita acumular pestañas en Chromium compartido).
 */
export async function repartir(tareas, abrir, trabajar, paginas = paginasPorRevision(), { cerrarPaginas = false } = {}) {
  const resultados = new Array(tareas.length);
  let siguiente = 0;
  let roto = false;
  await Promise.all(Array.from({ length: Math.min(paginas, tareas.length) }, async () => {
    let pagina = null;
    try {
      pagina = await abrir();
      while (siguiente < tareas.length && !roto) {
        const i = siguiente;
        siguiente += 1;
        resultados[i] = await trabajar(pagina, tareas[i], i);
      }
    } catch (e) {
      roto = true;
      throw e;
    } finally {
      if (cerrarPaginas && pagina) {
        try { await pagina.close?.(); } catch { /* mejor esfuerzo */ }
      }
    }
  }));
  return resultados;
}
