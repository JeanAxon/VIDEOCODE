// Utilería anatómica exacta en SVG para dormir_lado_izquierdo_vs_derecho.
// Modela la forma real en "J" del estómago, el esfínter esofágico inferior (EEI)
// y la física de gravedad: la superficie libre del ácido SIEMPRE es horizontal
// respecto a la pantalla, independientemente de la rotación del torso.
import { svgEl, crearGrupoPapel, posicionarGrupo, textoSvg } from '@libreria/papel2d/index.js';

export const PALETA_SALUD = {
  crema: '#F4EFE6',
  cremaOsc: '#E8E0D1',
  tinta: '#1C1917',
  tintaSuave: '#4A433D',
  acido: '#E85D04',
  acidoClaro: '#FF9E00',
  acidoOsc: '#B91C1C',
  esofago: '#F2C6B4',
  estomagoPared: '#E79F89',
  estomagoInterior: '#FFF7ED',
  verdeOk: '#15803D',
  verdeSuave: '#DCFCE7',
  rojoAlerta: '#B91C1C',
  rojoSuave: '#FEE2E2',
  azulNoche: '#1E293B',
  azulSuave: '#3B82F6',
  azulCielo: '#DBEAFE',
  dorado: '#D97706',
  sabana: '#E2E8F0',
  madera: '#92400E',
};

let _contadorClip = 0;

// Contorno anatómico limpio y reconocible del estómago en forma de "J" (coordenadas locales).
// Esófago entra arriba-medial (x=+18..-2); fundus redondeado arriba-izquierda;
// curvatura mayor ancha bajando hacia el fondo; antro y salida pilórica hacia la derecha.
const PATH_ESTOMAGO = [
  'M 8,-144',
  'L 8,-68',
  'C -18,-98 -88,-94 -102,-32',
  'C -116,32 -88,108 -14,122',
  'C 42,132 96,104 114,52',
  'C 122,28 112,4 88,2',
  'C 62,0 56,28 38,44',
  'C 22,58 -4,56 -16,36',
  'C -28,16 -22,-22 28,-54',
  'L 36,-144',
  'Z',
].join(' ');

const PATH_ESOFAGO_INTERNO = 'M 11,-144 L 11,-50 L 33,-50 L 33,-144 Z';

// Polígono del líquido en coordenadas del mundo (horizontal) recortado por clipPath del estómago.
function calcularPathLiquido(nivelY, tSeg, amplitud = 5) {
  const xIzq = -220;
  const xDer = 220;
  const fondo = 240;
  const fase = tSeg * 2.4;
  const pts = [];
  const pasos = 18;
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos;
    const x = xIzq + (xDer - xIzq) * u;
    const onda = Math.sin(fase + u * Math.PI * 3) * amplitud + Math.cos(fase * 0.7 - u * Math.PI * 2) * (amplitud * 0.45);
    pts.push(`${x.toFixed(1)},${(nivelY + onda).toFixed(1)}`);
  }
  return `M ${pts[0]} L ${pts.slice(1).join(' L ')} L ${xDer},${fondo} L ${xIzq},${fondo} Z`;
}

export function poblarFondoSalud(capas, { modo = 'crema', semilla = 1 } = {}) {
  const esNoche = modo === 'noche';
  const colorFondo = esNoche ? '#131D2E' : PALETA_SALUD.crema;
  const colorLinea = esNoche ? 'rgba(226,232,240,0.06)' : 'rgba(28,25,23,0.055)';
  const colorParticula = esNoche ? 'rgba(255,214,120,0.28)' : 'rgba(232,93,4,0.12)';
  const colorAcento = esNoche ? 'rgba(59,130,246,0.16)' : 'rgba(21,128,61,0.09)';

  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;',
  });
  capas.fondo.appendChild(svg);

  const defs = svgEl('defs', {}, svg);
  const grad = svgEl('linearGradient', { id: `bg-salud-${semilla}`, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': esNoche ? '#0F172A' : '#F8F4EC' }, grad);
  svgEl('stop', { offset: '55%', 'stop-color': colorFondo }, grad);
  svgEl('stop', { offset: '100%', 'stop-color': esNoche ? '#1B2840' : PALETA_SALUD.cremaOsc }, grad);

  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#bg-salud-${semilla})` }, svg);

  // Cuadrícula editorial muy sutil (profundidad limpia)
  const gGrid = svgEl('g', {}, svg);
  for (let x = 60; x < 720; x += 60) {
    svgEl('line', { x1: x, y1: 0, x2: x, y2: 1280, stroke: colorLinea, 'stroke-width': 1 }, gGrid);
  }
  for (let y = 60; y < 1280; y += 60) {
    svgEl('line', { x1: 0, y1: y, x2: 720, y2: y, stroke: colorLinea, 'stroke-width': 1 }, gGrid);
  }

  // Halo suave detrás de la zona héroe + vignette editorial sutil
  svgEl('circle', { cx: 360, cy: 590, r: 320, fill: colorAcento }, svg);
  const radGrad = svgEl('radialGradient', { id: `bg-halo-${semilla}`, cx: '50%', cy: '48%', r: '58%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': esNoche ? 'rgba(255,214,120,0.08)' : 'rgba(255,255,255,0.45)' }, radGrad);
  svgEl('stop', { offset: '100%', 'stop-color': esNoche ? 'rgba(15,23,42,0.42)' : 'rgba(28,25,23,0.09)' }, radGrad);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#bg-halo-${semilla})` }, svg);

  // Motivos editoriales suaves en el fondo para evitar planos vacíos
  const gDeco = svgEl('g', { opacity: esNoche ? '0.26' : '0.16' }, svg);
  svgEl('circle', { cx: 118, cy: 215, r: 92, fill: 'none', stroke: esNoche ? '#93C5FD' : '#B45309', 'stroke-width': 2.5, 'stroke-dasharray': '8 10' }, gDeco);
  svgEl('circle', { cx: 615, cy: 760, r: 120, fill: 'none', stroke: esNoche ? '#FDE68A' : '#15803D', 'stroke-width': 2.5 }, gDeco);

  // Partículas deterministas en capa media
  const svgMedio = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  capas.medio.appendChild(svgMedio);
  const particulas = [];
  for (let i = 0; i < 14; i++) {
    const h = Math.sin((i + 1) * 12.9898 + semilla * 78.233) * 43758.5453;
    const fx = h - Math.floor(h);
    const h2 = Math.sin((i + 3) * 45.164 + semilla * 19.73) * 29482.32;
    const fy = h2 - Math.floor(h2);
    const xBase = 48 + fx * 624;
    const yBase = 240 + fy * 640;
    const r = 3 + (i % 4) * 2.1;
    const el = svgEl('circle', { cx: xBase, cy: yBase, r, fill: colorParticula }, svgMedio);
    particulas.push({ el, xBase, yBase, r, fase: i * 0.9, vel: 14 + (i % 5) * 6 });
  }

  return {
    svg,
    actualizar(tSeg) {
      for (const p of particulas) {
        const y = p.yBase - ((tSeg * p.vel + p.fase * 28) % 620) + 120;
        const x = p.xBase + Math.sin(tSeg * 0.9 + p.fase) * 14;
        const op = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(tSeg * 1.4 + p.fase));
        p.el.setAttribute('cx', x.toFixed(1));
        p.el.setAttribute('cy', y.toFixed(1));
        p.el.setAttribute('opacity', op.toFixed(2));
      }
    },
  };
}

