// nucleo.js — matematicas puras y ayudantes SVG del rig editorial 2D.
// Determinista: toda pose se calcula solo desde el tiempo en segundos recibido.

export const NS_SVG = 'http://www.w3.org/2000/svg';
export const GRADOS_A_RAD = Math.PI / 180;

export function lim(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function mezcla(a, b, t) {
  return a + (b - a) * t;
}

export function suavizar(t) {
  const c = lim(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function suavizarMas(t) {
  const c = lim(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

export function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function modPositivo(v, m) {
  return ((v % m) + m) % m;
}

export function crearElSvg(etiqueta, atributos = {}, padre = null) {
  const nodo = document.createElementNS(NS_SVG, etiqueta);
  for (const clave in atributos) {
    if (Object.prototype.hasOwnProperty.call(atributos, clave)) {
      nodo.setAttribute(clave, String(atributos[clave]));
    }
  }
  if (padre) padre.appendChild(nodo);
  return nodo;
}

/**
 * Devuelve un contenedor SVG utilizable para montar grupos del rig.
 * Si el padre ya es un SVG (o vive dentro de uno) se respeta tal cual;
 * si es una capa HTML (p. ej. una capa de papel2d), crea o reutiliza un
 * SVG anidado de 720x1280 con viewBox propio para que el grupo se pinte.
 */
export function asegurarSvgContenedor(padre, opciones = {}) {
  if (!padre) return padre;
  const etiqueta = String(padre.tagName || '').toLowerCase();
  if (etiqueta === 'svg' || padre.ownerSVGElement) return padre;
  let existente = null;
  if (typeof padre.querySelector === 'function') {
    try {
      existente = padre.querySelector(':scope > svg.contenedor-editorial2d');
    } catch (error) {
      existente = null;
    }
  }
  if (existente) return existente;
  const ancho = opciones.ancho !== undefined ? opciones.ancho : 720;
  const alto = opciones.alto !== undefined ? opciones.alto : 1280;
  return crearElSvg('svg', {
    class: 'contenedor-editorial2d',
    width: ancho,
    height: alto,
    viewBox: `0 0 ${ancho} ${alto}`,
    preserveAspectRatio: 'xMidYMid meet',
    style: 'position:absolute;inset:0;display:block',
  }, padre);
}

export function catmullRomCiclico(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

export function evaluarCurvaCiclica(muestras, fase) {
  const n = muestras.length;
  const u = modPositivo(fase, 1) * n;
  const i1 = Math.floor(u) % n;
  const t = u - Math.floor(u);
  const i0 = (i1 - 1 + n) % n;
  const i2 = (i1 + 1) % n;
  const i3 = (i1 + 2) % n;
  return catmullRomCiclico(muestras[i0], muestras[i1], muestras[i2], muestras[i3], t);
}

export function mezclar3Poses(izq, centro, der, giro) {
  const u = lim(giro / 0.6, -1, 1);
  const salida = new Array(centro.length);
  if (u <= 0) {
    const w = suavizar(-u);
    for (let i = 0; i < centro.length; i++) salida[i] = mezcla(centro[i], izq[i], w);
  } else {
    const w = suavizar(u);
    for (let i = 0; i < centro.length; i++) salida[i] = mezcla(centro[i], der[i], w);
  }
  return salida;
}

/**
 * Cápsula tangente exacta entre dos círculos (x1,y1,r1) y (x2,y2,r2).
 * Calcula las 2 tangentes exteriores exactas y los 2 arcos circulares SVG.
 */
export function construirCapsulaTangente(x1, y1, r1, x2, y2, r2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001 || dist <= Math.abs(r1 - r2) + 0.01) {
    const r = Math.max(r1, r2);
    const cx = r1 >= r2 ? x1 : x2;
    const cy = r1 >= r2 ? y1 : y2;
    return `M ${(cx - r).toFixed(2)},${cy.toFixed(2)} A ${r.toFixed(2)},${r.toFixed(2)} 0 1 0 ${(cx + r).toFixed(2)},${cy.toFixed(2)} A ${r.toFixed(2)},${r.toFixed(2)} 0 1 0 ${(cx - r).toFixed(2)},${cy.toFixed(2)} Z`;
  }

  const diffR = lim((r1 - r2) / dist, -0.98, 0.98);
  const beta = Math.acos(diffR);
  const angBase = Math.atan2(dy, dx);

  const a1 = angBase + beta;
  const a2 = angBase - beta;

  const p1x = x1 + Math.cos(a1) * r1;
  const p1y = y1 + Math.sin(a1) * r1;
  const p2x = x2 + Math.cos(a1) * r2;
  const p2y = y2 + Math.sin(a1) * r2;
  const p3x = x2 + Math.cos(a2) * r2;
  const p3y = y2 + Math.sin(a2) * r2;
  const p4x = x1 + Math.cos(a2) * r1;
  const p4y = y1 + Math.sin(a2) * r1;

  const arcoGrande1 = beta > Math.PI * 0.5 ? 1 : 0;
  const arcoGrande2 = beta < Math.PI * 0.5 ? 1 : 0;

  return [
    `M ${p1x.toFixed(2)},${p1y.toFixed(2)}`,
    `L ${p2x.toFixed(2)},${p2y.toFixed(2)}`,
    `A ${r2.toFixed(2)},${r2.toFixed(2)} 0 ${arcoGrande2} 0 ${p3x.toFixed(2)},${p3y.toFixed(2)}`,
    `L ${p4x.toFixed(2)},${p4y.toFixed(2)}`,
    `A ${r1.toFixed(2)},${r1.toFixed(2)} 0 ${arcoGrande1} 0 ${p1x.toFixed(2)},${p1y.toFixed(2)}`,
    'Z'
  ].join(' ');
}
