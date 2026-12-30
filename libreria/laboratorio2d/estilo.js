// Estilo Laboratorio 2D (@libreria/laboratorio2d/estilo.js).
// Lenguaje visual editorial oscuro medido sobre las referencias 2D de Stupy Doo
// (referencias/Stupy_Doo_shorts: virus, gato, mosca, pez, encuesta):
//   - fondo casi negro (#0C0C10) con viñeta y polvo muy tenue; variante "papel" crema (#F0EDE5)
//   - 1 objeto héroe grande con relleno plano + sombreado en trama de puntos (halftone) + contorno fino
//   - acentos saturados: naranja (15°), azul (240°), ámbar (45°), lila y lima para "señal"
//   - titulares en grotesca pesada, etiquetas en monoespaciada con barra de color
// Todo es determinista: nada de Math.random / Date.now.
import { svgEl, NS_SVG } from '../papel2d/svgPapel.js';
import { hash01, ease, lim, mezcla } from '../papel2d/fx2d.js';

export { svgEl, NS_SVG, hash01, ease, lim, mezcla };

export const LAB = Object.freeze({
  noche: '#0C0C10',
  nocheAlta: '#15151B',
  nocheLinea: '#24242C',
  marino: '#10194A',
  papel: '#F0EDE5',
  papelSombra: '#D9D4C7',
  tinta: '#121216',
  blanco: '#F7F5EF',
  gris: '#8A8894',
  naranja: '#F2552C',
  naranjaOscuro: '#B8361A',
  azul: '#3446E8',
  azulOscuro: '#1E2A9C',
  ambar: '#F5BE45',
  ambarOscuro: '#C98F22',
  lila: '#A99BF5',
  lima: '#D8F23A',
  verde: '#3FD08A',
  rojo: '#FF4A3D',
});

/** Acentos con nombre que el escenas.json puede pedir. */
export const ACENTOS_LAB = Object.freeze({
  naranja: { base: LAB.naranja, oscuro: LAB.naranjaOscuro },
  azul: { base: LAB.azul, oscuro: LAB.azulOscuro },
  ambar: { base: LAB.ambar, oscuro: LAB.ambarOscuro },
  lila: { base: LAB.lila, oscuro: '#6F5FD0' },
  lima: { base: LAB.lima, oscuro: '#97AD1C' },
  verde: { base: LAB.verde, oscuro: '#21875A' },
});

export function acento(nombre = 'naranja') {
  return ACENTOS_LAB[nombre] || ACENTOS_LAB.naranja;
}

export const FUENTE_TITULO = "'Bricolage Grotesque', 'Montserrat', sans-serif";
export const FUENTE_MONO = "'JetBrains Mono', monospace";

/** Zonas del lienzo 720×1280. La franja de subtítulos es exclusiva de los subtítulos. */
export const ZONAS_LAB = Object.freeze({
  ancho: 720,
  alto: 1280,
  centroX: 360,
  heroeY: 560,
  franjaSubtitulo: { yMin: 872, yMax: 960 },
  margen: 48,
});

/** Tramo con curva: 0 antes de a, 1 después de b. */
export function tramo(t, a, b, curva = ease.out) {
  if (b <= a) return t >= b ? 1 : 0;
  return curva(lim((t - a) / (b - a)));
}

/** Llegada suave con un leve sobrepaso (para objetos, nunca para texto). */
export function llegada(p) {
  return ease.back(lim(p));
}

