// Gestor determinista de estado de escena 3D y overlays 2D/híbridos (@libreria/estadoEscena.js).
// Sin dependencias internas de libreria/ ni proyectos/ para mantener el DAG libre de ciclos.

const CLAVES_TEXTURA_MATERIAL = [
  'map',
  'alphaMap',
  'aoMap',
  'bumpMap',
  'displacementMap',
  'emissiveMap',
  'envMap',
  'lightMap',
  'metalnessMap',
  'normalMap',
  'roughnessMap',
  'specularMap',
  'gradientMap',
];

const CLAVES_OVERLAY_AUTO = ['fxPantalla', 'capa2d', 'capas2d', 'tarjetas2d', 'fxVisual', 'editorial'];

function resolverNodo3D(recurso) {
  if (!recurso || typeof recurso !== 'object') return null;
  if (recurso.grupo && typeof recurso.grupo === 'object') return recurso.grupo;
  if (recurso.malla && typeof recurso.malla === 'object') return recurso.malla;
  if (recurso.position || typeof recurso.traverse === 'function' || typeof recurso.visible === 'boolean') {
    return recurso;
  }
  return null;
}

function esOverlayCompatible(valor) {
  if (!valor || typeof valor !== 'object') return false;
  return typeof valor.ocultarTodo === 'function' || typeof valor.ocultar === 'function';
}

function capturarTriada(vec, respaldo) {
  if (!vec) return respaldo ? [...respaldo] : null;
  if (Array.isArray(vec)) {
    return [Number(vec[0]) || 0, Number(vec[1]) || 0, Number(vec[2]) || 0];
  }
  if (typeof vec === 'object' && Number.isFinite(vec.x) && Number.isFinite(vec.y) && Number.isFinite(vec.z)) {
    return [vec.x, vec.y, vec.z];
  }
  if (Number.isFinite(vec)) {
    return [vec, vec, vec];
  }
  return respaldo ? [...respaldo] : null;
}

function ocultarOverlaySeguro(overlay, procesados) {
  if (!overlay || typeof overlay !== 'object' || procesados.has(overlay)) return;
  procesados.add(overlay);
  if (typeof overlay.ocultarTodo === 'function') {
    overlay.ocultarTodo();
  } else if (typeof overlay.ocultar === 'function') {
    overlay.ocultar();
  }
}

/**
 * Recorre recursivamente un objeto 3D, lo remueve de su padre si tiene y libera
 * geometrías, materiales (simples o arreglos) y texturas propias sin romper texturas compartidas.
 *
 * @param {object} obj3D Objeto o grupo Three.js.
 * @param {object} [opciones={}]
 * @param {boolean} [opciones.descartarTexturas=true] Si `false`, conserva texturas en GPU.
 * @param {boolean} [opciones.removerDePadre=true] Si `true`, remueve el nodo de `obj3D.parent`.
 * @returns {number} Cantidad de nodos procesados.
 */
export function descartarObjeto3D(obj3D, opciones = {}) {
  if (!obj3D || typeof obj3D !== 'object') return 0;
  const { descartarTexturas = true, removerDePadre = true } = opciones || {};

  if (removerDePadre && obj3D.parent && typeof obj3D.parent.remove === 'function') {
    obj3D.parent.remove(obj3D);
  }

  const geometrias = new Set();
  const materiales = new Set();
  const texturas = new Set();
  let nodos = 0;

  const visitar = (nodo) => {
    if (!nodo || typeof nodo !== 'object') return;
    nodos += 1;

    if (nodo.geometry && typeof nodo.geometry.dispose === 'function' && !nodo.geometry.userData?.compartida) {
      geometrias.add(nodo.geometry);
    }

    if (nodo.material) {
      const listaMat = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
      for (const mat of listaMat) {
        if (!mat || typeof mat !== 'object' || mat.userData?.compartida) continue;
        materiales.add(mat);
        if (descartarTexturas) {
          for (const claveTex of CLAVES_TEXTURA_MATERIAL) {
            const tex = mat[claveTex];
            // Nunca liberar texturas marcadas como compartidas (ej. gradientMap toon del motor).
            if (tex && typeof tex.dispose === 'function' && !tex.userData?.compartida && claveTex !== 'gradientMap') {
              texturas.add(tex);
            }
          }
        }
      }
    }
  };

  if (typeof obj3D.traverse === 'function') {
    obj3D.traverse(visitar);
  } else {
    const pila = [obj3D];
    while (pila.length > 0) {
      const actual = pila.pop();
      visitar(actual);
      if (Array.isArray(actual.children)) {
        for (const hijo of actual.children) pila.push(hijo);
      }
    }
  }

  for (const tex of texturas) tex.dispose();
  for (const mat of materiales) {
    if (typeof mat.dispose === 'function') mat.dispose();
  }
  for (const geo of geometrias) geo.dispose();

  return nodos;
}

