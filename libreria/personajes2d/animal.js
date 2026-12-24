// Animales por ficha: cuadrúpedo (perro, gato…) y ave. Mismos ejes y mismo trazo que las personas; todo es volumen proyectado.
import { TINTA_COLOR as T } from './paleta.js';
import { proyecta, suma, resta, unit } from './esqueleto.js';
import { P, trazo, union, circ, tubo, banda, eje, m3, mz, n } from './persona.js';
const G = Math.PI / 180, TR = 5;
const giraY = (a) => ([x, y, z]) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const giraX = (a) => ([x, y, z]) => [x, y * Math.cos(a) + z * Math.sin(a), -y * Math.sin(a) + z * Math.cos(a)];
const dir = (a) => [0, Math.cos(a * G), Math.sin(a * G)];
const rampa = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
/** Miembro que nace del cuerpo sin costura: contorno y sombra crecen desde la raíz. */
function miembro(pts, rad, color, sombra, aparte) {
  const c = circ(pts, rad), N = c.length - 1, v = (k, a, b) => (aparte ? 1 : rampa(k / N, a, b));
  return P(union(c.map(([x, y, r], k) => [x, y, r - 3 + (TR + 3) * v(k, 0.12, 0.42)])), T) + P(union(c.map(([x, y, r], k) => [x, y, r - 3 * (1 - v(k, 0.1, 0.3))])), sombra) + P(union(c.map(([x, y, r], k) => { const q = v(k, 0.1, 0.45); return [x + r * 0.17 * q, y - r * 0.1 * q, r * (1 - 0.2 * q)]; })), color);
}
const clara = (c, q = 0.16, k = 0.82) => c.map(([x, y, r]) => [x + r * q * 0.5, y - r * q, r * k]);

