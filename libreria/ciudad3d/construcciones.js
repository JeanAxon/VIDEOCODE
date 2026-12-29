// Edificio, rascacielos y puente por ficha, en metros. Capas: 0 volumen y ventanas · 1 azoteas, toldos y balcones · 2 marcos, repisas y barandas.
import * as THREE from 'three';
import { planta, plantaCortada, plantaRedonda, sorteo } from './lote.js';

export const COLORES = {
  ladrillo: ['#c98466', '#b86f58', '#d39a78', '#dcc09c', '#a86a58'], estuco: ['#e8c98f', '#e3a07c', '#d9dccb', '#a9c3c4', '#efe3cc', '#d58f79'],
  oficinas: ['#d8d2c4', '#bfc3c2', '#c9b8a0'], vidrio: ['#b4c8d4', '#b3cbc6', '#c2c8d0', '#a3b6c6'], piedra: ['#d9c7a5', '#cdbfa8', '#c2b39a', '#dccdb6'],
};
const BAJO = 4.4, PISO = 3.3, VANO = 3.2;
const cil = new THREE.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0), cono = new THREE.ConeGeometry(1, 1, 14).translate(0, 0.5, 0);
const M4 = (x, y, z, sx, sy, sz) => new THREE.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z);
const oscuro = (c, k) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`;

/** Recorre los lados de una planta: x a lo largo del lado, z hacia fuera. */
function porLado(L, pts, fn) {
  pts.forEach(([x, z], i) => { const [x2, z2] = pts[(i + 1) % pts.length], l = Math.hypot(x2 - x, z2 - z); L.en((x + x2) / 2, 0, (z + z2) / 2, Math.atan2(-(z2 - z), x2 - x), () => fn(l, i)); });
}
function anillo(L, capa, mat, pts, y, alto, grosor, sale, color) { porLado(L, pts, (l) => L.caja(capa, mat, 0, y, sale - grosor / 2, l + 2 * sale, alto, grosor, color, sale > 0)); }

function tinaco(L, x, y, z) {
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.caja(1, 'metal', x + a * 0.9, y, z + b * 0.9, 0.16, 2, 0.16, '#5b5550');
  L.geo(1, 'liso', cil, M4(x, y + 1.9, z, 1.5, 2.6, 1.5), '#8a6242'); L.geo(1, 'liso', cono, M4(x, y + 4.5, z, 1.7, 1.1, 1.7), '#5d4a3c');
}
function maquinas(L, az, w, d, y, n) {
  for (let i = 0; i < n; i += 1) { const x = az.entre(-w * 0.36, w * 0.36), z = az.entre(-d * 0.34, d * 0.34), a = az.entre(1.2, 2.4); L.caja(1, 'metal', x, y, z, a, az.entre(0.8, 1.4), a * 0.8, '#b9bdbf'); }
  L.caja(1, 'liso', w * 0.2, y, -d * 0.18, 3.4, 2.7, 3.6, '#bdb5a8');
}

/** Edificio de ciudad. lados: [frente, derecha, atrás, izquierda]; false = pared medianera, sin ventanas. */
export function edificio(L, { ancho = 14, fondo = 16, plantas = 5, estilo = 'ladrillo', color = null, local = true, techo = 'plano', lados = [1, 1, 1, 1], semilla = 1 } = {}) {
  const az = sorteo(semilla), col = color || az.de(COLORES[estilo]), P = planta(ancho, fondo), alto = BAJO + plantas * PISO, claro = estilo === 'estuco' ? '#fbf6ea' : estilo === 'oficinas' ? oscuro(col, 0.82) : '#e6dccb', du = az.entero(0, 7), dv = az.entero(0, 7);
  L.cuerpo(0, 'local', P, 0, BAJO, { color: local ? '#ffffff' : col, lados, piso: BAJO, vano: VANO * 1.25, du, dv: az.entero(0, 7) });
  L.cuerpo(0, estilo, P, BAJO, alto, { color: col, techo: '#8d877e', lados, vano: VANO, piso: PISO, du, dv });
  const pretil = techo === 'cornisa' ? 1.1 : 0.9; anillo(L, 1, 'liso', P, alto, pretil, 0.3, 0, oscuro(col, 0.93));
  porLado(L, P, (l, i) => {
    if (!lados[i]) return;
    L.caja(1, 'liso', 0, BAJO - 0.18, 0.12, l + 0.3, 0.4, 0.34, claro, true);
    if (techo === 'cornisa') { L.caja(1, 'liso', 0, alto + 0.35, 0.3, l + 1.1, 0.35, 0.95, claro, true); L.caja(1, 'liso', 0, alto - 0.1, 0.16, l + 0.6, 0.45, 0.55, claro, true); const n = Math.round(l / 1.1); for (let k = 0; k < n; k += 1) L.caja(2, 'liso', (k + 0.5) * l / n - l / 2, alto + 0.02, 0.45, 0.26, 0.34, 0.5, claro, true); } else L.caja(1, 'liso', 0, alto + pretil, 0, l + 0.3, 0.14, 0.52, claro, true);
    const n = Math.max(1, Math.round(l / VANO)), paso = l / n, balcones = estilo === 'estuco' && i % 2 === 0;
    for (let k = 0; k < n; k += 1) for (let f = 0; f < plantas; f += 1) {
      const x = (k + 0.5) * paso - l / 2, y = BAJO + f * PISO;
      if (balcones && (k + f * (plantas > 5 ? 1 : 0)) % 2 === du % 2) { // losa, baranda y barrotes
        L.caja(1, 'liso', x, y + 0.3, 0.55, 2.6, 0.16, 1.1, claro, true); L.caja(1, 'metal', x, y + 1.3, 1.05, 2.6, 0.07, 0.07, '#33302e', true);
        for (const s of [-1, 1]) L.caja(2, 'metal', x + s * 1.27, y + 1.3, 0.53, 0.05, 0.06, 1.05, '#33302e', true);
        for (let b = 0; b <= 12; b += 1) L.caja(2, 'metal', x - 1.27 + b * 0.2117, y + 0.44, 1.05, 0.035, 0.88, 0.035, '#33302e');
      } else if (estilo === 'ladrillo' || estilo === 'estuco') {
        const w = paso * (estilo === 'ladrillo' ? 0.5 : 0.52), a = estilo === 'ladrillo' ? 0.17 : 0.14, b = estilo === 'ladrillo' ? 0.795 : 0.84;
        L.caja(2, 'liso', x, y + a * PISO, 0.1, w + 0.18, 0.13, 0.26, claro, true); L.caja(2, 'liso', x, y + b * PISO, 0.07, w, 0.2, 0.16, claro, true);
        for (const s of [-1, 1]) L.caja(2, 'liso', x + s * w * 0.46, y + a * PISO, 0.03, 0.1, (b - a) * PISO, 0.1, claro);
      } else if (estilo === 'piedra') L.caja(2, 'liso', x - paso / 2, y, 0.12, 0.42, PISO, 0.3, col);
      else if (estilo === 'oficinas') { if (!k) L.caja(2, 'liso', 0, y + PISO * 0.83, 0.2, l, 0.12, 0.5, claro, true); }
    }
    if (local && i % 2 === 0) { const t = Math.max(1, Math.round(l / 7)); for (let k = 0; k < t; k += 1) if (az() < 0.72) toldo(L, (k + 0.5) * l / t - l / 2, l / t * 0.78, az.de(['#b23a2e', '#2f6b52', '#d8a63a', '#33506e', '#efe6d2'])); }
  });
  if (techo !== 'libre') { maquinas(L, az, ancho, fondo, alto, plantas > 3 ? 3 : 1); if (estilo === 'ladrillo' && az() < 0.6) tinaco(L, -ancho * 0.22, alto, fondo * 0.12); }
  return alto;
}

function toldo(L, x, w, color) {
  const y = 3.35, n = Math.max(3, Math.round(w / 0.55));
  for (let i = 0; i < n; i += 1) { const a = x - w / 2 + i * w / n, b = a + w / n, c = i % 2 ? '#f6f0e2' : color; L.cuad(1, 'liso', [a, y - 0.75, 1.5], [b, y - 0.75, 1.5], [b, y, 0.05], [a, y, 0.05], c); L.cuad(1, 'liso', [a, y - 1.0, 1.5], [b, y - 1.0, 1.5], [b, y - 0.75, 1.5], [a, y - 0.75, 1.5], c); L.cuad(1, 'liso', [b, y - 0.78, 1.5], [a, y - 0.78, 1.5], [a, y - 0.03, 0.05], [b, y - 0.03, 0.05], oscuro(c, 0.7)); }
}

/** Rascacielos: 'escalonado' (piedra, con aguja), 'cristal' (techo en pico) o 'redondo' (torre curva con mástil). */
export function rascacielos(L, { tipo = 'escalonado', ancho = 30, fondo = 28, plantas = 45, color = null, semilla = 1 } = {}) {
  const az = sorteo(semilla), du = az.entero(0, 7), dv = az.entero(0, 7), H = plantas * PISO, aire = '#8d877e';
  if (tipo === 'escalonado') {
    const col = color || az.de(COLORES.piedra), claro = oscuro(col, 1.12), tramos = [[0.42, 1], [0.7, 0.78], [0.88, 0.58], [1, 0.4]]; let y = 7.5;
    L.cuerpo(0, 'local', planta(ancho + 1, fondo + 1), 0, y, { color: col, techo: col, piso: 7.5, vano: 5, du, dv }); anillo(L, 1, 'liso', planta(ancho + 1, fondo + 1), y - 0.5, 0.9, 0.7, 0.3, claro);
    for (const [k, s] of tramos) {
      const p = planta(ancho * s, fondo * s), fin = 7.5 + Math.round((H * k) / PISO) * PISO; L.cuerpo(0, 'piedra', p, y, fin, { color: col, techo: aire, vano: 3.6, piso: PISO, du, dv });
      anillo(L, 1, 'liso', p, fin - 0.2, 1.5, 0.6, 0.25, claro);
      porLado(L, p, (l) => { const n = Math.max(1, Math.round(l / 3.6)); for (let i = 0; i <= n; i += 1) L.caja(1, 'liso', i * l / n - l / 2, y, 0.2, 0.62, fin - y + 0.9, 0.5, claro); });
      y = fin;
    }
    let a = ancho * 0.29; for (const [h, s] of [[6, 1], [5, 0.72], [5, 0.46]]) { const p = plantaCortada(a * s, a * s, a * s * 0.22); L.cuerpo(0, 'piedra', p, y, y + h, { color: claro, techo: claro, vano: 2.4, du, dv }); y += h; }
    const g = a * 0.2; L.geo(0, 'metal', cono, M4(0, y, 0, g, 24, g), '#d8d3c4'); return y + 24;
  }
  if (tipo === 'redondo') {
    const col = color || az.de(COLORES.vidrio), p = plantaRedonda(ancho / 2, fondo / 2, 48); L.cuerpo(0, 'local', plantaRedonda(ancho / 2 - 1.6, fondo / 2 - 1.6, 48), 0, 7, { color: '#ffffff', piso: 7, vano: 2.2, du, dv });
    for (let i = 0; i < 12; i += 1) { const t = i / 12 * 6.2832; L.geo(1, 'liso', cil, M4(Math.cos(t) * (ancho / 2 - 0.7), 0, Math.sin(t) * (fondo / 2 - 0.7), 0.5, 7, 0.5), '#e4e0d8'); }
    const aro = (y, s, h) => L.cuerpo(1, 'metal', p.map(([x, z]) => [x * s, z * s]), y, y + h, { color: '#e9edf0', techo: '#e9edf0' });
    L.cuerpo(0, 'liso', p, 6.9, 7, { color: '#d9d9d6' }); L.cuad(0, 'liso', [-ancho * 0.35, 6.95, -fondo * 0.35], [ancho * 0.35, 6.95, -fondo * 0.35], [ancho * 0.35, 6.95, fondo * 0.35], [-ancho * 0.35, 6.95, fondo * 0.35], '#cfcac0');
    L.cuerpo(0, 'vidrio', p, 7, H, { color: col, techo: aire, vano: 2, piso: PISO, du, dv }); for (let y = 7; y < H; y += PISO * 4) aro(y, 1.018, 0.45);
    const s = p.map(([x, z]) => [x * 0.72, z * 0.72]); L.cuerpo(0, 'vidrio', s, H, H + 9, { color: col, techo: '#dfe3e5', vano: 2, du, dv }); aro(H - 0.2, 1.03, 1.3); aro(H + 9, 0.75, 0.8);
    L.geo(0, 'metal', cil, M4(0, H + 9, 0, 0.55, 12, 0.55), '#e6e6e6'); L.geo(0, 'metal', cono, M4(0, H + 21, 0, 0.3, 12, 0.3), '#d65a45'); return H + 33;
  }
  const col = color || az.de(COLORES.vidrio), p = plantaCortada(ancho, fondo, Math.min(ancho, fondo) * 0.16), sube = ancho * 0.62, cima = (x) => H + (x / ancho + 0.5) * sube;
  L.cuerpo(0, 'local', planta(ancho + 5, fondo + 5), 0, 6.5, { color: '#ffffff', techo: '#b9b4aa', piso: 6.5, vano: 5, du, dv }); anillo(L, 1, 'metal', planta(ancho + 5, fondo + 5), 6.1, 0.8, 0.5, 0.35, '#e3e7ea');
  L.cuerpo(0, 'vidrio', p, 6.5, (x) => cima(x), { color: col, techo: '#c9d6de', vano: 3, piso: PISO, du, dv });
  p.forEach(([x, z], i) => { const [x2, z2] = p[(i + 1) % p.length]; L.viga(1, 'metal', [x, cima(x), z], [x2, cima(x2), z2], 0.8, '#eef2f4'); L.viga(1, 'metal', [x, 6.5, z], [x, cima(x), z], 0.5, '#e6ebee'); });
  return H + sube;
}

/** Puente a lo largo del eje x, con sus extremos a la altura de la calle (y = 0). tipo: 'colgante' o 'vigas'. */
export function puente(L, { largo = 130, ancho = 15, tipo = 'colgante', agua = -5, flecha = 3.2, torre = null, color = '#b8452f' } = {}) {
  const Y = (x) => flecha * (1 - (2 * x / largo) ** 2), N = 48, z = ancho / 2, canto = tipo === 'colgante' ? 1.5 : 2.2, acero = tipo === 'colgante' ? color : '#b9b4aa', mat = tipo === 'colgante' ? 'pintado' : 'liso', G = '#cfc9bd';
  for (let i = 0; i < N; i += 1) {
    const a = -largo / 2 + i * largo / N, b = a + largo / N, ya = Y(a), yb = Y(b), tira = (m, z0, z1, h, c) => L.cuad(0, m, [a, ya + h, z1], [b, yb + h, z1], [b, yb + h, z0], [a, ya + h, z0], c);
    tira('asfalto', -z + 2, z - 2, 0.03, '#4b4d50'); for (const s of [-1, 1]) { tira('liso', s > 0 ? z - 2 : -z, s > 0 ? z : -z + 2, 0.2, '#b7b1a6'); const w = s * (z - 2), c = [[a, ya + 0.03, w], [b, yb + 0.03, w], [b, yb + 0.2, w], [a, ya + 0.2, w]]; if (s > 0) c.reverse(); L.cuad(0, 'liso', ...c, '#a59f95'); }
    if (i % 2) tira('pintura', -0.09, 0.09, 0.05, '#f1ede2');
    const f = [[a, ya - canto, z], [b, yb - canto, z], [b, yb + 0.2, z], [a, ya + 0.2, z]]; L.cuad(0, mat, ...f, acero); L.cuad(0, mat, ...f.map(([x, y]) => [x, y, -z]).reverse(), acero);
    L.cuad(0, mat, [a, ya - canto, -z], [b, yb - canto, -z], [b, yb - canto, z], [a, ya - canto, z], oscuro(acero, 0.7));
    for (const s of [-1, 1]) { const w = s * (z - 0.12); L.viga(1, 'metal', [a, ya + 1.25, w], [b, yb + 1.25, w], 0.1, acero); L.viga(1, 'metal', [a, ya + 0.75, w], [b, yb + 0.75, w], 0.05, acero); for (let k = 0; k < 2; k += 1) { const x = a + k * (b - a) / 2; L.caja(1, 'metal', x, Y(x) + 0.2, w, 0.09, 1.05, 0.09, acero); } }
  }
  if (tipo !== 'colgante') { const n = Math.max(2, Math.round(largo / 32)); for (let i = 1; i < n; i += 1) { const x = -largo / 2 + i * largo / n; L.caja(0, 'liso', x, agua - 3, 0, 2.6, Y(x) - canto - agua + 2.2, ancho * 0.7, G); L.caja(0, 'liso', x, Y(x) - canto - 1.2, 0, 3.4, 1.25, ancho * 0.96, G, true); } return flecha; }
  const T = largo * 0.29, alto = torre || largo * 0.2 + flecha, zc = z + 0.75;
  for (const s of [-1, 1]) {
    const x = s * T, y0 = agua + 2.2; L.caja(0, 'liso', x, agua - 4, 0, 7, 6.2, ancho + 7, G);
    for (const k of [-1, 1]) { const zz = k * zc; [[y0, alto * 0.5, 2.3], [alto * 0.5, alto * 0.8, 1.95], [alto * 0.8, alto, 1.6]].forEach(([a, b, w]) => L.caja(0, 'pintado', x, a, zz, w * 1.25, b - a, w * 0.72, color)); L.caja(0, 'pintado', x, alto, zz, 2.7, 0.7, 1.8, color); }
    for (const y of [Y(x) - canto - 1.7, alto * 0.5, alto * 0.76, alto - 1.9]) { L.caja(0, 'pintado', x, y, 0, 1.3, 1.7, zc * 2 - 1, color, true); L.caja(1, 'pintado', x, y + 0.35, 0, 1.5, 1, zc * 2 - 1.2, oscuro(color, 0.8), true); }
  }
  const fin = largo / 2 - 4.5, bajo = Y(0) + 1.9, cable = (x) => { const a = Math.abs(x); if (a <= T) return bajo + (alto - bajo) * (x / T) ** 2; const k = (a - T) / (fin - T); return alto + (0.9 - alto) * k - Math.sin(k * Math.PI) * 1.6; };
  for (const k of [-1, 1]) {
    const pts = Array.from({ length: 73 }, (_, i) => { const x = -fin + i * fin / 36; return new THREE.Vector3(x, cable(x), k * zc); }); for (const s of [-T, T]) pts.push(new THREE.Vector3(s, alto, k * zc)); pts.sort((a, b) => a.x - b.x);
    const curva = new THREE.CurvePath(); for (let i = 1; i < pts.length; i += 1) if (pts[i].distanceTo(pts[i - 1]) > 0.01) curva.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
    L.geo(0, 'pintado', new THREE.TubeGeometry(curva, 150, 0.24, 8), new THREE.Matrix4(), color);
    for (let x = -largo / 2 + 4; x < largo / 2 - 3; x += 3.1) if (Math.abs(Math.abs(x) - T) > 1.6 && cable(x) - Y(x) > 0.8) L.viga(1, 'metal', [x, Y(x), k * zc], [x, cable(x), k * zc], 0.1, oscuro(color, 1.1));
    for (let x = -fin + 0.5; x < fin; x += 3.1) L.caja(1, 'foco', x, cable(x) + 0.26, k * zc, 0.2, 0.2, 0.2, '#fff2d8', true);
    for (const s of [-1, 1]) L.caja(1, 'foco', s * T, alto + 0.7, k * zc, 0.7, 0.5, 0.7, '#ffd8c8', true);
    for (let x = -largo / 2 + 1.5; x < largo / 2; x += 6.2) L.caja(1, 'pintado', x, Y(x) - 0.35, k * (z + 0.4), 0.35, 0.35, 1.1, color, true);
    for (const s of [-1, 1]) L.caja(0, 'liso', s * fin, -0.5, k * zc, 4, 2.2, 1.6, G);
  }
  return alto;
}
