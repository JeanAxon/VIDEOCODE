// Cuerpo atlético dibujado en las MISMAS unidades que la cabeza aprobada (centro del cuello en x = 446, mentón en y = 694).
// La cabeza no se toca: aquí solo se continúa su cuello. Luz desde la derecha, igual que en la cara; tres tonos planos.
import { CABEZAS } from './cabezas.js';
import { mano } from './manos.js';
import { LUZ, MED, SOM, BRI, T, NEG, curva, huellaPincel } from './trazo.js';

const CX = 446, c = 1;
/* ------------------------------------------------------------------ articulaciones
 * El dibujo aprobado (brazos abajo, brazos arriba, piernas rectas) no se redibuja: se dobla. Mientras DEF esté activo, cada punto
 * de una pieza pasa por dos huesos (hombro-codo-muñeca o cadera-rodilla-tobillo) con una mezcla suave en la articulación. */
let DEF = null;
const con = (def, dibuja) => { const antes = DEF; DEF = def; try { return dibuja(); } finally { DEF = antes; } };
const paso = (a, b, v) => { const p = Math.min(1, Math.max(0, (v - a) / (b - a))); return p * p * (3 - 2 * p); };
const REPOSO = {
  abajo: { S: [480, 980], E: [592, 1690], W: [634, 2235] },
  arriba: { S: [400, 960], E: [706, 470], W: [656, 10] },
  pierna: { S: [225, 2230], E: [232, 3110], W: [222, 4060] },
};
const gira2 = ([x, y], grados) => { const a = (grados * Math.PI) / 180; return [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)]; };
/** Destino de codo y muñeca. Por ángulos {a, c, s1, s2} (hacia fuera es positivo con el miembro abajo) o por puntos {codo, muneca}. */
function destino(R, q = {}) {
  const S = [R.S[0] + (q.dx || 0), R.S[1] + (q.dy || 0)];
  const v1 = [R.E[0] - R.S[0], R.E[1] - R.S[1]], v2 = [R.W[0] - R.E[0], R.W[1] - R.E[1]];
  const u1 = gira2(v1, q.a || 0).map((v) => v * (q.s1 ?? 1)), E = q.codo || [S[0] + u1[0], S[1] + u1[1]];
  const u2 = gira2(v2, (q.a || 0) + (q.c || 0)).map((v) => v * (q.s2 ?? 1)), W = q.muneca || [E[0] + u2[0], E[1] + u2[1]];
  return { S, E, W, mano: q.mano || 0 };
}
function hueso(A, B, A2, B2) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), M = Math.hypot(B2[0] - A2[0], B2[1] - A2[1]) || 1;
  const d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], e = [(B2[0] - A2[0]) / M, (B2[1] - A2[1]) / M];
  return { d, f: (x, y) => { const X = x - A[0], Y = y - A[1], u = X * d[0] + Y * d[1], v = -X * d[1] + Y * d[0], k = u < 0 ? u : u <= L ? (u * M) / L : M + u - L; return [A2[0] + e[0] * k - e[1] * v, A2[1] + e[1] * k + e[0] * v]; } };
}
/** l = lado; manga: mezcla con el torso cerca del hombro para que la prenda no se rompa. */
function doblar(base, l, q, { manga = false, z = 130 } = {}) {
  if (!q) return null;
  const R = REPOSO[base], D = destino(R, q), h1 = hueso(R.S, R.E, D.S, D.E), h2 = hueso(R.E, R.W, D.E, D.W);
  const m = [h1.d[0] + h2.d[0], h1.d[1] + h2.d[1]], mm = Math.hypot(...m), [a, b] = base === 'arriba' ? [-50, 250] : [-130, 120];
  return (x0, y) => {
    const x = l * (x0 - CX), p1 = h1.f(x, y), w = paso(-z, z, ((x - R.E[0]) * m[0] + (y - R.E[1]) * m[1]) / mm);
    let p = p1;
    if (w > 0) { let p2 = h2.f(x, y); const k = paso(-50, 50, (x - R.W[0]) * h2.d[0] + (y - R.W[1]) * h2.d[1]); if (k > 0 && D.mano) { const v = gira2([p2[0] - D.W[0], p2[1] - D.W[1]], D.mano * k); p2 = [D.W[0] + v[0], D.W[1] + v[1]]; } p = [p1[0] + (p2[0] - p1[0]) * w, p1[1] + (p2[1] - p1[1]) * w]; }
    if (manga) { const k = paso(a, b, (x - R.S[0]) * h1.d[0] + (y - R.S[1]) * h1.d[1]) * (base === 'arriba' ? paso(190, 400, x) : 1); p = [x + (p[0] - x) * k, y + (p[1] - y) * k]; }
    return [CX + l * p[0], p[1]];
  };
}
/** El pantalón sigue a cada pierna desde la cadera; la cintura y la entrepierna no se mueven. */
const doblarPantalon = (qs, cx) => (x, y) => {
  const l = x >= cx ? 1 : -1, q = qs[l < 0 ? 0 : 1]; if (!q) return [x, y];
  const D = destino(REPOSO.pierna, q), R = REPOSO.pierna, p = hueso(R.S, R.E, D.S, D.E).f(l * (x - cx), y), k = paso(2120, 2560, y) * paso(-10, 150, l * (x - cx));
  return [x + (cx + l * p[0] - x) * k, y + (p[1] - y) * k];
};
const partir = (pts) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!(p.length > 2 && q.length > 2) || d < 170) return [p]; const k = Math.ceil(d / 130); return [p, ...Array.from({ length: k - 1 }, (_, j) => [p[0] + ((q[0] - p[0]) * (j + 1)) / k, p[1] + ((q[1] - p[1]) * (j + 1)) / k])]; });
/** Curva por puntos; si hay una articulación activa, los puntos pasan antes por ella. */
export const P = (pts) => curva(DEF ? partir(pts).map((q) => [...DEF(q[0], q[1]), ...q.slice(2)]) : pts);
const F = (pts, color, extra = '') => `<path d="${P(pts)}" fill="${color}" ${extra}/>`;
/** Trazo de pincel: (x, y, ancho). */
const B = (pts, color = T, extra = '') => F(huellaPincel(pts), color, extra);
/** Coordenadas relativas al centro; l = 1 lado derecho del cuadro, -1 el izquierdo. */
const lado = (pts, l, cx = CX) => pts.map((p) => [cx + l * p[0], ...p.slice(1)]);
const simetrica = (m, cx = CX) => [...lado(m, 1, cx), ...lado([...m].reverse(), -1, cx)];
const contorno = (pts, w) => `<path d="${P(pts)}" fill="${T}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round"/>`;