/**
 * Crea o recupera un gestor idempotente de escena 3D y overlays 2D/híbridos en `ctx.objetos[clave]`.
 * Garantiza reinicios limpios en cada frame, scrub hacia atrás sin fugas y convivencia segura
 * entre escenas WebGL, Papel 2D (`zIndex: 5000`), `capas2d` (`5000`), `fxPantalla` (`5600`) y HUD (`9999`).
 *
 * @param {object} ctx Contexto del beat (`escena`, `objetos`, `hud`).
 * @param {object} [opciones={}]
 * @param {string} [opciones.clave='gestorEscena'] Clave única en `ctx.objetos`.
 * @param {Function|null} [opciones.construir=null] Fábrica ejecutada una sola vez: `(ctx, gestor) => objetoRecursos`.
 * @param {Function|null} [opciones.alReiniciar=null] Hook opcional al finalizar `reiniciar(ctxActual)`: `(datos, ctxActual, gestor) => void`.
 */
export function crearGestorEscena(ctx, { clave = 'gestorEscena', construir = null, alReiniciar = null } = {}) {
  if (!ctx || typeof ctx !== 'object') {
    throw new Error('[estadoEscena] Se requiere un contexto `ctx` válido para crearGestorEscena.');
  }
  if (!ctx.objetos || typeof ctx.objetos !== 'object') {
    ctx.objetos = {};
  }

  if (ctx.objetos[clave] && ctx.objetos[clave].__esGestorEscena) {
    return ctx.objetos[clave];
  }

  const recursos = new Map();
  const overlays = new Map();
  const temporales = [];
  const datos = {};

  /**
   * Registra un recurso 3D (grupo, malla o fachada `{ grupo }` / `{ malla }`) para gestión y reinicio determinista.
   */
  function registrar(
    nombre,
    recurso,
    {
      agregarAEscena = false,
      visibleBase = false,
      posicionBase = null,
      rotacionBase = null,
      escalaBase = null,
      limpiarCorte = null,
      reiniciar: fnReiniciar = null,
    } = {}
  ) {
    if (!nombre || !recurso) return recurso;
    const nodo = resolverNodo3D(recurso);

    if (agregarAEscena && ctx.escena && nodo && !nodo.parent && typeof ctx.escena.add === 'function') {
      ctx.escena.add(nodo);
    }

    const posBase = capturarTriada(posicionBase, nodo?.position ? [nodo.position.x, nodo.position.y, nodo.position.z] : null);
    const rotBase = capturarTriada(rotacionBase, nodo?.rotation ? [nodo.rotation.x, nodo.rotation.y, nodo.rotation.z] : null);
    const escBase = capturarTriada(escalaBase, nodo?.scale ? [nodo.scale.x, nodo.scale.y, nodo.scale.z] : [1, 1, 1]);

    recursos.set(nombre, {
      nombre,
      recurso,
      nodo,
      visibleBase: Boolean(visibleBase),
      posBase,
      rotBase,
      escBase,
      limpiarCorte: typeof limpiarCorte === 'function' ? limpiarCorte : null,
      reiniciar: typeof fnReiniciar === 'function' ? fnReiniciar : null,
    });
    datos[nombre] = recurso;
    return recurso;
  }

  /**
   * Registra un overlay 2D o de pantalla (`capas2d`, `fxPantalla`, `papel2d`, etc.) que exponga `ocultarTodo()` o `ocultar()`.
   */
  function registrarOverlay(nombre, overlay) {
    if (!nombre || !overlay) return overlay;
    overlays.set(nombre, overlay);
    datos[nombre] = overlay;
    return overlay;
  }

  /**
   * Añade un objeto 3D temporal a la escena (o a `padre`) que será removido y liberado en el siguiente `reiniciar()`.
   */
  function agregarTemporal(obj3D, { padre = null } = {}) {
    if (!obj3D) return obj3D;
    const destino = padre || ctx.escena;
    if (destino && typeof destino.add === 'function' && obj3D.parent !== destino) {
      destino.add(obj3D);
    }
    temporales.push(obj3D);
    return obj3D;
  }

  /**
   * Devuelve el mapa de recursos registrados o un recurso puntual por nombre.
   */
  function obtener(nombre = null) {
    return nombre ? datos[nombre] : datos;
  }

  /**
   * Reinicia determinísticamente toda la escena, temporales, overlays 2D/Papel 2D y etiquetas HUD.
   */
  function reiniciar(
    ctxActual = ctx,
    {
      ocultarTodo = true,
      limpiarHUD = true,
      limpiarOverlays = true,
      descartarTemporales = true,
      descartarTexturas = true,
    } = {}
  ) {
    const contexto = ctxActual || ctx;

    if (descartarTemporales && temporales.length > 0) {
      while (temporales.length > 0) {
        const temp = temporales.pop();
        descartarObjeto3D(temp, { descartarTexturas, removerDePadre: true });
      }
    }

    for (const item of recursos.values()) {
      const { nodo, visibleBase, posBase, rotBase, escBase, limpiarCorte, reiniciar: fnReiniciar, recurso } = item;
      if (nodo) {
        if (ocultarTodo) nodo.visible = visibleBase;
        if (posBase && nodo.position && typeof nodo.position.set === 'function') {
          nodo.position.set(posBase[0], posBase[1], posBase[2]);
        }
        if (rotBase && nodo.rotation && typeof nodo.rotation.set === 'function') {
          nodo.rotation.set(rotBase[0], rotBase[1], rotBase[2]);
        }
        if (escBase && nodo.scale && typeof nodo.scale.set === 'function') {
          nodo.scale.set(escBase[0], escBase[1], escBase[2]);
        }
      }
      if (limpiarCorte) limpiarCorte(null);
      if (fnReiniciar) fnReiniciar(recurso, contexto);
    }

    if (limpiarOverlays) {
      const procesados = new Set();
      for (const overlay of overlays.values()) {
        ocultarOverlaySeguro(overlay, procesados);
      }
      // Auto-detección crítica para proyectos híbridos (3D + Papel 2D / capas2d / fxPantalla)
      const objs = contexto?.objetos;
      if (objs && typeof objs === 'object') {
        if (objs.papel && typeof objs.papel.ocultar === 'function') {
          ocultarOverlaySeguro(objs.papel, procesados);
        }
        for (const claveOv of CLAVES_OVERLAY_AUTO) {
          if (objs[claveOv] && esOverlayCompatible(objs[claveOv])) {
            ocultarOverlaySeguro(objs[claveOv], procesados);
          }
        }
      }
    }

    if (limpiarHUD && contexto?.hud && typeof contexto.hud.limpiarEtiquetas3D === 'function') {
      contexto.hud.limpiarEtiquetas3D();
    }

    if (typeof alReiniciar === 'function') {
      alReiniciar(datos, contexto, gestor);
    }

    return datos;
  }

  /**
   * Deja visibles únicamente los recursos 3D nombrados (string o arreglo de strings).
   */
  function mostrarSolo(nombres = [], { mantenerVisiblesBase = false } = {}) {
    const lista = Array.isArray(nombres) ? nombres : nombres ? [nombres] : [];
    const activos = new Set(lista);
    for (const [nombre, item] of recursos.entries()) {
      if (!item.nodo) continue;
      if (activos.has(nombre)) {
        item.nodo.visible = true;
      } else {
        item.nodo.visible = mantenerVisiblesBase ? item.visibleBase : false;
      }
    }
    return datos;
  }

  /**
   * Cambia la visibilidad de uno o varios recursos 3D registrados sin alterar el resto.
   */
  function mostrar(nombres = [], visible = true) {
    const lista = Array.isArray(nombres) ? nombres : nombres ? [nombres] : [];
    const estado = Boolean(visible);
    for (const nombre of lista) {
      const item = recursos.get(nombre);
      if (item?.nodo) item.nodo.visible = estado;
    }
    return datos;
  }

  /**
   * Libera todos los recursos 3D y temporales registrados, oculta overlays y elimina la referencia en `ctx.objetos[clave]`.
   */
  function destruir({ descartarTexturas = true } = {}) {
    while (temporales.length > 0) {
      descartarObjeto3D(temporales.pop(), { descartarTexturas, removerDePadre: true });
    }
    for (const item of recursos.values()) {
      if (item.nodo) descartarObjeto3D(item.nodo, { descartarTexturas, removerDePadre: true });
    }
    const procesados = new Set();
    for (const overlay of overlays.values()) {
      ocultarOverlaySeguro(overlay, procesados);
    }
    if (ctx.objetos?.papel) ocultarOverlaySeguro(ctx.objetos.papel, procesados);

    recursos.clear();
    overlays.clear();
    for (const k of Object.keys(datos)) delete datos[k];
    if (ctx.objetos && ctx.objetos[clave] === gestor) {
      delete ctx.objetos[clave];
    }
  }

  const gestor = {
    __esGestorEscena: true,
    clave,
    datos,
    registrar,
    registrarOverlay,
    agregarTemporal,
    obtener,
    reiniciar,
    mostrarSolo,
    mostrar,
    destruir,
  };

  ctx.objetos[clave] = gestor;

  if (typeof construir === 'function') {
    const creados = construir(ctx, gestor);
    if (creados && typeof creados === 'object') {
      for (const [nombre, valor] of Object.entries(creados)) {
        if (recursos.has(nombre) || overlays.has(nombre)) continue;
        if (esOverlayCompatible(valor)) {
          registrarOverlay(nombre, valor);
        } else if (resolverNodo3D(valor)) {
          registrar(nombre, valor);
        } else {
          datos[nombre] = valor;
        }
      }
    }
  }

  return gestor;
}
