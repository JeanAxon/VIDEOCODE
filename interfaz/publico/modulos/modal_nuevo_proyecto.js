// Modal de creación de proyectos nuevos: formulario compacto, identificador
// automático y carga de entornos, voces y músicas desde /api/recursos-globales.

/** Convierte un título legible en un identificador apto para carpetas y rutas. */
function generarIdentificador(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/**
 * Monta el comportamiento del modal "+ Nuevo".
 * El autor del proyecto se notifica mediante alCrearProyecto({ id, titulo, descripcion, abrirIaConIdea }).
 */
export function crearModalNuevoProyecto({
  modal,
  btnAbrir,
  btnCerrar,
  form,
  inputTitulo,
  inputId,
  inputDescripcion,
  inputCantidadBeats,
  selectEntorno,
  selectVoz,
  selectMusica,
  chkAbrirIa,
  btnCrear,
  aviso,
  alCrearProyecto,
} = {}) {
  let idEditadoManualmente = false;
  let cargandoRecursos = null;

  function establecerAviso(texto, tipo = 'info') {
    if (!aviso) return;
    aviso.textContent = texto || '';
    aviso.classList.toggle('error', tipo === 'error');
    aviso.classList.toggle('exito', tipo === 'exito');
  }

  function agregarOpcion(select, valor, etiqueta) {
    if (!select) return;
    const opcion = document.createElement('option');
    opcion.value = valor ?? '';
    opcion.textContent = etiqueta ?? '';
    select.appendChild(opcion);
  }

  function poblarSelect(select, elementos, etiquetaVacia) {
    if (!select) return;
    select.innerHTML = '';
    agregarOpcion(select, '', etiquetaVacia);
    for (const elemento of Array.isArray(elementos) ? elementos : []) {
      if (!elemento || typeof elemento !== 'object') continue;
      agregarOpcion(
        select,
        elemento.rutaRelativa ?? elemento.id ?? '',
        elemento.nombre || elemento.id || 'Sin nombre'
      );
    }
  }

  async function cargarRecursosGlobales() {
    if (cargandoRecursos) return cargandoRecursos;
    cargandoRecursos = (async () => {
      try {
        const resp = await fetch('/api/recursos-globales', { cache: 'no-store' });
        const datos = await resp.json();
        if (!resp.ok || !datos.ok) {
          throw new Error(datos.error || `HTTP ${resp.status}`);
        }

        if (selectEntorno) {
          selectEntorno.innerHTML = '';
          const entornos = Array.isArray(datos.entornos) ? datos.entornos : [];
          for (const entorno of entornos) {
            agregarOpcion(
              selectEntorno,
              entorno.colorFondoHex ?? entorno.id ?? '',
              entorno.nombre || entorno.id || 'Sin nombre'
            );
          }
          if (entornos.length === 0) {
            agregarOpcion(selectEntorno, '', '(Color por defecto)');
          }
        }
        poblarSelect(selectVoz, datos.voces, '(Por defecto / Sin música)');
        poblarSelect(selectMusica, datos.musicas, '(Por defecto / Sin música)');
        return true;
      } catch (err) {
        establecerAviso(`Aviso: no se pudieron cargar los recursos globales (${err.message}).`, 'error');
        return false;
      } finally {
        cargandoRecursos = null;
      }
    })();
    return cargandoRecursos;
  }

  function abrir() {
    if (!modal) return;
    form?.reset();
    idEditadoManualmente = false;
    establecerAviso('');
    modal.classList.remove('oculto');
    void cargarRecursosGlobales();
    inputTitulo?.focus();
  }

  function cerrar() {
    modal?.classList.add('oculto');
  }

  async function crearProyecto(evento) {
    evento.preventDefault();
    const titulo = inputTitulo?.value.trim() || '';
    const id = inputId?.value.trim() || '';

    if (!titulo || !id) {
      establecerAviso('El título y el ID del proyecto son obligatorios.', 'error');
      return;
    }
    if (!/^[a-z0-9_-]+$/.test(id)) {
      establecerAviso('El ID solo admite minúsculas, números, guiones y guiones bajos.', 'error');
      return;
    }

    const cantidadCruda = Number(inputCantidadBeats?.value);
    const cantidadBeats = Math.min(20, Math.max(1, Number.isFinite(cantidadCruda) ? Math.trunc(cantidadCruda) : 4));
    const botonCrear = btnCrear || form?.querySelector('[type="submit"]');
    if (botonCrear) botonCrear.disabled = true;
    establecerAviso('Creando proyecto...');

    try {
      const resp = await fetch('/api/proyectos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          titulo,
          descripcion: inputDescripcion?.value.trim() || '',
          cantidadBeats,
          colorFondo: selectEntorno?.value || '',
          vozReferenciaWav: selectVoz?.value || '',
          musicaArchivo: selectMusica?.value || '',
        }),
      });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) {
        throw new Error(datos.error || `HTTP ${resp.status}`);
      }

      cerrar();
      establecerAviso('');
      await alCrearProyecto?.({
        id: datos.id || id,
        titulo,
        descripcion: inputDescripcion?.value.trim() || '',
        abrirIaConIdea: Boolean(chkAbrirIa?.checked),
      });
    } catch (err) {
      establecerAviso(`Error al crear el proyecto: ${err.message}`, 'error');
    } finally {
      if (botonCrear) botonCrear.disabled = false;
    }
  }

  btnAbrir?.addEventListener('click', abrir);
  btnCerrar?.addEventListener('click', cerrar);
  modal?.addEventListener('click', (evento) => {
    if (evento.target === modal) cerrar();
  });
  inputTitulo?.addEventListener('input', () => {
    if (!idEditadoManualmente && inputId) {
      inputId.value = generarIdentificador(inputTitulo.value);
    }
  });
  inputId?.addEventListener('input', () => {
    idEditadoManualmente = true;
  });
  form?.addEventListener('submit', crearProyecto);

  return { abrir, cerrar };
}
