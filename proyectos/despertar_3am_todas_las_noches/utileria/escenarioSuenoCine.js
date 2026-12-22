// Escenarios habitables 2.5D y props cel-shaded animados para despertar_3am_todas_las_noches.
// Estética: Nocturno Cinematográfico → Amanecer Sereno (riqueza de movimiento, cero temblores genéricos, cero Math.random).
import {
  asegurarSVG,
  svgEl,
  crearGrupoPapel,
  mezcla,
  lim,
  ease,
  obtenerPaletaEmocion,
  crearGradienteCel,
  crearGradienteLuzRadial,
  registrarAcabadosSVG,
} from '@libreria/papel2d/index.js';

export const PROTA_CONFIG = Object.freeze({
  camisa: '#3A6B8C',
  pantalon: '#222836',
  piel: '#F0BD99',
  pelo: '#231A16',
  cabello: 'corto',
  lentes: false,
  gorra: false,
  corbata: null,
});

function resolverPaleta(emocion, paleta) {
  return paleta || obtenerPaletaEmocion(emocion || 'nocturno_cine');
}

function colorTextoSobre(hex) {
  const s = String(hex || '#161B26').replace('#', '');
  const r = parseInt(s.slice(0, 2), 16) || 20;
  const g = parseInt(s.slice(2, 4), 16) || 24;
  const b = parseInt(s.slice(4, 6), 16) || 34;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.56 ? '#141B26' : '#F4F7FB';
}

function agregarDefsBase(svg, prefijo, pal) {
  registrarAcabadosSVG(svg, { prefijo, paleta: pal });
  let defs = svg.querySelector('defs');
  if (!defs) defs = svgEl('defs', {}, svg);
  return defs;
}

/**
 * Habitación habitable 2.5D con elementos vivos: nubes/sol en movimiento, planta oscilando,
 * cortinas ondeando, despertador con giro físico real, mano opcional y luz azul/ámbar dinámica.
 */
