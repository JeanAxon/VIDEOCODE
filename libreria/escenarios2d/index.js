// Fondos y lugares 2D en metros (@libreria/escenarios2d/index.js). Guía: GUIA.md.
// Escenarios por ficha. `escenario(ficha, t)` ordena por profundidad y devuelve el SVG del fondo ya proyectado.
import { TINTA, ambiente, azar, camara, claro, def, degradado, mezcla, mz, n, oscuro, trazo } from './base.js';
import { bancos, cielo, clima, nube } from './cielo.js';
import { casa, ciudad, edificio } from './construcciones.js';
import { ANCHO_SOMBRA, CUELGAN, OBJETOS, pinta, resplandor } from './objetos.js';
import { LUGARES } from './lugares.js';
/** Dibuja un objeto directo en centímetros (apoyo en 0,0) para planos macro, mano o primer plano. */
const objeto = (tipo, opciones = {}, t = 0, { hora = 'dia', clima = 'despejado', z = 0, A } = {}) => pinta(tipo, opciones, A || ambiente(hora, clima), z, t);
export { ambiente, camara, casa, cielo, ciudad, clima, edificio, nube, objeto, pinta, OBJETOS, LUGARES, CUELGAN, ANCHO_SOMBRA };
/** Unidades del molde de personas por metro: con esto una persona adulta mide 1,72 m en cualquier escenario. */
export const UNIDADES_PERSONA = 471;

