// Árboles con ramas que crecen buscando la luz (colonización del espacio), corteza con grietas y ramitas de hojas pintadas.
// Cada árbol son 2 dibujos (madera y hojas) y se repite entero: una arboleda cuesta lo mismo en CPU que un solo árbol.
import * as THREE from 'three';
import { crearAzar, crearViento, materialVegetal, plantar, matricesDe, crearCosedora, texturaRecortada, texturaCalculada, ruido, celdas, color, recordar } from './comun.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ corteza */
const CORTEZA = {
  surcos: (u, v) => { const x = u * 13 + (ruido(u * 5, v * 6, 5, 6) - 0.5) * 2.2 + (ruido(u * 14, v * 22, 14, 22, 2) - 0.5) * 0.8; const a = celdas(x, v * 5 + 0.5 * ruido(u * 13, v * 3, 13, 3, 6), 13, 5, 1); const fibra = ruido(u * 70, v * 12, 70, 12, 3); const roto = ruido(u * 40, v * 40, 40, 40, 4); const h = suave(a.borde * 1.7 + (roto - 0.5) * 0.45) * (0.5 + 0.22 * a.id) + 0.2 * fibra + 0.1 * roto; const l = 0.16 + 0.27 * h + 0.04 * a.id; const musgo = suave((ruido(u * 5, v * 4, 5, 4, 8) - 0.6) * 4) * 0.3 * h; return { h, c: [l * (1.1 - musgo * 0.5), l * (0.96 + musgo * 0.12), l * (0.82 - musgo * 0.5)] }; },
  abedul: (u, v) => { const f = ruido(u * 40, v * 60, 40, 60, 2); let m = 0; for (let k = 0; k < 2; k += 1) { const y = v * (k ? 34 : 15); const i = Math.floor(y); const c = ruido(i * 7.3, k * 3, 99, 9, 4); const w = k ? 0.08 : 0.17; const dx = Math.abs(((u - c + 1.5) % 1) - 0.5); m = Math.max(m, suave((w - dx) * 16) * suave((0.24 - Math.abs(y - i - 0.5) - 0.25 * dx) * 9) * (ruido(i * 3.7, k, 99, 9, 6) > 0.3 ? 1 : 0)); } const l = 0.86 + 0.09 * f - 0.05 * ruido(u * 5, v * 5, 5, 5, 7); return { h: 0.75 - m * 0.55 + f * 0.08, c: [l * (1 - m * 0.84), l * 0.98 * (1 - m * 0.86), l * 0.93 * (1 - m * 0.87)] }; },
  placas: (u, v) => { const q = CORTEZA.surcos(u, v); return { h: q.h, c: [q.c[0] * 1.12, q.c[1] * 0.84, q.c[2] * 0.72] }; },
  lisa: (u, v) => { const y = v * 24; const i = Math.floor(y); const dx = Math.abs(((u - ruido(i * 5.1, 1, 99, 9, 4) + 1.5) % 1) - 0.5); const m = suave((0.05 + 0.2 * ruido(i * 2.3, 4, 99, 9, 2) - dx) * 14) * suave((0.2 - Math.abs(y - i - 0.5)) * 9); const f = 0.5 * ruido(u * 9, v * 14, 9, 14, 2) + 0.3 * ruido(u * 24, v * 60, 24, 60, 3) + 0.2 * ruido(u * 90, v * 150, 90, 150, 5); const l = 0.2 + 0.14 * f; return { h: 0.4 + 0.3 * m + 0.25 * f, c: [l * 1.18 + m * 0.09, l * 0.92 + m * 0.055, l * 0.86 + m * 0.045] }; },
  anillos: (u, v) => { const y = v * 9 + 0.25 * Math.sin(u * TAU * 2) + 0.2 * ruido(u * 8, v * 9, 8, 9); const k = y - Math.floor(y); const f = ruido(u * 70, v * 20, 70, 20, 3); const h = 0.25 + 0.6 * k * suave((1 - k) * 9) + 0.15 * f; const l = 0.2 + 0.38 * h; return { h, c: [l * 1.1, l * 0.94, l * 0.76] }; },
};
const corteza = (tipo) => recordar(`corteza_${tipo}`, () => texturaCalculada(256, 512, CORTEZA[tipo]));

