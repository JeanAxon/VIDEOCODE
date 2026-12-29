// Cuerpo atlético dibujado en las MISMAS unidades que la cabeza aprobada (centro del cuello en x = 446, mentón en y = 694).
// La cabeza no se toca: aquí solo se continúa su cuello. Luz desde la derecha, igual que en la cara; tres tonos planos.
import { CABEZAS } from './cabezas.js';

const LUZ = '#E8AE84', MED = '#CC8A60', SOM = '#9E603D', BRI = '#F2C19A', T = '#17100f', CX = 446, c = 1;
const r1 = (v) => Math.round(v * 10) / 10;
/** Curva suave por puntos; un tercer valor marca esquina. */
export function P(pts) {
  const tramo = (p, cerrada) => {
    const m = p.length, q = cerrada ? (i) => p[(i + m) % m] : (i) => p[Math.max(0, Math.min(m - 1, i))]; let o = '';
    if (m === 2 && !cerrada) return `L${r1(p[1][0])} ${r1(p[1][1])}`;
    for (let i = 0; i < (cerrada ? m : m - 1); i += 1) { const [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; o += `C${r1(b[0] + (d[0] - a[0]) / 6)} ${r1(b[1] + (d[1] - a[1]) / 6)} ${r1(d[0] - (e[0] - b[0]) / 6)} ${r1(d[1] - (e[1] - b[1]) / 6)} ${r1(d[0])} ${r1(d[1])}`; }
    return o;
  };
  const k = pts.findIndex((p) => p.length > 2);
  if (k < 0) return `M${pts[0][0]} ${pts[0][1]}${tramo(pts, true)}Z`;
  const p = [...pts.slice(k), ...pts.slice(0, k), pts[k]]; let o = `M${p[0][0]} ${p[0][1]}`, ini = 0;
  for (let i = 1; i < p.length; i += 1) if (p[i].length > 2 || i === p.length - 1) { o += tramo(p.slice(ini, i + 1)); ini = i; }
  return `${o}Z`;
}
const F = (pts, color, extra = '') => `<path d="${P(pts)}" fill="${color}" ${extra}/>`;
/** Trazo de pincel: (x, y, ancho). */
const B = (pts, color = T, extra = '') => {
  const L = [], R = [];
  pts.forEach(([x, y, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; L.push([x - (dy / m) * w / 2, y + (dx / m) * w / 2]); R.push([x + (dy / m) * w / 2, y - (dx / m) * w / 2]); });
  for (const l of [L, R]) { l[0].push(c); l[l.length - 1].push(c); }
  return F([...L, ...R.reverse()], color, extra);
};
/** Coordenadas relativas al centro; l = 1 lado derecho del cuadro, -1 el izquierdo. */
const lado = (pts, l, cx = CX) => pts.map((p) => [cx + l * p[0], ...p.slice(1)]);
const simetrica = (m, cx = CX) => [...lado(m, 1, cx), ...lado([...m].reverse(), -1, cx)];
const contorno = (pts, w) => `<path d="${P(pts)}" fill="${T}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round"/>`;

/* ------------------------------------------------------------------ siluetas */
const BRAZO = {
  abajo: [[380, 960, c], [560, 1000], [628, 1160], [655, 1330], [668, 1480], [660, 1610], [690, 1720], [716, 1850], [712, 1980], [690, 2120], [676, 2250, c], [588, 2250, c], [572, 2110], [545, 1960], [522, 1820], [512, 1690], [488, 1560], [468, 1420], [440, 1290, c]],
  arriba: [[330, 900, c], [420, 800], [505, 660], [560, 540], [590, 430], [588, 320], [588, 200], [604, 90], [614, 0, c], [702, 0, c], [728, 100], [762, 220], [782, 340], [790, 450], [776, 560], [735, 680], [672, 830], [585, 1010], [500, 1190], [430, 1290, c]],
};
const MANGA = {
  abajo: [[320, 852, c], [424, 880], [530, 928], [606, 1010], [650, 1140], [676, 1290], [692, 1440, c], [570, 1474], [448, 1466, c], [436, 1380], [425, 1290, c], [380, 1100]],
  arriba: [[196, 800, c], [270, 808], [344, 786], [402, 736], [446, 676], [476, 625, c], [570, 672], [694, 794, c], [650, 900], [580, 1040], [500, 1190], [428, 1330, c], [360, 1100]],
};
const TORSO = {
  abajo: [[0, 780, c], [150, 780, c], [182, 766, c], [240, 816], [320, 852], [400, 880, c], [432, 1100], [430, 1290], [416, 1450], [392, 1620], [378, 1780], [380, 1950], [396, 2130, c], [200, 2168], [0, 2176, c]],
  arriba: [[0, 780, c], [150, 780, c], [182, 766, c], [200, 806, c], [320, 880], [400, 990], [432, 1140], [432, 1300], [414, 1450], [388, 1620], [374, 1780], [376, 1950], [390, 2100, c], [200, 2140], [0, 2148, c]],
};
const CUELLO_CAMISETA = { ext: [[0, 905], [60, 899], [118, 872], [158, 828], [186, 764, c], [148, 752, c]], int: [[148, 752, c], [124, 800], [88, 838], [45, 858], [0, 862]] };
const PANTALON = [[0, 2040, c], [372, 2040, c], [392, 2240], [410, 2480], [418, 2790, c], [240, 2836], [52, 2822, c], [26, 2560], [0, 2420, c]];
const PIERNA = [[60, 2700, c], [384, 2700, c], [374, 2880], [346, 3020], [326, 3130], [330, 3250], [346, 3400], [338, 3560], [304, 3760], [280, 3930], [274, 4090, c], [168, 4090, c], [160, 3930], [140, 3760], [122, 3560], [124, 3400], [140, 3250], [136, 3130], [118, 3010], [84, 2880]];
const MEDIA = [[139, 3222, c], [230, 3240], [329, 3218, c], [346, 3400], [340, 3560], [306, 3760], [284, 3930], [280, 4110, c], [162, 4110, c], [156, 3930], [138, 3760], [118, 3560], [122, 3400]];
const BOTIN = { frente: [[152, 4066, c], [220, 4084], [288, 4062, c], [310, 4150], [362, 4226], [392, 4290], [376, 4326], [300, 4338], [206, 4332], [166, 4304], [152, 4230]], espalda: [[156, 4060, c], [220, 4076], [286, 4060, c], [302, 4170], [320, 4270], [316, 4322], [240, 4336], [166, 4326], [142, 4270], [148, 4160]] };
const SIETE = [[-150, 0, c], [150, 0, c], [150, 78, c], [26, 400, c], [-84, 400, c], [34, 96, c], [-150, 96, c]];

/* ------------------------------------------------------------------ manos */
const MANO = {
  // Relajada junto al muslo: pulgar hacia el frente y dedos apenas doblados.
  abajo: (l, w) => {
    const pal = lado([[584, 2220, c], [680, 2220, c], [708, 2310], [716, 2400], [706, 2486], [684, 2548], [648, 2572], [616, 2556], [602, 2500], [596, 2430], [588, 2330]], l), pul = lado([[590, 2236], [566, 2290], [546, 2364], [540, 2430], [556, 2462], [580, 2446], [594, 2390], [618, 2320], [620, 2260]], l);
    // El tramo de muñeca repite las franjas de sombra del antebrazo para que no se note la unión.
    const franja = (a, b, tono) => F(lado([[a, 2200, c], [b, 2200, c], [b, 2300, c], [a, 2270, c]], l), tono), une = l > 0 ? franja(594, 620, MED) + franja(618, 670, LUZ) : franja(594, 642, LUZ) + franja(640, 662, MED) + franja(660, 671, SOM);
    return contorno(pal, w) + F(pal, LUZ) + une + F(lado(l > 0 ? [[596, 2440, c], [640, 2470], [700, 2470, c], [684, 2548], [648, 2572], [616, 2556]] : [[652, 2260, c], [690, 2260, c], [716, 2400], [684, 2548], [648, 2572, c], [676, 2400]], l), MED)
      + B(lado([[640, 2420, 1], [646, 2490, 7], [640, 2560, 3]], l)) + B(lado([[674, 2410, 1], [680, 2480, 7], [672, 2552, 3]], l)) + B(lado([[612, 2440, 1], [616, 2490, 6], [618, 2545, 2]], l)) + contorno(pul, w) + F(pul, LUZ) + F(lado([[598, 2226, c], [630, 2230, c], [630, 2300], [612, 2350, c], [584, 2300, c]], l), LUZ);
  },
  // Puño en alto, palma al frente: cuatro dedos plegados y el pulgar cruzado por delante.
  arriba: (l, w) => {
    const pal = lado([[612, 16, c], [596, -40], [572, -96], [566, -170], [586, -216], [628, -238], [690, -240], [740, -218], [758, -166], [750, -90], [722, -30], [706, 16, c]], l), pul = lado([[574, -70], [566, -112], [592, -132], [650, -124], [706, -112], [718, -86], [698, -64], [640, -66], [606, -44]], l);
    return contorno(pal, w) + F(pal, LUZ) + F(lado(l > 0 ? [[600, -36, c], [660, -58], [742, -62, c], [728, -36], [660, -30]] : [[704, -240, c], [758, -166], [750, -90], [706, 16, c], [676, 16, c], [716, -110]], l), MED)
      + [[616, -232, 612], [662, -240, 660], [710, -230, 708]].map(([x, y, u]) => B(lado([[x, y, 3], [u - 3, -180, 9], [u, -112, 5]], l))).join('') + B(lado([[572, -120, 1], [640, -108, 6], [742, -112, 2]], l)) + contorno(pul, w) + F(pul, l > 0 ? BRI : LUZ) + B(lado([[690, -100, 1], [702, -90, 4], [694, -76, 1]], l), MED);
  },
};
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
const SOMBRA = 'opacity=".24"', PLIEGUE = 'opacity=".34"', NEG = '#150b22';

export const CAMISETAS = {
  portugal: { ropa: '#C8202F', borde: '#1C8A4B', numero: '#F5C64A', pantalon: '#1C8A4B', media: '#C8202F', vuelta: '#1C8A4B', botin: '#F7F5EF' },
  madrid: { ropa: '#FBFAF6', borde: '#D2A94A', numero: '#23264A', pantalon: '#FBFAF6', media: '#FBFAF6', vuelta: '#D2A94A', botin: '#2B2E45' },
  juventus: { ropa: '#FBFAF6', rayas: '#17181F', borde: '#17181F', numero: '#FBFAF6', filo: '#17181F', pantalon: '#24252F', media: '#24252F', vuelta: '#FBFAF6', botin: '#F7F5EF' },
  united: { ropa: '#D81E2C', borde: '#17181F', numero: '#FBFAF6', pantalon: '#FBFAF6', media: '#24252F', vuelta: '#D81E2C', botin: '#F7F5EF' },
  city: { ropa: '#7CC4EE', borde: '#FBFAF6', numero: '#FBFAF6', filo: '#2B5C86', pantalon: '#FBFAF6', media: '#7CC4EE', vuelta: '#FBFAF6', botin: '#2B2E45' },
};
/** En la camiseta a rayas el 7 va sobre un paño negro alineado con las franjas, para que se lea. */
const siete = (C, x, y, e) => `${C.rayas ? `<rect x="${CX - (e > 1 ? 259 : 185)}" y="${y - 62 * e}" width="${e > 1 ? 518 : 370}" height="${524 * e}" fill="${C.rayas}"/>` : ''}<g transform="translate(${x} ${y}) scale(${e}) skewX(-4)"><path d="${P(SIETE)}" fill="${C.numero}" ${C.filo ? `stroke="${C.filo}" stroke-width="26" paint-order="stroke" stroke-linejoin="round"` : ''}/></g>`;
const rayas = (C, cx) => (C.rayas ? [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${cx + i * 148 - 37}" y="560" width="74" height="1700" fill="${C.rayas}"/>`).join('') : '');

function piernas(id, C, w, detras) {
  return [-1, 1].map((l) => {
    const p = lado(PIERNA, l), m = lado(MEDIA, l), b = lado(detras ? BOTIN.espalda : BOTIN.frente, l);
    // La sombra siempre cae a la izquierda del cuadro: por fuera en una pierna y por dentro en la otra.
    const s = (a, z) => (l > 0 ? [[60, 2700, c], [a + 96, 2700, c], [a + 86, 3000], [a + 78, 3150], [a + 70, 3420], [a + 84, 3760], [a + 92, 4100, c], [60, 4100, c]] : [[420, 2700, c], [z - 40, 2700, c], [z - 72, 3000], [z - 90, 3150], [z - 74, 3420], [z - 118, 3760], [z - 150, 4100, c], [420, 4100, c]]);
    return contorno(p, w) + contorno(b, w) + contorno(m, w) + recorte(`${id}_p${l}`, p, F(p, LUZ) + F(lado(s(100, 350), l), MED) + F(lado(s(52, 398), l), SOM) + F(lado([[60, 2700, c], [420, 2700, c], [420, 2880, c], [240, 2920], [60, 2880, c]], l), SOM)
      + (detras ? B(lado([[170, 3090, 1], [232, 3110, 7], [300, 3090, 1]], l), SOM) : B(lado([[170, 3060, 1], [158, 3110, 8], [196, 3170, 6], [250, 3182, 1]], l), SOM) + B(lado([[290, 3050, 1], [306, 3100, 7], [292, 3160, 1]], l), SOM)))
      + recorte(`${id}_m${l}`, m, F(m, C.media) + F(lado([[60, 3200, c], [420, 3200, c], [420, 3306, c], [230, 3330], [60, 3306, c]], l), C.vuelta) + F(lado(s(74, 376), l), NEG, SOMBRA) + B(lado([[170, 4010, 1], [225, 4030, 10], [276, 4004, 1]], l), NEG, PLIEGUE))
      + recorte(`${id}_b${l}`, b, F(b, C.botin) + F(l > 0 ? lado([[130, 4040, c], [206, 4040, c], [214, 4200], [250, 4350, c], [130, 4350, c]], l) : lado([[400, 4040, c], [250, 4040, c], [262, 4190], [320, 4350, c], [420, 4350, c]], l), NEG, SOMBRA) + F(lado([[130, 4306, c], [280, 4320], [410, 4300, c], [410, 4350, c], [130, 4350, c]], l), T)
        + (detras ? '' : [4130, 4166, 4202].map((y, i) => B(lado([[196 + i * 16, y, 5], [240 + i * 18, y + 8, 9], [282 + i * 22, y - 4, 5]], l), C.botin === '#F7F5EF' ? T : '#F7F5EF')).join('')));
  }).join('');
}
function pantalon(id, C, w, cx) {
  const p = simetrica(PANTALON, cx);
  return contorno(p, w) + recorte(`${id}_s`, p, F(p, C.pantalon) + F([[cx - 440, 2000, c], [cx - 296, 2000, c], [cx - 300, 2400], [cx - 316, 2860, c], [cx - 440, 2860, c]], NEG, SOMBRA) + F([[cx - 10, 2400, c], [cx + 20, 2400, c], [cx + 118, 2600], [cx + 128, 2860, c], [cx - 10, 2860, c]], NEG, SOMBRA) + F([[cx - 440, 2100, c], [cx + 440, 2100, c], [cx + 440, 2190, c], [cx, 2262], [cx - 440, 2200, c]], NEG, SOMBRA)
    + B([[cx, 2200, 2], [cx - 4, 2330, 9], [cx, 2440, 12]]) + B([[cx + 20, 2420, 1], [cx + 120, 2480, 10], [cx + 230, 2470, 1]], NEG, PLIEGUE) + B([[cx - 20, 2420, 1], [cx - 130, 2490, 10], [cx - 240, 2480, 1]], NEG, PLIEGUE) + B([[cx + 330, 2300, 1], [cx + 350, 2520, 9], [cx + 340, 2760, 1]], NEG, PLIEGUE));
}

const memo = new Map();
/**
 * Dibuja al jugador completo. Devuelve svg en unidades de la cabeza.
 * equipo: clave de CAMISETAS · cara: vista de CABEZAS · pose: 'abajo' | 'arriba' · tinta: grosor del contorno (más grueso de lejos)
 * giroCabeza: grados alrededor del cuello · parpado: 1 abierto, 0 cerrado · piernas/numero: false para no dibujarlos
 */
export function jugador({ equipo = 'portugal', cara = 'seria', pose = 'abajo', tinta = 10, giroCabeza = 0, parpado = 1, piernas: conPiernas = true, numero = true } = {}) {
  const clave = [equipo, cara, pose, tinta, conPiernas, numero].join('_');
  if (!memo.has(clave)) memo.set(clave, armar(clave, { equipo, cara, pose, tinta, conPiernas, numero }));
  const [cuerpo, cabeza] = memo.get(clave), detras = cara === 'espaldas', k = Math.max(0.1, parpado);
  const ojos = parpado >= 1 || detras ? cabeza : cabeza.replace('<g id="ojo_izq">', `<g transform="translate(0 ${(418 * (1 - k)).toFixed(1)}) scale(1 ${k.toFixed(3)})">`).replace('<g id="ojo_der">', `<g transform="translate(0 ${(420 * (1 - k)).toFixed(1)}) scale(1 ${k.toFixed(3)})">`);
  return `${cuerpo}<g transform="rotate(${giroCabeza.toFixed(2)} ${detras ? 463 : 455} 640)">${ojos}</g>`;
}
function armar(clave, { equipo, cara, pose, tinta: w, conPiernas, numero }) {
  const C = CAMISETAS[equipo], detras = cara === 'espaldas', id = `r5_${clave.replace(/\W/g, '')}`, cx = detras ? 463 : CX, espejo = cara === 'espejo';
  const propio = (s) => s.replace(/(id="|url\(#)([ceg]\w+?)("|\))/g, (m, a, b, z) => (/^(c[A-Z]|es[CN])/.test(b) ? `${a}${id}_${b}${z}` : m)).replace(/stroke-width="9"/g, `stroke-width="${w}"`);
  const [defs, cuello, cabeza] = CABEZAS[cara].map(propio), voltea = (s) => (espejo ? `<g transform="matrix(-1 0 0 1 910 0)">${s}</g>` : s);
  const dx = detras ? 17 : espejo ? 18 : 0, mueve = (s) => (dx ? `<g transform="translate(${dx} 0)">${s}</g>` : s); // el cuello de la nuca y del espejo está algo más a la derecha
  const mg = [-1, 1].map((l) => lado(MANGA[pose], l)), arriba = pose === 'arriba';
  let s = defs + mueve((conPiernas ? piernas(id, C, w, detras) + pantalon(id, C, w, CX) : ''));
  s += mueve([-1, 1].map((l) => { const b = lado(BRAZO[pose], l); const mano = MANO[pose](l, w); return contorno(b, w) + (arriba ? mano : '') + recorte(`${id}_a${l}`, b, F(b, LUZ) + LUZ_BRAZO[pose](l) + F(lado(arriba ? [[440, 600, c], [560, 650], [740, 790, c], [690, 850, c], [560, 740], [420, 700, c]] : [[430, 1440, c], [570, 1474], [710, 1430, c], [710, 1500, c], [580, 1540], [430, 1520, c]], l), SOM)) + (arriba ? '' : mano); }).join(''));
  // Piel del trapecio detrás del cuello: lo continúa hasta la camiseta.
  s += voltea(cuello);
  const y0 = cara === 'grito' ? 785 : 749; // al gritar baja el mentón y con él la sombra del cuello
  if (!detras) s += mueve(F([[300, y0, c], [592, y0, c], [610, 860, c], [CX, 900], [282, 860, c]], MED) + F([[300, 749, c], [318, 749, c], [352, 800], [400, 838], [430, 862, c], [300, 862, c]], SOM) + B([[386, 806, 1], [412, 832, 6], [436, 838, 1]], SOM) + B([[520, 806, 1], [490, 832, 6], [462, 838, 1]], SOM));
  // Camiseta: primero todo el contorno, luego los rellenos, para que manga y torso sean una sola prenda.
  const bajoCuello = detras ? [] : [[CX + 148, 752, c], [CX + 124, 800], [CX + 88, 838], [CX + 45, 858], [CX, 862], [CX - 45, 858], [CX - 88, 838], [CX - 124, 800], [CX - 148, 752, c]];
  const corte = detras ? [[CX + 176, 744, c], [CX + 100, 764], [CX, 770], [CX - 100, 764], [CX - 176, 744, c]] : bajoCuello;
  const tela = [...corte, ...lado(TORSO[pose].slice(2, -1), -1), [CX, TORSO[pose].at(-1)[1]], ...lado(TORSO[pose].slice(2, -1), 1).reverse()];
  const F2 = (l) => (arriba
    ? B(lado([[300, 900, 1], [372, 1010, 10], [418, 1180, 9], [430, 1310, 2]], l), T, 'opacity=".8"') + B(lado([[430, 800, 1], [450, 900, 14], [430, 1010, 1]], l), NEG, PLIEGUE) + B(lado([[560, 740, 1], [540, 850, 12], [490, 960, 1]], l), NEG, PLIEGUE)
    : B(lado([[398, 900, 1], [428, 1000, 5], [434, 1160, 9], [432, 1300, 11], [440, 1440, 4]], l), T, 'opacity=".85"') + B(lado([[470, 1250, 1], [540, 1300, 12], [610, 1290, 1]], l), NEG, PLIEGUE) + B(lado([[480, 1360, 1], [560, 1400, 10], [640, 1380, 1]], l), NEG, PLIEGUE));
  const bandaManga = (l) => (arriba ? [[440, 606, c], [470, 606, c], [584, 650], [720, 790, c], [672, 838, c], [560, 722], [440, 660, c]] : [[430, 1412, c], [566, 1420], [710, 1384, c], [710, 1460, c], [570, 1490], [430, 1480, c]]).map((p) => [CX + l * p[0], ...p.slice(1)]);
  let k = contorno(tela, w) + mg.map((m) => contorno(m, w)).join('');
  k += [-1, 1].map((l, i) => recorte(`${id}_g${l}`, mg[i], F(mg[i], C.ropa) + (C.rayas ? `<g transform="rotate(${l * (arriba ? 34 : -9)} ${CX + l * 430} 900)">${rayas(C, CX)}</g>` : '') + F(bandaManga(l), C.borde)
    + (l > 0 ? F(lado(arriba ? [[250, 860, c], [470, 600, c], [520, 640, c], [420, 830], [380, 1000, c]] : [[400, 1100, c], [500, 1180], [520, 1500, c], [400, 1500, c]], l), NEG, SOMBRA) : F(lado(arriba ? [[720, 780, c], [600, 700, c], [560, 880], [470, 1040], [400, 1340, c], [720, 1200, c]] : [[720, 900, c], [570, 900, c], [600, 1100], [612, 1500, c], [740, 1500, c]], l), NEG, SOMBRA)))).join('');
  const pecho = detras
    ? B([[CX - 300, 960, 1], [CX - 150, 985, 8], [CX, 988, 8], [CX + 150, 985, 8], [CX + 300, 960, 1]], NEG, PLIEGUE) + B([[CX, 1620, 1], [CX + 4, 1800, 10], [CX, 2020, 1]], NEG, PLIEGUE)
    : B([[CX - 350, 1330, 1], [CX - 230, 1392, 13], [CX - 80, 1384, 1]], NEG, PLIEGUE) + B([[CX + 350, 1330, 1], [CX + 230, 1392, 13], [CX + 80, 1384, 1]], NEG, PLIEGUE) + F([[CX - 230, 800, c], [CX + 230, 800, c], [CX + 120, 912], [CX, 944], [CX - 150, 930]], NEG, SOMBRA);
  k += recorte(`${id}_t`, tela, F(tela, C.ropa) + rayas(C, CX) + F([[CX - 480, 760, c], [CX - 400, 880, c], [CX - 318, 1080], [CX - 300, 1300], [CX - 262, 1600], [CX - 236, 1850], [CX - 260, 2200, c], [CX - 480, 2200, c]], NEG, SOMBRA) + pecho
    + (numero ? siete(C, CX + (detras ? 0 : 6), detras ? 1050 : arriba ? 985 : 1040, detras ? 1.5 : arriba ? 0.8 : 0.86) : '')
    + B([[CX + 380, 1560, 1], [CX + 250, 1660, 13], [CX + 120, 1680, 1]], NEG, PLIEGUE) + B([[CX + 384, 1740, 1], [CX + 270, 1800, 12], [CX + 170, 1800, 1]], NEG, PLIEGUE) + B([[CX - 380, 1600, 1], [CX - 250, 1720, 13], [CX - 130, 1750, 1]], NEG, PLIEGUE) + B([[CX - 384, 1850, 1], [CX - 280, 1930, 12], [CX - 160, 1940, 1]], NEG, PLIEGUE)
    + B([[CX - 390, 2098, 5], [CX, 2136, 6], [CX + 390, 2098, 5]], NEG, PLIEGUE));
  k += F2(-1) + F2(1);
  // Cuello de la prenda.
  const aro = detras ? [[-152, 700, c], [-90, 722], [0, 728], [90, 722], [152, 700, c], [184, 752, c], [100, 778], [0, 786], [-100, 778], [-184, 752, c]].map(([x, ...r]) => [CX + x, ...r]) : null;
  const banda = detras ? aro : [...lado(CUELLO_CAMISETA.ext, 1).reverse(), ...lado(CUELLO_CAMISETA.ext.slice(1), -1), ...lado(CUELLO_CAMISETA.int.slice(1), -1), ...lado(CUELLO_CAMISETA.int.slice(1, -1), 1).reverse()];
  k += contorno(banda, w * 0.8) + F(banda, C.borde) + (detras ? '' : recorte(`${id}_c`, banda, F([[CX - 200, 740, c], [CX - 90, 740, c], [CX - 60, 920, c], [CX - 200, 920, c]], NEG, SOMBRA)));
  s += mueve(k);
  return [s, voltea(cabeza)];
}
