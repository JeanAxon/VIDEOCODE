// Escenarios habitables 2.5D cel-shaded para tres_comidas_al_dia (estándar Fase A2/B1).
// Estética editorial cinematográfica: contraste real visualCine, mobiliario desacoplado (`conMesa: false` por defecto),
// contrato unificado `{ detrasMesa, sueloY, socketSuperficie, socketAsiento, mesa, actualizar }`, cero Math.random.
import {
  asegurarSVG,
  svgEl,
  obtenerPaletaEmocion,
  crearGradienteCel,
  crearGradienteLuzRadial,
  registrarAcabadosSVG,
  crearMesaCine,
  textoSvg,
} from '@libreria/papel2d/index.js';

export const PROTA_COMIDA = Object.freeze({
  camisa: '#2E6F7E',
  pantalon: '#232B3A',
  piel: '#EDB994',
  pelo: '#241B17',
  cabello: 'corto',
  lentes: false,
  gorra: false,
  corbata: null,
});

function resolverPaleta(emocion, paleta) {
  return paleta || obtenerPaletaEmocion(emocion || 'cotidiano_calido');
}

function defsBase(svg, prefijo, pal) {
  registrarAcabadosSVG(svg, { prefijo, paleta: pal });
  let defs = svg.querySelector('defs');
  if (!defs) defs = svgEl('defs', {}, svg);
  return defs;
}

function gradLin(defs, id, c1, c2, vertical = true) {
  const g = svgEl('linearGradient', {
    id,
    x1: '0%',
    y1: '0%',
    x2: vertical ? '0%' : '100%',
    y2: vertical ? '100%' : '0%',
  }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': c1 }, g);
  svgEl('stop', { offset: '100%', 'stop-color': c2 }, g);
  return `url(#${id})`;
}

/** Degradado vertical para haces de luz: nace y muere suave, sin cortes rectos. */
function gradHaz(defs, id, color, yIni, yFin, fuerza = 1) {
  const g = svgEl('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: yIni, x2: 0, y2: yFin }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': 0 }, g);
  svgEl('stop', { offset: '22%', 'stop-color': color, 'stop-opacity': fuerza }, g);
  svgEl('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 0 }, g);
  return `url(#${id})`;
}

/**
 * Acopla `crearMesaCine` únicamente cuando el plano lo solicita (`conMesa: true`).
 * Cuando `conMesa` es `false`, devuelve un grupo `detrasMesa` válido en `capas.medio`
 * y `socketSuperficie` / `socketAsiento` en `null` (cero patas asomando bajo diagramas).
 */
function semillaDesdeId(id, base = 1) {
  let h = base | 0;
  const s = String(id || '');
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) % 9973;
  }
  return Math.max(1, Math.abs(h));
}

function acoplarMesaLocal(
  capas,
  svgM,
  {
    conMesa = false,
    estiloMesa = 'madera',
    ySuperficie = 735,
    ancho = 620,
    profundidad = 96,
    sueloY = 860,
    paleta = null,
    semilla = 1,
    mesaOpciones = {},
  } = {}
) {
  if (!conMesa) {
    const gDetras = svgEl('g', {}, svgM);
    return {
      mesa: null,
      detrasMesa: gDetras,
      socketSuperficie: null,
      socketAsiento: null,
    };
  }
  const mesa = crearMesaCine(capas.medio, {
    estilo: estiloMesa,
    ySuperficie,
    ancho,
    profundidad,
    sueloY,
    paleta,
    semilla,
    ...mesaOpciones,
  });
  return {
    mesa,
    detrasMesa: mesa.detrasMesa,
    socketSuperficie: mesa.socketSuperficie,
    socketAsiento: mesa.socketAsiento,
  };
}

/**
 * 1) Cocina habitable con contraste cinematográfico real (mañana, tarde dorada, noche índigo profundo).
 */
