// propsExtra2d.js — 6 props editoriales adicionales con sombreado editorial, Y-sorting y sockets.
// Coordenadas locales: origen en el centro del suelo del prop; se dibuja hacia arriba (-Y).

import { crearElSvg, asegurarSvgContenedor, hash01 } from './nucleo.js';

function resolverPos(opciones, defX = 360, defSuelo = 975) {
  return {
    x: opciones.x !== undefined ? opciones.x : defX,
    sueloY:
      opciones.sueloY !== undefined
        ? opciones.sueloY
        : opciones.zSuelo !== undefined
          ? opciones.zSuelo
          : opciones.ySuelo !== undefined
            ? opciones.ySuelo
            : defSuelo,
  };
}

/** 1. Auto editorial con escala humana real (~0.75-0.85 altura adulto), ruedas animables y faros. */
export function crearAutoEditorial2D(padreSvg, opciones = {}) {
  const escala = (opciones.escala !== undefined ? opciones.escala : 1) * 2.55;
  const direccion = opciones.direccion !== undefined ? opciones.direccion : 1;
  const color = opciones.color || '#d96b43';
  const colorSombra = opciones.colorSombra || '#b04e2d';
  const encendido = opciones.encendido !== false;
  const { x, sueloY } = resolverPos(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-auto-editorial' }, contenedor);
  const aplicarPos = (nx = x, ny = sueloY) => {
    grupo.setAttribute(
      'transform',
      `translate(${nx.toFixed(2)}, ${ny.toFixed(2)}) scale(${(escala * direccion).toFixed(4)}, ${escala.toFixed(4)})`
    );
  };
  aplicarPos();

  crearElSvg('ellipse', { cx: 0, cy: 3, rx: 148, ry: 12, fill: '#1b2633', opacity: 0.28 }, grupo);
  crearElSvg(
    'path',
    {
      d: 'M -134,-34 L -116,-78 Q -102,-104 -70,-104 L 46,-104 Q 78,-104 96,-74 L 136,-46 Q 152,-38 152,-20 L 152,-12 Q 152,-4 138,-4 L -136,-4 Q -148,-4 -148,-18 L -148,-26 Q -148,-34 -134,-34 Z',
      fill: color,
    },
    grupo
  );
  // Banda de sombra inferior + rim light superior brillante
  crearElSvg('rect', { x: -146, y: -26, width: 296, height: 22, rx: 8, fill: colorSombra, opacity: 0.72 }, grupo);
  crearElSvg('path', { d: 'M -70,-100 L 44,-100', stroke: '#FFF4D2', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.85 }, grupo);
  crearElSvg('path', { d: 'M -130,-32 L 122,-32', stroke: '#FFE6B8', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.45 }, grupo);
  // Ventanas con reflejo especular doble
  crearElSvg('path', { d: 'M -92,-56 L -74,-92 L -12,-92 L -12,-56 Z', fill: '#7AC4E8' }, grupo);
  crearElSvg('path', { d: 'M 2,-56 L 2,-92 L 54,-92 L 82,-56 Z', fill: '#97D4F2' }, grupo);
  crearElSvg('path', { d: 'M -68,-88 L -52,-60', stroke: '#ffffff', 'stroke-width': 5.5, opacity: 0.72, 'stroke-linecap': 'round' }, grupo);
  crearElSvg('path', { d: 'M 18,-88 L 36,-60', stroke: '#ffffff', 'stroke-width': 4.5, opacity: 0.6, 'stroke-linecap': 'round' }, grupo);
  // Faros
  crearElSvg('rect', { x: 132, y: -42, width: 18, height: 14, rx: 4, fill: encendido ? '#ffe699' : '#d8dee6' }, grupo);
  crearElSvg('rect', { x: -146, y: -40, width: 14, height: 14, rx: 4, fill: '#d64545' }, grupo);
  if (encendido) {
    crearElSvg('polygon', { points: '150,-42 250,-64 250,-8 150,-28', fill: '#ffe699', opacity: 0.22 }, grupo);
  }

  const ruedaA = crearElSvg('g', { transform: 'translate(-86, -16)' }, grupo);
  const ruedaB = crearElSvg('g', { transform: 'translate(84, -16)' }, grupo);
  for (const r of [ruedaA, ruedaB]) {
    crearElSvg('circle', { cx: 0, cy: 0, r: 26, fill: '#222833' }, r);
    crearElSvg('circle', { cx: 0, cy: 0, r: 13, fill: '#dce3eb' }, r);
    crearElSvg('line', { x1: -10, y1: 0, x2: 10, y2: 0, stroke: '#222833', 'stroke-width': 3 }, r);
  }

  return {
    grupo,
    x,
    sueloY,
    zSuelo: sueloY,
    ySuelo: sueloY,
    actualizar(tSeg = 0, { velocidad = 0, x: nx } = {}) {
      if (nx !== undefined) aplicarPos(nx, sueloY);
      const ang = (tSeg * velocidad * 180) % 360;
      ruedaA.setAttribute('transform', `translate(-86, -16) rotate(${ang.toFixed(1)})`);
      ruedaB.setAttribute('transform', `translate(84, -16) rotate(${ang.toFixed(1)})`);
    },
  };
}

/** 2. Farola urbana editorial (altura real sobre personajes) con halo luminoso animable. */
export function crearFarolaEditorial2D(padreSvg, opciones = {}) {
  const alto = opciones.alto !== undefined ? opciones.alto : 660;
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const encendida = opciones.encendida !== false;
  const colorPoste = opciones.colorPoste || '#2c3542';
  const { x, sueloY } = resolverPos(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-farola-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('ellipse', { cx: 0, cy: 2, rx: 24, ry: 6, fill: '#1a202c', opacity: 0.25 }, grupo);
  crearElSvg('rect', { x: -12, y: -18, width: 24, height: 18, rx: 4, fill: colorPoste }, grupo);
  crearElSvg('rect', { x: -5, y: -alto, width: 10, height: alto - 14, fill: colorPoste }, grupo);
  crearElSvg('path', { d: `M 0,${-alto + 16} Q 24,${-alto - 14} 58,${-alto + 8}`, fill: 'none', stroke: colorPoste, 'stroke-width': 8, 'stroke-linecap': 'round' }, grupo);
  crearElSvg('ellipse', { cx: 58, cy: -alto + 12, rx: 22, ry: 9, fill: colorPoste }, grupo);
  const bombilla = crearElSvg('ellipse', { cx: 58, cy: -alto + 18, rx: 14, ry: 7, fill: encendida ? '#ffe89e' : '#c9d4de' }, grupo);
  const halo = crearElSvg('circle', { cx: 58, cy: -alto + 22, r: 74, fill: '#ffe38f', opacity: encendida ? 0.22 : 0 }, grupo);

  return {
    grupo,
    x,
    sueloY,
    zSuelo: sueloY,
    ySuelo: sueloY,
    actualizar(tSeg = 0) {
      if (!encendida) return;
      const pulso = 0.2 + Math.sin(tSeg * 2.4) * 0.04;
      halo.setAttribute('opacity', pulso.toFixed(3));
      bombilla.setAttribute('opacity', '1');
    },
  };
}

/** 3. Sofá editorial a escala humana real con `socketAsiento` para sentar personajes. */
export function crearSofaEditorial2D(padreSvg, opciones = {}) {
  const ancho = opciones.ancho !== undefined ? opciones.ancho : 420;
  const alto = opciones.alto !== undefined ? opciones.alto : 230;
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const color = opciones.color || '#c96442';
  const colorClaro = opciones.colorClaro || '#de7c5b';
  const colorSombra = opciones.colorSombra || '#9c482c';
  const { x, sueloY } = resolverPos(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-sofa-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('ellipse', { cx: 0, cy: 3, rx: ancho * 0.54, ry: 10, fill: '#1e242b', opacity: 0.24 }, grupo);
  // Patas
  crearElSvg('rect', { x: -ancho * 0.44, y: -22, width: 12, height: 22, rx: 3, fill: '#4a3525' }, grupo);
  crearElSvg('rect', { x: ancho * 0.44 - 12, y: -22, width: 12, height: 22, rx: 3, fill: '#4a3525' }, grupo);
  // Respaldo y asiento
  crearElSvg('rect', { x: -ancho * 0.46, y: -alto, width: ancho * 0.92, height: alto * 0.62, rx: 22, fill: color }, grupo);
  crearElSvg('rect', { x: -ancho * 0.44, y: -alto * 0.52, width: ancho * 0.88, height: alto * 0.36, rx: 14, fill: colorClaro }, grupo);
  crearElSvg('rect', { x: -ancho * 0.48, y: -36, width: ancho * 0.96, height: 20, rx: 8, fill: colorSombra }, grupo);
  // Brazos
  crearElSvg('rect', { x: -ancho * 0.52, y: -alto * 0.68, width: 32, height: alto * 0.56, rx: 14, fill: colorSombra }, grupo);
  crearElSvg('rect', { x: ancho * 0.52 - 32, y: -alto * 0.68, width: 32, height: alto * 0.56, rx: 14, fill: colorSombra }, grupo);

  const socketAsiento = {
    x,
    y: sueloY - alto * 0.44 * escala,
    ancho: ancho * 0.72 * escala,
  };

  return {
    grupo,
    socketAsiento,
    x,
    sueloY,
    zSuelo: sueloY,
    ySuelo: sueloY,
    actualizar() {},
  };
}

/** 4. Planta en maceta editorial con vaivén orgánico de hojas. */
export function crearPlantaMacetaEditorial2D(padreSvg, opciones = {}) {
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const colorMaceta = opciones.colorMaceta || '#c46c47';
  const colorHoja = opciones.colorHoja || '#3a8c5f';
  const semilla = opciones.semilla !== undefined ? opciones.semilla : 5;
  const { x, sueloY } = resolverPos(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-planta-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('ellipse', { cx: 0, cy: 2, rx: 32, ry: 7, fill: '#1e2b24', opacity: 0.22 }, grupo);
  const follaje = crearElSvg('g', { transform: 'translate(0, -68)' }, grupo);
  const hojas = [
    { rot: -38, h: 78, col: colorHoja },
    { rot: -14, h: 96, col: '#4ca674' },
    { rot: 12, h: 92, col: colorHoja },
    { rot: 36, h: 74, col: '#2d704b' },
  ];
  for (const h of hojas) {
    crearElSvg('ellipse', { cx: 0, cy: -h.h * 0.5, rx: 14, ry: h.h * 0.52, fill: h.col, transform: `rotate(${h.rot})` }, follaje);
  }
  crearElSvg('polygon', { points: '-32,-68 32,-68 24,0 -24,0', fill: colorMaceta }, grupo);
  crearElSvg('rect', { x: -36, y: -76, width: 72, height: 14, rx: 5, fill: '#a65432' }, grupo);

  return {
    grupo,
    x,
    sueloY,
    zSuelo: sueloY,
    ySuelo: sueloY,
    actualizar(tSeg = 0) {
      const ang = Math.sin(tSeg * 1.9 + semilla) * 2.8;
      follaje.setAttribute('transform', `translate(0, -68) rotate(${ang.toFixed(2)})`);
    },
  };
}

/** 5. Estantería / librero editorial con libros y carpetas variados por semilla. */
export function crearEstanteriaEditorial2D(padreSvg, opciones = {}) {
  const ancho = opciones.ancho !== undefined ? opciones.ancho : 210;
  const alto = opciones.alto !== undefined ? opciones.alto : 280;
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const semilla = opciones.semilla !== undefined ? opciones.semilla : 9;
  const colorMadera = opciones.colorMadera || '#8a5d3b';
  const { x, sueloY } = resolverPos(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-estanteria-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('rect', { x: -ancho / 2, y: -alto, width: ancho, height: alto, rx: 6, fill: colorMadera }, grupo);
  crearElSvg('rect', { x: -ancho / 2 + 10, y: -alto + 10, width: ancho - 20, height: alto - 20, fill: '#5c3c24' }, grupo);

  const coloresLibro = ['#d96b43', '#3b7ea1', '#4b9c6e', '#e3b24c', '#7a5c99'];
  for (let rep = 0; rep < 3; rep += 1) {
    const yRep = -alto + 84 + rep * 84;
    crearElSvg('rect', { x: -ancho / 2 + 8, y: yRep, width: ancho - 16, height: 10, fill: colorMadera }, grupo);
    let cursorX = -ancho / 2 + 18;
    for (let k = 0; k < 6; k += 1) {
      const wL = 18 + Math.round(hash01(semilla * 17 + rep * 13 + k * 7) * 10);
      const hL = 42 + Math.round(hash01(semilla * 23 + rep * 11 + k * 5) * 24);
      if (cursorX + wL > ancho / 2 - 18) break;
      const col = coloresLibro[(rep * 3 + k) % coloresLibro.length];
      crearElSvg('rect', { x: cursorX, y: yRep - hL, width: wL - 2, height: hL, rx: 2, fill: col }, grupo);
      cursorX += wL + 2;
    }
  }

  return {
    grupo,
    x,
    sueloY,
    zSuelo: sueloY,
    ySuelo: sueloY,
    actualizar() {},
  };
}

/** 6. Cajero automático / ATM editorial a escala humana real (~1.05 altura adulto). */
export function crearCajeroEditorial2D(padreSvg, opciones = {}) {
  const escala = (opciones.escala !== undefined ? opciones.escala : 1) * 1.55;
  const color = opciones.color || '#2c4a6e';
  const colorPantalla = opciones.colorPantalla || '#5bc0be';
  const { x, sueloY } = resolverPos(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-cajero-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('ellipse', { cx: 0, cy: 3, rx: 72, ry: 9, fill: '#1a232e', opacity: 0.25 }, grupo);
  crearElSvg('rect', { x: -64, y: -268, width: 128, height: 268, rx: 12, fill: color }, grupo);
  crearElSvg('rect', { x: 24, y: -268, width: 40, height: 268, rx: 8, fill: '#1b314a', opacity: 0.55 }, grupo);
  crearElSvg('rect', { x: -50, y: -250, width: 100, height: 26, rx: 6, fill: '#f2b84b' }, grupo);
  const pantalla = crearElSvg('rect', { x: -46, y: -210, width: 92, height: 64, rx: 6, fill: colorPantalla }, grupo);
  // UI mínima y brillo especular en pantalla del cajero
  crearElSvg('rect', { x: -38, y: -200, width: 52, height: 10, rx: 3, fill: '#FFFFFF', opacity: 0.72 }, grupo);
  crearElSvg('rect', { x: -38, y: -182, width: 72, height: 8, rx: 3, fill: '#E2FAF8', opacity: 0.55 }, grupo);
  crearElSvg('path', { d: 'M -36,-206 L -12,-150', stroke: '#FFFFFF', 'stroke-width': 8, opacity: 0.22, 'stroke-linecap': 'round' }, grupo);
  crearElSvg('line', { x1: -56, y1: -264, x2: 52, y2: -264, stroke: '#93C5FD', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.7 }, grupo);
  // Teclado y ranura de tarjeta
  crearElSvg('rect', { x: -46, y: -132, width: 54, height: 34, rx: 4, fill: '#d6dfe8' }, grupo);
  crearElSvg('rect', { x: 16, y: -124, width: 28, height: 8, rx: 3, fill: '#162230' }, grupo);
  // Dispensador
  crearElSvg('rect', { x: -42, y: -80, width: 84, height: 18, rx: 4, fill: '#162230' }, grupo);

  return {
    grupo,
    x,
    sueloY,
    zSuelo: sueloY,
    ySuelo: sueloY,
    actualizar(tSeg = 0) {
      const op = 0.88 + Math.sin(tSeg * 3.0) * 0.1;
      pantalla.setAttribute('opacity', op.toFixed(3));
    },
  };
}
