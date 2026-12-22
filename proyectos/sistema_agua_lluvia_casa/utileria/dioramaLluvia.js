// dioramaLluvia.js — Motor visual diorama 2.5D en corte transversal continuo
// Inspirado en la estética luminosa de Un Dato (Referencias/fb_reel_195pyjzx3k/hoja_estilo.png)
// 100 % determinista (sin Math.random ni Date.now) y nombres montar*/actualizar* para lint:beats.

const NS = 'http://www.w3.org/2000/svg';

function elSvg(tag, attrs = {}, padre = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) n.setAttribute(k, String(v));
  }
  if (padre) padre.appendChild(n);
  return n;
}

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function lim(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v));
}

function mezclar(a, b, t) {
  return a + (b - a) * lim(t);
}

function montarLienzoSvg(capa, idSufijo) {
  const svg = elSvg('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    'data-diorama': idSufijo,
  });
  svg.style.position = 'absolute';
  svg.style.left = '0';
  svg.style.top = '0';
  svg.style.width = '720px';
  svg.style.height = '1280px';
  svg.style.overflow = 'visible';
  svg.style.pointerEvents = 'none';
  capa.appendChild(svg);
  return svg;
}

/**
 * Monta las 4 capas del diorama 2.5D en corte transversal:
 * - capaFondo: cielo degradado, sol/nubes, destellos atmosféricos
 * - capaMedio: cerca blanca, árboles 2.5D redondeados, césped y subsuelo en estratos
 * - capaHeroe: casa en corte transversal + sistema pluvial + mascota + zoom/paneo de cámara
 * - capaFrente: lluvia diagonal animada, hojas/salpicaduras y píldora de estado minimalista
 */