export function crearCocinaComidaCine(
  capas,
  {
    id = 'coc',
    hora = 'manana', // 'manana' | 'tarde' | 'noche'
    emocion = 'cotidiano_calido',
    paleta = null,
    conMesa = false,
    estiloMesa = 'cocina',
    mesaOpciones = {},
    conVentana = true,
    conRelojPared = false,
  } = {}
) {
  const pal = resolverPaleta(emocion, paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = defsBase(svgF, `${id}-f`, pal);
  const esNoche = hora === 'noche';
  const esTarde = hora === 'tarde';

  // Paletas ricas de alto contraste (visualCine A1: noche profunda real, tarde ámbar cálida, mañana nítida)
  const wallTop = esNoche ? '#18243D' : esTarde ? '#E8BF94' : '#F2E2CC';
  const wallBot = esNoche ? '#273859' : esTarde ? '#CFA074' : '#DFC7A7';
  const skyTop = esNoche ? '#0B1328' : esTarde ? '#C86D4A' : '#4C9ED9';
  const skyBot = esNoche ? '#203764' : esTarde ? '#F6C27D' : '#CBE8F8';
  const pisoTop = esNoche ? '#232F46' : esTarde ? '#9D6D49' : '#B68961';
  const pisoBot = esNoche ? '#131A29' : esTarde ? '#6B462B' : '#805B3C';
  const tinta = '#1A1822';

  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: gradLin(defsF, `${id}-wt`, wallTop, wallBot) }, svgF);

  // Friso / azulejos con contraste controlado
  const gAzu = svgEl('g', { opacity: esNoche ? 0.36 : 0.34 }, svgF);
  svgEl('rect', { x: 0, y: 540, width: 720, height: 225, fill: esNoche ? '#131E34' : '#F4E6D0' }, gAzu);
  for (let i = 0; i <= 12; i++) {
    svgEl('line', { x1: i * 60, y1: 540, x2: i * 60, y2: 765, stroke: esNoche ? '#0A1020' : '#B5946F', 'stroke-width': 2 }, gAzu);
  }
  for (let j = 0; j <= 4; j++) {
    svgEl('line', { x1: 0, y1: 540 + j * 55, x2: 720, y2: 540 + j * 55, stroke: esNoche ? '#0A1020' : '#B5946F', 'stroke-width': 2 }, gAzu);
  }

  // Zócalo y piso en perspectiva (sueloY = 860)
  svgEl('rect', { x: 0, y: 745, width: 720, height: 22, fill: esNoche ? '#0C1220' : '#4D311E' }, svgF);
  svgEl('rect', { x: 0, y: 765, width: 720, height: 515, fill: gradLin(defsF, `${id}-pf`, pisoTop, pisoBot) }, svgF);
  for (let k = -3; k <= 3; k++) {
    svgEl('line', {
      x1: 360 + k * 90, y1: 765, x2: 360 + k * 210, y2: 1280,
      stroke: esNoche ? '#0A0F1C' : '#3E2616', 'stroke-width': 2.2, opacity: 0.42,
    }, svgF);
  }

  // Lámpara colgante cálida en noche/tarde para luz clave real
  if (esNoche) {
    const lampGlow = crearGradienteLuzRadial(svgF, `${id}-lglow`, '#F7C978', { opacidadCentro: 0.24, opacidadMedio: 0.08, opacidadBorde: 0 });
    svgEl('circle', { cx: 240, cy: 360, r: 280, fill: lampGlow }, svgF);
  }

  // Ventana con cielo vivo + sol/luna + nubes + rayos
  let rayos = null;
  const nubes = [];
  if (conVentana) {
    const vx = 438; const vy = 152; const vw = 212; const vh = 286;
    svgEl('rect', { x: vx - 12, y: vy - 12, width: vw + 24, height: vh + 24, rx: 14, fill: esNoche ? '#131D33' : '#FAF0DF', stroke: tinta, 'stroke-width': 4 }, svgF);
    const clip = svgEl('clipPath', { id: `${id}-winclip` }, defsF);
    svgEl('rect', { x: vx, y: vy, width: vw, height: vh, rx: 8 }, clip);
    const gw = svgEl('g', { 'clip-path': `url(#${id}-winclip)` }, svgF);
    svgEl('rect', { x: vx, y: vy, width: vw, height: vh, fill: gradLin(defsF, `${id}-sky`, skyTop, skyBot) }, gw);

    if (esNoche) {
      const lunaGlow = crearGradienteLuzRadial(svgF, `${id}-mglow`, '#B8D4FF', { opacidadCentro: 0.48, opacidadBorde: 0 });
      svgEl('circle', { cx: vx + 148, cy: vy + 74, r: 70, fill: lunaGlow }, gw);
      // Luna creciente recortada con máscara (sin disco oscuro sobre el halo)
      const masc = svgEl('mask', { id: `${id}-luna` }, defsF);
      svgEl('circle', { cx: vx + 148, cy: vy + 74, r: 28, fill: '#FFFFFF' }, masc);
      svgEl('circle', { cx: vx + 160, cy: vy + 66, r: 23, fill: '#000000' }, masc);
      svgEl('circle', { cx: vx + 148, cy: vy + 74, r: 28, fill: '#F7EBC0', mask: `url(#${id}-luna)` }, gw);
      for (let i = 0; i < 11; i++) {
        svgEl('circle', {
          cx: vx + 16 + ((i * 53) % (vw - 32)),
          cy: vy + 18 + ((i * 37) % 155),
          r: i % 3 === 0 ? 2.4 : 1.5,
          fill: '#EEF5FF',
          opacity: 0.85,
        }, gw);
      }
    } else {
      const glow = crearGradienteLuzRadial(svgF, `${id}-sglow`, '#FFF0B8', { opacidadCentro: 0.88, opacidadBorde: 0 });
      svgEl('circle', { cx: vx + 68, cy: esTarde ? vy + 150 : vy + 76, r: 84, fill: glow }, gw);
      svgEl('circle', { cx: vx + 68, cy: esTarde ? vy + 150 : vy + 76, r: 28, fill: '#FFF3C4' }, gw);
    }

    for (let i = 0; i < 2; i++) {
      const nc = svgEl('g', { opacity: esNoche ? 0.22 : 0.78 }, gw);
      svgEl('ellipse', { cx: 0, cy: 0, rx: 38, ry: 15, fill: esNoche ? '#47618F' : '#FFF7E8' }, nc);
      svgEl('ellipse', { cx: -18, cy: -8, rx: 22, ry: 14, fill: esNoche ? '#47618F' : '#FFF7E8' }, nc);
      svgEl('ellipse', { cx: 18, cy: -6, rx: 20, ry: 13, fill: esNoche ? '#47618F' : '#FFF7E8' }, nc);
      nubes.push({ el: nc, x0: vx + 40 + i * 110, y0: vy + 125 + i * 42, vel: 9 + i * 4 });
    }

    // Skyline lejano con ventanas iluminadas en noche
    svgEl('path', {
      d: `M${vx} ${vy + vh} L${vx} ${vy + 220} L${vx + 45} ${vy + 220} L${vx + 45} ${vy + 188} L${vx + 92} ${vy + 188} L${vx + 92} ${vy + 232} L${vx + 135} ${vy + 232} L${vx + 135} ${vy + 202} L${vx + 185} ${vy + 202} L${vx + 185} ${vy + 226} L${vx + vw} ${vy + 226} L${vx + vw} ${vy + vh} Z`,
      fill: esNoche ? '#080E1E' : esTarde ? '#6B3D30' : '#6590B5',
      opacity: 0.85,
    }, gw);
    if (esNoche) {
      for (const [wx, wy] of [[vx + 56, vy + 204], [vx + 72, vy + 216], [vx + 148, vy + 216], [vx + 164, vy + 228]]) {
        svgEl('rect', { x: wx, y: wy, width: 7, height: 8, rx: 1, fill: '#F7CE76', opacity: 0.85 }, gw);
      }
    }

    // Parteluces
    svgEl('rect', { x: vx + vw / 2 - 4, y: vy, width: 8, height: vh, fill: esNoche ? '#131D33' : '#F4E5CE' }, svgF);
    svgEl('rect', { x: vx, y: vy + vh * 0.56, width: vw, height: 8, fill: esNoche ? '#131D33' : '#F4E5CE' }, svgF);

    // Alféizar + plantita
    svgEl('rect', { x: vx - 18, y: vy + vh + 6, width: vw + 36, height: 18, rx: 4, fill: esNoche ? '#233252' : '#A97A53', stroke: tinta, 'stroke-width': 2.8 }, svgF);
    const gMac = svgEl('g', { transform: `translate(${vx + 165}, ${vy + vh + 6})` }, svgF);
    svgEl('path', { d: 'M-16 0 L-12 -26 L12 -26 L16 0 Z', fill: '#C26342', stroke: tinta, 'stroke-width': 2.2 }, gMac);
    svgEl('path', { d: 'M0 -26 C-18 -46 -22 -64 -6 -70 C4 -54 2 -40 0 -26 Z', fill: esNoche ? '#27594E' : '#4E8F58', stroke: tinta, 'stroke-width': 1.8 }, gMac);
    svgEl('path', { d: 'M0 -26 C18 -44 26 -62 10 -70 C2 -56 0 -40 0 -26 Z', fill: esNoche ? '#1E473F' : '#397343', stroke: tinta, 'stroke-width': 1.8 }, gMac);

    // Rayos de luz diagonal (luna fría o sol cálido)
    rayos = svgEl('polygon', {
      points: `${vx},${vy + 20} ${vx + vw},${vy + 60} ${vx - 190},890 ${vx - 410},890`,
      fill: gradHaz(defsF, `${id}-haz`, esNoche ? '#6FA3E8' : '#FFF0B8', vy + 10, 890, 1),
      opacity: esNoche ? 0.12 : 0.24,
    }, svgF);
  }

  // Repisa izquierda + frascos de cocina
  const gRep = svgEl('g', {}, svgF);
  svgEl('rect', { x: 46, y: 292, width: 225, height: 18, rx: 4, fill: esNoche ? '#202E4A' : '#855736', stroke: tinta, 'stroke-width': 2.8 }, gRep);
  svgEl('rect', { x: 74, y: 244, width: 34, height: 48, rx: 6, fill: '#D47F4E', stroke: tinta, 'stroke-width': 2.2 }, gRep);
  svgEl('rect', { x: 78, y: 236, width: 26, height: 10, rx: 3, fill: '#A85F36', stroke: tinta, 'stroke-width': 1.8 }, gRep);
  svgEl('rect', { x: 128, y: 232, width: 42, height: 60, rx: 10, fill: esNoche ? '#B8C4D8' : '#EDE3D0', stroke: tinta, 'stroke-width': 2.2 }, gRep);
  svgEl('rect', { x: 134, y: 254, width: 30, height: 32, rx: 4, fill: esNoche ? '#4A7D74' : '#73A678', opacity: 0.82 }, gRep);
  svgEl('rect', { x: 192, y: 256, width: 40, height: 36, rx: 5, fill: '#BD5A48', stroke: tinta, 'stroke-width': 2.2 }, gRep);

  // Reloj de pared opcional
  let agujaHora = null;
  let agujaMin = null;
  if (conRelojPared) {
    const gr = svgEl('g', { transform: 'translate(160, 175)' }, svgF);
    svgEl('circle', { r: 52, fill: '#332821', stroke: tinta, 'stroke-width': 4 }, gr);
    svgEl('circle', { r: 44, fill: '#F7EFE1' }, gr);
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      svgEl('line', {
        x1: Math.sin(a) * 34, y1: -Math.cos(a) * 34,
        x2: Math.sin(a) * 40, y2: -Math.cos(a) * 40,
        stroke: '#332821', 'stroke-width': h % 3 === 0 ? 3.5 : 2,
      }, gr);
    }
    agujaHora = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -24, stroke: '#231B16', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, gr);
    agujaMin = svgEl('line', { x1: 0, y1: 0, x2: 18, y2: -10, stroke: '#B84434', 'stroke-width': 3, 'stroke-linecap': 'round' }, gr);
    svgEl('circle', { r: 4.5, fill: '#231B16' }, gr);
  }

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  defsBase(svgM, `${id}-m`, pal);
  const acoplado = acoplarMesaLocal(capas, svgM, {
    conMesa,
    estiloMesa: estiloMesa || (esNoche ? 'madera' : 'cocina'),
    ySuperficie: 720,
    ancho: 616,
    profundidad: 88,
    paleta: pal,
    semilla: semillaDesdeId(id, esNoche ? 7 : 3),
    mesaOpciones,
  });

  return {
    detrasMesa: acoplado.detrasMesa,
    sueloY: 860,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0, { horaGrados = 240, minGrados = 0 } = {}) {
      for (let i = 0; i < nubes.length; i++) {
        const n = nubes[i];
        const dx = ((t * n.vel + i * 95) % 280) - 70;
        n.el.setAttribute('transform', `translate(${(n.x0 + dx).toFixed(1)}, ${n.y0.toFixed(1)})`);
      }
      if (rayos) {
        const br = (esNoche ? 0.2 : 0.36) + Math.sin(t * 0.9) * 0.03;
        rayos.setAttribute('opacity', br.toFixed(3));
      }
      if (agujaHora) agujaHora.setAttribute('transform', `rotate(${horaGrados.toFixed(1)})`);
      if (agujaMin) agujaMin.setAttribute('transform', `rotate(${minGrados.toFixed(1)})`);
    },
  };
}

