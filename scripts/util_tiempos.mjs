// Lectura unificada de duraciones y tiempos por beat para los scripts CLI de VIDEOCODE.
// Prioridad: salida/<id>/audio_tiempos.json -> proyectos/<id>/proyecto.json (solo respaldo).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_DEFECTO = path.resolve(__dirname, '..');

function leerJsonOpcional(ruta) {
  if (!ruta || !fs.existsSync(ruta)) return null;
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

function numeroValido(valor, defecto = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : defecto;
}

/**
 * Normaliza la lista de beats con intervalos exactos tInicio/tFin.
 */
function normalizarBeats(listaBeats, fps = 30) {
  let acumulado = 0;
  return listaBeats
    .filter((b) => b && b.id)
    .map((b, indice) => {
      const duracion = numeroValido(b.duracionSeg ?? b.duracion, 0);
      const tInicio =
        b.inicioSeg !== undefined && Number.isFinite(Number(b.inicioSeg))
          ? Number(b.inicioSeg)
          : acumulado;
      const tFin =
        b.finSeg !== undefined && Number.isFinite(Number(b.finSeg))
          ? Number(b.finSeg)
          : tInicio + duracion;
      acumulado = tFin;
      const frames = Number.isFinite(Number(b.frames))
        ? Number(b.frames)
        : Math.max(1, Math.round(duracion * fps));
      const inicioFrame = Number.isFinite(Number(b.inicioFrame))
        ? Number(b.inicioFrame)
        : Math.round(tInicio * fps);

      return {
        indice,
        id: String(b.id),
        duracion,
        duracionSeg: duracion,
        tInicio,
        tFin,
        inicioSeg: tInicio,
        finSeg: tFin,
        inicioFrame,
        frames,
        duracionVozSeg: numeroValido(b.duracionVozSeg, 0),
        pausaPreSeg: numeroValido(b.pausaPreSeg, 0),
        pausaPostSeg: numeroValido(b.pausaPostSeg, 0),
        archivoVoz: b.archivoVoz || null,
        hash: b.hash || null,
      };
    });
}

/**
 * Carga las duraciones reales desde `salida/<id>/audio_tiempos.json` y, si aún no existe,
 * usa `proyectos/<id>/proyecto.json` como respaldo.
 *
 * @param {string} idProyecto
 * @param {string} [raiz]
 * @returns {object|null}
 */
export function cargarTiemposProyecto(idProyecto, raiz = RAIZ_DEFECTO) {
  const rutaTiempos = path.join(raiz, 'salida', idProyecto, 'audio_tiempos.json');
  const datosTiempos = leerJsonOpcional(rutaTiempos);

  if (datosTiempos && Array.isArray(datosTiempos.beats) && datosTiempos.beats.length > 0) {
    const fps = numeroValido(datosTiempos.fps, 30) > 0 ? numeroValido(datosTiempos.fps, 30) : 30;
    const beats = normalizarBeats(datosTiempos.beats, fps);
    const duracionTotal =
      numeroValido(datosTiempos.duracionTotalSeg, 0) > 0
        ? numeroValido(datosTiempos.duracionTotalSeg, 0)
        : beats.reduce((acc, b) => acc + b.duracion, 0);

    return {
      fuente: 'audio_tiempos.json',
      ruta: rutaTiempos,
      fps,
      duracionTotal,
      duracionTotalSeg: duracionTotal,
      framesTotales:
        numeroValido(datosTiempos.framesTotales, 0) || Math.round(duracionTotal * fps),
      beats,
      sfx: Array.isArray(datosTiempos.sfx) ? datosTiempos.sfx : [],
      crudo: datosTiempos,
    };
  }

  const rutaProyecto = path.join(raiz, 'proyectos', idProyecto, 'proyecto.json');
  const datosProyecto = leerJsonOpcional(rutaProyecto);

  if (datosProyecto && Array.isArray(datosProyecto.beats) && datosProyecto.beats.length > 0) {
    const fps = numeroValido(datosProyecto.fps, 30) > 0 ? numeroValido(datosProyecto.fps, 30) : 30;
    const beats = normalizarBeats(datosProyecto.beats, fps);
    const duracionCalculada = beats.reduce((acc, b) => acc + b.duracion, 0);
    const duracionTotal =
      duracionCalculada > 0 ? duracionCalculada : numeroValido(datosProyecto.duracionSeg, 0);

    return {
      fuente: 'proyecto.json',
      ruta: rutaProyecto,
      fps,
      duracionTotal,
      duracionTotalSeg: duracionTotal,
      framesTotales: Math.round(duracionTotal * fps),
      beats,
      sfx: [],
      crudo: datosProyecto,
    };
  }

  return null;
}

/**
 * Reconcilia el timeline reportado por el navegador con los tiempos leídos de disco.
 * Prioriza `audio_tiempos.json` cuando existe; en su ausencia, usa el timeline del navegador
 * (ya respaldado en `proyecto.json` o duraciones por defecto de los beats).
 */
export function reconciliarTimeline(timelineNavegador, tiemposDisco) {
  if (!timelineNavegador && !tiemposDisco) return null;

  if (tiemposDisco?.fuente === 'audio_tiempos.json') {
    const fps = tiemposDisco.fps || timelineNavegador?.fpsPorDefecto || 30;
    if (timelineNavegador && Array.isArray(timelineNavegador.beats) && timelineNavegador.beats.length > 0) {
      const mapaAudio = new Map(tiemposDisco.beats.map((b) => [b.id, b]));
      let acumulado = 0;
      const beats = timelineNavegador.beats.map((b, indice) => {
        const ref = mapaAudio.get(b.id);
        const duracion = ref && ref.duracion > 0 ? ref.duracion : b.duracion;
        const tInicio = acumulado;
        const tFin = acumulado + duracion;
        acumulado = tFin;
        return { indice, id: b.id, duracion, tInicio, tFin };
      });
      return {
        duracionTotal: acumulado,
        fpsPorDefecto: fps,
        fuenteTiempos: 'audio_tiempos.json',
        beats,
      };
    }
    return {
      duracionTotal: tiemposDisco.duracionTotal,
      fpsPorDefecto: fps,
      fuenteTiempos: 'audio_tiempos.json',
      beats: tiemposDisco.beats.map((b) => ({
        indice: b.indice,
        id: b.id,
        duracion: b.duracion,
        tInicio: b.tInicio,
        tFin: b.tFin,
      })),
    };
  }

  if (timelineNavegador) {
    return {
      ...timelineNavegador,
      fuenteTiempos: timelineNavegador.fuenteTiempos || tiemposDisco?.fuente || 'beats',
    };
  }

  return {
    duracionTotal: tiemposDisco.duracionTotal,
    fpsPorDefecto: tiemposDisco.fps || 30,
    fuenteTiempos: tiemposDisco.fuente,
    beats: tiemposDisco.beats.map((b) => ({
      indice: b.indice,
      id: b.id,
      duracion: b.duracion,
      tInicio: b.tInicio,
      tFin: b.tFin,
    })),
  };
}
