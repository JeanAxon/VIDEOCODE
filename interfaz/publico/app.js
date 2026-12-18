// Orquestador principal de la interfaz web local de VIDEOCODE (Modo Director).
// Integra visor 720x1280 escalado, divisores arrastrables, Modo Director (beat + general),
// código avanzado con números de línea, Asistente IA protagonista, QA, línea de tiempo y SSE.

import { crearConsolaTareas } from './modulos/consola_tareas.js';
import { crearDirectorGuion } from './modulos/director_guion.js';
import { crearEditorBeat } from './modulos/editor_beat.js';
import { crearInspectorVivo } from './modulos/inspector_vivo.js';
import { crearLineaTiempo } from './modulos/linea_tiempo.js';
import { crearModalNuevoProyecto } from './modulos/modal_nuevo_proyecto.js';
import { montarPanelIa } from './modulos/panel_ia.js';
import { crearPanelQa } from './modulos/panel_qa.js';
import { crearPuenteIframe } from './modulos/puente_iframe.js';
import { crearVisorEntregables } from './modulos/visor_entregables.js';

const $ = (id) => document.getElementById(id);

const ANCHO_ESCENA = 720;
const ALTO_ESCENA = 1280;

/** Estado compartido de la aplicación. */
const estado = {
  idProyecto: null,
  proyectos: [],
  estadoProyecto: null,
  recursosAudio: { sfx: [], voces: [], musicas: [] },
  estadoEscena: null,
  tiempoActual: 0,
  frameActual: 0,
  duracionTotal: 0,
  fps: 30,
  beatActual: null,
  reproduciendo: false,
  zonaSeguraActiva: false,
  ultimoErrorIframe: null,
  tareaActiva: false,
  operacionCrudActiva: false,
  autoRecargaActivo: true,
  ultimoGuardadoLocal: { ruta: null, en: 0 },
};

function formatearTiempo(segundos) {
  const s = Math.max(0, Number(segundos) || 0);
  const min = Math.floor(s / 60);
  const resto = s - min * 60;
  return `${String(min).padStart(2, '0')}:${resto.toFixed(2).padStart(5, '0')}`;
}

function rutaApiProyecto(idProyecto, sufijo = '') {
  return `/api/proyectos/${encodeURIComponent(idProyecto)}${sufijo}`;
}

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Normaliza defensivamente la lista de beats desde EstadoEscena (prioridad)
 * o desde /estado (tiempos/manifiesto), soportando tInicio/tFin e inicioSeg/finSeg.
 */
function obtenerBeatsNormalizados() {
  const fuente =
    Array.isArray(estado.estadoEscena?.beats) && estado.estadoEscena.beats.length > 0
      ? estado.estadoEscena.beats
      : Array.isArray(estado.estadoProyecto?.tiempos?.beats) &&
          estado.estadoProyecto.tiempos.beats.length > 0
        ? estado.estadoProyecto.tiempos.beats
        : Array.isArray(estado.estadoProyecto?.manifiesto?.beats)
          ? estado.estadoProyecto.manifiesto.beats
          : [];

  let acumulado = 0;
  return fuente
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
        tInicio: inicio,
        tFin: fin,
        inicioSeg: inicio,
        finSeg: fin,
        duracion,
        duracionSeg: duracion,
      };
    });
}

// =========================================================================
// Referencias del DOM
// =========================================================================

const dom = {
  zonaCentral: $('zona-central'),
  divisorVisorEditor: $('divisor-visor-editor'),
  divisorEditorDerecha: $('divisor-editor-derecha'),

  selectorProyecto: $('selector-proyecto'),
  btnNuevoProyecto: $('btn-nuevo-proyecto'),
  insigniaQa: $('insignia-qa'),
  flujoEtapas: $('flujo-etapas'),
  btnFlujoSiguiente: $('btn-flujo-siguiente'),
  btnGenerarAudio: $('btn-generar-audio'),
  chkForzarAudio: $('chk-forzar-audio'),
  btnRenderPreview: $('btn-render-preview'),
  btnPreviewBeat: $('btn-preview-beat'),
  btnAuditoriaQa: $('btn-auditoria-qa'),
  btnRenderVideo: $('btn-render-video'),
  btnSnapshots: $('btn-snapshots'),
  btnEntregables: $('btn-entregables'),
  indicadorEntregables: $('indicador-entregables'),
  btnAutoRecarga: $('btn-auto-recarga'),
  btnZonaSegura: $('btn-zona-segura'),
  botonesPipeline: Array.from(document.querySelectorAll('[data-pipeline="true"]')),

  alertaError: $('alerta-error-iframe'),
  errorOrigen: $('error-iframe-origen'),
  errorUbicacion: $('error-iframe-ubicacion'),
  errorMensaje: $('error-iframe-mensaje'),
  errorPilaDetalles: $('error-iframe-pila-detalles'),
  errorPila: $('error-iframe-pila'),
  btnLimpiarError: $('btn-limpiar-error'),

  marcoVisorContenedor: $('marco-visor-contenedor'),
  marcoVisor916: $('marco-visor-9-16'),
  visorIframe: $('visor-escena'),
  indicadorTiempo: $('indicador-tiempo'),
  indicadorFrame: $('indicador-frame'),
  indicadorBeat: $('indicador-beat'),
  indicadorFuenteTiempos: $('indicador-fuente-tiempos'),
  btnPlayPausa: $('btn-play-pausa'),
  btnInicioBeat: $('btn-inicio-beat'),
  btnFrameAnterior: $('btn-frame-anterior'),
  btnFrameSiguiente: $('btn-frame-siguiente'),
  btnRecargarBeat: $('btn-recargar-beat'),
  btnRecargarEscena: $('btn-recargar-escena'),
  btnBeatAgregar: $('btn-beat-agregar'),
  btnBeatDuplicar: $('btn-beat-duplicar'),
  btnBeatMoverIzq: $('btn-beat-mover-izq'),
  btnBeatMoverDer: $('btn-beat-mover-der'),
  btnBeatEliminar: $('btn-beat-eliminar'),

  tabsCentral: Array.from(document.querySelectorAll('[data-panel-central]')),
  panelCentralDirector: $('panel-central-director'),
  panelCentralGeneral: $('panel-central-general'),
  panelCentralCodigo: $('panel-central-codigo'),
  panelCentralVivo: $('panel-central-vivo'),
  etiquetaTabDirector: $('etiqueta-tab-director'),

  tabsDerecha: Array.from(document.querySelectorAll('[data-panel-derecho]')),
  panelDerechaIa: $('panel-derecha-ia'),
  panelDerechaQa: $('panel-derecha-qa'),
  etiquetaTabQa: $('etiqueta-tab-qa'),

  modalNuevoProyecto: $('modal-nuevo-proyecto'),
  btnCerrarNuevoProyecto: $('btn-cerrar-nuevo-proyecto'),
  formNuevoProyecto: $('form-nuevo-proyecto'),
  inputNpTitulo: $('input-np-titulo'),
  inputNpId: $('input-np-id'),
  inputNpDescripcion: $('input-np-descripcion'),
  inputNpBeats: $('input-np-beats'),
  selectNpEntorno: $('select-np-entorno'),
  selectNpVoz: $('select-np-voz'),
  selectNpMusica: $('select-np-musica'),
  chkNpAbrirIa: $('chk-np-abrir-ia'),
  btnCrearProyecto: $('btn-crear-proyecto'),
  avisoNuevoProyecto: $('aviso-nuevo-proyecto'),

  modalSnapshots: $('modal-snapshots'),
  btnCerrarSnapshots: $('btn-cerrar-snapshots'),
  modalEntregables: $('modal-entregables'),
  btnCerrarEntregables: $('btn-cerrar-entregables'),
  cuerpoEntregables: $('cuerpo-entregables'),
  etiquetaProyectoEntregables: $('entregables-proyecto'),
  formCrearSnapshot: $('form-crear-snapshot'),
  inputSnapEtiqueta: $('input-snap-etiqueta'),
  inputSnapDescripcion: $('input-snap-descripcion'),
  avisoSnapshots: $('aviso-snapshots'),
  listaSnapshots: $('lista-snapshots'),
};

// =========================================================================
// Escalado exacto 720x1280 en el visor 9:16
// =========================================================================

