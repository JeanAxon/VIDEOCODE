// Sistema de Acabado Visual, Iluminación 2D, Profundidad (DoF) y Paletas por Emoción (@libreria/papel2d/acabado2d.js).
// 100 % determinista (basado solo en t, p y semilla vía hash01). Calibrado para pasar QA de saturación y contraste.
import { C, esColorOscuro } from './papel2d.js';
import { hash01, lim, mezcla, respirarSutil } from './fx2d.js';
import { asegurarSVG, crearGrupoPapel, posicionarGrupo, svgEl } from './svgPapel.js';

/**
 * 10 paletas cinematográficas por emoción/acto para Papel 2D y Cine 2D.
 * Evitan blanco puro (#FFFFFF) y negro puro (#000000) en masas grandes para mantener
 * saturación (0.17–0.42) y contraste global (<= 0.25) dentro de rango QA con acabado ilustrado.
 */
export const PALETAS_EMOCION = Object.freeze({
  cotidiano_calido: Object.freeze({
    nombre: 'cotidiano_calido',
    esOscuro: false,
    fondo: '#F6E7D4',
    fondoAlto: '#FBEFD9',
    fondoBajo: '#EACCAE',
    fondoSecundario: '#EFE0C9',
    papel: '#FFF9F0',
    superficie: '#F8EFE2',
    superficieLuz: '#FFFBF5',
    superficieSombra: '#DFC7AC',
    tinta: '#261C18',
    tintaSuave: '#6B5548',
    borde: '#2E221D',
    acento: '#E06D2B',
    acentoLuz: '#F59A5B',
    acentoSombra: '#A84815',
    acentoSecundario: '#2B7A78',
    alerta: '#D94336',
    exito: '#2A9D68',
    luzClave: '#FFF2CC',
    luzBorde: '#FFE0A3',
    sombraTinte: '#4A2C2A',
    halftone: 'rgba(46,34,29,0.09)',
    vigneta: 0.2,
    opacidadGrano: 0.055,
  }),
  tension_urbana: Object.freeze({
    nombre: 'tension_urbana',
    esOscuro: false,
    fondo: '#CBD6E2',
    fondoAlto: '#DCE5EE',
    fondoBajo: '#9EB0C4',
    fondoSecundario: '#B7C6D6',
    papel: '#F2F5F9',
    superficie: '#E3EAF2',
    superficieLuz: '#F6F9FC',
    superficieSombra: '#9DB0C5',
    tinta: '#182230',
    tintaSuave: '#485A70',
    borde: '#1E2A3A',
    acento: '#D95D39',
    acentoLuz: '#F28B6B',
    acentoSombra: '#9E3A1E',
    acentoSecundario: '#3C5A99',
    alerta: '#D63B3B',
    exito: '#2E8B6E',
    luzClave: '#E8F1FA',
    luzBorde: '#FFD2A6',
    sombraTinte: '#1B2845',
    halftone: 'rgba(24,34,48,0.10)',
    vigneta: 0.28,
    opacidadGrano: 0.065,
  }),
  alerta_critica: Object.freeze({
    nombre: 'alerta_critica',
    esOscuro: true,
    fondo: '#2A1620',
    fondoAlto: '#3D1E2B',
    fondoBajo: '#1C0E16',
    fondoSecundario: '#361926',
    papel: '#3D222E',
    superficie: '#452432',
    superficieLuz: '#5E3445',
    superficieSombra: '#231018',
    tinta: '#F7EDE8',
    tintaSuave: '#D4B6BC',
    borde: '#F28F79',
    acento: '#F0544F',
    acentoLuz: '#FF867C',
    acentoSombra: '#A82925',
    acentoSecundario: '#F4A259',
    alerta: '#FF5A52',
    exito: '#43B581',
    luzClave: '#FF8A65',
    luzBorde: '#FFD180',
    sombraTinte: '#12070C',
    halftone: 'rgba(247,237,232,0.08)',
    vigneta: 0.34,
    opacidadGrano: 0.07,
  }),
  revelacion_editorial: Object.freeze({
    nombre: 'revelacion_editorial',
    esOscuro: false,
    fondo: '#D9D2F2',
    fondoAlto: '#EAE4FA',
    fondoBajo: '#BEB4E6',
    fondoSecundario: '#CBC2EC',
    papel: '#F9F7FE',
    superficie: '#EDE8FA',
    superficieLuz: '#FAF8FF',
    superficieSombra: '#B6A9DF',
    tinta: '#1E1636',
    tintaSuave: '#534775',
    borde: '#261B47',
    acento: '#6C3CE9',
    acentoLuz: '#9772F5',
    acentoSombra: '#4620A8',
    acentoSecundario: '#E67E22',
    alerta: '#D93B58',
    exito: '#1F9D75',
    luzClave: '#FFF4D6',
    luzBorde: '#FFE08A',
    sombraTinte: '#2A1B54',
    halftone: 'rgba(30,22,54,0.09)',
    vigneta: 0.22,
    opacidadGrano: 0.055,
  }),
  alivio_solucion: Object.freeze({
    nombre: 'alivio_solucion',
    esOscuro: false,
    fondo: '#CBEAD9',
    fondoAlto: '#E2F5EA',
    fondoBajo: '#A6D8BE',
    fondoSecundario: '#BCE2CD',
    papel: '#F5FCF8',
    superficie: '#E6F6ED',
    superficieLuz: '#F7FDF9',
    superficieSombra: '#9BCDB2',
    tinta: '#142920',
    tintaSuave: '#3F6655',
    borde: '#19362A',
    acento: '#1B9E62',
    acentoLuz: '#48C78B',
    acentoSombra: '#106B41',
    acentoSecundario: '#2B6CB0',
    alerta: '#D9483B',
    exito: '#19A866',
    luzClave: '#F2FFE9',
    luzBorde: '#C6F6D5',
    sombraTinte: '#163D30',
    halftone: 'rgba(20,41,32,0.09)',
    vigneta: 0.18,
    opacidadGrano: 0.05,
  }),
  nocturno_cine: Object.freeze({
    nombre: 'nocturno_cine',
    esOscuro: true,
    fondo: '#172336',
    fondoAlto: '#24354F',
    fondoBajo: '#0F1826',
    fondoSecundario: '#1D2C42',
    papel: '#24344D',
    superficie: '#293B57',
    superficieLuz: '#3C5375',
    superficieSombra: '#111A29',
    tinta: '#EDF3FA',
    tintaSuave: '#A8BCD4',
    borde: '#7FA1C7',
    acento: '#F2A93B',
    acentoLuz: '#FFCA6B',
    acentoSombra: '#B87616',
    acentoSecundario: '#47B5B0',
    alerta: '#E85D56',
    exito: '#3CC48C',
    luzClave: '#FFD27D',
    luzBorde: '#7ED6DF',
    sombraTinte: '#09101C',
    halftone: 'rgba(237,243,250,0.07)',
    vigneta: 0.34,
    opacidadGrano: 0.07,
  }),
  pasado_memoria: Object.freeze({
    nombre: 'pasado_memoria',
    esOscuro: false,
    fondo: '#E5D5BE',
    fondoAlto: '#EFE3D1',
    fondoBajo: '#CEB696',
    fondoSecundario: '#DAC6AA',
    papel: '#F7EFE2',
    superficie: '#EFE2CE',
    superficieLuz: '#FBF5EA',
    superficieSombra: '#C2A885',
    tinta: '#2E2319',
    tintaSuave: '#6D5844',
    borde: '#3B2D20',
    acento: '#B85D3B',
    acentoLuz: '#D98262',
    acentoSombra: '#823A20',
    acentoSecundario: '#5B7065',
    alerta: '#BD3F32',
    exito: '#4C8565',
    luzClave: '#FFF0D4',
    luzBorde: '#F5D5A4',
    sombraTinte: '#473020',
    halftone: 'rgba(46,35,25,0.10)',
    vigneta: 0.3,
    opacidadGrano: 0.08,
  }),
  tecnico_preciso: Object.freeze({
    nombre: 'tecnico_preciso',
    esOscuro: false,
    fondo: '#CEE4F2',
    fondoAlto: '#E3F1FA',
    fondoBajo: '#A9CBE0',
    fondoSecundario: '#BED9EB',
    papel: '#F4F9FD',
    superficie: '#E7F2F9',
    superficieLuz: '#F7FBFE',
    superficieSombra: '#9DBED4',
    tinta: '#122436',
    tintaSuave: '#42607A',
    borde: '#18324A',
    acento: '#1D70B8',
    acentoLuz: '#4A9CE0',
    acentoSombra: '#10497A',
    acentoSecundario: '#0F9D8A',
    alerta: '#D94336',
    exito: '#1A9C6B',
    luzClave: '#EDF8FF',
    luzBorde: '#A8DCFA',
    sombraTinte: '#122A45',
    halftone: 'rgba(18,36,54,0.09)',
    vigneta: 0.18,
    opacidadGrano: 0.045,
  }),
  calle_atardecer: Object.freeze({
    nombre: 'calle_atardecer',
    esOscuro: false,
    fondo: '#F2C09D',
    fondoAlto: '#FAD7B8',
    fondoBajo: '#DC9A7E',
    fondoSecundario: '#E9AE8B',
    papel: '#FFF5EB',
    superficie: '#FAE7D7',
    superficieLuz: '#FFF9F2',
    superficieSombra: '#CF8F78',
    tinta: '#2B1926',
    tintaSuave: '#6E4658',
    borde: '#382032',
    acento: '#D94E41',
    acentoLuz: '#F27D6D',
    acentoSombra: '#992C23',
    acentoSecundario: '#5A3E7A',
    alerta: '#CC2F3B',
    exito: '#26946E',
    luzClave: '#FFE4A8',
    luzBorde: '#FFD18A',
    sombraTinte: '#4D2345',
    halftone: 'rgba(43,25,38,0.09)',
    vigneta: 0.25,
    opacidadGrano: 0.06,
  }),
  fintech_premium: Object.freeze({
    nombre: 'fintech_premium',
    esOscuro: true,
    fondo: '#1A2038',
    fondoAlto: '#273052',
    fondoBajo: '#111629',
    fondoSecundario: '#202845',
    papel: '#263052',
    superficie: '#2C375C',
    superficieLuz: '#414F80',
    superficieSombra: '#14192E',
    tinta: '#EEF2FA',
    tintaSuave: '#AAB5D1',
    borde: '#7E8EC2',
    acento: '#2ED39A',
    acentoLuz: '#6BE8BC',
    acentoSombra: '#18966B',
    acentoSecundario: '#F2B84B',
    alerta: '#F0565B',
    exito: '#2ED39A',
    luzClave: '#8EF0CE',
    luzBorde: '#F7D07A',
    sombraTinte: '#0C1021',
    halftone: 'rgba(238,242,250,0.07)',
    vigneta: 0.3,
    opacidadGrano: 0.055,
  }),
});