export function crearHabitacionNocturna(
  capas,
  {
    hora = 'noche',
    emocion = 'nocturno_cine',
    paleta = null,
    id = 'hab',
    relojTexto = '03:00',
    relojGirado = false,
    relojColor = '#FF8C5A',
    lamparaEncendida = false,
    conCelularBuro = false,
    celularEncendido = false,
    conCama = true,
    conPersonajeCama = true,
    conEscritorioLejos = false,
    conSiluetaMarco = true,
  } = {}
) {
  const pal = resolverPaleta(emocion, paleta);
  const esAmanecer = hora === 'amanecer';
  const esMadrugada = hora === 'madrugada';

  const colParedTop = esAmanecer ? '#F3D7B6' : esMadrugada ? '#1B2842' : '#141E33';
  const colParedBot = esAmanecer ? '#E6B88C' : esMadrugada ? '#2A3A59' : '#202F4D';
  const colZoclo = esAmanecer ? '#6B4E3B' : '#101829';
  const colPisoTop = esAmanecer ? '#A57554' : '#1C2438';
  const colPisoBot = esAmanecer ? '#6F4A33' : '#0F1524';
  const colCieloTop = esAmanecer ? '#4E7BB8' : esMadrugada ? '#131F3D' : '#0B1328';
  const colCieloBot = esAmanecer ? '#FFD18C' : esMadrugada ? '#394D78' : '#1B2D54';

  // -------- CAPA FONDO --------
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = agregarDefsBase(svgF, `${id}f`, pal);

  const gPared = svgEl('linearGradient', { id: `${id}-pared`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsF);
  svgEl('stop', { offset: '0%', 'stop-color': colParedTop }, gPared);
  svgEl('stop', { offset: '100%', 'stop-color': colParedBot }, gPared);

  const gPiso = svgEl('linearGradient', { id: `${id}-piso`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsF);
  svgEl('stop', { offset: '0%', 'stop-color': colPisoTop }, gPiso);
  svgEl('stop', { offset: '100%', 'stop-color': colPisoBot }, gPiso);

  const gCielo = svgEl('linearGradient', { id: `${id}-cielo`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsF);
  svgEl('stop', { offset: '0%', 'stop-color': colCieloTop }, gCielo);
  svgEl('stop', { offset: '100%', 'stop-color': colCieloBot }, gCielo);

  // Fondo pared + rayas suaves de papel tapiz
  svgEl('rect', { x: -40, y: -40, width: 800, height: 920, fill: `url(#${id}-pared)` }, svgF);
  const gRayas = svgEl('g', { opacity: esAmanecer ? 0.08 : 0.05 }, svgF);
  for (let x = -20; x < 760; x += 64) {
    svgEl('rect', { x, y: 0, width: 22, height: 870, fill: esAmanecer ? '#FFF6E8' : '#7AA2D6' }, gRayas);
  }

  // Zócalo y piso en perspectiva
  svgEl('rect', { x: -40, y: 810, width: 800, height: 34, fill: colZoclo }, svgF);
  svgEl('rect', { x: -40, y: 844, width: 800, height: 480, fill: `url(#${id}-piso)` }, svgF);
  const gTablas = svgEl('g', { opacity: 0.14 }, svgF);
  for (let i = 0; i < 9; i++) {
    const x1 = -10 + i * 95;
    svgEl('line', { x1, y1: 844, x2: x1 + (x1 - 360) * 0.45, y2: 1290, stroke: '#090D16', 'stroke-width': 2.5 }, gTablas);
  }

  // Ventana grande con clipPath real para nubes y sol en desplazamiento
  const vx = 420;
  const vy = 225;
  const vw = 232;
  const vh = 328;
  const idClip = `${id}-win-clip`;
  const clip = svgEl('clipPath', { id: idClip }, defsF);
  svgEl('rect', { x: vx, y: vy, width: vw, height: vh, rx: 4 }, clip);

  svgEl('rect', { x: vx - 12, y: vy - 12, width: vw + 24, height: vh + 24, rx: 10, fill: esAmanecer ? '#5B3E2E' : '#101829' }, svgF);
  svgEl('rect', { x: vx, y: vy, width: vw, height: vh, rx: 4, fill: `url(#${id}-cielo)` }, svgF);

  const gCieloAnim = svgEl('g', { 'clip-path': `url(#${idClip})` }, svgF);
  let astro = null;
  let nube1 = null;
  let nube2 = null;
  const estrellasNodos = [];

  if (esAmanecer) {
    astro = svgEl('g', { transform: `translate(${vx + 115}, ${vy + 258})` }, gCieloAnim);
    svgEl('circle', { cx: 0, cy: 0, r: 92, fill: '#FFD27D', opacity: 0.28 }, astro);
    svgEl('circle', { cx: 0, cy: 0, r: 56, fill: '#FFF0BA', opacity: 0.94 }, astro);
    nube1 = svgEl('g', { transform: `translate(${vx + 40}, ${vy + 135})` }, gCieloAnim);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 48, ry: 16, fill: '#FFF2DC', opacity: 0.62 }, nube1);
    svgEl('ellipse', { cx: 24, cy: -8, rx: 30, ry: 12, fill: '#FFF8EC', opacity: 0.56 }, nube1);
    nube2 = svgEl('g', { transform: `translate(${vx + 165}, ${vy + 188})` }, gCieloAnim);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 38, ry: 12, fill: '#FFE2B3', opacity: 0.5 }, nube2);
    // Pájaro lejano cruzando en amanecer
    svgEl('path', { d: `M ${vx + 56} ${vy + 82} Q ${vx + 64} ${vy + 74} ${vx + 72} ${vy + 82} Q ${vx + 80} ${vy + 74} ${vx + 88} ${vy + 82}`, fill: 'none', stroke: '#4A5D85', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gCieloAnim);
  } else {
    astro = svgEl('g', { transform: `translate(${vx + 158}, ${vy + 84})` }, gCieloAnim);
    svgEl('circle', { cx: 0, cy: 0, r: 52, fill: '#BFD9FF', opacity: 0.14 }, astro);
    svgEl('circle', { cx: 0, cy: 0, r: 30, fill: '#F7E7B8', opacity: 0.95 }, astro);
    svgEl('circle', { cx: 12, cy: -8, r: 26, fill: colCieloTop }, astro);

    const estrellas = [
      [vx + 36, vy + 48, 2.4], [vx + 86, vy + 36, 1.9], [vx + 112, vy + 98, 2.1],
      [vx + 52, vy + 128, 1.7], [vx + 190, vy + 135, 2.0], [vx + 72, vy + 186, 1.5],
      [vx + 145, vy + 198, 1.8], [vx + 28, vy + 168, 1.6],
    ];
    estrellas.forEach(([sx, sy, sr], idx) => {
      const e = svgEl('circle', { cx: sx, cy: sy, r: sr, fill: '#EDF4FF', opacity: 0.72 }, gCieloAnim);
      estrellasNodos.push({ el: e, fase: idx * 0.9 });
    });

    nube1 = svgEl('g', { transform: `translate(${vx + 35}, ${vy + 152})` }, gCieloAnim);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 52, ry: 14, fill: '#283B66', opacity: 0.55 }, nube1);
    nube2 = svgEl('g', { transform: `translate(${vx + 155}, ${vy + 205})` }, gCieloAnim);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 44, ry: 12, fill: '#1F3157', opacity: 0.5 }, nube2);

    // Silueta de ciudad con ventanas encendidas/apagadas
    svgEl('path', {
      d: `M ${vx} ${vy + vh} L ${vx} ${vy + 258} L ${vx + 48} ${vy + 258} L ${vx + 48} ${vy + 232} L ${vx + 98} ${vy + 232} L ${vx + 98} ${vy + 266} L ${vx + 165} ${vy + 266} L ${vx + 165} ${vy + 240} L ${vx + vw} ${vy + 240} L ${vx + vw} ${vy + vh} Z`,
      fill: '#0A1020',
      opacity: 0.82,
    }, gCieloAnim);
    // Ventanas ciudad lejana
    svgEl('rect', { x: vx + 62, y: vy + 244, width: 6, height: 8, fill: '#FFD27D', opacity: 0.65 }, gCieloAnim);
    svgEl('rect', { x: vx + 184, y: vy + 256, width: 6, height: 8, fill: '#9CD2FF', opacity: 0.55 }, gCieloAnim);
  }

  // Marco interior de la ventana
  svgEl('rect', { x: vx + vw / 2 - 4, y: vy, width: 8, height: vh, fill: esAmanecer ? '#5B3E2E' : '#101829' }, svgF);
  svgEl('rect', { x: vx, y: vy + vh * 0.56, width: vw, height: 8, fill: esAmanecer ? '#5B3E2E' : '#101829' }, svgF);
  svgEl('rect', { x: vx - 18, y: vy + vh + 8, width: vw + 36, height: 14, rx: 4, fill: esAmanecer ? '#7C5A44' : '#1D2B46' }, svgF);

  // Haz de luz diagonal animado desde la ventana
  const hazGrad = crearGradienteLuzRadial(svgF, `${id}-haz`, esAmanecer ? '#FFE4A0' : '#8FC4FF', { opacidadCentro: esAmanecer ? 0.28 : 0.16 });
  const hazPoly = svgEl('polygon', {
    points: `${vx},${vy + vh} ${vx + vw},${vy + vh} ${vx + 70},1080 ${vx - 260},1080`,
    fill: hazGrad,
    opacity: esAmanecer ? 0.85 : 0.62,
  }, svgF);

  // Cortinas con ondulado real de brisa
  const colCort = esAmanecer ? '#D8A373' : '#21314F';
  const gCortIzq = svgEl('g', {}, svgF);
  const gCortDer = svgEl('g', {}, svgF);
  svgEl('path', {
    d: `M ${vx - 26} ${vy - 18} L ${vx + 22} ${vy - 18} Q ${vx + 36} ${vy + 180} ${vx + 10} ${vy + vh + 48} L ${vx - 30} ${vy + vh + 48} Q ${vx - 18} ${vy + 180} ${vx - 26} ${vy - 18} Z`,
    fill: colCort, stroke: esAmanecer ? '#593E2F' : '#0E1525', 'stroke-width': 3,
  }, gCortIzq);
  svgEl('path', {
    d: `M ${vx + vw - 22} ${vy - 18} L ${vx + vw + 26} ${vy - 18} Q ${vx + vw + 30} ${vy + 180} ${vx + vw + 24} ${vy + vh + 48} L ${vx + vw - 12} ${vy + vh + 48} Q ${vx + vw - 36} ${vy + 180} ${vx + vw - 22} ${vy - 18} Z`,
    fill: colCort, stroke: esAmanecer ? '#593E2F' : '#0E1525', 'stroke-width': 3,
  }, gCortDer);
  svgEl('rect', { x: vx - 40, y: vy - 26, width: vw + 80, height: 10, rx: 5, fill: esAmanecer ? '#4D3324' : '#0E1524' }, svgF);

  // Cuadro decorativo en la pared izquierda
  const cx = 86;
  const cy = 300;
  svgEl('rect', { x: cx, y: cy, width: 146, height: 112, rx: 6, fill: esAmanecer ? '#5A3F2D' : '#101829' }, svgF);
  svgEl('rect', { x: cx + 9, y: cy + 9, width: 128, height: 94, fill: esAmanecer ? '#4E7A74' : '#1C304E' }, svgF);
  svgEl('path', {
    d: `M ${cx + 9} ${cy + 78} L ${cx + 52} ${cy + 44} L ${cx + 86} ${cy + 70} L ${cx + 114} ${cy + 48} L ${cx + 137} ${cy + 68} L ${cx + 137} ${cy + 103} L ${cx + 9} ${cy + 103} Z`,
    fill: esAmanecer ? '#E6B27E' : '#2C466D',
  }, svgF);
  svgEl('circle', { cx: cx + 98, cy: cy + 32, r: 10, fill: esAmanecer ? '#FFF0C2' : '#7E9FD1', opacity: 0.78 }, svgF);

  // Reloj de pared secundario decorativo en pared central (pequeño detalle vivo con segundero real)
  const gParedRel = svgEl('g', { transform: 'translate(318, 355)' }, svgF);
  svgEl('circle', { cx: 0, cy: 0, r: 30, fill: esAmanecer ? '#FFF5E6' : '#1A263D', stroke: esAmanecer ? '#6B4E3B' : '#3C537A', 'stroke-width': 4 }, gParedRel);
  svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -15, stroke: esAmanecer ? '#3A2820' : '#9EC5FF', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gParedRel);
  const segundero = svgEl('line', { x1: 0, y1: 0, x2: 14, y2: -12, stroke: esAmanecer ? '#1B9E62' : '#FF8C5A', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gParedRel);
  svgEl('circle', { cx: 0, cy: 0, r: 3, fill: '#F2A93B' }, gParedRel);

  // Partículas de polvo con trayectoria continua en el haz de luz
  const gPolvo = svgEl('g', {}, svgF);
  const nodosPolvo = [];
  for (let i = 0; i < 14; i++) {
    const px = 140 + ((i * 67) % 490);
    const py = 240 + ((i * 97) % 560);
    const r = 1.6 + (i % 3) * 1.1;
    const c = svgEl('circle', { cx: px, cy: py, r, fill: esAmanecer ? '#FFF5D1' : '#B7D5FF', opacity: 0.25 }, gPolvo);
    nodosPolvo.push({ el: c, bx: px, by: py, velX: 8 + (i % 4) * 4, velY: 12 + (i % 3) * 5, fase: i * 1.13 });
  }

  // -------- CAPA MEDIO (buró, lámpara, despertador con giro real, planta viva, alfombra, escritorio) --------
  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  agregarDefsBase(svgM, `${id}m`, pal);

  svgEl('ellipse', {
    cx: 350, cy: 905, rx: 280, ry: 44,
    fill: esAmanecer ? '#8A5440' : '#1E2D49',
    stroke: esAmanecer ? '#593326' : '#0F182A',
    'stroke-width': 3, opacity: 0.9,
  }, svgM);

  // Planta de maceta viva cerca de la ventana
  const gPlanta = svgEl('g', { transform: 'translate(612, 745)' }, svgM);
  svgEl('path', { d: 'M -24 20 L 24 20 L 18 76 L -18 76 Z', fill: esAmanecer ? '#C26D4A' : '#4C3340', stroke: '#101521', 'stroke-width': 3.5 }, gPlanta);
  const hojas = svgEl('g', {}, gPlanta);
  svgEl('path', { d: 'M 0 22 Q -36 -24 -12 -64 Q 8 -28 0 22 Z', fill: esAmanecer ? '#2F8F64' : '#245B59', stroke: '#101521', 'stroke-width': 3 }, hojas);
  svgEl('path', { d: 'M 0 22 Q 42 -16 28 -58 Q 4 -24 0 22 Z', fill: esAmanecer ? '#3EA676' : '#2E6E6B', stroke: '#101521', 'stroke-width': 3 }, hojas);
  svgEl('path', { d: 'M 0 22 Q -6 -48 6 -82 Q 20 -44 0 22 Z', fill: esAmanecer ? '#4DBD88' : '#357D78', stroke: '#101521', 'stroke-width': 3 }, hojas);

  // Buró / mesa de noche
  const bx = 56;
  const by = 678;
  const gradMadera = crearGradienteCel(svgM, `${id}-madera`, esAmanecer ? '#8D5B3E' : '#2C2634', {
    tinteSombra: pal.sombraTinte, tinteLuz: pal.luzClave,
  });
  svgEl('rect', { x: bx, y: by, width: 146, height: 158, rx: 8, fill: gradMadera, stroke: '#101521', 'stroke-width': 4 }, svgM);
  svgEl('rect', { x: bx - 8, y: by - 12, width: 162, height: 20, rx: 5, fill: esAmanecer ? '#AD7450' : '#3C3348', stroke: '#101521', 'stroke-width': 4 }, svgM);
  svgEl('rect', { x: bx + 16, y: by + 28, width: 114, height: 42, rx: 4, fill: esAmanecer ? '#754930' : '#231D2B', stroke: '#101521', 'stroke-width': 3 }, svgM);
  svgEl('circle', { cx: bx + 73, cy: by + 49, r: 6, fill: '#E8C57B' }, svgM);
  svgEl('rect', { x: bx + 16, y: by + 84, width: 114, height: 48, rx: 4, fill: esAmanecer ? '#754930' : '#231D2B', stroke: '#101521', 'stroke-width': 3 }, svgM);
  svgEl('circle', { cx: bx + 73, cy: by + 108, r: 6, fill: '#E8C57B' }, svgM);

  // Lámpara de noche sobre el buró
  const gLamp = svgEl('g', {}, svgM);
  const conoLamp = svgEl('polygon', {
    points: `${bx + 26},${by - 78} ${bx + 94},${by - 78} ${bx + 195},${by + 160} ${bx - 65},${by + 160}`,
    fill: '#FFD57E', opacity: lamparaEncendida ? 0.24 : 0,
  }, gLamp);
  svgEl('rect', { x: bx + 53, y: by - 78, width: 14, height: 66, fill: '#C29D63', stroke: '#101521', 'stroke-width': 3 }, gLamp);
  svgEl('ellipse', { cx: bx + 60, cy: by - 12, rx: 28, ry: 8, fill: '#9A7844', stroke: '#101521', 'stroke-width': 3 }, gLamp);
  svgEl('path', {
    d: `M ${bx + 22} ${by - 74} L ${bx + 98} ${by - 74} L ${bx + 84} ${by - 128} L ${bx + 36} ${by - 128} Z`,
    fill: lamparaEncendida ? '#FFE4A3' : (esAmanecer ? '#E6D6BC' : '#4E5B74'),
    stroke: '#101521', 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, gLamp);

  // Despertador digital sobre el buró (bisel ancho + animación real de giro 3D `flipGiro`)
  const gReloj = crearGrupoPapel(svgM, `${id}-reloj-buro`, { x: bx + 114, y: by - 36 });
  const glowReloj = svgEl('circle', { cx: 0, cy: 0, r: 62, fill: relojColor, opacity: relojGirado ? 0 : 0.16 }, gReloj);
  const cuerpoReloj = svgEl('g', {}, gReloj);
  svgEl('rect', { x: -56, y: -27, width: 112, height: 50, rx: 11, fill: '#121824', stroke: '#0A0E17', 'stroke-width': 3.5 }, cuerpoReloj);
  const txtReloj = svgEl('text', {
    x: 0, y: 7, 'text-anchor': 'middle',
    fill: relojGirado ? '#6E7D96' : relojColor,
    'font-family': 'Outfit, "Space Grotesk", sans-serif',
    'font-weight': '800', 'font-size': relojGirado ? '16' : '22', 'letter-spacing': '0.8',
  }, cuerpoReloj);
  txtReloj.textContent = relojGirado ? '•••' : relojTexto;

  // Smartphone opcional en el buró
  let glowCelBuro = null;
  if (conCelularBuro) {
    const gCB = svgEl('g', { transform: `translate(${bx + 18}, ${by - 16})` }, svgM);
    svgEl('rect', { x: -16, y: -6, width: 32, height: 10, rx: 3, fill: '#1A2233', stroke: '#0B101B', 'stroke-width': 2.5 }, gCB);
    glowCelBuro = svgEl('rect', { x: -14, y: -8, width: 28, height: 4, rx: 2, fill: '#72DDF7', opacity: celularEncendido ? 0.95 : 0.0 }, gCB);
  }

  // Escritorio lejano a la derecha (Beat 11 — el teléfono puede animarse aterrizando aquí!)
  let celLejos = null;
  if (conEscritorioLejos) {
    const ex = 540;
    const ey = 668;
    svgEl('rect', { x: ex, y: ey, width: 152, height: 18, rx: 5, fill: esAmanecer ? '#9D6744' : '#323A52', stroke: '#101521', 'stroke-width': 3.5 }, svgM);
    svgEl('rect', { x: ex + 12, y: ey + 18, width: 14, height: 158, fill: esAmanecer ? '#6D452B' : '#20263A', stroke: '#101521', 'stroke-width': 3 }, svgM);
    svgEl('rect', { x: ex + 126, y: ey + 18, width: 14, height: 158, fill: esAmanecer ? '#6D452B' : '#20263A', stroke: '#101521', 'stroke-width': 3 }, svgM);
    celLejos = svgEl('g', { transform: `translate(${ex + 76}, ${ey - 22})` }, svgM);
    svgEl('rect', { x: -24, y: -38, width: 48, height: 74, rx: 9, fill: '#1D273A', stroke: '#0A0F1A', 'stroke-width': 3.5 }, celLejos);
    svgEl('rect', { x: -17, y: -30, width: 34, height: 54, rx: 5, fill: '#0E2440' }, celLejos);
    svgEl('circle', { cx: 0, cy: 30, r: 3, fill: '#72DDF7', opacity: 0.7 }, celLejos);
    svgEl('line', { x1: -10, y1: -8, x2: 10, y2: -8, stroke: '#4ADE80', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, celLejos);
  }

  // -------- CAPA HÉROE (cama habitable opcional) --------
  const svgH = asegurarSVG(capas.heroe, `${id}-h`);
  agregarDefsBase(svgH, `${id}h`, pal);

  let camaCtrl = null;
  if (conCama) {
    camaCtrl = crearCamaHabitableSVG(svgH, {
      id: `${id}-cama`, x: 410, y: 742, escala: 1.0, paleta: pal, esAmanecer, conPersonaje: conPersonajeCama,
    });
  }

  // -------- CAPA FRENTE --------
  const svgFr = asegurarSVG(capas.frente, `${id}-fr`);
  if (conSiluetaMarco) {
    svgEl('path', {
      d: 'M -30 -30 L 42 -30 L 22 1310 L -30 1310 Z',
      fill: esAmanecer ? '#3A2820' : '#080C17', opacity: 0.42,
    }, svgFr);
  }

  const luzAzulOverlay = svgEl('rect', {
    x: -40, y: -40, width: 800, height: 1360,
    fill: '#38BDF8', opacity: 0, style: 'pointer-events:none; mix-blend-mode:screen;',
  }, svgFr);

  return {
    paleta: pal,
    cama: camaCtrl,
    celLejos,
    actualizar(t, opts = {}) {
      // Nubes y sol con desplazamiento continuo real (no rebobina)
      if (nube1) nube1.setAttribute('transform', `translate(${(vx + 22 + t * 7).toFixed(1)}, ${vy + 148})`);
      if (nube2) nube2.setAttribute('transform', `translate(${(vx + 178 - t * 5).toFixed(1)}, ${vy + 198})`);
      if (astro && esAmanecer) {
        const subida = lim(opts.subidaSol ?? lim(t / 5.0));
        astro.setAttribute('transform', `translate(${vx + 115}, ${(vy + 266 - subida * 78).toFixed(1)})`);
      } else if (astro) {
        astro.setAttribute('transform', `translate(${(vx + 158 - t * 1.4).toFixed(1)}, ${(vy + 84 + t * 1.1).toFixed(1)})`);
      }
      for (const e of estrellasNodos) {
        e.el.setAttribute('opacity', (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + e.fase))).toFixed(2));
      }
      // Cortinas ondeando con desfase suave + hojas de planta
      const swI = Math.sin(t * 1.1) * 5;
      const swD = Math.sin(t * 1.1 + 0.9) * 5;
      gCortIzq.setAttribute('transform', `translate(${swI.toFixed(1)}, 0) skewX(${(swI * 0.25).toFixed(2)})`);
      gCortDer.setAttribute('transform', `translate(${swD.toFixed(1)}, 0) skewX(${(swD * 0.25).toFixed(2)})`);
      hojas.setAttribute('transform', `rotate(${(Math.sin(t * 1.3) * 3.5).toFixed(2)} 0 22)`);
      // Segundero avanzando continuamente en reloj de pared
      segundero.setAttribute('transform', `rotate(${(t * 28).toFixed(1)})`);
      // Haz de luz respirando suavemente con el viento/cortinas
      hazPoly.setAttribute('opacity', ((esAmanecer ? 0.72 : 0.48) + 0.14 * Math.sin(t * 1.2)).toFixed(2));

      // Polvo moviéndose en trayectoria diagonal continua
      for (const p of nodosPolvo) {
        const dx = ((t * p.velX + p.fase * 24) % 480) - 240;
        const dy = ((t * -p.velY + p.fase * 30) % 420) + 210;
        p.el.setAttribute('cx', (360 + dx * 0.95).toFixed(1));
        p.el.setAttribute('cy', (240 + dy * 1.1).toFixed(1));
        p.el.setAttribute('opacity', (0.12 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.7 + p.fase))).toFixed(2));
      }

      if (opts.relojTexto !== undefined && !opts.relojGirado) {
        txtReloj.textContent = opts.relojTexto;
      }
      if (opts.relojColor) {
        txtReloj.setAttribute('fill', opts.relojColor);
        glowReloj.setAttribute('fill', opts.relojColor);
      }
      if (opts.flipReloj !== undefined) {
        // Giro físico real del reloj en eje Y (scaleX 1 -> 0 -> -1 -> 1)
        const q = lim(opts.flipReloj);
        const sx = Math.abs(Math.cos(q * Math.PI));
        cuerpoReloj.setAttribute('transform', `scale(${Math.max(0.08, sx).toFixed(3)}, 1)`);
        const esDorso = q >= 0.5;
        txtReloj.textContent = esDorso ? '•••' : (opts.relojTexto ?? relojTexto);
        txtReloj.setAttribute('fill', esDorso ? '#6E7D96' : (opts.relojColor ?? relojColor));
        txtReloj.setAttribute('font-size', esDorso ? '16' : '22');
        glowReloj.setAttribute('opacity', esDorso ? '0' : (0.18 * (1 - q * 2)).toFixed(2));
      } else if (opts.relojGirado !== undefined) {
        txtReloj.textContent = opts.relojGirado ? '•••' : (opts.relojTexto ?? relojTexto);
        txtReloj.setAttribute('fill', opts.relojGirado ? '#6E7D96' : (opts.relojColor ?? relojColor));
        txtReloj.setAttribute('font-size', opts.relojGirado ? '16' : '22');
        glowReloj.setAttribute('opacity', opts.relojGirado ? '0' : '0.16');
      }
      if (opts.lampara !== undefined) {
        conoLamp.setAttribute('opacity', (lim(opts.lampara) * 0.28).toFixed(3));
      }
      if (glowCelBuro && opts.celularEncendido !== undefined) {
        glowCelBuro.setAttribute('opacity', lim(opts.celularEncendido).toFixed(2));
      }
      if (opts.luzAzul !== undefined) {
        luzAzulOverlay.setAttribute('opacity', (lim(opts.luzAzul) * 0.18).toFixed(3));
      }
      if (celLejos && opts.celLejosPos) {
        const { x: cxL, y: cyL, rot = 0, op = 1 } = opts.celLejosPos;
        celLejos.setAttribute('transform', `translate(${cxL.toFixed(1)}, ${cyL.toFixed(1)}) rotate(${rot.toFixed(1)})`);
        celLejos.setAttribute('opacity', lim(op).toFixed(2));
      }
    },
  };
}

