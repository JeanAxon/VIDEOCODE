// Planetas propios dibujados en SVG: la superficie y la cara giran de verdad sobre la esfera.
import { rasgos, SUPERFICIE, BASE, TINTA } from '../../comun/rasgos.js';
import { actor, golpe } from '@libreria/personajes2d/index.js';

const G = Math.PI / 180, f1 = (v) => v.toFixed(1);

function giro(yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return (lon, lat) => { // y hacia abajo; pitch positivo = mira abajo
    const x0 = Math.cos(lat) * Math.sin(lon), y0 = -Math.sin(lat), z0 = Math.cos(lat) * Math.cos(lon);
    const x = x0 * cy + z0 * sy, z1 = z0 * cy - x0 * sy;
    return [x, y0 * cp + z1 * sp, z1 * cp - y0 * sp];
  };
}
/** Une los puntos con curvas; lo que queda detrás se pega al borde. Devuelve '' si no se ve nada. */
function camino(pts, r, cierra) {
  if (!pts.some((p) => p[2] > 0.02)) return '';
  const q = pts.map(([x, y, z]) => { if (z >= 0) return [x * r, y * r]; const h = Math.hypot(x, y) || 1; return [x / h * r * 1.02, y / h * r * 1.02]; });
  if (!cierra) return `M${q.map((p) => p.map(f1).join(' ')).join('L')}`;
  const n = q.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ini = m(q[n - 1], q[0]);
  return `M${ini.map(f1).join(' ')}${q.map((p, i) => `Q${p.map(f1).join(' ')} ${m(p, q[(i + 1) % n]).map(f1).join(' ')}`).join('')}Z`;
}

/** Planeta en (x, y) con radio r. mira: [derecha, abajo] en radianes. luz: [x, y] desde dónde llega. */
export function planeta(tipo, { x, y, r, mira = [0, 0], gira = 0, ladeo = 0, gesto = {}, luz = [-0.5, -0.45], halo = tipo === 'tierra' ? '#58c2ff' : '#d9ccff', estira = 0 }) {
  const id = `pl_${tipo}`, cuerpo = giro(mira[0] + gira, mira[1]), cara = giro(mira[0], mira[1]);
  let s = '', c = '';
  for (const m of SUPERFICIE[tipo]) {
    const pts = m.polo ? Array.from({ length: 24 }, (_, i) => cuerpo(i * 15 * G, (m.lat + Math.sin(i * 2.4) * 3) * G)) : m.pts.map(([a, b]) => cuerpo(a * G, Math.max(-89, Math.min(89, b)) * G));
    const d = camino(pts, r, true);
    if (d) s += `<path d="${d}" fill="${m.color}"${m.op ? ` opacity="${m.op}"` : ''}/>`;
  }
  for (const e of rasgos(gesto)) {
    const d = camino(e.pts.map(([u, v]) => cara(u, -v)), r, e.cierra);
    if (d) c += `<path d="${d}" fill="${e.relleno || 'none'}" ${e.trazo ? `stroke="${e.trazo}" stroke-width="${f1(e.ancho * r)}" stroke-linejoin="round" stroke-linecap="round"` : ''}${e.op ? ` opacity="${e.op}"` : ''}/>`;
  }
  const defs = `<defs><clipPath id="${id}c"><circle r="${f1(r)}"/></clipPath>
    <radialGradient id="${id}s" cx="${50 + luz[0] * 50}%" cy="${50 + luz[1] * 50}%" r="105%"><stop offset="0" stop-color="#fff3d8" stop-opacity=".42"/><stop offset=".34" stop-color="#fff3d8" stop-opacity="0"/><stop offset=".58" stop-color="#1a0b40" stop-opacity=".12"/><stop offset="1" stop-color="#12062e" stop-opacity=".78"/></radialGradient>
    <radialGradient id="${id}h"><stop offset=".72" stop-color="${halo}" stop-opacity=".62"/><stop offset="1" stop-color="${halo}" stop-opacity="0"/></radialGradient></defs>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ladeo)}) scale(${(1 + estira).toFixed(4)} ${(1 - estira).toFixed(4)})">${defs}<circle r="${f1(r * 1.36)}" fill="url(#${id}h)"/>
    ${actor(tipo, `<circle r="${f1(r)}" fill="${BASE[tipo]}"/><g clip-path="url(#${id}c)">${s}<circle r="${f1(r)}" fill="url(#${id}s)"/>${c}</g><circle r="${f1(r)}" fill="none" stroke="${TINTA}" stroke-width="${f1(Math.max(7, r * 0.062))}"/>`)}</g>`;
}

