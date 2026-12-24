// Cielo por ficha: sol, luna con fase, estrellas, nubes, auroras y clima. Se mueve solo con `t`.
import { azar, degradado, def, lim, mz, n } from './base.js';
const circ = (x, y, r, f, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${e}/>`;

/** Nube de base plana: bolas sobre una línea, con sombra abajo. `s` = semilla de forma. */
export function nube(x, y, ancho, s, A, op = 1) {
  const k = 4 + Math.floor(azar(s, 3) * 3), bolas = Array.from({ length: k }, (_, i) => { const u = (i + 0.5) / k, alto = Math.sin(u * Math.PI); return [(u - 0.5) * ancho * 0.8, -ancho * (0.05 + 0.12 * alto * (0.7 + 0.6 * azar(s, i, 1))), ancho * (0.09 + 0.1 * alto * (0.75 + 0.5 * azar(s, i, 2)))]; });
  const capa = (dy, e, f) => bolas.map(([a, b, r]) => circ(a * e, b * e + dy, r * e, f)).join('') + `<rect x="${n(-ancho * 0.47 * e)}" y="${n(-ancho * 0.12 * e + dy)}" width="${n(ancho * 0.94 * e)}" height="${n(ancho * 0.12 * e)}" rx="${n(ancho * 0.06 * e)}" fill="${f}"/>`;
  return `<g transform="translate(${n(x)} ${n(y)})" opacity="${op}">${capa(0, 1, A.nubeS)}${capa(-ancho * 0.022, 0.955, A.nube)}</g>`;
}
function auroras(t, C, colores) {
  const [bajo, alto] = colores, D = degradado([[0, alto, 0], [0.45, alto, 0.5], [0.86, bajo, 0.95], [1, bajo, 0]]), F = def((id) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7 3"/></filter>`), H = C.horizonte, W = C.ancho;
  let s = '';
  for (let b = 0; b < 3; b++) for (let i = 0; i < 46; i++) {
    const u = i / 45, x = mz(-60, W + 60, u), pie = H * (0.4 + b * 0.13) + Math.sin(u * 5 + b * 2.1 + t * 0.35) * H * 0.075 + Math.sin(u * 11 - t * 0.5 + b) * H * 0.028, h = H * (0.36 - b * 0.06) * (0.75 + 0.4 * Math.sin(u * 7 + t * 0.6 + b * 3)), o = 0.32 + 0.34 * Math.sin(u * 17 + t * 0.9 + b * 5) * Math.sin(u * 6 - t * 0.3) + 0.1;
    s += `<rect x="${n(x)}" y="${n(pie - h)}" width="${n(W / 45 * 1.35 + 3)}" height="${n(h)}" fill="${D.url}" opacity="${lim(o, 0.08, 0.7).toFixed(2)}"/>`;
  }
  return D.svg + F.svg + `<g filter="${F.url}">${s}</g>`;
}
function luna(x, y, r, fase, A) {
  const k = { llena: 1, gibosa: 0.55, media: 0, creciente: -0.6 }[fase]; if (k === undefined) throw new Error(`fase de luna desconocida: ${fase}`);
  const h = degradado([[0, '#DCE6FF', fase === 'llena' ? 0.5 : 0.28], [1, '#DCE6FF', 0]], true), d = k === 1 ? '' : `M${n(x)} ${n(y - r)} A${r} ${r} 0 0 1 ${n(x)} ${n(y + r)} A${n(Math.abs(k) * r)} ${r} 0 0 ${k > 0 ? 1 : 0} ${n(x)} ${n(y - r)} Z`, clip = def((id) => `<clipPath id="${id}">${d ? `<path d="${d}"/>` : circ(x, y, r, '#fff')}</clipPath>`);
  return h.svg + clip.svg + circ(x, y, r * 2.6, h.url) + `<g clip-path="${clip.url}">` + circ(x, y, r, '#C9D1EA') + circ(x - r * 0.07, y - r * 0.07, r * 0.95, '#F4F5FC') + [[-0.35, -0.3, 0.2], [0.25, 0.15, 0.26], [-0.2, 0.42, 0.14], [0.45, -0.4, 0.12], [0.02, -0.55, 0.09]].map(([a, b, c]) => circ(x + a * r, y + b * r, c * r, '#D5DBEF')).join('') + '</g>';
}
/** Fondo completo de cielo. Ficha: `sol|luna: { x, y, r, fase }`, `nubes` 0..1, `estrellas` 0..1, `auroras` true o [bajo, alto], `viento`. */
export function cielo(q, A, C, t = 0) {
  const W = C.ancho, H = Math.max(120, C.horizonte), D = degradado([[0, A.cielo[0]], [0.62, A.cielo[1]], [1, A.cielo[2]]]); let s = D.svg + `<rect width="${W}" height="${n(H + 4)}" fill="${D.url}"/>`;
  const tapado = A.clima !== 'despejado' && A.clima !== 'nieve', est = q.estrellas ?? (A.deNoche && !tapado ? 0.6 : 0), nub = q.nubes ?? { despejado: 0.3, nublado: 0.95, lluvia: 1, tormenta: 1, nieve: 0.6, niebla: 0.2 }[A.clima];
  if (est) s += Array.from({ length: Math.round(170 * est) }, (_, i) => { const y = azar(i, 2) ** 1.25 * H * 0.92, br = 0.35 + 0.6 * azar(i, 5); return circ(azar(i, 1) * W, y, 0.8 + 1.9 * azar(i, 3) ** 3, i % 7 ? '#FFFFFF' : '#BFD6FF', `opacity="${(br * (0.75 + 0.25 * Math.sin(t * (1.5 + azar(i, 7) * 2) + i))).toFixed(2)}"`); }).join('');
  if (q.auroras) s += auroras(t, C, Array.isArray(q.auroras) ? q.auroras : ['#4DF2A6', '#8A5BFF']);
  const astro = q.luna !== undefined ? 'luna' : q.sol !== undefined ? 'sol' : A.astro, o = q[astro] ?? {};
  if (o !== false && !(tapado && !q[astro])) {
    const x = (o.x ?? 0.74) * W, y = (o.y ?? A.altoSol) * H, r = o.r ?? (astro === 'luna' ? 52 : A.altoSol > 0.5 ? 78 : 56);
    if (astro === 'luna') s += luna(x, y, r, o.fase || 'llena', A);
    else { const h = degradado([[0, '#FFF3C2', 0.85], [0.35, '#FFE08A', 0.35], [1, '#FFE08A', 0]], true), cs = A.hora === 'dia' ? '#FFE27A' : '#FFD08A'; s += h.svg + circ(x, y, r * 3.4, h.url) + circ(x, y, r, cs) + circ(x - r * 0.08, y - r * 0.08, r * 0.86, '#FFF2B8'); }
  }
  const k = Math.round(nub * 11), v = q.viento ?? 1, S = (q.semilla || 0) * 7;
  s += Array.from({ length: k }, (_, i) => { const f = (i + 0.5) / k, y = H * mz(0.1, 0.9, (f * 0.8 + azar(i + S, 11) * 0.2)), an = mz(430, 150, y / H) * (0.75 + 0.5 * azar(i + S, 12)), an2 = W + an * 1.6, x = (((azar(i + S, 13) * 0.35 + i * 0.41 + azar(S, 14)) * an2 + t * v * mz(16, 5, y / H)) % an2 + an2) % an2 - an * 0.8; return [y, nube(x, y, an, i + (q.semilla || 0) * 20, A, A.deNoche ? 0.8 : 0.96)]; }).sort((a, b) => b[0] - a[0]).map((z) => z[1]).join('');
  return s;
}
/** Lo que cae por delante de todo: lluvia, tormenta, nieve o niebla. */
export function clima(A, C, t = 0) {
  if (A.clima === 'niebla') return '';
  const W = C.ancho, L = C.largo, ll = A.clima === 'tormenta' ? 150 : A.clima === 'lluvia' ? 90 : 0; let s = '';
  if (ll) { let d = ''; for (let i = 0; i < ll; i++) { const z = 0.6 + azar(i, 21) * 0.8, y = ((azar(i, 22) + t * 1.5 * z) % 1) * (L + 120) - 60, x = azar(i, 23) * (W + 200) - (y / L) * 130, h = 34 * z; d += `M${n(x)} ${n(y)}l${n(-h * 0.2)} ${n(h)}`; } s += `<path d="${d}" fill="none" stroke="#DCEBFF" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>`; }
  if (A.clima === 'tormenta') { const f = (t % 3.4) - 1.2, b = f > 0 && f < 0.32 ? (f < 0.07 || (f > 0.13 && f < 0.2) ? 0.5 : 0.16) : 0; if (b) s = `<rect width="${W}" height="${L}" fill="#E8EEFF" opacity="${b}"/>` + s; }
  if (A.clima === 'nieve') s += Array.from({ length: 110 }, (_, i) => { const z = 0.4 + azar(i, 31); return circ(azar(i, 32) * W + Math.sin(t * 1.1 + i) * 16, ((azar(i, 33) + t * 0.09 * z) % 1) * (L + 40) - 20, 2 + z * 3.4, '#FFFFFF', `opacity="${n(0.5 + z * 0.3)}"`); }).join('');
  return s;
}
/** Bancos de niebla: se dibujan antes de lo que está a menos de 7 m, para no tapar a quien actúa. */
export function bancos(A, C, t = 0) {
  if (A.clima !== 'niebla') return '';
  const W = C.ancho; let s = ''; { const D = degradado([[0, A.niebla, 0], [0.5, A.niebla, 0.75], [1, A.niebla, 0]]); s += D.svg + [0, 1, 2].map((i) => `<rect x="-40" y="${n(C.horizonte - 230 + i * 130 + Math.sin(t * 0.4 + i * 2) * 14)}" width="${W + 80}" height="240" fill="${D.url}" opacity=".6"/>`).join(''); }
  return s;
}
