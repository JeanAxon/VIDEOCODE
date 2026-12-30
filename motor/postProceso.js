/**
 * Motor determinista de post-procesado visual transversal (`motor/postProceso.js`).
 *
 * Opera sobre WebGL + SVG + HTML capturados vía `page.screenshot()` respetando
 * `window.irAFrame(frame, fps)`. 100 % determinista: sin `Math.random()`,
 * `Date.now()`, `performance.now()`, `requestAnimationFrame` ni `@keyframes`.
 * No importa nada de `libreria/` ni de `proyectos/`.
 */

import { colorAHexNumero } from './temas.js';
import { NOMBRES_FOTO, curvasDeColor, teñirLuces } from './fotografias.js';

const NS_SVG = 'http://www.w3.org/2000/svg';
const ANCHO_LIENZO = 720;
const ALTO_LIENZO = 1280;
const ID_MARCO_3D = 'vc-marco-3d';

const MATRIZ_BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function acotar(valor, min, max, respaldo = min) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return respaldo;
  return Math.max(min, Math.min(max, n));
}

/**
 * Hash entero puro de 32 bits (determinista para cualquier tupla `(a, b, c)`).
 */
function hashEntero(a, b = 0, c = 0) {
  let h = (a | 0) ^ Math.imul((b | 0) + 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h ^= Math.imul((c | 0) + 0x7f4a7c15, 0x297a2d39);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function hash01(a, b = 0, c = 0) {
  return hashEntero(a, b, c) / 4294967296;
}

function colorARgbNormalizado(hex, respaldo = 0x141414) {
  const num = colorAHexNumero(hex, respaldo);
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

function tablaDiscreta(niveles) {
  const n = Math.max(2, Math.round(niveles));
  const vals = [];
  for (let i = 0; i < n; i += 1) {
    vals.push((i / (n - 1)).toFixed(3));
  }
  return vals.join(' ');
}

/** Las fotografías del canal también son acabados: `foto_intriga`, `foto_hogar`… Se piden con `foto`; no llevan grano, así que la capa de encima se pinta una vez. */
const PRESETS_FOTO = Object.fromEntries(NOMBRES_FOTO.map((n) => [`foto_${n}`, Object.freeze({
  id: `foto_${n}`, nombre: `Fotografía ${n}`, descripcion: 'Color, contraste y viñeta de motor/fotografias.js.', intensidadDefecto: 1, cadenciaBoil: 0, modoMezcla: 'normal',
})]));

/**
 * Catálogo inmutable de presets de post-procesado determinista (`ninguno` + 12 acabados).
 */
export const POSTPROCESO_PRESETS = Object.freeze({
  ninguno: Object.freeze({
    id: 'ninguno',
    nombre: 'Ninguno',
    descripcion: 'Sin post-procesado; salida directa limpia.',
    intensidadDefecto: 0,
    cadenciaBoil: 0,
    modoMezcla: 'normal',
  }),
  comic: Object.freeze({
    id: 'comic',
    nombre: 'Cómic Pop',
    descripcion: 'Posterización discreta, contraste de tinta y trama halftone Ben-Day.',
    intensidadDefecto: 0.72,
    cadenciaBoil: 0,
    modoMezcla: 'multiply',
  }),
  halftone: Object.freeze({
    id: 'halftone',
    nombre: 'Halftone Editorial',
    descripcion: 'Trama de puntos de semitono nítida a 45° con contraste editorial.',
    intensidadDefecto: 0.68,
    cadenciaBoil: 0,
    modoMezcla: 'multiply',
  }),
  dither: Object.freeze({
    id: 'dither',
    nombre: 'Dither Bayer 4×4',
    descripcion: 'Trama ordenada Bayer 4×4 determinista y cuantización tonal retro.',
    intensidadDefecto: 0.72,
    cadenciaBoil: 0,
    modoMezcla: 'overlay',
  }),
  risografia: Object.freeze({
    id: 'risografia',
    nombre: 'Risografía',
    descripcion: 'Doble tinta con leve desfase de registro y grano de papel a ~8 fps.',
    intensidadDefecto: 0.75,
    cadenciaBoil: 4,
    modoMezcla: 'multiply',
  }),
  cianotipo: Object.freeze({
    id: 'cianotipo',
    nombre: 'Cianotipo',
    descripcion: 'Matriz de color azul prusiano sobre blanco y textura de papel poroso.',
    intensidadDefecto: 0.82,
    cadenciaBoil: 0,
    modoMezcla: 'multiply',
  }),
  blueprint: Object.freeze({
    id: 'blueprint',
    nombre: 'Blueprint Técnico',
    descripcion: 'Tinte técnico azul prusiano, retícula milimétrica y marco de plano técnico.',
    intensidadDefecto: 0.78,
    cadenciaBoil: 0,
    modoMezcla: 'screen',
  }),
  crt: Object.freeze({
    id: 'crt',
    nombre: 'Monitor CRT',
    descripcion: 'Scanlines, máscara de fósforo, aberración cromática RGB, viñeta curva y micro-parpadeo.',
    intensidadDefecto: 0.78,
    cadenciaBoil: 1,
    modoMezcla: 'normal',
  }),
  duotone: Object.freeze({
    id: 'duotone',
    nombre: 'Duotone',
    descripcion: 'Mapeo de luminancia a dos tonos configurables (`colorOscuro` y `colorClaro`).',
    intensidadDefecto: 0.85,
    cadenciaBoil: 0,
    modoMezcla: 'multiply',
  }),
  cine16mm: Object.freeze({
    id: 'cine16mm',
    nombre: 'Cine 16mm',
    descripcion: 'Grano fílmico determinista por frame, curva cálida de contraste y viñeta suave.',
    intensidadDefecto: 0.72,
    cadenciaBoil: 2,
    modoMezcla: 'overlay',
  }),
  noir: Object.freeze({
    id: 'noir',
    nombre: 'Noir',
    descripcion: 'Blanco y negro de alto contraste, grano fílmico y viñeta dramática.',
    intensidadDefecto: 0.82,
    cadenciaBoil: 3,
    modoMezcla: 'overlay',
  }),
  neon: Object.freeze({
    id: 'neon',
    nombre: 'Neón',
    descripcion: 'Saturación y brillo potenciados con aberración cromática sutil y scanline fina.',
    intensidadDefecto: 0.74,
    cadenciaBoil: 0,
    modoMezcla: 'screen',
  }),
  tinta_papel: Object.freeze({
    id: 'tinta_papel',
    nombre: 'Tinta y Papel',
    descripcion: 'Realce de bordes con `feConvolveMatrix`, tono papel cálido y grano sutil.',
    intensidadDefecto: 0.7,
    cadenciaBoil: 3,
    modoMezcla: 'multiply',
  }),
  optica_cine: Object.freeze({
    id: 'optica_cine',
    nombre: 'Óptica Cine Comercial',
    descripcion: 'Halo selectivo en altas luces, micro-contraste limpio, viñeta óptica y grano fino determinista.',
    intensidadDefecto: 0.65,
    cadenciaBoil: 1,
    modoMezcla: 'overlay',
  }),
  ...PRESETS_FOTO,
});

/**
 * Devuelve la lista resumida de presets disponibles sin referencias mutables.
 */
export function listarPostProcesos() {
  return Object.values(POSTPROCESO_PRESETS).map((p) => ({
    id: p.id,
    nombre: p.nombre,
    descripcion: p.descripcion,
    intensidadDefecto: p.intensidadDefecto,
  }));
}

/**
 * Normaliza un nombre de preset o un objeto de configuración parcial de post-procesado.
 *
 * @param {string|object|null|undefined} idOConfig
 * @param {object|null} [temaOpcional=null] Tema activo para derivar tonos por defecto (ej. `duotone`).
 */
export function resolverPostProceso(idOConfig = 'ninguno', temaOpcional = null) {
  const esCadena = typeof idOConfig === 'string';
  const entrada = esCadena
    ? { preset: idOConfig }
    : idOConfig && typeof idOConfig === 'object'
      ? idOConfig
      : {};

  const idBruto = String(entrada.preset || entrada.id || 'ninguno').trim();
  const definicion = POSTPROCESO_PRESETS[idBruto] || POSTPROCESO_PRESETS.ninguno;

  const intensidad =
    definicion.id === 'ninguno'
      ? 0
      : acotar(
          entrada.intensidad !== undefined ? entrada.intensidad : definicion.intensidadDefecto,
          0,
          1,
          definicion.intensidadDefecto
        );

  const alcanceValido =
    entrada.alcance === 'todo' || entrada.alcance === 'canvas3d' || entrada.alcance === 'escena'
      ? entrada.alcance
      : 'escena';

  const paletaTema = temaOpcional && typeof temaOpcional === 'object' ? temaOpcional.paleta || null : null;
  const colorOscuro = String(entrada.colorOscuro || paletaTema?.tinta || '#14121F');
  const colorClaro = String(entrada.colorClaro || paletaTema?.acento || paletaTema?.fondo || '#FBF6EE');

  return {
    preset: definicion.id,
    intensidad,
    alcance: alcanceValido,
    cubrirHud: Boolean(entrada.cubrirHud),
    semilla: Number.isFinite(Number(entrada.semilla)) ? Math.trunc(Number(entrada.semilla)) : 1337,
    colorOscuro,
    colorClaro,
    cadenciaBoil: definicion.cadenciaBoil,
    modoMezcla: definicion.modoMezcla,
  };
}

/**
 * Construye el marcado interno del `<filter>` SVG y la cadena CSS `filter` para cada preset.
 */
function construirDefinicionFiltro(cfg, idFiltro) {
  const { preset, intensidad, colorOscuro, colorClaro } = cfg;
  if (preset === 'ninguno' || intensidad <= 0.001) {
    return { svgInterno: '', filtroCss: '' };
  }

  const k = intensidad;

  if (preset.startsWith('foto_')) {
    const { saturacion, tablas } = curvasDeColor(preset.slice(5), k);
    const svgInterno = `<feColorMatrix type="saturate" values="${saturacion.toFixed(3)}" /><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${tablas[i]}" />`).join('')}</feComponentTransfer>`;
    return { svgInterno, filtroCss: `url(#${idFiltro})` };
  }

  switch (preset) {
    case 'comic': {
      const niveles = Math.max(4, Math.round(9 - k * 4));
      const tabla = tablaDiscreta(niveles);
      const svgInterno = `
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues="${tabla}" />
          <feFuncG type="discrete" tableValues="${tabla}" />
          <feFuncB type="discrete" tableValues="${tabla}" />
        </feComponentTransfer>
      `;
      const contraste = (1 + 0.28 * k).toFixed(3);
      const saturacion = (1 + 0.32 * k).toFixed(3);
      return { svgInterno, filtroCss: `url(#${idFiltro}) contrast(${contraste}) saturate(${saturacion})` };
    }

    case 'halftone': {
      const contraste = (1 + 0.22 * k).toFixed(3);
      const brillo = (1 + 0.04 * k).toFixed(3);
      return { svgInterno: '', filtroCss: `contrast(${contraste}) brightness(${brillo})` };
    }

    case 'dither': {
      const niveles = Math.max(3, Math.round(7 - k * 3));
      const tabla = tablaDiscreta(niveles);
      const svgInterno = `
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues="${tabla}" />
          <feFuncG type="discrete" tableValues="${tabla}" />
          <feFuncB type="discrete" tableValues="${tabla}" />
        </feComponentTransfer>
      `;
      const contraste = (1 + 0.18 * k).toFixed(3);
      return { svgInterno, filtroCss: `url(#${idFiltro}) contrast(${contraste})` };
    }

    case 'risografia': {
      const dx = (1.2 + 2.4 * k).toFixed(2);
      const dy = (0.6 + 1.1 * k).toFixed(2);
      const svgInterno = `
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="canalR" />
        <feOffset in="canalR" dx="${dx}" dy="${dy}" result="canalRDesf" />
        <feComposite in="canalRDesf" in2="canalR" operator="over" result="canalRLimpio" />
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="canalGB" />
        <feOffset in="canalGB" dx="-${(Number(dx) * 0.5).toFixed(2)}" dy="0" result="canalGBDesf" />
        <feComposite in="canalGBDesf" in2="canalGB" operator="over" result="canalGBLimpio" />
        <feBlend in="canalRLimpio" in2="canalGBLimpio" mode="screen" result="mezclaRiso" />
        <feComposite in="mezclaRiso" in2="SourceAlpha" operator="in" />
      `;
      const contraste = (1 + 0.14 * k).toFixed(3);
      const saturacion = (1 + 0.18 * k).toFixed(3);
      return { svgInterno, filtroCss: `url(#${idFiltro}) contrast(${contraste}) saturate(${saturacion})` };
    }

    case 'cianotipo': {
      const r0 = 0.04;
      const g0 = 0.16;
      const b0 = 0.36;
      const r1 = 0.94;
      const g1 = 0.97;
      const b1 = 1.0;
      const svgInterno = `
        <feColorMatrix type="saturate" values="${(1 - k).toFixed(3)}" result="gris" />
        <feComponentTransfer in="gris">
          <feFuncR type="table" tableValues="${(r0 * k).toFixed(3)} ${r1.toFixed(3)}" />
          <feFuncG type="table" tableValues="${(g0 * k).toFixed(3)} ${g1.toFixed(3)}" />
          <feFuncB type="table" tableValues="${(b0 * k).toFixed(3)} ${b1.toFixed(3)}" />
        </feComponentTransfer>
      `;
      const contraste = (1 + 0.2 * k).toFixed(3);
      return { svgInterno, filtroCss: `url(#${idFiltro}) contrast(${contraste})` };
    }

    case 'blueprint': {
      const svgInterno = `
        <feColorMatrix type="saturate" values="${(1 - 0.85 * k).toFixed(3)}" result="base" />
        <feComponentTransfer in="base">
          <feFuncR type="table" tableValues="${(0.05 * k).toFixed(3)} ${(0.88 + 0.12 * (1 - k)).toFixed(3)}" />
          <feFuncG type="table" tableValues="${(0.16 * k).toFixed(3)} ${(0.95 + 0.05 * (1 - k)).toFixed(3)}" />
          <feFuncB type="table" tableValues="${(0.32 * k).toFixed(3)} 1.000" />
        </feComponentTransfer>
      `;
      const contraste = (1 + 0.22 * k).toFixed(3);
      return { svgInterno, filtroCss: `url(#${idFiltro}) contrast(${contraste})` };
    }

    case 'crt': {
      const dx = (0.8 + 1.8 * k).toFixed(2);
      const svgInterno = `
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="soloR" />
        <feOffset in="soloR" dx="${dx}" dy="0" result="rDesf" />
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="soloG" />
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="soloB" />
        <feOffset in="soloB" dx="-${dx}" dy="0" result="bDesf" />
        <feBlend in="rDesf" in2="soloG" mode="screen" result="rg" />
        <feBlend in="rg" in2="bDesf" mode="screen" />
      `;
      const contraste = (1 + 0.16 * k).toFixed(3);
      const saturacion = (1 + 0.15 * k).toFixed(3);
      return { svgInterno, filtroCss: `url(#${idFiltro}) contrast(${contraste}) saturate(${saturacion})` };
    }

    case 'duotone': {
      const osc = colorARgbNormalizado(colorOscuro, 0x14121f);
      const cla = colorARgbNormalizado(colorClaro, 0xfbf6ee);
      const r0 = (osc.r * k).toFixed(3);
      const g0 = (osc.g * k).toFixed(3);
      const b0 = (osc.b * k).toFixed(3);
      const r1 = (1 - k + cla.r * k).toFixed(3);
      const g1 = (1 - k + cla.g * k).toFixed(3);
      const b1 = (1 - k + cla.b * k).toFixed(3);
      const svgInterno = `
        <feColorMatrix type="saturate" values="${(1 - k).toFixed(3)}" result="lum" />
        <feComponentTransfer in="lum">
          <feFuncR type="table" tableValues="${r0} ${r1}" />
          <feFuncG type="table" tableValues="${g0} ${g1}" />
          <feFuncB type="table" tableValues="${b0} ${b1}" />
        </feComponentTransfer>
      `;
      return { svgInterno, filtroCss: `url(#${idFiltro})` };
    }

    case 'cine16mm': {
      const sepia = (0.18 * k).toFixed(3);
      const contraste = (1 + 0.16 * k).toFixed(3);
      const saturacion = (1 - 0.12 * k).toFixed(3);
      return { svgInterno: '', filtroCss: `sepia(${sepia}) contrast(${contraste}) saturate(${saturacion})` };
    }

    case 'noir': {
      const gris = acotar(k * 1.15, 0, 1, 1).toFixed(3);
      const contraste = (1 + 0.42 * k).toFixed(3);
      const brillo = (1 - 0.04 * k).toFixed(3);
      return { svgInterno: '', filtroCss: `grayscale(${gris}) contrast(${contraste}) brightness(${brillo})` };
    }

    case 'neon': {
      const dx = (0.9 + 1.9 * k).toFixed(2);
      const svgInterno = `
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="nR" />
        <feOffset in="nR" dx="${dx}" dy="0" result="nRDesf" />
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="nGB" />
        <feOffset in="nGB" dx="-${dx}" dy="0" result="nGBDesf" />
        <feBlend in="nRDesf" in2="nGBDesf" mode="screen" />
      `;
      const saturacion = (1 + 0.65 * k).toFixed(3);
      const brillo = (1 + 0.12 * k).toFixed(3);
      const contraste = (1 + 0.14 * k).toFixed(3);
      return {
        svgInterno,
        filtroCss: `url(#${idFiltro}) saturate(${saturacion}) brightness(${brillo}) contrast(${contraste})`,
      };
    }

    case 'tinta_papel': {
      const centro = (1 + 3.2 * k).toFixed(3);
      const borde = (-0.8 * k).toFixed(3);
      const svgInterno = `
        <feConvolveMatrix order="3" kernelMatrix="0 ${borde} 0 ${borde} ${centro} ${borde} 0 ${borde} 0"
          preserveAlpha="true" />
      `;
      const sepia = (0.14 * k).toFixed(3);
      const contraste = (1 + 0.12 * k).toFixed(3);
      return { svgInterno, filtroCss: `url(#${idFiltro}) sepia(${sepia}) contrast(${contraste})` };
    }

    case 'optica_cine': {
      const desv = (3.5 + 5.5 * k).toFixed(2);
      const brilloHalo = (0.16 * k).toFixed(3);
      const svgInterno = `
        <feColorMatrix in="SourceGraphic" type="matrix"
          values="1.35 0 0 0 -0.45  0 1.35 0 0 -0.45  0 0 1.35 0 -0.45  0 0 0 1 0" result="altasLuces" />
        <feGaussianBlur in="altasLuces" stdDeviation="${desv}" result="haloSuave" />
        <feComponentTransfer in="haloSuave" result="haloAtenuado">
          <feFuncR type="linear" slope="${brilloHalo}" />
          <feFuncG type="linear" slope="${brilloHalo}" />
          <feFuncB type="linear" slope="${brilloHalo}" />
        </feComponentTransfer>
        <feBlend in="SourceGraphic" in2="haloAtenuado" mode="screen" />
      `;
      const saturacion = (1 + 0.046 * k).toFixed(3);
      const contraste = (1 + 0.06 * k).toFixed(3);
      return {
        svgInterno,
        filtroCss: `url(#${idFiltro}) saturate(${saturacion}) contrast(${contraste})`,
      };
    }

    default:
      return { svgInterno: '', filtroCss: '' };
  }
}

/**
 * Dibuja ruido de grano determinista en un buffer reducido y lo escala al lienzo
 * sin suavizado para mantener nitidez orgánica y rendimiento alto.
 */
function dibujarGrano(ctx2d, bufferAux, semillaPaso, { alfaMax = 38, calido = false } = {}) {
  const ctxAux = bufferAux.getContext('2d');
  const w = bufferAux.width;
  const h = bufferAux.height;
  const img = ctxAux.createImageData(w, h);
  const d = img.data;
  const pasoBase = semillaPaso | 0;

  for (let y = 0; y < h; y += 1) {
    const filaHash = hashEntero(pasoBase, y, 17);
    for (let x = 0; x < w; x += 1) {
      const hVal = hashEntero(filaHash, x, 31);
      const lum = hVal & 255;
      const idx = (y * w + x) * 4;
      d[idx] = calido ? Math.min(255, lum + 12) : lum;
      d[idx + 1] = calido ? Math.min(255, lum + 4) : lum;
      d[idx + 2] = calido ? Math.max(0, lum - 10) : lum;
      d[idx + 3] = Math.round(((hVal >>> 8) & 255) * (alfaMax / 255));
    }
  }

  ctxAux.putImageData(img, 0, 0);
  ctx2d.save();
  ctx2d.imageSmoothingEnabled = false;
  ctx2d.drawImage(bufferAux, 0, 0, ANCHO_LIENZO, ALTO_LIENZO);
  ctx2d.restore();
}

function dibujarVineta(ctx2d, intensidad, { color = '0,0,0', radioInterno = 0.42 } = {}) {
  const grad = ctx2d.createRadialGradient(
    ANCHO_LIENZO * 0.5,
    ALTO_LIENZO * 0.5,
    ANCHO_LIENZO * radioInterno,
    ANCHO_LIENZO * 0.5,
    ALTO_LIENZO * 0.5,
    ALTO_LIENZO * 0.68
  );
  grad.addColorStop(0, `rgba(${color}, 0)`);
  grad.addColorStop(1, `rgba(${color}, ${acotar(intensidad, 0, 0.92, 0.4).toFixed(3)})`);
  ctx2d.fillStyle = grad;
  ctx2d.fillRect(0, 0, ANCHO_LIENZO, ALTO_LIENZO);
}

function dibujarTramaHalftone(ctx2d, { paso = 14, radio = 2.6, color = 'rgba(20,18,31,0.22)', rotado = false } = {}) {
  ctx2d.save();
  ctx2d.fillStyle = color;
  if (rotado) {
    ctx2d.translate(ANCHO_LIENZO * 0.5, ALTO_LIENZO * 0.5);
    ctx2d.rotate(Math.PI / 4);
    ctx2d.translate(-ANCHO_LIENZO * 0.85, -ALTO_LIENZO * 0.85);
    const maxW = ANCHO_LIENZO * 1.7;
    const maxH = ALTO_LIENZO * 1.7;
    for (let y = 0; y < maxH; y += paso) {
      for (let x = 0; x < maxW; x += paso) {
        ctx2d.beginPath();
        ctx2d.arc(x, y, radio, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }
  } else {
    for (let y = paso * 0.5; y < ALTO_LIENZO; y += paso) {
      const desfaseX = Math.floor(y / paso) % 2 === 0 ? 0 : paso * 0.5;
      for (let x = desfaseX; x < ANCHO_LIENZO; x += paso) {
        ctx2d.beginPath();
        ctx2d.arc(x, y, radio, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }
  }
  ctx2d.restore();
}

function dibujarBayerDither(ctx2d, bufferAux, intensidad) {
  // Celdas Bayer 4×4 de 3×3 px (720/3 = 240, 1280/3 ≈ 427) para nitidez móvil y resistencia a H.264.
  const w = 240;
  const h = 427;
  if (bufferAux.width !== w || bufferAux.height !== h) {
    bufferAux.width = w;
    bufferAux.height = h;
  }
  const ctxAux = bufferAux.getContext('2d');
  const img = ctxAux.createImageData(w, h);
  const d = img.data;
  const alfa = Math.round(acotar(intensidad * 148, 42, 180, 116));

  for (let y = 0; y < h; y += 1) {
    const fila = MATRIZ_BAYER_4X4[y & 3];
    for (let x = 0; x < w; x += 1) {
      const umbral = fila[x & 3] / 15;
      // Curva con mayor contraste en tonos medios y sombras para patrón reconocible
      const val = umbral < 0.5 ? Math.round(umbral * 180) : Math.round(130 + (umbral - 0.5) * 250);
      const idx = (y * w + x) * 4;
      d[idx] = val;
      d[idx + 1] = val;
      d[idx + 2] = val;
      d[idx + 3] = alfa;
    }
  }

  ctxAux.putImageData(img, 0, 0);
  ctx2d.save();
  ctx2d.imageSmoothingEnabled = false;
  ctx2d.drawImage(bufferAux, 0, 0, ANCHO_LIENZO, ALTO_LIENZO);
  ctx2d.restore();
}

function dibujarBlueprint(ctx2d, intensidad) {
  ctx2d.save();
  const pasoMenor = 20;
  const pasoMayor = 100;

  ctx2d.strokeStyle = `rgba(186, 230, 253, ${(0.12 * intensidad).toFixed(3)})`;
  ctx2d.lineWidth = 1;
  ctx2d.beginPath();
  for (let x = pasoMenor; x < ANCHO_LIENZO; x += pasoMenor) {
    if (x % pasoMayor === 0) continue;
    ctx2d.moveTo(x + 0.5, 0);
    ctx2d.lineTo(x + 0.5, ALTO_LIENZO);
  }
  for (let y = pasoMenor; y < ALTO_LIENZO; y += pasoMenor) {
    if (y % pasoMayor === 0) continue;
    ctx2d.moveTo(0, y + 0.5);
    ctx2d.lineTo(ANCHO_LIENZO, y + 0.5);
  }
  ctx2d.stroke();

  ctx2d.strokeStyle = `rgba(224, 242, 254, ${(0.26 * intensidad).toFixed(3)})`;
  ctx2d.lineWidth = 1.2;
  ctx2d.beginPath();
  for (let x = pasoMayor; x < ANCHO_LIENZO; x += pasoMayor) {
    ctx2d.moveTo(x + 0.5, 0);
    ctx2d.lineTo(x + 0.5, ALTO_LIENZO);
  }
  for (let y = pasoMayor; y < ALTO_LIENZO; y += pasoMayor) {
    ctx2d.moveTo(0, y + 0.5);
    ctx2d.lineTo(ANCHO_LIENZO, y + 0.5);
  }
  ctx2d.stroke();

  // Marco de plano técnico con marcas de registro en las esquinas
  const m = 18;
  ctx2d.strokeStyle = `rgba(240, 249, 255, ${(0.52 * intensidad).toFixed(3)})`;
  ctx2d.lineWidth = 2;
  ctx2d.strokeRect(m, m, ANCHO_LIENZO - m * 2, ALTO_LIENZO - m * 2);
  ctx2d.strokeStyle = `rgba(125, 211, 252, ${(0.35 * intensidad).toFixed(3)})`;
  ctx2d.lineWidth = 1;
  ctx2d.strokeRect(m + 6, m + 6, ANCHO_LIENZO - (m + 6) * 2, ALTO_LIENZO - (m + 6) * 2);
  ctx2d.restore();
}

function dibujarCRT(ctx2d, intensidad, frame, semilla) {
  ctx2d.save();
  // 1. Scanlines horizontales legibles en móvil (paso de 4 px, 2 px oscuros)
  const opLinea = acotar(0.34 * intensidad, 0.08, 0.44, 0.28);
  ctx2d.fillStyle = `rgba(0, 0, 0, ${opLinea.toFixed(3)})`;
  for (let y = 0; y < ALTO_LIENZO; y += 4) {
    ctx2d.fillRect(0, y, ANCHO_LIENZO, 2);
  }

  // 2. Máscara de fósforo RGB vertical perceptible + sutil brillo central de fósforo
  const opFosforo = acotar(0.11 * intensidad, 0.03, 0.16, 0.09);
  for (let x = 0; x < ANCHO_LIENZO; x += 6) {
    ctx2d.fillStyle = `rgba(255, 55, 55, ${opFosforo.toFixed(3)})`;
    ctx2d.fillRect(x, 0, 2, ALTO_LIENZO);
    ctx2d.fillStyle = `rgba(57, 255, 136, ${opFosforo.toFixed(3)})`;
    ctx2d.fillRect(x + 2, 0, 2, ALTO_LIENZO);
    ctx2d.fillStyle = `rgba(60, 160, 255, ${opFosforo.toFixed(3)})`;
    ctx2d.fillRect(x + 4, 0, 2, ALTO_LIENZO);
  }

  const gradFosforo = ctx2d.createRadialGradient(
    ANCHO_LIENZO * 0.5,
    ALTO_LIENZO * 0.48,
    40,
    ANCHO_LIENZO * 0.5,
    ALTO_LIENZO * 0.5,
    ANCHO_LIENZO * 0.62
  );
  gradFosforo.addColorStop(0, `rgba(72, 255, 150, ${(0.065 * intensidad).toFixed(3)})`);
  gradFosforo.addColorStop(1, 'rgba(72, 255, 150, 0)');
  ctx2d.fillStyle = gradFosforo;
  ctx2d.fillRect(0, 0, ANCHO_LIENZO, ALTO_LIENZO);

  // 3. Micro-parpadeo determinista por frame (sin aleatoriedad no reproducible)
  //    Desactivado en la variante accesible (--movimiento-reducido).
  const movimientoReducido =
    typeof window !== 'undefined' &&
    (window.__VIDEOCODE_MOVIMIENTO_REDUCIDO__ === true ||
      (typeof document !== 'undefined' && document.documentElement?.classList?.contains('movimiento-reducido')));
  const pulso = movimientoReducido ? 0 : (hash01(frame, semilla, 911) - 0.5) * 0.06 * intensidad;
  if (pulso > 0.002) {
    ctx2d.fillStyle = `rgba(220, 255, 235, ${pulso.toFixed(4)})`;
    ctx2d.fillRect(0, 0, ANCHO_LIENZO, ALTO_LIENZO);
  } else if (pulso < -0.002) {
    ctx2d.fillStyle = `rgba(0, 0, 0, ${Math.abs(pulso).toFixed(4)})`;
    ctx2d.fillRect(0, 0, ANCHO_LIENZO, ALTO_LIENZO);
  }

  // 4. Viñeta curva suavizada para no aplastar la base de escenas 3D oscuras
  dibujarVineta(ctx2d, 0.36 * intensidad, { color: '0, 6, 4', radioInterno: 0.44 });
  ctx2d.restore();
}

function dibujarOverlay(canvas, bufferAux, cfg, frame, pasoBoil) {
  const ctx2d = canvas.getContext('2d');
  if (!ctx2d) return;

  ctx2d.clearRect(0, 0, ANCHO_LIENZO, ALTO_LIENZO);
  const { preset, intensidad, semilla } = cfg;
  if (preset === 'ninguno' || intensidad <= 0.001) return;

  const semillaFrame = hashEntero(semilla, pasoBoil, preset.length);

  switch (preset) {
    case 'comic':
      dibujarTramaHalftone(ctx2d, {
        paso: 13,
        radio: 2.3 + intensidad * 1.1,
        color: `rgba(17,17,17,${(0.16 + 0.14 * intensidad).toFixed(3)})`,
        rotado: false,
      });
      break;

    case 'halftone':
      dibujarTramaHalftone(ctx2d, {
        paso: 12,
        radio: 2.0 + intensidad * 1.3,
        color: `rgba(20,18,31,${(0.18 + 0.16 * intensidad).toFixed(3)})`,
        rotado: true,
      });
      break;

    case 'dither':
      dibujarBayerDither(ctx2d, bufferAux, intensidad);
      break;

    case 'risografia':
      dibujarGrano(ctx2d, bufferAux, semillaFrame, { alfaMax: Math.round(48 * intensidad), calido: true });
      break;

    case 'cianotipo':
      dibujarGrano(ctx2d, bufferAux, hashEntero(semilla, 7, 19), {
        alfaMax: Math.round(34 * intensidad),
        calido: false,
      });
      dibujarVineta(ctx2d, 0.28 * intensidad, { color: '6, 24, 52', radioInterno: 0.45 });
      break;

    case 'blueprint':
      dibujarBlueprint(ctx2d, intensidad);
      break;

    case 'crt':
      dibujarCRT(ctx2d, intensidad, frame, semilla);
      break;

    case 'duotone':
      dibujarGrano(ctx2d, bufferAux, hashEntero(semilla, 3, 29), {
        alfaMax: Math.round(22 * intensidad),
        calido: false,
      });
      break;

    case 'cine16mm': {
      dibujarGrano(ctx2d, bufferAux, semillaFrame, { alfaMax: Math.round(52 * intensidad), calido: true });
      // Motas finas deterministas de película 16mm
      const cantMotas = Math.round(4 + 6 * intensidad);
      ctx2d.fillStyle = `rgba(255, 248, 232, ${(0.22 * intensidad).toFixed(3)})`;
      for (let i = 0; i < cantMotas; i += 1) {
        const mx = hash01(semillaFrame, i, 101) * ANCHO_LIENZO;
        const my = hash01(semillaFrame, i, 202) * ALTO_LIENZO;
        const mr = 0.8 + hash01(semillaFrame, i, 303) * 1.4;
        ctx2d.beginPath();
        ctx2d.arc(mx, my, mr, 0, Math.PI * 2);
        ctx2d.fill();
      }
      dibujarVineta(ctx2d, 0.38 * intensidad, { color: '18, 12, 6', radioInterno: 0.42 });
      break;
    }

    case 'noir':
      dibujarGrano(ctx2d, bufferAux, semillaFrame, { alfaMax: Math.round(54 * intensidad), calido: false });
      dibujarVineta(ctx2d, 0.64 * intensidad, { color: '0, 0, 0', radioInterno: 0.34 });
      break;

    case 'neon': {
      ctx2d.fillStyle = `rgba(120, 230, 255, ${(0.08 * intensidad).toFixed(3)})`;
      for (let y = 0; y < ALTO_LIENZO; y += 6) {
        ctx2d.fillRect(0, y, ANCHO_LIENZO, 1);
      }
      dibujarVineta(ctx2d, 0.34 * intensidad, { color: '18, 0, 36', radioInterno: 0.44 });
      break;
    }

    case 'tinta_papel':
      dibujarGrano(ctx2d, bufferAux, semillaFrame, { alfaMax: Math.round(32 * intensidad), calido: true });
      break;

    case 'optica_cine':
      dibujarGrano(ctx2d, bufferAux, semillaFrame, { alfaMax: Math.round(18 * intensidad), calido: false });
      dibujarVineta(ctx2d, 0.24 * intensidad, { color: '8, 12, 20', radioInterno: 0.48 });
      break;

    default:
      if (cfg.preset.startsWith('foto_')) dibujarVineta(ctx2d, curvasDeColor(cfg.preset.slice(5), intensidad).vineta * (cfg.en2d ? 0.55 : 1), { radioInterno: 0.46 }); // en 2D hay letreros en los bordes
      break;
  }
}

/** Con una fotografía: las capas del Laboratorio 2D (menos sus subtítulos) y los lienzos 3D que no se llaman #lienzo-3d. */
function obtenerNodosFoto(raiz, cfg, overlay) {
  if (!cfg.preset.startsWith('foto_') || !raiz) return [];
  const lab = raiz.querySelector('#laboratorio-director');
  if (lab) return [...lab.children].filter((c) => c !== overlay && !c.hasAttribute('data-vc-subtitulos'));
  return raiz.querySelector('#lienzo-3d') ? [] : [...raiz.querySelectorAll('canvas')].filter((c) => c !== overlay);
}

/**
 * Selecciona los hijos de escena de `#papel-2d` (capas de fondo y `contEscenas`,
 * `zIndex <= 10`) excluyendo el `<svg>` oculto 0×0 y todas las capas de UI/subtítulos
 * (`capasUI`: `velos` 15, `cortinilla` 20, `titular` 30, `bomba` 40, `subtitulos` 50).
 */
function obtenerNodosEscenaPapel2D(raizPapel) {
  if (!raizPapel || !raizPapel.children) return [];
  const seleccionados = [];
  for (const hijo of Array.from(raizPapel.children)) {
    if (!hijo || !hijo.style) continue;
    if (hijo.style.width === '0px' && hijo.style.height === '0px') continue;
    const zBruto = hijo.style.zIndex;
    const zNum = zBruto === '' || zBruto === 'auto' ? 0 : Number(zBruto);
    if (Number.isFinite(zNum) && zNum <= 10) {
      seleccionados.push(hijo);
    }
  }
  return seleccionados;
}

/**
 * Crea una instancia idempotente de post-procesado determinista (SVG `<defs>` +
 * `<canvas>` overlay + aislamiento de alcance por nodo DOM).
 *
 * @param {object} [opciones={}]
 * @param {HTMLElement|null} [opciones.contenedor=null] Contenedor raíz (`#app` por defecto).
 * @param {string} [opciones.idBase='vc-postproceso'] Prefijo de IDs DOM.
 */
export function crearPostProceso({ contenedor = null, idBase = 'vc-postproceso' } = {}) {
  const raiz =
    contenedor ||
    (typeof document !== 'undefined' ? document.getElementById('app') || document.body : null);

  const idSvg = `${idBase}-defs`;
  const idFiltro = `${idBase}-filtro`;
  const idOverlay = `${idBase}-overlay`;

  let svgDefs = null;
  let filtroEl = null;
  let overlayCanvas = null;
  let bufferAux = null;
  let marco3dCreadoPorInstancia = false;

  const nodosConFiltro = new Set();

  let configActual = resolverPostProceso('ninguno');
  let firmaConfigActual = '';
  let filtroCssActual = '';
  let ultimoFrame = -1;
  let ultimoSeedOverlay = '';

  function asegurarElementosDOM() {
    if (!raiz || typeof document === 'undefined') return false;

    if (!svgDefs || !svgDefs.isConnected) {
      const previoSvg = document.getElementById(idSvg);
      if (previoSvg) previoSvg.remove();

      svgDefs = document.createElementNS(NS_SVG, 'svg');
      svgDefs.setAttribute('id', idSvg);
      svgDefs.setAttribute('width', '0');
      svgDefs.setAttribute('height', '0');
      svgDefs.setAttribute('aria-hidden', 'true');
      Object.assign(svgDefs.style, {
        position: 'absolute',
        width: '0px',
        height: '0px',
        overflow: 'hidden',
        pointerEvents: 'none',
      });

      const defs = document.createElementNS(NS_SVG, 'defs');
      filtroEl = document.createElementNS(NS_SVG, 'filter');
      filtroEl.setAttribute('id', idFiltro);
      filtroEl.setAttribute('x', '0%');
      filtroEl.setAttribute('y', '0%');
      filtroEl.setAttribute('width', '100%');
      filtroEl.setAttribute('height', '100%');
      filtroEl.setAttribute('color-interpolation-filters', 'sRGB');
      defs.appendChild(filtroEl);
      svgDefs.appendChild(defs);
      raiz.appendChild(svgDefs);
    }

    if (!overlayCanvas || !overlayCanvas.isConnected) {
      const previoOverlay = document.getElementById(idOverlay);
      if (previoOverlay) previoOverlay.remove();

      overlayCanvas = document.createElement('canvas');
      overlayCanvas.id = idOverlay;
      overlayCanvas.width = ANCHO_LIENZO;
      overlayCanvas.height = ALTO_LIENZO;
      Object.assign(overlayCanvas.style, {
        position: 'absolute',
        inset: '0',
        width: `${ANCHO_LIENZO}px`,
        height: `${ALTO_LIENZO}px`,
        pointerEvents: 'none',
        display: 'none',
        zIndex: '5500',
      });
      raiz.appendChild(overlayCanvas);
    }

    if (!bufferAux) {
      bufferAux = document.createElement('canvas');
      bufferAux.width = 180;
      bufferAux.height = 320;
    }

    return true;
  }

  /**
   * Envuelve `#lienzo-3d` en `#vc-marco-3d` preservando su posición en `#app`
   * para nunca tocar `#lienzo-3d.style.filter` (reservado para `fxPantalla.js`).
   */
  function asegurarMarco3D() {
    if (!raiz || typeof document === 'undefined') return null;
    const lienzo = raiz.querySelector('#lienzo-3d');
    if (!lienzo) return null;

    if (lienzo.parentElement && lienzo.parentElement.id === ID_MARCO_3D) {
      return lienzo.parentElement;
    }

    const marco = document.createElement('div');
    marco.id = ID_MARCO_3D;
    Object.assign(marco.style, {
      position: 'absolute',
      inset: '0',
      width: `${ANCHO_LIENZO}px`,
      height: `${ALTO_LIENZO}px`,
      zIndex: '1',
      pointerEvents: 'none',
    });

    const padre = lienzo.parentElement || raiz;
    padre.insertBefore(marco, lienzo);
    marco.appendChild(lienzo);
    marco3dCreadoPorInstancia = true;
    return marco;
  }

  function limpiarFiltrosNodos() {
    for (const nodo of nodosConFiltro) {
      if (nodo && nodo.style) {
        nodo.style.filter = '';
      }
    }
    nodosConFiltro.clear();
  }

  function esPapel2DVisible(papel2d) {
    if (!papel2d || !papel2d.isConnected) return false;
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      return window.getComputedStyle(papel2d).display !== 'none';
    }
    return papel2d.style?.display !== 'none';
  }

  function calcularZIndexOverlay(cfg) {
    if (cfg.alcance === 'canvas3d') return '2';
    if (cfg.alcance === 'todo') return cfg.cubrirHud ? '9998' : '5550';
    return '5500';
  }

  /**
   * Posiciona el `<canvas>` overlay de forma idempotente:
   * - `alcance === 'escena'` + `#papel-2d` visible → dentro de `#papel-2d` con `z-index: 12`
   *   (entre `contEscenas` z=10 y `capasUI.velos` z=15, sin tapar titular/bomba/subtítulos).
   * - En cualquier otro caso → dentro de `#app` (`raiz`) con su z-index correspondiente.
   */
  function ubicarOverlay() {
    if (!overlayCanvas || !raiz) return;
    const letras = configActual.preset.startsWith('foto_') && raiz.querySelector('#laboratorio-director > [data-vc-subtitulos]');
    if (letras) { // Laboratorio 2D: justo debajo de los subtítulos, que no se oscurecen
      if (overlayCanvas.nextElementSibling !== letras) letras.parentElement.insertBefore(overlayCanvas, letras);
      overlayCanvas.style.zIndex = 'auto';
      return;
    }
    const papel2d = raiz.querySelector('#papel-2d');
    const enPapel2d = configActual.alcance === 'escena' && esPapel2DVisible(papel2d);
    const padreObjetivo = enPapel2d ? papel2d : raiz;
    const zObjetivo = enPapel2d ? '12' : calcularZIndexOverlay(configActual);

    if (overlayCanvas.parentElement !== padreObjetivo) {
      padreObjetivo.appendChild(overlayCanvas);
    }
    if (overlayCanvas.style.zIndex !== zObjetivo) {
      overlayCanvas.style.zIndex = zObjetivo;
    }
  }

  function desmontarElementosDOM() {
    if (svgDefs && svgDefs.parentNode) svgDefs.parentNode.removeChild(svgDefs);
    if (overlayCanvas && overlayCanvas.parentNode) overlayCanvas.parentNode.removeChild(overlayCanvas);
    svgDefs = null;
    filtroEl = null;
    overlayCanvas = null;
    bufferAux = null;

    if (marco3dCreadoPorInstancia && raiz) {
      const marco = raiz.querySelector(`#${ID_MARCO_3D}`);
      if (marco && marco.parentNode) {
        const lienzo = marco.querySelector('#lienzo-3d');
        if (lienzo) {
          marco.parentNode.insertBefore(lienzo, marco);
        }
        marco.parentNode.removeChild(marco);
      }
      marco3dCreadoPorInstancia = false;
    }
  }

  function aplicarFiltroAlDOM() {
    limpiarFiltrosNodos();

    if (!raiz) return;

    const activo = configActual.preset !== 'ninguno' && configActual.intensidad > 0.001;
    if (overlayCanvas) {
      ubicarOverlay();
      overlayCanvas.style.mixBlendMode = configActual.modoMezcla || 'normal';
      overlayCanvas.style.display = activo ? 'block' : 'none';
      overlayCanvas.style.opacity = activo ? '1' : '0';
    }

    if (!activo || !filtroCssActual) return;

    if (configActual.alcance === 'todo') {
      raiz.style.filter = filtroCssActual;
      nodosConFiltro.add(raiz);
      return;
    }

    if (configActual.alcance === 'canvas3d') {
      const marco3d = asegurarMarco3D();
      if (marco3d) {
        marco3d.style.filter = filtroCssActual;
        nodosConFiltro.add(marco3d);
      }
      return;
    }

    // alcance === 'escena' (por defecto): #vc-marco-3d + capas de escena de #papel-2d
    const marco3d = asegurarMarco3D();
    if (marco3d) {
      marco3d.style.filter = filtroCssActual;
      nodosConFiltro.add(marco3d);
    }

    const papel2d = raiz.querySelector('#papel-2d');
    if (papel2d) {
      for (const nodoEscena of obtenerNodosEscenaPapel2D(papel2d)) {
        nodoEscena.style.filter = filtroCssActual;
        nodosConFiltro.add(nodoEscena);
      }
    }
    for (const nodo of obtenerNodosFoto(raiz, configActual, overlayCanvas)) {
      nodo.style.filter = filtroCssActual;
      nodosConFiltro.add(nodo);
    }
  }

  /**
   * Configura preset, intensidad, alcance y tonos. Es idempotente y perezoso:
   * con `'ninguno'` no crea `<svg>`, `<canvas>` ni `#vc-marco-3d` (y limpia si existían).
   */
  function configurar(presetOConfig = 'ninguno', temaOpcional = null) {
    const nueva = resolverPostProceso(presetOConfig, temaOpcional);
    const activo = nueva.preset !== 'ninguno' && nueva.intensidad > 0.001;

    if (!activo) {
      limpiar();
      return obtenerEstado();
    }

    const firma = JSON.stringify([
      nueva.preset,
      Number(nueva.intensidad.toFixed(4)),
      nueva.alcance,
      nueva.cubrirHud,
      nueva.semilla,
      nueva.colorOscuro,
      nueva.colorClaro,
    ]);

    const domListo = asegurarElementosDOM();
    if (firma === firmaConfigActual && domListo) {
      aplicarFiltroAlDOM();
      return obtenerEstado();
    }

    configActual = nueva;
    firmaConfigActual = firma;
    ultimoSeedOverlay = '';

    const { svgInterno, filtroCss } = construirDefinicionFiltro(configActual, idFiltro);
    filtroCssActual = filtroCss;

    if (filtroEl) {
      filtroEl.innerHTML = svgInterno;
    }

    aplicarFiltroAlDOM();

    if (ultimoFrame >= 0) {
      actualizar(ultimoFrame, 30);
    }

    return obtenerEstado();
  }

  /**
   * Actualización determinista por frame (`window.irAFrame(frame, fps)`).
   * Solo redibuja el overlay cuando cambia el paso de boil/seed o la configuración.
   */
  function actualizar(frame = 0, fps = 30) {
    const f = Math.max(0, Math.round(Number(frame) || 0));
    const tasa = Number(fps) > 0 ? Number(fps) : 30;
    ultimoFrame = f;

    if (configActual.preset === 'ninguno' || configActual.intensidad <= 0.001) {
      return;
    }

    if (!asegurarElementosDOM()) return;

    // Re-enlazar de forma perezosa y reubicar overlay si cambió la visibilidad de `#papel-2d`
    if (configActual.alcance === 'escena') {
      const papel2d = raiz.querySelector('#papel-2d');
      ubicarOverlay();
      if (papel2d) {
        for (const nodoEscena of obtenerNodosEscenaPapel2D(papel2d)) {
          if (!nodosConFiltro.has(nodoEscena) && filtroCssActual) {
            nodoEscena.style.filter = filtroCssActual;
            nodosConFiltro.add(nodoEscena);
          }
        }
      }
      for (const nodo of obtenerNodosFoto(raiz, configActual, overlayCanvas)) {
        if (!nodosConFiltro.has(nodo) && filtroCssActual) {
          nodo.style.filter = filtroCssActual;
          nodosConFiltro.add(nodo);
        }
      }
      const lienzo = raiz.querySelector('#lienzo-3d');
      if (lienzo && (!lienzo.parentElement || lienzo.parentElement.id !== ID_MARCO_3D)) {
        const marco3d = asegurarMarco3D();
        if (marco3d && filtroCssActual) {
          marco3d.style.filter = filtroCssActual;
          nodosConFiltro.add(marco3d);
        }
      }
    }

    const escalaFps = Math.max(1, Math.round(tasa / 30));
    const cadencia = configActual.cadenciaBoil > 0 ? configActual.cadenciaBoil * escalaFps : 0;
    const pasoBoil = cadencia > 0 ? Math.floor(f / cadencia) : 0;
    const claveSeed = `${firmaConfigActual}|${pasoBoil}`;

    if (claveSeed === ultimoSeedOverlay) {
      return;
    }

    ultimoSeedOverlay = claveSeed;
    dibujarOverlay(overlayCanvas, bufferAux, { ...configActual, en2d: Boolean(raiz?.querySelector('#laboratorio-director')) }, f, pasoBoil);
  }

  function obtenerEstado() {
    return {
      preset: configActual.preset,
      intensidad: configActual.intensidad,
      alcance: configActual.alcance,
      cubrirHud: configActual.cubrirHud,
      semilla: configActual.semilla,
      colorOscuro: configActual.colorOscuro,
      colorClaro: configActual.colorClaro,
      activo: configActual.preset !== 'ninguno' && configActual.intensidad > 0.001,
      ultimoFrame,
      ultimoSeedOverlay,
    };
  }

  function limpiar() {
    limpiarFiltrosNodos();
    configActual = resolverPostProceso('ninguno');
    firmaConfigActual = '';
    filtroCssActual = '';
    ultimoSeedOverlay = '';
    desmontarElementosDOM();
  }

  function destruir() {
    limpiar();
  }

  return {
    configurar,
    actualizar,
    obtenerEstado,
    limpiar,
    destruir,
  };
}

/**
 * Fotografía para un proyecto con motor propio, sin `crearTimeline` (que ya la pone sola con `foto` en proyecto.json):
 *   const foto = crearFotografia({ contenedor, escena });   // una vez
 *   foto.dibujar('intriga', () => renderizador.render(escena, camara));   // en cada fotograma; sin nombre, no cambia nada
 */
export function crearFotografia({ contenedor = null, escena = null } = {}) {
  const post = crearPostProceso({ contenedor, idBase: 'vc-fotografia' });
  return {
    dibujar(nombre, pintar) {
      post.configurar(nombre ? `foto_${nombre}` : 'ninguno');
      if (nombre) post.actualizar(0, 30);
      const volver = teñirLuces(escena, nombre);
      try { pintar(); } finally { volver(); }
    },
  };
}
