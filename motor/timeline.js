/**
 * Orquestador determinista por Beats + puente interactivo para VIDEOCODE.
 *
 * Cada beat tiene la forma:
 * {
 *   id: string,
 *   duracion: number, // segundos
 *   preparar?: (ctx) => void,
 *   actualizar: (ctx, tLocal, progreso) => void,
 * }
 *
 * Prioridad de duraciones:
 *   1. salida/<id>/audio_tiempos.json (duraciones reales tras síntesis de voz)
 *   2. proyectos/<id>/proyecto.json (solo respaldo si audio_tiempos.json no existe)
 *   3. beat.duracion declarado en código
 */

import { TEMA_DEFECTO, listarTemas, obtenerTema, aplicarTemaDOM } from './temas.js';
import { errorDeFoto, teñirLuces } from './fotografias.js';
import { listarPostProcesos, resolverPostProceso, crearPostProceso } from './postProceso.js';

const CANAL_MENSAJES = 'videocode';

function detectarIdProyecto() {
  if (typeof window === 'undefined') return null;
  if (typeof window.__VIDEOCODE_PROYECTO__ === 'string' && window.__VIDEOCODE_PROYECTO__.trim()) {
    return window.__VIDEOCODE_PROYECTO__.trim();
  }
  const ruta = window.location?.pathname || '';
  const coincidencia = ruta.match(/\/proyectos\/(.+?)\/index\.html$/);
  if (coincidencia && coincidencia[1]) {
    return decodeURIComponent(coincidencia[1]);
  }
  return null;
}

/**
 * Envuelve un beat preservando su duración y función `actualizar` originales para
 * permitir re-sincronizaciones sucesivas (p. ej. proyecto.json -> audio_tiempos.json)
 * sin escalar doblemente `tLocal`.
 */
function envolverBeatConDuracion(beat, duracionNueva, archivoOpcional = null) {
  if (!beat) return beat;
  const duracionBase = Number(beat._duracionOriginal ?? beat.duracion);
  const actualizarBase = beat._actualizarOriginal || beat.actualizar;
  const escalarTiempo = beat._escalarTiempo !== undefined ? beat._escalarTiempo : beat.escalarTiempo;
  const archivo = archivoOpcional || beat._archivo || null;

  const duracionValida = Number(duracionNueva);
  if (!Number.isFinite(duracionValida) || duracionValida <= 0) {
    return archivo && !beat._archivo ? { ...beat, _archivo: archivo } : beat;
  }

  const duracionOriginal = Number.isFinite(duracionBase) && duracionBase > 0 ? duracionBase : duracionValida;
  const debeEscalar = escalarTiempo !== false && Math.abs(duracionOriginal - duracionValida) > 1e-6;

  return {
    ...beat,
    duracion: duracionValida,
    _duracionOriginal: duracionOriginal,
    _actualizarOriginal: actualizarBase,
    _escalarTiempo: escalarTiempo,
    _archivo: archivo,
    actualizar:
      typeof actualizarBase === 'function' && debeEscalar
        ? function actualizarEscalado(ctx, _tLocal, progreso) {
            const tLocalEscalado = progreso * duracionOriginal;
            return actualizarBase.call(this, ctx, tLocalEscalado, progreso);
          }
        : actualizarBase,
  };
}

/**
 * Sincroniza la duración de cada beat priorizando `audio_tiempos.json` y usando
 * `manifiestoRespaldo` (`proyecto.json`) únicamente si no existe duración en audio.
 */
export function sincronizarBeatsConTiempos(beats, tiemposAudio, manifiestoRespaldo = null) {
  if (!Array.isArray(beats)) return beats;

  const mapaAudio = new Map();
  if (tiemposAudio && Array.isArray(tiemposAudio.beats)) {
    for (const entrada of tiemposAudio.beats) {
      if (entrada && entrada.id) mapaAudio.set(String(entrada.id), entrada);
    }
  }

  const mapaManifiesto = new Map();
  if (manifiestoRespaldo && Array.isArray(manifiestoRespaldo.beats)) {
    for (const entrada of manifiestoRespaldo.beats) {
      if (entrada && entrada.id) mapaManifiesto.set(String(entrada.id), entrada);
    }
  }

  const tieneAudio = mapaAudio.size > 0;
  const tieneManifiesto = mapaManifiesto.size > 0;

  return beats.map((beat) => {
    if (!beat) return beat;
    const id = String(beat.id || '');
    const entradaAudio = mapaAudio.get(id);
    const entradaManifiesto = mapaManifiesto.get(id);
    const archivo = entradaManifiesto?.archivo || beat._archivo || null;

    const duracionAudio = entradaAudio ? Number(entradaAudio.duracionSeg ?? entradaAudio.duracion) : NaN;
    const duracionManifiesto = entradaManifiesto
      ? Number(entradaManifiesto.duracionSeg ?? entradaManifiesto.duracion)
      : NaN;

    const duracionElegida =
      Number.isFinite(duracionAudio) && duracionAudio > 0
        ? duracionAudio
        : Number.isFinite(duracionManifiesto) && duracionManifiesto > 0
          ? duracionManifiesto
          : beat.duracion;

    const resultado = envolverBeatConDuracion(beat, duracionElegida, archivo);
    if (tieneAudio && Number.isFinite(duracionAudio) && duracionAudio > 0) {
      resultado._fuenteDuracion = 'audio_tiempos.json';
    } else if (tieneManifiesto && Number.isFinite(duracionManifiesto) && duracionManifiesto > 0) {
      resultado._fuenteDuracion = 'proyecto.json';
    }
    return resultado;
  });
}

/**
 * Sincroniza la duración de cada beat contra `tiemposAudio` (si se provee) o `proyecto.json`
 * como respaldo, manteniendo compatibilidad total con proyectos existentes.
 */
export function sincronizarBeatsConProyecto(beats, manifiesto, tiemposAudio = null) {
  return sincronizarBeatsConTiempos(beats, tiemposAudio, manifiesto);
}

/**
 * Intenta cargar `salida/<idProyecto>/audio_tiempos.json` desde el servidor local (Vite).
 * Si el archivo aún no existe o no es JSON válido, devuelve `null` sin lanzar error.
 */
export async function cargarTiemposAudio(idProyecto) {
  if (!idProyecto || typeof fetch !== 'function') return null;
  const url = `/salida/${idProyecto}/audio_tiempos.json`;
  try {
    const respuesta = await fetch(url, { cache: 'no-store' });
    if (!respuesta.ok) return null;
    const tipoContenido = respuesta.headers.get('content-type') || '';
    const texto = await respuesta.text();
    if (!texto || (!tipoContenido.includes('json') && texto.trim().startsWith('<'))) {
      return null;
    }
    const datos = JSON.parse(texto);
    if (!datos || !Array.isArray(datos.beats) || datos.beats.length === 0) {
      return null;
    }
    return datos;
  } catch {
    return null;
  }
}

