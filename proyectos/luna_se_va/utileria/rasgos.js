// Cara y superficie de los planetas propios de este video, en ángulos sobre la esfera (radianes; u derecha, v abajo).
// Viene de la muestra elegida. `llora` (0 a 1) llena los ojos de agua y suelta una lágrima; `sudor` (0 a 1) pone una gota en la sien.
export const TINTA = '#0d0a16';
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** gesto: { ojo, ojoD, cae (párpado: 1 triste, -1 enojado), abajo, ceja (sube), cejaD, pena (1 pena, -1 enojo), rubor, boca: { abre, curva, ancho, dientes, x } } */
export function rasgos(gesto = {}) {
  const { ojo = 1, ojoD = ojo, cae = 0, abajo = 0, ceja = 0, cejaD = ceja, pena = 0, boca = {}, rubor = 0, llora = 0, sudor = 0 } = gesto, s = [];
  for (const l of [-1, 1]) {
    const ap = l < 0 ? ojo : ojoD, k = ap > 1 ? ap : 1, cx = l * 0.33, cy = -0.1, rx = 0.15 * (0.5 + 0.5 * k), ry = 0.195 * k;
    if (rubor > 0) {
      const m = [];
      for (let i = 0; i < 20; i += 1) { const a = i / 20 * 6.2832; m.push([l * 0.53 + Math.cos(a) * 0.1, 0.2 + Math.sin(a) * 0.055]); }
      s.push({ pts: m, cierra: true, relleno: '#ff6f8f', op: rubor });
    }
    if (ap < 0.08) s.push({ pts: [[cx - rx, cy + 0.05], [cx, cy + 0.09], [cx + rx, cy + 0.05]], ancho: 0.05, trazo: TINTA });
    else {
      const contorno = [];
      for (let i = 0; i < 40; i += 1) {
        const a = i / 40 * 6.2832, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        const alto = -ry * 1.02 + 2 * ry * (1 - Math.min(1, ap)) + l * x * cae * 0.5 + Math.abs(cae) * 0.03, bajo = ry * (1 - 1.1 * abajo);
        contorno.push([cx + x, cy + lim(y, Math.min(alto, bajo - 0.02), bajo)]);
      }
      s.push({ pts: contorno, cierra: true, relleno: '#ffffff' });
      if (llora > 0.02) { // agua acumulada en el párpado de abajo, con su brillo
        const nivel = cy + ry * (1 - 0.95 * llora), agua = contorno.map(([a, b]) => [a, Math.max(b, nivel + 0.012 * Math.sin(a * 40))]);
        s.push({ pts: agua, cierra: true, relleno: '#7fd3ff' });
        s.push({ pts: Array.from({ length: 14 }, (_, i) => [cx - rx * 0.3 + Math.cos(i / 14 * 6.2832) * 0.035, cy + ry * 0.62 + Math.sin(i / 14 * 6.2832) * 0.022]), cierra: true, relleno: '#ffffff' });
      }
      s.push({ pts: contorno, cierra: true, trazo: TINTA, ancho: 0.05 });
    }
    // Ceja: gruesa hacia el centro de la cara y afilada hacia fuera.
    const alza = (l < 0 ? ceja : cejaD) * 0.1, yb = cy - 0.31 - alza - (k - 1) * 0.15, arr = [], aba = [];
    for (let i = 0; i <= 8; i += 1) {
      const q = i / 8, x = l * (0.17 + 0.32 * q), y = yb + pena * (q - 0.5) * 0.2 - Math.sin(q * Math.PI) * 0.035, g = 0.034 * (1 - 0.72 * q);
      arr.push([x, y - g]); aba.unshift([x, y + g]);
    }
    s.push({ pts: [...arr, ...aba], cierra: true, relleno: TINTA, trazo: TINTA, ancho: 0.014 });
  }
  const gota = (x, y, k) => s.push({ pts: Array.from({ length: 24 }, (_, i) => { const q = i / 24 * 6.2832; return [x + Math.sin(q) * 0.05 * k * Math.sin(q / 2), y - Math.cos(q) * 0.075 * k]; }), cierra: true, relleno: '#8fdcff', trazo: TINTA, ancho: 0.022 });
  if (llora > 0.5) gota(-0.36, 0.13 + 0.3 * (llora - 0.5), 1.25 * Math.min(1, (llora - 0.5) * 5));
  if (sudor > 0.05) gota(0.62, -0.36 + 0.16 * sudor, 1.3);
  const { abre = 0, curva = 0, ancho = 0.2, dientes = 0, x: bx = 0 } = boca, by = 0.27, sup = [], inf = [];
  for (let i = 0; i <= 16; i += 1) {
    const q = i / 8 - 1, r = Math.sqrt(Math.max(0, 1 - q * q)), y = by + curva * 0.1 * (1 - q * q) - curva * 0.05;
    sup.push([bx + q * ancho, y - (dientes ? 0.05 * r ** 0.5 * dientes : abre * 0.06 * r)]);
    inf.unshift([bx + q * ancho, y + (dientes ? 0.07 * r ** 0.5 * dientes : abre * 0.24 * r)]);
  }
  if (dientes > 0.1) {
    s.push({ pts: [...sup, ...inf], cierra: true, relleno: '#ffffff', trazo: TINTA, ancho: 0.05 });
    s.push({ pts: sup.map((p, i) => [p[0], (p[1] + inf[16 - i][1]) / 2]), trazo: TINTA, ancho: 0.02 });
  } else if (abre > 0.06) {
    s.push({ pts: [...sup, ...inf], cierra: true, relleno: '#4a0f22', trazo: TINTA, ancho: 0.05 });
    if (abre > 0.45) {
      const len = [];
      for (let i = 0; i <= 12; i += 1) { const a = i / 12 * Math.PI; len.push([bx + Math.cos(a) * ancho * 0.52, by + curva * 0.03 + abre * 0.2 - Math.sin(a) * abre * 0.075]); }
      s.push({ pts: len, cierra: true, relleno: '#e8556d' });
    }
  } else s.push({ pts: sup, trazo: TINTA, ancho: 0.05 });
  return s;
}

