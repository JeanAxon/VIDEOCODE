// Cómo cae una tela: patrón plano → malla cosida → caída con peso, retraso, apoyo y grosor. Solo cuentas: no dibuja ni pinta.
// El cálculo arranca siempre en el inicio del plano y avanza a pasos fijos: el mismo segundo da siempre la misma forma,
// se dibuje en el orden que se dibuje. En el modo directo, piezas.js repasa el plano y va dejando aquí dónde estaban las manos.
import * as T from 'three';

export const RELOJ = (globalThis.RELOJ_TELA ??= { plano: 0, repaso: null, hay: false }); // repaso: número de muestra que se está anotando, o null
export const HZ = 15; const PASOS = 4, DT = 1 / (HZ * PASOS), G = 9.8;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/**
 * Pasado de una tela en el plano actual. mover(u, est, { nace, avanza }) → estado en el segundo u.
 * est: Float64Array con todo lo que la mueve (manos, piernas…); nace(est): estado en reposo; avanza(estado, est): un paso, sobre el mismo estado.
 */
export function pasadoDe({ nace, avanza, copia }) {
  let plano = null, muestras = [], hitos = [];
  return (u, est) => {
    if (plano !== RELOJ.plano) { plano = RELOJ.plano; muestras = []; hitos = []; }
    RELOJ.hay = true;
    if (RELOJ.repaso !== null) { muestras[RELOJ.repaso] = est; return null; }
    const K = Math.max(0, Math.floor(u * HZ + 1e-6)), x = (a, b, k) => { const r = new Float64Array(a.length); for (let i = 0; i < r.length; i++) r[i] = a[i] + (b[i] - a[i]) * k; return r; };
    for (let k = 0; k <= K; k++) muestras[k] ||= muestras[k - 1] || est; // sin repaso (otro motor): como si siempre hubiera estado ahí
    hitos[0] ||= nace(muestras[0]);
    for (let k = 1; k <= K; k++) if (!hitos[k]) { const e = copia(hitos[k - 1]); for (let i = 1; i <= PASOS; i++) avanza(e, x(muestras[k - 1], muestras[k], i / PASOS)); hitos[k] = e; }
    const resto = u - K / HZ, n = Math.ceil(resto / DT - 1e-6); let a = hitos[K], b = a; // el tramo hasta u no se guarda: así no depende de qué fotograma se pidió antes
    for (let i = 1; i <= n; i++) { a = b; b = copia(b); avanza(b, x(muestras[K], est, i * DT / resto)); }
    return { a, b, k: n ? resto / DT - (n - 1) : 1 };
  };
}