/** Mapeo rápido de tramo narrativo a emoción sugerida. */
export const EMOCION_POR_TRAMO = Object.freeze({
  gancho: 'calle_atardecer',
  contexto: 'cotidiano_calido',
  problema: 'tension_urbana',
  trampa: 'alerta_critica',
  revelacion: 'revelacion_editorial',
  dato: 'tecnico_preciso',
  historia: 'pasado_memoria',
  noche: 'nocturno_cine',
  solucion: 'alivio_solucion',
  cierre: 'alivio_solucion',
});

function hexARgb(hex, respaldo = [20, 18, 31]) {
  const s = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(s)) return respaldo;
  const full = s.length === 3 ? s.split('').map((c) => c + c).join('') : s;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbAHex([r, g, b]) {
  const f = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`.toUpperCase();
}

/** Mezcla determinista de dos colores hex (`q` en [0..1]). */
export function mezclarHex(hexA, hexB, q = 0.5) {
  const a = hexARgb(hexA);
  const b = hexARgb(hexB);
  const k = lim(q, 0, 1);
  return rgbAHex([mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), mezcla(a[2], b[2], k)]);
}

/**
 * Genera una rampa de cel-shading 2D (3 bandas + sombra profunda + borde) a partir de un color base.
 * Las sombras se tintan hacia `tinteSombra` (azul/violeta/sepia) en vez de gris/negro muerto.
 */
export function generarTonosCel(
  hexBase,
  {
    tinteSombra = '#1E1B4B',
    tinteLuz = '#FFF6DF',
    fuerzaLuz = 0.28,
    fuerzaSombra = 0.28,
    fuerzaProfunda = 0.48,
  } = {}
) {
  const base = String(hexBase || C.naranja);
  return {
    base,
    luz: mezclarHex(base, tinteLuz, fuerzaLuz),
    sombra: mezclarHex(base, tinteSombra, fuerzaSombra),
    sombraProfunda: mezclarHex(base, tinteSombra, fuerzaProfunda),
    borde: mezclarHex(base, tinteSombra, 0.72),
  };
}

/** Resuelve una paleta emocional por nombre u objeto parcial. */
export function obtenerPaletaEmocion(emocion = 'cotidiano_calido') {
  if (emocion && typeof emocion === 'object') {
    const base = PALETAS_EMOCION[emocion.nombre] || PALETAS_EMOCION.cotidiano_calido;
    return { ...base, ...emocion };
  }
  const clave = String(emocion || '').trim();
  if (PALETAS_EMOCION[clave]) return PALETAS_EMOCION[clave];
  if (EMOCION_POR_TRAMO[clave]) return PALETAS_EMOCION[EMOCION_POR_TRAMO[clave]];
  return PALETAS_EMOCION.cotidiano_calido;
}

function asegurarDefs(svg) {
  if (!svg) return null;
  let defs = svg.querySelector(':scope > defs');
  if (!defs) {
    defs = svgEl('defs', {});
    svg.insertBefore(defs, svg.firstChild);
  }
  return defs;
}

/**
 * Registra filtros y acabados de estudio en `<defs>` de un SVG (idempotente):
 * - `${prefijo}-sombra-suave`: sombra difusa tintada (volumen real)
 * - `${prefijo}-sombra-papel`: sombra dura estilo recorte
 * - `${prefijo}-brillo`: glow suave para focos y luces de borde
 * - `${prefijo}-dof-suave` / `${prefijo}-dof-medio`: desenfoque de profundidad
 */
export function registrarAcabadosSVG(
  svg,
  {
    prefijo = 'vc-ac',
    paleta = PALETAS_EMOCION.cotidiano_calido,
    sombraColor = null,
    opacidadSombra = 0.34,
  } = {}
) {
  const defs = asegurarDefs(svg);
  if (!defs) return {};
  const pal = obtenerPaletaEmocion(paleta);
  const colSombra = sombraColor || pal.sombraTinte || C.tinta;

  const ids = {
    sombraSuave: `${prefijo}-sombra-suave`,
    sombraPapel: `${prefijo}-sombra-papel`,
    brillo: `${prefijo}-brillo`,
    dofSuave: `${prefijo}-dof-suave`,
    dofMedio: `${prefijo}-dof-medio`,
  };

  if (!defs.querySelector(`#${ids.sombraSuave}`)) {
    const f = svgEl('filter', { id: ids.sombraSuave, x: '-25%', y: '-25%', width: '160%', height: '160%' }, defs);
    svgEl(
      'feDropShadow',
      { dx: 4, dy: 10, stdDeviation: 7, 'flood-color': colSombra, 'flood-opacity': opacidadSombra },
      f
    );
  }

  if (!defs.querySelector(`#${ids.sombraPapel}`)) {
    const f = svgEl('filter', { id: ids.sombraPapel, x: '-20%', y: '-20%', width: '150%', height: '150%' }, defs);
    svgEl(
      'feDropShadow',
      { dx: 5, dy: 7, stdDeviation: 0, 'flood-color': colSombra, 'flood-opacity': 0.72 },
      f
    );
  }

  if (!defs.querySelector(`#${ids.brillo}`)) {
    const f = svgEl('filter', { id: ids.brillo, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
    svgEl('feGaussianBlur', { stdDeviation: 6, result: 'blur' }, f);
    const merge = svgEl('feMerge', {}, f);
    svgEl('feMergeNode', { in: 'blur' }, merge);
    svgEl('feMergeNode', { in: 'SourceGraphic' }, merge);
  }

  if (!defs.querySelector(`#${ids.dofSuave}`)) {
    const f = svgEl('filter', { id: ids.dofSuave, x: '-15%', y: '-15%', width: '130%', height: '130%' }, defs);
    svgEl('feGaussianBlur', { stdDeviation: 2.2 }, f);
  }

  if (!defs.querySelector(`#${ids.dofMedio}`)) {
    const f = svgEl('filter', { id: ids.dofMedio, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    svgEl('feGaussianBlur', { stdDeviation: 4.5 }, f);
  }

  return {
    sombraSuave: `url(#${ids.sombraSuave})`,
    sombraPapel: `url(#${ids.sombraPapel})`,
    brillo: `url(#${ids.brillo})`,
    dofSuave: `url(#${ids.dofSuave})`,
    dofMedio: `url(#${ids.dofMedio})`,
    ids,
  };
}

/**
 * Registra un gradiente lineal cel-shaded de 3 bandas (luz → base → sombra tintada) en `<defs>`
 * y devuelve `url(#id)`. Útil para dar volumen instantáneo a props, personajes y arquitectura SVG.
 */
export function crearGradienteCel(
  svg,
  id,
  hexBase,
  {
    angulo = 135,
    tinteSombra = '#1E1B4B',
    tinteLuz = '#FFF6DF',
    fuerzaLuz = 0.28,
    fuerzaSombra = 0.28,
    bandasDuras = false,
  } = {}
) {
  const defs = asegurarDefs(svg);
  if (!defs) return hexBase;
  const existente = defs.querySelector(`#${id}`);
  if (existente) existente.remove();

  const rad = ((Number(angulo) || 135) * Math.PI) / 180;
  const x1 = (50 - Math.cos(rad) * 50).toFixed(1) + '%';
  const y1 = (50 - Math.sin(rad) * 50).toFixed(1) + '%';
  const x2 = (50 + Math.cos(rad) * 50).toFixed(1) + '%';
  const y2 = (50 + Math.sin(rad) * 50).toFixed(1) + '%';

  const tonos = generarTonosCel(hexBase, { tinteSombra, tinteLuz, fuerzaLuz, fuerzaSombra });
  const grad = svgEl('linearGradient', { id, x1, y1, x2, y2 }, defs);

  if (bandasDuras) {
    // Acabado cel-shading de 3 cortes limpios (estilo ilustración editorial / anime limpio)
    svgEl('stop', { offset: '0%', 'stop-color': tonos.luz }, grad);
    svgEl('stop', { offset: '26%', 'stop-color': tonos.luz }, grad);
    svgEl('stop', { offset: '27%', 'stop-color': tonos.base }, grad);
    svgEl('stop', { offset: '72%', 'stop-color': tonos.base }, grad);
    svgEl('stop', { offset: '73%', 'stop-color': tonos.sombra }, grad);
    svgEl('stop', { offset: '100%', 'stop-color': tonos.sombra }, grad);
  } else {
    svgEl('stop', { offset: '0%', 'stop-color': tonos.luz }, grad);
    svgEl('stop', { offset: '42%', 'stop-color': tonos.base }, grad);
    svgEl('stop', { offset: '100%', 'stop-color': tonos.sombra }, grad);
  }

  return `url(#${id})`;
}

/**
 * Registra un gradiente radial de foco luminoso o halo atmosférico y devuelve `url(#id)`.
 */
export function crearGradienteLuzRadial(
  svg,
  id,
  colorLuz = '#FFF2CC',
  { opacidadCentro = 0.36, opacidadMedio = 0.14, cx = '50%', cy = '50%', r = '55%' } = {}
) {
  const defs = asegurarDefs(svg);
  if (!defs) return 'none';
  const existente = defs.querySelector(`#${id}`);
  if (existente) existente.remove();

  const grad = svgEl('radialGradient', { id, cx, cy, r }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': colorLuz, 'stop-opacity': opacidadCentro }, grad);
  svgEl('stop', { offset: '55%', 'stop-color': colorLuz, 'stop-opacity': opacidadMedio }, grad);
  svgEl('stop', { offset: '100%', 'stop-color': colorLuz, 'stop-opacity': 0 }, grad);
  return `url(#${id})`;
}

/**
 * Crea un rectángulo o tarjeta SVG con acabado ilustrado completo:
 * relleno cel-shaded de 3 bandas, luz de borde superior (rim light) y sombra suave tintada.
 */
export function crearVolumenCelSVG(
  padre,
  {
    id = 'vol',
    x = -120,
    y = -80,
    ancho = 240,
    alto = 160,
    radio = 22,
    color = C.naranja,
    paleta = PALETAS_EMOCION.cotidiano_calido,
    grosorBorde = 4,
    conRimLight = true,
    bandasDuras = false,
  } = {}
) {
  const svg = padre?.ownerSVGElement || (padre?.tagName?.toLowerCase() === 'svg' ? padre : null);
  const pal = obtenerPaletaEmocion(paleta);
  const tonos = generarTonosCel(color, { tinteSombra: pal.sombraTinte, tinteLuz: pal.luzClave });
  const gradFill = svg
    ? crearGradienteCel(svg, `vc-cel-${id}`, color, {
        tinteSombra: pal.sombraTinte,
        tinteLuz: pal.luzClave,
        bandasDuras,
      })
    : color;

  const g = svgEl('g', {}, padre);
  svgEl(
    'rect',
    {
      x,
      y,
      width: ancho,
      height: alto,
      rx: radio,
      fill: gradFill,
      stroke: pal.borde || tonos.borde,
      'stroke-width': grosorBorde,
    },
    g
  );

  if (conRimLight) {
    const pad = Math.max(4, grosorBorde + 2);
    svgEl(
      'path',
      {
        d: `M ${(x + radio).toFixed(1)} ${(y + pad).toFixed(1)} L ${(x + ancho - radio).toFixed(1)} ${(y + pad).toFixed(1)}`,
        stroke: pal.luzBorde || tonos.luz,
        'stroke-width': Math.max(2, grosorBorde * 0.65),
        'stroke-linecap': 'round',
        opacity: 0.72,
        fill: 'none',
      },
      g
    );
  }

  return { grupo: g, tonos };
}

/**
 * Aplica profundidad de campo real (DoF) y contraste atmosférico sobre las 4 capas de Papel 2D.
 * Presets de `planoFoco`: `'heroe' | 'medio' | 'fondo' | 'frente' | 'ninguno'`.
 */
export function aplicarProfundidadCapas(
  capas,
  {
    planoFoco = 'heroe',
    blurFondo = 2.6,
    blurMedio = 0.85,
    blurHeroe = 0,
    blurFrente = 2.4,
    saturacionFondo = 0.92,
    brilloFondo = 0.98,
  } = {}
) {
  if (!capas) return;

  let bFondo = blurFondo;
  let bMedio = blurMedio;
  let bHeroe = blurHeroe;
  let bFrente = blurFrente;

  if (planoFoco === 'ninguno') {
    bFondo = 0;
    bMedio = 0;
    bHeroe = 0;
    bFrente = 0;
  } else if (planoFoco === 'medio') {
    bFondo = blurFondo * 0.75;
    bMedio = 0;
    bHeroe = Math.max(1.4, blurMedio * 1.8);
    bFrente = blurFrente * 1.15;
  } else if (planoFoco === 'fondo') {
    bFondo = 0;
    bMedio = Math.max(1.2, blurMedio * 1.6);
    bHeroe = Math.max(2.6, blurFondo);
    bFrente = blurFrente * 1.4;
  } else if (planoFoco === 'frente') {
    bFondo = blurFondo * 1.35;
    bMedio = Math.max(1.8, blurFondo * 0.8);
    bHeroe = Math.max(1.6, blurMedio * 2.0);
    bFrente = 0;
  }

  const aplicar = (el, blurPx, extra = '') => {
    if (!el) return;
    const partes = [];
    if (blurPx > 0.05) partes.push(`blur(${blurPx.toFixed(2)}px)`);
    if (extra) partes.push(extra);
    el.style.filter = partes.length ? partes.join(' ') : 'none';
  };

  const extraFondo =
    planoFoco === 'heroe' || planoFoco === 'frente'
      ? `saturate(${saturacionFondo.toFixed(2)}) brightness(${brilloFondo.toFixed(2)})`
      : '';

  aplicar(capas.fondo, bFondo, extraFondo);
  aplicar(capas.medio, bMedio);
  aplicar(capas.heroe, bHeroe);
  aplicar(capas.frente, bFrente);
}

/**
 * Interpola suavemente un rack focus (cambio de enfoque entre dos planos) dado `progreso` [0..1].
 */
export function interpolarProfundidadCapas(capas, desde = {}, hasta = {}, progreso = 0) {
  const q = lim(progreso, 0, 1);
  const lerp = (a, b, def) => mezcla(Number.isFinite(a) ? a : def, Number.isFinite(b) ? b : def, q);
  aplicarProfundidadCapas(capas, {
    planoFoco: 'heroe',
    blurFondo: lerp(desde.blurFondo, hasta.blurFondo, 0),
    blurMedio: lerp(desde.blurMedio, hasta.blurMedio, 0),
    blurHeroe: lerp(desde.blurHeroe, hasta.blurHeroe, 0),
    blurFrente: lerp(desde.blurFrente, hasta.blurFrente, 0),
    saturacionFondo: lerp(desde.saturacionFondo, hasta.saturacionFondo, 1),
    brilloFondo: lerp(desde.brilloFondo, hasta.brilloFondo, 1),
  });
}

function coordsDireccionLuz(direccion = 'izq_sup') {
  if (direccion === 'der_sup') return { cx: '82%', cy: '16%', xRayo: 640 };
  if (direccion === 'centro_sup') return { cx: '50%', cy: '12%', xRayo: 360 };
  if (direccion === 'abajo') return { cx: '50%', cy: '86%', xRayo: 360 };
  return { cx: '18%', cy: '16%', xRayo: 80 };
}

/**
 * Monta un sistema de atmósfera cinematográfica determinista sobre las capas de Papel 2D:
 * - Fondo degradado vertical + resplandor de luz clave (reemplaza fondo plano).
 * - Opcional: haces de luz volumétricos suaves (`rayosLuz`).
 * - Capa óptica frontal: luz direccional suave, viñeta tintada (no negra), y motas bokeh flotantes.
 * - Opcional: profundidad de campo (`dof: 'heroe' | 'medio' | 'fondo' | 'frente' | 'ninguno'`).
 */
export function crearAtmosferaEscena(
  capas,
  {
    emocion = 'cotidiano_calido',
    paleta = null,
    direccionLuz = 'izq_sup',
    intensidadLuz = 0.28,
    vigneta = null,
    rayosLuz = false,
    particulasLuz = 7,
    dof = 'ninguno',
    semilla = 1,
    idPrefijo = 'vc-atm',
  } = {}
) {
  const pal = paleta ? obtenerPaletaEmocion(paleta) : obtenerPaletaEmocion(emocion);
  const sem = Number.isFinite(Number(semilla)) ? Number(semilla) : 1;
  const uid = `${idPrefijo}-${Math.abs(Math.round(sem * 97))}`;
  const dir = coordsDireccionLuz(direccionLuz);
  const opVigneta = Number.isFinite(Number(vigneta)) ? lim(Number(vigneta), 0, 0.65) : pal.vigneta ?? 0.22;

  const svgFondo = asegurarSVG(capas?.fondo, `${uid}-fondo`);
  const svgFrente = asegurarSVG(capas?.frente, `${uid}-frente`);

  const acabadosFondo = registrarAcabadosSVG(svgFondo, { prefijo: `${uid}-f`, paleta: pal });
  const defsF = asegurarDefs(svgFondo);

  // 1. Degradado vertical rico de fondo + foco de luz ambiental
  const idGradFondo = `${uid}-grad-fondo`;
  const gFondoGrad = svgEl('linearGradient', { id: idGradFondo, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsF);
  svgEl('stop', { offset: '0%', 'stop-color': pal.fondoAlto || pal.fondo }, gFondoGrad);
  svgEl('stop', { offset: '55%', 'stop-color': pal.fondo }, gFondoGrad);
  svgEl('stop', { offset: '100%', 'stop-color': pal.fondoBajo || pal.fondoSecundario || pal.fondo }, gFondoGrad);

  const idLuzFondo = `${uid}-luz-fondo`;
  crearGradienteLuzRadial(svgFondo, idLuzFondo, pal.luzClave, {
    opacidadCentro: lim(intensidadLuz * 1.15, 0, 0.55),
    opacidadMedio: lim(intensidadLuz * 0.45, 0, 0.28),
    cx: dir.cx,
    cy: dir.cy,
    r: '68%',
  });

  const gBase = crearGrupoPapel(svgFondo, `${uid}-base`, { x: 0, y: 0 });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${idGradFondo})` }, gBase);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${idLuzFondo})` }, gBase);

  // Opcional: haces de luz volumétricos (god rays 2D sutiles)
  const gRayos = crearGrupoPapel(svgFondo, `${uid}-rayos`, { x: 0, y: 0, opacidad: rayosLuz ? 1 : 0 });
  if (rayosLuz) {
    const idGradRayo = `${uid}-grad-rayo`;
    const gr = svgEl('linearGradient', { id: idGradRayo, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsF);
    svgEl('stop', { offset: '0%', 'stop-color': pal.luzClave, 'stop-opacity': 0.24 }, gr);
    svgEl('stop', { offset: '100%', 'stop-color': pal.luzClave, 'stop-opacity': 0 }, gr);
    for (let i = 0; i < 3; i += 1) {
      const spread = (i - 1) * 165;
      const x1 = dir.xRayo + spread * 0.25;
      const x2 = 360 + spread + (hash01(sem * 19 + i * 7) - 0.5) * 60;
      svgEl(
        'polygon',
        {
          points: `${x1 - 45},-40 ${x1 + 45},-40 ${x2 + 115},1120 ${x2 - 115},1120`,
          fill: `url(#${idGradRayo})`,
          opacity: (0.65 - i * 0.12).toFixed(2),
        },
        gRayos
      );
    }
  }

  // 2. Capa óptica frontal: luz clave sutil + viñeta tintada + bokeh
  const defsFr = asegurarDefs(svgFrente);
  const idVig = `${uid}-vigneta`;
  const gVig = svgEl('radialGradient', { id: idVig, cx: '50%', cy: '47%', r: '68%' }, defsFr);
  svgEl('stop', { offset: '52%', 'stop-color': pal.sombraTinte, 'stop-opacity': 0 }, gVig);
  svgEl('stop', { offset: '100%', 'stop-color': pal.sombraTinte, 'stop-opacity': opVigneta.toFixed(3) }, gVig);

  const idLuzFrente = `${uid}-luz-frente`;
  crearGradienteLuzRadial(svgFrente, idLuzFrente, pal.luzBorde || pal.luzClave, {
    opacidadCentro: lim(intensidadLuz * 0.55, 0, 0.28),
    opacidadMedio: lim(intensidadLuz * 0.18, 0, 0.12),
    cx: dir.cx,
    cy: dir.cy,
    r: '52%',
  });

  const gOptica = crearGrupoPapel(svgFrente, `${uid}-optica`, { x: 0, y: 0 });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${idVig})` }, gOptica);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${idLuzFrente})` }, gOptica);

  // Motas bokeh de luz (deterministas, sin invadir zona central de lectura)
  const motas = [];
  const totalMotas = Math.max(0, Math.min(14, Math.floor(Number(particulasLuz) || 0)));
  for (let i = 0; i < totalMotas; i += 1) {
    const ladoIzq = i % 2 === 0;
    const x0 = ladoIzq
      ? 24 + hash01(sem * 23 + i * 17) * 140
      : 556 + hash01(sem * 29 + i * 19) * 140;
    const y0 = 180 + hash01(sem * 37 + i * 31) * 760;
    const r = 6 + hash01(sem * 43 + i * 13) * 18;
    const fase = hash01(sem * 59 + i * 11) * Math.PI * 2;
    const opBase = (pal.esOscuro ? 0.22 : 0.16) * (0.65 + hash01(sem * 71 + i * 5) * 0.55);
    const gM = crearGrupoPapel(svgFrente, null, { x: x0, y: y0, opacidad: opBase });
    svgEl('circle', { cx: 0, cy: 0, r: r.toFixed(1), fill: i % 3 === 0 ? pal.acentoLuz : pal.luzClave }, gM);
    motas.push({ g: gM, x0, y0, fase, opBase });
  }

  if (dof && dof !== 'ninguno') {
    aplicarProfundidadCapas(capas, { planoFoco: dof });
  }

  return {
    paleta: pal,
    acabados: acabadosFondo,
    esOscuro: Boolean(pal.esOscuro || esColorOscuro(pal.fondo)),
    actualizar(t = 0, _p = 0) {
      const ts = Number.isFinite(t) ? t : 0;
      if (rayosLuz) {
        const osc = 0.85 + Math.sin(ts * 0.7 + sem) * 0.15;
        posicionarGrupo(gRayos, { x: Math.sin(ts * 0.35 + sem) * 12, y: 0, opacidad: osc });
      }
      for (let i = 0; i < motas.length; i += 1) {
        const m = motas[i];
        const dy = respirarSutil(ts + m.fase, 3.6 + (i % 3) * 0.7, 16);
        const dx = Math.cos(ts * 0.65 + m.fase) * 9;
        const pulsoOp = m.opBase * (0.72 + 0.28 * Math.sin(ts * 1.4 + m.fase));
        posicionarGrupo(m.g, { x: m.x0 + dx, y: m.y0 + dy, opacidad: pulsoOp });
      }
    },
    fijarEnfoque(planoFoco = 'heroe', opts = {}) {
      aplicarProfundidadCapas(capas, { planoFoco, ...opts });
    },
  };
}

