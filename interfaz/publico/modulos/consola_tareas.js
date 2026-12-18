// Consola colapsable de tareas en vivo vía EventSource (SSE).

const MAX_LINEAS_DOM = 300;

/**
 * Crea el controlador de la consola de tareas SSE.
 */
export function crearConsolaTareas({
  seccionConsola,
  btnAlternar,
  estadoEl,
  rellenoProgresoEl,
  porcentajeEl,
  detalleEl,
  btnCancelar,
  contenedorLogs,
  alCambiarEstadoActivo = () => {},
}) {
  let fuenteSSE = null;
  let idTareaActiva = null;
  let etiquetaActiva = '';
  let expandida = false;

  function establecerExpandida(valor) {
    expandida = Boolean(valor);
    seccionConsola.classList.toggle('colapsada', !expandida);
    if (btnAlternar) {
      btnAlternar.textContent = expandida ? 'Consola ▼' : 'Consola ▲';
      btnAlternar.setAttribute('aria-expanded', String(expandida));
    }
  }

  function agregarLinea(origen, texto) {
    if (!contenedorLogs) return;
    const div = document.createElement('div');
    div.className = `linea-log ${origen}`;
    div.textContent = texto;
    contenedorLogs.appendChild(div);

    while (contenedorLogs.childNodes.length > MAX_LINEAS_DOM) {
      contenedorLogs.removeChild(contenedorLogs.firstChild);
    }
    contenedorLogs.scrollTop = contenedorLogs.scrollHeight;
  }

  function limpiarLogs() {
    if (contenedorLogs) contenedorLogs.innerHTML = '';
  }

  function actualizarBarra(porcentaje, fase = '', detalle = '') {
    const pct = Math.min(100, Math.max(0, Number(porcentaje) || 0));
    if (rellenoProgresoEl) rellenoProgresoEl.style.width = `${pct}%`;
    if (porcentajeEl) porcentajeEl.textContent = `${Math.round(pct)}%`;
    if (estadoEl && fase) {
      estadoEl.textContent = etiquetaActiva ? `${etiquetaActiva} · ${fase}` : fase;
    }
    if (detalleEl) detalleEl.textContent = detalle || '';
  }

  function cerrarFuenteActual() {
    if (fuenteSSE) {
      fuenteSSE.close();
      fuenteSSE = null;
    }
  }

  /**
   * Conecta la consola a una tarea SSE existente.
   * Reutilizable tanto para el pipeline como para agentes IA (Paso 3).
   */
  function conectarTareaSSE(idTarea, etiqueta = 'Tarea', alTerminar = null) {
    cerrarFuenteActual();
    limpiarLogs();

    idTareaActiva = idTarea;
    etiquetaActiva = etiqueta;
    establecerExpandida(true);
    alCambiarEstadoActivo(true, idTarea);

    if (btnCancelar) {
      btnCancelar.classList.remove('oculto');
      btnCancelar.disabled = false;
    }
    if (estadoEl) estadoEl.textContent = `${etiqueta} · iniciando...`;
    actualizarBarra(0, 'iniciando', '');
    agregarLinea('sistema', `[SSE] Conectado a tarea ${idTarea} (${etiqueta})`);

    const url = `/api/tareas/${encodeURIComponent(idTarea)}/eventos`;
    const es = new EventSource(url);
    fuenteSSE = es;

    es.addEventListener('log', (evento) => {
      try {
        const datos = JSON.parse(evento.data);
        agregarLinea(datos.origen || 'stdout', datos.texto ?? '');
      } catch {
        agregarLinea('stdout', evento.data);
      }
    });

    es.addEventListener('progreso', (evento) => {
      try {
        const p = JSON.parse(evento.data);
        const pct =
          p.porcentaje !== undefined
            ? p.porcentaje
            : p.total > 0
              ? (p.actual / p.total) * 100
              : 0;
        actualizarBarra(pct, p.fase || 'en progreso', p.detalle || '');
      } catch {
        // Ignorar progreso malformado.
      }
    });

    es.addEventListener('fin', async (evento) => {
      cerrarFuenteActual();
      let datosFin = { codigoSalida: -1, cancelada: false, duracionMs: 0, metadatos: {} };
      try {
        datosFin = JSON.parse(evento.data);
      } catch {
        // Mantener valores por defecto.
      }

      const idConcluido = idTareaActiva;
      idTareaActiva = null;
      if (btnCancelar) btnCancelar.classList.add('oculto');
      alCambiarEstadoActivo(false, null);

      const seg = ((datosFin.duracionMs || 0) / 1000).toFixed(1);
      if (datosFin.cancelada) {
        actualizarBarra(0, 'cancelada', `Cancelada tras ${seg}s`);
        agregarLinea('sistema', `[FIN] Tarea cancelada (${seg}s).`);
      } else if (datosFin.codigoSalida === 0) {
        actualizarBarra(100, 'completada', `Completada en ${seg}s`);
        agregarLinea('sistema', `[FIN] Completada con éxito en ${seg}s.`);
      } else {
        actualizarBarra(0, `error (${datosFin.codigoSalida})`, `Falló tras ${seg}s`);
        agregarLinea('stderr', `[FIN] Error (código ${datosFin.codigoSalida}) tras ${seg}s.`);
      }

      if (typeof alTerminar === 'function') {
        try {
          await alTerminar({ ...datosFin, idTarea: idConcluido });
        } catch (err) {
          agregarLinea('stderr', `[ERROR] Al refrescar tras finalizar: ${err.message}`);
        }
      }
    });

    es.onerror = () => {
      if (es.readyState === EventSource.CLOSED && idTareaActiva === idTarea) {
        idTareaActiva = null;
        if (btnCancelar) btnCancelar.classList.add('oculto');
        alCambiarEstadoActivo(false, null);
        agregarLinea('stderr', '[SSE] Conexión cerrada inesperadamente.');
      }
    };
  }

  async function cancelarActiva() {
    if (!idTareaActiva) return;
    if (btnCancelar) btnCancelar.disabled = true;
    try {
      const resp = await fetch(`/api/tareas/${encodeURIComponent(idTareaActiva)}/cancelar`, {
        method: 'POST',
      });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) {
        throw new Error(datos.error || `HTTP ${resp.status}`);
      }
      agregarLinea('sistema', '[CANCELAR] Señal de cancelación enviada...');
    } catch (err) {
      agregarLinea('stderr', `[CANCELAR] Error: ${err.message}`);
      if (btnCancelar) btnCancelar.disabled = false;
    }
  }

  btnAlternar?.addEventListener('click', () => establecerExpandida(!expandida));
  btnCancelar?.addEventListener('click', cancelarActiva);

  return {
    conectarTareaSSE,
    agregarLinea,
    establecerExpandida,
    estaActiva: () => idTareaActiva !== null,
  };
}
