// Motor de personajes ilustrados Cómic Pro articulados (FK + IK 2 huesos anatómicamente restringido)
// Conserva la estética rica de escenaComicPro.js (cel-shading, rim-light, trazo grueso #080B10)
// con articulaciones de hombro y codo con topes anatómicos reales (CERO torsiones ni inversión de codos).

import { lim } from '@libreria/papel2d/index.js';
import { svgEl } from './escenaComicPro.js';

const DEG = 180 / Math.PI;

function envolverGrados(deg) {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a < -180) a += 360;
  return a;
}

/**
 * Resuelve IK analítico de 2 huesos (hombro -> codo -> muñeca) con tope anatómico real:
 * - Para brazo derecho (lado = +1): el codo cae hacia abajo/afuera (codoSentido = +1) y dobla hacia adentro (-135°..0°).
 * - Para brazo izquierdo (lado = -1): el codo cae hacia abajo/afuera (codoSentido = -1) y dobla hacia adentro (0°..+135°).
 * Nunca permite distancias menores a minAlcance para evitar que el brazo se colapse sobre el hombro.
 */
function resolverIK2Huesos(hx, hy, ox, oy, L1, L2, lado = 1) {
  const codoSentido = lado > 0 ? 1 : -1;
  const dx = ox - hx;
  const dy = oy - hy;
  const distCruda = Math.hypot(dx, dy) || 0.001;
  const maxAlcance = L1 + L2 - 2;
  const minAlcance = Math.max(52, Math.abs(L1 - L2) + 46);
  const d = lim(distCruda, minAlcance, maxAlcance);

  // Proyecta el objetivo al anillo alcanzable si quedó demasiado cerca del hombro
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

  const rotHombro = envolverGrados((angHombro - Math.PI / 2) * DEG);
  let rotCodo = envolverGrados((angAntebrazo - angHombro) * DEG);

  // Tope anatómico de bisagra: un codo humano nunca se dobla al revés
  rotCodo = lado > 0 ? lim(rotCodo, -135, -3) : lim(rotCodo, 3, 135);
  return { rotHombro, rotCodo };
}

/**
 * Crea un brazo articulado Cómic Pro con cápsulas redondeadas en hombro y codo para doblado limpio.
 */
