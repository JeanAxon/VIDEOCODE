// Modo Director: editor visual de guion por beat (narración, ritmo, SFX escuchables,
// guion visual) y vista General (Voz, Música de fondo y guion completo de corrido).
// Preserva intactos todos los campos existentes de guion.json al guardar.

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clonarProfundo(obj) {
  return obj ? JSON.parse(JSON.stringify(obj)) : null;
}

function contarPalabras(texto) {
  const limpio = String(texto || '').trim();
  if (!limpio) return 0;
  return limpio.split(/\s+/).filter(Boolean).length;
}

function extraerDescripcionBeatDeCodigo(codigo) {
  if (!codigo) return '';
  const lineas = String(codigo).split(/\r?\n/).slice(0, 14);
  const comentarios = [];
  for (const l of lineas) {
    const t = l.trim();
    if (!t) continue;
    if (t.startsWith('//')) {
      const texto = t.replace(/^\/\/\s*/, '').trim();
      if (texto) comentarios.push(texto);
    } else if (comentarios.length > 0) {
      break;
    } else if (!t.startsWith('/*') && !t.startsWith('*')) {
      break;
    }
  }
  return comentarios.join('\n');
}

/**
 * Crea el controlador del Modo Director (Pestaña 1 "Director del beat" + Pestaña 2 "General").
 */