function actualizarEscalaVisor() {
  if (!dom.marcoVisorContenedor || !dom.marcoVisor916 || !dom.visorIframe) return;
  const estilos = window.getComputedStyle(dom.marcoVisorContenedor);
  const padX =
    (Number.parseFloat(estilos.paddingLeft) || 0) +
    (Number.parseFloat(estilos.paddingRight) || 0);
  const padY =
    (Number.parseFloat(estilos.paddingTop) || 0) +
    (Number.parseFloat(estilos.paddingBottom) || 0);

  const anchoDisponible = Math.max(40, dom.marcoVisorContenedor.clientWidth - padX);
  const altoDisponible = Math.max(70, dom.marcoVisorContenedor.clientHeight - padY);

  const escala = Math.min(anchoDisponible / ANCHO_ESCENA, altoDisponible / ALTO_ESCENA);
  const anchoEscalado = Math.max(1, Math.floor(ANCHO_ESCENA * escala));
  const altoEscalado = Math.max(1, Math.floor(ALTO_ESCENA * escala));

  dom.marcoVisor916.style.width = `${anchoEscalado}px`;
  dom.marcoVisor916.style.height = `${altoEscalado}px`;
  dom.visorIframe.style.transform = `scale(${escala})`;
}

if (dom.marcoVisorContenedor) {
  const observadorVisor = new ResizeObserver(() => {
    actualizarEscalaVisor();
  });
  observadorVisor.observe(dom.marcoVisorContenedor);
  actualizarEscalaVisor();
}

// =========================================================================
// Divisores verticales arrastrables entre las 3 columnas
// =========================================================================

function inicializarDivisoresColumnas() {
  if (!dom.zonaCentral || !dom.divisorVisorEditor || !dom.divisorEditorDerecha) return;

  let anchoVisor = 330;
  let anchoDerecha = 345;
  const MIN_VISOR = 230;
  const MAX_VISOR = 560;
  const MIN_DERECHA = 270;
  const MAX_DERECHA = 540;
  const MIN_CENTRAL = 300;

  function aplicarColumnas() {
    const anchoTotal = dom.zonaCentral.clientWidth || window.innerWidth;
    const maxVisorEfectivo = Math.min(MAX_VISOR, anchoTotal - anchoDerecha - MIN_CENTRAL - 10);
    const maxDerechaEfectivo = Math.min(MAX_DERECHA, anchoTotal - anchoVisor - MIN_CENTRAL - 10);

    anchoVisor = Math.max(MIN_VISOR, Math.min(Math.max(MIN_VISOR, maxVisorEfectivo), anchoVisor));
    anchoDerecha = Math.max(
      MIN_DERECHA,
      Math.min(Math.max(MIN_DERECHA, maxDerechaEfectivo), anchoDerecha)
    );

    dom.zonaCentral.style.gridTemplateColumns = `${Math.round(anchoVisor)}px 5px minmax(${MIN_CENTRAL}px, 1fr) 5px ${Math.round(anchoDerecha)}px`;
  }

  function configurarArrastre(divisor, lado) {
    divisor.addEventListener('pointerdown', (evento) => {
      if (evento.button !== 0) return;
      evento.preventDefault();
      divisor.setPointerCapture(evento.pointerId);
      divisor.classList.add('activo');
      dom.zonaCentral.classList.add('redimensionando');

      const xInicial = evento.clientX;
      const visorInicial = anchoVisor;
      const derechaInicial = anchoDerecha;

      const alMover = (ev) => {
        const delta = ev.clientX - xInicial;
        if (lado === 'izquierda') {
          anchoVisor = visorInicial + delta;
        } else {
          anchoDerecha = derechaInicial - delta;
        }
        aplicarColumnas();
      };

      const alSoltar = (ev) => {
        divisor.classList.remove('activo');
        dom.zonaCentral.classList.remove('redimensionando');
        try {
          divisor.releasePointerCapture(ev.pointerId);
        } catch {
          // Ignorar si ya fue liberado.
        }
        divisor.removeEventListener('pointermove', alMover);
        divisor.removeEventListener('pointerup', alSoltar);
        divisor.removeEventListener('pointercancel', alSoltar);
      };

      divisor.addEventListener('pointermove', alMover);
      divisor.addEventListener('pointerup', alSoltar);
      divisor.addEventListener('pointercancel', alSoltar);
    });
  }

  configurarArrastre(dom.divisorVisorEditor, 'izquierda');
  configurarArrastre(dom.divisorEditorDerecha, 'derecha');
  window.addEventListener('resize', aplicarColumnas);
  aplicarColumnas();
}

inicializarDivisoresColumnas();

// =========================================================================
// Navegación de pestañas (Central y Derecha)
// =========================================================================

function activarPestanaCentral(objetivo) {
  for (const t of dom.tabsCentral) {
    t.classList.toggle('activa', t.dataset.panelCentral === objetivo);
  }
  dom.panelCentralDirector.classList.toggle('oculto', objetivo !== 'director');
  dom.panelCentralGeneral.classList.toggle('oculto', objetivo !== 'general');
  dom.panelCentralCodigo.classList.toggle('oculto', objetivo !== 'codigo');
  dom.panelCentralVivo?.classList.toggle('oculto', objetivo !== 'vivo');
  if (objetivo === 'vivo') {
    inspectorVivo?.sincronizarDesdeEscena();
  }
}

function activarPestanaDerecha(objetivo) {
  for (const t of dom.tabsDerecha) {
    t.classList.toggle('activa', t.dataset.panelDerecho === objetivo);
  }
  dom.panelDerechaIa.classList.toggle('oculto', objetivo !== 'ia');
  dom.panelDerechaQa.classList.toggle('oculto', objetivo !== 'qa');
}

for (const tab of dom.tabsCentral) {
  tab.addEventListener('click', () => activarPestanaCentral(tab.dataset.panelCentral));
}

for (const tab of dom.tabsDerecha) {
  tab.addEventListener('click', () => activarPestanaDerecha(tab.dataset.panelDerecho));
}

// =========================================================================
// Telemetría, errores y sincronización de estado
// =========================================================================

function actualizarEtiquetaTabQa() {
  if (!dom.etiquetaTabQa) return;
  const resumen = estado.estadoProyecto?.qa?.resumen;
  if (!resumen) {
    dom.etiquetaTabQa.textContent = '--/--';
    return;
  }
  const alertasBeat = (estado.estadoProyecto?.qa?.reglas || []).filter(
    (r) => r.alcance === estado.beatActual && (r.estado === 'alerta' || r.estado === 'fallo')
  ).length;
  dom.etiquetaTabQa.textContent =
    alertasBeat > 0
      ? `${resumen.puertas_aprobadas}/${resumen.puertas_totales} · ${alertasBeat}!`
      : `${resumen.puertas_aprobadas}/${resumen.puertas_totales}`;
}

function actualizarTelemetriaVisor() {
  if (dom.indicadorTiempo) {
    dom.indicadorTiempo.textContent = `${formatearTiempo(estado.tiempoActual)} / ${formatearTiempo(estado.duracionTotal)}`;
  }
  if (dom.indicadorFrame) {
    dom.indicadorFrame.textContent = `f: ${estado.frameActual}`;
  }
  if (dom.indicadorBeat) {
    dom.indicadorBeat.textContent = `beat: ${estado.beatActual || '—'}`;
  }
  if (dom.indicadorFuenteTiempos) {
    const fuente =
      estado.estadoEscena?.fuenteTiempos ||
      estado.estadoProyecto?.tiempos?.fuente ||
      estado.estadoProyecto?.qa?.fuenteTiempos ||
      '—';
    dom.indicadorFuenteTiempos.textContent = fuente;
  }
  if (dom.btnPlayPausa) {
    dom.btnPlayPausa.textContent = estado.reproduciendo ? '⏸' : '▶';
    dom.btnPlayPausa.title = estado.reproduciendo ? 'Pausar (Espacio)' : 'Reproducir (Espacio)';
  }
  if (dom.btnZonaSegura) {
    dom.btnZonaSegura.classList.toggle('activo', Boolean(estado.zonaSeguraActiva));
    dom.btnZonaSegura.setAttribute('aria-pressed', String(Boolean(estado.zonaSeguraActiva)));
  }
  actualizarEtiquetaTabQa();
}

