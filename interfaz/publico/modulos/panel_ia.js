// Panel dinámico de Asistente IA montado dentro de #contenedor-panel-ia.
// Soporta alcance "Solo este beat" y "Todo el proyecto (General)", chips rápidos,
// semáforo de disponibilidad, modal de configuración y acciones inteligentes post-ejecución.

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function claseSemaforo(estado) {
  if (estado === 'disponible') return 'verde';
  if (estado === 'en_pausa_cuota' || estado === 'ocupado') return 'ambar';
  return 'rojo';
}

function simboloSemaforo(estado) {
  if (estado === 'disponible') return '🟢';
  if (estado === 'en_pausa_cuota' || estado === 'ocupado') return '🟡';
  return '🔴';
}

const CHIPS_POR_ALCANCE = {
  beat: [
    {
      id: 'animacion',
      etiqueta: 'Animación 3D',
      tipoTarea: 'editar_beat_3d',
      plantilla: 'Mejora la animación 3D y el encuadre de este beat manteniendo la estética toon determinista.',
    },
    {
      id: 'narracion',
      etiqueta: 'Narración',
      tipoTarea: 'editar_guion',
      plantilla: 'Ajusta el texto hablado de este beat en guion.json para que sea más claro, directo y natural.',
    },
    {
      id: 'sfx',
      etiqueta: 'Sonidos (SFX)',
      tipoTarea: 'editar_guion',
      plantilla: 'Ajusta los efectos SFX (tiempos y volumenDb) de este beat en guion.json para acompañar mejor la acción.',
    },
    {
      id: 'error',
      etiqueta: 'Arreglar error',
      tipoTarea: 'corregir_error_runtime',
      plantilla: 'Corrige el último error de ejecución reportado por el visor en este beat sin alterar el resto del proyecto.',
    },
  ],
  general: [
    {
      id: 'guion_general',
      etiqueta: 'Guion completo',
      tipoTarea: 'editar_guion_general',
      plantilla: 'Revisa el ritmo y claridad del guion completo en guion.json manteniendo el objetivo de 15/15 puertas QA.',
    },
    {
      id: 'visual_general',
      etiqueta: 'Estilo visual general',
      tipoTarea: 'editar_visual_general',
      plantilla: 'Aplica una mejora visual coherente en la utilería compartida o en los beats necesarios sin romper determinismo.',
    },
    {
      id: 'voz_sfx_global',
      etiqueta: 'Voz y SFX globales',
      tipoTarea: 'editar_guion_general',
      plantilla: 'Revisa la configuración de voz, música y densidad global de SFX en guion.json.',
    },
    {
      id: 'corregir_qa',
      etiqueta: 'Corregir fallos QA',
      tipoTarea: 'corregir_qa',
      plantilla: 'Corrige todas las puertas y alertas QA fallidas del proyecto sin romper el determinismo ni alterar los beats que ya aprueban.',
    },
    {
      id: 'generar_guion_beats',
      etiqueta: 'Generar guion + beats',
      tipoTarea: 'generar_guion_y_beats',
      plantilla: 'Genera el guion completo en guion.json y actualiza las escenas 3D de los beats usando primitivas de @libreria/* y SFX apropiados.',
    },
  ],
};

/**
 * Monta el panel dinámico de agentes IA en el contenedor indicado.
 */