export function crearDirectorGuion({
  panelDirector,
  panelGeneral,
  etiquetaTabDirector,
  alGuardarGuion = async () => {},
  alGuardarYActualizarAudio = async () => {},
  alGuardarArchivo = () => {},
  alIrABeat = () => {},
  alPedirCambioVisualIa = () => {},
}) {
  let idProyecto = null;
  let beatActual = null;
  let guionOriginalJson = '';
  let guionBorrador = null;
  let manifiesto = null;
  let tiempos = null;
  let recursosAudio = { sfx: [], voces: [], musicas: [] };
  let sucio = false;
  let guardando = false;
  let audioPreviewActual = null;
  let ultimoAviso = '';
  let tipoUltimoAviso = '';
  const cacheDescripcionesBeat = new Map();

  function detenerAudioPreview() {
    if (audioPreviewActual) {
      try {
        audioPreviewActual.pause();
        audioPreviewActual.currentTime = 0;
      } catch {
        // Ignorar errores de pausa.
      }
      audioPreviewActual = null;
    }
  }

  function reproducirUrlAudio(url) {
    if (!url) return;
    detenerAudioPreview();
    const audio = new Audio(url);
    audioPreviewActual = audio;
    audio.play().catch(() => {});
  }

  function buscarUrlSfx(nombreSfx) {
    if (!nombreSfx) return null;
    const encontrado =
      (recursosAudio.sfx || []).find((s) => s.nombre === nombreSfx && s.origen === 'proyecto') ||
      (recursosAudio.sfx || []).find((s) => s.nombre === nombreSfx);
    return encontrado?.url || null;
  }

  function buscarUrlMusica(rutaArchivo) {
    if (!rutaArchivo) return null;
    const normalizada = String(rutaArchivo).replace(/\\/g, '/').replace(/^\/+/, '');
    const encontrado = (recursosAudio.musicas || []).find(
      (m) => m.rutaRelativa === normalizada
    );
    if (encontrado?.url) return encontrado.url;
    if (
      normalizada.startsWith('libreria/audio/') ||
      normalizada.startsWith('proyectos/') ||
      normalizada.startsWith('referencias/')
    ) {
      return `/${normalizada}`;
    }
    return null;
  }

  function obtenerDuracionBeat(idBeat) {
    const bTiempo = (tiempos?.beats || []).find((b) => b.id === idBeat);
    if (bTiempo) {
      return Number(bTiempo.duracionSeg ?? bTiempo.duracion ?? 0);
    }
    const bMan = (manifiesto?.beats || []).find((b) => b.id === idBeat);
    if (bMan) {
      return Number(bMan.duracionSeg ?? bMan.duracion ?? 3);
    }
    return 0;
  }

  function obtenerTramoBeat(idBeat) {
    if (!guionBorrador || !Array.isArray(guionBorrador.beats)) return null;
    return guionBorrador.beats.find((b) => b.id === idBeat) || null;
  }

  function marcarSucio() {
    const serializado = guionBorrador ? JSON.stringify(guionBorrador) : '';
    sucio = serializado !== guionOriginalJson;
    for (const el of document.querySelectorAll('[data-director-sucio]')) {
      el.classList.toggle('oculto', !sucio);
    }
  }

  function mostrarAviso(texto, tipo = '') {
    ultimoAviso = texto || '';
    tipoUltimoAviso = tipo || '';
    for (const el of document.querySelectorAll('[data-director-aviso]')) {
      el.textContent = ultimoAviso;
      el.className = `aviso-editor ${tipoUltimoAviso}`.trim();
    }
  }

  async function obtenerDescripcionVisualBeat(idBeat) {
    if (!idProyecto || !idBeat) return '';
    const clave = `${idProyecto}::${idBeat}`;
    if (cacheDescripcionesBeat.has(clave)) {
      return cacheDescripcionesBeat.get(clave);
    }
    try {
      const ruta = `beats/${idBeat}.js`;
      const url = `/api/proyectos/${encodeURIComponent(idProyecto)}/archivo?ruta=${encodeURIComponent(ruta)}`;
      const resp = await fetch(url, { cache: 'no-store' });
      const datos = await resp.json();
      const desc = resp.ok && datos.ok ? extraerDescripcionBeatDeCodigo(datos.contenido) : '';
      cacheDescripcionesBeat.set(clave, desc);
      return desc;
    } catch {
      return '';
    }
  }

  async function guardarGuion({ regenerarAudio = false } = {}) {
    if (!idProyecto || !guionBorrador || guardando) return false;
    guardando = true;
    mostrarAviso('Guardando guion.json...');
    try {
      const contenido = `${JSON.stringify(guionBorrador, null, 2)}\n`;
      const url = `/api/proyectos/${encodeURIComponent(idProyecto)}/archivo`;
      const resp = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ruta: 'guion.json', contenido }),
      });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) {
        throw new Error(datos.error || `HTTP ${resp.status}`);
      }

      guionOriginalJson = JSON.stringify(guionBorrador);
      marcarSucio();
      alGuardarArchivo('guion.json');

      if (regenerarAudio) {
        mostrarAviso('Guion guardado. Actualizando audio incremental...', 'exito');
        await alGuardarYActualizarAudio();
      } else {
        mostrarAviso('Guion guardado correctamente.', 'exito');
        await alGuardarGuion();
      }
      return true;
    } catch (err) {
      mostrarAviso(`Error al guardar: ${err.message}`, 'error');
      return false;
    } finally {
      guardando = false;
    }
  }

  // =========================================================================
  // Renderizado Pestaña 1: Director del beat activo
  // =========================================================================

  function renderizarDirectorBeat() {
    if (!panelDirector) return;
    if (etiquetaTabDirector) {
      etiquetaTabDirector.textContent = beatActual ? `(${beatActual})` : '(—)';
    }

    if (!guionBorrador || !Array.isArray(guionBorrador.beats)) {
      panelDirector.innerHTML = `
        <div class="director-scroll">
          <p class="texto-tenue">Este proyecto no tiene <code>guion.json</code> configurado. Puedes editar las escenas en la pestaña "Código avanzado".</p>
        </div>
      `;
      return;
    }

    const tramo = obtenerTramoBeat(beatActual);
    if (!tramo) {
      panelDirector.innerHTML = `
        <div class="director-scroll">
          <p class="texto-tenue">No se encontró el beat <strong>${escaparHtml(beatActual || '—')}</strong> dentro de <code>guion.json</code>.</p>
        </div>
      `;
      return;
    }

    const durBeat = obtenerDuracionBeat(beatActual);
    const palabras = contarPalabras(tramo.texto);
    const wpm = durBeat > 0 ? Math.round((palabras / durBeat) * 60) : 0;

    const listaSfx = Array.isArray(tramo.sfx) ? tramo.sfx : [];
    const opcionesCatalogoSfx = recursosAudio.sfx || [];

    const tarjetasSfxHtml =
      listaSfx.length === 0
        ? '<p class="texto-tenue">Sin efectos de sonido en este beat. Usa "+ Añadir SFX".</p>'
        : listaSfx
            .map((sfx, idx) => {
              const nombreActual = sfx.nombre || '';
              const existeEnCatalogo = opcionesCatalogoSfx.some((c) => c.nombre === nombreActual);
              const opcionesHtml = [
                !existeEnCatalogo && nombreActual
                  ? `<option value="${escaparHtml(nombreActual)}" selected>${escaparHtml(nombreActual)} (personalizado)</option>`
                  : '',
                ...opcionesCatalogoSfx.map(
                  (c) =>
                    `<option value="${escaparHtml(c.nombre)}" ${c.nombre === nombreActual ? 'selected' : ''}>${escaparHtml(c.nombre)} (${escaparHtml(c.origen)})</option>`
                ),
              ].join('');

              const modoAnclaje = sfx.enSeg !== undefined ? 'enSeg' : 'enProgreso';
              const valorAnclaje =
                modoAnclaje === 'enSeg'
                  ? Number(sfx.enSeg ?? 0)
                  : Number(sfx.enProgreso ?? 0.5);
              const maxAnclaje = modoAnclaje === 'enSeg' ? Math.max(10, Math.ceil(durBeat || 6)) : 1;
              const pasoAnclaje = modoAnclaje === 'enSeg' ? 0.02 : 0.01;
              const volDb = Number(sfx.volumenDb ?? -6);
              const urlSfx = buscarUrlSfx(nombreActual);

              return `
                <div class="director-tarjeta-sfx" data-sfx-idx="${idx}">
                  <div class="director-sfx-fila-sup">
                    <button class="btn btn-mini" type="button" data-sfx-play="${idx}" ${urlSfx ? '' : 'disabled'} title="${urlSfx ? 'Escuchar SFX' : 'Archivo .wav no encontrado'}">▶</button>
                    <select class="select-control" data-sfx-campo="nombre" data-sfx-idx="${idx}">${opcionesHtml}</select>
                    <button class="btn btn-peligro btn-mini" type="button" data-sfx-eliminar="${idx}" title="Eliminar SFX">Eliminar</button>
                  </div>
                  <div class="director-sfx-fila-inf">
                    <select class="select-control" data-sfx-campo="modoAnclaje" data-sfx-idx="${idx}">
                      <option value="enProgreso" ${modoAnclaje === 'enProgreso' ? 'selected' : ''}>En % del beat</option>
                      <option value="enSeg" ${modoAnclaje === 'enSeg' ? 'selected' : ''}>En segundos</option>
                    </select>
                    <div class="director-slider-grupo">
                      <input type="range" min="0" max="${maxAnclaje}" step="${pasoAnclaje}" value="${valorAnclaje}" data-sfx-campo="valorAnclajeSlider" data-sfx-idx="${idx}" />
                      <input class="input-control" style="width: 68px;" type="number" min="0" max="${maxAnclaje}" step="${pasoAnclaje}" value="${valorAnclaje}" data-sfx-campo="valorAnclajeNum" data-sfx-idx="${idx}" />
                    </div>
                    <div class="director-slider-grupo" style="width: 145px;">
                      <input type="range" min="-24" max="6" step="1" value="${volDb}" data-sfx-campo="volumenDb" data-sfx-idx="${idx}" title="Volumen en dB" />
                      <span class="dato-mono" style="min-width: 44px; text-align: right;" data-sfx-vol-label="${idx}">${volDb} dB</span>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('');

    const tituloManifiesto =
      (manifiesto?.beats || []).find((b) => b.id === beatActual)?.titulo || '';

    panelDirector.innerHTML = `
      <div class="director-scroll">
        <!-- 1. Narración del beat -->
        <section class="director-seccion">
          <div class="director-seccion-cabecera">
            <span class="director-titulo-seccion">Narración · ${escaparHtml(beatActual)}</span>
            <div class="director-metricas-texto">
              <span id="dir-palabras">${palabras} palabras</span>
              <span>·</span>
              <span id="dir-duracion">${durBeat > 0 ? `${durBeat.toFixed(2)} s` : '—'}</span>
              <span>·</span>
              <span id="dir-wpm">${wpm > 0 ? `${wpm} WPM` : '— WPM'}</span>
            </div>
          </div>
          <textarea id="dir-texto-beat" class="director-textarea-narracion" placeholder="Texto hablado para este beat...">${escaparHtml(tramo.texto || '')}</textarea>
        </section>

        <!-- 2. Ritmo y pausas -->
        <section class="director-seccion">
          <div class="director-seccion-cabecera">
            <span class="director-titulo-seccion">Ritmo y pausas</span>
          </div>
          <div class="director-grid-3">
            <div class="director-campo">
              <label for="dir-pausa-pre">Pausa inicial (pausaPreSeg)</label>
              <input id="dir-pausa-pre" class="input-control dato-mono" type="number" min="0" max="5" step="0.02" value="${Number(tramo.pausaPreSeg ?? 0.08)}" />
            </div>
            <div class="director-campo">
              <label for="dir-pausa-post">Pausa final (pausaPostSeg)</label>
              <input id="dir-pausa-post" class="input-control dato-mono" type="number" min="0" max="5" step="0.02" value="${Number(tramo.pausaPostSeg ?? 0.3)}" />
            </div>
            <div class="director-campo">
              <label for="dir-dur-min">Duración mín. (duracionMinSeg)</label>
              <input id="dir-dur-min" class="input-control dato-mono" type="number" min="0.5" max="30" step="0.1" value="${Number(tramo.duracionMinSeg ?? 3)}" />
            </div>
          </div>
        </section>

        <!-- 3. Sonidos (SFX) del beat -->
        <section class="director-seccion">
          <div class="director-seccion-cabecera">
            <span class="director-titulo-seccion">Sonidos (SFX) del beat (${listaSfx.length})</span>
            <button id="dir-btn-agregar-sfx" class="btn btn-compacto" type="button">+ Añadir SFX</button>
          </div>
          <div id="dir-lista-sfx" class="director-lista-sfx">${tarjetasSfxHtml}</div>
        </section>

        <!-- 4. Guion visual (animación 3D del beat) -->
        <section class="director-seccion">
          <div class="director-seccion-cabecera">
            <span class="director-titulo-seccion">Guion visual (animación 3D)</span>
            <button id="dir-btn-cambio-visual-ia" class="btn btn-primario btn-compacto" type="button">
              Pedir cambio visual a la IA →
            </button>
          </div>
          <div id="dir-guion-visual-texto" class="director-visual-resumen">
            ${escaparHtml(tituloManifiesto || 'Cargando descripción de la animación del beat...')}
          </div>
        </section>
      </div>

      <!-- Barra de guardado inteligente -->
      <div class="director-barra-guardado">
        <div class="ruta-editor-info">
          <span class="dato-mono">guion.json</span>
          <span class="indicador-sucio ${sucio ? '' : 'oculto'}" data-director-sucio="true">*</span>
          <span class="aviso-editor ${escaparHtml(tipoUltimoAviso)}" data-director-aviso="true">${escaparHtml(ultimoAviso)}</span>
        </div>
        <div class="director-barra-acciones">
          <button id="dir-btn-guardar" class="btn btn-compacto" type="button">Guardar guion</button>
          <button id="dir-btn-guardar-audio" class="btn btn-primario btn-compacto" type="button">
            Guardar y actualizar audio
          </button>
        </div>
      </div>
    `;

    // Cargar comentario descriptivo desde beats/beat_XX.js
    const beatEnRender = beatActual;
    obtenerDescripcionVisualBeat(beatEnRender).then((descCodigo) => {
      if (beatEnRender !== beatActual) return;
      const caja = panelDirector.querySelector('#dir-guion-visual-texto');
      if (!caja) return;
      const partes = [tituloManifiesto, descCodigo].filter(Boolean);
      caja.textContent =
        partes.length > 0
          ? partes.join('\n')
          : `Animación definida en proyectos/${idProyecto}/beats/${beatEnRender}.js`;
    });

    // Eventos Narración
    const txtNarracion = panelDirector.querySelector('#dir-texto-beat');
    txtNarracion?.addEventListener('input', () => {
      tramo.texto = txtNarracion.value;
      const nPal = contarPalabras(tramo.texto);
      const wpmLive = durBeat > 0 ? Math.round((nPal / durBeat) * 60) : 0;
      const elPal = panelDirector.querySelector('#dir-palabras');
      const elWpm = panelDirector.querySelector('#dir-wpm');
      if (elPal) elPal.textContent = `${nPal} palabras`;
      if (elWpm) elWpm.textContent = wpmLive > 0 ? `${wpmLive} WPM` : '— WPM';
      marcarSucio();
    });

    // Eventos Ritmo
    const inPre = panelDirector.querySelector('#dir-pausa-pre');
    const inPost = panelDirector.querySelector('#dir-pausa-post');
    const inMin = panelDirector.querySelector('#dir-dur-min');
    inPre?.addEventListener('input', () => {
      tramo.pausaPreSeg = Number(inPre.value) || 0;
      marcarSucio();
    });
    inPost?.addEventListener('input', () => {
      tramo.pausaPostSeg = Number(inPost.value) || 0;
      marcarSucio();
    });
    inMin?.addEventListener('input', () => {
      tramo.duracionMinSeg = Number(inMin.value) || 0;
      marcarSucio();
    });

    // Eventos SFX
    panelDirector.querySelector('#dir-btn-agregar-sfx')?.addEventListener('click', () => {
      if (!Array.isArray(tramo.sfx)) tramo.sfx = [];
      const primerNombre = recursosAudio.sfx?.[0]?.nombre || 'click_ui';
      tramo.sfx.push({ nombre: primerNombre, enProgreso: 0.5, volumenDb: -6 });
      marcarSucio();
      renderizarDirectorBeat();
    });

    const contSfx = panelDirector.querySelector('#dir-lista-sfx');
    contSfx?.addEventListener('click', (evento) => {
      const btnPlay = evento.target.closest('[data-sfx-play]');
      if (btnPlay) {
        const idx = Number(btnPlay.dataset.sfxPlay);
        const item = tramo.sfx?.[idx];
        const url = buscarUrlSfx(item?.nombre);
        if (url) reproducirUrlAudio(url);
        return;
      }
      const btnDel = evento.target.closest('[data-sfx-eliminar]');
      if (btnDel) {
        const idx = Number(btnDel.dataset.sfxEliminar);
        if (Array.isArray(tramo.sfx)) {
          tramo.sfx.splice(idx, 1);
          marcarSucio();
          renderizarDirectorBeat();
        }
      }
    });

    contSfx?.addEventListener('input', (evento) => {
      const el = evento.target;
      const campo = el.dataset.sfxCampo;
      if (!campo) return;
      const idx = Number(el.dataset.sfxIdx);
      const item = tramo.sfx?.[idx];
      if (!item) return;

      if (campo === 'nombre') {
        item.nombre = el.value;
        const btnPlay = contSfx.querySelector(`[data-sfx-play="${idx}"]`);
        if (btnPlay) btnPlay.disabled = !buscarUrlSfx(item.nombre);
        marcarSucio();
      } else if (campo === 'modoAnclaje') {
        const nuevoModo = el.value;
        if (nuevoModo === 'enSeg') {
          const baseSeg =
            item.enProgreso !== undefined && durBeat > 0
              ? Number((item.enProgreso * durBeat).toFixed(2))
              : Number(item.enSeg ?? 0.2);
          delete item.enProgreso;
          item.enSeg = baseSeg;
        } else {
          const baseProg =
            item.enSeg !== undefined && durBeat > 0
              ? Math.min(1, Math.max(0, Number((item.enSeg / durBeat).toFixed(2))))
              : Number(item.enProgreso ?? 0.5);
          delete item.enSeg;
          item.enProgreso = baseProg;
        }
        marcarSucio();
        renderizarDirectorBeat();
      } else if (campo === 'valorAnclajeSlider' || campo === 'valorAnclajeNum') {
        const val = Number(el.value) || 0;
        if (item.enSeg !== undefined) {
          item.enSeg = val;
        } else {
          item.enProgreso = val;
        }
        const par = contSfx.querySelector(
          `[data-sfx-campo="${campo === 'valorAnclajeSlider' ? 'valorAnclajeNum' : 'valorAnclajeSlider'}"][data-sfx-idx="${idx}"]`
        );
        if (par) par.value = String(val);
        marcarSucio();
      } else if (campo === 'volumenDb') {
        item.volumenDb = Number(el.value) || 0;
        const lbl = contSfx.querySelector(`[data-sfx-vol-label="${idx}"]`);
        if (lbl) lbl.textContent = `${item.volumenDb} dB`;
        marcarSucio();
      }
    });

    // Acceso directo a Panel IA
    panelDirector.querySelector('#dir-btn-cambio-visual-ia')?.addEventListener('click', () => {
      alPedirCambioVisualIa(beatActual);
    });

    // Botones de guardado
    panelDirector.querySelector('#dir-btn-guardar')?.addEventListener('click', () => {
      guardarGuion({ regenerarAudio: false });
    });
    panelDirector.querySelector('#dir-btn-guardar-audio')?.addEventListener('click', () => {
      guardarGuion({ regenerarAudio: true });
    });
  }

  // =========================================================================
  // Renderizado Pestaña 2: General (Voz, Música y Guion completo)
  // =========================================================================

  function renderizarGeneral() {
    if (!panelGeneral) return;

    if (!guionBorrador) {
      panelGeneral.innerHTML = `
        <div class="director-scroll">
          <p class="texto-tenue">Este proyecto no tiene <code>guion.json</code> configurado.</p>
        </div>
      `;
      return;
    }

    const voz = guionBorrador.voz && typeof guionBorrador.voz === 'object' ? guionBorrador.voz : {};
    const musica =
      guionBorrador.musica && typeof guionBorrador.musica === 'object' ? guionBorrador.musica : {};
    const beats = Array.isArray(guionBorrador.beats) ? guionBorrador.beats : [];

    // Campos dinámicos para guion.voz (solo escalares)
    const datalistVoces = (recursosAudio.voces || [])
      .map((v) => `<option value="${escaparHtml(v.rutaRelativa)}">${escaparHtml(v.nombre)}</option>`)
      .join('');

    const camposVozHtml = Object.entries(voz)
      .filter(([, val]) => val === null || typeof val !== 'object')
      .map(([clave, val]) => {
        if (typeof val === 'boolean') {
          return `
            <label class="check-compacto">
              <input type="checkbox" data-voz-clave="${escaparHtml(clave)}" ${val ? 'checked' : ''} />
              <span>${escaparHtml(clave)}</span>
            </label>
          `;
        }
        if (typeof val === 'number') {
          return `
            <div class="director-campo">
              <label>${escaparHtml(clave)}</label>
              <input class="input-control dato-mono" type="number" step="any" data-voz-clave="${escaparHtml(clave)}" data-tipo="number" value="${val}" />
            </div>
          `;
        }
        const esRefWav = clave === 'referenciaWav';
        return `
          <div class="director-campo">
            <label>${escaparHtml(clave)}</label>
            <input class="input-control dato-mono" type="text" ${esRefWav ? 'list="dir-datalist-voces"' : ''} data-voz-clave="${escaparHtml(clave)}" data-era-nulo="${val === null ? '1' : '0'}" value="${escaparHtml(val ?? '')}" placeholder="${val === null ? '(null)' : ''}" />
          </div>
        `;
      })
      .join('');

    // Música
    const datalistMusicas = (recursosAudio.musicas || [])
      .map((m) => `<option value="${escaparHtml(m.rutaRelativa)}">${escaparHtml(m.nombre)}</option>`)
      .join('');
    const musicaHabilitada = musica.habilitada !== false;
    const musicaVol = Number(musica.volumenDb ?? -10);
    const urlMusica = buscarUrlMusica(musica.archivo);

    // Guion completo de corrido
    const listaBeatsHtml = beats
      .map((b, idx) => {
        const dur = obtenerDuracionBeat(b.id);
        const esActivo = b.id === beatActual;
        return `
          <div class="director-fila-guion-completo ${esActivo ? 'activo' : ''}">
            <div class="director-seccion-cabecera">
              <span class="dato-etiqueta">${escaparHtml(b.id)}</span>
              <div class="director-metricas-texto">
                <span>${dur > 0 ? `${dur.toFixed(2)} s` : '—'}</span>
                <span>·</span>
                <span>${(b.sfx || []).length} SFX</span>
                <button class="btn btn-mini" type="button" data-gen-ir-beat="${escaparHtml(b.id)}">Ir al beat</button>
              </div>
            </div>
            <textarea class="director-textarea-compacto" data-gen-beat-idx="${idx}">${escaparHtml(b.texto || '')}</textarea>
          </div>
        `;
      })
      .join('');

    panelGeneral.innerHTML = `
      <datalist id="dir-datalist-voces">${datalistVoces}</datalist>
      <datalist id="dir-datalist-musicas">${datalistMusicas}</datalist>

      <div class="director-scroll">
        <!-- Voz -->
        <section class="director-seccion">
          <div class="director-seccion-cabecera">
            <span class="director-titulo-seccion">Configuración de voz (guion.voz)</span>
            <button id="gen-btn-guardar-voz" class="btn btn-primario btn-mini" type="button">Guardar y regenerar audio</button>
          </div>
          <div class="director-grid-2">${camposVozHtml || '<span class="texto-tenue">Sin bloque voz</span>'}</div>
        </section>

        <!-- Música de fondo -->
        <section class="director-seccion">
          <div class="director-seccion-cabecera">
            <span class="director-titulo-seccion">Música de fondo (guion.musica)</span>
            <label class="check-compacto">
              <input id="gen-musica-habilitada" type="checkbox" ${musicaHabilitada ? 'checked' : ''} />
              <span>Habilitada</span>
            </label>
          </div>

          <div class="director-sfx-fila-sup">
            <button id="gen-btn-play-musica" class="btn btn-mini" type="button" ${urlMusica ? '' : 'disabled'} title="Escuchar pista de música">▶</button>
            <input id="gen-musica-archivo" class="input-control dato-mono" style="flex: 1 1 auto;" type="text" list="dir-datalist-musicas" value="${escaparHtml(musica.archivo || '')}" placeholder="Ruta relativa de la música (.wav / .mp3)" />
          </div>

          <div class="director-grid-3">
            <div class="director-campo">
              <label>Volumen (<span id="gen-musica-vol-lbl">${musicaVol} dB</span>)</label>
              <input id="gen-musica-vol" type="range" min="-30" max="0" step="1" value="${musicaVol}" />
            </div>
            <div class="director-campo">
              <label for="gen-musica-fadein">Fade In (s)</label>
              <input id="gen-musica-fadein" class="input-control dato-mono" type="number" min="0" max="10" step="0.1" value="${Number(musica.fadeInSeg ?? 0.4)}" />
            </div>
            <div class="director-campo">
              <label for="gen-musica-fadeout">Fade Out (s)</label>
              <input id="gen-musica-fadeout" class="input-control dato-mono" type="number" min="0" max="10" step="0.1" value="${Number(musica.fadeOutSeg ?? 1.2)}" />
            </div>
          </div>

          <label class="check-compacto">
            <input id="gen-musica-loop" type="checkbox" ${musica.loop !== false ? 'checked' : ''} />
            <span>Repetir en bucle (loop)</span>
          </label>
        </section>

        <!-- Guion completo de corrido -->
        <section class="director-seccion">
          <div class="director-seccion-cabecera">
            <span class="director-titulo-seccion">Guion completo (${beats.length} beats)</span>
            <span class="dato-tenue">Edita varias frases seguidas y guarda una sola vez</span>
          </div>
          <div id="gen-lista-beats" class="director-lista-sfx">${listaBeatsHtml}</div>
        </section>
      </div>

      <div class="director-barra-guardado">
        <div class="ruta-editor-info">
          <span class="dato-mono">guion.json (general)</span>
          <span class="indicador-sucio ${sucio ? '' : 'oculto'}" data-director-sucio="true">*</span>
          <span class="aviso-editor ${escaparHtml(tipoUltimoAviso)}" data-director-aviso="true">${escaparHtml(ultimoAviso)}</span>
        </div>
        <div class="director-barra-acciones">
          <button id="gen-btn-guardar" class="btn btn-compacto" type="button">Guardar guion</button>
          <button id="gen-btn-guardar-audio" class="btn btn-primario btn-compacto" type="button">
            Guardar y actualizar audio
          </button>
        </div>
      </div>
    `;

    // Eventos Voz
    for (const el of panelGeneral.querySelectorAll('[data-voz-clave]')) {
      el.addEventListener('input', () => {
        if (!guionBorrador.voz) guionBorrador.voz = {};
        const clave = el.dataset.vozClave;
        if (el.type === 'checkbox') {
          guionBorrador.voz[clave] = el.checked;
        } else if (el.dataset.tipo === 'number') {
          guionBorrador.voz[clave] = Number(el.value);
        } else {
          const txt = el.value;
          guionBorrador.voz[clave] = txt === '' && el.dataset.eraNulo === '1' ? null : txt;
        }
        marcarSucio();
      });
    }

    // Eventos Música
    const asegurarmusica = () => {
      if (!guionBorrador.musica || typeof guionBorrador.musica !== 'object') {
        guionBorrador.musica = {};
      }
      return guionBorrador.musica;
    };

    const chkHab = panelGeneral.querySelector('#gen-musica-habilitada');
    chkHab?.addEventListener('change', () => {
      asegurarmusica().habilitada = chkHab.checked;
      marcarSucio();
    });

    const inMusArch = panelGeneral.querySelector('#gen-musica-archivo');
    const btnPlayMus = panelGeneral.querySelector('#gen-btn-play-musica');
    inMusArch?.addEventListener('input', () => {
      asegurarmusica().archivo = inMusArch.value.trim();
      if (btnPlayMus) btnPlayMus.disabled = !buscarUrlMusica(inMusArch.value.trim());
      marcarSucio();
    });

    btnPlayMus?.addEventListener('click', () => {
      const url = buscarUrlMusica(inMusArch?.value?.trim());
      if (url) reproducirUrlAudio(url);
    });

    const rngVol = panelGeneral.querySelector('#gen-musica-vol');
    rngVol?.addEventListener('input', () => {
      asegurarmusica().volumenDb = Number(rngVol.value);
      const lbl = panelGeneral.querySelector('#gen-musica-vol-lbl');
      if (lbl) lbl.textContent = `${rngVol.value} dB`;
      marcarSucio();
    });

    const inFadeIn = panelGeneral.querySelector('#gen-musica-fadein');
    inFadeIn?.addEventListener('input', () => {
      asegurarmusica().fadeInSeg = Number(inFadeIn.value) || 0;
      marcarSucio();
    });

    const inFadeOut = panelGeneral.querySelector('#gen-musica-fadeout');
    inFadeOut?.addEventListener('input', () => {
      asegurarmusica().fadeOutSeg = Number(inFadeOut.value) || 0;
      marcarSucio();
    });

    const chkLoop = panelGeneral.querySelector('#gen-musica-loop');
    chkLoop?.addEventListener('change', () => {
      asegurarmusica().loop = chkLoop.checked;
      marcarSucio();
    });

    // Eventos Guion completo
    const listaCont = panelGeneral.querySelector('#gen-lista-beats');
    listaCont?.addEventListener('input', (evento) => {
      const ta = evento.target.closest('[data-gen-beat-idx]');
      if (!ta) return;
      const idx = Number(ta.dataset.genBeatIdx);
      if (guionBorrador.beats?.[idx]) {
        guionBorrador.beats[idx].texto = ta.value;
        marcarSucio();
      }
    });

    listaCont?.addEventListener('click', (evento) => {
      const btn = evento.target.closest('[data-gen-ir-beat]');
      if (!btn) return;
      alIrABeat(btn.dataset.genIrBeat);
    });

    // Botones de guardado General
    panelGeneral.querySelector('#gen-btn-guardar-voz')?.addEventListener('click', () => {
      guardarGuion({ regenerarAudio: true });
    });
    panelGeneral.querySelector('#gen-btn-guardar')?.addEventListener('click', () => {
      guardarGuion({ regenerarAudio: false });
    });
    panelGeneral.querySelector('#gen-btn-guardar-audio')?.addEventListener('click', () => {
      guardarGuion({ regenerarAudio: true });
    });
  }

  return {
    actualizarDatos({
      idProyecto: proy,
      guion,
      manifiesto: man,
      tiempos: tmp,
      recursosAudio: rec,
      beat,
      forzarReemplazo = false,
    }) {
      const cambioProyecto = proy !== undefined && proy !== idProyecto;
      if (proy !== undefined) idProyecto = proy;
      if (man !== undefined) manifiesto = man;
      if (tmp !== undefined) tiempos = tmp;
      if (rec !== undefined) recursosAudio = rec || { sfx: [], voces: [], musicas: [] };
      if (beat !== undefined) beatActual = beat;

      if (cambioProyecto) {
        detenerAudioPreview();
        cacheDescripcionesBeat.clear();
      }

      if (guion !== undefined && (forzarReemplazo || !sucio || cambioProyecto)) {
        guionBorrador = clonarProfundo(guion);
        guionOriginalJson = guionBorrador ? JSON.stringify(guionBorrador) : '';
        sucio = false;
      }

      renderizarDirectorBeat();
      renderizarGeneral();
    },
    actualizarBeat(nuevoBeat) {
      if (!nuevoBeat || nuevoBeat === beatActual) return;
      beatActual = nuevoBeat;
      renderizarDirectorBeat();
      // Actualizar resaltado en pestaña General sin perder foco
      for (const fila of panelGeneral?.querySelectorAll('.director-fila-guion-completo') || []) {
        const id = fila.querySelector('[data-gen-ir-beat]')?.dataset.genIrBeat;
        fila.classList.toggle('activo', id === beatActual);
      }
    },
    detenerAudioPreview,
  };
}
