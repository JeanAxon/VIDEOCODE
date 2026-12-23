// Intérprete declarativo Modo Fábrica para Papel 2D Cinético (@libreria/papel2d/fabrica.js).
// Convierte un manifiesto `escenas/1` + `ANCLAS` en beats estándar para `@motor/timeline.js`
// sin tocar `motor/` ni requerir `utileria/` custom por proyecto.
import { componerBeatPapel2D, secuenciaTransiciones } from './compositor.js';
import { resolverPaletaEscena, crearFondoAmbiental } from './fondos2d.js';
import { crearTitular } from './texto2d.js';
import { obtenerPlantillaPapel2D, resolverTiempoEvento } from './plantillas/registro.js';
import { esPlanoMaestro, crearPlanoMaestro } from './planosMaestros.js';
import {
  VERSION_ESQUEMA_ESCENAS,
  VERSION_FABRICA_PAPEL2D,
  TRANSICIONES_PERMITIDAS,
} from './catalogoFabrica.js';

function normalizarTipoTransicion(entrada) {
  if (entrada === null || entrada === undefined) return null;
  if (typeof entrada === 'string') {
    if (!TRANSICIONES_PERMITIDAS.includes(entrada)) return null;
    return { tipo: entrada };
  }
  if (typeof entrada === 'object' && typeof entrada.tipo === 'string') {
    if (!TRANSICIONES_PERMITIDAS.includes(entrada.tipo)) return null;
    return { ...entrada };
  }
  return null;
}

function resolverTransicionBeat(beat, indice, paleta, semilla) {
  const base = secuenciaTransiciones(indice, { paleta, semilla });
  const decl = beat.transicion;
  let entra = base.entra;
  let sale = base.sale;

  if (decl === false) {
    return { entra: null, sale: null };
  }
  if (decl && typeof decl === 'object') {
    if (Object.prototype.hasOwnProperty.call(decl, 'entra')) {
      entra = normalizarTipoTransicion(decl.entra);
    }
    if (Object.prototype.hasOwnProperty.call(decl, 'sale')) {
      sale = normalizarTipoTransicion(decl.sale);
    }
  }

  // Regla dura: `beat_01` (índice 0) nunca lleva cortinilla de entrada para mostrar Frame 0 al 100 %.
  if (indice === 0) {
    entra = null;
  }

  return { entra, sale };
}

/**
 * Resuelve la cámara viva por defecto o por preset (`impulso | acercamiento | alejamiento | dramatico | fijo`).
 * Si `beat.camara === false`, respeta cámara completamente estática.
 */
export function resolverCamaraViva(beat = {}, indice = 0, duracion = 6.0, tBomba = 3.0) {
  const decl = beat.camara;
  if (decl === false) return false;
  if (typeof decl === 'function') return decl;

  const tB = Number.isFinite(Number(tBomba)) ? Number(tBomba) : duracion * 0.52;
  const presets = {
    fijo: { zoom: [1.0, 1.0], pan: [0, 0] },
    impulso: { zoom: [1.0, 1.09], punch: [{ t: tB, amp: 0.08 }] },
    acercamiento: { zoom: [1.0, 1.11], pan: [[0, 6], [0, -12]], punch: [{ t: tB, amp: 0.06 }] },
    alejamiento: { zoom: [1.10, 1.0], pullBack: true, punch: [{ t: tB, amp: 0.05 }] },
    dramatico: {
      zoom: [1.0, 1.13],
      punch: [{ t: tB, amp: 0.09 }],
      foco: { tIni: Math.max(0.2, tB - 0.12), blur: 3.2 },
      sacudidas: [[tB, 0.28, 4.5]],
    },
  };

  if (decl && typeof decl === 'object') {
    const { preset, ...resto } = decl;
    if (preset && presets[preset]) {
      return { ...presets[preset], ...resto };
    }
    return decl;
  }

  // Cámara viva por defecto cuando el manifiesto omite `beat.camara`:
  if (indice === 0) {
    // Portada: Frame 0 abierto al 100 % sin pullBack recortando + acercamiento suave + punch.
    return { zoom: [1.0, 1.07], punch: [{ t: tB, amp: 0.06 }] };
  }
  const mod = indice % 3;
  if (mod === 1) {
    return { zoom: [1.0, 1.10], pan: [[-10, 6], [10, -8]], punch: [{ t: tB, amp: 0.065 }] };
  }
  if (mod === 2) {
    return { zoom: [1.09, 1.0], pan: [[16, -6], [-12, 8]], punch: [{ t: tB, amp: 0.06 }] };
  }
  return { zoom: [1.03, 1.09], pan: [[-18, 10], [18, -10]], punch: [{ t: tB, amp: 0.07 }] };
}

