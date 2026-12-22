// camaraEditorial.js — camara cinematografica determinista para @libreria/editorial2d/.
// Mundo persistente sobre crearGestorEscena, planos con lead room segun ZONA_SEGURA,
// plano continuo entre beats, rack focus por capas, barrido en primer plano y atmosfera.

import { crearElSvg, asegurarSvgContenedor, lim, mezcla, suavizar } from './nucleo.js';
import { crearGestorEscena } from '../estadoEscena.js';
import { ZONA_SEGURA } from '../zonaSegura.js';

const CENTRO_X = 360;
const CENTRO_Y = 640;

export const PLANOS_EDITORIALES = Object.freeze({
  plano_general: Object.freeze({ zoom: 1.0, fraccionFocoY: 0.48, objetivoY: 640, rot: 0 }),
  plano_americano: Object.freeze({ zoom: 1.35, fraccionFocoY: 0.58, objetivoY: 620, rot: 0 }),
  plano_medio: Object.freeze({ zoom: 1.85, fraccionFocoY: 0.72, objetivoY: 600, rot: 0 }),
  primer_plano: Object.freeze({ zoom: 2.4, fraccionFocoY: 0.88, objetivoY: 560, rot: 0 }),
  plano_detalle: Object.freeze({ zoom: 2.85, fraccionFocoY: 0.78, objetivoY: 580, rot: 0 }),
  plano_holandes: Object.freeze({ zoom: 1.65, fraccionFocoY: 0.68, objetivoY: 600, rot: -3.8 }),
  plano_ots: Object.freeze({ zoom: 1.95, fraccionFocoY: 0.76, objetivoY: 590, rot: 0.6 })
});

/**
 * Mundo persistente: construye el mundo una sola vez por clave en el gestor de escena.
 * Si el beat actual monta otra capa, el nodo del mundo se migra a ella sin reconstruirlo.
 * Cada beat solo fija poses desde su tiempo local (sin acumular deltas entre fotogramas).
 */
export function obtenerMundoEditorial2D(ctx, clave, construirMundo, opciones = {}) {
  const ctxReal = ctx || (typeof window !== 'undefined' ? window.__VIDEOCODE_CTX__ : null);
  if (!ctxReal) {
    const mundoDirecto = typeof construirMundo === 'function' ? construirMundo(null, null) : {};
    return { gestor: null, mundo: mundoDirecto || {}, datos: mundoDirecto || {} };
  }

  const gestor = crearGestorEscena(ctxReal, {
    clave: `mundo-editorial-${clave}`,
    construir: (ctxActual, gestorActual) => {
      const mundo = typeof construirMundo === 'function' ? construirMundo(ctxActual, gestorActual) : {};
      return mundo && typeof mundo === 'object' ? mundo : { mundo };
    }
  });

  const mundo = gestor.obtener() || {};
  const destino = opciones.padreSvg || opciones.capaDestino || null;
  if (destino) {
    const nodoMundo = mundo.contenedorSvg || mundo.grupo || null;
    if (nodoMundo && nodoMundo.parentElement !== destino && !destino.contains(nodoMundo)) {
      if (mundo.contenedorSvg) {
        destino.appendChild(nodoMundo);
      } else {
        asegurarSvgContenedor(destino).appendChild(nodoMundo);
      }
    }
  }

  return { gestor, mundo, datos: mundo };
}

/**
 * Encuadre semantico con lead room: devuelve { x, y, zoom, rot } para aplicar a la escena.
 * El foco se desplaza hacia la direccion contraria a la mirada/caminata (aire delante
 * del sujeto) y el encuadre se acota a la banda heroe de ZONA_SEGURA.
 */