/** Transformación SVG de grupo. */
export function poner(g, { x = 0, y = 0, escala = 1, rot = 0, opacidad = 1 } = {}) {
  g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${escala.toFixed(4)})`);
  g.setAttribute('opacity', lim(opacidad).toFixed(3));
}

/** Lienzo SVG 720×1280 propio de una capa (no comparte con papel2d). */
export function lienzo(capa, id) {
  const svg = document.createElementNS(NS_SVG, 'svg');
  svg.setAttribute('width', '720');
  svg.setAttribute('height', '1280');
  svg.setAttribute('viewBox', '0 0 720 1280');
  svg.setAttribute('data-vc-lab', id);
  Object.assign(svg.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '1280px',
    display: 'block',
    overflow: 'visible',
    pointerEvents: 'none',
  });
  capa.appendChild(svg);
  return svg;
}

let contadorIds = 0;
/** Id único y determinista por orden de construcción. */
export function nuevoId(prefijo = 'lab') {
  contadorIds += 1;
  return `${prefijo}-${contadorIds}`;
}

/**
 * Registra en `defs` la trama de puntos (halftone) usada para sombrear objetos, más un
 * degradado radial de viñeta. Devuelve los ids `url(#...)`.
 */
export function definirTramas(svg, { color = '#000000', opacidad = 0.38 } = {}) {
  const defs = svgEl('defs', {}, svg);
  const idTrama = nuevoId('trama');
  const patron = svgEl(
    'pattern',
    { id: idTrama, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
    defs
  );
  svgEl('circle', { cx: 3.5, cy: 3.5, r: 1.6, fill: color, 'fill-opacity': opacidad }, patron);

  const idTramaFina = nuevoId('tramaf');
  const patronF = svgEl(
    'pattern',
    { id: idTramaFina, width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
    defs
  );
  svgEl('circle', { cx: 2, cy: 2, r: 0.8, fill: '#FFFFFF', 'fill-opacity': 0.22 }, patronF);

  return { defs, trama: `url(#${idTrama})`, tramaClara: `url(#${idTramaFina})` };
}

/**
 * Registra una sola vez por SVG los patrones halftone estilo Stupy Doo 2D
 * (sombra elíptica de piso en semitono + trama de sombreado).
 */
export function asegurarDefsStupy(svg) {
  if (!svg) return { suelo: 'none', sombra: 'none', fina: 'none', luz: 'none' };
  if (svg.querySelector('[data-vc-defs="stupy-halftone"]')) {
    return { suelo: 'url(#labStupySuelo)', sombra: 'url(#labStupySombra)', fina: 'url(#labStupyFina)', luz: 'url(#labStupyLuz)' };
  }
  const defs = svgEl('defs', { 'data-vc-defs': 'stupy-halftone' }, svg);
  const pSuelo = svgEl('pattern', { id: 'labStupySuelo', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  svgEl('circle', { cx: 3, cy: 3, r: 1.55, fill: '#9CA3B8', 'fill-opacity': '0.42' }, pSuelo);
  const pSombra = svgEl('pattern', { id: 'labStupySombra', width: 5.5, height: 5.5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  svgEl('circle', { cx: 2.75, cy: 2.75, r: 1.45, fill: '#000000', 'fill-opacity': '0.36' }, pSombra);
  const pFina = svgEl('pattern', { id: 'labStupyFina', width: 3.8, height: 3.8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  svgEl('circle', { cx: 1.9, cy: 1.9, r: 1.0, fill: '#000000', 'fill-opacity': '0.32' }, pFina);
  const pLuz = svgEl('pattern', { id: 'labStupyLuz', width: 4.5, height: 4.5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  svgEl('circle', { cx: 2.25, cy: 2.25, r: 1.05, fill: '#F7F5EF', 'fill-opacity': '0.28' }, pLuz);
  return { suelo: 'url(#labStupySuelo)', sombra: 'url(#labStupySombra)', fina: 'url(#labStupyFina)', luz: 'url(#labStupyLuz)' };
}

/** Platillo de sombra elíptica halftone bajo un objeto héroe (como el contador de Stupy Doo). */
export function crearSombraHalftone(padre, { rx = 140, ry = 26, y = 165 } = {}) {
  const defs = asegurarDefsStupy(padre.ownerSVGElement);
  const g = svgEl('g', { 'data-vc-apoyo': 'sombra-halftone' }, padre);
  svgEl('ellipse', { cx: 0, cy: y, rx: rx.toFixed(1), ry: ry.toFixed(1), fill: defs.suelo }, g);
  svgEl('ellipse', { cx: 0, cy: y, rx: (rx * 0.62).toFixed(1), ry: (ry * 0.52).toFixed(1), fill: '#05060A', opacity: '0.62' }, g);
  return g;
}

/** Destello de rayitos radiales estilo Stupy Doo al accionar un objeto. */
export function crearChispasStupy(padre, { x = 0, y = -160, r = 34, color = LAB.lima } = {}) {
  const g = svgEl('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, opacity: '0', 'data-vc-ambiente': 'chispas' }, padre);
  const N = 7;
  const rayos = [];
  for (let i = 0; i < N; i += 1) {
    const a = (-155 + (i / (N - 1)) * 130) * (Math.PI / 180);
    const l = svgEl('line', {
      x1: (Math.cos(a) * (r * 0.55)).toFixed(1),
      y1: (Math.sin(a) * (r * 0.55)).toFixed(1),
      x2: (Math.cos(a) * r).toFixed(1),
      y2: (Math.sin(a) * r).toFixed(1),
      stroke: color,
      'stroke-width': '4.5',
      'stroke-linecap': 'round',
    }, g);
    rayos.push({ l, a });
  }
  return {
    g,
    actualizar(p) {
      if (p <= 0 || p >= 1) { g.setAttribute('opacity', '0'); return; }
      const op = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
      const k = 0.7 + 0.55 * ease.out(p);
      g.setAttribute('opacity', lim(op).toFixed(3));
      for (const { l, a } of rayos) {
        const r0 = r * (0.45 + 0.35 * p) * k;
        const r1 = r * (0.9 + 0.35 * p) * k;
        l.setAttribute('x1', (Math.cos(a) * r0).toFixed(1));
        l.setAttribute('y1', (Math.sin(a) * r0).toFixed(1));
        l.setAttribute('x2', (Math.cos(a) * r1).toFixed(1));
        l.setAttribute('y2', (Math.sin(a) * r1).toFixed(1));
      }
    },
  };
}

/** Texto SVG con la tipografía del laboratorio. */
export function texto(padre, contenido, {
  x = 0,
  y = 0,
  fs = 40,
  color = LAB.blanco,
  mono = false,
  peso = null,
  ancla = 'middle',
  espaciado = null,
  mayusculas = false,
} = {}) {
  const el = svgEl(
    'text',
    {
      x,
      y,
      'text-anchor': ancla,
      'font-family': mono ? FUENTE_MONO : FUENTE_TITULO,
      'font-size': fs,
      'font-weight': peso || (mono ? 700 : 800),
      fill: color,
      'letter-spacing': espaciado ?? (mono ? 0 : -0.5),
      'dominant-baseline': 'alphabetic',
    },
    padre
  );
  el.textContent = mayusculas ? String(contenido ?? '').toUpperCase() : String(contenido ?? '');
  return el;
}

/** Ancho aproximado de un texto (sin medir el DOM: determinista y rápido). */
export function anchoTexto(contenido, fs, mono = false) {
  const n = String(contenido ?? '').length;
  return n * fs * (mono ? 0.6 : 0.56);
}

/** Formatea un número con separador de miles en español (12.500). */
export function formatearNumero(valor, decimales = 0) {
  const v = Number(valor) || 0;
  const fijo = Math.abs(v).toFixed(decimales);
  const [ent, dec] = fijo.split('.');
  const conPuntos = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${v < 0 ? '-' : ''}${conPuntos}${dec ? `,${dec}` : ''}`;
}

/** Normaliza una palabra para buscarla en las anclas. */
export function normalizar(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ$%]/g, '');
}

/** Tiempo (s) en que empieza `palabra` dentro de las anclas del beat, o `porDefecto`. */
export function tiempoDe(anclasBeat, palabra, porDefecto) {
  if (!palabra || !anclasBeat || !Array.isArray(anclasBeat.palabras)) return porDefecto;
  const buscada = normalizar(palabra);
  const hallada = anclasBeat.palabras.find((p) => normalizar(p.txt) === buscada);
  return hallada ? Number(hallada.t0) : porDefecto;
}
