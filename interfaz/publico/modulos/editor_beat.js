// Editor de archivos del proyecto con números de línea sincronizados,
// pie con Línea/Col/total y guardado con recarga selectiva.

/**
 * Crea el controlador del editor de código.
 */
export function crearEditorBeat({
  areaCodigo,
  numerosLineaEl,
  posicionCursorEl,
  totalLineasEl,
  rutaArchivoEl,
  indicadorSucioEl,
  avisoEditorEl,
  etiquetaTabBeatEl,
  selectorUtileriaEl,
  btnGuardarEl,
  botonesTabs,
  alGuardarBeat = async () => {},
  alGuardarUtileria = async () => {},
  alGuardarGuion = async () => {},
  alGuardarArchivo = () => {},
}) {
  let idProyecto = null;
  let beatActual = null;
  let listaUtileria = [];
  let modo = 'beat'; // 'beat' | 'guion' | 'utileria'
  let rutaCargada = null;
  let contenidoGuardado = '';
  let sucio = false;
  let guardando = false;
  let ultimoTotalLineas = 0;

  function mostrarAviso(texto, tipo = '') {
    if (!avisoEditorEl) return;
    avisoEditorEl.textContent = texto || '';
    avisoEditorEl.className = `aviso-editor ${tipo}`.trim();
  }

  function actualizarEstadoSucio(nuevoValor) {
    sucio = nuevoValor;
    indicadorSucioEl?.classList.toggle('oculto', !sucio);
  }

  function actualizarNumerosLinea() {
    const texto = areaCodigo.value || '';
    const total = texto.split('\n').length;

    if (totalLineasEl) {
      totalLineasEl.textContent = total === 1 ? '1 línea' : `${total} líneas`;
    }

    if (numerosLineaEl && total !== ultimoTotalLineas) {
      ultimoTotalLineas = total;
      const lineas = new Array(total);
      for (let i = 0; i < total; i += 1) {
        lineas[i] = String(i + 1);
      }
      numerosLineaEl.textContent = lineas.join('\n');
    }
    if (numerosLineaEl) {
      numerosLineaEl.scrollTop = areaCodigo.scrollTop;
    }
  }

  function actualizarPosicionCursor() {
    if (!posicionCursorEl) return;
    const pos = areaCodigo.selectionStart || 0;
    const antes = (areaCodigo.value || '').slice(0, pos);
    const partes = antes.split('\n');
    const linea = partes.length;
    const columna = partes[partes.length - 1].length + 1;
    posicionCursorEl.textContent = `Línea ${linea}, Col ${columna}`;
  }

  function calcularRutaObjetivo() {
    if (modo === 'beat') {
      return beatActual ? `beats/${beatActual}.js` : null;
    }
    if (modo === 'guion') {
      return 'guion.json';
    }
    if (modo === 'utileria') {
      const archivo = selectorUtileriaEl?.value;
      return archivo ? `utileria/${archivo}` : null;
    }
    return null;
  }

  function actualizarUiPestanas() {
    for (const btn of botonesTabs) {
      btn.classList.toggle('activa', btn.dataset.modoEditor === modo);
    }
    selectorUtileriaEl?.classList.toggle('oculto', modo !== 'utileria');
    if (etiquetaTabBeatEl) {
      etiquetaTabBeatEl.textContent = beatActual ? `(${beatActual}.js)` : '(—)';
    }
    if (btnGuardarEl) {
      btnGuardarEl.textContent =
        modo === 'guion' ? 'Guardar guion' : 'Guardar y recargar';
    }
  }

  async function cargarArchivoActual({ forzar = false } = {}) {
    if (!idProyecto) return;
    const rutaObjetivo = calcularRutaObjetivo();

    if (!rutaObjetivo) {
      rutaCargada = null;
      contenidoGuardado = '';
      areaCodigo.value = '';
      areaCodigo.disabled = true;
      if (rutaArchivoEl) rutaArchivoEl.textContent = 'Sin archivo disponible';
      actualizarEstadoSucio(false);
      actualizarNumerosLinea();
      actualizarPosicionCursor();
      return;
    }

    if (!forzar && rutaObjetivo === rutaCargada && sucio) {
      return;
    }

    areaCodigo.disabled = false;
    if (rutaArchivoEl) rutaArchivoEl.textContent = rutaObjetivo;

    try {
      const url = `/api/proyectos/${encodeURIComponent(idProyecto)}/archivo?ruta=${encodeURIComponent(rutaObjetivo)}`;
      const resp = await fetch(url, { cache: 'no-store' });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) {
        throw new Error(datos.error || `HTTP ${resp.status}`);
      }
      rutaCargada = rutaObjetivo;
      contenidoGuardado = datos.contenido ?? '';
      areaCodigo.value = contenidoGuardado;
      areaCodigo.scrollTop = 0;
      actualizarEstadoSucio(false);
      actualizarNumerosLinea();
      actualizarPosicionCursor();
      mostrarAviso('');
    } catch (err) {
      rutaCargada = rutaObjetivo;
      contenidoGuardado = '';
      areaCodigo.value = '';
      actualizarEstadoSucio(false);
      actualizarNumerosLinea();
      actualizarPosicionCursor();
      mostrarAviso(`No se pudo abrir ${rutaObjetivo}: ${err.message}`, 'error');
    }
  }

  async function guardarActual() {
    if (!idProyecto || !rutaCargada || guardando) return;
    guardando = true;
    if (btnGuardarEl) btnGuardarEl.disabled = true;

    const contenido = areaCodigo.value;
    try {
      const url = `/api/proyectos/${encodeURIComponent(idProyecto)}/archivo`;
      const resp = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ruta: rutaCargada, contenido }),
      });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) {
        throw new Error(datos.error || `HTTP ${resp.status}`);
      }

      contenidoGuardado = contenido;
      actualizarEstadoSucio(false);
      alGuardarArchivo(rutaCargada);

      if (modo === 'beat') {
        mostrarAviso('Guardado. Recargando beat en caliente...', 'exito');
        await alGuardarBeat(beatActual);
        mostrarAviso('Beat guardado y recargado.', 'exito');
      } else if (modo === 'utileria') {
        mostrarAviso('Utilería guardada. Recargando escena...', 'exito');
        await alGuardarUtileria(beatActual);
        mostrarAviso('Utilería guardada y escena recargada.', 'exito');
      } else if (modo === 'guion') {
        await alGuardarGuion();
        mostrarAviso('Guion guardado. Sugerencia: ejecuta "Generar Audio".', 'exito');
      }
    } catch (err) {
      mostrarAviso(`Error al guardar: ${err.message}`, 'error');
    } finally {
      guardando = false;
      if (btnGuardarEl) btnGuardarEl.disabled = false;
    }
  }

  function poblarSelectorUtileria() {
    if (!selectorUtileriaEl) return;
    const seleccionPrevia = selectorUtileriaEl.value;
    selectorUtileriaEl.innerHTML = '';

    if (listaUtileria.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Sin archivos en utileria/';
      selectorUtileriaEl.appendChild(opt);
      return;
    }

    for (const nombre of listaUtileria) {
      const opt = document.createElement('option');
      opt.value = nombre;
      opt.textContent = nombre;
      selectorUtileriaEl.appendChild(opt);
    }

    if (listaUtileria.includes(seleccionPrevia)) {
      selectorUtileriaEl.value = seleccionPrevia;
    }
  }

  function cambiarModo(nuevoModo) {
    if (nuevoModo === modo) return;
    if (sucio) {
      const continuar = window.confirm('Hay cambios sin guardar en el editor. ¿Descartarlos y cambiar de pestaña?');
      if (!continuar) return;
    }
    modo = nuevoModo;
    actualizarUiPestanas();
    cargarArchivoActual({ forzar: true });
  }

  for (const btn of botonesTabs) {
    btn.addEventListener('click', () => {
      cambiarModo(btn.dataset.modoEditor);
    });
  }

  selectorUtileriaEl?.addEventListener('change', () => {
    if (modo === 'utileria') {
      cargarArchivoActual({ forzar: true });
    }
  });

  btnGuardarEl?.addEventListener('click', () => {
    guardarActual();
  });

  areaCodigo.addEventListener('input', () => {
    actualizarEstadoSucio(areaCodigo.value !== contenidoGuardado);
    actualizarNumerosLinea();
    actualizarPosicionCursor();
  });

  areaCodigo.addEventListener('scroll', () => {
    if (numerosLineaEl) {
      numerosLineaEl.scrollTop = areaCodigo.scrollTop;
    }
  });

  areaCodigo.addEventListener('click', actualizarPosicionCursor);
  areaCodigo.addEventListener('keyup', actualizarPosicionCursor);
  areaCodigo.addEventListener('select', actualizarPosicionCursor);

  areaCodigo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Tab') {
      evento.preventDefault();
      const ini = areaCodigo.selectionStart;
      const fin = areaCodigo.selectionEnd;
      const valor = areaCodigo.value;
      areaCodigo.value = `${valor.slice(0, ini)}  ${valor.slice(fin)}`;
      areaCodigo.selectionStart = areaCodigo.selectionEnd = ini + 2;
      actualizarEstadoSucio(areaCodigo.value !== contenidoGuardado);
      actualizarNumerosLinea();
      actualizarPosicionCursor();
      return;
    }

    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 's') {
      evento.preventDefault();
      guardarActual();
    }
  });

  window.addEventListener('keydown', (evento) => {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 's') {
      evento.preventDefault();
      guardarActual();
    }
  });

  actualizarNumerosLinea();
  actualizarPosicionCursor();

  return {
    configurarProyecto({ proyecto, utileria = [], beat = null }) {
      idProyecto = proyecto;
      listaUtileria = Array.isArray(utileria) ? utileria : [];
      if (beat) beatActual = beat;
      poblarSelectorUtileria();
      actualizarUiPestanas();
      cargarArchivoActual({ forzar: true });
    },
    actualizarBeat(nuevoBeat) {
      if (!nuevoBeat || nuevoBeat === beatActual) return;
      beatActual = nuevoBeat;
      actualizarUiPestanas();
      if (modo === 'beat' && !sucio) {
        cargarArchivoActual({ forzar: true });
      }
    },
    recargarArchivoActual() {
      return cargarArchivoActual({ forzar: true });
    },
    actualizarUtileria(nuevaUtileria) {
      listaUtileria = Array.isArray(nuevaUtileria) ? nuevaUtileria : [];
      poblarSelectorUtileria();
    },
    estaSucio() {
      return sucio;
    },
  };
}