/* ------------------------------------------------------------------ siluetas */
const BRAZO = {
  abajo: [[380, 960, c], [560, 1000], [628, 1160], [655, 1330], [668, 1480], [660, 1610], [690, 1720], [716, 1850], [712, 1980], [690, 2120], [677, 2225], [666, 2250, c], [598, 2250, c], [586, 2225], [572, 2110], [545, 1960], [522, 1820], [512, 1690], [488, 1560], [468, 1420], [440, 1290, c]],
  arriba: [[452, 740, c], [505, 660], [560, 540], [590, 430], [588, 320], [588, 200], [604, 90], [614, 0, c], [702, 0, c], [728, 100], [762, 220], [782, 340], [790, 450], [776, 560], [735, 680], [690, 790], [650, 868, c]],
};
const MANGA = {
  abajo: [[320, 852, c], [424, 880], [530, 928], [606, 1010], [650, 1140], [676, 1290], [692, 1440, c], [570, 1474], [448, 1466, c], [436, 1380], [425, 1290, c], [380, 1100]],
  arriba: [[196, 800, c], [270, 808], [344, 786], [402, 736], [446, 676], [476, 625, c], [570, 672], [694, 794, c], [650, 900], [580, 1040], [500, 1190], [428, 1330, c], [360, 1100]],
};
/** Manga con la sisa corta para un brazo en horizontal (`sisa: true` en el brazo): sin ella cuelga un pico de tela bajo la axila. */
const MANGA_SISA = [...MANGA.arriba.slice(0, 8), [640, 890], [560, 960], [480, 1010], [420, 1040, c], [360, 1000]];
const TORSO = {
  abajo: [[0, 780, c], [150, 780, c], [182, 766, c], [240, 816], [320, 852], [400, 880, c], [432, 1100], [430, 1290], [416, 1450], [392, 1620], [378, 1780], [380, 1950], [396, 2130, c], [200, 2168], [0, 2176, c]],
  arriba: [[0, 780, c], [150, 780, c], [182, 766, c], [200, 806, c], [320, 880], [400, 990], [432, 1140], [432, 1300], [414, 1450], [388, 1620], [374, 1780], [376, 1950], [390, 2100, c], [200, 2140], [0, 2148, c]],
};
const CUELLO_CAMISETA = { ext: [[0, 905], [60, 899], [118, 872], [158, 828], [186, 764, c], [148, 752, c]], int: [[148, 752, c], [124, 800], [88, 838], [45, 858], [0, 862]] };
const PANTALON = [[0, 2040, c], [372, 2040, c], [392, 2240], [410, 2480], [418, 2790, c], [240, 2836], [52, 2822, c], [26, 2560], [0, 2420, c]];
const PIERNA = [[60, 2700, c], [384, 2700, c], [374, 2880], [346, 3020], [326, 3130], [330, 3250], [346, 3400], [338, 3560], [304, 3760], [280, 3930], [274, 4090, c], [168, 4090, c], [160, 3930], [140, 3760], [122, 3560], [124, 3400], [140, 3250], [136, 3130], [118, 3010], [84, 2880]];
const MEDIA = [[139, 3222, c], [230, 3240], [329, 3218, c], [346, 3400], [340, 3560], [306, 3760], [284, 3930], [280, 4110, c], [162, 4110, c], [156, 3930], [138, 3760], [118, 3560], [122, 3400]];
const BOTIN = { frente: [[152, 4066, c], [220, 4084], [288, 4062, c], [310, 4150], [362, 4226], [392, 4290], [376, 4326], [300, 4338], [206, 4332], [166, 4304], [152, 4230]] };
/** Bota vista por detrás: una sola silueta lisa. Talón redondo, caña que abraza el tobillo, suela recta y la puntera apenas asomada por fuera; sin tacos (de lejos parecían dedos). */
const BOTA_ATRAS = [[157, 4100, c], [190, 4116], [222, 4121], [254, 4116], [285, 4100, c], [294, 4160], [310, 4210], [332, 4252], [344, 4290], [340, 4322, c], [240, 4328], [138, 4322, c], [130, 4288], [136, 4230], [148, 4165]];
function botaAtras(id, l, C, w) {
  const Q = lado(BOTA_ATRAS, l), clara = C.botin === '#F7F5EF';
  const sombra = l > 0 ? [[100, 4080, c], [186, 4080, c], [184, 4200], [178, 4340, c], [100, 4340, c]] : [[380, 4080, c], [262, 4080, c], [266, 4200], [284, 4340, c], [380, 4340, c]];
  return contorno(Q, w) + recorte(`${id}_bt${l}`, Q, F(Q, C.botin) + F(lado(sombra, l), NEG, SOMBRA)
    + F(lado([[100, 4284, c], [240, 4292], [380, 4284, c], [380, 4350, c], [100, 4350, c]], l), clara ? '#3A3E55' : '#8E95AE') + B(lado([[222, 4128, 16], [222, 4176, 14]], l), clara ? '#3A3E55' : '#8E95AE'));
}
const SIETE = [[-150, 0, c], [150, 0, c], [150, 78, c], [26, 400, c], [-84, 400, c], [34, 96, c], [-150, 96, c]];