/**
 * 2) Atrio romano soleado (Beat 02): columnas terracota, friso "ROMA", mesa de piedra opcional.
 */
export function crearEscenarioRomaCine(
  capas,
  { id = 'roma', paleta = null, conMesa = false, mesaOpciones = {} } = {}
) {
  const pal = resolverPaleta('pasado_memoria', paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = defsBase(svgF, `${id}-f`, pal);

  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: gradLin(defsF, `${id}-sky`, '#4B82B8', '#F2C98A') }, svgF);
  const glow = crearGradienteLuzRadial(svgF, `${id}-sol`, '#FFF1BA', { opacidadCentro: 0.9, opacidadBorde: 0 });
  svgEl('circle', { cx: 360, cy: 315, r: 190, fill: glow }, svgF);
  svgEl('circle', { cx: 360, cy: 315, r: 62, fill: '#FFF4C8', opacity: 0.92 }, svgF);

  svgEl('path', { d: 'M0 640 Q180 560 360 610 T720 580 L720 820 L0 820 Z', fill: '#A37B50', opacity: 0.85 }, svgF);
  for (const cx of [165, 200, 520, 558]) {
    svgEl('ellipse', { cx, cy: 565, rx: 14, ry: 52, fill: '#455D37', opacity: 0.88 }, svgF);
  }

  svgEl('rect', { x: 0, y: 720, width: 720, height: 560, fill: gradLin(defsF, `${id}-fl`, '#D6B68B', '#A37A52') }, svgF);
  for (let i = -4; i <= 4; i++) {
    svgEl('line', { x1: 360 + i * 75, y1: 720, x2: 360 + i * 200, y2: 1280, stroke: '#7A5836', 'stroke-width': 2.5, opacity: 0.4 }, svgF);
  }

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  defsBase(svgM, `${id}-m`, pal);
  const colFill = crearGradienteCel(svgM, `${id}-col`, '#E8CFB0', { tinteSombra: '#8F6A44' });
  for (const cx of [78, 642]) {
    svgEl('rect', { x: cx - 36, y: 185, width: 72, height: 590, rx: 8, fill: colFill, stroke: '#5C3F27', 'stroke-width': 3 }, svgM);
    svgEl('rect', { x: cx - 48, y: 165, width: 96, height: 26, rx: 5, fill: '#F0DCBF', stroke: '#5C3F27', 'stroke-width': 3 }, svgM);
    svgEl('rect', { x: cx - 50, y: 758, width: 100, height: 28, rx: 5, fill: '#C8A67D', stroke: '#5C3F27', 'stroke-width': 3 }, svgM);
    svgEl('line', { x1: cx - 14, y1: 205, x2: cx - 14, y2: 745, stroke: '#A8825A', 'stroke-width': 2, opacity: 0.45 }, svgM);
    svgEl('line', { x1: cx + 14, y1: 205, x2: cx + 14, y2: 745, stroke: '#A8825A', 'stroke-width': 2, opacity: 0.45 }, svgM);
  }
  svgEl('rect', { x: 18, y: 112, width: 684, height: 56, rx: 6, fill: '#EED7B8', stroke: '#5C3F27', 'stroke-width': 3.5 }, svgM);
  const tRoma = svgEl('text', { 'data-vc-ambiente': 'friso', x: 360, y: 150, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 30, 'letter-spacing': 10, fill: '#5E3A22' }, svgM);
  tRoma.textContent = 'ROMA';

  const acoplado = acoplarMesaLocal(capas, svgM, {
    conMesa,
    estiloMesa: 'piedra',
    ySuperficie: 720,
    ancho: 480,
    profundidad: 86,
    paleta: pal,
    semilla: semillaDesdeId(id, 22),
    mesaOpciones,
  });

  const defsM = svgM.querySelector('defs') || svgEl('defs', {}, svgM);
  const rayo = svgEl('polygon', { points: '250,168 470,168 620,900 100,900', fill: gradHaz(defsM, `${id}-haz`, '#FFF2C2', 168, 900, 1), opacity: 0.16 }, svgM);

  return {
    detrasMesa: acoplado.detrasMesa,
    sueloY: 860,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      rayo.setAttribute('opacity', (0.26 + Math.sin(t * 1.1) * 0.05).toFixed(3));
    },
  };
}