function suelo(q, A, C, t) {
  const s = typeof q === 'string' ? { tipo: q } : q, I = -400, D = 400, F = 600, N = C.z + 0.4, L = (z0, z1, c, x0 = I, x1 = D, y = 0) => trazo(C.ruta([[x0, y, Math.max(N, z0)], [x1, y, Math.max(N, z0)], [x1, y, Math.max(N, z1)], [x0, y, Math.max(N, z1)]]), A.c(c, Math.max(0, z0)), 0);
  const raya = (x0, z0, x1, z1, c, w) => { if (z1 < N) return ''; const [a, b] = C.pto([x0, 0, Math.max(N, z0)]), [e, f] = C.pto([x1, 0, Math.max(N, z1)]); return `<path d="M${n(a)} ${n(b)}L${n(e)} ${n(f)}" stroke="${A.c(c, z0)}" stroke-width="${w}"/>`; };
  const lejos = (c) => [320, 190, 120, 80, 56, 40, 28, 20, 14, 10].reduce((r, z) => r + L(z, F, c), L(C.z, F, c)), V = (z) => Math.min(60, Math.max(C.derecha(z) - C.x, 2) + 2);
  const losas = (z0, z1, c, paso = 1.6) => { let r = ''; for (let z = Math.ceil(Math.max(N, z0) / paso) * paso; z < z1; z += paso) r += raya(-90, z, 90, z, c, 1.6); for (let x = Math.floor((C.x - 14) / paso) * paso; x < C.x + 14; x += paso) r += raya(x, z0, x, z1, c, 1.6); return `<g opacity=".55">${r}</g>`; };
  const pasto = (z0, z1, c) => { let d = ''; for (let i = 0; i < 90; i++) { const z = mz(Math.max(N + 1.4, z0), z1, azar(i, 41) ** 2), x = C.x + (azar(i, 42) - 0.5) * 2 * V(z), [a, b, e] = C.pto([x, 0, z]), h = e * 0.09; d += `M${n(a)} ${n(b)}l${n(-h * 0.5)} ${n(-h)}M${n(a)} ${n(b)}l${n(h * 0.1)} ${n(-h * 1.3)}M${n(a)} ${n(b)}l${n(h * 0.6)} ${n(-h)}`; } return `<path d="${d}" stroke="${A.c(c, 6)}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`; };
  if (s.tipo === 'calle') { const [a, b] = s.calzada || [7, 13.5], v = s.vereda || '#B7BCD0'; let r = lejos(s.fondo || v) + L(C.z, F, v) + losas(C.z, a, oscuro(v, 0.25)) + L(a - 0.3, a, claro(v, 0.35)) + L(a, b, '#4A5170') + trazo(C.ruta([[I, 0.16, b], [D, 0.16, b], [D, 0, b], [I, 0, b]]), A.c(claro(v, 0.2), b), 0); for (let x = Math.floor((C.x - V(b)) / 3) * 3; x < C.x + V(b); x += 3) r += L((a + b) / 2 - 0.1, (a + b) / 2 + 0.1, '#F3E3A4', x, x + 1.5); if (s.cebra !== undefined) for (let k = 0; k < 6; k++) { const z = mz(a + 0.4, b - 0.8, k / 5); r += L(z, z + 0.55, '#F2F3F8', s.cebra - 1.6, s.cebra + 1.6); } return r; }
  if (s.tipo === 'avenida') { const w = (s.ancho || 8) / 2, v = s.vereda || '#B7BCD0'; let r = lejos(v) + losas(C.z, 40, oscuro(v, 0.25)) + L(C.z, F, claro(v, 0.35), -w - 0.3, w + 0.3) + L(C.z, F, '#4A5170', -w, w); for (let z = Math.ceil(C.z / 5) * 5; z < C.z + 120; z += 5) r += L(z, z + 2.4, '#F3E3A4', -0.09, 0.09); if (s.cebra) for (let x = -w + 0.4; x < w - 0.4; x += 1.1) r += L(s.cebra, s.cebra + 2.4, '#F2F3F8', x, x + 0.6); return r; }
  if (s.tipo === 'pasto') { const c = s.color || (A.clima === 'nieve' ? '#EEF4FC' : '#6DB85C'); return lejos(c) + pasto(C.z, 26, oscuro(c, 0.3)) + (s.sendero === undefined ? '' : trazo(C.ruta([[s.sendero - 0.8, 0, N], [s.sendero + 0.8, 0, N], [s.sendero + 0.75, 0, s.hasta || 40], [s.sendero - 0.75, 0, s.hasta || 40]]), A.c('#DCC396', 4), 0)); }
  if (s.tipo === 'plaza') { const c = s.color || '#D3C3AC'; return lejos(c) + losas(C.z, 40, oscuro(c, 0.28), 1.3); }
  if (s.tipo === 'arena') { const m = s.mar || 26, W = C.ancho, y0 = C.pto([0, 0, 600])[1], y1 = C.pto([0, 0, m])[1]; let r = lejos('#EFD79E') + `<rect x="0" y="${n(y0 - 3)}" width="${W}" height="${n(y1 - y0 + 3)}" fill="${A.c('#2FA3C9', 20)}"/>`; for (let i = 0; i < 16; i++) { const k = azar(i, 51), y = mz(y0 + 4, y1 - 6, k), w = mz(20, 120, k), x = ((azar(i, 52) * W + t * mz(4, 16, k)) % (W + w)) - w; r += `<path d="M${n(x)} ${n(y)}q${n(w / 4)} -4 ${n(w / 2)} 0t${n(w / 2)} 0" stroke="${A.c('#CDF1FA', 10)}" stroke-width="${n(mz(1.4, 3.4, k))}" fill="none" stroke-linecap="round"/>`; } return r + `<path d="M0 ${n(y1)}` + Array.from({ length: 9 }, (_, i) => `q${W / 18} ${n(9 + 5 * Math.sin(t * 1.4 + i))} ${W / 9} 0`).join('') + `V${n(y1 - 8)}H0Z" fill="${A.c('#F4FBFF', 6)}"/>`; }
  if (s.tipo === 'cuarto') return '';
  throw new Error(`suelo desconocido: ${s.tipo}`);
}
/** Habitación: paredes, piso y ventana por la que se ve el cielo de la escena. */
function cuarto(q, A, C, t, cie) {
  const { ancho = 4.4, fondo = 4.6, alto = 3.1, alfombra = null, pared = '#E9C9A6', piso = '#B87F54', ventana = {}, zocalo = '#F7F5EF', lampara = true } = q, a = ancho / 2, z0 = C.z + 0.36, In = { ...A, c: (c) => mezcla(A.c(c), c, A.deNoche ? (lampara ? 0.5 : 0.1) : 0.35) }, P = (p, c, w = 0) => trazo(C.ruta(p), In.c(c), w);
  let s = `<g data-vc-superficie="suelo">${P([[-a, 0, z0], [a, 0, z0], [a, 0, fondo], [-a, 0, fondo]], piso)}</g>` + P([[-a, alto, z0], [a, alto, z0], [a, alto, fondo], [-a, alto, fondo]], claro(pared, 0.4)) + P([[-a, 0, z0], [-a, alto, z0], [-a, alto, fondo], [-a, 0, fondo]], oscuro(pared, 0.16)) + P([[a, 0, z0], [a, alto, z0], [a, alto, fondo], [a, 0, fondo]], oscuro(pared, 0.24)) + P([[-a, 0, fondo], [a, 0, fondo], [a, alto, fondo], [-a, alto, fondo]], pared, 3);
  for (let i = 1; i < 9; i++) { const x = mz(-a, a, i / 9), [u, v] = C.pto([x, 0, z0]), [e, f] = C.pto([x, 0, fondo]); s += `<path d="M${n(u)} ${n(v)}L${n(e)} ${n(f)}" stroke="${In.c(oscuro(piso, 0.22))}" stroke-width="2"/>`; }
  if (alfombra) { const o = { x: 0, z: 3.3, w: 1.9, h: 1.1, color: '#D9604A', ...(typeof alfombra === 'string' ? { color: alfombra } : alfombra) }, R = (m, c, g) => P([[o.x - o.w / 2 + m, 0, o.z - o.h / 2 + m], [o.x + o.w / 2 - m, 0, o.z - o.h / 2 + m], [o.x + o.w / 2 - m, 0, o.z + o.h / 2 - m], [o.x - o.w / 2 + m, 0, o.z + o.h / 2 - m]], c, g); s += R(0, o.color, 3) + R(0.1, claro(o.color, 0.45), 0) + R(0.15, o.color, 0); }
  s += P([[-a, 0, fondo], [a, 0, fondo], [a, 0.12, fondo], [-a, 0.12, fondo]], zocalo, 2);
  if (ventana) { const { x = 0.7, y = 1, w = 1.3, h = 1.3, cortina = '#E8684A' } = ventana, r = [[x - w / 2, y, fondo], [x + w / 2, y, fondo], [x + w / 2, y + h, fondo], [x - w / 2, y + h, fondo]], d = C.ruta(r), cl = def((id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`), [vx, vy, e] = C.pto([x, y + h / 2, fondo]), m = (x0, x1, y0, y1, c) => P([[x0, y0, fondo - 0.05], [x1, y0, fondo - 0.05], [x1, y1, fondo - 0.05], [x0, y1, fondo - 0.05]], c, 2.6);
    const k = Math.max((w * e) / C.ancho, (h * e) / C.horizonte) * 1.02; s += cl.svg + `<g clip-path="${cl.url}"><g transform="translate(${n(vx - C.ancho / 2 * k)} ${n(vy - C.horizonte / 2 * k)}) scale(${k.toFixed(4)})">${cie}</g></g>` + `<path d="${d}" fill="none" stroke="${In.c(TINTA)}" stroke-width="9"/><path d="${d}" fill="none" stroke="${In.c('#F7F5EF')}" stroke-width="5"/>` + m(x - 0.025, x + 0.025, y, y + h, '#F7F5EF') + m(x - w / 2, x + w / 2, y + h * 0.52, y + h * 0.52 + 0.05, '#F7F5EF') + m(x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.1, y, '#F7F5EF') + (cortina ? [-1, 1].map((l) => { const [p, o] = C.pto([x + l * (w / 2 + 0.16), y + h + 0.1, fondo]), u = 0.3 * e, H = (h + 0.35) * e; return `<path d="M${n(p - u / 2)} ${n(o)}h${n(u)}q${n(Math.sin(t + l) * 3 - 3)} ${n(H / 2)} 0 ${n(H)}h${n(-u)}q4 ${n(-H / 2)} 0 ${n(-H)}Z" fill="${In.c(cortina)}" stroke="${In.c(TINTA)}" stroke-width="3"/><path d="M${n(p)} ${n(o + 5)}v${n(H - 10)}" stroke="${In.c(oscuro(cortina, 0.3))}" stroke-width="2.5"/>`; }).join('') + m(x - w / 2 - 0.4, x + w / 2 + 0.4, y + h + 0.08, y + h + 0.13, '#8A5230') : ''); }
  return { svg: s, luz: In };
}
/**
 * Escena completa. ficha: { lugar?, hora, clima, cielo:{}, suelo, camara:{}, ciudad:{}|false, cosas:[{ tipo, x, z, … }], personas:[{ svg, x, z }] }.
 * `lugar` toma una ficha hecha de `lugares.js`; lo que pongas encima la cambia (`mas` añade cosas sin quitar las suyas).
 */
export function escenario(ficha, t = 0) {
  const base = ficha.lugar ? LUGARES[ficha.lugar] : {}; if (!base) throw new Error(`lugar desconocido: ${ficha.lugar}. Hay: ${Object.keys(LUGARES).join(' ')}`);
  const f = { ...base, ...ficha, camara: { ...base.camara, ...ficha.camara }, cielo: { semilla: ficha.lugar ? Object.keys(LUGARES).indexOf(ficha.lugar) : 0, ...base.cielo, ...ficha.cielo } }, C = camara(f.camara); let A = ambiente(f.hora, f.clima);
  const cie = cielo(f.cielo, A, C, t); let s, W = C.ancho, L = C.largo;
  if (f.suelo?.tipo === 'cuarto') { const Q = cuarto(f.suelo, A, C, t, cie); s = Q.svg; A = Q.luz; A = { ...A, brilla: A.brilla, persona: A.persona.map((v) => mz(v, 1, 0.5)) }; }
  else { s = cie + (f.montanas ? montanas(f.montanas, A, C) : '') + `<g data-vc-superficie="suelo">${suelo(f.suelo || 'pasto', A, C, t)}</g>` + (f.ciudad ? ciudad(f.ciudad, A, C, t) : ''); }
  const tinte = def((id) => `<filter id="${id}" color-interpolation-filters="sRGB" x="-20%" y="-10%" width="140%" height="120%"><feColorMatrix values="${A.persona.map((v, i) => [0, 1, 2, 3, 4].map((j) => (i === j ? v.toFixed(3) : 0)).join(' ')).join(' ')} 0 0 0 1 0"/></filter>`), claroDia = A.persona.every((v) => v > 0.97);
  const todo = [...(f.cosas || []), ...(f.mas || []), ...(f.personas || []).map((q) => ({ ...q, tipo: 'persona' }))].filter((q) => C.ve(q.z ?? 5) || ['edificio', 'casa'].includes(q.tipo)).sort((a, b) => (b.z ?? 5) - (a.z ?? 5) || Math.abs(b.x || 0) - Math.abs(a.x || 0));
  let niebla = f.suelo?.tipo === 'cuarto' ? '' : bancos(A, C, t);
  for (const q of todo) {
    const z = q.z ?? 5; if (niebla && z < 7) { s += niebla; niebla = ''; } if (q.tipo === 'edificio') { s += edificio(q, A, C, t); continue; } if (q.tipo === 'casa') { s += casa(q, A, C, t); continue; }
    const [X, Y, e] = C.pto([q.x || 0, 0, z]), k = (e / 100) * (q.escala || 1), an = q.tipo === 'persona' ? 34 : ANCHO_SOMBRA[q.tipo] ?? 24;
    if (an && !CUELGAN.includes(q.tipo)) s += `<ellipse cx="${n(X + an * k * 0.12)}" cy="${n(Y)}" rx="${n(an * k * 1.12)}" ry="${n(Math.max(1.5, an * k * 0.14))}" fill="#0A0D22" opacity="${A.deNoche ? 0.42 : 0.26}"/>`;
    if (q.tipo === 'persona') { s += (claroDia ? '' : tinte.svg) + `<g transform="translate(${n(X)} ${n(Y + (q.sube || 0) * -e)}) scale(${((e / UNIDADES_PERSONA) * (q.escala || 1)).toFixed(4)})"${claroDia ? '' : ` filter="${tinte.url}"`}>${q.svg}</g>`; continue; }
    const T = `<g transform="translate(${n(X)} ${n(Y)}) scale(${(k * (q.espejo ? -1 : 1)).toFixed(4)} ${k.toFixed(4)})">`; s += T + pinta(q.tipo, q, A, z, t) + '</g>'; const h = resplandor(q.tipo, q, A); if (h) s += T + h + '</g>';
  }
  return `<g>${s}${niebla}${f.suelo?.tipo === 'cuarto' ? '' : clima(A, C, t)}</g>`;
}
function montanas(q, A, C) {
  const o = q === true ? {} : q, { color = '#7FA3B8', nieve = true, capas = 2, semilla = 2 } = o, W = C.ancho, y = C.horizonte + 6; let s = '';
  for (let k = 0; k < capas; k++) { const c = A.c(color, k ? 90 : 230), m = 5 - k, picos = Array.from({ length: m + 1 }, (_, i) => [(i - 0.3 + azar(semilla, i, k) * 0.5) * (W / (m - 0.8)), y - (k ? 90 : 190) - azar(semilla, i, k + 7) * 120]); picos.forEach(([x, h], i) => { const w = (y - h) * 1.05; s += `<path d="M${n(x - w)} ${y}L${n(x)} ${n(h)}L${n(x + w)} ${y}Z" fill="${c}"/><path d="M${n(x)} ${n(h)}L${n(x + w)} ${y}H${n(x + w * 0.1)}L${n(x + w * 0.16)} ${n(mz(h, y, 0.42))}Z" fill="${mezcla(c, A.c('#2A3A66', 60), 0.22)}"/>` + (nieve && !k ? `<path d="M${n(x)} ${n(h)}L${n(x + w * 0.26)} ${n(mz(h, y, 0.26))}L${n(x + w * 0.1)} ${n(mz(h, y, 0.2))}L${n(x)} ${n(mz(h, y, 0.3))}L${n(x - w * 0.11)} ${n(mz(h, y, 0.2))}L${n(x - w * 0.26)} ${n(mz(h, y, 0.26))}Z" fill="${A.c('#F7FAFF', 60)}"/>` : ''); }); }
  return s;
}
