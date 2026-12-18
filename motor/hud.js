import * as THREE from 'three';
import { PALETA } from './materiales.js';

const MAPA_COLORES_TITULAR = {
  negro: PALETA.textoNegro,
  rojo: PALETA.textoRojo,
  blanco: PALETA.textoBlanco,
};

/**
 * Capa HTML/SVG superpuesta al canvas 720x1280 para titulares superiores
 * codificados por color y etiquetas 3D tipo callout con línea blanca y punto de anclaje.
 */
export function crearHUD(opciones = {}) {
  const {
    contenedor = document.getElementById('app') || document.body,
    ancho = 720,
    alto = 1280,
  } = opciones;

  // Garantizar que el canvas WebGL quede en una capa inferior al HUD
  const lienzo = contenedor.querySelector('canvas');
  if (lienzo) {
    lienzo.style.position = 'relative';
    lienzo.style.zIndex = '1';
  }

  // Contenedor raíz del HUD siempre por encima del canvas WebGL
  const capa = document.createElement('div');
  capa.id = 'capa-hud';
  Object.assign(capa.style, {
    position: 'absolute',
    inset: '0',
    width: `${ancho}px`,
    height: `${alto}px`,
    pointerEvents: 'none',
    overflow: 'hidden',
    userSelect: 'none',
    zIndex: '9999',
    isolation: 'isolate',
    mixBlendMode: 'normal',
  });

  // Zona segura superior (dentro del 22% superior)
  const titularEl = document.createElement('div');
  titularEl.id = 'hud-titular';
  Object.assign(titularEl.style, {
    position: 'absolute',
    top: '7.5%',
    left: '6%',
    right: '6%',
    zIndex: '20',
    textAlign: 'center',
    fontFamily: '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif',
    fontWeight: '800',
    fontSize: '56px',
    lineHeight: '1.06',
    letterSpacing: '0.035em',
    textTransform: 'uppercase',
    textShadow: '0 3px 0 rgba(255, 255, 255, 0.45)',
    color: MAPA_COLORES_TITULAR.negro,
    opacity: '0',
    mixBlendMode: 'normal',
    transformOrigin: 'center center',
    transform: 'translateY(0px) scale(1)',
  });
  capa.appendChild(titularEl);

  // Capa SVG para líneas indicadoras y puntos de anclaje de etiquetas 3D
  const nsSvg = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(nsSvg, 'svg');
  svg.setAttribute('width', String(ancho));
  svg.setAttribute('height', String(alto));
  svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
  Object.assign(svg.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
  });
  capa.appendChild(svg);

  // Contenedor para textos de etiquetas 3D
  const capaEtiquetas = document.createElement('div');
  Object.assign(capaEtiquetas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
  });
  capa.appendChild(capaEtiquetas);

  contenedor.appendChild(capa);

  const vectorTemporal = new THREE.Vector3();

  /**
   * Actualiza el titular superior con control directo de opacidad, desplazamiento y escala.
   * @param {string} texto Texto a mostrar (en mayúsculas).
   * @param {'negro'|'rojo'|'blanco'} [color='negro'] Código de color.
   * @param {number} [opacidad=1] Opacidad [0..1].
   * @param {number} [desplazamientoY=0] Desplazamiento vertical en px.
   * @param {number} [escala=1] Escala uniforme para efecto pop.
   */
  function fijarTitular(texto, color = 'negro', opacidad = 1, desplazamientoY = 0, escala = 1) {
    titularEl.textContent = texto || '';
    titularEl.style.color = MAPA_COLORES_TITULAR[color] || color;
    titularEl.style.opacity = String(Math.max(0, Math.min(1, opacidad)));
    titularEl.style.transform = `translateY(${desplazamientoY.toFixed(2)}px) scale(${escala.toFixed(4)})`;

    // Halo blanco limpio estilo sticker/cartoon para titulares oscuros o rojos:
    // mantiene el texto 100 % legible cuando vigas de grúa o ventanas pasan detrás.
    if (color === 'negro' || color === 'rojo') {
      titularEl.style.webkitTextStroke = '3.5px rgba(255, 255, 255, 0.96)';
      titularEl.style.textShadow = [
        '-1px -1px 0 rgba(255,255,255,0.9)',
        '1px -1px 0 rgba(255,255,255,0.9)',
        '-1px 1px 0 rgba(255,255,255,0.9)',
        '1px 1px 0 rgba(255,255,255,0.9)',
        '0 2px 8px rgba(255,255,255,0.65)',
      ].join(', ');
      titularEl.style.paintOrder = 'stroke fill';
    } else {
      titularEl.style.webkitTextStroke = '0';
      titularEl.style.textShadow =
        color === 'blanco' ? '0 2px 10px rgba(0,0,0,0.45)' : 'none';
      titularEl.style.paintOrder = '';
    }
  }

  /**
   * Muestra un titular con golpe seco tipo "pop": escala 0.88 -> 1.0 en 0.12s con easeOutBack
   * y opacidad completa casi instantánea (sin transiciones grisáceas lentas).
   * @param {string} texto
   * @param {'negro'|'rojo'|'blanco'} [color='negro']
   * @param {number} tDesdeEntrada Tiempo transcurrido desde la aparición del titular (segundos).
   * @param {number} [duracionPop=0.12]
   */
  function mostrarTitularPop(texto, color = 'negro', tDesdeEntrada = 1, duracionPop = 0.12) {
    if (!texto || tDesdeEntrada < 0) {
      fijarTitular('', color, 0, 0, 1);
      return;
    }
    const p = Math.max(0, Math.min(1, tDesdeEntrada / duracionPop));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const easeBack = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    const escala = 0.88 + 0.12 * easeBack;
    const opacidad = Math.min(1, p * 4.5); // Opacidad 100% en ~1 frame
    fijarTitular(texto, color, opacidad, 0, escala);
  }

  /**
   * Limpia las etiquetas 3D del frame actual antes de proyectar las nuevas.
   */
  function limpiarEtiquetas3D() {
    svg.innerHTML = '';
    capaEtiquetas.innerHTML = '';
  }

  /**
   * Proyecta una coordenada 3D a píxeles de pantalla y dibuja una etiqueta callout blanca
   * con línea indicadora y punto de anclaje.
   * @param {THREE.Vector3} posicion3D Posición en mundo 3D.
   * @param {string} texto Texto de la etiqueta.
   * @param {THREE.Camera} camara Cámara activa.
   * @param {object} [opciones={}]
   * @param {number} [opciones.desfaseX=-120] Desfase horizontal del texto respecto al anclaje (px).
   * @param {number} [opciones.desfaseY=130] Desfase vertical del texto respecto al anclaje (px).
   * @param {number} [opciones.opacidad=1] Opacidad [0..1].
   */
  function etiqueta3D(posicion3D, texto, camara, opciones = {}) {
    const {
      desfaseX = -110,
      desfaseY = 135,
      opacidad = 1,
    } = opciones;

    const alpha = Math.max(0, Math.min(1, opacidad));
    if (alpha <= 0.001) return;

    vectorTemporal.copy(posicion3D).project(camara);
    const xAnclaje = (vectorTemporal.x * 0.5 + 0.5) * ancho;
    const yAnclaje = (-vectorTemporal.y * 0.5 + 0.5) * alto;

    // Texto de la etiqueta (se monta primero para medir su ancho real antes del clamp)
    const textoEl = document.createElement('div');
    textoEl.textContent = texto;
    Object.assign(textoEl.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      transform: 'translate(-50%, -50%)',
      fontFamily: '"Arial Black", "Montserrat", "Segoe UI", system-ui, sans-serif',
      fontWeight: '800',
      fontSize: '26px',
      letterSpacing: '0.03em',
      textTransform: 'uppercase',
      // Pastilla oscura semitransparente: la etiqueta se lee sobre pisos grises y estructuras claras.
      color: '#FFFFFF',
      backgroundColor: 'rgba(20, 20, 20, 0.85)',
      border: '1px solid #141414',
      borderRadius: '999px',
      padding: '2px 8px',
      whiteSpace: 'nowrap',
      textShadow: '0 2px 6px rgba(0, 0, 0, 0.55)',
      opacity: alpha.toFixed(3),
    });
    capaEtiquetas.appendChild(textoEl);

    // Clamp al margen seguro con 24px extra a izquierda y derecha respecto al ancho real de la pastilla.
    const margenSeguridadX = 24;
    const anchoReal = textoEl.offsetWidth || (texto.length * 18 + 20);
    const mitadAncho = anchoReal * 0.5;
    const minX = Math.min(ancho * 0.5, mitadAncho + margenSeguridadX);
    const maxX = Math.max(ancho * 0.5, ancho - mitadAncho - margenSeguridadX);
    const xTexto = Math.max(minX, Math.min(maxX, xAnclaje + desfaseX));
    const yTexto = Math.max(190, Math.min(alto - 60, yAnclaje + desfaseY));

    textoEl.style.left = `${xTexto.toFixed(1)}px`;
    textoEl.style.top = `${yTexto.toFixed(1)}px`;

    // Línea blanca indicadora (con ligero halo oscuro para legibilidad)
    const lineaSombra = document.createElementNS(nsSvg, 'line');
    lineaSombra.setAttribute('x1', xAnclaje.toFixed(1));
    lineaSombra.setAttribute('y1', yAnclaje.toFixed(1));
    lineaSombra.setAttribute('x2', xTexto.toFixed(1));
    lineaSombra.setAttribute('y2', (yTexto - 16).toFixed(1));
    lineaSombra.setAttribute('stroke', 'rgba(20, 20, 20, 0.35)');
    lineaSombra.setAttribute('stroke-width', '4');
    lineaSombra.setAttribute('stroke-linecap', 'round');
    lineaSombra.setAttribute('opacity', alpha.toFixed(3));
    svg.appendChild(lineaSombra);

    const linea = document.createElementNS(nsSvg, 'line');
    linea.setAttribute('x1', xAnclaje.toFixed(1));
    linea.setAttribute('y1', yAnclaje.toFixed(1));
    linea.setAttribute('x2', xTexto.toFixed(1));
    linea.setAttribute('y2', (yTexto - 16).toFixed(1));
    linea.setAttribute('stroke', '#FFFFFF');
    linea.setAttribute('stroke-width', '2.2');
    linea.setAttribute('stroke-linecap', 'round');
    linea.setAttribute('opacity', alpha.toFixed(3));
    svg.appendChild(linea);

    // Punto de anclaje circular blanco
    const punto = document.createElementNS(nsSvg, 'circle');
    punto.setAttribute('cx', xAnclaje.toFixed(1));
    punto.setAttribute('cy', yAnclaje.toFixed(1));
    punto.setAttribute('r', '4.8');
    punto.setAttribute('fill', '#FFFFFF');
    punto.setAttribute('stroke', '#141414');
    punto.setAttribute('stroke-width', '1.4');
    punto.setAttribute('opacity', alpha.toFixed(3));
    svg.appendChild(punto);
  }

  // Capa de guías de zona segura (oculta por defecto; solo para modo interactivo en navegador)
  const capaZonaSegura = document.createElement('div');
  capaZonaSegura.id = 'hud-zona-segura';
  Object.assign(capaZonaSegura.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    display: 'none',
    zIndex: '10000',
    fontFamily: '"Segoe UI", system-ui, sans-serif',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '0.04em',
  });
  capaZonaSegura.innerHTML = `
    <div style="position:absolute;top:0;left:0;right:0;height:22%;border-bottom:2px dashed rgba(56,189,248,0.95);background:rgba(56,189,248,0.10);">
      <span style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.85);color:#38bdf8;padding:2px 8px;border-radius:4px;white-space:nowrap;">ZONA SEGURA TITULAR (0%–22%)</span>
    </div>
    <div style="position:absolute;top:40%;left:6%;right:6%;height:32%;border:2px dashed rgba(34,197,94,0.9);background:rgba(34,197,94,0.06);">
      <span style="position:absolute;top:6px;left:8px;background:rgba(15,23,42,0.85);color:#4ade80;padding:2px 8px;border-radius:4px;white-space:nowrap;">ENCUADRE SUJETO (40%–72%)</span>
    </div>
    <div style="position:absolute;top:0;bottom:0;left:0;width:6%;border-right:1px dashed rgba(250,204,21,0.8);background:rgba(250,204,21,0.06);"></div>
    <div style="position:absolute;top:0;bottom:0;right:0;width:6%;border-left:1px dashed rgba(250,204,21,0.8);background:rgba(250,204,21,0.06);"></div>
    <div style="position:absolute;bottom:0;left:0;right:0;height:22%;border-top:2px dashed rgba(239,68,68,0.9);background:rgba(239,68,68,0.10);">
      <span style="position:absolute;top:6px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.85);color:#f87171;padding:2px 8px;border-radius:4px;white-space:nowrap;">ZONA UI REELS / SHORTS (78%–100%)</span>
    </div>
  `;
  capa.appendChild(capaZonaSegura);

  let zonaSeguraActiva = false;

  /**
   * Activa, desactiva o alterna la superposición visual de zonas seguras (solo vista interactiva).
   * @param {boolean} [activo] Si se omite, invierte el estado actual.
   * @returns {boolean} Estado resultante.
   */
  function alternarZonaSegura(activo) {
    zonaSeguraActiva = typeof activo === 'boolean' ? activo : !zonaSeguraActiva;
    capaZonaSegura.style.display = zonaSeguraActiva ? 'block' : 'none';
    return zonaSeguraActiva;
  }

  function estaZonaSeguraActiva() {
    return zonaSeguraActiva;
  }

  return {
    capa,
    fijarTitular,
    mostrarTitularPop,
    limpiarEtiquetas3D,
    etiqueta3D,
    alternarZonaSegura,
    estaZonaSeguraActiva,
  };
}
