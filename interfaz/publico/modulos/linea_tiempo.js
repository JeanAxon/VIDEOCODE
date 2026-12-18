// Línea de tiempo interactiva en <canvas> con regla de tiempo, zoom 1x-6x,
// forma de onda real, bloques de beats normalizados, pines SFX y tooltip flotante.

const ZOOM_MIN = 1;
const ZOOM_MAX = 6;
const ALTO_REGLA = 19;
const ALTO_BEATS = 29;

function formatearTiempoCorto(segundos) {
  const s = Math.max(0, Number(segundos) || 0);
  const min = Math.floor(s / 60);
  const resto = s - min * 60;
  return `${String(min).padStart(2, '0')}:${resto.toFixed(2).padStart(5, '0')}`;
}

function formatearMarcaRegla(segundos) {
  const s = Math.max(0, Math.round(Number(segundos) || 0));
  const min = Math.floor(s / 60);
  const seg = s % 60;
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
}

/**
 * Normaliza defensivamente cada beat aceptando ambos contratos:
 * tInicio/tFin/duracion y inicioSeg/finSeg/duracionSeg.
 */
function normalizarListaBeats(listaBeats) {
  if (!Array.isArray(listaBeats)) return [];
  let acumulado = 0;
  return listaBeats
    .filter((b) => b && typeof b === 'object')
    .map((beat, idx) => {
      const inicioCrudo = beat.tInicio ?? beat.inicioSeg ?? beat.inicio;
      const inicio = Number.isFinite(Number(inicioCrudo)) ? Number(inicioCrudo) : acumulado;

      const finCrudo = beat.tFin ?? beat.finSeg ?? beat.fin;
      const durCruda = beat.duracion ?? beat.duracionSeg;

      const duracion = Number.isFinite(Number(durCruda))
        ? Math.max(0, Number(durCruda))
        : Number.isFinite(Number(finCrudo))
          ? Math.max(0, Number(finCrudo) - inicio)
          : 0;

      const fin = Number.isFinite(Number(finCrudo)) ? Number(finCrudo) : inicio + duracion;
      acumulado = fin;

      return {
        ...beat,
        id: beat.id || `beat_${String(idx + 1).padStart(2, '0')}`,
        inicio,
        duracion,
        fin,
      };
    });
}

/**
 * Crea el controlador de la línea de tiempo.
 */