/**
 * Cama cel-shaded habitable con actuación real: mirada, cejas expresivas, brazo extensible,
 * giro de cabeza y letras `z` subiendo continuamente sin reiniciar abruptamente.
 */
export function crearCamaHabitableSVG(
  padreSvg,
  { id = 'cama', x = 410, y = 742, escala = 1, paleta = null, esAmanecer = false, conPersonaje = true } = {}
) {
  const pal = paleta || obtenerPaletaEmocion(esAmanecer ? 'alivio_solucion' : 'nocturno_cine');
  const g = crearGrupoPapel(padreSvg, id, { x, y, escala });
  agregarDefsBase(padreSvg, id, pal);

  const gradCab = crearGradienteCel(padreSvg, `${id}-cab`, esAmanecer ? '#8A5638' : '#352736', { tinteSombra: pal.sombraTinte, tinteLuz: pal.luzClave });
  const gradCol = crearGradienteCel(padreSvg, `${id}-col`, esAmanecer ? '#EFE7DC' : '#CBD5E1', { tinteSombra: pal.sombraTinte, tinteLuz: '#FFFFFF' });
  const gradEdredon = crearGradienteCel(padreSvg, `${id}-edr`, esAmanecer ? '#2C8C68' : '#2E568A', { tinteSombra: pal.sombraTinte, tinteLuz: esAmanecer ? '#A5F0CE' : '#7AB3F0' });

  svgEl('ellipse', { cx: 0, cy: 108, rx: 226, ry: 22, fill: '#080C16', opacity: 0.44 }, g);
  svgEl('rect', { x: -194, y: 66, width: 18, height: 42, rx: 4, fill: gradCab, stroke: '#101521', 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: 176, y: 66, width: 18, height: 42, rx: 4, fill: gradCab, stroke: '#101521', 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: -206, y: -110, width: 34, height: 184, rx: 12, fill: gradCab, stroke: '#101521', 'stroke-width': 4.5 }, g);
  svgEl('rect', { x: -178, y: 12, width: 378, height: 68, rx: 12, fill: gradCol, stroke: '#101521', 'stroke-width': 4.5 }, g);
  svgEl('rect', { x: -182, y: 60, width: 386, height: 26, rx: 6, fill: gradCab, stroke: '#101521', 'stroke-width': 4 }, g);
  svgEl('rect', { x: -168, y: -36, width: 112, height: 56, rx: 26, fill: '#E8EEF5', stroke: '#101521', 'stroke-width': 4 }, g);
  svgEl('path', { d: 'M -148 -18 Q -112 -28 -78 -14', fill: 'none', stroke: '#B8C4D4', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);

  let parpado = null;
  let pupila = null;
  let boca = null;
  let ceja = null;
  let cabeza = null;
  let brazo = null;
  let zNodos = [];

  if (conPersonaje) {
    cabeza = svgEl('g', { transform: 'translate(-112, -32)' }, g);
    svgEl('path', { d: 'M 22 18 Q 52 10 64 36 L 14 44 Z', fill: PROTA_CONFIG.camisa, stroke: '#101521', 'stroke-width': 3.5 }, cabeza);
    svgEl('circle', { cx: 0, cy: 0, r: 35, fill: PROTA_CONFIG.piel, stroke: '#101521', 'stroke-width': 4 }, cabeza);
    svgEl('path', { d: 'M -24 -24 A 34 34 0 0 1 24 -22', fill: 'none', stroke: esAmanecer ? '#FFE4A3' : '#8FC4FF', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.7 }, cabeza);
    svgEl('path', { d: 'M -35 -4 Q -36 -38 0 -38 Q 34 -38 35 -10 Q 12 -20 -18 -14 Q -28 -10 -35 -4 Z', fill: PROTA_CONFIG.pelo, stroke: '#101521', 'stroke-width': 3 }, cabeza);
    svgEl('circle', { cx: -28, cy: 4, r: 8, fill: '#E3AC84', stroke: '#101521', 'stroke-width': 2.5 }, cabeza);
    svgEl('ellipse', { cx: 12, cy: -3, rx: 10, ry: 9, fill: '#FFFFFF', stroke: '#101521', 'stroke-width': 2.6 }, cabeza);
    pupila = svgEl('circle', { cx: 12, cy: -6, r: 4.2, fill: '#141B26' }, cabeza);
    parpado = svgEl('path', { d: 'M 2 -3 Q 12 7 22 -3 L 22 -14 L 2 -14 Z', fill: PROTA_CONFIG.piel, stroke: '#101521', 'stroke-width': 2, opacity: 0 }, cabeza);
    ceja = svgEl('path', { d: 'M 2 -16 Q 12 -20 22 -15', fill: 'none', stroke: PROTA_CONFIG.pelo, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, cabeza);
    boca = svgEl('path', { d: 'M 4 17 Q 14 14 22 18', fill: 'none', stroke: '#141B26', 'stroke-width': 3, 'stroke-linecap': 'round' }, cabeza);

    // 3 letras Z flotando escalonadas suavemente hacia arriba
    const zPos = [[-110, -90, 26], [-86, -126, 30], [-128, -162, 34]];
    zNodos = zPos.map(([zx, zy, fs], i) => {
      const tEl = svgEl('text', {
        x: zx, y: zy, 'text-anchor': 'middle',
        fill: esAmanecer ? '#1B9E62' : '#B7D5FF',
        'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': String(fs), opacity: 0,
      }, g);
      tEl.textContent = i % 2 === 0 ? 'z' : 'Z';
      return { el: tEl, bx: zx, by: zy, fase: i * 1.1 };
    });
  }

  // Edredón con pliegues y volumen cel-shading
  const gEdr = svgEl('g', {}, g);
  svgEl('path', {
    d: 'M -74 -26 Q 40 -42 198 -22 Q 210 10 206 58 L -76 58 Q -88 14 -74 -26 Z',
    fill: gradEdredon, stroke: '#101521', 'stroke-width': 4.5,
  }, gEdr);
  svgEl('path', {
    d: 'M -78 -24 Q -52 -24 -42 56 L -76 56 Q -88 12 -78 -24 Z',
    fill: '#DCE7F3', stroke: '#101521', 'stroke-width': 3.5,
  }, gEdr);
  svgEl('path', {
    d: 'M -52 -22 Q 52 -32 182 -16',
    fill: 'none', stroke: esAmanecer ? '#FFF0C2' : '#8FC4FF', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.65,
  }, gEdr);

  // Brazo articulado saliendo de la sábana por debajo de la barbilla (nunca tapa ojos ni rostro)
  if (conPersonaje) {
    brazo = svgEl('g', { transform: 'translate(-66, 26)', opacity: 0 }, g);
    svgEl('path', { d: 'M 0 0 L -88 -8', stroke: PROTA_CONFIG.camisa, 'stroke-width': 18, 'stroke-linecap': 'round' }, brazo);
    svgEl('path', { d: 'M 0 0 L -88 -8', stroke: '#101521', 'stroke-width': 24, 'stroke-linecap': 'round', opacity: 0.18 }, brazo);
    svgEl('circle', { cx: -92, cy: -9, r: 11, fill: PROTA_CONFIG.piel, stroke: '#101521', 'stroke-width': 3 }, brazo);
  }

  const luzCara = svgEl('circle', { cx: -102, cy: -30, r: 62, fill: '#64DFDF', opacity: 0, style: 'mix-blend-mode:screen;' }, g);

  return {
    grupo: g,
    actualizar({
      px = x, py = y, esc = escala, despierto = 1, inquietud = 0,
      luzAzul = 0, dormirZ = 0, sonreir = 0, levantarCabeza = 0,
      alcanceBrazo = 0, mirarX = 0, mirarY = -3, t = 0,
    } = {}) {
      const resp = Math.sin(t * 1.9) * 3.2;
      g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${esc.toFixed(3)})`);
      gEdr.setAttribute('transform', `translate(0, ${resp.toFixed(2)}) scale(1, ${(1 + resp * 0.012).toFixed(3)})`);
      if (conPersonaje) {
        const cabY = -32 - levantarCabeza * 22;
        const cabRot = levantarCabeza * 14 - inquietud * 4 * Math.sin(t * 2.2);
        cabeza.setAttribute('transform', `translate(-112, ${cabY.toFixed(1)}) rotate(${cabRot.toFixed(1)})`);
        parpado.setAttribute('opacity', lim(1 - despierto).toFixed(2));
        pupila.setAttribute('cx', (12 + mirarX * 4).toFixed(1));
        pupila.setAttribute('cy', (mirarY - despierto * 2).toFixed(1));
        ceja.setAttribute('d', inquietud > 0.3 ? 'M 2 -13 Q 12 -22 22 -18' : sonreir > 0.3 ? 'M 2 -17 Q 12 -21 22 -17' : 'M 2 -16 Q 12 -18 22 -16');
        if (sonreir > 0.2) {
          boca.setAttribute('d', `M 4 14 Q 13 ${(18 + sonreir * 8).toFixed(1)} 23 14`);
        } else if (inquietud > 0.2) {
          boca.setAttribute('d', `M 5 20 Q 13 ${(16 - inquietud * 4).toFixed(1)} 22 20`);
        } else {
          boca.setAttribute('d', 'M 5 17 L 21 17');
        }
        luzCara.setAttribute('opacity', (lim(luzAzul) * 0.48).toFixed(2));
        if (brazo) {
          const ab = lim(alcanceBrazo);
          brazo.setAttribute('opacity', lim(ab * 3).toFixed(2));
          brazo.setAttribute('transform', `translate(-66, 26) rotate(${mezcla(-22, 6, ab).toFixed(1)}) scale(${mezcla(0.45, 1.08, ab).toFixed(2)})`);
        }
        zNodos.forEach((z, idx) => {
          if (dormirZ <= 0.05) {
            z.el.setAttribute('opacity', '0');
            return;
          }
          const drift = (t * 0.65 + idx * 0.33) % 1;
          z.el.setAttribute('opacity', (dormirZ * Math.sin(drift * Math.PI) * 0.95).toFixed(2));
          z.el.setAttribute('x', (z.bx + Math.sin(t * 1.4 + z.fase) * 8).toFixed(1));
          z.el.setAttribute('y', (z.by - drift * 46).toFixed(1));
        });
      }
    },
  };
}

/**
 * Cocina / comedor nocturno con lámpara colgante oscilando, estrellas parpadeando y reloj de pared real.
 */
export function crearCocinaNocturna(
  capas,
  { emocion = 'cotidiano_calido', paleta = null, id = 'coc', conReloj = true } = {}
) {
  const pal = resolverPaleta(emocion, paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = agregarDefsBase(svgF, `${id}f`, pal);

  const gP = svgEl('linearGradient', { id: `${id}-wall`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsF);
  svgEl('stop', { offset: '0%', 'stop-color': '#2D2433' }, gP);
  svgEl('stop', { offset: '100%', 'stop-color': '#493338' }, gP);
  svgEl('rect', { x: -40, y: -40, width: 800, height: 1360, fill: `url(#${id}-wall)` }, svgF);

  svgEl('rect', { x: 40, y: 210, width: 290, height: 170, rx: 10, fill: '#3A282D', stroke: '#120D14', 'stroke-width': 4 }, svgF);
  svgEl('line', { x1: 185, y1: 210, x2: 185, y2: 380, stroke: '#120D14', 'stroke-width': 4 }, svgF);
  svgEl('circle', { cx: 168, cy: 332, r: 6, fill: '#F2C16B' }, svgF);
  svgEl('circle', { cx: 202, cy: 332, r: 6, fill: '#F2C16B' }, svgF);

  // Ventana nocturna derecha con estrellas vivas
  svgEl('rect', { x: 448, y: 214, width: 216, height: 220, rx: 8, fill: '#15233D', stroke: '#120D14', 'stroke-width': 8 }, svgF);
  svgEl('circle', { cx: 590, cy: 274, r: 24, fill: '#F6E4B0', opacity: 0.9 }, svgF);
  svgEl('circle', { cx: 600, cy: 266, r: 21, fill: '#15233D' }, svgF);
  const estC = [];
  [[482, 260], [520, 310], [625, 360], [492, 378]].forEach(([sx, sy], i) => {
    estC.push({ el: svgEl('circle', { cx: sx, cy: sy, r: 2.2, fill: '#FFF7E0' }, svgF), fase: i * 1.1 });
  });
  svgEl('line', { x1: 556, y1: 214, x2: 556, y2: 434, stroke: '#120D14', 'stroke-width': 6 }, svgF);

  // Lámpara colgante con balanceo suave de péndulo
  const gLampCol = svgEl('g', { transform: 'translate(360, -20)' }, svgF);
  svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 195, stroke: '#120D14', 'stroke-width': 5 }, gLampCol);
  svgEl('polygon', { points: '-65,232 65,232 280,1000 -280,1000', fill: '#FFE2A3', opacity: 0.14 }, gLampCol);
  svgEl('path', { d: 'M -75 232 Q 0 162 75 232 Z', fill: '#D98A4E', stroke: '#120D14', 'stroke-width': 4 }, gLampCol);

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  agregarDefsBase(svgM, `${id}m`, pal);
  const gMesa = crearGradienteCel(svgM, `${id}-mesa`, '#8D5B3E', { tinteSombra: '#2B1716', tinteLuz: '#FFE2B3' });
  svgEl('rect', { x: -20, y: 742, width: 760, height: 42, rx: 8, fill: gMesa, stroke: '#120D14', 'stroke-width': 4.5 }, svgM);
  svgEl('rect', { x: -20, y: 784, width: 760, height: 500, fill: '#3B231D', stroke: '#120D14', 'stroke-width': 4 }, svgM);

  let agujaHora = null;
  let agujaMin = null;
  if (conReloj) {
    const gR = crearGrupoPapel(svgF, `${id}-rel`, { x: 185, y: 472 });
    svgEl('circle', { cx: 0, cy: 0, r: 58, fill: '#F7EFE2', stroke: '#18141E', 'stroke-width': 6 }, gR);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      svgEl('line', {
        x1: Math.sin(a) * 42, y1: -Math.cos(a) * 42,
        x2: Math.sin(a) * 50, y2: -Math.cos(a) * 50,
        stroke: '#2B2530', 'stroke-width': i % 3 === 0 ? 4 : 2,
      }, gR);
    }
    agujaHora = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -32, stroke: '#D94E41', 'stroke-width': 5, 'stroke-linecap': 'round' }, gR);
    agujaMin = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -40, stroke: '#18141E', 'stroke-width': 4, 'stroke-linecap': 'round' }, gR);
    svgEl('circle', { cx: 0, cy: 0, r: 5, fill: '#18141E' }, gR);
  }

  return {
    paleta: pal,
    fijarHoraReloj(horaDeg, t = 0) {
      if (agujaHora) agujaHora.setAttribute('transform', `rotate(${horaDeg.toFixed(1)})`);
      if (agujaMin) agujaMin.setAttribute('transform', `rotate(${(horaDeg * 3.2).toFixed(1)})`);
      gLampCol.setAttribute('transform', `translate(360, -20) rotate(${(Math.sin(t * 0.9) * 1.4).toFixed(2)})`);
      for (const e of estC) e.el.setAttribute('opacity', (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + e.fase))).toFixed(2));
    },
  };
}