/* ------------------------------------------------------------------ ramitas pintadas (una lámina de 2 × 2 dibujos distintos) */
const tono = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
/** Una hoja con luz, sombra y nervios; nace en (0,0) y crece hacia -y. */
function hojaPintada(g, forma, largo, ancho, [h, s, l], r) {
  const c = new Path2D(); const w = ancho / 2;
  if (forma === 'lobulada') { c.moveTo(0, 0); const n = 4; for (const q of [1, -1]) { if (q < 0) c.moveTo(0, 0); for (let i = 0; i < n; i += 1) { const a = (i + 0.15) / n; const b = (i + 1) / n; const e = w * Math.sin(Math.PI * (0.22 + 0.68 * (i + 0.6) / n)) * 1.12; c.bezierCurveTo(q * e, -largo * a, q * e * 1.12, -largo * (b + 0.02), q * w * (i < n - 1 ? 0.36 : 0), -largo * b); } c.lineTo(0, 0); } }
  else if (forma === 'petalos') { for (let i = 0; i < 5; i += 1) { const a = (i / 5) * TAU + r() * 0.2; const x = Math.cos(a); const y = Math.sin(a); const p = V(-y, x); c.moveTo(0, 0); c.bezierCurveTo(x * w * 0.4 + p.x * w * 0.62, y * w * 0.4 + p.y * w * 0.62, x * w * 1.1 + p.x * w * 0.45, y * w * 1.1 + p.y * w * 0.45, x * w * 0.93, y * w * 0.93); c.bezierCurveTo(x * w * 1.1 - p.x * w * 0.45, y * w * 1.1 - p.y * w * 0.45, x * w * 0.4 - p.x * w * 0.62, y * w * 0.4 - p.y * w * 0.62, 0, 0); } }
  else { c.moveTo(0, 0); c.bezierCurveTo(w * 1.25, -largo * 0.2, w * 1.05, -largo * 0.68, 0, -largo); c.bezierCurveTo(-w * 1.05, -largo * 0.68, -w * 1.25, -largo * 0.2, 0, 0); }
  if (forma === 'petalos') { const d = g.createRadialGradient(0, 0, 0, 0, 0, w); d.addColorStop(0, tono(h - 6, s + 22, l - 24)); d.addColorStop(0.32, tono(h, s, l - 5)); d.addColorStop(1, tono(h, s, l + 5)); g.fillStyle = d; g.fill(c); g.fillStyle = tono(46, 85, 62); for (let i = 0; i < 9; i += 1) { const a = i * 2.4; const q = w * (0.12 + 0.2 * r()); g.beginPath(); g.arc(Math.cos(a) * q, Math.sin(a) * q, w * 0.045, 0, TAU); g.fill(); } return; }
  const d = g.createLinearGradient(-w, 0, w, 0); d.addColorStop(0, tono(h, s, l + 7)); d.addColorStop(0.49, tono(h, s, l + 1)); d.addColorStop(0.51, tono(h + 3, s, l - 7)); d.addColorStop(1, tono(h + 3, s, l - 2)); g.fillStyle = d; g.fill(c);
  g.save(); g.clip(c); g.strokeStyle = tono(h - 6, s - 6, l + 12); g.lineWidth = Math.max(1, ancho * 0.045); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -largo); g.stroke(); g.lineWidth = Math.max(0.6, ancho * 0.022); g.globalAlpha = 0.4; for (let i = 1; i < 7; i += 1) for (const q of [1, -1]) { const y = -largo * (i / 7.5); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(q * w * 0.55, y - largo * 0.05, q * w * 1.1, y - largo * 0.17); g.stroke(); } g.restore();
}
function laminaDe(clave, { forma, hojas, largo, ancho, tonos, fondo, tallo = '#5b4630', abre = 1.05 }) {
  return recordar(`lamina_${clave}`, () => texturaRecortada(1024, 1024, (g) => {
    for (let q = 0; q < 4; q += 1) {
      const r = crearAzar(31 + q * 7); g.save(); g.beginPath(); g.rect((q % 2) * 512, Math.floor(q / 2) * 512, 512, 512); g.clip(); g.translate((q % 2) * 512 + 256, Math.floor(q / 2) * 512 + 506); g.lineCap = 'round';
      const tope = 494 - largo * 0.86; const curva = r.entre(-34, 34); const eje = (t) => [curva * t * t, -tope * t];
      const una = (x, y, a, k, capa) => { const t = tonos[Math.floor(r() * tonos.length)]; g.save(); g.translate(x, y); g.rotate(a); hojaPintada(g, forma, largo * k, ancho * k, [t[0] + r.entre(-5, 5), t[1], t[2] + r.entre(-4, 4) - (1 - capa) * 9], r); g.restore(); };
      const linea = (pts, w) => { g.strokeStyle = tallo; g.lineWidth = w; g.beginPath(); pts.forEach((p) => g.lineTo(...p)); g.stroke(); };
      if (forma === 'petalos') { // ramillete: flores amontonadas en redondo, las de atrás más oscuras
        const m = ancho * 0.52; linea([[0, 0], [curva * 0.4, -200], [curva, -330]], 7);
        for (let i = 0; i < hojas; i += 1) { const a = i * 2.4 + q; const d = Math.sqrt((i + 0.4) / hojas); una(Math.cos(a) * d * (250 - m), -262 + Math.sin(a) * d * (246 - m), r() * TAU, r.entre(0.72, 1), i < hojas * 0.45 ? 0 : 1); }
      } else if (forma === 'aguja') {
        const brazos = [[0, 0, 0, 1]]; for (let i = 0; i < 6; i += 1) { const t = 0.12 + i * 0.12; brazos.push([...eje(t), (i % 2 ? 1 : -1) * r.entre(0.6, 0.85), 0.52 * (1 - t * 0.55)]); }
        for (const [x0, y0, a0, k0] of brazos) { const L = tope * k0; const p = (t) => [x0 + Math.sin(a0) * L * t, y0 - Math.cos(a0) * L * t]; linea([p(0), p(1)], 4 + 4 * k0); const n = Math.round(hojas * k0); for (let i = 0; i < n; i += 1) { const t = (i + r()) / n; const [x, y] = p(t); const c = tonos[Math.floor(r() * tonos.length)]; const a = a0 + (r() < 0.5 ? -1 : 1) * r.entre(0.3, 1.05) * (1 - t * 0.55); const k = largo * r.entre(0.7, 1.1) * (1 - 0.35 * t) * (0.6 + 0.4 * k0); g.strokeStyle = tono(c[0] + r.entre(-6, 6), c[1], c[2] + r.entre(-8, 9)); g.lineWidth = r.entre(2.6, 4.4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a) * k * 0.55, y - Math.cos(a) * k * 0.45, x + Math.sin(a) * k, y - Math.cos(a) * k); g.stroke(); } }
      } else {
        const puntos = []; const largas = ancho / largo < 0.3; for (let i = 0; i < hojas; i += 1) { const t = 0.08 + 0.9 * (i + r() * 0.6) / hojas; puntos.push([...eje(t), (i % 2 ? 1 : -1) * abre * r.entre(0.55, 1.15) * (1 - t * 0.5), 1 - 0.2 * t]); } const lados = [];
        if (!largas) for (let i = 0; i < 5; i += 1) { const t = 0.1 + i * 0.17; const [x, y] = eje(t); const l = i % 2 ? 1 : -1; const a = l * r.entre(0.7, 0.95); const L = (190 - largo * 0.45) * (1.1 - t * 0.5) * 1.15; const p = (k) => [x + Math.sin(a) * L * k, y - Math.cos(a) * L * k]; lados.push([p(0), p(1)]); for (let k = 0; k < 4; k += 1) puntos.push([...p(0.35 + k * 0.21), a + (k % 2 ? 1 : -1) * r.entre(0.35, 0.95), 0.88]); puntos.push([...p(1), a * 0.8, 0.85]); }
        const orden = puntos.map((p) => [r(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); orden.forEach((p, i) => { if (i === Math.floor(orden.length * 0.5)) { linea(Array.from({ length: 13 }, (_, k) => eje(k / 12)), 7); lados.forEach((l) => linea(l, 4)); } una(p[0], p[1], p[2], p[3] * r.entre(0.8, 1.04), i / orden.length); }); una(...eje(1), r.entre(-0.2, 0.2), 0.86, 1);
      }
      g.restore();
    }
  }, fondo));
}

/* ------------------------------------------------------------------ especies */
const VERDES = { roble: [[96, 42, 34], [88, 46, 39], [104, 38, 29]], claro: [[82, 52, 46], [76, 56, 52], [92, 46, 41]], pino: [[142, 34, 25], [130, 34, 30], [152, 30, 22]], sauce: [[78, 46, 44], [72, 50, 49], [88, 42, 38]], arbusto: [[108, 40, 31], [98, 44, 36], [118, 36, 27]] };
const OTOÑO = [[28, 82, 48], [14, 76, 42], [42, 88, 52], [6, 70, 36]];
export const ESPECIES = {
  roble: { alto: 7, tronco: 0.3, radio: 0.26, corteza: 'surcos', repite: [2, 1.5], puntos: 620, copa: (p) => [2.9, 2.35, 2.9, 4.7, 0.72 + 0.28 * p], hoja: { forma: 'lobulada', hojas: 8, largo: 118, ancho: 78, tonos: VERDES.roble, fondo: '#46661f' }, tam: 0.74, laminas: 2900, raices: 1, cae: 0.12 },
  abedul: { alto: 8, tronco: 0.24, radio: 0.13, corteza: 'abedul', repite: [1, 1.2], puntos: 460, copa: (p) => [1.5, 3.1, 1.5, 5.1, 0.3 + 0.7 * p], hoja: { forma: 'hoja', hojas: 9, largo: 78, ancho: 58, tonos: VERDES.claro, fondo: '#6f9130' }, tam: 0.6, laminas: 2500, raices: 0.35, cae: 0.42 },
  cerezo: { alto: 5.2, tronco: 0.24, radio: 0.19, corteza: 'lisa', repite: [1.4, 1.4], puntos: 560, copa: (p) => [2.7, 1.55, 2.7, 3.65, 0.7 + 0.3 * p], hoja: { forma: 'petalos', hojas: 44, largo: 100, ancho: 104, tonos: [[341, 72, 79], [338, 66, 85], [345, 68, 74]], fondo: '#e9aebf', tallo: '#5a3a35', abre: 1.2 }, tam: 0.52, laminas: 2700, raices: 0.6, cae: 0.05, paso: ['#ffc4d4', 0.45] },
  sauce: { alto: 6.4, tronco: 0.3, radio: 0.25, corteza: 'surcos', repite: [2, 1.4], puntos: 430, copa: (p) => [2.5, 1.45, 2.5, 4.9, 0.4 + 0.6 * p], hoja: { forma: 'hoja', hojas: 19, largo: 128, ancho: 25, tonos: VERDES.sauce, fondo: '#76902f', abre: 0.55 }, tam: 0.62, laminas: 1500, colgantes: 460, raices: 0.9, cae: 1 },
  pino: { alto: 8.5, radio: 0.2, corteza: 'placas', repite: [1.4, 2], conico: true, hoja: { forma: 'aguja', hojas: 210, largo: 120, tonos: VERDES.pino, fondo: '#22402c', tallo: '#4a3423' }, tam: 0.62, raices: 0.5 },
  palmera: { alto: 6.8, radio: 0.17, corteza: 'anillos', repite: [1, 6], palma: true, raices: 0.35 },
  arbusto: { alto: 1.25, tronco: 0.02, radio: 0.035, corteza: 'surcos', repite: [1, 1], puntos: 260, copa: (p) => [0.82, 0.58, 0.82, 0.64, 0.6 + 0.4 * p], hoja: { forma: 'hoja', hojas: 9, largo: 84, ancho: 50, tonos: VERDES.arbusto, fondo: '#45662a' }, tam: 0.32, laminas: 1100, raices: 0, cae: 0, matas: 7 },
};

/** Ramas que crecen hacia puntos de luz repartidos por la copa. Devuelve nudos { p, padre, r, hijos }. */
function crecer(E, r) {
  const [rx, ry, rz, cy] = E.copa(0); const luz = [];
  while (luz.length < E.puntos) { const a = r() * TAU; const u = r() * 2 - 1; const s = Math.sqrt(1 - u * u); const k = E.copa(Math.cbrt(r()))[4]; const bulto = 1 + 0.2 * Math.sin(a * 3 + u * 4) + 0.1 * Math.sin(a * 5 - u * 7); luz.push(V(Math.cos(a) * s * rx * k * bulto, cy + u * ry * k * (u < 0 ? 0.78 : 1), Math.sin(a) * s * rz * k * bulto)); }
  const D = Math.max(rx, ry) * 0.075; const toca = D * 1.7; const ve = D * 9; const nudos = []; const poner = (p, padre) => { nudos.push({ p, padre, hijos: 0 }); if (padre >= 0) nudos[padre].hijos += 1; return nudos.length - 1; };
  const troncos = E.matas || 1; const base = cy - ry * 0.62;
  for (let k = 0; k < troncos; k += 1) { const a = (k / troncos) * TAU + r(); const abre = E.matas ? 0.1 : 0; let q = poner(V(Math.cos(a) * abre, 0, Math.sin(a) * abre), -1); const n = Math.ceil(base / D); const fx = r() * TAU; for (let i = 1; i <= n; i += 1) { const t = i / n; const v = E.matas ? 0.16 * t : 0.17 * Math.sin(t * 3.4 + fx) * t; q = poner(V(Math.cos(a) * (abre + v), t * base, Math.sin(a) * (abre + v)), q); } }
  const cerca = luz.map(() => ({ d: Infinity, i: -1 })); let visto = 0;
  for (let vuelta = 0; vuelta < 90; vuelta += 1) {
    for (; visto < nudos.length; visto += 1) for (let i = 0; i < luz.length; i += 1) if (luz[i]) { const d = nudos[visto].p.distanceTo(luz[i]); if (d < cerca[i].d) cerca[i] = { d, i: visto }; }
    const tira = new Map(); for (let i = 0; i < luz.length; i += 1) { if (!luz[i]) continue; if (cerca[i].d < toca) { luz[i] = null; continue; } if (cerca[i].d < ve || vuelta < 4) { const q = tira.get(cerca[i].i) || V(); q.add(luz[i].clone().sub(nudos[cerca[i].i].p).normalize()); tira.set(cerca[i].i, q); } }
    if (!tira.size) break; let nuevos = 0;
    for (const [i, q] of tira) { if (nudos[i].hijos > 2) continue; const antes = nudos[i].padre >= 0 ? nudos[i].p.clone().sub(nudos[nudos[i].padre].p).normalize() : V(0, 1, 0); q.normalize().addScaledVector(antes, 0.55).add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.35)).normalize(); const p = nudos[i].p.clone().addScaledVector(q, D); if (p.y < 0.1) continue; poner(p, i); nuevos += 1; }
    if (!nuevos) break;
  }
  return nudos;
}
/** Grosor de Da Vinci: la sección de una rama es la suma de las que salen de ella. */
function engrosar(nudos, radio) {
  const e = 2.1; const s = nudos.map(() => 0); for (let i = nudos.length - 1; i >= 0; i -= 1) { if (!s[i]) s[i] = 1; if (nudos[i].padre >= 0) s[nudos[i].padre] += s[i]; }
  const mayor = Math.max(...s); nudos.forEach((q, i) => { q.r = Math.max(0.006, radio * (s[i] / mayor) ** (1 / e)); q.peso = s[i]; });
  // El tronco se afina al subir y nada adelgaza de golpe en una horquilla.
  const cima = Math.max(...nudos.filter((q, i) => s[i] === mayor).map((q) => q.p.y)); nudos.forEach((q, i) => { if (s[i] === mayor) q.r *= 1.18 - 0.3 * (q.p.y / (cima || 1)); }); for (let k = 0; k < 3; k += 1) nudos.forEach((q) => { if (q.padre >= 0) q.r = Math.max(q.r, nudos[q.padre].hijos === 1 ? 0 : 0.0, q.r * 0.6 + nudos[q.padre].r * 0.3); });
}
/** Cose una rama (lista de puntos y radios) como tubo con corteza continua. */
function tuboMadera(K, pts, radios, { lados, repite, vientos, raices = 0, tinte }) {
  const b = K.n; const i0 = K.indices; const T = pts.map((p, i) => (pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)])).normalize()); let N = Math.abs(T[0].y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); let largo = 0;
  pts.forEach((p, i) => {
    N.addScaledVector(T[i], -N.dot(T[i])).normalize(); const B = T[i].clone().cross(N); if (i) largo += p.distanceTo(pts[i - 1]);
    for (let j = 0; j <= lados; j += 1) { const a = (j / lados) * TAU; const n = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); const pie = raices * Math.exp(-p.y / (radios[0] * 1.5)); const g = radios[i] * (1 + pie * (0.35 + 0.75 * Math.max(0, Math.cos(a * 5 + 1.2 * Math.sin(a * 2))) ** 2)); K.v(p.clone().addScaledVector(n, g), n, (j / lados) * repite[0], (largo / (radios[0] * 9 + 0.35)) * repite[1], tinte(p, i), vientos(i)); }
  });
  K.rejilla(b, lados, pts.length - 1); if (raices) K.alisar(b, i0);
}