let panelIa = null;
let inspectorVivo = null;

function mostrarErrorIframe(datosError) {
  estado.ultimoErrorIframe = datosError ? { ...datosError, recibidoEn: Date.now() } : null;
  panelIa?.sincronizarContexto();

  if (!datosError) {
    dom.alertaError.classList.add('oculto');
    return;
  }

  dom.alertaError.classList.remove('oculto');
  dom.errorOrigen.textContent = `Error (${datosError.origen || 'runtime'})`;
  const ubicacion = [datosError.archivo, datosError.linea, datosError.columna]
    .filter((v) => v !== undefined && v !== null && v !== '')
    .join(':');
  dom.errorUbicacion.textContent = ubicacion;
  dom.errorMensaje.textContent = datosError.mensaje || 'Error desconocido en la escena.';

  if (datosError.pila) {
    dom.errorPila.textContent = datosError.pila;
    dom.errorPilaDetalles.classList.remove('oculto');
  } else {
    dom.errorPila.textContent = '';
    dom.errorPilaDetalles.classList.add('oculto');
  }
}

function actualizarBotonesPipeline(deshabilitar) {
  estado.tareaActiva = Boolean(deshabilitar);
  for (const btn of dom.botonesPipeline) {
    btn.disabled = estado.tareaActiva;
  }
  if (dom.selectorProyecto) {
    dom.selectorProyecto.disabled = estado.tareaActiva;
  }
  if (dom.btnNuevoProyecto) {
    dom.btnNuevoProyecto.disabled = estado.tareaActiva;
  }
  actualizarBotonesCrudBeats();
}

/** Habilita los controles CRUD según el beat activo, el total de beats y las tareas en curso. */
function actualizarBotonesCrudBeats() {
  const beats = obtenerBeatsNormalizados();
  const indice = beats.findIndex((beat) => beat.id === estado.beatActual);
  const bloqueado = !estado.idProyecto || estado.tareaActiva || estado.operacionCrudActiva;
  const sinBeat = !estado.beatActual || beats.length === 0;

  if (dom.btnBeatAgregar) dom.btnBeatAgregar.disabled = bloqueado;
  if (dom.btnBeatDuplicar) dom.btnBeatDuplicar.disabled = bloqueado || sinBeat;
  if (dom.btnBeatMoverIzq) dom.btnBeatMoverIzq.disabled = bloqueado || sinBeat || indice <= 0;
  if (dom.btnBeatMoverDer) {
    dom.btnBeatMoverDer.disabled = bloqueado || sinBeat || indice < 0 || indice >= beats.length - 1;
  }
  if (dom.btnBeatEliminar) dom.btnBeatEliminar.disabled = bloqueado || sinBeat || beats.length <= 1;
  if (dom.btnFlujoSiguiente && !dom.btnFlujoSiguiente.dataset.idEtapaFlujo) {
    dom.btnFlujoSiguiente.disabled = bloqueado;
  }
}

function sincronizarBeatActivo(nuevoBeat) {
  if (!nuevoBeat || nuevoBeat === estado.beatActual) {
    actualizarBotonesCrudBeats();
    return;
  }
  estado.beatActual = nuevoBeat;
  actualizarBotonesCrudBeats();
  actualizarTelemetriaVisor();
  directorGuion.actualizarBeat(nuevoBeat);
  editorBeat.actualizarBeat(nuevoBeat);
  panelQa.actualizarBeat(nuevoBeat);
  panelIa?.sincronizarContexto();
  inspectorVivo?.actualizarBeat(nuevoBeat);
  lineaTiempo.actualizarTiempo(estado.tiempoActual, nuevoBeat, estado.reproduciendo);
}

function aplicarEstadoEscena(estadoEscena) {
  if (!estadoEscena) return;
  estado.estadoEscena = estadoEscena;
  if (typeof estadoEscena.fps === 'number' && estadoEscena.fps > 0) {
    estado.fps = estadoEscena.fps;
  }
  if (typeof estadoEscena.duracionTotal === 'number') {
    estado.duracionTotal = estadoEscena.duracionTotal;
  }
  if (typeof estadoEscena.tiempoActual === 'number') {
    estado.tiempoActual = estadoEscena.tiempoActual;
  }
  if (typeof estadoEscena.frameActual === 'number') {
    estado.frameActual = estadoEscena.frameActual;
  }
  if (typeof estadoEscena.reproduciendo === 'boolean') {
    estado.reproduciendo = estadoEscena.reproduciendo;
  }
  if (typeof estadoEscena.zonaSeguraActiva === 'boolean') {
    estado.zonaSeguraActiva = estadoEscena.zonaSeguraActiva;
  }

  const beats = obtenerBeatsNormalizados();
  const maxFin = beats.reduce((acc, b) => Math.max(acc, b.finSeg || 0), 0);
  if (maxFin > estado.duracionTotal) {
    estado.duracionTotal = maxFin;
  }
  lineaTiempo.actualizarBeats(beats, estado.duracionTotal);
  panelQa.actualizarDatos({ beats });

  const beatDetectado = estadoEscena.beatActual || beats[0]?.id || estado.beatActual;
  if (beatDetectado) {
    sincronizarBeatActivo(beatDetectado);
  }
  actualizarTelemetriaVisor();
  lineaTiempo.actualizarTiempo(estado.tiempoActual, estado.beatActual, estado.reproduciendo);
}

// =========================================================================
// Instancias de módulos
// =========================================================================

const consolaTareas = crearConsolaTareas({
  seccionConsola: $('consola-tareas'),
  btnAlternar: $('btn-alternar-consola'),
  estadoEl: $('consola-estado'),
  rellenoProgresoEl: $('consola-relleno-progreso'),
  porcentajeEl: $('consola-porcentaje'),
  detalleEl: $('consola-detalle'),
  btnCancelar: $('btn-cancelar-tarea'),
  contenedorLogs: $('consola-logs'),
  alCambiarEstadoActivo: (activa) => actualizarBotonesPipeline(activa),
});

/** EventSource del stream de cambios del proyecto seleccionado. */
let fuenteCambios = null;

function registrarGuardadoLocal(ruta) {
  estado.ultimoGuardadoLocal = { ruta: ruta || null, en: Date.now() };
}

/** Busca en el guion el beat al que pertenece un SFX movido en la línea de tiempo. */
function obtenerBeatGuion(idBeat) {
  const guion = estado.estadoProyecto?.guion;
  const beats = Array.isArray(guion) ? guion : guion?.beats;
  if (!Array.isArray(beats)) return null;
  return (
    beats.find((beat, indice) => {
      const id = beat?.id || beat?.idBeat || `beat_${String(indice + 1).padStart(2, '0')}`;
      return String(id) === String(idBeat);
    }) || null
  );
}

/** Listas de SFX admitidas dentro de un beat del guion. */
function obtenerListasSfxDelBeat(beat) {
  return [
    beat?.sfx,
    beat?.sfxs,
    beat?.efectos,
    beat?.audio?.sfx,
    beat?.audio?.efectos,
    beat?.sfxBeat,
  ].filter(Array.isArray);
}

/** Tiempo absoluto de un SFX del guion, según use enSeg o enProgreso. */
function tiempoSfxGuion(item, beatNormalizado) {
  if (Number.isFinite(Number(item?.enSeg))) return Number(item.enSeg);
  if (Number.isFinite(Number(item?.enProgreso)) && beatNormalizado) {
    return beatNormalizado.inicio + Number(item.enProgreso) * beatNormalizado.duracion;
  }
  return Number.NaN;
}

