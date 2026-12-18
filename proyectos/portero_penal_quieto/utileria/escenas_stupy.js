// Escenas y visualizaciones editoriales estilo Stupy Doo para Beats 6–20 (`portero_penal_quieto`)
// Reglas: 100 % determinista (cero Math.random), IDs únicos por beat, sin prefijo `crear*`.
import {
  C_PENAL,
  hash01,
  svgEl,
  asegurarSVG,
  montarGrupo,
  asegurarDefsStupy,
  armarPorteriaStupy,
  armarCapsulaPortero,
  armarAbanicoCobalto,
} from './estadio.js';

// ---------------------------------------------------------------------------
// BEAT 06: «NO REACCIONAN: ADIVINAN» — Rebobinado (-0,10 s) + APUESTA (Stupy Doo frame 4)
// ---------------------------------------------------------------------------
export function armarApuestaStupy(padre, { prefijo = 'sd6' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStupy(svg, prefijo);
  const g = montarGrupo(padre, 360, 595);

  // Palabra gigante APUESTA + tiempo negativo -0,10 s (idéntico al frame 4 de Stupy Doo)
  const txtNeg = svgEl('text', { x: -240, y: -110, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 48, fill: C_PENAL.lima }, g);
  txtNeg.textContent = '-0,10 s';
  const txtApuesta = svgEl('text', { x: 0, y: -42, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 92, fill: C_PENAL.blancoPuro, opacity: 0.96 }, g);
  txtApuesta.textContent = 'APUESTA';
  const txtSub = svgEl('text', { x: 0, y: -6, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: C_PENAL.grisTexto }, g);
  txtSub.textContent = 'DECIDE ANTES DEL IMPACTO';

  // Cono de predicción doble (izq/der) + balón rebobinando al punto penal
  const conoIzq = svgEl('polygon', { points: '0,165 -210,30 -95,30', fill: C_PENAL.cobalto, opacity: 0.22 }, g);
  const conoDer = svgEl('polygon', { points: '0,165 210,30 95,30', fill: C_PENAL.bermellon, opacity: 0.22 }, g);
  const bola = svgEl('circle', { cx: 145, cy: 35, r: 13, fill: C_PENAL.blancoPuro }, g);
  const anillo = svgEl('circle', { cx: 0, cy: 165, r: 18, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 3.5, 'stroke-dasharray': '8 6' }, g);

  return {
    g,
    actualizar(pRewind, pLock, t) {
      // Balón rebobina desde la esquina (145,35) al punto penal (0,165)
      const bx = 145 * (1 - pRewind);
      const by = 35 + pRewind * 130;
      bola.setAttribute('cx', bx.toFixed(1));
      bola.setAttribute('cy', by.toFixed(1));
      const negVal = -0.1 * pRewind;
      txtNeg.textContent = `${negVal.toFixed(2).replace('.', ',')} s`;
      txtApuesta.setAttribute('transform', `scale(${(0.88 + pLock * 0.14).toFixed(3)})`);
      anillo.setAttribute('r', (18 + Math.sin(t * 7) * 7 + pLock * 16).toFixed(1));
      const alterna = Math.sin(t * 5.5) > 0;
      conoIzq.setAttribute('opacity', (alterna ? 0.36 : 0.12).toFixed(2));
      conoDer.setAttribute('opacity', (alterna ? 0.12 : 0.36).toFixed(2));
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 07: «3 PISTAS EN MILISEGUNDOS» — Silueta biomecánica wireframe + 3 retículas lock-on
// ---------------------------------------------------------------------------
export function armarBiomecanicaStupy(padre, { prefijo = 'sd7' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStupy(svg, prefijo);
  const g = montarGrupo(padre, 360, 600);

  // Esqueleto geométrico limpio del tirador en postura de golpeo (estilo técnico Stupy Doo)
  const gEsq = svgEl('g', { stroke: C_PENAL.blanco, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g);
  svgEl('circle', { cx: -25, cy: -155, r: 22, fill: '#1B1B24', stroke: C_PENAL.blanco, 'stroke-width': 4 }, gEsq);
  // Hombros, columna, cadera y piernas
  svgEl('line', { x1: -62, y1: -112, x2: 18, y2: -102 }, gEsq); // hombros
  svgEl('line', { x1: -22, y1: -108, x2: -18, y2: -18 }, gEsq); // columna
  svgEl('line', { x1: -48, y1: -18, x2: 16, y2: -12 }, gEsq); // cadera
  // Pierna izquierda (pie de apoyo plantado)
  svgEl('path', { d: 'M -44 -18 L -58 68 L -64 148 L -28 152' }, gEsq);
  // Pierna derecha (preparando golpeo)
  const piernaPatada = svgEl('path', { d: 'M 14 -12 L 56 58 L 96 122' }, gEsq);
  // Balón junto al pie de apoyo
  svgEl('circle', { cx: 36, cy: 146, r: 16, fill: C_PENAL.blancoPuro, stroke: 'none' }, g);

  // Vector predictivo proyectado desde el pie de apoyo
  const vectorPred = svgEl('line', { x1: -28, y1: 152, x2: -28, y2: 152, stroke: C_PENAL.lima, 'stroke-width': 4, 'stroke-dasharray': '10 6', opacity: 0 }, g);

  // 3 retículas lock-on con margen seguro (cero recorte a la derecha)
  const pistas = [
    { x: -46, y: 148, lx: 88, ly: 148, texto: '01 PIE APOYO', col: C_PENAL.lima },
    { x: -16, y: -15, lx: 88, ly: -15, texto: '02 CADERA', col: C_PENAL.bermellon },
    { x: 18, y: -102, lx: 88, ly: -102, texto: '03 HOMBRO', col: C_PENAL.cobaltoClaro },
  ].map((p) => {
    const gr = svgEl('g', { opacity: 0.15 }, g);
    const aro = svgEl('circle', { cx: p.x, cy: p.y, r: 26, fill: 'none', stroke: p.col, 'stroke-width': 3.5 }, gr);
    svgEl('circle', { cx: p.x, cy: p.y, r: 7, fill: p.col }, gr);
    svgEl('line', { x1: p.x + 28, y1: p.y, x2: p.lx - 10, y2: p.ly, stroke: p.col, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, gr);
    const lbl = svgEl('text', { x: p.lx, y: p.ly + 8, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 21, fill: p.col }, gr);
    lbl.textContent = p.texto;
    return { gr, aro, p };
  });

  // Balón disparado en Fase C siguiendo el vector predictivo
  const bolaPred = svgEl('circle', { cx: 36, cy: 146, r: 12, fill: C_PENAL.lima, opacity: 0 }, g);
  const scanLinea = svgEl('line', { x1: -160, y1: -180, x2: 240, y2: -180, stroke: C_PENAL.lima, 'stroke-width': 2.5, opacity: 0.45 }, g);

  return {
    g,
    actualizar(p1, p2, p3, t) {
      const vals = [p1, p2, p3];
      pistas.forEach((item, i) => {
        const v = vals[i];
        item.gr.setAttribute('opacity', (0.18 + v * 0.82).toFixed(2));
        item.aro.setAttribute('r', (22 + v * 12 + Math.sin(t * 8 + i * 2) * 4.5).toFixed(1));
      });
      // Barrido de escáner vertical continuo + golpeo real de pierna
      const yScan = -170 + ((t * 155) % 340);
      scanLinea.setAttribute('y1', yScan.toFixed(1));
      scanLinea.setAttribute('y2', yScan.toFixed(1));
      const swing = Math.sin(t * 5.2) * 32;
      piernaPatada.setAttribute('d', `M 14 -12 L ${(56 + swing * 0.45).toFixed(1)} 58 L ${(96 + swing).toFixed(1)} 122`);
      vectorPred.setAttribute('x2', (-28 + p1 * 230).toFixed(1));
      vectorPred.setAttribute('y2', (152 - p1 * 230).toFixed(1));
      vectorPred.setAttribute('opacity', (p1 * 0.9).toFixed(2));
      if (p3 > 0.2) {
        const ciclo = (t * 1.4) % 1;
        bolaPred.setAttribute('cx', (36 + ciclo * 185).toFixed(1));
        bolaPred.setAttribute('cy', (146 - ciclo * 215).toFixed(1));
        bolaPred.setAttribute('opacity', (1 - ciclo * 0.5).toFixed(2));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 08: «UNA FINTA Y QUEDAS VENDIDO» — Portero vuela izq, balón entra libre der
// ---------------------------------------------------------------------------
export function armarFintaStupy(padre, { prefijo = 'sd8' } = {}) {
  const g = montarGrupo(padre, 360, 610);
  const arco = armarPorteriaStupy(g, { ancho: 590, alto: 205, profundidad: 36, prefijo });
  arco.poner({ x: 0, y: 15, s: 1 });

  // Estelas cobalto volando hacia la IZQUIERDA (engañado)
  const estelas = [
    armarCapsulaPortero(arco.gInterior, { w: 40, h: 128, color: 'azul', prefijo }),
    armarCapsulaPortero(arco.gInterior, { w: 40, h: 128, color: 'azul', prefijo }),
  ];
  const portero = armarCapsulaPortero(arco.gInterior, { w: 44, h: 136, color: 'azul', prefijo });

  // Trayectoria falsa (punteada izq) vs trayectoria real (bermellón derecha)
  const falsa = svgEl('line', { x1: 0, y1: 185, x2: -190, y2: -10, stroke: C_PENAL.cobaltoClaro, 'stroke-width': 3, 'stroke-dasharray': '8 8', opacity: 0.45 }, arco.gInterior);
  const real = svgEl('line', { x1: 0, y1: 185, x2: 0, y2: 185, stroke: C_PENAL.bermellon, 'stroke-width': 5, 'stroke-linecap': 'round' }, arco.gInterior);
  const bola = svgEl('circle', { cx: 0, cy: 185, r: 14, fill: C_PENAL.blancoPuro }, arco.gInterior);
  const onda = svgEl('circle', { cx: 205, cy: -18, r: 16, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 5, opacity: 0 }, arco.gInterior);
  const tagVendido = svgEl('text', { x: -175, y: -115, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 24, fill: C_PENAL.cobaltoClaro, opacity: 0 }, arco.gInterior);
  tagVendido.textContent = 'ENGAÑADO';
  const tagGol = svgEl('text', { x: 185, y: -115, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 28, fill: C_PENAL.bermellon, opacity: 0 }, arco.gInterior);
  tagGol.textContent = 'ESQUINA LIBRE';

  return {
    g,
    actualizar(pSalto, pTiro, t) {
      estelas.forEach((e, i) => {
        const pl = Math.max(0, pSalto - (i + 1) * 0.14);
        e.poner({ x: -pl * 195, y: 28 - Math.sin(pl * Math.PI) * 36, r: -pl * 68, op: 0.28 - i * 0.08 });
      });
      portero.poner({ x: -pSalto * 195, y: 28 - Math.sin(pSalto * Math.PI) * 36, r: -pSalto * 68 });
      falsa.setAttribute('opacity', (0.55 - pTiro * 0.35).toFixed(2));

      const bx = pTiro * 205;
      const by = 185 - pTiro * 203;
      real.setAttribute('x2', bx.toFixed(1));
      real.setAttribute('y2', by.toFixed(1));
      bola.setAttribute('cx', bx.toFixed(1));
      bola.setAttribute('cy', by.toFixed(1));
      tagVendido.setAttribute('opacity', Math.min(1, pSalto * 1.5).toFixed(2));
      if (pTiro >= 0.82) {
        const c = (t * 2.4) % 1;
        onda.setAttribute('r', (16 + c * 62).toFixed(1));
        onda.setAttribute('opacity', (1 - c).toFixed(2));
        tagGol.setAttribute('opacity', '1');
        arco.sacudirRed(Math.sin(t * 28) * 5, 0);
      }
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 09: «ESTUDIO BAR-ELI 2007» — Papel Crema #F2EEE6 + 286 penales (EXACTO Stupy Doo frame 5)
// ---------------------------------------------------------------------------
export function armarBarEli286(padre, { prefijo = 'sd9' } = {}) {
  const g = montarGrupo(padre, 360, 595);

  const subTop = svgEl('text', { x: 0, y: -190, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: C_PENAL.grisLinea }, g);
  subTop.textContent = 'MICHAEL BAR-ELI · 2007';
  const cifra = svgEl('text', { x: 0, y: -96, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 118, fill: C_PENAL.tinta }, g);
  cifra.textContent = '0';
  const subBot = svgEl('text', { x: 0, y: -56, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: C_PENAL.bermellon }, g);
  subBot.textContent = 'PENALES DE LIGAS DE ÉLITE';

  const arco = armarPorteriaStupy(g, { ancho: 560, alto: 185, profundidad: 28, estilo: 'papel', prefijo });
  arco.poner({ x: 0, y: 82, s: 1 });

  // 120 puntos negros deterministas representando la nube de 286 tiros
  const puntos = [];
  for (let i = 0; i < 120; i += 1) {
    const px = (hash01(900 + i * 3.7) - 0.5) * 510;
    const py = (hash01(900 + i * 7.1) - 0.5) * 155;
    const c = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 3.6, fill: C_PENAL.tinta, opacity: 0 }, arco.gInterior);
    puntos.push({ el: c, umbral: i / 120 });
  }

  return {
    g,
    actualizar(pConteo, t) {
      cifra.textContent = String(Math.round(pConteo * 286));
      for (const p of puntos) {
        p.el.setAttribute('opacity', pConteo >= p.umbral ? '0.88' : '0');
      }
      arco.poner({ x: 0, y: 82, s: 1 + Math.sin(t * 2.2) * 0.015 });
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 10: «UN TERCIO VA AL CENTRO» — 3 franjas llenándose parejo (Stupy Doo frame 6)
// ---------------------------------------------------------------------------
export function armarTerciosStupy(padre, { prefijo = 'sd10' } = {}) {
  const g = montarGrupo(padre, 360, 610);
  const arco = armarPorteriaStupy(g, { ancho: 590, alto: 205, profundidad: 34, prefijo });
  arco.poner({ x: 0, y: 20, s: 1 });

  // Divisiones de tercios
  svgEl('line', { x1: -98, y1: -102, x2: -98, y2: 102, stroke: C_PENAL.lima, 'stroke-width': 2.5, 'stroke-dasharray': '8 6', opacity: 0.7 }, arco.gInterior);
  svgEl('line', { x1: 98, y1: -102, x2: 98, y2: 102, stroke: C_PENAL.lima, 'stroke-width': 2.5, 'stroke-dasharray': '8 6', opacity: 0.7 }, arco.gInterior);

  const franjaCentro = svgEl('rect', { x: -96, y: -100, width: 192, height: 200, fill: C_PENAL.lima, opacity: 0 }, arco.gInterior);

  const puntos = [];
  for (let i = 0; i < 96; i += 1) {
    const zona = i % 3; // 0 izq, 1 centro, 2 der
    const base = zona === 0 ? -196 : (zona === 1 ? 0 : 196);
    const px = base + (hash01(1010 + i * 2.9) - 0.5) * 165;
    const py = (hash01(1010 + i * 6.3) - 0.5) * 170;
    const col = zona === 1 ? C_PENAL.lima : C_PENAL.blancoPuro;
    const c = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 4.2, fill: col, opacity: 0 }, arco.gInterior);
    puntos.push({ el: c, umbral: i / 96 });
  }

  const etiquetas = [
    { x: -196, txt: '~1/3 IZQ', col: C_PENAL.blanco },
    { x: 0, txt: '~1/3 CENTRO', col: C_PENAL.lima },
    { x: 196, txt: '~1/3 DER', col: C_PENAL.blanco },
  ].map((e) => {
    const tEl = svgEl('text', { x: e.x, y: -135, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: e.col, opacity: 0 }, g);
    tEl.textContent = e.txt;
    return tEl;
  });

  return {
    g,
    actualizar(pLlenado, pCentro, t) {
      for (const p of puntos) {
        p.el.setAttribute('opacity', pLlenado >= p.umbral ? '0.92' : '0');
      }
      franjaCentro.setAttribute('opacity', (pCentro * (0.14 + 0.08 * Math.sin(t * 5))).toFixed(2));
      etiquetas.forEach((el, idx) => {
        const vis = Math.max(0, Math.min(1, pLlenado * 3 - idx * 0.6));
        el.setAttribute('opacity', vis.toFixed(2));
      });
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 11: «EL CENTRO SIEMPRE VACÍO» — Mapas de calor cobalto + centro vacío 18/286
// ---------------------------------------------------------------------------
export function armarCentroVacioStupy(padre, { prefijo = 'sd11' } = {}) {
  const g = montarGrupo(padre, 360, 620);
  const arco = armarPorteriaStupy(g, { ancho: 600, alto: 205, profundidad: 36, prefijo });
  arco.poner({ x: 0, y: 20, s: 1 });

  const cajaCentro = svgEl('rect', { x: -92, y: -96, width: 184, height: 192, fill: C_PENAL.bermellon, 'fill-opacity': 0.12, stroke: C_PENAL.bermellon, 'stroke-width': 3.5, 'stroke-dasharray': '10 6', opacity: 0 }, arco.gInterior);
  const txtVacio = svgEl('text', { x: 0, y: 12, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 36, fill: C_PENAL.bermellon, opacity: 0 }, arco.gInterior);
  txtVacio.textContent = 'VACÍO';
  const txtSub = svgEl('text', { x: 0, y: -135, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: C_PENAL.cobaltoClaro }, g);
  txtSub.textContent = 'SALTOS CONCENTRADOS EN ESQUINAS';

  // Balones entrando uno tras otro por el centro vacío en Fase C
  const tirosCentro = [];
  for (let i = 0; i < 5; i += 1) {
    tirosCentro.push(svgEl('circle', { cx: (i - 2) * 28, cy: 190, r: 9, fill: C_PENAL.lima, opacity: 0 }, arco.gInterior));
  }

  return {
    g,
    actualizar(pHeat, pCentro, t) {
      arco.nivelCalor(pHeat * (0.85 + 0.15 * Math.sin(t * 5.5)));
      cajaCentro.setAttribute('opacity', (pCentro * (0.65 + 0.35 * Math.sin(t * 7))).toFixed(2));
      txtVacio.setAttribute('opacity', pCentro.toFixed(2));
      tirosCentro.forEach((b, idx) => {
        const fase = (t * 1.15 + idx * 0.22) % 1;
        b.setAttribute('cy', (195 - fase * 230).toFixed(1));
        b.setAttribute('r', (11 - fase * 4).toFixed(1));
        b.setAttribute('opacity', (pCentro * Math.sin(fase * Math.PI)).toFixed(2));
      });
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 12: «1 DE 3 CONTRA 1 DE 7» — Barras isométricas 3D (EXACTO Stupy Doo frame 8)
// ---------------------------------------------------------------------------
function dibujarTorreIso(padre, cx, yBase, ancho, altura, colorTop, colorIzq, colorDer, segmentosRojos = 0) {
  const g = svgEl('g', {}, padre);
  const dx = ancho * 0.5;
  const dy = ancho * 0.28;
  const yTop = yBase - altura;

  // Cara izquierda
  svgEl('polygon', { points: `${cx - dx},${yTop} ${cx},${yTop + dy} ${cx},${yBase + dy} ${cx - dx},${yBase}`, fill: colorIzq }, g);
  // Cara derecha
  svgEl('polygon', { points: `${cx},${yTop + dy} ${cx + dx},${yTop} ${cx + dx},${yBase} ${cx},${yBase + dy}`, fill: colorDer }, g);
  // Tapa superior
  svgEl('polygon', { points: `${cx},${yTop - dy} ${cx + dx},${yTop} ${cx},${yTop + dy} ${cx - dx},${yTop}`, fill: colorTop }, g);

  // Líneas rojas apiladas en la base (atajadas)
  for (let i = 0; i < segmentosRojos; i += 1) {
    const sy = yBase - 8 - i * 10;
    svgEl('polyline', {
      points: `${cx - dx},${sy} ${cx},${sy + dy} ${cx + dx},${sy}`,
      fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 3.5,
    }, g);
  }
  return g;
}

export function armarTorresIsoStupy(padre) {
  const g = montarGrupo(padre, 360, 620);

  const gTorres = svgEl('g', {}, g);
  const txtHero = svgEl('text', { x: 0, y: -175, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 78, fill: C_PENAL.lima }, g);
  txtHero.textContent = '1 de 3';
  svgEl('line', { x1: 0, y1: -150, x2: 0, y2: 32, stroke: C_PENAL.lima, 'stroke-width': 2, 'stroke-dasharray': '5 5', opacity: 0.7 }, g);

  const lbls = [
    { x: -185, a: '5 de 127', b: 'se lanzó', c: C_PENAL.grisTexto },
    { x: 0, a: '6 de 18', b: 'se quedó', c: C_PENAL.lima },
    { x: 185, a: '5 de 141', b: 'se lanzó', c: C_PENAL.grisTexto },
  ];
  for (const l of lbls) {
    const ta = svgEl('text', { x: l.x, y: 176, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: l.c }, g);
    ta.textContent = l.a;
    const tb = svgEl('text', { x: l.x, y: 204, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: C_PENAL.grisTexto }, g);
    tb.textContent = l.b;
  }

  const comparativa = svgEl('g', { transform: 'translate(0, -108)', opacity: 0 }, g);
  svgEl('rect', { x: -245, y: -22, width: 490, height: 44, rx: 12, fill: '#171722', stroke: C_PENAL.lima, 'stroke-width': 2.5 }, comparativa);
  const barraVer = svgEl('rect', { x: -239, y: -16, width: 40, height: 32, rx: 8, fill: C_PENAL.lima }, comparativa);
  const txtRatio = svgEl('text', { x: 85, y: 8, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: C_PENAL.blancoPuro }, comparativa);
  txtRatio.textContent = '33 % CENTRO vs 14 % LADOS';

  return {
    g,
    actualizar(pSubir, t) {
      while (gTorres.firstChild) gTorres.removeChild(gTorres.firstChild);
      const hIzq = Math.max(12, pSubir * 215);
      const hDer = Math.max(12, pSubir * 232);
      const hCen = Math.max(12, pSubir * 52 + Math.sin(t * 5.5) * 6);
      const opLat = pSubir > 0.85 ? 0.55 + 0.15 * Math.sin(t * 4) : 1;
      const gLat = svgEl('g', { opacity: opLat.toFixed(2) }, gTorres);
      dibujarTorreIso(gLat, -185, 118, 92, hIzq, '#5B6EFF', '#2E3FE6', '#1A26B8', 4);
      dibujarTorreIso(gLat, 185, 118, 92, hDer, '#5B6EFF', '#2E3FE6', '#1A26B8', 4);
      dibujarTorreIso(gTorres, 0, 118, 96, hCen, '#FFF8EE', '#F07563', '#D63D29', 4);

      const pComp = Math.max(0, Math.min(1, (pSubir - 0.55) / 0.45));
      comparativa.setAttribute('opacity', pComp.toFixed(2));
      barraVer.setAttribute('width', (40 + pComp * 155 + Math.sin(t * 5) * 8).toFixed(1));
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 13: «EL SESGO DE ACCIÓN» — Doble portería apilada (EXACTO Stupy Doo frame 10)
// ---------------------------------------------------------------------------
export function armarSesgoDobleStupy(padre, { prefijo = 'sd13' } = {}) {
  const g = montarGrupo(padre, 360, 600);

  // Tarjeta superior: se quedó (rojo, culpa)
  svgEl('rect', { x: -275, y: -195, width: 550, height: 178, rx: 14, fill: '#14141B', stroke: C_PENAL.grisLinea, 'stroke-width': 2 }, g);
  const t1 = svgEl('text', { x: -248, y: -162, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: C_PENAL.bermellon }, g);
  t1.textContent = '● SE QUEDÓ QUIETO · «NO HIZO NADA»';
  const arco1 = armarPorteriaStupy(g, { ancho: 360, alto: 108, profundidad: 20, prefijo: `${prefijo}a` });
  arco1.poner({ x: 0, y: -88, s: 1 });
  const cap1 = armarCapsulaPortero(arco1.gInterior, { w: 28, h: 86, color: 'roja', prefijo: `${prefijo}a` });
  cap1.poner({ x: 0, y: 12 });
  const gol1 = svgEl('circle', { cx: 135, cy: -14, r: 10, fill: C_PENAL.bermellon }, arco1.gInterior);

  // Tarjeta inferior: se lanzó (cobalto, norma esperada 25/32)
  svgEl('rect', { x: -275, y: 14, width: 550, height: 178, rx: 14, fill: '#14141B', stroke: C_PENAL.grisLinea, 'stroke-width': 2 }, g);
  const t2 = svgEl('text', { x: -248, y: 48, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: C_PENAL.cobaltoClaro }, g);
  t2.textContent = '● SE LANZÓ · «LO NORMAL» (25 / 32)';
  const arco2 = armarPorteriaStupy(g, { ancho: 360, alto: 108, profundidad: 20, prefijo: `${prefijo}b` });
  arco2.poner({ x: 0, y: 120, s: 1 });
  const abanico2 = armarAbanicoCobalto(arco2.gInterior, { hojasPorLado: 4, w: 26, h: 92, prefijo: `${prefijo}b` });

  return {
    g,
    actualizar(pAnim, t) {
      abanico2.actualizar(pAnim, t);
      gol1.setAttribute('r', (9 + Math.sin(t * 7) * 3.5).toFixed(1));
      cap1.brillar(t);
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 14: «MISMO GOL, DOBLE CULPA» — Balanza editorial tinta sobre papel crema
// ---------------------------------------------------------------------------
export function armarBalanzaStupy(padre) {
  const g = montarGrupo(padre, 360, 610);

  // Pedestal arquitectónico en tinta
  svgEl('polygon', { points: '-36,155 36,155 0,40', fill: C_PENAL.tinta }, g);
  svgEl('line', { x1: -140, y1: 155, x2: 140, y2: 155, stroke: C_PENAL.tinta, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);

  const viga = svgEl('g', { transform: 'translate(0, 40)' }, g);
  svgEl('line', { x1: -225, y1: 0, x2: 225, y2: 0, stroke: C_PENAL.tinta, 'stroke-width': 7, 'stroke-linecap': 'round' }, viga);

  // Plato izquierdo: VOLANDO (0-1)
  const pIzq = svgEl('g', { transform: 'translate(-205, 0)' }, viga);
  svgEl('rect', { x: -78, y: -76, width: 156, height: 64, rx: 10, fill: C_PENAL.cobalto }, pIzq);
  const tIzq = svgEl('text', { x: 0, y: -36, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 30, fill: C_PENAL.blancoPuro }, pIzq);
  tIzq.textContent = 'GOL 0-1';

  // Plato derecho: PARADO (0-1 + CULPA 2X)
  const pDer = svgEl('g', { transform: 'translate(205, 0)' }, viga);
  svgEl('rect', { x: -84, y: -116, width: 168, height: 104, rx: 10, fill: C_PENAL.bermellon }, pDer);
  const tDer1 = svgEl('text', { x: 0, y: -74, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 28, fill: C_PENAL.blancoPuro }, pDer);
  tDer1.textContent = 'GOL 0-1';
  const tDer2 = svgEl('text', { x: 0, y: -34, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 24, fill: C_PENAL.lima }, pDer);
  tDer2.textContent = 'CULPA 2X';

  const alertaGiro = svgEl('text', { x: 0, y: -155, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 42, fill: C_PENAL.bermellon, opacity: 0 }, g);
  alertaGiro.textContent = '¿IRRACIONALES?';

  return {
    g,
    actualizar(pInclina, t) {
      const ang = pInclina * 19 + Math.sin(t * 5.2) * 5.2;
      viga.setAttribute('transform', `translate(0, 40) rotate(${ang.toFixed(2)})`);
      pIzq.setAttribute('transform', `translate(-205, 0) rotate(${(-ang).toFixed(2)})`);
      pDer.setAttribute('transform', `translate(205, 0) rotate(${(-ang).toFixed(2)})`);
      alertaGiro.setAttribute('opacity', pInclina > 0.6 ? (0.55 + 0.45 * Math.sin(t * 7)).toFixed(2) : '0');
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 15 & 16: «BERGER 2009 · JUEGO DE DOS» — Papel Crema (EXACTO Stupy Doo frames 12–13)
// ---------------------------------------------------------------------------
export function armarBergerStupy(padre, { modo = 'nube', prefijo = 'sd15' } = {}) {
  const g = montarGrupo(padre, 360, 595);

  const tTop = svgEl('text', { x: 0, y: -195, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: C_PENAL.grisLinea }, g);
  tTop.textContent = 'ROGER BERGER · 2009';
  const tRol = svgEl('text', { x: 0, y: -162, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: C_PENAL.cobalto }, g);
  tRol.textContent = modo === 'nube' ? 'sociólogo · +1,000 penales' : 'equilibrio estratégico';

  const tBig = svgEl('text', { x: 0, y: -84, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 76, fill: C_PENAL.tinta }, g);
  tBig.textContent = modo === 'nube' ? 'JUEGO DE 2' : 'CENTRO = 0%';

  const arco = armarPorteriaStupy(g, { ancho: 570, alto: 190, profundidad: 28, estilo: 'papel', prefijo });
  arco.poner({ x: 0, y: 82, s: 1 });

  const portero = modo === 'equilibrio' ? armarCapsulaPortero(arco.gInterior, { w: 42, h: 130, color: 'roja', prefijo }) : null;
  if (portero) portero.poner({ x: 0, y: 24 });

  const puntos = [];
  for (let i = 0; i < 110; i += 1) {
    const xOrig = (hash01(1500 + i * 3.1) - 0.5) * 520;
    const yOrig = (hash01(1500 + i * 7.3) - 0.5) * 160;
    // Si migran fuera del centro en beat 16, se van a las esquinas
    const lado = xOrig < 0 ? -1 : 1;
    const xDest = lado * (135 + hash01(1600 + i * 4.7) * 125);
    const c = svgEl('circle', { cx: xOrig.toFixed(1), cy: yOrig.toFixed(1), r: 4, fill: C_PENAL.tinta, opacity: 0 }, arco.gInterior);
    puntos.push({ el: c, xOrig, xDest, yOrig, umbral: i / 110 });
  }

  return {
    g,
    actualizar(p, t) {
      for (const pt of puntos) {
        if (modo === 'nube') {
          pt.el.setAttribute('opacity', p >= pt.umbral ? '0.9' : '0');
        } else {
          pt.el.setAttribute('opacity', '0.88');
          const x = pt.xOrig + (pt.xDest - pt.xOrig) * p;
          pt.el.setAttribute('cx', x.toFixed(1));
        }
      }
      if (portero) portero.brillar(t);
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 17: «DESARMAR AL TIRADOR» — Dial estratégico de 3 sectores (Lectura / Salto / Centro)
// ---------------------------------------------------------------------------
export function armarDialEstrategiaStupy(padre) {
  const g = montarGrupo(padre, 360, 600);

  svgEl('circle', { cx: 0, cy: 0, r: 175, fill: 'none', stroke: C_PENAL.grisLinea, 'stroke-width': 3 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 120, fill: 'none', stroke: C_PENAL.grisLinea, 'stroke-width': 2, 'stroke-dasharray': '8 8' }, g);

  const nodos = [
    { ang: -90, txt: 'LECTURA', col: C_PENAL.lima },
    { ang: 30, txt: 'SALTO', col: C_PENAL.cobaltoClaro },
    { ang: 150, txt: 'CENTRO', col: C_PENAL.bermellon },
  ].map((n) => {
    const rad = (n.ang * Math.PI) / 180;
    const x = Math.cos(rad) * 175;
    const y = Math.sin(rad) * 175;
    const c = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 22, fill: n.col }, g);
    const tx = svgEl('text', { x: (Math.cos(rad) * 228).toFixed(1), y: (Math.sin(rad) * 222 + 8).toFixed(1), 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 22, fill: n.col }, g);
    tx.textContent = n.txt;
    return c;
  });

  const sector = svgEl('path', { d: 'M 0 0 L 0 -170 A 170 170 0 0 1 120 -120 Z', fill: C_PENAL.lima, opacity: 0.28 }, g);
  const aguja = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -158, stroke: C_PENAL.blancoPuro, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 16, fill: C_PENAL.blancoPuro }, g);

  // Sub-escena 2 (en Fase C): transición brusca al gancho personal "TÚ CAES EN ESTA TRAMPA"
  const gAlertaTu = svgEl('g', { opacity: 0 }, g);
  svgEl('rect', { x: -265, y: -115, width: 530, height: 230, rx: 18, fill: '#12121A', stroke: C_PENAL.bermellon, 'stroke-width': 4 }, gAlertaTu);
  const tTu1 = svgEl('text', { x: 0, y: -22, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 62, fill: C_PENAL.lima }, gAlertaTu);
  tTu1.textContent = 'TÚ TAMBIÉN';
  const tTu2 = svgEl('text', { x: 0, y: 42, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: C_PENAL.blancoPuro }, gAlertaTu);
  tTu2.textContent = 'CAES TODOS LOS DÍAS';
  const aroTu = svgEl('circle', { cx: 0, cy: 0, r: 90, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 4, opacity: 0.7 }, gAlertaTu);

  return {
    g,
    actualizar(t, duracion = 7.4) {
      const ang = (t * 165) % 360;
      aguja.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
      sector.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
      nodos.forEach((n, i) => {
        n.setAttribute('r', (19 + Math.sin(t * 7 + i * 2.1) * 7).toFixed(1));
      });
      const pTu = Math.max(0, Math.min(1, (t - duracion * 0.54) / 0.35));
      gAlertaTu.setAttribute('opacity', pTu.toFixed(2));
      gAlertaTu.setAttribute('transform', `scale(${(0.84 + pTu * 0.16 + Math.sin(t * 8) * 0.02 * pTu).toFixed(3)})`);
      aroTu.setAttribute('r', (70 + ((t * 140) % 130)).toFixed(1));
      aroTu.setAttribute('opacity', (1 - ((t * 140) % 130) / 130).toFixed(2));
    },
  };
}

// ---------------------------------------------------------------------------
// BEAT 18: «TÚ HACES LO MISMO» — Botón metálico elevador + PISO 7 (EXACTO Stupy Doo frame 14)
// ---------------------------------------------------------------------------
export function armarElevadorStupy(padre, { prefijo = 'sd18' } = {}) {
  const svg = asegurarSVG(padre);
  let defs = svg.querySelector(':scope > defs');
  if (!defs) defs = svgEl('defs', {}, svg);
  if (!defs.querySelector(`#${prefijo}_metal`)) {
    const gm = svgEl('linearGradient', { id: `${prefijo}_metal`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#F2F4F8' }, gm);
    svgEl('stop', { offset: '50%', 'stop-color': '#9CA3AF' }, gm);
    svgEl('stop', { offset: '100%', 'stop-color': '#4B5563' }, gm);
  }

  const g = montarGrupo(padre, 360, 600);

  // SUB-ESCENA A (0 -> 48%): Elevador PISO 7 + botón metálico golpeándose
  const gElev = svgEl('g', {}, g);
  svgEl('rect', { x: -72, y: -210, width: 144, height: 132, rx: 20, fill: '#111116', stroke: C_PENAL.grisLinea, 'stroke-width': 3 }, gElev);
  const tPiso = svgEl('text', { x: 0, y: -176, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 18, fill: C_PENAL.grisTexto }, gElev);
  tPiso.textContent = 'PISO';
  const tNum = svgEl('text', { x: 0, y: -102, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 78, fill: C_PENAL.lima }, gElev);
  tNum.textContent = '7';

  const aroPulso = svgEl('circle', { cx: 0, cy: 65, r: 102, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 5, opacity: 0 }, gElev);
  const boton = svgEl('g', { transform: 'translate(0, 65)' }, gElev);
  svgEl('circle', { cx: 0, cy: 0, r: 96, fill: 'none', stroke: C_PENAL.blancoPuro, 'stroke-width': 4, opacity: 0.7 }, boton);
  svgEl('circle', { cx: 0, cy: 0, r: 78, fill: `url(#${prefijo}_metal)`, stroke: C_PENAL.tinta, 'stroke-width': 4 }, boton);
  svgEl('polygon', { points: '0,-28 28,20 -28,20', fill: C_PENAL.tinta }, boton);

  const tClick = svgEl('text', { x: 0, y: 215, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 24, fill: C_PENAL.lima }, gElev);
  tClick.textContent = 'CLIC × 1';

  // SUB-ESCENA B (48% -> 100%): Whip-cut a FILA DEL SÚPER (te cambias y la otra avanza!)
  const gFila = svgEl('g', { opacity: 0 }, g);
  const tFila = svgEl('text', { x: 0, y: -175, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: C_PENAL.lima }, gFila);
  tFila.textContent = 'CAMBIAR DE FILA EN EL SÚPER';
  // Carril A (arriba, avanza rápido cuando te vas)
  svgEl('rect', { x: -260, y: -115, width: 520, height: 84, rx: 14, fill: '#15151E', stroke: C_PENAL.lima, 'stroke-width': 2.5 }, gFila);
  const tCA = svgEl('text', { x: -236, y: -64, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: C_PENAL.lima }, gFila);
  tCA.textContent = 'FILA A · AVANZA';
  const carrosA = [];
  for (let i = 0; i < 4; i += 1) {
    carrosA.push(svgEl('rect', { x: -40 + i * 56, y: -92, width: 34, height: 38, rx: 10, fill: C_PENAL.blancoPuro, opacity: 0.85 }, gFila));
  }
  // Carril B (abajo, bloqueado en rojo cuando te cambias)
  svgEl('rect', { x: -260, y: 24, width: 520, height: 84, rx: 14, fill: '#15151E', stroke: C_PENAL.bermellon, 'stroke-width': 2.5 }, gFila);
  const tCB = svgEl('text', { x: -236, y: 74, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: C_PENAL.bermellon }, gFila);
  tCB.textContent = 'FILA B · DETENIDA';
  for (let i = 0; i < 3; i += 1) {
    svgEl('rect', { x: 60 + i * 56, y: 47, width: 34, height: 38, rx: 10, fill: C_PENAL.grisLinea }, gFila);
  }
  // Tu cápsula bermellón saltando de Fila A a Fila B
  const tuFicha = svgEl('rect', { x: -8, y: -92, width: 38, height: 40, rx: 12, fill: C_PENAL.bermellon, stroke: C_PENAL.lima, 'stroke-width': 3 }, gFila);

  return {
    g,
    actualizar(t, duracion = 8.2) {
      const pCorte = Math.max(0, Math.min(1, (t - duracion * 0.44) / 0.32));
      gElev.setAttribute('transform', `translate(${(-pCorte * 760).toFixed(1)}, 0)`);
      gElev.setAttribute('opacity', (1 - pCorte).toFixed(2));
      gFila.setAttribute('transform', `translate(${((1 - pCorte) * 760).toFixed(1)}, 0)`);
      gFila.setAttribute('opacity', pCorte.toFixed(2));

      // Animación botón elevador
      const golpes = Math.min(10, 1 + Math.floor(t * 2.8));
      const fase = (t * 2.8) % 1;
      const s = fase < 0.22 ? 0.89 : 1.0;
      boton.setAttribute('transform', `translate(0, 65) scale(${s.toFixed(3)})`);
      aroPulso.setAttribute('r', (96 + fase * 62).toFixed(1));
      aroPulso.setAttribute('opacity', ((1 - fase) * 0.88).toFixed(2));
      tClick.textContent = `CLIC × ${golpes} · NO VA MÁS RÁPIDO`;

      // Animación cambio de fila del súper
      const tFilaLocal = Math.max(0, t - duracion * 0.44);
      const pSalto = Math.min(1, tFilaLocal / 0.85);
      tuFicha.setAttribute('y', (-92 + pSalto * 139).toFixed(1));
      tuFicha.setAttribute('x', (-8 + pSalto * 10).toFixed(1));
      carrosA.forEach((c, idx) => {
        const dx = Math.max(0, tFilaLocal - 0.5) * 95;
        c.setAttribute('x', ((-40 + idx * 56 + dx) % 290).toFixed(1));
      });
    },
  };
}