// Crea el estómago en J con física gravitatoria exacta.
// anguloDeg:
//   0   = de pie (ácido en el fondo de la J, EEI arriba y seco)
//  -85  = lado izquierdo (fundus abajo formando bolsillo, EEI arriba y libre)
//  +85  = lado derecho (fundus arriba, EEI sumergido bajo el nivel del ácido -> reflujo)
export function crearEstomagoJ(padre, {
  x = 360,
  y = 580,
  escala = 1.45,
  mostrarEtiquetas = true,
  etiquetaIzq = '',
} = {}) {
  _contadorClip += 1;
  const clipId = `vc-estomago-clip-${_contadorClip}`;
  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);

  const defs = svgEl('defs', {}, svg);
  const clip = svgEl('clipPath', { id: clipId }, defs);
  svgEl('path', { d: PATH_ESTOMAGO }, clip);

  const gradAcido = svgEl('linearGradient', { id: `vc-grad-acido-${_contadorClip}`, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#FF9E00', 'stop-opacity': '0.95' }, gradAcido);
  svgEl('stop', { offset: '45%', 'stop-color': '#E85D04', 'stop-opacity': '0.96' }, gradAcido);
  svgEl('stop', { offset: '100%', 'stop-color': '#B91C1C', 'stop-opacity': '0.98' }, gradAcido);

  const gRaiz = crearGrupoPapel(svg, null, { x, y, escala });

  // Sombra desplazada de papel
  const gSombra = svgEl('g', { transform: 'translate(7, 9)', opacity: '0.16' }, gRaiz);
  svgEl('path', { d: PATH_ESTOMAGO, fill: PALETA_SALUD.tinta }, gSombra);

  // Grupo rotatorio del órgano (anatomía en J)
  const gOrgano = svgEl('g', {}, gRaiz);

  // Fondo interior del estómago
  svgEl('path', {
    d: PATH_ESTOMAGO,
    fill: PALETA_SALUD.estomagoInterior,
    stroke: PALETA_SALUD.estomagoPared,
    'stroke-width': 13,
    'stroke-linejoin': 'round',
  }, gOrgano);

  // Contorno de tinta exterior
  svgEl('path', {
    d: PATH_ESTOMAGO,
    fill: 'none',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 5.5,
    'stroke-linejoin': 'round',
  }, gOrgano);

  // Capa interior recortada con la forma del estómago
  const gClip = svgEl('g', { 'clip-path': `url(#${clipId})` }, gOrgano);

  // Grupo contra-rotado para que el líquido SIEMPRE se mantenga horizontal
  const gLiquido = svgEl('g', {}, gClip);
  const pathLiquido = svgEl('path', { fill: `url(#vc-grad-acido-${_contadorClip})` }, gLiquido);
  const lineaSuperficie = svgEl('line', {
    x1: -200,
    x2: 200,
    y1: 0,
    y2: 0,
    stroke: '#FFF3C4',
    'stroke-width': 3.5,
    opacity: '0.8',
  }, gLiquido);

  // Burbujas ácidas dentro del líquido
  const burbujas = [];
  for (let i = 0; i < 6; i++) {
    const b = svgEl('circle', {
      r: 4 + (i % 3) * 2.2,
      fill: '#FFE8A3',
      opacity: '0.72',
    }, gLiquido);
    burbujas.push({ el: b, fase: i * 1.15, dx: -52 + i * 21 });
  }

  // Esófago en la parte superior para efecto de reflujo / ardor
  const gReflujo = svgEl('g', { opacity: '0' }, gOrgano);
  svgEl('path', {
    d: PATH_ESOFAGO_INTERNO,
    fill: 'rgba(232,93,4,0.48)',
  }, gReflujo);
  const gotasReflujo = [];
  for (let i = 0; i < 5; i++) {
    const g = svgEl('circle', { r: 4.5 + (i % 2) * 1.8, fill: '#E85D04' }, gReflujo);
    gotasReflujo.push({ el: g, fase: i * 0.22, x: 20 + (i % 2) * 8 });
  }

  // Anillo muscular: Esfínter esofágico inferior (EEI) en (x=24, y=-54)
  const gValvula = svgEl('g', { transform: 'translate(24, -55)' }, gOrgano);
  const valvulaIzq = svgEl('rect', { x: -16, y: -6, width: 14, height: 12, rx: 5, fill: '#C2410C', stroke: PALETA_SALUD.tinta, 'stroke-width': 2.6 }, gValvula);
  const valvulaDer = svgEl('rect', { x: 2, y: -6, width: 14, height: 12, rx: 5, fill: '#C2410C', stroke: PALETA_SALUD.tinta, 'stroke-width': 2.6 }, gValvula);

  // Anillo indicador del punto de entrada (EEI) para lectura clara
  const anilloEEI = svgEl('circle', {
    cx: 24,
    cy: -55,
    r: 22,
    fill: 'none',
    stroke: PALETA_SALUD.verdeOk,
    'stroke-width': 3.5,
    'stroke-dasharray': '6 5',
    opacity: '0.85',
  }, gOrgano);

  // Flecha de gravedad siempre vertical en pantalla (NO rota con el órgano)
  const gGrav = svgEl('g', { transform: 'translate(168, -28)' }, gRaiz);
  svgEl('line', { x1: 0, y1: -36, x2: 0, y2: 34, stroke: PALETA_SALUD.tintaSuave, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gGrav);
  svgEl('path', { d: 'M -9,22 L 0,36 L 9,22', fill: 'none', stroke: PALETA_SALUD.tintaSuave, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gGrav);
  textoSvg(gGrav, 'GRAVEDAD', { x: 0, y: -46, fs: 13, color: PALETA_SALUD.tintaSuave, peso: 800 });

  // Etiqueta opcional fija (no rota)
  let txtEstado = null;
  if (mostrarEtiquetas) {
    txtEstado = textoSvg(gRaiz, etiquetaIzq, {
      x: 0,
      y: 158,
      fs: 19,
      peso: 900,
      color: PALETA_SALUD.tinta,
      trazo: '#FFFFFF',
      grosorTrazo: 5,
    });
  }

  return {
    svg,
    gRaiz,
    actualizar({
      px = x,
      py = y,
      esc = escala,
      anguloDeg = 0,
      nivelY = 22,
      aperturaValvula = 0, // 0 cerrada, 1 abierta (relajada)
      reflujo = 0,         // 0 nada, 1 reflujo activo subiendo por esófago
      tSeg = 0,
      opacidad = 1,
      estadoTexto = '',
      estadoColor = PALETA_SALUD.tinta,
      mostrarGrav = true,
    } = {}) {
      posicionarGrupo(gRaiz, { x: px, y: py, escala: esc, opacidad });
      gOrgano.setAttribute('transform', `rotate(${anguloDeg.toFixed(2)})`);
      // Contra-rotamos el líquido para mantener su superficie horizontal real
      gLiquido.setAttribute('transform', `rotate(${(-anguloDeg).toFixed(2)})`);

      const dLiq = calcularPathLiquido(nivelY, tSeg, 4.5 + reflujo * 3.5);
      pathLiquido.setAttribute('d', dLiq);
      lineaSuperficie.setAttribute('y1', nivelY.toFixed(1));
      lineaSuperficie.setAttribute('y2', nivelY.toFixed(1));

      for (const b of burbujas) {
        const prog = ((tSeg * 0.45 + b.fase) % 1);
        const by = nivelY + 72 - prog * 68;
        const bx = b.dx + Math.sin(tSeg * 2.5 + b.fase) * 8;
        b.el.setAttribute('cx', bx.toFixed(1));
        b.el.setAttribute('cy', by.toFixed(1));
        b.el.setAttribute('opacity', (0.28 + (1 - prog) * 0.52).toFixed(2));
      }

      // Apertura de la compuerta (EEI)
      const sep = aperturaValvula * 7.5;
      valvulaIzq.setAttribute('x', (-16 - sep).toFixed(1));
      valvulaDer.setAttribute('x', (2 + sep).toFixed(1));

      // Color del anillo EEI: rojo si sumergido/reflujo, verde si despejado
      anilloEEI.setAttribute('stroke', reflujo > 0.25 ? PALETA_SALUD.rojoAlerta : PALETA_SALUD.verdeOk);
      anilloEEI.setAttribute('r', (21 + Math.sin(tSeg * 5) * (reflujo > 0.25 ? 3 : 1)).toFixed(1));

      // Gotas de reflujo subiendo por el esófago
      gReflujo.setAttribute('opacity', reflujo.toFixed(2));
      if (reflujo > 0.02) {
        for (const g of gotasReflujo) {
          const pr = (tSeg * 1.15 + g.fase) % 1;
          const gy = -56 - pr * 82;
          const gx = g.x + Math.sin(tSeg * 4 + g.fase * 9) * 3;
          g.el.setAttribute('cx', gx.toFixed(1));
          g.el.setAttribute('cy', gy.toFixed(1));
          g.el.setAttribute('opacity', (Math.sin(pr * Math.PI) * 0.95).toFixed(2));
        }
      }

      gGrav.setAttribute('opacity', mostrarGrav ? '1' : '0');
      if (txtEstado && estadoTexto) {
        txtEstado.textContent = estadoTexto;
        txtEstado.setAttribute('fill', estadoColor);
      }
    },
  };
}

// Persona acostada en cama de perfil, con cuello anatómico real conectado al torso,
// brazo/hombro, y opción de cuña elevadora (cabecera inclinada) o dos almohadas que flexionan el cuello.
export function crearPersonaCama(padre, {
  x = 360,
  y = 660,
  escala = 1,
} = {}) {
  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);

  const gRaiz = crearGrupoPapel(svg, null, { x, y, escala });

  // --- ESCENARIO DE DORMITORIO EDITORIAL (profundidad real detrás de la cama) ---
  const gHab = svgEl('g', { opacity: '0.96' }, gRaiz);
  // Zócalo y línea de piso
  svgEl('rect', { x: -340, y: 128, width: 680, height: 18, rx: 4, fill: '#D6C7B2', stroke: PALETA_SALUD.tinta, 'stroke-width': 2.5 }, gHab);
  // Sombra suave de contacto bajo la cama
  svgEl('ellipse', { cx: 0, cy: 146, rx: 255, ry: 12, fill: 'rgba(28,25,23,0.18)' }, gHab);
  // Ventana nocturna cálida al fondo derecho
  svgEl('rect', { x: 86, y: -235, width: 146, height: 174, rx: 14, fill: '#1E293B', stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gHab);
  svgEl('line', { x1: 159, y1: -235, x2: 159, y2: -61, stroke: '#94A3B8', 'stroke-width': 2.5, opacity: '0.5' }, gHab);
  svgEl('line', { x1: 86, y1: -148, x2: 232, y2: -148, stroke: '#94A3B8', 'stroke-width': 2.5, opacity: '0.5' }, gHab);
  // Luna creciente + estrellas
  svgEl('circle', { cx: 126, cy: -190, r: 18, fill: '#FEF3C7' }, gHab);
  svgEl('circle', { cx: 134, cy: -194, r: 16, fill: '#1E293B' }, gHab);
  svgEl('circle', { cx: 194, cy: -206, r: 3, fill: '#FEF3C7' }, gHab);
  svgEl('circle', { cx: 208, cy: -178, r: 2.2, fill: '#FEF3C7' }, gHab);
  svgEl('circle', { cx: 176, cy: -118, r: 2.4, fill: '#FEF3C7' }, gHab);
  // Cuadro minimalista en la pared izquierda
  svgEl('rect', { x: -168, y: -214, width: 108, height: 82, rx: 8, fill: '#FFF7ED', stroke: PALETA_SALUD.tinta, 'stroke-width': 3.5 }, gHab);
  svgEl('path', { d: 'M -154,-152 L -128,-182 L -102,-158 L -84,-174 L -74,-152 Z', fill: '#D6D3D1' }, gHab);
  // Mesa de noche y lámpara cálida a la izquierda
  svgEl('rect', { x: -292, y: 12, width: 44, height: 132, rx: 6, fill: '#A16207', stroke: PALETA_SALUD.tinta, 'stroke-width': 3 }, gHab);
  // Halo cálido de lámpara
  svgEl('circle', { cx: -270, cy: -34, r: 62, fill: 'rgba(251,191,36,0.20)' }, gHab);
  svgEl('path', { d: 'M -286,-22 L -254,-22 L -260,-52 L -280,-52 Z', fill: '#FDE68A', stroke: PALETA_SALUD.tinta, 'stroke-width': 3, 'stroke-linejoin': 'round' }, gHab);
  svgEl('rect', { x: -274, y: -22, width: 8, height: 34, fill: PALETA_SALUD.tinta }, gHab);

  // Base fija de la cama (con respaldo/cabecera discreta)
  svgEl('rect', { x: -248, y: -8, width: 18, height: 112, rx: 6, fill: PALETA_SALUD.madera, stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gRaiz);
  svgEl('rect', { x: -245, y: 78, width: 490, height: 22, rx: 6, fill: PALETA_SALUD.madera, stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gRaiz);
  svgEl('rect', { x: -232, y: 98, width: 20, height: 48, rx: 4, fill: PALETA_SALUD.madera, stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gRaiz);
  svgEl('rect', { x: 212, y: 98, width: 20, height: 48, rx: 4, fill: PALETA_SALUD.madera, stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gRaiz);

  // Cuña de elevación (visible cuando modo = 'cuna')
  const gCuna = svgEl('g', { opacity: '0' }, gRaiz);
  svgEl('path', {
    d: 'M -230,78 L 220,78 L -230,2 Z',
    fill: '#BFDBFE',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 3.5,
    'stroke-linejoin': 'round',
  }, gCuna);
  textoSvg(gCuna, '15°', { x: -182, y: 63, fs: 19, color: '#1E3A8A', peso: 900 });

  // Grupo inclinable (colchón + persona)
  const gCuerpoCama = svgEl('g', {}, gRaiz);
  svgEl('rect', { x: -230, y: 20, width: 468, height: 58, rx: 14, fill: '#FFFFFF', stroke: PALETA_SALUD.tinta, 'stroke-width': 4.5 }, gCuerpoCama);
  svgEl('rect', { x: -230, y: 46, width: 468, height: 32, rx: 10, fill: PALETA_SALUD.sabana, stroke: PALETA_SALUD.tinta, 'stroke-width': 3.5 }, gCuerpoCama);

  // Almohada simple
  svgEl('rect', { x: -218, y: -12, width: 96, height: 34, rx: 16, fill: '#FFF7ED', stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gCuerpoCama);
  // Segunda almohada (solo en comparación de error)
  const almohada2 = svgEl('rect', { x: -214, y: -40, width: 90, height: 30, rx: 14, fill: '#FEE2E2', stroke: PALETA_SALUD.rojoAlerta, 'stroke-width': 4, opacity: '0' }, gCuerpoCama);

  // Cuerpo estilizado de la persona con cuello REAL conectado al torso y a la cabeza
  const gPersona = svgEl('g', {}, gCuerpoCama);

  // Piernas bajo sábana
  svgEl('path', {
    d: 'M 18,-22 L 194,-16 C 210,-15 218,-3 218,12 C 218,22 208,26 192,26 L 18,26 Z',
    fill: '#1E293B',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 4.5,
    'stroke-linejoin': 'round',
  }, gPersona);

  // Torso (camisa/pijama)
  const torso = svgEl('rect', {
    x: -118,
    y: -30,
    width: 162,
    height: 54,
    rx: 26,
    fill: '#3B82F6',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 4.5,
  }, gPersona);

  // Cuello anatómico que UNE hombro/torso (-108) con la base de la cabeza
  const cuello = svgEl('path', {
    d: 'M -134,-20 L -102,-20 L -102,4 L -134,4 Z',
    fill: '#F3C7A6',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 4,
    'stroke-linejoin': 'round',
  }, gPersona);

  // Hombro + brazo descansando sobre el cuerpo (tapa la unión del torso y da volumen real)
  const hombro = svgEl('path', {
    d: 'M -112,-10 C -92,-16 -62,-12 -46,2 C -34,12 -38,24 -56,22 C -80,20 -106,16 -116,4 Z',
    fill: 'rgba(255,255,255,0.22)',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 3.2,
    'stroke-linejoin': 'round',
  }, gPersona);

  // Cabeza en PERFIL real de persona durmiendo (mirando hacia arriba/ligeramente derecha)
  const gCabeza = svgEl('g', { transform: 'translate(-156, -22)' }, gPersona);
  // Cabello trasero apoyado en la almohada (izquierda/abajo de la cabeza)
  svgEl('path', {
    d: 'M -34,4 C -36,-22 -18,-36 8,-33 C -2,-20 -6,2 -2,26 C -20,28 -32,20 -34,4 Z',
    fill: '#2C221E',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 3.5,
    'stroke-linejoin': 'round',
  }, gCabeza);
  // Cráneo / rostro de piel
  svgEl('path', {
    d: 'M -10,-28 C 12,-34 32,-20 30,-2 C 34,2 34,8 28,12 C 26,24 14,30 -2,28 C -16,26 -24,14 -22,-2 C -20,-16 -18,-25 -10,-28 Z',
    fill: '#F3C7A6',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 4,
    'stroke-linejoin': 'round',
  }, gCabeza);
  // Flequillo suave superior
  svgEl('path', {
    d: 'M -16,-22 C -4,-34 16,-32 24,-18 C 10,-22 -4,-20 -16,-22 Z',
    fill: '#2C221E',
  }, gCabeza);
  // Oreja anatómica en la parte media-baja conectando con la mandíbula/cuello
  svgEl('ellipse', { cx: -4, cy: 10, rx: 6.5, ry: 8.5, fill: '#EBB791', stroke: PALETA_SALUD.tinta, 'stroke-width': 2.8 }, gCabeza);
  // Mejilla cálida sutil
  svgEl('ellipse', { cx: 14, cy: 8, rx: 5.5, ry: 3.5, fill: 'rgba(239,68,68,0.22)' }, gCabeza);
  // Ceja relajada
  svgEl('path', { d: 'M 8,-14 Q 15,-18 22,-13', fill: 'none', stroke: PALETA_SALUD.tinta, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, gCabeza);
  // Ojo cerrado en perfil descansando (pestaña curva sobre la órbita, bien alineado al rostro)
  svgEl('path', { d: 'M 9,-6 Q 15,-1 22,-6', fill: 'none', stroke: PALETA_SALUD.tinta, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, gCabeza);
  // Boca suave tranquila cerca del mentón
  svgEl('path', { d: 'M 17,15 Q 22,18 26,14', fill: 'none', stroke: PALETA_SALUD.tinta, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gCabeza);

  // Ondas opcionales de acidez subiendo hacia la garganta (para beat_01)
  const gArdor = svgEl('g', { opacity: '0' }, gPersona);
  const ardorLinea = svgEl('path', {
    d: 'M -58,-22 Q -96,-48 -134,-34',
    fill: 'none',
    stroke: PALETA_SALUD.acido,
    'stroke-width': 6,
    'stroke-linecap': 'round',
    'stroke-dasharray': '10 8',
  }, gArdor);
  svgEl('path', {
    d: 'M -126,-42 L -142,-32 L -126,-23',
    fill: 'none',
    stroke: PALETA_SALUD.acido,
    'stroke-width': 5,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  }, gArdor);

  return {
    svg,
    actualizar({
      px = x,
      py = y,
      esc = escala,
      inclinacionDeg = 0,
      mostrarCuna = false,
      dosAlmohadas = false,
      mostrarArdor = false,
      colorTorso = '#3B82F6',
      opacidad = 1,
      tSeg = 0,
    } = {}) {
      posicionarGrupo(gRaiz, { x: px, y: py, escala: esc, opacidad });
      const resp = Math.sin(tSeg * 2.1) * 1.4;
      gCuna.setAttribute('opacity', mostrarCuna ? '1' : '0');
      gCuerpoCama.setAttribute('transform', `rotate(${inclinacionDeg.toFixed(2)}, 220, 78)`);
      almohada2.setAttribute('opacity', dosAlmohadas ? '1' : '0');
      torso.setAttribute('fill', colorTorso);
      torso.setAttribute('y', (-30 + resp * 0.5).toFixed(1));
      hombro.setAttribute('transform', `translate(0, ${(resp * 0.4).toFixed(1)})`);

      if (dosAlmohadas) {
        // Cabeza levantada y doblada hacia adelante, con cuello REAL inclinado conectando torso <-> cabeza
        cuello.setAttribute('d', 'M -146,-46 L -102,-24 L -102,4 L -142,-20 Z');
        gCabeza.setAttribute('transform', `translate(-156, ${(-52 + resp * 0.3).toFixed(1)}) rotate(26)`);
      } else {
        // Cuello recto y continuo conectando torso <-> cabeza
        cuello.setAttribute('d', `M -144,${(-19 + resp * 0.3).toFixed(1)} L -102,${(-20 + resp * 0.3).toFixed(1)} L -102,4 L -144,4 Z`);
        gCabeza.setAttribute('transform', `translate(-156, ${(-22 + resp * 0.3).toFixed(1)}) rotate(0)`);
      }

      gArdor.setAttribute('opacity', mostrarArdor ? '1' : '0');
      if (mostrarArdor) {
        ardorLinea.setAttribute('stroke-dashoffset', (-(tSeg * 38) % 36).toFixed(1));
      }
    },
  };
}

// Zoom macro anatómico del esfínter esofágico inferior (EEI) en corte longitudinal.
// Muestra el anillo muscular circular que impide el paso retrógrado del ácido.
export function crearMacroEsfinter(padre, { x = 360, y = 595, escala = 1 } = {}) {
  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);
  const g = crearGrupoPapel(svg, null, { x, y, escala });

  // Marco circular lupa editorial
  svgEl('circle', { cx: 0, cy: 0, r: 196, fill: '#FFF7ED', stroke: PALETA_SALUD.tinta, 'stroke-width': 7 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 184, fill: 'none', stroke: PALETA_SALUD.estomagoPared, 'stroke-width': 6, 'stroke-dasharray': '10 8' }, g);

  // Paredes del conducto esofágico (arriba -> abajo)
  svgEl('rect', { x: -64, y: -158, width: 128, height: 316, rx: 14, fill: '#FDE6DA', stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, g);
  // Fondo inferior (estómago con ácido)
  svgEl('rect', { x: -62, y: 42, width: 124, height: 114, rx: 8, fill: PALETA_SALUD.acido, opacity: '0.88' }, g);

  // Músculo circular EEI (dos lóbulos que se cierran o relajan)
  const lobIzq = svgEl('rect', { x: -72, y: -26, width: 66, height: 52, rx: 24, fill: '#C2410C', stroke: PALETA_SALUD.tinta, 'stroke-width': 4.5 }, g);
  const lobDer = svgEl('rect', { x: 6, y: -26, width: 66, height: 52, rx: 24, fill: '#C2410C', stroke: PALETA_SALUD.tinta, 'stroke-width': 4.5 }, g);

  // Chorro de ácido intentando subir cuando el anillo se relaja
  const chorro = svgEl('path', {
    d: 'M -14,50 Q 0,-120 14,50 Z',
    fill: PALETA_SALUD.acidoClaro,
    opacity: '0',
  }, g);

  // Etiqueta superior limpia con fondo tipo pill (no se encima al tubo)
  svgEl('rect', { x: -136, y: -158, width: 272, height: 34, rx: 17, fill: '#FFFFFF', stroke: PALETA_SALUD.tinta, 'stroke-width': 3 }, g);
  textoSvg(g, 'ESFÍNTER (COMPUERTA)', { x: 0, y: -134, fs: 18, peso: 900, color: PALETA_SALUD.tinta });
  // Etiqueta inferior limpia con fondo tipo pill (no se encima al chorro)
  svgEl('rect', { x: -146, y: 112, width: 292, height: 38, rx: 19, fill: '#FFFFFF', stroke: PALETA_SALUD.tinta, 'stroke-width': 3 }, g);
  const txtEstado = textoSvg(g, 'CERRADA: PROTEGE', { x: 0, y: 138, fs: 19, peso: 900, color: PALETA_SALUD.verdeOk });

  return {
    svg,
    actualizar({ tSeg = 0, px = x, py = y, esc = escala, apertura = 0, opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, opacidad });
      const sep = apertura * 32;
      lobIzq.setAttribute('x', (-70 - sep).toFixed(1));
      lobDer.setAttribute('x', (4 + sep).toFixed(1));
      const alturaChorro = -10 - apertura * 95 - Math.sin(tSeg * 8) * 8 * apertura;
      chorro.setAttribute('d', `M -${(6 + apertura * 14).toFixed(1)},52 Q 0,${alturaChorro.toFixed(1)} ${(6 + apertura * 14).toFixed(1)},52 Z`);
      chorro.setAttribute('opacity', (apertura * 0.85).toFixed(2));
      if (apertura > 0.45) {
        txtEstado.textContent = 'RELAJADA: SUBE ÁCIDO';
        txtEstado.setAttribute('fill', PALETA_SALUD.rojoAlerta);
      } else {
        txtEstado.textContent = 'CERRADA: PROTEGE';
        txtEstado.setAttribute('fill', PALETA_SALUD.verdeOk);
      }
    },
  };
}

// Comparación física: de pie (la saliva baja con ayuda de la gravedad y limpia)
// vs acostado (sin ayuda gravitatoria).
export function crearEscenaSaliva(padre, { x = 360, y = 590, escala = 1 } = {}) {
  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);
  const g = crearGrupoPapel(svg, null, { x, y, escala });

  // Panel izquierdo: DE PIE
  const gPie = svgEl('g', { transform: 'translate(-150, 0)' }, g);
  svgEl('rect', { x: -128, y: -185, width: 256, height: 370, rx: 24, fill: PALETA_SALUD.verdeSuave, stroke: PALETA_SALUD.verdeOk, 'stroke-width': 5 }, gPie);
  textoSvg(gPie, 'DE PIE', { x: 0, y: -142, fs: 24, peso: 900, color: PALETA_SALUD.verdeOk });
  // Tubo esofágico vertical
  svgEl('rect', { x: -24, y: -102, width: 48, height: 190, rx: 20, fill: '#FFFFFF', stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gPie);
  // Flecha hacia abajo (gravedad)
  svgEl('line', { x1: 58, y1: -80, x2: 58, y2: 72, stroke: PALETA_SALUD.verdeOk, 'stroke-width': 5, 'stroke-linecap': 'round' }, gPie);
  svgEl('path', { d: 'M 46,56 L 58,76 L 70,56', fill: 'none', stroke: PALETA_SALUD.verdeOk, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gPie);
  const gotasPie = [0, 1, 2].map(() => svgEl('circle', { cx: 0, cy: -80, r: 9, fill: '#3B82F6' }, gPie));
  textoSvg(gPie, 'SALIVA LIMPIA', { x: 0, y: 128, fs: 19, peso: 900, color: PALETA_SALUD.verdeOk });

  // Panel derecho: ACOSTADO
  const gAcost = svgEl('g', { transform: 'translate(150, 0)' }, g);
  svgEl('rect', { x: -128, y: -185, width: 256, height: 370, rx: 24, fill: PALETA_SALUD.rojoSuave, stroke: PALETA_SALUD.rojoAlerta, 'stroke-width': 5 }, gAcost);
  textoSvg(gAcost, 'ACOSTADO', { x: 0, y: -142, fs: 24, peso: 900, color: PALETA_SALUD.rojoAlerta });
  // Tubo esofágico horizontal
  svgEl('rect', { x: -96, y: -24, width: 192, height: 48, rx: 20, fill: '#FFFFFF', stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gAcost);
  // Ácido estancado en el mismo punto
  const manchaAcido = svgEl('ellipse', { cx: 0, cy: 10, rx: 68, ry: 12, fill: PALETA_SALUD.acido, opacity: '0.88' }, gAcost);
  textoSvg(gAcost, 'SIN GRAVEDAD', { x: 0, y: 128, fs: 19, peso: 900, color: PALETA_SALUD.rojoAlerta });

  return {
    svg,
    actualizar({ tSeg = 0, px = x, py = y, esc = escala, opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, opacidad });
      gotasPie.forEach((el, i) => {
        const q = (tSeg * 0.75 + i * 0.33) % 1;
        el.setAttribute('cy', (-84 + q * 156).toFixed(1));
        el.setAttribute('opacity', Math.sin(q * Math.PI).toFixed(2));
      });
      const pulso = 62 + Math.sin(tSeg * 3.5) * 8;
      manchaAcido.setAttribute('rx', pulso.toFixed(1));
    },
  };
}

// Visor integrado de CUERPO COMPLETO + RAYOS X DEL SISTEMA DIGESTIVO (esófago -> garganta + estómago en J).
// Permite ver al MISMO tiempo:
//  - De qué lado está acostada la persona (colchón/almohada/cabecera + silueta de cuerpo + etiqueta clara)
//  - Dónde está la garganta/esófago respecto al estómago
//  - Cómo se comporta el líquido ácido SIEMPRE HORIZONTAL respecto a la gravedad.
export function crearVistaRayosXCuerpo(padre, {
  x = 360,
  y = 600,
  escala = 1.0,
} = {}) {
  _contadorClip += 1;
  const clipId = `vc-xray-est-${_contadorClip}`;
  const gradId = `vc-xray-acido-${_contadorClip}`;

  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);

  const defs = svgEl('defs', {}, svg);
  // Estómago en J más limpio dentro del torso
  const pathEstLocal = [
    'M 6,-78',
    'L 6,-32',
    'C -14,-56 -64,-52 -72,-10',
    'C -80,32 -58,82 -8,90',
    'C 28,96 64,76 74,40',
    'C 80,22 72,4 56,4',
    'C 40,4 36,24 24,34',
    'C 12,44 -8,42 -16,26',
    'C -24,10 -18,-18 20,-34',
    'L 24,-78',
    'Z',
  ].join(' ');
  const clip = svgEl('clipPath', { id: clipId }, defs);
  svgEl('path', { d: pathEstLocal }, clip);

  const gradAcido = svgEl('linearGradient', { id: gradId, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#FDE047', 'stop-opacity': '0.95' }, gradAcido);
  svgEl('stop', { offset: '40%', 'stop-color': '#FB923C', 'stop-opacity': '0.96' }, gradAcido);
  svgEl('stop', { offset: '100%', 'stop-color': '#DC2626', 'stop-opacity': '0.98' }, gradAcido);

  const gRaiz = crearGrupoPapel(svg, null, { x, y, escala });

  // Cama / colchón fijo debajo (siempre horizontal, representa la superficie donde duerme)
  const gCama = svgEl('g', { opacity: '0' }, gRaiz);
  svgEl('rect', { x: -300, y: 122, width: 600, height: 34, rx: 14, fill: '#E2E8F0', stroke: PALETA_SALUD.tinta, 'stroke-width': 4 }, gCama);
  svgEl('rect', { x: -300, y: 144, width: 600, height: 22, rx: 8, fill: '#92400E', stroke: PALETA_SALUD.tinta, 'stroke-width': 3.5 }, gCama);
  // Almohada del lado hacia donde queda la cabeza
  const almohada = svgEl('rect', { x: -272, y: 84, width: 96, height: 42, rx: 18, fill: '#FFF7ED', stroke: PALETA_SALUD.tinta, 'stroke-width': 3.5 }, gCama);

  // Grupo rotatorio del CUERPO + RAYOS X
  // anguloDeg: 0 = de pie | +90 = acostado sobre su lado DERECHO (cabeza a la derecha) | -90 = acostado sobre su lado IZQUIERDO (cabeza a la izquierda)
  const gCuerpo = svgEl('g', {}, gRaiz);

  // Silueta externa del torso humano (hombros, tronco, caderas)
  svgEl('path', {
    d: 'M -92,-130 C -96,-162 -60,-182 -26,-184 L 26,-184 C 60,-182 96,-162 92,-130 L 106,122 C 106,144 88,158 64,158 L -64,158 C -88,158 -106,144 -106,122 Z',
    fill: '#1E293B',
    stroke: '#38BDF8',
    'stroke-width': 4,
    'stroke-linejoin': 'round',
  }, gCuerpo);

  // Cuello conectado realmente al torso y cabeza
  svgEl('rect', { x: -22, y: -216, width: 44, height: 42, rx: 12, fill: '#334155', stroke: '#38BDF8', 'stroke-width': 3 }, gCuerpo);

  // Cabeza en silueta limpia (mirando hacia el espectador / lado)
  svgEl('circle', { cx: 0, cy: -248, r: 42, fill: '#334155', stroke: '#38BDF8', 'stroke-width': 3.5 }, gCuerpo);
  // Pequeños detalles faciales relajados (ojos cerrados durmiendo)
  svgEl('path', { d: 'M -20,-248 Q -12,-242 -4,-248', fill: 'none', stroke: '#E2E8F0', 'stroke-width': 3, 'stroke-linecap': 'round' }, gCuerpo);
  svgEl('path', { d: 'M 4,-248 Q 12,-242 20,-248', fill: 'none', stroke: '#E2E8F0', 'stroke-width': 3, 'stroke-linecap': 'round' }, gCuerpo);

  // Ventana de RAYOS X (escáner médico translúcido sobre el pecho y abdomen)
  svgEl('rect', {
    x: -88,
    y: -172,
    width: 176,
    height: 300,
    rx: 42,
    fill: 'rgba(15, 23, 42, 0.86)',
    stroke: '#38BDF8',
    'stroke-width': 2.5,
    'stroke-dasharray': '7 6',
  }, gCuerpo);

  // Costillas tenues en rayos X para dar contexto anatómico real
  const gCostillas = svgEl('g', { stroke: 'rgba(148, 163, 184, 0.25)', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, gCuerpo);
  for (let i = 0; i < 4; i++) {
    const ry = -132 + i * 24;
    svgEl('path', { d: `M -70,${ry} Q -36,${ry - 8} -10,${ry + 2}` }, gCostillas);
    svgEl('path', { d: `M 70,${ry} Q 36,${ry - 8} 10,${ry + 2}` }, gCostillas);
  }

  // Esófago largo conectando REALMENTE desde la garganta/cuello (-222) hasta el estómago (-78)
  const gDig = svgEl('g', { transform: 'translate(8, 22)' }, gCuerpo);
  svgEl('rect', { x: 4, y: -246, width: 22, height: 174, rx: 10, fill: '#0F172A', stroke: '#7DD3FC', 'stroke-width': 3.5 }, gDig);

  // Contorno del estómago en J dentro de los rayos X
  svgEl('path', {
    d: pathEstLocal,
    fill: '#0F172A',
    stroke: '#7DD3FC',
    'stroke-width': 6,
    'stroke-linejoin': 'round',
  }, gDig);

  // Líquido ácido contra-rotado dentro del estómago
  const gClip = svgEl('g', { 'clip-path': `url(#${clipId})` }, gDig);
  const gLiquido = svgEl('g', {}, gClip);
  const pathLiq = svgEl('path', { fill: `url(#${gradId})` }, gLiquido);
  const linSup = svgEl('line', { x1: -150, x2: 150, y1: 0, y2: 0, stroke: '#FEF9C3', 'stroke-width': 3, opacity: '0.9' }, gLiquido);

  // Burbujas dentro del líquido
  const burbujas = [];
  for (let i = 0; i < 5; i++) {
    const b = svgEl('circle', { r: 3.5 + (i % 2) * 1.6, fill: '#FEF08A', opacity: '0.8' }, gLiquido);
    burbujas.push({ el: b, fase: i * 1.1, dx: -36 + i * 18 });
  }

  // Reflujo subiendo por el esófago HACIA LA GARGANTA
  const gReflujo = svgEl('g', { opacity: '0' }, gDig);
  svgEl('rect', { x: 7, y: -242, width: 16, height: 196, rx: 8, fill: 'rgba(251, 146, 60, 0.55)' }, gReflujo);
  const gotas = [];
  for (let i = 0; i < 6; i++) {
    const el = svgEl('circle', { cx: 15, cy: -80, r: 4.5, fill: '#FDE047' }, gReflujo);
    gotas.push({ el, fase: i * 0.17 });
  }

  // Esfínter esofágico inferior (anillo verde/rojo)
  const anilloEEI = svgEl('circle', {
    cx: 15,
    cy: -48,
    r: 16,
    fill: 'none',
    stroke: '#34D399',
    'stroke-width': 3.5,
    'stroke-dasharray': '5 4',
  }, gDig);

  // Etiqueta clara de postura (NO rota, siempre legible)
  const gTag = svgEl('g', { transform: 'translate(0, 206)' }, gRaiz);
  const pillTag = svgEl('rect', { x: -245, y: -22, width: 490, height: 44, rx: 22, fill: '#0F172A', stroke: '#38BDF8', 'stroke-width': 3 }, gTag);
  const txtTag = textoSvg(gTag, 'VISTA: DE PIE', { x: 0, y: 8, fs: 21, peso: 900, color: '#FFFFFF' });

  // Flecha de gravedad fija vertical (siempre legible)
  const gGrav = svgEl('g', { transform: 'translate(268, -40)' }, gRaiz);
  svgEl('line', { x1: 0, y1: -44, x2: 0, y2: 38, stroke: '#94A3B8', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gGrav);
  svgEl('path', { d: 'M -9,26 L 0,40 L 9,26', fill: 'none', stroke: '#94A3B8', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gGrav);
  textoSvg(gGrav, 'GRAVEDAD', { x: 0, y: -56, fs: 12, color: '#94A3B8', peso: 800 });

  return {
    svg,
    actualizar({
      px = x,
      py = y,
      esc = escala,
      anguloDeg = 0, // 0 = de pie | +88 = lado derecho | -88 = lado izquierdo
      nivelY = 20,
      reflujo = 0,
      mostrarCama = false,
      etiqueta = '',
      colorBordeTag = '#38BDF8',
      tSeg = 0,
      opacidad = 1,
    } = {}) {
      posicionarGrupo(gRaiz, { x: px, y: py, escala: esc, opacidad });
      // Cuando está acostado, movemos un poco el pivote del cuerpo para que descanse SOBRE el colchón
      const offsetCamaY = mostrarCama ? 24 : 40;
      gCuerpo.setAttribute('transform', `translate(0, ${offsetCamaY}) rotate(${anguloDeg.toFixed(2)})`);
      gCama.setAttribute('opacity', mostrarCama ? '1' : '0');
      // Coloca la almohada debajo de la cabeza según el lado
      almohada.setAttribute('x', anguloDeg >= 0 ? '176' : '-272');

      // Contra-rotamos el líquido para que SIEMPRE sea horizontal
      gLiquido.setAttribute('transform', `rotate(${(-anguloDeg).toFixed(2)})`);
      pathLiq.setAttribute('d', calcularPathLiquido(nivelY, tSeg, 3.8 + reflujo * 2.5));
      linSup.setAttribute('y1', nivelY.toFixed(1));
      linSup.setAttribute('y2', nivelY.toFixed(1));

      for (const b of burbujas) {
        const pr = (tSeg * 0.5 + b.fase) % 1;
        b.el.setAttribute('cx', (b.dx + Math.sin(tSeg * 2.4 + b.fase) * 5).toFixed(1));
        b.el.setAttribute('cy', (nivelY + 46 - pr * 42).toFixed(1));
        b.el.setAttribute('opacity', (0.3 + (1 - pr) * 0.6).toFixed(2));
      }

      gReflujo.setAttribute('opacity', reflujo.toFixed(2));
      if (reflujo > 0.02) {
        for (const gt of gotas) {
          const pr = (tSeg * 1.1 + gt.fase) % 1;
          gt.el.setAttribute('cy', (-52 - pr * 184).toFixed(1));
          gt.el.setAttribute('cx', (15 + Math.sin(tSeg * 5 + gt.fase * 10) * 3.5).toFixed(1));
          gt.el.setAttribute('opacity', (Math.sin(pr * Math.PI) * 0.95).toFixed(2));
        }
      }

      anilloEEI.setAttribute('stroke', reflujo > 0.25 ? '#F87171' : '#34D399');
      anilloEEI.setAttribute('r', (15 + Math.sin(tSeg * 5) * (reflujo > 0.25 ? 2.5 : 0.8)).toFixed(1));

      if (etiqueta) {
        txtTag.textContent = etiqueta;
        pillTag.setAttribute('stroke', colorBordeTag);
      }
    },
  };
}