/**
 * Rincón de lectura nocturna acogedor con lámpara ámbar, motas de polvo y taza de té humeante.
 */
export function crearRinconLectura(capas, { emocion = 'cotidiano_calido', paleta = null, id = 'lec' } = {}) {
  const pal = resolverPaleta(emocion, paleta);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  const defsF = agregarDefsBase(svgF, `${id}f`, pal);

  const gW = svgEl('linearGradient', { id: `${id}-w`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsF);
  svgEl('stop', { offset: '0%', 'stop-color': '#2B2435' }, gW);
  svgEl('stop', { offset: '100%', 'stop-color': '#42303B' }, gW);
  svgEl('rect', { x: -40, y: -40, width: 800, height: 920, fill: `url(#${id}-w)` }, svgF);
  svgEl('rect', { x: -40, y: 840, width: 800, height: 480, fill: '#2B1F24' }, svgF);

  svgEl('rect', { x: 430, y: 240, width: 230, height: 470, rx: 8, fill: '#3A2A32', stroke: '#151018', 'stroke-width': 4 }, svgF);
  const coloresLib = ['#C86D51', '#4E7A8C', '#7A9A6E', '#D9A441', '#6E5A8A'];
  for (let row = 0; row < 4; row++) {
    const ry = 335 + row * 102;
    svgEl('rect', { x: 440, y: ry, width: 210, height: 10, fill: '#261A20' }, svgF);
    for (let k = 0; k < 6; k++) {
      const bw = 24 + ((row + k) % 2) * 6;
      const bh = 58 + ((row * 3 + k) % 3) * 8;
      svgEl('rect', { x: 452 + k * 31, y: ry - bh, width: bw, height: bh, rx: 2, fill: coloresLib[(row + k) % coloresLib.length], opacity: 0.72 }, svgF);
    }
  }

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  agregarDefsBase(svgM, `${id}m`, pal);
  const conoLuz = svgEl('polygon', { points: '122,366 232,366 470,960 -10,960', fill: '#FFD57E', opacity: 0.22 }, svgM);
  svgEl('rect', { x: 171, y: 366, width: 12, height: 494, fill: '#B8955A', stroke: '#14101A', 'stroke-width': 3 }, svgM);
  svgEl('ellipse', { cx: 177, cy: 862, rx: 52, ry: 12, fill: '#8C6E3E', stroke: '#14101A', 'stroke-width': 3 }, svgM);
  svgEl('path', { d: 'M 108 368 L 246 368 L 222 276 L 132 276 Z', fill: '#FFE4A3', stroke: '#14101A', 'stroke-width': 4 }, svgM);

  // Motas cálidas en el cono de luz
  const motas = [];
  for (let i = 0; i < 8; i++) {
    motas.push({
      el: svgEl('circle', { cx: 140 + (i * 23) % 160, cy: 400 + (i * 65) % 420, r: 2.2, fill: '#FFF4C8', opacity: 0.4 }, svgM),
      bx: 140 + (i * 23) % 160, fase: i * 0.85,
    });
  }

  // Mesita lateral con taza de té humeante
  svgEl('rect', { x: 542, y: 742, width: 112, height: 14, rx: 4, fill: '#7D5138', stroke: '#14101A', 'stroke-width': 3 }, svgM);
  svgEl('rect', { x: 556, y: 756, width: 10, height: 106, fill: '#5B3A2A' }, svgM);
  svgEl('rect', { x: 630, y: 756, width: 10, height: 106, fill: '#5B3A2A' }, svgM);
  svgEl('rect', { x: 576, y: 706, width: 42, height: 36, rx: 6, fill: '#EFE6D8', stroke: '#14101A', 'stroke-width': 3 }, svgM);
  svgEl('path', { d: 'M 618 714 Q 634 724 618 734', fill: 'none', stroke: '#EFE6D8', 'stroke-width': 5 }, svgM);
  const vapores = [0, 1].map((k) => svgEl('path', {
    d: 'M 0 0 Q -8 -16 0 -32 Q 8 -48 0 -64', fill: 'none', stroke: '#FFF2DC', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.5,
  }, svgM));

  // Sillón orejero cel-shaded
  const gradS = crearGradienteCel(svgM, `${id}-sillon`, '#2D6B66', { tinteSombra: '#102629', tinteLuz: '#A0E5D6' });
  svgEl('ellipse', { cx: 365, cy: 882, rx: 162, ry: 22, fill: '#0E0A12', opacity: 0.45 }, svgM);
  svgEl('rect', { x: 245, y: 540, width: 240, height: 220, rx: 38, fill: gradS, stroke: '#121820', 'stroke-width': 4.5 }, svgM);
  svgEl('rect', { x: 215, y: 668, width: 58, height: 142, rx: 22, fill: gradS, stroke: '#121820', 'stroke-width': 4.5 }, svgM);
  svgEl('rect', { x: 457, y: 668, width: 58, height: 142, rx: 22, fill: gradS, stroke: '#121820', 'stroke-width': 4.5 }, svgM);
  svgEl('rect', { x: 242, y: 740, width: 246, height: 78, rx: 22, fill: '#3A827C', stroke: '#121820', 'stroke-width': 4.5 }, svgM);
  svgEl('rect', { x: 268, y: 814, width: 16, height: 56, rx: 4, fill: '#4E3427' }, svgM);
  svgEl('rect', { x: 446, y: 814, width: 16, height: 56, rx: 4, fill: '#4E3427' }, svgM);

  return {
    paleta: pal,
    actualizar(t) {
      conoLuz.setAttribute('opacity', (0.19 + 0.05 * Math.sin(t * 1.4)).toFixed(3));
      for (const m of motas) {
        const drift = (t * 0.14 + m.fase) % 1;
        m.el.setAttribute('cx', (m.bx + Math.sin(t * 1.2 + m.fase) * 14).toFixed(1));
        m.el.setAttribute('cy', (840 - drift * 440).toFixed(1));
        m.el.setAttribute('opacity', (Math.sin(drift * Math.PI) * 0.55).toFixed(2));
      }
      vapores.forEach((v, idx) => {
        const f = (t * 0.48 + idx * 0.5) % 1;
        v.setAttribute('transform', `translate(${(588 + idx * 14 + Math.sin(t * 2 + idx) * 5).toFixed(1)}, ${(702 - f * 26).toFixed(1)})`);
        v.setAttribute('opacity', (Math.sin(f * Math.PI) * 0.62).toFixed(2));
      });
    },
  };
}

/**
 * Smartphone cel-shaded interactivo: luz azul barrida, notificación deslizable, envío real con avión de papel.
 */
export function crearCelularLuzAzulCine(
  capa,
  { id = 'cel-cine', hora = '03:02', restante = 'QUEDAN 3 H 58 M', modo = 'azul' } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 560 });
  const esCalma = modo === 'calma';

  const halo = svgEl('circle', {
    cx: 0, cy: 0, r: 215, fill: esCalma ? '#FFE4A3' : '#56CCF2', opacity: esCalma ? 0.16 : 0.24,
  }, g);

  svgEl('rect', { x: -102, y: -186, width: 204, height: 372, rx: 32, fill: '#1A2233', stroke: '#0A0F1A', 'stroke-width': 5 }, g);
  svgEl('rect', { x: -86, y: -156, width: 172, height: 312, rx: 18, fill: esCalma ? '#1B3830' : '#0E2440' }, g);

  // Reflejo diagonal dinámico cruzando la pantalla
  const brilloBarrido = svgEl('polygon', {
    points: '-95,-160 -45,-160 -135,160 -185,160', fill: '#FFFFFF', opacity: 0.12,
  }, g);

  svgEl('rect', { x: -32, y: -150, width: 64, height: 14, rx: 7, fill: '#0A0F1A' }, g);

  const txtH = svgEl('text', {
    x: 0, y: -56, 'text-anchor': 'middle', fill: '#F8FBFF',
    'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '54',
  }, g);
  txtH.textContent = hora;

  const pilSub = svgEl('g', {}, g);
  svgEl('rect', { x: -74, y: -22, width: 148, height: 38, rx: 12, fill: esCalma ? '#14533D' : '#8F1D2C' }, pilSub);
  const txtR = svgEl('text', {
    x: 0, y: 2, 'text-anchor': 'middle', fill: '#FFFDF8',
    'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '14',
  }, pilSub);
  txtR.textContent = restante;

  // Tarjetas de notificación que se deslizan adentro
  const notif1 = svgEl('rect', { x: -66, y: 42, width: 132, height: 36, rx: 10, fill: '#FFFFFF', opacity: 0.16 }, g);
  const notif2 = svgEl('rect', { x: -66, y: 88, width: 132, height: 36, rx: 10, fill: '#FFFFFF', opacity: 0.12 }, g);

  return {
    grupo: g,
    poner({ x = 360, y = 560, s = 1, r = 0, op = 1, brillo = 1, notifP = 1, sweepX = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op).toFixed(3));
      halo.setAttribute('opacity', (lim(brillo) * (esCalma ? 0.18 : 0.34)).toFixed(3));
      brilloBarrido.setAttribute('transform', `translate(${mezcla(-60, 260, lim(sweepX)).toFixed(1)}, 0)`);
      const np1 = ease.back(lim(notifP * 1.4));
      const np2 = ease.back(lim((notifP - 0.25) * 1.4));
      notif1.setAttribute('transform', `translate(0, ${mezcla(26, 0, np1).toFixed(1)})`);
      notif1.setAttribute('opacity', (0.18 * lim(notifP * 2)).toFixed(2));
      notif2.setAttribute('transform', `translate(0, ${mezcla(34, 0, np2).toFixed(1)})`);
      notif2.setAttribute('opacity', (0.12 * lim((notifP - 0.25) * 2)).toFixed(2));
    },
    fijarTexto(nuevaHora, nuevoSub) {
      if (nuevaHora) txtH.textContent = nuevaHora;
      if (nuevoSub) txtR.textContent = nuevoSub;
    },
  };
}

