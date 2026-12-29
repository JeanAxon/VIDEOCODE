// Movimiento de personas: mezcla de poses, caminar con pies plantados y gestos vivos. Todo sale de `t`: mismo segundo, misma pose.
// Uso: p.posar(viva(secuencia(p, t, poseA, [[w('sé'), 0.4, poseB], …]), t, { fase, ojos: [1.2] }))
import { CARA0, POSES_MANO, V3, lim, mez, suave } from './base3d.js';
import { curva } from './animar.js';

const ry = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], v[2] * Math.cos(a) - v[0] * Math.sin(a)];
const mv = (a, b, k) => a.map((x, i) => mez(x, b[i] ?? 0, k));
const uno = (v) => V3(...v).normalize().toArray();
const dedosDe = (q) => (typeof q === 'string' ? POSES_MANO[q] : Array.isArray(q) ? mezDedos(q[0], q[1], q[2]) : q);
export function mezDedos(a, b, k) { if (a === b || k <= 0) return a; if (k >= 1) return b; const A = dedosDe(a); const B = dedosDe(b); return { d: A.d.map((f, i) => mv(f, B.d[i], k)), p: A.p.map((f, i) => mv(f, B.p[i], k)) }; }
/** Mano en medidas del mundo. Sin mano, la de reposo: cae al costado. */
function enMundo(p, pose, q, s) {
  const F = p.ficha; const tam = F.menton > 0.8 ? (F.cara === 'ella' ? 0.9 : 1) : 0.78; const g = pose.giro || 0;
  const m = q || { loc: true, en: [s * (F.hombro[0] + 0.10 * tam), F.hombro[1] - (F.brazo[0] + F.brazo[1]) * 0.95, 0.07], dedos: [0, -1, 0.12], palma: [-s, 0, 0.1] }; const cd = [s * 0.55, -0.6, -0.55]; const D = { dedos: m.dedos || [0, 0, 1], palma: m.palma || [0, -1, 0], pose: m.pose || 'relajada' };
  if (!m.loc) return { ...m, ...D, codo: m.codo || ry(cd, g) };
  const e = ry(m.en.map((x) => x * p.escala), g); return { ...D, en: e.map((x, i) => x + pose.pos[i]), dedos: ry(D.dedos, g), palma: ry(D.palma, g), codo: ry(m.codo || cd, g) };
}
export function mezCara(p, a = {}, b = {}, k) { const base = { ...CARA0, ancho: p.ficha.menton > 0.8 ? CARA0.ancho : 0.082 }; const r = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[q] ?? base[q]; const y = b[q] ?? base[q]; r[q] = Array.isArray(x) || Array.isArray(y) ? mv(x || [0, 0], y || [0, 0], k) : x === null || y === null || x === undefined ? y : mez(x, y, k); } return r; }
/** Pose intermedia. arco: cuánto se separan las manos hacia la cámara a mitad de camino, para rodear el cuerpo. */
export function mezPose(p, a, b, k, { arco = 0 } = {}) {
  if (k <= 0) return a; const lista = k >= 1; const r = { ...a, ...b }; if (lista && !arco) return { ...b }; const d3 = [0, 0, 0];
  r.pos = mv(a.pos, b.pos, k); for (const q of ['giro', 'inclina', 'lado', 'tuerce']) r[q] = mez(a[q] || 0, b[q] || 0, k); r.cabeza = mv(a.cabeza || d3, b.cabeza || d3, k);
  if (a.pies && b.pies) r.pies = a.pies.map((f, i) => { const g = b.pies[i]; const c = mv([f[0], f[1], f[2], f[3] || 0, f[4] || 0], [g[0], g[1], g[2], g[3] || 0, g[4] || 0], k); c[1] += Math.min(0.07, Math.hypot(f[0] - g[0], f[2] - g[2]) * 0.4) * Math.sin(Math.PI * k); return c; });
  if (a.rodillas && b.rodillas) r.rodillas = a.rodillas.map((f, i) => mv(f, b.rodillas[i], k));
  for (const [q, s] of [['manoI', 1], ['manoD', -1]]) { if (!a[q] && !b[q]) continue; const x = enMundo(p, a, a[q], s); const y = enMundo(p, b, b[q], s); const en = mv(x.en, y.en, k); en[2] += arco * Math.sin(Math.PI * k); r[q] = { en, dedos: uno(mv(x.dedos, y.dedos, k)), palma: uno(mv(x.palma, y.palma, k)), codo: mv(x.codo, y.codo, k), pose: mezDedos(x.pose, y.pose, k) }; }
  r.cara = mezCara(p, a.cara, b.cara, k); return r;
}
/** Encadena poses: [[empieza, tarda, pose, { arco }], …]. Cada una parte de donde iba la anterior: sin saltos. */
export const secuencia = (p, t, inicial, pasos) => pasos.reduce((q, [de, d, pose, op]) => (t <= de ? q : mezPose(p, q, pose, curva((t - de) / d), op)), inicial);
/** Parpadeo en los segundos dados: 1 abierto, 0,05 cerrado. */
export const parpadeo = (t, veces) => veces.reduce((m, a) => { const x = (t - a) / 0.20; return x <= 0 || x >= 1 ? m : Math.min(m, 1 - 0.95 * Math.sin(Math.PI * x) ** 1.4); }, 1);
/** Vida mínima: respira, la cabeza no está clavada y parpadea. */
export function viva(q, t, { fase = 0, ojos = [], cuanto = 1 } = {}) {
  const c = q.cabeza || [0, 0, 0]; const s = (f, o = 0) => Math.sin(t * f + fase + o); const k = parpadeo(t, ojos); const cara = { ...(q.cara || {}) }; if (k < 1) cara.abre = (cara.abre ?? 1) * k;
  return { ...q, pos: [q.pos[0], q.pos[1] - 0.004 + 0.004 * s(2.6), q.pos[2]], inclina: (q.inclina || 0) + 0.007 * cuanto * s(2.6), cabeza: [c[0] + 0.014 * cuanto * s(2.1, 1), c[1] + 0.020 * cuanto * s(1.5, 2), c[2] + 0.010 * cuanto * s(1.8, 3)], cara };
}
/**
 * Caminar en línea recta sin patinar: cada pie queda plantado mientras el cuerpo pasa por encima.
 * desde: [x, z] · rumbo: hacia dónde anda (radianes) · total: distancia · s: distancia ya andada · L: largo del paso · mira: giro del cuerpo si no es el rumbo
 */