/** Localiza el SFX por nombre y tiempo más cercano, usando el índice como refuerzo. */
function localizarSfxGuion({ idBeat, nombre, tiempoAnterior, sfxOriginal }) {
  const beat = obtenerBeatGuion(idBeat);
  if (!beat) return null;
  const beatNormalizado = obtenerBeatsNormalizados().find((item) => item.id === idBeat) || null;
  let mejor = null;
  let mejorDistancia = Infinity;

  for (const lista of obtenerListasSfxDelBeat(beat)) {
    for (let indice = 0; indice < lista.length; indice += 1) {
      const item = lista[indice];
      if (!item || typeof item !== 'object') continue;
      const coincideNombre = String(item.nombre ?? '') === String(nombre ?? '');
      const esMismoIndice = Number.isInteger(sfxOriginal?.indice) && sfxOriginal.indice === indice;
      if (!coincideNombre && !esMismoIndice && item !== sfxOriginal) continue;

      const tiempo = tiempoSfxGuion(item, beatNormalizado);
      const distancia = Number.isFinite(tiempo) ? Math.abs(tiempo - tiempoAnterior) : Infinity;
      const distanciaEfectiva = esMismoIndice && coincideNombre ? 0 : distancia;
      if (mejor === null || distanciaEfectiva < mejorDistancia) {
        mejorDistancia = distanciaEfectiva;
        mejor = item;
      }
    }
  }
  return mejor;
}

const visorEntregables = crearVisorEntregables({
  modal: dom.modalEntregables,
  cuerpo: dom.cuerpoEntregables,
  btnAbrir: dom.btnEntregables,
  btnCerrar: dom.btnCerrarEntregables,
  etiquetaProyecto: dom.etiquetaProyectoEntregables,
  indicador: dom.indicadorEntregables,
});

const panelQa = crearPanelQa({
  insigniaQa: dom.insigniaQa,
  gridMetricas: $('metricas-qa-grid'),
  contenidoQa: $('contenido-qa'),
  btnSubtabBeat: $('subtab-qa-beat'),
  btnSubtabPuertas: $('subtab-qa-puertas'),
  alPedirCorregirQa: (resumen) => {
    activarPestanaDerecha('ia');
    panelIa?.enfocarParaCorregirQa(resumen);
  },
});

const lineaTiempo = crearLineaTiempo({
  contenedor: $('contenedor-linea-tiempo'),
  contenedorScroll: $('scroll-linea-tiempo'),
  canvas: $('canvas-linea-tiempo'),
  tooltip: $('tooltip-linea-tiempo'),
  indicadorZoom: $('indicador-zoom-lt'),
  resumenBeats: $('lt-resumen-beats'),
  btnZoomMenos: $('btn-zoom-menos'),
  btnZoomMas: $('btn-zoom-mas'),
  btnZoomAjustar: $('btn-zoom-ajustar'),
  alBuscarTiempo: (segundos) => {
    puenteIframe.irATiempo(segundos).catch(() => {});
  },
  alSeleccionarBeat: (idBeat) => {
    puenteIframe.irABeat(idBeat).catch(() => {});
  },
  alMoverSfx: async (movimiento) => {
    if (!estado.idProyecto) return;
    const { idBeat, nombre, enSegNuevo, progresoNuevo } = movimiento;
    try {
      const guion = estado.estadoProyecto?.guion;
      if (!guion) throw new Error('El proyecto no tiene guion.json cargado.');
      const sfx = localizarSfxGuion(movimiento);
      if (!sfx) {
        consolaTareas.agregarLinea(
          'stderr',
          `[SFX] No se encontró "${nombre}" en ${idBeat || 'beat desconocido'}.`
        );
        return;
      }

      const enSegRedondeado = Math.round(Number(enSegNuevo) * 100) / 100;
      const progresoRedondeado = Math.min(
        1,
        Math.max(0, Math.round(Number(progresoNuevo) * 1000) / 1000)
      );
      if (Object.prototype.hasOwnProperty.call(sfx, 'enSeg')) {
        sfx.enSeg = enSegRedondeado;
      } else if (Object.prototype.hasOwnProperty.call(sfx, 'enProgreso')) {
        sfx.enProgreso = progresoRedondeado;
      } else {
        sfx.enSeg = enSegRedondeado;
      }

      const contenido = JSON.stringify(guion, null, 2);
      const resp = await fetch(rutaApiProyecto(estado.idProyecto, '/archivo'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        // Se incluyen los alias habituales del contrato para máxima compatibilidad.
        body: JSON.stringify({
          ruta: 'guion.json',
          rutaArchivo: 'guion.json',
          archivo: 'guion.json',
          contenido,
          contenidoArchivo: contenido,
        }),
      });
      const datosGuardado = await resp.json().catch(() => ({}));
      if (!resp.ok || datosGuardado.ok === false) {
        throw new Error(datosGuardado.error || `HTTP ${resp.status}`);
      }

      registrarGuardadoLocal('guion.json');
      await refrescarEstadoProyecto({ forzarDirector: true });
      consolaTareas.agregarLinea(
        'sistema',
        `[SFX] ${nombre} movido a ${formatearTiempo(enSegRedondeado)} ` +
          `(${(progresoRedondeado * 100).toFixed(1)}%) en ${idBeat || 'beat'}.`
      );
    } catch (err) {
      consolaTareas.establecerExpandida(true);
      consolaTareas.agregarLinea('stderr', `[SFX] Error al mover ${nombre}: ${err.message}`);
    }
  },
});

/** Beat al que debe ir el visor cuando termina de cargar la escena tras un cambio de beats. */
let beatPendienteTrasRecarga = null;

const puenteIframe = crearPuenteIframe({
  iframe: dom.visorIframe,
  alRecibirListo: (estadoEscena) => {
    mostrarErrorIframe(null);
    aplicarEstadoEscena(estadoEscena);
    inspectorVivo?.actualizarBeat(estado.beatActual);
    if (beatPendienteTrasRecarga) {
      const destino = beatPendienteTrasRecarga;
      beatPendienteTrasRecarga = null;
      sincronizarBeatActivo(destino);
      puenteIframe.irABeat(destino).catch(() => {});
    }
  },
  alRecibirTiempo: (datos) => {
    estado.tiempoActual = Number(datos.tiempoActual) || 0;
    estado.frameActual = Number(datos.frameActual) || 0;
    if (typeof datos.duracionTotal === 'number') {
      estado.duracionTotal = datos.duracionTotal;
    }
    if (typeof datos.reproduciendo === 'boolean') {
      estado.reproduciendo = datos.reproduciendo;
    }
    if (datos.beatActual && datos.beatActual !== estado.beatActual) {
      sincronizarBeatActivo(datos.beatActual);
    }
    actualizarTelemetriaVisor();
    lineaTiempo.actualizarTiempo(estado.tiempoActual, estado.beatActual, estado.reproduciendo);
  },
  alCambiarBeat: (datos) => {
    if (datos.estado) {
      aplicarEstadoEscena(datos.estado);
    }
    if (datos.beatActual) {
      sincronizarBeatActivo(datos.beatActual);
    }
  },
  alRecibirEstado: (estadoEscena) => {
    aplicarEstadoEscena(estadoEscena);
  },
  alRecibirError: (datosError) => {
    mostrarErrorIframe(datosError);
  },
  obtenerContextoAtajos: () => ({
    reproduciendo: estado.reproduciendo,
    tiempoActual: estado.tiempoActual,
    fps: estado.fps,
    beatActual: estado.beatActual,
  }),
  alAvisoAutoplay: (mensaje) => {
    consolaTareas.agregarLinea('stderr', `[AUDIO] ${mensaje}`);
  },
});

const editorBeat = crearEditorBeat({
  areaCodigo: $('area-codigo'),
  numerosLineaEl: $('numeros-linea'),
  posicionCursorEl: $('posicion-cursor-editor'),
  totalLineasEl: $('total-lineas-editor'),
  rutaArchivoEl: $('ruta-archivo-editor'),
  indicadorSucioEl: $('indicador-sucio'),
  avisoEditorEl: $('aviso-editor'),
  etiquetaTabBeatEl: $('etiqueta-tab-beat'),
  selectorUtileriaEl: $('selector-utileria'),
  btnGuardarEl: $('btn-guardar-editor'),
  botonesTabs: Array.from(document.querySelectorAll('[data-modo-editor]')),
  alGuardarBeat: async (idBeat) => {
    await recargarBeatActivo(false, idBeat);
  },
  alGuardarUtileria: async (idBeat) => {
    await recargarBeatActivo(true, idBeat);
  },
  alGuardarGuion: async () => {
    await refrescarEstadoProyecto({ forzarDirector: true });
  },
  alGuardarArchivo: registrarGuardadoLocal,
});