function hacerFrondoso(E, r) {
  const nudos = crecer(E, r); engrosar(nudos, E.radio); const madera = crearCosedora(); const hojas = crearCosedora(); const [rx, ry, rz, cy] = E.copa(0);
  const lejos = nudos.map(() => 0); const rama = nudos.map(() => 0); nudos.forEach((q, i) => { if (q.padre < 0) return; const fina = suave((0.075 * E.alto / 7 - q.r) / (0.075 * E.alto / 7)); lejos[i] = lejos[q.padre] + q.p.distanceTo(nudos[q.padre].p) * fina; rama[i] = nudos[q.padre].hijos > 1 && fina > 0.2 && rama[q.padre] === 0 ? r() : rama[q.padre]; });
  const cede = (i) => [rama[i], lejos[i] * 0.55, 0];
  // Cadenas: cada nudo sigue por su hijo más grueso; los demás empiezan rama nueva.
  const hijos = nudos.map(() => []); nudos.forEach((q, i) => { if (q.padre >= 0) hijos[q.padre].push(i); }); hijos.forEach((h) => h.sort((a, b) => nudos[b].r - nudos[a].r));
  const claro = color('#ffffff');
  nudos.forEach((q, i) => {
    if (q.padre >= 0 && hijos[q.padre][0] === i) return; const ids = q.padre >= 0 ? [q.padre] : []; for (let k = i; k !== undefined; k = hijos[k][0]) ids.push(k); if (ids.length < 2) return;
    const radios = ids.map((k, n) => (n === 0 && q.padre >= 0 ? Math.min(nudos[ids[1]].r * 1.25, nudos[k].r) : nudos[k].r)); radios[radios.length - 1] *= 0.4;
    const gordo = radios[0] > E.radio * 0.6; tuboMadera(madera, ids.map((k) => nudos[k].p), radios, { lados: gordo ? 18 : radios[0] > 0.03 ? 8 : 5, repite: gordo ? E.repite : [1, 1], raices: q.padre < 0 ? E.raices : 0, vientos: (n) => cede(ids[n]), tinte: (p) => claro.clone().multiplyScalar(0.62 + 0.38 * lim(1.25 - Math.hypot(p.x / rx, (p.y - cy) / ry, p.z / rz) < 0.25 ? 1 : 0.55 + 0.45 * lim((cy - ry * 0.4 - p.y) / ry))) });
  });
  /** Una ramita pintada: dos planos doblados. La luz la recibe como parte de la copa. */
  const ramita = (p, dir, ancho, largo, w, giro, sombra, frenteK = 1) => {
    const lado = dir.clone().cross(V(Math.sin(giro), 0.35, Math.cos(giro))).normalize(); const nor = lado.clone().cross(dir).normalize(); const q = Math.floor(r() * 4); const u0 = (q % 2) * 0.5; const v0 = Math.floor(q / 2) * 0.5; const b = hojas.n;
    const vol = V(p.x / rx, (p.y - cy) / ry * 0.9 + 0.25, p.z / rz); const luz = sombra * r.entre(0.86, 1.12); const t = r.entre(-0.05, 0.05);
    for (let j = 0; j <= 2; j += 1) for (let i = 0; i <= 2; i += 1) { const x = i - 1; const v = j / 2; const pt = p.clone().addScaledVector(dir, largo * v).addScaledVector(lado, x * ancho / 2).addScaledVector(nor, -(Math.abs(x) * 0.13 + v * v * 0.16) * largo * frenteK); const n = vol.clone().normalize().multiplyScalar(1.5).addScaledVector(nor.y < 0 ? nor.clone().negate() : nor, 0.75).addScaledVector(lado, x * 0.35).normalize(); hojas.v(pt, n, u0 + 0.004 + (i / 2) * 0.492, v0 + 0.004 + v * 0.492, { r: luz * (1 + t), g: luz, b: luz * (1 - t) }, [w[0], w[1] + 0.12 * v, 0.35 + 0.65 * v]); }
    hojas.rejilla(b, 2, 2);
  };
  const puntas = nudos.map((q, i) => i).filter((i) => nudos[i].peso <= (E.colgantes ? 16 : 30) && nudos[i].p.y > cy - ry * 1.02 && nudos[i].padre >= 0);
  const hondo = (p) => lim(Math.hypot(p.x / rx, (p.y - cy) / ry, p.z / rz)); const sombra = (p) => 0.4 + 0.6 * suave((hondo(p) - 0.35) / 0.6) * (0.78 + 0.22 * suave((p.y - cy + ry) / (ry * 1.4)));
  for (let k = 0; k < E.laminas; k += 1) { const i = puntas[Math.floor(r() * puntas.length)]; const q = nudos[i]; const p = q.p.clone().lerp(nudos[q.padre].p, r()); const fuera = V(p.x, (p.y - cy) * 0.8, p.z).normalize(); const d = q.p.clone().sub(nudos[q.padre].p).normalize().multiplyScalar(0.7).add(fuera.multiplyScalar(0.8)).add(V(r() - 0.5, r() - 0.5 - E.cae, r() - 0.5).multiplyScalar(1.25)).normalize(); const s = E.tam * r.entre(0.72, 1.15); ramita(p, d, s, s, [rama[i], lejos[i] * 0.55, 0], r() * TAU, sombra(p.clone().addScaledVector(d, s * 0.5))); }
  // Sauce: cortinas de ramas que cuelgan, hechas de tramos seguidos.
  for (let k = 0; k < (E.colgantes || 0); k += 1) {
    const i = puntas[Math.floor(r() * puntas.length)]; const q = nudos[i]; const p = q.p.clone(); let d = V(p.x * 0.6 + r() - 0.5, 0.5, p.z * 0.6 + r() - 0.5).normalize(); const giro = Math.atan2(p.x, p.z) + r.entre(-0.7, 0.7); const total = r.entre(1.3, 3.2) * lim(hondo(p) * 1.25, 0.4, 1); let hecho = 0; const s = E.tam;
    while (hecho < total && p.y > 0.45) { d = d.lerp(V(p.x * 0.04, -1, p.z * 0.04), 0.52).normalize(); ramita(p.clone().addScaledVector(d, -0.06), d, s * 0.62, s, [rama[i], lejos[i] * 0.5 + hecho * 0.55, 0], giro, 0.55 + 0.5 * hondo(p), 0.25); p.addScaledVector(d, s * 0.8); hecho += s * 0.8; }
  }
  return { madera: madera.cerrar(), hojas: hojas.cerrar() };
}

