// Biblioteca ilustrada Papel 2D Cinético para `firma_de_aval` (v2 cinematográfica)
// 12 props físicos con sub-piezas animables + poblarFondoAval (4 capas + determinismo puro)
function hash01(semilla) {
  const x = Math.sin(semilla * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const NS_SVG = 'http://www.w3.org/2000/svg';

export const C_AVAL = {
  tinta: '#14161A',
  crema: '#F6EFE2',
  cremaOscura: '#EAE0CE',
  rojo: '#E5372B',
  rojoOscuro: '#B91C1C',
  amarillo: '#FFD23F',
  verde: '#12B45C',
  verdeOscuro: '#0E8A46',
  azul: '#1D4E89',
  azulClaro: '#60A5FA',
  dorado: '#E0A43B',
  terracota: '#FAD4CC',
  salmon: '#F7C2B6',
  pizarra: '#D5E2F2',
  azulMapa: '#CDE3FA',
  menta: '#C2EED6',
  cremaDorado: '#FDE7B0',
  blanco: '#FFFFFF',
  gris: '#64748B',
  grisClaro: '#CBD5E1',
  acero: '#94A3B8',
};

export const FONDO_BEAT = {
  1: '#1E2229',
  2: '#F6E2C4',
  3: '#F6E2C4',
  4: '#F6E2C4',
  5: '#FAD4CC',
  6: '#FAD4CC',
  7: '#F7C2B6',
  8: '#F7C2B6',
  9: '#D5E2F2',
  10: '#D5E2F2',
  11: '#D5E2F2',
  12: '#F9E0B8',
  13: '#CDE3FA',
  14: '#CDE3FA',
  15: '#CDE3FA',
  16: '#CDE3FA',
  17: '#C2EED6',
  18: '#C2EED6',
  19: '#FDE7B0',
  20: '#FDE7B0',
  21: '#F6E2C4',
  22: '#F9E0B8',
};

export const METADATOS_BEAT = {
  1:  { titular: 'SI FIRMAS DE AVAL', acento: 'AVAL', colorAcento: C_AVAL.amarillo, bomba: 'PAGAS PRIMERO', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco, colorTitular: C_AVAL.blanco },
  2:  { titular: 'SOLO ES UNA FIRMA', acento: 'FIRMA', colorAcento: C_AVAL.rojo, bomba: '100% TUYA', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  3:  { titular: 'TRES CANDADOS', acento: 'CANDADOS', colorAcento: C_AVAL.rojo, bomba: 'EL TERCERO', fondoBomba: C_AVAL.amarillo, colorBomba: C_AVAL.tinta },
  4:  { titular: 'EL MITO DEL RESPALDO', acento: 'MITO', colorAcento: C_AVAL.rojo, bomba: 'FALSO', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  5:  { titular: 'VAN POR EL MÁS FÁCIL', acento: 'FÁCIL', colorAcento: C_AVAL.rojo, bomba: 'OBLIGADO SOLIDARIO', fondoBomba: C_AVAL.tinta, colorBomba: C_AVAL.amarillo },
  6:  { titular: 'NO LE COBRAN AL QUE DEBE', acento: 'COBRAN', colorAcento: C_AVAL.rojo, bomba: 'TÚ SÍ TIENES', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  7:  { titular: 'EL TELÉFONO NO PARA', acento: 'NO PARA', colorAcento: C_AVAL.rojo, bomba: 'SIN AVISO', fondoBomba: C_AVAL.amarillo, colorBomba: C_AVAL.tinta },
  8:  { titular: 'PAGAR NO ES LO PEOR', acento: 'LO PEOR', colorAcento: C_AVAL.rojo, bomba: 'EMBARGO', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  9:  { titular: 'TU HISTORIAL SE MANCHA', acento: 'MANCHA', colorAcento: C_AVAL.rojo, bomba: 'MOROSO', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  10: { titular: 'CUANDO TÚ LO NECESITAS', acento: 'NECESITAS', colorAcento: C_AVAL.azul, bomba: 'RECHAZADO', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  11: { titular: 'LA DEUDA QUE NO VES', acento: 'NO VES', colorAcento: C_AVAL.rojo, bomba: 'REDUCE TU CUPO', fondoBomba: C_AVAL.tinta, colorBomba: C_AVAL.amarillo },
  12: { titular: 'EL PRECIO DE LA PENA', acento: 'PENA', colorAcento: C_AVAL.rojo, bomba: '¿QUIÉN CEDE?', fondoBomba: C_AVAL.amarillo, colorBomba: C_AVAL.tinta },
  13: { titular: 'ASÍ FUNCIONA EN TU PAÍS', acento: 'TU PAÍS', colorAcento: C_AVAL.azul, bomba: 'MISMA SOGA', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  14: { titular: 'MÉXICO: AVAL Y BURÓ', acento: 'BURÓ', colorAcento: C_AVAL.rojo, bomba: 'PAGARÉ DIRECTO', fondoBomba: C_AVAL.verde, colorBomba: C_AVAL.blanco },
  15: { titular: 'EE. UU.: CO-SIGNER', acento: 'CO-SIGNER', colorAcento: C_AVAL.azul, bomba: 'CREDIT SCORE', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  16: { titular: 'LATAM: FIADOR SOLIDARIO', acento: 'FIADOR', colorAcento: C_AVAL.azul, bomba: 'SIN ESCUDO', fondoBomba: C_AVAL.rojo, colorBomba: C_AVAL.blanco },
  17: { titular: 'CANDADO 1 Y 2', acento: '1 Y 2', colorAcento: C_AVAL.verde, bomba: 'VER CADA PAGO', fondoBomba: C_AVAL.verde, colorBomba: C_AVAL.blanco },
  18: { titular: 'EL CANDADO 3', acento: 'CANDADO 3', colorAcento: C_AVAL.dorado, bomba: 'LIBERACIÓN', fondoBomba: C_AVAL.amarillo, colorBomba: C_AVAL.tinta },
  19: { titular: '¿Y SI YA FIRMASTE?', acento: 'FIRMASTE', colorAcento: C_AVAL.rojo, bomba: 'REFINANCIAR', fondoBomba: C_AVAL.verde, colorBomba: C_AVAL.blanco },
  20: { titular: 'SEGURO Y GARANTÍA', acento: 'SEGURO', colorAcento: C_AVAL.verde, bomba: 'COPIA FIRMADA', fondoBomba: C_AVAL.verde, colorBomba: C_AVAL.blanco },
  21: { titular: 'CÓMO DECIR QUE NO', acento: 'DECIR NO', colorAcento: C_AVAL.rojo, bomba: 'POLÍTICA PERSONAL', fondoBomba: C_AVAL.tinta, colorBomba: C_AVAL.amarillo },
  22: { titular: 'PROTEGE TU FIRMA', acento: 'FIRMA', colorAcento: C_AVAL.rojo, bomba: '¿TÚ FIRMARÍAS?', fondoBomba: C_AVAL.amarillo, colorBomba: C_AVAL.tinta },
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

export function crearGrupoPapel(padre, x = 360, y = 585) {
  return svgEl('g', { transform: `translate(${x}, ${y})` }, asegurarSVG(padre));
}

export function posicionarGrupo(el, { x = 360, y = 585, s = 1, r = 0, op = 1 } = {}) {
  el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);
  el.style.opacity = String(Math.max(0, Math.min(1, op)));
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function sombraRect(g, x, y, w, h, rx = 14) {
  return svgEl('rect', { x: x + 6, y: y + 8, width: w, height: h, rx, fill: C_AVAL.tinta, opacity: 0.92 }, g);
}

// ---------------------------------------------------------------------------
// 0. Helper obligatorio 4 capas: poblarFondoAval(capas, estilo, opts)
// ---------------------------------------------------------------------------
export function poblarFondoAval(capas, estilo = 'crema', { semilla = 17, particulaColor = C_AVAL.rojo } = {}) {
  // 1) capas.fondo: trama notarial o rayos suaves
  const gFondo = crearGrupoPapel(capas.fondo, 360, 585);
  const esOscuro = estilo === 'oscuro' || estilo === 'espejo';
  const colTrama = esOscuro ? '#FFFFFF' : C_AVAL.tinta;
  const opTrama = esOscuro ? 0.06 : 0.055;
  const gGrid = svgEl('g', { opacity: opTrama }, gFondo);
  for (let gx = -420; gx <= 420; gx += 60) {
    svgEl('line', { x1: gx, y1: -640, x2: gx, y2: 640, stroke: colTrama, 'stroke-width': 1.5 }, gGrid);
  }
  for (let gy = -640; gy <= 640; gy += 60) {
    svgEl('line', { x1: -420, y1: gy, x2: 420, y2: gy, stroke: colTrama, 'stroke-width': 1.5 }, gGrid);
  }

  // 2) capas.medio: escenografía contextual
  const gMedio = crearGrupoPapel(capas.medio, 360, 585);
  if (estilo === 'oscuro') {
    svgEl('circle', { cx: 0, cy: 0, r: 290, fill: C_AVAL.amarillo, opacity: 0.09 }, gMedio);
    svgEl('circle', { cx: 0, cy: 0, r: 210, fill: C_AVAL.crema, opacity: 0.08 }, gMedio);
  } else if (estilo === 'banco' || estilo === 'alerta') {
    // Columnas bancarias estilizadas al fondo
    for (const cx of [-250, -195, 195, 250]) {
      svgEl('rect', { x: cx - 14, y: -190, width: 28, height: 390, rx: 6, fill: C_AVAL.tinta, opacity: 0.07 }, gMedio);
    }
    svgEl('rect', { x: -290, y: 195, width: 580, height: 22, rx: 8, fill: C_AVAL.tinta, opacity: 0.10 }, gMedio);
  } else if (estilo === 'espejo') {
    // 3 conos de reflector
    for (const cx of [-195, 0, 195]) {
      svgEl('polygon', { points: `${cx},-320 ${cx - 95},210 ${cx + 95},210`, fill: C_AVAL.amarillo, opacity: cx === 0 ? 0.16 : 0.07 }, gMedio);
    }
  } else if (estilo === 'mapa') {
    for (let r = 120; r <= 300; r += 60) {
      svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: C_AVAL.azul, 'stroke-width': 2, opacity: 0.12, 'stroke-dasharray': '10 10' }, gMedio);
    }
  } else if (estilo === 'solucion') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      svgEl('line', { x1: 0, y1: 0, x2: Math.cos(a) * 320, y2: Math.sin(a) * 320, stroke: C_AVAL.verde, 'stroke-width': 18, opacity: 0.07 }, gMedio);
    }
  } else {
    // Escritorio editorial
    svgEl('ellipse', { cx: 0, cy: 205, rx: 285, ry: 34, fill: C_AVAL.tinta, opacity: 0.08 }, gMedio);
  }

  // 3) capas.frente: partículas físicas deterministas (hash01)
  const gFrente = crearGrupoPapel(capas.frente, 360, 585);
  const particulas = [];
  for (let i = 0; i < 12; i++) {
    const x0 = -280 + hash01(semilla * 31 + i * 7) * 560;
    const y0 = -210 + hash01(semilla * 17 + i * 13) * 420;
    const vel = 24 + hash01(semilla * 11 + i * 5) * 36;
    const radio = 4 + hash01(semilla * 23 + i * 3) * 5;
    const el = i % 3 === 0
      ? svgEl('rect', { x: -radio, y: -radio, width: radio * 2, height: radio * 1.4, rx: 2, fill: i % 2 === 0 ? particulaColor : C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 1.5, opacity: 0.72 }, gFrente)
      : svgEl('circle', { cx: 0, cy: 0, r: radio, fill: particulaColor, opacity: 0.55 }, gFrente);
    particulas.push({ el, x0, y0, vel, fase: i * 0.7 });
  }

  return {
    animar(t) {
      const dx = (t * 14) % 60;
      const dy = (t * 10) % 60;
      gGrid.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`);
      if (estilo === 'solucion') {
        gMedio.setAttribute('transform', `translate(360, 585) rotate(${(t * 6).toFixed(2)})`);
      }
      for (const p of particulas) {
        const py = ((p.y0 + t * p.vel + 220) % 440) - 220;
        const px = p.x0 + Math.sin(t * 2.2 + p.fase) * 14;
        p.el.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${(t * 45 + p.fase * 30).toFixed(1)})`);
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 1. crearContratoYCadena
// ---------------------------------------------------------------------------
export function crearContratoYCadena(capas) {
  const g = crearGrupoPapel(capas.heroe, 360, 580);
  sombraRect(g, -185, -195, 370, 390, 18);
  svgEl('rect', { x: -185, y: -195, width: 370, height: 390, rx: 18, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, g);
  svgEl('rect', { x: -165, y: -172, width: 330, height: 48, rx: 10, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, g);
  const tTit = svgEl('text', { x: 0, y: -140, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 21 }, g);
  tTit.textContent = 'CONTRATO DE CRÉDITO';

  for (let i = 0; i < 4; i++) {
    const ly = -92 + i * 32;
    svgEl('rect', { x: -145, y: ly, width: i === 3 ? 190 : 290, height: 12, rx: 6, fill: i === 2 ? '#FCA5A5' : C_AVAL.grisClaro }, g);
  }

  // Fajo de billetes en esquina inferior derecha
  const gBilletes = svgEl('g', { transform: 'translate(130, 75)' }, g);
  svgEl('rect', { x: -48, y: -26, width: 96, height: 52, rx: 8, fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, gBilletes);
  svgEl('rect', { x: -16, y: -26, width: 32, height: 52, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 2.5 }, gBilletes);
  const tBill = svgEl('text', { x: 0, y: 7, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'JetBrains Mono, monospace', 'font-weight': '900', 'font-size': 20 }, gBilletes);
  tBill.textContent = '$';

  // Línea punteada y firma animable
  svgEl('line', { x1: -140, y1: 122, x2: 140, y2: 122, stroke: C_AVAL.tinta, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
  const tF = svgEl('text', { x: 0, y: 152, 'text-anchor': 'middle', fill: C_AVAL.gris, 'font-family': 'JetBrains Mono, monospace', 'font-weight': '800', 'font-size': 15 }, g);
  tF.textContent = 'FIRMA DEL AVAL';

  const firma = svgEl('path', {
    d: 'M -125 112 C -85 72, -55 124, -10 92 C 25 76, 55 116, 105 98',
    fill: 'none', stroke: C_AVAL.tinta, 'stroke-width': 6, 'stroke-linecap': 'round',
    'stroke-dasharray': 280, 'stroke-dashoffset': 280,
  }, g);

  // 6 eslabones de cadena roja que nacen de la firma
  const eslabones = [];
  for (let i = 0; i < 6; i++) {
    const ge = svgEl('g', { transform: `translate(${-110 + i * 44}, 178) scale(0)` }, g);
    svgEl('rect', { x: -24, y: -13, width: 48, height: 26, rx: 13, fill: 'none', stroke: C_AVAL.tinta, 'stroke-width': 11 }, ge);
    svgEl('rect', { x: -24, y: -13, width: 48, height: 26, rx: 13, fill: 'none', stroke: i % 2 === 0 ? C_AVAL.rojo : C_AVAL.amarillo, 'stroke-width': 5.5 }, ge);
    eslabones.push(ge);
  }

  // Bolígrafo estilográfico animado
  const gBoli = crearGrupoPapel(capas.frente, 260, 650);
  svgEl('path', { d: 'M -9 -95 L 15 -95 L 15 42 L 3 78 L -9 42 Z', fill: C_AVAL.azul, stroke: C_AVAL.tinta, 'stroke-width': 4, 'stroke-linejoin': 'round' }, gBoli);
  svgEl('rect', { x: -9, y: -95, width: 24, height: 24, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, gBoli);
  svgEl('polygon', { points: '-6,42 12,42 3,78', fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gBoli);

  // Sello
  const gSello = crearGrupoPapel(capas.frente, 360, 560);
  svgEl('rect', { x: -146, y: -38, width: 300, height: 82, rx: 12, fill: C_AVAL.tinta }, gSello);
  svgEl('rect', { x: -150, y: -42, width: 300, height: 82, rx: 12, fill: C_AVAL.crema, stroke: C_AVAL.rojo, 'stroke-width': 6 }, gSello);
  const tS = svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', fill: C_AVAL.rojo, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 30 }, gSello);
  tS.textContent = 'PAGAS TÚ #1';
  gSello.style.opacity = '0';

  return {
    grupo: g,
    trazarFirma(q) {
      const k = clamp01(q);
      firma.setAttribute('stroke-dashoffset', String(280 * (1 - k)));
      const bx = 235 + 230 * k;
      const by = 635 - Math.sin(k * Math.PI * 3) * 16;
      posicionarGrupo(gBoli, { x: bx, y: by, s: 1, r: 22, op: k > 0.96 ? 0 : 1 });
    },
    extenderCadena(q) {
      const k = clamp01(q);
      eslabones.forEach((ge, i) => {
        const ek = clamp01((k * 6) - i * 0.7);
        ge.setAttribute('transform', `translate(${-110 + i * 44}, 178) scale(${ek.toFixed(3)})`);
      });
    },
    tensar(t) {
      const vib = Math.sin(t * 36) * 2.5;
      posicionarGrupo(g, { x: 360, y: 580 + vib * 0.4, s: 1 + 0.015 * Math.sin(t * 6), r: vib * 0.25, op: 1 });
    },
    sellar(q, texto = 'PAGAS TÚ #1') {
      tS.textContent = texto;
      const k = clamp01(q);
      posicionarGrupo(gSello, { x: 360, y: 550, s: 1.45 - 0.45 * k, r: -8, op: k });
    },
  };
}

// ---------------------------------------------------------------------------
// 2. crearPersonajeAval (expresivo con brazos y gestos)
// ---------------------------------------------------------------------------
export function crearPersonajeAval(padre, { etiqueta = 'TÚ', color = C_AVAL.amarillo, escala = 1 } = {}) {
  const g = svgEl('g', {}, asegurarSVG(padre));
  const root = svgEl('g', { transform: `scale(${escala})` }, g);

  // Brazos articulados
  const braIzq = svgEl('path', { d: 'M -46 10 L -82 36', stroke: C_AVAL.tinta, 'stroke-width': 13, 'stroke-linecap': 'round' }, root);
  const braDer = svgEl('path', { d: 'M 46 10 L 82 36', stroke: C_AVAL.tinta, 'stroke-width': 13, 'stroke-linecap': 'round' }, root);

  // Torso y cabeza
  svgEl('path', { d: 'M -52 62 C -52 -4, 52 -4, 52 62 Z', fill: color, stroke: C_AVAL.tinta, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, root);
  svgEl('circle', { cx: 0, cy: -48, r: 34, fill: color, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, root);

  // Ojos y boca
  svgEl('circle', { cx: -11, cy: -52, r: 4.5, fill: C_AVAL.tinta }, root);
  svgEl('circle', { cx: 11, cy: -52, r: 4.5, fill: C_AVAL.tinta }, root);
  const boca = svgEl('path', { d: 'M -11 -35 Q 0 -26 11 -35', fill: 'none', stroke: C_AVAL.tinta, 'stroke-width': 4, 'stroke-linecap': 'round' }, root);

  // Foco superior opcional
  const foco = svgEl('circle', { cx: 0, cy: -20, r: 85, fill: C_AVAL.amarillo, opacity: 0 }, root);

  if (etiqueta) {
    svgEl('rect', { x: -58, y: 72, width: 116, height: 34, rx: 9, fill: C_AVAL.tinta }, root);
    const t = svgEl('text', { x: 0, y: 95, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 17 }, root);
    t.textContent = etiqueta;
  }

  return {
    grupo: g,
    gesto(tipo) {
      if (tipo === 'asustado' || tipo === 'atrapado') {
        boca.setAttribute('d', 'M -10 -30 Q 0 -42 10 -30');
        braIzq.setAttribute('d', 'M -46 10 L -78 -30');
        braDer.setAttribute('d', 'M 46 10 L 78 -30');
      } else if (tipo === 'firme') {
        boca.setAttribute('d', 'M -12 -34 L 12 -34');
        braIzq.setAttribute('d', 'M -46 10 L -76 28');
        braDer.setAttribute('d', 'M 46 10 L 86 -18');
      } else {
        boca.setAttribute('d', 'M -11 -35 Q 0 -25 11 -35');
        braIzq.setAttribute('d', 'M -46 10 L -76 38');
        braDer.setAttribute('d', 'M 46 10 L 76 38');
      }
    },
    moverBrazo(t) {
      const dy = Math.sin(t * 5) * 10;
      braDer.setAttribute('d', `M 46 10 L 82 ${(20 + dy).toFixed(1)}`);
    },
    iluminarFoco(q) {
      foco.setAttribute('opacity', String(0.28 * clamp01(q)));
    },
  };
}

// ---------------------------------------------------------------------------
// 3. crearTresCandadosFisicos
// ---------------------------------------------------------------------------
export function crearTresCandadosFisicos(capas) {
  const specs = [
    { x: 165, etiqueta: '1', sub: 'MONTO', col: C_AVAL.acero },
    { x: 360, etiqueta: '2', sub: 'ACCESO', col: C_AVAL.acero },
    { x: 555, etiqueta: '?', sub: 'OCULTO', col: C_AVAL.tinta },
  ];
  const items = specs.map((sp) => {
    const g = crearGrupoPapel(capas.heroe, sp.x, 585);
    const arco = svgEl('path', { d: 'M -36 -24 L -36 -60 A 36 36 0 0 1 36 -60 L 36 -24', fill: 'none', stroke: C_AVAL.tinta, 'stroke-width': 15, 'stroke-linecap': 'round' }, g);
    const arcoIn = svgEl('path', { d: 'M -36 -24 L -36 -60 A 36 36 0 0 1 36 -60 L 36 -24', fill: 'none', stroke: C_AVAL.grisClaro, 'stroke-width': 7.5, 'stroke-linecap': 'round' }, g);
    sombraRect(g, -58, -28, 116, 108, 18);
    const cuerpo = svgEl('rect', { x: -58, y: -28, width: 116, height: 108, rx: 18, fill: sp.col, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, g);
    const txt = svgEl('text', { x: 0, y: 40, 'text-anchor': 'middle', fill: sp.etiqueta === '?' ? C_AVAL.rojo : C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 46 }, g);
    txt.textContent = sp.etiqueta;
    const sub = svgEl('text', { x: 0, y: 112, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 18 }, g);
    sub.textContent = sp.sub;
    return { g, arco, arcoIn, cuerpo, txt, sub, x: sp.x };
  });

  return {
    items,
    caer(idx, q) {
      const it = items[idx];
      const k = clamp01(q);
      posicionarGrupo(it.g, { x: it.x, y: 420 + 165 * k, s: 0.75 + 0.25 * k, op: k });
    },
    vibrar3(t, intensidad = 1) {
      const it = items[2];
      const vib = Math.sin(t * 48) * 7 * intensidad;
      posicionarGrupo(it.g, { x: it.x + vib, y: 585, s: 1.18, r: vib * 0.5, op: 1 });
    },
    abrirCandado(idx, q) {
      const it = items[idx];
      const k = clamp01(q);
      const lift = 18 * k;
      const d = `M -36 -24 L -36 ${(-60 - lift).toFixed(1)} A 36 36 0 0 1 36 ${(-60 - lift).toFixed(1)} L 36 ${(-24 - lift * 1.4).toFixed(1)}`;
      it.arco.setAttribute('d', d);
      it.arcoIn.setAttribute('d', d);
      if (k > 0.3) it.cuerpo.setAttribute('fill', C_AVAL.verde);
    },
  };
}

// ---------------------------------------------------------------------------
// 4. crearEscenaMitoCasa (Auto + Casa del deudor tachados con X roja animada)
// ---------------------------------------------------------------------------
export function crearEscenaMitoCasa(capas) {
  const g = crearGrupoPapel(capas.heroe, 360, 585);
  // Casa crema
  const gCasa = svgEl('g', { transform: 'translate(-115, 0)' }, g);
  svgEl('polygon', { points: '-85,-10 0,-85 85,-10', fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, gCasa);
  svgEl('rect', { x: -68, y: -10, width: 136, height: 105, rx: 8, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gCasa);
  svgEl('rect', { x: -20, y: 35, width: 40, height: 60, rx: 4, fill: C_AVAL.dorado, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, gCasa);

  // Auto azul
  const gAuto = svgEl('g', { transform: 'translate(120, 25)' }, g);
  svgEl('path', { d: 'M -80 0 L -55 -48 L 45 -48 L 78 0 Z', fill: C_AVAL.azulClaro, stroke: C_AVAL.tinta, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, gAuto);
  svgEl('rect', { x: -96, y: 0, width: 192, height: 48, rx: 14, fill: C_AVAL.azul, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gAuto);
  svgEl('circle', { cx: -52, cy: 48, r: 22, fill: C_AVAL.tinta }, gAuto);
  svgEl('circle', { cx: 52, cy: 48, r: 22, fill: C_AVAL.tinta }, gAuto);
  svgEl('circle', { cx: -52, cy: 48, r: 9, fill: C_AVAL.grisClaro }, gAuto);
  svgEl('circle', { cx: 52, cy: 48, r: 9, fill: C_AVAL.grisClaro }, gAuto);

  // Brochazo X rojo en 2 trazos reales
  const gX = crearGrupoPapel(capas.frente, 360, 585);
  const tr1 = svgEl('line', { x1: -175, y1: -130, x2: 175, y2: 130, stroke: C_AVAL.rojo, 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-dasharray': 450, 'stroke-dashoffset': 450 }, gX);
  const tr2 = svgEl('line', { x1: 175, y1: -130, x2: -175, y2: 130, stroke: C_AVAL.rojo, 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-dasharray': 450, 'stroke-dashoffset': 450 }, gX);

  return {
    mostrar(q, rot = 0, dx = 0) {
      const k = clamp01(q);
      posicionarGrupo(g, { x: 360 + dx, y: 585, s: k, r: rot, op: k });
    },
    dibujarX(q) {
      const k = clamp01(q);
      const k1 = clamp01(k * 2);
      const k2 = clamp01((k - 0.45) * 2);
      tr1.setAttribute('stroke-dashoffset', String(450 * (1 - k1)));
      tr2.setAttribute('stroke-dashoffset', String(450 * (1 - k2)));
    },
  };
}

// ---------------------------------------------------------------------------
// 5. crearBalanzaLaton
// ---------------------------------------------------------------------------
export function crearBalanzaLaton(capas) {
  const g = crearGrupoPapel(capas.heroe, 360, 595);
  svgEl('polygon', { points: '-54,165 54,165 0,95', fill: C_AVAL.tinta }, g);
  svgEl('rect', { x: -10, y: -80, width: 20, height: 185, rx: 8, fill: C_AVAL.tinta }, g);

  const brazo = svgEl('g', { transform: 'translate(0, -72) rotate(0)' }, g);
  svgEl('rect', { x: -210, y: -10, width: 420, height: 20, rx: 10, fill: C_AVAL.dorado, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, brazo);
  svgEl('circle', { cx: 0, cy: 0, r: 16, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, brazo);

  // Plato izquierdo (Deudor vacío)
  svgEl('line', { x1: -180, y1: 8, x2: -180, y2: 92, stroke: C_AVAL.tinta, 'stroke-width': 4 }, brazo);
  svgEl('rect', { x: -245, y: 92, width: 130, height: 38, rx: 10, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4 }, brazo);
  const tIzq = svgEl('text', { x: -180, y: 117, 'text-anchor': 'middle', fill: C_AVAL.gris, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 16 }, brazo);
  tIzq.textContent = 'DEUDOR: $0';

  // Plato derecho (3 bloques físicos: SUELDO, CUENTA, CASA)
  svgEl('line', { x1: 180, y1: 8, x2: 180, y2: 92, stroke: C_AVAL.tinta, 'stroke-width': 4 }, brazo);
  svgEl('rect', { x: 115, y: 92, width: 130, height: 38, rx: 10, fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 4 }, brazo);
  const tDer = svgEl('text', { x: 180, y: 117, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 16 }, brazo);
  tDer.textContent = 'TUS BIENES';

  const fichas = ['SUELDO', 'CUENTA', 'CASA'].map((label, i) => {
    const gf = svgEl('g', { transform: `translate(180, ${60 - i * 38}) scale(0)` }, brazo);
    svgEl('rect', { x: -52, y: -16, width: 104, height: 32, rx: 8, fill: i === 2 ? C_AVAL.amarillo : C_AVAL.verdeOscuro, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gf);
    const tf = svgEl('text', { x: 0, y: 6, 'text-anchor': 'middle', fill: i === 2 ? C_AVAL.tinta : C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 15 }, gf);
    tf.textContent = label;
    return { gf, yObj: 60 - i * 36 };
  });

  return {
    mostrar(q) {
      const k = clamp01(q);
      posicionarGrupo(g, { x: 360, y: 595, s: k, op: k });
    },
    caerFicha(idx, q) {
      const f = fichas[idx];
      const k = clamp01(q);
      const y = -80 + (f.yObj + 80) * k;
      f.gf.setAttribute('transform', `translate(180, ${y.toFixed(1)}) scale(${k.toFixed(3)})`);
    },
    inclinar(angDeg) {
      brazo.setAttribute('transform', `translate(0, -72) rotate(${angDeg.toFixed(2)})`);
    },
  };
}

// ---------------------------------------------------------------------------
// 6. crearCalendarioYTelefono
// ---------------------------------------------------------------------------
export function crearCalendarioYTelefono(capas) {
  const gCal = crearGrupoPapel(capas.heroe, 230, 585);
  sombraRect(gCal, -125, -135, 250, 270, 18);
  svgEl('rect', { x: -125, y: -135, width: 250, height: 270, rx: 18, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gCal);
  svgEl('rect', { x: -125, y: -135, width: 250, height: 58, rx: 18, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gCal);
  const tM = svgEl('text', { x: 0, y: -96, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 24 }, gCal);
  tM.textContent = 'ATRASO';
  const tNum = svgEl('text', { x: 0, y: 42, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'JetBrains Mono, monospace', 'font-weight': '900', 'font-size': 82 }, gCal);
  tNum.textContent = '1M';

  // Teléfono rojo físico a la derecha
  const gTel = crearGrupoPapel(capas.frente, 505, 585);
  sombraRect(gTel, -85, -125, 170, 250, 24);
  svgEl('rect', { x: -85, y: -125, width: 170, height: 250, rx: 24, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gTel);
  svgEl('rect', { x: -66, y: -90, width: 132, height: 155, rx: 12, fill: C_AVAL.tinta }, gTel);
  const tInt = svgEl('text', { x: 0, y: -22, 'text-anchor': 'middle', fill: C_AVAL.amarillo, 'font-family': 'JetBrains Mono, monospace', 'font-weight': '900', 'font-size': 28 }, gTel);
  tInt.textContent = '+12%';
  const tCob = svgEl('text', { x: 0, y: 26, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 18 }, gTel);
  tCob.textContent = 'COBRANZA';

  return {
    arrancarHoja(t, dur) {
      const p = clamp01(t / Math.max(1, dur));
      tNum.textContent = p < 0.35 ? '1M' : (p < 0.68 ? '2M' : '3M');
      tInt.textContent = p < 0.35 ? '+12%' : (p < 0.68 ? '+29%' : '+48%');
      posicionarGrupo(gCal, { x: 230, y: 585 + Math.sin(t * 4) * 5, s: 1, r: -2 + Math.sin(t * 3) * 1.5, op: 1 });
    },
    sonarTelefono(t, activo) {
      const vib = activo ? Math.sin(t * 44) * 8 : Math.sin(t * 10) * 2;
      posicionarGrupo(gTel, { x: 505 + vib, y: 585, s: activo ? 1.08 : 1, r: vib * 0.7, op: 1 });
    },
  };
}

// ---------------------------------------------------------------------------
// 7. crearRejaEmbargoSueldo (Cheque + 5 barrotes metálicos rojos que caen)
// ---------------------------------------------------------------------------
export function crearRejaEmbargoSueldo(capas) {
  const gCheque = crearGrupoPapel(capas.heroe, 360, 585);
  sombraRect(gCheque, -220, -125, 440, 250, 18);
  svgEl('rect', { x: -220, y: -125, width: 440, height: 250, rx: 18, fill: C_AVAL.menta, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gCheque);
  svgEl('rect', { x: -200, y: -102, width: 400, height: 52, rx: 10, fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, gCheque);
  const t1 = svgEl('text', { x: 0, y: -68, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 24 }, gCheque);
  t1.textContent = 'TU SUELDO / CUENTA';
  const t2 = svgEl('text', { x: 0, y: 38, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'JetBrains Mono, monospace', 'font-weight': '900', 'font-size': 48 }, gCheque);
  t2.textContent = '$ $ $';

  // 5 barrotes metálicos rojos en capas.frente
  const gReja = crearGrupoPapel(capas.frente, 360, 585);
  for (let i = -2; i <= 2; i++) {
    svgEl('rect', { x: i * 82 - 12, y: -165, width: 24, height: 330, rx: 8, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gReja);
  }
  svgEl('rect', { x: -230, y: -165, width: 460, height: 26, rx: 8, fill: C_AVAL.tinta }, gReja);
  svgEl('rect', { x: -230, y: 140, width: 460, height: 26, rx: 8, fill: C_AVAL.tinta }, gReja);

  return {
    mostrar(q) {
      const k = clamp01(q);
      posicionarGrupo(gCheque, { x: 360, y: 585, s: k, op: k });
    },
    bajarBarrotes(q, vib = 0) {
      const k = clamp01(q);
      posicionarGrupo(gReja, { x: 360 + vib, y: 260 + 325 * k, s: 1, op: k > 0.02 ? 1 : 0 });
    },
  };
}

// ---------------------------------------------------------------------------
// 8. crearVelocimetroBuro (Medidor 480px + aguja + mancha de tinta roja)
// ---------------------------------------------------------------------------
export function crearVelocimetroBuro(capas) {
  const g = crearGrupoPapel(capas.heroe, 360, 585);
  sombraRect(g, -225, -165, 450, 330, 22);
  svgEl('rect', { x: -225, y: -165, width: 450, height: 330, rx: 22, fill: C_AVAL.blanco, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, g);
  svgEl('path', { d: 'M -150 45 A 150 150 0 0 1 -75 -85', fill: 'none', stroke: C_AVAL.rojo, 'stroke-width': 32 }, g);
  svgEl('path', { d: 'M -75 -85 A 150 150 0 0 1 75 -85', fill: 'none', stroke: C_AVAL.amarillo, 'stroke-width': 32 }, g);
  svgEl('path', { d: 'M 75 -85 A 150 150 0 0 1 150 45', fill: 'none', stroke: C_AVAL.verde, 'stroke-width': 32 }, g);

  const aguja = svgEl('g', { transform: 'translate(0, 45) rotate(62)' }, g);
  svgEl('polygon', { points: '-10,0 10,0 0,-128', fill: C_AVAL.tinta }, aguja);
  svgEl('circle', { cx: 0, cy: 0, r: 20, fill: C_AVAL.tinta }, aguja);
  svgEl('circle', { cx: 0, cy: 0, r: 8, fill: C_AVAL.amarillo }, aguja);

  const t = svgEl('text', { x: 0, y: 118, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 24 }, g);
  t.textContent = 'BURÓ DE CRÉDITO';

  // Mancha de tinta roja que salpica
  const gMancha = crearGrupoPapel(capas.frente, 265, 535);
  svgEl('path', { d: 'M -45 -25 C -20 -65, 35 -55, 55 -15 C 80 20, 45 65, 5 55 C -35 65, -75 20, -45 -25 Z', fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4, opacity: 0.9 }, gMancha);
  svgEl('circle', { cx: -65, cy: 48, r: 14, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gMancha);
  svgEl('circle', { cx: 70, cy: -42, r: 10, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gMancha);

  return {
    mostrar(q) {
      const k = clamp01(q);
      posicionarGrupo(g, { x: 360, y: 585, s: k, op: k });
    },
    moverAguja(angDeg) {
      aguja.setAttribute('transform', `translate(0, 45) rotate(${angDeg.toFixed(1)})`);
    },
    salpicarTinta(q) {
      const k = clamp01(q);
      posicionarGrupo(gMancha, { x: 265, y: 535, s: k * 1.15, op: k });
    },
  };
}

// ---------------------------------------------------------------------------
// 9. crearVentanillaRechazo (Ventanilla con casa/auto + cortina roja que baja)
// ---------------------------------------------------------------------------
export function crearVentanillaRechazo(capas) {
  const g = crearGrupoPapel(capas.heroe, 360, 585);
  sombraRect(g, -225, -165, 450, 330, 20);
  svgEl('rect', { x: -225, y: -165, width: 450, height: 330, rx: 20, fill: C_AVAL.blanco, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, g);
  svgEl('rect', { x: -225, y: -165, width: 450, height: 58, rx: 20, fill: C_AVAL.azul, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, g);
  const tb = svgEl('text', { x: 0, y: -127, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 22 }, g);
  tb.textContent = 'TU BANCO — VENTANILLA';

  // Casa y Auto detrás de la ventanilla
  svgEl('polygon', { points: '-140,10 -85,-42 -30,10', fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: -128, y: 10, width: 86, height: 62, fill: C_AVAL.menta, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: 25, y: 6, width: 135, height: 52, rx: 14, fill: C_AVAL.azulMapa, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, g);
  svgEl('circle', { cx: 56, cy: 62, r: 16, fill: C_AVAL.tinta }, g);
  svgEl('circle', { cx: 128, cy: 62, r: 16, fill: C_AVAL.tinta }, g);

  // Cortina metálica roja que baja
  const cortina = svgEl('g', { transform: 'translate(0, -105) scale(1, 0)' }, g);
  svgEl('rect', { x: -215, y: 0, width: 430, height: 260, rx: 12, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, cortina);
  for (let ly = 45; ly < 240; ly += 45) {
    svgEl('line', { x1: -205, y1: ly, x2: 205, y2: ly, stroke: C_AVAL.tinta, 'stroke-width': 3, opacity: 0.4 }, cortina);
  }
  const tR = svgEl('text', { x: 0, y: 145, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 38 }, cortina);
  tR.textContent = 'RECHAZADO';

  // Sirena superior
  const sirena = svgEl('circle', { cx: 185, cy: -136, r: 14, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 3 }, g);

  return {
    mostrar(q) {
      const k = clamp01(q);
      posicionarGrupo(g, { x: 360, y: 585, s: k, op: k });
    },
    bajarCortina(q) {
      const k = clamp01(q);
      cortina.setAttribute('transform', `translate(0, -105) scale(1, ${k.toFixed(3)})`);
    },
    girarAlarma(t, activa) {
      sirena.setAttribute('fill', activa && Math.sin(t * 18) > 0 ? C_AVAL.rojo : C_AVAL.amarillo);
    },
  };
}

// ---------------------------------------------------------------------------
// 10. crearTanqueCapacidad (Tubo 100% verde + yunque gris DEUDA AJENA que aplasta)
// ---------------------------------------------------------------------------
export function crearTanqueCapacidad(capas) {
  const g = crearGrupoPapel(capas.heroe, 360, 585);
  sombraRect(g, -225, -155, 450, 310, 20);
  svgEl('rect', { x: -225, y: -155, width: 450, height: 310, rx: 20, fill: C_AVAL.blanco, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, g);
  const tTit = svgEl('text', { x: 0, y: -108, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 22 }, g);
  tTit.textContent = 'TU CAPACIDAD DE CRÉDITO';

  // Marco del tanque
  svgEl('rect', { x: -190, y: -70, width: 380, height: 185, rx: 14, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4 }, g);
  const barraVerde = svgEl('rect', { x: -182, y: -62, width: 364, height: 169, rx: 10, fill: C_AVAL.verde }, g);

  // Yunque metálico gris pesado
  const gYunque = svgEl('g', { transform: 'translate(0, -240)' }, g);
  svgEl('rect', { x: -182, y: -58, width: 364, height: 118, rx: 12, fill: C_AVAL.acero, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gYunque);
  const tY = svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 26 }, gYunque);
  tY.textContent = 'DEUDA AJENA (-70%)';

  return {
    mostrar(q) {
      const k = clamp01(q);
      posicionarGrupo(g, { x: 360, y: 585, s: k, op: k });
    },
    caerYunque(q, vib = 0) {
      const k = clamp01(q);
      const yY = -200 + 198 * k;
      gYunque.setAttribute('transform', `translate(0, ${(yY + vib).toFixed(1)})`);
      const hV = 169 - 116 * k;
      barraVerde.setAttribute('y', String(107 - hV));
      barraVerde.setAttribute('height', String(Math.max(24, hV)));
    },
  };
}

// ---------------------------------------------------------------------------
// 11. crearEscenaPaisAval (4 escenas distintas: 'america', 'mx', 'us', 'latam')
// ---------------------------------------------------------------------------
export function crearEscenaPaisAval(capas, pais = 'america') {
  const g = crearGrupoPapel(capas.heroe, 360, 585);

  if (pais === 'america') {
    // 3 bloques geográficos conectados por soga roja animada
    const nodos = [
      { x: -165, y: -95, label: 'EE. UU.', col: C_AVAL.azul },
      { x: 0, y: 0, label: 'MÉXICO', col: C_AVAL.verde },
      { x: 165, y: 95, label: 'LATAM', col: C_AVAL.dorado },
    ];
    const soga = svgEl('path', { d: 'M -165 -95 L 0 0 L 165 95', fill: 'none', stroke: C_AVAL.rojo, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-dasharray': 480, 'stroke-dashoffset': 480 }, g);
    const pins = nodos.map((n) => {
      const gp = svgEl('g', { transform: `translate(${n.x}, ${n.y}) scale(0)` }, g);
      svgEl('rect', { x: -75, y: -40, width: 150, height: 80, rx: 16, fill: n.col, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gp);
      const t = svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 26 }, gp);
      t.textContent = n.label;
      return { gp, x: n.x, y: n.y };
    });
    return {
      animar(t, qGolpe) {
        pins.forEach((p, i) => {
          const pk = clamp01(t * 1.4 - i * 0.4);
          p.gp.setAttribute('transform', `translate(${p.x}, ${p.y}) scale(${pk.toFixed(3)})`);
        });
        soga.setAttribute('stroke-dashoffset', String(480 * (1 - clamp01(qGolpe))));
      },
    };
  }

  if (pais === 'mx') {
    // Cinta tricolor + Pagaré a la izq -> rayo eléctrico -> Carpeta BURÓ roja a la der
    svgEl('rect', { x: -230, y: -155, width: 153, height: 20, fill: '#16A34A', stroke: C_AVAL.tinta, 'stroke-width': 2.5 }, g);
    svgEl('rect', { x: -77, y: -155, width: 154, height: 20, fill: '#FFFFFF', stroke: C_AVAL.tinta, 'stroke-width': 2.5 }, g);
    svgEl('rect', { x: 77, y: -155, width: 153, height: 20, fill: '#DC2626', stroke: C_AVAL.tinta, 'stroke-width': 2.5 }, g);

    const gPag = svgEl('g', { transform: 'translate(-135, 20)' }, g);
    sombraRect(gPag, -85, -105, 170, 210, 14);
    svgEl('rect', { x: -85, y: -105, width: 170, height: 210, rx: 14, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gPag);
    const tp = svgEl('text', { x: 0, y: -55, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 22 }, gPag);
    tp.textContent = 'PAGARÉ';
    svgEl('path', { d: 'M -50 40 C -20 5, 10 55, 50 25', fill: 'none', stroke: C_AVAL.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, gPag);

    const rayo = svgEl('path', { d: 'M -45 20 L 0 -15 L -8 20 L 45 20', fill: 'none', stroke: C_AVAL.rojo, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, g);

    const gBuro = svgEl('g', { transform: 'translate(135, 20)' }, g);
    sombraRect(gBuro, -85, -105, 170, 210, 14);
    svgEl('rect', { x: -85, y: -105, width: 170, height: 210, rx: 14, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gBuro);
    const tb = svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 32 }, gBuro);
    tb.textContent = 'BURÓ';

    return {
      animar(t, qGolpe) {
        const k = clamp01(qGolpe);
        rayo.setAttribute('opacity', String(k));
        const vib = k > 0.5 ? Math.sin(t * 36) * 5 : 0;
        gBuro.setAttribute('transform', `translate(${(135 + vib).toFixed(1)}, 20) scale(${(1 + 0.06 * k).toFixed(3)})`);
      },
    };
  }

  if (pais === 'us') {
    // Hoja CO-SIGNER + Score cayendo + Mazo judicial golpeando
    svgEl('rect', { x: -225, y: -155, width: 450, height: 22, rx: 4, fill: C_AVAL.azul, stroke: C_AVAL.tinta, 'stroke-width': 2.5 }, g);
    const gScore = svgEl('g', { transform: 'translate(-95, 20)' }, g);
    sombraRect(gScore, -110, -105, 220, 210, 16);
    svgEl('rect', { x: -110, y: -105, width: 220, height: 210, rx: 16, fill: C_AVAL.blanco, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gScore);
    const ts = svgEl('text', { x: 0, y: -55, 'text-anchor': 'middle', fill: C_AVAL.azul, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 20 }, gScore);
    ts.textContent = 'CREDIT SCORE';
    const tNum = svgEl('text', { x: 0, y: 35, 'text-anchor': 'middle', fill: C_AVAL.rojo, 'font-family': 'JetBrains Mono, monospace', 'font-weight': '900', 'font-size': 56 }, gScore);
    tNum.textContent = '740';

    const gMazo = svgEl('g', { transform: 'translate(145, 20) rotate(-35)' }, g);
    svgEl('rect', { x: -10, y: -10, width: 20, height: 120, rx: 8, fill: C_AVAL.dorado, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gMazo);
    svgEl('rect', { x: -55, y: -45, width: 110, height: 48, rx: 10, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gMazo);

    return {
      animar(t, qGolpe) {
        const k = clamp01(qGolpe);
        const sc = Math.round(740 - 190 * k);
        tNum.textContent = String(sc);
        const ang = -35 + 45 * k + (k > 0.8 ? Math.sin(t * 28) * 5 : 0);
        gMazo.setAttribute('transform', `translate(145, 20) rotate(${ang.toFixed(1)})`);
      },
    };
  }

  // 'latam': Escudo metálico azul que se parte físicamente en 2 mitades
  const gIzq = svgEl('g', { transform: 'translate(0, 0)' }, g);
  svgEl('path', { d: 'M 0 -135 L -120 -95 L -105 45 L 0 135 Z', fill: C_AVAL.azul, stroke: C_AVAL.tinta, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, gIzq);
  const gDer = svgEl('g', { transform: 'translate(0, 0)' }, g);
  svgEl('path', { d: 'M 0 -135 L 120 -95 L 105 45 L 0 135 Z', fill: C_AVAL.azulClaro, stroke: C_AVAL.tinta, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, gDer);
  const tEsc = svgEl('text', { x: 0, y: 175, 'text-anchor': 'middle', fill: C_AVAL.rojo, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 22 }, g);
  tEsc.textContent = 'SIN BENEFICIO DE EXCUSIÓN';

  return {
    animar(t, qGolpe) {
      const k = clamp01(qGolpe);
      const sep = 62 * k;
      const rot = 18 * k + (k > 0.7 ? Math.sin(t * 16) * 2.5 : 0);
      gIzq.setAttribute('transform', `translate(${(-sep).toFixed(1)}, ${(12 * k).toFixed(1)}) rotate(${(-rot).toFixed(1)})`);
      gDer.setAttribute('transform', `translate(${sep.toFixed(1)}, ${(12 * k).toFixed(1)}) rotate(${rot.toFixed(1)})`);
    },
  };
}

// ---------------------------------------------------------------------------
// 12. crearEscudoFinalAval (B19 puertas, B20 blindaje, B21 diálogo, B22 cierre)
// ---------------------------------------------------------------------------
export function crearEscudoFinalAval(capas, modo = 'blindaje') {
  if (modo === 'blindaje') {
    const g = crearGrupoPapel(capas.heroe, 360, 585);
    sombraRect(g, -130, -145, 260, 290, 16);
    svgEl('rect', { x: -130, y: -145, width: 260, height: 290, rx: 16, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4 }, g);
    const tc = svgEl('text', { x: 0, y: -95, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 20 }, g);
    tc.textContent = 'CONTRATO';

    const esc1 = crearGrupoPapel(capas.frente, 240, 440);
    svgEl('path', { d: 'M 0 -75 L 70 -45 L 55 45 L 0 90 L -55 45 L -70 -45 Z', fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, esc1);
    const te1 = svgEl('text', { x: 0, y: 12, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 16 }, esc1);
    te1.textContent = 'SEGURO';

    const esc2 = crearGrupoPapel(capas.frente, 480, 440);
    svgEl('path', { d: 'M 0 -75 L 70 -45 L 55 45 L 0 90 L -55 45 L -70 -45 Z', fill: C_AVAL.dorado, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, esc2);
    const te2 = svgEl('text', { x: 0, y: 12, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 16 }, esc2);
    te2.textContent = 'COPIA';

    return {
      bajarEscudos(q, t) {
        const k = clamp01(q);
        const y = 390 + 195 * k;
        const pulso = k > 0.9 ? 1 + 0.04 * Math.sin(t * 10) : 1;
        posicionarGrupo(esc1, { x: 255 + 45 * k, y, s: pulso, op: k });
        posicionarGrupo(esc2, { x: 465 - 45 * k, y, s: pulso, op: k });
      },
    };
  }

  // Checklist guardable de 3 mini-candados verdes (B22)
  const g = crearGrupoPapel(capas.heroe, 360, 560);
  sombraRect(g, -255, -170, 510, 340, 20);
  svgEl('rect', { x: -255, y: -170, width: 510, height: 340, rx: 20, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, g);
  svgEl('rect', { x: -235, y: -150, width: 470, height: 52, rx: 12, fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, g);
  const tt = svgEl('text', { x: 0, y: -116, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 21 }, g);
  tt.textContent = 'GUARDA ESTOS 3 CANDADOS';

  const filas = ['1. MONTO QUE PUEDAS PAGAR', '2. ACCESO A CADA PAGO', '3. LIBERACIÓN O GARANTÍA'].map((txt, i) => {
    const gf = svgEl('g', { transform: `translate(0, ${-55 + i * 76})` }, g);
    svgEl('rect', { x: -225, y: -26, width: 450, height: 58, rx: 12, fill: C_AVAL.blanco, stroke: C_AVAL.tinta, 'stroke-width': 3.5 }, gf);
    svgEl('circle', { cx: -188, cy: 3, r: 16, fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gf);
    svgEl('path', { d: 'M -196 3 L -190 10 L -179 -4', fill: 'none', stroke: C_AVAL.blanco, 'stroke-width': 4, 'stroke-linecap': 'round' }, gf);
    const tl = svgEl('text', { x: -156, y: 10, 'text-anchor': 'start', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 18 }, gf);
    tl.textContent = txt;
    return gf;
  });

  return {
    grupo: g,
    mostrarChecklist(q) {
      const k = clamp01(q);
      posicionarGrupo(g, { x: 360, y: 555, s: 0.92 + 0.08 * k, op: k });
      filas.forEach((gf, i) => {
        const fk = clamp01(k * 3 - i * 0.6);
        gf.style.opacity = String(fk);
      });
    },
  };
}