const directorGuion = crearDirectorGuion({
  panelDirector: dom.panelCentralDirector,
  panelGeneral: dom.panelCentralGeneral,
  etiquetaTabDirector: dom.etiquetaTabDirector,
  alGuardarGuion: async () => {
    await refrescarEstadoProyecto({ forzarDirector: true });
    await editorBeat.recargarArchivoActual();
  },
  alGuardarYActualizarAudio: async () => {
    await refrescarEstadoProyecto({ forzarDirector: true });
    await editorBeat.recargarArchivoActual();
    await lanzarTareaPipeline('generar_audio', { forzar: false }, 'Generar Audio');
  },
  alGuardarArchivo: registrarGuardadoLocal,
  alIrABeat: (idBeat) => {
    puenteIframe.irABeat(idBeat).catch(() => {});
  },
  alPedirCambioVisualIa: (idBeat) => {
    activarPestanaDerecha('ia');
    panelIa?.enfocarParaCambioVisual(idBeat);
  },
});

// =========================================================================
// Acciones principales
// =========================================================================

async function recargarBeatActivo(forzarRecargaPagina = false, idBeatExplicito = null) {
  const idBeat = idBeatExplicito || estado.beatActual;
  if (!idBeat) {
    recargarEscenaCompleta();
    return;
  }
  mostrarErrorIframe(null);
  try {
    await puenteIframe.recargarBeat({
      idBeat,
      forzarRecargaPagina: Boolean(forzarRecargaPagina),
    });
  } catch {
    if (forzarRecargaPagina) {
      recargarEscenaCompleta();
    }
  }
}

function recargarEscenaCompleta() {
  if (!estado.idProyecto) return;
  mostrarErrorIframe(null);
  puenteIframe.cargarEscena(`/proyectos/${estado.idProyecto}/index.html?t=${Date.now()}`);
}

async function cargarRecursosAudioProyecto(idProyecto) {
  try {
    const resp = await fetch(rutaApiProyecto(idProyecto, '/recursos-audio'), { cache: 'no-store' });
    if (!resp.ok) return { sfx: [], voces: [], musicas: [] };
    const datos = await resp.json();
    return {
      sfx: Array.isArray(datos.sfx) ? datos.sfx : [],
      voces: Array.isArray(datos.voces) ? datos.voces : [],
      musicas: Array.isArray(datos.musicas) ? datos.musicas : [],
    };
  } catch {
    return { sfx: [], voces: [], musicas: [] };
  }
}

async function refrescarEstadoProyecto({
  recargarOnda = false,
  forzarDirector = false,
  descartarEscena = false,
} = {}) {
  if (!estado.idProyecto) return null;
  const resp = await fetch(rutaApiProyecto(estado.idProyecto, '/estado'), { cache: 'no-store' });
  const datos = await resp.json();
  if (!resp.ok) {
    throw new Error(datos.error || `Error al cargar estado (${resp.status})`);
  }

  estado.estadoProyecto = datos;
  visorEntregables.actualizarIndicadorDesdeEstado(datos);
  estado.fps = Number(datos.tiempos?.fps || datos.manifiesto?.fps) || 30;

  // Tras cambiar beats, el estado del iframe aún describe la escena anterior.
  if (descartarEscena) {
    estado.estadoEscena = null;
  }

  const beats = obtenerBeatsNormalizados();
  const maxFin = beats.reduce((acc, b) => Math.max(acc, b.finSeg || 0), 0);
  estado.duracionTotal = Math.max(
    Number(datos.tiempos?.duracionTotal ?? datos.tiempos?.duracionTotalSeg) || 0,
    maxFin,
    estado.duracionTotal || 0
  );

  if (!estado.beatActual && beats.length > 0) {
    estado.beatActual = beats[0].id;
  } else if (!estado.beatActual && datos.archivos?.beats?.length > 0) {
    estado.beatActual = datos.archivos.beats[0].replace(/\.js$/i, '');
  }

  panelQa.actualizarDatos({
    idProyecto: estado.idProyecto,
    qa: datos.qa,
    guion: datos.guion,
    tiempos: datos.tiempos,
    beats,
    beat: estado.beatActual,
  });
  directorGuion.actualizarDatos({
    idProyecto: estado.idProyecto,
    guion: datos.guion,
    manifiesto: datos.manifiesto,
    tiempos: datos.tiempos,
    recursosAudio: estado.recursosAudio,
    beat: estado.beatActual,
    forzarReemplazo: forzarDirector,
  });
  lineaTiempo.actualizarQa(datos.qa);
  lineaTiempo.actualizarSfx(datos.tiempos?.sfx || []);
  lineaTiempo.actualizarBeats(beats, estado.duracionTotal);
  actualizarTelemetriaVisor();
  actualizarBotonesCrudBeats();
  renderizarFlujoTrabajo(datos.flujoTrabajo);
  panelIa?.sincronizarContexto();

  if (recargarOnda) {
    await lineaTiempo.cargarAudio(datos.audioDisponible ? datos.rutaAudio : null);
  }

  return datos;
}

// =========================================================================
// Barra de flujo de trabajo
// =========================================================================

const ETIQUETAS_FLUJO = {
  guion: 'Guion',
  escena: 'Escena 3D',
  audio: 'Audio',
  qa: 'QA',
  render: 'Render',
};

/** Dibuja las cinco etapas del flujo con su semáforo y el siguiente paso recomendado. */
function renderizarFlujoTrabajo(flujoTrabajo) {
  if (!dom.flujoEtapas) return;

  const etapas =
    Array.isArray(flujoTrabajo?.etapas) && flujoTrabajo.etapas.length > 0
      ? flujoTrabajo.etapas
      : Object.keys(ETIQUETAS_FLUJO).map((id, indice) => ({
          id,
          numero: indice + 1,
          etiqueta: ETIQUETAS_FLUJO[id],
          estado: 'pendiente',
          detalle: '',
        }));

  dom.flujoEtapas.innerHTML = etapas
    .map((etapa) => {
      const id = etapa?.id || '';
      const numero = Number.isFinite(Number(etapa?.numero)) ? `${etapa.numero}.` : '';
      const etiqueta = etapa?.etiqueta || ETIQUETAS_FLUJO[id] || id;
      const estadoPill = ['listo', 'desactualizado', 'alerta', 'fallo', 'pendiente'].includes(
        etapa?.estado
      )
        ? etapa.estado
        : 'pendiente';
      const detalle = etapa?.detalle || `${numero} ${etiqueta}`.trim();
      return `<button type="button" class="etapa-flujo estado-${estadoPill}" data-etapa-flujo="${escaparHtml(id)}" title="${escaparHtml(detalle)}"><span class="punto-flujo" aria-hidden="true"></span>${numero ? `<span class="numero-flujo">${escaparHtml(numero)}</span>` : ''}<span>${escaparHtml(etiqueta)}</span></button>`;
    })
    .join('');

  const siguiente = flujoTrabajo?.siguientePaso;
  if (!dom.btnFlujoSiguiente) return;
  if (siguiente?.id) {
    dom.btnFlujoSiguiente.dataset.idEtapaFlujo = siguiente.id;
    dom.btnFlujoSiguiente.textContent = `Siguiente: ${siguiente.etiqueta || ETIQUETAS_FLUJO[siguiente.id] || siguiente.id}`;
    dom.btnFlujoSiguiente.title = siguiente.motivo || 'Siguiente paso recomendado';
    dom.btnFlujoSiguiente.disabled = estado.tareaActiva || estado.operacionCrudActiva;
  } else {
    delete dom.btnFlujoSiguiente.dataset.idEtapaFlujo;
    dom.btnFlujoSiguiente.textContent = 'Proyecto al día ✓';
    dom.btnFlujoSiguiente.title = 'No hay pasos pendientes';
    dom.btnFlujoSiguiente.disabled = true;
  }
}

