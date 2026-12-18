// propsEscena.js — objetos físicos de la dirección visual v2, anclados al suelo
// (o a la mesa en casa) y registrados en el mundo para el Y-sort. Cada builder
// devuelve { grupo, anclaX, anclaY, sueloY, actualizar? } con el grupo exterior
// libre de transform (la entrada la anima el beat) y el dibujo en un grupo interno.
import { crearElSvg, hash01, modPositivo } from '@libreria/editorial2d/index.js';

function grupoLocal(padre, x, sueloY, escala = 1, rot = 0) {
  const grupo = crearElSvg('g', {}, padre);
  const inner = crearElSvg('g', { transform: `translate(${x} ${sueloY}) rotate(${rot}) scale(${escala})` }, grupo);
  return { grupo, inner };
}
function el(etiqueta, attrs, padre) { return crearElSvg(etiqueta, attrs, padre); }
function texto(padre, x, y, contenido, tam, color, peso = 800) {
  const t = el('text', { x, y, 'text-anchor': 'middle', 'font-size': tam, 'font-weight': peso, fill: color, 'font-family': 'Arial, sans-serif' }, padre);
  t.textContent = contenido;
  return t;
}
function circulo(padre, cx, cy, r, fill, opacity) {
  const attrs = { cx, cy, r, fill };
  if (opacity !== undefined) attrs.opacity = opacity;
  return el('circle', attrs, padre);
}
function moneda(padre, cx, cy, r = 12) {
  circulo(padre, cx, cy, r, '#f2c14e');
  circulo(padre, cx, cy, r * 0.62, '#ffd970');
}
function atril(padre, ancho, alto) {
  el('line', { x1: -ancho / 2 + 12, y1: 0, x2: -ancho / 2 + 34, y2: -alto + 30, stroke: '#6e5136', 'stroke-width': 9, 'stroke-linecap': 'round' }, padre);
  el('line', { x1: ancho / 2 - 12, y1: 0, x2: ancho / 2 - 34, y2: -alto + 30, stroke: '#6e5136', 'stroke-width': 9, 'stroke-linecap': 'round' }, padre);
  el('line', { x1: -ancho / 2 - 4, y1: -alto * 0.42, x2: ancho / 2 + 4, y2: -alto * 0.42, stroke: '#6e5136', 'stroke-width': 8, 'stroke-linecap': 'round' }, padre);
}

