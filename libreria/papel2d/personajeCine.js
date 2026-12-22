// Rig articulado cinematográfico para Papel 2D (@libreria/papel2d/personajeCine.js).
// Extremidades de 2 segmentos (codos y rodillas), solver IK analítico de 2 huesos,
// sockets de asiento/superficie/mano y catálogo completo de expresiones y poses deterministas (30 fps).
import { C } from './papel2d.js';
import { tramo, ease } from './fx2d.js';
import { calcularSquashStretch, evaluarMicroActing, calcularFollowThrough } from './acting2d.js';
import { asegurarSVG, svgEl, posicionarGrupo } from './svgPapel.js';

const GRADOS_A_RAD = Math.PI / 180;
const RAD_A_GRADOS = 180 / Math.PI;

// Dimensiones anatómicas locales del rig (raíz en pies (0, 0), Y hacia abajo, +X adelante)
const RIG = Object.freeze({
  caderaTrasX: -8,
  caderaTrasY: -92,
  caderaDelX: 8,
  caderaDelY: -92,
  largoMuslo: 43,
  largoPantorrilla: 41,
  hombroTrasX: -14,
  hombroTrasY: -164,
  hombroDelX: 14,
  hombroDelY: -164,
  largoBrazo: 33,
  largoAntebrazo: 33,
  torsoY: -178,
  cabezaY: -216,
  pivoteCuerpoY: -90,
});

const _advertenciasPersonaje = new Set();

function advertirContratoPersonaje(clave, mensaje) {
  if (_advertenciasPersonaje.has(clave)) return;
  _advertenciasPersonaje.add(clave);
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[personajeCine.js] ${mensaje}`);
  }
}

function clamp(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v));
}

function oscurecerHex(hex, factor = 0.78) {
  if (typeof hex !== 'string' || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim())) {
    return '#181D29';
  }
  let h = hex.trim().slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = Math.round(parseInt(h.slice(0, 2), 16) * factor);
  const g = Math.round(parseInt(h.slice(2, 4), 16) * factor);
  const b = Math.round(parseInt(h.slice(4, 6), 16) * factor);
  return `#${[r, g, b].map((v) => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('')}`;
}

/** Roles predefinidos para personajes cinematográficos en Papel 2D. */
export const ROLES_PERSONAJE_CINE = Object.freeze({
  casual: Object.freeze({ camisa: '#2D6CDF', pantalon: '#222836', piel: '#F2C19B', pelo: '#231F20', corbata: null, lentes: false, gorra: false, cabello: 'corto' }),
  ejecutivo: Object.freeze({ camisa: '#1F3047', pantalon: '#192230', piel: '#E8B68F', pelo: '#1F1B1A', corbata: '#D64545', lentes: false, gorra: false, cabello: 'corto' }),
  medico: Object.freeze({ camisa: '#EAF3F7', pantalon: '#226C7D', piel: '#E5B28C', pelo: '#2A1D17', corbata: null, lentes: true, gorra: false, cabello: 'largo' }),
  tecnico: Object.freeze({ camisa: '#E07A2B', pantalon: '#2A394A', piel: '#D99E74', pelo: '#1D1918', corbata: null, lentes: false, gorra: true, cabello: 'corto' }),
  abuelo: Object.freeze({ camisa: '#9E6E52', pantalon: '#3E4652', piel: '#E0AC88', pelo: '#C9D0D8', corbata: null, lentes: true, gorra: false, cabello: 'canoso' }),
  joven: Object.freeze({ camisa: '#545EC4', pantalon: '#282E38', piel: '#EDBC97', pelo: '#2A1E28', corbata: null, lentes: false, gorra: true, cabello: 'rizado' }),
});

/** Catálogo oficial de expresiones soportadas por crearPersonajeCine. */
export const EXPRESIONES_PERSONAJE_CINE = Object.freeze([
  'neutral',
  'feliz',
  'alegre',
  'celebrar',
  'alivio',
  'cansado',
  'pensativo',
  'furioso',
  'molesto',
  'shock',
  'sorpresa',
  'incomodo',
  'dolor',
]);

/**
 * Solver analítico de cinemática inversa (IK) de 2 eslabones con límites fisiológicos.
 * Convención local del personaje: Y hacia abajo, +X hacia adelante.
 * - Un segmento vertical hacia abajo rotado por `angDeg` apunta a `(-sin(ang), cos(ang))`.
 * - En `tipo === 'brazo'`, `flexDeg >= 0` dobla el codo hacia adelante (+X), aplicado como `-flexDeg`.
 * - En `tipo === 'pierna'`, `flexDeg >= 0` dobla la rodilla hacia atrás (-X), aplicado como `+flexDeg`.
 *
 * @param {number} origenX
 * @param {number} origenY
 * @param {number} largoSup
 * @param {number} largoInf
 * @param {number} destinoX
 * @param {number} destinoY
 * @param {object} [opts]
 * @returns {{ angSupDeg: number, flexDeg: number, articulacionX: number, articulacionY: number, extremoX: number, extremoY: number, alcanzable: boolean }}
 */
export function resolverIK2Huesos(
  origenX,
  origenY,
  largoSup,
  largoInf,
  destinoX,
  destinoY,
  {
    tipo = 'brazo',
    limSup = null,
    limFlex = null,
  } = {}
) {
  const esPierna = tipo === 'pierna';
  const [supMin, supMax] = limSup || (esPierna ? [-118, 60] : [-165, 65]);
  const [flexMin, flexMax] = limFlex || (esPierna ? [0, 138] : [0, 145]);

  const l1 = Math.max(1, Number(largoSup) || 33);
  const l2 = Math.max(1, Number(largoInf) || 33);
  const ox = Number.isFinite(origenX) ? origenX : 0;
  const oy = Number.isFinite(origenY) ? origenY : 0;
  const tx = Number.isFinite(destinoX) ? destinoX : ox;
  const ty = Number.isFinite(destinoY) ? destinoY : oy + l1 + l2;

  const dx = tx - ox;
  const dy = ty - oy;
  const distBruta = Math.hypot(dx, dy);
  const distMax = (l1 + l2) * 0.992;
  const distMin = Math.max(4, Math.abs(l1 - l2) + 2);
  const alcanzable = distBruta >= distMin && distBruta <= distMax;

  let angSupDeg;
  let flexDeg;

  if (!Number.isFinite(distBruta) || distBruta < 0.001) {
    angSupDeg = esPierna ? -15 : -10;
    flexDeg = esPierna ? 30 : 65;
  } else {
    const d = clamp(distBruta, distMin, distMax);
    const cosFlex = clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
    const flexRad = Math.acos(cosFlex);
    const angObjetivo = Math.atan2(-dx, dy);
    const alfa = Math.atan2(l2 * Math.sin(flexRad), l1 + l2 * Math.cos(flexRad));
    const angSupRad = esPierna ? angObjetivo - alfa : angObjetivo + alfa;

    angSupDeg = clamp(angSupRad * RAD_A_GRADOS, supMin, supMax);
    flexDeg = clamp(flexRad * RAD_A_GRADOS, flexMin, flexMax);
  }

  const radSup = angSupDeg * GRADOS_A_RAD;
  const radInf = (esPierna ? angSupDeg + flexDeg : angSupDeg - flexDeg) * GRADOS_A_RAD;
  const articulacionX = ox - l1 * Math.sin(radSup);
  const articulacionY = oy + l1 * Math.cos(radSup);
  const extremoX = articulacionX - l2 * Math.sin(radInf);
  const extremoY = articulacionY + l2 * Math.cos(radInf);

  return {
    angSupDeg,
    flexDeg,
    articulacionX,
    articulacionY,
    extremoX,
    extremoY,
    alcanzable,
  };
}

/**
 * Construye una pierna articulada de 2 segmentos (muslo + pantorrilla + rodilla continua + zapatilla).
 */
