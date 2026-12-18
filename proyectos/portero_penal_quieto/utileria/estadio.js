// Sistema Visual Editorial Estilo Stupy Doo para `portero_penal_quieto` (v4 — Animación & Cámara Cinematográfica)
// Referente directo: `referencias/Stupy_Doo_dataset/storyboards/8UvHbB7Eyeg_grid.webp`
// Reglas: 100 % determinista (cero Math.random), IDs de gradiente únicos por beat, sin prefijo `crear*`.
const NS_SVG = 'http://www.w3.org/2000/svg';

export function hash01(semilla) {
  const x = Math.sin(semilla * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const C_PENAL = {
  obsidiana: '#0E0E12',
  papel: '#F2EEE6',
  tinta: '#141418',
  blanco: '#F2EEE6',
  blancoPuro: '#FFFFFF',
  bermellon: '#EE3B24',
  cobalto: '#3347FF',
  cobaltoClaro: '#5568FF',
  lima: '#D4FF00',
  grisLinea: '#3A3A46',
  grisTexto: '#9A9AA8',
};

export function svgEl(tag, attrs = {}, padre = null) {
  const el = document.createElementNS(NS_SVG, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (padre) padre.appendChild(el);
  return el;
}

export function asegurarSVG(padre) {
  if (!padre || padre instanceof SVGElement) return padre;
  let svg = padre.querySelector(':scope > svg.papel-svg-capa');
  if (!svg) {
    svg = document.createElementNS(NS_SVG, 'svg');
    svg.setAttribute('class', 'papel-svg-capa');
    svg.setAttribute('viewBox', '0 0 720 1280');
    svg.setAttribute('width', '720');
    svg.setAttribute('height', '1280');
    svg.style.cssText = 'position:absolute;inset:0;width:720px;height:1280px;overflow:visible;pointer-events:none;';
    padre.appendChild(svg);
  }
  return svg;
}

export function montarGrupo(padre, x = 360, y = 595) {
  return svgEl('g', { transform: `translate(${x}, ${y})` }, asegurarSVG(padre));
}

export function posicionarGrupo(el, { x = 360, y = 595, s = 1, r = 0, op = 1 } = {}) {
  el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
  el.style.opacity = String(Math.max(0, Math.min(1, op)));
}

export function asegurarDefsStupy(svg, prefijo = 'sd1') {
  let defs = svg.querySelector(':scope > defs');
  if (!defs) defs = svgEl('defs', {}, svg);
  if (defs.querySelector(`#${prefijo}_roja`)) return prefijo;

  const gRoja = svgEl('linearGradient', { id: `${prefijo}_roja`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#8A180D' }, gRoja);
  svgEl('stop', { offset: '26%', 'stop-color': '#EE3B24' }, gRoja);
  svgEl('stop', { offset: '44%', 'stop-color': '#FF8A73' }, gRoja);
  svgEl('stop', { offset: '72%', 'stop-color': '#DC2B18' }, gRoja);
  svgEl('stop', { offset: '100%', 'stop-color': '#6E1108' }, gRoja);

  const gAzul = svgEl('linearGradient', { id: `${prefijo}_azul`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#1824AA', 'stop-opacity': '0.88' }, gAzul);
  svgEl('stop', { offset: '42%', 'stop-color': '#5E70FF', 'stop-opacity': '0.96' }, gAzul);
  svgEl('stop', { offset: '100%', 'stop-color': '#141D8C', 'stop-opacity': '0.82' }, gAzul);

  const gHeat = svgEl('radialGradient', { id: `${prefijo}_heat`, cx: '50%', cy: '50%', r: '50%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#5B6EFF', 'stop-opacity': '0.9' }, gHeat);
  svgEl('stop', { offset: '55%', 'stop-color': '#3347FF', 'stop-opacity': '0.36' }, gHeat);
  svgEl('stop', { offset: '100%', 'stop-color': '#3347FF', 'stop-opacity': '0' }, gHeat);

  const gImp = svgEl('radialGradient', { id: `${prefijo}_lima`, cx: '50%', cy: '50%', r: '50%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#D4FF00', 'stop-opacity': '0.88' }, gImp);
  svgEl('stop', { offset: '60%', 'stop-color': '#D4FF00', 'stop-opacity': '0.2' }, gImp);
  svgEl('stop', { offset: '100%', 'stop-color': '#D4FF00', 'stop-opacity': '0' }, gImp);

  return prefijo;
}

// ---------------------------------------------------------------------------
// 1. Atmósfera Editorial Stupy Doo (4 capas con parallax real y visor animado)
// ---------------------------------------------------------------------------
export function poblarFondoStupy(capas, estilo = 'obsidiana', { semilla = 11, visorLima = false } = {}) {
  const esPapel = estilo === 'papel';
  const colorBase = esPapel ? C_PENAL.papel : C_PENAL.obsidiana;
  const colMicro = esPapel ? C_PENAL.tinta : C_PENAL.blancoPuro;

  // CAPA FONDO: base mate pura + constelación fina editorial
  const gFondo = montarGrupo(capas.fondo, 360, 595);
  svgEl('rect', { x: -460, y: -760, width: 920, height: 1520, fill: colorBase }, gFondo);

  const puntos = [];
  for (let i = 0; i < 30; i += 1) {
    const px = (hash01(semilla + i * 2.9) - 0.5) * 680;
    const py = (hash01(semilla + i * 6.7) - 0.5) * 640;
    const pr = 1.2 + hash01(semilla + i * 4.3) * 1.6;
    const vel = 14 + hash01(semilla + i * 9.1) * 24;
    const el = svgEl('circle', { cx: px, cy: py, r: pr, fill: colMicro, opacity: esPapel ? 0.16 : 0.32 }, gFondo);
    puntos.push({ el, px, py, vel, fase: hash01(semilla + i * 11.3) * Math.PI * 2 });
  }

  // CAPA MEDIO: retícula arquitectónica fina + esquinas visor lima animables
  const gMedio = montarGrupo(capas.medio, 360, 595);
  svgEl('line', { x1: -340, y1: 185, x2: 340, y2: 185, stroke: colMicro, 'stroke-width': 1.2, opacity: esPapel ? 0.2 : 0.18 }, gMedio);
  svgEl('line', { x1: -340, y1: -195, x2: 340, y2: -195, stroke: colMicro, 'stroke-width': 1, opacity: esPapel ? 0.14 : 0.1 }, gMedio);

  const gVisor = svgEl('g', {}, gMedio);
  if (visorLima) {
    const bw = 278;
    const bh = 225;
    const L = 28;
    for (const d of [
      `M ${-bw} ${-bh + L} L ${-bw} ${-bh} L ${-bw + L} ${-bh}`,
      `M ${bw - L} ${-bh} L ${bw} ${-bh} L ${bw} ${-bh + L}`,
      `M ${-bw} ${bh - L} L ${-bw} ${bh} L ${-bw + L} ${bh}`,
      `M ${bw - L} ${bh} L ${bw} ${bh} L ${bw} ${bh - L}`,
    ]) {
      svgEl('path', { d, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2.8, opacity: 0.88 }, gVisor);
    }
  }

  // CAPA FRENTE: micro-destellos y líneas de profundidad en primer plano (parallax 1.5x)
  const gFrente = montarGrupo(capas.frente, 360, 595);
  const frentePts = [];
  for (let i = 0; i < 14; i += 1) {
    const px = (hash01(semilla + 90 + i * 3.7) - 0.5) * 600;
    const py = (hash01(semilla + 90 + i * 5.9) - 0.5) * 480;
    const el = svgEl('circle', { cx: px, cy: py, r: 2.1, fill: i % 3 === 0 ? (esPapel ? C_PENAL.bermellon : C_PENAL.lima) : colMicro, opacity: 0.3 }, gFrente);
    frentePts.push({ el, px, py, vel: 24 + i * 3.2, fase: i * 1.1 });
  }

  return {
    actualizar(t, pLock = 0) {
      if (visorLima) {
        const sVisor = 1.06 - pLock * 0.08 + Math.sin(t * 3.2) * 0.01;
        gVisor.setAttribute('transform', `scale(${sVisor.toFixed(3)})`);
      }
      for (const p of puntos) {
        const dy = ((p.py - t * p.vel + 320) % 640) - 320;
        p.el.setAttribute('cy', dy.toFixed(1));
        p.el.setAttribute('opacity', ((esPapel ? 0.08 : 0.16) + 0.18 * (0.5 + 0.5 * Math.sin(t * 2.5 + p.fase))).toFixed(2));
      }
      for (const f of frentePts) {
        const dy = ((f.py - t * f.vel + 240) % 480) - 240;
        const dx = f.px + Math.sin(t * 2.1 + f.fase) * 16;
        f.el.setAttribute('cx', dx.toFixed(1));
        f.el.setAttribute('cy', dy.toFixed(1));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Portería Arquitectónica en Perspectiva (firma Stupy Doo)
// ---------------------------------------------------------------------------
export function armarPorteriaStupy(padre, { ancho = 600, alto = 200, profundidad = 36, estilo = 'obsidiana', prefijo = 'sd1' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStupy(svg, prefijo);
  const g = montarGrupo(padre, 360, 620);
  const esPapel = estilo === 'papel';
  const colPoste = esPapel ? C_PENAL.tinta : C_PENAL.blancoPuro;
  const colRed = esPapel ? '#1A1A22' : '#FFFFFF';

  const xL = -ancho / 2;
  const xR = ancho / 2;
  const yT = -alto / 2;
  const yB = alto / 2;
  const bxL = xL + profundidad;
  const bxR = xR - profundidad;
  const byT = yT + 14;
  const byB = yB - 8;

  svgEl('line', { x1: xL - 44, y1: yB + 2, x2: xR + 44, y2: yB + 2, stroke: colPoste, 'stroke-width': 1.5, opacity: 0.35 }, g);
  svgEl('line', { x1: xL - 44, y1: yB + 58, x2: xR + 44, y2: yB + 58, stroke: colPoste, 'stroke-width': 1, opacity: 0.16 }, g);

  const gRed = svgEl('g', { opacity: esPapel ? 0.2 : 0.24 }, g);
  for (let i = 0; i <= 26; i += 1) {
    const f = i / 26;
    const x1 = bxL + (bxR - bxL) * f;
    svgEl('line', { x1: x1.toFixed(1), y1: byT, x2: x1.toFixed(1), y2: byB, stroke: colRed, 'stroke-width': 1 }, gRed);
  }
  for (let j = 0; j <= 10; j += 1) {
    const f = j / 10;
    const y1 = byT + (byB - byT) * f;
    svgEl('line', { x1: bxL, y1: y1.toFixed(1), x2: bxR, y2: y1.toFixed(1), stroke: colRed, 'stroke-width': 1 }, gRed);
  }
  for (let j = 0; j <= 8; j += 1) {
    const f = j / 8;
    svgEl('line', { x1: xL, y1: (yT + alto * f).toFixed(1), x2: bxL, y2: (byT + (byB - byT) * f).toFixed(1), stroke: colRed, 'stroke-width': 1 }, gRed);
    svgEl('line', { x1: xR, y1: (yT + alto * f).toFixed(1), x2: bxR, y2: (byT + (byB - byT) * f).toFixed(1), stroke: colRed, 'stroke-width': 1 }, gRed);
  }
  for (let i = 1; i < 12; i += 1) {
    const f = i / 12;
    svgEl('line', {
      x1: (xL + ancho * f).toFixed(1), y1: yT,
      x2: (bxL + (bxR - bxL) * f).toFixed(1), y2: byT,
      stroke: colRed, 'stroke-width': 0.9, opacity: 0.7,
    }, gRed);
  }

  const heatIzq = svgEl('ellipse', { cx: -ancho * 0.31, cy: 14, rx: 94, ry: 56, fill: `url(#${prefijo}_heat)`, opacity: 0 }, g);
  const heatDer = svgEl('ellipse', { cx: ancho * 0.31, cy: 14, rx: 94, ry: 56, fill: `url(#${prefijo}_heat)`, opacity: 0 }, g);

  const gInterior = svgEl('g', {}, g);

  svgEl('path', {
    d: `M ${xL} ${yB} L ${xL} ${yT} L ${xR} ${yT} L ${xR} ${yB}`,
    fill: 'none', stroke: colPoste, 'stroke-width': 7.5, 'stroke-linecap': 'square', 'stroke-linejoin': 'miter',
  }, g);

  return {
    g,
    gInterior,
    poner(opts) { posicionarGrupo(g, opts); },
    sacudirRed(dx, dy) { gRed.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`); },
    nivelCalor(op) {
      const v = Math.max(0, Math.min(1, op)).toFixed(2);
      heatIzq.setAttribute('opacity', v);
      heatDer.setAttribute('opacity', v);
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Cápsula 3D del Portero + Abanico Estroboscópico Cobalto
// ---------------------------------------------------------------------------
export function armarCapsulaPortero(padre, { w = 44, h = 136, color = 'roja', prefijo = 'sd1' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStupy(svg, prefijo);
  const g = svgEl('g', {}, padre);
  const fillUrl = color === 'azul' ? `url(#${prefijo}_azul)` : `url(#${prefijo}_roja)`;
  svgEl('ellipse', { cx: 0, cy: h / 2 + 2, rx: w * 0.65, ry: 6, fill: '#000000', opacity: 0.5 }, g);
  svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: w / 2, fill: fillUrl }, g);
  const reflejo = svgEl('rect', { x: -w * 0.16, y: -h * 0.42, width: w * 0.12, height: h * 0.84, rx: w * 0.06, fill: '#FFFFFF', opacity: color === 'azul' ? 0.2 : 0.34 }, g);

  return {
    g,
    poner({ x = 0, y = 0, r = 0, s = 1, op = 1 } = {}) {
      g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})`);
      g.style.opacity = String(Math.max(0, Math.min(1, op)));
    },
    brillar(t) {
      reflejo.setAttribute('x', (-w * 0.16 + Math.sin(t * 2.5) * 4).toFixed(1));
    },
  };
}

export function armarAbanicoCobalto(padre, { hojasPorLado = 5, w = 42, h = 165, prefijo = 'sd1' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStupy(svg, prefijo);
  const g = svgEl('g', {}, padre);
  const hojas = [];

  for (const dir of [-1, 1]) {
    for (let i = 1; i <= hojasPorLado; i += 1) {
      const frac = i / hojasPorLado;
      const angMax = dir * (16 + frac * 58);
      const hoja = svgEl('g', { transform: 'translate(0, 82)' }, g);
      svgEl('rect', {
        x: -w / 2, y: -h, width: w, height: h, rx: w / 2,
        fill: `url(#${prefijo}_azul)`, opacity: (0.3 + (1 - frac) * 0.36).toFixed(2),
      }, hoja);
      hojas.push({ el: hoja, angMax, frac });
    }
  }

  return {
    g,
    actualizar(pAbrir, t = 0) {
      for (const h of hojas) {
        const pLocal = Math.max(0, Math.min(1, pAbrir * 1.4 - (1 - h.frac) * 0.24));
        const micro = pLocal >= 0.8 ? Math.sin(t * 4.5 + h.frac * 5.2) * 3.2 : 0;
        const ang = h.angMax * pLocal + micro;
        h.el.setAttribute('transform', `translate(0, 82) rotate(${ang.toFixed(1)}) scale(${(0.32 + pLocal * 0.68).toFixed(3)})`);
        h.el.style.opacity = String(Math.min(1, pLocal * 1.6).toFixed(2));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Escena Editorial Papel Crema: Alcance Imposible 7,32 m + Estela de Salto — Beat 03
// ---------------------------------------------------------------------------
export function armarAlcanceEditorial(padre, { prefijo = 'sd3' } = {}) {
  const g = montarGrupo(padre, 360, 610);
  const arco = armarPorteriaStupy(g, { ancho: 580, alto: 195, profundidad: 32, estilo: 'papel', prefijo });
  arco.poner({ x: 0, y: 20, s: 1 });

  // Cota superior animada 0 -> 7,32 METROS
  const cotaLinea = svgEl('line', { x1: 0, y1: -118, x2: 0, y2: -118, stroke: C_PENAL.tinta, 'stroke-width': 2.8 }, g);
  const txtAncho = svgEl('text', { x: 0, y: -136, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 48, fill: C_PENAL.tinta }, g);
  txtAncho.textContent = '0,00 METROS';

  // Estelas fantasma (afterimages) del portero lanzándose hacia el poste
  const estelas = [];
  for (let i = 0; i < 3; i += 1) {
    estelas.push(armarCapsulaPortero(arco.gInterior, { w: 42, h: 132, color: 'roja', prefijo }));
  }
  const zonaAlcance = svgEl('path', { d: 'M 0 115 L 0 115', fill: C_PENAL.bermellon, opacity: 0.14 }, arco.gInterior);
  const brechaLinea = svgEl('line', { x1: 150, y1: -48, x2: 248, y2: -56, stroke: C_PENAL.bermellon, 'stroke-width': 3.5, 'stroke-dasharray': '8 6', opacity: 0 }, arco.gInterior);
  const portero = armarCapsulaPortero(arco.gInterior, { w: 44, h: 136, color: 'roja', prefijo });
  portero.poner({ x: 0, y: 28 });

  // Diana cobalto pulsante en la esquina superior derecha
  const diana1 = svgEl('circle', { cx: 248, cy: -56, r: 22, fill: 'none', stroke: C_PENAL.cobalto, 'stroke-width': 4.5 }, arco.gInterior);
  const diana2 = svgEl('circle', { cx: 248, cy: -56, r: 36, fill: 'none', stroke: C_PENAL.cobalto, 'stroke-width': 2, 'stroke-dasharray': '6 6', opacity: 0.6 }, arco.gInterior);
  const bolaEsquina = svgEl('circle', { cx: 248, cy: -56, r: 10, fill: C_PENAL.cobalto }, arco.gInterior);
  const lblDist = svgEl('text', { x: 0, y: 175, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: C_PENAL.bermellon }, g);
  lblDist.textContent = '3,66 m HASTA EL POSTE';

  return {
    g,
    actualizar(pCota, pEstira, t) {
      cotaLinea.setAttribute('x1', (-pCota * 290).toFixed(1));
      cotaLinea.setAttribute('x2', (pCota * 290).toFixed(1));
      txtAncho.textContent = `${(pCota * 7.32).toFixed(2).replace('.', ',')} METROS`;

      // Afterimages con desfase temporal para sensación real de velocidad
      estelas.forEach((est, idx) => {
        const pLag = Math.max(0, pEstira - (idx + 1) * 0.14);
        est.poner({
          x: pLag * 138,
          y: 28 - Math.sin(pLag * Math.PI) * 26,
          r: pLag * 62,
          op: pEstira > 0.08 ? 0.24 - idx * 0.06 : 0,
        });
      });

      const alcanceX = pEstira * 182;
      zonaAlcance.setAttribute('d', `M 0 96 L ${alcanceX.toFixed(1)} -56 L ${alcanceX.toFixed(1)} 96 Z`);
      portero.poner({
        x: pEstira * 138,
        y: 28 - Math.sin(pEstira * Math.PI) * 26,
        r: pEstira * 62,
      });
      portero.brillar(t);

      brechaLinea.setAttribute('x1', (138 * pEstira + 44).toFixed(1));
      brechaLinea.setAttribute('opacity', pEstira > 0.65 ? ((pEstira - 0.65) * 2.8).toFixed(2) : '0');

      const pulso = 18 + Math.sin(t * 8) * 8;
      diana1.setAttribute('r', pulso.toFixed(1));
      diana2.setAttribute('r', (30 + Math.cos(t * 6) * 10).toFixed(1));
      bolaEsquina.setAttribute('r', (9 + Math.cos(t * 8) * 3).toFixed(1));
      lblDist.textContent = pEstira > 0.72 ? 'FALTA 1,26 m · INALCANZABLE' : `ESTIRAMIENTO: ${(pEstira * 2.4).toFixed(1).replace('.', ',')} m / 3,66 m`;
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Vista Cenital Superior + Etiquetas Estroboscópicas + Onda Choque — Beat 04
// ---------------------------------------------------------------------------
export function armarVistaSuperiorStupy(padre, { prefijo = 'sd4' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStupy(svg, prefijo);
  const g = montarGrupo(padre, 360, 595);

  const gArcoTop = svgEl('g', { transform: 'translate(0, -182)' }, g);
  svgEl('polygon', { points: '-270,-34 270,-34 235,28 -235,28', fill: '#FFFFFF', opacity: 0.06 }, gArcoTop);
  for (let i = -240; i <= 240; i += 24) {
    svgEl('line', { x1: i, y1: -34, x2: i * 0.87, y2: 28, stroke: '#FFFFFF', 'stroke-width': 1, opacity: 0.24 }, gArcoTop);
  }
  for (const y of [-22, -6, 10, 24]) {
    svgEl('line', { x1: -260, y1: y, x2: 260, y2: y, stroke: '#FFFFFF', 'stroke-width': 1, opacity: 0.24 }, gArcoTop);
  }
  svgEl('path', { d: 'M -270 -34 L -235 28 L 235 28 L 270 -34', fill: 'none', stroke: C_PENAL.blancoPuro, 'stroke-width': 6.5, 'stroke-linejoin': 'round' }, gArcoTop);

  const porteroTop = svgEl('rect', { x: -30, y: 18, width: 60, height: 22, rx: 11, fill: `url(#${prefijo}_roja)` }, gArcoTop);

  svgEl('circle', { cx: 0, cy: 175, r: 7, fill: C_PENAL.blancoPuro }, g);
  const estelaLinea = svgEl('line', { x1: 0, y1: 175, x2: 0, y2: 175, stroke: C_PENAL.lima, 'stroke-width': 3, 'stroke-dasharray': '7 7', opacity: 0.72 }, g);

  const puntosStrobo = [];
  for (let i = 1; i <= 8; i += 1) {
    const f = i / 8;
    const px = f * 165;
    const py = 175 - f * 335;
    const c = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: (4 + f * 5.5).toFixed(1), fill: C_PENAL.blancoPuro, opacity: 0 }, g);
    let tag = null;
    if (i === 2 || i === 5 || i === 8) {
      tag = svgEl('text', {
        x: (px + 18).toFixed(1), y: (py + 6).toFixed(1),
        'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 18,
        fill: i === 8 ? C_PENAL.lima : C_PENAL.grisTexto, opacity: 0,
      }, g);
      tag.textContent = `${(f * 0.38).toFixed(2).replace('.', ',')} s`;
    }
    puntosStrobo.push({ el: c, tag, f });
  }
  const glowBalon = svgEl('circle', { cx: 0, cy: 175, r: 34, fill: `url(#${prefijo}_lima)`, opacity: 0 }, g);
  const ondaChoque1 = svgEl('circle', { cx: 165, cy: -160, r: 14, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 5, opacity: 0 }, g);
  const ondaChoque2 = svgEl('circle', { cx: 165, cy: -160, r: 14, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 3, opacity: 0 }, g);
  const balonPunta = svgEl('circle', { cx: 0, cy: 175, r: 11, fill: C_PENAL.blancoPuro }, g);

  const txtTiempo = svgEl('text', { x: -240, y: 12, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 56, fill: C_PENAL.lima }, g);
  txtTiempo.textContent = '0,00 s';
  const txtSub = svgEl('text', { x: -240, y: 54, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 24, fill: C_PENAL.blanco }, g);
  txtSub.textContent = '11 METROS · 108 KM/H';
  const barraVel = svgEl('rect', { x: -240, y: 74, width: 10, height: 14, rx: 7, fill: C_PENAL.bermellon }, g);

  return {
    g,
    actualizar(pVuelo, pPost, t) {
      const bx = pVuelo * 165;
      const by = 175 - pVuelo * 335;
      estelaLinea.setAttribute('x2', bx.toFixed(1));
      estelaLinea.setAttribute('y2', by.toFixed(1));
      balonPunta.setAttribute('cx', bx.toFixed(1));
      balonPunta.setAttribute('cy', by.toFixed(1));
      glowBalon.setAttribute('cx', bx.toFixed(1));
      glowBalon.setAttribute('cy', by.toFixed(1));
      glowBalon.setAttribute('opacity', pVuelo > 0.05 ? (0.68 + 0.3 * Math.sin(t * 12)).toFixed(2) : '0');

      for (const pt of puntosStrobo) {
        const vis = pVuelo >= pt.f ? 0.3 + pt.f * 0.6 : 0;
        pt.el.setAttribute('opacity', vis.toFixed(2));
        if (pt.tag) pt.tag.setAttribute('opacity', pVuelo >= pt.f ? '0.95' : '0');
      }
      porteroTop.setAttribute('x', (-30 + pVuelo * 58 + pPost * 68).toFixed(1));
      txtTiempo.textContent = `${(pVuelo * 0.38).toFixed(2).replace('.', ',')} s`;
      barraVel.setAttribute('width', (16 + pVuelo * 170 + pPost * 78).toFixed(1));

      if (pPost > 0) {
        const c1 = (t * 2.1) % 1;
        const c2 = (t * 2.1 + 0.5) % 1;
        ondaChoque1.setAttribute('r', (16 + c1 * 135).toFixed(1));
        ondaChoque1.setAttribute('opacity', ((1 - c1) * 0.95).toFixed(2));
        ondaChoque2.setAttribute('r', (16 + c2 * 135).toFixed(1));
        ondaChoque2.setAttribute('opacity', ((1 - c2) * 0.75).toFixed(2));
      } else {
        ondaChoque1.setAttribute('opacity', '0');
        ondaChoque2.setAttribute('opacity', '0');
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 6. Telemetría Neural con Osciloscopio Vivo + Afterimages Cobalto Tardías — Beat 05
// ---------------------------------------------------------------------------
export function armarReaccionStupy(padre, { prefijo = 'sd5' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStupy(svg, prefijo);
  const g = montarGrupo(padre, 360, 595);

  const gPanel = svgEl('g', { transform: 'translate(0, -148)' }, g);
  svgEl('line', { x1: -255, y1: 0, x2: 255, y2: 0, stroke: C_PENAL.grisLinea, 'stroke-width': 4, 'stroke-linecap': 'round' }, gPanel);
  const ondaECG = svgEl('polyline', { points: '', fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 3, opacity: 0.9 }, gPanel);
  const barraLag = svgEl('line', { x1: -255, y1: 0, x2: -255, y2: 0, stroke: C_PENAL.lima, 'stroke-width': 8, 'stroke-linecap': 'round' }, gPanel);
  const barraGol = svgEl('line', { x1: -255, y1: 42, x2: -255, y2: 42, stroke: C_PENAL.bermellon, 'stroke-width': 8, 'stroke-linecap': 'round' }, gPanel);

  const tCerebro = svgEl('text', { x: -255, y: -32, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: C_PENAL.lima }, gPanel);
  tCerebro.textContent = 'CEREBRO: 0,00 s';
  const tBalon = svgEl('text', { x: -255, y: 82, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: C_PENAL.bermellon }, gPanel);
  tBalon.textContent = 'BALÓN EN RED: 0,00 s';

  const arco = armarPorteriaStupy(g, { ancho: 560, alto: 175, profundidad: 30, estilo: 'obsidiana', prefijo });
  arco.poner({ x: 0, y: 105, s: 1 });

  const estelasAzul = [
    armarCapsulaPortero(arco.gInterior, { w: 38, h: 118, color: 'azul', prefijo }),
    armarCapsulaPortero(arco.gInterior, { w: 38, h: 118, color: 'azul', prefijo }),
  ];
  const porteroTarde = armarCapsulaPortero(arco.gInterior, { w: 40, h: 122, color: 'azul', prefijo });
  porteroTarde.poner({ x: 0, y: 24 });

  const impactoRed = svgEl('circle', { cx: 210, cy: -18, r: 10, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 5.5, opacity: 0 }, arco.gInterior);
  const bolaRed = svgEl('circle', { cx: 0, cy: 110, r: 12, fill: C_PENAL.blancoPuro }, arco.gInterior);
  const selloTarde = svgEl('text', { x: 175, y: -52, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 28, fill: C_PENAL.bermellon, opacity: 0 }, arco.gInterior);
  selloTarde.textContent = 'YA ES GOL';

  return {
    g,
    actualizar(pLag, pGol, t) {
      barraLag.setAttribute('x2', (-255 + pLag * 265).toFixed(1));
      tCerebro.textContent = `CEREBRO PROCESA: ${(pLag * 0.2).toFixed(2).replace('.', ',')} s`;
      barraGol.setAttribute('x2', (-255 + pGol * 510).toFixed(1));
      tBalon.textContent = pGol >= 0.96 ? 'BALÓN EN RED · 0,38 s' : `BALÓN VUELA: ${(pGol * 0.38).toFixed(2).replace('.', ',')} s`;

      // Osciloscopio neural vivo encima de la barra
      const pts = [];
      const anchoOnda = Math.max(20, pLag * 265);
      for (let i = 0; i <= 24; i += 1) {
        const x = -255 + (anchoOnda * i) / 24;
        const pico = Math.sin(i * 1.4 - t * 14) * Math.exp(-Math.pow((i - 18) / 6, 2)) * 22;
        pts.push(`${x.toFixed(1)},${(-12 + pico).toFixed(1)}`);
      }
      ondaECG.setAttribute('points', pts.join(' '));

      const pSaltoTarde = Math.max(0, (pLag - 0.45) / 0.55);
      estelasAzul.forEach((est, idx) => {
        const pE = Math.max(0, pSaltoTarde - (idx + 1) * 0.16);
        est.poner({ x: pE * 125, y: 24 - Math.sin(pE * Math.PI) * 20, r: pE * 58, op: pSaltoTarde > 0.05 ? 0.3 - idx * 0.1 : 0 });
      });
      porteroTarde.poner({
        x: pSaltoTarde * 125,
        y: 24 - Math.sin(pSaltoTarde * Math.PI) * 20,
        r: pSaltoTarde * 58,
      });

      bolaRed.setAttribute('cx', (pGol * 210).toFixed(1));
      bolaRed.setAttribute('cy', (110 - pGol * 128).toFixed(1));
      if (pGol >= 0.84) {
        const ciclo = (t * 2.6) % 1;
        impactoRed.setAttribute('r', (14 + ciclo * 60).toFixed(1));
        impactoRed.setAttribute('opacity', (1 - ciclo).toFixed(2));
        arco.sacudirRed(Math.sin(t * 28) * 5, 0);
        selloTarde.setAttribute('opacity', '1');
      } else {
        impactoRed.setAttribute('opacity', '0');
        selloTarde.setAttribute('opacity', '0');
      }
    },
  };
}
