// Motor Editorial Stupy Doo v5 — Alta Artesanía Visual y Física Real (`portero_penal_quieto`)
// Fiel al nivel de acabado del referente `8UvHbB7Eyeg.mp4`:
// - Portería arquitectónica ancho completo (676 px) con morph 2.5D exacto frontal <-> cenital
// - Cápsula 3D táctil con iluminación de estudio, ribete sutil y sombra de contacto real
// - Balón 3D ilustrado con pentágonos, sombra y estelas de rebote parabólico real
// - Abanico progresivo de 22 cápsulas cobalto que nace penal a penal hasta 94%
// - Contador tabular limpio (dígitos en cobalto + % en blanco puro, cero solape de dígitos)
// - Texto cinético en arco por letra + máquina de escribir limpia con cursor bermellón
// - Iris expansivo desde el balón hacia papel editorial crema #F2EEE6
import { C_PENAL, svgEl, asegurarSVG, montarGrupo } from './estadio.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// ---------------------------------------------------------------------------
// 0. Gradientes de estudio de alta fidelidad (IDs únicos por beat)
// ---------------------------------------------------------------------------
export function asegurarDefsStudio(svg, prefijo = 'st1') {
  let defs = svg.querySelector(':scope > defs');
  if (!defs) defs = svgEl('defs', {}, svg);
  if (defs.querySelector(`#${prefijo}_roja`)) return prefijo;

  // Cápsula 3D bermellón con volumen de estudio (reflejo cálido + sombra profunda en bordes)
  const gRoja = svgEl('linearGradient', { id: `${prefijo}_roja`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#5C1108' }, gRoja);
  svgEl('stop', { offset: '18%', 'stop-color': '#D92E1A' }, gRoja);
  svgEl('stop', { offset: '38%', 'stop-color': '#FF5E45' }, gRoja);
  svgEl('stop', { offset: '56%', 'stop-color': '#EE3B24' }, gRoja);
  svgEl('stop', { offset: '84%', 'stop-color': '#B52010' }, gRoja);
  svgEl('stop', { offset: '100%', 'stop-color': '#4E0C06' }, gRoja);

  // Cápsula 3D cobalto eléctrico translúcida
  const gAzul = svgEl('linearGradient', { id: `${prefijo}_azul`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#121E99', 'stop-opacity': '0.78' }, gAzul);
  svgEl('stop', { offset: '40%', 'stop-color': '#4A60FF', 'stop-opacity': '0.94' }, gAzul);
  svgEl('stop', { offset: '70%', 'stop-color': '#2B3FFF', 'stop-opacity': '0.88' }, gAzul);
  svgEl('stop', { offset: '100%', 'stop-color': '#0E1778', 'stop-opacity': '0.74' }, gAzul);

  // Balón 3D sombreado radial
  const gBola = svgEl('radialGradient', { id: `${prefijo}_bola`, cx: '35%', cy: '32%', r: '68%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#FFFFFF' }, gBola);
  svgEl('stop', { offset: '65%', 'stop-color': '#DCDAD3' }, gBola);
  svgEl('stop', { offset: '100%', 'stop-color': '#8A8985' }, gBola);

  // Halo cobalto suave para el abanico al llenarse
  const gGlowAzul = svgEl('radialGradient', { id: `${prefijo}_glow_azul`, cx: '50%', cy: '50%', r: '50%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#4458FF', 'stop-opacity': '0.62' }, gGlowAzul);
  svgEl('stop', { offset: '60%', 'stop-color': '#2B3DFF', 'stop-opacity': '0.2' }, gGlowAzul);
  svgEl('stop', { offset: '100%', 'stop-color': '#2B3DFF', 'stop-opacity': '0' }, gGlowAzul);

  // Sombra ambiental en el césped bajo el portero
  const gSombra = svgEl('radialGradient', { id: `${prefijo}_sombra`, cx: '50%', cy: '50%', r: '50%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#000000', 'stop-opacity': '0.85' }, gSombra);
  svgEl('stop', { offset: '100%', 'stop-color': '#000000', 'stop-opacity': '0' }, gSombra);

  return prefijo;
}

// ---------------------------------------------------------------------------
// 1. Portería Arquitectónica Edge-to-Edge (676 px) con Morph 2.5D Exacto
//    m = 0 -> Frontal (y: 495..710, postes ±338)
//    m = 1 -> Cenital superior (y: 255..325, fondo ±338, boca ±296)
// ---------------------------------------------------------------------------
export function armarPorteriaStudio(padre, { prefijo = 'st1' } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStudio(svg, prefijo);
  const g = montarGrupo(padre, 360, 0);

  // Líneas de horizonte/cancha ultra finas (edge-to-edge 720px)
  const lineaGol = svgEl('line', { x1: -360, y1: 710, x2: 360, y2: 710, stroke: '#FFFFFF', 'stroke-width': 1.4, opacity: 0.38 }, g);
  const lineaArea = svgEl('line', { x1: -360, y1: 785, x2: 360, y2: 785, stroke: '#FFFFFF', 'stroke-width': 1, opacity: 0.2 }, g);

  // Red arquitectónica fina (28 cols x 8 filas + paredes laterales en perspectiva)
  const gRed = svgEl('g', { opacity: 0.24 }, g);
  const vLines = [];
  for (let i = 0; i <= 28; i += 1) {
    vLines.push(svgEl('line', { stroke: '#FFFFFF', 'stroke-width': 0.9 }, gRed));
  }
  const hLines = [];
  for (let j = 0; j <= 8; j += 1) {
    hLines.push(svgEl('line', { stroke: '#FFFFFF', 'stroke-width': 0.9 }, gRed));
  }
  const latIzq = [];
  const latDer = [];
  for (let j = 0; j <= 6; j += 1) {
    latIzq.push(svgEl('line', { stroke: '#FFFFFF', 'stroke-width': 0.9 }, gRed));
    latDer.push(svgEl('line', { stroke: '#FFFFFF', 'stroke-width': 0.9 }, gRed));
  }

  // Capa interna (detrás de la cápsula principal y los postes) para abanico cobalto y calor
  const gFondoArco = svgEl('g', {}, g);

  // Postes frontales razor-sharp: laterales + barra superior (frontal) + barra frontal (cenital) sin saltos
  const postesLat = svgEl('path', { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 7.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'square' }, g);
  const barraSup = svgEl('line', { stroke: '#FFFFFF', 'stroke-width': 7.5, 'stroke-linecap': 'square' }, g);
  const barraInf = svgEl('line', { stroke: '#FFFFFF', 'stroke-width': 7.5, 'stroke-linecap': 'square', opacity: 0 }, g);

  // Sombra de contacto + Cápsula 3D bermellón/cobalto SIEMPRE visible en primer plano
  const sombraCap = svgEl('ellipse', { cx: 0, cy: 712, rx: 36, ry: 7, fill: `url(#${prefijo}_sombra)` }, g);
  const capRoja = svgEl('rect', { x: -25, y: 556, width: 50, height: 154, rx: 25, fill: `url(#${prefijo}_roja)` }, g);
  const capAzul = svgEl('rect', { x: -25, y: 556, width: 50, height: 154, rx: 25, fill: `url(#${prefijo}_azul)`, opacity: 0 }, g);
  const capBrillo = svgEl('rect', { x: -9, y: 568, width: 5, height: 130, rx: 2.5, fill: '#FFFFFF', opacity: 0.28 }, g);

  // Capa frontal (para balón delante del portero)
  const gFrenteArco = svgEl('g', {}, g);

  return {
    g,
    gFondoArco,
    gFrenteArco,
    actualizar(pMorph, { xCap = 0, azulMix = 0, estirarW = 0, shakeX = 0, squash = 0 } = {}) {
      const m = Math.max(0, Math.min(1, pMorph));
      // Proyección 2.5D sin inversión ni cruce de vértices:
      // m = 0 (frontal): borde superior = 495, línea de gol = 710, postes ±338
      // m = 1 (cenital): borde trasero = 286 (±338), línea frontal = 358 (±296) -> portero limpio debajo en y = 382!
      const topXL = lerp(-338, -338, m);
      const topXR = lerp(338, 338, m);
      const topY = lerp(495, 286, m);

      const botXL = lerp(-338, -296, m);
      const botXR = lerp(338, 296, m);
      const botY = lerp(710, 358, m);

      const inXL = lerp(-302, -334, m);
      const inXR = lerp(302, 334, m);
      const inYT = lerp(512, 286, m);
      const inYB = lerp(700, 358, m);

      lineaGol.setAttribute('y1', botY.toFixed(1));
      lineaGol.setAttribute('y2', botY.toFixed(1));
      lineaArea.setAttribute('y1', lerp(785, 580, m).toFixed(1));
      lineaArea.setAttribute('y2', lerp(785, 580, m).toFixed(1));

      gRed.setAttribute('transform', `translate(${shakeX.toFixed(1)}, 0)`);
      vLines.forEach((ln, i) => {
        const f = i / 28;
        ln.setAttribute('x1', lerp(inXL, inXR, f).toFixed(1));
        ln.setAttribute('y1', inYT.toFixed(1));
        ln.setAttribute('x2', lerp(lerp(inXL, botXL, m), lerp(inXR, botXR, m), f).toFixed(1));
        ln.setAttribute('y2', inYB.toFixed(1));
      });
      hLines.forEach((ln, j) => {
        const f = j / 8;
        const y = lerp(inYT, inYB, f);
        ln.setAttribute('x1', lerp(inXL, lerp(inXL, botXL, m), f).toFixed(1));
        ln.setAttribute('y1', y.toFixed(1));
        ln.setAttribute('x2', lerp(inXR, lerp(inXR, botXR, m), f).toFixed(1));
        ln.setAttribute('y2', y.toFixed(1));
      });
      latIzq.forEach((ln, j) => {
        const f = j / 6;
        ln.setAttribute('x1', lerp(topXL, botXL, f).toFixed(1));
        ln.setAttribute('y1', lerp(topY, botY, f).toFixed(1));
        ln.setAttribute('x2', lerp(inXL, botXL, m).toFixed(1));
        ln.setAttribute('y2', lerp(inYT, inYB, f).toFixed(1));
        ln.setAttribute('opacity', (1 - m * 0.85).toFixed(2));
      });
      latDer.forEach((ln, j) => {
        const f = j / 6;
        ln.setAttribute('x1', lerp(topXR, botXR, f).toFixed(1));
        ln.setAttribute('y1', lerp(topY, botY, f).toFixed(1));
        ln.setAttribute('x2', lerp(inXR, botXR, m).toFixed(1));
        ln.setAttribute('y2', lerp(inYT, inYB, f).toFixed(1));
        ln.setAttribute('opacity', (1 - m * 0.85).toFixed(2));
      });

      // Postes laterales continuos + transición suave de travesaño superior -> línea frontal cenital (cero saltos!)
      postesLat.setAttribute('d', `M ${botXL.toFixed(1)} ${botY.toFixed(1)} L ${topXL.toFixed(1)} ${topY.toFixed(1)} M ${topXR.toFixed(1)} ${topY.toFixed(1)} L ${botXR.toFixed(1)} ${botY.toFixed(1)}`);
      barraSup.setAttribute('x1', topXL.toFixed(1));
      barraSup.setAttribute('y1', topY.toFixed(1));
      barraSup.setAttribute('x2', topXR.toFixed(1));
      barraSup.setAttribute('y2', topY.toFixed(1));
      barraSup.setAttribute('opacity', Math.max(0.28, 1 - m * 0.72).toFixed(2));
      barraInf.setAttribute('x1', botXL.toFixed(1));
      barraInf.setAttribute('y1', botY.toFixed(1));
      barraInf.setAttribute('x2', botXR.toFixed(1));
      barraInf.setAttribute('y2', botY.toFixed(1));
      barraInf.setAttribute('opacity', Math.max(0, (m - 0.25) / 0.75).toFixed(2));

      // Cápsula 3D morph: frontal (50x154 en y=633) -> cenital GRANDE y CLARA (78+estirar x 26 en y=384, libre debajo de la línea de gol!)
      const cw = lerp(50 * (1 + squash * 0.12), 78 + estirarW, m);
      const ch = lerp(154 * (1 - squash * 0.06), 26, m);
      const cy = lerp(633 + squash * 4, 384, m);
      const cx = xCap;
      const rx = Math.min(cw, ch) / 2;

      for (const el of [capRoja, capAzul]) {
        el.setAttribute('x', (cx - cw / 2).toFixed(1));
        el.setAttribute('y', (cy - ch / 2).toFixed(1));
        el.setAttribute('width', cw.toFixed(1));
        el.setAttribute('height', ch.toFixed(1));
        el.setAttribute('rx', rx.toFixed(1));
      }
      capRoja.setAttribute('opacity', (1 - azulMix).toFixed(2));
      capAzul.setAttribute('opacity', azulMix.toFixed(2));
      sombraCap.setAttribute('cx', cx.toFixed(1));
      sombraCap.setAttribute('cy', (cy + ch / 2 + 3).toFixed(1));
      sombraCap.setAttribute('rx', (cw * 0.68).toFixed(1));
      sombraCap.setAttribute('opacity', (0.75 - m * 0.25).toFixed(2));

      // Reflejo especular (vertical en frontal, horizontal superior en cenital para volumen 3D nítido!)
      capBrillo.setAttribute('x', (cx - lerp(cw * 0.16, cw * 0.32, m)).toFixed(1));
      capBrillo.setAttribute('y', (cy - lerp(ch * 0.4, ch * 0.22, m)).toFixed(1));
      capBrillo.setAttribute('width', lerp(cw * 0.12, cw * 0.64, m).toFixed(1));
      capBrillo.setAttribute('height', lerp(ch * 0.8, 5, m).toFixed(1));
      capBrillo.setAttribute('opacity', '0.32');
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Balón 3D Ilustrado con Estela de Movimiento Real (para tiro + rebote parabólico)
// ---------------------------------------------------------------------------
function dibujarBolaMini(padre, r, prefijo, op = 1) {
  const g = svgEl('g', { opacity: op }, padre);
  svgEl('circle', { cx: 0, cy: 0, r, fill: `url(#${prefijo}_bola)` }, g);
  // Pentágono central + parches sutiles
  const p = [];
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    p.push(`${(Math.cos(a) * r * 0.42).toFixed(1)},${(Math.sin(a) * r * 0.42).toFixed(1)}`);
  }
  svgEl('polygon', { points: p.join(' '), fill: '#1B1B22', opacity: 0.85 }, g);
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    svgEl('line', {
      x1: (Math.cos(a) * r * 0.42).toFixed(1), y1: (Math.sin(a) * r * 0.42).toFixed(1),
      x2: (Math.cos(a) * r * 0.94).toFixed(1), y2: (Math.sin(a) * r * 0.94).toFixed(1),
      stroke: '#1B1B22', 'stroke-width': Math.max(1, r * 0.1), opacity: 0.7,
    }, g);
  }
  return g;
}

export function armarBalonFisicaStudio(padre, { prefijo = 'st1', numFantasmas = 7 } = {}) {
  const g = svgEl('g', {}, padre);
  const fantasmas = [];
  for (let i = numFantasmas; i >= 1; i -= 1) {
    const f = svgEl('circle', { cx: 0, cy: 0, r: 16, fill: '#FFFFFF', opacity: 0 }, g);
    fantasmas.push(f);
  }
  const bola = dibujarBolaMini(g, 18, prefijo, 1);

  // Calcula posición exacta (x, y, s, rot) del balón en cualquier instante t:
  // ARRANQUE EXPLOSIVO (sin espera):
  // - Disparo 1: ya en vuelo desde t=0.00 -> impacto en portero a los 0.32 s -> 2 botes rápidos (0.32..1.28 s)
  // - Disparo 2: 1.48..1.80 s desde la derecha -> segundo impacto en portero -> rebote derecho (1.80..2.75 s)
  function evalPos(tt) {
    if (tt <= 0.32) {
      const u = Math.max(0, tt / 0.32);
      const ue = 1 - Math.pow(1 - u, 1.8);
      const x = lerp(-165, -4, ue);
      const y = lerp(920, 626, ue) - Math.sin(ue * Math.PI) * 26;
      const s = lerp(2.25, 0.98, ue);
      return { x, y, s, rot: ue * 520, op: 1 };
    }
    if (tt <= 0.88) {
      const u = (tt - 0.32) / 0.56;
      const x = lerp(-4, -182, u);
      const y = lerp(626, 704, u * u) - Math.sin(u * Math.PI) * 72;
      return { x, y, s: 0.94, rot: 520 - u * 360, op: 1 };
    }
    if (tt <= 1.32) {
      const u = (tt - 0.88) / 0.44;
      const x = lerp(-182, -282, u);
      const y = 704 - Math.sin(u * Math.PI) * 32;
      return { x, y, s: 0.88, rot: 160 - u * 240, op: 1 - Math.max(0, (u - 0.45) / 0.55) };
    }
    if (tt < 1.48) {
      return { x: 165, y: 920, s: 2.1, rot: 0, op: 0 };
    }
    if (tt <= 1.80) {
      const u = (tt - 1.48) / 0.32;
      const ue = 1 - Math.pow(1 - u, 1.8);
      const x = lerp(165, 4, ue);
      const y = lerp(920, 626, ue) - Math.sin(ue * Math.PI) * 26;
      const s = lerp(2.15, 0.98, ue);
      return { x, y, s, rot: -ue * 520, op: 1 };
    }
    if (tt <= 2.34) {
      const u = (tt - 1.80) / 0.54;
      const x = lerp(4, 188, u);
      const y = lerp(626, 704, u * u) - Math.sin(u * Math.PI) * 68;
      return { x, y, s: 0.94, rot: -520 + u * 360, op: 1 };
    }
    if (tt <= 2.78) {
      const u = (tt - 2.34) / 0.44;
      const x = lerp(188, 286, u);
      const y = 704 - Math.sin(u * Math.PI) * 28;
      return { x, y, s: 0.88, rot: -160 + u * 220, op: 1 - Math.max(0, (u - 0.45) / 0.55) };
    }
    return { x: 286, y: 704, s: 0.85, rot: 60, op: 0 };
  }

  return {
    g,
    actualizar(t) {
      const cur = evalPos(t);
      bola.setAttribute('transform', `translate(${cur.x.toFixed(1)}, ${cur.y.toFixed(1)}) rotate(${cur.rot.toFixed(1)}) scale(${cur.s.toFixed(3)})`);
      bola.setAttribute('opacity', cur.op.toFixed(2));
      fantasmas.forEach((f, idx) => {
        const dt = (fantasmas.length - idx) * 0.028;
        const tFant = Math.max(0, t - dt);
        // Evita estela fantasma cruzando entre el disparo 1 y el disparo 2
        const cruza = t >= 1.48 && tFant < 1.48;
        const p = evalPos(tFant);
        const opF = cruza ? 0 : cur.op * (0.08 + (idx / fantasmas.length) * 0.28);
        f.setAttribute('cx', p.x.toFixed(1));
        f.setAttribute('cy', p.y.toFixed(1));
        f.setAttribute('r', (17 * p.s).toFixed(1));
        f.setAttribute('opacity', opF.toFixed(2));
      });
    },
  };
}

// ---------------------------------------------------------------------------
// 2b. Cancha Cenital Arquitectónica compartida (continuidad 100% invisible beats 3 -> 4 -> 5)
//     Área chica, semicírculo penal, cota de ancho de arco (7,32 m) y regla lateral 11 m
// ---------------------------------------------------------------------------
export function armarCanchaCenitalStudio(padre) {
  const g = svgEl('g', {}, padre);

  // Área chica arquitectónica (fiel a proporciones del campo vista cenital)
  svgEl('rect', {
    x: -268, y: 358, width: 536, height: 224,
    fill: 'none', stroke: '#FFFFFF', 'stroke-width': 1.2, opacity: 0.16,
  }, g);
  // Semicírculo del área penal abajo del punto penal (y=810)
  svgEl('path', {
    d: 'M -135 810 A 135 135 0 0 0 135 810',
    fill: 'none', stroke: '#FFFFFF', 'stroke-width': 1.2, 'stroke-dasharray': '5 5', opacity: 0.14,
  }, g);

  // Cota superior del ancho real de la portería: 7,32 m
  svgEl('line', { x1: -296, y1: 268, x2: 296, y2: 268, stroke: '#FFFFFF', 'stroke-width': 1.2, opacity: 0.34 }, g);
  svgEl('line', { x1: -296, y1: 261, x2: -296, y2: 275, stroke: '#FFFFFF', 'stroke-width': 1.4, opacity: 0.44 }, g);
  svgEl('line', { x1: 296, y1: 261, x2: 296, y2: 275, stroke: '#FFFFFF', 'stroke-width': 1.4, opacity: 0.44 }, g);
  svgEl('rect', { x: -46, y: 255, width: 92, height: 22, rx: 4, fill: C_PENAL.obsidiana }, g);
  const tAncho = svgEl('text', {
    x: 0, y: 271, 'text-anchor': 'middle',
    'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 15,
    fill: '#C8CAD6', opacity: 0.85,
  }, g);
  tAncho.textContent = '7,32 m';

  // Escala lateral derecha de distancia real (0 m en punto penal -> 11 m en línea de gol)
  svgEl('line', { x1: 304, y1: 358, x2: 304, y2: 810, stroke: '#FFFFFF', 'stroke-width': 1.1, 'stroke-dasharray': '3 5', opacity: 0.24 }, g);
  for (const [f, etiq] of [[0, '0 m'], [0.5, '5,5 m'], [1, '11 m']]) {
    const yy = lerp(810, 358, f);
    svgEl('line', { x1: 298, y1: yy.toFixed(1), x2: 310, y2: yy.toFixed(1), stroke: '#FFFFFF', 'stroke-width': 1.3, opacity: 0.4 }, g);
    const tx = svgEl('text', {
      x: 293, y: (yy + 4).toFixed(1), 'text-anchor': 'end',
      'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 13,
      fill: '#9A9CAB', opacity: 0.72,
    }, g);
    tx.textContent = etiq;
  }

  return g;
}

// ---------------------------------------------------------------------------
// 2c. Balón 3D Cenital Didáctico (balón grande r=22 girando + estela + fantasmas + golpeo)
// ---------------------------------------------------------------------------
export function armarBalonCenitalStudio(padre, { prefijo = 'st4', xIni = 0, yIni = 810, xFin = 215, yFin = 330 } = {}) {
  const g = svgEl('g', {}, padre);

  // Punto penal luminoso + doble anillo táctico antes del golpeo
  svgEl('circle', { cx: xIni, cy: yIni, r: 5, fill: '#FFFFFF', opacity: 0.85 }, g);
  const puntoRing = svgEl('circle', { cx: xIni, cy: yIni, r: 32, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2.2, 'stroke-dasharray': '7 5', opacity: 0.78 }, g);
  const puntoHalo = svgEl('circle', { cx: xIni, cy: yIni, r: 44, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 1.2, opacity: 0.25 }, g);
  const ondaGolpeo = svgEl('circle', { cx: xIni, cy: yIni, r: 18, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4, opacity: 0 }, g);

  // Líneas cinéticas de velocidad siguiendo al balón
  const lineaTray = svgEl('line', { x1: xIni, y1: yIni, x2: xIni, y2: yIni, stroke: C_PENAL.lima, 'stroke-width': 3.2, 'stroke-dasharray': '8 6', opacity: 0.75 }, g);
  const estelaA = svgEl('line', { x1: xIni, y1: yIni, x2: xIni, y2: yIni, stroke: '#FFFFFF', 'stroke-width': 2.2, opacity: 0 }, g);
  const estelaB = svgEl('line', { x1: xIni, y1: yIni, x2: xIni, y2: yIni, stroke: C_PENAL.lima, 'stroke-width': 2.2, opacity: 0 }, g);

  // 3 fantasmas estroboscópicos intermedios (0,10 s / 0,20 s / 0,30 s) — el 0,38 s lo muestra el balón real sin solapes!
  const hitos = [0.26, 0.52, 0.78].map((f) => {
    const px = lerp(xIni, xFin, f);
    const py = lerp(yIni, yFin, f);
    const gh = dibujarBolaMini(g, 12 + f * 3, prefijo, 0);
    gh.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
    const tag = svgEl('text', {
      x: (px - 22).toFixed(1), y: (py + 5).toFixed(1), 'text-anchor': 'end',
      'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16,
      fill: '#D8DAE6', opacity: 0,
    }, g);
    tag.textContent = `${(f * 0.38).toFixed(2).replace('.', ',')} s`;
    return { gh, tag, f };
  });

  // Balón 3D principal (r=22 con pentágonos reales, sombra de altura y halo de lectura)
  const sombraVuelo = svgEl('ellipse', { cx: xIni + 7, cy: yIni + 12, rx: 20, ry: 9, fill: '#000000', opacity: 0.6 }, g);
  const haloBola = svgEl('circle', { cx: xIni, cy: yIni, r: 26, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2, opacity: 0.45 }, g);
  const bolaMain = dibujarBolaMini(g, 22, prefijo, 1);
  bolaMain.setAttribute('transform', `translate(${xIni}, ${yIni})`);

  // Pastilla oscura + etiqueta dinámica de distancia/GOL (cambia de lado automáticamente para NUNCA recortarse!)
  const gTag = svgEl('g', { opacity: 0 }, g);
  const tagBg = svgEl('rect', { x: 0, y: -15, width: 108, height: 28, rx: 6, fill: C_PENAL.obsidiana, stroke: C_PENAL.lima, 'stroke-width': 1.5, opacity: 0.92 }, gTag);
  const tagVuelo = svgEl('text', {
    x: 54, y: 5, 'text-anchor': 'middle',
    'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16,
    fill: C_PENAL.lima,
  }, gTag);

  return {
    g,
    actualizar(pVuelo, t, { mostrarTag = true, colorTag = C_PENAL.lima, esRebobinado = false, rotBase = 0 } = {}) {
      const p = Math.max(0, Math.min(1, pVuelo));
      const bx = lerp(xIni, xFin, p);
      const by = lerp(yIni, yFin, p);
      // En reposo (p=0) respira suavemente y rota lento para verse vivo y tangible; en vuelo gira rápido
      const pulsoReposo = p < 0.02 ? 1 + Math.sin(t * 5.2) * 0.055 : 1;
      const escala = (1.08 - p * 0.13) * pulsoReposo;
      const rot = rotBase + p * 820 + (p < 0.02 ? t * 28 : 0);

      // Pulso táctico en el punto penal antes del disparo
      puntoRing.setAttribute('r', (30 + Math.sin(t * 5.5) * 4.5).toFixed(1));
      puntoRing.setAttribute('transform', `rotate(${(t * 24).toFixed(1)} ${xIni} ${yIni})`);
      puntoRing.setAttribute('opacity', (p < 0.08 ? 0.85 : 0.32).toFixed(2));
      puntoHalo.setAttribute('r', (40 + ((t * 0.8) % 1) * 26).toFixed(1));
      puntoHalo.setAttribute('opacity', (p < 0.08 ? (1 - ((t * 0.8) % 1)) * 0.42 : 0).toFixed(2));

      if (!esRebobinado && p > 0.01 && p < 0.35) {
        const k = p / 0.35;
        ondaGolpeo.setAttribute('r', (20 + k * 64).toFixed(1));
        ondaGolpeo.setAttribute('opacity', ((1 - k) * 0.92).toFixed(2));
      } else {
        ondaGolpeo.setAttribute('opacity', '0');
      }

      lineaTray.setAttribute('x2', bx.toFixed(1));
      lineaTray.setAttribute('y2', by.toFixed(1));
      lineaTray.setAttribute('stroke', colorTag);

      // Líneas cinéticas paralelas de alta velocidad
      const pTail = Math.max(0, p - 0.24);
      const tx = lerp(xIni, xFin, pTail);
      const ty = lerp(yIni, yFin, pTail);
      const opEst = p > 0.03 && p < 0.98 ? 0.78 : 0;
      estelaA.setAttribute('x1', (tx - 14).toFixed(1));
      estelaA.setAttribute('y1', (ty - 5).toFixed(1));
      estelaA.setAttribute('x2', (bx - 14).toFixed(1));
      estelaA.setAttribute('y2', (by - 5).toFixed(1));
      estelaA.setAttribute('opacity', opEst.toFixed(2));
      estelaB.setAttribute('x1', (tx + 14).toFixed(1));
      estelaB.setAttribute('y1', (ty + 5).toFixed(1));
      estelaB.setAttribute('x2', (bx + 14).toFixed(1));
      estelaB.setAttribute('y2', (by + 5).toFixed(1));
      estelaB.setAttribute('stroke', colorTag);
      estelaB.setAttribute('opacity', opEst.toFixed(2));

      for (const h of hitos) {
        const vis = p >= h.f;
        h.gh.setAttribute('opacity', vis ? '0.36' : '0');
        h.tag.setAttribute('opacity', vis ? '0.96' : '0');
      }

      sombraVuelo.setAttribute('cx', (bx + 8).toFixed(1));
      sombraVuelo.setAttribute('cy', (by + 13).toFixed(1));
      sombraVuelo.setAttribute('rx', (20 * escala).toFixed(1));
      haloBola.setAttribute('cx', bx.toFixed(1));
      haloBola.setAttribute('cy', by.toFixed(1));
      haloBola.setAttribute('r', (25 * escala).toFixed(1));
      haloBola.setAttribute('stroke', colorTag);
      haloBola.setAttribute('opacity', (p > 0.02 ? 0.65 : 0.38).toFixed(2));
      bolaMain.setAttribute('transform', `translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${escala.toFixed(3)})`);

      if (mostrarTag && p > 0.05) {
        const esGol = p >= 0.96;
        const txt = esGol ? '0,38 s · GOL' : `${(p * 11).toFixed(1).replace('.', ',')} m`;
        const wPill = esGol ? 132 : 84;
        tagBg.setAttribute('width', String(wPill));
        tagBg.setAttribute('stroke', colorTag);
        tagVuelo.setAttribute('x', (wPill / 2).toFixed(1));
        tagVuelo.setAttribute('fill', colorTag);
        tagVuelo.textContent = txt;
        // Si el balón se acerca al borde derecho (bx > 125), coloca la etiqueta a la IZQUIERDA para cero recortes!
        const xTag = bx > 125 ? bx - 28 - wPill : bx + 28;
        const yTag = esGol ? by - 20 : by;
        gTag.setAttribute('transform', `translate(${xTag.toFixed(1)}, ${yTag.toFixed(1)})`);
        gTag.setAttribute('opacity', '1');
      } else {
        gTag.setAttribute('opacity', '0');
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Abanico Progresivo de 22 Cápsulas Cobalto (nace penal a penal hasta ±74°)
// ---------------------------------------------------------------------------
export function armarAbanicoProgresivo(padre, { prefijo = 'st2', yPivote = 706 } = {}) {
  const g = svgEl('g', {}, padre);
  const glowIzq = svgEl('ellipse', { cx: -195, cy: yPivote - 62, rx: 145, ry: 68, fill: `url(#${prefijo}_glow_azul)`, opacity: 0 }, g);
  const glowDer = svgEl('ellipse', { cx: 195, cy: yPivote - 62, rx: 145, ry: 68, fill: `url(#${prefijo}_glow_azul)`, opacity: 0 }, g);

  // 22 hojas en orden orgánico alternado izq/der de ángulos 16° a 74°
  const angulos = [
    -64, 58, -42, 70, -24, 38, -74, 22, -52, 48,
    -32, 64, -68, 30, -18, 74, -46, 54, -58, 42, -36, 68,
  ];
  const hojas = angulos.map((ang, idx) => {
    const hoja = svgEl('g', { transform: `translate(0, ${yPivote}) rotate(0)`, opacity: 0 }, g);
    const w = 36;
    const h = 192 + (idx % 3) * 18;
    svgEl('rect', {
      x: -w / 2, y: -h, width: w, height: h, rx: w / 2,
      fill: `url(#${prefijo}_azul)`, opacity: (0.28 + (idx % 4) * 0.09).toFixed(2),
    }, hoja);
    return { el: hoja, ang, umbral: idx / angulos.length };
  });

  return {
    g,
    actualizar(pProgreso, t = 0) {
      const p = Math.max(0, Math.min(1, pProgreso));
      const opGlow = Math.max(0, (p - 0.35) / 0.65) * (0.78 + 0.18 * Math.sin(t * 4));
      glowIzq.setAttribute('opacity', opGlow.toFixed(2));
      glowDer.setAttribute('opacity', opGlow.toFixed(2));

      for (const h of hojas) {
        if (p <= h.umbral) {
          h.el.setAttribute('opacity', '0');
          continue;
        }
        const loc = Math.min(1, (p - h.umbral) / 0.14);
        const easeLoc = 1 - Math.pow(1 - loc, 3);
        const micro = loc >= 1 ? Math.sin(t * 3.6 + h.ang * 0.1) * 1.4 : 0;
        const a = h.ang * easeLoc + micro;
        h.el.setAttribute('transform', `translate(0, ${yPivote}) rotate(${a.toFixed(1)}) scale(${(0.55 + easeLoc * 0.45).toFixed(3)})`);
        h.el.setAttribute('opacity', easeLoc.toFixed(2));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Tipografía Cinética en Arco por Letra (limpia y sin solapes)
// ---------------------------------------------------------------------------
export function armarTextoArcoStudio(padre, { x = 360, y = 370 } = {}) {
  const g = montarGrupo(padre, x, y);
  const lineas = [
    { texto: '¿TE QUEDAS', yBase: -34, colA: '#FFFFFF', colB: C_PENAL.bermellon, desdeB: 4, curv: -14 },
    { texto: 'O TE LANZAS?', yBase: 36, colA: '#FFFFFF', colB: '#3D52FF', desdeB: 5, curv: 16 },
  ];
  const letras = [];
  lineas.forEach((ln, li) => {
    const chars = [...ln.texto];
    const pasoX = 36;
    const x0 = -((chars.length - 1) * pasoX) / 2;
    chars.forEach((ch, ci) => {
      const norm = chars.length > 1 ? (ci / (chars.length - 1)) * 2 - 1 : 0;
      const tx = x0 + ci * pasoX;
      const ty = ln.yBase + (1 - norm * norm) * ln.curv;
      const rot = norm * (li === 0 ? -8 : 9);
      const col = ci >= ln.desdeB ? ln.colB : ln.colA;
      const el = svgEl('text', {
        x: 0, y: 0, 'text-anchor': 'middle',
        'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 50, fill: col, opacity: 0,
      }, g);
      el.textContent = ch;
      letras.push({ el, tx, ty, rot, orden: li * 0.4 + (ci / chars.length) * 0.4 });
    });
  });

  return {
    g,
    actualizar(pEntra, pSale, t) {
      for (const l of letras) {
        const pe = Math.max(0, Math.min(1, (pEntra - l.orden) / 0.22));
        const ps = Math.max(0, Math.min(1, pSale));
        const onda = pe >= 1 ? Math.sin(t * 4.2 + l.tx * 0.025) * 2.5 : 0;
        const yOff = (1 - pe) * 38 - ps * 48 + onda;
        const rot = l.rot + (1 - pe) * -22 + ps * 12;
        const sc = (0.65 + pe * 0.35) * (1 - ps * 0.2);
        l.el.setAttribute('transform', `translate(${l.tx.toFixed(1)}, ${(l.ty + yOff).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)})`);
        l.el.setAttribute('opacity', (pe * (1 - ps)).toFixed(2));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Máquina de escribir editorial limpia (con cursor bermellón opcional)
// ---------------------------------------------------------------------------
export function escribirTexto(textoCompleto, progreso) {
  const n = Math.floor(Math.max(0, Math.min(1, progreso)) * textoCompleto.length);
  return textoCompleto.slice(0, n);
}

// ---------------------------------------------------------------------------
// 6. Iris expansivo desde el balón hacia papel editorial crema #F2EEE6
// ---------------------------------------------------------------------------
export function armarIrisBalon(padre, { color = C_PENAL.papel } = {}) {
  const g = montarGrupo(padre, 360, 595);
  const circ = svgEl('circle', { cx: 0, cy: 0, r: 0, fill: color, opacity: 0 }, g);
  return {
    g,
    actualizar(pIris, cx = 0, cy = 0) {
      if (pIris <= 0.001) {
        circ.setAttribute('opacity', '0');
        circ.setAttribute('r', '0');
        return;
      }
      circ.setAttribute('opacity', '1');
      circ.setAttribute('cx', cx.toFixed(1));
      circ.setAttribute('cy', cy.toFixed(1));
      circ.setAttribute('r', (pIris * pIris * 1120).toFixed(1));
    },
  };
}

// ---------------------------------------------------------------------------
// 7. Portería Arquitectónica en Papel Editorial (#F2EEE6) con trazado stroke-dashoffset
//    Fiel a Bar-Eli 2007 (beat_09) y Berger 2009 (beat_15 / beat_16) de Stupy Doo
// ---------------------------------------------------------------------------
export function armarPorteriaPapelStudio(padre, { prefijo = 'stp9', yTop = 510, alto = 192, mitadW = 316 } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStudio(svg, prefijo);
  const g = montarGrupo(padre, 360, 0);
  const yBot = yTop + alto;

  // Horizonte fino de campo editorial
  const horiz = svgEl('line', { x1: -360, y1: yBot, x2: 360, y2: yBot, stroke: '#121218', 'stroke-width': 1.4, opacity: 0.32 }, g);

  // Malla arquitectónica fina detrás del marco
  const gMalla = svgEl('g', { opacity: 0 }, g);
  for (let i = 1; i < 24; i += 1) {
    const x = -mitadW + (i / 24) * mitadW * 2;
    svgEl('line', { x1: x.toFixed(1), y1: yTop, x2: x.toFixed(1), y2: yBot, stroke: '#121218', 'stroke-width': 0.8, opacity: 0.16 }, gMalla);
  }
  for (let j = 1; j < 7; j += 1) {
    const y = yTop + (j / 7) * alto;
    svgEl('line', { x1: -mitadW, y1: y.toFixed(1), x2: mitadW, y2: y.toFixed(1), stroke: '#121218', 'stroke-width': 0.8, opacity: 0.16 }, gMalla);
  }
  // Divisiones sutiles de tercios
  const divIzq = svgEl('line', { x1: (-mitadW / 3).toFixed(1), y1: yTop, x2: (-mitadW / 3).toFixed(1), y2: yBot, stroke: '#121218', 'stroke-width': 1.2, 'stroke-dasharray': '5 5', opacity: 0.25 }, gMalla);
  const divDer = svgEl('line', { x1: (mitadW / 3).toFixed(1), y1: yTop, x2: (mitadW / 3).toFixed(1), y2: yBot, stroke: '#121218', 'stroke-width': 1.2, 'stroke-dasharray': '5 5', opacity: 0.25 }, gMalla);

  // Capa de puntos de disparo (286 ó 1.043) dentro de la portería
  const gPuntos = svgEl('g', {}, g);

  // Marco negro razor-sharp que se dibuja solo (stroke-dashoffset)
  const perim = alto * 2 + mitadW * 2;
  const marco = svgEl('path', {
    d: `M ${-mitadW} ${yBot} L ${-mitadW} ${yTop} L ${mitadW} ${yTop} L ${mitadW} ${yBot}`,
    fill: 'none', stroke: '#111116', 'stroke-width': 6.5, 'stroke-linejoin': 'miter',
    'stroke-dasharray': String(perim), 'stroke-dashoffset': String(perim),
  }, g);

  // Capa frontal (para cápsula elástica o etiquetas sobre el marco)
  const gFrente = svgEl('g', {}, g);

  return {
    g, gMalla, gPuntos, gFrente, divIzq, divDer, horiz, yTop, yBot, mitadW, alto,
    trazar(pTrazo) {
      const p = Math.max(0, Math.min(1, pTrazo));
      marco.setAttribute('stroke-dashoffset', (perim * (1 - p)).toFixed(1));
      gMalla.setAttribute('opacity', Math.max(0, (p - 0.3) / 0.7).toFixed(2));
    },
  };
}

// ---------------------------------------------------------------------------
// 8. Torre Isométrica 3D Apilada (Stupy Doo beat_12: 1 de 7 vs 1 de 3)
// ---------------------------------------------------------------------------
export function armarTorreIsoStudio(padre, {
  x = 0, yBase = 830, maxPisos = 14, ancho = 96, pasoY = 18,
  colTapa = '#6B7BFF', colIzq = '#3B4EFF', colDer = '#1F2CCC', trazo = '#121536',
} = {}) {
  const g = svgEl('g', { transform: `translate(${x}, ${yBase})` }, padre);
  const hw = ancho / 2;
  const dh = ancho * 0.26;
  const pisos = [];
  for (let i = 0; i < maxPisos; i += 1) {
    const gp = svgEl('g', { opacity: 0 }, g);
    const y0 = -i * pasoY;
    // Cara izquierda
    svgEl('polygon', {
      points: `${-hw},${y0} 0,${y0 + dh} 0,${y0 + dh - pasoY} ${-hw},${y0 - pasoY}`,
      fill: colIzq, stroke: trazo, 'stroke-width': 0.9,
    }, gp);
    // Cara derecha
    svgEl('polygon', {
      points: `0,${y0 + dh} ${hw},${y0} ${hw},${y0 - pasoY} 0,${y0 + dh - pasoY}`,
      fill: colDer, stroke: trazo, 'stroke-width': 0.9,
    }, gp);
    // Tapa superior
    svgEl('polygon', {
      points: `0,${y0 - dh - pasoY} ${hw},${y0 - pasoY} 0,${y0 + dh - pasoY} ${-hw},${y0 - pasoY}`,
      fill: colTapa, stroke: trazo, 'stroke-width': 0.9,
    }, gp);
    pisos.push(gp);
  }
  return {
    g,
    actualizar(pAltura) {
      const p = Math.max(0, Math.min(1, pAltura));
      const activos = p * maxPisos;
      for (let i = 0; i < maxPisos; i += 1) {
        const loc = Math.max(0, Math.min(1, activos - i));
        pisos[i].setAttribute('opacity', loc.toFixed(2));
        pisos[i].setAttribute('transform', `translate(0, ${((1 - loc) * 18).toFixed(1)})`);
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 9. Explosión 1 -> 32 Cápsulas (4x8) con volteo diagonal a cobalto (Stupy Doo beat_13)
// ---------------------------------------------------------------------------
export function armarGrilla32Studio(padre, { prefijo = 'st13', yCentro = 680 } = {}) {
  const svg = asegurarSVG(padre);
  asegurarDefsStudio(svg, prefijo);
  const g = montarGrupo(padre, 360, yCentro);

  // Orden orgánico de las 25 cápsulas que se inclinan a cobalto (\ / \ /) dejando 7 rojas quietas
  const ordenVolteo = [
    22, 13, 5, 29, 10, 18, 2, 26, 7, 15, 31, 1, 20,
    9, 25, 14, 3, 28, 17, 6, 23, 11, 0, 27, 19,
  ];
  const rangoVolteo = new Map(ordenVolteo.map((idx, pos) => [idx, pos]));

  const cols = 8;
  const filas = 4;
  const dx = 76;
  const dy = 86;
  const caps = [];
  for (let i = 0; i < 32; i += 1) {
    const col = i % cols;
    const fil = Math.floor(i / cols);
    const tx = (col - (cols - 1) / 2) * dx;
    const ty = (fil - (filas - 1) / 2) * dy;
    const gc = svgEl('g', {}, g);
    const rRoja = svgEl('rect', { x: -12, y: -32, width: 24, height: 64, rx: 12, fill: `url(#${prefijo}_roja)` }, gc);
    const rAzul = svgEl('rect', { x: -12, y: -32, width: 24, height: 64, rx: 12, fill: `url(#${prefijo}_azul)`, opacity: 0 }, gc);
    const signo = (col + fil) % 2 === 0 ? -34 : 34;
    caps.push({ gc, rRoja, rAzul, tx, ty, posVolteo: rangoVolteo.has(i) ? rangoVolteo.get(i) : -1, signo });
  }

  return {
    g,
    actualizar(pExpande, pVolteo, t = 0) {
      const pe = Math.max(0, Math.min(1, pExpande));
      const pv = Math.max(0, Math.min(1, pVolteo));
      let volcadas = 0;
      for (const c of caps) {
        const cx = lerp(0, c.tx, pe);
        const cy = lerp(0, c.ty, pe);
        let rot = 0;
        let mixAzul = 0;
        if (c.posVolteo >= 0) {
          const umbral = c.posVolteo / 25;
          const loc = Math.max(0, Math.min(1, (pv - umbral) / 0.08));
          if (loc > 0.5) volcadas += 1;
          const easeLoc = 1 - Math.pow(1 - loc, 3);
          rot = c.signo * easeLoc + (loc >= 1 ? Math.sin(t * 3.5 + c.posVolteo) * 1.8 : 0);
          mixAzul = easeLoc;
        }
        const sc = lerp(0.85, 1.0, pe);
        c.gc.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)})`);
        c.rRoja.setAttribute('opacity', (1 - mixAzul).toFixed(2));
        c.rAzul.setAttribute('opacity', mixAzul.toFixed(2));
      }
      return volcadas;
    },
  };
}