function construirPiernaArticulada(padre, { x, y, color, esDelantera, calzado = null }) {
  const anchoMuslo = 22;
  const anchoPanto = 19;
  const rMuslo = anchoMuslo / 2;
  const rPanto = anchoPanto / 2;
  const L1 = RIG.largoMuslo;
  const L2 = RIG.largoPantorrilla;

  const gMuslo = svgEl('g', { transform: `translate(${x} ${y})` }, padre);
  // Muslo con sombreado 2 tonos
  svgEl(
    'rect',
    {
      x: -rMuslo,
      y: -rMuslo * 0.65,
      width: anchoMuslo,
      height: L1 + rMuslo * 1.3,
      rx: rMuslo,
      fill: color,
      stroke: C.tinta,
      'stroke-width': 3.5,
    },
    gMuslo
  );
  if (esDelantera) {
    svgEl(
      'rect',
      {
        x: -rMuslo + 2,
        y: 0,
        width: 6.5,
        height: L1 - 4,
        rx: 3,
        fill: '#14121F',
        opacity: 0.16,
      },
      gMuslo
    );
  }

  // Pantorrilla anidada exactamente en la rodilla (0, L1)
  const gPantorrilla = svgEl('g', { transform: `translate(0 ${L1})` }, gMuslo);
  svgEl(
    'rect',
    {
      x: -rPanto,
      y: -rPanto * 0.72,
      width: anchoPanto,
      height: L2 + rPanto * 1.1,
      rx: rPanto,
      fill: color,
      stroke: C.tinta,
      'stroke-width': 3.5,
    },
    gPantorrilla
  );
  // Parche de continuidad en la rodilla (elimina cortes bruscos del trazo al doblar)
  svgEl('circle', { cx: 0, cy: 0, r: rPanto - 1.6, fill: color }, gPantorrilla);

  // Calzado en el tobillo (0, L2)
  const gPie = svgEl('g', { transform: `translate(0 ${L2})` }, gPantorrilla);
  if (esDelantera) {
    svgEl(
      'ellipse',
      { cx: 6, cy: 1, rx: 18, ry: 8.5, fill: calzado || '#222634', stroke: C.tinta, 'stroke-width': 2.5 },
      gPie
    );
    svgEl('rect', { x: -10, y: 4.5, width: 34, height: 4.5, rx: 2, fill: calzado ? oscurecerHex(calzado, 0.55) : '#F7F3EA' }, gPie);
  } else {
    svgEl('ellipse', { cx: 6, cy: 2, rx: 17, ry: 8, fill: calzado ? oscurecerHex(calzado, 0.7) : '#14141F' }, gPie);
  }

  return { gMuslo, gPantorrilla, gPie, xBase: x, yBase: y };
}

/**
 * Construye un brazo articulado de 2 segmentos (brazoSup + antebrazo + codo continuo + mano).
 */
function construirBrazoArticulado(padre, { x, y, colorManga, colorPiel, esDelantero }) {
  const anchoSup = 17;
  const anchoInf = 15.5;
  const rSup = anchoSup / 2;
  const rInf = anchoInf / 2;
  const L1 = RIG.largoBrazo;
  const L2 = RIG.largoAntebrazo;

  const gBrazoSup = svgEl('g', { transform: `translate(${x} ${y})` }, padre);
  svgEl(
    'rect',
    {
      x: -rSup,
      y: -rSup * 0.75,
      width: anchoSup,
      height: L1 + rSup * 1.45,
      rx: rSup,
      fill: colorManga,
      stroke: C.tinta,
      'stroke-width': 3.5,
    },
    gBrazoSup
  );
  if (esDelantero) {
    svgEl(
      'rect',
      {
        x: -rSup + 1.8,
        y: -1,
        width: 5,
        height: L1 - 2,
        rx: 2.5,
        fill: '#14121F',
        opacity: 0.14,
      },
      gBrazoSup
    );
  }

  // Antebrazo anidado exactamente en el codo (0, L1)
  const gAntebrazo = svgEl('g', { transform: `translate(0 ${L1})` }, gBrazoSup);
  svgEl(
    'rect',
    {
      x: -rInf,
      y: -rInf * 0.72,
      width: anchoInf,
      height: L2 + rInf * 0.9,
      rx: rInf,
      fill: colorManga,
      stroke: C.tinta,
      'stroke-width': 3.5,
    },
    gAntebrazo
  );
  // Parche de continuidad en el codo
  svgEl('circle', { cx: 0, cy: 0, r: rInf - 1.6, fill: colorManga }, gAntebrazo);

  // Mano en la muñeca (0, L2)
  const gMano = svgEl('g', { transform: `translate(0 ${L2})` }, gAntebrazo);
  svgEl(
    'circle',
    { cx: 0, cy: 0, r: 9.5, fill: colorPiel, stroke: C.tinta, 'stroke-width': 3 },
    gMano
  );

  return { gBrazoSup, gAntebrazo, gMano, xBase: x, yBase: y };
}

/**
 * Personaje articulado modular con extremidades de 2 segmentos, solver IK de 2 huesos,
 * sockets de asiento/superficie/mano, roles, accesorios y sombreado 2 tonos.
 * Raíz en pies `(0, 0)`. 100 % determinista a 30 fps.
 */