export function camina(p, { desde, rumbo, total, s, L = 0.42, sep = 0.10, piso = 0, alza = 0.085, brazos = 0.16 }) {
  const u = [Math.sin(rumbo), Math.cos(rumbo)]; const v = [Math.cos(rumbo), -Math.sin(rumbo)]; const S = lim(s, 0, total); const lee = (d, l, y, punta) => [desde[0] + u[0] * d + v[0] * l, p.tobillo + piso + y, desde[1] + u[1] * d + v[1] * l, rumbo + l * 0.6, punta];
  const pies = [0, 1].map((f) => { // 0: derecho (−X), 1: izquierdo
    const l = (f ? 1 : -1) * sep; const n = Math.floor((S - f * L + L / 2) / (2 * L)); const P = lim((2 * n + f) * L, 0, total); const Q = lim((2 * n + 2 + f) * L, 0, total); const a = Math.max(0, (2 * n + f) * L + L / 2); const b = Math.min(total, (2 * n + f) * L + (3 * L) / 2); const k = b > a ? lim((S - a) / (b - a)) : 0;
    if (k <= 0 || Q <= P) return lee(P, l, 0, 0); const q = suave(k); const h = Math.min(1, (Q - P) / L); const y = alza * h * Math.sin(Math.PI * k) ** 1.2; const punta = h * (0.55 * Math.sin(Math.PI * lim(k / 0.55)) * (1 - k) - 0.16 * Math.sin(Math.PI * lim((k - 0.5) / 0.5))); return lee(mez(P, Q, q), l, y + Math.max(0, punta) * 0.05, punta); });
  const anda = Math.min(1, S / (L * 0.5), (total - S) / (L * 0.5)); const fase = (Math.PI * S) / L; const mu = (x) => ({ loc: true, en: [x * (p.ficha.hombro[0] + 0.075), p.ficha.hombro[1] - (p.ficha.brazo[0] + p.ficha.brazo[1]) * 0.93, 0.06 + x * brazos * Math.sin(fase) * anda], dedos: [0, -1, 0.15 + x * 0.4 * Math.sin(fase) * anda], palma: [-x, 0, 0.1] });
  return { pos: [desde[0] + u[0] * S, p.alto + piso - (0.022 + 0.012 * Math.cos(fase * 2)) * anda - 0.004, desde[1] + u[1] * S], giro: rumbo, piso: piso + 0.004, pies, manoI: mu(1), manoD: mu(-1) };
}
