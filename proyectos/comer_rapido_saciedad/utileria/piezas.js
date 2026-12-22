// piezas.js — piezas SVG reutilizables (reloj, plato, vaso, móvil, tenedor e infografías).
// Todo es determinista: cada pieza expone funciones de fijado (fijar/fijarArco) por tiempo/progreso.
import { crearElSvg, asegurarSvgContenedor, lim, mezcla, suavizar } from '@libreria/editorial2d/index.js';

const FUENTE = "'Plus Jakarta Sans','Inter','Segoe UI',system-ui,sans-serif";

/** Devuelve el SVG frontal del beat (overlays en espacio de pantalla). */
export function obtenerCapaFrente(capas) {
  return asegurarSvgContenedor(capas.frente);
}

/** Punto de una curva cuadrática en t. */
export function puntoCuadratico(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

/** Reloj analógico: agujas de hora y minuto configurables. */
export function crearRelojMural(padre, { x = 360, y = 300, radio = 70, color = '#22303f', acento = '#f2c14e' } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y})` }, padre);
  crearElSvg('circle', { cx: 0, cy: 0, r: (radio + 8).toFixed(1), fill: '#f8f4ea', stroke: color, 'stroke-width': 6 }, grupo);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    crearElSvg('line', {
      x1: (Math.sin(a) * (radio - 14)).toFixed(1), y1: (-Math.cos(a) * (radio - 14)).toFixed(1),
      x2: (Math.sin(a) * (radio - 5)).toFixed(1), y2: (-Math.cos(a) * (radio - 5)).toFixed(1),
      stroke: color, 'stroke-width': i % 3 === 0 ? 4 : 2, 'stroke-linecap': 'round',
    }, grupo);
  }
  const agujaHora = crearElSvg('line', { x1: 0, y1: 0, x2: 0, y2: (-radio * 0.45).toFixed(1), stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round' }, grupo);
  const agujaMin = crearElSvg('line', { x1: 0, y1: 0, x2: 0, y2: (-radio * 0.72).toFixed(1), stroke: acento, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, grupo);
  crearElSvg('circle', { cx: 0, cy: 0, r: 6, fill: acento }, grupo);
  function fijar(horas, minutos) {
    agujaHora.setAttribute('transform', `rotate(${((horas % 12) * 30 + minutos * 0.5).toFixed(2)})`);
    agujaMin.setAttribute('transform', `rotate(${(lim(minutos, 0, 60) * 6).toFixed(2)})`);
  }
  fijar(0, 0);
  return { grupo, fijar, agujaMin };
}

/** Plato con comida: `fijar(0..1)` retira bocados a medida que se come. */
export function crearPlato(padre, { x = 360, y = 860, radio = 60, color = '#e8f1f2' } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y})` }, padre);
  crearElSvg('ellipse', { cx: 0, cy: 6, rx: (radio * 1.05).toFixed(1), ry: (radio * 0.3).toFixed(1), fill: '#00000022' }, grupo);
  crearElSvg('ellipse', { cx: 0, cy: 0, rx: radio.toFixed(1), ry: (radio * 0.34).toFixed(1), fill: color, stroke: '#c7d3d6', 'stroke-width': 3 }, grupo);
  crearElSvg('ellipse', { cx: 0, cy: -2, rx: (radio * 0.74).toFixed(1), ry: (radio * 0.22).toFixed(1), fill: '#f6f0e2' }, grupo);
  const bocados = [];
  const posiciones = [
    [-0.32, -0.04], [-0.10, -0.08], [0.14, -0.05], [0.34, -0.02], [-0.02, 0.04], [0.24, 0.05],
  ];
  for (let i = 0; i < posiciones.length; i += 1) {
    const [fx, fy] = posiciones[i];
    bocados.push(crearElSvg('ellipse', {
      cx: (fx * radio).toFixed(1), cy: (fy * radio * 0.9 - 10).toFixed(1),
      rx: (radio * 0.2).toFixed(1), ry: (radio * 0.12).toFixed(1),
      fill: i % 2 ? '#e07a3f' : '#d9a441', stroke: '#8a4b1e', 'stroke-width': 1.5,
    }, grupo));
  }
  function fijar(comido = 0) {
    const c = lim(comido, 0, 1);
    for (let i = 0; i < bocados.length; i += 1) {
      const umbral = (i + 0.5) / bocados.length;
      bocados[i].setAttribute('opacity', c >= umbral ? '0' : '1');
    }
  }
  fijar(0);
  return { grupo, fijar };
}

