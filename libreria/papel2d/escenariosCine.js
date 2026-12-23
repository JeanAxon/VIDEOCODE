// Catálogo de 6 escenarios habitables con profundidad 2.5D, mobiliario desacoplado (`conMesa`)
// y prop composable `crearMesaCine` (@libreria/papel2d/escenariosCine.js).
// 100 % determinista: solo depende de t, p y semilla vía hash01.
import { C } from './papel2d.js';
import { hash01, mezcla } from './fx2d.js';
import { asegurarSVG, crearGrupoPapel, posicionarGrupo, svgEl, textoSvg } from './svgPapel.js';
import {
  obtenerPaletaEmocion,
  generarTonosCel,
  crearGradienteCel,
  crearGradienteLuzRadial,
  registrarAcabadosSVG,
} from './acabado2d.js';

export const ESCENARIOS_CINE = Object.freeze([
  'calle_ciudad',
  'sala_casa',
  'oficina_escritorio',
  'tienda_supermercado',
  'hospital_clinica',
  'carretera_auto',
]);

export const ESTILOS_MESA_CINE = Object.freeze([
  'madera',
  'cocina',
  'oficina',
  'laboratorio',
  'piedra',
]);

const PALETAS_MESA = Object.freeze({
  madera: Object.freeze({ tapa: '#C88D55', canto: '#8F5B32', pata: '#6E4323', detalle: '#E5B985' }),
  cocina: Object.freeze({ tapa: '#EFE7DA', canto: '#C9B9A3', pata: '#7D6652', detalle: '#FFFBF2' }),
  oficina: Object.freeze({ tapa: '#DCE4EE', canto: '#99A8BC', pata: '#475569', detalle: '#F8FAFC' }),
  laboratorio: Object.freeze({ tapa: '#D7E5EE', canto: '#8BA5B8', pata: '#395266', detalle: '#F1F9FD' }),
  piedra: Object.freeze({ tapa: '#B8B4AC', canto: '#7F7B74', pata: '#5B5852', detalle: '#DCD8D0' }),
});

function resolverPaletaEscenario(paleta, emocion, hora) {
  if (paleta) return obtenerPaletaEmocion(paleta);
  if (emocion) return obtenerPaletaEmocion(emocion);
  if (hora === 'noche') return obtenerPaletaEmocion('nocturno_cine');
  if (hora === 'tarde') return obtenerPaletaEmocion('calle_atardecer');
  return obtenerPaletaEmocion('cotidiano_calido');
}

function resolverSvgPadre(contenedor, idFallback) {
  if (!contenedor) return null;
  const tag = String(contenedor.tagName || '').toLowerCase();
  if (tag === 'svg' || tag === 'g') {
    const svgRaiz = tag === 'svg' ? contenedor : (contenedor.ownerSVGElement || contenedor);
    return { padre: contenedor, svgRaiz };
  }
  const svg = asegurarSVG(contenedor, idFallback);
  return { padre: svg, svgRaiz: svg };
}

/**
 * Prop composable de mesa cinematográfica con Z-order (`detrasMesa` + `tablero`) y sockets de acoplamiento.
 * Permite montar una mesa explícitamente en cualquier plano y pasar `socketSuperficie` y `socketAsiento`
 * tanto a `crearPersonajeCine` como a props (platos, tazas, laptops, documentos).
 *
 * @param {HTMLElement|SVGElement} contenedor - Capa (`capas.medio`, `capas.heroe`) o nodo SVG/grupo.
 * @param {object} [opts]
 * @returns {{ grupo, detrasMesa, tablero, estilo, ySuperficie, socketSuperficie, socketAsiento, gPantalla }}
 */
