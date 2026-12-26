// Correr y regatear con pies plantados (beats 6 en adelante). Todo sale de la distancia recorrida: mismo segundo, misma pose.
import * as THREE from 'three';
import { V3, lim, mez, suave } from './base3d.js';
import { R_PELOTA } from './objetos.js';
import { curva } from './animar.js';
import { brazoCorre } from './futbol.js';
import { mezPose } from './mover.js';

/** Camino recto que pasa por (x, z) con rumbo r cuando la distancia es s0. */
export const recta = (x, z, r, s0 = 0) => (s) => [x + Math.sin(r) * (s - s0), z + Math.cos(r) * (s - s0), r];
/** Camino con curva: `rumbo(d)` da la dirección a distancia d de (x, z), que se pisa en s0. */
export const curvada = (x, z, s0, rumbo) => (s) => { const n = 20; const h = (s - s0) / n; let [a, b] = [x, z]; for (let i = 0; i < n; i += 1) { const r = rumbo((i + 0.5) * h); a += Math.sin(r) * h; b += Math.cos(r) * h; } return [a, b, rumbo(s - s0)]; };
/** Distancia con la que un pie está a punto de pisar delante: la pose de los fotogramas aprobados. pie: 'D' o 'I'. */
export const apoya = (L, pie, d = 0.33) => (pie === 'I' ? 5 : 4) * L - d * L;
export const pasoDe = (p) => 0.91 * (p.alto - p.tobillo);
const mezB = (a, b, k) => { const m = (x, y) => x.map((v, i) => mez(v, y[i], k)); return { loc: true, en: m(a.en, b.en), dedos: m(a.dedos, b.dedos), palma: a.palma, codo: m(a.codo, b.codo), pose: a.pose }; };
const tramo = (k, P) => { for (let i = 1; i < P.length; i += 1) if (k <= P[i][0]) return mez(P[i - 1][1], P[i][1], suave((k - P[i - 1][0]) / (P[i][0] - P[i - 1][0]))); return P.at(-1)[1]; };

/**
 * Corre por `via`. Cada pie pisa en un punto fijo del camino, empuja con la punta y vuela al siguiente.
 * s: distancia andada · L: del pie que pisa al otro · d: parte del paso con el pie en el piso · sep: hacia los lados · patada: alto del talón, en largos de pierna · total: donde se detiene
 */
export function trota(p, { via, s, L = pasoDe(p), d = 0.33, sep = 0.06, patada = 0.27, baja = 0.07, inclina = 0.16, bota = 0.022, brazos = 1, abre = 0, total = Infinity, ...resto }) {
  const Lp = p.alto - p.tobillo; const pie = 0.22 * p.ficha.pie * p.escala; const S = lim(s, 0, total); const anda = Math.min(1, S / (L * 0.6), (total - S) / (L * 0.6)); const EMP = 0.75;
  const lee = (q, l, y, punta) => { const [x, z, r] = via(q); return [x + Math.cos(r) * l, p.tobillo + y, z - Math.sin(r) * l, r, punta]; };
  const pies = [0, 1].map((f) => {
    const l = (f ? 1 : -1) * sep * Lp; const n = Math.floor((S - f * L + d * L) / (2 * L)); const P0 = (2 * n + f) * L; const P = lim(P0, 0, total); const Q = lim(P0 + 2 * L, 0, total); const a = Math.max(0, P0 + d * L); const b = Math.min(total, P0 + 2 * L - d * L); const k = b > a ? lim((S - a) / (b - a)) : 0;
    if (k <= 0 || Q <= P) { const e = Q <= P ? 0 : EMP * anda * suave((S - P) / (d * L) * 1.4 - 0.4); return lee(P + pie * (1 - Math.cos(e)), l, pie * Math.sin(e), e); }
    const w = Math.min(1, (Q - P) / L) * (S < L ? 0.7 : 1); const punta = w * tramo(k, [[0, EMP], [0.25, 1.05], [0.65, 0.15], [0.88, -0.18], [1, 0]]); const y = pie * Math.sin(EMP) * w * Math.max(0, 1 - k * 3) + w * patada * Lp * Math.sin(Math.PI * k ** 0.72) ** 1.4;
    return lee(mez(P + pie * (1 - Math.cos(EMP)) * w, Q, suave(k)), l, y, punta); });
  const [x, z, r] = via(S); const c = Math.cos((Math.PI * (S + d * L)) / L) * anda * brazos; const br = (sg, k) => mezB(brazoCorre(p, sg, -1, abre), brazoCorre(p, sg, 1, abre), 0.5 + 0.5 * k);
  return { pos: [x, p.alto - (baja * mez(0.3, 1, anda) + bota * anda * Math.cos((2 * Math.PI * S) / L)) * Lp, z], giro: r, inclina: inclina * anda, tuerce: 0.10 * c, pies, manoI: br(1, c), manoD: br(-1, -c), ...resto };
}
/** Conducir el balón: cuánto va por delante. Un toque cada dos pasos; tras el toque se adelanta y vuelve a esperar al pie. pie: el que toca. */
export const conduce = (s, L, { cerca, suelta = 0.22, pie = 'D', d = 0.33 }) => { const f = (s + 1.25 * d * L - (pie === 'I' ? L : 0)) / (2 * L); const k = f - Math.floor(f); return cerca + suelta * 4 * k * (1 - k); };
/** Balón que rueda sin patinar por el camino: giro = distancia / radio. lado: metros a la izquierda de quien corre. */
export function rueda(ba, via, s, lado = 0, alto = 0) { const [x, z, r] = via(s); ba.position.set(x + Math.cos(r) * lado, R_PELOTA + alto, z - Math.sin(r) * lado); ba.quaternion.setFromAxisAngle(V3(0, 1, 0), r).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), (s / R_PELOTA) % (2 * Math.PI))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0.3, 0.7))); return ba; }
/** De una pose a otra dando un paso con cada pie: nunca se deslizan los dos a la vez. k: 0 a 1, sin suavizar. primero: 0 derecho, 1 izquierdo. */
export function reubica(p, a, b, k, { primero = 0, alza = 0.09, arco = 0 } = {}) {
  if (k <= 0) return a; const q = mezPose(p, a, b, curva(k), { arco }); q.pies = a.pies.map((f, i) => { const u = curva(lim((k - (i === primero ? 0 : 0.46)) / 0.54)); const g = b.pies[i]; const n = (x) => [x[0], x[1], x[2], x[3] || 0, x[4] || 0]; const c = n(f).map((v, j) => mez(v, n(g)[j], u)); const lejos = Math.min(1, Math.hypot(f[0] - g[0], f[2] - g[2]) * 4 + Math.abs((f[3] || 0) - (g[3] || 0))); const s = Math.sin(Math.PI * u); c[1] += alza * lejos * s; c[4] += 0.35 * lejos * s * (1 - u); return c; }); return q;
}
/** Solo las manos pasan de una pose a otra; el cuerpo y los pies son ya los de `b`. */
export const soloManos = (p, a, b, k, op) => { if (k >= 1) return b; const m = mezPose(p, a, b, Math.max(1e-4, k), op); return { ...b, manoI: m.manoI, manoD: m.manoD }; };
