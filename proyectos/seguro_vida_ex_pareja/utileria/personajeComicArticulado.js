// Motor de personajes Novela Gráfica / Cómic Editorial Adulto (FK + IK 2 huesos con topes anatómicos)
// Proporciones adultas estilizadas (mandíbula definida, nariz, ojos almendrados expresivos, solapas de chaqueta,
// sombreado noir de alto contraste y rim-light cinematográfico) manteniendo 100 % compatibilidad de API.

import { lim } from '@libreria/papel2d/index.js';
import { svgEl } from './escenaComicPro.js';

const DEG = 180 / Math.PI;

function envolverGrados(deg) {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a < -180) a += 360;
  return a;
}

function resolverIK2Huesos(hx, hy, ox, oy, L1, L2, lado = 1) {
  const codoSentido = lado > 0 ? 1 : -1;
  const dx = ox - hx;
  const dy = oy - hy;
  const distCruda = Math.hypot(dx, dy) || 0.001;
  const maxAlcance = L1 + L2 - 2;
  const minAlcance = Math.max(52, Math.abs(L1 - L2) + 46);
  const d = lim(distCruda, minAlcance, maxAlcance);

  const ux = dx / distCruda;
  const uy = dy / distCruda;
  const tx = hx + ux * d;
  const ty = hy + uy * d;

  const angBase = Math.atan2(ty - hy, tx - hx);
  const cosA = lim((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const angA = Math.acos(cosA);
  const angHombro = angBase + codoSentido * angA;

  const cx = hx + Math.cos(angHombro) * L1;
  const cy = hy + Math.sin(angHombro) * L1;
  const angAntebrazo = Math.atan2(ty - cy, tx - cx);

  let rotHombro = envolverGrados((angHombro - Math.PI / 2) * DEG);
  rotHombro = lado > 0 ? lim(rotHombro, -135, -6) : lim(rotHombro, 6, 135);
  let rotCodo = envolverGrados((angAntebrazo - angHombro) * DEG);
  rotCodo = lado > 0 ? lim(rotCodo, -115, -4) : lim(rotCodo, 4, 115);
  return { rotHombro, rotCodo };
}

function crearBrazoNovelaGrafica(padre, {
  hx, hy, lado = 1, camisa, camisaSombra, piel, pielSombra, rimColor,
  L1 = 76, L2 = 70, grosor = 32,
}) {
  const gHombro = svgEl('g', { transform: `translate(${hx}, ${hy})` }, padre);

  // Brazo superior estilizado con pliegue de manga y sombra noir
  svgEl('rect', {
    x: -grosor / 2, y: -14, width: grosor, height: L1 + 22, rx: grosor / 2.4,
    fill: camisa, stroke: '#080B10', 'stroke-width': 5.5,
  }, gHombro);
  svgEl('rect', {
    x: -grosor / 2 + 3, y: -8, width: grosor * 0.44, height: L1 + 10, rx: grosor * 0.16,
    fill: camisaSombra, opacity: '0.62',
  }, gHombro);
  if (lado > 0) {
    svgEl('line', {
      x1: grosor / 2 - 4, y1: 4, x2: grosor / 2 - 4, y2: L1 - 4,
      stroke: rimColor, 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: '0.85',
    }, gHombro);
  }

  // Codo + antebrazo
  const gCodo = svgEl('g', { transform: `translate(0, ${L1})` }, gHombro);
  const gAnt = grosor * 0.84;
  svgEl('rect', {
    x: -gAnt / 2, y: -12, width: gAnt, height: L2 + 18, rx: gAnt / 2.4,
    fill: camisa, stroke: '#080B10', 'stroke-width': 5,
  }, gCodo);
  svgEl('circle', { cx: 0, cy: 0, r: gAnt * 0.42, fill: camisa }, gCodo);
  // Puño elegante de camisa blanca
  svgEl('rect', {
    x: -gAnt / 2 + 2, y: L2 - 18, width: gAnt - 4, height: 12, rx: 3,
    fill: '#F1F5F9', stroke: '#080B10', 'stroke-width': 3,
  }, gCodo);

  // Muñeca + mano estilizada + socket de props
  const gMuneca = svgEl('g', { transform: `translate(0, ${L2})` }, gCodo);
  const gSocket = svgEl('g', {}, gMuneca);

  // Mano abierta adulta (palma más estilizada, menos redonda)
  const gManoAbierta = svgEl('g', {}, gMuneca);
  svgEl('path', {
    d: 'M-14,0 L14,0 L16,24 C16,32 -16,32 -16,24 Z',
    fill: piel, stroke: '#080B10', 'stroke-width': 4.5,
  }, gManoAbierta);
  svgEl('ellipse', { cx: -lado * 15, cy: 10, rx: 6, ry: 10, fill: piel, stroke: '#080B10', 'stroke-width': 4, transform: `rotate(${lado * 24}, ${-lado * 15}, 10)` }, gManoAbierta);
  svgEl('line', { x1: -5, y1: 18, x2: -5, y2: 29, stroke: '#080B10', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gManoAbierta);
  svgEl('line', { x1: 5, y1: 18, x2: 5, y2: 29, stroke: '#080B10', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gManoAbierta);

  // Puño cerrado
  const gManoPuno = svgEl('g', { display: 'none' }, gMuneca);
  svgEl('rect', { x: -16, y: -2, width: 32, height: 28, rx: 10, fill: piel, stroke: '#080B10', 'stroke-width': 4.5 }, gManoPuno);
  svgEl('path', { d: 'M-10,10 L10,10 M-8,18 L8,18', stroke: pielSombra, 'stroke-width': 3, 'stroke-linecap': 'round' }, gManoPuno);
  svgEl('ellipse', { cx: -lado * 10, cy: 10, rx: 7, ry: 6, fill: piel, stroke: '#080B10', 'stroke-width': 3.5 }, gManoPuno);

  // Mano señalando
  const gManoSenala = svgEl('g', { display: 'none' }, gMuneca);
  svgEl('rect', { x: -14, y: -2, width: 28, height: 22, rx: 9, fill: piel, stroke: '#080B10', 'stroke-width': 4.5 }, gManoSenala);
  svgEl('rect', { x: -5, y: 14, width: 10, height: 26, rx: 5, fill: piel, stroke: '#080B10', 'stroke-width': 4 }, gManoSenala);

  return {
    hx, hy, L1, L2, lado,
    gHombro, gCodo, gMuneca, gSocket,
    ponerAngulos(rotHombro = 0, rotCodo = 0, rotMuneca = 0) {
      gHombro.setAttribute('transform', `translate(${hx}, ${hy}) rotate(${rotHombro.toFixed(2)})`);
      gCodo.setAttribute('transform', `translate(0, ${L1}) rotate(${rotCodo.toFixed(2)})`);
      gMuneca.setAttribute('transform', `translate(0, ${L2}) rotate(${rotMuneca.toFixed(2)})`);
    },
    ponerPoseMano(pose = 'abierta') {
      gManoAbierta.setAttribute('display', pose === 'abierta' ? '' : 'none');
      gManoPuno.setAttribute('display', pose === 'puno' ? '' : 'none');
      gManoSenala.setAttribute('display', pose === 'senala' ? '' : 'none');
    },
    apuntarA(ox, oy, { rotMuneca = 0 } = {}) {
      const res = resolverIK2Huesos(hx, hy, ox, oy, L1, L2, lado);
      this.ponerAngulos(res.rotHombro, res.rotCodo, rotMuneca);
    },
  };
}

/**
 * Personaje estilo Novela Gráfica / Cómic Editorial Adulto:
 * - Cabeza estilizada con pómulos y mandíbula definida (no círculo infantil)
 * - Nariz angular, sombra noir bajo el cuello y en mejilla izquierda, rim-light derecho
 * - Ojos almendrados expresivos (en vez de círculos enormes caricaturescos)
 * - Hombros amplios con solapas de chaqueta / blazer editorial
 */
export function crearPersonajeComicArticulado(svgPadre, {
  camisa = '#1D4E89', camisaSombra = '#12263A',
  piel = '#F2B892', pielSombra = '#C4845C',
  pelo = '#141824', rimColor = '#FF4D5A',
  exprInicial = 'neutro',
  peloLargo = false, lentes = false, corbata = false, barba = false,
  cinturaAbierta = false,
} = {}) {
  const gRaiz = svgEl('g', {}, svgPadre);
  const gSombraPiso = svgEl('ellipse', {
    cx: 0, cy: 205, rx: 112, ry: 22, fill: '#05070C', opacity: '0.48',
  }, gRaiz);

  const gTorso = svgEl('g', {}, gRaiz);

  // Capa trasera de cabello largo DETRÁS del torso y hombros (nunca pasa por encima del cuerpo!)
  let gPeloAtras = null;
  if (peloLargo) {
    gPeloAtras = svgEl('g', {}, gTorso);
    svgEl('path', {
      d: 'M-70,-28 C-76,-102 76,-102 70,-28 C78,34 84,88 68,128 C34,140 -34,140 -68,128 C-84,88 -78,34 -70,-28 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 6,
    }, gPeloAtras);
  }

  // Brazo izquierdo detrás del torso
  const brazoIzq = crearBrazoNovelaGrafica(gTorso, {
    hx: -86, hy: 96, lado: -1,
    camisa, camisaSombra, piel, pielSombra, rimColor,
  });

  // Torso adulto estructurado (hombros firmes + solapas de blazer/camisa)
  const gPecho = svgEl('g', {}, gTorso);
  svgEl('path', {
    d: cinturaAbierta
      ? 'M-96,210 L-100,118 C-98,86 -72,74 0,74 C72,74 98,86 100,118 L96,210 Z'
      : 'M-104,198 L-106,118 C-102,86 -74,74 0,74 C74,74 102,86 106,118 L104,198 Z',
    fill: camisa, stroke: '#080B10', 'stroke-width': 6.5,
  }, gPecho);
  // Sombra noir fuerte en mitad izquierda del torso
  svgEl('path', {
    d: 'M-102,196 L-104,118 C-100,88 -74,76 -14,74 C-46,108 -54,150 -52,196 Z',
    fill: camisaSombra, opacity: '0.66',
  }, gPecho);
  // Rim-light nítido en hombro derecho
  svgEl('path', {
    d: 'M72,82 C94,94 100,118 100,188',
    fill: 'none', stroke: rimColor, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: '0.88',
  }, gPecho);

  // Solapas de chaqueta / escote editorial adulto
  svgEl('polygon', { points: '-32,74 32,74 0,158', fill: '#F8FAFC', stroke: '#080B10', 'stroke-width': 3.5 }, gPecho);
  svgEl('polygon', { points: '-32,74 -52,102 -26,120 -36,136 0,162 -16,96', fill: camisaSombra, stroke: '#080B10', 'stroke-width': 3.5 }, gPecho);
  svgEl('polygon', { points: '32,74 52,102 26,120 36,136 0,162 16,96', fill: camisa, stroke: '#080B10', 'stroke-width': 3.5 }, gPecho);
  if (corbata) {
    svgEl('polygon', { points: '-8,84 8,84 11,150 0,164 -11,150', fill: '#B91C1C', stroke: '#080B10', 'stroke-width': 3 }, gPecho);
  }

  // Cabeza estilizada de Novela Gráfica (ovalada con pómulos y mandíbula marcada)
  const gCabeza = svgEl('g', {}, gTorso);

  // Cuello estilizado con sombra marcada bajo la barbilla
  svgEl('path', { d: 'M-22,42 L22,42 L26,84 L-26,84 Z', fill: pielSombra, stroke: '#080B10', 'stroke-width': 5 }, gCabeza);
  svgEl('path', { d: 'M-20,44 C-10,64 10,64 20,44 Z', fill: '#080B10', opacity: '0.32' }, gCabeza);

  // Orejas proporcionadas
  svgEl('ellipse', { cx: -62, cy: -4, rx: 11, ry: 17, fill: pielSombra, stroke: '#080B10', 'stroke-width': 4.5 }, gCabeza);
  svgEl('ellipse', { cx: 62, cy: -4, rx: 11, ry: 17, fill: piel, stroke: '#080B10', 'stroke-width': 4.5 }, gCabeza);

  // Contorno de rostro adulto (mandíbula definida, no bola)
  const rostroPath = peloLargo
    ? 'M-60,-22 C-62,-82 62,-82 60,-22 C60,16 46,44 20,58 C6,66 -6,66 -20,58 C-46,44 -60,16 -60,-22 Z'
    : 'M-62,-24 C-64,-84 64,-84 62,-24 C62,14 50,42 26,56 C10,65 -10,65 -26,56 C-50,42 -62,14 -62,-24 Z';
  svgEl('path', { d: rostroPath, fill: piel, stroke: '#080B10', 'stroke-width': 6.5 }, gCabeza);

  // Sombra noir lateral del rostro (estilo novela gráfica)
  svgEl('path', {
    d: 'M-60,-22 C-62,-78 -14,-82 -8,-78 C-34,-42 -36,16 -14,58 C-42,46 -60,16 -60,-22 Z',
    fill: pielSombra, opacity: '0.52',
  }, gCabeza);
  // Rim-light fino en pómulo/mandíbula derecha
  svgEl('path', { d: 'M54,-36 C58,4 48,34 26,50', fill: 'none', stroke: rimColor, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.82' }, gCabeza);

  // Barba corta editorial opcional
  if (barba) {
    svgEl('path', {
      d: 'M-52,16 C-44,50 -14,62 0,62 C14,62 44,50 52,16 C36,36 22,42 0,42 C-22,42 -36,36 -52,16 Z',
      fill: pelo, opacity: '0.36',
    }, gCabeza);
  }

  // Nariz estilizada de novela gráfica (sombra + arista)
  svgEl('path', { d: 'M2,-10 L8,14 L-4,17', fill: 'none', stroke: '#080B10', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gCabeza);
  svgEl('polygon', { points: '-2,-6 5,14 -4,15', fill: pielSombra, opacity: '0.45' }, gCabeza);

  // Cabello frontal adulto con mechones limpios
  if (peloLargo) {
    svgEl('path', {
      d: 'M-66,-20 C-66,-94 66,-94 66,-20 C44,-52 14,-58 -12,-50 C-38,-44 -54,-34 -66,-20 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 5.5,
    }, gCabeza);
    svgEl('path', { d: 'M-36,-72 C-4,-84 34,-78 52,-52', fill: 'none', stroke: '#6B4E71', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: '0.6' }, gCabeza);
  } else {
    svgEl('path', {
      d: 'M-66,-20 C-68,-94 58,-102 68,-26 C52,-50 18,-62 -16,-56 C-42,-50 -56,-36 -66,-20 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 5.5,
    }, gCabeza);
    svgEl('path', { d: 'M-38,-72 C-4,-84 32,-78 54,-54', fill: 'none', stroke: '#475569', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: '0.62' }, gCabeza);
  }

  // Ojos almendrados adultos (expresivos, NO círculos gigantes infantiles)
  const gOjosCont = svgEl('g', {}, gCabeza);
  const gOjosNorm = svgEl('g', {}, gOjosCont);
  svgEl('path', { d: 'M-40,-10 Q-24,-20 -10,-10 Q-24,-1 -40,-10 Z', fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 3.5 }, gOjosNorm);
  svgEl('path', { d: 'M10,-10 Q24,-20 40,-10 Q24,-1 10,-10 Z', fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 3.5 }, gOjosNorm);
  const gPupilasNorm = svgEl('g', {}, gOjosNorm);
  svgEl('circle', { cx: -23, cy: -10, r: 5.2, fill: '#080B10' }, gPupilasNorm);
  svgEl('circle', { cx: 25, cy: -10, r: 5.2, fill: '#080B10' }, gPupilasNorm);
  svgEl('circle', { cx: -21, cy: -12, r: 2, fill: '#FFFFFF' }, gPupilasNorm);
  svgEl('circle', { cx: 27, cy: -12, r: 2, fill: '#FFFFFF' }, gPupilasNorm);

  // Ojos en shock (abiertos pero con proporción adulta seria, iris contraído)
  const gOjosShock = svgEl('g', { display: 'none' }, gOjosCont);
  svgEl('ellipse', { cx: -24, cy: -10, rx: 14, ry: 13, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 4 }, gOjosShock);
  svgEl('ellipse', { cx: 24, cy: -10, rx: 14, ry: 13, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 4 }, gOjosShock);
  const gPupilasShock = svgEl('g', {}, gOjosShock);
  svgEl('circle', { cx: -24, cy: -10, r: 4.2, fill: '#080B10' }, gPupilasShock);
  svgEl('circle', { cx: 24, cy: -10, r: 4.2, fill: '#080B10' }, gPupilasShock);
  svgEl('circle', { cx: -22, cy: -12, r: 1.8, fill: rimColor }, gPupilasShock);
  svgEl('circle', { cx: 26, cy: -12, r: 1.8, fill: rimColor }, gPupilasShock);

  // Cejas definidas (dan el 80 % de la emoción dramática)
  const cejaIzq = svgEl('path', { d: 'M-42,-26 L-10,-24', fill: 'none', stroke: '#080B10', 'stroke-width': 6, 'stroke-linecap': 'round' }, gCabeza);
  const cejaDer = svgEl('path', { d: 'M10,-24 L42,-26', fill: 'none', stroke: '#080B10', 'stroke-width': 6, 'stroke-linecap': 'round' }, gCabeza);

  // Lentes rectangulares adultos con reflejo sutil
  let gDestelloLentes = null;
  if (lentes) {
    svgEl('rect', { x: -46, y: -20, width: 38, height: 22, rx: 4, fill: '#E0F7FA', 'fill-opacity': '0.52', stroke: '#080B10', 'stroke-width': 4 }, gCabeza);
    svgEl('rect', { x: 8, y: -20, width: 38, height: 22, rx: 4, fill: '#E0F7FA', 'fill-opacity': '0.52', stroke: '#080B10', 'stroke-width': 4 }, gCabeza);
    svgEl('line', { x1: -8, y1: -9, x2: 8, y2: -9, stroke: '#080B10', 'stroke-width': 4 }, gCabeza);
    gDestelloLentes = svgEl('g', { fill: '#FFFFFF', opacity: '0.75' }, gCabeza);
    svgEl('polygon', { points: '-40,-17 -28,-17 -35,-2 -43,-2' }, gDestelloLentes);
    svgEl('polygon', { points: '14,-17 26,-17 19,-2 11,-2' }, gDestelloLentes);
  }

  // Boca estilizada
  const gBoca = svgEl('g', {}, gCabeza);
  const bocaPath = svgEl('path', { d: 'M-16,34 Q0,34 16,32', fill: 'none', stroke: '#080B10', 'stroke-width': 5, 'stroke-linecap': 'round' }, gBoca);
  const gBocaAbierta = svgEl('g', { display: 'none' }, gBoca);
  const elBocaOvalo = svgEl('ellipse', { cx: 0, cy: 36, rx: 13, ry: 12, fill: '#450A0A', stroke: '#080B10', 'stroke-width': 4.5 }, gBocaAbierta);
  svgEl('rect', { x: -9, y: 26, width: 18, height: 5, rx: 2, fill: '#FFFFFF' }, gBocaAbierta);

  // Gota de tensión sutil + vena de furia
  const gotaSudor = svgEl('path', {
    d: 'M-52,-30 Q-62,-12 -52,0 Q-42,-12 -52,-30 Z',
    fill: '#38E8FF', stroke: '#080B10', 'stroke-width': 3, display: 'none',
  }, gCabeza);
  const venaFuria = svgEl('path', {
    d: 'M36,-46 L42,-40 L48,-46 M36,-34 L42,-40 L48,-34',
    fill: 'none', stroke: '#FF2A4B', 'stroke-width': 4.5, 'stroke-linecap': 'round', display: 'none',
  }, gCabeza);

  // Brazo derecho delante del torso
  const brazoDer = crearBrazoNovelaGrafica(gTorso, {
    hx: 86, hy: 96, lado: 1,
    camisa, camisaSombra, piel, pielSombra, rimColor,
  });

  let exprActual = exprInicial;

  function aplicarExpresion(expr, { hablando = false, t = 0, sudor = false } = {}) {
    exprActual = expr;
    const esShock = expr === 'shock';
    gOjosNorm.setAttribute('display', esShock ? 'none' : '');
    gOjosShock.setAttribute('display', esShock ? '' : 'none');
    gotaSudor.setAttribute('display', (esShock || sudor) ? '' : 'none');
    venaFuria.setAttribute('display', expr === 'enojado' ? '' : 'none');

    if (esShock) {
      cejaIzq.setAttribute('d', 'M-42,-34 Q-24,-44 -8,-32');
      cejaDer.setAttribute('d', 'M8,-32 Q24,-44 42,-34');
    } else if (expr === 'enojado') {
      cejaIzq.setAttribute('d', 'M-42,-30 L-8,-18');
      cejaDer.setAttribute('d', 'M42,-30 L8,-18');
    } else if (expr === 'preocupado') {
      cejaIzq.setAttribute('d', 'M-42,-22 Q-26,-32 -10,-32');
      cejaDer.setAttribute('d', 'M10,-32 Q26,-32 42,-22');
    } else if (expr === 'feliz') {
      cejaIzq.setAttribute('d', 'M-42,-30 Q-24,-36 -10,-30');
      cejaDer.setAttribute('d', 'M10,-30 Q24,-36 42,-30');
    } else {
      cejaIzq.setAttribute('d', 'M-42,-26 L-10,-24');
      cejaDer.setAttribute('d', 'M10,-24 L42,-26');
    }

    if (esShock) {
      bocaPath.setAttribute('display', 'none');
      gBocaAbierta.setAttribute('display', '');
      elBocaOvalo.setAttribute('ry', String((12 + Math.sin(t * 14) * 2).toFixed(1)));
    } else if (hablando) {
      const apertura = 5 + Math.abs(Math.sin(t * 15)) * 7;
      bocaPath.setAttribute('display', 'none');
      gBocaAbierta.setAttribute('display', '');
      elBocaOvalo.setAttribute('ry', apertura.toFixed(1));
    } else {
      bocaPath.setAttribute('display', '');
      gBocaAbierta.setAttribute('display', 'none');
      if (expr === 'feliz') bocaPath.setAttribute('d', 'M-18,30 Q0,44 18,30');
      else if (expr === 'enojado') bocaPath.setAttribute('d', 'M-18,38 Q0,26 18,38');
      else if (expr === 'preocupado') bocaPath.setAttribute('d', 'M-16,36 Q0,28 16,36');
      else bocaPath.setAttribute('d', 'M-14,34 Q0,34 14,32');
    }
  }

  aplicarExpresion(exprInicial);

  return {
    g: gRaiz,
    gTorso,
    gCabeza,
    gSombraPiso,
    brazoIzq,
    brazoDer,
    socketManoIzq: brazoIzq.gSocket,
    socketManoDer: brazoDer.gSocket,

    actualizar(t, {
      x = 0, y = 0, s = 1, flipX = 1, op = 1,
      inclinacionTorso = 0,
      inclinacionCabeza = 0,
      expr = exprActual,
      miradaX = 0, miradaY = 0,
      hablando = false,
      sudor = false,
      temblor = 0,
      respiracion = 1,
    } = {}) {
      const respY = Math.sin(t * 2.8) * 2.8 * respiracion;
      const tembX = temblor > 0 ? Math.sin(t * 48) * temblor : 0;
      gRaiz.setAttribute('transform', `translate(${(x + tembX).toFixed(1)}, ${y.toFixed(1)}) scale(${(s * flipX).toFixed(4)}, ${s.toFixed(4)})`);
      gRaiz.setAttribute('opacity', lim(op, 0, 1).toFixed(3));

      gTorso.setAttribute('transform', `translate(0, ${respY.toFixed(1)}) rotate(${inclinacionTorso.toFixed(2)}, 0, 190)`);

      const giroCab = Math.sin(t * 1.9) * 1.6 + inclinacionCabeza;
      const transfCab = `translate(0, ${(respY * 0.5).toFixed(1)}) rotate(${giroCab.toFixed(2)}, 0, 52)`;
      gCabeza.setAttribute('transform', transfCab);
      if (gPeloAtras) gPeloAtras.setAttribute('transform', transfCab);

      aplicarExpresion(expr, { hablando, t, sudor });

      if (expr !== 'shock') {
        const mod = t % 3.2;
        const sy = mod > 3.06 ? 0.12 : 1;
        gOjosNorm.setAttribute('transform', `translate(0, -10) scale(1, ${sy}) translate(0, 10)`);
      }

      const px = lim(miradaX, -4, 4);
      const py = lim(miradaY, -3, 3);
      gPupilasNorm.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
      gPupilasShock.setAttribute('transform', `translate(${(px * 0.8).toFixed(1)}, ${(py * 0.8).toFixed(1)})`);

      if (expr === 'shock' || sudor) {
        const dy = (t * 22) % 16;
        gotaSudor.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
      }
      if (gDestelloLentes) {
        gDestelloLentes.setAttribute('opacity', (0.45 + Math.sin(t * 3.6) * 0.35).toFixed(2));
      }
    },

    poseManosALaCabeza(k = 1) {
      const f = lim(k, 0, 1);
      brazoIzq.ponerAngulos(14 + f * 102, 16 + f * 92, 0);
      brazoDer.ponerAngulos(-14 - f * 102, -16 - f * 92, 0);
      brazoIzq.ponerPoseMano('abierta');
      brazoDer.ponerPoseMano('abierta');
    },

    poseRelajada(t = 0) {
      const bal = Math.sin(t * 2.1) * 3;
      brazoIzq.ponerAngulos(10 + bal, -12, 0);
      brazoDer.ponerAngulos(-10 - bal, 12, 0);
      brazoIzq.ponerPoseMano('abierta');
      brazoDer.ponerPoseMano('abierta');
    },

    poseBrazosCruzados() {
      brazoIzq.ponerAngulos(18, -82, 0);
      brazoDer.ponerAngulos(-18, 82, 0);
      brazoIzq.ponerPoseMano('puno');
      brazoDer.ponerPoseMano('puno');
    },
  };
}