/**
 * 3) Salón medieval (Beat 03): piedra cálida oscura, arco gótico, antorcha viva, mesa opcional.
 */
export function crearEscenarioMedievalCine(
  capas,
  { id = 'med', paleta = null, conMesa = false, mesaOpciones = {} } = {}
) {
  const pal = resolverPaleta('pasado_memoria', paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = defsBase(svgF, `${id}-f`, pal);

  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: gradLin(defsF, `${id}-st`, '#756456', '#4E4137') }, svgF);
  for (let row = 0; row < 12; row++) {
    const y = row * 68;
    const off = (row % 2) * 44;
    for (let col = -1; col < 8; col++) {
      svgEl('rect', {
        x: col * 105 + off, y, width: 99, height: 62, rx: 4,
        fill: (row + col) % 3 === 0 ? '#5C4B3E' : '#44362C',
        opacity: 0.45,
      }, svgF);
    }
  }

  const vx = 250; const vy = 135; const vw = 220; const vh = 310;
  svgEl('path', { d: `M${vx - 16} ${vy + vh} L${vx - 16} ${vy + 110} Q${vx + vw / 2} ${vy - 34} ${vx + vw + 16} ${vy + 110} L${vx + vw + 16} ${vy + vh} Z`, fill: '#221A15' }, svgF);
  const clipM = svgEl('clipPath', { id: `${id}-arch` }, defsF);
  svgEl('path', { d: `M${vx} ${vy + vh} L${vx} ${vy + 115} Q${vx + vw / 2} ${vy - 12} ${vx + vw} ${vy + 115} L${vx + vw} ${vy + vh} Z` }, clipM);
  const gWin = svgEl('g', { 'clip-path': `url(#${id}-arch)` }, svgF);
  svgEl('rect', { x: vx, y: vy - 10, width: vw, height: vh + 20, fill: gradLin(defsF, `${id}-msky`, '#5280A6', '#E8C894') }, gWin);
  svgEl('circle', { cx: vx + 110, cy: vy + 100, r: 34, fill: '#FFF0C2', opacity: 0.9 }, gWin);
  svgEl('rect', { x: vx + vw / 2 - 4, y: vy + 10, width: 8, height: vh, fill: '#2E2018' }, gWin);
  svgEl('rect', { x: vx, y: vy + 190, width: vw, height: 8, fill: '#2E2018' }, gWin);

  svgEl('rect', { x: 0, y: 745, width: 720, height: 535, fill: gradLin(defsF, `${id}-pfl`, '#8A6B50', '#5E4633') }, svgF);
  const llamaGlow = crearGradienteLuzRadial(svgF, `${id}-flm`, '#FFB45C', { opacidadCentro: 0.72, opacidadBorde: 0 });
  const gTorch = svgEl('g', { transform: 'translate(105, 360)' }, svgF);
  svgEl('circle', { r: 115, fill: llamaGlow }, gTorch);
  svgEl('rect', { x: -8, y: 0, width: 16, height: 68, rx: 3, fill: '#3B281B' }, gTorch);
  const llama = svgEl('path', { d: 'M0 -42 C18 -14 16 4 0 4 C-16 4 -18 -14 0 -42 Z', fill: '#FFBE5C' }, gTorch);

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  const acoplado = acoplarMesaLocal(capas, svgM, {
    conMesa,
    estiloMesa: 'madera',
    ySuperficie: 720,
    ancho: 560,
    profundidad: 88,
    paleta: pal,
    semilla: semillaDesdeId(id, 33),
    mesaOpciones,
  });

  const haz = svgEl('polygon', { points: `${vx},${vy + 115} ${vx + vw},${vy + 115} 620,900 100,900`, fill: gradHaz(svgM.querySelector('defs') || svgEl('defs', {}, svgM), `${id}-haz`, '#FFE4AC', vy + 115, 900, 1), opacity: 0.16 }, svgM);

  return {
    detrasMesa: acoplado.detrasMesa,
    sueloY: 860,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      const f = 1 + Math.sin(t * 7.2) * 0.08 + Math.sin(t * 13.1) * 0.04;
      llama.setAttribute('transform', `scale(${(1 / Math.sqrt(f)).toFixed(3)}, ${f.toFixed(3)})`);
      haz.setAttribute('opacity', (0.26 + Math.sin(t * 1.4) * 0.04).toFixed(3));
    },
  };
}