export function calcularPlanoPersonaje(personaje, tipoPlano = 'plano_medio', opciones = {}) {
  const plano = PLANOS_EDITORIALES[tipoPlano] || PLANOS_EDITORIALES.plano_medio;
  const prop = (personaje && personaje.preset && personaje.preset.proporciones) || {};
  const escalaCabeza = prop.escalaCabeza || 0.66;
  const altoCalculado = (prop.largoMuslo || 140)
    + (prop.largoPantorrilla || 138)
    + (prop.alturaZapatilla || 18)
    + (prop.largoTorso || 164)
    + (prop.largoCuello || 34)
    + 54 * (escalaCabeza / 0.66)
    + 80 * escalaCabeza;
  const altoTotal = opciones.altoTotal !== undefined ? opciones.altoTotal : altoCalculado;
  const xSujeto = opciones.x !== undefined ? opciones.x : ((personaje && personaje.x) || 360);
  const sueloY = opciones.sueloY !== undefined ? opciones.sueloY : ((personaje && personaje.sueloY) || 975);
  const direccion = opciones.direccion !== undefined ? opciones.direccion : -1;
  const aireMirada = opciones.aireMirada !== undefined ? opciones.aireMirada : 42;
  const zoom = opciones.zoom !== undefined ? opciones.zoom : plano.zoom;

  const focoX = xSujeto;
  const focoY = sueloY - altoTotal * plano.fraccionFocoY;
  const objetivoX = lim(360 - direccion * aireMirada, ZONA_SEGURA.heroe.xMin + 70, ZONA_SEGURA.heroe.xMax - 70);
  const objetivoY = lim(plano.objetivoY, ZONA_SEGURA.heroe.yMin + 150, ZONA_SEGURA.heroe.yMax - 36);

  let x = objetivoX - (CENTRO_X + (focoX - CENTRO_X) * zoom);
  let y = objetivoY - (CENTRO_Y + (focoY - CENTRO_Y) * zoom);

  const cabezaY = sueloY - altoTotal;
  const cabezaPantalla = CENTRO_Y + (cabezaY - CENTRO_Y) * zoom + y;
  const minCabeza = ZONA_SEGURA.heroe.yMin + 10;
  if (cabezaPantalla < minCabeza) y += minCabeza - cabezaPantalla;

  const focoPantalla = CENTRO_Y + (focoY - CENTRO_Y) * zoom + y;
  const maxFoco = ZONA_SEGURA.heroe.yMax - 30;
  if (focoPantalla > maxFoco) y -= focoPantalla - maxFoco;

  return {
    x, y, zoom, rot: opciones.rot !== undefined ? opciones.rot : (plano.rot || 0),
    foco: { x: focoX, y: focoY },
    tipoPlano: PLANOS_EDITORIALES[tipoPlano] ? tipoPlano : 'plano_medio'
  };
}

function curvaDeProgreso(progreso, curva) {
  const p = lim(progreso, 0, 1);
  if (typeof curva === 'function') return lim(curva(p), 0, 1);
  if (curva === 'lineal') return p;
  if (curva === 'potente') return suavizar(suavizar(p));
  return suavizar(p);
}

/**
 * Interpolacion de camara continua: en los extremos devuelve copias exactas de los
 * estados dados, de modo que el final de un beat es el inicio exacto del siguiente.
 */
export function interpolarCamaraContinua(estadoDesde, estadoHasta, progreso, curva = 'suave') {
  const p = lim(progreso, 0, 1);
  if (p <= 0) return { x: estadoDesde.x, y: estadoDesde.y, zoom: estadoDesde.zoom, rot: estadoDesde.rot || 0 };
  if (p >= 1) return { x: estadoHasta.x, y: estadoHasta.y, zoom: estadoHasta.zoom, rot: estadoHasta.rot || 0 };
  const e = curvaDeProgreso(p, curva);
  const zoomDesde = estadoDesde.zoom !== undefined ? estadoDesde.zoom : 1;
  const zoomHasta = estadoHasta.zoom !== undefined ? estadoHasta.zoom : 1;
  return {
    x: mezcla(estadoDesde.x || 0, estadoHasta.x || 0, e),
    y: mezcla(estadoDesde.y || 0, estadoHasta.y || 0, e),
    zoom: zoomDesde * Math.pow(zoomHasta / zoomDesde, e),
    rot: mezcla(estadoDesde.rot || 0, estadoHasta.rot || 0, e)
  };
}