/**
 * Plato editorial cel-shaded con vapor caliente opcional subiendo.
 */
export function crearPlatoCine(capa, { id = 'plato', tipo = 'dulce' } = {}) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 650 });

  svgEl('ellipse', { cx: 0, cy: 18, rx: 152, ry: 50, fill: '#0C0910', opacity: 0.42 }, g);
  svgEl('ellipse', { cx: 0, cy: 0, rx: 146, ry: 48, fill: '#ECE6DC', stroke: '#1B1820', 'stroke-width': 4.5 }, g);
  svgEl('ellipse', { cx: 0, cy: -2, rx: 108, ry: 33, fill: '#F8F4ED', stroke: '#C8C0B4', 'stroke-width': 2.5 }, g);

  if (tipo === 'dulce') {
    svgEl('ellipse', { cx: -22, cy: -16, rx: 52, ry: 28, fill: '#C98448', stroke: '#1B1820', 'stroke-width': 4 }, g);
    svgEl('ellipse', { cx: -22, cy: -22, rx: 48, ry: 22, fill: '#D95B87', stroke: '#1B1820', 'stroke-width': 3 }, g);
    svgEl('ellipse', { cx: -22, cy: -22, rx: 16, ry: 7, fill: '#F8F4ED', stroke: '#1B1820', 'stroke-width': 2.5 }, g);
    const chispas = [[-46, -24, '#FFF2B2'], [-6, -32, '#8EF0CE'], [-14, -10, '#FFF2B2'], [-38, -12, '#A7D8FF']];
    for (const [cx, cy, cc] of chispas) svgEl('circle', { cx, cy, r: 3.5, fill: cc }, g);
    svgEl('rect', { x: 42, y: -34, width: 32, height: 28, rx: 4, fill: '#FFFFFF', stroke: '#1B1820', 'stroke-width': 3 }, g);
  } else {
    svgEl('ellipse', { cx: -38, cy: -10, rx: 48, ry: 22, fill: '#D67C4B', stroke: '#1B1820', 'stroke-width': 3.5 }, g);
    svgEl('circle', { cx: 36, cy: -16, r: 22, fill: '#2B935E', stroke: '#1B1820', 'stroke-width': 3.5 }, g);
    svgEl('circle', { cx: 56, cy: -4, r: 18, fill: '#3BA86F', stroke: '#1B1820', 'stroke-width': 3.5 }, g);
    svgEl('ellipse', { cx: 14, cy: 10, rx: 32, ry: 12, fill: '#D9A441', stroke: '#1B1820', 'stroke-width': 3 }, g);
  }

  // Vapor caliente subiendo (visible en platos calientes)
  const vapor = [-36, 12, 48].map((vx) => ({
    el: svgEl('path', {
      d: `M ${vx} -40 Q ${vx - 12} -66 ${vx} -92 Q ${vx + 12} -118 ${vx} -144`,
      fill: 'none', stroke: '#FFF6E0', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0,
    }, g),
    vx,
  }));

  return {
    grupo: g,
    poner({ x = 360, y = 650, s = 1, r = 0, op = 1, vaporOn = 0, t = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op).toFixed(3));
      if (vaporOn > 0.05) {
        vapor.forEach((vp, i) => {
          const f = (t * 0.55 + i * 0.33) % 1;
          vp.el.setAttribute('transform', `translate(${(Math.sin(t * 2 + i) * 5).toFixed(1)}, ${(-f * 32).toFixed(1)})`);
          vp.el.setAttribute('opacity', (vaporOn * Math.sin(f * Math.PI) * 0.55).toFixed(2));
        });
      }
    },
  };
}