/** Ejecuta la acción asociada a una etapa del flujo (o al siguiente paso recomendado). */
function ejecutarAccionFlujo(idEtapa) {
  if (!idEtapa || estado.tareaActiva || estado.operacionCrudActiva) return;
  const etapa = (estado.estadoProyecto?.flujoTrabajo?.etapas || []).find(
    (item) => item.id === idEtapa
  );
  const estadoEtapa = etapa?.estado || 'pendiente';

  if (idEtapa === 'guion') {
    activarPestanaCentral('general');
  } else if (idEtapa === 'escena') {
    activarPestanaCentral('director');
  } else if (idEtapa === 'audio') {
    lanzarTareaPipeline('generar_audio', { forzar: false }, 'Generar Audio');
  } else if (idEtapa === 'qa') {
    if (estadoEtapa === 'pendiente' || estadoEtapa === 'desactualizado') {
      lanzarTareaPipeline('auditoria_qa', {}, 'Auditar QA');
    } else {
      activarPestanaDerecha('qa');
    }
  } else if (idEtapa === 'render') {
    if (estadoEtapa === 'listo') {
      dom.btnEntregables?.click();
      document.querySelector('[data-pestana-entregable="video"]')?.click();
    } else {
      lanzarTareaPipeline('render_video', {}, 'Render Final');
    }
  }
}

dom.flujoEtapas?.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-etapa-flujo]');
  if (boton) ejecutarAccionFlujo(boton.dataset.etapaFlujo);
});

dom.btnFlujoSiguiente?.addEventListener('click', () => {
  ejecutarAccionFlujo(dom.btnFlujoSiguiente.dataset.idEtapaFlujo);
});

// =========================================================================
// Controles CRUD y reordenamiento de beats
// =========================================================================

/** Ejecuta una operación REST sobre los beats y deja el visor en el beat correcto. */
async function ejecutarOperacionBeat({
  accion,
  metodo,
  sufijo = '',
  cuerpo = null,
  idBeatObjetivo = null,
  indicePrevio = null,
}) {
  if (!estado.idProyecto || estado.tareaActiva || estado.operacionCrudActiva) return;
  estado.operacionCrudActiva = true;
  actualizarBotonesCrudBeats();

  try {
    const opciones = {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
    };
    if (cuerpo) opciones.body = JSON.stringify(cuerpo);
    const resp = await fetch(rutaApiProyecto(estado.idProyecto, `/beats${sufijo}`), opciones);
    const datos = await resp.json();
    if (!resp.ok || !datos.ok) {
      throw new Error(datos.error || `HTTP ${resp.status}`);
    }

    await refrescarEstadoProyecto({ forzarDirector: true, descartarEscena: true });

    const beatsActuales = obtenerBeatsNormalizados();
    let destino = datos.idBeat || idBeatObjetivo || estado.beatActual;
    if (metodo === 'DELETE' && !datos.idBeat) {
      const indice = Number.isInteger(indicePrevio) ? indicePrevio : 0;
      destino = beatsActuales[Math.min(indice, beatsActuales.length - 1)]?.id || null;
    }
    // El identificador devuelto por el backend es la fuente fiable al crear o duplicar.
    if (!datos.idBeat && destino && !beatsActuales.some((beat) => beat.id === destino)) {
      destino = beatsActuales[0]?.id || null;
    }

    if (destino) {
      sincronizarBeatActivo(destino);
      beatPendienteTrasRecarga = destino;
      puenteIframe.irABeat(destino).catch(() => {});
    }
    recargarEscenaCompleta();
    consolaTareas.agregarLinea('sistema', `[BEATS] ${accion}: ${destino || 'sin beat activo'}`);
  } catch (err) {
    consolaTareas.establecerExpandida(true);
    consolaTareas.agregarLinea('stderr', `[BEATS] Error al ${accion}: ${err.message}`);
  } finally {
    estado.operacionCrudActiva = false;
    actualizarBotonesCrudBeats();
  }
}

function moverBeatActivo(delta) {
  const beats = obtenerBeatsNormalizados();
  const indice = beats.findIndex((beat) => beat.id === estado.beatActual);
  const destino = indice + delta;
  if (indice < 0 || destino < 0 || destino >= beats.length) return;
  const orden = beats.map((beat) => beat.id);
  [orden[indice], orden[destino]] = [orden[destino], orden[indice]];
  void ejecutarOperacionBeat({
    accion: delta < 0 ? 'mover beat una posición antes' : 'mover beat una posición después',
    metodo: 'PUT',
    sufijo: '/orden',
    cuerpo: { orden },
    idBeatObjetivo: estado.beatActual,
  });
}

dom.btnBeatAgregar?.addEventListener('click', () => {
  void ejecutarOperacionBeat({
    accion: 'agregar beat',
    metodo: 'POST',
    cuerpo: estado.beatActual ? { despuesDeBeat: estado.beatActual } : {},
  });
});

dom.btnBeatDuplicar?.addEventListener('click', () => {
  if (!estado.beatActual) return;
  void ejecutarOperacionBeat({
    accion: 'duplicar beat',
    metodo: 'POST',
    cuerpo: { despuesDeBeat: estado.beatActual, duplicarDe: estado.beatActual },
  });
});

dom.btnBeatMoverIzq?.addEventListener('click', () => moverBeatActivo(-1));
dom.btnBeatMoverDer?.addEventListener('click', () => moverBeatActivo(1));

dom.btnBeatEliminar?.addEventListener('click', () => {
  if (!estado.beatActual) return;
  const confirmado = window.confirm(
    `¿Eliminar el beat "${estado.beatActual}"? El contenido de su código y guion se perderá.`
  );
  if (!confirmado) return;
  const indice = obtenerBeatsNormalizados().findIndex((beat) => beat.id === estado.beatActual);
  void ejecutarOperacionBeat({
    accion: 'eliminar beat',
    metodo: 'DELETE',
    sufijo: `/${encodeURIComponent(estado.beatActual)}`,
    indicePrevio: indice,
  });
});

// =========================================================================
// Auto-recarga en caliente vía SSE (/api/proyectos/:id/cambios)
// =========================================================================

function registrarLineaAutoRecarga(texto) {
  consolaTareas.agregarLinea('sistema', `[AUTO-RECARGA] ${texto}`);
}

function esGuardadoLocalReciente(datos) {
  const { ruta, en } = estado.ultimoGuardadoLocal || {};
  return Boolean(ruta) && ruta === datos.rutaRelativa && Date.now() - en < 900;
}

async function procesarCambioArchivo(datos) {
  if (!estado.autoRecargaActivo || !estado.idProyecto || !datos?.rutaRelativa) return;
  if (esGuardadoLocalReciente(datos)) {
    registrarLineaAutoRecarga(`Guardado local ignorado: ${datos.rutaRelativa}`);
    return;
  }

  const categoria = datos.categoria || 'otro';
  const ruta = datos.rutaRelativa;
  try {
    if (categoria === 'beat') {
      if (datos.idBeat === estado.beatActual) {
        await recargarBeatActivo(false, datos.idBeat);
        if (!editorBeat.estaSucio()) {
          await editorBeat.recargarArchivoActual();
        }
        registrarLineaAutoRecarga(`${ruta} · beat recargado`);
      } else {
        await refrescarEstadoProyecto({ recargarOnda: false });
        registrarLineaAutoRecarga(`${ruta} · estado del proyecto actualizado`);
      }
    } else if (categoria === 'utileria' || categoria === 'escena') {
      recargarEscenaCompleta();
      const actualizado = await refrescarEstadoProyecto({ recargarOnda: false });
      editorBeat.actualizarUtileria(actualizado?.archivos?.utileria || []);
      registrarLineaAutoRecarga(`${ruta} · escena recargada`);
    } else if (categoria === 'guion' || categoria === 'manifiesto') {
      await refrescarEstadoProyecto({ forzarDirector: false });
      if (!editorBeat.estaSucio()) {
        await editorBeat.recargarArchivoActual();
      }
      registrarLineaAutoRecarga(`${ruta} · estado y editor actualizados`);
    } else if (categoria === 'audio') {
      await refrescarEstadoProyecto({ recargarOnda: true });
      await visorEntregables.refrescar();
      registrarLineaAutoRecarga(`${ruta} · onda y entregables actualizados`);
    } else if (categoria === 'preview' || categoria === 'video' || categoria === 'qa') {
      await refrescarEstadoProyecto({ recargarOnda: false });
      if (visorEntregables.estaAbierto()) {
        await visorEntregables.refrescar();
      }
      registrarLineaAutoRecarga(`${ruta} · entregables actualizados`);
    }
  } catch (err) {
    registrarLineaAutoRecarga(`Error al recargar ${ruta}: ${err.message}`);
  }
}

