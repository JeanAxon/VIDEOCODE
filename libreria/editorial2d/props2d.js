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
    const vaiven = Math.sin(tSeg * 1.35 + semilla) * (tipo === 'pino' ? 1.3 : 2.4);
    grupoCopa.setAttribute('transform', `rotate(${vaiven.toFixed(2)}, 4, -120)`);
  }

  return { grupo, actualizar, x, sueloY, zSuelo: sueloY, ySuelo: sueloY };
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
