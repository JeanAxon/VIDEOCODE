// props2d.js — props editoriales parametricas con paleta y sockets.
// Coordenadas locales: origen en el centro del suelo del prop; se dibuja hacia arriba (-Y).

import { crearElSvg, asegurarSvgContenedor, hash01, modPositivo, lim } from './nucleo.js';

function resolverPosicion(opciones, defectoX = 360, defectoSuelo = 975) {
  return {
    x: opciones.x !== undefined ? opciones.x : defectoX,
    sueloY: opciones.sueloY !== undefined
      ? opciones.sueloY
      : (opciones.zSuelo !== undefined ? opciones.zSuelo : (opciones.ySuelo !== undefined ? opciones.ySuelo : defectoSuelo)),
  };
}

function colorDe(opciones, claveOpcion, clavePaleta, defecto) {
  if (opciones[claveOpcion]) return opciones[claveOpcion];
  if (opciones.paleta && opciones.paleta[clavePaleta]) return opciones.paleta[clavePaleta];
  return defecto;
}

export function crearCasaEditorial2D(padreSvg, opciones = {}) {
  const ancho = opciones.ancho !== undefined ? opciones.ancho : 320;
  const alto = opciones.alto !== undefined ? opciones.alto : 260;
  const pisos = lim(Math.round(opciones.pisos !== undefined ? opciones.pisos : 2), 1, 4);
  const semilla = opciones.semilla !== undefined ? opciones.semilla : 7;
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const colorFachada = colorDe(opciones, 'colorFachada', 'fachada', '#f2d5a0');
  const colorTecho = colorDe(opciones, 'colorTecho', 'techo', '#b55242');
  const { x, sueloY } = resolverPosicion(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-casa-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('ellipse', { cx: 0, cy: 3, rx: ancho * 0.62, ry: 11, fill: '#1e4634', opacity: 0.28 }, grupo);

  const altoTecho = ancho * 0.34;
  const yTop = -alto;
  crearElSvg('rect', { x: (-ancho / 2).toFixed(1), y: yTop.toFixed(1), width: ancho, height: alto, fill: colorFachada }, grupo);
  crearElSvg('rect', { x: (ancho * 0.18).toFixed(1), y: yTop.toFixed(1), width: (ancho * 0.32).toFixed(1), height: alto, fill: '#000000', opacity: 0.12 }, grupo);
  crearElSvg('rect', { x: (-ancho / 2).toFixed(1), y: -18, width: ancho, height: 18, fill: '#000000', opacity: 0.1 }, grupo);

  crearElSvg('path', {
    d: `M ${(-ancho / 2 - 20).toFixed(1)},${yTop.toFixed(1)} L 0,${(yTop - altoTecho).toFixed(1)} L ${(ancho / 2 + 20).toFixed(1)},${yTop.toFixed(1)} Z`,
    fill: colorTecho
  }, grupo);
  crearElSvg('polygon', {
    points: `${(-ancho / 2 - 20).toFixed(1)},${yTop.toFixed(1)} ${(ancho / 2 + 20).toFixed(1)},${yTop.toFixed(1)} ${(ancho / 2 + 8).toFixed(1)},${(yTop + 16).toFixed(1)} ${(-ancho / 2 - 8).toFixed(1)},${(yTop + 16).toFixed(1)}`,
    fill: '#000000', opacity: 0.14
  }, grupo);

  const conChimenea = opciones.chimenea !== false && hash01(semilla * 3.1) > 0.3;
  const xChimenea = ancho * 0.26;
  const yChimeneaTop = yTop - altoTecho * 0.52;
  let grupoHumo = null;
  const humos = [];
  if (conChimenea) {
    crearElSvg('rect', { x: (xChimenea - 13).toFixed(1), y: yChimeneaTop.toFixed(1), width: 26, height: 64, fill: '#9a6a5a' }, grupo);
    crearElSvg('rect', { x: (xChimenea - 18).toFixed(1), y: (yChimeneaTop - 8).toFixed(1), width: 36, height: 10, fill: '#7a5244' }, grupo);
    grupoHumo = crearElSvg('g', {}, grupo);
    for (let i = 0; i < 3; i++) {
      humos.push(crearElSvg('circle', { cx: xChimenea, cy: yChimeneaTop - 14, r: 9, fill: '#eef3f0', opacity: 0.6 }, grupoHumo));
    }
  }

  const columnas = opciones.columnas !== undefined ? opciones.columnas : Math.max(2, Math.round(ancho / 105));
  const anchoZonaVentanas = ancho - 70;
  const altoZonaVentanas = Math.max(alto - 118, 70);
  for (let fila = 0; fila < pisos; fila++) {
    for (let columna = 0; columna < columnas; columna++) {
      const xVentana = -ancho / 2 + 35 + columna * (anchoZonaVentanas / columnas) + 6;
      const yVentana = yTop + 30 + fila * (altoZonaVentanas / Math.max(pisos, 1));
      const anchoVentana = anchoZonaVentanas / columnas - 24;
      const altoVentana = Math.min(64, altoZonaVentanas / Math.max(pisos, 1) - 14);
      const encendida = hash01(semilla * 7.3 + fila * 13 + columna * 29) > 0.55;
      crearElSvg('rect', { x: xVentana.toFixed(1), y: yVentana.toFixed(1), width: anchoVentana.toFixed(1), height: altoVentana.toFixed(1), fill: '#f6ecd8' }, grupo);
      const xCristal = xVentana + 5;
      const yCristal = yVentana + 5;
      const anchoCristal = anchoVentana - 10;
      const altoCristal = altoVentana - 10;
      crearElSvg('rect', { x: xCristal.toFixed(1), y: yCristal.toFixed(1), width: anchoCristal.toFixed(1), height: altoCristal.toFixed(1), fill: encendida ? '#ffd98a' : '#33505e' }, grupo);
      crearElSvg('polygon', {
        points: `${(xCristal + 4).toFixed(1)},${yCristal.toFixed(1)} ${(xCristal + anchoCristal * 0.45).toFixed(1)},${yCristal.toFixed(1)} ${(xCristal + anchoCristal * 0.2).toFixed(1)},${(yCristal + altoCristal).toFixed(1)} ${xCristal.toFixed(1)},${(yCristal + altoCristal).toFixed(1)}`,
        fill: '#ffffff', opacity: 0.28
      }, grupo);
      crearElSvg('rect', { x: (xCristal + anchoCristal / 2 - 2).toFixed(1), y: yCristal.toFixed(1), width: 4, height: altoCristal.toFixed(1), fill: '#f6ecd8' }, grupo);
      crearElSvg('rect', { x: xCristal.toFixed(1), y: (yCristal + altoCristal / 2 - 2).toFixed(1), width: anchoCristal.toFixed(1), height: 4, fill: '#f6ecd8' }, grupo);
    }
  }

  crearElSvg('path', {
    d: `M -24,0 L -24,-92 Q 0,-108 24,-92 L 24,0 Z`,
    fill: colorDe(opciones, 'colorPuerta', 'puerta', '#7a4a33')
  }, grupo);
  crearElSvg('circle', { cx: 0, cy: -78, r: 8, fill: '#ffd98a' }, grupo);
  crearElSvg('circle', { cx: 14, cy: -44, r: 5, fill: '#f2d5a0' }, grupo);
  crearElSvg('rect', { x: -38, y: -6, width: 76, height: 8, fill: '#9a8a76' }, grupo);

  function actualizar(tSeg) {
    if (!grupoHumo) return;
    for (let i = 0; i < humos.length; i++) {
      const progreso = modPositivo(tSeg * 0.22 + i / 3 + hash01(semilla + i * 2.7) * 0.2, 1);
      const humo = humos[i];
      humo.setAttribute('cx', (xChimenea + Math.sin(tSeg * 1.7 + i * 2.1) * 6 + progreso * 26).toFixed(1));
      humo.setAttribute('cy', (yChimeneaTop - 10 - progreso * 105).toFixed(1));
      humo.setAttribute('r', (8 + progreso * 15).toFixed(1));
      humo.setAttribute('opacity', ((1 - progreso) * 0.7).toFixed(2));
    }
  }

  return {
    grupo, actualizar, x, sueloY,
    zSuelo: sueloY, ySuelo: sueloY,
    ancho: ancho * escala, alto: (alto + altoTecho) * escala
  };
}

export function crearArbolEditorial2D(padreSvg, opciones = {}) {
  const tipo = opciones.tipo || 'frondoso';
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const semilla = opciones.semilla !== undefined ? opciones.semilla : 11;
  const colorCopa = colorDe(opciones, 'colorCopa', 'copa', '#3f915f');
  const colorTronco = colorDe(opciones, 'colorTronco', 'tronco', '#7a5236');
  const { x, sueloY } = resolverPosicion(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-arbol-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('ellipse', { cx: 0, cy: 3, rx: 64, ry: 9, fill: '#1e4634', opacity: 0.3 }, grupo);
  crearElSvg('path', {
    d: 'M -10,0 C -6,-52 5,-88 3,-128 L 13,-128 C 11,-86 14,-48 16,0 Z',
    fill: colorTronco
  }, grupo);
  crearElSvg('path', { d: 'M 4,-96 C -22,-112 -34,-128 -44,-148', fill: 'none', stroke: colorTronco, 'stroke-width': 7, 'stroke-linecap': 'round' }, grupo);
  crearElSvg('path', { d: 'M 6,-104 C 24,-120 34,-136 42,-154', fill: 'none', stroke: colorTronco, 'stroke-width': 7, 'stroke-linecap': 'round' }, grupo);

  const grupoCopa = crearElSvg('g', {}, grupo);
  if (tipo === 'pino') {
    const capasPino = [
      { ancho: 150, baseY: -118, alto: 92 },
      { ancho: 118, baseY: -178, alto: 86 },
      { ancho: 82, baseY: -234, alto: 82 }
    ];
    for (let i = 0; i < capasPino.length; i++) {
      const capa = capasPino[i];
      crearElSvg('polygon', {
        points: `${(4 - capa.ancho / 2).toFixed(1)},${capa.baseY} 4,${(capa.baseY - capa.alto)} ${(4 + capa.ancho / 2).toFixed(1)},${capa.baseY}`,
        fill: colorCopa
      }, grupoCopa);
      crearElSvg('polygon', {
        points: `${(4 + capa.ancho * 0.08).toFixed(1)},${capa.baseY} 4,${(capa.baseY - capa.alto)} ${(4 + capa.ancho / 2).toFixed(1)},${capa.baseY}`,
        fill: '#000000', opacity: 0.14
      }, grupoCopa);
    }
  } else {
    const copos = [
      { dx: -52, dy: -150, r: 42 }, { dx: -24, dy: -186, r: 54 }, { dx: 22, dy: -192, r: 58 },
      { dx: 58, dy: -158, r: 44 }, { dx: 0, dy: -140, r: 48 }, { dx: 34, dy: -122, r: 34 }, { dx: -38, dy: -124, r: 32 }
    ];
    for (let i = 0; i < copos.length; i++) {
      const copo = copos[i];
      const cx = 4 + copo.dx + (hash01(semilla * 3.3 + i * 7.1) - 0.5) * 16;
      const cy = copo.dy + (hash01(semilla * 5.1 + i * 4.3) - 0.5) * 12;
      crearElSvg('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: copo.r, fill: colorCopa }, grupoCopa);
      if (i % 2 === 0) {
        crearElSvg('circle', { cx: (cx - copo.r * 0.3).toFixed(1), cy: (cy - copo.r * 0.34).toFixed(1), r: (copo.r * 0.42).toFixed(1), fill: '#ffffff', opacity: 0.12 }, grupoCopa);
      } else {
        crearElSvg('circle', { cx: (cx + copo.r * 0.32).toFixed(1), cy: (cy + copo.r * 0.3).toFixed(1), r: (copo.r * 0.45).toFixed(1), fill: '#000000', opacity: 0.13 }, grupoCopa);
      }
    }
    if (opciones.frutos !== false) {
      const colorFruto = colorDe(opciones, 'colorFruto', 'flor', '#ef6a6a');
      for (let i = 0; i < 5; i++) {
        const cx = 4 + (hash01(semilla * 9.7 + i * 13.1) - 0.5) * 150;
        const cy = -150 + (hash01(semilla * 11.3 + i * 6.7) - 0.5) * 90;
        crearElSvg('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 6, fill: colorFruto }, grupoCopa);
      }
    }
  }

  function actualizar(tSeg) {
    const vaiven = Math.sin(tSeg * 1.35 + semilla) * (tipo === 'pino' ? 1.1 : 2.1);
    // Pivote estricto en la unión tronco-copa: tronco y sombra permanecen 100 % inmóviles.
    grupoCopa.setAttribute('transform', `rotate(${vaiven.toFixed(2)}, 4, -124)`);
  }

  return { grupo, grupoCopa, actualizar, x, sueloY, zSuelo: sueloY, ySuelo: sueloY };
}

export function crearMesaEditorial2D(padreSvg, opciones = {}) {
  const ancho = opciones.ancho !== undefined ? opciones.ancho : 300;
  const alto = opciones.alto !== undefined ? opciones.alto : 150;
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const color = colorDe(opciones, 'color', 'mesa', '#9a6a43');
  const { x, sueloY } = resolverPosicion(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-mesa-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  crearElSvg('ellipse', { cx: 0, cy: 3, rx: ancho * 0.55, ry: 9, fill: '#1e4634', opacity: 0.28 }, grupo);
  for (const ladoX of [-ancho / 2 + 18, ancho / 2 - 34]) {
    crearElSvg('rect', { x: ladoX.toFixed(1), y: (-alto + 16).toFixed(1), width: 16, height: (alto - 16).toFixed(1), fill: color }, grupo);
  }
  crearElSvg('rect', { x: (ancho / 2 - 34).toFixed(1), y: (-alto + 16).toFixed(1), width: 16, height: (alto - 16).toFixed(1), fill: '#000000', opacity: 0.15 }, grupo);
  crearElSvg('rect', { x: (-ancho / 2 + 34).toFixed(1), y: -42, width: (ancho - 68).toFixed(1), height: 12, fill: color, opacity: 0.85 }, grupo);
  crearElSvg('rect', { x: (-ancho / 2 + 10).toFixed(1), y: (-alto + 14).toFixed(1), width: (ancho - 20).toFixed(1), height: 22, fill: '#000000', opacity: 0.14 }, grupo);
  crearElSvg('rect', { x: (-ancho / 2 - 14).toFixed(1), y: (-alto - 16).toFixed(1), width: (ancho + 28).toFixed(1), height: 20, rx: 9, fill: color }, grupo);
  crearElSvg('rect', { x: (-ancho / 2 - 10).toFixed(1), y: (-alto - 15).toFixed(1), width: (ancho + 20).toFixed(1), height: 7, rx: 3, fill: '#ffffff', opacity: 0.18 }, grupo);
  crearElSvg('rect', { x: (-ancho / 2 - 14).toFixed(1), y: (-alto + 1).toFixed(1), width: (ancho + 28).toFixed(1), height: 5, fill: '#000000', opacity: 0.18 }, grupo);

  if (opciones.jarron !== false) {
    const xJarron = -ancho * 0.22;
    crearElSvg('path', {
      d: `M ${(xJarron - 13).toFixed(1)},${(-alto - 16).toFixed(1)} C ${(xJarron - 16).toFixed(1)},${(-alto - 34).toFixed(1)} ${(xJarron - 8).toFixed(1)},${(-alto - 40).toFixed(1)} ${(xJarron - 8).toFixed(1)},${(-alto - 46).toFixed(1)} L ${(xJarron + 8).toFixed(1)},${(-alto - 46).toFixed(1)} C ${(xJarron + 8).toFixed(1)},${(-alto - 40).toFixed(1)} ${(xJarron + 16).toFixed(1)},${(-alto - 34).toFixed(1)} ${(xJarron + 13).toFixed(1)},${(-alto - 16).toFixed(1)} Z`,
      fill: '#b55242'
    }, grupo);
    const coloresFlores = ['#ef6a6a', '#ffd66e', '#e88ac0'];
    for (let i = 0; i < 3; i++) {
      crearElSvg('circle', { cx: (xJarron - 10 + i * 10).toFixed(1), cy: (-alto - 56 - (i % 2) * 7).toFixed(1), r: 7, fill: coloresFlores[i] }, grupo);
    }
  }

  const socketSuperficie = { x, y: sueloY + (-alto - 16) * escala, ancho: ancho * escala };
  return {
    grupo, socketSuperficie, x, sueloY, zSuelo: sueloY, ySuelo: sueloY,
    actualizar() {}
  };
}

export function crearSillaEditorial2D(padreSvg, opciones = {}) {
  const tipo = opciones.tipo || 'silla';
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const color = colorDe(opciones, 'color', tipo === 'banca' ? 'banca' : 'silla', '#9a6a43');
  const direccion = opciones.direccion !== undefined ? opciones.direccion : -1;
  const { x, sueloY } = resolverPosicion(opciones);
  const flipX = direccion < 0 ? 1 : -1;

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: `prop-${tipo}-editorial` }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${(escala * flipX).toFixed(4)}, ${escala.toFixed(4)})`);

  let socketAsiento;
  if (tipo === 'banca') {
    const altoAsiento = 92;
    crearElSvg('ellipse', { cx: 0, cy: 3, rx: 182, ry: 10, fill: '#1e4634', opacity: 0.3 }, grupo);
    for (const ladoX of [-142, 130]) {
      crearElSvg('rect', { x: ladoX, y: -190, width: 12, height: 190, fill: '#43515a' }, grupo);
      crearElSvg('rect', { x: ladoX, y: -altoAsiento, width: 12, height: altoAsiento, fill: '#43515a' }, grupo);
    }
    for (let i = 0; i < 3; i++) {
      crearElSvg('rect', { x: -152, y: (-altoAsiento - i * 9).toFixed(1), width: 304, height: 7, rx: 3, fill: color }, grupo);
    }
    crearElSvg('rect', { x: -152, y: -182, width: 304, height: 16, rx: 7, fill: color }, grupo);
    crearElSvg('rect', { x: -152, y: -146, width: 304, height: 16, rx: 7, fill: color }, grupo);
    crearElSvg('rect', { x: -152, y: -182, width: 304, height: 6, fill: '#ffffff', opacity: 0.16 }, grupo);
    crearElSvg('rect', { x: -120, y: -58, width: 240, height: 10, fill: '#43515a' }, grupo);
    socketAsiento = { x, y: sueloY - altoAsiento * escala, ancho: 292 * escala };
  } else {
    const altoAsiento = 96;
    crearElSvg('ellipse', { cx: 0, cy: 3, rx: 78, ry: 9, fill: '#1e4634', opacity: 0.3 }, grupo);
    crearElSvg('rect', { x: -52, y: -altoAsiento, width: 11, height: altoAsiento, fill: color }, grupo);
    crearElSvg('rect', { x: 38, y: -altoAsiento, width: 11, height: altoAsiento, fill: color }, grupo);
    crearElSvg('rect', { x: 38, y: -altoAsiento, width: 11, height: altoAsiento, fill: '#000000', opacity: 0.16 }, grupo);
    crearElSvg('rect', { x: -44, y: -34, width: 82, height: 9, fill: color, opacity: 0.85 }, grupo);
    crearElSvg('rect', { x: 58, y: -245, width: 14, height: 137, fill: color }, grupo);
    for (const yListon of [-232, -196, -160, -128]) {
      crearElSvg('rect', { x: -8, y: yListon, width: 80, height: 14, rx: 6, fill: color }, grupo);
    }
    crearElSvg('rect', { x: -62, y: -108, width: 128, height: 14, rx: 6, fill: color }, grupo);
    crearElSvg('rect', { x: -62, y: -108, width: 128, height: 6, rx: 3, fill: '#ffffff', opacity: 0.18 }, grupo);
    socketAsiento = { x, y: sueloY - 108 * escala, ancho: 120 * escala };
  }

  return {
    grupo, socketAsiento, tipo, x, sueloY, zSuelo: sueloY, ySuelo: sueloY,
    actualizar() {}
  };
}

/** Mostrador bancario/oficina con frente de madera, cubierta pulida y cristal separador. */
export function crearMostradorEditorial2D(padreSvg, opciones = {}) {
  const ancho = opciones.ancho !== undefined ? opciones.ancho : 380;
  const alto = opciones.alto !== undefined ? opciones.alto : 162;
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const altoCristal = opciones.altoCristal !== undefined ? opciones.altoCristal : 92;
  const color = colorDe(opciones, 'color', 'mostrador', '#53687e');
  const colorCubierta = colorDe(opciones, 'colorCubierta', 'cubierta', '#dce4ec');
  const { x, sueloY } = resolverPosicion(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-mostrador-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  // Sombra suave en el suelo
  crearElSvg('ellipse', { cx: 0, cy: 4, rx: ancho * 0.56, ry: 10, fill: '#1f2d3a', opacity: 0.24 }, grupo);
  // Cuerpo principal
  crearElSvg('rect', { x: (-ancho / 2).toFixed(1), y: (-alto).toFixed(1), width: ancho, height: alto, rx: 8, fill: color }, grupo);
  // Paneles decorativos
  const cantPaneles = 3;
  const anchoPanel = (ancho - 48) / cantPaneles;
  for (let i = 0; i < cantPaneles; i += 1) {
    const px = -ancho / 2 + 16 + i * (anchoPanel + 8);
    crearElSvg('rect', { x: px.toFixed(1), y: (-alto + 28).toFixed(1), width: anchoPanel.toFixed(1), height: (alto - 52).toFixed(1), rx: 5, fill: '#ffffff', opacity: 0.10 }, grupo);
  }
  // Zócalo inferior oscuro
  crearElSvg('rect', { x: (-ancho / 2).toFixed(1), y: -16, width: ancho, height: 16, rx: 3, fill: '#1e293b', opacity: 0.35 }, grupo);
  // Cubierta superior pulida
  crearElSvg('rect', { x: (-ancho / 2 - 12).toFixed(1), y: (-alto - 14).toFixed(1), width: ancho + 24, height: 22, rx: 7, fill: colorCubierta }, grupo);
  crearElSvg('rect', { x: (-ancho / 2 - 12).toFixed(1), y: (-alto + 3).toFixed(1), width: ancho + 24, height: 5, fill: '#000000', opacity: 0.14 }, grupo);

  // Cristal separador translúcido (si no se desactiva)
  if (opciones.cristal !== false && altoCristal > 0) {
    const yCristal = -alto - 14 - altoCristal;
    crearElSvg('rect', {
      x: (-ancho * 0.44).toFixed(1), y: yCristal.toFixed(1),
      width: (ancho * 0.88).toFixed(1), height: altoCristal.toFixed(1),
      rx: 6, fill: '#cfe6f7', opacity: 0.28, stroke: '#9ab6cc', 'stroke-width': 3,
    }, grupo);
    crearElSvg('polygon', {
      points: `${(-ancho * 0.38).toFixed(1)},${yCristal.toFixed(1)} ${(-ancho * 0.24).toFixed(1)},${yCristal.toFixed(1)} ${(-ancho * 0.34).toFixed(1)},${(-alto - 14).toFixed(1)} ${(-ancho * 0.44).toFixed(1)},${(-alto - 14).toFixed(1)}`,
      fill: '#ffffff', opacity: 0.32,
    }, grupo);
    // Ranura de atención para documentos
    crearElSvg('rect', { x: -46, y: (-alto - 32).toFixed(1), width: 92, height: 18, rx: 5, fill: '#1e293b', opacity: 0.25 }, grupo);
  }

  const socketSuperficie = { x, y: sueloY + (-alto - 14) * escala, ancho: ancho * escala };
  return {
    grupo, socketSuperficie, x, sueloY, zSuelo: sueloY, ySuelo: sueloY,
    ancho: ancho * escala, alto: (alto + altoCristal + 14) * escala,
    actualizar() {},
  };
}

/** Laptop estilizada de escritorio con pulso suave de pantalla. */
export function crearLaptopEditorial2D(padreSvg, opciones = {}) {
  const ancho = opciones.ancho !== undefined ? opciones.ancho : 118;
  const alto = opciones.alto !== undefined ? opciones.alto : 74;
  const escala = opciones.escala !== undefined ? opciones.escala : 1;
  const { x, sueloY } = resolverPosicion(opciones);

  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: 'prop-laptop-editorial' }, contenedor);
  grupo.setAttribute('transform', `translate(${x.toFixed(2)}, ${sueloY.toFixed(2)}) scale(${escala.toFixed(4)})`);

  // Tapa y pantalla
  crearElSvg('rect', { x: (-ancho * 0.46).toFixed(1), y: (-alto - 6).toFixed(1), width: (ancho * 0.92).toFixed(1), height: alto, rx: 7, fill: '#2c3646' }, grupo);
  const pantalla = crearElSvg('rect', { x: (-ancho * 0.40).toFixed(1), y: (-alto + 1).toFixed(1), width: (ancho * 0.80).toFixed(1), height: (alto - 14).toFixed(1), rx: 4, fill: '#63a4d8' }, grupo);
  crearElSvg('rect', { x: (-ancho * 0.34).toFixed(1), y: (-alto + 12).toFixed(1), width: (ancho * 0.42).toFixed(1), height: 6, rx: 3, fill: '#e6f3fc', opacity: 0.82 }, grupo);
  crearElSvg('rect', { x: (-ancho * 0.34).toFixed(1), y: (-alto + 24).toFixed(1), width: (ancho * 0.62).toFixed(1), height: 5, rx: 2, fill: '#d6ecfb', opacity: 0.65 }, grupo);
  crearElSvg('rect', { x: (-ancho * 0.34).toFixed(1), y: (-alto + 35).toFixed(1), width: (ancho * 0.48).toFixed(1), height: 5, rx: 2, fill: '#d6ecfb', opacity: 0.55 }, grupo);
  const brillo = crearElSvg('rect', { x: (-ancho * 0.40).toFixed(1), y: (-alto + 1).toFixed(1), width: (ancho * 0.80).toFixed(1), height: (alto - 14).toFixed(1), rx: 4, fill: '#ffffff', opacity: 0.14 }, grupo);
  // Base de aluminio
  crearElSvg('path', { d: `M ${(-ancho * 0.52).toFixed(1)},-6 L ${(ancho * 0.52).toFixed(1)},-6 L ${(ancho * 0.46).toFixed(1)},3 L ${(-ancho * 0.46).toFixed(1)},3 Z`, fill: '#94a3b8' }, grupo);

  function actualizar(tSeg) {
    const pulso = 0.08 + Math.sin(tSeg * 2.3) * 0.07;
    brillo.setAttribute('opacity', pulso.toFixed(3));
    pantalla.setAttribute('opacity', (0.94 + Math.sin(tSeg * 1.7) * 0.06).toFixed(3));
  }

  return {
    grupo, actualizar, x, sueloY, zSuelo: sueloY, ySuelo: sueloY,
    ancho: ancho * escala, alto: alto * escala,
  };
}

/**
 * Prop compacto acoplable a socket de mano (`manoDer`/`manoIzq`) con pivote en el punto de agarre real (0, 0).
 * Tipos: `'documento' | 'celular' | 'carpeta' | 'llave' | 'billete'`.
 */
export function crearPropManoEditorial2D(padreSvg, opciones = {}) {
  const tipo = String(opciones.tipo || 'documento');
  const escalaBase = opciones.escala !== undefined ? opciones.escala : 1;
  const contenedor = asegurarSvgContenedor(padreSvg);
  const grupo = crearElSvg('g', { class: `prop-mano-editorial tipo-${tipo}` }, contenedor);
  let brilloPantalla = null;

  if (tipo === 'celular') {
    // Pivote (0, 0) en el borde inferior/central donde los dedos sujetan el teléfono; cuerpo hacia arriba (-Y).
    crearElSvg('rect', { x: -14, y: -48, width: 28, height: 52, rx: 6, fill: '#1e293b', stroke: '#0f172a', 'stroke-width': 1.8 }, grupo);
    crearElSvg('rect', { x: -11, y: -43, width: 22, height: 40, rx: 3, fill: '#7ec0ee' }, grupo);
    crearElSvg('rect', { x: -8, y: -36, width: 16, height: 5, rx: 2, fill: '#ffffff', opacity: 0.88 }, grupo);
    crearElSvg('rect', { x: -8, y: -27, width: 11, height: 4, rx: 2, fill: '#ffffff', opacity: 0.65 }, grupo);
    brilloPantalla = crearElSvg('rect', { x: -11, y: -43, width: 22, height: 40, rx: 3, fill: '#dff3ff', opacity: 0.16 }, grupo);
    crearElSvg('circle', { cx: 0, cy: 0, r: 2.0, fill: '#94a3b8' }, grupo);
  } else if (tipo === 'carpeta') {
    // Pivote (0, 0) en la pestaña/borde superior de agarre; la carpeta cuelga naturalmente hacia abajo (+Y).
    crearElSvg('path', { d: 'M -28,-4 L -8,-4 L -2,4 L 28,4 L 28,44 L -28,44 Z', fill: '#d6a44e', stroke: '#7a5a24', 'stroke-width': 2.5 }, grupo);
    crearElSvg('rect', { x: -20, y: 12, width: 40, height: 24, rx: 2, fill: '#f8fafc', opacity: 0.92 }, grupo);
    crearElSvg('rect', { x: -10, y: -6, width: 20, height: 6, rx: 2.5, fill: '#b58432' }, grupo);
  } else if (tipo === 'llave') {
    // Pivote (0, 0) en el centro de la argolla; la hoja y dientes se extienden limpiamente hacia abajo (+Y).
    crearElSvg('circle', { cx: 0, cy: 0, r: 10.5, fill: 'none', stroke: '#e2b24e', 'stroke-width': 5.5 }, grupo);
    crearElSvg('circle', { cx: 0, cy: 0, r: 10.5, fill: 'none', stroke: '#9e7220', 'stroke-width': 1.2, opacity: 0.55 }, grupo);
    crearElSvg('rect', { x: -3.2, y: 9, width: 6.4, height: 32, rx: 2.5, fill: '#e2b24e' }, grupo);
    crearElSvg('rect', { x: 2.2, y: 24, width: 9.5, height: 4.5, rx: 1.4, fill: '#e2b24e' }, grupo);
    crearElSvg('rect', { x: 2.2, y: 32, width: 11.5, height: 4.5, rx: 1.4, fill: '#e2b24e' }, grupo);
  } else if (tipo === 'billete') {
    // Pivote (0, 0) en el extremo izquierdo donde se pellizca el billete.
    crearElSvg('rect', { x: -4, y: -15, width: 54, height: 30, rx: 4, fill: '#4fa36b', stroke: '#1e5030', 'stroke-width': 2.5 }, grupo);
    crearElSvg('circle', { cx: 23, cy: 0, r: 8, fill: '#a9e0b8' }, grupo);
    const signo = crearElSvg('text', { x: 23, y: 4.5, 'text-anchor': 'middle', fill: '#1e5030', 'font-size': 13, 'font-weight': 900, 'font-family': 'Inter, Arial, sans-serif' }, grupo);
    signo.textContent = '$';
  } else {
    // documento: pivote (0, 0) en la esquina/borde inferior de agarre; la hoja se eleva legible (-Y).
    crearElSvg('rect', { x: -24, y: -56, width: 48, height: 60, rx: 4, fill: '#fdfcf8', stroke: '#334155', 'stroke-width': 2.5 }, grupo);
    crearElSvg('rect', { x: -17, y: -46, width: 34, height: 6, rx: 2, fill: '#d97706' }, grupo);
    for (const ly of [-32, -23, -14, -5]) {
      crearElSvg('rect', { x: -17, y: ly, width: ly === -5 ? 20 : 34, height: 3.6, rx: 1.5, fill: '#94a3b8' }, grupo);
    }
  }

  // Dedos/pulgar sutil de agarre delante del pivote (0, 0) para que el objeto se vea sujeto en la mano.
  const gAgarre = crearElSvg('g', { class: 'prop-dedo-agarre' }, grupo);
  const pulgar = crearElSvg('ellipse', { cx: 0, cy: 0, rx: 6.2, ry: 4.6, fill: '#eab892', stroke: '#c78c68', 'stroke-width': 1.2 }, gAgarre);

  function actualizar(tSeg, socket = null, opcAct = {}) {
    if (!socket) {
      if (opcAct.visible === false) grupo.setAttribute('opacity', '0');
      return;
    }
    const vis = opcAct.visible !== false ? 1 : 0;
    const esc = escalaBase * (opcAct.escala !== undefined ? opcAct.escala : 1);
    const flip = socket.flipX !== undefined ? socket.flipX : 1;
    const angMano = socket.ang !== undefined ? socket.ang : (socket.angDeg || 0);
    // Orientación física por tipo respecto al ángulo real del antebrazo/mano:
    let rot;
    if (tipo === 'celular') {
      // Sigue la muñeca con compensación ergonómica para mantener la pantalla legible frente al rostro.
      const angRef = 132 * flip;
      const deltaMuneca = Math.max(-28, Math.min(28, (angMano - angRef) * 0.45));
      rot = 12 * flip + deltaMuneca;
    } else if (tipo === 'documento') {
      // Mantiene la hoja legible al presentarla/entregarla y acompañando el ángulo del brazo.
      const angRef = 94 * flip;
      const delta = Math.max(-34, Math.min(34, (angMano - angRef) * 0.55));
      rot = 8 * flip + delta;
    } else if (tipo === 'llave') {
      // La llave cuelga por gravedad desde la argolla con inercia sutil del antebrazo.
      rot = Math.max(-42, Math.min(42, angMano * 0.45));
    } else if (tipo === 'carpeta') {
      rot = Math.max(-30, Math.min(30, angMano * 0.35));
    } else {
      rot = angMano * 0.55;
    }
    rot += (opcAct.rot || 0);
    if (socket.colorPiel) {
      pulgar.setAttribute('fill', socket.colorPiel);
    }
    if (brilloPantalla) {
      const pBr = 0.10 + Math.sin((tSeg || 0) * 3.1) * 0.08;
      brilloPantalla.setAttribute('opacity', pBr.toFixed(3));
    }
    grupo.setAttribute('opacity', String(vis));
    grupo.setAttribute('transform', `translate(${socket.x.toFixed(1)}, ${socket.y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${esc.toFixed(3)})`);
  }

  return { grupo, tipo, actualizar };
}