/**
 * 4 looks de acabado cinematográfico 2D con fuerte personalidad (salen del estilo plano/clip-art):
 * - `cine_dorado`: hora dorada cálida + sombras índigo + destello solar
 * - `kurzgesagt_vivo`: saturación vibrante + glow neón suave + alto impacto
 * - `editorial_revista`: contraste limpio de revista + papel táctil + acento cálido
 * - `noir_vibrante`: sombras azul eléctrico + luz clave ámbar + contraste dramático
 */
export const LOOKS_ESTUDIO_2D = Object.freeze({
  cine_dorado: Object.freeze({
    filtroCss: 'contrast(1.07) saturate(1.18)',
    luzColor: '#FFD57E',
    luzOpacidad: 0.34,
    sombraColor: '#221842',
    sombraOpacidad: 0.28,
    focoLuz: ['84%', '12%'],
  }),
  kurzgesagt_vivo: Object.freeze({
    filtroCss: 'contrast(1.1) saturate(1.28)',
    luzColor: '#7BF1FF',
    luzOpacidad: 0.26,
    sombraColor: '#19123B',
    sombraOpacidad: 0.3,
    focoLuz: ['18%', '14%'],
  }),
  editorial_revista: Object.freeze({
    filtroCss: 'contrast(1.06) saturate(1.14)',
    luzColor: '#FFF0C2',
    luzOpacidad: 0.24,
    sombraColor: '#2B2138',
    sombraOpacidad: 0.22,
    focoLuz: ['22%', '16%'],
  }),
  noir_vibrante: Object.freeze({
    filtroCss: 'contrast(1.12) saturate(1.22)',
    luzColor: '#FF9E4F',
    luzOpacidad: 0.32,
    sombraColor: '#0D132B',
    sombraOpacidad: 0.38,
    focoLuz: ['78%', '16%'],
  }),
});