/* ------------------------------------------------------------------ manos */
const MANO = {
  // Puño en alto, palma al frente: cuatro dedos plegados y el pulgar cruzado por delante.
  arriba: (l, w) => {
    const pal = lado([[612, 16, c], [596, -40], [572, -96], [566, -170], [586, -216], [628, -238], [690, -240], [740, -218], [758, -166], [750, -90], [722, -30], [706, 16, c]], l), pul = lado([[574, -70], [566, -112], [592, -132], [650, -124], [706, -112], [718, -86], [698, -64], [640, -66], [606, -44]], l);
    return contorno(pal, w) + F(pal, LUZ) + F(lado(l > 0 ? [[600, -36, c], [660, -58], [742, -62, c], [728, -36], [660, -30]] : [[704, -240, c], [758, -166], [750, -90], [706, 16, c], [676, 16, c], [716, -110]], l), MED)
      + [[616, -232, 612], [662, -240, 660], [710, -230, 708]].map(([x, y, u]) => B(lado([[x, y, 3], [u - 3, -180, 9], [u, -112, 5]], l))).join('') + B(lado([[572, -120, 1], [640, -108, 6], [742, -112, 2]], l)) + contorno(pul, w) + F(pul, l > 0 ? BRI : LUZ) + B(lado([[690, -100, 1], [702, -90, 4], [694, -76, 1]], l), MED);
  },
};
const GRANDE = 1.06; // la mano mide casi lo que la cara, del mentón al pelo
/** Lleva la mano común (`manos.js`) al final del antebrazo sin estirarla. `recta`: la mano queda vertical aunque el antebrazo venga inclinado. */
function marcoMano(base, l, q, { recta = false, hacia = 1 } = {}) {
  const R = REPOSO[base], D = q ? destino(R, q) : R, m = Math.hypot(D.W[0] - D.E[0], D.W[1] - D.E[1]);
  let d = [(D.W[0] - D.E[0]) / m, (D.W[1] - D.E[1]) / m];
  d = recta ? [recta === 'plomo' ? 0 : d[0] * 0.25, d[1] < 0 ? -1 : 1] : gira2(d, D.mano || 0);
  const n = Math.hypot(...d), tam = GRANDE * (q?.tam || 1), x = (d[0] / n) * tam, y = (d[1] / n) * tam;
  return (u, v) => [CX + l * (D.W[0] + x * v - y * u * hacia), D.W[1] + y * v + x * u * hacia];
}
/* Volumen del brazo: la sombra cae a la izquierda del cuadro en los dos brazos. */
const LUZ_BRAZO = {
  abajo: (l) => (l > 0
    ? F(lado([[440, 1300, c], [560, 1440, c], [566, 1580], [560, 1700], [580, 1850], [604, 2000], [618, 2250, c], [560, 2250, c], [500, 1700]], l), MED) + F(lado([[440, 1300, c], [510, 1440, c], [522, 1580], [528, 1690], [540, 1820], [566, 1990], [586, 2150, c], [500, 2000, c]], l), SOM) + B(lado([[560, 1676, 1], [600, 1700, 7], [640, 1690, 1]], l), SOM) + F(lado([[636, 1500], [648, 1570], [636, 1630], [624, 1560]], l), BRI) + F(lado([[676, 1780], [692, 1870], [682, 1970], [666, 1870]], l), BRI) + B(lado([[610, 1760, 1], [630, 1880, 7], [640, 2040, 1]], l), MED)
    : F(lado([[700, 1400, c], [600, 1400, c], [610, 1560], [600, 1690], [630, 1800], [648, 1950], [640, 2250, c], [760, 2250, c], [760, 1700, c]], l), MED) + F(lado([[700, 1400, c], [644, 1400, c], [650, 1560], [634, 1660], [672, 1770], [692, 1890], [680, 2060], [660, 2250, c], [760, 2250, c]], l), SOM) + B(lado([[540, 1690, 1], [580, 1706, 7], [630, 1690, 1]], l), SOM) + B(lado([[590, 1760, 1], [606, 1880, 7], [620, 2040, 1]], l), MED)),
  arriba: (l) => (l > 0
    ? F(lado([[614, 0, c], [650, 100], [650, 220], [648, 340], [640, 450], [610, 560], [560, 680], [470, 820, c], [380, 820, c], [560, 300, c]], l), MED) + F(lado([[606, 80, c], [616, 220], [614, 340], [608, 440], [576, 545], [520, 660], [450, 770, c], [400, 700, c]], l), SOM) + B(lado([[640, 470, 1], [690, 500, 8], [740, 484, 1]], l), SOM) + F(lado([[736, 270], [752, 350], [742, 420], [724, 340]], l), BRI) + B(lado([[686, 120, 1], [700, 230, 7], [696, 340, 1]], l), MED) + F(lado([[700, 590], [706, 640], [668, 730], [662, 670]], l), BRI)
    : F(lado([[702, 0, c], [672, 100], [698, 220], [712, 340], [712, 450], [690, 570], [640, 700], [560, 860, c], [800, 860, c], [820, 200, c]], l), MED) + F(lado([[706, 30, c], [708, 130], [740, 250], [754, 370], [750, 470], [728, 590], [680, 720], [620, 860, c], [840, 860, c], [840, 200, c]], l), SOM) + B(lado([[610, 470, 1], [660, 500, 8], [715, 480, 1]], l), SOM) + B(lado([[646, 120, 1], [652, 230, 7], [646, 340, 1]], l), MED)),
};
const recorte = (id, pts, dentro) => `<clipPath id="${id}"><path d="${P(pts)}"/></clipPath><g clip-path="url(#${id})">${dentro}</g>`;
const SOMBRA = 'opacity=".24"', PLIEGUE = 'opacity=".34"';