/** Vaso de agua con nivel. */
export function crearVaso(padre, { x = 360, y = 860, escala = 1 } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y}) scale(${escala})` }, padre);
  crearElSvg('path', { d: 'M -16 -46 L 16 -46 L 12 0 L -12 0 Z', fill: '#cfe8f5aa', stroke: '#8fb3c4', 'stroke-width': 2.5 }, grupo);
  crearElSvg('path', { d: 'M -13 -20 L 13 -20 L 11 -2 L -11 -2 Z', fill: '#5fb3d9cc' }, grupo);
  return { grupo };
}

/** Móvil con pantalla y notificaciones. */
export function crearMovil(padre, { x = 540, y = 860, escala = 1 } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y}) scale(${escala})` }, padre);
  crearElSvg('rect', { x: -20, y: -34, width: 40, height: 66, rx: 8, fill: '#1f2937', stroke: '#0b1220', 'stroke-width': 2.5 }, grupo);
  crearElSvg('rect', { x: -16, y: -28, width: 32, height: 52, rx: 4, fill: '#9fd8ff' }, grupo);
  for (let i = 0; i < 3; i += 1) {
    crearElSvg('rect', { x: -12, y: (-22 + i * 13), width: 24 - i * 4, height: 6, rx: 3, fill: i === 0 ? '#f2c14e' : '#ffffffcc' }, grupo);
  }
  return { grupo };
}

/** Tenedor que sube del plato a la boca en un arco y vuelve: una sola acción por beat. */
export function crearTenedor(padre, { x = 300, y = 860, escala = 1 } = {}) {
  const grupo = crearElSvg('g', {}, padre);
  const cuerpo = crearElSvg('g', { transform: `scale(${escala})` }, grupo);
  crearElSvg('rect', { x: -3, y: -6, width: 6, height: 44, rx: 3, fill: '#cbd5e1', stroke: '#64748b', 'stroke-width': 1.5 }, cuerpo);
  for (let i = 0; i < 3; i += 1) {
    crearElSvg('rect', { x: -8 + i * 7, y: -22, width: 3.4, height: 18, rx: 1.7, fill: '#cbd5e1', stroke: '#64748b', 'stroke-width': 1 }, cuerpo);
  }
  function fijarArco(fase = 0, { xPlato = x, yPlato = y, xBoca = x, yBoca = y - 160 } = {}) {
    const f = lim(fase, 0, 1);
    const subida = f < 0.5 ? suavizar(f / 0.5) : suavizar((1 - f) / 0.5);
    const p0 = { x: xPlato, y: yPlato };
    const p1 = { x: (xPlato + xBoca) / 2 + (xBoca > xPlato ? 16 : -16), y: Math.min(yPlato, yBoca) - 34 };
    const p2 = { x: xBoca, y: yBoca };
    const p = puntoCuadratico(p0, p1, p2, subida);
    const rot = mezcla(-18, 8, subida);
    grupo.setAttribute('transform', `translate(${p.x.toFixed(2)},${p.y.toFixed(2)}) rotate(${rot.toFixed(2)})`);
  }
  fijarArco(0, { xPlato: x, yPlato: y });
  return { grupo, fijarArco };
}