function construirBeatIndividual(beat, indice, escenasJson, anclas, opciones = {}) {
  const idBeat = beat.id || `beat_${String(indice + 1).padStart(2, '0')}`;
  const temaEfectivo = beat.tema ?? escenasJson.tema ?? undefined;
  const postProcesoEfectivo = beat.postproceso ?? escenasJson.postproceso ?? undefined;

  if (beat.plantilla === 'custom') {
    const mapaCustom = opciones.modulosCustom || {};
    const modulo = mapaCustom[idBeat];
    if (!modulo) {
      throw new Error(
        `[fabrica] El beat "${idBeat}" usa plantilla "custom" pero falta opciones.modulosCustom["${idBeat}"].`
      );
    }
    const inst =
      typeof modulo === 'function'
        ? modulo(beat, { anclas, escenasJson, indice, opciones })
        : modulo;
    if (!inst || typeof inst.actualizar !== 'function') {
      throw new Error(
        `[fabrica] El módulo custom de "${idBeat}" debe devolver un beat con método actualizar().`
      );
    }
    return {
      ...inst,
      id: inst.id || idBeat,
      ...(temaEfectivo !== undefined ? { tema: temaEfectivo } : {}),
      ...(postProcesoEfectivo !== undefined ? { postproceso: postProcesoEfectivo } : {}),
      _declarativo: true,
      _plantilla: 'custom',
      _versionFabrica: VERSION_FABRICA_PAPEL2D,
    };
  }

  if (esPlanoMaestro(beat.plantilla)) {
    const escena = crearPlanoMaestro(beat, { indice, anclas });
    if (temaEfectivo !== undefined) escena.tema = temaEfectivo;
    if (postProcesoEfectivo !== undefined) escena.postproceso = postProcesoEfectivo;
    escena._versionFabrica = VERSION_FABRICA_PAPEL2D;
    return escena;
  }

  const plantillaFn = obtenerPlantillaPapel2D(beat.plantilla);
  if (!plantillaFn) {
    throw new Error(
      `[fabrica] Plantilla desconocida "${beat.plantilla}" en "${idBeat}".`
    );
  }

  const paletaDeclarada = beat.paleta ?? escenasJson.paleta ?? 'tema';
  const presetFondo = beat.fondo ?? escenasJson.fondo ?? 'estudio_limpio';
  const semilla = Number.isFinite(Number(beat.semilla))
    ? Number(beat.semilla)
    : Number.isFinite(Number(escenasJson.semilla))
      ? Number(escenasJson.semilla) + indice * 17
      : (indice + 1) * 101;

  // Captura determinista del `ctx` más reciente (con `ctx.tema`) antes de `construir`.
  let ultimoCtx = null;

  const palInicial = resolverPaletaEscena(paletaDeclarada, null);
  const esPortadaFrame0 = indice === 0 || (beat.plantilla === 'portada_gancho' && beat.transicion?.entra === null);

  let titularCfg = beat.titular === false ? false : beat.titular;
  if (titularCfg !== false && titularCfg !== null && titularCfg !== undefined) {
    const titularBase = typeof titularCfg === 'string' ? { texto: titularCfg } : { ...titularCfg };
    titularCfg = (padre, ctxBase) => {
      const ctxTema = ctxBase?.ctx?.tema || ultimoCtx?.tema || null;
      const pal = resolverPaletaEscena(paletaDeclarada, ctxTema);
      const esNocturno = pal.esOscuro || presetFondo === 'alerta_nocturna';
      const cfgFinal = {
        colorAcento: pal.acentoTexto || pal.acento,
        ...(esNocturno ? { relleno: pal.esOscuro ? pal.tinta : '#F8FAFC', trazoColor: '#090D16' } : {}),
        ...(esPortadaFrame0 ? { t0: -1.0 } : {}),
        ...titularBase,
      };
      return crearTitular(padre, { texto: ctxBase?.sincro?.A?.titular || '', ...cfgFinal });
    };
  }

  let bombaCfg = beat.bomba;
  if (bombaCfg && typeof bombaCfg === 'object') {
    const tono = bombaCfg.tono;
    const estilosTono =
      tono === 'alerta'
        ? { fondo: palInicial.alerta, color: '#FFFFFF' }
        : tono === 'acento'
          ? { fondo: palInicial.acentoTexto || palInicial.acento, color: '#FFFFFF' }
          : tono === 'oscuro'
            ? { fondo: '#14121F', color: '#FFFFFF' }
            : tono === 'exito'
              ? { fondo: palInicial.exito, color: '#14121F' }
              : {};
    const { tono: _omitTono, ...restoBomba } = bombaCfg;
    bombaCfg = {
      ...estilosTono,
      ...restoBomba,
      ...(bombaCfg.dispararEn
        ? {
            t: (sincro) =>
              resolverTiempoEvento(bombaCfg.dispararEn, {
                sincro,
                duracion: sincro.duracion,
                tBomba: sincro.tBomba,
              }),
          }
        : {}),
    };
  }

  const beatCompuesto = componerBeatPapel2D({
    numero: indice + 1,
    id: idBeat,
    anclas,
    semilla,
    fondo({ ctx }) {
      ultimoCtx = ctx || ultimoCtx;
      const pal = resolverPaletaEscena(paletaDeclarada, ultimoCtx?.tema || null);
      return pal.fondo;
    },
    velos:
      beat.velos !== undefined
        ? beat.velos
        : beat.plantilla === 'escena_editorial'
          ? { opacidadSup: 0.80, altoSup: 224, yInf: 920, yInfPleno: 1180, opacidadInf: 0.28 }
          : undefined,
    titular: titularCfg,
    bomba: bombaCfg,
    subtitulos: beat.subtitulos !== undefined ? beat.subtitulos : true,
    camara: ({ duracion, tBomba }) =>
      beat.camara === undefined && beat.plantilla === 'escena_editorial'
        ? { zoom: [1.0, 1.0], pan: [0, 0], rot: [0, 0], pullBack: false, punch: [] }
        : resolverCamaraViva(beat, indice, duracion, tBomba),
    transicion: resolverTransicionBeat(beat, indice, null, semilla),
    construir({ capas, sincro, numero }) {
      const pal = resolverPaletaEscena(paletaDeclarada, ultimoCtx?.tema || null);
      const fondoAmb = crearFondoAmbiental(capas, presetFondo, pal, { semilla });
      const instPlantilla = plantillaFn({
        capas,
        ctx: ultimoCtx,
        beat,
        paleta: pal,
        sincro,
        numero,
        semilla,
      });
      return { fondoAmb, instPlantilla };
    },
    render(o, t, ctxRender) {
      if (o.fondoAmb && typeof o.fondoAmb.actualizar === 'function') {
        o.fondoAmb.actualizar(t, ctxRender.progreso);
      }
      if (o.instPlantilla && typeof o.instPlantilla.actualizar === 'function') {
        o.instPlantilla.actualizar(t, ctxRender);
      }
    },
  });

  if (temaEfectivo !== undefined) beatCompuesto.tema = temaEfectivo;
  if (postProcesoEfectivo !== undefined) beatCompuesto.postproceso = postProcesoEfectivo;
  beatCompuesto._declarativo = true;
  beatCompuesto._plantilla = beat.plantilla;
  beatCompuesto._versionFabrica = VERSION_FABRICA_PAPEL2D;

  return beatCompuesto;
}