/** Pino: tronco recto y pisos de ramas que se acortan hacia la punta y se curvan con su peso. */
function hacerPino(E, r) {
  const madera = crearCosedora(); const hojas = crearCosedora(); const H = E.alto; const blanco = color('#ffffff'); const eje = (t) => V(0.05 * Math.sin(t * 4), t * H, 0.05 * Math.cos(t * 3) - 0.05);
  const pts = Array.from({ length: 22 }, (_, i) => eje(i / 21)); tuboMadera(madera, pts, pts.map((_, i) => E.radio * (1 - i / 21) ** 0.85 + 0.008), { lados: 16, repite: [E.repite[0], 1.2], raices: E.raices, vientos: () => [0, 0, 0], tinte: (p) => blanco.clone().multiplyScalar(0.42 + 0.5 * suave((H * 0.17 - p.y) / (H * 0.08))) });
  const lamina = (p, d, s, w, luz, plano) => { const lado = d.clone().cross(V(0, 1, 0)).normalize().applyAxisAngle(d, plano); const nor = lado.clone().cross(d).normalize(); if (nor.y < 0) nor.negate(); const q = Math.floor(r() * 4); const u0 = (q % 2) * 0.5; const v0 = Math.floor(q / 2) * 0.5; const b = hojas.n; for (let j = 0; j <= 2; j += 1) for (let i = 0; i <= 2; i += 1) { const x = i - 1; const v = j / 2; const pt = p.clone().addScaledVector(d, s * v).addScaledVector(lado, x * s * 0.42).addScaledVector(nor, -Math.abs(x) * s * 0.12 - v * v * s * 0.08); const n = V(p.x, 0.55 * Math.hypot(p.x, p.z) + 0.15, p.z).normalize().add(nor).normalize(); const l = luz * (0.82 + 0.3 * v); hojas.v(pt, n, u0 + 0.004 + i * 0.246, v0 + 0.004 + v * 0.492, { r: l, g: l, b: l }, [w[0], w[1] + 0.1 * v, 0.25 * v]); } hojas.rejilla(b, 2, 2); };
  const pisos = 40;
  for (let k = 0; k < pisos; k += 1) {
    const t = 0.13 + 0.84 * (k / (pisos - 1)) ** 0.93; const n = Math.round(8 - 3 * t); const largo = 2.15 * (1 - t) ** 0.82 + 0.16;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * TAU + k * 2.4 + r.entre(-0.25, 0.25); const L = largo * r.entre(0.78, 1.12); const o = eje(t + r.entre(-0.012, 0.012)); const fase = r(); const sube = 0.55 * t - 0.08; const pt = (u) => o.clone().add(V(Math.cos(a) * L * u, L * (sube * u - 0.62 * (1 - t * 0.7) * u * u + 0.3 * u * u * u), Math.sin(a) * L * u)); const ms = Array.from({ length: 6 }, (_, j) => pt(j / 5));
      tuboMadera(madera, ms, ms.map((_, j) => (0.012 + 0.024 * (1 - t)) * (1 - j / 5.5)), { lados: 5, repite: [1, 1], vientos: (j) => [fase, (j / 5) * L * 0.4, 0], tinte: () => blanco.clone().multiplyScalar(0.45) });
      const m = Math.max(2, Math.round(L / 0.16)); for (let j = 0; j < m; j += 1) { const u = 0.16 + 0.82 * (j / (m - 1 || 1)); const p = pt(u); const d = pt(Math.min(1, u + 0.08)).sub(pt(u - 0.08)).normalize(); const luz = 0.42 + 0.68 * u; const s = E.tam * (0.5 + 0.62 * (1 - t)) * r.entre(0.8, 1.1) * (1 - 0.3 * u); for (const l of [-1, 1]) lamina(p, d.clone().applyAxisAngle(V(0, 1, 0), l * r.entre(0.45, 0.95)).add(V(0, r.entre(-0.18, 0.02), 0)).normalize(), s, [fase, u * L * 0.4], luz, l * r.entre(-0.1, 0.95)); if (j === m - 1) lamina(p, d, s, [fase, L * 0.4], luz, 0); }
    }
  }
  for (const [h, s, n, ab] of [[0.93, 0.42, 7, 0.75], [0.962, 0.34, 6, 0.5], [0.985, 0.36, 5, 0.16]]) for (let i = 0; i < n; i += 1) { const a = i * TAU / n + h * 40; lamina(eje(h), V(Math.cos(a) * ab, 1, Math.sin(a) * ab).normalize(), s, [0, 0], 1, 0); }
  return { madera: madera.cerrar(), hojas: hojas.cerrar() };
}