/** Cabeza común: cráneo, hocico o pico, ojos sobre la superficie y orejas; se ordena por profundidad. */
function cabezaAnimal(F, C, centro, Rt, gesto = {}) {
  const { ojo = 1, boca = 0, mira = 0 } = gesto, R = F.craneo, L = (p) => suma(centro, Rt(p)), z0 = centro[2], capas = [], pon = (z, s) => capas.push([z, s]);
  const ave = F.tipo === 'ave', h = F.hocico;
  if (F.orejas === 'caidas') [-1, 1].forEach((l) => { const a = [L([l * R * 0.66, -R * 0.66, -4]), L([l * R * 1.12, -R * 0.3, 2]), L([l * R * 1.16, R * 0.5, 6])]; pon((a[1][2] + a[2][2]) / 2 - 4, tubo(eje(...a, 0.4), (t) => mz(9, 15, t), C.oreja, { sombra: C.peloOsc })); });
  if (F.orejas === 'punta') [-1, 1].forEach((l) => { const b = [L([l * R * 0.9, -R * 0.36, -R * 0.34]), L([l * R * 0.74, -R * 1.6, 0]), L([l * R * 0.2, -R * 0.86, R * 0.3])].map((p) => proyecta(p).slice(0, 2)), c = b.reduce((s, p) => [s[0] + p[0] / 3, s[1] + p[1] / 3], [0, 0]), d = (k) => `M ${b.map((p) => `${n(c[0] + (p[0] - c[0]) * k)} ${n(c[1] + (p[1] - c[1]) * k)}`).join(' L ')} Z`; pon(z0 - 60, P(d(1), C.pelo, trazo(T, 10)) + P(d(1), C.pelo, trazo(C.pelo, 1)) + (Rt([0, 0, 1])[2] > -0.1 ? P(d(0.55), C.oreja, trazo(C.oreja, 3)) : '')); });
  const cran = circ([L([0, 0, 0]), L([0, R * 0.12, R * 0.12])], () => R);
  pon(z0, P(union(cran), C.peloOsc, trazo(T, 10)) + P(union(cran), C.peloOsc) + P(union(clara(cran, 0.12, 0.88)), C.pelo));
  if (ave) {
    const a = L([0, 4, R * 0.8]), b = L([0, 10, R * 1.75]), ab = L([0, 12 + boca * 14, R * 1.5]);
    pon(b[2], (boca > 0.05 ? tubo([L([0, 12, R * 0.8]), ab], (t) => mz(7, 2.5, t), '#C97A1E') : '') + tubo([a, b], (t) => mz(11, 2, t), C.pico, { sombra: '#C97A1E' }));
  } else {
    const a = L([0, R * 0.36, R * 0.55]), b = L([0, R * 0.42, R * (0.82 + h * 0.62)]), hz = [a, b], r = (t) => (h < 0.6 ? R * 0.4 : mz(R * 0.55, R * 0.42, t)), nz = L([0, R * (0.2 - h * 0.02), R * (1.12 + h * 0.86)]), [nx, ny, ns] = proyecta(nz), frente = Rt([0, 0, 1])[2];
    const [mx, my] = proyecta(L([0, R * 0.62, R * (1.1 + h * 0.7)])), lengua = boca > 0.05 && frente > -0.4 ? tubo([L([0, R * 0.7, R * (0.95 + h * 0.6)]), L([0, R * (0.75 + boca * 0.5), R * (1.05 + h * 0.6)])], () => 8, '#F27C8A', { tinta: 3.5 }) : '';
    pon(b[2] + 2, lengua + tubo(hz, r, C.claro, { desde: 0.1, sombra: C.sombraClara || '#DCC49E' }) + (frente > -0.2 ? P(`M ${n(nx)} ${n(ny)} L ${n(mx)} ${n(my - 4)} M ${n(mx - 13 * frente)} ${n(my - 1)} Q ${n(mx - 5)} ${n(my + 7)} ${n(mx)} ${n(my - 4)} Q ${n(mx + 5)} ${n(my + 7)} ${n(mx + 13 * frente)} ${n(my - 1)}`, 'none', trazo(T, 4)) : '') + `<ellipse cx="${n(nx)}" cy="${n(ny)}" rx="${n(mz(6, 10, Math.abs(frente)) * ns * (h > 0.6 ? 1.1 : 0.8))}" ry="${n(7 * ns * (h > 0.6 ? 1.1 : 0.8))}" fill="${C.nariz || '#1B1420'}" stroke="${T}" stroke-width="3"/>`);
    if (F.bigotes) [-1, 1].forEach((l) => { const o = L([l * R * 0.42, R * 0.42, R * 0.95]); if (o[2] > z0) pon(b[2] + 30, [-6, 4, 14].map((k) => { const [x, y] = proyecta(o), [u, v] = proyecta(L([l * R * 1.45, R * 0.3 + k * 1.3, R * 0.8])); return P(`M ${n(x)} ${n(y + k * 0.4)} L ${n(u)} ${n(v)}`, 'none', trazo('#F7F5EF', 2.6)); }).join('')); });
  }
  [-1, 1].forEach((l) => {
    const az = (ave ? 52 : 36) * G * l, el = ave ? 0.16 : 0.3, nor = Rt([Math.sin(az) * Math.cos(el), -Math.sin(el), Math.cos(az) * Math.cos(el)]); if (nor[2] < 0.12) return;
    const ut = unit([nor[2], 0, -nor[0]]), vt = [nor[1] * ut[2], nor[2] * ut[0] - nor[0] * ut[2], -nor[1] * ut[0]], disco = (r1, r2, du = 0, dv = 0) => { const v = Array.from({ length: 24 }, (_, i) => { const a = i / 12 * Math.PI; return proyecta(suma(centro, unit(suma(suma(nor, ut, (du + Math.cos(a) * r1) / R), vt, (dv + Math.sin(a) * r2) / R)), R * 1.01)); }); return `M ${v.map((p) => `${n(p[0])} ${n(p[1])}`).join(' L ')} Z`; };
    const e = F.ojos, ry = 11.5 * e * ojo;
    pon(z0 + 1 + nor[2], ojo < 0.15 ? P(disco(10 * e, 1.5), T, trazo(T, 4)) : P(disco(11 * e, ry), C.iris || '#FFFDF6', trazo(T, 4)) + P(disco((F.bigotes ? 4 : 7) * e, ry * 0.7, mira * 3), T) + P(disco(2.7 * e, 2.7 * e, 2.5 * e + mira * 3, -3.6 * e), '#fff'));
  });
  return capas.sort((a, b) => a[0] - b[0]).map((c) => c[1]).join('');
}

export function crearAnimal(datos) { return datos.tipo === 'ave' ? ave(datos) : cuadrupedo(datos); }

