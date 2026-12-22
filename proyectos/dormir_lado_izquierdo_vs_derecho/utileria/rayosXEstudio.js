// Ilustración vectorial editorial de estudio (100% animable en código, 0 imágenes estáticas).
// Muestra un cuerpo humano real durmiendo de lado sobre su cama (con pliegues, almohada comprimida,
// brazo articulado, columna, costillas, diafragma) + lente médica de Rayos X con barrido de escáner,
// esófago continuo hasta la garganta, estómago en forma de J con pared doble y líquido ácido horizontal.
import { svgEl, crearGrupoPapel, posicionarGrupo, textoSvg } from '@libreria/papel2d/index.js';

let _idXray = 0;

function calcPathAcido(nivelY, tSeg, amp = 3.2) {
  const x0 = -180;
  const x1 = 180;
  const yMax = 210;
  const f = tSeg * 2.1;
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const x = x0 + (x1 - x0) * u;
    const y = nivelY + Math.sin(f + u * Math.PI * 3) * amp + Math.cos(f * 0.65 - u * Math.PI * 2) * (amp * 0.4);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M ${pts[0]} L ${pts.slice(1).join(' L ')} L ${x1},${yMax} L ${x0},${yMax} Z`;
}

// Geometría anatómica del estómago en J en coordenadas locales (centro ~0,0).
const PATH_EST_EXT = [
  'M 6,-78',
  'L 6,-34',
  'C -18,-62 -68,-54 -76,-8',
  'C -84,38 -56,90 -4,98',
  'C 36,104 72,80 82,42',
  'C 88,20 78,2 60,2',
  'C 42,2 38,24 24,36',
  'C 10,48 -10,46 -18,28',
  'C -26,10 -20,-18 22,-36',
  'L 26,-78',
  'Z',
].join(' ');

export function crearEscenaDormirRayosX(padre, {
  x = 360,
  y = 595,
  escala = 1.0,
} = {}) {
  _idXray += 1;
  const id = _idXray;
  const idClipEst = `vc-rx-est-${id}`;
  const idClipLente = `vc-rx-lente-${id}`;
  const idGradFondo = `vc-rx-bg-${id}`;
  const idGradPiel = `vc-rx-piel-${id}`;
  const idGradCuerpo = `vc-rx-cuerpo-${id}`;
  const idGradAcido = `vc-rx-acido-${id}`;
  const idGradCama = `vc-rx-cama-${id}`;
  const idGradManta = `vc-rx-manta-${id}`;
  const idGradScan = `vc-rx-scan-${id}`;
  const idGlow = `vc-rx-glow-${id}`;

  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);

  const defs = svgEl('defs', {}, svg);

  // Degradado suave del fondo de lente de Rayos X
  const gBg = svgEl('radialGradient', { id: idGradFondo, cx: '46%', cy: '44%', r: '62%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#102A43', 'stop-opacity': '0.96' }, gBg);
  svgEl('stop', { offset: '70%', 'stop-color': '#091829', 'stop-opacity': '0.97' }, gBg);
  svgEl('stop', { offset: '100%', 'stop-color': '#050D17', 'stop-opacity': '0.99' }, gBg);

  // Volumen de piel cálida
  const gPiel = svgEl('linearGradient', { id: idGradPiel, x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#F5D0B5' }, gPiel);
  svgEl('stop', { offset: '100%', 'stop-color': '#DCA480' }, gPiel);

  // Volumen de pijama/torso editorial
  const gradCuerpo = svgEl('linearGradient', { id: idGradCuerpo, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#475569' }, gradCuerpo);
  svgEl('stop', { offset: '100%', 'stop-color': '#1E293B' }, gradCuerpo);

  // Ácido gástrico con volumen luminoso
  const gAcido = svgEl('linearGradient', { id: idGradAcido, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#FEF08A', 'stop-opacity': '0.96' }, gAcido);
  svgEl('stop', { offset: '32%', 'stop-color': '#FB923C', 'stop-opacity': '0.97' }, gAcido);
  svgEl('stop', { offset: '100%', 'stop-color': '#B91C1C', 'stop-opacity': '0.99' }, gAcido);

  // Colchón y madera
  const gCama = svgEl('linearGradient', { id: idGradCama, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#F8FAFC' }, gCama);
  svgEl('stop', { offset: '100%', 'stop-color': '#CBD5E1' }, gCama);

  // Manta textil
  const gManta = svgEl('linearGradient', { id: idGradManta, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#334155' }, gManta);
  svgEl('stop', { offset: '100%', 'stop-color': '#0F172A' }, gManta);

  // Línea de escaneo médico
  const gScan = svgEl('linearGradient', { id: idGradScan, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#38BDF8', 'stop-opacity': '0' }, gScan);
  svgEl('stop', { offset: '50%', 'stop-color': '#7DD3FC', 'stop-opacity': '0.28' }, gScan);
  svgEl('stop', { offset: '100%', 'stop-color': '#38BDF8', 'stop-opacity': '0' }, gScan);

  // Glow sutil para bordes de rayos X
  const flt = svgEl('filter', { id: idGlow, x: '-25%', y: '-25%', width: '150%', height: '150%' }, defs);
  svgEl('feGaussianBlur', { stdDeviation: '4.5', result: 'blur' }, flt);
  const fMerge = svgEl('feMerge', {}, flt);
  svgEl('feMergeNode', { in: 'blur' }, fMerge);
  svgEl('feMergeNode', { in: 'SourceGraphic' }, fMerge);

  // Clips
  const clipEst = svgEl('clipPath', { id: idClipEst }, defs);
  svgEl('path', { d: PATH_EST_EXT }, clipEst);

  const clipLente = svgEl('clipPath', { id: idClipLente }, defs);
  svgEl('rect', { x: -102, y: -158, width: 204, height: 294, rx: 92 }, clipLente);

  const gRaiz = crearGrupoPapel(svg, null, { x, y, escala });

  // --- CAMA REALISTA (siempre horizontal = referencia de gravedad) ---
  const gCamaCont = svgEl('g', { opacity: '0' }, gRaiz);
  // Sombra suave bajo el colchón
  svgEl('ellipse', { cx: 0, cy: 172, rx: 288, ry: 15, fill: 'rgba(2, 6, 23, 0.55)' }, gCamaCont);
  // Estructura de madera
  svgEl('rect', { x: -292, y: 146, width: 584, height: 24, rx: 8, fill: '#78350F', stroke: '#0F172A', 'stroke-width': 3 }, gCamaCont);
  // Colchón acolchado con costura
  svgEl('rect', { x: -286, y: 108, width: 572, height: 42, rx: 14, fill: `url(#${idGradCama})`, stroke: '#0F172A', 'stroke-width': 3 }, gCamaCont);
  svgEl('line', { x1: -268, y1: 129, x2: 268, y2: 129, stroke: 'rgba(100,116,139,0.35)', 'stroke-width': 2, 'stroke-dasharray': '8 8' }, gCamaCont);
  // Almohada mullida que se mueve al lado de la cabeza
  const gAlmohada = svgEl('g', {}, gCamaCont);
  svgEl('path', {
    d: 'M -52,0 C -58,-18 -38,-32 0,-30 C 38,-32 58,-18 52,0 C 56,14 38,22 0,20 C -38,22 -56,14 -52,0 Z',
    fill: '#FEF3C7',
    stroke: '#0F172A',
    'stroke-width': 3,
  }, gAlmohada);
  svgEl('path', { d: 'M -28,-12 Q 0,-4 28,-12', fill: 'none', stroke: 'rgba(146,64,14,0.2)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gAlmohada);

  // --- CUERPO HUMANO ANATÓMICO (rotación: 0 = pie, +88 = lado derecho, -88 = lado izquierdo) ---
  const gCuerpo = svgEl('g', {}, gRaiz);

  // Sombra proyectada del torso sobre la cama
  svgEl('ellipse', { cx: 0, cy: 10, rx: 108, ry: 174, fill: 'rgba(0,0,0,0.28)' }, gCuerpo);

  // Brazo izquierdo y derecho en postura natural de descanso (unidos al hombro)
  const gBrazos = svgEl('g', {}, gCuerpo);
  // Brazo derecho
  svgEl('path', {
    d: 'M 88,-136 C 122,-112 132,-42 122,22 C 118,46 102,52 92,38 L 88,-40 Z',
    fill: `url(#${idGradCuerpo})`,
    stroke: '#0F172A',
    'stroke-width': 3,
    'stroke-linejoin': 'round',
  }, gBrazos);
  // Brazo izquierdo
  svgEl('path', {
    d: 'M -88,-136 C -122,-112 -132,-42 -122,22 C -118,46 -102,52 -92,38 L -88,-40 Z',
    fill: `url(#${idGradCuerpo})`,
    stroke: '#0F172A',
    'stroke-width': 3,
    'stroke-linejoin': 'round',
  }, gBrazos);

  // Torso anatómico con hombros redondeados, pecho, cintura y cadera real
  svgEl('path', {
    d: [
      'M -34,-176',
      'C -76,-172 -106,-146 -106,-108',
      'C -106,-54 -94,-8 -88,36',
      'C -84,74 -102,118 -96,154',
      'L 96,154',
      'C 102,118 84,74 88,36',
      'C 94,-8 106,-54 106,-108',
      'C 106,-146 76,-172 34,-176',
      'Z',
    ].join(' '),
    fill: `url(#${idGradCuerpo})`,
    stroke: '#0F172A',
    'stroke-width': 3.5,
    'stroke-linejoin': 'round',
  }, gCuerpo);

  // Manta inferior cubriendo la cadera con pliegues suaves
  svgEl('path', {
    d: 'M -104,116 Q -42,102 0,118 Q 46,132 104,112 L 106,164 L -106,164 Z',
    fill: `url(#${idGradManta})`,
    stroke: '#0F172A',
    'stroke-width': 3,
    'stroke-linejoin': 'round',
  }, gCuerpo);

  // Cuello real conectado a clavículas y base del cráneo
  svgEl('path', {
    d: 'M -24,-214 L 24,-214 L 30,-168 C 12,-158 -12,-158 -30,-168 Z',
    fill: `url(#${idGradPiel})`,
    stroke: '#0F172A',
    'stroke-width': 3,
    'stroke-linejoin': 'round',
  }, gCuerpo);
  // Sombra suave bajo el mentón
  svgEl('ellipse', { cx: 0, cy: -206, rx: 20, ry: 7, fill: 'rgba(124,45,18,0.22)' }, gCuerpo);

  // Cabeza anatómica estilizada con orejas, cabello, nariz y ojos cerrados relajados
  const gCabeza = svgEl('g', { transform: 'translate(0, -248)' }, gCuerpo);
  svgEl('ellipse', { cx: -42, cy: 4, rx: 8, ry: 12, fill: '#E8B594', stroke: '#0F172A', 'stroke-width': 2.5 }, gCabeza);
  svgEl('ellipse', { cx: 42, cy: 4, rx: 8, ry: 12, fill: '#E8B594', stroke: '#0F172A', 'stroke-width': 2.5 }, gCabeza);
  svgEl('path', {
    d: 'M -40,-8 C -42,-42 -22,-54 0,-54 C 22,-54 42,-42 40,-8 C 40,22 24,44 0,46 C -24,44 -40,22 -40,-8 Z',
    fill: `url(#${idGradPiel})`,
    stroke: '#0F172A',
    'stroke-width': 3.2,
  }, gCabeza);
  // Cabello con volumen natural
  svgEl('path', {
    d: 'M -40,-6 C -44,-44 -20,-58 0,-58 C 24,-58 44,-42 40,-6 C 28,-22 10,-28 -10,-24 C -24,-20 -34,-14 -40,-6 Z',
    fill: '#29201C',
    stroke: '#0F172A',
    'stroke-width': 2.5,
  }, gCabeza);
  // Cejas, ojos cerrados durmiendo, nariz suave y boca
  svgEl('path', { d: 'M -24,-10 Q -16,-14 -8,-10', fill: 'none', stroke: '#4A372E', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, gCabeza);
  svgEl('path', { d: 'M 8,-10 Q 16,-14 24,-10', fill: 'none', stroke: '#4A372E', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, gCabeza);
  svgEl('path', { d: 'M -24,0 Q -16,6 -8,0', fill: 'none', stroke: '#1E1B18', 'stroke-width': 3, 'stroke-linecap': 'round' }, gCabeza);
  svgEl('path', { d: 'M 8,0 Q 16,6 24,0', fill: 'none', stroke: '#1E1B18', 'stroke-width': 3, 'stroke-linecap': 'round' }, gCabeza);
  svgEl('path', { d: 'M 0,2 L -3,16 Q 0,19 4,16', fill: 'none', stroke: 'rgba(124,45,18,0.45)', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, gCabeza);
  svgEl('path', { d: 'M -10,28 Q 0,32 10,28', fill: 'none', stroke: 'rgba(124,45,18,0.55)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, gCabeza);
  // Mejillas cálidas sutiles
  svgEl('ellipse', { cx: -22, cy: 14, rx: 7, ry: 4, fill: 'rgba(225,29,72,0.16)' }, gCabeza);
  svgEl('ellipse', { cx: 22, cy: 14, rx: 7, ry: 4, fill: 'rgba(225,29,72,0.16)' }, gCabeza);

  // --- LENTE MÉDICA DE RAYOS X (recortada, con brillo cian suave y barrido de escáner) ---
  svgEl('rect', {
    x: -102,
    y: -158,
    width: 204,
    height: 294,
    rx: 92,
    fill: `url(#${idGradFondo})`,
    stroke: '#38BDF8',
    'stroke-width': 3.5,
    filter: `url(#${idGlow})`,
  }, gCuerpo);

  const gRayos = svgEl('g', { 'clip-path': `url(#${idClipLente})` }, gCuerpo);

  // Columna vertebral trasera sutil (vértebras)
  for (let i = 0; i < 9; i++) {
    svgEl('rect', {
      x: -12,
      y: -146 + i * 28,
      width: 24,
      height: 18,
      rx: 6,
      fill: 'rgba(148,163,184,0.12)',
    }, gRayos);
  }

  // Costillas curvas en ambos lados
  const gCostillas = svgEl('g', { fill: 'none', stroke: 'rgba(186,230,253,0.22)', 'stroke-width': 6, 'stroke-linecap': 'round' }, gRayos);
  for (let i = 0; i < 4; i++) {
    const cy = -126 + i * 24;
    const rx = 86 - i * 4;
    svgEl('path', { d: `M -${rx},${cy + 14} Q -${rx * 0.45},${cy - 10} -10,${cy + 4}` }, gCostillas);
    svgEl('path', { d: `M ${rx},${cy + 14} Q ${rx * 0.45},${cy - 10} 10,${cy + 4}` }, gCostillas);
  }

  // Arco del diafragma separando tórax y abdomen
  svgEl('path', {
    d: 'M -98,-26 Q -42,-50 0,-36 Q 42,-50 98,-26',
    fill: 'none',
    stroke: 'rgba(56,189,248,0.28)',
    'stroke-width': 3,
    'stroke-dasharray': '6 6',
  }, gRayos);

  // --- SISTEMA DIGESTIVO INTERNO (esófago continuo -> esfínter -> estómago en J) ---
  const gDig = svgEl('g', { transform: 'translate(6, 18)' }, gRayos);

  // Esófago con anillos sutiles subiendo desde el estómago hasta la garganta (-210)
  svgEl('rect', { x: 4, y: -222, width: 22, height: 156, rx: 11, fill: '#0C1E33', stroke: '#7DD3FC', 'stroke-width': 3 }, gDig);
  for (let i = 0; i < 5; i++) {
    svgEl('line', { x1: 8, y1: -190 + i * 26, x2: 22, y2: -190 + i * 26, stroke: 'rgba(125,211,252,0.28)', 'stroke-width': 2 }, gDig);
  }

  // Contorno exterior del estómago (doble pared con profundidad)
  svgEl('path', {
    d: PATH_EST_EXT,
    fill: '#0C1E33',
    stroke: '#38BDF8',
    'stroke-width': 9,
    'stroke-linejoin': 'round',
    opacity: '0.42',
  }, gDig);
  svgEl('path', {
    d: PATH_EST_EXT,
    fill: '#0B1726',
    stroke: '#7DD3FC',
    'stroke-width': 3.5,
    'stroke-linejoin': 'round',
  }, gDig);

  // Líquido ácido recortado y CONTRA-ROTADO para permanecer SIEMPRE HORIZONTAL
  const gClipEst = svgEl('g', { 'clip-path': `url(#${idClipEst})` }, gDig);
  const gLiq = svgEl('g', {}, gClipEst);
  const pathLiq = svgEl('path', { fill: `url(#${idGradAcido})` }, gLiq);
  const menisco = svgEl('line', { x1: -180, x2: 180, y1: 0, y2: 0, stroke: '#FEF9C3', 'stroke-width': 3.2, opacity: '0.92' }, gLiq);

  const burbujas = [];
  for (let i = 0; i < 5; i++) {
    const b = svgEl('circle', { r: 3.2 + (i % 2) * 1.6, fill: '#FEF9C3', opacity: '0.78' }, gLiq);
    burbujas.push({ el: b, fase: i * 1.07, dx: -38 + i * 19 });
  }

  // Reflujo luminoso subiendo por el esófago hacia la garganta
  const gReflujo = svgEl('g', { opacity: '0' }, gDig);
  svgEl('rect', { x: 8, y: -214, width: 14, height: 170, rx: 7, fill: 'rgba(251,146,60,0.62)' }, gReflujo);
  const gotas = [];
  for (let i = 0; i < 5; i++) {
    const el = svgEl('circle', { cx: 15, cy: -60, r: 4.2, fill: '#FEF08A' }, gReflujo);
    gotas.push({ el, fase: i * 0.21 });
  }

  // Esfínter esofágico inferior (anillo indicador verde/rojo)
  const anilloEEI = svgEl('circle', {
    cx: 15,
    cy: -48,
    r: 15,
    fill: 'none',
    stroke: '#34D399',
    'stroke-width': 3.2,
    'stroke-dasharray': '5 4',
  }, gDig);

  // Reflejo húmedo lateral sutil en la curvatura mayor del estómago
  svgEl('path', {
    d: 'M -62,-6 C -66,30 -44,68 -10,76',
    fill: 'none',
    stroke: 'rgba(255,255,255,0.22)',
    'stroke-width': 4,
    'stroke-linecap': 'round',
  }, gDig);

  // Barra de escaneo médico animada
  const scanBar = svgEl('rect', {
    x: -108,
    y: -140,
    width: 216,
    height: 36,
    fill: `url(#${idGradScan})`,
  }, gRayos);

  // Marco de cristal sutil superior
  svgEl('rect', {
    x: -94,
    y: -150,
    width: 188,
    height: 278,
    rx: 84,
    fill: 'none',
    stroke: 'rgba(255,255,255,0.12)',
    'stroke-width': 2,
  }, gCuerpo);

  // Etiqueta clara de postura (NO rota con el cuerpo)
  const gTag = svgEl('g', { transform: 'translate(0, 212)' }, gRaiz);
  const pillTag = svgEl('rect', { x: -242, y: -22, width: 484, height: 44, rx: 22, fill: 'rgba(9,24,41,0.92)', stroke: '#38BDF8', 'stroke-width': 2.8 }, gTag);
  const txtTag = textoSvg(gTag, 'VISTA: DE PIE', { x: 0, y: 8, fs: 20, peso: 900, color: '#F8FAFC' });

  // Flecha de gravedad fija vertical
  const gGrav = svgEl('g', { transform: 'translate(274, -40)' }, gRaiz);
  svgEl('line', { x1: 0, y1: -44, x2: 0, y2: 36, stroke: 'rgba(203,213,225,0.8)', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, gGrav);
  svgEl('path', { d: 'M -8,24 L 0,38 L 8,24', fill: 'none', stroke: 'rgba(203,213,225,0.8)', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gGrav);
  textoSvg(gGrav, 'GRAVEDAD', { x: 0, y: -56, fs: 11, color: 'rgba(203,213,225,0.8)', peso: 800 });

  return {
    svg,
    actualizar({
      px = x,
      py = y,
      esc = escala,
      anguloDeg = 0, // 0 = pie | +88 = lado derecho | -88 = lado izquierdo
      nivelY = 18,
      reflujo = 0,
      mostrarCama = false,
      etiqueta = '',
      colorBordeTag = '#38BDF8',
      tSeg = 0,
      opacidad = 1,
    } = {}) {
      posicionarGrupo(gRaiz, { x: px, y: py, escala: esc, opacidad });
      const offsetCamaY = mostrarCama ? 14 : 42;
      gCuerpo.setAttribute('transform', `translate(0, ${offsetCamaY}) rotate(${anguloDeg.toFixed(2)})`);
      gCamaCont.setAttribute('opacity', mostrarCama ? '1' : '0');
      // Coloca la almohada exactamente debajo de la cabeza según el lado
      gAlmohada.setAttribute('transform', `translate(${anguloDeg >= 0 ? 228 : -228}, 92)`);

      // Contra-rotamos el líquido para que la superficie libre sea SIEMPRE horizontal
      gLiq.setAttribute('transform', `rotate(${(-anguloDeg).toFixed(2)})`);
      pathLiq.setAttribute('d', calcPathAcido(nivelY, tSeg, 3.2 + reflujo * 2.2));
      menisco.setAttribute('y1', nivelY.toFixed(1));
      menisco.setAttribute('y2', nivelY.toFixed(1));

      for (const b of burbujas) {
        const pr = (tSeg * 0.48 + b.fase) % 1;
        b.el.setAttribute('cx', (b.dx + Math.sin(tSeg * 2.3 + b.fase) * 4.5).toFixed(1));
        b.el.setAttribute('cy', (nivelY + 46 - pr * 42).toFixed(1));
        b.el.setAttribute('opacity', (0.3 + (1 - pr) * 0.58).toFixed(2));
      }

      gReflujo.setAttribute('opacity', reflujo.toFixed(2));
      if (reflujo > 0.02) {
        for (const gt of gotas) {
          const pr = (tSeg * 1.05 + gt.fase) % 1;
          gt.el.setAttribute('cy', (-54 - pr * 158).toFixed(1));
          gt.el.setAttribute('cx', (15 + Math.sin(tSeg * 4.5 + gt.fase * 9) * 3).toFixed(1));
          gt.el.setAttribute('opacity', (Math.sin(pr * Math.PI) * 0.95).toFixed(2));
        }
      }

      // Barrido suave vertical del escáner médico
      const scanY = -150 + ((tSeg * 65) % 270);
      scanBar.setAttribute('y', scanY.toFixed(1));

      anilloEEI.setAttribute('stroke', reflujo > 0.25 ? '#F87171' : '#34D399');
      anilloEEI.setAttribute('r', (14 + Math.sin(tSeg * 5) * (reflujo > 0.25 ? 2.5 : 0.8)).toFixed(1));

      if (etiqueta) {
        txtTag.textContent = etiqueta;
        pillTag.setAttribute('stroke', colorBordeTag);
      }
    },
  };
}