/** Etiqueta con píldora de fondo: `fijar(texto)` recalcula el ancho aproximado. */
export function crearEtiqueta(padre, {
  x = 360, y = 520, texto = '', tamano = 34, color = '#0b1220', fondo = '#f2c14e', radio = 14, padding = 14, opacidad = 1,
} = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y})`, opacity: String(opacidad) }, padre);
  const rect = crearElSvg('rect', { x: 0, y: 0, width: 10, height: tamano + padding, rx: radio, fill: fondo }, grupo);
  const el = crearElSvg('text', {
    x: 0, y: 0, 'text-anchor': 'middle', 'font-family': FUENTE, 'font-weight': 800,
    'font-size': tamano, fill: color, 'dominant-baseline': 'middle',
    stroke: fondo, 'stroke-width': 5, 'paint-order': 'stroke',
  }, grupo);
  function fijar(nuevoTexto) {
    const t = String(nuevoTexto ?? '');
    el.textContent = t;
    const ancho = Math.max(40, t.length * tamano * 0.6 + padding * 2);
    rect.setAttribute('width', ancho.toFixed(1));
    rect.setAttribute('x', (-ancho / 2).toFixed(1));
    el.setAttribute('x', '0');
  }
  fijar(texto);
  return { grupo, fijar, textoEl: el, rect };
}

/** Rótulo tipográfico con subrayado de acento (sin píldora). */
export function crearRotulo(padre, { x = 360, y = 520, texto = '', tamano = 32, color = '#f8f4ea', acento = '#f2c14e' } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y})` }, padre);
  const el = crearElSvg('text', {
    x: 0, y: 0, 'text-anchor': 'middle', 'font-family': FUENTE, 'font-weight': 900,
    'font-size': tamano, fill: color, 'dominant-baseline': 'middle', 'letter-spacing': '1',
    stroke: '#0b1220', 'stroke-width': 5, 'paint-order': 'stroke',
  }, grupo);
  const linea = crearElSvg('rect', { x: -60, y: (tamano * 0.58).toFixed(1), width: 120, height: 5, rx: 2.5, fill: acento }, grupo);
  function fijar(nuevoTexto) {
    const t = String(nuevoTexto ?? '');
    el.textContent = t;
    const ancho = Math.max(40, t.length * tamano * 0.58);
    linea.setAttribute('width', ancho.toFixed(1));
    linea.setAttribute('x', (-ancho / 2).toFixed(1));
  }
  fijar(texto);
  return { grupo, fijar, textoEl: el, linea };
}

/** Sello circular con texto centrado en dos líneas. */
export function crearSello(padre, { x = 360, y = 520, texto = '', tamano = 26, color = '#1b1608', fondo = '#f2c14e', radio = 64 } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y})` }, padre);
  crearElSvg('circle', { cx: 0, cy: 0, r: radio, fill: fondo, stroke: color, 'stroke-width': 4 }, grupo);
  crearElSvg('circle', { cx: 0, cy: 0, r: radio - 9, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-dasharray': '6 6' }, grupo);
  const palabras = String(texto).split(' ');
  const lineas = [];
  const el1 = crearElSvg('text', {
    x: 0, y: -tamano * 0.3, 'text-anchor': 'middle', 'font-family': FUENTE, 'font-weight': 900,
    'font-size': tamano, fill: color, 'dominant-baseline': 'middle',
    stroke: fondo, 'stroke-width': 4, 'paint-order': 'stroke',
  }, grupo);
  const el2 = crearElSvg('text', {
    x: 0, y: tamano * 0.72, 'text-anchor': 'middle', 'font-family': FUENTE, 'font-weight': 900,
    'font-size': tamano, fill: color, 'dominant-baseline': 'middle',
    stroke: fondo, 'stroke-width': 4, 'paint-order': 'stroke',
  }, grupo);
  el1.textContent = palabras.slice(0, Math.ceil(palabras.length / 2)).join(' ');
  el2.textContent = palabras.slice(Math.ceil(palabras.length / 2)).join(' ');
  lineas.push(el1, el2);
  return { grupo, lineas };
}

/** Cinta diagonal con texto (para avisos con energía). */
export function crearCinta(padre, { x = 360, y = 520, texto = '', tamano = 30, color = '#0b1220', fondo = '#e8796b', rotacion = -5, opacidad = 1 } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y}) rotate(${rotacion})`, opacity: String(opacidad) }, padre);
  const ancho = Math.max(120, String(texto).length * tamano * 0.62 + 36);
  const rect = crearElSvg('rect', { x: (-ancho / 2).toFixed(1), y: (-tamano * 0.78).toFixed(1), width: ancho.toFixed(1), height: (tamano * 1.56).toFixed(1), rx: 6, fill: fondo }, grupo);
  crearElSvg('rect', { x: (-ancho / 2 + 8).toFixed(1), y: (-tamano * 0.62).toFixed(1), width: (ancho - 16).toFixed(1), height: 3, rx: 1.5, fill: '#ffffff66' }, grupo);
  const el = crearElSvg('text', {
    x: 0, y: 0, 'text-anchor': 'middle', 'font-family': FUENTE, 'font-weight': 900,
    'font-size': tamano, fill: color, 'dominant-baseline': 'middle', 'letter-spacing': '1',
    stroke: fondo, 'stroke-width': 5, 'paint-order': 'stroke',
  }, grupo);
  el.textContent = String(texto);
  function fijar(nuevoTexto) {
    el.textContent = String(nuevoTexto ?? '');
    const w = Math.max(120, String(nuevoTexto ?? '').length * tamano * 0.62 + 36);
    rect.setAttribute('width', w.toFixed(1));
    rect.setAttribute('x', (-w / 2).toFixed(1));
  }
  return { grupo, fijar, rect, textoEl: el };
}