export function montarDioramaLluvia(capas, opciones = {}) {
  const {
    id = 'b1',
    clima = 'lluvia', // 'lluvia' | 'sol' | 'claro'
    mostrarTambo = false,
    mostrarDesviador = false,
    mostrarMalla = false,
    mostrarTanqueClaro = false,
    mostrarCisternaNegra = false,
    mostrarEntradaJ = false,
    mostrarCapasAgua = false,
    mostrarTomaFlotante = false,
    mostrarLupaBacterias = false,
    mostrarFiltroUV = false,
    mostrarMedidorTecho = false,
    etiquetaPildora = '',
    colorPuntoPildora = '#34D399',
  } = opciones;

  const pref = `dio_${id}`;

  // ==================== 1. CAPA FONDO ====================
  const svgFondo = montarLienzoSvg(capas.fondo, `${pref}_fondo`);
  const defsF = elSvg('defs', {}, svgFondo);

  const gradCielo = elSvg('linearGradient', { id: `${pref}_cielo`, x1: '0', y1: '0', x2: '0', y2: '1' }, defsF);
  const cTop = clima === 'sol' ? '#2F86D6' : clima === 'lluvia' ? '#3E6E9E' : '#3A7FC4';
  const cMid = clima === 'sol' ? '#79C1F2' : clima === 'lluvia' ? '#7AA4CC' : '#85C1EC';
  const cBot = clima === 'sol' ? '#CDEAFB' : clima === 'lluvia' ? '#B9D3E8' : '#C8E6FA';
  elSvg('stop', { offset: '0%', 'stop-color': cTop }, gradCielo);
  elSvg('stop', { offset: '55%', 'stop-color': cMid }, gradCielo);
  elSvg('stop', { offset: '100%', 'stop-color': cBot }, gradCielo);

  elSvg('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${pref}_cielo)` }, svgFondo);

  // Sol radiante (visible en modo sol o claro)
  const grupoSol = elSvg('g', { opacity: clima === 'sol' ? '1' : clima === 'claro' ? '0.65' : '0' }, svgFondo);
  elSvg('circle', { cx: 590, cy: 295, r: 74, fill: '#FDE047', opacity: '0.28' }, grupoSol);
  elSvg('circle', { cx: 590, cy: 295, r: 46, fill: '#FACC15' }, grupoSol);
  elSvg('circle', { cx: 582, cy: 287, r: 16, fill: '#FEF9C3', opacity: '0.7' }, grupoSol);
  const rayosSol = elSvg('g', { opacity: clima === 'sol' ? '0.42' : '0' }, grupoSol);
  for (let i = 0; i < 5; i++) {
    const xBase = 480 + i * 36;
    elSvg('polygon', {
      points: `${590},${295} ${xBase - 26},740 ${xBase + 16},740`,
      fill: '#FEF08A',
      opacity: '0.24',
    }, rayosSol);
  }

  // Nubes suaves 2.5D con movimiento continuo
  const grupoNubes = elSvg('g', {}, svgFondo);
  const nubes = [];
  const specsNubes = [
    { x: 110, y: 270, s: 1.05, v: 14 },
    { x: 370, y: 248, s: 1.2, v: 11 },
    { x: 610, y: 285, s: 0.95, v: 16 },
  ];
  const colorNube = clima === 'lluvia' ? '#CFDCE8' : '#F4F9FD';
  const sombraNube = clima === 'lluvia' ? '#A4BACD' : '#D4E6F4';
  specsNubes.forEach((sp) => {
    const g = elSvg('g', {}, grupoNubes);
    elSvg('ellipse', { cx: 0, cy: 14, rx: 68, ry: 22, fill: sombraNube }, g);
    elSvg('circle', { cx: -32, cy: 2, r: 28, fill: colorNube }, g);
    elSvg('circle', { cx: 4, cy: -10, r: 36, fill: colorNube }, g);
    elSvg('circle', { cx: 38, cy: 4, r: 25, fill: colorNube }, g);
    elSvg('rect', { x: -46, y: 4, width: 92, height: 22, rx: 11, fill: colorNube }, g);
    nubes.push({ g, ...sp });
  });

  // ==================== 2. CAPA MEDIO (JARDÍN + ESTRATOS SUBSUELO) ====================
  const svgMedio = montarLienzoSvg(capas.medio, `${pref}_medio`);
  const camaraMedio = elSvg('g', {}, svgMedio);

  // Árboles redondeados 2.5D estilo Un Dato
  const arboles = [];
  const posArboles = [
    { x: 68, y: 580, s: 0.95 },
    { x: 545, y: 565, s: 1.08 },
    { x: 655, y: 585, s: 0.92 },
  ];
  posArboles.forEach((pa) => {
    const ga = elSvg('g', { transform: `translate(${pa.x}, ${pa.y}) scale(${pa.s})` }, camaraMedio);
    elSvg('rect', { x: -11, y: 12, width: 22, height: 115, rx: 6, fill: '#7B4B2A' }, ga);
    elSvg('rect', { x: -11, y: 12, width: 8, height: 115, rx: 4, fill: '#96613A', opacity: '0.55' }, ga);
    const copa = elSvg('g', {}, ga);
    elSvg('circle', { cx: -28, cy: -8, r: 44, fill: '#266C2D' }, copa);
    elSvg('circle', { cx: 30, cy: -4, r: 42, fill: '#266C2D' }, copa);
    elSvg('circle', { cx: 0, cy: -42, r: 50, fill: '#358E3C' }, copa);
    elSvg('circle', { cx: -14, cy: -52, r: 34, fill: '#4EB052' }, copa);
    elSvg('ellipse', { cx: -18, cy: -66, rx: 16, ry: 9, fill: '#76CB72', opacity: '0.55' }, copa);
    arboles.push({ copa, x: pa.x });
  });

  // Cerca blanca de madera
  const grupoCerca = elSvg('g', {}, camaraMedio);
  elSvg('rect', { x: -40, y: 652, width: 800, height: 10, fill: '#E2EAF0' }, grupoCerca);
  elSvg('rect', { x: -40, y: 684, width: 800, height: 10, fill: '#D2DEE8' }, grupoCerca);
  for (let x = -20; x <= 740; x += 28) {
    elSvg('path', {
      d: `M${x},705 L${x},638 L${x + 8},626 L${x + 16},638 L${x + 16},705 Z`,
      fill: '#F7FAFC',
      stroke: '#CBD7E2',
      'stroke-width': '1.5',
    }, grupoCerca);
  }

  // Césped superior + corte transversal del subsuelo en 3 estratos
  elSvg('rect', { x: -80, y: 696, width: 880, height: 28, fill: '#4FA237' }, camaraMedio);
  elSvg('rect', { x: -80, y: 696, width: 880, height: 9, fill: '#6CC24A' }, camaraMedio);
  elSvg('path', { d: 'M-80,722 Q180,730 360,720 T800,724 L800,825 L-80,825 Z', fill: '#B57944' }, camaraMedio);
  elSvg('path', { d: 'M-80,818 Q220,806 420,824 T800,816 L800,920 L-80,920 Z', fill: '#D7A56C' }, camaraMedio);
  elSvg('path', { d: 'M-80,910 Q240,926 480,906 T800,918 L800,1320 L-80,1320 Z', fill: '#915035' }, camaraMedio);

  // Piedritas deterministas incrustadas en la tierra
  for (let i = 0; i < 26; i++) {
    const px = 20 + hash01(i * 3.1) * 680;
    const py = 742 + hash01(i * 7.3) * 210;
    const rx = 5 + hash01(i * 11.7) * 9;
    const ry = 3 + hash01(i * 5.9) * 5;
    const col = i % 2 === 0 ? '#D8D2C5' : '#856045';
    elSvg('ellipse', { cx: px, cy: py, rx, ry, fill: col, opacity: '0.82' }, camaraMedio);
  }

  // ==================== 3. CAPA HÉROE (CASA + SISTEMA PLUVIAL + MASCOTA) ====================
  const svgHeroe = montarLienzoSvg(capas.heroe, `${pref}_heroe`);
  const defsH = elSvg('defs', {}, svgHeroe);

  // Sombra suave 2.5D
  const filtroSombra = elSvg('filter', { id: `${pref}_sombra`, x: '-15%', y: '-15%', width: '130%', height: '130%' }, defsH);
  elSvg('feDropShadow', { dx: '0', dy: '6', stdDeviation: '5', 'flood-color': '#0F172A', 'flood-opacity': '0.26' }, filtroSombra);

  // Clip para cisterna interior
  const clipCisterna = elSvg('clipPath', { id: `${pref}_clip_cisterna` }, defsH);
  elSvg('rect', { x: 452, y: 564, width: 176, height: 190, rx: 14 }, clipCisterna);

  // Clip para tambo simple
  const clipTambo = elSvg('clipPath', { id: `${pref}_clip_tambo` }, defsH);
  elSvg('rect', { x: 356, y: 602, width: 92, height: 100, rx: 8 }, clipTambo);

  // Clip para lupa de bacterias
  const clipLupa = elSvg('clipPath', { id: `${pref}_clip_lupa` }, defsH);
  elSvg('circle', { cx: 360, cy: 550, r: 108 }, clipLupa);

  const camaraHeroe = elSvg('g', {}, svgHeroe);

  // --- CASA EN CORTE TRANSVERSAL 2.5D ---
  const grupoCasa = elSvg('g', { filter: `url(#${pref}_sombra)` }, camaraHeroe);

  // Base/cimiento de concreto
  elSvg('rect', { x: 58, y: 692, width: 274, height: 18, rx: 4, fill: '#94A3B8' }, grupoCasa);
  // Pared interior crema
  elSvg('rect', { x: 68, y: 500, width: 254, height: 194, fill: '#F4E5B8', stroke: '#D9A73B', 'stroke-width': '9' }, grupoCasa);
  // Zoclo interior
  elSvg('rect', { x: 73, y: 676, width: 244, height: 14, fill: '#DFC582' }, grupoCasa);

  // Refrigerador rojo (guiño directo a hoja_estilo.png)
  elSvg('rect', { x: 86, y: 552, width: 58, height: 136, rx: 7, fill: '#C93B32', stroke: '#9B2720', 'stroke-width': '2.5' }, grupoCasa);
  elSvg('line', { x1: 88, y1: 604, x2: 142, y2: 604, stroke: '#9B2720', 'stroke-width': '3' }, grupoCasa);
  elSvg('rect', { x: 132, y: 568, width: 5, height: 24, rx: 2, fill: '#E2E8F0' }, grupoCasa);
  elSvg('rect', { x: 132, y: 616, width: 5, height: 34, rx: 2, fill: '#E2E8F0' }, grupoCasa);

  // Mueble de cocina y fregadero azul turquesa
  elSvg('rect', { x: 154, y: 622, width: 152, height: 66, rx: 4, fill: '#1D8496', stroke: '#135D6B', 'stroke-width': '2.5' }, grupoCasa);
  elSvg('rect', { x: 150, y: 616, width: 160, height: 10, rx: 3, fill: '#F8FAFC' }, grupoCasa);
  elSvg('line', { x1: 204, y1: 626, x2: 204, y2: 686, stroke: '#135D6B', 'stroke-width': '2' }, grupoCasa);
  elSvg('line', { x1: 256, y1: 626, x2: 256, y2: 686, stroke: '#135D6B', 'stroke-width': '2' }, grupoCasa);
  elSvg('circle', { cx: 196, cy: 656, r: 3.5, fill: '#E2E8F0' }, grupoCasa);
  elSvg('circle', { cx: 212, cy: 656, r: 3.5, fill: '#E2E8F0' }, grupoCasa);
  elSvg('circle', { cx: 264, cy: 656, r: 3.5, fill: '#E2E8F0' }, grupoCasa);

  // Ventana sobre el fregadero
  elSvg('rect', { x: 186, y: 526, width: 92, height: 56, rx: 5, fill: '#B6E2FA', stroke: '#FFFFFF', 'stroke-width': '5' }, grupoCasa);
  elSvg('line', { x1: 232, y1: 526, x2: 232, y2: 582, stroke: '#FFFFFF', 'stroke-width': '4' }, grupoCasa);

  // Llave de cocina + chorro animable
  elSvg('path', { d: 'M244,616 L244,592 Q244,582 232,582 Q222,582 222,592', fill: 'none', stroke: '#CBD5E1', 'stroke-width': '6', 'stroke-linecap': 'round' }, grupoCasa);
  const chorroLlave = elSvg('rect', { x: 219, y: 593, width: 6, height: 24, rx: 3, fill: '#38BDF8', opacity: '0' }, grupoCasa);

  // Techo inclinado 2.5D con canaleta
  elSvg('polygon', { points: '42,504 195,430 348,504', fill: '#475569', stroke: '#334155', 'stroke-width': '4' }, grupoCasa);
  elSvg('polygon', { points: '56,504 195,438 334,504', fill: '#64748B' }, grupoCasa);
  // Canaleta metálica derecha
  elSvg('rect', { x: 326, y: 496, width: 24, height: 14, rx: 4, fill: '#CBD5E1', stroke: '#64748B', 'stroke-width': '2' }, grupoCasa);

  // Suciedad en el techo (polvo + manchas en beats 1-2)
  const grupoSuciedadTecho = elSvg('g', { opacity: '0' }, grupoCasa);
  for (let i = 0; i < 8; i++) {
    const sx = 180 + i * 19;
    const sy = 442 + i * 7.5;
    elSvg('circle', { cx: sx, cy: sy, r: 4.5 + (i % 2) * 2, fill: i % 3 === 0 ? '#F8FAFC' : '#7C4D2B' }, grupoSuciedadTecho);
  }

  // Medidor visual del techo (Beat 9: 100 m² → 1,000 L)
  const grupoMedidor = elSvg('g', { opacity: mostrarMedidorTecho ? '1' : '0' }, camaraHeroe);
  elSvg('line', { x1: 58, y1: 422, x2: 332, y2: 422, stroke: '#0F172A', 'stroke-width': '3.5', 'stroke-dasharray': '8 6' }, grupoMedidor);
  elSvg('rect', { x: 122, y: 396, width: 146, height: 42, rx: 12, fill: '#0F172A' }, grupoMedidor);
  const txtArea = elSvg('text', {
    x: 195, y: 424, 'text-anchor': 'middle', fill: '#38BDF8',
    'font-family': 'sans-serif', 'font-weight': '900', 'font-size': '26',
  }, grupoMedidor);
  txtArea.textContent = '100 m²';
  elSvg('rect', { x: 430, y: 420, width: 210, height: 68, rx: 16, fill: '#0F172A', filter: `url(#${pref}_sombra)` }, grupoMedidor);
  const txtLitros = elSvg('text', {
    x: 535, y: 465, 'text-anchor': 'middle', fill: '#4ADE80',
    'font-family': 'sans-serif', 'font-weight': '900', 'font-size': '38',
  }, grupoMedidor);
  txtLitros.textContent = '1,000 L';

  // --- TAMBO SIMPLE (BEATS 1-2) ---
  const grupoTambo = elSvg('g', { opacity: mostrarTambo ? '1' : '0', filter: `url(#${pref}_sombra)` }, camaraHeroe);
  // Bajante corta
  elSvg('rect', { x: 332, y: 508, width: 16, height: 92, rx: 4, fill: '#E2E8F0', stroke: '#94A3B8', 'stroke-width': '2' }, grupoTambo);
  const chorroTambo = elSvg('rect', { x: 336, y: 512, width: 8, height: 92, rx: 3, fill: '#38BDF8' }, grupoTambo);
  // Cuerpo del tambo
  elSvg('rect', { x: 352, y: 598, width: 100, height: 108, rx: 10, fill: '#2563EB', stroke: '#1D4ED8', 'stroke-width': '3' }, grupoTambo);
  elSvg('rect', { x: 356, y: 602, width: 92, height: 100, rx: 8, fill: '#0F294A' }, grupoTambo);
  const aguaTambo = elSvg('rect', {
    x: 356, y: 650, width: 92, height: 52, fill: '#38BDF8', 'clip-path': `url(#${pref}_clip_tambo)`,
  }, grupoTambo);
  const particulasSuciasTambo = elSvg('g', { 'clip-path': `url(#${pref}_clip_tambo)`, opacity: '0' }, grupoTambo);
  for (let i = 0; i < 14; i++) {
    elSvg('circle', {
      cx: 366 + hash01(i * 4.7) * 72,
      cy: 618 + hash01(i * 8.1) * 76,
      r: 3.5 + (i % 3),
      fill: i % 2 === 0 ? '#784824' : '#4D3319',
    }, particulasSuciasTambo);
  }

  // --- DESVIADOR DE PRIMERAS LLUVIAS (BEATS 3-4+) ---
  const grupoDesviador = elSvg('g', { opacity: mostrarDesviador ? '1' : '0', filter: `url(#${pref}_sombra)` }, camaraHeroe);
  // Tubería principal T transparente
  elSvg('path', {
    d: 'M338,508 L338,546 L460,546',
    fill: 'none', stroke: '#E2E8F0', 'stroke-width': '22', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, grupoDesviador);
  const flujoHorizontal = elSvg('path', {
    d: 'M338,546 L460,546',
    fill: 'none', stroke: '#38BDF8', 'stroke-width': '12', 'stroke-dasharray': '14 10', opacity: '0.9',
  }, grupoDesviador);
  // Tubo vertical desviador
  elSvg('rect', { x: 325, y: 546, width: 28, height: 158, rx: 8, fill: '#DCEAF5', stroke: '#94A3B8', 'stroke-width': '3' }, grupoDesviador);
  const aguaSuciaDesviador = elSvg('rect', { x: 328, y: 640, width: 22, height: 61, rx: 4, fill: '#8B5A2B' }, grupoDesviador);
  const bolaFlotadora = elSvg('circle', { cx: 339, cy: 636, r: 10, fill: '#F97316', stroke: '#C2410C', 'stroke-width': '2' }, grupoDesviador);

  // --- MALLA INCLINADA / FILTRO DE HOJAS (BEATS 5-6+) ---
  const grupoMalla = elSvg('g', { opacity: mostrarMalla ? '1' : '0', filter: `url(#${pref}_sombra)` }, camaraHeroe);
  elSvg('rect', { x: 374, y: 520, width: 58, height: 52, rx: 8, fill: '#E0F2FE', stroke: '#64748B', 'stroke-width': '3' }, grupoMalla);
  elSvg('line', { x1: 380, y1: 526, x2: 426, y2: 566, stroke: '#334155', 'stroke-width': '5', 'stroke-dasharray': '5 3' }, grupoMalla);
  const hojasGrupo = elSvg('g', {}, grupoMalla);
  const hojas = [];
  for (let i = 0; i < 5; i++) {
    const h = elSvg('ellipse', { cx: 0, cy: 0, rx: 9, ry: 4.5, fill: i % 2 === 0 ? '#A16207' : '#65A30D' }, hojasGrupo);
    hojas.push(h);
  }

  // --- TANQUE CLARO CON ALGAS (BEATS 7-8) ---
  const grupoTanqueClaro = elSvg('g', { opacity: mostrarTanqueClaro ? '1' : '0', filter: `url(#${pref}_sombra)` }, camaraHeroe);
  elSvg('rect', { x: 446, y: 556, width: 188, height: 204, rx: 18, fill: 'rgba(224,242,254,0.65)', stroke: '#93C5FD', 'stroke-width': '5' }, grupoTanqueClaro);
  const aguaTanqueClaro = elSvg('rect', { x: 452, y: 590, width: 176, height: 164, rx: 12, fill: '#38BDF8', opacity: '0.82' }, grupoTanqueClaro);
  const manchasAlgas = elSvg('g', { opacity: '0' }, grupoTanqueClaro);
  for (let i = 0; i < 12; i++) {
    elSvg('circle', {
      cx: 472 + hash01(i * 6.2) * 136,
      cy: 608 + hash01(i * 9.4) * 132,
      r: 12 + hash01(i * 2.8) * 14,
      fill: i % 2 === 0 ? '#4D7C0F' : '#65A30D',
      opacity: '0.78',
    }, manchasAlgas);
  }

  // --- CISTERNA NEGRA OPACA EN CORTE TRANSVERSAL (BEATS 8-16) ---
  const grupoCisterna = elSvg('g', { opacity: mostrarCisternaNegra ? '1' : '0', filter: `url(#${pref}_sombra)` }, camaraHeroe);
  // Carcasa negra gruesa opaca
  elSvg('rect', { x: 444, y: 554, width: 192, height: 208, rx: 20, fill: '#1E293B', stroke: '#0F172A', 'stroke-width': '6' }, grupoCisterna);
  // Tapa superior hermética
  elSvg('rect', { x: 500, y: 540, width: 80, height: 18, rx: 6, fill: '#334155', stroke: '#0F172A', 'stroke-width': '3' }, grupoCisterna);
  // Interior en corte
  elSvg('rect', { x: 452, y: 564, width: 176, height: 190, rx: 14, fill: '#0F1E30' }, grupoCisterna);
  const aguaCisterna = elSvg('rect', {
    x: 452, y: 594, width: 176, height: 160, fill: '#0EA5E9', 'clip-path': `url(#${pref}_clip_cisterna)`,
  }, grupoCisterna);

  // Franjas de estratificación (Beats 12-13)
  const grupoCapasAgua = elSvg('g', { opacity: mostrarCapasAgua ? '1' : '0', 'clip-path': `url(#${pref}_clip_cisterna)` }, grupoCisterna);
  // Espuma arriba
  elSvg('rect', { x: 452, y: 594, width: 176, height: 22, fill: '#E0F2FE', opacity: '0.88' }, grupoCapasAgua);
  // Zona cristalina al centro
  elSvg('rect', { x: 452, y: 616, width: 176, height: 102, fill: '#38BDF8', opacity: '0.75' }, grupoCapasAgua);
  // Sedimento asentado abajo
  elSvg('rect', { x: 452, y: 718, width: 176, height: 36, fill: '#8B5A2B', opacity: '0.92' }, grupoCapasAgua);

  // Nube de sedimento revuelto (Beat 10)
  const nubeSedimento = elSvg('g', { opacity: '0', 'clip-path': `url(#${pref}_clip_cisterna)` }, grupoCisterna);
  for (let i = 0; i < 14; i++) {
    elSvg('circle', {
      cx: 472 + hash01(i * 5.1) * 136,
      cy: 645 + hash01(i * 7.7) * 96,
      r: 8 + (i % 4) * 5,
      fill: '#92400E',
      opacity: '0.72',
    }, nubeSedimento);
  }

  // Chorro directo desde arriba (Beat 10)
  const chorroDirecto = elSvg('rect', { x: 480, y: 564, width: 10, height: 165, fill: '#7DD3FC', opacity: '0' }, grupoCisterna);

  // Tubo de entrada calmada en J (Beats 11-16)
  const tuboEntradaJ = elSvg('g', { opacity: mostrarEntradaJ ? '1' : '0' }, grupoCisterna);
  elSvg('path', {
    d: 'M460,546 L484,546 L484,724 Q484,738 498,738 L510,738 Q522,738 522,722 L522,704',
    fill: 'none', stroke: '#CBD5E1', 'stroke-width': '14', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, tuboEntradaJ);
  const flujoJ = elSvg('path', {
    d: 'M460,546 L484,546 L484,724 Q484,738 498,738 L510,738 Q522,738 522,722 L522,704',
    fill: 'none', stroke: '#7DD3FC', 'stroke-width': '6', 'stroke-dasharray': '10 8',
  }, tuboEntradaJ);

  // Toma flotante con boya (Beats 13-16)
  const tomaFlotante = elSvg('g', { opacity: mostrarTomaFlotante ? '1' : '0' }, grupoCisterna);
  elSvg('path', {
    d: 'M624,710 Q595,695 572,665',
    fill: 'none', stroke: '#94A3B8', 'stroke-width': '8', 'stroke-linecap': 'round',
  }, tomaFlotante);
  const boyaFlotante = elSvg('g', {}, tomaFlotante);
  elSvg('circle', { cx: 568, cy: 658, r: 15, fill: '#F97316', stroke: '#FFFFFF', 'stroke-width': '3' }, boyaFlotante);
  elSvg('circle', { cx: 563, cy: 653, r: 4, fill: '#FFEDD5' }, boyaFlotante);

  // --- FILTRO DE CARBÓN + CÁMARA UV (BEATS 15-16) ---
  const grupoFiltroUV = elSvg('g', { opacity: mostrarFiltroUV ? '1' : '0', filter: `url(#${pref}_sombra)` }, camaraHeroe);
  // Tubería de retorno a la cocina por abajo
  elSvg('path', {
    d: 'M628,710 L656,710 L656,796 L244,796 L244,688',
    fill: 'none', stroke: '#E2E8F0', 'stroke-width': '14', 'stroke-linejoin': 'round',
  }, grupoFiltroUV);
  const flujoRetorno = elSvg('path', {
    d: 'M628,710 L656,710 L656,796 L244,796 L244,688',
    fill: 'none', stroke: '#38BDF8', 'stroke-width': '6', 'stroke-dasharray': '12 10',
  }, grupoFiltroUV);
  // Cartucho carbón
  elSvg('rect', { x: 460, y: 774, width: 64, height: 44, rx: 10, fill: '#334155', stroke: '#CBD5E1', 'stroke-width': '3' }, grupoFiltroUV);
  const txtC = elSvg('text', { x: 492, y: 803, 'text-anchor': 'middle', fill: '#F8FAFC', 'font-family': 'sans-serif', 'font-weight': '800', 'font-size': '18' }, grupoFiltroUV);
  txtC.textContent = 'CARB';
  // Cámara UV violeta
  const glowUV = elSvg('rect', { x: 344, y: 768, width: 92, height: 56, rx: 14, fill: '#A855F7', opacity: '0.35' }, grupoFiltroUV);
  elSvg('rect', { x: 352, y: 774, width: 76, height: 44, rx: 10, fill: '#7E22CE', stroke: '#E9D5FF', 'stroke-width': '3' }, grupoFiltroUV);
  const txtUV = elSvg('text', { x: 390, y: 803, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': 'sans-serif', 'font-weight': '900', 'font-size': '22' }, grupoFiltroUV);
  txtUV.textContent = 'UV';

  // --- LUPA DE BACTERIAS (BEAT 14) ---
  const grupoLupa = elSvg('g', { opacity: mostrarLupaBacterias ? '1' : '0', filter: `url(#${pref}_sombra)` }, camaraHeroe);
  elSvg('circle', { cx: 360, cy: 550, r: 112, fill: '#E0F2FE', stroke: '#1E293B', 'stroke-width': '12' }, grupoLupa);
  const grupoBacterias = elSvg('g', { 'clip-path': `url(#${pref}_clip_lupa)` }, grupoLupa);
  const bacterias = [];
  for (let i = 0; i < 9; i++) {
    const bx = 290 + hash01(i * 4.1) * 140;
    const by = 480 + hash01(i * 8.3) * 140;
    const gb = elSvg('g', {}, grupoBacterias);
    elSvg('rect', { x: -16, y: -7, width: 32, height: 14, rx: 7, fill: i % 2 === 0 ? '#65A30D' : '#16A34A', stroke: '#14532D', 'stroke-width': '2' }, gb);
    elSvg('circle', { cx: -6, cy: -1, r: 2.5, fill: '#DCFCE7' }, gb);
    elSvg('circle', { cx: 6, cy: 1, r: 2.5, fill: '#DCFCE7' }, gb);
    bacterias.push({ gb, bx, by, fase: i * 1.1 });
  }
  elSvg('line', { x1: 440, y1: 630, x2: 505, y2: 695, stroke: '#1E293B', 'stroke-width': '18', 'stroke-linecap': 'round' }, grupoLupa);

  // --- MASCOTA SIMPÁTICA RECURRENTE (RANITA PLUVIAL 2.5D) ---
  const mascota = elSvg('g', { filter: `url(#${pref}_sombra)` }, camaraHeroe);
  // Cuerpo redondeado
  elSvg('ellipse', { cx: 0, cy: 8, rx: 24, ry: 20, fill: '#4CAF50', stroke: '#2E7D32', 'stroke-width': '2.5' }, mascota);
  elSvg('ellipse', { cx: 0, cy: 13, rx: 15, ry: 11, fill: '#C8E6C9' }, mascota);
  // Ojos saltones expresivos
  elSvg('circle', { cx: -11, cy: -12, r: 10, fill: '#66BB6A', stroke: '#2E7D32', 'stroke-width': '2' }, mascota);
  elSvg('circle', { cx: 11, cy: -12, r: 10, fill: '#66BB6A', stroke: '#2E7D32', 'stroke-width': '2' }, mascota);
  elSvg('circle', { cx: -11, cy: -12, r: 6.5, fill: '#FFFFFF' }, mascota);
  elSvg('circle', { cx: 11, cy: -12, r: 6.5, fill: '#FFFFFF' }, mascota);
  const pupilaI = elSvg('circle', { cx: -10, cy: -12, r: 3.5, fill: '#0F172A' }, mascota);
  const pupilaD = elSvg('circle', { cx: 12, cy: -12, r: 3.5, fill: '#0F172A' }, mascota);
  elSvg('circle', { cx: -12, cy: -14, r: 1.4, fill: '#FFFFFF' }, mascota);
  elSvg('circle', { cx: 10, cy: -14, r: 1.4, fill: '#FFFFFF' }, mascota);
  // Boca expresiva
  const bocaMascota = elSvg('path', { d: 'M-8,2 Q0,9 8,2', fill: 'none', stroke: '#1B5E20', 'stroke-width': '2.8', 'stroke-linecap': 'round' }, mascota);
  // Paraguas de hoja (visible cuando llueve)
  const paraguasHoja = elSvg('g', { opacity: clima === 'lluvia' ? '1' : '0' }, mascota);
  elSvg('line', { x1: 18, y1: 6, x2: 18, y2: -30, stroke: '#33691E', 'stroke-width': '3.5', 'stroke-linecap': 'round' }, paraguasHoja);
  elSvg('path', { d: 'M-14,-28 Q18,-54 48,-28 Q18,-22 -14,-28 Z', fill: '#558B2F', stroke: '#33691E', 'stroke-width': '2' }, paraguasHoja);

  // ==================== 4. CAPA FRENTE (LLUVIA DIAGONAL + PÍLDORA ESTADO) ====================
  const svgFrente = montarLienzoSvg(capas.frente, `${pref}_frente`);

  // Lluvia diagonal animada
  const grupoLluvia = elSvg('g', { opacity: clima === 'lluvia' ? '0.78' : '0' }, svgFrente);
  const gotas = [];
  for (let i = 0; i < 42; i++) {
    const gx = hash01(i * 13.7) * 760 - 20;
    const gy = hash01(i * 19.3) * 1280;
    const largo = 18 + hash01(i * 5.1) * 18;
    const vel = 420 + hash01(i * 2.9) * 260;
    const linea = elSvg('line', {
      x1: gx, y1: gy, x2: gx - 4, y2: gy + largo,
      stroke: '#E0F2FE', 'stroke-width': '2.6', 'stroke-linecap': 'round', opacity: '0.72',
    }, grupoLluvia);
    gotas.push({ linea, gx, gy, largo, vel });
  }

  // Etiqueta píldora oscura minimalista estilo ● PRENDIDA ×2 (en zona segura)
  let pildoraEl = null;
  if (etiquetaPildora) {
    const anchoP = Math.min(540, Math.max(230, etiquetaPildora.length * 17 + 74));
    pildoraEl = elSvg('g', { transform: `translate(${360 - anchoP / 2}, 796)` }, svgFrente);
    elSvg('rect', {
      x: 0, y: 0, width: anchoP, height: 50, rx: 25,
      fill: 'rgba(15, 23, 42, 0.92)', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': '2',
    }, pildoraEl);
    elSvg('circle', { cx: 28, cy: 25, r: 8, fill: colorPuntoPildora }, pildoraEl);
    const txtP = elSvg('text', {
      x: 48, y: 34, fill: '#F8FAFC',
      'font-family': 'sans-serif', 'font-weight': '800', 'font-size': '28',
    }, pildoraEl);
    txtP.textContent = etiquetaPildora;
  }

  return {
    nubes,
    arboles,
    camaraMedio,
    camaraHeroe,
    grupoSol,
    rayosSol,
    grupoSuciedadTecho,
    chorroLlave,
    chorroTambo,
    aguaTambo,
    particulasSuciasTambo,
    flujoHorizontal,
    aguaSuciaDesviador,
    bolaFlotadora,
    hojas,
    aguaTanqueClaro,
    manchasAlgas,
    grupoTanqueClaro,
    grupoCisterna,
    aguaCisterna,
    nubeSedimento,
    chorroDirecto,
    flujoJ,
    boyaFlotante,
    flujoRetorno,
    glowUV,
    bacterias,
    mascota,
    pupilaI,
    pupilaD,
    bocaMascota,
    gotas,
    pildoraEl,
    txtLitros,
    clima,
  };
}

/**
 * Actualiza el diorama 2.5D de forma 100 % determinista en función de t (segundos).
 */
export function actualizarDioramaLluvia(d, t, estado = {}) {
  const {
    camX = 0,
    camY = 0,
    zoom = 1,
    mascotaX = 290,
    mascotaY = 674,
    animo = 'feliz', // 'feliz' | 'alerta' | 'asustada' | 'celebrando'
    suciedadTecho = 0,
    nivelTambo = 0.5,
    turbidezTambo = 0,
    nivelDesviador = 0,
    expulsarHojas = false,
    nivelAlgas = 0,
    transicionCisterna = 0,
    revolverSedimento = 0,
    litrosContador = 1000,
    llaveAbierta = false,
    pulsoPildora = 1,
  } = estado;

  // 1. Nubes con deriva continua
  d.nubes.forEach((n) => {
    const nx = ((n.x + t * n.v) % 860) - 70;
    n.g.setAttribute('transform', `translate(${nx.toFixed(1)}, ${n.y}) scale(${n.s})`);
  });

  // 2. Vaivén suave de árboles
  d.arboles.forEach((a, i) => {
    const ang = Math.sin(t * 1.9 + i * 1.3) * 2.4;
    a.copa.setAttribute('transform', `rotate(${ang.toFixed(2)}, 0, 12)`);
  });

  // 3. Cámara continua (parallax 0.65 en medio, 1.0 en héroe)
  const cx = 360;
  const cy = 580;
  const tHeroe = `translate(${cx}, ${cy}) scale(${zoom.toFixed(4)}) translate(${(-cx + camX).toFixed(1)}, ${(-cy + camY).toFixed(1)})`;
  const zMedio = 1 + (zoom - 1) * 0.72;
  const tMedio = `translate(${cx}, ${cy}) scale(${zMedio.toFixed(4)}) translate(${(-cx + camX * 0.72).toFixed(1)}, ${(-cy + camY * 0.72).toFixed(1)})`;
  d.camaraHeroe.setAttribute('transform', tHeroe);
  d.camaraMedio.setAttribute('transform', tMedio);

  // 4. Lluvia diagonal en frente
  if (d.clima === 'lluvia') {
    d.gotas.forEach((g) => {
      const yAct = (g.gy + t * g.vel) % 1320 - 20;
      const xAct = g.gx - (yAct - g.gy) * 0.14;
      g.linea.setAttribute('x1', xAct.toFixed(1));
      g.linea.setAttribute('y1', yAct.toFixed(1));
      g.linea.setAttribute('x2', (xAct - 5).toFixed(1));
      g.linea.setAttribute('y2', (yAct + g.largo).toFixed(1));
    });
  }

  // 5. Techo sucio + Tambo
  d.grupoSuciedadTecho.setAttribute('opacity', lim(suciedadTecho).toFixed(2));
  const hAguaTambo = 18 + lim(nivelTambo) * 82;
  d.aguaTambo.setAttribute('y', (702 - hAguaTambo).toFixed(1));
  d.aguaTambo.setAttribute('height', hAguaTambo.toFixed(1));
  d.aguaTambo.setAttribute('fill', turbidezTambo > 0.35 ? '#8B5A2B' : '#38BDF8');
  d.chorroTambo.setAttribute('fill', turbidezTambo > 0.35 ? '#9A6736' : '#38BDF8');
  d.particulasSuciasTambo.setAttribute('opacity', lim(turbidezTambo).toFixed(2));

  // 6. Desviador de primeras lluvias (bola flotadora sube con nivelDesviador)
  const hDesv = 12 + lim(nivelDesviador) * 140;
  d.aguaSuciaDesviador.setAttribute('y', (701 - hDesv).toFixed(1));
  d.aguaSuciaDesviador.setAttribute('height', hDesv.toFixed(1));
  d.bolaFlotadora.setAttribute('cy', (694 - hDesv).toFixed(1));
  d.flujoHorizontal.setAttribute('stroke-dashoffset', (-t * 70).toFixed(1));

  // 7. Hojas rebotando en malla
  d.hojas.forEach((h, i) => {
    const ciclo = (t * 0.85 + i * 0.22) % 1;
    let hx;
    let hy;
    let rot;
    if (expulsarHojas) {
      if (ciclo < 0.45) {
        hx = mezclar(362, 404, ciclo / 0.45);
        hy = mezclar(516, 546, ciclo / 0.45);
      } else {
        const u = (ciclo - 0.45) / 0.55;
        hx = mezclar(404, 442, u);
        hy = mezclar(546, 694, u * u);
      }
      rot = ciclo * 240 + i * 45;
    } else {
      hx = mezclar(350, 448, ciclo);
      hy = 544 + Math.sin(ciclo * 12 + i) * 5;
      rot = ciclo * 180;
    }
    h.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)}) rotate(${rot.toFixed(1)})`);
  });

  // 8. Algas en tanque claro y transición a cisterna negra
  d.manchasAlgas.setAttribute('opacity', lim(nivelAlgas).toFixed(2));
  d.aguaTanqueClaro.setAttribute('fill', nivelAlgas > 0.4 ? '#65A30D' : '#38BDF8');
  if (transicionCisterna > 0) {
    d.grupoTanqueClaro.setAttribute('opacity', (1 - lim(transicionCisterna)).toFixed(2));
    d.grupoCisterna.setAttribute('opacity', lim(transicionCisterna).toFixed(2));
  }

  // 9. Sedimento revuelto vs entrada calmada en J
  d.chorroDirecto.setAttribute('opacity', revolverSedimento > 0.05 ? '0.88' : '0');
  d.nubeSedimento.setAttribute('opacity', lim(revolverSedimento).toFixed(2));
  if (revolverSedimento > 0.05) {
    const vib = Math.sin(t * 14) * 3;
    d.nubeSedimento.setAttribute('transform', `translate(${vib.toFixed(1)}, ${(-revolverSedimento * 18).toFixed(1)})`);
  }
  d.flujoJ.setAttribute('stroke-dashoffset', (-t * 65).toFixed(1));

  // 10. Boya flotante con balanceo suave + flujo de retorno + brillo UV
  const bobBoya = Math.sin(t * 3.1) * 4.5;
  d.boyaFlotante.setAttribute('transform', `translate(0, ${bobBoya.toFixed(1)})`);
  d.flujoRetorno.setAttribute('stroke-dashoffset', (-t * 75).toFixed(1));
  d.glowUV.setAttribute('opacity', (0.28 + 0.24 * Math.sin(t * 6.5)).toFixed(2));

  // 11. Bacterias nadando en lupa
  d.bacterias.forEach((b) => {
    const ox = Math.sin(t * 2.8 + b.fase) * 14;
    const oy = Math.cos(t * 2.3 + b.fase * 1.4) * 10;
    const ang = Math.sin(t * 3.2 + b.fase) * 28;
    b.gb.setAttribute('transform', `translate(${(b.bx + ox).toFixed(1)}, ${(b.by + oy).toFixed(1)}) rotate(${ang.toFixed(1)})`);
  });

  // 12. Contador de litros en Beat 9
  if (d.txtLitros) {
    d.txtLitros.textContent = `${Math.round(litrosContador).toLocaleString('es-ES')} L`;
  }

  // 13. Llave abierta en cocina
  d.chorroLlave.setAttribute('opacity', llaveAbierta ? (0.75 + 0.2 * Math.sin(t * 18)).toFixed(2) : '0');

  // 14. Mascota viva (respiración + salto sutil + expresión)
  const salto = animo === 'celebrando' ? Math.abs(Math.sin(t * 6.5)) * 12 : Math.sin(t * 3.2) * 2.5;
  d.mascota.setAttribute('transform', `translate(${mascotaX.toFixed(1)}, ${(mascotaY - salto).toFixed(1)})`);
  if (animo === 'asustada' || animo === 'alerta') {
    d.bocaMascota.setAttribute('d', 'M-6,6 Q0,1 6,6');
  } else {
    d.bocaMascota.setAttribute('d', 'M-8,2 Q0,10 8,2');
  }

  // 15. Pulso sutil de la píldora
  if (d.pildoraEl) {
    d.pildoraEl.setAttribute('opacity', lim(pulsoPildora).toFixed(2));
  }
}
