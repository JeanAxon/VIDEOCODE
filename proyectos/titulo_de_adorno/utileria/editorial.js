// Biblioteca ilustrada Papel 2D Cinético para `titulo_de_adorno`
// Estilo: Sátira Editorial / Tinta Neo-Brutalista (#141414, sombra dura +8,+8 sin desenfoque)
// Determinista 100% (sin Math.random, Date.now, performance.now).

const NS_SVG = 'http://www.w3.org/2000/svg';

export function hash01(semilla) {
  const x = Math.sin(semilla * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const C_ED = {
  tinta: '#141414',
  hueso: '#F4F1EA',
  huesoOscuro: '#E6E0D3',
  amarillo: '#F7E396',
  amarilloVivo: '#FFD23F',
  grisExp: '#DFE4EA',
  grisOscuro: '#64748B',
  salmon: '#F6D2CC',
  rojo: '#E13B2D',
  rojoOscuro: '#A61C12',
  menta: '#D4EBE2',
  verde: '#169B62',
  azul: '#2155A4',
  dorado: '#E8A825',
  blanco: '#FFFFFF',
};

export const FONDO_BEAT = {
  1: C_ED.hueso,
  2: C_ED.hueso,
  3: C_ED.hueso,
  4: C_ED.amarillo,
  5: C_ED.amarillo,
  6: C_ED.amarillo,
  7: C_ED.amarillo,
  8: C_ED.amarillo,
  9: C_ED.grisExp,
  10: C_ED.grisExp,
  11: C_ED.grisExp,
  12: C_ED.grisExp,
  13: C_ED.salmon,
  14: C_ED.salmon,
  15: C_ED.salmon,
  16: C_ED.menta,
  17: C_ED.menta,
  18: C_ED.menta,
  19: C_ED.menta,
  20: C_ED.menta,
  21: C_ED.hueso,
};

export const METADATOS_BEAT = {
  1:  { titular: '¿TE MOLESTA?', acento: 'MOLESTA', colorAcento: C_ED.rojo, bomba: 'TU TÍTULO', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
  2:  { titular: 'A TUS ESPALDAS', acento: 'ESPALDAS', colorAcento: C_ED.rojo, bomba: 'NADIE LO DICE', fondoBomba: C_ED.rojo, colorBomba: C_ED.blanco },
  3:  { titular: 'MULETA DE EGO', acento: 'EGO', colorAcento: C_ED.rojo, bomba: 'MULETA', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
  4:  { titular: 'HOLA, CARLOS', acento: 'CARLOS', colorAcento: C_ED.azul, bomba: '¿CÓMO ESTÁS?', fondoBomba: C_ED.azul, colorBomba: C_ED.blanco },
  5:  { titular: '"INGENIERO, POR FAVOR"', acento: 'INGENIERO', colorAcento: C_ED.rojo, bomba: 'SIN PARPADEAR', fondoBomba: C_ED.rojo, colorBomba: C_ED.blanco },
  6:  { titular: 'EN TODAS PARTES', acento: 'TODAS', colorAcento: C_ED.rojo, bomba: 'HASTA EL GUARDIA', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
  7:  { titular: 'SE LES TRANSFORMA', acento: 'TRANSFORMA', colorAcento: C_ED.rojo, bomba: 'MAL EDUCADO', fondoBomba: C_ED.rojo, colorBomba: C_ED.blanco },
  8:  { titular: 'DETRÁS DE LA ETIQUETA', acento: 'ETIQUETA', colorAcento: C_ED.azul, bomba: '¿QUÉ HAY DETRÁS?', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
  9:  { titular: 'NO ES RESPETO', acento: 'RESPETO', colorAcento: C_ED.rojo, bomba: 'BAJA AUTOESTIMA', fondoBomba: C_ED.rojo, colorBomba: C_ED.blanco },
  10: { titular: 'NO ES UN ADORNO', acento: 'ADORNO', colorAcento: C_ED.rojo, bomba: 'NO ES CORONA', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
  11: { titular: 'SIN EL CARTÓN', acento: 'CARTÓN', colorAcento: C_ED.rojo, bomba: '¿NO VALES NADA?', fondoBomba: C_ED.rojo, colorBomba: C_ED.blanco },
  12: { titular: 'MURALLA DE MIEDO', acento: 'MIEDO', colorAcento: C_ED.rojo, bomba: 'ENORME MIEDO', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
  13: { titular: '"ME COSTÓ 5 AÑOS"', acento: '5 AÑOS', colorAcento: C_ED.rojo, bomba: 'ME LO GANÉ', fondoBomba: C_ED.rojo, colorBomba: C_ED.blanco },
  14: { titular: 'CERO PLEITESÍA', acento: 'PLEITESÍA', colorAcento: C_ED.rojo, bomba: 'NO TE DEBEN', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
  15: { titular: 'HAMBRE DE VALIDACIÓN', acento: 'VALIDACIÓN', colorAcento: C_ED.rojo, bomba: 'PURO HAMBRE', fondoBomba: C_ED.rojo, colorBomba: C_ED.blanco },
  16: { titular: 'LOS MÁS BRILLANTES', acento: 'BRILLANTES', colorAcento: C_ED.verde, bomba: '¿TE CORRIGIERON?', fondoBomba: C_ED.verde, colorBomba: C_ED.blanco },
  17: { titular: 'SOLO SU NOMBRE', acento: 'NOMBRE', colorAcento: C_ED.verde, bomba: 'EN 5 MINUTOS', fondoBomba: C_ED.tinta, colorBomba: C_ED.menta },
  18: { titular: 'SE DEMUESTRA', acento: 'DEMUESTRA', colorAcento: C_ED.verde, bomba: 'CADA DÍA', fondoBomba: C_ED.verde, colorBomba: C_ED.blanco },
  19: { titular: 'HECHOS REALES', acento: 'REALES', colorAcento: C_ED.verde, bomba: 'RESULTADOS', fondoBomba: C_ED.tinta, colorBomba: C_ED.menta },
  20: { titular: 'SONRÍE EN SILENCIO', acento: 'SILENCIO', colorAcento: C_ED.azul, bomba: 'QUÉ VACÍO', fondoBomba: C_ED.azul, colorBomba: C_ED.blanco },
  21: { titular: '¿RESPETO O EGO?', acento: 'EGO', colorAcento: C_ED.rojo, bomba: 'RESPETO O EGO', fondoBomba: C_ED.tinta, colorBomba: C_ED.amarilloVivo },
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

function crearTextoSVG(padre, x, y, txt, {
  fs = 34, color = C_ED.tinta, peso = 900, ancla = 'middle', fuente = 'Montserrat, sans-serif',
} = {}) {
  const t = svgEl('text', {
    x, y, fill: color, 'font-size': fs, 'font-weight': peso,
    'text-anchor': ancla, 'dominant-baseline': 'central',
    'font-family': fuente,
  }, padre);
  t.textContent = txt;
  return t;
}

function crearCajaBrutal(padre, x, y, w, h, {
  rx = 14, relleno = C_ED.blanco, borde = C_ED.tinta, grosor = 5, sombra = 8,
} = {}) {
  const g = svgEl('g', {}, padre);
  if (sombra > 0) {
    svgEl('rect', {
      x: x + sombra, y: y + sombra, width: w, height: h, rx,
      fill: C_ED.tinta,
    }, g);
  }
  svgEl('rect', {
    x, y, width: w, height: h, rx,
    fill: relleno, stroke: borde, 'stroke-width': grosor,
  }, g);
  return g;
}

// =====================================================================
// AMBIENTE VIVO DE 4 CAPAS: poblarFondoEditorial(capas, modo, opts)
// =====================================================================
export function poblarFondoEditorial(capas, modo = 'hueso', { semilla = 101 } = {}) {
  const svgFondo = asegurarSVG(capas.fondo);
  const svgMedio = asegurarSVG(capas.medio);
  const svgFrente = asegurarSVG(capas.frente);

  const colorAcento = modo === 'amarillo' ? C_ED.rojo
    : modo === 'gris' ? C_ED.azul
    : modo === 'salmon' ? C_ED.rojoOscuro
    : modo === 'menta' ? C_ED.verde
    : C_ED.tinta;

  // 1) Capa fondo: retícula editorial sutil + banda diagonal impresa
  const gGrid = svgEl('g', { opacity: '0.12' }, svgFondo);
  for (let gx = 40; gx <= 680; gx += 80) {
    svgEl('line', { x1: gx, y1: 0, x2: gx, y2: 1280, stroke: C_ED.tinta, 'stroke-width': 1.5 }, gGrid);
  }
  for (let gy = 40; gy <= 1240; gy += 80) {
    svgEl('line', { x1: 0, y1: gy, x2: 720, y2: gy, stroke: C_ED.tinta, 'stroke-width': 1.5 }, gGrid);
  }
  const bandaFondo = svgEl('polygon', {
    points: '0,440 720,310 720,560 0,690',
    fill: colorAcento, opacity: '0.07',
  }, svgFondo);

  // 2) Capa medio: figuras editoriales flotantes (comillas, sellos, marcas de registro)
  const itemsMedio = [];
  for (let i = 0; i < 6; i++) {
    const x0 = 70 + hash01(semilla + i * 7) * 580;
    const y0 = 180 + hash01(semilla + i * 13) * 860;
    const tam = 18 + hash01(semilla + i * 19) * 18;
    const gItem = svgEl('g', { opacity: '0.18' }, svgMedio);
    if (i % 3 === 0) {
      svgEl('circle', { cx: 0, cy: 0, r: tam, fill: 'none', stroke: C_ED.tinta, 'stroke-width': 3 }, gItem);
      svgEl('line', { x1: -tam - 6, y1: 0, x2: tam + 6, y2: 0, stroke: C_ED.tinta, 'stroke-width': 2 }, gItem);
      svgEl('line', { x1: 0, y1: -tam - 6, x2: 0, y2: tam + 6, stroke: C_ED.tinta, 'stroke-width': 2 }, gItem);
    } else if (i % 3 === 1) {
      svgEl('rect', { x: -tam / 2, y: -tam / 2, width: tam, height: tam, fill: colorAcento, stroke: C_ED.tinta, 'stroke-width': 3 }, gItem);
    } else {
      crearTextoSVG(gItem, 0, 0, '§', { fs: tam * 1.9, color: C_ED.tinta, peso: 900 });
    }
    itemsMedio.push({ el: gItem, x0, y0, vel: 0.8 + hash01(semilla + i * 29) * 1.4, fase: i * 1.1 });
  }

  // 3) Capa frente: partículas de tinta vivas para garantizar movimiento continuo
  const motasFrente = [];
  for (let i = 0; i < 8; i++) {
    const x0 = 50 + hash01(semilla + 200 + i * 11) * 620;
    const y0 = 120 + hash01(semilla + 300 + i * 17) * 860;
    const r = 4 + hash01(semilla + 400 + i * 23) * 5;
    const c = svgEl('circle', {
      cx: x0, cy: y0, r,
      fill: i % 2 === 0 ? colorAcento : C_ED.tinta,
      opacity: '0.28',
    }, svgFrente);
    motasFrente.push({ el: c, x0, y0, fase: i * 0.85, amp: 14 + (i % 3) * 8 });
  }

  return {
    animar(t) {
      bandaFondo.setAttribute('transform', `translate(0, ${(Math.sin(t * 0.9) * 10).toFixed(2)})`);
      for (const m of itemsMedio) {
        const dx = Math.sin(t * m.vel + m.fase) * 10;
        const dy = Math.cos(t * m.vel * 0.8 + m.fase) * 12;
        const rot = Math.sin(t * 0.7 + m.fase) * 12;
        m.el.setAttribute('transform', `translate(${(m.x0 + dx).toFixed(1)}, ${(m.y0 + dy).toFixed(1)}) rotate(${rot.toFixed(1)})`);
      }
      for (const p of motasFrente) {
        const dx = Math.cos(t * 1.3 + p.fase) * p.amp;
        const dy = Math.sin(t * 1.6 + p.fase) * p.amp;
        p.el.setAttribute('cx', (p.x0 + dx).toFixed(1));
        p.el.setAttribute('cy', (p.y0 + dy).toFixed(1));
      }
    },
  };
}

// =====================================================================
// PROP 1: Diploma enmarcado + Corona / Sello (Beats 01, 10, 18)
// =====================================================================
export function crearDiplomaYCorona(capas, {
  tituloDoc = 'TÍTULO', subDoc = 'ING. / LIC. / DR.', textoSello = '¿ADORNO?',
  colorSello = C_ED.rojo, conCorona = true,
} = {}) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Marco neo-brutalista del diploma
  const gMarco = crearCajaBrutal(gRaiz, 120, 410, 480, 340, {
    rx: 18, relleno: C_ED.blanco, grosor: 6, sombra: 10,
  });
  svgEl('rect', {
    x: 142, y: 432, width: 436, height: 296, rx: 10,
    fill: C_ED.hueso, stroke: C_ED.tinta, 'stroke-width': 3, 'stroke-dasharray': '10 6',
  }, gMarco);

  crearTextoSVG(gMarco, 360, 495, tituloDoc, { fs: 54, color: C_ED.tinta, peso: 900 });
  svgEl('line', { x1: 190, y1: 542, x2: 530, y2: 542, stroke: C_ED.tinta, 'stroke-width': 4 }, gMarco);
  crearTextoSVG(gMarco, 360, 590, subDoc, { fs: 30, color: C_ED.grisOscuro, peso: 800, fuente: 'JetBrains Mono, monospace' });

  // Líneas decorativas de firma
  svgEl('line', { x1: 190, y1: 675, x2: 350, y2: 675, stroke: C_ED.tinta, 'stroke-width': 4 }, gMarco);
  svgEl('circle', { cx: 475, cy: 658, r: 34, fill: C_ED.amarilloVivo, stroke: C_ED.tinta, 'stroke-width': 4 }, gMarco);
  svgEl('polygon', { points: '460,685 450,722 475,708 500,722 490,685', fill: C_ED.rojo, stroke: C_ED.tinta, 'stroke-width': 3 }, gMarco);

  // Corona editorial arriba del marco
  const gCorona = svgEl('g', { opacity: conCorona ? '1' : '0' }, gRaiz);
  svgEl('polygon', {
    points: '278,395 262,315 316,355 360,295 404,355 458,315 442,395',
    fill: C_ED.amarilloVivo, stroke: C_ED.tinta, 'stroke-width': 6, 'stroke-linejoin': 'round',
  }, gCorona);

  // Sello de impacto (Fase B)
  const gSello = svgEl('g', { opacity: '0' }, gRaiz);
  crearCajaBrutal(gSello, 195, 520, 330, 96, {
    rx: 12, relleno: colorSello, grosor: 6, sombra: 8,
  });
  crearTextoSVG(gSello, 360, 568, textoSello, { fs: 42, color: C_ED.blanco, peso: 900 });

  return {
    actualizar(pEntrada, pImpacto, t) {
      const s = 0.72 + 0.28 * pEntrada;
      const dy = (1 - pEntrada) * 60 + Math.sin(t * 2.2) * 5;
      gMarco.setAttribute('opacity', String(Math.min(1, pEntrada * 1.3)));
      gMarco.setAttribute('transform', `translate(360, ${580 + dy}) scale(${s.toFixed(3)}) translate(-360, -580)`);

      if (conCorona) {
        const rotC = Math.sin(t * 2.5) * 3 - pImpacto * 16;
        const dyC = -pImpacto * 24 + Math.sin(t * 2.2) * 5;
        gCorona.setAttribute('transform', `translate(360, ${360 + dyC}) rotate(${rotC.toFixed(2)}) translate(-360, -360)`);
      }

      if (pImpacto > 0.01) {
        const scS = 1.55 - 0.55 * pImpacto;
        gSello.setAttribute('opacity', String(Math.min(1, pImpacto * 1.4)));
        gSello.setAttribute('transform', `translate(360, 568) rotate(-8) scale(${scS.toFixed(3)}) translate(-360, -568)`);
      } else {
        gSello.setAttribute('opacity', '0');
      }
    },
  };
}

// =====================================================================
// PROP 2: Personaje de espaldas + Bocadillos de murmullo (Beats 02, 20)
// =====================================================================
export function crearSiluetaYMurmullo(capas, {
  textoIzq = '¿OTRO?', textoDer = 'PURO EGO', colorFondoGlobo = C_ED.blanco,
} = {}) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Silueta central
  const gPersona = svgEl('g', {}, gRaiz);
  svgEl('path', {
    d: 'M245,820 C245,670 475,670 475,820 Z',
    fill: C_ED.tinta, stroke: C_ED.tinta, 'stroke-width': 6,
  }, gPersona);
  svgEl('circle', { cx: 360, cy: 565, r: 74, fill: C_ED.tinta, stroke: C_ED.tinta, 'stroke-width': 6 }, gPersona);
  // Cuello de camisa blanco
  svgEl('polygon', { points: '318,645 360,695 402,645', fill: C_ED.blanco, stroke: C_ED.tinta, 'stroke-width': 4 }, gPersona);

  // Globo izquierdo
  const gIzq = svgEl('g', { opacity: '0' }, gRaiz);
  crearCajaBrutal(gIzq, 52, 410, 240, 100, { rx: 16, relleno: colorFondoGlobo, grosor: 5, sombra: 8 });
  crearTextoSVG(gIzq, 172, 460, textoIzq, { fs: 34, color: C_ED.tinta, peso: 900 });

  // Globo derecho
  const gDer = svgEl('g', { opacity: '0' }, gRaiz);
  crearCajaBrutal(gDer, 428, 390, 244, 100, { rx: 16, relleno: C_ED.rojo, grosor: 5, sombra: 8 });
  crearTextoSVG(gDer, 550, 440, textoDer, { fs: 34, color: C_ED.blanco, peso: 900 });

  return {
    actualizar(pPersona, pGlobos, t) {
      const dyP = (1 - pPersona) * 80 + Math.sin(t * 2.0) * 4;
      gPersona.setAttribute('opacity', String(Math.min(1, pPersona * 1.4)));
      gPersona.setAttribute('transform', `translate(0, ${dyP.toFixed(1)})`);

      const scG = 0.6 + 0.4 * pGlobos;
      gIzq.setAttribute('opacity', String(pGlobos));
      gIzq.setAttribute('transform', `translate(172, ${460 + Math.sin(t * 2.8) * 5}) scale(${scG.toFixed(3)}) translate(-172, -460)`);

      gDer.setAttribute('opacity', String(pGlobos));
      gDer.setAttribute('transform', `translate(550, ${440 + Math.cos(t * 2.6) * 5}) scale(${scG.toFixed(3)}) translate(-550, -440)`);
    },
  };
}

// =====================================================================
// PROP 3: Muleta sosteniendo globo "EGO" (Beat 03)
// =====================================================================
export function crearMuletaEgo(capas) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Muleta geométrica inclinada
  const gMuleta = svgEl('g', {}, gRaiz);
  svgEl('rect', { x: 255, y: 495, width: 150, height: 32, rx: 14, fill: C_ED.amarilloVivo, stroke: C_ED.tinta, 'stroke-width': 5 }, gMuleta);
  svgEl('line', { x1: 280, y1: 527, x2: 330, y2: 810, stroke: C_ED.tinta, 'stroke-width': 14, 'stroke-linecap': 'round' }, gMuleta);
  svgEl('line', { x1: 380, y1: 527, x2: 330, y2: 810, stroke: C_ED.tinta, 'stroke-width': 14, 'stroke-linecap': 'round' }, gMuleta);
  svgEl('rect', { x: 306, y: 800, width: 48, height: 26, rx: 6, fill: C_ED.rojo, stroke: C_ED.tinta, 'stroke-width': 4 }, gMuleta);

  // Placa EGO inflada apoyada arriba
  const gEgo = svgEl('g', {}, gRaiz);
  crearCajaBrutal(gEgo, 210, 355, 300, 128, { rx: 64, relleno: C_ED.rojo, grosor: 6, sombra: 8 });
  crearTextoSVG(gEgo, 360, 419, 'EGO', { fs: 62, color: C_ED.blanco, peso: 900 });

  return {
    actualizar(pMuleta, pInflar, t) {
      const rotM = (1 - pMuleta) * -20 + Math.sin(t * 2.1) * 2.5;
      gMuleta.setAttribute('opacity', String(Math.min(1, pMuleta * 1.4)));
      gMuleta.setAttribute('transform', `translate(330, 810) rotate(${rotM.toFixed(2)}) translate(-330, -810)`);

      const scE = 0.78 + pInflar * 0.28 + Math.sin(t * 3.1) * 0.025;
      gEgo.setAttribute('opacity', String(Math.min(1, pMuleta * 1.4)));
      gEgo.setAttribute('transform', `translate(360, 419) scale(${scE.toFixed(3)}) translate(-360, -419)`);
    },
  };
}

// =====================================================================
// PROP 4: Escena de saludo / "Ing. Carlos" (Beats 04, 05)
// =====================================================================
export function crearEscenaSaludo(capas, {
  globoA = 'HOLA, CARLOS', globoB = '¡INGENIERO!', colorB = C_ED.rojo, modoTenso = false,
} = {}) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Tarjeta globo superior (persona 1)
  const gA = svgEl('g', {}, gRaiz);
  crearCajaBrutal(gA, 74, 370, 390, 118, { rx: 18, relleno: C_ED.blanco, grosor: 5, sombra: 8 });
  crearTextoSVG(gA, 269, 429, globoA, { fs: 38, color: C_ED.tinta, peso: 900 });

  // Tarjeta globo inferior (Carlos tenso)
  const gB = svgEl('g', { opacity: '0' }, gRaiz);
  crearCajaBrutal(gB, 226, 540, 420, 126, { rx: 18, relleno: colorB, grosor: 6, sombra: 9 });
  crearTextoSVG(gB, 436, 603, globoB, { fs: 42, color: C_ED.blanco, peso: 900 });

  // Ícono rostro pequeño abajo
  const gRostro = svgEl('g', {}, gRaiz);
  svgEl('circle', { cx: 145, cy: 745, r: 58, fill: modoTenso ? C_ED.salmon : C_ED.amarilloVivo, stroke: C_ED.tinta, 'stroke-width': 5 }, gRostro);
  svgEl('circle', { cx: 126, cy: 735, r: 6, fill: C_ED.tinta }, gRostro);
  svgEl('circle', { cx: 164, cy: 735, r: 6, fill: C_ED.tinta }, gRostro);
  if (modoTenso) {
    // Cejas fruncidas + boca tensa recta
    svgEl('line', { x1: 112, y1: 718, x2: 138, y2: 726, stroke: C_ED.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, gRostro);
    svgEl('line', { x1: 178, y1: 718, x2: 152, y2: 726, stroke: C_ED.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, gRostro);
    svgEl('line', { x1: 124, y1: 768, x2: 166, y2: 768, stroke: C_ED.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, gRostro);
  } else {
    svgEl('path', { d: 'M122,762 Q145,782 168,762', fill: 'none', stroke: C_ED.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, gRostro);
  }

  return {
    actualizar(pA, pB, t) {
      const dxA = (1 - pA) * -90;
      gA.setAttribute('opacity', String(pA));
      gA.setAttribute('transform', `translate(${dxA.toFixed(1)}, ${(Math.sin(t * 2.2) * 4).toFixed(1)})`);

      const scB = 0.72 + 0.28 * pB;
      gB.setAttribute('opacity', String(pB));
      gB.setAttribute('transform', `translate(436, ${603 + Math.cos(t * 2.5) * 4}) scale(${scB.toFixed(3)}) translate(-436, -603)`);

      const dyR = Math.sin(t * 2.6) * 5;
      gRostro.setAttribute('transform', `translate(0, ${dyR.toFixed(1)})`);
    },
  };
}

// =====================================================================
// PROP 5: Lista escalonada de escenarios / puntos (Beats 06, 14, 19)
// =====================================================================
export function crearListaTarjetas(capas, {
  items = ['OFICINA', 'CENA FAMILIAR', 'GRUPOS CHAT', 'GUARDIA'],
  colorActivo = C_ED.rojo,
} = {}) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  const filas = items.map((txt, idx) => {
    const y = 370 + idx * 112;
    const g = svgEl('g', { opacity: '0' }, gRaiz);
    const esUltimo = idx === items.length - 1;
    crearCajaBrutal(g, 90, y, 540, 88, {
      rx: 14,
      relleno: esUltimo ? colorActivo : C_ED.blanco,
      grosor: 5,
      sombra: 8,
    });
    crearTextoSVG(g, 360, y + 44, txt, {
      fs: 38,
      color: esUltimo ? C_ED.blanco : C_ED.tinta,
      peso: 900,
    });
    return { el: g, y };
  });

  return {
    actualizar(progresos, t) {
      filas.forEach((f, idx) => {
        const p = progresos[idx] ?? 0;
        const dx = (1 - p) * (idx % 2 === 0 ? -90 : 90);
        const dy = Math.sin(t * 2.4 + idx * 0.8) * 3;
        f.el.setAttribute('opacity', String(p));
        f.el.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`);
      });
    },
  };
}

// =====================================================================
// PROP 6: Rostro que se transforma + Etiquetas DR/ARQ/LIC (Beat 07)
// =====================================================================
export function crearRostroTransforma(capas) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Etiquetas arriba
  const tags = [
    { txt: 'DR.', x: 140, bg: C_ED.blanco },
    { txt: 'ARQ.', x: 360, bg: C_ED.amarilloVivo },
    { txt: 'LIC.', x: 580, bg: C_ED.blanco },
  ].map((t) => {
    const g = svgEl('g', {}, gRaiz);
    crearCajaBrutal(g, t.x - 75, 360, 150, 74, { rx: 12, relleno: t.bg, grosor: 5, sombra: 6 });
    crearTextoSVG(g, t.x, 397, t.txt, { fs: 34, color: C_ED.tinta, peso: 900 });
    return g;
  });

  // Rostro grande central
  const gCara = svgEl('g', {}, gRaiz);
  const circ = svgEl('circle', { cx: 360, cy: 625, r: 128, fill: C_ED.blanco, stroke: C_ED.tinta, 'stroke-width': 7 }, gCara);
  svgEl('circle', { cx: 315, cy: 595, r: 12, fill: C_ED.tinta }, gCara);
  svgEl('circle', { cx: 405, cy: 595, r: 12, fill: C_ED.tinta }, gCara);
  const cejaI = svgEl('line', { x1: 288, y1: 562, x2: 338, y2: 562, stroke: C_ED.tinta, 'stroke-width': 8, 'stroke-linecap': 'round' }, gCara);
  const cejaD = svgEl('line', { x1: 382, y1: 562, x2: 432, y2: 562, stroke: C_ED.tinta, 'stroke-width': 8, 'stroke-linecap': 'round' }, gCara);
  const boca = svgEl('path', { d: 'M312,670 Q360,670 408,670', fill: 'none', stroke: C_ED.tinta, 'stroke-width': 8, 'stroke-linecap': 'round' }, gCara);

  return {
    actualizar(pTags, pEnojo, t) {
      tags.forEach((g, i) => {
        const dy = Math.sin(t * 2.8 + i) * 5;
        g.setAttribute('opacity', String(pTags));
        g.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
      });

      circ.setAttribute('fill', pEnojo > 0.5 ? C_ED.salmon : C_ED.blanco);
      const ang = pEnojo * 18;
      cejaI.setAttribute('y2', (562 + ang).toFixed(1));
      cejaD.setAttribute('y2', (562 + ang).toFixed(1));
      const arco = (670 - pEnojo * 36).toFixed(1);
      boca.setAttribute('d', `M312,682 Q360,${arco} 408,682`);

      const vib = pEnojo > 0.5 ? Math.sin(t * 26) * 4 : Math.sin(t * 2.2) * 3;
      gCara.setAttribute('transform', `translate(${vib.toFixed(1)}, 0)`);
    },
  };
}

// =====================================================================
// PROP 7: Etiqueta colgante + Lupa reveladora (Beat 08)
// =====================================================================
export function crearEtiquetaYLupa(capas) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  const gTag = svgEl('g', {}, gRaiz);
  svgEl('line', { x1: 360, y1: 330, x2: 360, y2: 410, stroke: C_ED.tinta, 'stroke-width': 6 }, gTag);
  crearCajaBrutal(gTag, 160, 410, 400, 220, { rx: 20, relleno: C_ED.blanco, grosor: 6, sombra: 10 });
  svgEl('circle', { cx: 360, cy: 446, r: 14, fill: C_ED.amarillo, stroke: C_ED.tinta, 'stroke-width': 4 }, gTag);
  crearTextoSVG(gTag, 360, 520, 'ETIQUETA', { fs: 52, color: C_ED.tinta, peso: 900 });
  crearTextoSVG(gTag, 360, 578, 'EXTERIOR', { fs: 28, color: C_ED.grisOscuro, peso: 800, fuente: 'JetBrains Mono, monospace' });

  // Lupa editorial
  const gLupa = svgEl('g', {}, gRaiz);
  svgEl('line', { x1: 485, y1: 665, x2: 565, y2: 755, stroke: C_ED.tinta, 'stroke-width': 18, 'stroke-linecap': 'round' }, gLupa);
  svgEl('circle', { cx: 435, cy: 610, r: 78, fill: C_ED.amarilloVivo, 'fill-opacity': '0.45', stroke: C_ED.tinta, 'stroke-width': 8 }, gLupa);
  crearTextoSVG(gLupa, 435, 610, '¿?', { fs: 58, color: C_ED.rojo, peso: 900 });

  return {
    actualizar(pTag, pLupa, t) {
      const swing = Math.sin(t * 2.2) * 3;
      gTag.setAttribute('opacity', String(pTag));
      gTag.setAttribute('transform', `translate(360, 330) rotate(${swing.toFixed(2)}) translate(-360, -330)`);

      const dx = (1 - pLupa) * 90 + Math.cos(t * 1.9) * 8;
      const dy = (1 - pLupa) * 60 + Math.sin(t * 2.3) * 8;
      gLupa.setAttribute('opacity', String(pLupa));
      gLupa.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`);
    },
  };
}

// =====================================================================
// PROP 8: Medidor Autoestima / Balanza (Beats 09, 11)
// =====================================================================
export function crearMedidorAutoestima(capas, {
  etiquetaIzq = 'AUTOESTIMA', etiquetaDer = 'EGO', selloTexto = 'BAJA AUTOESTIMA',
} = {}) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  crearCajaBrutal(gRaiz, 100, 400, 520, 310, { rx: 20, relleno: C_ED.blanco, grosor: 6, sombra: 10 });
  // Arco del medidor
  svgEl('path', {
    d: 'M180,620 A180,180 0 0,1 540,620',
    fill: 'none', stroke: C_ED.tinta, 'stroke-width': 22, 'stroke-linecap': 'round',
  }, gRaiz);
  svgEl('path', {
    d: 'M180,620 A180,180 0 0,1 310,455',
    fill: 'none', stroke: C_ED.rojo, 'stroke-width': 16, 'stroke-linecap': 'round',
  }, gRaiz);
  svgEl('path', {
    d: 'M410,455 A180,180 0 0,1 540,620',
    fill: 'none', stroke: C_ED.verde, 'stroke-width': 16, 'stroke-linecap': 'round',
  }, gRaiz);

  crearTextoSVG(gRaiz, 220, 668, etiquetaIzq, { fs: 24, color: C_ED.rojo, peso: 900 });
  crearTextoSVG(gRaiz, 500, 668, etiquetaDer, { fs: 24, color: C_ED.verde, peso: 900 });

  // Aguja
  const gAguja = svgEl('g', {}, gRaiz);
  svgEl('line', { x1: 360, y1: 620, x2: 360, y2: 472, stroke: C_ED.tinta, 'stroke-width': 10, 'stroke-linecap': 'round' }, gAguja);
  svgEl('circle', { cx: 360, cy: 620, r: 18, fill: C_ED.rojo, stroke: C_ED.tinta, 'stroke-width': 5 }, gAguja);

  // Sello inferior
  const gSello = svgEl('g', { opacity: '0' }, gRaiz);
  crearCajaBrutal(gSello, 165, 738, 390, 82, { rx: 12, relleno: C_ED.rojo, grosor: 5, sombra: 8 });
  crearTextoSVG(gSello, 360, 779, selloTexto, { fs: 34, color: C_ED.blanco, peso: 900 });

  return {
    actualizar(pCaida, pSello, t) {
      const ang = -62 * pCaida + Math.sin(t * 4.5) * 3;
      gAguja.setAttribute('transform', `translate(360, 620) rotate(${ang.toFixed(2)}) translate(-360, -620)`);

      const sc = 0.7 + 0.3 * pSello;
      gSello.setAttribute('opacity', String(pSello));
      gSello.setAttribute('transform', `translate(360, 779) scale(${sc.toFixed(3)}) translate(-360, -779)`);
    },
  };
}

// =====================================================================
// PROP 9: Marco enorme / Muralla de miedo (Beat 12)
// =====================================================================
export function crearMarcoMuralla(capas) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Persona detrás
  const gPersona = svgEl('g', {}, gRaiz);
  svgEl('circle', { cx: 360, cy: 560, r: 68, fill: C_ED.grisOscuro, stroke: C_ED.tinta, 'stroke-width': 5 }, gPersona);
  svgEl('path', { d: 'M265,785 C265,650 455,650 455,785 Z', fill: C_ED.grisOscuro, stroke: C_ED.tinta, 'stroke-width': 5 }, gPersona);

  // Marco gigante que tapa
  const gMarco = svgEl('g', {}, gRaiz);
  crearCajaBrutal(gMarco, 110, 380, 500, 380, { rx: 14, relleno: C_ED.amarilloVivo, grosor: 7, sombra: 12 });
  svgEl('rect', { x: 145, y: 415, width: 430, height: 310, rx: 8, fill: C_ED.hueso, stroke: C_ED.tinta, 'stroke-width': 5 }, gMarco);
  crearTextoSVG(gMarco, 360, 550, 'MIEDO', { fs: 68, color: C_ED.rojo, peso: 900 });
  crearTextoSVG(gMarco, 360, 625, 'OCULTO DETRÁS', { fs: 28, color: C_ED.tinta, peso: 800, fuente: 'JetBrains Mono, monospace' });

  return {
    actualizar(pDesliza, t) {
      const dx = -120 * pDesliza + Math.sin(t * 2.1) * 4;
      gMarco.setAttribute('transform', `translate(${dx.toFixed(1)}, 0)`);
      gPersona.setAttribute('transform', `translate(${(pDesliza * 40).toFixed(1)}, ${(Math.sin(t * 2.4) * 3).toFixed(1)})`);
    },
  };
}

// =====================================================================
// PROP 10: Celular furioso / Contexto vs Validación (Beats 13, 15)
// =====================================================================
export function crearCelularComentarios(capas, {
  linea1 = '"ME COSTÓ 5 AÑOS"', linea2 = '"ME LO GANÉ"', colorHeader = C_ED.rojo,
} = {}) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Teléfono neo-brutalista (fuentes grandes >=54 px en titulares internos)
  crearCajaBrutal(gRaiz, 125, 360, 470, 450, { rx: 28, relleno: C_ED.blanco, grosor: 6, sombra: 10 });
  svgEl('rect', { x: 125, y: 360, width: 470, height: 82, rx: 24, fill: colorHeader, stroke: C_ED.tinta, 'stroke-width': 6 }, gRaiz);
  crearTextoSVG(gRaiz, 360, 401, 'COMENTARIOS', { fs: 34, color: C_ED.blanco, peso: 900 });

  const gMsg1 = svgEl('g', {}, gRaiz);
  crearCajaBrutal(gMsg1, 155, 475, 410, 110, { rx: 14, relleno: C_ED.hueso, grosor: 4, sombra: 6 });
  crearTextoSVG(gMsg1, 360, 530, linea1, { fs: 32, color: C_ED.tinta, peso: 900 });

  const gMsg2 = svgEl('g', { opacity: '0' }, gRaiz);
  crearCajaBrutal(gMsg2, 155, 625, 410, 120, { rx: 14, relleno: C_ED.amarilloVivo, grosor: 5, sombra: 6 });
  crearTextoSVG(gMsg2, 360, 685, linea2, { fs: 42, color: C_ED.tinta, peso: 900 });

  return {
    actualizar(p1, p2, t) {
      gMsg1.setAttribute('opacity', String(p1));
      gMsg1.setAttribute('transform', `translate(0, ${((1 - p1) * 30 + Math.sin(t * 2.5) * 3).toFixed(1)})`);

      const sc2 = 0.75 + 0.25 * p2;
      gMsg2.setAttribute('opacity', String(p2));
      gMsg2.setAttribute('transform', `translate(360, ${685 + Math.cos(t * 2.7) * 3}) scale(${sc2.toFixed(3)}) translate(-360, -685)`);
    },
  };
}

// =====================================================================
// PROP 11: Tarjeta Brillante / Hechos / Balanza Final (Beats 16, 17, 21)
// =====================================================================
export function crearPlacaBrillante(capas, {
  titulo = 'CARLOS', subtitulo = 'SOLO SU NOMBRE', badge = 'BRILLANTE', colorBadge = C_ED.verde,
} = {}) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Destellos detrás
  const gRayos = svgEl('g', {}, gRaiz);
  for (let i = 0; i < 8; i++) {
    const ang = (i * 45) * (Math.PI / 180);
    const x1 = 360 + Math.cos(ang) * 190;
    const y1 = 580 + Math.sin(ang) * 190;
    const x2 = 360 + Math.cos(ang) * 235;
    const y2 = 580 + Math.sin(ang) * 235;
    svgEl('line', { x1, y1, x2, y2, stroke: C_ED.tinta, 'stroke-width': 6, 'stroke-linecap': 'round' }, gRayos);
  }

  // Tarjeta principal
  const gCard = svgEl('g', {}, gRaiz);
  crearCajaBrutal(gCard, 115, 430, 490, 290, { rx: 20, relleno: C_ED.blanco, grosor: 6, sombra: 10 });
  crearTextoSVG(gCard, 360, 535, titulo, { fs: 62, color: C_ED.tinta, peso: 900 });
  crearTextoSVG(gCard, 360, 610, subtitulo, { fs: 30, color: C_ED.grisOscuro, peso: 800, fuente: 'JetBrains Mono, monospace' });

  const gBadge = svgEl('g', { opacity: '0' }, gRaiz);
  crearCajaBrutal(gBadge, 210, 678, 300, 76, { rx: 38, relleno: colorBadge, grosor: 5, sombra: 6 });
  crearTextoSVG(gBadge, 360, 716, badge, { fs: 34, color: C_ED.blanco, peso: 900 });

  return {
    actualizar(pCard, pBadge, t) {
      const sc = 0.75 + 0.25 * pCard;
      const dy = Math.sin(t * 2.2) * 5;
      gCard.setAttribute('opacity', String(pCard));
      gCard.setAttribute('transform', `translate(360, ${575 + dy}) scale(${sc.toFixed(3)}) translate(-360, -575)`);

      gRayos.setAttribute('opacity', String(pCard * 0.65));
      gRayos.setAttribute('transform', `translate(360, 580) rotate(${(t * 14).toFixed(2)}) translate(-360, -580)`);

      const scB = 0.65 + 0.35 * pBadge;
      gBadge.setAttribute('opacity', String(pBadge));
      gBadge.setAttribute('transform', `translate(360, 716) scale(${scB.toFixed(3)}) translate(-360, -716)`);
    },
  };
}

export function crearBalanzaFinal(capas) {
  const svg = asegurarSVG(capas.heroe);
  const gRaiz = svgEl('g', {}, svg);

  // Poste central
  svgEl('rect', { x: 346, y: 430, width: 28, height: 340, rx: 10, fill: C_ED.tinta }, gRaiz);
  svgEl('rect', { x: 250, y: 755, width: 220, height: 34, rx: 12, fill: C_ED.tinta }, gRaiz);

  // Brazo que inclina
  const gBrazo = svgEl('g', {}, gRaiz);
  svgEl('rect', { x: 130, y: 455, width: 460, height: 22, rx: 10, fill: C_ED.amarilloVivo, stroke: C_ED.tinta, 'stroke-width': 5 }, gBraiz);

  crearCajaBrutal(gBrazo, 85, 500, 210, 108, { rx: 16, relleno: C_ED.verde, grosor: 5, sombra: 8 });
  crearTextoSVG(gBrazo, 190, 554, 'RESPETO', { fs: 36, color: C_ED.blanco, peso: 900 });

  crearCajaBrutal(gBrazo, 425, 500, 210, 108, { rx: 16, relleno: C_ED.rojo, grosor: 5, sombra: 8 });
  crearTextoSVG(gBrazo, 530, 554, 'EGO', { fs: 42, color: C_ED.blanco, peso: 900 });

  return {
    actualizar(pInclina, t) {
      const ang = -10 * pInclina + Math.sin(t * 2.4) * 3;
      gBrazo.setAttribute('transform', `translate(360, 466) rotate(${ang.toFixed(2)}) translate(-360, -466)`);
    },
  };
}