export function montarPanelIa(contenedor) {
  if (!contenedor) return null;

  let configAgentes = null;
  let alcance = 'beat'; // 'beat' | 'general'
  let tareaSeleccionada = 'editar_beat_3d';
  let chipActivoId = 'animacion';
  let ejecutando = false;
  let idProyectoHistorial = null;
  let historialIaActual = [];
  contenedor.innerHTML = `
    <!-- Conmutador de alcance destacado -->
    <div class="ia-conmutador-alcance" role="tablist" aria-label="Alcance del asistente IA">
      <button id="ia-alcance-beat" class="ia-btn-alcance activo" type="button" data-alcance="beat">
        Solo este beat (—)
      </button>
      <button id="ia-alcance-general" class="ia-btn-alcance" type="button" data-alcance="general">
        Todo el proyecto (General)
      </button>
    </div>

    <!-- Chips rápidos de intención -->
    <div class="ia-bloque">
      <div class="ia-fila-cabecera">
        <span class="ia-etiqueta">Acción rápida</span>
        <button id="ia-btn-configurar" class="btn btn-mini" type="button">Configurar agentes</button>
      </div>
      <div id="ia-chips-intencion" class="ia-chips-intencion"></div>
    </div>

    <!-- Selector de agente con semáforo -->
    <div class="ia-bloque">
      <div class="ia-fila-cabecera">
        <label class="ia-etiqueta" for="ia-selector-agente">Agente IA</label>
        <span id="ia-semaforo-estado" class="ia-semaforo rojo" title="Estado del agente">—</span>
      </div>
      <select id="ia-selector-agente" class="select-control ia-ancho-total"></select>
      <div class="ia-acciones-fila">
        <button id="ia-btn-verificar" class="btn btn-mini" type="button">Verificar</button>
        <button id="ia-btn-rehabilitar" class="btn btn-mini" type="button">Rehabilitar pausados</button>
      </div>
      <div id="ia-motivo-agente" class="texto-tenue"></div>
    </div>

    <!-- Instrucción y botón principal -->
    <div class="ia-bloque">
      <label class="ia-etiqueta" for="ia-instruccion">Instrucción</label>
      <textarea id="ia-instruccion" class="ia-textarea" rows="4" placeholder="Describe qué quieres cambiar..."></textarea>
      <button id="ia-btn-ejecutar" class="btn btn-primario ia-ancho-total" type="button">
        Ejecutar con agente
      </button>
      <div id="ia-estado-ejecucion" class="texto-tenue"></div>
    </div>

    <!-- Tarjeta post-ejecución -->
    <div id="ia-tarjeta-resultado" class="tarjeta-qa oculto"></div>

    <!-- Opciones de contexto -->
    <div class="ia-bloque ia-checks">
      <label class="check-compacto">
        <input id="ia-chk-api" type="checkbox" />
        <span>Incluir API_MOTOR.md</span>
      </label>
      <label class="check-compacto" id="ia-lbl-preview">
        <input id="ia-chk-preview" type="checkbox" />
        <span>Adjuntar preview del beat</span>
      </label>
      <label class="check-compacto" id="ia-lbl-error">
        <input id="ia-chk-error" type="checkbox" />
        <span>Incluir último error del visor</span>
      </label>
      <label class="check-compacto">
        <input id="ia-chk-respaldo" type="checkbox" checked />
        <span>Auto-respaldo si falla</span>
      </label>
    </div>

    <div class="ia-bloque ia-historial-bloque">
      <div class="ia-fila-cabecera">
        <span class="ia-etiqueta">Historial IA</span>
        <button id="ia-btn-limpiar-historial" class="btn btn-mini" type="button">Limpiar</button>
      </div>
      <div id="ia-lista-historial" class="ia-lista-historial"></div>
    </div>

    <div class="ia-bloque" id="ia-bloque-utileria">
      <label class="ia-etiqueta" for="ia-utileria">Utilería a adjuntar (opcional)</label>
      <select id="ia-utileria" class="select-control ia-ancho-total ia-multi" multiple size="3"></select>
    </div>
  `;

  // Modal de configuración de agentes (adjunto una sola vez a document.body)
  let modalConfig = document.getElementById('modal-config-agentes');
  if (!modalConfig) {
    modalConfig = document.createElement('div');
    modalConfig.id = 'modal-config-agentes';
    modalConfig.className = 'modal-fondo oculto';
    modalConfig.setAttribute('role', 'dialog');
    modalConfig.setAttribute('aria-modal', 'true');
    modalConfig.innerHTML = `
      <div class="modal-ventana modal-ventana-ancha">
        <div class="modal-cabecera">
          <h2>Configurar agentes IA</h2>
          <button id="ia-cerrar-modal-config" class="btn btn-mini" type="button">Cerrar</button>
        </div>
        <div id="ia-cuerpo-modal-config" class="ia-cuerpo-modal"></div>
        <div class="ia-pie-modal">
          <button id="ia-btn-agregar-perfil" class="btn btn-compacto" type="button">+ Agregar perfil</button>
          <span id="ia-aviso-modal-config" class="texto-tenue"></span>
          <button id="ia-btn-guardar-config" class="btn btn-primario" type="button">Guardar configuración</button>
        </div>
      </div>
    `;
    document.body.appendChild(modalConfig);
  }

  const dom = {
    btnAlcanceBeat: contenedor.querySelector('#ia-alcance-beat'),
    btnAlcanceGeneral: contenedor.querySelector('#ia-alcance-general'),
    chipsContenedor: contenedor.querySelector('#ia-chips-intencion'),
    selectorAgente: contenedor.querySelector('#ia-selector-agente'),
    semaforo: contenedor.querySelector('#ia-semaforo-estado'),
    motivoAgente: contenedor.querySelector('#ia-motivo-agente'),
    btnVerificar: contenedor.querySelector('#ia-btn-verificar'),
    btnRehabilitar: contenedor.querySelector('#ia-btn-rehabilitar'),
    btnConfigurar: contenedor.querySelector('#ia-btn-configurar'),
    lblPreview: contenedor.querySelector('#ia-lbl-preview'),
    lblError: contenedor.querySelector('#ia-lbl-error'),
    chkApi: contenedor.querySelector('#ia-chk-api'),
    chkPreview: contenedor.querySelector('#ia-chk-preview'),
    chkError: contenedor.querySelector('#ia-chk-error'),
    chkRespaldo: contenedor.querySelector('#ia-chk-respaldo'),
    selectUtileria: contenedor.querySelector('#ia-utileria'),
    instruccion: contenedor.querySelector('#ia-instruccion'),
    btnEjecutar: contenedor.querySelector('#ia-btn-ejecutar'),
    estadoEjecucion: contenedor.querySelector('#ia-estado-ejecucion'),
    tarjetaResultado: contenedor.querySelector('#ia-tarjeta-resultado'),
    btnLimpiarHistorial: contenedor.querySelector('#ia-btn-limpiar-historial'),
    listaHistorial: contenedor.querySelector('#ia-lista-historial'),

    cerrarModalConfig: modalConfig.querySelector('#ia-cerrar-modal-config'),
    cuerpoModalConfig: modalConfig.querySelector('#ia-cuerpo-modal-config'),
    btnAgregarPerfil: modalConfig.querySelector('#ia-btn-agregar-perfil'),
    avisoModalConfig: modalConfig.querySelector('#ia-aviso-modal-config'),
    btnGuardarConfig: modalConfig.querySelector('#ia-btn-guardar-config'),
  };

  function obtenerAgenteSeleccionado() {
    if (!configAgentes) return null;
    return configAgentes.agentes.find((a) => a.id === dom.selectorAgente.value) || null;
  }

  function elegirPrimerAgenteDisponible(tipoTarea) {
    if (!configAgentes) return null;
    const ruta = configAgentes.enrutamientoPorTarea?.[tipoTarea];
    const orden = [];
    if (ruta?.preferido) orden.push(ruta.preferido);
    if (Array.isArray(ruta?.respaldos)) orden.push(...ruta.respaldos);
    for (const ag of configAgentes.agentes) {
      if (!orden.includes(ag.id)) orden.push(ag.id);
    }

    for (const id of orden) {
      const ag = configAgentes.agentes.find((a) => a.id === id);
      if (ag?.habilitado && ag?.disponibilidad?.estado === 'disponible') {
        return ag.id;
      }
    }
    return orden[0] || configAgentes.agentes[0]?.id || null;
  }

  function actualizarUiAgenteActivo() {
    const ag = obtenerAgenteSeleccionado();
    if (!ag) return;

    const est = ag.disponibilidad?.estado || 'no_encontrado';
    dom.semaforo.className = `ia-semaforo ${claseSemaforo(est)}`;
    dom.semaforo.textContent = est.replace(/_/g, ' ');
    dom.motivoAgente.textContent = ag.disponibilidad?.motivo || '';

    const soportaImg = Boolean(ag.soportaImagenes);
    dom.chkPreview.disabled = !soportaImg;
    if (!soportaImg) dom.chkPreview.checked = false;

    dom.btnEjecutar.textContent =
      ag.adaptador === 'portapapeles' ? 'Generar y copiar prompt' : 'Ejecutar con agente';
  }

  function poblarSelectorAgentes(mantenerSeleccion = true) {
    if (!configAgentes) return;
    const previa = mantenerSeleccion ? dom.selectorAgente.value : null;
    dom.selectorAgente.innerHTML = '';

    for (const ag of configAgentes.agentes) {
      const est = ag.disponibilidad?.estado || 'no_encontrado';
      const etiquetaVl = ag.soportaImagenes ? ' [VL]' : '';
      const opt = document.createElement('option');
      opt.value = ag.id;
      opt.textContent = `${simboloSemaforo(est)} ${ag.nombre || ag.id}${etiquetaVl}`;
      dom.selectorAgente.appendChild(opt);
    }

    const existePrevia = previa && configAgentes.agentes.some((a) => a.id === previa);
    const destino = existePrevia ? previa : elegirPrimerAgenteDisponible(tareaSeleccionada);
    if (destino) dom.selectorAgente.value = destino;
    actualizarUiAgenteActivo();
  }

  function renderizarChips() {
    const lista = CHIPS_POR_ALCANCE[alcance] || [];
    dom.chipsContenedor.innerHTML = lista
      .map(
        (c) =>
          `<button class="ia-chip ${c.id === chipActivoId ? 'activo' : ''}" type="button" data-chip-id="${escaparHtml(c.id)}">${escaparHtml(c.etiqueta)}</button>`
      )
      .join('');
  }

  function establecerAlcance(nuevoAlcance, { limpiarPlantilla = false } = {}) {
    alcance = nuevoAlcance === 'general' ? 'general' : 'beat';
    dom.btnAlcanceBeat.classList.toggle('activo', alcance === 'beat');
    dom.btnAlcanceGeneral.classList.toggle('activo', alcance === 'general');

    // En alcance general ocultar checkboxes exclusivos de beat único
    dom.lblPreview.classList.toggle('oculto', alcance === 'general');
    dom.lblError.classList.toggle('oculto', alcance === 'general');

    const chips = CHIPS_POR_ALCANCE[alcance];
    if (chips.length > 0) {
      chipActivoId = chips[0].id;
      tareaSeleccionada = chips[0].tipoTarea;
      if (limpiarPlantilla) dom.instruccion.value = '';
    }
    renderizarChips();

    const mejor = elegirPrimerAgenteDisponible(tareaSeleccionada);
    if (mejor) dom.selectorAgente.value = mejor;
    actualizarUiAgenteActivo();
  }

  function sincronizarContextoDesdeInterfaz() {
    const puente = puenteInterfaz();
    if (!puente) return;
    const actual = puente.obtenerEstadoActual();
    dom.btnAlcanceBeat.textContent = `Solo este beat (${actual.beatActual || '—'})`;

    const previas = new Set(Array.from(dom.selectUtileria.selectedOptions).map((o) => o.value));
    const lista = actual.utileria || [];
    dom.selectUtileria.innerHTML = '';
    for (const nombre of lista) {
      const opt = document.createElement('option');
      opt.value = nombre;
      opt.textContent = nombre;
      if (previas.has(nombre)) opt.selected = true;
      dom.selectUtileria.appendChild(opt);
    }

    if (actual.ultimoErrorIframe) {
      dom.chkError.checked = true;
    }

    const nuevoProyecto = actual.proyecto || null;
    if (nuevoProyecto && nuevoProyecto !== idProyectoHistorial) {
      idProyectoHistorial = nuevoProyecto;
      cargarHistorialIa();
    }
  }

  function formatearHoraCorta(valor) {
    const fecha = valor instanceof Date ? valor : new Date(valor);
    if (Number.isNaN(fecha.getTime())) return '';
    const hh = String(fecha.getHours()).padStart(2, '0');
    const mm = String(fecha.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function truncarInstruccion(texto, max = 110) {
    const t = String(texto ?? '').trim();
    if (t.length <= max) return t;
    let c = t.slice(0, max);
    const ultimoEspacio = c.lastIndexOf(' ');
    if (ultimoEspacio > Math.floor(max * 0.7)) c = c.slice(0, ultimoEspacio);
    return `${c.trimEnd()}…`;
  }

  function puenteInterfaz() {
    return window.VIDEOCODE_INTERFAZ || window.INTERFAZ_VIDEOCODE || null;
  }

  async function cargarHistorialIa() {
    const puente = puenteInterfaz();
    const actual = puente?.obtenerEstadoActual?.();
    const idProyecto = actual?.proyecto;
    if (!idProyecto) {
      if (dom.listaHistorial) dom.listaHistorial.innerHTML = '';
      historialIaActual = [];
      return;
    }
    try {
      const resp = await fetch(`/api/proyectos/${encodeURIComponent(idProyecto)}/historial-ia`, { cache: 'no-store' });
      const datos = await resp.json();
      if (!resp.ok || datos.ok === false) throw new Error(datos.error || `HTTP ${resp.status}`);
      historialIaActual = Array.isArray(datos.historial) ? datos.historial : [];
      renderizarHistorialIa(historialIaActual);
    } catch (err) {
      if (dom.listaHistorial) {
        dom.listaHistorial.innerHTML = `<p class="texto-tenue">Error al cargar historial: ${escaparHtml(err.message)}</p>`;
      }
    }
  }

  function renderizarHistorialIa(entradas) {
    if (!dom.listaHistorial) return;
    const lista = Array.isArray(entradas) ? entradas : [];
    if (lista.length === 0) {
      dom.listaHistorial.innerHTML = '<p class="texto-tenue">Sin ejecuciones IA registradas.</p>';
      return;
    }
    dom.listaHistorial.innerHTML = lista
      .map((e, idx) => {
        const ok = Boolean(e.ok);
        const estadoTxt = ok ? '✓' : '✗';
        const hora = formatearHoraCorta(e.fecha);
        const alcanceTxt =
          e.alcance === 'general' ? 'General' : (e.idBeat || e.alcance || '—');
        const agente = e.agente || '—';
        const instruccion = truncarInstruccion(e.instruccion || '');
        const archivos = Array.isArray(e.archivosModificados) ? e.archivosModificados : [];
        const badges =
          archivos.length > 0
            ? `<div class="ia-historial-archivos">${archivos
                .map((a) => `<span class="ia-chip-archivo">${escaparHtml(a)}</span>`)
                .join('')}</div>`
            : '';
        const btnDeshacer =
          e.snapshotPrevio
            ? `<button type="button" class="btn btn-mini btn-peligro" data-restaurar-snapshot-ia="${escaparHtml(e.snapshotPrevio)}" data-historial-idx="${idx}">Deshacer</button>`
            : '';
        return `
          <article class="ia-historial-item">
            <div class="ia-historial-meta">
              <span class="ia-historial-estado ${ok ? 'ok' : 'fallo'}">${estadoTxt}</span>
              <span>${escaparHtml(hora)}</span>
              <span>${escaparHtml(alcanceTxt)}</span>
              <span>${escaparHtml(agente)}</span>
            </div>
            <div class="ia-historial-instruccion" title="${escaparHtml(e.instruccion || '')}">${escaparHtml(instruccion)}</div>
            ${badges}
            <div class="ia-acciones-fila" style="margin-top: 6px;">
              <button type="button" class="btn btn-mini" data-reutilizar-historial="${idx}">Reutilizar</button>
              ${btnDeshacer}
            </div>
          </article>
        `;
      })
      .join('');
  }

  async function restaurarSnapshotHistorial(snapshot) {
    const puente = puenteInterfaz();
    const actual = puente?.obtenerEstadoActual?.();
    if (!actual?.proyecto || !snapshot) return;
    const confirmado = window.confirm(`¿Restaurar snapshot "${snapshot}" para deshacer los cambios de la IA?`);
    if (!confirmado) return;
    try {
      const resp = await fetch(
        `/api/proyectos/${encodeURIComponent(actual.proyecto)}/snapshots/restaurar`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ snapshot, crearRespaldoPrevio: true }),
        }
      );
      const d = await resp.json();
      if (!resp.ok || d.ok === false) throw new Error(d.error || `HTTP ${resp.status}`);
      dom.estadoEjecucion.textContent = `Snapshot "${snapshot}" restaurado.`;
      await puente?.refrescarProyecto?.();
      await puente?.recargarEscena?.();
      await cargarHistorialIa();
    } catch (err) {
      dom.estadoEjecucion.textContent = `Error al restaurar: ${err.message}`;
    }
  }

  function reutilizarEntradaHistorial(idx) {
    const entrada = historialIaActual?.[idx];
    if (!entrada) return;
    const alcanceNuevo = entrada.alcance === 'general' ? 'general' : 'beat';
    establecerAlcance(alcanceNuevo, { limpiarPlantilla: true });
    const chips = CHIPS_POR_ALCANCE[alcanceNuevo] || [];
    const chip = chips.find((c) => c.tipoTarea === entrada.tipoTarea);
    if (chip) {
      chipActivoId = chip.id;
      tareaSeleccionada = chip.tipoTarea;
    } else {
      tareaSeleccionada = entrada.tipoTarea || tareaSeleccionada;
    }
    renderizarChips();
    const mejor = elegirPrimerAgenteDisponible(tareaSeleccionada);
    if (mejor) dom.selectorAgente.value = mejor;
    actualizarUiAgenteActivo();
    dom.instruccion.value = entrada.instruccion || '';
    dom.instruccion.focus();
  }

  function renderizarTarjetaResultado(resultado) {
    if (!resultado) {
      dom.tarjetaResultado.classList.add('oculto');
      return;
    }

    const mods = Array.isArray(resultado.archivosModificados) ? resultado.archivosModificados : [];
    const listaMods =
      mods.length > 0
        ? mods.map((m) => `<span class="chip-sfx">${escaparHtml(m)}</span>`).join('')
        : '<span class="texto-tenue">Ningún archivo modificado</span>';

    const btnAudio = resultado.cambioGuion
      ? `<button id="ia-btn-regenerar-audio" class="btn btn-primario btn-mini" type="button">Regenerar audio ahora</button>`
      : '';

    const btnRecargar =
      resultado.cambioVisual || resultado.modo === 'sse'
        ? `<button id="ia-btn-recargar-beat" class="btn btn-mini" type="button">Recargar</button>`
        : '';

    // Botón original existente (restaurar snapshot por nombre).
    const btnDeshacerClasico = resultado.snapshotPrevio
      ? `<button id="ia-btn-deshacer" class="btn btn-peligro btn-mini" type="button">Deshacer (restaurar snapshot)</button>`
      : '';

    // Nuevo botón de Subtarea 4B: Deshacer (Snapshot) vía /snapshots/restaurar.
    const btnDeshacerSnapshot = resultado.snapshotPrevio
      ? `<button type="button" class="btn btn-mini btn-peligro" data-restaurar-snapshot-ia="${escaparHtml(resultado.snapshotPrevio)}">Deshacer (Snapshot)</button>`
      : '';

    dom.tarjetaResultado.className = `tarjeta-qa ${resultado.ok === false ? 'fallo' : 'aprobado'}`;
    dom.tarjetaResultado.innerHTML = `
      <div class="tarjeta-qa-cabecera">
        <span>Resultado IA · ${escaparHtml(resultado.agenteUsado || '—')}</span>
        <span class="dato-tenue">${escaparHtml(resultado.alcance || resultado.modo || '')}</span>
      </div>
      <div class="lista-sfx">${listaMods}</div>
      <div class="ia-acciones-fila" style="margin-top: 8px;">
        ${btnAudio}
        ${btnRecargar}
        ${btnDeshacerClasico}
        ${btnDeshacerSnapshot}
      </div>
    `;

    dom.tarjetaResultado.querySelector('#ia-btn-regenerar-audio')?.addEventListener('click', () => {
      window.INTERFAZ_VIDEOCODE?.lanzarGenerarAudio?.(false);
    });

    dom.tarjetaResultado.querySelector('#ia-btn-recargar-beat')?.addEventListener('click', () => {
      const forzarEscena = Boolean(resultado.cambioUtileria);
      window.INTERFAZ_VIDEOCODE?.recargarBeatActivo(forzarEscena);
    });

    // Comportamiento original intacto: Deshacer (restaurar snapshot) por nombre.
    dom.tarjetaResultado.querySelector('#ia-btn-deshacer')?.addEventListener('click', async () => {
      const actual = window.INTERFAZ_VIDEOCODE?.obtenerEstadoActual();
      if (!actual?.proyecto || !resultado.snapshotPrevio) return;
      const confirmado = window.confirm(
        `¿Restaurar snapshot "${resultado.snapshotPrevio}" para deshacer los cambios de la IA?`
      );
      if (!confirmado) return;
      try {
        const resp = await fetch(
          `/api/proyectos/${encodeURIComponent(actual.proyecto)}/snapshots/${encodeURIComponent(resultado.snapshotPrevio)}/restaurar`,
          { method: 'POST' }
        );
        const d = await resp.json();
        if (!resp.ok) throw new Error(d.error || `HTTP ${resp.status}`);
        dom.estadoEjecucion.textContent = `Snapshot "${resultado.snapshotPrevio}" restaurado.`;
        await window.INTERFAZ_VIDEOCODE?.refrescarEstadoProyecto();
        await window.INTERFAZ_VIDEOCODE?.recargarBeatActivo(true);
      } catch (err) {
        dom.estadoEjecucion.textContent = `Error al restaurar: ${err.message}`;
      }
    });

    const btnRestaurarTarjeta = dom.tarjetaResultado.querySelector('[data-restaurar-snapshot-ia]');
    btnRestaurarTarjeta?.addEventListener('click', async () => {
      const snapshot = btnRestaurarTarjeta.getAttribute('data-restaurar-snapshot-ia');
      const puente = window.VIDEOCODE_INTERFAZ || window.INTERFAZ_VIDEOCODE;
      const actual = puente?.obtenerEstadoActual?.();
      if (!actual?.proyecto || !snapshot) return;
      const confirmado = window.confirm(
        `¿Restaurar snapshot "${snapshot}" para deshacer los cambios de la IA?`
      );
      if (!confirmado) return;
      try {
        const resp = await fetch(
          `/api/proyectos/${encodeURIComponent(actual.proyecto)}/snapshots/restaurar`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ snapshot, crearRespaldoPrevio: true }),
          }
        );
        const d = await resp.json();
        if (!resp.ok || d.ok === false) throw new Error(d.error || `HTTP ${resp.status}`);
        dom.estadoEjecucion.textContent = `Snapshot "${snapshot}" restaurado.`;
        await puente?.refrescarProyecto?.();
        await puente?.recargarEscena?.();
        await cargarHistorialIa();
      } catch (err) {
        dom.estadoEjecucion.textContent = `Error al restaurar: ${err.message}`;
      }
    });
  }

  async function cargarAgentes(mantenerSeleccion = true) {
    const resp = await fetch('/api/agentes', { cache: 'no-store' });
    configAgentes = await resp.json();
    poblarSelectorAgentes(mantenerSeleccion);
  }

  async function verificarDisponibilidad(limpiarPausas = false) {
    dom.estadoEjecucion.textContent = limpiarPausas
      ? 'Rehabilitando pausados y verificando...'
      : 'Verificando disponibilidad...';
    try {
      const resp = await fetch('/api/agentes/verificar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limpiarPausas }),
      });
      configAgentes = await resp.json();
      poblarSelectorAgentes(false);
      dom.estadoEjecucion.textContent = 'Disponibilidad actualizada.';
    } catch (err) {
      dom.estadoEjecucion.textContent = `Error al verificar: ${err.message}`;
    }
  }

  function conectarSeguimientoSSE(datosInicio) {
    const puente = window.INTERFAZ_VIDEOCODE;
    if (!puente) return;

    puente.conectarTareaSSE(
      datosInicio.idTarea,
      `IA · ${datosInicio.agenteUsado}`,
      async (eventoFin) => {
        const meta = eventoFin.metadatos || {};
        await cargarAgentes(true);

        if (meta.respaldoAutomatico) {
          const respAuto = meta.respaldoAutomatico;
          if (respAuto.modo === 'sse' && respAuto.idTarea) {
            dom.estadoEjecucion.textContent = `Respaldo automático activado: ${respAuto.agenteUsado}...`;
            conectarSeguimientoSSE(respAuto);
            return;
          }
          if (respAuto.modo === 'portapapeles' && respAuto.contenidoPrompt) {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(respAuto.contenidoPrompt).catch(() => {});
            }
            dom.estadoEjecucion.textContent = `Respaldo a portapapeles listo (${respAuto.rutaPrompt}).`;
            renderizarTarjetaResultado({
              ok: true,
              modo: 'portapapeles',
              alcance: respAuto.alcance || alcance,
              agenteUsado: respAuto.agenteUsado,
              archivosModificados: [],
              cambioGuion: false,
              cambioVisual: false,
              cambioUtileria: false,
              snapshotPrevio: meta.snapshotPrevio || null,
            });
            cargarHistorialIa();
            ejecutando = false;
            dom.btnEjecutar.disabled = false;
            return;
          }
        }

        ejecutando = false;
        dom.btnEjecutar.disabled = false;

        const resultadoFinal = {
          ok: eventoFin.codigoSalida === 0,
          modo: 'sse',
          alcance: meta.alcance || datosInicio.alcance || alcance,
          agenteUsado: meta.agenteUsado || datosInicio.agenteUsado,
          archivosModificados: meta.archivosModificados || [],
          cambioGuion: Boolean(meta.cambioGuion),
          cambioVisual: Boolean(meta.cambioVisual),
          cambioUtileria: Boolean(meta.cambioUtileria),
          snapshotPrevio: meta.snapshotPrevio || datosInicio.snapshotPrevio || null,
        };
        renderizarTarjetaResultado(resultadoFinal);
        cargarHistorialIa();

        if (eventoFin.codigoSalida === 0) {
          dom.estadoEjecucion.textContent = `Completado con ${resultadoFinal.agenteUsado}.`;
          await puente.refrescarEstadoProyecto();
          if (resultadoFinal.cambioVisual) {
            await puente.recargarBeatActivo(resultadoFinal.cambioUtileria);
          }
        } else {
          dom.estadoEjecucion.textContent = `Agente finalizó con código ${eventoFin.codigoSalida}.`;
        }
      }
    );
  }

  async function ejecutar() {
    if (ejecutando) return;
    const puente = window.INTERFAZ_VIDEOCODE;
    const actual = puente?.obtenerEstadoActual();
    if (!actual?.proyecto) {
      dom.estadoEjecucion.textContent = 'Selecciona un proyecto primero.';
      return;
    }
    if (alcance === 'beat' && !actual.beatActual) {
      dom.estadoEjecucion.textContent = 'Selecciona un beat activo primero.';
      return;
    }

    const archivosUtileria = Array.from(dom.selectUtileria.selectedOptions).map((o) => o.value);
    const carga = {
      alcance,
      idBeat: alcance === 'beat' ? actual.beatActual : null,
      tipoTarea: tareaSeleccionada,
      idAgente: dom.selectorAgente.value,
      instruccion: dom.instruccion.value.trim(),
      incluirApi: Boolean(dom.chkApi.checked),
      adjuntarPreview:
        alcance === 'beat' && Boolean(dom.chkPreview.checked && !dom.chkPreview.disabled),
      archivosUtileria,
      ultimoErrorIframe:
        alcance === 'beat' && dom.chkError.checked ? actual.ultimoErrorIframe : null,
      autoRespaldo: Boolean(dom.chkRespaldo.checked),
    };

    ejecutando = true;
    dom.btnEjecutar.disabled = true;
    dom.estadoEjecucion.textContent =
      alcance === 'general'
        ? 'Preparando contexto global del proyecto...'
        : `Preparando contexto acotado de ${actual.beatActual}...`;

    try {
      const url = `/api/proyectos/${encodeURIComponent(actual.proyecto)}/ejecutar-ia`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(carga),
      });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) {
        throw new Error(datos.error || `HTTP ${resp.status}`);
      }

      if (datos.modo === 'portapapeles') {
        if (navigator.clipboard?.writeText && datos.contenidoPrompt) {
          await navigator.clipboard.writeText(datos.contenidoPrompt).catch(() => {});
        }
        dom.estadoEjecucion.textContent = `Prompt copiado y guardado en ${datos.rutaPrompt}.`;
        renderizarTarjetaResultado({
          ok: true,
          modo: 'portapapeles',
          alcance: datos.alcance || alcance,
          agenteUsado: datos.agenteUsado || 'modo_portapapeles',
          archivosModificados: [],
          cambioGuion: false,
          cambioVisual: false,
          cambioUtileria: false,
          snapshotPrevio: null,
        });
        cargarHistorialIa();
        ejecutando = false;
        dom.btnEjecutar.disabled = false;
        return;
      }

      dom.estadoEjecucion.textContent = `Ejecutando con ${datos.agenteUsado}...`;
      conectarSeguimientoSSE(datos);
    } catch (err) {
      dom.estadoEjecucion.textContent = `Error: ${err.message}`;
      ejecutando = false;
      dom.btnEjecutar.disabled = false;
      cargarHistorialIa();
    }
  }

  // =========================================================================
  // Modal Configurar agentes
  // =========================================================================

  let borradorConfig = null;

  function renderizarModalConfig() {
    if (!borradorConfig) return;
    const idsAgentes = borradorConfig.agentes.map((a) => a.id);

    const filasEnrutamiento = Object.entries(borradorConfig.enrutamientoPorTarea || {})
      .map(([clave, info]) => {
        const opciones = idsAgentes
          .map(
            (id) =>
              `<option value="${escaparHtml(id)}" ${info.preferido === id ? 'selected' : ''}>${escaparHtml(id)}</option>`
          )
          .join('');
        return `
          <div class="ia-cfg-enrutamiento-fila">
            <span>${escaparHtml(info.etiqueta || clave)}</span>
            <select class="select-control" data-cfg-pref="${escaparHtml(clave)}">${opciones}</select>
          </div>
        `;
      })
      .join('');

    const tarjetasAgentes = borradorConfig.agentes
      .map((ag, idx) => {
        const camposExtra =
          ag.adaptador === 'cli'
            ? `
              <input class="input-control" data-ag-idx="${idx}" data-campo="comando" value="${escaparHtml(ag.comando || '')}" placeholder="comando (ej. opencode)" />
              <input class="input-control" data-ag-idx="${idx}" data-campo="modelo" value="${escaparHtml(ag.modelo || '')}" placeholder="modelo" />
              <textarea class="ia-textarea ia-textarea-chica" data-ag-idx="${idx}" data-campo="argumentos" rows="2" placeholder="argumentos en JSON">${escaparHtml(JSON.stringify(ag.argumentos || []))}</textarea>
            `
            : ag.adaptador === 'api_openai'
              ? `
                <input class="input-control" data-ag-idx="${idx}" data-campo="urlBase" value="${escaparHtml(ag.urlBase || '')}" placeholder="URL base (ej. http://127.0.0.1:11434/v1)" />
                <input class="input-control" data-ag-idx="${idx}" data-campo="modelo" value="${escaparHtml(ag.modelo || '')}" placeholder="modelo" />
                <input class="input-control" data-ag-idx="${idx}" data-campo="claveEnv" value="${escaparHtml(ag.claveEnv || 'OPENAI_API_KEY')}" placeholder="variable env API key" />
              `
              : '<span class="texto-tenue">Adaptador portapapeles (sin configuración extra)</span>';

        return `
          <div class="ia-cfg-tarjeta">
            <div class="ia-cfg-cabecera">
              <strong>${escaparHtml(ag.id)}</strong>
              <span class="dato-tenue">${escaparHtml(ag.adaptador)}</span>
              <label class="check-compacto">
                <input type="checkbox" data-ag-idx="${idx}" data-campo="habilitado" ${ag.habilitado ? 'checked' : ''} />
                <span>Habilitado</span>
              </label>
              <label class="check-compacto">
                <input type="checkbox" data-ag-idx="${idx}" data-campo="soportaImagenes" ${ag.soportaImagenes ? 'checked' : ''} />
                <span>Imágenes (VL)</span>
              </label>
            </div>
            <div class="ia-cfg-campos">
              <input class="input-control" data-ag-idx="${idx}" data-campo="nombre" value="${escaparHtml(ag.nombre || '')}" placeholder="Nombre visible" />
              ${camposExtra}
            </div>
          </div>
        `;
      })
      .join('');

    dom.cuerpoModalConfig.innerHTML = `
      <div class="ia-cfg-seccion">
        <div class="ia-etiqueta">Agente preferido por tarea</div>
        ${filasEnrutamiento}
      </div>
      <div class="ia-cfg-seccion">
        <div class="ia-etiqueta">Perfiles de agentes</div>
        ${tarjetasAgentes}
      </div>
    `;
  }

  function leerBorradorDesdeModal() {
    for (const sel of dom.cuerpoModalConfig.querySelectorAll('[data-cfg-pref]')) {
      const clave = sel.dataset.cfgPref;
      if (borradorConfig.enrutamientoPorTarea[clave]) {
        borradorConfig.enrutamientoPorTarea[clave].preferido = sel.value;
      }
    }

    for (const el of dom.cuerpoModalConfig.querySelectorAll('[data-ag-idx]')) {
      const idx = Number(el.dataset.agIdx);
      const campo = el.dataset.campo;
      const ag = borradorConfig.agentes[idx];
      if (!ag) continue;

      if (el.type === 'checkbox') {
        ag[campo] = el.checked;
      } else if (campo === 'argumentos') {
        ag.argumentos = JSON.parse(el.value || '[]');
      } else {
        ag[campo] = el.value.trim();
      }
    }
  }

  function abrirModalConfig() {
    if (!configAgentes) return;
    borradorConfig = JSON.parse(
      JSON.stringify({
        version: configAgentes.version || 1,
        enrutamientoPorTarea: configAgentes.enrutamientoPorTarea,
        agentes: configAgentes.agentes.map(({ disponibilidad, ...resto }) => resto),
      })
    );
    dom.avisoModalConfig.textContent = '';
    renderizarModalConfig();
    modalConfig.classList.remove('oculto');
  }

  function cerrarModalConfig() {
    modalConfig.classList.add('oculto');
  }

  // Eventos del panel
  dom.btnAlcanceBeat.addEventListener('click', () => establecerAlcance('beat'));
  dom.btnAlcanceGeneral.addEventListener('click', () => establecerAlcance('general'));

  dom.chipsContenedor.addEventListener('click', (evento) => {
    const btn = evento.target.closest('[data-chip-id]');
    if (!btn) return;
    const chip = (CHIPS_POR_ALCANCE[alcance] || []).find((c) => c.id === btn.dataset.chipId);
    if (!chip) return;

    chipActivoId = chip.id;
    tareaSeleccionada = chip.tipoTarea;
    renderizarChips();

    const mejor = elegirPrimerAgenteDisponible(tareaSeleccionada);
    if (mejor) dom.selectorAgente.value = mejor;
    actualizarUiAgenteActivo();

    if (!dom.instruccion.value.trim()) {
      dom.instruccion.value = chip.plantilla;
    }
    dom.instruccion.focus();
  });

  dom.selectorAgente.addEventListener('change', actualizarUiAgenteActivo);
  dom.btnVerificar.addEventListener('click', () => verificarDisponibilidad(false));
  dom.btnRehabilitar.addEventListener('click', () => verificarDisponibilidad(true));
  dom.btnEjecutar.addEventListener('click', ejecutar);

  dom.btnLimpiarHistorial?.addEventListener('click', async () => {
    const puente = puenteInterfaz();
    const actual = puente?.obtenerEstadoActual?.();
    if (!actual?.proyecto) return;
    try {
      const resp = await fetch(`/api/proyectos/${encodeURIComponent(actual.proyecto)}/historial-ia`, { method: 'DELETE' });
      const d = await resp.json().catch(() => ({}));
      if (!resp.ok || d.ok === false) throw new Error(d.error || `HTTP ${resp.status}`);
      historialIaActual = [];
      if (dom.listaHistorial) dom.listaHistorial.innerHTML = '';
    } catch (err) {
      dom.estadoEjecucion.textContent = `Error al limpiar historial: ${err.message}`;
    }
  });

  dom.listaHistorial?.addEventListener('click', (evento) => {
    const btnReutilizar = evento.target.closest('[data-reutilizar-historial]');
    if (btnReutilizar) {
      reutilizarEntradaHistorial(Number(btnReutilizar.dataset.reutilizarHistorial));
      return;
    }
    const btnDeshacer = evento.target.closest('[data-restaurar-snapshot-ia]');
    if (btnDeshacer) {
      restaurarSnapshotHistorial(btnDeshacer.getAttribute('data-restaurar-snapshot-ia'));
    }
  });
  dom.btnConfigurar.addEventListener('click', abrirModalConfig);
  dom.cerrarModalConfig.addEventListener('click', cerrarModalConfig);
  modalConfig.addEventListener('click', (e) => {
    if (e.target === modalConfig) cerrarModalConfig();
  });

  dom.btnAgregarPerfil.addEventListener('click', () => {
    try {
      leerBorradorDesdeModal();
    } catch {
      // Ignorar errores de parseo antes de añadir perfil.
    }
    const idNuevo = `agente_${borradorConfig.agentes.length + 1}`;
    borradorConfig.agentes.push({
      id: idNuevo,
      nombre: `Nuevo agente (${idNuevo})`,
      adaptador: 'cli',
      comando: 'opencode',
      modelo: '',
      argumentos: [
        'run',
        '--auto',
        '--archived',
        '--file',
        '{archivo_prompt}',
        'Lee y aplica exactamente las instrucciones del archivo adjunto dentro del proyecto {id_proyecto}.',
      ],
      soportaImagenes: false,
      habilitado: false,
    });
    renderizarModalConfig();
  });

  dom.btnGuardarConfig.addEventListener('click', async () => {
    try {
      leerBorradorDesdeModal();
      dom.avisoModalConfig.textContent = 'Guardando y verificando...';
      const resp = await fetch('/api/agentes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(borradorConfig),
      });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) throw new Error(datos.error || `HTTP ${resp.status}`);
      configAgentes = datos;
      poblarSelectorAgentes(false);
      dom.avisoModalConfig.textContent = 'Configuración guardada.';
      setTimeout(cerrarModalConfig, 400);
    } catch (err) {
      dom.avisoModalConfig.textContent = `Error: ${err.message}`;
    }
  });

  // Inicialización
  renderizarChips();
  cargarAgentes(false).catch((err) => {
    dom.estadoEjecucion.textContent = `Error cargando agentes: ${err.message}`;
  });
  sincronizarContextoDesdeInterfaz();

  return {
    sincronizarContexto: sincronizarContextoDesdeInterfaz,
    recargarAgentes: () => cargarAgentes(true),
    enfocarParaCambioVisual(idBeat, instruccionOpcional) {
      establecerAlcance('beat');
      chipActivoId = 'animacion';
      tareaSeleccionada = 'editar_beat_3d';
      renderizarChips();
      const mejor = elegirPrimerAgenteDisponible(tareaSeleccionada);
      if (mejor) dom.selectorAgente.value = mejor;
      actualizarUiAgenteActivo();
      const instruccion = String(instruccionOpcional ?? '').trim();
      if (instruccion) {
        dom.instruccion.value = instruccion;
      } else if (!dom.instruccion.value.trim()) {
        dom.instruccion.value = `En ${idBeat || 'este beat'}, cambia la animación 3D para: `;
      }
      dom.instruccion.focus();
      dom.instruccion.setSelectionRange(
        dom.instruccion.value.length,
        dom.instruccion.value.length
      );
    },
    enfocarParaIdeaGeneral(textoIdea) {
      establecerAlcance('general');
      const idea = String(textoIdea ?? '').trim();
      if (idea) {
        dom.instruccion.value = idea;
      }
      dom.instruccion.focus();
      dom.instruccion.setSelectionRange(
        dom.instruccion.value.length,
        dom.instruccion.value.length
      );
    },
    enfocarParaCorregirQa(resumenFallos) {
      establecerAlcance('general');
      chipActivoId = 'corregir_qa';
      tareaSeleccionada = 'corregir_qa';
      renderizarChips();
      const mejor = elegirPrimerAgenteDisponible(tareaSeleccionada);
      if (mejor) dom.selectorAgente.value = mejor;
      actualizarUiAgenteActivo();
      const resumen = String(resumenFallos ?? '').trim();
      dom.instruccion.value = resumen
        ? `Corrige las puertas y alertas QA fallidas del proyecto sin romper el determinismo:\n${resumen}`
        : 'Corrige todas las puertas y alertas QA fallidas del proyecto sin romper el determinismo ni alterar los beats que ya aprueban.';
      dom.instruccion.focus();
      dom.instruccion.setSelectionRange(
        dom.instruccion.value.length,
        dom.instruccion.value.length
      );
    },
  };
}