function construirSegmentos(listaBeats) {
  let acumulado = 0;
  const segmentos = listaBeats.map((beat, indice) => {
    const duracion = Number(beat.duracion);
    if (!Number.isFinite(duracion) || duracion <= 0) {
      throw new Error(`El beat "${beat.id || indice}" tiene una duración inválida: ${beat.duracion}`);
    }
    const tInicio = acumulado;
    const tFin = acumulado + duracion;
    acumulado = tFin;
    return {
      indice,
      id: beat.id || `beat_${String(indice + 1).padStart(2, '0')}`,
      archivo: beat._archivo || `beats/${beat.id || `beat_${String(indice + 1).padStart(2, '0')}`}.js`,
      duracion,
      tInicio,
      tFin,
      beat,
    };
  });
  return { segmentos, duracionTotal: acumulado };
}

function extraerBeatDeModulo(modulo, idBeat) {
  if (!modulo || typeof modulo !== 'object') return null;
  if (modulo.default && typeof modulo.default.actualizar === 'function') {
    return modulo.default;
  }
  const valores = Object.values(modulo);
  const exacto = valores.find(
    (v) => v && typeof v === 'object' && v.id === idBeat && typeof v.actualizar === 'function'
  );
  if (exacto) return exacto;
  return valores.find((v) => v && typeof v === 'object' && typeof v.actualizar === 'function') || null;
}

/**
 * Determina si un beat debe construirse y prepararse de forma perezosa (al entrar por primera vez).
 * @param {object|null|undefined} beat
 * @param {boolean} [preparacionPerezosaGlobal=false]
 * @returns {boolean}
 */
export function esBeatPerezoso(beat, preparacionPerezosaGlobal = false) {
  if (!beat || typeof beat !== 'object') return false;
  return Boolean(
    beat.perezoso === true ||
      beat.prepararPerezoso === true ||
      typeof beat.crear === 'function' ||
      preparacionPerezosaGlobal === true
  );
}

