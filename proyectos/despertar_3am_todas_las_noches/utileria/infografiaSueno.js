// Módulos científicos editoriales cel-shaded con movimiento real para despertar_3am_todas_las_noches.
// Todos los textos cumplen contraste WCAG >= 4.5:1 · cero Math.random · trazadores getPointAtLength reales.
import {
  asegurarSVG,
  svgEl,
  crearGrupoPapel,
  lim,
  mezcla,
  ease,
  crearGradienteCel,
  registrarAcabadosSVG,
  obtenerPaletaEmocion,
} from '@libreria/papel2d/index.js';

function prepararDefs(svg, id, paleta) {
  registrarAcabadosSVG(svg, { prefijo: id, paleta });
}

/**
 * Fondo de laboratorio circadiano 2.5D con onda osciloscopio en vivo, anillos contrarrotativos y parallax.
 */
export function crearFondoLaboratorioSueno(
  capas,
  { emocion = 'tecnico_preciso', paleta = null, id = 'lab', acento = '#56CCF2' } = {}
) {
  const pal = paleta || obtenerPaletaEmocion(emocion);
  const svgF = asegurarSVG(capas.fondo, `${id}-f`);
  prepararDefs(svgF, `${id}f`, pal);
  let defs = svgF.querySelector('defs');
  if (!defs) defs = svgEl('defs', {}, svgF);

  const gBg = svgEl('linearGradient', { id: `${id}-bg`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
  const esAlerta = emocion === 'alerta_critica';
  const colTop = esAlerta ? '#26101B' : emocion === 'nocturno_cine' ? '#0E192E' : '#0E1D33';
  const colBot = esAlerta ? '#140811' : emocion === 'nocturno_cine' ? '#192947' : '#162C47';
  svgEl('stop', { offset: '0%', 'stop-color': colTop }, gBg);
  svgEl('stop', { offset: '100%', 'stop-color': colBot }, gBg);
  svgEl('rect', { x: -40, y: -40, width: 800, height: 1360, fill: `url(#${id}-bg)` }, svgF);

  const gRad = svgEl('radialGradient', { id: `${id}-rad`, cx: '50%', cy: '40%', r: '58%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': acento, 'stop-opacity': '0.24' }, gRad);
  svgEl('stop', { offset: '100%', 'stop-color': acento, 'stop-opacity': '0' }, gRad);
  svgEl('circle', { cx: 360, cy: 505, r: 440, fill: `url(#${id}-rad)` }, svgF);

  // Cuadrícula editorial desplazándose suavemente
  const gGrid = svgEl('g', { opacity: 0.11 }, svgF);
  for (let x = -60; x <= 780; x += 60) svgEl('line', { x1: x, y1: -60, x2: x, y2: 1340, stroke: acento, 'stroke-width': 1.5 }, gGrid);
  for (let y = -60; y <= 1340; y += 60) svgEl('line', { x1: -60, y1: y, x2: 780, y2: y, stroke: acento, 'stroke-width': 1.5 }, gGrid);

  // Dos anillos orbitales contrarrotativos
  const gArcA = crearGrupoPapel(svgF, `${id}-arcA`, { x: 360, y: 505 });
  svgEl('circle', { cx: 0, cy: 0, r: 280, fill: 'none', stroke: acento, 'stroke-width': 2.2, 'stroke-dasharray': '14 14', opacity: 0.3 }, gArcA);
  const gArcB = crearGrupoPapel(svgF, `${id}-arcB`, { x: 360, y: 505 });
  svgEl('circle', { cx: 0, cy: 0, r: 356, fill: 'none', stroke: pal.luzClave, 'stroke-width': 1.8, 'stroke-dasharray': '6 20', opacity: 0.2 }, gArcB);

  // Onda osciloscopio viva detrás del contenido
  const ondaPath = svgEl('path', { fill: 'none', stroke: acento, 'stroke-width': 3, opacity: 0.24 }, svgF);

  const svgM = asegurarSVG(capas.medio, `${id}-m`);
  const nodos = [];
  for (let i = 0; i < 12; i++) {
    const px = 60 + ((i * 61) % 600);
    const py = 160 + ((i * 97) % 720);
    const r = 2.0 + (i % 3) * 1.5;
    const c = svgEl('circle', { cx: px, cy: py, r, fill: i % 2 === 0 ? acento : '#FFF3D1', opacity: 0.28 }, svgM);
    nodos.push({ el: c, bx: px, by: py, velY: 16 + (i % 4) * 7, fase: i * 0.95 });
  }

  return {
    paleta: pal,
    actualizar(t) {
      gGrid.setAttribute('transform', `translate(${((t * 6) % 60).toFixed(1)}, ${((t * -8) % 60).toFixed(1)})`);
      gArcA.setAttribute('transform', `translate(360, 505) rotate(${(t * 7.5).toFixed(2)})`);
      gArcB.setAttribute('transform', `translate(360, 505) rotate(${(-t * 4.8).toFixed(2)})`);
      // Recalcular onda suave en el fondo
      let d = '';
      for (let i = 0; i <= 24; i++) {
        const xx = i * 32 - 20;
        const yy = 760 + Math.sin(i * 0.52 - t * 2.6) * 28 + Math.cos(i * 0.28 + t * 1.4) * 12;
        d += i === 0 ? `M ${xx} ${yy.toFixed(1)}` : ` L ${xx} ${yy.toFixed(1)}`;
      }
      ondaPath.setAttribute('d', d);
      for (const n of nodos) {
        const dy = ((t * n.velY + n.fase * 40) % 780);
        const y = 900 - dy;
        n.el.setAttribute('cx', (n.bx + Math.sin(t * 1.1 + n.fase) * 18).toFixed(1));
        n.el.setAttribute('cy', y.toFixed(1));
        n.el.setAttribute('opacity', (Math.sin((dy / 780) * Math.PI) * 0.42).toFixed(2));
      }
    },
  };
}

/**
 * Gráfica editorial de ciclos de 90 min con esfera trazadora recorriendo la curva real.
 */
export function crearGraficaCiclosCine(capa, { id = 'ciclos', paleta = null } = {}) {
  const pal = paleta || obtenerPaletaEmocion('tecnico_preciso');
  const svg = asegurarSVG(capa, id);
  prepararDefs(svg, id, pal);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 520 });

  svgEl('rect', { x: -306, y: -206, width: 612, height: 422, rx: 26, fill: '#0A1324', opacity: 0.48 }, g);
  svgEl('rect', { x: -300, y: -214, width: 600, height: 416, rx: 24, fill: '#122038', stroke: '#7CC6FE', 'stroke-width': 4 }, g);

  const tit = svgEl('text', {
    x: 0, y: -162, 'text-anchor': 'middle', fill: '#F4F8FF',
    'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '28', 'letter-spacing': '1.2',
  }, g);
  tit.textContent = 'CICLOS DE 90 MINUTOS';

  svgEl('line', { x1: -250, y1: -98, x2: 250, y2: -98, stroke: '#3D5B87', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, g);
  svgEl('line', { x1: -250, y1: 112, x2: 250, y2: 112, stroke: '#3D5B87', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, g);

  const eLig = svgEl('text', { x: -242, y: -110, fill: '#B6D9FF', 'font-family': 'Outfit, sans-serif', 'font-weight': '700', 'font-size': '18' }, g);
  eLig.textContent = 'SUEÑO LIGERO';
  const ePro = svgEl('text', { x: -242, y: 138, fill: '#B6D9FF', 'font-family': 'Outfit, sans-serif', 'font-weight': '700', 'font-size': '18' }, g);
  ePro.textContent = 'SUEÑO PROFUNDO';

  const franja = svgEl('rect', { x: 12, y: -130, width: 146, height: 248, rx: 14, fill: '#F2A93B', opacity: 0.2, stroke: '#F2A93B', 'stroke-width': 3 }, g);
  const badge = svgEl('rect', { x: 24, y: -122, width: 122, height: 34, rx: 10, fill: '#F2A93B' }, g);
  const txtB = svgEl('text', { x: 85, y: -99, 'text-anchor': 'middle', fill: '#141B26', 'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '18' }, g);
  txtB.textContent = '2 – 4 AM';

  const d = 'M -242 -78 C -196 108, -148 108, -108 -56 C -68 88, -22 86, 18 -64 C 58 26, 98 18, 134 -88 C 176 -4, 214 -12, 246 -94';
  const trazoFondo = svgEl('path', { d, fill: 'none', stroke: '#284066', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
  const trazo = svgEl('path', { d, fill: 'none', stroke: '#56CCF2', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
  const largo = typeof trazo.getTotalLength === 'function' ? trazo.getTotalLength() : 980;
  trazo.setAttribute('stroke-dasharray', String(largo));
  trazo.setAttribute('stroke-dashoffset', String(largo));

  // Esfera trazadora viajando por la curva real
  const orbHalo = svgEl('circle', { cx: -242, cy: -78, r: 22, fill: '#7CC6FE', opacity: 0.35 }, g);
  const orb = svgEl('circle', { cx: -242, cy: -78, r: 9, fill: '#FFFFFF', stroke: '#56CCF2', 'stroke-width': 4 }, g);

  const punto = svgEl('circle', { cx: 134, cy: -88, r: 12, fill: '#FF6B5B', stroke: '#FFFFFF', 'stroke-width': 4, opacity: 0 }, g);
  const radar = svgEl('circle', { cx: 134, cy: -88, r: 20, fill: 'none', stroke: '#FF6B5B', 'stroke-width': 4, opacity: 0 }, g);

  const horas = [['11 PM', -235], ['1 AM', -115], ['3 AM', 85], ['5 AM', 225]];
  for (const [h, hx] of horas) {
    const t = svgEl('text', { x: hx, y: 174, 'text-anchor': 'middle', fill: '#D9E8FF', 'font-family': 'Outfit, sans-serif', 'font-weight': '700', 'font-size': '19' }, g);
    t.textContent = h;
  }

  return {
    grupo: g,
    actualizar({ px = 360, py = 520, esc = 1, avance = 1, alerta = 0, t = 0 } = {}) {
      g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${esc.toFixed(3)})`);
      const q = lim(avance);
      trazo.setAttribute('stroke-dashoffset', (largo * (1 - q)).toFixed(1));
      if (typeof trazo.getPointAtLength === 'function') {
        const pt = trazo.getPointAtLength(largo * q);
        orb.setAttribute('cx', pt.x.toFixed(1));
        orb.setAttribute('cy', pt.y.toFixed(1));
        orbHalo.setAttribute('cx', pt.x.toFixed(1));
        orbHalo.setAttribute('cy', pt.y.toFixed(1));
      }
      const fa = lim(alerta);
      franja.setAttribute('opacity', (0.14 + 0.16 * fa).toFixed(2));
      badge.setAttribute('opacity', (0.4 + 0.6 * fa).toFixed(2));
      punto.setAttribute('opacity', fa.toFixed(2));
      const rp = (t * 1.1) % 1;
      radar.setAttribute('r', (14 + rp * 42).toFixed(1));
      radar.setAttribute('opacity', (fa * (1 - rp) * 0.85).toFixed(2));
      trazoFondo.setAttribute('opacity', '0.5');
    },
  };
}

/**
 * Gráfica de caída de glucosa o subida de cortisol con esfera trazadora + flecha direccional viva.
 */
export function crearCurvaBiologicaCine(
  capa,
  { id = 'bio', titulo = 'GLUCOSA NOCTURNA', modo = 'bajada', paleta = null } = {}
) {
  const pal = paleta || obtenerPaletaEmocion(modo === 'bajada' ? 'alerta_critica' : 'nocturno_cine');
  const svg = asegurarSVG(capa, id);
  prepararDefs(svg, id, pal);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 520 });

  const esBajada = modo === 'bajada';
  const bordeCol = esBajada ? '#FF6B5B' : '#F2A93B';
  svgEl('rect', { x: -298, y: -178, width: 596, height: 366, rx: 24, fill: '#0A0D18', opacity: 0.45 }, g);
  svgEl('rect', { x: -292, y: -186, width: 584, height: 360, rx: 22, fill: '#181424', stroke: bordeCol, 'stroke-width': 4 }, g);

  const tit = svgEl('text', {
    x: 0, y: -134, 'text-anchor': 'middle', fill: '#F8F4EE',
    'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '26', 'letter-spacing': '1.2',
  }, g);
  tit.textContent = titulo;

  svgEl('line', { x1: -236, y1: -20, x2: 236, y2: -20, stroke: '#524663', 'stroke-width': 2.5, 'stroke-dasharray': '8 8' }, g);

  const d = esBajada
    ? 'M -236 -18 C -175 -112, -108 -118, -32 -12 C 36 86, 118 96, 232 82'
    : 'M -236 92 C -140 88, -60 72, 16 14 C 98 -48, 162 -94, 232 -114';

  const trazo = svgEl('path', {
    d, fill: 'none', stroke: bordeCol, 'stroke-width': 10, 'stroke-linecap': 'round',
  }, g);
  const largo = typeof trazo.getTotalLength === 'function' ? trazo.getTotalLength() : 640;
  trazo.setAttribute('stroke-dasharray', String(largo));
  trazo.setAttribute('stroke-dashoffset', String(largo));

  const orbHalo = svgEl('circle', { cx: -236, cy: esBajada ? -18 : 92, r: 22, fill: bordeCol, opacity: 0.36 }, g);
  const orb = svgEl('circle', { cx: -236, cy: esBajada ? -18 : 92, r: 9.5, fill: '#FFFFFF', stroke: bordeCol, 'stroke-width': 4 }, g);

  // Flecha direccional de tendencia
  const flecha = svgEl('path', {
    d: esBajada ? 'M 0 -46 L 0 42 M -18 22 L 0 44 L 18 22' : 'M 0 44 L 0 -42 M -18 -22 L 0 -44 L 18 -22',
    fill: 'none', stroke: bordeCol, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0,
  }, g);

  const izqLbl = svgEl('text', { x: -232, y: 138, fill: '#E4DFF0', 'font-family': 'Outfit, sans-serif', 'font-weight': '700', 'font-size': '19' }, g);
  izqLbl.textContent = esBajada ? 'CENA' : '1:00 AM';
  const midLbl = svgEl('text', { x: 0, y: 138, 'text-anchor': 'middle', fill: '#E4DFF0', 'font-family': 'Outfit, sans-serif', 'font-weight': '700', 'font-size': '19' }, g);
  midLbl.textContent = esBajada ? 'PICO' : '3:00 AM';
  const derLbl = svgEl('text', { x: 232, y: 138, 'text-anchor': 'end', fill: bordeCol, 'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '20' }, g);
  derLbl.textContent = esBajada ? 'BAJÓN 3 AM' : 'PICO ALBA';

  return {
    grupo: g,
    actualizar({ px = 360, py = 520, esc = 1, avance = 1, alerta = 0, t = 0 } = {}) {
      g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${esc.toFixed(3)})`);
      const q = lim(avance);
      trazo.setAttribute('stroke-dashoffset', (largo * (1 - q)).toFixed(1));
      if (typeof trazo.getPointAtLength === 'function') {
        const pt = trazo.getPointAtLength(largo * q);
        orb.setAttribute('cx', pt.x.toFixed(1));
        orb.setAttribute('cy', pt.y.toFixed(1));
        orbHalo.setAttribute('cx', pt.x.toFixed(1));
        orbHalo.setAttribute('cy', pt.y.toFixed(1));
      }
      const a = lim(alerta);
      flecha.setAttribute('opacity', (a * 0.85).toFixed(2));
      const fSlide = esBajada ? 24 : -24;
      flecha.setAttribute('transform', `translate(${esBajada ? 155 : 155}, ${(esBajada ? -30 : 28) + ((t * 48) % 24) * (esBajada ? 1 : -1) - fSlide * 0.3})`);
    },
  };
}

/**
 * Doble medidor tubular cel-shaded con burbujas reales subiendo + impulsos eléctricos hacia arriba.
 */
export function crearPanelHormonasCine(capa, { id = 'horm', paleta = null } = {}) {
  const pal = paleta || obtenerPaletaEmocion('alerta_critica');
  const svg = asegurarSVG(capa, id);
  prepararDefs(svg, id, pal);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 515 });

  function hacerTubo(xOff, etiqueta, colorBase, semilla) {
    const gt = svgEl('g', { transform: `translate(${xOff}, 0)` }, g);
    const grad = crearGradienteCel(svg, `${id}-${etiqueta}`, colorBase, { tinteSombra: '#1E080F', tinteLuz: '#FFD5BD' });
    svgEl('rect', { x: -102, y: -196, width: 204, height: 392, rx: 24, fill: '#140C16', stroke: colorBase, 'stroke-width': 4 }, gt);
    const lbl = svgEl('text', {
      x: 0, y: -152, 'text-anchor': 'middle', fill: '#F9F3EE',
      'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '21',
    }, gt);
    lbl.textContent = etiqueta;
    svgEl('rect', { x: -46, y: -120, width: 92, height: 248, rx: 24, fill: '#281A2A', stroke: '#4A364E', 'stroke-width': 3 }, gt);
    const relleno = svgEl('rect', { x: -38, y: 120, width: 76, height: 0, rx: 18, fill: grad }, gt);
    // Burbujas subiendo continuamente dentro del tubo
    const burbujas = [0, 1, 2, 3, 4].map((bi) => ({
      el: svgEl('circle', { cx: -20 + ((bi * 17 + semilla) % 40), cy: 100, r: 4 + (bi % 3) * 2.5, fill: '#FFF5EB', opacity: 0.45 }, gt),
      fase: bi * 0.21 + semilla * 0.13,
      bx: -18 + ((bi * 19 + semilla) % 36),
    }));
    svgEl('line', { x1: -24, y1: -102, x2: -24, y2: 108, stroke: '#FFFFFF', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.2 }, gt);
    svgEl('rect', { x: -74, y: 142, width: 148, height: 36, rx: 10, fill: colorBase }, gt);
    const estado = svgEl('text', {
      x: 0, y: 166, 'text-anchor': 'middle', fill: '#140C16',
      'font-family': 'Outfit, sans-serif', 'font-weight': '900', 'font-size': '18',
    }, gt);
    estado.textContent = 'SUBIENDO';
    return { relleno, estado, burbujas };
  }

  const cort = hacerTubo(-136, 'CORTISOL', '#F29F3D', 1);
  const adre = hacerTubo(136, 'ADRENALINA', '#F06464', 4);

  // Rayos de impulso subiendo desde ambos tubos
  const chispa1 = svgEl('path', { d: 'M -136 -204 L -150 -238 L -126 -248 L -138 -282', fill: 'none', stroke: '#FFD27D', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, g);
  const chispa2 = svgEl('path', { d: 'M 136 -204 L 150 -238 L 126 -248 L 138 -282', fill: 'none', stroke: '#FF8A8A', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, g);

  return {
    grupo: g,
    actualizar({ px = 360, py = 515, esc = 1, nivelCort = 0.85, nivelAdre = 0.78, t = 0 } = {}) {
      g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${esc.toFixed(3)})`);
      const nc = lim(nivelCort);
      const na = lim(nivelAdre);
      const hc = nc * 232;
      const ha = na * 232;
      cort.relleno.setAttribute('y', (120 - hc).toFixed(1));
      cort.relleno.setAttribute('height', hc.toFixed(1));
      adre.relleno.setAttribute('y', (120 - ha).toFixed(1));
      adre.relleno.setAttribute('height', ha.toFixed(1));
      cort.estado.textContent = nc > 0.7 ? 'ALERTA!' : 'SUBIENDO';
      adre.estado.textContent = na > 0.7 ? 'DISPARADA' : 'SUBIENDO';
      for (const [obj, h] of [[cort, hc], [adre, ha]]) {
        obj.burbujas.forEach((b) => {
          const f = (t * 0.85 + b.fase) % 1;
          const by = 114 - f * Math.max(20, h - 18);
          b.el.setAttribute('cx', (b.bx + Math.sin(t * 3 + b.fase * 8) * 5).toFixed(1));
          b.el.setAttribute('cy', by.toFixed(1));
          b.el.setAttribute('opacity', h > 28 ? (Math.sin(f * Math.PI) * 0.65).toFixed(2) : '0');
        });
      }
      chispa1.setAttribute('opacity', nc > 0.65 ? (0.45 + 0.5 * Math.sin(t * 14)).toFixed(2) : '0');
      chispa2.setAttribute('opacity', na > 0.65 ? (0.45 + 0.5 * Math.cos(t * 14)).toFixed(2) : '0');
    },
  };
}

/**
 * Balanza física cel-shaded con pensamiento acelerado arriba de 3 AM y luna sobre 4 AM.
 */
export function crearBalanzaDebateCine(capa, { id = 'bal', paleta = null } = {}) {
  const pal = paleta || obtenerPaletaEmocion('pasado_memoria');
  const svg = asegurarSVG(capa, id);
  prepararDefs(svg, id, pal);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 545 });

  svgEl('rect', { x: -112, y: 112, width: 224, height: 28, rx: 10, fill: '#2B2118', stroke: '#120C08', 'stroke-width': 4 }, g);
  svgEl('rect', { x: -14, y: -118, width: 28, height: 234, rx: 8, fill: '#B57B43', stroke: '#120C08', 'stroke-width': 4 }, g);
  svgEl('circle', { cx: 0, cy: -120, r: 22, fill: '#E3B064', stroke: '#120C08', 'stroke-width': 4 }, g);

  const brazo = svgEl('g', { transform: 'translate(0, -118)' }, g);
  svgEl('rect', { x: -230, y: -10, width: 460, height: 20, rx: 10, fill: '#D99E54', stroke: '#120C08', 'stroke-width': 4 }, brazo);

  const pIzq = svgEl('g', { transform: 'translate(-195, 0)' }, brazo);
  svgEl('line', { x1: 0, y1: 10, x2: -48, y2: 118, stroke: '#2B2118', 'stroke-width': 4 }, pIzq);
  svgEl('line', { x1: 0, y1: 10, x2: 48, y2: 118, stroke: '#2B2118', 'stroke-width': 4 }, pIzq);
  svgEl('rect', { x: -96, y: 94, width: 192, height: 82, rx: 18, fill: '#2B1F2E', stroke: '#F06459', 'stroke-width': 4 }, pIzq);
  const t3 = svgEl('text', { x: 0, y: 128, 'text-anchor': 'middle', fill: '#FFE5B4', 'font-family': 'Outfit, sans-serif', 'font-weight': '900', 'font-size': '30' }, pIzq);
  t3.textContent = '3:00 AM';
  const s3 = svgEl('text', { x: 0, y: 158, 'text-anchor': 'middle', fill: '#F7EFE6', 'font-family': 'Outfit, sans-serif', 'font-weight': '700', 'font-size': '16' }, pIzq);
  s3.textContent = 'MENTE ACELERADA';
  // Engranaje giratorio de mente acelerada sobre 3 AM
  const gear = svgEl('g', { transform: 'translate(0, 56)' }, pIzq);
  svgEl('circle', { cx: 0, cy: 0, r: 16, fill: 'none', stroke: '#F06459', 'stroke-width': 6, 'stroke-dasharray': '7 6' }, gear);
  svgEl('circle', { cx: 0, cy: 0, r: 6, fill: '#FFE5B4' }, gear);

  const pDer = svgEl('g', { transform: 'translate(195, 0)' }, brazo);
  svgEl('line', { x1: 0, y1: 10, x2: -48, y2: 118, stroke: '#2B2118', 'stroke-width': 4 }, pDer);
  svgEl('line', { x1: 0, y1: 10, x2: 48, y2: 118, stroke: '#2B2118', 'stroke-width': 4 }, pDer);
  svgEl('rect', { x: -96, y: 94, width: 192, height: 82, rx: 18, fill: '#1B2D47', stroke: '#6EC1E4', 'stroke-width': 4 }, pDer);
  const t4 = svgEl('text', { x: 0, y: 128, 'text-anchor': 'middle', fill: '#B8E5FF', 'font-family': 'Outfit, sans-serif', 'font-weight': '900', 'font-size': '30' }, pDer);
  t4.textContent = '4:00 AM';
  const s4 = svgEl('text', { x: 0, y: 158, 'text-anchor': 'middle', fill: '#F7EFE6', 'font-family': 'Outfit, sans-serif', 'font-weight': '700', 'font-size': '16' }, pDer);
  s4.textContent = 'ESPERAR EL ALBA';
  const luna = svgEl('g', { transform: 'translate(0, 56)' }, pDer);
  svgEl('circle', { cx: 0, cy: 0, r: 15, fill: '#B8E5FF' }, luna);
  svgEl('circle', { cx: 6, cy: -5, r: 13, fill: '#2B2118' }, luna);

  return {
    grupo: g,
    actualizar({ px = 360, py = 545, esc = 1, inclinacion = -6, t = 0 } = {}) {
      g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${esc.toFixed(3)})`);
      brazo.setAttribute('transform', `translate(0, -118) rotate(${inclinacion.toFixed(2)})`);
      pIzq.setAttribute('transform', `translate(-195, 0) rotate(${(-inclinacion).toFixed(2)})`);
      pDer.setAttribute('transform', `translate(195, 0) rotate(${(-inclinacion).toFixed(2)})`);
      gear.setAttribute('transform', `translate(0, 56) rotate(${(t * 95).toFixed(1)})`);
      luna.setAttribute('transform', `translate(0, ${(56 + Math.sin(t * 1.8) * 5).toFixed(1)})`);
    },
  };
}

/**
 * Medidor de melatonina con gotas drenando hacia abajo cuando la luz azul la golpea.
 */
export function crearMedidorMelatoninaCine(capa, { id = 'mel' } = {}) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 540, y: 510 });
  svgEl('rect', { x: -84, y: -156, width: 168, height: 312, rx: 22, fill: '#121B30', stroke: '#7CC6FE', 'stroke-width': 4 }, g);
  const lbl = svgEl('text', { x: 0, y: -116, 'text-anchor': 'middle', fill: '#EAF3FF', 'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '18' }, g);
  lbl.textContent = 'MELATONINA';
  svgEl('rect', { x: -38, y: -88, width: 76, height: 196, rx: 18, fill: '#223152' }, g);
  const barra = svgEl('rect', { x: -32, y: -80, width: 64, height: 180, rx: 14, fill: '#7B6CF6' }, g);
  const pct = svgEl('text', { x: 0, y: 138, 'text-anchor': 'middle', fill: '#FFD27D', 'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '20' }, g);
  pct.textContent = '90%';

  // Gotas drenando hacia abajo por gravedad
  const gotas = [0, 1, 2].map((i) => ({
    el: svgEl('circle', { cx: -14 + i * 14, cy: 112, r: 6, fill: '#9A8CFF', opacity: 0 }, g),
    fase: i * 0.33, bx: -16 + i * 16,
  }));

  return {
    grupo: g,
    actualizar({ px = 540, py = 510, esc = 1, nivel = 0.9, drenando = 0, t = 0 } = {}) {
      const n = lim(nivel);
      const h = Math.max(14, n * 180);
      g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${esc.toFixed(3)})`);
      barra.setAttribute('y', (100 - h).toFixed(1));
      barra.setAttribute('height', h.toFixed(1));
      barra.setAttribute('fill', n > 0.5 ? '#7B6CF6' : '#F06464');
      pct.textContent = `${Math.round(n * 100)}%`;
      gotas.forEach((gt) => {
        if (drenando <= 0.05) {
          gt.el.setAttribute('opacity', '0');
          return;
        }
        const f = (t * 1.4 + gt.fase) % 1;
        gt.el.setAttribute('cx', gt.bx.toFixed(1));
        gt.el.setAttribute('cy', (158 + f * f * 120).toFixed(1));
        gt.el.setAttribute('opacity', (drenando * (1 - f) * 0.9).toFixed(2));
      });
    },
  };
}

/**
 * 3 tarjetas editoriales de resumen al amanecer con trazo de check dibujándose + barra de progreso.
 */
export function crearChecklistAmanecer(capa, { id = 'chk' } = {}) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 495 });
  const items = [
    { num: '1', texto: 'GLUCOSA ESTABLE', color: '#1B9E62', y: -120 },
    { num: '2', texto: 'CERO PANTALLA 3 AM', color: '#1D70B8', y: 0 },
    { num: '3', texto: 'CAMA = SOLO SUEÑO', color: '#D97B29', y: 120 },
  ];
  const nodos = items.map((it) => {
    const gr = svgEl('g', { transform: `translate(0, ${it.y})`, opacity: 0 }, g);
    svgEl('rect', { x: -248, y: -42, width: 496, height: 84, rx: 20, fill: '#152530', stroke: it.color, 'stroke-width': 4 }, gr);
    svgEl('circle', { cx: -194, cy: 0, r: 24, fill: it.color }, gr);
    const tN = svgEl('text', { x: -194, y: 9, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': 'Outfit, sans-serif', 'font-weight': '900', 'font-size': '26' }, gr);
    tN.textContent = it.num;
    const tL = svgEl('text', { x: -146, y: 10, fill: '#F7FBF8', 'font-family': 'Outfit, sans-serif', 'font-weight': '800', 'font-size': '28', 'letter-spacing': '0.5' }, gr);
    tL.textContent = it.texto;
    const chk = svgEl('path', {
      d: 'M 186 2 L 200 16 L 226 -12', fill: 'none', stroke: '#4ADE80', 'stroke-width': 7,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      'stroke-dasharray': '58', 'stroke-dashoffset': '58',
    }, gr);
    return { gr, chk, y: it.y };
  });

  // Barra de progreso inferior del resumen
  svgEl('rect', { x: -220, y: 196, width: 440, height: 12, rx: 6, fill: '#152530' }, g);
  const barraP = svgEl('rect', { x: -220, y: 196, width: 0, height: 12, rx: 6, fill: '#4ADE80' }, g);

  return {
    grupo: g,
    actualizar({ progresos = [1, 1, 1], px = 360, py = 495, esc = 1 } = {}) {
      g.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${esc.toFixed(3)})`);
      let suma = 0;
      nodos.forEach((n, i) => {
        const q = lim(progresos[i] ?? 0);
        suma += q;
        const qe = ease.back(q);
        n.gr.setAttribute('opacity', lim(q * 2.2).toFixed(2));
        n.gr.setAttribute('transform', `translate(${mezcla(-64, 0, qe).toFixed(1)}, ${n.y}) scale(${mezcla(0.9, 1, qe).toFixed(3)})`);
        const qc = lim((q - 0.35) / 0.45);
        n.chk.setAttribute('stroke-dashoffset', (58 * (1 - qc)).toFixed(1));
      });
      barraP.setAttribute('width', (440 * (suma / 3)).toFixed(1));
    },
  };
}
