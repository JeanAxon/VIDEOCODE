// Visor integrado de entregables del proyecto: hoja de contactos, video final y mezcla de audio.
// Consulta /api/proyectos/:id/entregables y se actualiza en caliente cuando el orquestador lo pide.

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatearBytes(bytes) {
  const valor = Number(bytes) || 0;
  if (valor < 1024) return `${valor} B`;
  if (valor < 1024 * 1024) return `${(valor / 1024).toFixed(1)} KB`;
  return `${(valor / (1024 * 1024)).toFixed(2)} MB`;
}

function formatearFecha(iso) {
  if (!iso) return '—';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleString('es-ES');
}

/** Añade un cache-buster para que el navegador no muestre una imagen/video viejo. */
function conCacheBuster(url) {
  if (!url) return '';
  const separador = url.includes('?') ? '&' : '?';
  return `${url}${separador}t=${Date.now()}`;
}

/**
 * Crea el controlador del modal de entregables.
 */
export function crearVisorEntregables({
  modal,
  cuerpo,
  btnAbrir,
  btnCerrar,
  etiquetaProyecto,
  indicador,
}) {
  let idProyecto = null;
  let datos = null;
  let pestana = 'preview';
  let zoomAmpliado = false;
  let idBeatPreview = null;
  let idBeatVideo = null;
  let abierto = false;
  let contadorRefrescos = 0;

  function indicarDisponibilidad(activo) {
    indicador?.classList.toggle('oculto', !activo);
  }

  function actualizarIndicadorDesdeDatos(fuente) {
    const preview =
      Boolean(fuente?.preview?.disponible) || (fuente?.previewsBeats || []).length > 0;
    const video = Boolean(fuente?.video?.disponible) || (fuente?.videosBeats || []).length > 0;
    indicarDisponibilidad(preview || video);
  }

  function metaArchivo(archivo) {
    if (!archivo) return '';
    const tamano = formatearBytes(archivo.tamanoBytes);
    const mb = ((Number(archivo.tamanoBytes) || 0) / (1024 * 1024)).toFixed(2);
    return `<span class="entregables-meta">Tamaño: ${escaparHtml(tamano)} (${mb} MB) · Generado: ${escaparHtml(formatearFecha(archivo.actualizadoEn))}</span>`;
  }

  function renderizarMensaje(texto) {
    if (cuerpo) cuerpo.innerHTML = `<p class="texto-tenue">${escaparHtml(texto)}</p>`;
  }

  function renderizarPreview() {
    const beats = Array.isArray(datos.previewsBeats) ? datos.previewsBeats : [];
    const beatElegido = idBeatPreview ? beats.find((b) => b.idBeat === idBeatPreview) : null;
    const principal = beatElegido || datos.preview;
    const partes = [];

    if (principal?.url) {
      partes.push(`
        <div class="entregables-barra">
          <div class="entregables-titulo-archivo">
            <strong>${escaparHtml(beatElegido ? `${beatElegido.idBeat} · ${beatElegido.nombre}` : 'preview.png')}</strong>
            ${metaArchivo(principal)}
          </div>
          <div class="entregables-acciones">
            <button class="btn btn-compacto" type="button" data-accion="zoom">
              ${zoomAmpliado ? 'Ajustar a ventana' : 'Ver al 100%'}
            </button>
            <a class="btn btn-compacto" href="${escaparHtml(principal.url)}" target="_blank" rel="noopener">
              Abrir en pestaña nueva
            </a>
          </div>
        </div>
        <div class="entregables-imagen ${zoomAmpliado ? 'zoom-100' : 'zoom-ajustar'}">
          <img src="${escaparHtml(conCacheBuster(principal.url))}" alt="Hoja de contactos del proyecto" />
        </div>
      `);
    } else {
      partes.push('<p class="texto-tenue">Todavía no hay hoja de contactos. Ejecuta «Preview» para generarla.</p>');
    }

    if (beats.length > 0) {
      partes.push(
        '<div class="entregables-subtitulo">Previews por beat</div>',
        '<div class="entregables-mini-lista">',
        `<button class="entregables-mini ${idBeatPreview ? '' : 'activa'}" type="button" data-preview-beat="">General</button>`,
        ...beats.map(
          (beat) => `
            <button class="entregables-mini ${idBeatPreview === beat.idBeat ? 'activa' : ''}" type="button" data-preview-beat="${escaparHtml(beat.idBeat)}">
              <img src="${escaparHtml(conCacheBuster(beat.url))}" alt="" loading="lazy" />
              <span>${escaparHtml(beat.idBeat)}</span>
            </button>
          `
        ),
        '</div>'
      );
    }

    if (cuerpo) cuerpo.innerHTML = partes.join('');
  }

  function renderizarVideo() {
    const beats = Array.isArray(datos.videosBeats) ? datos.videosBeats : [];
    const beatElegido = idBeatVideo ? beats.find((v) => v.idBeat === idBeatVideo) : null;
    const principal = beatElegido || (datos.video?.url ? datos.video : beats[0]);
    const partes = [];

    if (principal?.url) {
      partes.push(`
        <div class="entregables-barra">
          <div class="entregables-titulo-archivo">
            <strong>${escaparHtml(principal.nombre || 'video.mp4')}</strong>
            ${metaArchivo(principal)}
          </div>
          <a class="btn btn-compacto" href="${escaparHtml(principal.url)}" download="${escaparHtml(principal.nombre || 'video.mp4')}">
            Descargar
          </a>
        </div>
        <video class="entregables-reproductor" controls preload="metadata" src="${escaparHtml(conCacheBuster(principal.url))}">
          Tu navegador no soporta reproducción de video.
        </video>
      `);
      if (beats.length > 0) {
        partes.push(`
          <label class="entregables-selector">
            <span>Video por beat</span>
            <select class="select-control" data-selector-video-beat>
              <option value="">Video final</option>
              ${beats
                .map(
                  (beat) => `<option value="${escaparHtml(beat.idBeat)}" ${idBeatVideo === beat.idBeat ? 'selected' : ''}>${escaparHtml(beat.idBeat)} · ${escaparHtml(beat.nombre)}</option>`
                )
                .join('')}
            </select>
          </label>
        `);
      }
    } else {
      partes.push('<p class="texto-tenue">Todavía no hay video. Ejecuta «Render Final» para generarlo.</p>');
    }

    if (cuerpo) cuerpo.innerHTML = partes.join('');
  }

  function renderizarAudio() {
    const audio = datos.audio;
    if (!audio?.url) {
      renderizarMensaje('Todavía no hay mezcla.wav. Ejecuta «Generar Audio» para crearla.');
      return;
    }
    if (cuerpo) {
      cuerpo.innerHTML = `
        <div class="entregables-barra">
          <div class="entregables-titulo-archivo">
            <strong>mezcla.wav</strong>
            ${metaArchivo(audio)}
          </div>
          <a class="btn btn-compacto" href="${escaparHtml(audio.url)}" download="mezcla.wav">Descargar</a>
        </div>
        <audio class="entregables-reproductor-audio" controls preload="metadata" src="${escaparHtml(conCacheBuster(audio.url))}">
          Tu navegador no soporta reproducción de audio.
        </audio>
      `;
    }
  }

  function renderizar() {
    if (!abierto) return;
    if (!idProyecto) {
      renderizarMensaje('Selecciona un proyecto para ver sus entregables.');
      return;
    }
    if (!datos) {
      renderizarMensaje('Cargando entregables...');
      return;
    }
    if (pestana === 'video') renderizarVideo();
    else if (pestana === 'audio') renderizarAudio();
    else renderizarPreview();
  }

  async function refrescar() {
    if (!idProyecto) return null;
    // Cada petición lleva un turno: si el proyecto cambia mientras responde,
    // se descarta para no mezclar entregables de otro proyecto.
    const idConsultado = idProyecto;
    const turno = ++contadorRefrescos;
    try {
      const url = `/api/proyectos/${encodeURIComponent(idConsultado)}/entregables`;
      const resp = await fetch(url, { cache: 'no-store' });
      const respuesta = await resp.json();
      if (!resp.ok || !respuesta.ok) {
        throw new Error(respuesta.error || `HTTP ${resp.status}`);
      }
      if (turno !== contadorRefrescos || idConsultado !== idProyecto) return datos;
      datos = respuesta;
      actualizarIndicadorDesdeDatos(datos);
      renderizar();
      return datos;
    } catch (err) {
      if (abierto && turno === contadorRefrescos) {
        renderizarMensaje(`No se pudieron cargar los entregables: ${err.message}`);
      }
      return null;
    }
  }

  function establecerProyecto(nuevoId) {
    const cambio = idProyecto !== nuevoId;
    idProyecto = nuevoId || null;
    if (cambio) {
      datos = null;
      idBeatPreview = null;
      idBeatVideo = null;
      zoomAmpliado = false;
    }
    if (etiquetaProyecto) etiquetaProyecto.textContent = idProyecto || '—';
    if (!idProyecto) {
      indicarDisponibilidad(false);
      renderizar();
      return null;
    }
    indicarDisponibilidad(false);
    renderizar();
    return refrescar();
  }

  function abrir() {
    if (!idProyecto) return;
    abierto = true;
    modal?.classList.remove('oculto');
    if (!datos) refrescar();
    else renderizar();
  }

  function cerrar() {
    abierto = false;
    modal?.classList.add('oculto');
    for (const elemento of Array.from(modal?.querySelectorAll('video, audio') || [])) {
      try {
        elemento.pause();
      } catch {
        // El reproductor ya estaba detenido.
      }
    }
  }

  btnAbrir?.addEventListener('click', abrir);
  btnCerrar?.addEventListener('click', cerrar);
  modal?.addEventListener('click', (evento) => {
    if (evento.target === modal) cerrar();
  });
  window.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && abierto) cerrar();
  });

  for (const boton of Array.from(modal?.querySelectorAll('[data-pestana-entregable]') || [])) {
    boton.addEventListener('click', () => {
      pestana = boton.dataset.pestanaEntregable || 'preview';
      for (const otro of Array.from(modal.querySelectorAll('[data-pestana-entregable]'))) {
        otro.classList.toggle('activa', otro === boton);
      }
      renderizar();
    });
  }

  cuerpo?.addEventListener('click', (evento) => {
    const botonZoom = evento.target.closest('[data-accion="zoom"]');
    if (botonZoom) {
      zoomAmpliado = !zoomAmpliado;
      renderizar();
      return;
    }
    const botonBeat = evento.target.closest('[data-preview-beat]');
    if (botonBeat) {
      idBeatPreview = botonBeat.dataset.previewBeat || null;
      renderizar();
    }
  });

  cuerpo?.addEventListener('change', (evento) => {
    if (evento.target.matches('[data-selector-video-beat]')) {
      idBeatVideo = evento.target.value || null;
      renderizar();
    }
  });

  return {
    establecerProyecto,
    refrescar,
    abrir,
    cerrar,
    estaAbierto: () => abierto,
    obtenerDatos: () => datos,
    actualizarIndicadorDesdeEstado(estado) {
      const porEstado = Boolean(estado?.previewDisponible) || Boolean(estado?.videoDisponible);
      const porEntregables =
        Boolean(datos?.preview?.disponible) ||
        Boolean(datos?.video?.disponible) ||
        (datos?.previewsBeats || []).length > 0 ||
        (datos?.videosBeats || []).length > 0;
      indicarDisponibilidad(porEstado || porEntregables);
    },
  };
}