/** Aplica un estado de camara { x, y, zoom, rot } al grupo raiz de la escena (zoom sobre el centro). */
export function aplicarCamaraContinua(escena, estado = {}) {
  const grupo = (escena && escena.grupo) || escena;
  if (!grupo || typeof grupo.setAttribute !== 'function') return escena;
  const x = estado.x || 0;
  const y = estado.y || 0;
  const zoom = estado.zoom !== undefined ? estado.zoom : 1;
  const rot = estado.rot || 0;
  grupo.setAttribute(
    'transform',
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(3)} ${CENTRO_X} ${CENTRO_Y}) translate(${((1 - zoom) * CENTRO_X).toFixed(2)} ${((1 - zoom) * CENTRO_Y).toFixed(2)}) scale(${zoom.toFixed(4)})`
  );
  return escena;
}

function asegurarDefs(raizSvg) {
  let defs = raizSvg.querySelector('defs');
  if (!defs) {
    defs = crearElSvg('defs', {}, raizSvg);
    raizSvg.insertBefore(defs, raizSvg.firstChild);
  }
  return defs;
}

function asegurarFiltroDesenfoque(raizSvg, idFiltro, idDesenfoque) {
  const defs = asegurarDefs(raizSvg);
  let filtro = defs.querySelector(`#${idFiltro}`);
  if (!filtro) {
    filtro = crearElSvg('filter', { id: idFiltro, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    crearElSvg('feGaussianBlur', { id: idDesenfoque, stdDeviation: '0', result: 'desenfoque' }, filtro);
  }
  return filtro.querySelector('feGaussianBlur');
}

function raizSvgDe(escena) {
  if (!escena) return null;
  if (escena.contenedorSvg) return escena.contenedorSvg;
  if (escena.grupo && escena.grupo.ownerSVGElement) return escena.grupo.ownerSVGElement;
  if (escena.tagName && String(escena.tagName).toLowerCase() === 'svg') return escena;
  if (escena.ownerSVGElement) return escena.ownerSVGElement;
  return escenasRaizPorDefecto();
}

function escenasRaizPorDefecto() {
  return typeof document !== 'undefined' ? document.querySelector('svg') : null;
}

/**
 * Rack focus determinista por capa: desenfoque y contraste por grupo de capas.
 * Acepta la escena del compositor ({ capas: { fondo, lejana, media, suelo, entidades } }).
 */
export function aplicarEnfoqueCapas(escena, opciones = {}) {
  const fondoBlur = opciones.fondoBlur !== undefined ? opciones.fondoBlur : 0;
  const medioBlur = opciones.medioBlur !== undefined ? opciones.medioBlur : 0;
  const frenteBlur = opciones.frenteBlur !== undefined ? opciones.frenteBlur : 0;
  const contrasteFondo = opciones.contrasteFondo !== undefined ? opciones.contrasteFondo : 1;

  const capas = (escena && escena.capas) || {};
  const raizSvg = raizSvgDe(escena);
  if (!raizSvg) return escena;

  const grupos = {
    fondo: [capas.fondo, capas.lejana].filter(Boolean),
    medio: [capas.media, capas.suelo].filter(Boolean),
    frente: [capas.frente].filter(Boolean)
  };
  const desenfoques = {
    fondo: asegurarFiltroDesenfoque(raizSvg, 'filtro-enfoque-fondo', 'desenfoque-fondo'),
    medio: asegurarFiltroDesenfoque(raizSvg, 'filtro-enfoque-medio', 'desenfoque-medio'),
    frente: asegurarFiltroDesenfoque(raizSvg, 'filtro-enfoque-frente', 'desenfoque-frente')
  };
  const ajustes = {
    fondo: { blur: fondoBlur, contraste: contrasteFondo },
    medio: { blur: medioBlur, contraste: 1 },
    frente: { blur: frenteBlur, contraste: 1 }
  };

  for (const nombre of ['fondo', 'medio', 'frente']) {
    const { blur, contraste } = ajustes[nombre];
    if (desenfoques[nombre]) desenfoques[nombre].setAttribute('stdDeviation', `${lim(blur, 0, 24).toFixed(2)}`);
    for (const elemento of grupos[nombre]) {
      if (!elemento || !elemento.style) continue;
      if (blur > 0.05) {
        elemento.style.filter = `url(#filtro-enfoque-${nombre}) brightness(${contraste.toFixed(3)})`;
      } else if (contraste !== 1) {
        elemento.style.filter = `brightness(${contraste.toFixed(3)})`;
      } else {
        elemento.style.filter = 'none';
      }
    }
  }
  return escena;
}

function dibujarBarrido(grupo, tipo) {
  grupo.innerHTML = '';
  if (tipo === 'poste') {
    crearElSvg('rect', { x: -27, y: -120, width: 54, height: 1520, fill: '#241c26' }, grupo);
    crearElSvg('rect', { x: -110, y: -60, width: 220, height: 34, fill: '#241c26' }, grupo);
    crearElSvg('circle', { cx: 86, cy: -36, r: 17, fill: '#3a2f3a' }, grupo);
  } else if (tipo === 'marco') {
    crearElSvg('path', {
      d: 'M -320,1400 L -320,-40 L 320,-40 L 320,1400',
      fill: 'none', stroke: '#241a12', 'stroke-width': 86
    }, grupo);
  } else {
    crearElSvg('polygon', {
      points: '-100,-120 -55,-120 -62,300 -44,700 -56,1080 -48,1400 70,1400 56,1040 72,660 50,260 66,-120',
      fill: '#2b1d12'
    }, grupo);
    crearElSvg('polygon', {
      points: '-34,-120 -16,-120 -20,720 -8,1400 16,1400 8,600',
      fill: '#17100a', opacity: 0.55
    }, grupo);
  }
}

/**
 * Barrido en primer plano: silueta oscura ligeramente desenfocada que cruza la pantalla.
 * Reutiliza el mismo grupo si se llama en cada fotograma (sin acumular nodos).
 */
export function crearBarridoFrente(capaFrente, opciones = {}) {
  const tipo = opciones.tipo || 'tronco';
  const direccion = opciones.direccion !== undefined ? opciones.direccion : -1;
  const contenedor = asegurarSvgContenedor(capaFrente);

  let grupo = null;
  try {
    grupo = contenedor.querySelector(':scope > g.barrido-frente-editorial');
  } catch (error) {
    grupo = null;
  }
  if (!grupo) {
    grupo = crearElSvg('g', { class: 'barrido-frente-editorial' }, contenedor);
  }
  if (grupo.getAttribute('data-tipo') !== tipo) {
    dibujarBarrido(grupo, tipo);
    grupo.setAttribute('data-tipo', tipo);
  }
  asegurarFiltroDesenfoque(contenedor, 'filtro-barrido-frente', 'desenfoque-barrido').setAttribute('stdDeviation', '1.4');
  grupo.style.filter = 'url(#filtro-barrido-frente)';
  grupo.setAttribute('opacity', '0.92');

  function actualizar(progreso, opcionesActualizacion = {}) {
    const dir = opcionesActualizacion.direccion !== undefined ? opcionesActualizacion.direccion : direccion;
    const origen = progreso !== undefined ? progreso : (opcionesActualizacion.progreso !== undefined ? opcionesActualizacion.progreso : (opciones.progreso || 0));
    const p = lim(origen, 0, 1);
    const x = dir < 0 ? mezcla(830, -160, p) : mezcla(-160, 830, p);
    grupo.setAttribute('transform', `translate(${x.toFixed(2)}, 0)`);
  }

  actualizar(opciones.progreso !== undefined ? opciones.progreso : 0);
  return { grupo, actualizar };
}

const ATMOSFERAS_EDITORIALES = Object.freeze({
  neutro: Object.freeze({ color: '#ffffff', opacidadTinte: 0, vineta: 0 }),
  calido: Object.freeze({ color: '#ff9a3c', opacidadTinte: 0.16, vineta: 0.18 }),
  atardecer: Object.freeze({ color: '#e86a4a', opacidadTinte: 0.22, vineta: 0.24 }),
  tension: Object.freeze({ color: '#3a4a7a', opacidadTinte: 0.18, vineta: 0.34 }),
  frio: Object.freeze({ color: '#5a8ac2', opacidadTinte: 0.16, vineta: 0.2 }),
  alerta: Object.freeze({ color: '#d9483b', opacidadTinte: 0.2, vineta: 0.32 }),
  noche_cine: Object.freeze({ color: '#1e3557', opacidadTinte: 0.24, vineta: 0.36 }),
  esperanza: Object.freeze({ color: '#38a878', opacidadTinte: 0.14, vineta: 0.16 })
});

/**
 * Agrega micro-respiración orgánica determinista a un estado de cámara `{ x, y, zoom, rot }`.
 */
export function aplicarRespiracionCamara(
  estado = {},
  tSeg = 0,
  { amplitudX = 4.5, amplitudY = 3.0, amplitudRot = 0.28, frecuencia = 0.75 } = {}
) {
  const ts = Number.isFinite(tSeg) ? tSeg : 0;
  return {
    ...estado,
    x: (estado.x || 0) + Math.sin(ts * frecuencia * Math.PI * 2) * amplitudX,
    y: (estado.y || 0) + Math.cos(ts * frecuencia * 0.78 * Math.PI * 2) * amplitudY,
    rot: (estado.rot || 0) + Math.sin(ts * frecuencia * 0.55 * Math.PI * 2) * amplitudRot,
  };
}

/**
 * Agrega sacudida de impacto determinista sobre un estado de cámara `{ x, y, zoom, rot }`.
 */
export function aplicarSacudidaEditorial(
  estado = {},
  tSeg = 0,
  tImpacto = 0,
  { intensidad = 12, duracion = 0.32 } = {}
) {
  const dt = tSeg - tImpacto;
  if (dt < 0 || dt > duracion) return estado;
  const k = 1 - dt / Math.max(0.02, duracion);
  const dec = k * k;
  return {
    ...estado,
    x: (estado.x || 0) + Math.sin(dt * 92) * intensidad * dec,
    y: (estado.y || 0) + Math.cos(dt * 78) * intensidad * 0.72 * dec,
    rot: (estado.rot || 0) + Math.sin(dt * 64) * (intensidad * 0.1) * dec,
    zoom: (estado.zoom || 1) + 0.03 * dec,
  };
}

/**
 * Grado de color y vineta deterministas sobre la raiz SVG (reutiliza los mismos nodos).
 */
export function aplicarAtmosferaEditorial(svgRaiz, opciones = {}) {
  const preset = ATMOSFERAS_EDITORIALES[opciones.preset] ? opciones.preset : 'neutro';
  const ajuste = ATMOSFERAS_EDITORIALES[preset];
  const intensidad = lim(opciones.intensidad !== undefined ? opciones.intensidad : 0.5, 0, 1);
  const raiz = raizSvgDe(svgRaiz) || asegurarSvgContenedor(svgRaiz);
  if (!raiz) return null;

  const partesViewBox = String(raiz.getAttribute('viewBox') || '0 0 720 1280').split(/\s+/).map(Number);
  const ancho = partesViewBox[2] || 720;
  const alto = partesViewBox[3] || 1280;

  const defs = asegurarDefs(raiz);
  let gradiente = defs.querySelector('#vineta-atmosfera-editorial');
  if (!gradiente) {
    gradiente = crearElSvg('radialGradient', { id: 'vineta-atmosfera-editorial', cx: '50%', cy: '48%', r: '72%' }, defs);
    crearElSvg('stop', { offset: '52%', 'stop-color': '#18142b', 'stop-opacity': '0' }, gradiente);
    crearElSvg('stop', { offset: '100%', 'stop-color': '#18142b', 'stop-opacity': '1' }, gradiente);
  }
  let gradBloom = defs.querySelector('#bloom-atmosfera-editorial');
  if (!gradBloom) {
    gradBloom = crearElSvg('radialGradient', { id: 'bloom-atmosfera-editorial', cx: '18%', cy: '12%', r: '58%' }, defs);
    crearElSvg('stop', { offset: '0%', 'stop-color': '#fff6d6', 'stop-opacity': '0.52' }, gradBloom);
    crearElSvg('stop', { offset: '42%', 'stop-color': '#ffd080', 'stop-opacity': '0.2' }, gradBloom);
    crearElSvg('stop', { offset: '100%', 'stop-color': '#ffd080', 'stop-opacity': '0' }, gradBloom);
  }

  let tinte = null;
  let vineta = null;
  let bloom = null;
  try {
    tinte = raiz.querySelector(':scope > rect.atmosfera-editorial-tinte');
    vineta = raiz.querySelector(':scope > rect.atmosfera-editorial-vineta');
    bloom = raiz.querySelector(':scope > rect.atmosfera-editorial-bloom');
  } catch (error) {
    tinte = null;
    vineta = null;
    bloom = null;
  }
  if (!tinte) {
    tinte = crearElSvg('rect', { class: 'atmosfera-editorial-tinte', x: 0, y: 0, width: ancho, height: alto, style: 'mix-blend-mode:soft-light;pointer-events:none' }, raiz);
  }
  if (!bloom) {
    bloom = crearElSvg('rect', { class: 'atmosfera-editorial-bloom', x: 0, y: 0, width: ancho, height: alto, fill: 'url(#bloom-atmosfera-editorial)', style: 'mix-blend-mode:screen;pointer-events:none' }, raiz);
  }
  if (!vineta) {
    vineta = crearElSvg('rect', { class: 'atmosfera-editorial-vineta', x: 0, y: 0, width: ancho, height: alto, fill: 'url(#vineta-atmosfera-editorial)', style: 'pointer-events:none' }, raiz);
  }

  tinte.setAttribute('width', ancho);
  tinte.setAttribute('height', alto);
  tinte.setAttribute('fill', ajuste.color);
  tinte.setAttribute('opacity', (ajuste.opacidadTinte * intensidad).toFixed(3));
  bloom.setAttribute('width', ancho);
  bloom.setAttribute('height', alto);
  bloom.setAttribute('opacity', (0.65 * intensidad).toFixed(3));
  vineta.setAttribute('width', ancho);
  vineta.setAttribute('height', alto);
  vineta.setAttribute('opacity', (ajuste.vineta * intensidad).toFixed(3));

  return { tinte, bloom, vineta, preset };
}