export function crearPersonajeCine(
  capa,
  {
    id = 'personaje',
    rol = null,
    x = 360,
    y = 760,
    escala = 1,
    mirar = 1,
    camisa,
    pantalon,
    piel,
    pelo,
    corbata,
    lentes,
    gorra,
    cabello,
    vestimenta = null, // null (ropa moderna) | 'tunica' (época antigua: faldón, cinto y piernas descubiertas)
    calzado = null,
    silla = true, // dibuja una silla cuando se sienta a una mesa (socketAsiento + socketSuperficie)
    expresionInicial = 'neutral',
  } = {}
) {
  const baseRol = (rol && ROLES_PERSONAJE_CINE[rol]) || ROLES_PERSONAJE_CINE.casual;
  const colCamisa = camisa ?? baseRol.camisa;
  const colCamisaTras = oscurecerHex(colCamisa, 0.86);
  const esTunica = vestimenta === 'tunica';
  const colPantalon = esTunica ? piel ?? baseRol.piel : pantalon ?? baseRol.pantalon;
  const colPantalonTras = oscurecerHex(colPantalon, 0.74);
  const colPiel = piel ?? baseRol.piel;
  const colPielTras = oscurecerHex(colPiel, 0.9);
  const colPelo = pelo ?? baseRol.pelo;
  const colCorbata = corbata !== undefined ? corbata : baseRol.corbata;
  const usaLentes = lentes !== undefined ? lentes : baseRol.lentes;
  const usaGorra = gorra !== undefined ? gorra : baseRol.gorra;
  const tipoCabello = cabello || baseRol.cabello || 'corto';

  const svg = asegurarSVG(capa, `cine-pers-${id}`);
  const raiz = svgEl('g', { id: `pers-${id}`, 'data-vc-personaje': id }, svg);

  // Sombra de contacto en el suelo (origen (0, 0) = pies del personaje)
  const sombraSuelo = svgEl('ellipse', { cx: 0, cy: 2, rx: 36, ry: 10, fill: '#14141F', opacity: 0.24 }, raiz);

  // Silla: queda detrás del cuerpo y solo aparece cuando el personaje se sienta a una mesa
  const gSilla = svgEl('g', { id: `silla-${id}`, display: 'none' }, raiz);
  const patasSilla = [-36, 28].map((px) =>
    svgEl('rect', { x: px, y: -96, width: 9, height: 96, rx: 3, fill: '#5A3B25', stroke: C.tinta, 'stroke-width': 3 }, gSilla)
  );
  const asientoSilla = svgEl('rect', { x: -43, y: -98, width: 86, height: 13, rx: 5, fill: '#8A5C39', stroke: C.tinta, 'stroke-width': 3.5 }, gSilla);
  const gRespaldo = svgEl('g', {}, gSilla);
  svgEl('rect', { x: -44, y: -82, width: 88, height: 84, rx: 12, fill: '#7A5032', stroke: C.tinta, 'stroke-width': 3.5 }, gRespaldo);
  svgEl('rect', { x: -36, y: -73, width: 72, height: 10, rx: 5, fill: '#A87449', opacity: 0.8 }, gRespaldo);

  const cuerpo = svgEl('g', { id: `cuerpo-${id}` }, raiz);

  // 1. Pierna trasera (2 segmentos)
  const piernaTras = construirPiernaArticulada(cuerpo, {
    x: RIG.caderaTrasX,
    y: RIG.caderaTrasY,
    color: colPantalonTras,
    esDelantera: false,
    calzado,
  });

  // 2. Brazo trasero (2 segmentos)
  const brazoTras = construirBrazoArticulado(cuerpo, {
    x: RIG.hombroTrasX,
    y: RIG.hombroTrasY,
    colorManga: colCamisaTras,
    colorPiel: colPielTras,
    esDelantero: false,
  });

  // 3. Pierna delantera (2 segmentos)
  const piernaDel = construirPiernaArticulada(cuerpo, {
    x: RIG.caderaDelX,
    y: RIG.caderaDelY,
    color: colPantalon,
    esDelantera: true,
    calzado,
  });

  // 4. Torso con sombreado 2 tonos, solapa/cuello y rim light
  const torso = svgEl('g', { transform: `translate(0 ${RIG.torsoY})` }, cuerpo);
  svgEl('rect', { x: -28, y: 0, width: 56, height: 92, rx: 16, fill: colCamisa, stroke: C.tinta, 'stroke-width': 4 }, torso);
  svgEl('path', { d: 'M -28 16 Q -12 20 -12 92 L -14 92 Q -28 92 -28 76 Z', fill: '#14121F', opacity: 0.16 }, torso);
  svgEl('path', { d: 'M 20 8 Q 25 28 24 74', fill: 'none', stroke: '#FFF8E0', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.55 }, torso);
  svgEl('path', { d: 'M -12 2 L 0 15 L 12 2', fill: 'none', stroke: '#FFF8EC', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.72 }, torso);
  if (esTunica) {
    svgEl('path', { d: 'M -27 74 L -35 132 Q 0 142 35 132 L 27 74 Z', fill: colCamisa, stroke: C.tinta, 'stroke-width': 4, 'stroke-linejoin': 'round' }, torso);
    svgEl('path', { d: 'M -13 88 L -17 130 M 3 88 L 4 134 M 17 88 L 22 130', fill: 'none', stroke: '#14121F', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.28 }, torso);
    svgEl('rect', { x: -29, y: 70, width: 58, height: 12, rx: 4, fill: pantalon ?? '#8A5A34', stroke: C.tinta, 'stroke-width': 3 }, torso);
  }
  if (colCorbata) {
    svgEl('polygon', { points: '-5,12 5,12 8,58 0,68 -8,58', fill: colCorbata, stroke: C.tinta, 'stroke-width': 2 }, torso);
  }

  // 5. Cabeza expresiva con rim light, rubor, párpados, ojeras y ojos con brillo especular
  const cabeza = svgEl('g', { transform: `translate(0 ${RIG.cabezaY})`, 'data-vc-rostro': id }, cuerpo);
  if (tipoCabello === 'largo') {
    svgEl('rect', { x: -36, y: -10, width: 26, height: 54, rx: 12, fill: colPelo, stroke: C.tinta, 'stroke-width': 3.5 }, cabeza);
  }
  svgEl('circle', { cx: 0, cy: 0, r: 34, fill: colPiel, stroke: C.tinta, 'stroke-width': 4 }, cabeza);
  svgEl('path', { d: 'M -30 -14 A 34 34 0 0 0 -10 32 A 28 30 0 0 1 -22 -14 Z', fill: '#3A1E1A', opacity: 0.14 }, cabeza);
  svgEl('path', { d: 'M 24 -20 A 30 30 0 0 1 26 16', fill: 'none', stroke: '#FFF5D6', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.65 }, cabeza);
  svgEl('ellipse', { cx: -16, cy: 9, rx: 6.5, ry: 3.5, fill: '#E8736A', opacity: 0.34 }, cabeza);
  svgEl('ellipse', { cx: 19, cy: 9, rx: 6.5, ry: 3.5, fill: '#E8736A', opacity: 0.34 }, cabeza);

  // Cabello según estilo + brillo
  if (tipoCabello === 'rizado') {
    svgEl('circle', { cx: -20, cy: -24, r: 14, fill: colPelo, stroke: C.tinta, 'stroke-width': 3 }, cabeza);
    svgEl('circle', { cx: 0, cy: -30, r: 16, fill: colPelo, stroke: C.tinta, 'stroke-width': 3 }, cabeza);
    svgEl('circle', { cx: 20, cy: -24, r: 14, fill: colPelo, stroke: C.tinta, 'stroke-width': 3 }, cabeza);
  } else {
    svgEl('path', { d: 'M-34 -6 C-34 -36 34 -36 34 -6 C22 -18 -18 -18 -34 -6 Z', fill: colPelo, stroke: C.tinta, 'stroke-width': 3.5 }, cabeza);
    svgEl('path', { d: 'M -14 -24 Q 4 -30 20 -20', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.25 }, cabeza);
  }
  if (usaGorra) {
    svgEl('path', { d: 'M -34 -12 C -34 -38 34 -38 34 -12 Z', fill: colCamisa, stroke: C.tinta, 'stroke-width': 3.5 }, cabeza);
    svgEl('rect', { x: -4, y: -18, width: 46, height: 10, rx: 5, fill: colCamisa, stroke: C.tinta, 'stroke-width': 3 }, cabeza);
  }

  // Ojos con esclerótica + pupila + brillo blanco vivo
  const escleraIzq = svgEl('ellipse', { cx: -10, cy: -2, rx: 6.8, ry: 7.4, fill: '#FFFFFF', stroke: C.tinta, 'stroke-width': 2 }, cabeza);
  const escleraDer = svgEl('ellipse', { cx: 14, cy: -2, rx: 6.8, ry: 7.4, fill: '#FFFFFF', stroke: C.tinta, 'stroke-width': 2 }, cabeza);
  const ojoIzq = svgEl('circle', { cx: -8.8, cy: -2, r: 4.0, fill: C.tinta }, cabeza);
  const ojoDer = svgEl('circle', { cx: 15.2, cy: -2, r: 4.0, fill: C.tinta }, cabeza);
  const brilloIzq = svgEl('circle', { cx: -7.2, cy: -4.2, r: 1.7, fill: '#FFFFFF' }, cabeza);
  const brilloDer = svgEl('circle', { cx: 16.8, cy: -4.2, r: 1.7, fill: '#FFFFFF' }, cabeza);

  // Párpados y ojeras para expresiones avanzadas (alivio, cansado, pensativo)
  const parpadoIzq = svgEl('path', { d: '', fill: colPiel, stroke: C.tinta, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0 }, cabeza);
  const parpadoDer = svgEl('path', { d: '', fill: colPiel, stroke: C.tinta, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0 }, cabeza);
  const ojeraIzq = svgEl('path', { d: 'M -15 6 Q -10 9.5 -4.5 6', fill: 'none', stroke: '#6E4A5C', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0 }, cabeza);
  const ojeraDer = svgEl('path', { d: 'M 8.5 6 Q 14 9.5 19.5 6', fill: 'none', stroke: '#6E4A5C', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0 }, cabeza);

  // Nariz sutil
  svgEl('path', { d: 'M 4 1 Q 7 5 3 7', fill: 'none', stroke: C.tinta, 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0.65 }, cabeza);
  const cejaIzq = svgEl('line', { x1: -18, y1: -13, x2: -3, y2: -13, stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, cabeza);
  const cejaDer = svgEl('line', { x1: 7, y1: -13, x2: 22, y2: -13, stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, cabeza);
  const boca = svgEl('path', { d: 'M-6 15 Q4 20 14 15', fill: 'none', stroke: C.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, cabeza);
  // Interior de la boca al hablar: lengua visible para que la apertura no se lea como un bigote
  const lengua = svgEl('ellipse', { cx: 4, cy: 24, rx: 5.5, ry: 3, fill: '#E27A78', opacity: 0 }, cabeza);
  /** Boca abierta de verdad (óvalo con lengua) según apertura 0..1. */
  function abrirBoca(q = 1) {
    const alto = 5 + clamp(q, 0, 1) * 11;
    const yA = 12;
    boca.setAttribute('d', `M -5 ${yA} Q 4 ${yA - 2.5} 13 ${yA} Q 15 ${(yA + alto * 0.75).toFixed(1)} 4 ${(yA + alto).toFixed(1)} Q -7 ${(yA + alto * 0.75).toFixed(1)} -5 ${yA} Z`);
    boca.setAttribute('fill', '#7C2530');
    boca.setAttribute('stroke-width', '2.6');
    lengua.setAttribute('cy', (yA + alto - 3.6).toFixed(1));
    lengua.setAttribute('opacity', q > 0.3 ? '1' : '0');
  }
  if (usaLentes) {
    svgEl('rect', { x: -18, y: -9, width: 15, height: 12, rx: 4, fill: 'rgba(255,255,255,0.22)', stroke: C.tinta, 'stroke-width': 2.2 }, cabeza);
    svgEl('rect', { x: 6, y: -9, width: 15, height: 12, rx: 4, fill: 'rgba(255,255,255,0.22)', stroke: C.tinta, 'stroke-width': 2.2 }, cabeza);
    svgEl('line', { x1: -3, y1: -3, x2: 6, y2: -3, stroke: C.tinta, 'stroke-width': 2.2 }, cabeza);
  }

  // 6. Brazo delantero (2 segmentos)
  const brazoDel = construirBrazoArticulado(cuerpo, {
    x: RIG.hombroDelX,
    y: RIG.hombroDelY,
    colorManga: colCamisa,
    colorPiel: colPiel,
    esDelantero: true,
  });

  // Estado cinemático determinista del rig (permite obtenerSocketsMano() exactos)
  const estado = { x, y, escala, mirar, rot: 0, opacidad: 1 };
  const poseActual = {
    cuerpoX: 0,
    cuerpoY: 0,
    cuerpoRot: 0,
    cuerpoSx: 1,
    cuerpoSy: 1,
    brazoDelDeg: 0,
    codoDelDeg: 10,
    brazoTrasDeg: 0,
    codoTrasDeg: 10,
    musloDelDeg: 0,
    rodillaDelDeg: 0,
    musloTrasDeg: 0,
    rodillaTrasDeg: 0,
    pieDelDeg: 0,
    pieTrasDeg: 0,
    cabezaX: 0,
    cabezaY: RIG.cabezaY,
    cabezaRot: 0,
  };

  function aplicarRaiz() {
    posicionarGrupo(raiz, {
      x: estado.x,
      y: estado.y,
      sx: estado.escala * estado.mirar,
      sy: estado.escala,
      rot: estado.rot,
      opacidad: estado.opacidad,
    });
  }

  /** Transforma un punto del espacio local de `cuerpo` al mundo SVG. */
  function localCuerpoAMundo(lx, ly) {
    // 1. Escala + rotación interna de `cuerpo` alrededor de (0, RIG.pivoteCuerpoY)
    const sxC = poseActual.cuerpoSx;
    const syC = poseActual.cuerpoSy;
    let cx = lx * sxC;
    let cy = ly * syC;
    if (Math.abs(poseActual.cuerpoRot) > 0.001) {
      const r = poseActual.cuerpoRot * GRADOS_A_RAD;
      const cosR = Math.cos(r);
      const sinR = Math.sin(r);
      const py = RIG.pivoteCuerpoY;
      const dx = cx;
      const dy = cy - py;
      cx = dx * cosR - dy * sinR;
      cy = py + dx * sinR + dy * cosR;
    }
    cx += poseActual.cuerpoX;
    cy += poseActual.cuerpoY;

    // 2. Transformación de raíz (escala * mirar + rot + translate)
    const flipX = estado.mirar >= 0 ? 1 : -1;
    let rx = cx * estado.escala * flipX;
    let ry = cy * estado.escala;
    if (Math.abs(estado.rot) > 0.001) {
      const r = estado.rot * GRADOS_A_RAD;
      const cosR = Math.cos(r);
      const sinR = Math.sin(r);
      const nx = rx * cosR - ry * sinR;
      const ny = rx * sinR + ry * cosR;
      rx = nx;
      ry = ny;
    }
    return { x: estado.x + rx, y: estado.y + ry };
  }

  /** Transforma un punto del mundo SVG al espacio local de `cuerpo`. */
  function mundoALocalCuerpo(wx, wy) {
    const flipX = estado.mirar >= 0 ? 1 : -1;
    const esc = Math.max(0.05, Math.abs(estado.escala) || 1);
    let dx = wx - estado.x;
    let dy = wy - estado.y;
    if (Math.abs(estado.rot) > 0.001) {
      const r = -estado.rot * GRADOS_A_RAD;
      const cosR = Math.cos(r);
      const sinR = Math.sin(r);
      const nx = dx * cosR - dy * sinR;
      const ny = dx * sinR + dy * cosR;
      dx = nx;
      dy = ny;
    }
    let lx = dx / (esc * flipX) - poseActual.cuerpoX;
    let ly = dy / esc - poseActual.cuerpoY;
    if (Math.abs(poseActual.cuerpoRot) > 0.001) {
      const r = -poseActual.cuerpoRot * GRADOS_A_RAD;
      const cosR = Math.cos(r);
      const sinR = Math.sin(r);
      const py = RIG.pivoteCuerpoY;
      const rx = lx;
      const ry = ly - py;
      lx = rx * cosR - ry * sinR;
      ly = py + rx * sinR + ry * cosR;
    }
    return {
      x: lx / (poseActual.cuerpoSx || 1),
      y: ly / (poseActual.cuerpoSy || 1),
    };
  }

  /** Aplica al DOM SVG el estado cinemático actual de cuerpo, piernas, brazos y cabeza. */
  function aplicarPoseDOM() {
    const {
      cuerpoX, cuerpoY, cuerpoRot, cuerpoSx, cuerpoSy,
      brazoDelDeg, codoDelDeg, brazoTrasDeg, codoTrasDeg,
      musloDelDeg, rodillaDelDeg, musloTrasDeg, rodillaTrasDeg,
      pieDelDeg, pieTrasDeg,
      cabezaX, cabezaY, cabezaRot,
    } = poseActual;

    const partesCuerpo = [`translate(${cuerpoX.toFixed(2)} ${cuerpoY.toFixed(2)})`];
    if (Math.abs(cuerpoRot) > 0.001) {
      partesCuerpo.push(`rotate(${cuerpoRot.toFixed(2)} 0 ${RIG.pivoteCuerpoY})`);
    }
    if (Math.abs(cuerpoSx - 1) > 0.001 || Math.abs(cuerpoSy - 1) > 0.001) {
      partesCuerpo.push(`scale(${cuerpoSx.toFixed(3)} ${cuerpoSy.toFixed(3)})`);
    }
    cuerpo.setAttribute('transform', partesCuerpo.join(' '));

    // Pierna delantera
    const mDel = clamp(musloDelDeg, -118, 60);
    const rDel = clamp(rodillaDelDeg, 0, 138);
    piernaDel.gMuslo.setAttribute('transform', `translate(${RIG.caderaDelX} ${RIG.caderaDelY}) rotate(${mDel.toFixed(2)})`);
    piernaDel.gPantorrilla.setAttribute('transform', `translate(0 ${RIG.largoMuslo}) rotate(${rDel.toFixed(2)})`);
    piernaDel.gPie.setAttribute('transform', `translate(0 ${RIG.largoPantorrilla}) rotate(${pieDelDeg.toFixed(2)})`);

    // Pierna trasera
    const mTras = clamp(musloTrasDeg, -118, 60);
    const rTras = clamp(rodillaTrasDeg, 0, 138);
    piernaTras.gMuslo.setAttribute('transform', `translate(${RIG.caderaTrasX} ${RIG.caderaTrasY}) rotate(${mTras.toFixed(2)})`);
    piernaTras.gPantorrilla.setAttribute('transform', `translate(0 ${RIG.largoMuslo}) rotate(${rTras.toFixed(2)})`);
    piernaTras.gPie.setAttribute('transform', `translate(0 ${RIG.largoPantorrilla}) rotate(${pieTrasDeg.toFixed(2)})`);

    // Brazo delantero (codo flexiona hacia +X con signo negativo)
    const bDel = clamp(brazoDelDeg, -165, 65);
    const cDel = clamp(codoDelDeg, 0, 145);
    brazoDel.gBrazoSup.setAttribute('transform', `translate(${RIG.hombroDelX} ${RIG.hombroDelY}) rotate(${bDel.toFixed(2)})`);
    brazoDel.gAntebrazo.setAttribute('transform', `translate(0 ${RIG.largoBrazo}) rotate(${(-cDel).toFixed(2)})`);

    // Brazo trasero
    const bTras = clamp(brazoTrasDeg, -165, 65);
    const cTras = clamp(codoTrasDeg, 0, 145);
    brazoTras.gBrazoSup.setAttribute('transform', `translate(${RIG.hombroTrasX} ${RIG.hombroTrasY}) rotate(${bTras.toFixed(2)})`);
    brazoTras.gAntebrazo.setAttribute('transform', `translate(0 ${RIG.largoBrazo}) rotate(${(-cTras).toFixed(2)})`);

    // Cabeza
    cabeza.setAttribute('transform', `translate(${cabezaX.toFixed(2)} ${cabezaY.toFixed(2)}) rotate(${cabezaRot.toFixed(2)})`);
  }

  function reiniciarPoseBase() {
    poseActual.cuerpoX = 0;
    poseActual.cuerpoY = 0;
    poseActual.cuerpoRot = 0;
    poseActual.cuerpoSx = 1;
    poseActual.cuerpoSy = 1;
    poseActual.brazoDelDeg = -4;
    poseActual.codoDelDeg = 12;
    poseActual.brazoTrasDeg = 5;
    poseActual.codoTrasDeg = 14;
    poseActual.musloDelDeg = -2;
    poseActual.rodillaDelDeg = 4;
    poseActual.musloTrasDeg = 3;
    poseActual.rodillaTrasDeg = 4;
    poseActual.pieDelDeg = -2;
    poseActual.pieTrasDeg = -7;
    poseActual.cabezaX = 0;
    poseActual.cabezaY = RIG.cabezaY;
    poseActual.cabezaRot = 0;
    sombraSuelo.setAttribute('opacity', '0.24');
    gSilla.setAttribute('display', 'none');
  }

  /**
   * Resuelve y aplica postura sentada (con o sin socketAsiento) + apoyo de manos en socketSuperficie vía IK.
   */
  function aplicarAnclajeAsientoYSuperficie({
    socketAsiento = null,
    socketSuperficie = null,
    sueloY = null,
    respiracion = 0,
    manoDelLibre = false,
  } = {}) {
    const esc = Math.max(0.05, Math.abs(estado.escala) || 1);
    const flipX = estado.mirar >= 0 ? 1 : -1;

    if (socketAsiento && Number.isFinite(socketAsiento.y)) {
      if (Number.isFinite(socketAsiento.x)) {
        estado.x = socketAsiento.x;
      }
      // Si se proporciona sueloY, lo usamos como referencia de piso; si no, estimamos piso 92*esc debajo del asiento
      const yPiso = Number.isFinite(sueloY) ? sueloY : Math.max(estado.y, socketAsiento.y + 72 * esc);
      estado.y = yPiso;
      aplicarRaiz();

      // Anclamos la cadera exactamente sobre el asiento (caderaLocalY = -92)
      const caderaObjetivoLocalY = (socketAsiento.y - estado.y) / esc - 6;
      poseActual.cuerpoY = caderaObjetivoLocalY - RIG.caderaDelY + respiracion * 1.2;
      if (silla && socketSuperficie) {
        const yAsiento = caderaObjetivoLocalY + 10;
        gSilla.setAttribute('display', 'inline');
        asientoSilla.setAttribute('y', yAsiento.toFixed(1));
        gRespaldo.setAttribute('transform', `translate(0 ${yAsiento.toFixed(1)})`);
        for (const pata of patasSilla) {
          pata.setAttribute('y', yAsiento.toFixed(1));
          pata.setAttribute('height', Math.max(10, -yAsiento).toFixed(1));
        }
      }
      sombraSuelo.setAttribute('opacity', '0.16');

      // IK de piernas para que los pies apoyen en el suelo (yLocal = -poseActual.cuerpoY - 6)
      const pieObjetivoY = -poseActual.cuerpoY - 6;
      const ikPDel = resolverIK2Huesos(
        RIG.caderaDelX,
        RIG.caderaDelY,
        RIG.largoMuslo,
        RIG.largoPantorrilla,
        RIG.caderaDelX + 38,
        pieObjetivoY,
        { tipo: 'pierna' }
      );
      const ikPTras = resolverIK2Huesos(
        RIG.caderaTrasX,
        RIG.caderaTrasY,
        RIG.largoMuslo,
        RIG.largoPantorrilla,
        RIG.caderaTrasX + 30,
        pieObjetivoY,
        { tipo: 'pierna' }
      );
      poseActual.musloDelDeg = ikPDel.angSupDeg;
      poseActual.rodillaDelDeg = ikPDel.flexDeg;
      poseActual.pieDelDeg = -(ikPDel.angSupDeg + ikPDel.flexDeg);

      poseActual.musloTrasDeg = ikPTras.angSupDeg;
      poseActual.rodillaTrasDeg = ikPTras.flexDeg;
      poseActual.pieTrasDeg = -(ikPTras.angSupDeg + ikPTras.flexDeg);
    } else {
      // Sentado sin socketAsiento externo: baja la cadera manteniendo los pies apoyados en (0, 0)
      poseActual.cuerpoY = 38 + respiracion * 1.2;
      poseActual.musloDelDeg = -82;
      poseActual.rodillaDelDeg = 82;
      poseActual.pieDelDeg = 0;
      poseActual.musloTrasDeg = -76;
      poseActual.rodillaTrasDeg = 76;
      poseActual.pieTrasDeg = 0;
    }

    if (socketSuperficie && Number.isFinite(socketSuperficie.y)) {
      const anchoSurf = Number(socketSuperficie.ancho) || 260;
      const bordeCercanoX = Number.isFinite(socketSuperficie.x)
        ? clamp(estado.x + flipX * 52 * esc, socketSuperficie.x - anchoSurf * 0.45, socketSuperficie.x + anchoSurf * 0.45)
        : estado.x + flipX * 52 * esc;
      const bordeLejanoX = Number.isFinite(socketSuperficie.x)
        ? clamp(estado.x + flipX * 68 * esc, socketSuperficie.x - anchoSurf * 0.45, socketSuperficie.x + anchoSurf * 0.45)
        : estado.x + flipX * 68 * esc;
      const yApoyoMundo = socketSuperficie.y - 6 * esc;

      if (!manoDelLibre) {
        const destDel = mundoALocalCuerpo(bordeCercanoX, yApoyoMundo);
        const ikBDel = resolverIK2Huesos(
          RIG.hombroDelX,
          RIG.hombroDelY,
          RIG.largoBrazo,
          RIG.largoAntebrazo,
          destDel.x,
          destDel.y,
          { tipo: 'brazo' }
        );
        poseActual.brazoDelDeg = ikBDel.angSupDeg;
        poseActual.codoDelDeg = ikBDel.flexDeg;
      }

      const destTras = mundoALocalCuerpo(bordeLejanoX, yApoyoMundo + 2 * esc);
      const ikBTras = resolverIK2Huesos(
        RIG.hombroTrasX,
        RIG.hombroTrasY,
        RIG.largoBrazo,
        RIG.largoAntebrazo,
        destTras.x,
        destTras.y,
        { tipo: 'brazo' }
      );
      poseActual.brazoTrasDeg = ikBTras.angSupDeg;
      poseActual.codoTrasDeg = ikBTras.flexDeg;
    }
  }

  /** Calcula sockets deterministas de ambas manos en coordenadas del mundo SVG. */
  function obtenerSocketsMano() {
    const flipX = estado.mirar >= 0 ? 1 : -1;

    function calcularSocketBrazo(homX, homY, brazoDeg, codoDeg, colorPielMano) {
      const bDeg = clamp(brazoDeg, -165, 65);
      const cDeg = clamp(codoDeg, 0, 145);
      const radSup = bDeg * GRADOS_A_RAD;
      const radInf = (bDeg - cDeg) * GRADOS_A_RAD;
      const codoX = homX - RIG.largoBrazo * Math.sin(radSup);
      const codoY = homY + RIG.largoBrazo * Math.cos(radSup);
      const manoLocalX = codoX - RIG.largoAntebrazo * Math.sin(radInf);
      const manoLocalY = codoY + RIG.largoAntebrazo * Math.cos(radInf);
      const mundo = localCuerpoAMundo(manoLocalX, manoLocalY);
      const angLocalDeg = bDeg - cDeg;
      const angMundo = (angLocalDeg + poseActual.cuerpoRot) * flipX + estado.rot;
      return {
        x: Number(mundo.x.toFixed(2)),
        y: Number(mundo.y.toFixed(2)),
        ang: Number(angMundo.toFixed(2)),
        angDeg: Number(angMundo.toFixed(2)),
        angLocalDeg: Number(angLocalDeg.toFixed(2)),
        flipX,
        escala: estado.escala,
        colorPiel: colorPielMano,
      };
    }

    const manoCercana = calcularSocketBrazo(
      RIG.hombroDelX,
      RIG.hombroDelY,
      poseActual.brazoDelDeg,
      poseActual.codoDelDeg,
      colPiel
    );
    const manoLejana = calcularSocketBrazo(
      RIG.hombroTrasX,
      RIG.hombroTrasY,
      poseActual.brazoTrasDeg,
      poseActual.codoTrasDeg,
      colPielTras
    );

    return {
      manoDer: { ...manoCercana },
      manoIzq: { ...manoLejana },
      manoCercana,
      manoLejana,
    };
  }

  function expresion(tipo = 'neutral') {
    // Restaurar valores base de ojos, pupilas, párpados y ojeras
    escleraIzq.setAttribute('opacity', '1');
    escleraDer.setAttribute('opacity', '1');
    ojoIzq.setAttribute('opacity', '1');
    ojoDer.setAttribute('opacity', '1');
    brilloIzq.setAttribute('opacity', '1');
    brilloDer.setAttribute('opacity', '1');
    ojoIzq.setAttribute('cx', '-8.8');
    ojoIzq.setAttribute('cy', '-2');
    ojoIzq.setAttribute('r', '4.2');
    ojoDer.setAttribute('cx', '15.2');
    ojoDer.setAttribute('cy', '-2');
    ojoDer.setAttribute('r', '4.2');
    brilloIzq.setAttribute('cx', '-7.2');
    brilloIzq.setAttribute('cy', '-4.2');
    brilloDer.setAttribute('cx', '16.8');
    brilloDer.setAttribute('cy', '-4.2');
    parpadoIzq.setAttribute('opacity', '0');
    parpadoDer.setAttribute('opacity', '0');
    parpadoIzq.setAttribute('fill', colPiel);
    parpadoDer.setAttribute('fill', colPiel);
    ojeraIzq.setAttribute('opacity', '0');
    ojeraDer.setAttribute('opacity', '0');
    boca.setAttribute('fill', 'none');
    boca.setAttribute('stroke-width', '3.5');
    lengua.setAttribute('opacity', '0');

    if (tipo === 'furioso' || tipo === 'molesto') {
      cejaIzq.setAttribute('y1', '-15');
      cejaIzq.setAttribute('y2', '-8');
      cejaDer.setAttribute('y1', '-8');
      cejaDer.setAttribute('y2', '-15');
      boca.setAttribute('d', tipo === 'furioso' ? 'M-8 16 Q4 7 16 16 Z' : 'M-6 17 Q4 11 14 17');
      if (tipo === 'furioso') boca.setAttribute('fill', '#FFFFFF');
    } else if (tipo === 'shock' || tipo === 'sorpresa') {
      ojoIzq.setAttribute('r', '6.2');
      ojoDer.setAttribute('r', '6.2');
      cejaIzq.setAttribute('y1', '-18');
      cejaIzq.setAttribute('y2', '-18');
      cejaDer.setAttribute('y1', '-18');
      cejaDer.setAttribute('y2', '-18');
      boca.setAttribute('d', 'M-5 14 A9 11 0 1 0 13 14 A9 11 0 1 0 -5 14 Z');
      boca.setAttribute('fill', '#2B1B1B');
    } else if (tipo === 'incomodo') {
      cejaIzq.setAttribute('y1', '-10');
      cejaIzq.setAttribute('y2', '-15');
      cejaDer.setAttribute('y1', '-15');
      cejaDer.setAttribute('y2', '-10');
      boca.setAttribute('d', 'M-8 15 Q-2 11 4 15 Q10 19 16 14');
    } else if (tipo === 'feliz' || tipo === 'alegre' || tipo === 'celebrar') {
      ojoIzq.setAttribute('r', '4.3');
      ojoDer.setAttribute('r', '4.3');
      cejaIzq.setAttribute('y1', '-15');
      cejaIzq.setAttribute('y2', '-16');
      cejaDer.setAttribute('y1', '-16');
      cejaDer.setAttribute('y2', '-15');
      boca.setAttribute('d', 'M-11 12 Q4 26 19 12 Z');
      boca.setAttribute('fill', '#FFFFFF');
    } else if (tipo === 'alivio') {
      // Ojos cerrados en arco suave de paz y descanso (nunca susto)
      escleraIzq.setAttribute('opacity', '0');
      escleraDer.setAttribute('opacity', '0');
      ojoIzq.setAttribute('opacity', '0');
      ojoDer.setAttribute('opacity', '0');
      brilloIzq.setAttribute('opacity', '0');
      brilloDer.setAttribute('opacity', '0');
      parpadoIzq.setAttribute('d', 'M -17 -1 Q -10 -7 -3 -1');
      parpadoDer.setAttribute('d', 'M 7 -1 Q 14 -7 21 -1');
      parpadoIzq.setAttribute('fill', 'none');
      parpadoDer.setAttribute('fill', 'none');
      parpadoIzq.setAttribute('opacity', '1');
      parpadoDer.setAttribute('opacity', '1');
      cejaIzq.setAttribute('y1', '-13');
      cejaIzq.setAttribute('y2', '-15');
      cejaDer.setAttribute('y1', '-15');
      cejaDer.setAttribute('y2', '-13');
      boca.setAttribute('d', 'M -7 14 Q 4 21 15 14');
    } else if (tipo === 'cansado') {
      // Párpados pesados a media altura + ojeras sutiles + cejas caídas
      ojoIzq.setAttribute('cy', '-0.5');
      ojoDer.setAttribute('cy', '-0.5');
      brilloIzq.setAttribute('cy', '-2.2');
      brilloDer.setAttribute('cy', '-2.2');
      parpadoIzq.setAttribute('d', 'M -17 -10 L -3 -10 L -3 -1 Q -10 1 -17 -2 Z');
      parpadoDer.setAttribute('d', 'M 7 -10 L 21 -10 L 21 -2 Q 14 1 7 -1 Z');
      parpadoIzq.setAttribute('opacity', '1');
      parpadoDer.setAttribute('opacity', '1');
      ojeraIzq.setAttribute('opacity', '0.58');
      ojeraDer.setAttribute('opacity', '0.58');
      cejaIzq.setAttribute('y1', '-10');
      cejaIzq.setAttribute('y2', '-13');
      cejaDer.setAttribute('y1', '-13');
      cejaDer.setAttribute('y2', '-10');
      boca.setAttribute('d', 'M -7 17 Q 4 14 14 17');
    } else if (tipo === 'pensativo') {
      // Mirada ligeramente arriba/adelante + cejas asimétricas + boca concentrada
      ojoIzq.setAttribute('cx', '-7.2');
      ojoIzq.setAttribute('cy', '-4.2');
      ojoDer.setAttribute('cx', '16.8');
      ojoDer.setAttribute('cy', '-4.2');
      brilloIzq.setAttribute('cx', '-5.8');
      brilloIzq.setAttribute('cy', '-6.0');
      brilloDer.setAttribute('cx', '18.2');
      brilloDer.setAttribute('cy', '-6.0');
      parpadoIzq.setAttribute('d', 'M -17 -10 L -3 -10 L -3 -5.5 L -17 -5.5 Z');
      parpadoDer.setAttribute('d', 'M 7 -10 L 21 -10 L 21 -6.5 L 7 -6.5 Z');
      parpadoIzq.setAttribute('opacity', '0.88');
      parpadoDer.setAttribute('opacity', '0.88');
      cejaIzq.setAttribute('y1', '-11');
      cejaIzq.setAttribute('y2', '-13');
      cejaDer.setAttribute('y1', '-16');
      cejaDer.setAttribute('y2', '-14');
      boca.setAttribute('d', 'M -4 16 Q 5 13.5 14 16');
    } else if (tipo === 'dolor') {
      cejaIzq.setAttribute('y1', '-9');
      cejaIzq.setAttribute('y2', '-14');
      cejaDer.setAttribute('y1', '-14');
      cejaDer.setAttribute('y2', '-9');
      boca.setAttribute('d', 'M-9 18 Q4 9 17 18');
    } else {
      cejaIzq.setAttribute('y1', '-12');
      cejaIzq.setAttribute('y2', '-12');
      cejaDer.setAttribute('y1', '-12');
      cejaDer.setAttribute('y2', '-12');
      boca.setAttribute('d', 'M-6 14 Q4 18 14 14');
    }
  }

  reiniciarPoseBase();
  aplicarPoseDOM();
  expresion(expresionInicial);
  aplicarRaiz();

  return {
    raiz,
    poner(opts = {}) {
      Object.assign(estado, opts);
      aplicarRaiz();
    },
    expresion,
    obtenerSocketsMano,
    caminar(t, { velocidad = 8.5, amplitud = 28 } = {}) {
      reiniciarPoseBase();
      const fase = t * velocidad;
      const f = Math.sin(fase);
      const fCos = Math.cos(fase);
      const rebote = Math.abs(fCos) * 7;

      poseActual.cuerpoY = -rebote;
      poseActual.cuerpoRot = 3.2 + Math.sin(fase * 2) * 1.1;

      // Piernas con flexión real de rodilla en fase de balanceo (nunca rígidas)
      poseActual.musloDelDeg = f * amplitud;
      poseActual.rodillaDelDeg = Math.max(4, Math.max(0, -fCos) * 44 + Math.max(0, f) * 14);
      poseActual.pieDelDeg = -poseActual.musloDelDeg * 0.25;

      poseActual.musloTrasDeg = -f * amplitud;
      poseActual.rodillaTrasDeg = Math.max(4, Math.max(0, fCos) * 44 + Math.max(0, -f) * 14);
      poseActual.pieTrasDeg = -poseActual.musloTrasDeg * 0.25;

      // Brazos en contrafase con flexión natural de codo
      poseActual.brazoDelDeg = -f * amplitud * 0.85;
      poseActual.codoDelDeg = 18 + Math.max(0, f) * 24;
      poseActual.brazoTrasDeg = f * amplitud * 0.85;
      poseActual.codoTrasDeg = 18 + Math.max(0, -f) * 24;

      poseActual.cabezaRot = f * 2.8;
      aplicarPoseDOM();
    },
    pelear(t, { rol = 'atacante', tImpacto = 0.55 } = {}) {
      reiniciarPoseBase();
      if (rol === 'atacante') {
        const pPrep = tramo(t, Math.max(0, tImpacto - 0.28), tImpacto - 0.06, ease.inOut);
        const pGolpe = tramo(t, tImpacto - 0.06, tImpacto + 0.08, ease.out);
        const pRec = tramo(t, tImpacto + 0.14, tImpacto + 0.45, ease.inOut);
        poseActual.cuerpoX = -10 * pPrep + 32 * pGolpe - 14 * pRec;
        poseActual.cuerpoRot = -6 * pPrep + 14 * pGolpe - 6 * pRec;
        poseActual.brazoDelDeg = -35 + pPrep * 55 - pGolpe * 115 + pRec * 45;
        poseActual.codoDelDeg = clamp(82 * pPrep - 74 * pGolpe + 48 * pRec + 14, 6, 120);
        poseActual.brazoTrasDeg = -45 + pGolpe * 35;
        poseActual.codoTrasDeg = 72;
        poseActual.musloDelDeg = -18 - pGolpe * 14;
        poseActual.rodillaDelDeg = 22 + pGolpe * 14;
        poseActual.musloTrasDeg = 20 + pGolpe * 12;
        poseActual.rodillaTrasDeg = 16;
        expresion('furioso');
      } else {
        const pHit = tramo(t, tImpacto, tImpacto + 0.14, ease.out);
        const pContra = tramo(t, tImpacto + 0.25, tImpacto + 0.55, ease.inOut);
        poseActual.cuerpoX = -26 * pHit + 18 * pContra;
        poseActual.cuerpoRot = -16 * pHit + 14 * pContra;
        poseActual.cabezaX = -8 * pHit;
        poseActual.cabezaRot = -20 * pHit + 14 * pContra;
        poseActual.brazoDelDeg = -55 + 40 * pHit - 70 * pContra;
        poseActual.codoDelDeg = clamp(68 - 25 * pHit + 18 * pContra, 10, 115);
        poseActual.brazoTrasDeg = -30 - 35 * pHit;
        poseActual.codoTrasDeg = 55;
        poseActual.musloDelDeg = -16;
        poseActual.rodillaDelDeg = 24;
        poseActual.musloTrasDeg = 20;
        poseActual.rodillaTrasDeg = 18;
        expresion(pHit > 0.2 && pContra < 0.5 ? 'dolor' : 'furioso');
      }
      aplicarPoseDOM();
    },
    reaccionar(t, opciones = {}) {
      let opts = opciones;
      if (opts !== undefined && (typeof opts !== 'object' || opts === null || Array.isArray(opts))) {
        advertirContratoPersonaje(
          `reaccionar_firma_${id}_${typeof opts}_${String(opts)}`,
          `Contrato inválido en crearPersonajeCine("${id}").reaccionar(t, opciones): se recibió ${typeof opts} (${JSON.stringify(opts)}) en lugar de un objeto { expresion, tInicio }. Corrige el beat.`
        );
        opts = typeof opts === 'string' ? { expresion: opts } : {};
      }
      reiniciarPoseBase();
      const {
        expresion: exp = 'shock',
        tInicio = 0.15,
        socketAsiento = null,
        socketSuperficie = null,
        sueloY = null,
      } = opts || {};
      const p = tramo(t, tInicio, tInicio + 0.22, ease.out);
      const salto = Math.sin(p * Math.PI) * 12;
      poseActual.cuerpoY = -salto;
      poseActual.brazoDelDeg = -64 * p;
      poseActual.codoDelDeg = 16 + 52 * p;
      poseActual.brazoTrasDeg = 56 * p;
      poseActual.codoTrasDeg = 16 + 44 * p;
      poseActual.musloDelDeg = -8 * p;
      poseActual.rodillaDelDeg = 14 * p;
      poseActual.musloTrasDeg = 6 * p;
      poseActual.rodillaTrasDeg = 12 * p;
      poseActual.cabezaRot = Math.sin(t * 14) * 3 * p;
      if (socketAsiento || socketSuperficie) {
        aplicarAnclajeAsientoYSuperficie({ socketAsiento, socketSuperficie, sueloY, manoDelLibre: true });
        poseActual.cuerpoY -= salto * 0.5;
      }
      expresion(p > 0.15 ? exp : 'neutral');
      aplicarPoseDOM();
    },
    hablar(
      t,
      {
        intensidad = 1.0,
        expresion: exp = 'neutral',
        palabras = null,
        semilla = 1,
        socketAsiento = null,
        socketSuperficie = null,
        sueloY = null,
      } = {}
    ) {
      reiniciarPoseBase();
      let hablandoAhora = true;
      let energiaPalabra = 1.0;
      if (Array.isArray(palabras) && palabras.length > 0) {
        hablandoAhora = false;
        for (let i = 0; i < palabras.length; i += 1) {
          const pal = palabras[i];
          if (t >= pal.t0 - 0.03 && t <= pal.t1 + 0.03) {
            hablandoAhora = true;
            const u = clamp((t - pal.t0) / Math.max(0.06, pal.t1 - pal.t0), 0, 1);
            energiaPalabra = Math.sin(u * Math.PI);
            break;
          }
        }
      }
      const m = evaluarMicroActing(t, { semilla, hablando: hablandoAhora, intensidad });
      const pulso = hablandoAhora ? m.pulsoHabla * (0.45 + 0.55 * energiaPalabra) : 0;
      const { sx, sy } = calcularSquashStretch(pulso * 0.04 * intensidad);

      poseActual.cuerpoY = m.respiracionY * 0.8;
      poseActual.cuerpoRot = m.inclinacionRot * 0.9;
      poseActual.cuerpoSx = sx;
      poseActual.cuerpoSy = sy;
      poseActual.brazoDelDeg = -22 - pulso * 34 * intensidad;
      poseActual.codoDelDeg = 32 + pulso * 36 * intensidad;
      poseActual.brazoTrasDeg = 14 + Math.sin(t * 5.2 + semilla) * (hablandoAhora ? 18 : 6) * intensidad;
      poseActual.codoTrasDeg = 28 + Math.abs(Math.cos(t * 4.1 + semilla)) * 22 * intensidad;
      poseActual.cabezaRot = m.inclinacionRot * 2.4 + pulso * 3;

      if (socketAsiento || socketSuperficie) {
        aplicarAnclajeAsientoYSuperficie({
          socketAsiento,
          socketSuperficie,
          sueloY,
          respiracion: m.respiracionY * 0.6,
          manoDelLibre: hablandoAhora,
        });
      }

      expresion(exp);
      if (hablandoAhora && pulso > 0.25) {
        abrirBoca(pulso);
      }
      aplicarPoseDOM();
    },
    senalar(t, { tInicio = 0.1, expresion: exp = 'sorpresa' } = {}) {
      reiniciarPoseBase();
      const p = tramo(t, tInicio, tInicio + 0.28, ease.back);
      const ft = calcularFollowThrough(t, tInicio + 0.2, { amplitud: 5, frecuencia: 12 });
      poseActual.cuerpoX = 5 * p;
      poseActual.cuerpoRot = 3 * p;
      poseActual.brazoDelDeg = -76 * p + ft;
      poseActual.codoDelDeg = 14 - 8 * p;
      poseActual.brazoTrasDeg = 14 * p;
      poseActual.codoTrasDeg = 26 * p;
      poseActual.musloDelDeg = -6 * p;
      poseActual.rodillaDelDeg = 10 * p;
      poseActual.cabezaRot = -4 * p + ft * 0.25;
      expresion(p > 0.2 ? exp : 'neutral');
      aplicarPoseDOM();
    },
    pensar(t, { tInicio = 0.08, semilla = 3, expresion: exp = 'pensativo' } = {}) {
      reiniciarPoseBase();
      const p = tramo(t, tInicio, tInicio + 0.32, ease.inOut);
      const m = evaluarMicroActing(t, { semilla, intensidad: 0.7 });
      poseActual.cuerpoY = m.respiracionY * 0.7;
      poseActual.cuerpoRot = -3 * p;
      // Mano delantera sube articulando el codo cerca del mentón
      poseActual.brazoDelDeg = -34 * p + m.inclinacionRot;
      poseActual.codoDelDeg = 16 + 104 * p;
      poseActual.brazoTrasDeg = 18 * p;
      poseActual.codoTrasDeg = 46 * p;
      poseActual.cabezaRot = -8 * p + m.inclinacionRot * 1.4;
      expresion(exp);
      aplicarPoseDOM();
    },
    celebrar(t, { tInicio = 0.1, expresion: exp = 'feliz' } = {}) {
      reiniciarPoseBase();
      const p = tramo(t, tInicio, tInicio + 0.55, ease.lineal);
      const salto = Math.sin(p * Math.PI) * 26;
      const energia = p < 0.18 ? -0.14 : p < 0.6 ? 0.14 : -0.1 * (1 - p);
      const { sx, sy } = calcularSquashStretch(energia);
      const ondaBrazos = Math.sin(t * 10) * 8;
      poseActual.cuerpoY = -salto;
      poseActual.cuerpoSx = sx;
      poseActual.cuerpoSy = sy;
      poseActual.brazoDelDeg = -124 + ondaBrazos;
      poseActual.codoDelDeg = 22 + Math.abs(Math.sin(t * 10)) * 12;
      poseActual.brazoTrasDeg = 60 - ondaBrazos * 0.5;
      poseActual.codoTrasDeg = 26;
      poseActual.musloDelDeg = -14 * Math.sin(p * Math.PI);
      poseActual.rodillaDelDeg = 28 * Math.sin(p * Math.PI);
      poseActual.musloTrasDeg = 10 * Math.sin(p * Math.PI);
      poseActual.rodillaTrasDeg = 24 * Math.sin(p * Math.PI);
      poseActual.cabezaRot = Math.sin(t * 9) * 5;
      expresion(exp);
      aplicarPoseDOM();
    },
    frustrarse(t, { tInicio = 0.1, semilla = 5 } = {}) {
      reiniciarPoseBase();
      const p = tramo(t, tInicio, tInicio + 0.38, ease.inOut);
      const m = evaluarMicroActing(t, { semilla, intensidad: 1.2 });
      const { sx, sy } = calcularSquashStretch(-0.08 * p);
      poseActual.cuerpoY = 8 * p + m.respiracionY;
      poseActual.cuerpoSx = sx;
      poseActual.cuerpoSy = sy;
      poseActual.brazoDelDeg = 14 * p;
      poseActual.codoDelDeg = 24 * p;
      poseActual.brazoTrasDeg = -14 * p;
      poseActual.codoTrasDeg = 22 * p;
      poseActual.musloDelDeg = -10 * p;
      poseActual.rodillaDelDeg = 18 * p;
      poseActual.musloTrasDeg = 8 * p;
      poseActual.rodillaTrasDeg = 14 * p;
      poseActual.cabezaY = RIG.cabezaY + 8 * p;
      poseActual.cabezaRot = 16 * p + m.inclinacionRot;
      expresion(p > 0.25 ? 'molesto' : 'incomodo');
      aplicarPoseDOM();
    },
    /**
     * Pose sentada determinista, compatible con `socketAsiento` y `socketSuperficie` vía IK.
     */
    sentado(
      t,
      {
        socketAsiento = null,
        socketSuperficie = null,
        sueloY = null,
        expresion: exp = 'neutral',
        semilla = 1,
      } = {}
    ) {
      reiniciarPoseBase();
      const resp = Math.sin(t * 2.1 + semilla);
      poseActual.cuerpoRot = 2.0 + resp * 0.8;
      poseActual.brazoDelDeg = -12 + resp * 1.8;
      poseActual.codoDelDeg = 72;
      poseActual.brazoTrasDeg = -8 + resp * 1.4;
      poseActual.codoTrasDeg = 66;
      poseActual.cabezaRot = resp * 1.5;

      aplicarAnclajeAsientoYSuperficie({
        socketAsiento,
        socketSuperficie,
        sueloY,
        respiracion: resp,
      });
      expresion(exp);
      aplicarPoseDOM();
    },
    /**
     * Postura relajada/recostada o respirando en paz. Usa expresión `'alivio'` por defecto (nunca susto).
     */
    descansar(
      t,
      {
        expresion: exp = 'alivio',
        modo = 'respirar',
        socketAsiento = null,
        socketSuperficie = null,
        sueloY = null,
        semilla = 2,
      } = {}
    ) {
      reiniciarPoseBase();
      const resp = Math.sin(t * 1.65 + semilla);
      const exhalar = (resp + 1) * 0.5;

      if (socketAsiento || modo === 'sentado' || modo === 'recostado') {
        const incl = modo === 'recostado' ? -11 : -6;
        poseActual.cuerpoRot = incl + resp * 1.2;
        poseActual.brazoDelDeg = 12 + resp * 2.5;
        poseActual.codoDelDeg = 46 + exhalar * 8;
        poseActual.brazoTrasDeg = 16 - resp * 2.0;
        poseActual.codoTrasDeg = 42 + exhalar * 6;
        poseActual.cabezaRot = -5 + resp * 2.2;
        aplicarAnclajeAsientoYSuperficie({
          socketAsiento,
          socketSuperficie,
          sueloY,
          respiracion: resp * 1.4,
        });
      } else {
        poseActual.cuerpoY = 2 + resp * 2.4;
        poseActual.cuerpoRot = -2.2 + resp * 1.0;
        poseActual.brazoDelDeg = 6 + resp * 2.2;
        poseActual.codoDelDeg = 28 + exhalar * 8;
        poseActual.brazoTrasDeg = 10 - resp * 1.8;
        poseActual.codoTrasDeg = 26 + exhalar * 6;
        poseActual.musloDelDeg = -6;
        poseActual.rodillaDelDeg = 12;
        poseActual.musloTrasDeg = 7;
        poseActual.rodillaTrasDeg = 10;
        poseActual.cabezaRot = -3.5 + resp * 2.4;
      }
      expresion(exp);
      aplicarPoseDOM();
    },
    /**
     * Ciclo determinista mano-boca articulando codo vía IK y masticación,
     * compatible con `socketAsiento` y `socketSuperficie`.
     */
    comer(
      t,
      {
        socketAsiento = null,
        socketSuperficie = null,
        sueloY = null,
        expresion: exp = 'feliz',
        velocidad = 2.2,
        semilla = 3,
      } = {}
    ) {
      reiniciarPoseBase();
      const resp = Math.sin(t * 2.0 + semilla);
      const ciclo = ((t * velocidad * 0.35) % 1 + 1) % 1;
      // 0..0.38 sube mano a la boca, 0.38..0.52 bocado, 0.52..0.76 baja al plato, 0.76..1.0 mastica
      const pSubir = tramo(ciclo, 0.0, 0.36, ease.inOut);
      const pBajar = tramo(ciclo, 0.5, 0.78, ease.inOut);
      const qBoca = clamp(pSubir * (1 - pBajar), 0, 1);
      const masticando = ciclo >= 0.44 && ciclo <= 0.96;

      poseActual.cuerpoRot = 4.0 + qBoca * 2.5 + resp * 0.6;
      poseActual.cabezaRot = 4 * qBoca + (masticando ? Math.sin(t * 14) * 1.8 : 0);

      aplicarAnclajeAsientoYSuperficie({
        socketAsiento,
        socketSuperficie,
        sueloY,
        respiracion: resp,
        manoDelLibre: true,
      });

      // Punto plato (sobre socketSuperficie o altura cómoda frente al pecho) y punto boca en espacio local
      let platoX = 48;
      let platoY = -104;
      if (socketSuperficie && Number.isFinite(socketSuperficie.y)) {
        const esc = Math.max(0.05, Math.abs(estado.escala) || 1);
        const flipX = estado.mirar >= 0 ? 1 : -1;
        const pxMundo = Number.isFinite(socketSuperficie.x) ? socketSuperficie.x : estado.x + flipX * 54 * esc;
        const localPlato = mundoALocalCuerpo(pxMundo, socketSuperficie.y - 8 * esc);
        platoX = clamp(localPlato.x, 18, 66);
        platoY = clamp(localPlato.y, -150, -82);
      }
      const bocaX = 16;
      const bocaY = RIG.cabezaY + 18;
      const destX = platoX + (bocaX - platoX) * qBoca;
      const destY = platoY + (bocaY - platoY) * qBoca - Math.sin(qBoca * Math.PI) * 8;

      const ikComer = resolverIK2Huesos(
        RIG.hombroDelX,
        RIG.hombroDelY,
        RIG.largoBrazo,
        RIG.largoAntebrazo,
        destX,
        destY,
        { tipo: 'brazo' }
      );
      poseActual.brazoDelDeg = ikComer.angSupDeg;
      poseActual.codoDelDeg = ikComer.flexDeg;

      if (!socketSuperficie) {
        poseActual.brazoTrasDeg = -14;
        poseActual.codoTrasDeg = 76;
      }

      expresion(exp);
      // Apertura de bocado / masticación determinista
      if (qBoca > 0.72) {
        abrirBoca(0.7);
      } else if (masticando) {
        const masc = Math.abs(Math.sin(t * 13));
        const yInf = 16 + masc * 5;
        boca.setAttribute('d', `M -6 15 Q 4 ${yInf.toFixed(1)} 14 15`);
        boca.setAttribute('fill', 'none');
      }
      aplicarPoseDOM();
    },
    /**
     * Postura de empuje físico: torso inclinado hacia adelante, piernas en apoyo con rodillas flexionadas
     * y pie trasero anclado sobre `sueloY` haciendo palanca vía IK, con ambos brazos empujando al frente.
     */
    empujar(t, { intensidad = 1.0, expresion: exp = 'molesto', semilla = 4 } = {}) {
      reiniciarPoseBase();
      const temblor = Math.sin(t * 18 + semilla) * 1.8 * intensidad;
      const empuje = Math.sin(t * 3.8 + semilla) * 0.5 + 0.5;

      poseActual.cuerpoX = 8 + empuje * 5 * intensidad;
      poseActual.cuerpoY = 12 + empuje * 2.5;
      poseActual.cuerpoRot = 16 + empuje * 3.5 * intensidad;

      // Convertir puntos de apoyo del suelo (y = -8 en espacio raíz -> suela sobre sueloY) a espacio local de `cuerpo`
      const rInv = -poseActual.cuerpoRot * GRADOS_A_RAD;
      const cosI = Math.cos(rInv);
      const sinI = Math.sin(rInv);
      const raizALocalCuerpo = (rx, ry) => {
        const dx = rx - poseActual.cuerpoX;
        const dy = (ry - poseActual.cuerpoY) - RIG.pivoteCuerpoY;
        return {
          x: dx * cosI - dy * sinI,
          y: RIG.pivoteCuerpoY + dx * sinI + dy * cosI,
        };
      };

      // Pierna delantera flexionada cargando peso y pie apoyado plano en sueloY
      const destPieDel = raizALocalCuerpo(26 + empuje * 3, -8);
      const ikPDel = resolverIK2Huesos(
        RIG.caderaDelX,
        RIG.caderaDelY,
        RIG.largoMuslo,
        RIG.largoPantorrilla,
        destPieDel.x,
        destPieDel.y,
        { tipo: 'pierna' }
      );
      poseActual.musloDelDeg = ikPDel.angSupDeg;
      poseActual.rodillaDelDeg = ikPDel.flexDeg;
      poseActual.pieDelDeg = -(poseActual.cuerpoRot + ikPDel.angSupDeg + ikPDel.flexDeg);

      // Pierna trasera extendida haciendo palanca con pie apoyado sobre sueloY (cero flotación)
      const destPieTras = raizALocalCuerpo(-32 - empuje * 4, -8);
      const ikPTras = resolverIK2Huesos(
        RIG.caderaTrasX,
        RIG.caderaTrasY,
        RIG.largoMuslo,
        RIG.largoPantorrilla,
        destPieTras.x,
        destPieTras.y,
        { tipo: 'pierna' }
      );
      poseActual.musloTrasDeg = ikPTras.angSupDeg;
      poseActual.rodillaTrasDeg = ikPTras.flexDeg;
      // Apoyo firme con leve empuje de punta hacia adelante sobre sueloY
      poseActual.pieTrasDeg = -(poseActual.cuerpoRot + ikPTras.angSupDeg + ikPTras.flexDeg) + 8;

      // Ambos brazos proyectados al frente empujando
      poseActual.brazoDelDeg = -84 - empuje * 8 + temblor;
      poseActual.codoDelDeg = 22 - empuje * 10;
      poseActual.brazoTrasDeg = -76 - empuje * 6 - temblor * 0.7;
      poseActual.codoTrasDeg = 28 - empuje * 8;

      poseActual.cabezaRot = -10 + temblor * 0.5;
      expresion(exp);
      aplicarPoseDOM();
    },
  };
}