/* ------------------------------------ superficie: polígonos en [longitud, latitud] grados */
const azar = (n) => { let a = n * 7919 + 13; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };
const mancha = (lon, lat, rx, ry, r, irregular = 0.35, n = 14) => Array.from({ length: n }, (_, i) => {
  const a = i / n * 6.2832, k = 1 - irregular / 2 + r() * irregular;
  return [lon + Math.cos(a) * rx * k / Math.max(0.35, Math.cos(lat * 0.01745)), lat + Math.sin(a) * ry * k];
});
const TIERRAS = [
  [[-165, 62], [-150, 70], [-120, 70], [-95, 72], [-80, 66], [-62, 58], [-56, 50], [-68, 44], [-76, 36], [-81, 27], [-90, 30], [-97, 25], [-92, 17], [-83, 10], [-95, 14], [-108, 23], [-118, 33], [-125, 46], [-140, 59]],
  [[-79, 9], [-70, 12], [-52, 5], [-35, -6], [-39, -18], [-50, -28], [-60, -38], [-68, -54], [-74, -48], [-71, -28], [-76, -14], [-81, -4]],
  [[-16, 15], [-10, 30], [0, 36], [11, 36], [25, 32], [34, 29], [43, 12], [51, 11], [40, -5], [38, -18], [28, -33], [18, -34], [12, -16], [9, 3], [-6, 5]],
  [[-9, 38], [-2, 48], [8, 56], [14, 68], [30, 70], [60, 70], [100, 76], [140, 72], [175, 67], [160, 58], [140, 52], [127, 38], [120, 28], [107, 12], [100, 8], [90, 22], [78, 9], [70, 22], [56, 26], [44, 14], [36, 34], [26, 39], [14, 41]],
  [[114, -23], [130, -12], [142, -12], [153, -27], [146, -39], [130, -32], [116, -34]],
  [[-54, 61], [-24, 70], [-22, 80], [-50, 82], [-66, 76]],
];
const RELIEVE = [[-100, 58, 20, 7, '#7cc85a'], [-108, 38, 9, 9, '#d3b45f'], [-60, -8, 13, 10, '#2f8a45'], [-66, -35, 5, 9, '#c9b25c'], [8, 22, 17, 7, '#e2bd68'], [22, -2, 9, 7, '#2f8a45'], [22, -24, 7, 5, '#cfae5c'], [60, 45, 22, 7, '#c9b765'], [95, 60, 30, 6, '#7cc85a'], [105, 32, 9, 7, '#2f8a45'], [133, -25, 11, 6, '#e0a45c']];

function superficieTierra() {
  const r = azar(5), s = [];
  for (let i = 0; i < 9; i += 1) s.push({ pts: mancha(r() * 360 - 180, r() * 110 - 55, 26 + r() * 16, 9 + r() * 8, r), color: '#2a8fd6', op: 0.55 });
  for (const t of TIERRAS) s.push({ pts: t.map(([a, b]) => [a + 1.6, b - 2.4]), color: '#0f5a86', op: 0.55 }, { pts: t, color: '#4fae4e' });
  for (const [a, b, x, y, c] of RELIEVE) s.push({ pts: mancha(a, b, x * 0.8, y, r), color: c, op: 0.9 });
  s.push({ polo: 1, lat: 74, color: '#f1fbff' }, { polo: -1, lat: -68, color: '#f1fbff' });
  for (let i = 0; i < 15; i += 1) {
    const a = r() * 360 - 180, b = (r() * 2 - 1) * 58, w = 13 + r() * 15;
    s.push({ pts: mancha(a, b, w, 2.6 + r() * 2.4, r, 0.5), color: '#ffffff', op: 0.72 }, { pts: mancha(a + w * 0.5, b + 4, w * 0.55, 2.4, r, 0.5), color: '#ffffff', op: 0.72 });
  }
  return s;
}
function superficieLuna() {
  const r = azar(11), s = [];
  for (let i = 0; i < 12; i += 1) s.push({ pts: mancha(r() * 360 - 180, r() * 120 - 60, 18 + r() * 18, 12 + r() * 12, r, 0.6), color: '#8580a3', op: 0.5 });
  for (let i = 0; i < 9; i += 1) s.push({ pts: mancha(r() * 360 - 180, r() * 110 - 55, 9 + r() * 12, 7 + r() * 8, r, 0.6), color: '#e6e1ee', op: 0.4 });
  for (let i = 0; i < 46; i += 1) {
    const a = r() * 360 - 180, b = Math.asin(r() * 1.8 - 0.9) * 57.3, k = 2 + r() ** 3 * 9;
    s.push({ pts: mancha(a - k * 0.14, b - k * 0.16, k * 1.12, k * 1.12, r, 0.1), color: '#f3eef8', op: 0.6 }, { pts: mancha(a, b, k, k, r, 0.12), color: '#77718f', op: 0.75 }, { pts: mancha(a - k * 0.14, b - k * 0.16, k * 0.74, k * 0.74, r, 0.12), color: '#9892b0', op: 0.8 });
  }
  return s;
}
export const SUPERFICIE = { tierra: superficieTierra(), luna: superficieLuna() };
export const BASE = { tierra: '#1c73bd', luna: '#b9b3c9' };