/**
 * Copa de vino cel-shaded con oleaje real del líquido y brillo óptico.
 */
export function crearCopaVinoCine(capa, { id = 'copa' } = {}) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 520, y: 615 });

  svgEl('ellipse', { cx: 0, cy: 124, rx: 52, ry: 12, fill: '#0C0910', opacity: 0.4 }, g);
  svgEl('ellipse', { cx: 0, cy: 118, rx: 46, ry: 10, fill: '#D8E3EE', stroke: '#181E2B', 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: -6, y: 26, width: 12, height: 92, fill: '#D8E3EE', stroke: '#181E2B', 'stroke-width': 3 }, g);
  svgEl('path', {
    d: 'M -52 -84 L 52 -84 Q 56 32 0 34 Q -56 32 -52 -84 Z',
    fill: '#E8F1FA', fillOpacity: 0.25, stroke: '#F0F5FA', 'stroke-width': 4,
  }, g);
  const liquido = svgEl('path', { d: 'M -46 -22 L 46 -22 Q 46 26 0 28 Q -46 26 -46 -22 Z', fill: '#9F2B3F' }, g);
  svgEl('path', { d: 'M -34 -68 Q -38 -16 -24 8', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.45 }, g);

  return {
    grupo: g,
    poner({ x = 520, y = 615, s = 1, r = 0, op = 1, colorLiquido = '#9F2B3F', oleaje = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op).toFixed(3));
      liquido.setAttribute('fill', colorLiquido);
      const dy = oleaje * 9;
      liquido.setAttribute('d', `M -46 ${(-22 + dy).toFixed(1)} Q 0 ${(-26 - dy * 0.5).toFixed(1)} 46 ${(-22 - dy).toFixed(1)} Q 46 26 0 28 Q -46 26 -46 ${(-22 + dy).toFixed(1)} Z`);
    },
  };
}