/**
 * Construye el arreglo de beats deterministas para `motor/timeline.js` desde un manifiesto `escenas/1`.
 *
 * @param {object} escenasJson Manifiesto `escenas.json` (versión `escenas/1`, motor `papel2d`).
 * @param {object} anclas Objeto `ANCLAS` generado por `npm run anclas:palabras`.
 * @param {object} [opciones={}] `{ modulosCustom?: Record<string, Function>, rutaFuentes?: string }`.
 * @returns {Array<object>} Beats compatibles con `crearTimeline` y `sincronizarBeatsConTiempos`.
 */
export function construirBeatsDeclarativos(escenasJson, anclas = null, opciones = {}) {
  if (!escenasJson || typeof escenasJson !== 'object') {
    throw new Error('[fabrica] escenasJson debe ser un objeto válido.');
  }
  if (escenasJson.version && escenasJson.version !== VERSION_ESQUEMA_ESCENAS) {
    throw new Error(
      `[fabrica] Versión de esquema no soportada: "${escenasJson.version}" (esperada "${VERSION_ESQUEMA_ESCENAS}").`
    );
  }
  if (escenasJson.motor && escenasJson.motor !== 'papel2d') {
    throw new Error(
      `[fabrica] El motor "${escenasJson.motor}" aún no está activo en Modo Fábrica (solo "papel2d").`
    );
  }
  if (!Array.isArray(escenasJson.beats) || escenasJson.beats.length === 0) {
    throw new Error('[fabrica] escenasJson.beats debe ser un arreglo no vacío.');
  }

  return escenasJson.beats.map((beat, indice) =>
    construirBeatIndividual(beat, indice, escenasJson, anclas, opciones)
  );
}