/** Número/cifra grande con estilo editorial: `fijar(valor)`. */
export function crearNumeroGrande(padre, { x = 360, y = 240, tamano = 84, color = '#f8f4ea', acento = '#f2c14e', fondo = null } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y})` }, padre);
  const placa = fondo
    ? crearElSvg('rect', { x: -110, y: -tamano * 0.72, width: 220, height: tamano * 1.28, rx: 18, fill: fondo, stroke: acento, 'stroke-width': 3 }, grupo)
    : null;
  const el = crearElSvg('text', {
    x: 0, y: 0, 'text-anchor': 'middle', 'font-family': FUENTE, 'font-weight': 900,
    'font-size': tamano, fill: color, 'dominant-baseline': 'middle', 'letter-spacing': '-2',
    stroke: fondo || '#101826', 'stroke-width': 5, 'paint-order': 'stroke',
  }, grupo);
  const sub = crearElSvg('text', {
    x: 0, y: tamano * 0.62, 'text-anchor': 'middle', 'font-family': FUENTE, 'font-weight': 800,
    'font-size': tamano * 0.32, fill: acento, 'dominant-baseline': 'middle', 'letter-spacing': '2',
    stroke: fondo || '#101826', 'stroke-width': 4, 'paint-order': 'stroke',
  }, grupo);
  function fijar(valor, etiqueta = '') {
    el.textContent = String(valor ?? '');
    sub.textContent = etiqueta;
    if (placa) {
      const ancho = Math.max(140, Math.max(String(valor ?? '').length * tamano * 0.62, String(etiqueta).length * tamano * 0.2) + 44);
      placa.setAttribute('width', ancho.toFixed(1));
      placa.setAttribute('x', (-ancho / 2).toFixed(1));
    }
  }
  return { grupo, fijar, el, sub, placa };
}

/** Estómago estilizado: `fijar(hinchado 0..1)` infla el órgano y mueve el marcador. */
export function crearEstomago(padre, { x = 300, y = 640, escala = 1, color = '#e8796b' } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y}) scale(${escala})` }, padre);
  const cuerpo = crearElSvg('path', {
    d: 'M -26 -70 C -78 -46 -74 26 -30 58 C 4 80 66 62 70 12 C 73 -22 38 -32 30 -58 C 22 -84 -4 -86 -26 -70 Z',
    fill: color, stroke: '#8a3226', 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, grupo);
  crearElSvg('path', { d: 'M 26 -70 C 34 -46 24 -30 30 -8', fill: 'none', stroke: '#f7b3a8', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.8 }, grupo);
  const marcador = crearElSvg('circle', { cx: 30, cy: -20, r: 9, fill: '#ffe8a3', stroke: '#b58112', 'stroke-width': 3 }, grupo);
  function fijar(hinchado = 0) {
    const h = lim(hinchado, 0, 1);
    const esc = 1 + h * 0.16;
    cuerpo.setAttribute('transform', `scale(${esc.toFixed(3)})`);
    marcador.setAttribute('cy', (-20 + h * 34).toFixed(1));
  }
  fijar(0);
  return { grupo, fijar, cuerpo, marcador };
}