export function crearMesaCine(
  contenedor,
  {
    estilo = 'madera',
    x = 360,
    ySuperficie = 785,
    ancho = 620,
    profundidad = 115,
    altoPatas: altoPatasPedido = null,
    sueloY = null, // piso de quien se sienta detrás: calcula patas coherentes con sus pies
    paleta = null,
    semilla = 1,
    conMonitor = false,
  } = {}
) {
  const estiloNorm = PALETAS_MESA[estilo] ? estilo : 'madera';
  // Identificador sin sumas: dos mesas distintas nunca deben compartir degradado (salía transparente)
  const uid = `mesa-${estiloNorm}-${[semilla, x, ySuperficie, ancho].map((v) => Math.abs(Math.round(v))).join('-')}`;
  const { padre, svgRaiz } = resolverSvgPadre(contenedor, uid) || {};
  if (!padre) {
    return {
      grupo: null,
      detrasMesa: null,
      tablero: null,
      estilo: estiloNorm,
      ySuperficie,
      socketSuperficie: { x, y: ySuperficie, ancho: Math.max(120, ancho - 40) },
      socketAsiento: { x, y: ySuperficie + 22, ancho: Math.round(ancho * 0.55) },
      gPantalla: null,
    };
  }

  const pal = paleta ? obtenerPaletaEmocion(paleta) : null;
  const baseCol = PALETAS_MESA[estiloNorm];
  const colorTapa = estiloNorm === 'oficina' && pal ? pal.superficie : baseCol.tapa;
  const colorCanto = estiloNorm === 'oficina' && pal ? pal.superficieSombra : baseCol.canto;
  const colorBorde = pal?.borde || C.tinta;
  const colorSombraTinte = pal?.sombraTinte || '#14141F';
  const colorLuz = pal?.luzClave || '#FFF8E0';

  const grupo = crearGrupoPapel(padre, `${uid}-raiz`, { x: 0, y: 0 });
  // Grupo detrás del tablero: los personajes colocados aquí quedan naturalmente detrás de la mesa
  const detrasMesa = svgEl('g', { id: `${uid}-detras` }, grupo);
  // Grupo del tablero + frente de la mesa
  const tablero = svgEl('g', { id: `${uid}-tablero`, 'data-vc-superficie': 'mesa' }, grupo);

  const xIzq = x - ancho / 2;
  const xDer = x + ancho / 2;
  const fuga = Math.min(36, Math.round(ancho * 0.05));
  const yFrente = ySuperficie + profundidad;
  const grosorCanto = estiloNorm === 'piedra' ? 28 : 20;
  // Con `sueloY`, la pata delantera mide lo mismo que la trasera (superficie -> piso) más una leve perspectiva.
  const altoPatas = Number.isFinite(altoPatasPedido)
    ? altoPatasPedido
    : Number.isFinite(sueloY)
      ? Math.max(70, Math.round((sueloY - ySuperficie) * 1.06 - grosorCanto + 6))
      : 185;

  // Sombra proyectada debajo de la mesa
  svgEl(
    'ellipse',
    {
      cx: x,
      cy: yFrente + altoPatas - 12,
      rx: ancho * 0.44,
      ry: 16,
      fill: colorSombraTinte,
      opacity: 0.22,
    },
    tablero
  );

  // Patas o faldón según estilo
  if (estiloNorm === 'oficina' || estiloNorm === 'laboratorio') {
    // Estructura cerrada frontal + patas metálicas
    svgEl(
      'rect',
      {
        x: xIzq + 28,
        y: yFrente + grosorCanto - 2,
        width: ancho - 56,
        height: altoPatas - 22,
        rx: 4,
        fill: colorCanto,
        stroke: colorBorde,
        'stroke-width': 3.5,
      },
      tablero
    );
    svgEl('rect', { x: xIzq + 14, y: yFrente + grosorCanto - 2, width: 18, height: altoPatas, rx: 4, fill: baseCol.pata, stroke: colorBorde, 'stroke-width': 3 }, tablero);
    svgEl('rect', { x: xDer - 32, y: yFrente + grosorCanto - 2, width: 18, height: altoPatas, rx: 4, fill: baseCol.pata, stroke: colorBorde, 'stroke-width': 3 }, tablero);
  } else if (estiloNorm === 'piedra') {
    // Dos pilares macizos de piedra
    svgEl('rect', { x: xIzq + 48, y: yFrente + grosorCanto - 2, width: 52, height: altoPatas, rx: 6, fill: baseCol.pata, stroke: colorBorde, 'stroke-width': 4 }, tablero);
    svgEl('rect', { x: xDer - 100, y: yFrente + grosorCanto - 2, width: 52, height: altoPatas, rx: 6, fill: baseCol.pata, stroke: colorBorde, 'stroke-width': 4 }, tablero);
  } else {
    // Patas clásicas de madera / cocina
    svgEl('rect', { x: xIzq + 26, y: yFrente + grosorCanto - 2, width: 20, height: altoPatas, rx: 5, fill: baseCol.pata, stroke: colorBorde, 'stroke-width': 3.5 }, tablero);
    svgEl('rect', { x: xDer - 46, y: yFrente + grosorCanto - 2, width: 20, height: altoPatas, rx: 5, fill: baseCol.pata, stroke: colorBorde, 'stroke-width': 3.5 }, tablero);
    if (estiloNorm === 'cocina') {
      // Travesaño inferior tipo mesa de cocina
      svgEl('rect', { x: xIzq + 44, y: yFrente + grosorCanto + altoPatas * 0.56, width: ancho - 88, height: 12, rx: 4, fill: colorCanto, stroke: colorBorde, 'stroke-width': 2.5 }, tablero);
    }
  }

  // Superficie superior en perspectiva con gradiente cel-shading
  const gradTapa = crearGradienteCel(svgRaiz, `${uid}-grad`, colorTapa, {
    angulo: 135,
    tinteSombra: colorSombraTinte,
    tinteLuz: colorLuz,
  });
  svgEl(
    'polygon',
    {
      points: `${(xIzq + fuga).toFixed(1)},${ySuperficie} ${(xDer - fuga).toFixed(1)},${ySuperficie} ${xDer.toFixed(1)},${yFrente} ${xIzq.toFixed(1)},${yFrente}`,
      fill: gradTapa,
      stroke: colorBorde,
      'stroke-width': 4.5,
      'stroke-linejoin': 'round',
    },
    tablero
  );

  // Rim light en borde superior del tablero
  svgEl(
    'line',
    {
      x1: (xIzq + fuga + 12).toFixed(1),
      y1: (ySuperficie + 5).toFixed(1),
      x2: (xDer - fuga - 12).toFixed(1),
      y2: (ySuperficie + 5).toFixed(1),
      stroke: baseCol.detalle,
      'stroke-width': 3,
      'stroke-linecap': 'round',
      opacity: 0.72,
    },
    tablero
  );

  // Detalle sutil de vetas o uniones según estilo
  if (estiloNorm === 'madera') {
    for (let i = 1; i <= 2; i += 1) {
      const yV = ySuperficie + (profundidad * i) / 3;
      svgEl(
        'line',
        {
          x1: (xIzq + fuga * (1 - i / 3) + 18).toFixed(1),
          y1: yV.toFixed(1),
          x2: (xDer - fuga * (1 - i / 3) - 18).toFixed(1),
          y2: yV.toFixed(1),
          stroke: baseCol.canto,
          'stroke-width': 2,
          opacity: 0.42,
        },
        tablero
      );
    }
  } else if (estiloNorm === 'laboratorio') {
    svgEl(
      'rect',
      {
        x: (xIzq + fuga + 26).toFixed(1),
        y: (ySuperficie + 14).toFixed(1),
        width: (ancho - fuga * 2 - 52).toFixed(1),
        height: 10,
        rx: 4,
        fill: '#FFFFFF',
        opacity: 0.35,
      },
      tablero
    );
  }

  // Canto frontal de la mesa (2 tonos)
  svgEl(
    'rect',
    {
      x: xIzq.toFixed(1),
      y: yFrente.toFixed(1),
      width: ancho.toFixed(1),
      height: grosorCanto,
      rx: 4,
      fill: colorCanto,
      stroke: colorBorde,
      'stroke-width': 4,
    },
    tablero
  );

  // Monitor opcional sobre escritorio de oficina (para retrocompatibilidad de oficina_escritorio)
  let gPantalla = null;
  if (conMonitor) {
    const monX = Math.min(xDer - 220, x + 70);
    const monY = ySuperficie - 200;
    svgEl('rect', { x: monX, y: monY, width: 210, height: 142, rx: 14, fill: colorBorde }, tablero);
    gPantalla = crearGrupoPapel(tablero, `${uid}-pant`, { x: monX + 14, y: monY + 14 });
    svgEl('rect', { x: 0, y: 0, width: 182, height: 112, rx: 6, fill: pal?.acentoSecundario || '#38BDF8' }, gPantalla);
    svgEl('rect', { x: 16, y: 20, width: 92, height: 14, rx: 4, fill: colorLuz, opacity: 0.85 }, gPantalla);
    svgEl('rect', { x: 16, y: 46, width: 144, height: 12, rx: 4, fill: pal?.superficieLuz || '#F8FAFC', opacity: 0.7 }, gPantalla);
    svgEl('rect', { x: 16, y: 70, width: 118, height: 12, rx: 4, fill: pal?.superficieLuz || '#F8FAFC', opacity: 0.55 }, gPantalla);
    svgEl('rect', { x: monX + 90, y: monY + 142, width: 32, height: 58, fill: colorBorde }, tablero);
    svgEl('rect', { x: monX + 56, y: ySuperficie - 7, width: 100, height: 12, rx: 6, fill: colorBorde }, tablero);
  }

  return {
    grupo,
    detrasMesa,
    tablero,
    estilo: estiloNorm,
    ySuperficie,
    socketSuperficie: { x, y: ySuperficie, ancho: Math.max(120, ancho - 40) },
    socketAsiento: { x, y: ySuperficie + 22, ancho: Math.round(ancho * 0.55) },
    gPantalla,
  };
}