/**
 * Aplica un look cinematográfico completo (color grading cálido/frío + bloom solar + viñeta tintada)
 * sobre un contenedor de escena (`esc.raiz` o `capas.frente` + `svg`).
 */
export function aplicarLookEstudio2D(capasOContenedor, preset = 'cine_dorado', { intensidad = 1.0, id = 'vc-look' } = {}) {
  const cfg = LOOKS_ESTUDIO_2D[preset] || LOOKS_ESTUDIO_2D.cine_dorado;
  const k = lim(intensidad, 0, 1.2);
  const capaFrente = capasOContenedor?.frente || capasOContenedor;
  if (!capaFrente) return null;

  const svg = asegurarSVG(capaFrente, id);
  const defs = asegurarDefs(svg);
  const idLuz = `${id}-bloom`;
  const idSombra = `${id}-sombra`;

  const gL = svgEl('radialGradient', { id: idLuz, cx: cfg.focoLuz[0], cy: cfg.focoLuz[1], r: '62%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#FFFDF2', 'stop-opacity': (cfg.luzOpacidad * 1.15 * k).toFixed(3) }, gL);
  svgEl('stop', { offset: '38%', 'stop-color': cfg.luzColor, 'stop-opacity': (cfg.luzOpacidad * 0.65 * k).toFixed(3) }, gL);
  svgEl('stop', { offset: '100%', 'stop-color': cfg.luzColor, 'stop-opacity': '0' }, gL);

  const gS = svgEl('linearGradient', { id: idSombra, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': cfg.sombraColor, 'stop-opacity': '0' }, gS);
  svgEl('stop', { offset: '70%', 'stop-color': cfg.sombraColor, 'stop-opacity': (cfg.sombraOpacidad * 0.35 * k).toFixed(3) }, gS);
  svgEl('stop', { offset: '100%', 'stop-color': cfg.sombraColor, 'stop-opacity': (cfg.sombraOpacidad * k).toFixed(3) }, gS);

  const g = crearGrupoPapel(svg, `${id}-g`, { x: 0, y: 0 });
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${idSombra})` }, g);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: `url(#${idLuz})`, style: 'mix-blend-mode:screen' }, g);

  return { grupo: g, preset, filtroCss: cfg.filtroCss };
}
