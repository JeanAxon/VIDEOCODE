// Puente postMessage (canal: "videocode") entre la interfaz y el iframe de la escena.

const CANAL = 'videocode';
const TIMEOUT_COMANDO_MS = 10000;

/**
 * Crea el controlador de comunicación bidireccional con el iframe de escena.
 */
export function crearPuenteIframe({
  iframe,
  alRecibirListo = () => {},
  alRecibirTiempo = () => {},
  alCambiarBeat = () => {},
  alRecibirEstado = () => {},
  alRecibirError = () => {},
  obtenerContextoAtajos = () => ({ reproduciendo: false, tiempoActual: 0, fps: 30, beatActual: null }),
  alAvisoAutoplay = () => {},
}) {
  let secuenciaSolicitud = 0;
  let listoRecibidoEnCarga = false;
  let idCargaActual = 0;
  const pendientes = new Map();

  function rechazarPendientes(motivo) {
    for (const [id, entrada] of pendientes.entries()) {
      clearTimeout(entrada.temporizador);
      entrada.reject(new Error(motivo));
      pendientes.delete(id);
    }
  }

  function enviarComando(comando, parametros = {}) {
    if (!iframe || !iframe.contentWindow) {
      return Promise.reject(new Error('El iframe de escena no está disponible.'));
    }

    const idSolicitud = `req_${++secuenciaSolicitud}`;
    return new Promise((resolve, reject) => {
      const temporizador = setTimeout(() => {
        pendientes.delete(idSolicitud);
        reject(new Error(`Tiempo de espera agotado (10s) para comando "${comando}".`));
      }, TIMEOUT_COMANDO_MS);

      pendientes.set(idSolicitud, { resolve, reject, temporizador, comando });

      try {
        iframe.contentWindow.postMessage(
          {
            canal: CANAL,
            tipo: 'comando',
            idSolicitud,
            comando,
            parametros,
          },
          window.location.origin
        );
      } catch (err) {
        clearTimeout(temporizador);
        pendientes.delete(idSolicitud);
        reject(err);
      }
    });
  }

  function manejarMensaje(evento) {
    if (evento.origin !== window.location.origin) return;
    if (iframe && evento.source !== iframe.contentWindow) return;

    const datos = evento.data;
    if (!datos || typeof datos !== 'object' || datos.canal !== CANAL) return;

    switch (datos.tipo) {
      case 'listo':
        listoRecibidoEnCarga = true;
        alRecibirListo(datos.estado || null);
        break;

      case 'respuesta': {
        const entrada = pendientes.get(datos.idSolicitud);
        if (!entrada) break;
        clearTimeout(entrada.temporizador);
        pendientes.delete(datos.idSolicitud);
        if (datos.ok) {
          if (datos.estado) alRecibirEstado(datos.estado);
          entrada.resolve(datos);
        } else {
          entrada.reject(new Error(datos.error || `Error en comando "${datos.comando}".`));
        }
        break;
      }

      case 'tiempo':
        alRecibirTiempo(datos);
        break;

      case 'cambio_beat':
        alCambiarBeat(datos);
        break;

      case 'estado':
        if (datos.estado) alRecibirEstado(datos.estado);
        break;

      case 'error':
        alRecibirError(datos);
        break;

      default:
        break;
    }
  }

  function cargarEscena(urlEscena) {
    idCargaActual += 1;
    listoRecibidoEnCarga = false;
    rechazarPendientes('Se recargó la escena.');
    iframe.src = urlEscena;
  }

  function manejarLoadIframe() {
    const cargaSnapshot = idCargaActual;
    // Evitar condición de carrera si el evento "listo" aún no llegó tras onload.
    setTimeout(async () => {
      if (cargaSnapshot !== idCargaActual || listoRecibidoEnCarga) return;
      try {
        const resp = await enviarComando('obtenerEstado');
        if (!listoRecibidoEnCarga && resp?.estado) {
          listoRecibidoEnCarga = true;
          alRecibirListo(resp.estado);
        }
      } catch {
        // La escena puede seguir inicializando o haber reportado un error de carga.
      }
    }, 120);
  }

  // Comandos públicos de alto nivel
  const irATiempo = (segundos) => enviarComando('irATiempo', { segundos });
  const irABeat = (idBeat) => enviarComando('irABeat', { idBeat });
  const pausar = () => enviarComando('pausar');
  const alternarZonaSegura = (activo) =>
    enviarComando('alternarZonaSegura', typeof activo === 'boolean' ? { activo } : {});
  const recargarBeat = ({ idBeat, forzarRecargaPagina = false } = {}) =>
    enviarComando('recargarBeat', { idBeat, forzarRecargaPagina });
  const obtenerEstado = () => enviarComando('obtenerEstado');
  const obtenerInspeccion = () => enviarComando('obtenerInspeccion');
  const aplicarAjusteEnVivo = (ajustes) => enviarComando('aplicarAjusteEnVivo', { ajustes });
  const restablecerEnVivo = () => enviarComando('restablecerEnVivo');

  async function reproducir() {
    try {
      return await enviarComando('reproducir');
    } catch (err) {
      const msg = String(err?.message || err);
      const esAutoplay = /autoplay|NotAllowedError|play\(\)|interacci/i.test(msg);
      if (esAutoplay) {
        alAvisoAutoplay('El navegador bloqueó la reproducción automática de audio. Haz clic de nuevo en Play.');
        return { ok: false, bloqueoAutoplay: true, error: msg };
      }
      throw err;
    }
  }

  function esElementoEditable(el) {
    if (!el) return false;
    const etiqueta = (el.tagName || '').toLowerCase();
    if (etiqueta === 'textarea' || etiqueta === 'input' || etiqueta === 'select') {
      return true;
    }
    return Boolean(el.isContentEditable);
  }

  function manejarTecladoGlobal(evento) {
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
    if (esElementoEditable(document.activeElement)) return;

    const ctx = obtenerContextoAtajos();
    const fps = ctx.fps > 0 ? ctx.fps : 30;
    const pasoFrame = 1 / fps;

    if (evento.code === 'Space' || evento.key === ' ') {
      evento.preventDefault();
      if (ctx.reproduciendo) {
        pausar().catch(() => {});
      } else {
        reproducir().catch(() => {});
      }
      return;
    }

    if (evento.key === 'ArrowLeft') {
      evento.preventDefault();
      const destino = Math.max(0, (ctx.tiempoActual || 0) - pasoFrame);
      irATiempo(destino).catch(() => {});
      return;
    }

    if (evento.key === 'ArrowRight') {
      evento.preventDefault();
      const destino = (ctx.tiempoActual || 0) + pasoFrame;
      irATiempo(destino).catch(() => {});
      return;
    }

    if (evento.key === 'r' || evento.key === 'R') {
      if (!ctx.beatActual) return;
      evento.preventDefault();
      recargarBeat({ idBeat: ctx.beatActual, forzarRecargaPagina: false }).catch(() => {});
    }
  }

  window.addEventListener('message', manejarMensaje);
  window.addEventListener('keydown', manejarTecladoGlobal);
  iframe.addEventListener('load', manejarLoadIframe);

  function destruir() {
    window.removeEventListener('message', manejarMensaje);
    window.removeEventListener('keydown', manejarTecladoGlobal);
    iframe.removeEventListener('load', manejarLoadIframe);
    rechazarPendientes('Puente destruido.');
  }

  return {
    cargarEscena,
    enviarComando,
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
    destruir,
  };
}
