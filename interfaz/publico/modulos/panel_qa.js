// Panel de QA: insignia global, métricas generales, tiempos/preview del beat activo y las 15 puertas.

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatearNumero(valor, decimales = 1, sufijo = '') {
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) {
    return '—';
  }
  return `${Number(valor).toFixed(decimales)}${sufijo}`;
}

/**
 * Crea el controlador del panel de QA.
 */
export function crearPanelQa({
  insigniaQa,
  gridMetricas,
  contenidoQa,
  btnSubtabBeat,
  btnSubtabPuertas,
  alPedirCorregirQa = () => {},
}) {
  let subtabActiva = 'beat';
  let idProyecto = null;
  let datosQa = null;
  let datosGuion = null;
  let datosTiempos = null;
  let beatsNormalizados = [];
  let beatActual = null;
  let versionPreview = Date.now();

  function renderizarInsignia() {
    if (!insigniaQa) return;
    insigniaQa.classList.remove('aprobado', 'alerta', 'fallo', 'sin-datos');

    const resumen = datosQa?.resumen;
    if (!resumen) {
      insigniaQa.classList.add('sin-datos');
      insigniaQa.textContent = 'QA --/--';
      insigniaQa.title = 'Aún no hay auditoría QA para este proyecto';
      return;
    }

    const estado = resumen.estado_general || 'sin-datos';
    insigniaQa.classList.add(estado);
    insigniaQa.textContent = `QA ${resumen.puertas_aprobadas}/${resumen.puertas_totales}`;
    insigniaQa.title = `Estado general: ${estado} (${resumen.porcentaje_puertas ?? 0}%)`;
  }

  function renderizarMetricas() {
    if (!gridMetricas) return;
    const m = datosQa?.metricas || {};
    const v = m.visual || {};

    const tarjetas = [
      { etiqueta: 'Duración', valor: formatearNumero(m.duracionSeg, 1, ' s') },
      { etiqueta: 'WPM', valor: formatearNumero(m.wpm, 1) },
      { etiqueta: 'SFX total', valor: m.sfxTotal ?? '—' },
      { etiqueta: 'Brillo', valor: formatearNumero(v.brillo, 3) },
      { etiqueta: 'Contraste', valor: formatearNumero(v.contraste, 3) },
      { etiqueta: 'Saturación', valor: formatearNumero(v.saturacion, 3) },
    ];

    gridMetricas.innerHTML = tarjetas
      .map(
        (t) => `
        <div class="metrica-tarjeta">
          <div class="metrica-etiqueta">${escaparHtml(t.etiqueta)}</div>
          <div class="metrica-valor">${escaparHtml(t.valor)}</div>
        </div>`
      )
      .join('');
  }

  function renderizarTarjetaRegla(regla) {
    const estado = regla.estado || 'alerta';
    return `
      <article class="tarjeta-qa ${escaparHtml(estado)}">
        <div class="tarjeta-qa-cabecera">
          <span>${escaparHtml(regla.nombre || regla.id_regla)}</span>
          <span class="estado-pildora ${escaparHtml(estado)}">${escaparHtml(estado)}</span>
        </div>
        <div class="tarjeta-qa-detalle">${escaparHtml(regla.mensaje || '')}</div>
        <div class="tarjeta-qa-meta">
          actual: ${escaparHtml(regla.valor_actual ?? '—')} · objetivo: ${escaparHtml(regla.objetivo ?? '—')} · alcance: ${escaparHtml(regla.alcance ?? 'global')}
        </div>
      </article>
    `;
  }

  function obtenerTiemposBeatActivo() {
    if (!beatActual) return null;
    const desdeTiempos = (datosTiempos?.beats || []).find((b) => b.id === beatActual);
    if (desdeTiempos) {
      const inicio = Number(desdeTiempos.inicioSeg ?? desdeTiempos.tInicio ?? 0);
      const duracion = Number(desdeTiempos.duracionSeg ?? desdeTiempos.duracion ?? 0);
      const fin = Number(desdeTiempos.finSeg ?? desdeTiempos.tFin ?? inicio + duracion);
      const fps = Number(datosTiempos?.fps) || 30;
      const frames = Number.isFinite(Number(desdeTiempos.frames))
        ? Number(desdeTiempos.frames)
        : Math.max(1, Math.round(duracion * fps));
      return { inicio, fin, duracion, frames };
    }

    const desdeNorm = beatsNormalizados.find((b) => b.id === beatActual);
    if (desdeNorm) {
      const inicio = Number(desdeNorm.tInicio ?? desdeNorm.inicioSeg ?? desdeNorm.inicio ?? 0);
      const duracion = Number(desdeNorm.duracion ?? desdeNorm.duracionSeg ?? 0);
      const fin = Number(desdeNorm.tFin ?? desdeNorm.finSeg ?? desdeNorm.fin ?? inicio + duracion);
      const fps = Number(datosTiempos?.fps) || 30;
      const frames = Number.isFinite(Number(desdeNorm.frames))
        ? Number(desdeNorm.frames)
        : Math.max(1, Math.round(duracion * fps));
      return { inicio, fin, duracion, frames };
    }
    return null;
  }

  function obtenerReglasFallidasOAlerta() {
    return (datosQa?.reglas || []).filter(
      (r) => r.estado === 'fallo' || r.estado === 'alerta'
    );
  }

  function construirResumenFallosQa() {
    return obtenerReglasFallidasOAlerta()
      .map(
        (r) =>
          `${r.nombre || r.id_regla}: ${r.mensaje || ''} (actual: ${
            r.valor_actual ?? '—'
          }, objetivo: ${r.objetivo ?? '—'}, alcance: ${r.alcance ?? 'global'})`
      )
      .join('\n');
  }

  function renderizarContenido() {
    if (!contenidoQa) return;

    const reglasFallidas = obtenerReglasFallidasOAlerta();
    const botonCorregir =
      reglasFallidas.length > 0
        ? `<div class="qa-acciones-corregir"><button type="button" class="btn btn-primario btn-mini btn-corregir-qa" data-corregir-qa="1">Corregir fallos con IA (${reglasFallidas.length})</button></div>`
        : '';

    if (subtabActiva === 'beat') {
      const fragmentos = [];

      if (!beatActual) {
        contenidoQa.innerHTML =
          `${botonCorregir}<p class="texto-tenue">Selecciona o reproduce un beat para ver sus tiempos, guion y QA.</p>`;
        return;
      }

      // 1. Insignia o reglas QA del beat activo
      const reglasBeat = (datosQa?.reglas || []).filter((r) => r.alcance === beatActual);
      const alertasOFallos = reglasBeat.filter((r) => r.estado === 'alerta' || r.estado === 'fallo');
      if (alertasOFallos.length === 0) {
        fragmentos.push(
          `<div class="insignia-sin-alertas">✓ Sin alertas en ${escaparHtml(beatActual)}</div>`
        );
      }
      if (reglasBeat.length > 0) {
        fragmentos.push(...reglasBeat.map(renderizarTarjetaRegla));
      }

      // 2. Tarjeta compacta de tiempos del beat
      const infoTiempo = obtenerTiemposBeatActivo();
      if (infoTiempo) {
        fragmentos.push(`
          <article class="tarjeta-qa">
            <div class="tarjeta-qa-cabecera">
              <span>Tiempos · ${escaparHtml(beatActual)}</span>
              <span class="dato-tenue">${escaparHtml(datosTiempos?.fuente || 'timeline')}</span>
            </div>
            <div class="tiempos-beat-grid">
              <div class="tiempos-beat-celda">
                <div class="metrica-etiqueta">Tramo</div>
                <div class="dato-mono">${infoTiempo.inicio.toFixed(2)}s → ${infoTiempo.fin.toFixed(2)}s</div>
              </div>
              <div class="tiempos-beat-celda">
                <div class="metrica-etiqueta">Duración</div>
                <div class="dato-mono">${infoTiempo.duracion.toFixed(2)} s</div>
              </div>
              <div class="tiempos-beat-celda">
                <div class="metrica-etiqueta">Frames</div>
                <div class="dato-mono">${infoTiempo.frames} f</div>
              </div>
            </div>
          </article>
        `);
      }

      // 3. Miniatura de preview del beat (se oculta limpiamente si aún no existe)
      if (idProyecto) {
        const rutaPreview = `/salida/${idProyecto}/beats/${encodeURIComponent(beatActual)}_preview.png?t=${versionPreview}`;
        fragmentos.push(`
          <article class="tarjeta-qa tarjeta-preview-beat">
            <div class="tarjeta-qa-cabecera">
              <span>Preview del beat</span>
              <span class="dato-tenue">${escaparHtml(beatActual)}_preview.png</span>
            </div>
            <div class="miniatura-preview-envoltura">
              <img
                class="miniatura-preview-img"
                src="${escaparHtml(rutaPreview)}"
                alt="Preview de ${escaparHtml(beatActual)}"
                loading="lazy"
                onerror="const t = this.closest('.tarjeta-preview-beat'); if (t) t.remove();"
              />
            </div>
          </article>
        `);
      }

      // 4. Guion y SFX del tramo del beat
      const tramoGuion = (datosGuion?.beats || []).find((b) => b.id === beatActual);
      if (tramoGuion) {
        const chipsSfx = (tramoGuion.sfx || [])
          .map((s) => {
            const marca =
              s.enSeg !== undefined
                ? `${s.enSeg}s`
                : s.enProgreso !== undefined
                  ? `${Math.round(s.enProgreso * 100)}%`
                  : '';
            return `<span class="chip-sfx">${escaparHtml(s.nombre)}${marca ? ` @ ${escaparHtml(marca)}` : ''}</span>`;
          })
          .join('');

        fragmentos.push(`
          <article class="tarjeta-qa">
            <div class="tarjeta-qa-cabecera">
              <span>Guion · ${escaparHtml(beatActual)}</span>
              <span class="dato-tenue">${(tramoGuion.sfx || []).length} SFX</span>
            </div>
            <div class="tarjeta-qa-detalle">${escaparHtml(tramoGuion.texto || '(Sin texto)')}</div>
            ${chipsSfx ? `<div class="lista-sfx">${chipsSfx}</div>` : ''}
          </article>
        `);
      }

      contenidoQa.innerHTML = botonCorregir + fragmentos.join('');
      return;
    }

    // Sub-pestaña 15 Puertas
    const puertas = (datosQa?.reglas || []).filter((r) => r.es_puerta === true);
    if (puertas.length === 0) {
      contenidoQa.innerHTML =
        `${botonCorregir}<p class="texto-tenue">Ejecuta "Auditar QA" para generar las 15 puertas de calidad.</p>`;
      return;
    }

    contenidoQa.innerHTML = botonCorregir + puertas.map(renderizarTarjetaRegla).join('');
  }

  function seleccionarSubtab(nueva) {
    subtabActiva = nueva;
    btnSubtabBeat?.classList.toggle('activa', nueva === 'beat');
    btnSubtabPuertas?.classList.toggle('activa', nueva === 'puertas');
    renderizarContenido();
  }

  btnSubtabBeat?.addEventListener('click', () => seleccionarSubtab('beat'));
  btnSubtabPuertas?.addEventListener('click', () => seleccionarSubtab('puertas'));

  contenidoQa?.addEventListener('click', (evento) => {
    const btn = evento.target.closest('[data-corregir-qa]');
    if (!btn) return;
    alPedirCorregirQa(construirResumenFallosQa());
  });

  return {
    actualizarDatos({ idProyecto: proy, qa, guion, tiempos, beats, beat }) {
      if (proy !== undefined) idProyecto = proy;
      if (qa !== undefined) datosQa = qa;
      if (guion !== undefined) datosGuion = guion;
      if (tiempos !== undefined) datosTiempos = tiempos;
      if (Array.isArray(beats)) beatsNormalizados = beats;
      if (beat !== undefined) beatActual = beat;
      versionPreview = Date.now();
      renderizarInsignia();
      renderizarMetricas();
      renderizarContenido();
    },
    actualizarBeat(nuevoBeat) {
      beatActual = nuevoBeat;
      if (subtabActiva === 'beat') {
        renderizarContenido();
      }
    },
  };
}
