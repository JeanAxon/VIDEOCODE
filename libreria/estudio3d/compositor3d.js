// Compositor declarativo de escenas y beats 3D para @motor/timeline (libreria/estudio3d/compositor3d.js).
// 100% determinista con limpieza automática en cambios de beat y scrubbing aleatorio.
import * as THREE from 'three';
import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { aplicarIluminacionCine, crearEscenario3D } from './escenarios3d.js';
import { crearCamaraCine, crearTransicionCine } from './camaraCine.js';

const CLAVE_GESTOR = 'gestorEstudio3D';
const CLAVE_TRANSICION = 'transicionCineEstudio3D';
const CLAVE_BEAT_ACTIVO = '__beatActivoEstudio3D';

function acotar01(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function resolverNodo3D(objeto) {
  if (!objeto || typeof objeto !== 'object') return null;
  if (objeto.grupo && typeof objeto.grupo === 'object') return objeto.grupo;
  if (objeto.malla && typeof objeto.malla === 'object') return objeto.malla;
  if (objeto.isObject3D || typeof objeto.add === 'function') return objeto;
  return null;
}

function aplicarAtmosferaSegura(ctx, atmosfera) {
  if (!atmosfera || typeof aplicarIluminacionCine !== 'function') return null;
  const escena = ctx?.escena || ctx?.scene || null;

  // Intentamos primero pasando `ctx` (patrón estándar VIDEOCODE) y, si requiere escena directa, respaldamos.
  try {
    if (typeof atmosfera === 'string') {
      return aplicarIluminacionCine(ctx, atmosfera);
    }
    if (typeof atmosfera === 'object') {
      const preset = atmosfera.preset || atmosfera.tipo || 'dia_soleado';
      return aplicarIluminacionCine(ctx, preset, atmosfera);
    }
  } catch {
    if (escena) {
      try {
        if (typeof atmosfera === 'string') {
          return aplicarIluminacionCine(escena, atmosfera);
        }
        const preset = atmosfera.preset || atmosfera.tipo || 'dia_soleado';
        return aplicarIluminacionCine(escena, preset, atmosfera);
      } catch {
        return null;
      }
    }
  }
  return null;
}

function construirEscenarioDeclarativo(escenario, ctx, grupoBeat) {
  if (!escenario) return null;

  let resultado = null;
  if (typeof escenario === 'function') {
    resultado = escenario(ctx, grupoBeat);
  } else if (typeof escenario === 'string') {
    resultado = typeof crearEscenario3D === 'function' ? crearEscenario3D(escenario) : null;
  } else if (typeof escenario === 'object') {
    if (resolverNodo3D(escenario)) {
      resultado = escenario;
    } else if (typeof crearEscenario3D === 'function') {
      const { preset, tipo, ...opciones } = escenario;
      resultado = crearEscenario3D(preset || tipo || 'parque_dia', opciones);
    }
  }

  const nodo = resolverNodo3D(resultado);
  if (nodo && nodo.parent !== grupoBeat) {
    grupoBeat.add(nodo);
  }
  return resultado;
}

function obtenerOcrearTransicion(ctx) {
  if (!ctx.objetos || typeof ctx.objetos !== 'object') ctx.objetos = {};
  const existente = ctx.objetos[CLAVE_TRANSICION];
  if (existente && (!existente.elemento || existente.elemento.isConnected)) {
    return existente;
  }
  const contenedor =
    ctx?.contenedor ||
    (typeof document !== 'undefined' ? document.getElementById('app') || document.body : null);
  const nueva = crearTransicionCine(contenedor);
  ctx.objetos[CLAVE_TRANSICION] = nueva;
  return nueva;
}

function evaluarTransicionDeclarativa(transicion, transicionCine, fxPantalla, tLocal, progreso, duracion) {
  if (!transicion || !transicionCine) return;

  if (typeof transicion === 'function') {
    transicion(transicionCine, fxPantalla, tLocal, progreso, duracion);
    return;
  }

  if (typeof transicion === 'string') {
    const durTramo = Math.min(0.4, duracion * 0.2);
    if (transicion === 'fundido') {
      const opEntrada = tLocal < durTramo ? 1 - acotar01(tLocal / Math.max(0.001, durTramo)) : 0;
      const opSalida =
        tLocal > duracion - durTramo ? acotar01((tLocal - (duracion - durTramo)) / Math.max(0.001, durTramo)) : 0;
      transicionCine.fundido(Math.max(opEntrada, opSalida), '#000000');
    } else if (transicion === 'destello') {
      const pFlash = tLocal < durTramo ? 1 - acotar01(tLocal / Math.max(0.001, durTramo)) : 0;
      transicionCine.destello(pFlash * 0.85, '#ffffff');
    } else if (transicion === 'barrasCine') {
      transicionCine.barrasCine(1, 10);
    }
    return;
  }

  if (typeof transicion === 'object') {
    const dur = Math.max(0.001, Number(duracion) || 5);
    let opFundido = 0;
    let colorFundido = '#000000';
    let opDestello = 0;
    let colorDestello = '#ffffff';

    if (transicion.entrada) {
      const e = transicion.entrada;
      const dE = Math.max(0.001, Number(e.duracion) || 0.35);
      if (tLocal < dE) {
        const intensidad = 1 - acotar01(tLocal / dE);
        if (e.tipo === 'destello') {
          opDestello = Math.max(opDestello, intensidad * (e.intensidad ?? 0.9));
          colorDestello = e.color || colorDestello;
        } else {
          opFundido = Math.max(opFundido, intensidad);
          colorFundido = e.color || colorFundido;
        }
      }
    }

    if (transicion.salida) {
      const s = transicion.salida;
      const dS = Math.max(0.001, Number(s.duracion) || 0.35);
      const tInicioSalida = dur - dS;
      if (tLocal > tInicioSalida) {
        const intensidad = acotar01((tLocal - tInicioSalida) / dS);
        if (s.tipo === 'destello') {
          opDestello = Math.max(opDestello, intensidad * (s.intensidad ?? 0.9));
          colorDestello = s.color || colorDestello;
        } else {
          opFundido = Math.max(opFundido, intensidad);
          colorFundido = s.color || colorFundido;
        }
      }
    }

    if (opFundido > 0.0001) transicionCine.fundido(opFundido, colorFundido);
    if (opDestello > 0.0001) transicionCine.destello(opDestello, colorDestello);

    if (transicion.barrasCine !== undefined && transicion.barrasCine !== false) {
      if (typeof transicion.barrasCine === 'number') {
        transicionCine.barrasCine(1, transicion.barrasCine);
      } else if (typeof transicion.barrasCine === 'object') {
        transicionCine.barrasCine(
          transicion.barrasCine.progreso ?? 1,
          transicion.barrasCine.porcentajeMax ?? 11.5
        );
      } else {
        transicionCine.barrasCine(1, 11.5);
      }
    }
  }
}

/**
 * Fábrica declarativa de escenas/beats 3D compatible 100% con `@motor/timeline`.
 * Gestiona escena compartida o propia, iluminación atmosférica, cámara cine,
 * transiciones y limpieza determinista automática en cada cambio de escena o scrub aleatorio.
 *
 * @param {object} [opciones={}]
 * @param {string} opciones.id Identificador único del beat.
 * @param {number} [opciones.duracion=5] Duración en segundos.
 * @param {string|object} [opciones.atmosfera='dia_soleado'] Preset o configuración de iluminación cinematográfica.
 * @param {string|object|Function|null} [opciones.escenario=null] Escenario 3D declarativo o fábrica.
 * @param {Function|null} [opciones.construir=null] `(ctx, estado) => elementos` ejecutado una sola vez por contexto.
 * @param {Function|null} [opciones.alActivar=null] `(ctx, estado) => void` ejecutado cada vez que se activa el beat.
 * @param {Function|null} [opciones.actualizar=null] `(ctx, tLocal, progreso, estado) => void` por cada frame.
 * @param {Array|Function|null} [opciones.planosCamara=null] Secuencia de planos para `camaraCine` o función personalizada.
 * @param {string|object|Function|null} [opciones.transicion=null] Transición declarativa o función personalizada.
 * @returns {{ id: string, duracion: number, preparar: Function, actualizar: Function, destruir: Function }}
 */
export function componerEscena3D({
  id,
  duracion = 5,
  atmosfera = 'dia_soleado',
  escenario = null,
  construir = null,
  alActivar = null,
  actualizar = null,
  planosCamara = null,
  transicion = null,
  capa2D = null,
  sincronizarCapa2D = false,
} = {}) {
  const idBeat = String(id || 'escena_3d');
  const duracionSeg = Number.isFinite(Number(duracion)) && Number(duracion) > 0 ? Number(duracion) : 5;
  const claveBeat = `beat_${idBeat}`;

  // Almacén aislado por instancia de `ctx` para soportar múltiples ejecuciones o recargas sin estado global sucio.
  const estadosPorCtx = new WeakMap();

  function asegurarEstado(ctx) {
    if (!ctx || typeof ctx !== 'object') {
      throw new Error(`[compositor3d] Se requiere un contexto ctx válido para el beat "${idBeat}".`);
    }
    if (!ctx.objetos || typeof ctx.objetos !== 'object') {
      ctx.objetos = {};
    }

    const gestor = crearGestorEscena(ctx, { clave: CLAVE_GESTOR });
    const fxPantalla = crearFXPantalla(ctx.contenedor || null, { ctx });
    const transicionCine = obtenerOcrearTransicion(ctx);

    gestor.registrarOverlay('fxPantalla', fxPantalla);
    gestor.registrarOverlay('transicionCine', transicionCine);

    let estado = estadosPorCtx.get(ctx);
    if (!estado) {
      const grupoBeat = new THREE.Group();
      grupoBeat.name = `grupo_${claveBeat}`;

      const camaraCine = crearCamaraCine(ctx);
      const escenarioInst = construirEscenarioDeclarativo(escenario, ctx, grupoBeat);

      estado = {
        id: idBeat,
        claveBeat,
        grupo: grupoBeat,
        gestor,
        fxPantalla,
        transicionCine,
        camaraCine,
        escenario: escenarioInst,
        iluminacion: null,
        elementos: null,
        ultimoEstadoCamara: null,
        capa2D: null,
      };

      if (typeof construir === 'function') {
        const construidos = construir(ctx, estado);
        estado.elementos = construidos ?? null;
        const nodoConstruido = resolverNodo3D(construidos);
        if (nodoConstruido && nodoConstruido !== grupoBeat && !nodoConstruido.parent) {
          grupoBeat.add(nodoConstruido);
        }
      }

      gestor.registrar(claveBeat, grupoBeat, {
        agregarAEscena: true,
        visibleBase: false,
      });

      estadosPorCtx.set(ctx, estado);
    }

    return estado;
  }

  function preparar(ctx) {
    const estado = asegurarEstado(ctx);
    const { gestor, fxPantalla, transicionCine } = estado;

    // Limpieza determinista total antes de activar este beat (soporta scrub aleatorio y saltos).
    gestor.reiniciar(ctx, {
      ocultarTodo: true,
      limpiarHUD: true,
      limpiarOverlays: true,
      descartarTemporales: true,
    });
    if (fxPantalla && typeof fxPantalla.ocultarTodo === 'function') fxPantalla.ocultarTodo();
    if (transicionCine && typeof transicionCine.ocultar === 'function') transicionCine.ocultar();

    gestor.mostrarSolo([claveBeat]);
    estado.iluminacion = aplicarAtmosferaSegura(ctx, atmosfera);
    ctx.objetos[CLAVE_BEAT_ACTIVO] = claveBeat;

    if (typeof alActivar === 'function') {
      alActivar(ctx, estado);
    }

    return estado;
  }

  function actualizarBeat(ctx, tLocal = 0, progreso = 0) {
    if (!ctx || typeof ctx !== 'object') return;

    // Auto-preparación determinista si el timeline saltó a este frame sin invocar `preparar(ctx)`.
    let estado = estadosPorCtx.get(ctx);
    if (!estado || ctx.objetos?.[CLAVE_BEAT_ACTIVO] !== claveBeat) {
      estado = preparar(ctx);
    }

    const t = Math.max(0, Number(tLocal) || 0);
    const p = acotar01(progreso);
    const durEfectiva = Number(this?.duracion) > 0 ? Number(this.duracion) : duracionSeg;

    // Reset limpio de capas efímeras de pantalla antes de evaluar el frame actual.
    if (estado.transicionCine && typeof estado.transicionCine.ocultar === 'function') {
      estado.transicionCine.ocultar();
    }
    if (estado.fxPantalla && typeof estado.fxPantalla.ocultarTodo === 'function') {
      estado.fxPantalla.ocultarTodo();
    }

    // 1. Actualizar escenario animado si expone gancho determinista
    if (estado.escenario) {
      if (typeof estado.escenario.actualizar === 'function') {
        estado.escenario.actualizar(t, p, ctx);
      } else if (typeof estado.escenario.animar === 'function') {
        estado.escenario.animar(t, p, ctx);
      }
    }

    // 2. Actualizar cámara cinematográfica ANTES de actualizar lógica/billboards/proyecciones 2D
    let resCamara = null;
    if (planosCamara && estado.camaraCine) {
      if (Array.isArray(planosCamara)) {
        resCamara = estado.camaraCine.secuenciaPlanos(t, planosCamara);
      } else if (typeof planosCamara === 'function') {
        const resPlanos = planosCamara(estado.camaraCine, ctx, t, p, estado);
        if (Array.isArray(resPlanos)) {
          resCamara = estado.camaraCine.secuenciaPlanos(t, resPlanos);
        } else if (resPlanos && typeof resPlanos === 'object') {
          resCamara = resPlanos;
        }
      }
      estado.ultimoEstadoCamara = resCamara?.estado || estado.camaraCine.obtenerEstadoActual();
    } else if (estado.camaraCine) {
      const cam = ctx.camara || ctx.camera;
      if (cam && typeof cam.updateMatrixWorld === 'function') cam.updateMatrixWorld(true);
      estado.ultimoEstadoCamara = estado.camaraCine.obtenerEstadoActual();
    }

    // 3. Actualizar lógica del beat (billboards híbridos y proyectar2D ya leen la cámara del frame actual)
    if (typeof actualizar === 'function') {
      actualizar(ctx, t, p, estado);
    }

    // 4. Sincronización opcional de capa 2D acoplada a la cámara 3D (sacudida + roll)
    const elCapa2D =
      typeof capa2D === 'function'
        ? capa2D(ctx, estado)
        : capa2D || estado.capa2D || null;
    if (elCapa2D && sincronizarCapa2D && estado.camaraCine) {
      const optsSync = typeof sincronizarCapa2D === 'object' ? sincronizarCapa2D : {};
      estado.camaraCine.sincronizarCapa2D(elCapa2D, optsSync);
    }

    // 5. Evaluar transición de entrada/salida o barras cine
    evaluarTransicionDeclarativa(transicion, estado.transicionCine, estado.fxPantalla, t, p, durEfectiva);
  }

  function destruir(ctx) {
    if (!ctx || typeof ctx !== 'object') return;
    const estado = estadosPorCtx.get(ctx);
    if (!estado) return;

    if (estado.transicionCine && typeof estado.transicionCine.ocultar === 'function') {
      estado.transicionCine.ocultar();
    }
    if (estado.fxPantalla && typeof estado.fxPantalla.ocultarTodo === 'function') {
      estado.fxPantalla.ocultarTodo();
    }
    if (estado.grupo && estado.grupo.parent && typeof estado.grupo.parent.remove === 'function') {
      estado.grupo.parent.remove(estado.grupo);
    }
    if (ctx.objetos?.[CLAVE_BEAT_ACTIVO] === claveBeat) {
      delete ctx.objetos[CLAVE_BEAT_ACTIVO];
    }

    estadosPorCtx.delete(ctx);
  }

  return {
    id: idBeat,
    duracion: duracionSeg,
    preparar,
    actualizar: actualizarBeat,
    destruir,
  };
}