function desconectarCambios() {
  if (fuenteCambios) {
    fuenteCambios.close();
    fuenteCambios = null;
  }
}

function conectarCambios(idProyecto) {
  desconectarCambios();
  if (!idProyecto || !estado.autoRecargaActivo) return;
  fuenteCambios = new EventSource(rutaApiProyecto(idProyecto, '/cambios'));
  fuenteCambios.addEventListener('cambio_archivo', (evento) => {
    let datos = null;
    try {
      datos = JSON.parse(evento.data);
    } catch {
      return;
    }
    void procesarCambioArchivo(datos);
  });
  fuenteCambios.onerror = () => {
    if (fuenteCambios?.readyState === EventSource.CLOSED) {
      fuenteCambios = null;
    }
  };
}

async function seleccionarProyecto(idProyecto) {
  if (!idProyecto) return;
  estado.idProyecto = idProyecto;
  estado.estadoEscena = null;
  estado.beatActual = null;
  estado.tiempoActual = 0;
  estado.frameActual = 0;
  estado.duracionTotal = 0;
  estado.reproduciendo = false;
  inspectorVivo?.limpiar();
  mostrarErrorIframe(null);

  if (dom.selectorProyecto && dom.selectorProyecto.value !== idProyecto) {
    dom.selectorProyecto.value = idProyecto;
  }

  estado.recursosAudio = await cargarRecursosAudioProyecto(idProyecto);
  const datos = await refrescarEstadoProyecto({ recargarOnda: true, forzarDirector: true });
  editorBeat.configurarProyecto({
    proyecto: idProyecto,
    utileria: datos?.archivos?.utileria || [],
    beat: estado.beatActual,
  });

  visorEntregables.establecerProyecto(idProyecto);
  conectarCambios(idProyecto);
  puenteIframe.cargarEscena(`/proyectos/${idProyecto}/index.html`);
}

async function lanzarTareaPipeline(tipo, opciones = {}, etiqueta = tipo) {
  if (!estado.idProyecto) return;
  try {
    const resp = await fetch(rutaApiProyecto(estado.idProyecto, `/tareas/${encodeURIComponent(tipo)}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opciones),
    });
    const datos = await resp.json();
    if (!resp.ok || !datos.ok) {
      consolaTareas.establecerExpandida(true);
      consolaTareas.agregarLinea('stderr', `[TAREA] ${datos.error || `HTTP ${resp.status}`}`);
      return;
    }

    consolaTareas.conectarTareaSSE(datos.idTarea, etiqueta, async (eventoFin) => {
      if (eventoFin.codigoSalida === 0) {
        const esAudio = tipo === 'generar_audio';
        await refrescarEstadoProyecto({ recargarOnda: esAudio });
        if (esAudio) {
          recargarEscenaCompleta();
        }
        if (
          tipo === 'render_preview' ||
          tipo === 'render_preview_beat' ||
          tipo === 'render_video'
        ) {
          await visorEntregables.refrescar();
        }
      }
    });
  } catch (err) {
    consolaTareas.establecerExpandida(true);
    consolaTareas.agregarLinea('stderr', `[TAREA] Error al lanzar ${tipo}: ${err.message}`);
  }
}

// =========================================================================
// Modal de Snapshots
// =========================================================================

async function cargarListaSnapshots() {
  if (!estado.idProyecto) return;
  dom.listaSnapshots.innerHTML = '<p class="texto-tenue">Cargando snapshots...</p>';
  try {
    const resp = await fetch(rutaApiProyecto(estado.idProyecto, '/snapshots'), { cache: 'no-store' });
    const datos = await resp.json();
    const lista = Array.isArray(datos) ? datos : datos.snapshots || [];

    if (lista.length === 0) {
      dom.listaSnapshots.innerHTML = '<p class="texto-tenue">No hay snapshots creados para este proyecto.</p>';
      return;
    }

    dom.listaSnapshots.innerHTML = lista
      .map((snap) => {
        const nombre = snap.nombre || snap.id || '';
        const fecha = snap.creadoEn || snap.fecha || '';
        const desc = snap.descripcion || '';
        return `
          <div class="item-snapshot">
            <div class="item-snapshot-info">
              <div class="item-snapshot-nombre">${escaparHtml(nombre)}</div>
              <div class="item-snapshot-meta">${escaparHtml([fecha, desc].filter(Boolean).join(' · '))}</div>
            </div>
            <button class="btn btn-compacto" type="button" data-restaurar-snapshot="${escaparHtml(nombre)}">
              Restaurar
            </button>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    dom.listaSnapshots.innerHTML = `<p class="texto-tenue">Error al listar snapshots: ${escaparHtml(err.message)}</p>`;
  }
}

function abrirModalSnapshots() {
  if (!estado.idProyecto) return;
  dom.avisoSnapshots.textContent = '';
  dom.modalSnapshots.classList.remove('oculto');
  cargarListaSnapshots();
}

function cerrarModalSnapshots() {
  dom.modalSnapshots.classList.add('oculto');
}

dom.btnSnapshots?.addEventListener('click', abrirModalSnapshots);
dom.btnCerrarSnapshots?.addEventListener('click', cerrarModalSnapshots);
dom.modalSnapshots?.addEventListener('click', (evento) => {
  if (evento.target === dom.modalSnapshots) cerrarModalSnapshots();
});

dom.formCrearSnapshot?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (!estado.idProyecto) return;
  const etiqueta = dom.inputSnapEtiqueta.value.trim();
  const descripcion = dom.inputSnapDescripcion.value.trim();
  if (!etiqueta) return;

  dom.avisoSnapshots.textContent = 'Creando snapshot...';
  try {
    const resp = await fetch(rutaApiProyecto(estado.idProyecto, '/snapshots'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ etiqueta, descripcion }),
    });
    const datos = await resp.json();
    if (!resp.ok) throw new Error(datos.error || `HTTP ${resp.status}`);

    dom.inputSnapEtiqueta.value = '';
    dom.inputSnapDescripcion.value = '';
    dom.avisoSnapshots.textContent = `Snapshot creado: ${datos.nombre || datos.snapshot || etiqueta}`;
    await cargarListaSnapshots();
  } catch (err) {
    dom.avisoSnapshots.textContent = `Error: ${err.message}`;
  }
});

dom.listaSnapshots?.addEventListener('click', async (evento) => {
  const btn = evento.target.closest('[data-restaurar-snapshot]');
  if (!btn || !estado.idProyecto) return;
  const nombre = btn.dataset.restaurarSnapshot;
  const confirmado = window.confirm(
    `¿Restaurar el snapshot "${nombre}"? Se creará un respaldo automático del estado actual antes de restaurar.`
  );
  if (!confirmado) return;

  dom.avisoSnapshots.textContent = `Restaurando ${nombre}...`;
  try {
    const resp = await fetch(
      rutaApiProyecto(estado.idProyecto, `/snapshots/${encodeURIComponent(nombre)}/restaurar`),
      { method: 'POST' }
    );
    const datos = await resp.json();
    if (!resp.ok) throw new Error(datos.error || `HTTP ${resp.status}`);

    dom.avisoSnapshots.textContent = `Snapshot "${nombre}" restaurado.`;
    await refrescarEstadoProyecto({ recargarOnda: false, forzarDirector: true });
    await editorBeat.recargarArchivoActual();
    recargarEscenaCompleta();
    await cargarListaSnapshots();
  } catch (err) {
    dom.avisoSnapshots.textContent = `Error al restaurar: ${err.message}`;
  }
});

// =========================================================================
// Eventos de barra superior y visor
// =========================================================================

dom.selectorProyecto?.addEventListener('change', () => {
  seleccionarProyecto(dom.selectorProyecto.value);
});

dom.btnGenerarAudio?.addEventListener('click', () => {
  const forzar = Boolean(dom.chkForzarAudio?.checked);
  lanzarTareaPipeline('generar_audio', { forzar }, forzar ? 'Generar Audio (forzar)' : 'Generar Audio');
});

dom.btnRenderPreview?.addEventListener('click', () => {
  lanzarTareaPipeline('render_preview', {}, 'Preview completo');
});

dom.btnPreviewBeat?.addEventListener('click', () => {
  if (!estado.beatActual) return;
  lanzarTareaPipeline('render_preview', { beat: estado.beatActual }, `Preview ${estado.beatActual}`);
});