/** Fondo de espacio saturado: del cálido al índigo, con nebulosas y estrellas. */
export function espacio(t = 0, { a = '#c2410c', b = '#4a1470', c = '#0b1a5c', d = '#04061f', semilla = 3, corre = 6 } = {}) {
  let s = '', k = semilla * 7919 + 1;
  const z = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
  const neb = [[120, 180, 380, a, 0.75], [640, 420, 400, '#1746c9', 0.6], [200, 760, 360, b, 0.8], [560, 900, 330, '#0e7490', 0.35], [420, 130, 260, '#be185d', 0.4]];
  const defs = neb.map(([, , , col, o], i) => `<radialGradient id="nb${semilla}_${i}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`).join('');
  for (let i = 0; i < 130; i += 1) {
    const x = z() * 860 - 70, y = z() * 1300 - 20, p = z(), r = 0.9 + p ** 5 * 4;
    s += `<circle cx="${f1(x - t * corre * (0.3 + p))}" cy="${f1(y)}" r="${f1(r)}" fill="${p > 0.7 ? '#ffe9c4' : '#dfe8ff'}" opacity="${(0.35 + 0.5 * p + 0.15 * Math.sin(t * 3 + i)).toFixed(2)}"/>`;
  }
  return `<defs><linearGradient id="es${semilla}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".38" stop-color="${b}"/><stop offset=".72" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>${defs}</defs>
    <rect x="-80" y="-80" width="880" height="1440" fill="url(#es${semilla})"/>${neb.map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="url(#nb${semilla}_${i})"/>`).join('')}${s}`;
}

/** Globo de texto con cola hacia `cola` (punto absoluto). Entra con rebote en `en`. */
export function globo(lineas, { x, y, fs = 46, cola, t = 9, en = 0, tiembla = 0 }) {
  const p = golpe(t, en, 0.26);
  if (p <= 0) return '';
  const w = Math.max(...lineas.map((l) => l.length)) * fs * 0.54 + 64, h = lineas.length * fs * 1.1 + 40, dx = cola[0] - x, dy = cola[1] - y;
  const lado = Math.sign(dy) * (h / 2 - 5), bx = Math.max(-w / 2 + 60, Math.min(w / 2 - 60, dx * 0.45)), tinta = `stroke="${TINTA}" stroke-width="8" stroke-linejoin="round"`;
  const pico = `M${f1(bx - 24)} ${f1(lado)}L${f1(dx)} ${f1(dy)}L${f1(bx + 24)} ${f1(lado)}`;
  const letras = lineas.map((l, i) => `<text x="0" y="${f1((i - (lineas.length - 1) / 2) * fs * 1.1 + fs * 0.34)}" text-anchor="middle" font-size="${fs}" font-weight="800" font-family="'Bricolage Grotesque',sans-serif" fill="${TINTA}">${l}</text>`).join('');
  return `<g transform="translate(${f1(x + tiembla * Math.sin(t * 55))} ${f1(y)}) scale(${p.toFixed(3)})"><path d="${pico}" fill="#fff" ${tinta}/><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${Math.min(46, h / 2)}" fill="#fff" ${tinta}/><path d="${pico}Z" fill="#fff"/>${letras}</g>`;
}

/** Maleta de la Luna; (x, y) = asa. */
export function maleta(x, y, e = 1, rot = 0) {
  const l = `stroke="${TINTA}" stroke-width="9" stroke-linejoin="round"`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${e.toFixed(3)})"><path d="M-30 26V4Q-30 -8 -18 -8H18Q30 -8 30 4V26" fill="none" stroke="${TINTA}" stroke-width="15"/><rect x="-82" y="24" width="164" height="118" rx="18" fill="#f2a922"/><path d="M-82 104H82V124Q82 142 64 142H-64Q-82 142 -82 124Z" fill="#b86a12"/><rect x="-52" y="24" width="20" height="118" fill="#7a3512"/><rect x="32" y="24" width="20" height="118" fill="#7a3512"/><rect x="-82" y="24" width="164" height="118" rx="18" fill="none" ${l}/><circle cx="0" cy="78" r="23" fill="#e6395f" stroke="${TINTA}" stroke-width="5"/><path d="M0 92L-13 78Q-12 66 0 73Q12 66 13 78Z" fill="#fff"/></g>`;
}