/** Cerebro estilizado con pulso: `fijar(actividad 0..1, t)` enciende surcos. */
export function crearCerebro(padre, { x = 420, y = 560, escala = 1 } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y}) scale(${escala})` }, padre);
  const masa = crearElSvg('path', {
    d: 'M -70 -6 C -80 -54 -30 -78 6 -62 C 30 -84 76 -62 70 -20 C 90 4 66 44 34 40 C 10 66 -32 62 -46 34 C -76 34 -84 12 -70 -6 Z',
    fill: '#f2b8c6', stroke: '#a34a63', 'stroke-width': 4,
  }, grupo);
  const surcos = [];
  const trazos = [
    'M -48 -20 C -30 -34 -14 -18 -2 -30',
    'M -34 8 C -16 -2 2 12 18 2',
    'M 8 -40 C 22 -28 36 -32 48 -18',
    'M -12 30 C 6 22 20 34 38 24',
  ];
  for (const d of trazos) {
    surcos.push(crearElSvg('path', { d, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.5 }, grupo));
  }
  function fijar(actividad = 0, t = 0) {
    const a = lim(actividad, 0, 1);
    for (let i = 0; i < surcos.length; i += 1) {
      const pulso = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3);
      surcos[i].setAttribute('opacity', (0.25 + a * (0.35 + pulso * 0.4)).toFixed(2));
    }
  }
  return { grupo, fijar, masa };
}

/** Intestino enroscado: `fijar(progreso)` recorre el tubo. */
export function crearIntestino(padre, { x = 360, y = 650, escala = 1 } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y}) scale(${escala})` }, padre);
  const d = 'M -70 40 C -110 10 -60 -20 -20 2 C 20 24 70 -6 40 -34 C 10 -62 -50 -40 -62 -6 C -74 30 -20 52 24 34 C 68 16 80 -22 52 -48';
  crearElSvg('path', { d, fill: 'none', stroke: '#e8a89a', 'stroke-width': 26, 'stroke-linecap': 'round' }, grupo);
  const tubo = crearElSvg('path', { d, fill: 'none', stroke: '#f7cfc4', 'stroke-width': 16, 'stroke-linecap': 'round' }, grupo);
  const puntos = [];
  for (let i = 0; i < 7; i += 1) {
    puntos.push(crearElSvg('circle', { cx: 0, cy: 0, r: 7, fill: '#ffd166', stroke: '#b58112', 'stroke-width': 2.5, opacity: 0 }, grupo));
  }
  function fijar(progreso = 0, t = 0) {
    const p = lim(progreso, 0, 1);
    tubo.setAttribute('stroke-dasharray', '10 7');
    tubo.setAttribute('stroke-dashoffset', (-t * 30).toFixed(1));
    for (let i = 0; i < puntos.length; i += 1) {
      const local = lim((p - i * 0.08) / 0.2, 0, 1);
      puntos[i].setAttribute('opacity', (local > 0 && local < 1 ? 0.95 : 0).toFixed(2));
      puntos[i].setAttribute('cy', (-10 + Math.sin(t * 2 + i) * 8).toFixed(1));
      puntos[i].setAttribute('cx', (-60 + i * 20).toFixed(1));
    }
  }
  fijar(0, 0);
  return { grupo, fijar };
}

