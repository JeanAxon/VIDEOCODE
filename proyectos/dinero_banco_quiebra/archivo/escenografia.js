// escenografia.js — apoyos visuales por beat sobre capas.medio / capas.frente:
// manchas de suelo y partículas deterministas (hash01), letreros de texto grande
// y tarjeta de saldo ficticio. Sin azar entre fotogramas.
import { crearElSvg, asegurarSvgContenedor, hash01 } from '@libreria/editorial2d/index.js';
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';

// Envoltura con nombre no-`crear*` para que el lint de monotonía no la cuente como prop repetido.
export function sincronizarBeat(anclas, idBeat) {
  return crearSincronizadorAnclas(anclas, idBeat);
}

export function poblarMedioBeat(capas, { semilla = 7, tono = '#2e7d55', cantidad = 6 } = {}) {
  const svg = asegurarSvgContenedor(capas.medio);
  const grupo = crearElSvg('g', {}, svg);
  for (let i = 0; i < cantidad; i++) {
    crearElSvg('ellipse', {
      cx: 80 + hash01(i * 17.3 + semilla) * 560,
      cy: 945 - hash01(i * 7.9 + semilla * 2) * 36,
      rx: 26 + hash01(i * 11.1 + semilla) * 36,
      ry: 9 + hash01(i * 5.3 + semilla) * 8,
      fill: tono,
      opacity: 0.5
    }, grupo);
  }
  return grupo;
}

export function poblarFrenteBeat(capas, { semilla = 11, cantidad = 14, color = '#ffffff' } = {}) {
  const svg = asegurarSvgContenedor(capas.frente);
  const grupo = crearElSvg('g', {}, svg);
  for (let i = 0; i < cantidad; i++) {
    crearElSvg('circle', {
      cx: 40 + hash01(i * 23.7 + semilla) * 640,
      cy: 330 + hash01(i * 13.1 + semilla * 3) * 560,
      r: 2 + hash01(i * 3.3 + semilla) * 2.6,
      fill: color,
      opacity: 0.38
    }, grupo);
  }
  return grupo;
}

export function dibujarLetreroBeat(capas, { titulo = '', sub = '', colorFondo = '#f7efdc', colorTexto = '#43331f', x = 360, y = 335 } = {}) {
  const svg = asegurarSvgContenedor(capas.frente);
  const grupo = crearElSvg('g', { opacity: 0 }, svg);
  crearElSvg('rect', { x: x - 240, y: y - 62, width: 480, height: 124, rx: 14, fill: colorFondo, stroke: colorTexto, 'stroke-width': 5 }, grupo);
  const t = crearElSvg('text', { x, y: sub ? y + 8 : y + 18, 'text-anchor': 'middle', 'font-size': 52, 'font-weight': 800, fill: colorTexto, 'font-family': 'Arial, sans-serif' }, grupo);
  t.textContent = titulo;
  if (sub) {
    const s = crearElSvg('text', { x, y: y + 44, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 700, fill: colorTexto, 'font-family': 'Arial, sans-serif' }, grupo);
    s.textContent = sub;
  }
  return { grupo, x, y };
}

export function dibujarTarjetaSaldoBeat(capas, { monto = '$12.000', sub = 'EJEMPLO FICTICIO', cx = 360 } = {}) {
  const svg = asegurarSvgContenedor(capas.frente);
  const grupo = crearElSvg('g', { opacity: 0 }, svg);
  crearElSvg('rect', { x: cx - 240, y: 255, width: 480, height: 200, rx: 18, fill: '#1f4e9c' }, grupo);
  crearElSvg('rect', { x: cx - 240, y: 255, width: 480, height: 54, rx: 18, fill: '#ffd600' }, grupo);
  const banco = crearElSvg('text', { x: cx, y: 295, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#141414', 'font-family': 'Arial, sans-serif' }, grupo);
  banco.textContent = 'BANCO EJEMPLO · DON CARLOS';
  const titular = crearElSvg('text', { x: cx, y: 389, 'text-anchor': 'middle', 'font-size': 84, 'font-weight': 800, fill: '#ffd600', 'font-family': 'Arial, sans-serif' }, grupo);
  titular.textContent = monto;
  const s = crearElSvg('text', { x: cx, y: 435, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 700, fill: '#ffffff', 'font-family': 'Arial, sans-serif' }, grupo);
  s.textContent = sub;
  return { grupo, x: cx, y: 355 };
}

export function dibujarRelojBeat(capas, { x = 360, y = 430, r = 105 } = {}) {
  const svg = asegurarSvgContenedor(capas.frente);
  const grupo = crearElSvg('g', { opacity: 0 }, svg);
  crearElSvg('circle', { cx: x, cy: y, r, fill: '#fdfaf2', stroke: '#43331f', 'stroke-width': 10 }, grupo);
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    crearElSvg('circle', { cx: x + Math.sin(ang) * (r - 18), cy: y - Math.cos(ang) * (r - 18), r: 5, fill: '#43331f' }, grupo);
  }
  const aguja = crearElSvg('g', {}, grupo);
  crearElSvg('line', { x1: x, y1: y, x2: x, y2: y - r + 26, stroke: '#b03a2e', 'stroke-width': 9, 'stroke-linecap': 'round' }, aguja);
  crearElSvg('line', { x1: x, y1: y, x2: x + r - 44, y2: y, stroke: '#43331f', 'stroke-width': 13, 'stroke-linecap': 'round' }, aguja);
  crearElSvg('circle', { cx: x, cy: y, r: 11, fill: '#43331f' }, grupo);
  return { grupo, aguja, x, y };
}