/**
 * Libro abierto de papel con hoja volteándose físicamente (`paginaP` 0→1).
 */
export function crearLibroPapelCine(capa, { id = 'libro' } = {}) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 365, y: 695 });
  svgEl('path', { d: 'M -92 -32 Q -46 -46 0 -28 Q 46 -46 92 -32 L 96 42 Q 46 28 0 46 Q -46 28 -96 42 Z', fill: '#5B3A2A', stroke: '#151018', 'stroke-width': 4 }, g);
  svgEl('path', { d: 'M -84 -36 Q -42 -48 0 -30 L 0 38 Q -42 20 -84 34 Z', fill: '#F7EEDB', stroke: '#151018', 'stroke-width': 3 }, g);
  svgEl('path', { d: 'M 84 -36 Q 42 -48 0 -30 L 0 38 Q 42 20 84 34 Z', fill: '#EFE3CA', stroke: '#151018', 'stroke-width': 3 }, g);
  for (let i = 0; i < 4; i++) {
    const yy = -16 + i * 12;
    svgEl('line', { x1: -68, y1: yy, x2: -14, y2: yy + 3, stroke: '#8E8070', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    svgEl('line', { x1: 14, y1: yy + 3, x2: 68, y2: yy, stroke: '#8E8070', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  }
  // Hoja animada volteando de derecha a izquierda
  const hoja = svgEl('path', {
    d: 'M 0 -30 Q 42 -48 84 -36 L 84 34 Q 42 20 0 38 Z',
    fill: '#FFF8EA', stroke: '#151018', 'stroke-width': 2.5, opacity: 0,
  }, g);

  return {
    grupo: g,
    poner({ x = 365, y = 695, s = 1, r = 0, op = 1, paginaP = 0 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op).toFixed(3));
      const qp = lim(paginaP);
      if (qp <= 0.01 || qp >= 0.99) {
        hoja.setAttribute('opacity', '0');
      } else {
        const sx = Math.cos(qp * Math.PI);
        hoja.setAttribute('opacity', '0.96');
        hoja.setAttribute('transform', `scale(${sx.toFixed(3)}, 1) translate(0, ${(-Math.sin(qp * Math.PI) * 18).toFixed(1)})`);
      }
    },
  };
}

/**
 * Etiqueta diegética limpia con contraste WCAG garantizado (>= 7:1).
 */
export function crearPlacaDiegetica(
  capa,
  texto,
  { id = 'placa', fondo = '#141B26', color = null, borde = '#F2A93B', ancho = 320, alto = 58, fs = 24 } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 240 });
  const colTxt = color || colorTextoSobre(fondo);
  svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: 14, fill: fondo, stroke: borde, 'stroke-width': 3.5 }, g);
  const t = svgEl('text', {
    x: 0, y: fs * 0.34, 'text-anchor': 'middle', fill: colTxt,
    'font-family': 'Outfit, "Space Grotesk", sans-serif',
    'font-weight': '800', 'font-size': String(fs), 'letter-spacing': '0.6',
  }, g);
  t.textContent = texto;
  return {
    grupo: g,
    poner({ x = 360, y = 240, s = 1, r = 0, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
      g.setAttribute('opacity', lim(op).toFixed(3));
    },
  };
}