dom.btnAuditoriaQa?.addEventListener('click', () => {
  lanzarTareaPipeline('auditoria_qa', {}, 'Auditar QA');
});

dom.btnRenderVideo?.addEventListener('click', () => {
  lanzarTareaPipeline('render_video', {}, 'Render Final');
});

dom.btnAutoRecarga?.addEventListener('click', () => {
  estado.autoRecargaActivo = !estado.autoRecargaActivo;
  dom.btnAutoRecarga.classList.toggle('activo', estado.autoRecargaActivo);
  dom.btnAutoRecarga.setAttribute('aria-pressed', String(estado.autoRecargaActivo));
  if (estado.autoRecargaActivo) {
    conectarCambios(estado.idProyecto);
    registrarLineaAutoRecarga('Auto-recarga activada');
  } else {
    desconectarCambios();
    registrarLineaAutoRecarga('Auto-recarga desactivada');
  }
});

dom.btnZonaSegura?.addEventListener('click', async () => {
  const nuevoEstado = !estado.zonaSeguraActiva;
  estado.zonaSeguraActiva = nuevoEstado;
  actualizarTelemetriaVisor();
  try {
    await puenteIframe.alternarZonaSegura(nuevoEstado);
  } catch {
    // Escena aún no lista.
  }
});

dom.btnLimpiarError?.addEventListener('click', () => mostrarErrorIframe(null));

dom.btnPlayPausa?.addEventListener('click', () => {
  if (estado.reproduciendo) {
    puenteIframe.pausar().catch(() => {});
  } else {
    puenteIframe.reproducir().catch(() => {});
  }
});

dom.btnInicioBeat?.addEventListener('click', () => {
  if (estado.beatActual) {
    puenteIframe.irABeat(estado.beatActual).catch(() => {});
  }
});

dom.btnFrameAnterior?.addEventListener('click', () => {
  const paso = 1 / (estado.fps || 30);
  puenteIframe.irATiempo(Math.max(0, estado.tiempoActual - paso)).catch(() => {});
});

dom.btnFrameSiguiente?.addEventListener('click', () => {
  const paso = 1 / (estado.fps || 30);
  puenteIframe.irATiempo(estado.tiempoActual + paso).catch(() => {});
});

dom.btnRecargarBeat?.addEventListener('click', () => {
  recargarBeatActivo(false);
});

dom.btnRecargarEscena?.addEventListener('click', () => {
  recargarEscenaCompleta();
});

// =========================================================================
// Puente interno expuesto para el Panel IA (window.INTERFAZ_VIDEOCODE)
// =========================================================================

const puenteInterfazVideo = {
  obtenerEstadoActual() {
    const rutaPreviewBeat =
      estado.idProyecto && estado.beatActual
        ? `/salida/${estado.idProyecto}/beats/${estado.beatActual}_preview.png`
        : null;
    return {
      proyecto: estado.idProyecto,
      beatActual: estado.beatActual,
      ultimoErrorIframe: estado.ultimoErrorIframe,
      utileria: estado.estadoProyecto?.archivos?.utileria || [],
      rutaPreviewBeat,
      estadoProyecto: estado.estadoProyecto,
      estadoEscena: estado.estadoEscena,
    };
  },
  recargarBeatActivo(forzarPagina = false) {
    return recargarBeatActivo(Boolean(forzarPagina));
  },
  refrescarEstadoProyecto() {
    return refrescarEstadoProyecto({ recargarOnda: false, forzarDirector: true });
  },
  conectarTareaSSE(idTarea, etiqueta, alTerminar) {
    return consolaTareas.conectarTareaSSE(idTarea, etiqueta, alTerminar);
  },
  lanzarGenerarAudio(forzar = false) {
    return lanzarTareaPipeline(
      'generar_audio',
      { forzar: Boolean(forzar) },
      forzar ? 'Generar Audio (forzar)' : 'Generar Audio'
    );
  },
  refrescarProyecto() {
    return refrescarEstadoProyecto({ recargarOnda: false, forzarDirector: true });
  },
  recargarEscena() {
    return recargarEscenaCompleta();
  },
};

window.INTERFAZ_VIDEOCODE = puenteInterfazVideo;
window.VIDEOCODE_INTERFAZ = puenteInterfazVideo;

// Montaje del panel dinámico de Asistente IA
panelIa = montarPanelIa($('contenedor-panel-ia'));

// Inspector en vivo: comparte el puente del visor y delega los prompts en el Asistente IA.
inspectorVivo = crearInspectorVivo({
  contenedor: dom.panelCentralVivo,
  puenteIframe,
  alEnviarInstruccionIa: (texto) => {
    activarPestanaDerecha('ia');
    panelIa?.enfocarParaCambioVisual(estado.beatActual, texto);
  },
  alNotificarLog: (texto) => consolaTareas.agregarLinea('sistema', `[EN VIVO] ${texto}`),
});

// =========================================================================
// Modal de nuevo proyecto
// =========================================================================

/** Carga el listado de proyectos y refresca el selector de la barra superior. */
async function cargarListaProyectos() {
  const resp = await fetch('/api/proyectos', { cache: 'no-store' });
  const datos = await resp.json();
  const lista = datos.proyectos || [];
  estado.proyectos = lista;
  dom.selectorProyecto.innerHTML = '';
  for (const p of lista) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.id;
    dom.selectorProyecto.appendChild(opt);
  }
  return datos;
}

crearModalNuevoProyecto({
  modal: dom.modalNuevoProyecto,
  btnAbrir: dom.btnNuevoProyecto,
  btnCerrar: dom.btnCerrarNuevoProyecto,
  form: dom.formNuevoProyecto,
  inputTitulo: dom.inputNpTitulo,
  inputId: dom.inputNpId,
  inputDescripcion: dom.inputNpDescripcion,
  inputCantidadBeats: dom.inputNpBeats,
  selectEntorno: dom.selectNpEntorno,
  selectVoz: dom.selectNpVoz,
  selectMusica: dom.selectNpMusica,
  chkAbrirIa: dom.chkNpAbrirIa,
  btnCrear: dom.btnCrearProyecto,
  aviso: dom.avisoNuevoProyecto,
  alCrearProyecto: async ({ id, titulo, descripcion, abrirIaConIdea }) => {
    consolaTareas.agregarLinea('sistema', `[PROYECTO] Creado "${id}" · ${titulo}`);
    try {
      await cargarListaProyectos();
      await seleccionarProyecto(id);
      if (abrirIaConIdea) {
        activarPestanaDerecha('ia');
        const idea = [titulo, descripcion].filter(Boolean).join('. ');
        panelIa?.enfocarParaIdeaGeneral(idea);
      }
    } catch (err) {
      consolaTareas.establecerExpandida(true);
      consolaTareas.agregarLinea(
        'stderr',
        `[PROYECTO] Creado ${id}, pero no se pudo abrir: ${err.message}`
      );
    }
  },
});

// =========================================================================
// Inicialización
// =========================================================================

async function inicializar() {
  try {
    const datos = await cargarListaProyectos();
    const lista = datos.proyectos || [];

    if (datos.tareaActiva?.idTarea) {
      consolaTareas.conectarTareaSSE(
        datos.tareaActiva.idTarea,
        datos.tareaActiva.tipo || 'Tarea activa',
        async (eventoFin) => {
          if (eventoFin.codigoSalida === 0) {
            await refrescarEstadoProyecto({ recargarOnda: true, forzarDirector: true });
            if (
              datos.tareaActiva.tipo === 'render_preview' ||
              datos.tareaActiva.tipo === 'render_preview_beat' ||
              datos.tareaActiva.tipo === 'render_video'
            ) {
              await visorEntregables.refrescar();
            }
          }
        }
      );
    }

    const preferido = lista.find((p) => p.id === 'ruedas_tren_v2') || lista[0];
    if (preferido) {
      await seleccionarProyecto(preferido.id);
      panelIa?.sincronizarContexto();
    }
  } catch (err) {
    consolaTareas.establecerExpandida(true);
    consolaTareas.agregarLinea('stderr', `[INICIO] Error al cargar proyectos: ${err.message}`);
  }
}

inicializar();
