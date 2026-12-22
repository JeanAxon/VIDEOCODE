// Motor visual cinematográfico Comic Pro para trampa_cuenta_conjunta (720x1280, 30 fps)
// Full-bleed por acto, sombreado cel-shading con rim-light, 4 capas activas,
// texto auto-acotado (CERO desbordes en recuadros) y curvas expresivas de motion-skills.

import { ease, tramo, lim, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearNotificacionVidrioDOM } from '@libreria/estudioFintech.js';
import { calcularActitudOrganica, impulsoAmortiguado, suaveQuintico } from '@motor/camaraPlanos.js';

export { calcularActitudOrganica, impulsoAmortiguado, suaveQuintico };

export const NS_SVG = 'http://www.w3.org/2000/svg';

export const PALETAS = {
  papel: {
    claro: true,
    fondo1: '#FBF7F0', fondo2: '#F5ECDF', fondo3: '#EDE0CE',
    acento: '#EA580C', oro: '#D97706', cian: '#0284C7', verde: '#16A34A',
    tinta: '#111827', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
  durazno: {
    claro: true,
    fondo1: '#FFF5EB', fondo2: '#FFE7D1', fondo3: '#FAD9BE',
    acento: '#DC2626', oro: '#EA580C', cian: '#0369A1', verde: '#15803D',
    tinta: '#111827', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
  cielo: {
    claro: true,
    fondo1: '#F0F7FF', fondo2: '#E0EFFE', fondo3: '#CFE5FC',
    acento: '#2563EB', oro: '#D97706', cian: '#0284C7', verde: '#16A34A',
    tinta: '#0F172A', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
  menta: {
    claro: true,
    fondo1: '#EFFBF4', fondo2: '#DCF5E7', fondo3: '#C8EDD9',
    acento: '#16A34A', oro: '#D97706', cian: '#0284C7', verde: '#15803D',
    tinta: '#064E3B', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
  noche: {
    claro: false,
    fondo1: '#0B132B', fondo2: '#1C2541', fondo3: '#090D16',
    acento: '#FF2A4B', oro: '#FFD93D', cian: '#38E8FF', verde: '#22C55E',
    tinta: '#080B10', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
  banco: {
    claro: false,
    fondo1: '#142B30', fondo2: '#1F444A', fondo3: '#0D1C1F',
    acento: '#FF4D5A', oro: '#FFD93D', cian: '#38E8FF', verde: '#1B8A5A',
    tinta: '#080B10', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
  infografia: {
    claro: false,
    fondo1: '#1E1B4B', fondo2: '#312E81', fondo3: '#151238',
    acento: '#F59E0B', oro: '#FFD93D', cian: '#38E8FF', verde: '#22C55E',
    tinta: '#080B10', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
  solucion: {
    claro: false,
    fondo1: '#0A2620', fondo2: '#124034', fondo3: '#071A16',
    acento: '#22C55E', oro: '#FFD93D', cian: '#38E8FF', verde: '#1B8A5A',
    tinta: '#080B10', blanco: '#FFFFFF', crema: '#FFFDF7',
  },
};

export function hexNum(hex) {
  return Number.parseInt(String(hex).replace('#', ''), 16);
}

export function svgEl(tag, attrs = {}, padre = null) {
  const el = document.createElementNS(NS_SVG, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) el.setAttribute(k, String(v));
  }
  if (padre) padre.appendChild(el);
  return el;
}

export function asegurarLienzoSvg(capa, id = 'svg-capa') {
  let svg = capa.querySelector(`svg[data-id="${id}"]`);
  if (!svg) {
    svg = svgEl('svg', {
      'data-id': id,
      viewBox: '0 0 720 1280',
      width: '720',
      height: '1280',
      style: 'position:absolute;inset:0;width:720px;height:1280px;overflow:visible;pointer-events:none;',
    }, capa);
  }
  return svg;
}

export function ponerTransform(g, { x = 0, y = 0, s = 1, sx = null, sy = null, r = 0, op = 1 } = {}) {
  const escX = sx ?? s;
  const escY = sy ?? s;
  g.setAttribute('transform', `translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${escX.toFixed(4)}, ${escY.toFixed(4)})`);
  g.setAttribute('opacity', String(lim(op, 0, 1).toFixed(3)));
}

/**
 * Texto SVG auto-acotado: NUNCA se desborda de anchoMax (evita cualquier salida de recuadro).
 */
export function textoSeguro(padre, texto, {
  x = 0, y = 0, fs = 28, anchoMax = 280, color = '#FFFFFF',
  ancla = 'middle', peso = '900', espaciado = 0,
} = {}) {
  const str = String(texto);
  const est = str.length * fs * 0.62;
  const fsFinal = est > anchoMax ? Math.max(12, Math.floor(fs * (anchoMax / est))) : fs;
  const t = svgEl('text', {
    x, y,
    'text-anchor': ancla,
    'font-family': "'Outfit', 'Plus Jakarta Sans', 'DejaVu Sans', system-ui, sans-serif",
    'font-size': fsFinal,
    'font-weight': peso,
    fill: color,
    'letter-spacing': espaciado,
  }, padre);
  t.textContent = str;
  return t;
}

/**
 * Fondo full-bleed cinematográfico (capa fondo + medio con luz volumétrica y bokeh animado).
 */
export function construirFondoCine(capas, tipo = 'noche', semilla = 1) {
  const pal = PALETAS[tipo] || PALETAS.noche;
  const svgF = asegurarLienzoSvg(capas.fondo, 'svg-fondo');
  const defs = svgEl('defs', {}, svgF);
  const gid = `bg_${tipo}_${semilla}`;
  const rid = `glow_${tipo}_${semilla}`;

  const lg = svgEl('linearGradient', { id: gid, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': pal.fondo1 }, lg);
  svgEl('stop', { offset: '55%', 'stop-color': pal.fondo2 }, lg);
  svgEl('stop', { offset: '100%', 'stop-color': pal.fondo3 }, lg);

  const rg = svgEl('radialGradient', { id: rid, cx: '52%', cy: '44%', r: '56%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': pal.acento, 'stop-opacity': tipo === 'solucion' ? '0.32' : '0.42' }, rg);
  svgEl('stop', { offset: '55%', 'stop-color': pal.acento, 'stop-opacity': '0.10' }, rg);
  svgEl('stop', { offset: '100%', 'stop-color': pal.fondo1, 'stop-opacity': '0' }, rg);

  svgEl('rect', { width: 720, height: 1280, fill: `url(#${gid})` }, svgF);
  const glowRect = svgEl('rect', { width: 720, height: 1280, fill: `url(#${rid})` }, svgF);

  // Textura editorial sutil de puntos (estilo papel ilustrado de alta riqueza)
  const patId = `dots_${tipo}_${semilla}`;
  const pat = svgEl('pattern', { id: patId, width: 32, height: 32, patternUnits: 'userSpaceOnUse' }, defs);
  svgEl('circle', {
    cx: 16, cy: 16, r: pal.claro ? 1.8 : 1.5,
    fill: pal.claro ? '#94A3B8' : '#FFFFFF',
    opacity: pal.claro ? '0.24' : '0.07',
  }, pat);
  svgEl('rect', { width: 720, height: 1280, fill: `url(#${patId})` }, svgF);

  // Capa medio: manchas orgánicas editoriales + anillos geométricos + partículas continuas
  const svgM = asegurarLienzoSvg(capas.medio, 'svg-medio');
  if (pal.claro) {
    svgEl('circle', { cx: 110, cy: 360, r: 190, fill: pal.acento, opacity: '0.09' }, svgM);
    svgEl('circle', { cx: 615, cy: 740, r: 210, fill: pal.oro, opacity: '0.11' }, svgM);
  }
  const gAros = svgEl('g', { opacity: pal.claro ? '0.14' : '0.09', stroke: pal.cian, 'stroke-width': 2.5, fill: 'none' }, svgM);
  svgEl('circle', { cx: 360, cy: 560, r: 220 }, gAros);
  svgEl('circle', { cx: 360, cy: 560, r: 340, 'stroke-dasharray': '16 14' }, gAros);

  const bokeh = [];
  for (let i = 0; i < 8; i += 1) {
    const bx = ((i * 137 + semilla * 61) % 640) + 40;
    const by = ((i * 193 + semilla * 43) % 720) + 210;
    const br = 16 + ((i * 17 + semilla * 7) % 34);
    const col = i % 3 === 0 ? pal.oro : (i % 3 === 1 ? pal.cian : pal.acento);
    const c = svgEl('circle', { cx: bx, cy: by, r: br, fill: col, opacity: pal.claro ? '0.12' : '0.11' }, svgM);
    bokeh.push({ el: c, bx, by, fase: i * 1.1 + semilla });
  }

  // Partículas continuas en caída diagonal suave (efecto nieve / motas de luz cinematográficas)
  const particulas = [];
  for (let i = 0; i < 22; i += 1) {
    const px0 = ((i * 97 + semilla * 53) % 720);
    const py0 = ((i * 151 + semilla * 71) % 1280);
    const pr = 2.4 + ((i * 13 + semilla * 5) % 42) * 0.1;
    const velY = 34 + ((i * 19 + semilla * 11) % 52);
    const velX = 10 + ((i * 7 + semilla * 3) % 18);
    const col = i % 3 === 0 ? pal.oro : (i % 3 === 1 ? pal.cian : (pal.claro ? pal.acento : '#FFFFFF'));
    const opBase = (pal.claro ? 0.26 : 0.22) + ((i * 11) % 28) * 0.01;
    const p = svgEl('circle', { cx: px0, cy: py0, r: pr.toFixed(1), fill: col, opacity: opBase.toFixed(2) }, svgM);
    particulas.push({ el: p, px0, py0, velY, velX, opBase, fase: i * 0.9 + semilla });
  }

  return {
    pal,
    actualizar(t) {
      const pulso = 0.85 + Math.sin(t * 2.2) * 0.15;
      glowRect.setAttribute('opacity', pulso.toFixed(3));
      gAros.setAttribute('transform', `rotate(${(t * 5.5).toFixed(2)}, 360, 560)`);
      for (const b of bokeh) {
        const dy = Math.sin(t * 1.4 + b.fase) * 18;
        const dx = Math.cos(t * 1.1 + b.fase) * 10;
        b.el.setAttribute('cx', (b.bx + dx).toFixed(1));
        b.el.setAttribute('cy', (b.by + dy).toFixed(1));
      }
      for (const pt of particulas) {
        const py = (pt.py0 + t * pt.velY) % 1320 - 20;
        const px = (pt.px0 + t * pt.velX + Math.sin(t * 1.8 + pt.fase) * 18 + 760) % 760 - 20;
        const op = pt.opBase * (0.68 + Math.sin(t * 2.8 + pt.fase) * 0.32);
        pt.el.setAttribute('cx', px.toFixed(1));
        pt.el.setAttribute('cy', py.toFixed(1));
        pt.el.setAttribute('opacity', op.toFixed(2));
      }
    },
  };
}

/**
 * Personaje Cel-Shaded con volumen, rim-light, parpadeo automático y respiración viva.
 */
export function crearPersonajePro(svgPadre, {
  camisa = '#1D4E89', camisaSombra = '#12263A', piel = '#F2B892', pielSombra = '#C4845C',
  pelo = '#141824', rimColor = '#FF4D5A', expr = 'neutro',
  peloLargo = false, lentes = false, corbata = false, sudor = false,
} = {}) {
  const g = svgEl('g', {}, svgPadre);
  const gCuerpo = svgEl('g', {}, g);
  // Sombra base
  svgEl('ellipse', { cx: 0, cy: 190, rx: 112, ry: 26, fill: '#05070C', opacity: '0.45' }, gCuerpo);
  // Torso
  svgEl('path', { d: 'M-108,195 C-102,102 -74,78 0,78 C74,78 102,102 108,195 Z', fill: camisa, stroke: '#080B10', 'stroke-width': 7 }, gCuerpo);
  // Sombra cel izquierda del torso
  svgEl('path', { d: 'M-106,195 C-100,104 -74,80 -12,78 C-48,108 -58,150 -56,195 Z', fill: camisaSombra, opacity: '0.55' }, gCuerpo);
  // Rim light derecho
  svgEl('path', { d: 'M72,88 C94,114 100,148 102,190', fill: 'none', stroke: rimColor, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.8' }, gCuerpo);

  if (corbata) {
    svgEl('polygon', { points: '-24,78 24,78 0,152', fill: '#F8FAFC', stroke: '#080B10', 'stroke-width': 3 }, gCuerpo);
    svgEl('polygon', { points: '-8,86 8,86 12,150 0,164 -12,150', fill: '#D63031', stroke: '#080B10', 'stroke-width': 3 }, gCuerpo);
  } else {
    svgEl('path', { d: 'M-28,78 L0,118 L28,78 Z', fill: '#E2E8F0', stroke: '#080B10', 'stroke-width': 4 }, gCuerpo);
  }

  // Cabeza articulada (respira e inclina!)
  const gCab = svgEl('g', {}, g);
  svgEl('rect', { x: -20, y: 44, width: 40, height: 42, rx: 14, fill: pielSombra, stroke: '#080B10', 'stroke-width': 5 }, gCab);
  svgEl('circle', { cx: -74, cy: -4, r: 16, fill: pielSombra, stroke: '#080B10', 'stroke-width': 5 }, gCab);
  svgEl('circle', { cx: 74, cy: -4, r: 16, fill: piel, stroke: '#080B10', 'stroke-width': 5 }, gCab);
  svgEl('circle', { cx: 0, cy: -10, r: 76, fill: piel, stroke: '#080B10', 'stroke-width': 7 }, gCab);
  // Cel-shading lateral de rostro
  svgEl('path', { d: 'M-22,-84 A76,76 0 0,0 -22,64 A54,76 0 0,1 -22,-84 Z', fill: pielSombra, opacity: '0.45' }, gCab);
  // Rim-light en mejilla derecha
  svgEl('path', { d: 'M62,-44 A72,72 0 0,1 54,42', fill: 'none', stroke: rimColor, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: '0.7' }, gCab);

  if (peloLargo) {
    svgEl('path', {
      d: 'M-76,-12 C-82,-96 82,-96 76,-12 C78,24 92,58 70,76 L56,10 C32,-34 -32,-34 -56,10 L-70,76 C-92,58 -78,24 -76,-12 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 6,
    }, gCab);
  } else {
    svgEl('path', {
      d: 'M-78,-18 C-84,-96 64,-110 78,-22 C56,-48 16,-58 -20,-52 C-48,-46 -64,-34 -78,-18 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 6,
    }, gCab);
    svgEl('path', { d: 'M-44,-76 C-6,-90 36,-84 62,-56', fill: 'none', stroke: '#4A5568', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.6' }, gCab);
  }

  // Ojos animados (con parpadeo!)
  const gOjos = svgEl('g', {}, gCab);
  if (expr === 'shock') {
    svgEl('ellipse', { cx: -22, cy: -12, rx: 20, ry: 23, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 5 }, gOjos);
    svgEl('ellipse', { cx: 28, cy: -12, rx: 22, ry: 25, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 5 }, gOjos);
    svgEl('circle', { cx: -16, cy: -12, r: 7, fill: '#080B10' }, gOjos);
    svgEl('circle', { cx: 34, cy: -12, r: 7, fill: '#080B10' }, gOjos);
    svgEl('circle', { cx: -13, cy: -16, r: 3, fill: rimColor }, gOjos);
    svgEl('circle', { cx: 37, cy: -16, r: 3, fill: rimColor }, gOjos);
    svgEl('path', { d: 'M-44,-44 Q-22,-58 -2,-42', fill: 'none', stroke: '#080B10', 'stroke-width': 7, 'stroke-linecap': 'round' }, gCab);
    svgEl('path', { d: 'M8,-44 Q30,-60 52,-42', fill: 'none', stroke: '#080B10', 'stroke-width': 7, 'stroke-linecap': 'round' }, gCab);
  } else if (expr === 'enojado') {
    svgEl('ellipse', { cx: -24, cy: -6, rx: 9, ry: 11, fill: '#080B10' }, gOjos);
    svgEl('ellipse', { cx: 24, cy: -6, rx: 9, ry: 11, fill: '#080B10' }, gOjos);
    svgEl('circle', { cx: -22, cy: -9, r: 3, fill: '#FFF' }, gOjos);
    svgEl('circle', { cx: 26, cy: -9, r: 3, fill: '#FFF' }, gOjos);
    svgEl('line', { x1: -44, y1: -28, x2: -8, y2: -14, stroke: '#080B10', 'stroke-width': 8, 'stroke-linecap': 'round' }, gCab);
    svgEl('line', { x1: 44, y1: -28, x2: 8, y2: -14, stroke: '#080B10', 'stroke-width': 8, 'stroke-linecap': 'round' }, gCab);
  } else if (expr === 'preocupado') {
    svgEl('ellipse', { cx: -24, cy: -8, rx: 9, ry: 12, fill: '#080B10' }, gOjos);
    svgEl('ellipse', { cx: 24, cy: -8, rx: 9, ry: 12, fill: '#080B10' }, gOjos);
    svgEl('circle', { cx: -22, cy: -11, r: 3, fill: '#FFF' }, gOjos);
    svgEl('circle', { cx: 26, cy: -11, r: 3, fill: '#FFF' }, gOjos);
    svgEl('line', { x1: -44, y1: -24, x2: -10, y2: -34, stroke: '#080B10', 'stroke-width': 7, 'stroke-linecap': 'round' }, gCab);
    svgEl('line', { x1: 10, y1: -34, x2: 44, y2: -24, stroke: '#080B10', 'stroke-width': 7, 'stroke-linecap': 'round' }, gCab);
  } else {
    svgEl('ellipse', { cx: -24, cy: -8, rx: 9, ry: 11, fill: '#080B10' }, gOjos);
    svgEl('ellipse', { cx: 24, cy: -8, rx: 9, ry: 11, fill: '#080B10' }, gOjos);
    svgEl('circle', { cx: -22, cy: -11, r: 3, fill: '#FFF' }, gOjos);
    svgEl('circle', { cx: 26, cy: -11, r: 3, fill: '#FFF' }, gOjos);
  }

  let gDestelloLentes = null;
  if (lentes) {
    svgEl('rect', { x: -48, y: -22, width: 40, height: 26, rx: 6, fill: '#E0F7FA', 'fill-opacity': '0.82', stroke: '#080B10', 'stroke-width': 5 }, gCab);
    svgEl('rect', { x: 8, y: -22, width: 40, height: 26, rx: 6, fill: '#E0F7FA', 'fill-opacity': '0.82', stroke: '#080B10', 'stroke-width': 5 }, gCab);
    svgEl('line', { x1: -8, y1: -9, x2: 8, y2: -9, stroke: '#080B10', 'stroke-width': 5 }, gCab);
    gDestelloLentes = svgEl('g', { fill: '#FFFFFF', opacity: '0.85' }, gCab);
    svgEl('polygon', { points: '-42,-18 -26,-18 -36,0 -46,0' }, gDestelloLentes);
    svgEl('polygon', { points: '14,-18 30,-18 20,0 10,0' }, gDestelloLentes);
  }

  // Boca
  if (expr === 'shock') {
    svgEl('ellipse', { cx: 6, cy: 36, rx: 17, ry: 22, fill: '#590D22', stroke: '#080B10', 'stroke-width': 5 }, gCab);
    svgEl('ellipse', { cx: 6, cy: 48, rx: 11, ry: 6, fill: '#FF758F' }, gCab);
  } else if (expr === 'enojado') {
    svgEl('path', { d: 'M-22,36 Q0,20 22,36', fill: 'none', stroke: '#080B10', 'stroke-width': 6, 'stroke-linecap': 'round' }, gCab);
  } else if (expr === 'feliz') {
    svgEl('path', { d: 'M-22,26 Q0,46 22,26', fill: 'none', stroke: '#080B10', 'stroke-width': 6, 'stroke-linecap': 'round' }, gCab);
  } else if (expr === 'preocupado') {
    svgEl('path', { d: 'M-18,34 Q0,22 18,34', fill: 'none', stroke: '#080B10', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, gCab);
  } else {
    svgEl('line', { x1: -16, y1: 32, x2: 16, y2: 30, stroke: '#080B10', 'stroke-width': 5, 'stroke-linecap': 'round' }, gCab);
  }

  let gota = null;
  if (sudor) {
    gota = svgEl('path', { d: 'M-58,-34 Q-72,-10 -58,4 Q-44,-10 -58,-34 Z', fill: '#38E8FF', stroke: '#080B10', 'stroke-width': 3.5 }, gCab);
  }

  return {
    g,
    actualizarVida(t, { temblor = 0, inclinacion = 0 } = {}) {
      const resp = Math.sin(t * 2.8) * 3.5;
      const giro = Math.sin(t * 1.9) * 2.4 + inclinacion;
      const tx = temblor > 0 ? Math.sin(t * 48) * temblor : 0;
      gCab.setAttribute('transform', `translate(${tx.toFixed(1)}, ${resp.toFixed(1)}) rotate(${giro.toFixed(2)}, 0, 45)`);
      // Parpadeo natural determinista cada ~3.2 s (salvo shock)
      if (expr !== 'shock') {
        const mod = t % 3.2;
        const sy = mod > 3.05 ? 0.12 : 1;
        gOjos.setAttribute('transform', `translate(0, -10) scale(1, ${sy}) translate(0, 10)`);
      }
      if (gota) {
        const dy = (t * 22) % 18;
        gota.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
      }
      if (gDestelloLentes) {
        const op = 0.5 + Math.sin(t * 3.5) * 0.4;
        gDestelloLentes.setAttribute('opacity', op.toFixed(2));
      }
    },
  };
}

/**
 * Llave dorada metálica con volumen y brillo.
 */
export function crearLlaveOro(svgPadre, { color = '#FFD93D', colorBorde = '#D97706', tachada = false } = {}) {
  const g = svgEl('g', {}, svgPadre);
  svgEl('circle', { cx: -36, cy: 0, r: 28, fill: color, stroke: '#080B10', 'stroke-width': 5 }, g);
  svgEl('circle', { cx: -36, cy: 0, r: 10, fill: '#0B192C', stroke: '#080B10', 'stroke-width': 3 }, g);
  svgEl('rect', { x: -8, y: -10, width: 72, height: 20, rx: 5, fill: color, stroke: '#080B10', 'stroke-width': 5 }, g);
  svgEl('line', { x1: -2, y1: -4, x2: 56, y2: -4, stroke: '#FFF7CC', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  svgEl('rect', { x: 28, y: 10, width: 12, height: 16, rx: 2, fill: colorBorde, stroke: '#080B10', 'stroke-width': 4 }, g);
  svgEl('rect', { x: 46, y: 10, width: 12, height: 20, rx: 2, fill: colorBorde, stroke: '#080B10', 'stroke-width': 4 }, g);
  if (tachada) {
    svgEl('line', { x1: -66, y1: -32, x2: 68, y2: 32, stroke: '#FF2A4B', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
  }
  return g;
}

/**
 * Sello de impacto cinematográfico con texto 100 % auto-acotado (jamás se sale del recuadro).
 */
export function crearSelloImpacto(svgPadre, texto, { color = '#FF1E42', w = 360, h = 76, fs = 30, borde = '#FFFFFF' } = {}) {
  const g = svgEl('g', {}, svgPadre);
  svgEl('rect', { x: -w / 2 + 6, y: -h / 2 + 8, width: w, height: h, rx: 14, fill: '#05070C', opacity: '0.5' }, g);
  svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: color, stroke: borde, 'stroke-width': 4 }, g);
  textoSeguro(g, texto, { x: 0, y: 10, fs, anchoMax: w - 34, color: '#FFFFFF' });
  return g;
}

/**
 * Tarjeta editorial con cabecera, cuerpo y textos garantizados dentro del borde.
 */
export function crearTarjetaCine(svgPadre, { w = 580, h = 250, fondo = '#102542', borde = '#38E8FF', rx = 24 } = {}) {
  const g = svgEl('g', {}, svgPadre);
  svgEl('rect', { x: -w / 2 + 8, y: -h / 2 + 12, width: w, height: h, rx, fill: '#05070C', opacity: '0.45' }, g);
  svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx, fill: fondo, stroke: borde, 'stroke-width': 5 }, g);
  return g;
}

/**
 * Helper de entrada ágil con overshoot (curva motion-skills).
 */
export function entradaPop(t, t0, dur = 0.36) {
  const p = tramo(t, t0, t0 + dur);
  return ease.back(p);
}

export function transicionActo(numBeat) {
  if (numBeat === 1) return { entra: null, sale: 'X1' };
  const t = secuenciaTransiciones(numBeat - 1, { semilla: 17 });
  return numBeat === 20 ? { entra: t.entra, sale: null } : t;
}

/**
 * Contenedor de cámara interna por beat (permite zoom dramático, paneo y cortes dentro de un mismo beat).
 */
export function crearCamaraBeat(svgPadre, { amplitudPx = 7, rollGrados = 0.42, fase = 0 } = {}) {
  const g = svgEl('g', {}, svgPadre);
  return {
    g,
    aplicar({ x = 360, y = 560, zoom = 1, rot = 0, t = null, tImpacto = null, fuerzaImpacto = 0.045 } = {}) {
      // Actitud orgánica de cámara cinematográfica (@motor/camaraPlanos.js) + impulso amortiguado en golpes
      const act = t !== null
        ? calcularActitudOrganica(t, { amplitudPx, profundidadRel: 0.008, rollGrados, fase })
        : { xPx: 0, yPx: 0, zRel: 0, rollGrados: 0 };
      const imp = (t !== null && tImpacto !== null)
        ? impulsoAmortiguado(t, tImpacto, 0.28)
        : 0;
      const zoomFinal = Math.max(0.5, zoom + act.zRel + imp * fuerzaImpacto);
      const rotFinal = rot + act.rollGrados + imp * 0.85;
      const xFinal = x + act.xPx * 0.5;
      const yFinal = y + act.yPx * 0.5 - imp * 6;
      const tx = 360 - xFinal * zoomFinal;
      const ty = 560 - yFinal * zoomFinal;
      g.setAttribute(
        'transform',
        `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${rotFinal.toFixed(2)}, ${(xFinal * zoomFinal).toFixed(1)}, ${(yFinal * zoomFinal).toFixed(1)}) scale(${zoomFinal.toFixed(4)})`
      );
    },
  };
}

export const montarCamaraBeat = crearCamaraBeat;

/**
 * Monta una notificación bancaria/aseguradora estilo Vidrio Líquido (@libreria/estudioFintech.js)
 * en zona segura sobre los subtítulos (y = 755 por defecto).
 */
export function montarNotificacionFintech(capaFrente, {
  app = 'ASEGURADORA',
  tiempo = 'ahora',
  mensaje = 'Notificación de póliza',
  monto = '$100,000',
  colorAcento = '#FF4D5A',
  y = 742,
} = {}) {
  const notif = crearNotificacionVidrioDOM({
    app, tiempo, mensaje, monto, anchoPx: 590, colorAcento,
  });
  Object.assign(notif.elemento.style, {
    position: 'absolute',
    left: '65px',
    top: `${y}px`,
    background: 'rgba(11, 19, 43, 0.86)',
    border: `2px solid ${colorAcento}`,
    boxShadow: '0 14px 32px rgba(0, 0, 0, 0.36)',
    fontFamily: "'Plus Jakarta Sans', 'Outfit', system-ui, sans-serif",
    zIndex: '20',
  });
  capaFrente.appendChild(notif.elemento);
  return notif;
}

/**
 * Brazo/mano articulada en estilo cel-shading (para meter tarjeta, golpear escritorio, manos a la cabeza).
 */
export function crearManoAccion(svgPadre, { manga = '#1D4E89', piel = '#F2B892' } = {}) {
  const g = svgEl('g', {}, svgPadre);
  svgEl('rect', { x: -24, y: 0, width: 48, height: 150, rx: 20, fill: manga, stroke: '#080B10', 'stroke-width': 6 }, g);
  svgEl('circle', { cx: 0, cy: -8, r: 28, fill: piel, stroke: '#080B10', 'stroke-width': 6 }, g);
  return g;
}

/**
 * Mazo de juez animado (pivote en el extremo del mango para dar golpe real!).
 */
export function crearMazoJuez(svgPadre) {
  const g = svgEl('g', {}, svgPadre);
  svgEl('rect', { x: -12, y: -150, width: 24, height: 155, rx: 8, fill: '#92400E', stroke: '#080B10', 'stroke-width': 5 }, g);
  svgEl('rect', { x: -64, y: -190, width: 128, height: 56, rx: 14, fill: '#B45309', stroke: '#080B10', 'stroke-width': 6 }, g);
  svgEl('rect', { x: -72, y: -186, width: 18, height: 48, rx: 5, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 4 }, g);
  svgEl('rect', { x: 54, y: -186, width: 18, height: 48, rx: 5, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 4 }, g);
  return g;
}

/**
 * Óvalo/círculo dibujado a mano con trazo animado (stroke-dashoffset de 0 a 1).
 */
export function crearCirculoTrazo(svgPadre, { rx = 180, ry = 54, color = '#FF1E42', grosor = 9 } = {}) {
  const perim = Math.round(2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2));
  const el = svgEl('ellipse', {
    cx: 0, cy: 0, rx, ry,
    fill: 'none', stroke: color, 'stroke-width': grosor, 'stroke-linecap': 'round',
    'stroke-dasharray': perim, 'stroke-dashoffset': perim,
  }, svgPadre);
  return {
    el,
    progreso(p) {
      const k = lim(p, 0, 1);
      el.setAttribute('stroke-dashoffset', (perim * (1 - k)).toFixed(1));
    },
  };
}