/** Palmera: tronco curvo con anillos y hojas con decenas de folíolos de verdad (aquí el borde se ve de cerca). */
function hacerPalmera(E, r) {
  const madera = crearCosedora(); const hojas = crearCosedora(); const H = E.alto; const eje = (t) => V(1.15 * t * t, H * t, 0.2 * Math.sin(t * 3)); const pts = Array.from({ length: 30 }, (_, i) => eje(i / 29)); const blanco = color('#ffffff');
  tuboMadera(madera, pts, pts.map((_, i) => E.radio * (1 - 0.42 * (i / 29)) * (i > 26 ? 1.25 : 1)), { lados: 18, repite: E.repite, raices: E.raices, vientos: () => [0, 0, 0], tinte: () => blanco }); const cima = eje(1);
  for (let k = 0; k < 9; k += 1) { const a = k * 2.4; const g = new THREE.SphereGeometry(0.115, 14, 10); const c = color('#6b8a2f').lerp(color('#7a4d22'), r()); const o = cima.clone().add(V(Math.cos(a) * 0.2, -0.17 - 0.09 * r(), Math.sin(a) * 0.2)); const b = hojas.n; for (let i = 0; i < g.attributes.position.count; i += 1) { const n = V().fromBufferAttribute(g.attributes.normal, i); hojas.v(V().fromBufferAttribute(g.attributes.position, i).multiply(V(1, 1.2, 1)).add(o), n, 0.5, 0.5, c); } for (let i = 0; i < g.index.count; i += 3) hojas.tri(b + g.index.getX(i), b + g.index.getX(i + 1), b + g.index.getX(i + 2)); }
  const N = 26;
  for (let k = 0; k < N; k += 1) {
    const t = k / N; const a = k * 2.39996; const alza = 1.25 - 1.75 * t; const L = r.entre(2.3, 2.9) * (0.75 + 0.45 * Math.sin(Math.PI * Math.min(1, t + 0.25))); const fase = r(); const seca = suave((t - 0.86) * 9); const dir = V(Math.cos(a), 0, Math.sin(a)); const lado0 = V(-Math.sin(a), 0, Math.cos(a)); const cae = 0.85 + 0.35 * t;
    const raquis = []; let p = cima.clone(); let ang = alza; const pasos = 34; for (let i = 0; i <= pasos; i += 1) { raquis.push({ p: p.clone(), d: dir.clone().multiplyScalar(Math.cos(ang)).add(V(0, Math.sin(ang), 0)) }); p = p.clone().addScaledVector(raquis[i].d, L / pasos); ang -= (cae * 1.75 / pasos) * (0.5 + i / pasos); }
    const verde = color('#4f7d2a').lerp(color('#7fa53c'), 0.6 * (1 - t) + 0.2 * r()).lerp(color('#a98a4e'), seca); const oliva = verde.clone().lerp(color('#c4c46a'), 0.45);
    tuboMadera(hojas, raquis.map((q) => q.p), raquis.map((_, i) => 0.024 * (1 - i / 37)), { lados: 5, repite: [0, 0], vientos: (i) => [fase, (i / pasos) ** 1.5 * L * 0.5, 0], tinte: () => oliva });
    for (let i = 3; i <= pasos; i += 1) for (const s of [-1, 1]) for (const medio of [0, 0.5]) {
      if (r() < 0.04) continue; const u = Math.min(1, (i + medio) / pasos); const q = raquis[i]; const ll = 0.62 * Math.sin(Math.PI * (0.12 + 0.86 * u)) ** 0.7 * r.entre(0.88, 1.06) + 0.05; const arriba = lado0.clone().cross(q.d).normalize(); if (arriba.y < 0) arriba.negate(); const o = q.p.clone().addScaledVector(q.d, medio * L / pasos); const d0 = lado0.clone().multiplyScalar(s).addScaledVector(q.d, 0.55 + 0.9 * u).addScaledVector(arriba, 0.28).normalize(); const b = hojas.n; const w = [fase, u ** 1.5 * L * 0.5, 0]; const ancho = 0.021; const c = verde.clone().multiplyScalar(r.entre(0.82, 1.16));
      for (let j = 0; j <= 4; j += 1) { const v = j / 4; const pt = o.clone().addScaledVector(d0, ll * v); pt.y -= ll * (0.2 + 0.5 * seca) * v * v; const an = q.d.clone().multiplyScalar(ancho * (j === 0 ? 0.5 : 1 - v ** 2.2)); const nn = arriba.clone().addScaledVector(d0, 0.2).normalize(); const cc = c.clone().lerp(oliva, 0.35 * v).multiplyScalar(0.72 + 0.34 * v); const ww = [w[0], w[1] + 0.12 * v, 0.6 * v]; hojas.v(pt.clone().add(an), nn, 0.5, 0.5, cc, ww); hojas.v(pt.clone().sub(an).addScaledVector(arriba, -0.006), nn, 0.5, 0.5, cc.clone().multiplyScalar(0.86), ww); }
      for (let j = 0; j < 4; j += 1) hojas.tri(b + j * 2, b + j * 2 + 1, b + j * 2 + 2, b + j * 2 + 2, b + j * 2 + 1, b + j * 2 + 3);
    }
  }
  return { madera: madera.cerrar(), hojas: hojas.cerrar() };
}