/** Normales de una malla con índice, sin crear objetos: varias veces más rápido que computeVertexNormals. */
export function normales(g) {
  const p = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array; N.fill(0);
  for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, x1 = p[b] - p[a], y1 = p[b + 1] - p[a + 1], z1 = p[b + 2] - p[a + 2], x2 = p[c] - p[a], y2 = p[c + 1] - p[a + 1], z2 = p[c + 2] - p[a + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
  for (let i = 0; i < N.length; i += 3) { const l = 1 / (Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1); N[i] *= l; N[i + 1] *= l; N[i + 2] *= l; } g.attributes.normal.needsUpdate = true;
}
/* ---------- patrón */
/** Triángulos de unos puntos sueltos (Delaunay). */
function triangular(P) {
  const n = P.length, q = [...P.map(([x, y], i) => [x + 1e-6 * Math.sin(i * 12.9), y + 1e-6 * Math.sin(i * 78.2)]), [-50, -50], [50, -50], [0, 60]];
  const circulo = (a, b, c) => { const [ax, ay] = q[a], [bx, by] = q[b], [cx, cy] = q[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), A = ax * ax + ay * ay, B = bx * bx + by * by, D = cx * cx + cy * cy, x = (A * (by - cy) + B * (cy - ay) + D * (ay - by)) / d, y = (A * (cx - bx) + B * (ax - cx) + D * (bx - ax)) / d; return [a, b, c, x, y, (ax - x) ** 2 + (ay - y) ** 2]; };
  let vivos = [circulo(n, n + 1, n + 2)]; const listos = [], orden = P.map((_, i) => i).sort((a, b) => q[a][0] - q[b][0]);
  for (const i of orden) {
    const [x, y] = q[i], caras = new Map(), quedan = [];
    for (const t of vivos) {
      if (x - t[3] > 0 && (x - t[3]) ** 2 > t[5]) { listos.push(t); continue; } // ya no lo toca ningún punto que falte
      if ((x - t[3]) ** 2 + (y - t[4]) ** 2 >= t[5]) { quedan.push(t); continue; }
      for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) { const k = a < b ? a * 1e5 + b : b * 1e5 + a; if (caras.has(k)) caras.set(k, null); else caras.set(k, [a, b]); }
    }
    for (const c of caras.values()) if (c) quedan.push(circulo(c[0], c[1], i)); vivos = quedan;
  }
  return [...listos, ...vivos].filter((t) => t[0] < n && t[1] < n && t[2] < n).map(([a, b, c]) => ((q[b][0] - q[a][0]) * (q[c][1] - q[a][1]) - (q[b][1] - q[a][1]) * (q[c][0] - q[a][0]) > 0 ? [a, b, c] : [a, c, b]));
}
const alTramo = (x, y, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, k = lim(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(x - ax - dx * k, y - ay - dy * k); };
const dentro = (x, y, C) => { let si = false; for (let i = 0, j = C.length - 1; i < C.length; j = i++) if ((C[i][1] > y) !== (C[j][1] > y) && x < (C[j][0] - C[i][0]) * (y - C[i][1]) / (C[j][1] - C[i][1]) + C[i][0]) si = !si; return si; };
/** Curva suave por unos puntos [x, y]. */
export const curva = (...p) => new T.SplineCurve(p.map((q) => new T.Vector2(...q))).getPoints(p.length * 8).map((v) => [v.x, v.y]);

/**
 * Cose un patrón. hojas: una o dos listas de tramos { p: [[x, y], …], cose } que cierran la vuelta en contra del reloj, en metros.
 * Los tramos con `cose` son iguales en las dos hojas y las unen; los demás son bordes con dobladillo. paso: tamaño del punto.
 */
export function coser(hojas, { paso = .024 } = {}) {
  const pos = [], hoja = [], tri = [], clave = new Map(), bordes = [];
  hojas.forEach((tramos, H) => {
    const C = [], fijo = [], ids = [];
    for (const { p, cose } of tramos) {
      const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const n = Math.max(1, Math.round(l.at(-1) / paso)), fila = [];
      for (let k = 0; k <= n; k++) { const s = l.at(-1) * k / n; let i = 1; while (i < p.length - 1 && l[i] < s) i++; const f = (s - l[i - 1]) / (l[i] - l[i - 1] || 1); fila.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]); }
      if (!cose) bordes.push({ hoja: H, p: fila });
      fila.slice(0, -1).forEach((q, k) => { C.push(q); fijo.push(cose || k === 0); }); // la esquina entre costura y borde también es común
    }
    const P = C.slice(), [x0, x1] = [Math.min(...C.map((q) => q[0])), Math.max(...C.map((q) => q[0]))], [y0, y1] = [Math.min(...C.map((q) => q[1])), Math.max(...C.map((q) => q[1]))];
    for (let j = 0, y = y0; y <= y1; y += paso * .866, j++) for (let x = x0 + (j % 2) * paso / 2; x <= x1; x += paso) if (dentro(x, y, C) && C.every((c, i) => alTramo(x, y, c, C[(i + 1) % C.length]) > paso * .5)) P.push([x, y]);
    P.forEach(([x, y], i) => { const k = i < C.length && fijo[i] && hojas.length > 1 ? `${x.toFixed(4)},${y.toFixed(4)}` : null; if (k && clave.has(k)) { ids.push(clave.get(k)); return; } if (k) clave.set(k, pos.length); ids.push(pos.length); pos.push([x, y]); hoja.push(H); });
    for (const [a, b, c] of triangular(P)) { const x = (P[a][0] + P[b][0] + P[c][0]) / 3, y = (P[a][1] + P[b][1] + P[c][1]) / 3; if (!dentro(x, y, C)) continue; tri.push(H ? [ids[a], ids[c], ids[b]] : [ids[a], ids[b], ids[c]]); }
  });
  const lados = new Map(); tri.forEach((t, k) => { for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], q = a < b ? a * 1e5 + b : b * 1e5 + a; if (!lados.has(q)) lados.set(q, []); lados.get(q).push([k, t[(e + 2) % 3], a, b]); } });
  const d2 = (a, b) => Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]), hilos = [], dobla = [];
  for (const [q, l] of lados) { const a = Math.floor(q / 1e5), b = q % 1e5; hilos.push([a, b, d2(a, b)]); if (l.length === 2 && hoja[l[0][1]] === hoja[l[1][1]]) { const d = d2(l[0][1], l[1][1]); if (d > paso * .8) dobla.push([l[0][1], l[1][1], d]); } }
  // pares enfrentados de las dos hojas: no se cruzan
  const frente = []; if (hojas.length > 1) { const otra = pos.map((_, i) => i).filter((i) => hoja[i] === 1); const suya = new Map(); tri.forEach((t) => t.forEach((i) => suya.has(i) || suya.set(i, t))); pos.forEach(([x, y], i) => { if (hoja[i] || !suya.has(i)) return; let m = 1e9, j = -1; for (const o of otra) { const d = (pos[o][0] - x) ** 2 + (pos[o][1] - y) ** 2; if (d < m) { m = d; j = o; } } if (m < (paso * .9) ** 2) frente.push([i, j, ...suya.get(i)]); }); }
  // sin orden, el cálculo arrastra la tela hacia un lado: se barajan siempre igual
  const baraja = (l) => l.map((v, i) => [Math.sin(i * 57.3) * 1e4 % 1, v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  return { pos, hoja, tri, lados, bordes, paso, hilos: baraja(hilos), dobla: baraja(dobla), frente, dos: hojas.length > 1 };
}

/* ---------- caída */
/**
 * Tela que cae. agarres: puntos del patrón [x, y] que se pueden sujetar. topes(x, y, z, i): altura mínima fija (cama, montón) o null. propia: distancia entre pliegues, si la tela se amontona; moldea(p, t): otro apretón.
 * caer(u, manos, capsulas) → posiciones. manos: [x, y, z] por agarre, o null si está suelto. capsulas: [ax, ay, az, bx, by, bz, radio] del cuerpo.
 */
export function caidaDe(patron, { cae = .55, aire = 1.6, grueso = .003, agarres = [], coge = .026, piso = -Infinity, tope = null, brisa = .25, roce = .55, reposo = 1.8, arranque = null, propia = false, moldea = null } = {}) {
  const { pos, hoja, hilos, dobla, frente, tri, paso } = patron, n = pos.length;
  const cogidos = agarres.map(([x, y]) => { const l = pos.map((q, i) => [Math.hypot(q[0] - x, q[1] - y), i]).sort((a, b) => a[0] - b[0]), m = l.filter((q) => q[0] < coge); return (m.length ? m : l.slice(0, 1)).map(([, i]) => i); });
  // cada punto no se aleja de la mano más de lo que mide la tela entre los dos: por eso no se estira
  const lejos = agarres.map(([x, y]) => Float64Array.from(pos, (q) => Math.hypot(q[0] - x, q[1] - y) * 1.012 + .003));
  const H = Float64Array.from(hilos.flat()), D = Float64Array.from(dobla.flat()), nh = hilos.length, nd = dobla.length, kd = .02 + .30 * (1 - cae) ** 1.6;
  const nm = agarres.length, V = (e, m) => e[m * 4 + 3] > .5;
  const paso1 = (e, est, amortigua = 0) => {
    const { p, v } = e, q = e.q, freno = Math.exp(-(aire + amortigua) * DT), caps = nm * 4; e.t += DT; q.set(p);
    for (let i = 0; i < n; i++) { const k = i * 3, s = brisa * (.6 * Math.sin(e.t * 1.7 + p[k] * 3 + p[k + 1] * 2) + .4 * Math.sin(e.t * 2.9 + p[k + 1] * 5 + hoja[i])); v[k] *= freno; v[k + 1] = v[k + 1] * freno - G * DT; v[k + 2] = v[k + 2] * freno + s * DT; p[k] += v[k] * DT; p[k + 1] += v[k + 1] * DT; p[k + 2] += v[k + 2] * DT; }
    const sujetar = () => { for (let m = 0; m < nm; m++) { if (!V(est, m)) continue; const [cx, cy] = agarres[m], P = [est[m * 4], est[m * 4 + 1], est[m * 4 + 2]]; for (const i of cogidos[m]) { p[i * 3] = P[0] + (pos[i][0] - cx) * .35 * e.sx; p[i * 3 + 1] = P[1] + (pos[i][1] - cy) * .55; p[i * 3 + 2] = P[2] + (hoja[i] ? -1 : 1) * grueso * .8 * (patron.dos ? 1 : 0) + (pos[i][0] - cx) * .3 * e.sz; } } };
    const lig = (L, m, k) => { const dob = L === D; for (let r = 0; r < m; r++) { const a = L[r * 3] * 3, b = L[r * 3 + 1] * 3, l = L[r * 3 + 2], x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d2 = x * x + y * y + z * z; if (dob && d2 > l * l) continue; const d = Math.sqrt(d2) || 1e-9, f = (d - l) / d * .5 * k; p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; } };
    for (let it = 0; it < 7; it++) {
      if (it % 2 === 0) lig(D, nd, kd); lig(H, nh, 1); sujetar();
      if (it % 3 === 2) for (let m = 0; m < nm; m++) if (V(est, m)) for (let i = 0; i < n; i++) { const k = i * 3, x = p[k] - est[m * 4], y = p[k + 1] - est[m * 4 + 1], z = p[k + 2] - est[m * 4 + 2], d = Math.sqrt(x * x + y * y + z * z), l = lejos[m][i]; if (d > l) { const f = (l - d) / d; p[k] += x * f; p[k + 1] += y * f; p[k + 2] += z * f; } }
      if (it === 3 || it === 6) {
        for (const [i, j, a, b, c] of frente) { // la hoja de atrás se queda detrás
          const A = a * 3, B = b * 3, C = c * 3, x1 = p[B] - p[A], y1 = p[B + 1] - p[A + 1], z1 = p[B + 2] - p[A + 2], x2 = p[C] - p[A], y2 = p[C + 1] - p[A + 1], z2 = p[C + 2] - p[A + 2]; let nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
          const I = i * 3, J = j * 3, d = (p[I] - p[J]) * nx + (p[I + 1] - p[J + 1]) * ny + (p[I + 2] - p[J + 2]) * nz, f = (grueso * 2.4 - d) / 2; if (f > 0 && f < .05) { p[I] += nx * f; p[I + 1] += ny * f; p[I + 2] += nz * f; p[J] -= nx * f; p[J + 1] -= ny * f; p[J + 2] -= nz * f; }
        }
        for (let c = caps; c < est.length; c += 7) { const ax = est[c], ay = est[c + 1], az = est[c + 2], dx = est[c + 3] - ax, dy = est[c + 4] - ay, dz = est[c + 5] - az, r = est[c + 6] + grueso, L = dx * dx + dy * dy + dz * dz || 1e-9;
          for (let i = 0; i < n; i++) { const k = i * 3, h = lim(((p[k] - ax) * dx + (p[k + 1] - ay) * dy + (p[k + 2] - az) * dz) / L), x = p[k] - ax - dx * h, y = p[k + 1] - ay - dy * h, z = p[k + 2] - az - dz * h, d2 = x * x + y * y + z * z; if (d2 < r * r) { const d = Math.sqrt(d2) || 1e-6, f = r / d; p[k] = ax + dx * h + x * f; p[k + 1] = ay + dy * h + y * f; p[k + 2] = az + dz * h + z * f; for (let w = 0; w < 3; w++) p[k + w] -= (p[k + w] - q[k + w]) * .25; } } }
        if (propia) separar(p, propia); moldea?.(p, e.t);
        for (let i = 0; i < n; i++) { const k = i * 3; if (tope?.saca) { const x = p[k], y = p[k + 1], z = p[k + 2]; tope.saca(p, k); if (x !== p[k] || y !== p[k + 1] || z !== p[k + 2]) for (let w = 0; w < 3; w++) p[k + w] += (q[k + w] - p[k + w]) * roce * (w === 1 && p[k + 1] > y ? 0 : .6); } const alto = tope ? (tope.saca ? tope.piso : tope(p[k], p[k + 1], p[k + 2], i)) : piso; if (alto !== null && p[k + 1] < alto + grueso) { p[k + 1] = alto + grueso; p[k] += (q[k] - p[k]) * roce; p[k + 2] += (q[k + 2] - p[k + 2]) * roce; } }
      }
    }
    for (let k = 0; k < n * 3; k++) v[k] = lim((p[k] - q[k]) / DT, -9, 9);
  };
  /** Una tela no se mete en sí misma: los puntos que no son vecinos guardan distancia. */
  const vecino = new Set(); if (propia) for (const [a, b] of [...hilos, ...dobla]) { vecino.add(a * 1e5 + b); vecino.add(b * 1e5 + a); }
  function separar(p, r) {
    const celda = new Map(), K = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, c = (x) => Math.floor(x / r);
    for (let i = 0; i < n; i++) { const k = i * 3, X = c(p[k]), Y = c(p[k + 1]), Z = c(p[k + 2]);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const j of celda.get(K(X + a, Y + b, Z + d)) || []) { if (vecino.has(i * 1e5 + j)) continue; const J = j * 3, x = p[k] - p[J], y = p[k + 1] - p[J + 1], z = p[k + 2] - p[J + 2], s = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (s < r) { const f = (r - s) / s * .5; p[k] += x * f; p[k + 1] += y * f; p[k + 2] += z * f; p[J] -= x * f; p[J + 1] -= y * f; p[J + 2] -= z * f; } }
      const q = K(X, Y, Z); if (celda.has(q)) celda.get(q).push(i); else celda.set(q, [i]); }
  }
  /** Extendida entre las manos y luego en reposo: así empieza cada plano. */
  const nace = (est) => {
    const p = new Float64Array(n * 3), m = [...Array(nm).keys()].filter((i) => V(est, i)); let sx = 1, sz = 0, ox = 0, oy = 0, oz = 0;
    if (m.length > 1) { const a = m[0] * 4, b = m[m.length - 1] * 4, s = Math.sign(agarres[m[0]][0] - agarres[m[m.length - 1]][0]) || 1, dx = (est[a] - est[b]) * s, dz = (est[a + 2] - est[b + 2]) * s, l = Math.hypot(dx, dz) || 1; sx = dx / l; sz = dz / l; }
    if (m.length) { const c = m.reduce((r, i) => [r[0] + agarres[i][0] / m.length, r[1] + agarres[i][1] / m.length], [0, 0]); ox = m.reduce((r, i) => r + est[i * 4] / m.length, 0) - c[0] * sx; oy = m.reduce((r, i) => r + est[i * 4 + 1] / m.length, 0) - c[1]; oz = m.reduce((r, i) => r + est[i * 4 + 2] / m.length, 0) - c[0] * sz; }
    pos.forEach(([x, y], i) => { const o = arranque ? arranque(x, y, hoja[i], i) : null; const z = (patron.dos ? (hoja[i] ? -1 : 1) * .012 : 0) + .004 * Math.sin(x * 41 + y * 9); p.set(o || [ox + x * sx - z * sz, oy + y, oz + x * sz + z * sx], i * 3); });
    const e = { p, v: new Float64Array(n * 3), q: new Float64Array(n * 3), t: 0, sx, sz };
    for (let i = 0; i < reposo * HZ * PASOS; i++) paso1(e, est, i < 40 ? 6 : 2.5); e.t = 0; return e;
  };
  const pasado = pasadoDe({ nace, avanza: paso1, copia: (e) => ({ ...e, p: e.p.slice(), v: e.v.slice(), q: new Float64Array(n * 3) }) }), sale = new Float64Array(n * 3);
  return { patron, agarres, caer(u, manos = [], capsulas = []) {
    const est = new Float64Array(nm * 4 + capsulas.length * 7); manos.forEach((m, i) => { if (m) est.set([m[0], m[1], m[2], 1], i * 4); }); capsulas.forEach((c, i) => est.set(c, nm * 4 + i * 7));
    const r = pasado(u, est); if (!r) return null; for (let i = 0; i < sale.length; i++) sale[i] = r.a.p[i] + (r.b.p[i] - r.a.p[i]) * r.k; return sale;
  } };
}