/** Flecha-señal (estómago → cerebro): `fijar(progreso 0..1)` la dibuja y mueve un pulso. */
export function crearFlechaSenal(padre, { desde = { x: 300, y: 640 }, hasta = { x: 420, y: 560 }, control = null, color = '#5fb3d9' } = {}) {
  const grupo = crearElSvg('g', {}, padre);
  const p1 = control || { x: (desde.x + hasta.x) / 2, y: Math.min(desde.y, hasta.y) - 70 };
  const d = `M ${desde.x} ${desde.y} Q ${p1.x} ${p1.y} ${hasta.x} ${hasta.y}`;
  const trazo = crearElSvg('path', { d, fill: 'none', stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '12 10' }, grupo);
  const pulso = crearElSvg('circle', { cx: desde.x, cy: desde.y, r: 10, fill: '#ffe8a3', stroke: '#b58112', 'stroke-width': 3 }, grupo);
  function fijar(progreso = 0) {
    const p = lim(progreso, 0, 1);
    trazo.setAttribute('opacity', (0.25 + p * 0.65).toFixed(2));
    trazo.setAttribute('stroke-dashoffset', ((1 - p) * 90).toFixed(1));
    const punto = puntoCuadratico(desde, p1, hasta, p);
    pulso.setAttribute('cx', punto.x.toFixed(1));
    pulso.setAttribute('cy', punto.y.toFixed(1));
    pulso.setAttribute('opacity', p > 0.02 && p < 0.99 ? '1' : '0');
  }
  fijar(0);
  return { grupo, fijar };
}

/** Destellos de sabor/atención alrededor de un punto. */
export function crearDestellos(padre, { x = 360, y = 620, cantidad = 8, radio = 90, color = '#ffd166' } = {}) {
  const grupo = crearElSvg('g', {}, padre);
  const chispas = [];
  for (let i = 0; i < cantidad; i += 1) {
    const a = (i / cantidad) * Math.PI * 2;
    chispas.push(crearElSvg('path', {
      d: 'M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z',
      fill: color, opacity: 0,
      transform: `translate(${(x + Math.cos(a) * radio).toFixed(1)},${(y + Math.sin(a) * radio * 0.7).toFixed(1)})`,
    }, grupo));
  }
  function fijar(intensidad = 0, t = 0) {
    const k = lim(intensidad, 0, 1);
    for (let i = 0; i < chispas.length; i += 1) {
      const pulso = 0.5 + 0.5 * Math.sin(t * 4 + i * 0.9);
      chispas[i].setAttribute('opacity', (k * (0.35 + pulso * 0.6)).toFixed(2));
      chispas[i].setAttribute('transform', `translate(${(x + Math.cos((i / chispas.length) * Math.PI * 2) * radio).toFixed(1)},${(y + Math.sin((i / chispas.length) * Math.PI * 2) * radio * 0.7).toFixed(1)}) scale(${(0.7 + pulso * 0.5).toFixed(2)})`);
    }
  }
  fijar(0, 0);
  return { grupo, fijar };
}

/** Barra comparativa horizontal: `fijar(valor 0..1)`. */
export function crearBarra(padre, { x = 120, y = 600, ancho = 480, alto = 34, color = '#5fb3d9', fondo = '#ffffff22' } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y})` }, padre);
  crearElSvg('rect', { x: 0, y: 0, width: ancho, height: alto, rx: alto / 2, fill: fondo }, grupo);
  const relleno = crearElSvg('rect', { x: 0, y: 0, width: 0, height: alto, rx: alto / 2, fill: color }, grupo);
  function fijar(valor = 0) {
    relleno.setAttribute('width', (lim(valor, 0, 1) * ancho).toFixed(1));
  }
  fijar(0);
  return { grupo, fijar, relleno };
}

/** Avioncito de papel (cierre compartible). */
export function crearAvionPapel(padre, { x = 360, y = 700, escala = 1 } = {}) {
  const grupo = crearElSvg('g', { transform: `translate(${x},${y}) scale(${escala})` }, padre);
  crearElSvg('path', { d: 'M -30 6 L 32 -18 L 8 24 L 2 6 Z', fill: '#f8f4ea', stroke: '#22303f', 'stroke-width': 3, 'stroke-linejoin': 'round' }, grupo);
  crearElSvg('path', { d: 'M 2 6 L 32 -18', fill: 'none', stroke: '#22303f', 'stroke-width': 2.5 }, grupo);
  return { grupo };
}