/**
 * 4) Exterior fábrica Revolución Industrial (Beat 01 P2 y Beat 04): cielo crepuscular contrastado, ladrillo, chimeneas y humo.
 */
export function crearExteriorFabricaCine(
  capas,
  { id = 'fab', paleta = null, conMesa = false, conCartel = true, mesaOpciones = {} } = {}
) {
  const pal = resolverPaleta('tension_urbana', paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = defsBase(svgF, `${id}-f`, pal);

  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: gradLin(defsF, `${id}-fsky`, '#3A4A66', '#D9936A') }, svgF);
  const humos = [];
  for (let c = 0; c < 3; c++) {
    const cx = 148 + c * 98;
    const ch = 165 + (c % 2) * 45;
    svgEl('rect', { x: cx - 22, y: ch, width: 44, height: 420 - ch, fill: '#3A2826', stroke: '#1B1312', 'stroke-width': 3 }, svgF);
    svgEl('rect', { x: cx - 28, y: ch - 8, width: 56, height: 16, rx: 3, fill: '#261918' }, svgF);
    for (let k = 0; k < 4; k++) {
      const p = svgEl('circle', { cx, cy: ch - 20, r: 22 + k * 9, fill: '#D5C5B8', opacity: 0.44 }, svgF);
      humos.push({ el: p, x0: cx, y0: ch - 12, fase: k * 0.25 + c * 0.19, vel: 0.34 + (c % 2) * 0.08 });
    }
  }

  // Nave industrial de ladrillo contrastado
  svgEl('rect', { x: 40, y: 390, width: 640, height: 400, rx: 8, fill: gradLin(defsF, `${id}-br`, '#9E5445', '#6C362D'), stroke: '#2A1816', 'stroke-width': 4 }, svgF);
  svgEl('polygon', { points: '40,392 180,315 180,392 340,315 340,392 500,315 500,392 680,315 680,392', fill: '#6E4640', stroke: '#2A1816', 'stroke-width': 3 }, svgF);

  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 6; i++) {
      const wx = 78 + i * 96;
      const wy = 468 + r * 98;
      svgEl('rect', { x: wx, y: wy, width: 66, height: 70, rx: 6, fill: (i + r) % 3 === 0 ? '#F2B857' : '#252F40', stroke: '#1B1312', 'stroke-width': 2.5 }, svgF);
    }
  }

  // Arco de entrada + cartel diegético "TURNO"
  svgEl('path', { d: 'M270 790 L270 670 Q360 612 450 670 L450 790 Z', fill: '#181416', stroke: '#120E10', 'stroke-width': 4 }, svgF);
  const gCartel = svgEl('g', { display: conCartel ? 'inline' : 'none' }, svgF);
  svgEl('rect', { x: 256, y: 604, width: 208, height: 44, rx: 6, fill: '#222028', stroke: '#E0A95A', 'stroke-width': 3 }, gCartel);
  const tTurno = svgEl('text', { 'data-vc-ambiente': 'cartel', x: 360, y: 635, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 24, 'letter-spacing': 5, fill: '#F7D48C', stroke: '#16202E', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, gCartel);
  tTurno.textContent = 'TURNO';

  // Calle empedrada
  svgEl('rect', { x: 0, y: 785, width: 720, height: 495, fill: gradLin(defsF, `${id}-rd`, '#595E6B', '#383C47') }, svgF);
  svgEl('rect', { x: 0, y: 780, width: 720, height: 14, fill: '#4A433E' }, svgF);

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  const acoplado = acoplarMesaLocal(capas, svgM, {
    conMesa,
    estiloMesa: 'piedra',
    ySuperficie: 750,
    ancho: 560,
    paleta: pal,
    semilla: semillaDesdeId(id, 44),
    mesaOpciones,
  });

  return {
    detrasMesa: acoplado.detrasMesa,
    sueloY: 855,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      for (let i = 0; i < humos.length; i++) {
        const h = humos[i];
        const q = (h.fase + t * h.vel) % 1;
        const x = h.x0 + q * 115 + Math.sin(t * 2 + i) * 6;
        const y = h.y0 - q * 135;
        const sc = 0.65 + q * 1.15;
        h.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(2)})`);
        h.el.setAttribute('opacity', ((1 - q) * 0.52).toFixed(3));
      }
    },
  };
}

const VARIANTES_LAB = Object.freeze({
  ensayos: { pared1: '#4B748F', pared2: '#8CB2C9', lineas: '#CFEFF8', rejilla: 0.14, luz: '#A8F0FF', marco: '#5BB4D4', zocalo: '#2B4354', piso1: '#48687D', piso2: '#2D4556' },
  metabolismo: { pared1: '#5B2F47', pared2: '#A8604F', lineas: '#FFD9A8', rejilla: 0.06, luz: '#FFC98A', marco: '#F0B44C', zocalo: '#3A1F2C', piso1: '#6E4038', piso2: '#3C2429' },
  consulta: { pared1: '#A9CDBF', pared2: '#E6E4CC', lineas: '#FFFFFF', rejilla: 0.18, luz: '#FFF6D8', marco: '#5FA58C', zocalo: '#6F8F7C', piso1: '#B79A78', piso2: '#83684C' },
});

/**
 * 5) Laboratorio metabólico limpio (Beats 05, 06, 07, 12): azul acero contrastado, monitor y mesa clínica opcional.
 */
export function crearLaboratorioComidaCine(
  capas,
  { id = 'lab', tituloMonitor = '15 ENSAYOS', paleta = null, conMesa = false, mesaOpciones = {}, monitorY = 225, variante = 'ensayos' } = {}
) {
  const pal = resolverPaleta('tecnico_preciso', paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = defsBase(svgF, `${id}-f`, pal);

  // Tres ambientes para no repetir el mismo cuarto azul: ensayos (laboratorio), metabolismo (sala cálida) y consulta (clínica clara)
  const V = VARIANTES_LAB[variante] || VARIANTES_LAB.ensayos;
  const tinta = '#1B2230';
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: gradLin(defsF, `${id}-lw`, V.pared1, V.pared2) }, svgF);
  const gGrid = svgEl('g', { opacity: V.rejilla }, svgF);
  for (let x = 0; x <= 720; x += 60) svgEl('line', { x1: x, y1: 0, x2: x, y2: 780, stroke: V.lineas, 'stroke-width': 1.5 }, gGrid);
  for (let y = 0; y <= 780; y += 60) svgEl('line', { x1: 0, y1: y, x2: 720, y2: y, stroke: V.lineas, 'stroke-width': 1.5 }, gGrid);
  const glow = crearGradienteLuzRadial(svgF, `${id}-spot`, V.luz, { opacidadCentro: 0.3, opacidadBorde: 0 });
  svgEl('circle', { cx: 360, cy: 480, r: 330, fill: glow }, svgF);

  if (variante === 'ensayos') {
    // Repisas con matraces y frascos a ambos lados
    for (const [bx, by] of [[-30, 430], [540, 430], [-30, 590], [540, 590]]) {
      svgEl('rect', { x: bx, y: by, width: 210, height: 16, rx: 4, fill: '#2F5068', stroke: tinta, 'stroke-width': 3 }, svgF);
      for (let i = 0; i < 3; i++) {
        const fx = bx + 44 + i * 60;
        const col = ['#5ED0B0', '#F0B44C', '#E3725B'][(i + (by > 500 ? 1 : 0) + (bx > 0 ? 2 : 0)) % 3];
        if (i % 2 === 0) {
          svgEl('path', { d: `M${fx - 8} ${by - 74} L${fx - 8} ${by - 46} L${fx - 26} ${by - 4} Q${fx} ${by + 4} ${fx + 26} ${by - 4} L${fx + 8} ${by - 46} L${fx + 8} ${by - 74} Z`, fill: '#DDF1F8', stroke: tinta, 'stroke-width': 3, opacity: 0.92 }, svgF);
          svgEl('path', { d: `M${fx - 17} ${by - 25} L${fx - 25} ${by - 5} Q${fx} ${by + 2} ${fx + 25} ${by - 5} L${fx + 17} ${by - 25} Z`, fill: col }, svgF);
        } else {
          svgEl('rect', { x: fx - 15, y: by - 56, width: 30, height: 56, rx: 7, fill: col, stroke: tinta, 'stroke-width': 3 }, svgF);
          svgEl('rect', { x: fx - 12, y: by - 66, width: 24, height: 12, rx: 3, fill: '#EAF3F7', stroke: tinta, 'stroke-width': 2.5 }, svgF);
        }
      }
    }
  } else if (variante === 'metabolismo') {
    // Sala cálida: gran disco de combustión y tuberías con válvulas
    svgEl('circle', { cx: 360, cy: 430, r: 262, fill: '#F2A65A', opacity: 0.16 }, svgF);
    svgEl('circle', { cx: 360, cy: 430, r: 196, fill: '#F2A65A', opacity: 0.16 }, svgF);
    for (const px of [44, 676]) {
      svgEl('rect', { x: px - 17, y: -10, width: 34, height: 790, fill: '#7A3F4C', stroke: tinta, 'stroke-width': 3.5 }, svgF);
      svgEl('rect', { x: px - 9, y: -10, width: 7, height: 790, fill: '#C77C74', opacity: 0.6 }, svgF);
      for (const py of [180, 420, 650]) {
        svgEl('rect', { x: px - 26, y: py, width: 52, height: 24, rx: 5, fill: '#A65A58', stroke: tinta, 'stroke-width': 3.5 }, svgF);
      }
      svgEl('circle', { cx: px, cy: 310, r: 30, fill: '#F7E6C8', stroke: tinta, 'stroke-width': 4 }, svgF);
      svgEl('line', { x1: px, y1: 310, x2: px + 13, y2: 293, stroke: '#D4483B', 'stroke-width': 5, 'stroke-linecap': 'round' }, svgF);
    }
  } else {
    // Consulta: ventana con persiana, cuadro anatómico y botiquín
    svgEl('rect', { x: 26, y: 370, width: 176, height: 230, rx: 8, fill: '#BFE3EF', stroke: '#8A6A4A', 'stroke-width': 9 }, svgF);
    for (let i = 0; i < 8; i++) svgEl('rect', { x: 32, y: 380 + i * 27, width: 164, height: 13, fill: '#FFF9EC', opacity: 0.92 }, svgF);
    svgEl('rect', { x: 528, y: 380, width: 152, height: 196, rx: 6, fill: '#FFF9EC', stroke: '#8A6A4A', 'stroke-width': 7 }, svgF);
    svgEl('path', { d: 'M604 540 C548 500 556 438 604 462 C652 438 660 500 604 540 Z', fill: '#E3725B', stroke: tinta, 'stroke-width': 3 }, svgF);
    svgEl('path', { d: 'M556 492 L588 492 L598 474 L610 512 L620 492 L652 492', fill: 'none', stroke: '#FFF9EC', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svgF);
  }

  // Monitor de pared. Con título va nítido en `heroe` y ajusta el cuerpo de letra al ancho; sin título es solo ambiente.
  const conTitulo = Boolean(tituloMonitor); // null = sin monitor (planos detalle); '' = monitor de ambiente sin texto
  const svgMon = conTitulo ? asegurarSVG(capas.heroe, `${id}-mon`) : svgF;
  const gm = svgEl('g', { transform: `translate(360, ${monitorY})`, display: tituloMonitor === null ? 'none' : 'inline' }, svgMon);
  svgEl('rect', { x: -245, y: -76, width: 490, height: 152, rx: 16, fill: '#122233', stroke: V.marco, 'stroke-width': 4 }, gm);
  svgEl('rect', { x: -230, y: -62, width: 460, height: 124, rx: 10, fill: '#0C1724' }, gm);
  if (conTitulo) {
    const fsMon = Math.min(44, Math.floor(430 / (tituloMonitor.length * 0.74)));
    textoSvg(gm, tituloMonitor, { x: 0, y: 2, fs: Math.max(30, fsMon), color: '#8CE8F7', espaciado: 1 });
  }
  const yP = conTitulo ? 14 : -22;
  const lineaPulso = svgEl('path', { d: 'M-190 30 L-120 30 L-95 10 L-72 48 L-48 22 L-22 30 L190 30', transform: `translate(0 ${conTitulo ? 6 : yP})`, fill: 'none', stroke: '#48D1A0', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gm);

  svgEl('rect', { x: 0, y: 748, width: 720, height: 16, fill: V.zocalo }, svgF);
  svgEl('rect', { x: 0, y: 762, width: 720, height: 518, fill: gradLin(defsF, `${id}-lf`, V.piso1, V.piso2) }, svgF);
  for (let i = -4; i <= 4; i++) {
    svgEl('line', { x1: 360 + i * 95, y1: 764, x2: 360 + i * 230, y2: 1280, stroke: V.zocalo, 'stroke-width': 2.5, opacity: 0.4 }, svgF);
  }

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  const acoplado = acoplarMesaLocal(capas, svgM, {
    conMesa,
    estiloMesa: 'laboratorio',
    ySuperficie: 725,
    ancho: 632,
    profundidad: 88,
    paleta: pal,
    semilla: semillaDesdeId(id, 55),
    mesaOpciones,
  });

  return {
    detrasMesa: acoplado.detrasMesa,
    sueloY: 860,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      const dash = (t * 80) % 240;
      lineaPulso.setAttribute('stroke-dasharray', '120 30');
      lineaPulso.setAttribute('stroke-dashoffset', (-dash).toFixed(1));
    },
  };
}

/**
 * 6) Comedor escandinavo luminoso (Beats 11, 14, 15): ventanal en arco solar, madera cálida y mesa desacoplada (`conMesa: false` por defecto).
 */
export function crearComedorSolCine(
  capas,
  { id = 'com', paleta = null, conMesa = false, estiloMesa = 'madera', mesaOpciones = {} } = {}
) {
  const pal = resolverPaleta('alivio_solucion', paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = defsBase(svgF, `${id}-f`, pal);

  // Paredes salvia cálida con contraste real (cero lavado pastel)
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: gradLin(defsF, `${id}-cw`, '#C6DDD1', '#9BC0AE') }, svgF);

  // Ventanal panorámico en arco solar
  const clipC = svgEl('clipPath', { id: `${id}-cc` }, defsF);
  svgEl('path', { d: 'M85 730 L85 330 A275 240 0 0 1 635 330 L635 730 Z' }, clipC);
  const gw = svgEl('g', { 'clip-path': `url(#${id}-cc)` }, svgF);
  svgEl('rect', { x: 85, y: 80, width: 550, height: 660, fill: gradLin(defsF, `${id}-csky`, '#3F8EC9', '#F8E7BA') }, gw);
  const sg = crearGradienteLuzRadial(svgF, `${id}-csg`, '#FFF2AD', { opacidadCentro: 0.92, opacidadBorde: 0 });
  svgEl('circle', { cx: 360, cy: 300, r: 195, fill: sg }, gw);
  svgEl('circle', { cx: 360, cy: 300, r: 58, fill: '#FFF7CE' }, gw);
  svgEl('path', { d: 'M85 650 Q240 568 360 618 T635 588 L635 740 L85 740 Z', fill: '#6CA87C', opacity: 0.92 }, gw);
  svgEl('path', { d: 'M85 690 Q280 638 450 676 T635 650 L635 740 L85 740 Z', fill: '#4E865F', opacity: 0.85 }, gw);

  // Marco panorámico + zócalo + piso de roble cálido
  svgEl('path', { d: 'M85 730 L85 330 A275 240 0 0 1 635 330 L635 730 Z', fill: 'none', stroke: '#F4ECDC', 'stroke-width': 12 }, svgF);
  svgEl('path', { d: 'M85 730 L85 330 A275 240 0 0 1 635 330 L635 730 Z', fill: 'none', stroke: '#3A4A42', 'stroke-width': 3 }, svgF);
  svgEl('rect', { x: 0, y: 726, width: 720, height: 14, fill: '#5C442E' }, svgF);
  svgEl('rect', { x: 0, y: 740, width: 720, height: 540, fill: gradLin(defsF, `${id}-cp`, '#B5865B', '#7A5434') }, svgF);
  for (let k = -3; k <= 3; k++) {
    svgEl('line', {
      x1: 360 + k * 90, y1: 740, x2: 360 + k * 210, y2: 1280,
      stroke: '#4A311D', 'stroke-width': 2, opacity: 0.34,
    }, svgF);
  }

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  defsBase(svgM, `${id}-m`, pal);
  const acoplado = acoplarMesaLocal(capas, svgM, {
    conMesa,
    estiloMesa,
    ySuperficie: 725,
    ancho: 560,
    profundidad: 88,
    paleta: pal,
    semilla: semillaDesdeId(id, 66),
    mesaOpciones,
  });

  const haz = svgEl('polygon', { points: '160,210 560,210 680,900 40,900', fill: gradHaz(svgM.querySelector('defs') || svgEl('defs', {}, svgM), `${id}-haz`, '#FFF7CE', 210, 900, 1), opacity: 0.14 }, svgM);
  return {
    detrasMesa: acoplado.detrasMesa,
    sueloY: 860,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      haz.setAttribute('opacity', (0.24 + Math.sin(t * 1.1) * 0.05).toFixed(3));
    },
  };
}