function cuadrupedo(datos) {
  const F = { cuerpo: 1, patas: 1, grosor: 1, cuello: 1, hocico: 1, cola: 1, craneo: 42, ojos: 1, escala: 1, orejas: 'caidas', ...datos }, C = { sombraClara: null, ...datos.colores }, W = F.grosor, L = 74 * F.cuerpo, A = 21 * W;
  /** pose: { guinada, patas:[delIzq, delDer, trasIzq, trasDer] de {balanceo, dobla}, sentado 0..1, cola, cabeza:{gira,cabecea,ojo,boca,mira} } */
  function dibuja(q = {}, { huesos = false } = {}) {
    const Y = giraY((q.guinada || 0) * G), sen = q.sentado || 0, inc = giraX(-sen * 42 * G), tron = (p) => (sen ? suma(inc(suma(p, [0, 0, L])), [0, 0, -L]) : p), hun = [0, sen * 62 * F.patas, 0], c = q.cabeza || {};
    const Q = (p) => Y(suma(tron(p), hun)), pelvis = Q([0, 0, -L]), pecho = Q([0, 0, L]), medio = Q([0, 3, 0]);
    const patas = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([l, f], i) => {
      const m = (q.patas || [])[i] || {}, b = m.balanceo || 0, d = m.dobla || 0, a0 = suma(tron([l * A, 8, f * L]), hun);
      // Delantera: codo hacia atrás. Trasera: rodilla adelante y corvejón atrás. Sentado: muslo plegado.
      const an = f > 0 ? [mz(-16, -4, sen) + b * 0.6, mz(10, 2, sen) + b - d * 0.9] : [mz(22, 78, sen) + b * 0.8, mz(-34, -52, sen) + b * 0.9 - d * 0.7, mz(8, 62, sen) + b - d * 0.35], lg = (f > 0 ? [62, 66] : [52, 50, 34]).map((v) => v * F.patas), pts = [a0];
      an.forEach((g, k) => pts.push(suma(pts[k], dir(g), lg[k])));
      return { l, f, pts: pts.map(Y), pata: Y(suma(pts.at(-1), [0, 3, 15 * W])), z: Y([l * A, 0, 0])[2], a: Y([0, 0, f * L])[2] };
    });
    const suelo = Math.max(...patas.flatMap((p) => [proyecta(p.pts.at(-1))[1], proyecta(p.pata)[1]])) + 13 * W;
    const nuca = Q([0, -12, L + 6]), cab = suma(nuca, Y([0, -66 * F.cuello, mz(34, 22, sen) * F.cuello])), Rt = (p) => Y(giraY((c.gira || 0) * G)(giraX(-(c.cabecea || 0) * G)(p)));
    const cola0 = Q([0, -20, -L - 20]), men = (q.cola || 0) * 26, cl = F.cola * 34, cola = [cola0]; [[-28, 0.5], [6, 0.9], [34, 1]].forEach(([g, k], i) => cola.push(suma(cola[i], Y([Math.sin(men * k * G) * cl, -Math.cos(g * G) * cl * (F.cola > 1.3 ? 0.9 : 1), -Math.sin((g + 62) * G) * cl * 0.55]))));
    const dc = tubo(eje(cola[0], m3(cola[1], cola[2], 0.5), cola[3], 0.5), (t) => mz(11, F.cola > 1.3 ? 8 : 6, t) * W, C.pelo, { sombra: C.peloOsc });
    const lejos = (p) => p.z < -A * 0.3 || p.a < -48, radP = (f) => (f > 0 ? (t) => mz(22, 11.5, Math.min(1, t * 1.25)) * W : (t) => mz(30, 11, Math.min(1, t * 1.5)) * W);
    const linea = (p) => (p.pts.length === 3 ? eje(...p.pts) : [...eje(p.pts[0], p.pts[1], m3(p.pts[1], p.pts[2], 0.6)), ...eje(m3(p.pts[1], p.pts[2], 0.6), p.pts[2], p.pts[3]).slice(1)]);
    const zarpa = (p) => tubo([p.pts.at(-1), p.pata], () => 13 * W, C.claro, { sombra: C.sombraClara || '#DCC49E' });
    const pinta = (p, ap) => { const lej = p.z < -A * 0.3; const m = miembro(linea(p), radP(p.f), lej ? C.peloOsc : C.pelo, C.peloOsc, ap); return p.pata[2] > p.pts.at(-1)[2] ? m + zarpa(p) : zarpa(p) + m; };
    const tr = circ([pelvis, m3(pelvis, medio, 0.5), medio, m3(medio, pecho, 0.5), pecho], (t) => (t < 0.5 ? mz(37, 35, t * 2) : mz(35, 43, t * 2 - 1)) * W), cu = circ([suma(pecho, [0, -6, 0]), nuca, m3(nuca, cab, cab[2] < pecho[2] - 20 ? 0.3 : 0.6)], (t) => mz(36, 25, t) * W), cerca = patas.filter((p) => !lejos(p)).sort((x, y) => x.pts[0][2] - y.pts[0][2]);
    const formas = union(tr) + union(cu), raices = cerca.map((p) => union(circ(linea(p), radP(p.f)))).join('');
    let det = ''; if (F.rayas) det = [-0.6, -0.2, 0.2, 0.6].map((k) => { const v = [-50, 0, 50].map((az) => Q([Math.sin(az * G) * 35 * W, 2 - Math.cos(az * G) * 36 * W, k * L])).map((p) => proyecta(p).slice(0, 2).map(n).join(' ')); return P(`M ${v[0]} Q ${v[1]} ${v[2]}`, 'none', `${trazo(C.peloOsc, 7)}`); }).join('');
    const pz = Y([0, 0, 1])[2], pech = pz > 0.15 ? P(union(circ([suma(pecho, Y([0, 12, 22])), suma(nuca, Y([0, 10, 14]))], () => 20 * pz * W)), C.claro) : '';
    const co = m3(nuca, cab, 0.2), collar = C.collar ? banda(suma(co, unit(resta(cab, nuca)), -5), suma(co, unit(resta(cab, nuca)), 5), 31 * W, C.collar) : '';
    const cb = cabezaAnimal(F, C, cab, Rt, c), atrasC = cab[2] < pecho[2] - 20, colaAtras = cola[1][2] < pelvis[2];
    let s = (colaAtras ? dc : '') + (atrasC ? collar + cb : '') + patas.filter(lejos).sort((x, y) => x.pts[0][2] - y.pts[0][2]).map((p) => pinta(p, true)).join('')
      + P(formas, T, trazo(T, 10)) + P(raices, T, trazo(T, 10)) + P(formas, C.peloOsc) + P(union(clara(tr)) + union(clara(cu, 0.1, 0.9)), C.pelo) + det + pech + cerca.map((p) => pinta(p, false)).join('') + (atrasC ? '' : collar + cb) + (colaAtras ? '' : dc);
    if (huesos) s = `<g opacity=".38">${s}</g>` + [[pelvis, medio, pecho, nuca, cab], cola, ...patas.map((p) => [...p.pts, p.pata])].map((v, i) => P('M ' + v.map((p) => proyecta(p).slice(0, 2).map(n).join(' ')).join(' L '), 'none', trazo(i < 2 ? '#fff' : i % 2 ? '#38E1FF' : '#FF5CA8', 7))).join('');
    return `<g transform="scale(${F.escala}) translate(0 ${n(-suelo)})">${s}</g>`;
  }
  return { dibuja, ficha: F };
}
/** Trote: patas en diagonal; correr = más amplitud. */
export function trotar(fase, { guinada = 90, brio = 1 } = {}) {
  const w = fase * 2 * Math.PI, p = (d) => ({ balanceo: 22 * brio * Math.sin(w + d), dobla: 46 * brio * Math.max(0, Math.cos(w + d)) });
  return { guinada, patas: [p(0), p(Math.PI), p(Math.PI), p(0)], cola: Math.sin(w * 2) * 0.6, cabeza: { cabecea: 4 * Math.sin(w * 2) } };
}