/* ---------- superficie con grosor */
/** Suaviza la malla (Loop) y le da canto. poner(posiciones) la actualiza. grueso: metros; dob: ancho del dobladillo. */
export function superficieDe(patron, { grueso = .003, dob = .017, niveles = 1, hondo = .5 } = {}) {
  let { tri } = patron, n = patron.pos.length, filas = patron.pos.map((_, i) => [[i, 1]]);
  for (let L = 0; L < niveles; L++) {
    const lado = new Map(), k2 = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a), vec = Array.from({ length: n }, () => new Set()), orilla = Array.from({ length: n }, () => []);
    for (const t of tri) for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], k = k2(a, b); if (!lado.has(k)) lado.set(k, { a, b, o: [] }); lado.get(k).o.push(t[(e + 2) % 3]); vec[a].add(b); vec[b].add(a); }
    for (const { a, b, o } of lado.values()) if (o.length === 1) { orilla[a].push(b); orilla[b].push(a); }
    const suma = (l) => { const m = new Map(); for (const [i, w] of l) for (const [j, x] of filas[i]) m.set(j, (m.get(j) || 0) + w * x); return [...m]; };
    const nuevas = filas.map((f, i) => { if (orilla[i].length === 2) return suma([[i, .75], [orilla[i][0], .125], [orilla[i][1], .125]]); if (orilla[i].length || !vec[i].size) return f; const m = vec[i].size, b = m === 3 ? 3 / 16 : 3 / (8 * m); return suma([[i, 1 - m * b], ...[...vec[i]].map((j) => [j, b])]); });
    for (const l of lado.values()) { l.i = nuevas.length; nuevas.push(l.o.length === 2 ? suma([[l.a, .375], [l.b, .375], [l.o[0], .125], [l.o[1], .125]]) : suma([[l.a, .5], [l.b, .5]])); }
    tri = tri.flatMap(([a, b, c]) => { const x = lado.get(k2(a, b)).i, y = lado.get(k2(b, c)).i, z = lado.get(k2(c, a)).i; return [[a, x, z], [x, b, y], [z, y, c], [x, y, z]]; }); filas = nuevas; n = filas.length;
  }
  const ini = new Uint32Array(n + 1), J = [], W = []; filas.forEach((f, i) => { for (const [j, w] of f) { J.push(j); W.push(w); } ini[i + 1] = J.length; });
  const I = Uint32Array.from(tri.flat()), cuenta = new Map(); for (const t of tri) for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], k = a < b ? a * 1e6 + b : b * 1e6 + a; cuenta.set(k, cuenta.has(k) ? null : [a, b]); }
  const canto = [...cuenta.values()].filter(Boolean), pone = new Map(); for (const [a, b] of canto) for (const i of [a, b]) if (!pone.has(i)) pone.set(i, pone.size); const m = pone.size, tot = n * 2 + m;
  const idx = [...I]; for (let k = 0; k < I.length; k += 3) idx.push(I[k] + n, I[k + 2] + n, I[k + 1] + n); for (const [a, b] of canto) { const x = n * 2 + pone.get(a), y = n * 2 + pone.get(b); idx.push(a, x, b, b, x, y, a + n, b + n, x, b + n, y, x); }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), S = new Float32Array(n), F = new Float32Array(m * 3), por = (campo) => { const r = [0, 0]; return (i) => { r[0] = r[1] = 0; for (let k = ini[i]; k < ini[i + 1]; k++) { r[0] += W[k] * campo[J[k]][0]; r[1] += W[k] * campo[J[k]][1]; } return r; }; };
  const xs = patron.pos.map((q) => q[0]), ys = patron.pos.map((q) => q[1]), caja = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], uv = new Float32Array(tot * 2), uv1 = new Float32Array(tot * 2), h = new Float32Array(n), plano = por(patron.pos);
  for (let i = 0; i < n; i++) { const [x, y] = plano(i); let d = 1; for (const b of patron.bordes) if (!patron.dos || b.hoja === (patron.hoja[J[ini[i]]] || 0)) for (let k = 1; k < b.p.length; k++) d = Math.min(d, alTramo(x, y, b.p[k - 1], b.p[k])); h[i] = grueso / 2 * (d < dob ? 1.9 : 1); for (const k of [i, i + n, ...(pone.has(i) ? [n * 2 + pone.get(i)] : [])]) { uv[k * 2] = (x - caja[0]) / (caja[2] - caja[0]); uv[k * 2 + 1] = (y - caja[1]) / (caja[3] - caja[1]); uv1[k * 2] = x; uv1[k * 2 + 1] = y; } }
  const g = new T.BufferGeometry(), at = (l, k) => { const a = new T.BufferAttribute(new Float32Array(tot * l), l); g.setAttribute(k, a); return a.array; }, X = at(3, 'position'), Y = at(3, 'normal'), Z = at(3, 'color'); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('uv1', new T.BufferAttribute(uv1, 2)); g.setIndex(idx);
  const veces = new Float32Array(n), A3 = new Float32Array(n * 3), lados = []; { const v = new Set(); for (const [a, b, c] of tri) for (const [i, j] of [[a, b], [b, c], [c, a]]) { const k = i < j ? i * 1e6 + j : j * 1e6 + i; if (!v.has(k)) { v.add(k); lados.push(i, j); veces[i]++; veces[j]++; } } }
  const LA = Uint32Array.from(lados), h0 = patron.paso / 2 ** niveles;
  const poner = (p) => {
    for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; for (let k = ini[i]; k < ini[i + 1]; k++) { const j = J[k] * 3, w = W[k]; x += p[j] * w; y += p[j + 1] * w; z += p[j + 2] * w; } P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; }
    N.fill(0); F.fill(0); A3.fill(0);
    for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[a], y2 = P[c + 1] - P[a + 1], z2 = P[c + 2] - P[a + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const i of [a, b, c]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; } }
    for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    for (let k = 0; k < LA.length; k += 2) { const a = LA[k] * 3, b = LA[k + 1] * 3; for (let w = 0; w < 3; w++) { A3[a + w] += P[b + w]; A3[b + w] += P[a + w]; } }
    for (let i = 0; i < n; i++) { const k = i * 3, v = veces[i] || 1; S[i] = ((A3[k] / v - P[k]) * N[k] + (A3[k + 1] / v - P[k + 1]) * N[k + 1] + (A3[k + 2] / v - P[k + 2]) * N[k + 2]) / h0; } // positivo: fondo de un pliegue
    for (const [a, b] of canto) { const A = a * 3, B = b * 3, x = P[B] - P[A], y = P[B + 1] - P[A + 1], z = P[B + 2] - P[A + 2]; for (const i of [a, b]) { const k = i * 3, f = pone.get(i) * 3; F[f] += y * N[k + 2] - z * N[k + 1]; F[f + 1] += z * N[k] - x * N[k + 2]; F[f + 2] += x * N[k + 1] - y * N[k]; } }
    for (let i = 0; i < n; i++) { const k = i * 3, o = (i + n) * 3, a = 1 - hondo * lim(S[i] * 3.2, -.12, 1), b = .9 * (1 - hondo * lim(-S[i] * 3.2, 0, 1)); for (let w = 0; w < 3; w++) { X[k + w] = P[k + w] + N[k + w] * h[i]; X[o + w] = P[k + w] - N[k + w] * h[i]; Y[k + w] = N[k + w]; Y[o + w] = -N[k + w]; Z[k + w] = a; Z[o + w] = b; } }
    for (const [i, q] of pone) { const k = i * 3, f = q * 3, o = (n * 2 + q) * 3, l = Math.hypot(F[f], F[f + 1], F[f + 2]) || 1; for (let w = 0; w < 3; w++) { X[o + w] = P[k + w] + F[f + w] / l * h[i] * 1.1; Y[o + w] = F[f + w] / l; Z[o + w] = .97; } }
    for (const k of ['position', 'normal', 'color']) g.attributes[k].needsUpdate = true; g.boundingSphere = null; g.boundingBox = null;
  };
  return { geometria: g, poner, caja };
}