/**
 * Soporte para que un objeto nunca quede flotando: columna de piedra, mueble de laboratorio o cajón de madera.
 * La cara superior queda en `yTope`; apoya el objeto ahí (ver `data-vc-apoyo` en la auditoría visual).
 */
export function crearPedestalCine(
  contenedor,
  { id = 'pedestal', x = 360, yTope = 680, yBase = 880, ancho = 150, estilo = 'madera' } = {}
) {
  const COLORES = {
    piedra: { cuerpo: '#D9BF99', tapa: '#F0DCBF', detalle: '#A8825A' },
    laboratorio: { cuerpo: '#D3DFE8', tapa: '#F1F7FB', detalle: '#7E9BB0' },
    madera: { cuerpo: '#9A6A42', tapa: '#C99560', detalle: '#6E4826' },
  };
  const col = COLORES[estilo] || COLORES.madera;
  const svg = asegurarSVG(contenedor, `ped-${id}`);
  const g = svgEl('g', { id: `ped-g-${id}`, 'data-vc-superficie': 'pedestal' }, svg);
  const alto = Math.max(30, yBase - yTope);
  const wc = ancho * 0.86;
  const fondoTapa = Math.max(16, ancho * 0.16);
  svgEl('ellipse', { cx: x, cy: yBase, rx: ancho * 0.6, ry: 14, fill: '#14141F', opacity: 0.26 }, g);
  svgEl('rect', { x: x - wc / 2, y: yTope + fondoTapa, width: wc, height: alto - fondoTapa, rx: 6, fill: col.cuerpo, stroke: C.tinta, 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: x - wc / 2 + 3, y: yTope + fondoTapa + 4, width: wc * 0.2, height: alto - fondoTapa - 8, fill: '#14121F', opacity: 0.13 }, g);
  if (estilo === 'piedra') {
    for (const q of [0.35, 0.5, 0.65]) {
      svgEl('line', { x1: x - wc / 2 + wc * q, y1: yTope + fondoTapa + 26, x2: x - wc / 2 + wc * q, y2: yBase - 24, stroke: col.detalle, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.55 }, g);
    }
    svgEl('rect', { x: x - ancho / 2, y: yBase - 18, width: ancho, height: 20, rx: 5, fill: col.tapa, stroke: C.tinta, 'stroke-width': 3 }, g);
  } else {
    const filas = estilo === 'laboratorio' ? 2 : 3;
    const hF = (alto - fondoTapa - 26) / filas;
    for (let i = 0; i < filas; i += 1) {
      const yF = yTope + fondoTapa + 18 + i * hF;
      svgEl('rect', { x: x - wc / 2 + 10, y: yF, width: wc - 20, height: hF - 8, rx: 5, fill: 'none', stroke: col.detalle, 'stroke-width': 3 }, g);
      if (estilo === 'laboratorio') svgEl('rect', { x: x - 16, y: yF + 10, width: 32, height: 6, rx: 3, fill: col.detalle }, g);
    }
  }
  svgEl('polygon', { points: `${x - ancho / 2 + 10},${yTope} ${x + ancho / 2 - 10},${yTope} ${x + ancho / 2},${yTope + fondoTapa} ${x - ancho / 2},${yTope + fondoTapa}`, fill: col.tapa, stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
  svgEl('rect', { x: x - ancho / 2, y: yTope + fondoTapa - 1, width: ancho, height: 12, rx: 3, fill: col.detalle, stroke: C.tinta, 'stroke-width': 3 }, g);
  return { el: g, socketSuperficie: { x, y: yTope + fondoTapa * 0.55, ancho } };
}

function acoplarMesaOpcional(
  capas,
  { conMesa = false, estiloMesa = 'madera', ySuperficie = 785, ancho = 640, sueloY = null, paleta = null, semilla = 1, conMonitor = false, mesaOpciones = {} } = {}
) {
  if (!conMesa) {
    return {
      mesa: null,
      detrasMesa: capas?.heroe || null,
      socketSuperficie: null,
      socketAsiento: null,
    };
  }
  const mesa = crearMesaCine(capas?.medio, {
    estilo: estiloMesa,
    ySuperficie,
    ancho,
    sueloY,
    paleta,
    semilla,
    conMonitor,
    ...mesaOpciones,
  });
  return {
    mesa,
    detrasMesa: mesa.detrasMesa,
    socketSuperficie: mesa.socketSuperficie,
    socketAsiento: mesa.socketAsiento,
  };
}

/** 1. Calle urbana en perspectiva con skyline, nubes, farolas y vereda. */
/**
 * Detalle de piso en perspectiva (baldosas, tablas o asfalto): líneas de fuga hacia el centro, juntas
 * que se separan al acercarse a cámara y sombra hacia el borde inferior. Evita el tercio inferior plano.
 */
function texturaPiso(padre, { y0, borde, tipo = 'baldosas', uid = 'piso' }) {
  const g = svgEl('g', { 'data-vc-piso': tipo }, padre);
  const vpY = y0 - 520;
  const k = (1280 - vpY) / (y0 - vpY);
  const sep = tipo === 'tablas' ? 54 : tipo === 'asfalto' ? 150 : 82;
  const opF = tipo === 'asfalto' ? 0.1 : 0.17;
  for (let i = -10; i <= 10; i += 1) {
    const x0 = 360 + i * sep;
    svgEl('line', { x1: x0, y1: y0, x2: 360 + (x0 - 360) * k, y2: 1280, stroke: borde, 'stroke-width': 2, opacity: opF }, g);
  }
  if (tipo !== 'asfalto') {
    let y = y0 + 10;
    let paso = 16;
    while (y < 1280) {
      svgEl('line', { x1: 0, y1: y, x2: 720, y2: y, stroke: borde, 'stroke-width': 2, opacity: 0.15 }, g);
      paso *= 1.38;
      y += paso;
    }
  } else {
    // Asfalto: grietas y parches sueltos, deterministas
    for (let i = 0; i < 7; i += 1) {
      const x = 40 + hash01(i * 13 + 5) * 640;
      const y = y0 + 40 + hash01(i * 29 + 3) * (1260 - y0 - 60);
      const l = 30 + hash01(i * 7 + 1) * 50;
      svgEl('path', { d: `M ${x} ${y} l ${l * 0.5} ${l * 0.12} l ${l * 0.3} -${l * 0.1} l ${l * 0.4} ${l * 0.16}`, fill: 'none', stroke: borde, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.18 }, g);
    }
  }
  // Oclusión: el piso se oscurece hacia cámara (da profundidad y peso al tercio inferior)
  const defs = padre.ownerSVGElement?.querySelector('defs') || svgEl('defs', {}, padre.ownerSVGElement || padre);
  const idGrad = `${uid}-oclusion`;
  const grad = svgEl('linearGradient', { id: idGrad, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  svgEl('stop', { offset: '0', 'stop-color': '#14121F', 'stop-opacity': 0 }, grad);
  svgEl('stop', { offset: '1', 'stop-color': '#14121F', 'stop-opacity': 0.24 }, grad);
  svgEl('rect', { x: 0, y: y0, width: 720, height: 1280 - y0, fill: `url(#${idGrad})` }, g);
  return g;
}

export function crearEscenarioCalleCiudad(
  capas,
  { paleta = null, emocion = null, hora = 'dia', semilla = 1, sufijoId = '', rotulo = '', conMesa = false, mesaOpciones = {} } = {}
) {
  const pal = resolverPaletaEscenario(paleta, emocion, hora);
  const uid = `esc-calle-${Math.abs(Math.round(semilla * 31))}${sufijoId ? `-${sufijoId}` : ''}`;
  const svgF = asegurarSVG(capas?.fondo, `${uid}-f`);
  const svgM = asegurarSVG(capas?.medio, `${uid}-m`);
  registrarAcabadosSVG(svgF, { prefijo: `${uid}-ac`, paleta: pal });

  // Fondo: cielo degradado + sol/luna + nubes + skyline lejano
  const gFondo = crearGrupoPapel(svgF, `${uid}-base`, { x: 0, y: 0 });
  const gradCielo = crearGradienteCel(svgF, `${uid}-cielo`, pal.fondo, {
    angulo: 90,
    tinteLuz: pal.fondoAlto,
    tinteSombra: pal.fondoBajo,
    fuerzaLuz: 0.45,
    fuerzaSombra: 0.35,
  });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 820, fill: gradCielo }, gFondo);

  const luzAstro = crearGradienteLuzRadial(svgF, `${uid}-astro`, pal.luzClave, {
    opacidadCentro: 0.55,
    opacidadMedio: 0.2,
  });
  svgEl('circle', { cx: 560, cy: 230, r: 170, fill: luzAstro }, gFondo);
  svgEl('circle', { cx: 560, cy: 230, r: 44, fill: pal.luzClave, opacity: 0.9 }, gFondo);

  // Nubes animables
  const gNubes = crearGrupoPapel(svgF, `${uid}-nubes`, { x: 0, y: 0 });
  for (let i = 0; i < 3; i += 1) {
    const cx = 120 + i * 230;
    const cy = 175 + (i % 2) * 58;
    const gN = svgEl('g', { opacity: hora === 'noche' ? 0.22 : 0.72 }, gNubes);
    svgEl('ellipse', { cx, cy, rx: 68, ry: 22, fill: pal.superficieLuz }, gN);
    svgEl('ellipse', { cx: cx + 32, cy: cy - 10, rx: 46, ry: 20, fill: pal.superficieLuz }, gN);
  }

  // Skyline lejano en 2 tonos
  const colSky = generarTonosCel(pal.acentoSecundario, { tinteSombra: pal.sombraTinte }).sombra;
  const alturas = [240, 320, 210, 360, 280, 250, 310];
  for (let i = 0; i < alturas.length; i += 1) {
    const w = 108;
    const h = alturas[i];
    const x = i * 102 - 12;
    const y = 760 - h;
    svgEl('rect', { x, y, width: w, height: h, rx: 4, fill: colSky, opacity: 0.52 }, gFondo);
    if (hora === 'noche' || hora === 'tarde') {
      for (let vy = y + 24; vy < 710; vy += 42) {
        if (hash01(semilla * 17 + i * 29 + vy) > 0.45) {
          svgEl('rect', { x: x + 18, y: vy, width: 22, height: 18, rx: 2, fill: pal.luzClave, opacity: 0.72 }, gFondo);
          svgEl('rect', { x: x + 56, y: vy, width: 22, height: 18, rx: 2, fill: pal.luzClave, opacity: 0.55 }, gFondo);
        }
      }
    }
  }

  // Plano medio: edificios laterales cel-shaded + calle + vereda + farolas
  const gMedio = crearGrupoPapel(svgM, `${uid}-medio`, { x: 0, y: 0 });
  const gradEdIzq = crearGradienteCel(svgM, `${uid}-ed-izq`, pal.superficie, {
    angulo: 110,
    tinteSombra: pal.sombraTinte,
    tinteLuz: pal.luzClave,
  });
  const gradEdDer = crearGradienteCel(svgM, `${uid}-ed-der`, pal.superficieSombra, {
    angulo: 70,
    tinteSombra: pal.sombraTinte,
    tinteLuz: pal.luzClave,
  });
  const opTrazoFondo = pal.esOscuro ? 0.45 : 0.72;
  svgEl('rect', { x: -16, y: 310, width: 175, height: 500, rx: 8, fill: gradEdIzq, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': opTrazoFondo }, gMedio);
  svgEl('rect', { x: 565, y: 340, width: 175, height: 470, rx: 8, fill: gradEdDer, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': opTrazoFondo }, gMedio);

  if (rotulo) {
    const fsRot = rotulo.length > 9 ? 16 : 19;
    const wRot = Math.min(144, Math.max(96, rotulo.length * (fsRot * 0.68) + 22));
    svgEl('rect', { x: 14, y: 356, width: wRot, height: 42, rx: 10, fill: pal.acento, stroke: pal.borde, 'stroke-width': 3 }, gMedio);
    textoSvg(gMedio, rotulo, { x: 14 + wRot / 2, y: 384, fs: fsRot, color: pal.superficieLuz });
  }

  // Vereda y calzada en perspectiva
  const colAsfalto = generarTonosCel(pal.sombraTinte, { tinteSombra: '#0C101C', fuerzaSombra: 0.25 }).base;
  svgEl('rect', { x: 0, y: 748, width: 720, height: 130, fill: pal.superficieSombra, stroke: pal.borde, 'stroke-width': 4 }, gMedio);
  svgEl('rect', { x: 0, y: 866, width: 720, height: 420, fill: colAsfalto }, gMedio);
  texturaPiso(gMedio, { y0: 866, borde: pal.borde, tipo: 'asfalto', uid });
  // Baldosas de la vereda y bordillo con luz
  for (let x = 0; x <= 720; x += 72) {
    svgEl('line', { x1: x, y1: 752, x2: x - 18, y2: 862, stroke: pal.borde, 'stroke-width': 2, opacity: 0.22 }, gMedio);
  }
  svgEl('rect', { x: 0, y: 852, width: 720, height: 14, fill: pal.superficieLuz ?? pal.luzClave, stroke: pal.borde, 'stroke-width': 3, opacity: 0.9 }, gMedio);
  for (let i = 0; i < 4; i += 1) {
    svgEl('rect', { x: 75 + i * 165, y: 955, width: 96, height: 16, rx: 4, fill: pal.luzClave, opacity: 0.72 }, gMedio);
  }

  // Farola con halo
  svgEl('rect', { x: 186, y: 490, width: 10, height: 270, rx: 4, fill: pal.borde }, gMedio);
  svgEl('ellipse', { cx: 191, cy: 492, rx: 22, ry: 12, fill: pal.luzClave, stroke: pal.borde, 'stroke-width': 3 }, gMedio);
  if (hora !== 'dia') {
    const haloFarola = crearGradienteLuzRadial(svgM, `${uid}-farola`, pal.luzClave, { opacidadCentro: 0.45, opacidadMedio: 0.14 });
    svgEl('circle', { cx: 191, cy: 500, r: 95, fill: haloFarola }, gMedio);
  }

  const acoplado = acoplarMesaOpcional(capas, {
    conMesa,
    estiloMesa: 'piedra',
    ySuperficie: 785,
    paleta: pal,
    semilla,
    mesaOpciones,
  });

  return {
    tipo: 'calle_ciudad',
    paleta: pal,
    nodos: { gFondo, gMedio, gNubes },
    detrasMesa: acoplado.detrasMesa,
    sueloY: 820,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      posicionarGrupo(gNubes, { x: Math.sin(t * 0.22 + semilla) * 26, y: 0, opacidad: 1 });
    },
  };
}

/** 2. Sala de casa cálida con ventana luminosa, sofá cel-shaded, cuadro y lámpara. */
export function crearEscenarioSalaCasa(
  capas,
  { paleta = null, emocion = 'cotidiano_calido', hora = 'dia', semilla = 2, sufijoId = '', conMesa = false, mesaOpciones = {} } = {}
) {
  const pal = resolverPaletaEscenario(paleta, emocion, hora);
  const uid = `esc-sala-${Math.abs(Math.round(semilla * 37))}${sufijoId ? `-${sufijoId}` : ''}`;
  const svgF = asegurarSVG(capas?.fondo, `${uid}-f`);
  const svgM = asegurarSVG(capas?.medio, `${uid}-m`);

  const gFondo = crearGrupoPapel(svgF, `${uid}-base`, { x: 0, y: 0 });
  const gradPared = crearGradienteCel(svgF, `${uid}-pared`, pal.fondo, {
    angulo: 115,
    tinteLuz: pal.fondoAlto,
    tinteSombra: pal.fondoBajo,
  });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 830, fill: gradPared }, gFondo);

  // Zócalo y piso de madera tintada
  const colPiso = generarTonosCel(pal.acentoSombra, { tinteSombra: pal.sombraTinte, fuerzaSombra: 0.35 }).base;
  svgEl('rect', { x: 0, y: 816, width: 720, height: 22, fill: pal.superficieSombra, stroke: pal.borde, 'stroke-width': 3 }, gFondo);
  svgEl('rect', { x: 0, y: 838, width: 720, height: 442, fill: colPiso }, gFondo);

  // Ventana con luz exterior y haz diagonal
  const colExt = hora === 'noche' ? '#1B2A4A' : '#A9D8F5';
  svgEl('rect', { x: 74, y: 238, width: 210, height: 255, rx: 10, fill: colExt, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': 0.65 }, gFondo);
  svgEl('line', { x1: 179, y1: 238, x2: 179, y2: 493, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': 0.65 }, gFondo);
  svgEl('line', { x1: 74, y1: 365, x2: 284, y2: 365, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': 0.65 }, gFondo);
  svgEl('polygon', { points: '74,493 284,493 485,840 160,840', fill: pal.luzClave, opacity: hora === 'noche' ? 0.08 : 0.2 }, gFondo);

  // Cuadro en la pared
  svgEl('rect', { x: 425, y: 268, width: 176, height: 128, rx: 8, fill: pal.superficieLuz, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': 0.65 }, gFondo);
  svgEl('circle', { cx: 486, cy: 325, r: 24, fill: pal.acento, opacity: 0.85 }, gFondo);
  svgEl('polygon', { points: '445,382 518,318 582,382', fill: pal.acentoSecundario, opacity: 0.78 }, gFondo);

  // Plano medio: sofá cel-shaded + lámpara de pie + alfombra
  const gMedio = crearGrupoPapel(svgM, `${uid}-medio`, { x: 0, y: 0 });
  svgEl('ellipse', { cx: 360, cy: 905, rx: 270, ry: 44, fill: pal.acentoSecundario, opacity: 0.35 }, gMedio);

  const gradSofa = crearGradienteCel(svgM, `${uid}-sofa`, pal.acento, {
    angulo: 135,
    tinteSombra: pal.sombraTinte,
    tinteLuz: pal.luzClave,
    bandasDuras: true,
  });
  svgEl('rect', { x: 145, y: 635, width: 410, height: 150, rx: 28, fill: gradSofa, stroke: pal.borde, 'stroke-width': 5 }, gMedio);
  svgEl('rect', { x: 120, y: 705, width: 58, height: 125, rx: 20, fill: gradSofa, stroke: pal.borde, 'stroke-width': 5 }, gMedio);
  svgEl('rect', { x: 522, y: 705, width: 58, height: 125, rx: 20, fill: gradSofa, stroke: pal.borde, 'stroke-width': 5 }, gMedio);
  svgEl('rect', { x: 170, y: 748, width: 360, height: 84, rx: 16, fill: pal.acentoLuz, stroke: pal.borde, 'stroke-width': 4 }, gMedio);

  // Lámpara de pie
  svgEl('rect', { x: 618, y: 505, width: 10, height: 328, rx: 4, fill: pal.borde }, gMedio);
  svgEl('polygon', { points: '586,515 660,515 645,455 601,455', fill: pal.luzBorde, stroke: pal.borde, 'stroke-width': 4 }, gMedio);
  const gHalo = crearGrupoPapel(svgM, `${uid}-halo`, { x: 623, y: 520 });
  const gradLamp = crearGradienteLuzRadial(svgM, `${uid}-lamp`, pal.luzClave, { opacidadCentro: 0.42, opacidadMedio: 0.14 });
  svgEl('circle', { cx: 0, cy: 0, r: 120, fill: gradLamp }, gHalo);

  const acoplado = acoplarMesaOpcional(capas, {
    conMesa,
    estiloMesa: 'madera',
    ySuperficie: 790,
    paleta: pal,
    semilla,
    mesaOpciones,
  });

  return {
    tipo: 'sala_casa',
    paleta: pal,
    nodos: { gFondo, gMedio, gHalo },
    detrasMesa: acoplado.detrasMesa,
    sueloY: 860,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      const op = 0.85 + Math.sin(t * 2.1 + semilla) * 0.12;
      posicionarGrupo(gHalo, { x: 623, y: 520, opacidad: op });
    },
  };
}

/**
 * 3. Oficina moderna con ventanal, persianas y escritorio opcional.
 * Nota de retrocompatibilidad: conserva `conMesa = true` por defecto para no romper los 9 usos legados
 * en `proyectos/broma_concepto_transferencia/`. Pasa `{ conMesa: false }` para obtener solo la arquitectura
 * limpia y acoplar `crearMesaCine` por separado cuando el plano lo requiera.
 */
export function crearEscenarioOficinaEscritorio(
  capas,
  { paleta = null, emocion = 'tecnico_preciso', hora = 'dia', semilla = 3, sufijoId = '', conMesa = true, mesaOpciones = {} } = {}
) {
  const pal = resolverPaletaEscenario(paleta, emocion, hora);
  const uid = `esc-ofi-${Math.abs(Math.round(semilla * 41))}${sufijoId ? `-${sufijoId}` : ''}`;
  const svgF = asegurarSVG(capas?.fondo, `${uid}-f`);
  const svgM = asegurarSVG(capas?.medio, `${uid}-m`);

  const gFondo = crearGrupoPapel(svgF, `${uid}-base`, { x: 0, y: 0 });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 840, fill: pal.fondo }, gFondo);
  // Zócalo y piso limpio de oficina (visible cuando conMesa === false)
  svgEl('rect', { x: 0, y: 824, width: 720, height: 18, fill: pal.superficieSombra, stroke: pal.borde, 'stroke-width': 2.5 }, gFondo);
  svgEl('rect', { x: 0, y: 842, width: 720, height: 438, fill: pal.superficieSombra }, gFondo);
  texturaPiso(gFondo, { y0: 842, borde: pal.borde, tipo: 'baldosas', uid });

  // Ventanal con persianas
  svgEl('rect', { x: 64, y: 210, width: 592, height: 340, rx: 14, fill: pal.fondoAlto, stroke: pal.borde, 'stroke-width': 5 }, gFondo);
  for (let y = 240; y <= 520; y += 34) {
    svgEl('line', { x1: 72, y1: y, x2: 648, y2: y, stroke: pal.borde, 'stroke-width': 2, opacity: 0.25 }, gFondo);
  }

  const gMedio = crearGrupoPapel(svgM, `${uid}-medio`, { x: 0, y: 0 });
  const acoplado = acoplarMesaOpcional(capas, {
    conMesa,
    estiloMesa: 'oficina',
    ySuperficie: 785,
    ancho: 680,
    paleta: pal,
    semilla,
    conMonitor: true,
    mesaOpciones,
  });
  const gPantalla = acoplado.mesa?.gPantalla || null;

  return {
    tipo: 'oficina_escritorio',
    paleta: pal,
    nodos: { gFondo, gMedio, gPantalla },
    detrasMesa: acoplado.detrasMesa,
    sueloY: 840,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      if (gPantalla) {
        const brillo = 0.88 + Math.sin(t * 3.1 + semilla) * 0.1;
        gPantalla.setAttribute('opacity', brillo.toFixed(3));
      }
    },
  };
}

/** 4. Pasillo de supermercado / tienda con estanterías llenas. */
export function crearEscenarioTiendaSupermercado(
  capas,
  { paleta = null, emocion = 'cotidiano_calido', semilla = 4, sufijoId = '', pasillo = 'PASILLO 04', conMesa = false, mesaOpciones = {} } = {}
) {
  const pal = resolverPaletaEscenario(paleta, emocion, 'dia');
  const uid = `esc-tienda-${Math.abs(Math.round(semilla * 43))}${sufijoId ? `-${sufijoId}` : ''}`;
  const svgF = asegurarSVG(capas?.fondo, `${uid}-f`);
  const svgM = asegurarSVG(capas?.medio, `${uid}-m`);

  const gFondo = crearGrupoPapel(svgF, `${uid}-base`, { x: 0, y: 0 });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 800, fill: pal.fondo }, gFondo);
  svgEl('rect', { x: 0, y: 800, width: 720, height: 480, fill: pal.superficieSombra }, gFondo);
  texturaPiso(gFondo, { y0: 800, borde: pal.borde, tipo: 'baldosas', uid });

  // Letrero colgante diegético
  svgEl('line', { x1: 270, y1: 0, x2: 270, y2: 210, stroke: pal.borde, 'stroke-width': 4 }, gFondo);
  svgEl('line', { x1: 450, y1: 0, x2: 450, y2: 210, stroke: pal.borde, 'stroke-width': 4 }, gFondo);
  svgEl('rect', { x: 220, y: 204, width: 280, height: 56, rx: 12, fill: pal.acento, stroke: pal.borde, 'stroke-width': 4 }, gFondo);
  textoSvg(gFondo, pasillo, { x: 360, y: 242, fs: 24, color: pal.superficieLuz });

  // Estantería con productos de colores variados
  const gMedio = crearGrupoPapel(svgM, `${uid}-medio`, { x: 0, y: 0 });
  svgEl('rect', { x: 44, y: 310, width: 632, height: 495, rx: 12, fill: pal.superficie, stroke: pal.borde, 'stroke-width': 5 }, gMedio);
  const paletaProd = [pal.acento, pal.acentoSecundario, pal.exito, pal.alerta, pal.acentoLuz];
  for (let fila = 0; fila < 4; fila += 1) {
    const yRepisa = 420 + fila * 112;
    svgEl('rect', { x: 52, y: yRepisa, width: 616, height: 14, fill: pal.borde }, gMedio);
    for (let col = 0; col < 8; col += 1) {
      const h = 54 + Math.round(hash01(semilla * 13 + fila * 19 + col * 7) * 32);
      const colP = paletaProd[(fila * 3 + col) % paletaProd.length];
      svgEl(
        'rect',
        { x: 74 + col * 74, y: yRepisa - h, width: 52, height: h, rx: 6, fill: colP, stroke: pal.borde, 'stroke-width': 3 },
        gMedio
      );
    }
  }

  const acoplado = acoplarMesaOpcional(capas, {
    conMesa,
    estiloMesa: 'cocina',
    ySuperficie: 790,
    paleta: pal,
    semilla,
    mesaOpciones,
  });

  return {
    tipo: 'tienda_supermercado',
    paleta: pal,
    nodos: { gFondo, gMedio },
    detrasMesa: acoplado.detrasMesa,
    sueloY: 840,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar() {},
  };
}

/** 5. Hospital / clínica con señalética y monitor ECG animado. */
export function crearEscenarioHospitalClinica(
  capas,
  { paleta = null, emocion = 'tecnico_preciso', semilla = 5, sufijoId = '', sala = 'SALA 02', conMesa = false, mesaOpciones = {} } = {}
) {
  const pal = resolverPaletaEscenario(paleta, emocion, 'dia');
  const uid = `esc-hosp-${Math.abs(Math.round(semilla * 47))}${sufijoId ? `-${sufijoId}` : ''}`;
  const svgF = asegurarSVG(capas?.fondo, `${uid}-f`);
  const svgM = asegurarSVG(capas?.medio, `${uid}-m`);

  const gFondo = crearGrupoPapel(svgF, `${uid}-base`, { x: 0, y: 0 });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 790, fill: pal.fondo }, gFondo);
  svgEl('rect', { x: 0, y: 600, width: 720, height: 24, fill: pal.acentoSecundario, opacity: 0.45 }, gFondo);
  svgEl('rect', { x: 0, y: 790, width: 720, height: 490, fill: pal.superficieSombra }, gFondo);
  texturaPiso(gFondo, { y0: 790, borde: pal.borde, tipo: 'baldosas', uid });

  const opArq = pal.esOscuro ? 0.42 : 0.72;
  svgEl('rect', { x: 84, y: 290, width: 250, height: 500, rx: 10, fill: pal.superficie, stroke: pal.borde, 'stroke-width': 3.5, 'stroke-opacity': opArq }, gFondo);
  svgEl('line', { x1: 209, y1: 290, x2: 209, y2: 790, stroke: pal.borde, 'stroke-width': 3.5, 'stroke-opacity': opArq }, gFondo);
  svgEl('rect', { x: 112, y: 345, width: 70, height: 110, rx: 8, fill: pal.fondoAlto, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': opArq }, gFondo);
  svgEl('rect', { x: 236, y: 345, width: 70, height: 110, rx: 8, fill: pal.fondoAlto, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': opArq }, gFondo);
  svgEl('rect', { x: 118, y: 226, width: 182, height: 46, rx: 10, fill: pal.alerta, stroke: pal.borde, 'stroke-width': 2.5, 'stroke-opacity': opArq }, gFondo);
  textoSvg(gFondo, sala, { x: 209, y: 257, fs: 22, color: pal.superficieLuz });

  // Monitor de signos vitales con línea ECG animada
  const gMedio = crearGrupoPapel(svgM, `${uid}-medio`, { x: 0, y: 0 });
  svgEl('rect', { x: 430, y: 330, width: 224, height: 168, rx: 16, fill: pal.borde }, gMedio);
  svgEl('rect', { x: 446, y: 346, width: 192, height: 136, rx: 8, fill: '#112233' }, gMedio);
  const pulsoPath = svgEl(
    'polyline',
    {
      points: '454,418 492,418 506,386 520,446 536,368 552,430 568,418 630,418',
      fill: 'none',
      stroke: pal.exito,
      'stroke-width': 5,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    gMedio
  );
  const puntoPulso = svgEl('circle', { cx: 454, cy: 418, r: 7, fill: pal.luzClave }, gMedio);

  const acoplado = acoplarMesaOpcional(capas, {
    conMesa,
    estiloMesa: 'laboratorio',
    ySuperficie: 785,
    paleta: pal,
    semilla,
    mesaOpciones,
  });

  return {
    tipo: 'hospital_clinica',
    paleta: pal,
    nodos: { gFondo, gMedio, pulsoPath, puntoPulso },
    detrasMesa: acoplado.detrasMesa,
    sueloY: 840,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      const u = (t * 0.85) % 1;
      const cx = mezcla(454, 630, u);
      const pico = Math.abs(u - 0.45) < 0.08 ? -36 * Math.sin(((u - 0.37) / 0.16) * Math.PI) : 0;
      puntoPulso.setAttribute('cx', cx.toFixed(1));
      puntoPulso.setAttribute('cy', (418 + pico).toFixed(1));
    },
  };
}

/** 6. Carretera con colinas en 2 planos de parallax y líneas de movimiento. */
export function crearEscenarioCarreteraAuto(
  capas,
  { paleta = null, emocion = null, hora = 'tarde', velocidad = 1.0, semilla = 6, sufijoId = '', conMesa = false, mesaOpciones = {} } = {}
) {
  const pal = resolverPaletaEscenario(paleta, emocion, hora);
  const uid = `esc-carr-${Math.abs(Math.round(semilla * 53))}${sufijoId ? `-${sufijoId}` : ''}`;
  const svgF = asegurarSVG(capas?.fondo, `${uid}-f`);
  const svgM = asegurarSVG(capas?.medio, `${uid}-m`);

  const gFondo = crearGrupoPapel(svgF, `${uid}-base`, { x: 0, y: 0 });
  const gradCielo = crearGradienteCel(svgF, `${uid}-cielo`, pal.fondo, {
    angulo: 90,
    tinteLuz: pal.fondoAlto,
    tinteSombra: pal.fondoBajo,
  });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 740, fill: gradCielo }, gFondo);
  svgEl('circle', { cx: 360, cy: 520, r: 92, fill: pal.luzClave, opacity: 0.88 }, gFondo);

  const colColinaA = generarTonosCel(pal.acentoSecundario, { tinteSombra: pal.sombraTinte }).base;
  const colColinaB = generarTonosCel(pal.acentoSecundario, { tinteSombra: pal.sombraTinte, fuerzaSombra: 0.45 }).sombra;
  svgEl('path', { d: 'M 0 700 Q 190 540 390 660 Q 560 570 720 670 L 720 760 L 0 760 Z', fill: colColinaA, opacity: 0.72 }, gFondo);
  svgEl('path', { d: 'M 0 740 Q 220 640 440 720 Q 600 660 720 730 L 720 820 L 0 820 Z', fill: colColinaB }, gFondo);

  const gMedio = crearGrupoPapel(svgM, `${uid}-medio`, { x: 0, y: 0 });
  const gradAsfalto = crearGradienteCel(svgM, `${uid}-asfalto`, pal.esOscuro ? '#1E2A40' : '#3C4658', {
    angulo: 90,
    tinteLuz: pal.fondoBajo,
    tinteSombra: pal.sombraTinte,
    fuerzaLuz: 0.25,
    fuerzaSombra: 0.3,
  });
  svgEl('rect', { x: 0, y: 740, width: 720, height: 540, fill: pal.superficieSombra }, gMedio);
  svgEl('polygon', { points: '310,740 410,740 690,1280 30,1280', fill: gradAsfalto, stroke: pal.borde, 'stroke-width': 3, 'stroke-opacity': 0.45 }, gMedio);

  const marcas = [];
  for (let i = 0; i < 5; i += 1) {
    const r = svgEl('rect', { x: 354, y: 760 + i * 95, width: 12, height: 42, rx: 4, fill: pal.luzClave }, gMedio);
    marcas.push(r);
  }

  const acoplado = acoplarMesaOpcional(capas, {
    conMesa,
    estiloMesa: 'piedra',
    ySuperficie: 790,
    paleta: pal,
    semilla,
    mesaOpciones,
  });

  return {
    tipo: 'carretera_auto',
    paleta: pal,
    nodos: { gFondo, gMedio, marcas },
    detrasMesa: acoplado.detrasMesa,
    sueloY: 860,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      for (let i = 0; i < marcas.length; i += 1) {
        const u = ((i / marcas.length) + t * 0.55 * velocidad) % 1;
        const y = mezcla(745, 1260, u * u);
        const h = mezcla(18, 72, u);
        const w = mezcla(6, 18, u);
        marcas[i].setAttribute('x', (360 - w / 2).toFixed(1));
        marcas[i].setAttribute('y', y.toFixed(1));
        marcas[i].setAttribute('width', w.toFixed(1));
        marcas[i].setAttribute('height', h.toFixed(1));
      }
    },
  };
}

/**
 * Despachador único de escenarios cinematográficos habitables 2D.
 * Tipos: `'calle_ciudad' | 'sala_casa' | 'oficina_escritorio' | 'tienda_supermercado' | 'hospital_clinica' | 'carretera_auto'`.
 */
export function crearEscenarioCine(capas, tipo = 'calle_ciudad', opciones = {}) {
  const mapa = {
    calle_ciudad: crearEscenarioCalleCiudad,
    sala_casa: crearEscenarioSalaCasa,
    oficina_escritorio: crearEscenarioOficinaEscritorio,
    tienda_supermercado: crearEscenarioTiendaSupermercado,
    hospital_clinica: crearEscenarioHospitalClinica,
    carretera_auto: crearEscenarioCarreteraAuto,
  };
  const fn = mapa[tipo] || crearEscenarioCalleCiudad;
  return fn(capas, opciones);
}