function ave(datos) {
  const F = { craneo: 27, ojos: 0.8, hocico: 1, grosor: 1, escala: 1, patas: 1, ...datos }, C = datos.colores;
  /** pose: { guinada, vuelo 0..1, aleteo −1..1, picotea 0..1, cabeza } */
  function dibuja(q = {}) {
    const v = q.vuelo || 0, Y = giraY((q.guinada || 0) * G), I = giraX((mz(-6, 34, v) + (q.picotea || 0) * 48) * G), Q = (p) => Y(I(p)), c = q.cabeza || {};
    const cuerpo = circ([Q([0, 6, -34]), Q([0, 6, -8]), Q([0, -12, 14])], (t) => (t < 0.5 ? mz(20, 38, t * 2) : mz(38, 33, t * 2 - 1))), cab = Q([0, -48, 26]), Rt = (p) => Y(giraY((c.gira || 0) * G)(giraX(((c.cabecea || 0) + (q.picotea || 0) * 50) * G)(p)));
    const cola = [-1, 0, 1].map((k) => tubo([Q([k * 5, 8, -46]), Q([k * 16, 14, -104])], (t) => mz(9, 8, t), k ? C.ala : C.peloOsc, { tinta: 4 })).join('');
    const pies = [-1, 1].map((l) => { const a = Q([l * 13, 34, 2]), r = suma(a, Y([0, mz(20, 6, v), mz(-7, -20, v)])), p = suma(r, Y([0, mz(24, 4, v), mz(9, -24, v)])), ln = (u, w2, g, col) => { const [x, y] = proyecta(u), [m, o] = proyecta(w2); return P(`M ${n(x)} ${n(y)} L ${n(m)} ${n(o)}`, 'none', trazo(col, g)); }, ps = [[a, r], [r, p], ...[-12, 0, 12].map((k) => [p, suma(p, Y([k, 2, 17]))]), [p, suma(p, Y([0, 2, -11]))]]; return { y: proyecta(p)[1] + 5, s: ps.map((x) => ln(...x, 12, T)).join('') + ps.map((x) => ln(...x, 5.5, C.pico)).join('') }; });
    const ala = (l) => {
      const h = Q([l * 31, -14, 10]);
      if (v < 0.5) return { z: h[2], s: tubo([h, Q([l * 39, 4, -16]), Q([l * 30, 14, -58])], (t) => mz(20, 6, t * t), C.ala, { sombra: C.peloOsc }) + [0.35, 0.6].map((k) => { const [x, y] = proyecta(m3(h, Q([l * 36, 16, -56]), k)); return P(`M ${n(x - 6)} ${n(y + 2)} q 6 8 13 1`, 'none', trazo(C.peloOsc, 4)); }).join('') };
      const f = (q.aleteo || 0) * 52, g2 = f - Math.cos(Math.asin(Math.max(-1, Math.min(1, q.aleteo || 0)))) * 18, e = suma(h, Q([l * Math.cos(f * G) * 50, -Math.sin(f * G) * 50, -6])), p = suma(e, Q([l * Math.cos(g2 * G) * 58, -Math.sin(g2 * G) * 58, -20])), pl = [];
      for (let k = 0; k < 7; k += 1) { const t = k / 6, b = t < 0.5 ? m3(h, e, t * 2) : m3(e, p, t * 2 - 1); pl.push(tubo([b, suma(b, Q([l * (6 + 26 * t), 10 + 6 * (1 - t), -mz(46, 40, t)]))], () => mz(11, 8, t), k % 2 ? C.ala : C.peloOsc, { tinta: 4 })); }
      return { z: (h[2] + p[2]) / 2, s: pl.join('') + tubo(eje(h, e, p, 0.3), (t) => mz(15, 7, t), C.ala, { sombra: C.peloOsc }) };
    };
    const alas = [-1, 1].map(ala).sort((a, b) => a.z - b.z), fz = Y([0, 0, 1])[2], panza = P(union(circ([Q([0, 14, 6]), Q([0, -14, 22])], () => 27).map(([x, y, r]) => [x, y, r * Math.max(0.45, Math.abs(fz))])), fz > -0.1 ? C.claro : 'none');
    const cu = union(cuerpo) + union(circ([Q([0, -14, 16]), cab], (t) => mz(29, 24, t))), cb = cabezaAnimal(F, C, cab, Rt, c), atras = alas.filter((a) => a.z < -4 || (v > 0.5 && fz > 0.5)), del = alas.filter((a) => !atras.includes(a));
    const s = (fz > -0.3 ? cola : '') + atras.map((a) => a.s).join('') + pies.map((p) => p.s).join('') + (fz < -0.3 ? cb : '') + P(cu, T, trazo(T, 10)) + P(cu, C.peloOsc) + P(union(clara(cuerpo)), C.pelo) + panza + (fz < -0.3 ? cola : cb) + del.map((a) => a.s).join('');
    return `<g transform="scale(${F.escala}) translate(0 ${n(v > 0.5 ? 0 : -Math.max(pies[0].y, pies[1].y))})">${s}</g>`;
  }
  return { dibuja, ficha: F };
}
/** Vuelo: aleteo con el cuerpo subiendo al bajar las alas. */
export const volar = (fase, { guinada = 60 } = {}) => ({ guinada, vuelo: 1, aleteo: Math.sin(fase * 2 * Math.PI), sube: -Math.cos(fase * 2 * Math.PI) * 9 });
