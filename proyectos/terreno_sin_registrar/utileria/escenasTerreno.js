/**
 * Utilería visual temática — terreno_sin_registrar
 * Metáforas visuales vectoriales (SVG deterministas, sin texto basura ni tarjetas aburridas).
 */

const NS_SVG = 'http://www.w3.org/2000/svg';

export function svgEl(tag, attrs = {}, padre = null) {
  const el = document.createElementNS(NS_SVG, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) el.setAttribute(k, String(v));
  }
  if (padre) padre.appendChild(el);
  return el;
}

export function asegurarLienzoSvg(padre, id = 'escena-svg', { ancho = 720, alto = 1280 } = {}) {
  let svg = padre.querySelector(`svg[data-vc-id="${id}"]`);
  if (!svg) {
    svg = svgEl('svg', {
      viewBox: `0 0 ${ancho} ${alto}`,
      width: String(ancho),
      height: String(alto),
      'data-vc-id': id,
      style: 'position:absolute;left:0;top:0;width:720px;height:1280px;overflow:visible;pointer-events:none;',
    }, padre);
  }
  return svg;
}

/**
 * Terreno isométrico con cerca de madera, césped en capas y estacas.
 */
export function crearTerrenoIso(padre, { x = 360, y = 650, escala = 1, dividido = false, protegido = false } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);

  // Sombra suave bajo el lote
  svgEl('polygon', {
    points: '-220,38 0,-72 220,38 0,148',
    fill: 'rgba(20,24,33,0.18)',
  }, g);

  // Corte de tierra (profundidad 2.5D)
  svgEl('polygon', {
    points: '-210,18 0,124 0,172 -210,66',
    fill: '#8D5B34',
    stroke: '#161A22',
    'stroke-width': '4',
    'stroke-linejoin': 'round',
  }, g);
  svgEl('polygon', {
    points: '210,18 0,124 0,172 210,66',
    fill: '#6E4526',
    stroke: '#161A22',
    'stroke-width': '4',
    'stroke-linejoin': 'round',
  }, g);

  // Superficie de césped
  const cesped = svgEl('polygon', {
    points: '-210,18 0,-86 210,18 0,124',
    fill: '#78C26A',
    stroke: '#161A22',
    'stroke-width': '4',
    'stroke-linejoin': 'round',
  }, g);

  // Franjas sutiles de pasto
  svgEl('polygon', { points: '-140,-16 -70,-51 140,54 70,89', fill: '#6AB55D', opacity: '0.55' }, g);
  svgEl('polygon', { points: '-70,88 0,53 70,88 0,123', fill: '#88CF7A', opacity: '0.45' }, g);

  // Mitad opcional para doble venta
  let grieta = null;
  let ladoDerecho = null;
  if (dividido) {
    ladoDerecho = svgEl('polygon', {
      points: '0,-86 210,18 0,124 0,-86',
      fill: '#E56B55',
      opacity: '0',
    }, g);
    grieta = svgEl('path', {
      d: 'M0,-86 L-12,-40 L14,-2 L-10,44 L8,88 L0,124',
      fill: 'none',
      stroke: '#161A22',
      'stroke-width': '6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      opacity: '0',
    }, g);
  }

  // Postes de cerca en perspectiva
  const postes = [
    [-204, 14], [-105, -36], [0, -86], [105, -36], [204, 14],
    [-105, 68], [0, 120], [105, 68],
  ];
  // Líneas de alambre trasero
  svgEl('polyline', {
    points: '-204,-8 0,-108 204,-8',
    fill: 'none', stroke: '#D8C9A8', 'stroke-width': '4',
  }, g);
  svgEl('polyline', {
    points: '-204,6 0,-94 204,6',
    fill: 'none', stroke: '#BFA97E', 'stroke-width': '3',
  }, g);

  for (const [px, py] of postes) {
    svgEl('rect', {
      x: px - 6, y: py - 34, width: 12, height: 38, rx: 3,
      fill: '#A67247', stroke: '#161A22', 'stroke-width': '3',
    }, g);
  }

  // Cúpula/escudo protector opcional
  let cupula = null;
  if (protegido) {
    cupula = svgEl('path', {
      d: 'M-220,24 C-215,-140 215,-140 220,24 L0,136 Z',
      fill: 'rgba(26,188,124,0.20)',
      stroke: '#1ABC7C',
      'stroke-width': '5',
      'stroke-dasharray': '14 8',
      opacity: '0',
    }, g);
  }

  return {
    g,
    cesped,
    grieta,
    ladoDerecho,
    cupula,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Edificio clásico del Registro Público con columnas, frontón y escudo.
 */
export function crearEdificioRegistro(padre, { x = 360, y = 560, escala = 1, color = '#1D5E4C', acento = '#F4C542' } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);

  // Sombra
  svgEl('ellipse', { cx: 0, cy: 132, rx: 185, ry: 22, fill: 'rgba(15,20,28,0.22)' }, g);

  // Escalinata
  svgEl('rect', { x: -168, y: 108, width: 336, height: 24, rx: 4, fill: '#DCE2E8', stroke: '#161A22', 'stroke-width': '4' }, g);
  svgEl('rect', { x: -152, y: 92, width: 304, height: 20, rx: 3, fill: '#EDF1F5', stroke: '#161A22', 'stroke-width': '4' }, g);

  // Cuerpo principal
  svgEl('rect', { x: -136, y: -58, width: 272, height: 152, fill: '#F7F3EA', stroke: '#161A22', 'stroke-width': '4' }, g);

  // Puerta central
  svgEl('path', {
    d: 'M-34,94 L-34,12 A34,34 0 0,1 34,12 L34,94 Z',
    fill: color, stroke: '#161A22', 'stroke-width': '4',
  }, g);
  svgEl('line', { x1: 0, y1: -22, x2: 0, y2: 94, stroke: '#161A22', 'stroke-width': '3' }, g);
  svgEl('circle', { cx: -10, cy: 48, r: 4, fill: acento }, g);
  svgEl('circle', { cx: 10, cy: 48, r: 4, fill: acento }, g);

  // 4 columnas
  for (const cx of [-114, -64, 64, 114]) {
    svgEl('rect', { x: cx - 13, y: -48, width: 26, height: 138, rx: 3, fill: '#FFFFFF', stroke: '#161A22', 'stroke-width': '3.5' }, g);
    svgEl('rect', { x: cx - 17, y: -54, width: 34, height: 10, rx: 2, fill: '#DCE2E8', stroke: '#161A22', 'stroke-width': '3' }, g);
    svgEl('rect', { x: cx - 17, y: 84, width: 34, height: 10, rx: 2, fill: '#DCE2E8', stroke: '#161A22', 'stroke-width': '3' }, g);
  }

  // Frontón triangular
  svgEl('rect', { x: -158, y: -74, width: 316, height: 22, rx: 3, fill: color, stroke: '#161A22', 'stroke-width': '4' }, g);
  svgEl('polygon', {
    points: '-172,-72 0,-158 172,-72',
    fill: '#F7F3EA', stroke: '#161A22', 'stroke-width': '4', 'stroke-linejoin': 'round',
  }, g);
  svgEl('polygon', {
    points: '-136,-80 0,-142 136,-80',
    fill: color, stroke: '#161A22', 'stroke-width': '3', 'stroke-linejoin': 'round',
  }, g);

  // Escudo circular dorado
  const sello = svgEl('g', { transform: 'translate(0 -104)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 22, fill: acento, stroke: '#161A22', 'stroke-width': '3.5' }, sello);
  svgEl('polyline', {
    points: '-9,1 -2,8 10,-6',
    fill: 'none', stroke: '#161A22', 'stroke-width': '5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, sello);

  return {
    g,
    sello,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Llave dorada gigante (entrega simbólica de posesión).
 */
export function crearLlave(padre, { x = 360, y = 520, escala = 1, rot = 0, color = '#F5BD33' } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${escala})` }, padre);
  svgEl('circle', { cx: -48, cy: 0, r: 30, fill: color, stroke: '#161A22', 'stroke-width': '5' }, g);
  svgEl('circle', { cx: -48, cy: 0, r: 12, fill: '#FBF7F0', stroke: '#161A22', 'stroke-width': '4' }, g);
  svgEl('rect', { x: -20, y: -9, width: 96, height: 18, rx: 6, fill: color, stroke: '#161A22', 'stroke-width': '5' }, g);
  svgEl('rect', { x: 34, y: 8, width: 14, height: 22, rx: 3, fill: color, stroke: '#161A22', 'stroke-width': '4' }, g);
  svgEl('rect', { x: 56, y: 8, width: 14, height: 16, rx: 3, fill: color, stroke: '#161A22', 'stroke-width': '4' }, g);
  return {
    g,
    ponerTransform(nx, ny, ns = escala, nr = rot) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${nr}) scale(${ns})`);
    },
  };
}

/**
 * Bolsa de ahorros (años de esfuerzo).
 */
export function crearBolsaAhorros(padre, { x = 220, y = 620, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);
  svgEl('path', {
    d: 'M-22,-54 L-32,-76 L-8,-66 L0,-80 L10,-66 L32,-74 L22,-54 Z',
    fill: '#E5B26B', stroke: '#161A22', 'stroke-width': '4', 'stroke-linejoin': 'round',
  }, g);
  svgEl('path', {
    d: 'M-24,-50 C-56,-28 -68,38 -42,60 C-22,74 22,74 42,60 C68,38 56,-28 24,-50 Z',
    fill: '#E9C46A', stroke: '#161A22', 'stroke-width': '4.5',
  }, g);
  svgEl('rect', { x: -24, y: -54, width: 48, height: 12, rx: 6, fill: '#B5651D', stroke: '#161A22', 'stroke-width': '3.5' }, g);
  svgEl('text', {
    x: 0, y: 26, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif',
    'font-size': '56', 'font-weight': '800', fill: '#1D5E4C',
  }, g).textContent = '$';
  return {
    g,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Documento / Escritura con sello animable (privado vs oficial).
 */
export function crearDocumentoMetafora(padre, {
  x = 360, y = 560, escala = 1, colorSello = '#E5392E', textoTitulo = 'CONTRATO', textoSello = 'PRIVADO',
} = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);
  svgEl('rect', { x: -86, y: -108, width: 172, height: 216, rx: 14, fill: 'rgba(18,22,30,0.18)', transform: 'translate(10 12)' }, g);
  const hoja = svgEl('rect', { x: -86, y: -108, width: 172, height: 216, rx: 14, fill: '#FFFDF7', stroke: '#161A22', 'stroke-width': '4.5' }, g);
  svgEl('rect', { x: -66, y: -82, width: 132, height: 26, rx: 6, fill: '#161A22' }, g);
  svgEl('text', {
    x: 0, y: -63, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif',
    'font-size': '20', 'font-weight': '800', fill: '#FFFDF7', 'letter-spacing': '1.2',
  }, g).textContent = textoTitulo;

  for (let i = 0; i < 4; i += 1) {
    svgEl('rect', {
      x: -62, y: -34 + i * 24, width: i === 3 ? 84 : 124, height: 9, rx: 4.5, fill: '#D4CFC5',
    }, g);
  }

  // Firma manuscrita estilizada
  svgEl('path', {
    d: 'M-58,76 C-42,58 -30,86 -16,68 C-4,56 8,82 24,68',
    fill: 'none', stroke: '#254E9B', 'stroke-width': '4.5', 'stroke-linecap': 'round',
  }, g);

  const sello = svgEl('g', { transform: 'translate(38 56) rotate(-14)' }, g);
  const circ = svgEl('circle', { cx: 0, cy: 0, r: 34, fill: colorSello, stroke: '#161A22', 'stroke-width': '4' }, sello);
  svgEl('circle', { cx: 0, cy: 0, r: 26, fill: 'none', stroke: '#FFFDF7', 'stroke-width': '2.5', 'stroke-dasharray': '5 3' }, sello);
  const lbl = svgEl('text', {
    x: 0, y: 6, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif',
    'font-size': '13', 'font-weight': '800', fill: '#FFFDF7',
  }, sello);
  lbl.textContent = textoSello;

  return {
    g, hoja, sello, circ, lbl,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Gran libro oficial del Registro Público abierto en perspectiva.
 */
export function crearLibroOficial(padre, { x = 360, y = 590, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);
  svgEl('ellipse', { cx: 0, cy: 84, rx: 165, ry: 22, fill: 'rgba(0,0,0,0.28)' }, g);

  // Tapas gruesas
  svgEl('path', {
    d: 'M-148,-46 L0,-24 L148,-46 L160,64 L0,86 L-160,64 Z',
    fill: '#13493B', stroke: '#161A22', 'stroke-width': '5', 'stroke-linejoin': 'round',
  }, g);
  // Página izquierda
  svgEl('path', {
    d: 'M-136,-54 L-4,-34 L-4,66 L-144,48 Z',
    fill: '#FFFBF0', stroke: '#161A22', 'stroke-width': '3.5',
  }, g);
  // Página derecha
  svgEl('path', {
    d: 'M136,-54 L4,-34 L4,66 L144,48 Z',
    fill: '#F7F1E2', stroke: '#161A22', 'stroke-width': '3.5',
  }, g);
  for (let i = 0; i < 4; i += 1) {
    const yy = -26 + i * 20;
    svgEl('line', { x1: -120, y1: yy, x2: -24, y2: yy + 14, stroke: '#CBC2AE', 'stroke-width': '6', 'stroke-linecap': 'round' }, g);
    svgEl('line', { x1: 24, y1: yy + 14, x2: 120, y2: yy, stroke: '#CBC2AE', 'stroke-width': '6', 'stroke-linecap': 'round' }, g);
  }
  // Escudo dorado flotando sobre el lomo
  const escudo = svgEl('g', { transform: 'translate(0 -92)' }, g);
  svgEl('path', {
    d: 'M0,-44 L34,-30 L28,10 C22,30 10,42 0,48 C-10,42 -22,30 -28,10 L-34,-30 Z',
    fill: '#F4C542', stroke: '#161A22', 'stroke-width': '4.5', 'stroke-linejoin': 'round',
  }, escudo);
  svgEl('polyline', {
    points: '-13,0 -3,10 15,-12',
    fill: 'none', stroke: '#13493B', 'stroke-width': '7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, escudo);

  return {
    g, escudo,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Candado gigante de embargo / hipoteca con eslabones.
 */
export function crearCandadoBanco(padre, { x = 360, y = 560, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);
  const arco = svgEl('path', {
    d: 'M-52,-18 L-52,-68 A52,52 0 0,1 52,-68 L52,-18',
    fill: 'none', stroke: '#CBD5E1', 'stroke-width': '22', 'stroke-linecap': 'round',
  }, g);
  svgEl('path', {
    d: 'M-52,-18 L-52,-68 A52,52 0 0,1 52,-68 L52,-18',
    fill: 'none', stroke: '#161A22', 'stroke-width': '4',
  }, g);
  svgEl('rect', { x: -84, y: -22, width: 168, height: 134, rx: 20, fill: '#E5392E', stroke: '#161A22', 'stroke-width': '5' }, g);
  svgEl('rect', { x: -84, y: -22, width: 168, height: 28, rx: 12, fill: '#FF5A4E', opacity: '0.55' }, g);
  svgEl('circle', { cx: 0, cy: 32, r: 18, fill: '#161A22' }, g);
  svgEl('polygon', { points: '-8,40 8,40 14,76 -14,76', fill: '#161A22' }, g);

  return {
    g, arco,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Balanza mecánica inclinable (trámite pequeño vs juicio enorme).
 */
export function crearBalanza(padre, { x = 360, y = 600, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);
  // Base y poste
  svgEl('path', { d: 'M-82,148 L82,148 L56,120 L-56,120 Z', fill: '#1E293B', stroke: '#161A22', 'stroke-width': '4' }, g);
  svgEl('rect', { x: -12, y: -92, width: 24, height: 218, rx: 6, fill: '#334155', stroke: '#161A22', 'stroke-width': '4' }, g);

  // Viga pivotante
  const viga = svgEl('g', { transform: 'translate(0 -84) rotate(0)' }, g);
  svgEl('rect', { x: -190, y: -10, width: 380, height: 20, rx: 10, fill: '#F4C542', stroke: '#161A22', 'stroke-width': '4' }, viga);
  svgEl('circle', { cx: 0, cy: 0, r: 18, fill: '#E5392E', stroke: '#161A22', 'stroke-width': '4' }, viga);

  // Platillo izquierdo (trámite pequeño)
  const izq = svgEl('g', { transform: 'translate(-164 0)' }, viga);
  svgEl('line', { x1: 0, y1: 8, x2: -42, y2: 102, stroke: '#161A22', 'stroke-width': '3.5' }, izq);
  svgEl('line', { x1: 0, y1: 8, x2: 42, y2: 102, stroke: '#161A22', 'stroke-width': '3.5' }, izq);
  svgEl('path', { d: 'M-52,102 Q0,136 52,102 Z', fill: '#1ABC7C', stroke: '#161A22', 'stroke-width': '4' }, izq);
  svgEl('rect', { x: -24, y: 66, width: 48, height: 36, rx: 6, fill: '#FFFDF7', stroke: '#161A22', 'stroke-width': '3.5' }, izq);
  svgEl('text', { x: 0, y: 90, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif', 'font-size': '18', 'font-weight': '800', fill: '#13493B' }, izq).textContent = '$';

  // Platillo derecho (juicio enorme + mazo)
  const der = svgEl('g', { transform: 'translate(164 0)' }, viga);
  svgEl('line', { x1: 0, y1: 8, x2: -48, y2: 102, stroke: '#161A22', 'stroke-width': '3.5' }, der);
  svgEl('line', { x1: 0, y1: 8, x2: 48, y2: 102, stroke: '#161A22', 'stroke-width': '3.5' }, der);
  svgEl('path', { d: 'M-62,102 Q0,142 62,102 Z', fill: '#E5392E', stroke: '#161A22', 'stroke-width': '4' }, der);
  // Mazo judicial
  svgEl('rect', { x: -34, y: 34, width: 68, height: 36, rx: 8, fill: '#8B5A2B', stroke: '#161A22', 'stroke-width': '4' }, der);
  svgEl('rect', { x: -8, y: 70, width: 16, height: 34, rx: 4, fill: '#6E4526', stroke: '#161A22', 'stroke-width': '3.5' }, der);
  svgEl('text', { x: 0, y: 24, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif', 'font-size': '26', 'font-weight': '800', fill: '#E5392E' }, der).textContent = '$$$$';

  return {
    g,
    inclinar(grados) {
      viga.setAttribute('transform', `translate(0 -84) rotate(${grados})`);
      izq.setAttribute('transform', `translate(-164 0) rotate(${-grados})`);
      der.setAttribute('transform', `translate(164 0) rotate(${-grados})`);
    },
  };
}

/**
 * Cronómetro analógico de 5 segundos.
 */
export function crearCronometro(padre, { x = 220, y = 470, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);
  svgEl('rect', { x: -16, y: -96, width: 32, height: 22, rx: 5, fill: '#161A22' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 74, fill: '#E5392E', stroke: '#161A22', 'stroke-width': '5' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 58, fill: '#FFFDF7', stroke: '#161A22', 'stroke-width': '4' }, g);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    svgEl('line', {
      x1: Math.sin(a) * 44, y1: -Math.cos(a) * 44,
      x2: Math.sin(a) * 52, y2: -Math.cos(a) * 52,
      stroke: '#161A22', 'stroke-width': i % 3 === 0 ? '4' : '2.5',
    }, g);
  }
  const aguja = svgEl('line', {
    x1: 0, y1: 6, x2: 0, y2: -44,
    stroke: '#E5392E', 'stroke-width': '6', 'stroke-linecap': 'round',
  }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 7, fill: '#161A22' }, g);
  return {
    g,
    fijarProgreso(p) {
      const ang = p * 360;
      aguja.setAttribute('transform', `rotate(${ang})`);
    },
  };
}

/**
 * Lupa de inspección con lente de aumento.
 */
export function crearLupa(padre, { x = 380, y = 600, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);
  svgEl('rect', {
    x: 42, y: 42, width: 112, height: 24, rx: 12,
    fill: '#1E293B', stroke: '#161A22', 'stroke-width': '4.5',
    transform: 'rotate(45 42 42)',
  }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 72, fill: 'rgba(130, 210, 255, 0.30)', stroke: '#161A22', 'stroke-width': '14' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 72, fill: 'none', stroke: '#F4C542', 'stroke-width': '6' }, g);
  svgEl('path', {
    d: 'M-36,-28 A46,46 0 0,1 18,-42',
    fill: 'none', stroke: '#FFFFFF', 'stroke-width': '8', 'stroke-linecap': 'round', opacity: '0.75',
  }, g);
  return {
    g,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Mapa estilizado de Latinoamérica con 4 pines oficiales (MX, PE, CO, EC).
 */
export function crearMapaLatam(padre, { x = 360, y = 580, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${escala})` }, padre);

  // Silueta estilizada limpia de México + Centroamérica + Sudamérica
  svgEl('path', {
    d: 'M-158,-238 L-68,-214 L-38,-176 L-76,-142 L-38,-112 L-16,-88 L12,-96 L48,-62 L114,-44 L168,-10 L146,56 L96,120 L58,196 L36,248 L12,240 L-10,164 L-36,90 L-62,22 L-56,-34 L-26,-62 L-62,-82 L-104,-118 L-154,-168 Z',
    fill: '#E5EFEA', stroke: '#161A22', 'stroke-width': '5', 'stroke-linejoin': 'round',
  }, g);

  const crearPin = (px, py, siglas, color, labelDy = -68) => {
    const pg = svgEl('g', { transform: `translate(${px} ${py})` }, g);
    const onda = svgEl('circle', { cx: 0, cy: 0, r: 22, fill: color, opacity: '0.35' }, pg);
    svgEl('path', {
      d: 'M0,0 C-18,-22 -24,-34 -24,-46 A24,24 0 1,1 24,-46 C24,-34 18,-22 0,0 Z',
      fill: color, stroke: '#161A22', 'stroke-width': '3.5',
    }, pg);
    svgEl('circle', { cx: 0, cy: -46, r: 10, fill: '#FFFDF7' }, pg);
    const placa = svgEl('g', { transform: `translate(32 ${labelDy})` }, pg);
    svgEl('rect', { x: 0, y: 0, width: 156, height: 38, rx: 10, fill: '#161A22' }, placa);
    svgEl('text', {
      x: 78, y: 26, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif',
      'font-size': '21', 'font-weight': '800', fill: '#FFFDF7',
    }, placa).textContent = siglas;
    return { pg, onda, placa };
  };

  const pines = {
    mx: crearPin(-96, -162, 'MX · RPP', '#E5392E', -68),
    co: crearPin(-10, -48, 'CO · ORIP', '#F4C542', -86),
    ec: crearPin(-42, -8, 'EC · REG', '#1ABC7C', -58),
    pe: crearPin(-30, 44, 'PE · SUNARP', '#2563EB', -42),
  };

  return {
    g, pines,
    ponerTransform(nx, ny, ns = escala, rot = 0) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${rot}) scale(${ns})`);
    },
  };
}

/**
 * Avioncito de papel para cierre compartible.
 */
export function crearAvionPapel(padre, { x = 220, y = 520, escala = 1, rot = -12 } = {}) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${escala})` }, padre);
  svgEl('polygon', { points: '-54,18 68,-14 -20,-34', fill: '#FFFDF7', stroke: '#161A22', 'stroke-width': '4', 'stroke-linejoin': 'round' }, g);
  svgEl('polygon', { points: '-12,8 68,-14 -54,18', fill: '#E2E8F0', stroke: '#161A22', 'stroke-width': '4', 'stroke-linejoin': 'round' }, g);
  svgEl('polygon', { points: '-12,8 68,-14 -18,36', fill: '#CBD5E1', stroke: '#161A22', 'stroke-width': '4', 'stroke-linejoin': 'round' }, g);
  return {
    g,
    ponerTransform(nx, ny, ns = escala, nr = rot) {
      g.setAttribute('transform', `translate(${nx} ${ny}) rotate(${nr}) scale(${ns})`);
    },
  };
}