export function crearTimeline(base, hud, beats, opciones = {}) {
  const {
    fpsPorDefecto = 30,
    idProyecto: idProyectoOpcion = null,
    tiemposAudio: tiemposAudioOpcion = null,
    cargarTiemposAudio: debeCargarTiempos = true,
    urlAudioMezcla: urlAudioOpcion = null,
    manifiesto = null,
    tema: temaOpcion = null,
    postproceso: postProcesoOpcion = null,
    preparacionPerezosa: preparacionPerezosaOpcion = false,
  } = opciones;

  const preparacionPerezosaGlobal = Boolean(
    preparacionPerezosaOpcion === true ||
      manifiesto?.preparacionPerezosa === true ||
      (typeof window !== 'undefined' && window.__VIDEOCODE_PREPARACION_PEREZOSA__ === true)
  );

  if (!Array.isArray(beats) || beats.length === 0) {
    throw new Error('crearTimeline requiere un arreglo no vacío de beats.');
  }

  const idProyecto = idProyectoOpcion || detectarIdProyecto();
  const tiemposSincronos =
    tiemposAudioOpcion ||
    (typeof window !== 'undefined' && window.__VIDEOCODE_AUDIO_TIEMPOS__
      ? window.__VIDEOCODE_AUDIO_TIEMPOS__
      : null);

  let fpsActivo = Number(tiemposSincronos?.fps) || fpsPorDefecto;
  let fuenteTiempos = tiemposSincronos
    ? 'audio_tiempos.json'
    : beats.some((b) => b && b._fuenteDuracion === 'proyecto.json')
      ? 'proyecto.json'
      : 'beats';

  let listaBeatsActual = tiemposSincronos
    ? sincronizarBeatsConTiempos(beats, tiemposSincronos)
    : beats.slice();

  const inicial = construirSegmentos(listaBeatsActual);
  const segmentos = inicial.segmentos;
  let duracionTotal = inicial.duracionTotal;

  // Estado interno del reproductor interactivo (nunca afecta al modo determinista de Playwright)
  let tiempoActual = 0;
  let beatActualId = segmentos[0]?.id || null;
  let indiceBeatActual = 0;
  let progresoBeatActual = 0;
  let reproduciendo = false;
  let rafId = null;
  let ultimaMarcaReloj = 0;
  let ultimoEnvioTiempoMs = 0;
  let audioEl = null;
  let audioDisponible = false;
  let audioIntentado = false;
  let listo = false;

  // Objetivo de cámara fijado en vivo (no participa en el render determinista).
  let objetivoEnVivo = null;

  // --- Sistema de Temas y Post-procesado (perezoso: 0 mutaciones DOM si no se configuran) ---
  const contenedorEstilos =
    hud?.capa?.parentElement ||
    base?.renderizador?.domElement?.parentElement ||
    (typeof document !== 'undefined' ? document.getElementById('app') || document.body : null);

  const temaBase = temaOpcion ?? manifiesto?.tema ?? null;
  const postProcesoBase = postProcesoOpcion ?? manifiesto?.postproceso ?? null;

  const mapaEstilosManifiesto = new Map();
  if (manifiesto && Array.isArray(manifiesto.beats)) {
    for (const entrada of manifiesto.beats) {
      if (!entrada || !entrada.id) continue;
      if (entrada.tema !== undefined || entrada.postproceso !== undefined) {
        mapaEstilosManifiesto.set(String(entrada.id), {
          tema: entrada.tema ?? null,
          postproceso: entrada.postproceso ?? null,
        });
      }
    }
  }

  const motorPostProceso = crearPostProceso({ contenedor: contenedorEstilos });
  const apiPostProcesoCtx = {
    configurar(presetOConfig, temaOpcional = null) {
      return motorPostProceso.configurar(presetOConfig, temaOpcional ?? ctx.tema);
    },
    obtenerEstado() {
      return motorPostProceso.obtenerEstado();
    },
    limpiar() {
      motorPostProceso.limpiar();
    },
  };

  let overrideManualTema = undefined;
  let overrideManualPostProceso = undefined;
  let temaConfiguradoActivo = null;
  let firmaTemaAplicado = '';
  let firmaPostAplicado = '';
  let quitarTinte = () => {};

  function serializarEstilo(valor) {
    if (valor === null || valor === undefined) return 'null';
    if (typeof valor === 'string') return `str:${valor}`;
    try {
      return `obj:${JSON.stringify(valor)}`;
    } catch {
      return String(valor);
    }
  }

  function aplicarTemaEfectivo(configTema) {
    const firma = serializarEstilo(configTema);
    if (firma === firmaTemaAplicado) return;
    firmaTemaAplicado = firma;

    if (configTema === null || configTema === undefined || configTema === '') {
      temaConfiguradoActivo = null;
      ctx.tema = obtenerTema(TEMA_DEFECTO);
      return;
    }

    const resuelto = aplicarTemaDOM(contenedorEstilos, configTema);
    temaConfiguradoActivo = resuelto;
    ctx.tema = resuelto;
  }

  function aplicarPostProcesoEfectivo(configPost) {
    const temaRef = temaConfiguradoActivo || ctx.tema;
    const firma = `${serializarEstilo(configPost)}|${temaRef?.id || ''}`;
    if (firma === firmaPostAplicado) return;
    firmaPostAplicado = firma;

    if (configPost === null || configPost === undefined || configPost === '' || configPost === 'ninguno') {
      motorPostProceso.limpiar();
      return;
    }

    const resuelto = resolverPostProceso(configPost, temaRef);
    if (resuelto.preset === 'ninguno' || resuelto.intensidad <= 0.001) {
      motorPostProceso.limpiar();
      return;
    }

    motorPostProceso.configurar(configPost, temaRef);
  }

  function resolverEstilosParaSegmento(seg) {
    const idSeg = seg?.id ? String(seg.id) : null;
    const estiloManifiesto = idSeg ? mapaEstilosManifiesto.get(idSeg) : null;
    const temaSeg =
      overrideManualTema !== undefined
        ? overrideManualTema
        : (seg?.beat?.tema ?? estiloManifiesto?.tema ?? temaBase);
    const postSeg =
      overrideManualPostProceso !== undefined
        ? overrideManualPostProceso
        : (seg?.beat?.postproceso ?? estiloManifiesto?.postproceso ?? postProcesoBase);
    const foto = fotoDeSegmento(seg);
    return { temaSeg, postSeg: foto && (!postSeg || postSeg === 'ninguno') ? `foto_${foto}` : postSeg, foto };
  }

  /** Fotografía vigente (motor/fotografias.js): la del beat, la última pedida antes o la del proyecto. `null` la quita. */
  function fotoDeSegmento(seg) {
    if (typeof window !== 'undefined' && window.__VC_FOTO_PRUEBA__ !== undefined) return window.__VC_FOTO_PRUEBA__; // comparar fotografías sin tocar el proyecto (fotos --codigo)
    if (!seg) return null;
    const pedidas = new Map((manifiesto?.beats || []).filter((b) => b?.foto !== undefined).map((b) => [String(b.id), b.foto]));
    const aMano = manifiesto?.fotoAutomatica && segmentos.some((s) => s.beat?.foto !== undefined); // la escrita en las escenas manda sobre la elegida sola
    if (aMano) pedidas.clear();
    let foto = opciones.foto ?? beats.foto ?? manifiesto?.foto ?? null;
    for (const s of segmentos) {
      const pedida = s.beat?.foto !== undefined ? s.beat.foto : pedidas.get(String(s.id));
      if (pedida !== undefined) foto = pedida;
      if (s === seg || s.id === seg.id) break;
    }
    const aviso = errorDeFoto(foto);
    if (aviso) throw new Error(`[timeline] ${aviso}`);
    return foto;
  }

  const claveEstadoRecarga = idProyecto ? `videocode_recarga_${idProyecto}` : null;

  // Contexto persistente compartido entre todos los beats
  const ctx = {
    escena: base.escena,
    camara: base.camara,
    camaraRig: base.rigCamara,
    hud,
    configurarEntorno: base.configurarEntorno,
    crearPlanoCorte: base.crearPlanoCorte,
    objetos: {},
    fx: [],
    tGlobal: 0,
    duracionTotal,
    beatActual: null,
    tema: obtenerTema(temaBase ?? TEMA_DEFECTO),
    postProceso: apiPostProcesoCtx,
    establecerTema(idOConfig) {
      aplicarTemaEfectivo(idOConfig);
      return ctx.tema;
    },
    establecerPostProceso(presetOConfig) {
      aplicarPostProcesoEfectivo(presetOConfig);
      return motorPostProceso.obtenerEstado();
    },
    /**
     * Registra un efecto determinista (con método `actualizar(tGlobal)`)
     * para que se sincronice automáticamente en cada frame.
     */
    registrarFX(efecto) {
      if (efecto && typeof efecto.actualizar === 'function') {
        this.fx.push(efecto);
      }
      return efecto;
    },
  };

  if (temaBase !== null && temaBase !== undefined) {
    aplicarTemaEfectivo(temaBase);
  }
  if (postProcesoBase !== null && postProcesoBase !== undefined) {
    aplicarPostProcesoEfectivo(postProcesoBase);
  }

  function emitirMensaje(payload) {
    if (typeof window === 'undefined') return;
    const mensaje = { canal: CANAL_MENSAJES, ...payload };
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(mensaje, '*');
      }
    } catch {
      // Ignorar si el contenedor padre restringe postMessage.
    }
    try {
      window.dispatchEvent(new CustomEvent('videocode:evento', { detail: mensaje }));
    } catch {
      // Ignorar en entornos sin CustomEvent.
    }
  }

  function emitirError(origen, error, extra = {}) {
    const mensaje =
      error instanceof Error ? error.message : typeof error === 'string' ? error : String(error);
    const pila = error instanceof Error ? error.stack || '' : '';
    emitirMensaje({
      tipo: 'error',
      origen,
      beatActual: beatActualId,
      tiempoActual: Number(tiempoActual.toFixed(6)),
      mensaje,
      pila,
      ...extra,
    });
  }

  function sincronizarGlobalTimeline() {
    if (typeof window === 'undefined') return;
    window.__TIMELINE_INFO__ = {
      idProyecto,
      duracionTotal,
      fpsPorDefecto: fpsActivo,
      fuenteTiempos,
      beats: segmentos.map((s) => ({
        indice: s.indice,
        id: s.id,
        duracion: s.duracion,
        tInicio: s.tInicio,
        tFin: s.tFin,
      })),
    };
  }

  function aplicarTiemposAudio(datosAudio) {
    if (!datosAudio || !Array.isArray(datosAudio.beats) || datosAudio.beats.length === 0) return false;
    const estadoPrevio = segmentos.map((s) => ({
      _preparado: Boolean(s._preparado),
      _esPerezoso: Boolean(s._esPerezoso),
    }));
    listaBeatsActual = sincronizarBeatsConTiempos(listaBeatsActual, datosAudio);
    const recalculado = construirSegmentos(listaBeatsActual);
    for (let i = 0; i < recalculado.segmentos.length; i += 1) {
      const previo = estadoPrevio[i];
      recalculado.segmentos[i]._preparado = previo ? previo._preparado : false;
      recalculado.segmentos[i]._esPerezoso = previo
        ? previo._esPerezoso
        : esBeatPerezoso(recalculado.segmentos[i].beat, preparacionPerezosaGlobal);
    }
    segmentos.splice(0, segmentos.length, ...recalculado.segmentos);
    duracionTotal = recalculado.duracionTotal;
    ctx.duracionTotal = duracionTotal;
    if (Number.isFinite(Number(datosAudio.fps)) && Number(datosAudio.fps) > 0) {
      fpsActivo = Number(datosAudio.fps);
    }
    fuenteTiempos = 'audio_tiempos.json';
    sincronizarGlobalTimeline();
    return true;
  }

  /**
   * Construye (si define fábrica `crear(ctx)`) y prepara un beat una sola vez.
   * Preserva la duración sincronizada y el escalado de `tLocal` al fusionar propiedades.
   */
  function asegurarBeatPreparado(seg) {
    if (!seg || seg._preparado) return;

    if (typeof seg.beat?.crear === 'function') {
      let creado;
      try {
        creado = seg.beat.crear(ctx);
      } catch (error) {
        emitirError('beat', error, { fase: 'crear', idBeat: seg.id });
        throw error;
      }

      const duracionBaseOriginal = Number(
        seg.beat._duracionOriginal ?? creado?.duracion ?? seg.beat.duracion
      );
      const fusionado = {
        ...seg.beat,
        ...(creado && typeof creado === 'object' ? creado : {}),
        id: seg.beat.id || creado?.id || seg.id,
        duracion: duracionBaseOriginal,
        _duracionOriginal: duracionBaseOriginal,
        _actualizarOriginal:
          typeof creado?.actualizar === 'function'
            ? creado.actualizar
            : (seg.beat._actualizarOriginal || seg.beat.actualizar),
        _escalarTiempo:
          creado?.escalarTiempo !== undefined
            ? creado.escalarTiempo
            : (seg.beat._escalarTiempo !== undefined ? seg.beat._escalarTiempo : seg.beat.escalarTiempo),
        _archivo: seg.beat._archivo || seg.archivo,
      };
      delete fusionado.crear;

      const beatEnvuelto = envolverBeatConDuracion(fusionado, seg.duracion, seg.archivo);
      seg.beat = beatEnvuelto;
      listaBeatsActual[seg.indice] = beatEnvuelto;
    }

    if (typeof seg.beat?.preparar === 'function') {
      try {
        seg.beat.preparar(ctx);
      } catch (error) {
        emitirError('beat', error, { fase: 'preparar', idBeat: seg.id });
        throw error;
      }
    }

    seg._preparado = true;
  }

  // Fase de preparación: los beats no perezosos se preparan en orden al iniciar;
  // los perezosos se construyen/preparan bajo demanda al entrar por primera vez.
  for (const seg of segmentos) {
    seg._preparado = false;
    seg._esPerezoso = esBeatPerezoso(seg.beat, preparacionPerezosaGlobal);
    if (!seg._esPerezoso) {
      asegurarBeatPreparado(seg);
    }
  }

  /**
   * Localiza el beat activo para un tiempo global t (en segundos).
   */
  function buscarSegmento(t) {
    const tClamped = Math.max(0, Math.min(duracionTotal - 1e-7, t));
    for (let i = 0; i < segmentos.length; i++) {
      const seg = segmentos[i];
      if (tClamped >= seg.tInicio && tClamped < seg.tFin) {
        return seg;
      }
    }
    return segmentos[segmentos.length - 1];
  }

  function buscarSegmentoPorId(idBeat) {
    if (idBeat === undefined || idBeat === null) return null;
    const texto = String(idBeat).trim();
    const porId = segmentos.find((s) => s.id === texto);
    if (porId) return porId;
    const numero = Number(texto);
    if (Number.isInteger(numero)) {
      if (segmentos[numero]) return segmentos[numero];
      if (segmentos[numero - 1]) return segmentos[numero - 1];
    }
    return null;
  }

  function obtenerEstado() {
    const zonaSegura =
      typeof hud?.estaZonaSeguraActiva === 'function' ? hud.estaZonaSeguraActiva() : false;
    const estadoPost = motorPostProceso.obtenerEstado();
    return {
      idProyecto,
      listo,
      tiempoActual: Number(tiempoActual.toFixed(6)),
      frameActual: Math.round(tiempoActual * fpsActivo),
      fps: fpsActivo,
      duracionTotal: Number(duracionTotal.toFixed(6)),
      beatActual: beatActualId,
      indiceBeatActual,
      progresoBeat: Number(progresoBeatActual.toFixed(6)),
      reproduciendo,
      zonaSegura,
      audioDisponible,
      fuenteTiempos,
      tema: temaConfiguradoActivo ? temaConfiguradoActivo.id : null,
      postproceso: estadoPost.activo
        ? {
            preset: estadoPost.preset,
            intensidad: estadoPost.intensidad,
            alcance: estadoPost.alcance,
          }
        : null,
      beats: segmentos.map((s) => ({
        indice: s.indice,
        id: s.id,
        duracion: Number(s.duracion.toFixed(6)),
        tInicio: Number(s.tInicio.toFixed(6)),
        tFin: Number(s.tFin.toFixed(6)),
      })),
    };
  }

  function emitirTiempo(forzar = false) {
    const ahora = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!forzar && ahora - ultimoEnvioTiempoMs < 50) return;
    ultimoEnvioTiempoMs = ahora;
    emitirMensaje({
      tipo: 'tiempo',
      tiempoActual: Number(tiempoActual.toFixed(6)),
      frameActual: Math.round(tiempoActual * fpsActivo),
      duracionTotal: Number(duracionTotal.toFixed(6)),
      beatActual: beatActualId,
      indiceBeatActual,
      progresoBeat: Number(progresoBeatActual.toFixed(6)),
      reproduciendo,
    });
  }

  /**
   * Actualización 100% determinista para cualquier tGlobal (acceso aleatorio a cualquier frame).
   * Acepta `actualizarEnTiempo(t, { emitirCambioBeat, frame, fps })` o `(t, frame, fps)`.
   */
  function actualizarEnTiempo(t, opcionesOFrame = {}, fpsOpcional = null) {
    const esObjetoOpciones =
      opcionesOFrame !== null && typeof opcionesOFrame === 'object' && !Array.isArray(opcionesOFrame);
    const emitirCambioBeat = esObjetoOpciones ? Boolean(opcionesOFrame.emitirCambioBeat) : false;
    const frameArg = esObjetoOpciones ? opcionesOFrame.frame : opcionesOFrame;
    const fpsArg = esObjetoOpciones ? opcionesOFrame.fps : fpsOpcional;

    const tGlobal = Math.max(0, Math.min(duracionTotal, Number(t) || 0));
    const fpsEfectivo = Number.isFinite(Number(fpsArg)) && Number(fpsArg) > 0 ? Number(fpsArg) : fpsActivo;
    const frameEfectivo = Number.isFinite(Number(frameArg))
      ? Math.max(0, Math.round(Number(frameArg)))
      : Math.round(tGlobal * fpsEfectivo);

    const seg = buscarSegmento(tGlobal);
    const tLocal = Math.max(0, Math.min(seg.duracion, tGlobal - seg.tInicio));
    const progreso = seg.duracion > 0 ? Math.max(0, Math.min(1, tLocal / seg.duracion)) : 1;

    const beatAnterior = beatActualId;
    tiempoActual = tGlobal;
    beatActualId = seg.id;
    indiceBeatActual = seg.indice;
    progresoBeatActual = progreso;

    ctx.tGlobal = tGlobal;
    ctx.duracionTotal = duracionTotal;
    ctx.beatActual = seg.id;

    // Construcción y preparación perezosa antes de resolver estilos o actualizar el beat
    asegurarBeatPreparado(seg);

    // Aplicar tema y post-procesado efectivo (override manual > beat > manifiesto > base proyecto)
    const { temaSeg, postSeg, foto } = resolverEstilosParaSegmento(seg);
    ctx.foto = foto;
    if (typeof window !== 'undefined') window.__VC_FOTO__ = foto || undefined; // la toman las luces de actuacion3d
    quitarTinte(); // las luces vuelven a su sitio antes de que el beat las toque
    quitarTinte = () => {};
    if (base.escena?.userData) base.escena.userData.fotoPuesta = false;
    aplicarTemaEfectivo(temaSeg);
    aplicarPostProcesoEfectivo(postSeg);

    // Limpiar etiquetas 3D del frame anterior antes de evaluar el beat actual
    hud?.limpiarEtiquetas3D?.();

    if (typeof seg.beat.actualizar === 'function') {
      try {
        seg.beat.actualizar(ctx, tLocal, progreso);
      } catch (error) {
        emitirError('beat', error, { fase: 'actualizar', idBeat: seg.id });
        throw error;
      }
    }

    // Actualizar todos los efectos deterministas registrados
    for (const efecto of ctx.fx) {
      efecto.actualizar(tGlobal);
    }

    if (foto) quitarTinte = teñirLuces(base.escena, foto); // solo si la escena no las colocó ya con `iluminar`

    // Actualizar post-procesado determinista solo si está activo
    if (motorPostProceso.obtenerEstado().activo) {
      motorPostProceso.actualizar(frameEfectivo, fpsEfectivo);
    }

    if (emitirCambioBeat && beatAnterior !== seg.id) {
      emitirMensaje({
        tipo: 'cambio_beat',
        beatAnterior,
        beatActual: seg.id,
        tiempoActual: Number(tGlobal.toFixed(6)),
        estado: obtenerEstado(),
      });
    }
  }

  // --- Audio interactivo (solo en modo navegador interactivo, nunca en irAFrame) ---
  function obtenerUrlAudioMezcla() {
    if (urlAudioOpcion) return urlAudioOpcion;
    if (!idProyecto) return null;
    return `/salida/${idProyecto}/mezcla.wav`;
  }

  function asegurarAudioInteractivo() {
    if (audioIntentado || typeof Audio === 'undefined') return audioEl;
    audioIntentado = true;
    const url = obtenerUrlAudioMezcla();
    if (!url) return null;

    const elemento = new Audio();
    elemento.preload = 'auto';
    elemento.src = url;
    elemento.addEventListener('canplay', () => {
      audioDisponible = true;
    });
    elemento.addEventListener('loadedmetadata', () => {
      audioDisponible = true;
    });
    elemento.addEventListener('error', () => {
      audioDisponible = false;
    });
    audioEl = elemento;
    return audioEl;
  }

  function detenerBucleInteractivo() {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
    }
    rafId = null;
    reproduciendo = false;
    if (audioEl && !audioEl.paused) {
      try {
        audioEl.pause();
      } catch {
        // Ignorar errores al pausar audio.
      }
    }
  }

  function irATiempo(segundos) {
    const tDestino = Math.max(0, Math.min(duracionTotal, Number(segundos) || 0));
    if (audioEl && audioEl.readyState >= 1) {
      try {
        if (Math.abs(audioEl.currentTime - tDestino) > 0.03) {
          audioEl.currentTime = Math.min(tDestino, audioEl.duration || tDestino);
        }
      } catch {
        // Ignorar si el audio aún no permite seek.
      }
    }
    actualizarEnTiempo(tDestino, { emitirCambioBeat: true });
    base.renderizar();
    emitirTiempo(true);
    return obtenerEstado();
  }

  function irABeat(idBeat) {
    const seg = buscarSegmentoPorId(idBeat);
    if (!seg) {
      const error = new Error(
        `Beat "${idBeat}" no encontrado. Disponibles: ${segmentos.map((s) => s.id).join(', ')}`
      );
      emitirError('comando', error, { comando: 'irABeat' });
      throw error;
    }
    return irATiempo(seg.tInicio);
  }

  async function reproducir() {
    if (reproduciendo) return obtenerEstado();
    if (tiempoActual >= duracionTotal - 1e-3) {
      tiempoActual = 0;
    }

    reproduciendo = true;
    ultimaMarcaReloj = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const elementoAudio = asegurarAudioInteractivo();
    if (elementoAudio) {
      try {
        if (elementoAudio.readyState >= 1) {
          elementoAudio.currentTime = Math.min(
            tiempoActual,
            Number.isFinite(elementoAudio.duration) ? elementoAudio.duration : tiempoActual
          );
        }
        const promesaPlay = elementoAudio.play();
        if (promesaPlay && typeof promesaPlay.then === 'function') {
          await promesaPlay
            .then(() => {
              audioDisponible = true;
              if (Math.abs(elementoAudio.currentTime - tiempoActual) > 0.05) {
                elementoAudio.currentTime = tiempoActual;
              }
            })
            .catch(() => {
              // Si mezcla.wav no existe o el navegador bloquea autoplay, sigue con reloj local.
            });
        }
      } catch {
        // Respaldo automático con reloj performance.now().
      }
    }

    const paso = (marcaAhora) => {
      if (!reproduciendo) return;

      let siguienteTiempo;
      if (audioEl && audioDisponible && !audioEl.paused && !audioEl.ended) {
        siguienteTiempo = audioEl.currentTime;
      } else {
        const dt = Math.max(0, (marcaAhora - ultimaMarcaReloj) / 1000);
        siguienteTiempo = tiempoActual + dt;
      }
      ultimaMarcaReloj = marcaAhora;

      if (siguienteTiempo >= duracionTotal) {
        detenerBucleInteractivo();
        try {
          actualizarEnTiempo(duracionTotal, { emitirCambioBeat: true });
          base.renderizar();
        } catch {
          // Error ya reportado por actualizarEnTiempo.
        }
        emitirTiempo(true);
        emitirMensaje({ tipo: 'estado', estado: obtenerEstado() });
        return;
      }

      try {
        actualizarEnTiempo(siguienteTiempo, { emitirCambioBeat: true });
        base.renderizar();
        emitirTiempo(false);
      } catch {
        detenerBucleInteractivo();
        emitirMensaje({ tipo: 'estado', estado: obtenerEstado() });
        return;
      }

      rafId = requestAnimationFrame(paso);
    };

    emitirMensaje({ tipo: 'estado', estado: obtenerEstado() });
    rafId = requestAnimationFrame(paso);
    return obtenerEstado();
  }

  function pausar() {
    detenerBucleInteractivo();
    emitirTiempo(true);
    emitirMensaje({ tipo: 'estado', estado: obtenerEstado() });
    return obtenerEstado();
  }

  function alternarZonaSegura(activo) {
    if (typeof hud?.alternarZonaSegura === 'function') {
      hud.alternarZonaSegura(activo);
    }
    const estado = obtenerEstado();
    emitirMensaje({ tipo: 'estado', estado });
    return estado;
  }

  async function recargarBeat(idBeat, opcionesRecarga = {}) {
    const objetivoId = idBeat || beatActualId;
    const seg = buscarSegmentoPorId(objetivoId);
    if (!seg) {
      const error = new Error(`Beat "${objetivoId}" no encontrado para recarga.`);
      emitirError('comando', error, { comando: 'recargarBeat' });
      throw error;
    }

    const tiempoConservado = tiempoActual;
    const zonaSeguraConservada =
      typeof hud?.estaZonaSeguraActiva === 'function' ? hud.estaZonaSeguraActiva() : false;

    const guardarEstadoParaRecarga = () => {
      if (!claveEstadoRecarga || typeof sessionStorage === 'undefined') return;
      try {
        sessionStorage.setItem(
          claveEstadoRecarga,
          JSON.stringify({
            tiempoActual: tiempoConservado,
            zonaSegura: zonaSeguraConservada,
            timestamp: Date.now(),
          })
        );
      } catch {
        // Ignorar si sessionStorage no está disponible.
      }
    };

    if (opcionesRecarga.forzarRecargaPagina) {
      guardarEstadoParaRecarga();
      window.location.reload();
      return { ok: true, idBeat: seg.id, modo: 'recarga_pagina', estado: obtenerEstado() };
    }

    try {
      const rutaRelativaBeat = seg.archivo.startsWith('./') || seg.archivo.startsWith('/')
        ? seg.archivo
        : `./${seg.archivo}`;
      const urlModulo = new URL(rutaRelativaBeat, window.location.href);
      urlModulo.searchParams.set('t', String(Date.now()));

      const modulo = await import(/* @vite-ignore */ urlModulo.href);
      const nuevoBeat = extraerBeatDeModulo(modulo, seg.id);
      if (!nuevoBeat) {
        throw new Error(`El módulo ${seg.archivo} no exporta un objeto de beat con método actualizar().`);
      }

      const prepararAnterior = String(seg.beat.preparar || '');
      const prepararNuevo = String(nuevoBeat.preparar || '');
      if (prepararAnterior !== prepararNuevo) {
        guardarEstadoParaRecarga();
        window.location.reload();
        return { ok: true, idBeat: seg.id, modo: 'recarga_pagina', estado: obtenerEstado() };
      }

      const beatActualizado = envolverBeatConDuracion(nuevoBeat, seg.duracion, seg.archivo);
      seg.beat = beatActualizado;
      listaBeatsActual[seg.indice] = beatActualizado;

      actualizarEnTiempo(tiempoConservado, { emitirCambioBeat: false });
      base.renderizar();
      const estado = obtenerEstado();
      emitirMensaje({ tipo: 'estado', estado });
      return { ok: true, idBeat: seg.id, modo: 'caliente', estado };
    } catch (error) {
      emitirError('comando', error, { comando: 'recargarBeat', idBeat: seg.id });
      throw error;
    }
  }

  // --- Inspección y ajustes en vivo (nunca alteran window.irAFrame) ---

  function redondearVector(vector, decimales = 3) {
    const seguro = (valor) => {
      const numero = Number(valor);
      return Number.isFinite(numero) ? Number(numero.toFixed(decimales)) : 0;
    };
    return [seguro(vector?.x), seguro(vector?.y), seguro(vector?.z)];
  }

  function redondearRotacion(rotacion) {
    const aGrados = (valor) => {
      const numero = Number(valor);
      return Number.isFinite(numero) ? (numero * 180) / Math.PI : 0;
    };
    return redondearVector(
      { x: aGrados(rotacion?.x), y: aGrados(rotacion?.y), z: aGrados(rotacion?.z) },
      1
    );
  }

  function vectorEsValido(vector) {
    return (
      Array.isArray(vector) &&
      vector.length >= 3 &&
      vector.slice(0, 3).every((valor) => Number.isFinite(Number(valor)))
    );
  }

  function obtenerObjetivoActual() {
    if (vectorEsValido(objetivoEnVivo)) {
      return objetivoEnVivo.slice(0, 3).map((valor) => Number(Number(valor).toFixed(3)));
    }
    const objetivoRig = base.camaraRig?.objetivo || base.rigCamara?.objetivo;
    if (objetivoRig) return redondearVector(objetivoRig, 3);
    return [0, 0, 0];
  }

  /**
   * Devuelve un instantánea serializable del estado visual en memoria.
   */
  function obtenerInspeccion() {
    const fondoHex = base.escena?.background?.getHexString?.();
    const titular =
      typeof document !== 'undefined' ? document.getElementById('hud-titular') : null;
    const objetos = [];
    const hijos = Array.isArray(base.escena?.children) ? base.escena.children : [];

    for (let i = 0; i < hijos.length && objetos.length < 25; i++) {
      const hijo = hijos[i];
      if (!hijo || hijo.isLight || hijo.isCamera) continue;
      const tipo = String(hijo.type || '');
      if (/Light|Camera/i.test(tipo)) continue;

      objetos.push({
        indice: i,
        nombre: hijo.name || `${hijo.type}_${i}`,
        tipo,
        visible: Boolean(hijo.visible),
        posicion: redondearVector(hijo.position, 3),
        rotacion: redondearRotacion(hijo.rotation),
        escala: redondearVector(hijo.scale, 3),
      });
    }

    return {
      beatActual: beatActualId,
      tiempoActual: Number(tiempoActual.toFixed(6)),
      frameActual: Math.round(tiempoActual * fpsActivo),
      camara: {
        posicion: redondearVector(base.camara?.position, 3),
        objetivo: obtenerObjetivoActual(),
        zoom: Number(Number(base.camara?.zoom ?? 1).toFixed(3)),
      },
      fondo: fondoHex ? `#${fondoHex}` : null,
      hud: {
        titulo: titular?.textContent || '',
      },
      objetos,
    };
  }

  function renderizarEscena() {
    if (typeof base.renderizar === 'function') {
      base.renderizar();
      return;
    }
    const renderizador = base.renderer || base.renderizador;
    if (typeof renderizador?.render === 'function') {
      renderizador.render(base.escena, base.camara);
    }
  }

  /**
   * Aplica cambios inmediatos sobre la escena viva y devuelve la inspección resultante.
   */
  function aplicarAjusteEnVivo(ajustes = {}) {
    const cambios = ajustes && typeof ajustes === 'object' ? ajustes : {};

    if (cambios.camara && typeof cambios.camara === 'object') {
      const { posicion, objetivo, zoom } = cambios.camara;

      if (vectorEsValido(posicion)) {
        base.camara?.position?.set(...posicion.slice(0, 3).map(Number));
      }
      if (vectorEsValido(objetivo)) {
        const [tx, ty, tz] = objetivo.slice(0, 3).map(Number);
        objetivoEnVivo = [tx, ty, tz];
        base.camara?.lookAt?.(tx, ty, tz);
      }
      const zoomNumerico = Number(zoom);
      if (Number.isFinite(zoomNumerico) && zoomNumerico > 0.05) {
        base.camara.zoom = zoomNumerico;
        base.camara.updateProjectionMatrix?.();
      }
    }

    if (typeof cambios.fondo === 'string' && /^#[0-9a-f]{6}$/i.test(cambios.fondo)) {
      const fondo = base.escena?.background;
      if (typeof fondo?.set === 'function') {
        fondo.set(cambios.fondo);
      } else if (typeof base.configurarEntorno === 'function') {
        // crearEscenaBase ya importa THREE internamente; evitamos otra importación aquí.
        base.configurarEntorno({ fondoHex: cambios.fondo });
      }
      if (typeof document !== 'undefined') {
        document.body.style.background = cambios.fondo;
      }
    }

    if (cambios.hud && typeof cambios.hud === 'object' && typeof cambios.hud.titulo === 'string') {
      const titulo = cambios.hud.titulo;
      const opciones =
        cambios.hud.opciones && typeof cambios.hud.opciones === 'object'
          ? cambios.hud.opciones
          : {};

      // hud.js expone fijarTitular/mostrarTitularPop; mostrarTitulo se admite por compatibilidad.
      if (typeof hud?.mostrarTitulo === 'function') {
        hud.mostrarTitulo(titulo, opciones);
      } else if (opciones.pop && typeof hud?.mostrarTitularPop === 'function') {
        hud.mostrarTitularPop(
          titulo,
          opciones.color ?? 'negro',
          opciones.tDesdeEntrada ?? 1,
          opciones.duracionPop ?? 0.12
        );
      } else if (typeof hud?.fijarTitular === 'function') {
        hud.fijarTitular(
          titulo,
          opciones.color ?? 'negro',
          opciones.opacidad ?? 1,
          opciones.desplazamientoY ?? 0,
          opciones.escala ?? 1
        );
      } else if (typeof hud?.mostrarTitularPop === 'function') {
        hud.mostrarTitularPop(titulo);
      }
    }

    if (cambios.objeto && typeof cambios.objeto === 'object') {
      const indice = Number(cambios.objeto.indice);
      const hijo = Number.isInteger(indice) ? base.escena?.children?.[indice] : null;
      if (hijo) {
        if (Object.prototype.hasOwnProperty.call(cambios.objeto, 'visible')) {
          hijo.visible = Boolean(cambios.objeto.visible);
        }
        if (vectorEsValido(cambios.objeto.posicion)) {
          hijo.position?.set(...cambios.objeto.posicion.slice(0, 3).map(Number));
        }
        if (vectorEsValido(cambios.objeto.rotacion)) {
          const [gradosX, gradosY, gradosZ] = cambios.objeto.rotacion.slice(0, 3).map(Number);
          hijo.rotation?.set(
            (gradosX * Math.PI) / 180,
            (gradosY * Math.PI) / 180,
            (gradosZ * Math.PI) / 180
          );
        }
        if (vectorEsValido(cambios.objeto.escala)) {
          hijo.scale?.set(...cambios.objeto.escala.slice(0, 3).map(Number));
        }
      }
    }

    renderizarEscena();
    return obtenerInspeccion();
  }

  /**
   * Fija override manual de tema desde `VIDEOCODE_CONTROL`, aplica en DOM y re-renderiza el frame actual.
   */
  function establecerTemaControl(entrada) {
    const valor =
      entrada && typeof entrada === 'object' && Object.prototype.hasOwnProperty.call(entrada, 'tema')
        ? entrada.tema
        : entrada;
    overrideManualTema = valor === undefined ? null : valor;
    aplicarTemaEfectivo(overrideManualTema);
    const frameActual = Math.round(tiempoActual * fpsActivo);
    actualizarEnTiempo(tiempoActual, { emitirCambioBeat: false, frame: frameActual, fps: fpsActivo });
    renderizarEscena();
    return obtenerEstado();
  }

  /**
   * Fija override manual de post-procesado desde `VIDEOCODE_CONTROL` (`null` o `'ninguno'` desactiva)
   * y re-renderiza el frame actual.
   */
  function establecerPostProcesoControl(entrada) {
    const valor =
      entrada && typeof entrada === 'object' && Object.prototype.hasOwnProperty.call(entrada, 'postproceso')
        ? entrada.postproceso
        : entrada;
    overrideManualPostProceso =
      valor === undefined || valor === null || valor === '' || valor === 'ninguno' ? null : valor;
    aplicarPostProcesoEfectivo(overrideManualPostProceso);
    const frameActual = Math.round(tiempoActual * fpsActivo);
    actualizarEnTiempo(tiempoActual, { emitirCambioBeat: false, frame: frameActual, fps: fpsActivo });
    renderizarEscena();
    return obtenerEstado();
  }

  /**
   * Devuelve el catálogo de temas y presets de post-procesado disponibles.
   */
  function listarEstilosControl() {
    return {
      temas: listarTemas(),
      postprocesos: listarPostProcesos(),
    };
  }

  /**
   * Descarta los ajustes manuales y reevalúa el frame actual de forma determinista.
   */
  function restablecerEnVivo() {
    objetivoEnVivo = null;
    overrideManualTema = undefined;
    overrideManualPostProceso = undefined;
    actualizarEnTiempo(tiempoActual, { emitirCambioBeat: false });
    renderizarEscena();
    return obtenerInspeccion();
  }

  // Exponer metadatos globales y API de control interactivo
  sincronizarGlobalTimeline();

  const control = {
    irATiempo,
    irABeat,
    reproducir,
    pausar,
    alternarZonaSegura,
    recargarBeat,
    obtenerEstado,
    obtenerInspeccion,
    aplicarAjusteEnVivo,
    restablecerEnVivo,
    establecerTema: establecerTemaControl,
    establecerPostProceso: establecerPostProcesoControl,
    listarEstilos: listarEstilosControl,
  };

  if (typeof window !== 'undefined') {
    window.VIDEOCODE_CONTROL = control;
    window.__VIDEOCODE_PUENTE_ERRORES_TIMELINE__ = true;

    window.addEventListener('error', (evento) => {
      emitirError('runtime', evento.error || evento.message || 'Error de ejecución', {
        archivo: evento.filename || '',
        linea: evento.lineno || 0,
        columna: evento.colno || 0,
      });
    });

    window.addEventListener('unhandledrejection', (evento) => {
      emitirError('promesa', evento.reason || 'Promesa rechazada sin capturar');
    });

    window.addEventListener('message', async (evento) => {
      const datos = evento.data;
      if (!datos || typeof datos !== 'object' || datos.canal !== CANAL_MENSAJES) return;

      const comando = datos.comando;
      if (!comando || typeof comando !== 'string') return;
      const idSolicitud = datos.idSolicitud ?? null;
      const params = datos.parametros && typeof datos.parametros === 'object' ? datos.parametros : datos;

      try {
        let resultado;
        switch (comando) {
          case 'irATiempo':
            resultado = control.irATiempo(params.segundos ?? params.tiempo ?? 0);
            break;
          case 'irABeat':
            resultado = control.irABeat(params.idBeat ?? params.beat);
            break;
          case 'reproducir':
            resultado = await control.reproducir();
            break;
          case 'pausar':
            resultado = control.pausar();
            break;
          case 'alternarZonaSegura':
            resultado = control.alternarZonaSegura(params.activo);
            break;
          case 'recargarBeat':
            resultado = await control.recargarBeat(params.idBeat ?? params.beat, {
              forzarRecargaPagina: Boolean(params.forzarRecargaPagina),
            });
            break;
          case 'obtenerEstado':
            resultado = control.obtenerEstado();
            break;
          case 'obtenerInspeccion':
            resultado = control.obtenerInspeccion();
            break;
          case 'aplicarAjusteEnVivo':
            resultado = control.aplicarAjusteEnVivo(params.ajustes ?? params);
            break;
          case 'restablecerEnVivo':
            resultado = control.restablecerEnVivo();
            break;
          case 'establecerTema':
            resultado = control.establecerTema(params);
            break;
          case 'establecerPostProceso':
            resultado = control.establecerPostProceso(params);
            break;
          case 'listarEstilos':
            resultado = control.listarEstilos();
            break;
          default:
            throw new Error(`Comando desconocido en VIDEOCODE_CONTROL: "${comando}"`);
        }

        const respuesta = {
          canal: CANAL_MENSAJES,
          tipo: 'respuesta',
          idSolicitud,
          comando,
          ok: true,
          resultado,
          estado: control.obtenerEstado(),
        };
        if (evento.source && typeof evento.source.postMessage === 'function') {
          evento.source.postMessage(respuesta, '*');
        } else {
          emitirMensaje(respuesta);
        }
      } catch (error) {
        const fallo = {
          canal: CANAL_MENSAJES,
          tipo: 'respuesta',
          idSolicitud,
          comando,
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        };
        if (evento.source && typeof evento.source.postMessage === 'function') {
          evento.source.postMessage(fallo, '*');
        } else {
          emitirMensaje(fallo);
        }
      }
    });
  }

  function restaurarEstadoSiPendiente() {
    if (!claveEstadoRecarga || typeof sessionStorage === 'undefined') return 0;
    try {
      const crudo = sessionStorage.getItem(claveEstadoRecarga);
      if (!crudo) return 0;
      sessionStorage.removeItem(claveEstadoRecarga);
      const guardado = JSON.parse(crudo);
      if (Date.now() - Number(guardado.timestamp || 0) > 30000) return 0;
      if (guardado.zonaSegura && typeof hud?.alternarZonaSegura === 'function') {
        hud.alternarZonaSegura(true);
      }
      return Math.max(0, Math.min(duracionTotal, Number(guardado.tiempoActual) || 0));
    } catch {
      return 0;
    }
  }

  const requiereCargaRemota =
    !tiemposSincronos && debeCargarTiempos && Boolean(idProyecto) && typeof fetch === 'function';

  // Registrar el bucle determinista (frame a frame para Playwright)
  if (typeof base?.registrarBucle === 'function') {
    base.registrarBucle(
      (t, frame, fps) => {
        if (reproduciendo) detenerBucleInteractivo();
        actualizarEnTiempo(t, { emitirCambioBeat: false, frame, fps });
      },
      { diferirListo: requiereCargaRemota }
    );
  }

  const finalizarInicializacion = () => {
    const tInicial = restaurarEstadoSiPendiente();
    const frameInicial = Math.round(tInicial * fpsActivo);
    const omitirFrameInicial =
      typeof window !== 'undefined' && window.__VIDEOCODE_OMITIR_FRAME_INICIAL__ === true;
    if (!omitirFrameInicial && typeof window !== 'undefined' && typeof window.irAFrame === 'function') {
      window.irAFrame(frameInicial, fpsActivo);
    }
    listo = true;
    if (typeof window !== 'undefined') {
      window.__VIDEOCODE_LISTO__ = true;
    }
    emitirMensaje({ tipo: 'listo', estado: obtenerEstado() });
  };

  if (requiereCargaRemota) {
    cargarTiemposAudio(idProyecto)
      .then((datosAudio) => {
        if (datosAudio) {
          aplicarTiemposAudio(datosAudio);
        }
      })
      .catch(() => {
        // Respaldo silencioso a proyecto.json / duraciones por defecto.
      })
      .finally(() => {
        finalizarInicializacion();
      });
  } else {
    const tInicial = restaurarEstadoSiPendiente();
    const omitirFrameInicial =
      typeof window !== 'undefined' && window.__VIDEOCODE_OMITIR_FRAME_INICIAL__ === true;
    if (tInicial > 0 && !omitirFrameInicial && typeof window !== 'undefined' && typeof window.irAFrame === 'function') {
      window.irAFrame(Math.round(tInicial * fpsActivo), fpsActivo);
    }
    listo = true;
    if (typeof window !== 'undefined') {
      window.__VIDEOCODE_LISTO__ = true;
    }
    emitirMensaje({ tipo: 'listo', estado: obtenerEstado() });
  }

  return {
    ctx,
    segmentos,
    get duracionTotal() {
      return duracionTotal;
    },
    get fuenteTiempos() {
      return fuenteTiempos;
    },
    actualizarEnTiempo,
    control,
  };
}