export function crearLineaTiempo({
  contenedor,
  contenedorScroll,
  canvas,
  tooltip,
  indicadorZoom,
  resumenBeats,
  btnZoomMenos,
  btnZoomMas,
  btnZoomAjustar,
  alBuscarTiempo = () => {},
  alSeleccionarBeat = () => {},
  alMoverSfx = () => {},
}) {
  const ctx = canvas.getContext('2d');
  let anchoViewport = 600;
  let anchoCanvas = 600;
  let altoCanvas = 114;
  let zoom = 1;

  let beats = [];
  let listaSfxCruda = [];
  let listaSfx = [];
  let sfxArrastrando = null;
  let duracionExplicita = 0;
  let duracionAudio = 0;
  let duracionTotal = 0.1;

  let tiempoActual = 0;
  let beatActual = null;
  let mapaEstadoQaPorBeat = new Map();
  let picosOnda = null;
  let arrastrando = false;
  let audioCtx = null;
  let solicitudAudioSeq = 0;

  function recalcularDuracionTotal() {
    const ultimoFinBeat = beats.reduce((max, b) => Math.max(max, b.fin || 0), 0);
    duracionTotal = Math.max(duracionAudio, ultimoFinBeat, duracionExplicita, 0.1);
    if (resumenBeats) {
      resumenBeats.textContent =
        beats.length > 0
          ? `${beats.length} beats · ${formatearTiempoCorto(duracionTotal)}${listaSfx.length ? ` · ${listaSfx.length} SFX` : ''}`
          : 'Sin beats';
    }
  }

  function obtenerColorEstadoBeat(idBeat) {
    const estado = mapaEstadoQaPorBeat.get(idBeat);
    if (estado === 'fallo') {
      return { relleno: 'rgba(239, 68, 68, 0.3)', borde: '#ef4444' };
    }
    if (estado === 'alerta') {
      return { relleno: 'rgba(245, 158, 11, 0.26)', borde: '#f59e0b' };
    }
    if (estado === 'aprobado') {
      return { relleno: 'rgba(34, 197, 94, 0.22)', borde: '#22c55e' };
    }
    return { relleno: 'rgba(59, 130, 246, 0.16)', borde: '#354563' };
  }

  function actualizarDimensiones() {
    const rectScroll = (contenedorScroll || canvas.parentElement).getBoundingClientRect();
    anchoViewport = Math.max(120, Math.floor(rectScroll.width));
    altoCanvas = Math.max(76, Math.floor(rectScroll.height));
    anchoCanvas = Math.max(anchoViewport, Math.round(anchoViewport * zoom));

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${anchoCanvas}px`;
    canvas.style.height = `${altoCanvas}px`;
    canvas.width = Math.floor(anchoCanvas * dpr);
    canvas.height = Math.floor(altoCanvas * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (indicadorZoom) {
      indicadorZoom.textContent = `${zoom.toFixed(1)}x`;
    }
    dibujar();
  }

  const observadorTamano = new ResizeObserver(() => {
    actualizarDimensiones();
  });
  observadorTamano.observe(contenedorScroll || canvas);

  function establecerZoom(nuevoZoom, anclaXPantalla = null) {
    const zoomClampeado = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number(nuevoZoom) || 1));
    if (Math.abs(zoomClampeado - zoom) < 0.001) return;

    const scrollActual = contenedorScroll ? contenedorScroll.scrollLeft : 0;
    const xAncla = anclaXPantalla !== null ? anclaXPantalla : anchoViewport / 2;
    const tiempoEnAncla = tiempoDesdeX(scrollActual + xAncla);

    zoom = zoomClampeado;
    actualizarDimensiones();

    if (contenedorScroll) {
      const nuevaX = xDesdeTiempo(tiempoEnAncla);
      contenedorScroll.scrollLeft = Math.max(0, nuevaX - xAncla);
    }
  }

  /** Localiza el beat dueño del SFX por identificador (con varios alias de contrato). */
  function beatSfxPorId(item) {
    const id = item?.beatId ?? item?.idBeat ?? item?.beat ?? item?.beat_id;
    if (id === undefined || id === null || id === '') return null;
    return beats.find((beat) => String(beat.id) === String(id)) || null;
  }

  /** Un SFX puede definirse por segundo absoluto o por progreso dentro de su beat. */
  function tiempoSfxDesdeItem(item, beat) {
    const enSegCrudo = item.enSeg ?? item.enSegundo ?? item.tiempo;
    if (Number.isFinite(Number(enSegCrudo))) return Number(enSegCrudo);
    const enProgreso = Number(item.enProgreso);
    if (Number.isFinite(enProgreso) && beat) {
      return beat.inicio + Math.min(1, Math.max(0, enProgreso)) * beat.duracion;
    }
    return null;
  }

  /** Recalcula los pines cuando cambian los beats o la lista original de SFX. */
  function recalcularSfx() {
    sfxArrastrando = null;
    listaSfx = listaSfxCruda
      .filter((item) => item && typeof item === 'object')
      .map((item, indice) => {
        const beatPorId = beatSfxPorId(item);
        const enSeg = tiempoSfxDesdeItem(item, beatPorId);
        if (enSeg === null) return null;
        const beat = beatPorId || encontrarBeatEnTiempo(enSeg);
        return {
          nombre: String(item.nombre || 'sfx'),
          beatId: beat?.id ?? null,
          enSeg,
          indice,
          sfxOriginal: item,
        };
      })
      .filter(Boolean);
  }

  function actualizarBeats(listaBeats, duracion = 0) {
    beats = normalizarListaBeats(listaBeats);
    duracionExplicita = Math.max(0, Number(duracion) || 0);
    recalcularSfx();
    recalcularDuracionTotal();
    dibujar();
  }

  function actualizarSfx(sfx) {
    listaSfxCruda = Array.isArray(sfx) ? sfx : [];
    recalcularSfx();
    recalcularDuracionTotal();
    dibujar();
  }

  function actualizarQa(qa) {
    mapaEstadoQaPorBeat = new Map();
    const reglas = qa?.reglas || [];
    const prioridad = { fallo: 3, alerta: 2, aprobado: 1 };
    for (const regla of reglas) {
      const alcance = regla?.alcance;
      if (!alcance || alcance === 'global') continue;
      const previo = mapaEstadoQaPorBeat.get(alcance);
      const nuevo = regla.estado;
      if (!previo || (prioridad[nuevo] || 0) > (prioridad[previo] || 0)) {
        mapaEstadoQaPorBeat.set(alcance, nuevo);
      }
    }
    dibujar();
  }

  function mantenerAgujaVisible() {
    if (!contenedorScroll || zoom <= 1) return;
    const xAguja = xDesdeTiempo(tiempoActual);
    const izq = contenedorScroll.scrollLeft;
    const der = izq + anchoViewport;
    const margen = Math.min(80, anchoViewport * 0.15);

    if (xAguja < izq + margen) {
      contenedorScroll.scrollLeft = Math.max(0, xAguja - margen);
    } else if (xAguja > der - margen) {
      contenedorScroll.scrollLeft = Math.max(0, xAguja - anchoViewport + margen);
    }
  }

  function actualizarTiempo(segundos, idBeatActivo = null, reproduciendo = false) {
    tiempoActual = Math.max(0, Number(segundos) || 0);
    if (idBeatActivo !== null) beatActual = idBeatActivo;
    if (reproduciendo) {
      mantenerAgujaVisible();
    }
    dibujar();
  }

  async function cargarAudio(rutaAudio) {
    const seq = ++solicitudAudioSeq;
    picosOnda = null;
    duracionAudio = 0;
    recalcularDuracionTotal();
    dibujar();

    if (!rutaAudio) return;

    try {
      const resp = await fetch(`${rutaAudio}?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) return;
      const buffer = await resp.arrayBuffer();
      if (seq !== solicitudAudioSeq) return;

      const AudioCtxCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtxCtor) return;
      if (!audioCtx) audioCtx = new AudioCtxCtor();

      const decodificado = await audioCtx.decodeAudioData(buffer.slice(0));
      if (seq !== solicitudAudioSeq) return;

      const datosCanal = decodificado.getChannelData(0);
      const cantidadCubetas = 1800;
      const paso = Math.max(1, Math.floor(datosCanal.length / cantidadCubetas));
      const picos = new Float32Array(cantidadCubetas);
      for (let i = 0; i < cantidadCubetas; i += 1) {
        const inicio = i * paso;
        const fin = Math.min(datosCanal.length, inicio + paso);
        let maxAbs = 0;
        for (let j = inicio; j < fin; j += 1) {
          const val = Math.abs(datosCanal[j]);
          if (val > maxAbs) maxAbs = val;
        }
        picos[i] = maxAbs;
      }

      picosOnda = picos;
      duracionAudio = Number(decodificado.duration) || 0;
      recalcularDuracionTotal();
      dibujar();
    } catch {
      if (seq === solicitudAudioSeq) {
        picosOnda = null;
        duracionAudio = 0;
        recalcularDuracionTotal();
        dibujar();
      }
    }
  }

  function tiempoDesdeX(xCanvas) {
    const proporcion = Math.min(1, Math.max(0, xCanvas / Math.max(1, anchoCanvas)));
    return proporcion * duracionTotal;
  }

  function xDesdeTiempo(segundos) {
    if (duracionTotal <= 0) return 0;
    return (Math.min(duracionTotal, Math.max(0, segundos)) / duracionTotal) * anchoCanvas;
  }

  function encontrarBeatEnTiempo(segundos) {
    for (const b of beats) {
      if (segundos >= b.inicio && segundos <= b.fin) {
        return b;
      }
    }
    return beats[beats.length - 1] || null;
  }

  /** Busca un pin SFX dentro de ~8 px en la franja de onda/SFX. */
  function encontrarSfxCercano(xCanvas, yCanvas = null) {
    if (listaSfx.length === 0) return null;
    const yOnda = ALTO_REGLA + ALTO_BEATS + 3;
    if (yCanvas !== null && yCanvas < yOnda - 4) return null;

    let mejor = null;
    let mejorDist = 8;
    for (const sfx of listaSfx) {
      const x = xDesdeTiempo(sfx.enSeg);
      const dist = Math.abs(x - xCanvas);
      if (dist <= mejorDist) {
        mejorDist = dist;
        mejor = sfx;
      }
    }
    return mejor;
  }

  /** Devuelve el beat dueño del pin y el progreso normalizado dentro de él. */
  function obtenerProgresoPin(sfx) {
    const beat = beats.find((item) => String(item.id) === String(sfx.beatId)) || encontrarBeatEnTiempo(sfx.enSeg);
    if (!beat || beat.duracion <= 0) {
      return { beat: null, progreso: 0 };
    }
    return {
      beat,
      progreso: Math.min(1, Math.max(0, (sfx.enSeg - beat.inicio) / beat.duracion)),
    };
  }

  function formatearTooltipSfx(sfx, tiempo = sfx.enSeg) {
    const { beat, progreso } = obtenerProgresoPin({ ...sfx, enSeg: tiempo });
    const etiquetaBeat = beat ? `${beat.id} · ` : '';
    return `SFX: ${sfx.nombre} · ${etiquetaBeat}${formatearTiempoCorto(tiempo)} · ${(progreso * 100).toFixed(1)}%`;
  }

  function calcularPasoReglaSegundos() {
    const pxPorSeg = anchoCanvas / Math.max(0.1, duracionTotal);
    const candidatos = [1, 2, 5, 10, 15, 30, 60];
    for (const paso of candidatos) {
      if (paso * pxPorSeg >= 56) return paso;
    }
    return 60;
  }

  function dibujar() {
    if (!ctx) return;
    ctx.clearRect(0, 0, anchoCanvas, altoCanvas);

    const yBeats = ALTO_REGLA;
    const yOnda = ALTO_REGLA + ALTO_BEATS + 3;
    const altoOnda = Math.max(24, altoCanvas - yOnda - 4);
    const centroOnda = yOnda + altoOnda / 2;

    // Fondos por banda
    ctx.fillStyle = '#090c12';
    ctx.fillRect(0, 0, anchoCanvas, altoCanvas);

    ctx.fillStyle = '#0e131d';
    ctx.fillRect(0, 0, anchoCanvas, ALTO_REGLA);

    ctx.fillStyle = '#121826';
    ctx.fillRect(0, yBeats, anchoCanvas, ALTO_BEATS);

    // 1. Regla de tiempo superior
    const pasoSeg = calcularPasoReglaSegundos();
    const pasoMenor = pasoSeg >= 10 ? pasoSeg / 2 : pasoSeg >= 5 ? 1 : pasoSeg / 2;

    ctx.strokeStyle = '#253147';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, ALTO_REGLA - 0.5);
    ctx.lineTo(anchoCanvas, ALTO_REGLA - 0.5);
    ctx.stroke();

    ctx.font = '10px Consolas, monospace';
    ctx.textBaseline = 'top';

    if (pasoMenor > 0) {
      ctx.strokeStyle = '#1f2a3d';
      for (let t = 0; t <= duracionTotal; t += pasoMenor) {
        const x = Math.round(xDesdeTiempo(t)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, ALTO_REGLA - 4);
        ctx.lineTo(x, ALTO_REGLA);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = '#3c4f70';
    ctx.fillStyle = '#8b9bb4';
    for (let t = 0; t <= duracionTotal + 0.001; t += pasoSeg) {
      const x = Math.round(xDesdeTiempo(t)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, ALTO_REGLA - 8);
      ctx.lineTo(x, ALTO_REGLA);
      ctx.stroke();

      // Guía vertical muy sutil sobre la onda
      ctx.save();
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
      ctx.beginPath();
      ctx.moveTo(x, yOnda);
      ctx.lineTo(x, altoCanvas);
      ctx.stroke();
      ctx.restore();

      const textoMarca = formatearMarcaRegla(t);
      const xTexto = Math.min(anchoCanvas - 34, x + 3);
      ctx.fillText(textoMarca, xTexto, 3);
    }

    // 2. Bloques de beats distribuidos sobre toda la duración
    ctx.font = '600 11px Consolas, monospace';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < beats.length; i += 1) {
      const b = beats[i];
      const x1 = xDesdeTiempo(b.inicio);
      const x2 = xDesdeTiempo(b.fin);
      const ancho = Math.max(2, x2 - x1);
      const colores = obtenerColorEstadoBeat(b.id);
      const esActivo = b.id === beatActual;

      ctx.fillStyle = esActivo ? 'rgba(56, 189, 248, 0.34)' : colores.relleno;
      ctx.fillRect(x1 + 0.5, yBeats + 2, Math.max(1, ancho - 1), ALTO_BEATS - 4);

      if (esActivo) {
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.65)';
        ctx.shadowBlur = 6;
        ctx.strokeRect(x1 + 1, yBeats + 2.5, Math.max(1, ancho - 2), ALTO_BEATS - 5);
        ctx.restore();
      } else {
        ctx.strokeStyle = colores.borde;
        ctx.lineWidth = 1;
        ctx.strokeRect(x1 + 0.5, yBeats + 2, Math.max(1, ancho - 1), ALTO_BEATS - 4);
      }

      if (ancho >= 18) {
        const numeroCorto = String(b.id || i + 1).replace(/^beat_/i, '');
        const etiqueta = ancho >= 56 ? b.id : numeroCorto;
        ctx.fillStyle = esActivo ? '#ffffff' : '#d5e0f0';
        ctx.save();
        ctx.beginPath();
        ctx.rect(x1 + 2, yBeats + 2, Math.max(0, ancho - 4), ALTO_BEATS - 4);
        ctx.clip();
        ctx.fillText(etiqueta, x1 + 5, yBeats + ALTO_BEATS / 2);
        ctx.restore();
      }
    }

    // 3. Pista de audio (forma de onda)
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centroOnda);
    ctx.lineTo(anchoCanvas, centroOnda);
    ctx.stroke();

    if (picosOnda && picosOnda.length > 0) {
      const anchoOnda = duracionAudio > 0 ? xDesdeTiempo(duracionAudio) : anchoCanvas;
      const n = picosOnda.length;
      const anchoBarra = anchoOnda / n;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.58)';
      for (let i = 0; i < n; i += 1) {
        const amp = picosOnda[i] * (altoOnda * 0.45);
        if (amp < 0.5) continue;
        const x = i * anchoBarra;
        ctx.fillRect(x, centroOnda - amp, Math.max(1, anchoBarra - 0.25), amp * 2);
      }
    } else {
      ctx.fillStyle = '#475569';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('Sin audio mezcla.wav (pista vacía)', 10, centroOnda);
    }

    // 4. Pines discretos de SFX sobre la onda
    if (listaSfx.length > 0) {
      for (const sfx of listaSfx) {
        const x = xDesdeTiempo(sfx.enSeg);
        const enArrastre = sfxArrastrando?.pin === sfx;
        ctx.strokeStyle = enArrastre ? 'rgba(56, 189, 248, 0.8)' : 'rgba(251, 191, 36, 0.32)';
        ctx.lineWidth = enArrastre ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(x, yOnda + 2);
        ctx.lineTo(x, altoCanvas - 2);
        ctx.stroke();

        ctx.fillStyle = enArrastre ? '#7dd3fc' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(x, yOnda + 4, enArrastre ? 3.4 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Aguja roja sincronizada
    const xAguja = xDesdeTiempo(tiempoActual);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xAguja, 0);
    ctx.lineTo(xAguja, altoCanvas);
    ctx.stroke();

    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.moveTo(xAguja - 5, 0);
    ctx.lineTo(xAguja + 5, 0);
    ctx.lineTo(xAguja, 7);
    ctx.closePath();
    ctx.fill();
  }

  function obtenerXCanvas(evento) {
    const rect = canvas.getBoundingClientRect();
    return evento.clientX - rect.left;
  }

  function obtenerYCanvas(evento) {
    const rect = canvas.getBoundingClientRect();
    return evento.clientY - rect.top;
  }

  function posicionarTooltip(evento, texto) {
    if (!tooltip || !contenedor) return;
    const rectCont = contenedor.getBoundingClientRect();
    const xRel = evento.clientX - rectCont.left;
    const clampedX = Math.max(76, Math.min(rectCont.width - 76, xRel));
    tooltip.textContent = texto;
    tooltip.style.left = `${clampedX}px`;
    tooltip.classList.remove('oculto');
  }

  function manejarPointerDown(evento) {
    if (evento.button !== 0) return;
    const xCanvas = obtenerXCanvas(evento);
    const sfx = encontrarSfxCercano(xCanvas, obtenerYCanvas(evento));

    // Al tomar un pin no se mueve el playhead ni se cambia de beat.
    if (sfx) {
      sfxArrastrando = {
        pin: sfx,
        nombre: sfx.nombre,
        beatId: sfx.beatId,
        tiempoAnterior: sfx.enSeg,
        sfxOriginal: sfx.sfxOriginal,
      };
      canvas.style.cursor = 'ew-resize';
      canvas.setPointerCapture(evento.pointerId);
      posicionarTooltip(evento, formatearTooltipSfx(sfx));
      return;
    }

    arrastrando = true;
    canvas.setPointerCapture(evento.pointerId);
    const t = tiempoDesdeX(xCanvas);
    tiempoActual = t;
    dibujar();
    alBuscarTiempo(t);
  }

  function manejarPointerMove(evento) {
    const xCanvas = obtenerXCanvas(evento);
    const t = tiempoDesdeX(xCanvas);
    const sfxHover = encontrarSfxCercano(xCanvas, obtenerYCanvas(evento));

    if (sfxArrastrando) {
      const pin = sfxArrastrando.pin;
      const beat =
        beats.find((item) => String(item.id) === String(sfxArrastrando.beatId)) ||
        encontrarBeatEnTiempo(sfxArrastrando.tiempoAnterior);
      const minimo = beat ? beat.inicio : 0;
      const maximo = beat ? beat.fin : duracionTotal;
      pin.enSeg = Math.min(maximo, Math.max(minimo, t));
      pin.beatId = beat?.id ?? pin.beatId;
      canvas.style.cursor = 'ew-resize';
      posicionarTooltip(evento, formatearTooltipSfx(pin));
      dibujar();
      return;
    }

    canvas.style.cursor = sfxHover ? 'ew-resize' : 'pointer';

    const partes = [];
    const beatHover = encontrarBeatEnTiempo(t);
    if (beatHover?.id) partes.push(beatHover.id);
    partes.push(formatearTiempoCorto(t));
    if (sfxHover) partes.push(formatearTooltipSfx(sfxHover));
    posicionarTooltip(evento, partes.join(' · '));

    if (!arrastrando) return;
    tiempoActual = t;
    dibujar();
    alBuscarTiempo(t);
  }

  function manejarPointerUp(evento) {
    if (!arrastrando && !sfxArrastrando) return;
    try {
      canvas.releasePointerCapture(evento.pointerId);
    } catch {
      // Ignorar si ya fue liberado.
    }

    if (sfxArrastrando) {
      const arrastre = sfxArrastrando;
      sfxArrastrando = null;
      canvas.style.cursor = 'pointer';
      const { beat, progreso } = obtenerProgresoPin(arrastre.pin);
      const tiempoNuevo = arrastre.pin.enSeg;

      if (Math.abs(tiempoNuevo - arrastre.tiempoAnterior) > 0.01) {
        alMoverSfx({
          idBeat: arrastre.beatId || beat?.id || null,
          nombre: arrastre.nombre,
          tiempoAnterior: arrastre.tiempoAnterior,
          tiempoNuevo,
          enSegNuevo: Math.round(tiempoNuevo * 100) / 100,
          progresoNuevo: Math.round(progreso * 1000) / 1000,
          sfxOriginal: arrastre.sfxOriginal,
        });
      }
      dibujar();
      return;
    }

    arrastrando = false;
  }

  function manejarPointerLeave() {
    if (tooltip) tooltip.classList.add('oculto');
    if (!arrastrando && !sfxArrastrando) canvas.style.cursor = 'pointer';
  }

  function manejarDblClick(evento) {
    const t = tiempoDesdeX(obtenerXCanvas(evento));
    const beat = encontrarBeatEnTiempo(t);
    if (beat?.id) {
      alSeleccionarBeat(beat.id);
    }
  }

  function manejarWheel(evento) {
    if (!evento.ctrlKey) return;
    evento.preventDefault();
    const factor = evento.deltaY < 0 ? 1.25 : 0.8;
    const rectScroll = (contenedorScroll || contenedor).getBoundingClientRect();
    const xPantalla = evento.clientX - rectScroll.left;
    establecerZoom(zoom * factor, xPantalla);
  }

  canvas.addEventListener('pointerdown', manejarPointerDown);
  canvas.addEventListener('pointermove', manejarPointerMove);
  canvas.addEventListener('pointerup', manejarPointerUp);
  canvas.addEventListener('pointercancel', manejarPointerUp);
  canvas.addEventListener('pointerleave', manejarPointerLeave);
  canvas.addEventListener('dblclick', manejarDblClick);
  (contenedorScroll || canvas).addEventListener('wheel', manejarWheel, { passive: false });

  btnZoomMenos?.addEventListener('click', () => establecerZoom(zoom / 1.35));
  btnZoomMas?.addEventListener('click', () => establecerZoom(zoom * 1.35));
  btnZoomAjustar?.addEventListener('click', () => {
    establecerZoom(1, 0);
    if (contenedorScroll) contenedorScroll.scrollLeft = 0;
  });

  actualizarDimensiones();

  return {
    actualizarBeats,
    actualizarSfx,
    actualizarQa,
    actualizarTiempo,
    cargarAudio,
    dibujar,
    destruir() {
      observadorTamano.disconnect();
      canvas.removeEventListener('pointerdown', manejarPointerDown);
      canvas.removeEventListener('pointermove', manejarPointerMove);
      canvas.removeEventListener('pointerup', manejarPointerUp);
      canvas.removeEventListener('pointercancel', manejarPointerUp);
      canvas.removeEventListener('pointerleave', manejarPointerLeave);
      canvas.removeEventListener('dblclick', manejarDblClick);
      (contenedorScroll || canvas).removeEventListener('wheel', manejarWheel);
    },
  };
}