export const CAMISETAS = {
  portugal: { ropa: '#C8202F', borde: '#1C8A4B', numero: '#F5C64A', pantalon: '#1C8A4B', media: '#C8202F', vuelta: '#1C8A4B', botin: '#F7F5EF' },
  madrid: { ropa: '#FBFAF6', borde: '#D2A94A', numero: '#23264A', pantalon: '#FBFAF6', media: '#FBFAF6', vuelta: '#D2A94A', botin: '#2B2E45' },
  juventus: { ropa: '#FBFAF6', rayas: '#17181F', borde: '#17181F', numero: '#FBFAF6', filo: '#17181F', pantalon: '#24252F', media: '#24252F', vuelta: '#FBFAF6', botin: '#F7F5EF' },
  united: { ropa: '#D81E2C', borde: '#17181F', numero: '#FBFAF6', pantalon: '#FBFAF6', media: '#24252F', vuelta: '#D81E2C', botin: '#F7F5EF' },
  city: { ropa: '#7CC4EE', borde: '#FBFAF6', numero: '#FBFAF6', filo: '#2B5C86', pantalon: '#FBFAF6', media: '#7CC4EE', vuelta: '#FBFAF6', botin: '#2B2E45' },
  neutra: { ropa: '#A9AEBB', borde: '#7C8292', numero: '#FBFAF6', pantalon: '#7C8292', media: '#A9AEBB', vuelta: '#7C8292', botin: '#2B2E45' },
};
/** En la camiseta a rayas el 7 va sobre un paño negro alineado con las franjas, para que se lea. */
const siete = (C, x, y, e) => `${C.rayas ? `<rect x="${CX - (e > 1 ? 259 : 185)}" y="${y - 62 * e}" width="${e > 1 ? 518 : 370}" height="${524 * e}" fill="${C.rayas}"/>` : ''}<g transform="translate(${x} ${y}) scale(${e}) skewX(-4)"><path d="${P(SIETE)}" fill="${C.numero}" ${C.filo ? `stroke="${C.filo}" stroke-width="26" paint-order="stroke" stroke-linejoin="round"` : ''}/></g>`;
const rayas = (C, cx) => (C.rayas ? [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${cx + i * 148 - 37}" y="560" width="74" height="1700" fill="${C.rayas}"/>`).join('') : '');

/** Suela vista por detrás cuando el talón se levanta al caminar. */
const SUELA = [[150, 4080], [222, 4050], [296, 4080], [318, 4170], [308, 4270], [318, 4370], [290, 4450], [226, 4476], [160, 4450], [134, 4370], [146, 4270], [132, 4170]];
function piernas(id, C, w, detras, qs = []) {
  // La pierna que se levanta queda por delante de la otra en el cuadro.
  const orden = (qs[1]?.suela || 0) > (qs[0]?.suela || 0) ? [-1, 1] : [1, -1];
  return (qs.length ? orden : [-1, 1]).map((l) => con(doblar('pierna', l, qs[l < 0 ? 0 : 1], { z: 170 }), () => {
    const suela = qs[l < 0 ? 0 : 1]?.suela > 0.3;
    const atras = detras && !suela, p = lado(PIERNA, l), m = lado(atras ? MEDIA.map(([x, y, ...z]) => [x, y === 4110 ? 4184 : y, ...z]) : MEDIA, l), b = lado(suela ? SUELA : BOTIN.frente, l);
    // La sombra siempre cae a la izquierda del cuadro: por fuera en una pierna y por dentro en la otra.
    const s = (a, z) => (l > 0 ? [[60, 2700, c], [a + 96, 2700, c], [a + 86, 3000], [a + 78, 3150], [a + 70, 3420], [a + 84, 3760], [a + 92, 4190, c], [60, 4190, c]] : [[420, 2700, c], [z - 40, 2700, c], [z - 72, 3000], [z - 90, 3150], [z - 74, 3420], [z - 118, 3760], [z - 150, 4190, c], [420, 4190, c]]);
    return contorno(p, w) + (atras ? '' : contorno(b, w)) + contorno(m, w) + recorte(`${id}_p${l}`, p, F(p, LUZ) + F(lado(s(100, 350), l), MED) + F(lado(s(52, 398), l), SOM) + F(lado([[60, 2700, c], [420, 2700, c], [420, 2880, c], [240, 2920], [60, 2880, c]], l), SOM)
      + (detras ? B(lado([[170, 3090, 1], [232, 3110, 7], [300, 3090, 1]], l), SOM) : B(lado([[170, 3060, 1], [158, 3110, 8], [196, 3170, 6], [250, 3182, 1]], l), SOM) + B(lado([[290, 3050, 1], [306, 3100, 7], [292, 3160, 1]], l), SOM)))
      + recorte(`${id}_m${l}`, m, F(m, C.media) + F(lado([[60, 3200, c], [420, 3200, c], [420, 3306, c], [230, 3330], [60, 3306, c]], l), C.vuelta) + F(lado(s(74, 376), l), NEG, SOMBRA) + B(lado([[170, 4010, 1], [225, 4030, 10], [276, 4004, 1]], l), NEG, PLIEGUE))
      + (atras ? botaAtras(id, l, C, w) : recorte(`${id}_b${l}`, b, suela ? F(b, '#2A2C3A') + [[180, 4130], [266, 4130], [170, 4210], [276, 4210], [176, 4360], [226, 4400], [274, 4360]].map(([x, y]) => F(lado([[x - 17, y], [x, y - 17], [x + 17, y], [x, y + 17]], l), '#50556E')).join('') : F(b, C.botin) + F(l > 0 ? lado([[130, 4040, c], [206, 4040, c], [214, 4200], [250, 4350, c], [130, 4350, c]], l) : lado([[400, 4040, c], [250, 4040, c], [262, 4190], [320, 4350, c], [420, 4350, c]], l), NEG, SOMBRA) + F(lado([[130, 4306, c], [280, 4320], [410, 4300, c], [410, 4350, c], [130, 4350, c]], l), T)
        + [4130, 4166, 4202].map((y, i) => B(lado([[196 + i * 16, y, 5], [240 + i * 18, y + 8, 9], [282 + i * 22, y - 4, 5]], l), C.botin === '#F7F5EF' ? T : '#F7F5EF')).join('')));
  })).join('');
}
function pantalon(id, C, w, cx, qs = []) {
  return con(qs.length ? doblarPantalon(qs, cx) : null, () => { const p = simetrica(PANTALON, cx); return contorno(p, w) + recorte(`${id}_s`, p, F(p, C.pantalon) + F([[cx - 440, 2000, c], [cx - 296, 2000, c], [cx - 300, 2400], [cx - 316, 2860, c], [cx - 440, 2860, c]], NEG, SOMBRA) + F([[cx - 10, 2400, c], [cx + 20, 2400, c], [cx + 118, 2600], [cx + 128, 2860, c], [cx - 10, 2860, c]], NEG, SOMBRA) + F([[cx - 440, 2100, c], [cx + 440, 2100, c], [cx + 440, 2190, c], [cx, 2262], [cx - 440, 2200, c]], NEG, SOMBRA)
    + B([[cx, 2200, 2], [cx - 4, 2330, 9], [cx, 2440, 12]]) + B([[cx + 20, 2420, 1], [cx + 120, 2480, 10], [cx + 230, 2470, 1]], NEG, PLIEGUE) + B([[cx - 20, 2420, 1], [cx - 130, 2490, 10], [cx - 240, 2480, 1]], NEG, PLIEGUE) + B([[cx + 330, 2300, 1], [cx + 350, 2520, 9], [cx + 340, 2760, 1]], NEG, PLIEGUE)); });
}

const memo = new Map(), cabezas = new Map();
const guardar = (m, k, f, tope = 80) => { if (!m.has(k)) { if (m.size > tope) m.clear(); m.set(k, f()); } return m.get(k); };
const huella = (s) => { let h = 7; for (const c2 of s) h = (h * 31 + c2.charCodeAt(0)) % 2147483647; return h.toString(36); };

/** Cabeza de espaldas para siluetas de otros jugadores: nunca la de Cristiano. variante: 'corto' | 'rizado' | 'largo' | 'rapado'. */
export function nuca(variante = 'corto', w = 14, piel = MED, pelo = '#3A2A20') {
  const craneo = [[463, 92], [560, 116], [612, 200], [618, 320], [606, 430], [566, 540], [463, 575], [360, 540], [320, 430], [308, 320], [314, 200], [366, 116]];
  const mata = {
    corto: [[463, 74], [566, 100], [628, 190], [634, 330], [606, 450], [540, 500], [463, 510], [386, 500], [320, 450], [292, 330], [298, 190], [360, 100]],
    rizado: [[463, 50], [540, 58], [606, 96], [648, 170], [660, 260], [646, 350], [616, 440], [546, 500], [463, 514], [380, 500], [310, 440], [280, 350], [266, 260], [278, 170], [320, 96], [386, 58]],
    largo: [[463, 66], [576, 96], [640, 190], [650, 340], [652, 480], [636, 610], [588, 668], [520, 650], [463, 672], [406, 650], [338, 668], [290, 610], [274, 480], [276, 340], [286, 190], [350, 96]],
    rapado: [[463, 86], [562, 110], [616, 196], [622, 320], [604, 410], [463, 440], [322, 410], [304, 320], [310, 196], [364, 110]],
  }[variante];
  const orejas = [-1, 1].map((l) => lado([[150, 330], [186, 316], [192, 380], [172, 440], [146, 450]], l, 463)), cuello = [[330, 480, c], [596, 480, c], [604, 640], [640, 790, c], [286, 790, c], [322, 640]];
  return contorno(cuello, w) + F(cuello, piel) + F([[320, 480, c], [420, 480, c], [410, 790, c], [280, 790, c]], NEG, SOMBRA) + orejas.map((o) => contorno(o, w) + F(o, piel)).join('') + contorno(craneo, w) + F(craneo, piel) + contorno(mata, w) + F(mata, pelo)
    + (variante === 'largo' ? B([[330, 330, 4], [463, 352, 22], [596, 330, 4]], '#F7F5EF') : '') + B([[400, 160, 1], [380, 260, 10], [388, 400, 1]], '#ffffff', 'opacity=".16"') + B([[500, 130, 1], [530, 240, 12], [520, 420, 1]], '#ffffff', 'opacity=".16"');
}

/**
 * Dibuja al jugador completo. Devuelve svg en unidades de la cabeza.
 * retrato: en primer plano el actor «cristiano» es la cabeza, porque el resto del cuerpo sigue fuera de cuadro
 * equipo: clave de CAMISETAS · cara: vista de CABEZAS, o 'silueta' (nuca genérica, con `variante`) · tinta: grosor del contorno (más grueso de lejos)
 * pose: 'abajo' | 'arriba' | objeto de POSES: { base, brazos: [izq, der], sobre: [bool, bool], piernas: [izq, der], tronco, hombros }
 * giroCabeza: grados alrededor del cuello · parpado: 1 abierto, 0 cerrado · piernas/numero: false para no dibujarlos · dorsal: '7' o texto
 */
export function jugador({ equipo = 'portugal', cara = 'seria', pose = 'abajo', tinta = 10, giroCabeza = 0, parpado = 1, piernas: conPiernas = true, numero = true, variante = 'corto', dorsal = '7', pelo, piel, retrato = false } = {}) {
  const po = typeof pose === 'string' ? { base: pose } : pose, clave = JSON.stringify([equipo, cara, po, tinta, conPiernas, numero, variante, dorsal, pelo, piel]);
  const { bajo, tronco: alto, cabeza } = guardar(memo, clave, () => armar(huella(clave), { equipo, cara, pose: po, tinta, conPiernas, numero, variante, dorsal, pelo, piel }));
  const detras = cara === 'espaldas' || cara === 'silueta', k = Math.max(0.1, parpado);
  const ojos = parpado >= 1 || detras ? cabeza : cabeza.replace('<g id="ojo_izq">', `<g transform="translate(0 ${(418 * (1 - k)).toFixed(1)}) scale(1 ${k.toFixed(3)})">`).replace('<g id="ojo_der">', `<g transform="translate(0 ${(420 * (1 - k)).toFixed(1)}) scale(1 ${k.toFixed(3)})">`);
  const inclina = po.tronco || 0;
  return `<g data-vc-personaje="${cara === 'silueta' ? 'silueta' : 'cristiano'}">${bajo}<g transform="rotate(${inclina.toFixed(2)} 446 2120)">${alto}<g transform="rotate(${(giroCabeza - inclina * 0.75).toFixed(2)} ${detras ? 463 : 455} 640)"${detras ? '' : ' data-vc-rostro="cristiano"'}${retrato ? ' data-vc-actor="cristiano"' : ''}>${ojos}</g></g></g>`;
}
function armar(marca, { equipo, cara, pose: po, tinta: w, conPiernas, numero, variante, dorsal, pelo, piel }) {
  const pose = po.base || 'abajo', bz = po.brazos || [], pn = po.piernas || [], sobre = po.sobre || [];
  const C = CAMISETAS[equipo], silueta = cara === 'silueta', detras = cara === 'espaldas' || silueta, id = `r5_${marca}`, espejo = cara === 'espejo';
  const propio = (s) => s.replace(/(id="|url\(#)([ceg]\w+?)("|\))/g, (m, a, b, z) => (/^(c[A-Z]|es[CN])/.test(b) ? `${a}k${w}_${b}${z}` : m)).replace(/stroke-width="9"/g, `stroke-width="${w}"`);
  const [defs, cuello, cabeza] = silueta ? ['', '', nuca(variante, w, piel, pelo)] : guardar(cabezas, `${cara}${w}`, () => CABEZAS[cara].map(propio));
  const voltea = (s) => (espejo ? `<g transform="matrix(-1 0 0 1 910 0)">${s}</g>` : s);
  const dx = detras ? 17 : espejo ? 18 : 0, mueve = (s) => (dx ? `<g transform="translate(${dx} 0)">${s}</g>` : s); // el cuello de la nuca y del espejo está algo más a la derecha
  const q = (l) => bz[l < 0 ? 0 : 1], de = (l) => q(l)?.base || pose, alto1 = (l) => de(l) === 'arriba', brazo = (l, f) => con(doblar(de(l), l, q(l)), f), manga = (l, f) => con(doblar(de(l), l, q(l), { manga: true }), f);
  const mg = [-1, 1].map((l) => lado(q(l)?.sisa ? MANGA_SISA : MANGA[de(l)], l));
  const bajo = mueve(conPiernas ? piernas(id, C, w, detras, pn) + pantalon(id, C, w, CX, pn) : '');
  /** Mano al final de cada brazo: el puño en alto es propio; las demás salen de `manos.js`. */
  const manoDe = (l) => { const b = de(l), h = q(l) || {}; if (b === 'arriba' && !h.agarra && !h.tipo) return null; return h.agarra ? mano('agarra', marcoMano(b, l, h, { recta: true, hacia: h.agarra }), w, { pulgar: false, brazo: l * h.agarra * (b === 'arriba' ? -1 : 1), oscura: l < 0 }) : mano(h.tipo || po.mano || 'suelta', marcoMano(b, l, h, { recta: h.recta || false, hacia: h.hacia || 1 }), w, { pulgar: (h.tipo || po.mano) !== 'cintura', brazo: l * (h.hacia || 1) * (b === 'arriba' ? -1 : 1), oscura: l < 0 }); };
  let s = defs;
  s += mueve([-1, 1].map((l) => brazo(l, () => { const arriba = alto1(l), b = lado(BRAZO[de(l)], l), sin = sobre[l < 0 ? 0 : 1] || po.sinManos, m = sin ? null : manoDe(l); return contorno(b, w) + (sin ? '' : m ? m.borde : MANO.arriba(l, w)) + recorte(`${id}_a${l}`, b, F(b, LUZ) + LUZ_BRAZO[de(l)](l) + F(lado(arriba ? [[440, 600, c], [560, 650], [740, 790, c], [690, 850, c], [560, 740], [420, 700, c]] : [[430, 1440, c], [570, 1474], [710, 1430, c], [710, 1500, c], [580, 1540], [430, 1520, c]], l), SOM)) + (m ? m.piel : ''); })).join(''));
  // Piel del trapecio detrás del cuello: lo continúa hasta la camiseta.
  s += voltea(cuello);
  const y0 = cara === 'grito' ? 785 : 749; // al gritar baja el mentón y con él la sombra del cuello
  if (!detras) s += mueve(F([[300, y0, c], [592, y0, c], [610, 860, c], [CX, 900], [282, 860, c]], MED) + F([[300, 749, c], [318, 749, c], [352, 800], [400, 838], [430, 862, c], [300, 862, c]], SOM) + B([[386, 806, 1], [412, 832, 6], [436, 838, 1]], SOM) + B([[520, 806, 1], [490, 832, 6], [462, 838, 1]], SOM));
  if (silueta) s += cabeza;
  // Camiseta: primero todo el contorno, luego los rellenos, para que manga y torso sean una sola prenda.
  const bajoCuello = detras ? [] : [[CX + 148, 752, c], [CX + 124, 800], [CX + 88, 838], [CX + 45, 858], [CX, 862], [CX - 45, 858], [CX - 88, 838], [CX - 124, 800], [CX - 148, 752, c]];
  const corte = detras ? [[CX + 176, 744, c], [CX + 100, 764], [CX, 770], [CX - 100, 764], [CX - 176, 744, c]] : bajoCuello;
  const tela = [...corte, ...lado(TORSO[de(-1)].slice(2, -1), -1), [CX, TORSO[pose].at(-1)[1]], ...lado(TORSO[de(1)].slice(2, -1), 1).reverse()];
  const F2 = (l) => (alto1(l)
    ? B(lado([[300, 900, 1], [372, 1010, 10], [418, 1180, 9], [430, 1310, 2]], l), T, 'opacity=".8"') + manga(l, () => B(lado([[430, 800, 1], [450, 900, 14], [430, 1010, 1]], l), NEG, PLIEGUE) + B(lado([[560, 740, 1], [540, 850, 12], [490, 960, 1]], l), NEG, PLIEGUE))
    : B(lado([[398, 900, 1], [428, 1000, 5], [434, 1160, 9], [432, 1300, q(l) ? 3 : 11], ...(q(l) ? [] : [[440, 1440, 4]])], l), T, 'opacity=".85"') + manga(l, () => B(lado([[470, 1250, 1], [540, 1300, 12], [610, 1290, 1]], l), NEG, PLIEGUE) + B(lado([[480, 1360, 1], [560, 1400, 10], [640, 1380, 1]], l), NEG, PLIEGUE)));
  const bandaManga = (l) => (alto1(l) ? [[440, 606, c], [470, 606, c], [584, 650], [720, 790, c], [672, 838, c], [560, 722], [440, 660, c]] : [[430, 1412, c], [566, 1420], [710, 1384, c], [710, 1460, c], [570, 1490], [430, 1480, c]]).map((p) => [CX + l * p[0], ...p.slice(1)]);
  /** Rayas de la manga como polígonos: así se doblan con el brazo. */
  const rayasManga = (l) => { if (!C.rayas) return ''; const a = ((l * (alto1(l) ? 34 : -9)) * Math.PI) / 180, px = CX + l * 430; return [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((i) => { const x = CX + i * 148 - 37; return F([[x, 560], [x + 74, 560], [x + 74, 1700], [x, 1700]].map(([u, v]) => [px + (u - px) * Math.cos(a) - (v - 900) * Math.sin(a), 900 + (u - px) * Math.sin(a) + (v - 900) * Math.cos(a), c]), C.rayas); }).join(''); };
  let k = contorno(tela, w) + [-1, 1].map((l, i) => manga(l, () => contorno(mg[i], w))).join('');
  k += [-1, 1].map((l, i) => manga(l, () => recorte(`${id}_g${l}`, mg[i], F(mg[i], C.ropa) + rayasManga(l) + F(bandaManga(l), C.borde)
    + (l > 0 ? F(lado(alto1(l) ? [[250, 860, c], [470, 600, c], [520, 640, c], [420, 830], [380, 1000, c]] : [[400, 1100, c], [500, 1180], [520, 1500, c], [400, 1500, c]], l), NEG, SOMBRA) : F(lado(alto1(l) ? [[720, 780, c], [600, 700, c], [560, 880], [470, 1040], [400, 1340, c], [720, 1200, c]] : [[720, 900, c], [570, 900, c], [600, 1100], [612, 1500, c], [740, 1500, c]], l), NEG, SOMBRA))))).join('');
  const pecho = detras
    ? B([[CX - 300, 960, 1], [CX - 150, 985, 8], [CX, 988, 8], [CX + 150, 985, 8], [CX + 300, 960, 1]], NEG, PLIEGUE) + B([[CX, 1620, 1], [CX + 4, 1800, 10], [CX, 2020, 1]], NEG, PLIEGUE)
    : B([[CX - 350, 1330, 1], [CX - 230, 1392, 13], [CX - 80, 1384, 1]], NEG, PLIEGUE) + B([[CX + 350, 1330, 1], [CX + 230, 1392, 13], [CX + 80, 1384, 1]], NEG, PLIEGUE) + F([[CX - 230, 800, c], [CX + 230, 800, c], [CX + 120, 912], [CX, 944], [CX - 150, 930]], NEG, SOMBRA);
  const cifra = dorsal === '7' ? siete(C, CX + (detras ? 0 : 6), po.cifra?.[0] ?? (detras ? 1050 : pose === 'arriba' ? 985 : 1040), po.cifra?.[1] ?? (detras ? 1.5 : pose === 'arriba' ? 0.8 : 0.86)) : `<text x="${CX}" y="1640" font-size="760" text-anchor="middle" font-family="'Bricolage Grotesque','Montserrat',sans-serif" font-weight="800" fill="${C.numero}" data-vc-ambiente="letrero">${dorsal}</text>`;
  const antebrazo = (l) => { const u = [[666, 1450, c], [668, 1480], [660, 1610], [690, 1720], [716, 1850], [712, 1980], [690, 2120], [677, 2225], [666, 2250, c], [598, 2250, c], [586, 2225], [572, 2110], [545, 1960], [522, 1820], [512, 1690], [488, 1560], [472, 1456, c]]; return lado(u, l); };
  const encima = [-1, 1].filter((l) => sobre[l < 0 ? 0 : 1]);
  const sombraBrazo = encima.map((l) => brazo(l, () => `<g transform="translate(-26 46)" opacity=".26">${F(antebrazo(l), NEG)}${manoDe(l).forma.map((p) => `<path d="${curva(p)}" fill="${NEG}"/>`).join('')}</g>`)).join('');
  k += recorte(`${id}_t`, tela, F(tela, C.ropa) + rayas(C, CX) + F([[CX - 480, 760, c], [CX - 400, 880, c], [CX - 318, 1080], [CX - 300, 1300], [CX - 262, 1600], [CX - 236, 1850], [CX - 260, 2200, c], [CX - 480, 2200, c]], NEG, SOMBRA) + pecho
    + (numero ? cifra : '')
    + B([[CX + 380, 1560, 1], [CX + 250, 1660, 13], [CX + 120, 1680, 1]], NEG, PLIEGUE) + B([[CX + 384, 1740, 1], [CX + 270, 1800, 12], [CX + 170, 1800, 1]], NEG, PLIEGUE) + B([[CX - 380, 1600, 1], [CX - 250, 1720, 13], [CX - 130, 1750, 1]], NEG, PLIEGUE) + B([[CX - 384, 1850, 1], [CX - 280, 1930, 12], [CX - 160, 1940, 1]], NEG, PLIEGUE)
    + B([[CX - 390, 2098, 5], [CX, 2136, 6], [CX + 390, 2098, 5]], NEG, PLIEGUE) + sombraBrazo);
  k += F2(-1) + F2(1);
  // Cuello de la prenda.
  const aro = detras ? [[-152, 700, c], [-90, 722], [0, 728], [90, 722], [152, 700, c], [184, 752, c], [100, 778], [0, 786], [-100, 778], [-184, 752, c]].map(([x, ...r]) => [CX + x, ...r]) : null;
  const banda = detras ? aro : [...lado(CUELLO_CAMISETA.ext, 1).reverse(), ...lado(CUELLO_CAMISETA.ext.slice(1), -1), ...lado(CUELLO_CAMISETA.int.slice(1), -1), ...lado(CUELLO_CAMISETA.int.slice(1, -1), 1).reverse()];
  k += contorno(banda, w * 0.8) + F(banda, C.borde) + (detras ? '' : recorte(`${id}_c`, banda, F([[CX - 200, 740, c], [CX - 90, 740, c], [CX - 60, 920, c], [CX - 200, 920, c]], NEG, SOMBRA)));
  // Antebrazos que pasan por delante del pecho o de la cintura: salen del borde de la manga.
  k += encima.map((l) => brazo(l, () => { const b = antebrazo(l), m = manoDe(l); return contorno(b, w) + m.borde + recorte(`${id}_e${l}`, b, F(b, LUZ) + LUZ_BRAZO.abajo(l) + F(lado([[430, 1440, c], [570, 1474], [710, 1430, c], [710, 1490, c], [580, 1530], [430, 1510, c]], l), SOM)) + m.piel; })).join('');
  s += mueve(k);
  return { bajo, tronco: s, cabeza: silueta ? '' : voltea(cabeza) };
}

/** Solo las piernas vistas por detrás, en las unidades del dibujo: para quien se sienta de espaldas y las deja al otro lado de la banca. */
export const piernasEspaldas = (equipo, tinta, pn) => armar(huella(`pe${equipo}${tinta}${JSON.stringify(pn)}`), { equipo, cara: 'espaldas', pose: { base: 'abajo', piernas: pn }, tinta, conPiernas: true, numero: false, variante: 'corto', dorsal: '7' }).bajo;

/* ------------------------------------------------------------------ poses */
/** Altura de la suela más baja con esa pose: para apoyar al jugador en el suelo. */
export const suelo = (pose) => Math.max(...[0, 1].map((i) => { const q = pose?.piernas?.[i]; if (!q) return 4335; const D = destino(REPOSO.pierna, q); return D.W[1] + 275 * (q.suela > 0.3 ? 1.2 : 1); }));
/** Paso de espaldas. `f` en vueltas: 0 y 0.5 son los dos contactos. */
export function pasoEspaldas(f) {
  const pierna = (g0) => { const a = g0 * Math.PI * 2, av = Math.cos(a), alza = Math.max(0, -Math.sin(a)); // av = +1 adelante (lejos), -1 atrás (cerca)
    return { a: -2.5 + alza * 2.5, c: alza * 3, s1: 1 - 0.05 * Math.max(0, av) - 0.03 * alza, s2: 1 - 0.05 * Math.max(0, av) - 0.4 * alza, suela: alza }; };
  const brazo = (g0) => { const av = Math.cos(g0 * Math.PI * 2), d = Math.max(0, av), t = Math.max(0, -av); return { a: 5 + 5 * t - 1 * d, c: -5 * t - 16 * d, s1: 1 - 0.08 * d, s2: 1 - 0.3 * d + 0.02 * t, mano: -6 * d }; };
  return { base: 'abajo', brazos: [brazo(f + 0.5), brazo(f)], piernas: [pierna(f), pierna(f + 0.5)], tronco: 1.6 * Math.sin(f * Math.PI * 2) };
}
const mzc = (a, b, p) => a + (b - a) * p;
/** Celebración de espaldas. p: 0 en el aire (brazos altos y piernas recogidas), 1 plantado; `golpe` hunde las rodillas al caer. */
export const celebraEspaldas = (p, golpe = 0) => ({ base: 'abajo', tronco: 0,
  brazos: [-1, 1].map((l) => ({ a: mzc(56, 27, p) + golpe * 6, c: mzc(26, 7, p), s1: 0.98, s2: mzc(0.9, 0.99, p), mano: mzc(10, 16, p), tipo: 'abierta', hacia: -1 })),
  piernas: [-1, 1].map((l) => ({ a: mzc(12 + l * 3, 17, p) + golpe * 5, c: mzc(-15, -2, p) - golpe * 10, s1: mzc(0.86, 1, p) - golpe * 0.05, s2: mzc(0.72 + l * 0.05, 1, p) - golpe * 0.05, mano: mzc(8, -9, p) })) });
export const POSES = {
  /** Brazos cruzados: el derecho del cuadro pasa por delante; la mano `tapada` queda escondida bajo él. */
  cruzados: (r = 0) => ({ base: 'abajo', sobre: [true, true], mano: 'posada', cifra: [965, 0.78], brazos: [{ codo: [580, 1560 + r], muneca: [-120, 1440 + r], mano: 14 }, { codo: [565, 1590 + r], muneca: [-165, 1415 + r], mano: 4 }], tronco: 0 }),
  /** Manos en la cintura: llegan por el costado, los dedos rodean la cadera por delante y el pulgar queda detrás. Un brazo va más alto y abierto que el otro. */
  jarras: (r = 0) => ({ base: 'abajo', sobre: [true, true], mano: 'cintura', brazos: [{ codo: [812, 1520 + r], muneca: [512, 1812 + r], mano: -24 }, { codo: [868, 1590 + r], muneca: [526, 1856 + r], mano: -12 }], tronco: 0 }),
  /** Lo mismo visto por detrás: las manos rodean la cadera por delante y el cuerpo las tapa. */
  jarrasEspaldas: (r = 0) => ({ base: 'abajo', sinManos: true, brazos: [-1, 1].map(() => ({ codo: [840, 1560 + r], muneca: [330, 1880 + r] })), tronco: 0 }),
  /** Manos a la espalda, peso en una pierna y hombros algo ladeados. */
  atras: (r = 0) => ({ base: 'abajo', sinManos: true, brazos: [{ codo: [680, 1650 + r], muneca: [310, 2010 + r] }, { codo: [640, 1665 + r], muneca: [300, 2030 + r] }], piernas: [{ a: 2, mano: -2 }, { a: 12, c: -9, mano: -6, s2: 1.02 }], tronco: 3 }),
};

/** Brazo que llega a un punto del cuadro: devuelve codo y muñeca para `brazos`. `jug` = {x, y, e, piernas} de un jugador puesto con dePie. */
export function alcanza(l, base, jug, [px, py], { fuera = 1, resto = 118 } = {}) {
  const uy = suelo({ piernas: jug.piernas }) - (jug.y - py) / jug.e, ux = (l * (px - jug.x)) / jug.e, R = REPOSO[base], S = R.S;
  const A = Math.hypot(R.E[0] - S[0], R.E[1] - S[1]), L2 = Math.hypot(R.W[0] - R.E[0], R.W[1] - R.E[1]);
  const d0 = Math.hypot(ux - S[0], uy - S[1]) || 1, d = Math.min(d0, (A + L2 + resto) * 0.985), k = d0 / d, B2 = L2 + resto;
  const cosA = Math.max(-1, Math.min(1, (A * A + d * d - B2 * B2) / (2 * A * d))), h = A * Math.sqrt(1 - cosA * cosA), v = [(ux - S[0]) / d0, (uy - S[1]) / d0], n = v[1] < 0 || base === 'arriba' ? [-v[1], v[0]] : [v[1], -v[0]];
  const codo = [S[0] + (v[0] * A * cosA) * k + n[0] * h * fuera, S[1] + (v[1] * A * cosA) * k + n[1] * h * fuera], z = Math.hypot(ux - codo[0], uy - codo[1]) || 1, q = Math.max(0, 1 - resto / z);
  return { base, codo, muneca: [codo[0] + (ux - codo[0]) * q, codo[1] + (uy - codo[1]) * q] };
}

/* ------------------------------------------------------------------ camiseta colgada */
/** Camiseta vacía en su percha, vista por la espalda. (0,0) = punto donde el gancho toca la barra; mide unas 1200 × 1400 unidades. `mece` en grados.
 * La tela solo se apoya en la percha: de ahí los hombros caen blandos, las mangas cuelgan y los pliegues bajan hasta un bajo ondulado. */
export function camisetaColgada(equipo, { tinta: w = 14, mece = 0 } = {}) {
  const C = CAMISETAS[equipo], id = `cc_${equipo}_${w}`, Y = 330, f = (x) => x + 446;
  // Proporción de camiseta de fútbol: del cuello hacia fuera se ensancha, y de los hombros abajo se acorta; la onda del bajo queda suave.
  const ancha = (x) => (Math.abs(x) <= 150 ? x : Math.sign(x) * (150 + (Math.abs(x) - 150) * 1.42)), corta = (y) => { const v = y > 1380 ? 1442 + (y - 1442) * 0.55 : y; return v < 150 ? v : 150 + (v - 150) * 0.7; };
  const a = (pts) => pts.map(([x, y, ...z]) => [f(ancha(x)), corta(y) + Y, ...z]), M = (l, pts) => a(pts.map(([x, y, ...z]) => [l * x, y, ...z]));
  const torso = a([[-150, 0, c], [0, 46], [150, 0, c], [240, 32], [316, 78], [352, 150], [346, 300], [326, 460], [334, 660], [322, 880], [342, 1100], [366, 1420, c], [318, 1452], [262, 1424], [206, 1420], [146, 1464], [84, 1470], [28, 1430], [-34, 1426], [-92, 1466], [-156, 1474], [-214, 1434], [-268, 1430], [-316, 1460], [-362, 1426, c], [-340, 1130], [-320, 900], [-336, 680], [-322, 470], [-344, 300], [-350, 150], [-314, 78], [-240, 32]]);
  // Por debajo del bajo asoma el revés de la tela en cada onda.
  const reves = a([[-356, 1380, c], [356, 1380, c], [350, 1440], [262, 1462], [200, 1456], [28, 1466], [-40, 1462], [-214, 1468], [-270, 1462], [-350, 1440]]);
  const MANGA_C = { 1: [[262, 44, c], [318, 78], [372, 142], [414, 250], [440, 390], [462, 540], [470, 668, c], [432, 700], [396, 690], [352, 716], [312, 700, c], [300, 560], [312, 420], [300, 260]], '-1': [[262, 44, c], [318, 78], [366, 146], [402, 256], [424, 400], [452, 560], [448, 694, c], [410, 712], [366, 700], [330, 730], [292, 708, c], [290, 560], [304, 420], [296, 260]] };
  const BANDA = [[270, 640, c], [330, 664], [396, 634], [480, 610, c], [490, 750, c], [270, 760, c]];
  const pliegue = (pts, o = 0.2) => F(a(huellaPincel(pts)), NEG, `opacity="${o}"`), raya = (pts, o = 0.55) => B(a(pts), T, `opacity="${o}"`);
  const manga = (l) => { const m = M(l, MANGA_C[l]);
    return contorno(m, w) + recorte(`${id}_m${l}`, m, F(m, C.ropa) + (C.rayas ? [300, 448].map((x) => F(M(l, [[x - 20, 0, c], [x + 40, 0, c], [x + 60, 800, c], [x - 10, 800, c]]), C.rayas)).join('') : '') + F(M(l, BANDA), C.borde)
      + (l < 0 ? F(M(l, [[340, 60, c], [500, 60, c], [500, 800, c], [392, 800, c], [398, 560], [372, 360]]), NEG, SOMBRA) : F(M(l, [[250, 60, c], [292, 60, c], [330, 300], [346, 520], [350, 800, c], [250, 800, c]]), NEG, SOMBRA))
      + F(M(l, huellaPincel([[322, 100, 2], [366, 300, 20], [384, 500, 34], [392, 730, 40]])), NEG, 'opacity=".16"') + B(M(l, [[330, 120, 1], [372, 300, 7], [388, 470, 1]]), T, 'opacity=".45"')); };
  const gancho = `M446 ${Y - 40} V 96 C446 40 520 40 516 -10 C512 -62 430 -66 412 -16`, percha = [[446, Y - 130], [580, Y - 66], [812, Y + 56, c], [790, Y + 102, c], [446, Y - 10], [102, Y + 102, c], [80, Y + 56, c], [312, Y - 66]];
  const interior = a([[-152, -4, c], [-80, -34], [0, -42], [80, -34], [152, -4, c], [90, 34], [0, 48], [-90, 34]]);
  return `<g transform="rotate(${mece.toFixed(2)})"><g transform="translate(-446 0)"><path d="${gancho}" fill="none" stroke="${T}" stroke-width="${22 + w}" stroke-linecap="round"/><path d="${gancho}" fill="none" stroke="#C9CCD8" stroke-width="22" stroke-linecap="round"/>${contorno(percha, w)}${F(percha, '#A9713F')}`
    + contorno(reves, w) + F(reves, C.ropa) + F(reves, NEG, 'opacity=".5"') + contorno(torso, w) + recorte(id, torso, F(torso, C.ropa) + `<g transform="translate(0 ${Y - 700})">${rayas(C, CX)}</g>` + siete(C, CX - 4, Y + 250, 1.4)
      + F(a([[-480, 0, c], [-300, 0, c], [-262, 300], [-268, 700], [-236, 1100], [-262, 1500, c], [-480, 1500, c]]), NEG, SOMBRA)
      // Pliegues: nacen en los extremos de la percha y en el cuello, y mueren en las ondas del bajo.
      + pliegue([[292, 90, 2], [262, 420, 22], [246, 900, 46], [262, 1450, 74]]) + pliegue([[120, 60, 2], [112, 420, 14], [70, 900, 38], [28, 1450, 78]], 0.17) + pliegue([[-130, 60, 2], [-140, 460, 16], [-190, 900, 36], [-214, 1450, 74]], 0.17)
      + pliegue([[-270, 80, 2], [-180, 230, 26], [-40, 300, 2]], 0.18) + pliegue([[280, 84, 2], [190, 210, 24], [60, 270, 2]], 0.18)
      + raya([[284, 110, 1], [250, 420, 7], [232, 760, 1]], 0.4) + raya([[226, 960, 1], [226, 1200, 9], [244, 1420, 2]]) + raya([[56, 860, 1], [36, 1150, 9], [10, 1420, 2]]) + raya([[-204, 900, 1], [-226, 1180, 9], [-234, 1420, 2]]) + raya([[-262, 104, 1], [-180, 214, 7], [-80, 270, 1]], 0.4) + raya([[270, 104, 1], [196, 196, 7], [100, 250, 1]], 0.4)
      + B(a([[-350, 1384, 5], [-262, 1392, 6], [-156, 1430, 6], [-34, 1388, 6], [84, 1430, 6], [206, 1384, 6], [318, 1412, 5], [360, 1384, 5]]), NEG, PLIEGUE))
    + `${manga(1)}${manga(-1)}${contorno(interior, w * 0.8)}${F(interior, C.borde)}${F(a([[-120, -2, c], [0, -24], [120, -2, c], [70, 22], [0, 30], [-70, 22]]), NEG, 'opacity=".45"')}</g></g>`;
}