function crearBrazoComic(padre, {
  hx, hy, lado = 1, camisa, camisaSombra, piel, pielSombra, rimColor,
  L1 = 74, L2 = 68, grosor = 34,
}) {
  const gHombro = svgEl('g', { transform: `translate(${hx}, ${hy})` }, padre);

  // Brazo superior (crece de 0,0 hasta 0,L1)
  svgEl('rect', {
    x: -grosor / 2, y: -14, width: grosor, height: L1 + 22, rx: grosor / 2,
    fill: camisa, stroke: '#080B10', 'stroke-width': 6,
  }, gHombro);
  svgEl('rect', {
    x: -grosor / 2 + 4, y: -6, width: grosor * 0.38, height: L1 + 8, rx: grosor * 0.18,
    fill: camisaSombra, opacity: '0.5',
  }, gHombro);
  if (lado > 0) {
    svgEl('line', {
      x1: grosor / 2 - 4, y1: 4, x2: grosor / 2 - 4, y2: L1 - 4,
      stroke: rimColor, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.78',
    }, gHombro);
  }

  // Codo + antebrazo (pivote exacto en 0, L1)
  const gCodo = svgEl('g', { transform: `translate(0, ${L1})` }, gHombro);
  const gAnt = grosor * 0.86;
  svgEl('rect', {
    x: -gAnt / 2, y: -12, width: gAnt, height: L2 + 18, rx: gAnt / 2,
    fill: camisa, stroke: '#080B10', 'stroke-width': 5.5,
  }, gCodo);
  // Parche suave de manga sobre la costura del codo para evitar quiebres bruscos
  svgEl('circle', { cx: 0, cy: 0, r: gAnt * 0.43, fill: camisa }, gCodo);
  // Puño de camisa
  svgEl('rect', {
    x: -gAnt / 2 + 2, y: L2 - 20, width: gAnt - 4, height: 13, rx: 4,
    fill: '#F1F5F9', stroke: '#080B10', 'stroke-width': 3.5,
  }, gCodo);

  // Muñeca + mano con 3 poses + socket de props
  const gMuneca = svgEl('g', { transform: `translate(0, ${L2})` }, gCodo);
  const gSocket = svgEl('g', {}, gMuneca);

  // Pose: abierta
  const gManoAbierta = svgEl('g', {}, gMuneca);
  svgEl('ellipse', { cx: 0, cy: 14, rx: 17, ry: 19, fill: piel, stroke: '#080B10', 'stroke-width': 5 }, gManoAbierta);
  svgEl('ellipse', { cx: -lado * 15, cy: 6, rx: 7, ry: 10, fill: piel, stroke: '#080B10', 'stroke-width': 4.5, transform: `rotate(${lado * 26}, ${-lado * 15}, 6)` }, gManoAbierta);
  svgEl('line', { x1: -5, y1: 22, x2: -5, y2: 31, stroke: '#080B10', 'stroke-width': 3, 'stroke-linecap': 'round' }, gManoAbierta);
  svgEl('line', { x1: 5, y1: 22, x2: 5, y2: 31, stroke: '#080B10', 'stroke-width': 3, 'stroke-linecap': 'round' }, gManoAbierta);

  // Pose: puño cerrado
  const gManoPuno = svgEl('g', { display: 'none' }, gMuneca);
  svgEl('rect', { x: -17, y: -2, width: 34, height: 30, rx: 12, fill: piel, stroke: '#080B10', 'stroke-width': 5 }, gManoPuno);
  svgEl('path', { d: 'M-11,11 L11,11 M-9,19 L9,19', stroke: pielSombra, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gManoPuno);
  svgEl('ellipse', { cx: -lado * 11, cy: 10, rx: 8, ry: 7, fill: piel, stroke: '#080B10', 'stroke-width': 4 }, gManoPuno);

  // Pose: señalando (índice extendido)
  const gManoSenala = svgEl('g', { display: 'none' }, gMuneca);
  svgEl('rect', { x: -15, y: -2, width: 30, height: 24, rx: 10, fill: piel, stroke: '#080B10', 'stroke-width': 5 }, gManoSenala);
  svgEl('rect', { x: -5.5, y: 15, width: 11, height: 26, rx: 5.5, fill: piel, stroke: '#080B10', 'stroke-width': 4.5 }, gManoSenala);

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
 * Crea un personaje ilustrado Cómic Pro completamente articulado con cinemática limpia.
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
    cx: 0, cy: 205, rx: 112, ry: 24, fill: '#05070C', opacity: '0.45',
  }, gRaiz);

  const gTorso = svgEl('g', {}, gRaiz);

  // Brazo izquierdo detrás del torso
  const brazoIzq = crearBrazoComic(gTorso, {
    hx: -84, hy: 98, lado: -1,
    camisa, camisaSombra, piel, pielSombra, rimColor,
  });

  // Torso cel-shaded
  const gPecho = svgEl('g', {}, gTorso);
  svgEl('path', {
    d: cinturaAbierta
      ? 'M-96,210 C-94,104 -70,78 0,78 C70,78 94,104 96,210 Z'
      : 'M-104,198 C-98,104 -72,78 0,78 C72,78 98,104 104,198 Z',
    fill: camisa, stroke: '#080B10', 'stroke-width': 7,
  }, gPecho);
  svgEl('path', {
    d: 'M-102,196 C-96,106 -72,80 -10,78 C-46,110 -56,152 -54,196 Z',
    fill: camisaSombra, opacity: '0.55',
  }, gPecho);
  svgEl('path', {
    d: 'M70,88 C90,114 96,148 98,190',
    fill: 'none', stroke: rimColor, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.82',
  }, gPecho);

  if (corbata) {
    svgEl('polygon', { points: '-26,78 26,78 0,154', fill: '#F8FAFC', stroke: '#080B10', 'stroke-width': 3.5 }, gPecho);
    svgEl('polygon', { points: '-9,86 9,86 13,152 0,168 -13,152', fill: '#D63031', stroke: '#080B10', 'stroke-width': 3.5 }, gPecho);
  } else {
    svgEl('path', { d: 'M-28,78 L0,118 L28,78 Z', fill: '#E2E8F0', stroke: '#080B10', 'stroke-width': 4 }, gPecho);
  }

  // Cabeza articulada
  const gCabeza = svgEl('g', {}, gTorso);
  // Capa trasera de cabello largo (detrás de cuello, orejas y rostro para silueta limpia sin picos)
  if (peloLargo) {
    svgEl('path', {
      d: 'M-82,-18 C-88,-102 88,-102 82,-18 C88,42 94,96 76,126 C40,140 -40,140 -76,126 C-94,96 -88,42 -82,-18 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 6.5,
    }, gCabeza);
  }
  svgEl('rect', { x: -20, y: 42, width: 40, height: 44, rx: 14, fill: pielSombra, stroke: '#080B10', 'stroke-width': 5 }, gCabeza);
  svgEl('circle', { cx: -74, cy: -4, r: 16, fill: pielSombra, stroke: '#080B10', 'stroke-width': 5 }, gCabeza);
  svgEl('circle', { cx: 74, cy: -4, r: 16, fill: piel, stroke: '#080B10', 'stroke-width': 5 }, gCabeza);
  svgEl('circle', { cx: 0, cy: -10, r: 76, fill: piel, stroke: '#080B10', 'stroke-width': 7 }, gCabeza);
  svgEl('path', { d: 'M-22,-84 A76,76 0 0,0 -22,64 A54,76 0 0,1 -22,-84 Z', fill: pielSombra, opacity: '0.45' }, gCabeza);
  svgEl('path', { d: 'M62,-44 A72,72 0 0,1 54,42', fill: 'none', stroke: rimColor, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: '0.72' }, gCabeza);

  if (barba) {
    svgEl('path', { d: 'M-56,22 C-42,68 42,68 56,22 C36,42 -36,42 -56,22 Z', fill: pelo, opacity: '0.28' }, gCabeza);
  }

  if (peloLargo) {
    // Flequillo frontal curvo y suave que enmarca la frente sin tapar ojos ni mejillas
    svgEl('path', {
      d: 'M-78,-18 C-78,-96 78,-96 78,-18 C54,-52 16,-60 -16,-54 C-46,-48 -64,-34 -78,-18 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 6,
    }, gCabeza);
    svgEl('path', { d: 'M-42,-74 C-4,-88 38,-82 60,-54', fill: 'none', stroke: '#6B4E71', 'stroke-width': 5.5, 'stroke-linecap': 'round', opacity: '0.65' }, gCabeza);
  } else {
    svgEl('path', {
      d: 'M-78,-18 C-84,-96 64,-110 78,-22 C56,-48 16,-58 -20,-52 C-48,-46 -64,-34 -78,-18 Z',
      fill: pelo, stroke: '#080B10', 'stroke-width': 6,
    }, gCabeza);
    svgEl('path', { d: 'M-44,-76 C-6,-90 36,-84 62,-56', fill: 'none', stroke: '#4A5568', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.6' }, gCabeza);
  }

  // Ojos dinámicos
  const gOjosCont = svgEl('g', {}, gCabeza);
  const gOjosNorm = svgEl('g', {}, gOjosCont);
  svgEl('ellipse', { cx: -24, cy: -8, rx: 12, ry: 14, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 4 }, gOjosNorm);
  svgEl('ellipse', { cx: 24, cy: -8, rx: 12, ry: 14, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 4 }, gOjosNorm);
  const gPupilasNorm = svgEl('g', {}, gOjosNorm);
  svgEl('circle', { cx: -22, cy: -8, r: 6.5, fill: '#080B10' }, gPupilasNorm);
  svgEl('circle', { cx: 26, cy: -8, r: 6.5, fill: '#080B10' }, gPupilasNorm);
  svgEl('circle', { cx: -20, cy: -11, r: 2.5, fill: '#FFFFFF' }, gPupilasNorm);
  svgEl('circle', { cx: 28, cy: -11, r: 2.5, fill: '#FFFFFF' }, gPupilasNorm);

  const gOjosShock = svgEl('g', { display: 'none' }, gOjosCont);
  svgEl('ellipse', { cx: -22, cy: -10, rx: 20, ry: 23, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 5 }, gOjosShock);
  svgEl('ellipse', { cx: 28, cy: -10, rx: 22, ry: 25, fill: '#FFFFFF', stroke: '#080B10', 'stroke-width': 5 }, gOjosShock);
  const gPupilasShock = svgEl('g', {}, gOjosShock);
  svgEl('circle', { cx: -18, cy: -10, r: 6.5, fill: '#080B10' }, gPupilasShock);
  svgEl('circle', { cx: 32, cy: -10, r: 6.5, fill: '#080B10' }, gPupilasShock);
  svgEl('circle', { cx: -15, cy: -14, r: 3, fill: rimColor }, gPupilasShock);
  svgEl('circle', { cx: 35, cy: -14, r: 3, fill: rimColor }, gPupilasShock);

  const cejaIzq = svgEl('path', { d: 'M-42,-30 Q-24,-34 -8,-28', fill: 'none', stroke: '#080B10', 'stroke-width': 7, 'stroke-linecap': 'round' }, gCabeza);
  const cejaDer = svgEl('path', { d: 'M8,-28 Q24,-34 42,-30', fill: 'none', stroke: '#080B10', 'stroke-width': 7, 'stroke-linecap': 'round' }, gCabeza);

  let gDestelloLentes = null;
  if (lentes) {
    svgEl('rect', { x: -48, y: -22, width: 40, height: 26, rx: 6, fill: '#E0F7FA', 'fill-opacity': '0.78', stroke: '#080B10', 'stroke-width': 5 }, gCabeza);
    svgEl('rect', { x: 8, y: -22, width: 40, height: 26, rx: 6, fill: '#E0F7FA', 'fill-opacity': '0.78', stroke: '#080B10', 'stroke-width': 5 }, gCabeza);
    svgEl('line', { x1: -8, y1: -9, x2: 8, y2: -9, stroke: '#080B10', 'stroke-width': 5 }, gCabeza);
    gDestelloLentes = svgEl('g', { fill: '#FFFFFF', opacity: '0.85' }, gCabeza);
    svgEl('polygon', { points: '-42,-18 -26,-18 -36,0 -46,0' }, gDestelloLentes);
    svgEl('polygon', { points: '14,-18 30,-18 20,0 10,0' }, gDestelloLentes);
  }

  const gBoca = svgEl('g', {}, gCabeza);
  const bocaPath = svgEl('path', { d: 'M-18,32 Q0,32 18,30', fill: 'none', stroke: '#080B10', 'stroke-width': 6, 'stroke-linecap': 'round' }, gBoca);
  const gBocaAbierta = svgEl('g', { display: 'none' }, gBoca);
  const elBocaOvalo = svgEl('ellipse', { cx: 2, cy: 36, rx: 16, ry: 18, fill: '#590D22', stroke: '#080B10', 'stroke-width': 5 }, gBocaAbierta);
  svgEl('ellipse', { cx: 2, cy: 46, rx: 10, ry: 5, fill: '#FF758F' }, gBocaAbierta);

  const gotaSudor = svgEl('path', {
    d: 'M-58,-34 Q-72,-10 -58,4 Q-44,-10 -58,-34 Z',
    fill: '#38E8FF', stroke: '#080B10', 'stroke-width': 3.5, display: 'none',
  }, gCabeza);

  const venaFuria = svgEl('path', {
    d: 'M42,-52 L50,-44 L58,-52 M42,-36 L50,-44 L58,-36',
    fill: 'none', stroke: '#FF2A4B', 'stroke-width': 5, 'stroke-linecap': 'round', display: 'none',
  }, gCabeza);

  // Brazo derecho por delante del torso
  const brazoDer = crearBrazoComic(gTorso, {
    hx: 84, hy: 98, lado: 1,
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
      cejaIzq.setAttribute('d', 'M-44,-44 Q-22,-58 -2,-42');
      cejaDer.setAttribute('d', 'M8,-44 Q30,-60 52,-42');
    } else if (expr === 'enojado') {
      cejaIzq.setAttribute('d', 'M-44,-32 L-8,-16');
      cejaDer.setAttribute('d', 'M44,-32 L8,-16');
    } else if (expr === 'preocupado') {
      cejaIzq.setAttribute('d', 'M-44,-22 Q-26,-34 -10,-34');
      cejaDer.setAttribute('d', 'M10,-34 Q26,-34 44,-22');
    } else if (expr === 'feliz') {
      cejaIzq.setAttribute('d', 'M-42,-34 Q-24,-42 -8,-34');
      cejaDer.setAttribute('d', 'M8,-34 Q24,-42 42,-34');
    } else {
      cejaIzq.setAttribute('d', 'M-42,-30 Q-24,-34 -8,-28');
      cejaDer.setAttribute('d', 'M8,-28 Q24,-34 42,-30');
    }

    if (esShock) {
      bocaPath.setAttribute('display', 'none');
      gBocaAbierta.setAttribute('display', '');
      elBocaOvalo.setAttribute('ry', String((18 + Math.sin(t * 14) * 3).toFixed(1)));
    } else if (hablando) {
      const apertura = 7 + Math.abs(Math.sin(t * 15)) * 10;
      bocaPath.setAttribute('display', 'none');
      gBocaAbierta.setAttribute('display', '');
      elBocaOvalo.setAttribute('ry', apertura.toFixed(1));
    } else {
      bocaPath.setAttribute('display', '');
      gBocaAbierta.setAttribute('display', 'none');
      if (expr === 'feliz') bocaPath.setAttribute('d', 'M-22,26 Q0,48 22,26');
      else if (expr === 'enojado') bocaPath.setAttribute('d', 'M-22,38 Q0,20 22,38');
      else if (expr === 'preocupado') bocaPath.setAttribute('d', 'M-18,36 Q0,24 18,36');
      else bocaPath.setAttribute('d', 'M-16,32 Q0,32 16,30');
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
      const respY = Math.sin(t * 2.8) * 3.0 * respiracion;
      const tembX = temblor > 0 ? Math.sin(t * 48) * temblor : 0;
      gRaiz.setAttribute('transform', `translate(${(x + tembX).toFixed(1)}, ${y.toFixed(1)}) scale(${(s * flipX).toFixed(4)}, ${s.toFixed(4)})`);
      gRaiz.setAttribute('opacity', lim(op, 0, 1).toFixed(3));

      gTorso.setAttribute('transform', `translate(0, ${respY.toFixed(1)}) rotate(${inclinacionTorso.toFixed(2)}, 0, 190)`);

      const giroCab = Math.sin(t * 1.9) * 1.8 + inclinacionCabeza;
      gCabeza.setAttribute('transform', `translate(0, ${(respY * 0.5).toFixed(1)}) rotate(${giroCab.toFixed(2)}, 0, 52)`);

      aplicarExpresion(expr, { hablando, t, sudor });

      if (expr !== 'shock') {
        const mod = t % 3.2;
        const sy = mod > 3.06 ? 0.12 : 1;
        gOjosNorm.setAttribute('transform', `translate(0, -8) scale(1, ${sy}) translate(0, 8)`);
      }

      const px = lim(miradaX, -5, 5);
      const py = lim(miradaY, -4, 4);
      gPupilasNorm.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
      gPupilasShock.setAttribute('transform', `translate(${(px * 0.8).toFixed(1)}, ${(py * 0.8).toFixed(1)})`);

      if (expr === 'shock' || sudor) {
        const dy = (t * 24) % 18;
        gotaSudor.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
      }
      if (gDestelloLentes) {
        gDestelloLentes.setAttribute('opacity', (0.5 + Math.sin(t * 3.6) * 0.4).toFixed(2));
      }
    },

    /**
     * Poses FK limpias (interpolación angular en arco natural: JAMÁS se cruza ni se tuerce el codo).
     */
    poseManosALaCabeza(k = 1) {
      const f = lim(k, 0, 1);
      // Arco natural hacia afuera y arriba hasta las sienes
      brazoIzq.ponerAngulos(14 + f * 102, 16 + f * 92, 0);
      brazoDer.ponerAngulos(-14 - f * 102, -16 - f * 92, 0);
      brazoIzq.ponerPoseMano('abierta');
      brazoDer.ponerPoseMano('abierta');
    },

    poseRelajada(t = 0) {
      const bal = Math.sin(t * 2.1) * 4;
      brazoIzq.ponerAngulos(12 + bal, 14, 0);
      brazoDer.ponerAngulos(-12 - bal, -14, 0);
      brazoIzq.ponerPoseMano('abierta');
      brazoDer.ponerPoseMano('abierta');
    },

    poseBrazosCruzados() {
      // Codos abajo a los costados, antebrazos cruzados suavemente sobre el pecho
      brazoIzq.ponerAngulos(16, 86, 0);
      brazoDer.ponerAngulos(-16, -86, 0);
      brazoIzq.ponerPoseMano('puno');
      brazoDer.ponerPoseMano('puno');
    },
  };
}