/**
 * 7) Escenario editorial habitable con profundidad real y plano de suelo (Beat 13 y escenas de estudio).
 * Contraste cinematográfico (cero fondos pastel lavados) + contrato unificado A2.
 */
export function crearFondoEditorialCine(
  capas,
  {
    id = 'fed',
    c1 = '#1F2D46',
    c2 = '#354D70',
    acento = '#E08A54',
    sueloColor1 = '#253145',
    sueloColor2 = '#151C2B',
    conMesa = false,
    mesaOpciones = {},
  } = {}
) {
  const pal = resolverPaleta('cotidiano_calido', null);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = defsBase(svgF, `${id}-f`, pal);

  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: gradLin(defsF, `${id}-bg`, c1, c2) }, svgF);

  // Halo focal cálido/frío para separar figura de fondo
  const glow = crearGradienteLuzRadial(svgF, `${id}-glow`, acento, { opacidadCentro: 0.34, opacidadMedio: 0.12, opacidadBorde: 0 });
  svgEl('circle', { cx: 360, cy: 485, r: 320, fill: glow }, svgF);

  // Banda diagonal arquitectónica sutil
  svgEl('polygon', { points: '0,610 720,490 720,765 0,765', fill: acento, opacity: 0.14 }, svgF);

  // Anillo editorial vivo en fondo
  const aro = svgEl('circle', { cx: 360, cy: 485, r: 235, fill: 'none', stroke: '#F7EFE0', 'stroke-width': 3.5, 'stroke-dasharray': '14 14', opacity: 0.24 }, svgF);
  svgEl('circle', { cx: 360, cy: 485, r: 168, fill: '#F7EFE0', opacity: 0.05 }, svgF);

  // Plano de suelo real para apoyar personajes/props sin flotar
  svgEl('rect', { x: 0, y: 760, width: 720, height: 14, fill: acento, opacity: 0.38 }, svgF);
  svgEl('rect', { x: 0, y: 774, width: 720, height: 506, fill: gradLin(defsF, `${id}-fl`, sueloColor1, sueloColor2) }, svgF);

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  const acoplado = acoplarMesaLocal(capas, svgM, {
    conMesa,
    estiloMesa: 'madera',
    ySuperficie: 735,
    ancho: 560,
    paleta: pal,
    semilla: semillaDesdeId(id, 77),
    mesaOpciones,
  });

  return {
    detrasMesa: acoplado.detrasMesa,
    sueloY: 855,
    socketSuperficie: acoplado.socketSuperficie,
    socketAsiento: acoplado.socketAsiento,
    mesa: acoplado.mesa,
    actualizar(t = 0) {
      aro.setAttribute('transform', `rotate(${(t * 10).toFixed(1)} 360 485)`);
    },
  };
}