/**
 * Árbol o arboleda. Sin `sitios`, uno solo en el origen; con `sitios: [{ x, z, giro, escala }]`, todos en los mismos 2 dibujos.
 * especie: roble · abedul · cerezo · sauce · pino · palmera · arbusto. estacion: 'verano' | 'otono' | 'invierno' (sin hojas).
 * Devuelve { grupo, poner(t, fuerza) }: fuerza 0 = quieto, 1 = brisa, 2.5 = vendaval.
 */
export function crearArbol(especie = 'roble', { semilla = 1, alto = null, estacion = 'verano', sitios = null, viento = null, sombra = true } = {}) {
  const E = ESPECIES[especie]; if (!E) throw new Error(`No existe el árbol «${especie}». Hay: ${Object.keys(ESPECIES).join(', ')}`);
  const { madera, hojas } = recordar(`arbol_${especie}_${semilla}`, () => { const r = crearAzar(semilla * 97 + especie.length); return E.palma ? hacerPalmera(E, r) : E.conico ? hacerPino(E, r) : hacerFrondoso(E, r); });
  const aire = viento || crearViento(); const grupo = new THREE.Group(); grupo.name = `arbol_${especie}`; const cede = (E.palma ? 0.0045 : 0.0016) * (E.matas ? 12 : 1);
  const c = corteza(E.corteza); const mats = matricesDe(sitios || [{}]); const juntos = sitios ? mats : null;
  const tronco = plantar(madera, materialVegetal({ mapa: c.mapa, relieve: c.relieve, relieveK: 5, paso: 0, cede, viento: aire, rugoso: 0.92, brillo: 0.25, dosCaras: false }), juntos); tronco.name = 'madera'; grupo.add(tronco);
  if (estacion !== 'invierno' || E.conico || E.palma) {
    const cae = estacion === 'otono' && !E.conico && !E.palma; const h = E.hoja && { ...E.hoja, ...(cae ? { forma: E.hoja.forma === 'petalos' ? 'hoja' : E.hoja.forma, tonos: OTOÑO, fondo: '#b0601f', ...(E.hoja.forma === 'petalos' ? { ancho: 70, largo: 120 } : {}) } : {}) };
    const mapa = h ? laminaDe(`${especie}_${cae}`, h) : null;
    const m = plantar(hojas, materialVegetal({ mapa, corte: mapa ? 0.42 : 0, tintePaso: cae ? '#ffc36a' : E.paso?.[0] || '#d6ee78', paso: E.paso?.[1] ?? 0.5, cede, viento: aire, rugoso: 0.62, brillo: 0.18 }), juntos); m.name = 'hojas'; grupo.add(m);
  }
  grupo.traverse((o) => { o.castShadow = sombra; }); if (alto) grupo.scale.setScalar(alto / E.alto);
  return { grupo, viento: aire, alto: alto || E.alto, poner: aire.poner };
}