export function montarMiniBanco(padre, { x = 120, sueloY = 905, escala = 1, clausurado = false } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('rect', { x: -100, y: -205, width: 200, height: 205, rx: 8, fill: '#e6d3ac' }, inner);
  el('polygon', { points: '-118,-205 118,-205 92,-250 -92,-250', fill: '#5d4a32' }, inner);
  el('rect', { x: -72, y: -196, width: 144, height: 36, rx: 6, fill: '#f7efdc' }, inner);
  texto(inner, 0, -170, 'BANCO', 24, '#43331f');
  for (const wx of [-78, 52]) {
    el('rect', { x: wx, y: -140, width: 34, height: 52, rx: 4, fill: '#8fb6c9' }, inner);
    el('line', { x1: wx + 17, y1: -140, x2: wx + 17, y2: -88, stroke: '#5d7a8a', 'stroke-width': 4 }, inner);
    el('line', { x1: wx, y1: -114, x2: wx + 34, y2: -114, stroke: '#5d7a8a', 'stroke-width': 4 }, inner);
  }
  el('line', { x1: -26, y1: -64, x2: 26, y2: -64, stroke: '#4a3620', 'stroke-width': 5 }, inner);
  el('line', { x1: -26, y1: -32, x2: 26, y2: -32, stroke: '#4a3620', 'stroke-width': 5 }, inner);
  el('rect', { x: -26, y: -128, width: 52, height: 128, rx: 5, fill: '#6b4f30' }, inner);
  if (clausurado) {
    el('rect', { x: -44, y: -104, width: 88, height: 15, rx: 4, fill: '#9a6a3b', transform: 'rotate(18 0 -96)' }, inner);
    el('rect', { x: -44, y: -66, width: 88, height: 15, rx: 4, fill: '#8a5f33', transform: 'rotate(-18 0 -58)' }, inner);
  }
  el('line', { x1: -108, y1: -6, x2: 108, y2: -6, stroke: '#b09a72', 'stroke-width': 10, 'stroke-linecap': 'round' }, inner);
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarColchon(padre, { x = 600, sueloY = 955, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('rect', { x: -112, y: -78, width: 224, height: 58, rx: 20, fill: '#a8c8e8' }, inner);
  el('rect', { x: -112, y: -48, width: 224, height: 28, rx: 14, fill: '#8fb4dd' }, inner);
  for (const lx of [-66, 0, 66]) el('line', { x1: lx, y1: -72, x2: lx, y2: -28, stroke: '#7ba3cf', 'stroke-width': 5 }, inner);
  el('rect', { x: -102, y: -112, width: 92, height: 40, rx: 16, fill: '#fdfaf2' }, inner);
  moneda(inner, 48, -92, 14); moneda(inner, 76, -100, 12); moneda(inner, 62, -76, 11);
  for (const lx of [-84, 84]) el('rect', { x: lx - 7, y: -22, width: 14, height: 22, rx: 4, fill: '#6e5136' }, inner);
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarEscudo(padre, { x = 360, sueloY = 975, escala = 1, texto: etiqueta = '' } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('rect', { x: -6, y: -290, width: 12, height: 290, rx: 5, fill: '#5d4a32' }, inner);
  el('ellipse', { cx: 0, cy: -4, rx: 44, ry: 9, fill: '#5d4a32' }, inner);
  el('path', { d: 'M -78,-282 L 78,-282 L 78,-208 Q 78,-142 0,-112 Q -78,-142 -78,-208 Z', fill: '#1f4e9c', stroke: '#f7efdc', 'stroke-width': 7 }, inner);
  el('polyline', { points: '-38,-212  -8,-182  44,-242', fill: 'none', stroke: '#ffffff', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, inner);
  if (etiqueta) {
    el('rect', { x: -88, y: -104, width: 176, height: 46, rx: 10, fill: '#f7efdc', stroke: '#43331f', 'stroke-width': 4 }, inner);
    texto(inner, 0, -72, etiqueta, 34, '#43331f');
  }
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarTarjetaCuenta(padre, { x = 470, sueloY = 955, escala = 1, rot = -5, monto = '$12.000', sub = 'EJEMPLO FICTICIO' } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala, rot);
  el('ellipse', { cx: 0, cy: 2, rx: 170, ry: 14, fill: '#43331f', opacity: 0.25 }, inner);
  el('rect', { x: -165, y: -215, width: 330, height: 200, rx: 16, fill: '#1f4e9c' }, inner);
  el('path', { d: 'M -165,-199 L 165,-199 L 165,-171 L -165,-171 Z', fill: '#ffd600' }, inner);
  texto(inner, 0, -185, 'BANCO EJEMPLO · DON CARLOS', 19, '#141414');
  el('rect', { x: -140, y: -150, width: 46, height: 34, rx: 6, fill: '#ffd970' }, inner);
  texto(inner, 18, -92, monto, 56, '#ffd600');
  texto(inner, 0, -42, sub, 19, '#ffffff', 700);
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarFrasco(padre, { x = 520, sueloY = 965, escala = 1, congelado = false, roto = false } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  const colorMoneda = roto ? '#9a938a' : '#f2c14e';
  for (let i = 0; i < 7; i++) circulo(inner, -32 + (i % 3) * 30 + (i > 4 ? 8 : 0), -38 - Math.floor(i / 3) * 24, 14, colorMoneda);
  el('rect', { x: -56, y: -150, width: 112, height: 142, rx: 18, fill: '#bfe0f2', opacity: 0.55 }, inner);
  el('rect', { x: -56, y: -150, width: 112, height: 142, rx: 18, fill: 'none', stroke: '#7fa8bd', 'stroke-width': 6 }, inner);
  el('rect', { x: -62, y: -176, width: 124, height: 28, rx: 9, fill: '#8a5f33' }, inner);
  let hielo = null;
  if (congelado) {
    hielo = el('polygon', { points: '-78,-186 -30,-214 8,-188 44,-220 78,-184 66,-120 20,-138 -24,-118 -62,-140', fill: '#d9eef9', opacity: 0.85 }, inner);
    for (const [sx, sy] of [[-38, -196], [18, -202], [52, -178]]) {
      el('line', { x1: sx - 10, y1: sy, x2: sx + 10, y2: sy, stroke: '#5d8fae', 'stroke-width': 4 }, inner);
      el('line', { x1: sx, y1: sy - 10, x2: sx, y2: sy + 10, stroke: '#5d8fae', 'stroke-width': 4 }, inner);
    }
  }
  if (roto) {
    el('polyline', { points: '30,-150 12,-108 34,-72 14,-34', fill: 'none', stroke: '#43331f', 'stroke-width': 4 }, inner);
    circulo(inner, 78, -14, 12, '#9a938a'); circulo(inner, 104, -10, 10, '#9a938a');
  }
  const propFrasco = { grupo, anclaX: x, anclaY: sueloY, sueloY };
  if (hielo) propFrasco.actualizar = (tSeg) => hielo.setAttribute('opacity', (0.68 + Math.abs(Math.sin(tSeg * 1.7)) * 0.3).toFixed(2));
  return propFrasco;
}

export function montarCalendario(padre, { x = 520, sueloY = 970, escala = 1, mes = 'MARZO', anio = '1999', dia = '8', sub = '' } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  atril(inner, 220, 275);
  el('rect', { x: -105, y: -275, width: 210, height: 215, rx: 10, fill: '#fdfaf2', stroke: '#43331f', 'stroke-width': 5 }, inner);
  el('rect', { x: -105, y: -275, width: 210, height: 52, rx: 10, fill: '#b03a2e' }, inner);
  texto(inner, 0, -240, `${mes} ${anio}`, 27, '#ffffff');
  texto(inner, 0, -128, dia, 92, '#43331f');
  if (sub) texto(inner, 0, -84, sub, 20, '#b03a2e', 700);
  const hoja = el('g', {}, inner);
  el('path', { d: 'M 105,-275 L 58,-275 L 105,-228 Z', fill: '#e8dcc0' }, hoja);
  return {
    grupo, anclaX: x, anclaY: sueloY, sueloY,
    actualizar(tSeg) { hoja.setAttribute('transform', `rotate(${(-Math.sin(tSeg * 1.6) * 16).toFixed(1)} 105 -275)`); }
  };
}

export function montarRelojPared(padre, { x = 540, sueloY = 975, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('rect', { x: -7, y: -275, width: 14, height: 275, rx: 6, fill: '#5d4a32' }, inner);
  el('ellipse', { cx: 0, cy: -4, rx: 48, ry: 10, fill: '#5d4a32' }, inner);
  circulo(inner, 0, -215, 72, '#fdfaf2');
  el('circle', { cx: 0, cy: -215, r: 72, fill: 'none', stroke: '#43331f', 'stroke-width': 9 }, inner);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circulo(inner, Math.sin(a) * 56, -215 - Math.cos(a) * 56, 4.5, '#43331f');
  }
  el('line', { x1: 0, y1: -215, x2: -24, y2: -178, stroke: '#43331f', 'stroke-width': 9, 'stroke-linecap': 'round' }, inner);
  const aguja = el('g', {}, inner);
  el('line', { x1: 0, y1: -215, x2: 0, y2: -272, stroke: '#b03a2e', 'stroke-width': 7, 'stroke-linecap': 'round' }, aguja);
  circulo(inner, 0, -215, 9, '#43331f');
  return {
    grupo, anclaX: x, anclaY: sueloY, sueloY,
    actualizar(tSeg) { aguja.setAttribute('transform', `rotate(${((tSeg * 36) % 360).toFixed(1)} 0 -215)`); }
  };
}

export function montarPeriodico(padre, { x = 500, sueloY = 960, escala = 1, linea1 = 'CIERRA', linea2 = 'EL BANCO', rot = 0 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala, rot);
  atril(inner, 250, 260);
  el('rect', { x: -118, y: -262, width: 236, height: 215, rx: 6, fill: '#fdfaf2', stroke: '#43331f', 'stroke-width': 5 }, inner);
  texto(inner, 0, -226, 'EL DIARIO', 26, '#43331f');
  texto(inner, 0, -178, linea1, 44, '#b03a2e');
  texto(inner, 0, -134, linea2, 44, '#b03a2e');
  for (let i = 0; i < 4; i++) el('rect', { x: -92, y: -112 + i * 18, width: 184 - (i % 2) * 44, height: 9, rx: 4, fill: '#b8ab90' }, inner);
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarBalanza(padre, { x = 520, sueloY = 945, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('rect', { x: -8, y: -205, width: 16, height: 190, rx: 6, fill: '#43331f' }, inner);
  el('ellipse', { cx: 0, cy: -6, rx: 58, ry: 11, fill: '#43331f' }, inner);
  const viga = el('g', {}, inner);
  el('line', { x1: -150, y1: -205, x2: 150, y2: -205, stroke: '#43331f', 'stroke-width': 10, 'stroke-linecap': 'round' }, viga);
  for (const lado of [-1, 1]) {
    el('line', { x1: lado * 150, y1: -205, x2: lado * 150, y2: -158, stroke: '#43331f', 'stroke-width': 5 }, viga);
    el('path', { d: `M ${lado * 150 - 44},-158 Q ${lado * 150},-122 ${lado * 150 + 44},-158 Z`, fill: '#c9a86a' }, viga);
  }
  el('rect', { x: -172, y: -196, width: 44, height: 36, rx: 4, fill: '#e6d3ac' }, viga);
  el('polygon', { points: '-178,-196 -122,-196 -136,-212 -164,-212', fill: '#5d4a32' }, viga);
  el('rect', { x: 128, y: -186, width: 44, height: 26, rx: 10, fill: '#a8c8e8' }, viga);
  circulo(viga, 140, -192, 8, '#f2c14e'); circulo(viga, 160, -192, 8, '#f2c14e');
  return {
    grupo, anclaX: x, anclaY: sueloY, sueloY,
    actualizar(tSeg) { viga.setAttribute('transform', `rotate(${(Math.sin(tSeg * 0.9) * 5).toFixed(2)} 0 -205)`); }
  };
}

export function montarGraficoCaida(padre, { x = 520, sueloY = 960, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  atril(inner, 240, 255);
  el('rect', { x: -118, y: -258, width: 236, height: 205, rx: 10, fill: '#fdfaf2', stroke: '#43331f', 'stroke-width': 5 }, inner);
  el('line', { x1: -92, y1: -88, x2: -92, y2: -224, stroke: '#43331f', 'stroke-width': 5 }, inner);
  el('line', { x1: -92, y1: -88, x2: 96, y2: -88, stroke: '#43331f', 'stroke-width': 5 }, inner);
  moneda(inner, -66, -208, 15); moneda(inner, -20, -186, 12); moneda(inner, 26, -162, 9);
  el('polyline', { points: '-66,-208 -20,-186 30,-158 78,-120', fill: 'none', stroke: '#b03a2e', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, inner);
  const flecha = el('g', {}, inner);
  el('polygon', { points: '78,-120 52,-124 72,-100', fill: '#b03a2e', transform: 'rotate(24 78 -120)' }, flecha);
  return {
    grupo, anclaX: x, anclaY: sueloY, sueloY,
    actualizar(tSeg) { const s = 1 + Math.sin(tSeg * 3) * 0.12; flecha.setAttribute('transform', `translate(78 -120) scale(${s.toFixed(3)}) translate(-78 120)`); }
  };
}

export function montarBolsaBotin(padre, { x = 120, sueloY = 970, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('path', { d: 'M -52,-18 Q -66,-96 -24,-122 L -16,-140 L 14,-140 L 22,-122 Q 62,-96 50,-18 Q 24,6 -52,-18 Z', fill: '#b08d57' }, inner);
  el('rect', { x: -22, y: -148, width: 44, height: 16, rx: 7, fill: '#8a6a3d' }, inner);
  el('rect', { x: -34, y: -84, width: 30, height: 24, rx: 4, fill: '#d9c9a8' }, inner);
  moneda(inner, 62, -16, 12); moneda(inner, 88, -10, 10);
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarCarpeta(padre, { x = 480, sueloY = 900, escala = 1, rot = -7 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala, rot);
  el('rect', { x: -52, y: -168, width: 118, height: 148, rx: 5, fill: '#fdfaf2', transform: 'rotate(-6 -52 -168)' }, inner);
  el('rect', { x: -30, y: -178, width: 118, height: 148, rx: 5, fill: '#f3ead2', transform: 'rotate(5 -30 -178)' }, inner);
  el('path', { d: 'M -88,-24 L -88,-150 Q -88,-162 -76,-162 L -38,-162 Q -28,-162 -24,-152 L -14,-138 L 76,-138 Q 88,-138 88,-126 L 88,-24 Q 88,-12 76,-12 L -76,-12 Q -88,-12 -88,-24 Z', fill: '#d9a960' }, inner);
  el('rect', { x: -88, y: -138, width: 176, height: 126, rx: 8, fill: 'none', stroke: '#b4833f', 'stroke-width': 5 }, inner);
  for (let i = 0; i < 3; i++) el('rect', { x: -62, y: -104 + i * 34, width: 124 - i * 26, height: 12, rx: 6, fill: '#b4833f', opacity: 0.65 }, inner);
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarListaCheck(padre, { x = 590, sueloY = 975, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  atril(inner, 200, 290);
  el('rect', { x: -92, y: -292, width: 184, height: 242, rx: 10, fill: '#fdfaf2', stroke: '#43331f', 'stroke-width': 5 }, inner);
  el('rect', { x: -92, y: -292, width: 184, height: 46, rx: 10, fill: '#1f4e9c' }, inner);
  texto(inner, 0, -260, 'LISTA', 28, '#ffffff');
  const checks = [];
  for (let i = 0; i < 3; i++) {
    const cy = -212 + i * 62;
    el('rect', { x: -72, y: cy - 24, width: 30, height: 30, rx: 6, fill: 'none', stroke: '#43331f', 'stroke-width': 4 }, inner);
    el('rect', { x: -28, y: cy - 16, width: 96 - i * 14, height: 11, rx: 5, fill: '#b8ab90' }, inner);
    const marca = el('polyline', { points: `-80,${cy - 8} -70,${cy + 4} -48,${cy - 22}`, fill: 'none', stroke: '#2e8b57', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.12 }, inner);
    checks.push(marca);
  }
  return {
    grupo, anclaX: x, anclaY: sueloY, sueloY,
    actualizar(tSeg) {
      checks.forEach((marca, i) => {
        const aparece = tSeg > 0.9 + i * 1.5 ? 1 : 0.12;
        marca.setAttribute('opacity', aparece.toFixed(2));
      });
    }
  };
}

export function montarGlobo(padre, { x = 470, sueloY = 980, escala = 1, texto: simbolo = '?' } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('rect', { x: -5, y: -235, width: 10, height: 235, rx: 5, fill: '#5d4a32' }, inner);
  el('ellipse', { cx: 0, cy: -4, rx: 40, ry: 9, fill: '#5d4a32' }, inner);
  const nube = el('g', {}, inner);
  circulo(nube, -52, -278, 40, '#ffffff'); circulo(nube, 0, -296, 52, '#ffffff'); circulo(nube, 52, -278, 40, '#ffffff');
  el('rect', { x: -76, y: -296, width: 152, height: 62, fill: '#ffffff' }, nube);
  el('polygon', { points: '-18,-238 26,-238 2,-204', fill: '#ffffff' }, nube);
  texto(nube, 0, -252, simbolo, 72, '#b03a2e');
  return {
    grupo, anclaX: x, anclaY: sueloY, sueloY,
    actualizar(tSeg) { nube.setAttribute('transform', `translate(${(Math.sin(tSeg * 1.8) * 5).toFixed(2)} ${(Math.cos(tSeg * 2.3) * 4).toFixed(2)})`); }
  };
}

export function montarMegafono(padre, { x = 590, sueloY = 960, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  el('rect', { x: -6, y: -210, width: 12, height: 210, rx: 6, fill: '#5d4a32' }, inner);
  el('ellipse', { cx: 0, cy: -4, rx: 42, ry: 9, fill: '#5d4a32' }, inner);
  el('polygon', { points: '34,-258 96,-222 96,-286 34,-250', fill: '#b03a2e' }, inner);
  el('rect', { x: 14, y: -258, width: 26, height: 34, rx: 6, fill: '#43331f' }, inner);
  const arcos = el('g', { fill: 'none', stroke: '#b03a2e', 'stroke-width': 8, 'stroke-linecap': 'round' }, inner);
  el('path', { d: 'M 112,-278 Q 134,-254 112,-230', fill: 'none', stroke: '#b03a2e', 'stroke-width': 8 }, arcos);
  el('path', { d: 'M 130,-292 Q 162,-254 130,-216', fill: 'none', stroke: '#b03a2e', 'stroke-width': 8 }, arcos);
  return {
    grupo, anclaX: x, anclaY: sueloY, sueloY,
    actualizar(tSeg) { arcos.setAttribute('opacity', (0.45 + Math.abs(Math.sin(tSeg * 2.4)) * 0.55).toFixed(2)); }
  };
}

export function montarPilaMonedas(padre, { x = 375, sueloY = 845, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  const pilas = [[-52, 3], [0, 5], [52, 8]];
  for (const [px, alto] of pilas) {
    for (let i = 0; i < alto; i++) el('ellipse', { cx: px, cy: -10 - i * 11, rx: 24, ry: 9, fill: i % 2 ? '#f2c14e' : '#ffd970', stroke: '#c9962e', 'stroke-width': 2 }, inner);
  }
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarHuella(padre, { x = 290, sueloY = 845, escala = 1 } = {}) {
  const { grupo, inner } = grupoLocal(padre, x, sueloY, escala);
  circulo(inner, 0, -58, 58, '#dbeafe');
  el('circle', { cx: 0, cy: -58, r: 58, fill: 'none', stroke: '#1f4e9c', 'stroke-width': 6 }, inner);
  for (const r of [42, 28, 15]) el('circle', { cx: 0, cy: -58, r, fill: 'none', stroke: '#1f4e9c', 'stroke-width': 6, 'stroke-dasharray': '70 40', opacity: 0.85 }, inner);
  circulo(inner, 0, -58, 7, '#1f4e9c');
  return { grupo, anclaX: x, anclaY: sueloY, sueloY };
}

export function montarLluviaMonedas(padre, { x = 360, yTop = 340, yBase = 700, ancho = 240, cantidad = 10 } = {}) {
  const grupo = crearElSvg('g', {}, padre);
  const monedas = [];
  for (let i = 0; i < cantidad; i++) {
    const semilla = i * 7.31 + x;
    const cx = x - ancho / 2 + hash01(semilla) * ancho;
    const c = el('g', {}, grupo);
    circulo(c, 0, 0, 13, '#f2c14e');
    circulo(c, 0, 0, 8, '#ffd970');
    monedas.push({ nodo: c, cx, fase: hash01(semilla + 3) * (yBase - yTop) });
  }
  const rango = Math.max(40, yBase - yTop);
  return {
    grupo, anclaX: x, anclaY: yBase, sueloY: yBase,
    actualizar(tSeg) {
      for (const m of monedas) {
        const cy = yTop + modPositivo(m.fase + tSeg * 95, rango);
        m.nodo.setAttribute('transform', `translate(${m.cx.toFixed(1)} ${cy.toFixed(1)})`);
      }
    }
  };
}

export function montarMarcasFila(padre, { x1 = 180, x2 = 540, sueloY = 985 } = {}) {
  const grupo = crearElSvg('g', {}, padre);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    el('ellipse', { cx: x1 + (x2 - x1) * t, cy: sueloY + (i % 2 ? 8 : -8), rx: 20, ry: 8, fill: '#43331f', opacity: 0.28 }, grupo);
  }
  return { grupo, anclaX: (x1 + x2) / 2, anclaY: sueloY, sueloY };
}
