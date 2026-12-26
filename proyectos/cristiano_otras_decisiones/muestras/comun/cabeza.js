// Cabeza de cómic del protagonista: tinta negra uniforme, piel clara y UN solo tono de sombra plano. Dibujo propio.
// Coordenadas vistas de frente (y -160 copete, 128 mentón). Cejas, ojos y boca se dibujan una sola vez y se colocan en cada
// vista con `pt`, así la cara es la misma de frente (|gira| < 22) y en tres cuartos (22 a 90). Más de 90 = espaldas.
// `variante`: 'marcado' (rasgos y gestos fuertes) | 'sobrio' (los mismos, menos exagerados).
import { P, trazo, n } from './cuerpo.js';
const T = '#0B0D18', G = Math.PI / 180, INT = 3.4, BORDE = 10;
const CARA = {
  marcado: { ancho: 1, ceja: 1, ojo: 1, gesto: 1, pelo: 1, cuna: 1 },
  sobrio: { ancho: 0.92, ceja: 0.55, ojo: 0.86, gesto: 0.5, pelo: 0.6, cuna: 0.5 },
};
let serie = 0;
/** Curva por puntos; un tercer valor 1 marca una esquina viva. */
const via = (pts, cerrada = true) => {
  const N = pts.length, q = (i) => (cerrada ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]); let r = `M ${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < (cerrada ? N : N - 1); i += 1) { const b = q(i), c = q(i + 1), a = b[2] ? b : q(i - 1), e = c[2] ? c : q(i + 2); r += ` C ${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; }
  return cerrada ? `${r} Z` : r;
};
/** Trazo de pincel: fino en las puntas y grueso en medio. */
const pincel = (a, b, c, w, col = T) => P(`M ${n(a[0])} ${n(a[1])} Q ${n(b[0])} ${n(b[1] - w)} ${n(c[0])} ${n(c[1])} Q ${n(b[0] + w * 0.7)} ${n(b[1] + w)} ${n(a[0])} ${n(a[1])} Z`, col, trazo(col, 1.6));
const espejo = (pts) => [...pts, ...pts.slice().reverse().filter(([x]) => x > 0.5).map(([x, y, e]) => [-x, y, e])];
const par = (fn) => [-1, 1].map(fn).join('');

/** dentro/fuera: cuánto baja cada extremo de la ceja · ojo: apertura · surco: entrecejo · baja: cuánto cae la mandíbula. */
const GESTOS = {
  calma: { dentro: -3, fuera: 0, ojo: 0.9, surco: 0, baja: 0 },
  seguro: { dentro: 3, fuera: -2, ojo: 0.78, surco: 1, baja: 0 },
  grito: { dentro: 5, fuera: -5, ojo: 1.08, surco: 1, baja: 12 },
  sonrisa: { dentro: -9, fuera: 0, ojo: 0.82, surco: 0, baja: 2 },
  pensativo: { dentro: -3, fuera: 1, ojo: 0.88, surco: 0, baja: 0, alza: 11, mx: 0.75, my: -0.75 },
  triste: { dentro: -19, fuera: 9, ojo: 0.74, surco: 0, baja: 0, mx: 0, my: 0.6 },
};

export function cabezaCR(gira0 = 0, op = {}, C, variante = 'marcado') {
  const gira = ((gira0 + 540) % 360) - 180, a = Math.abs(gira), id = `cr${(serie = (serie + 1) % 1e6)}`, boca = GESTOS[op.boca] ? op.boca : 'calma', v = CARA[variante], g0 = GESTOS[boca];
  const g = { ...g0, dentro: boca === 'triste' ? g0.dentro : -3 + (g0.dentro + 3) * v.gesto, fuera: g0.fuera * v.gesto, baja: g0.baja * v.gesto };
  const k = { C, id, boca, g, v, cabecea: 0, ojo: 1, ...op, mx: (op.mx || 0) + (g.mx || 0), my: (op.my || 0) + (g.my || 0) };
  const dib = a > 90 ? espaldas(k, gira) : a >= 22 ? tresCuartos(k) : frente(k, gira);
  return `<g transform="scale(${a < 90 && a >= 22 && gira > 0 ? -v.ancho : v.ancho} 1)">${dib}</g>`;
}
/** Volumen del copete: en la variante sobria sube menos. */
const copete = (k, pts) => pts.map(([x, y, e]) => [x, y < -100 ? -100 + (y + 100) * k.v.pelo : y, e]);

/** Cejas, ojos, entrecejo y boca: iguales en todas las vistas. */
function gesto(k, pt) {
  const { C, id, g, boca, v } = k, V = (pts, c = true) => via(pts.map(([x, y, e]) => [...pt(x, y), e]), c), L = (a, b, c, w, col) => pincel(pt(...a), pt(...b), pt(...c), w, col);
  let s = '';
  s += par((l) => {
    const A = Math.max(0.05, k.ojo * g.ojo * v.ojo), y = (q) => 4 + (q - 4) * A, cl = `${id}e${l + 1}`, caido = boca === 'triste' ? 1 : 0;
    const sube = [[l * 19, y(7), 1], [l * 27, y(-3 - 4 * caido)], [l * 39, y(-8)], [l * 51, y(-5 + 3 * caido)], [l * 60, y(1 + 4 * caido), 1]], baja = [[l * 51, y(11)], [l * 39, y(14)], [l * 28, y(12)]], d = V([...sube, ...baja]);
    const [ix, iy] = pt(l * 39 + k.mx * 8, 2 + k.my * 6 * A);
    const alza = l > 0 ? (g.alza || 0) : 0, sup = [[10, -7, 1], [14, -18], [34, -27], [54, -33], [67, -29], [79, -12, 1]], inf = [[63, -20.5], [46, -20], [27, -12]];
    const grosor = ([x, yy, e], i) => [x, i > 0 && i < 5 ? yy + (1 - v.ceja) * 11 : yy, e];
    const cj = [...sup.map(grosor), ...inf].map(([x, yy, e]) => { const t = Math.min(1, (x - 10) / 62); return [l * x, yy + g.dentro * (1 - t) + g.fuera * t - alza * (0.4 + 0.6 * Math.sin(Math.PI * t)) - (k.ceja || 0) * 5, e]; });
    return P(V([[l * 13, -8], [l * 40, -19], [l * 68, -14], [l * 64, 0], [l * 40, -5], [l * 23, 4], [l * 15, 12]]), C.pielOsc)
      + `<clipPath id="${cl}"><path d="${d}"/></clipPath>` + P(d, '#FFFFFF') + `<g clip-path="url(#${cl})"><circle cx="${n(ix)}" cy="${n(iy)}" r="8" fill="#3B2114"/><circle cx="${n(ix)}" cy="${n(iy)}" r="4.8" fill="${T}"/><circle cx="${n(ix + 3)}" cy="${n(iy - 3.4)}" r="2.4" fill="#fff"/></g>`
      + P(V([...baja, [l * 19, y(7)]], false), 'none', trazo(T, 2.2)) + P(V(sube, false), 'none', trazo(T, 5)) + P(V(cj), T, trazo(T, 1.5));
  });
  if (g.surco) s += par((l) => L([l * 6, -29], [l * 7, -20], [l * 3, -12], 1.2 * v.gesto));
  if (boca === 'triste') s += L([-22, -52], [0, -57], [22, -52], 1.2, C.pielSom) + L([-14, -43], [0, -46], [14, -43], 1, C.pielSom);
  if (boca === 'pensativo') s += L([18, -56], [40, -64], [62, -56], 1.2, C.pielSom);

  const abre = (pts, dientes, lengua) => { const d = V(pts); return P(d, '#2A0A10') + `<clipPath id="${id}b"><path d="${d}"/></clipPath><g clip-path="url(#${id}b)">${lengua ? P(V(lengua), '#D9535C') : ''}${P(V(dientes), '#FFFFFF')}</g>` + P(d, 'none', trazo(T, 4.4)); };
  if (boca === 'grito') { const h = (y) => 62 + (y - 62) * (0.55 + 0.45 * v.gesto); s += P(V([[-20, h(116)], [0, h(113)], [20, h(116)], [14, h(127)], [0, h(130)], [-14, h(127)]]), C.labio) + abre([[-27, h(73)], [-14, 65], [0, 67], [14, 65], [27, h(73)], [26, h(96)], [17, h(113)], [0, h(118)], [-17, h(113)], [-26, h(96)]], [[-40, 50], [40, 50], [26, 76], [0, 79], [-26, 76]], [[-26, h(124)], [-19, h(104)], [-5, h(100)], [0, h(103)], [5, h(100)], [19, h(104)], [26, h(124)]])
    + par((l) => L([l * 30, 50], [l * 45, 62], [l * 46, 90], 1.7)); }
  else if (boca === 'sonrisa') { const m = 0.8 + 0.2 * v.gesto; s += abre([[-41 * m, 70, 1], [-20, 75], [0, 77], [20, 75], [41 * m, 70, 1], [31 * m, 90], [14, 100], [0, 102], [-14, 100], [-31 * m, 90]], [[-46, 60], [46, 60], [30, 88], [0, 94], [-30, 88]])
    + par((l) => L([l * 30, 50], [l * 46, 58], [l * 50, 80], 1.7)) + L([-13, 111], [0, 114], [13, 111], 1.4); }
  else {
    const f = { calma: [[-26, 84], [-8, 82], [8, 82], [26, 83]], seguro: [[-27, 86], [-8, 85], [14, 82], [34, 73]], pensativo: [[-10, 87], [4, 81], [18, 81], [31, 84]], triste: [[-28, 93], [-12, 85], [12, 85], [28, 93]] }[boca];
    s += P(V([[f[0][0] + 10, f[0][1] + 2], [0, f[1][1] + 3], [f[3][0] - 10, f[3][1] + 3], [12, 96], [-10, 97]]), C.labio) + P(V(f, false), 'none', trazo(T, 4.4)) + L([-13, 104], [0, 108], [14, 104], 1.4);
    if (boca === 'seguro') s += L([33, 58], [43, 66], [42, 80], 1.5) + L([-29, 54], [-38, 62], [-39, 74], 1.2);
    else s += par((l) => L([l * 29, 54], [l * 38, 62], [l * 40, 76], 1.2));
    if (boca === 'pensativo') s += L([36, 80], [40, 86], [36, 93], 1.4);
  }
  return s;
}
/** Mechones de brillo: líneas claras que siguen el peinado. */
const brillos = (k, v) => v.map(([a, b, c, w]) => { const [x, y, z] = copete(k, [a, b, c]); return pincel(x, y, z, w, k.C.peloLuz); }).join('');

function frente(k, gira) {
  const { C, id, g, v } = k, sg = Math.sin(gira * G), sc = Math.sin(k.cabecea * G), b = g.baja, cu = (x) => 70 - (70 - x) * v.cuna;
  const pt = (x, y) => [x * (1 - 0.35 * Math.abs(sg)) + 74 * sg * Math.sqrt(Math.max(0, 1 - (x / 110) ** 2)), y - sc * 60], F = (pts, f) => P(via(pts.map(([x, y, q]) => [...pt(x, y), q])), f);
  const piel = via(espejo([[0, -112], [60, -106], [86, -72], [88, -30], [87, 4], [90, 18], [83, 44], [80, 68 + b * 0.5], [73, 90 + b * 0.8], [52, 113 + b], [30, 127 + b], [0, 129 + b]]));
  const OR = [[82, -8], [95, -20], [109, -16], [113, 2], [107, 24], [98, 42], [87, 48], [80, 34]];
  const orejas = par((l) => { const m = (q) => q.map(([x, y]) => [l * (x - 6 * l * sg), y]); return P(via(m(OR)), T, trazo(T, BORDE)) + P(via(m(OR)), C.piel) + P(via(m([[88, 2], [98, -8], [104, 0], [99, 18], [91, 30], [88, 18]])), C.pielOsc) + P(via(m([[89, 0], [98, -9], [104, 0], [100, 14]]), false), 'none', trazo(T, 2.6)); });
  // Sombra plana: un costado, las cuñas bajo los pómulos, el lado de la nariz y bajo el labio.
  let c = F([[-100, -90], [-72, -76], [-74, -30], [-83, 0], [-82, 22], [-74, 31], [-cu(47), 58, 1], [-cu(56), 80], [-60, 98 + b], [-42, 116 + b], [-22, 140 + b], [-70, 140], [-110, 60]], C.pielOsc)
    + F([[100, 20], [80, 32], [cu(49), 60, 1], [cu(60), 80], [66, 98 + b], [96, 90]], C.pielOsc) + F([[-74, -90], [0, -84], [74, -84], [74, -70], [40, -69], [-10, -71], [-46, -80], [-52, -58], [-64, -52]], C.pielOsc)
    + F([[-12, -8], [-6, 4], [-7, 30], [-12, 44], [-22, 48], [-20, 36], [-12, 22]], C.pielOsc) + F([[-18, 52], [0, 57], [18, 52], [10, 61], [-10, 61]], C.pielOsc);
  c += par((l) => pincel(pt(l * 82, 30), pt(l * 66, 40), pt(l * cu(52), 60), 1.3)) + gesto(k, pt);
  // Nariz recta y corta: un lado del puente, punta y aletas.
  c += pincel(pt(8, 2), pt(11, 16), pt(9, 30), 1.2) + par((l) => P(via([pt(l * 18, 35), pt(l * 22, 43), pt(l * 18, 49), pt(l * 13, 48)], false), 'none', trazo(T, INT)) + pincel(pt(l * 4, 51), pt(l * 8, 48.5), pt(l * 12, 50), 0.8));
  const rapado = par((l) => P(via([[l * 96, -84, 1], [l * 96, 0], [l * 87, 8, 1], [l * 80, 4, 1], [l * 79, -20], [l * 72, -38, 1], [l * 70, -90, 1]].map(([x, y, q]) => [x + (Math.abs(x) < 84 ? 30 * sg : 0), y, q])), C.rapado));
  const pelo = via(copete(k, [[-84, -52, 1], [-93, -80], [-90, -108], [-76, -128], [-64, -134, 1], [-54, -145], [-24, -154], [4, -153, 1], [30, -157], [62, -151], [84, -138], [91, -118], [93, -92], [91, -70, 1], [70, -78], [40, -76], [6, -79], [-24, -85], [-46, -88], [-56, -78], [-60, -58, 1], [-68, -74], [-72, -84], [-78, -72]]).map(([x, y, q]) => [x + (y > -86 ? 14 * sg : 0), y, q]));
  const luz = brillos(k, [[[-84, -72], [-84, -108], [-52, -126], 1.8], [[-68, -90], [-62, -124], [-14, -137], 2.4], [[-44, -96], [-20, -128], [40, -143], 2.6], [[-22, -92], [14, -128], [74, -128], 2.4], [[6, -88], [30, -108], [82, -108], 2.2], [[44, -84], [62, -90], [84, -86], 1.6]]);
  return `<defs><clipPath id="${id}p"><path d="${piel}"/></clipPath></defs>` + orejas + P(piel, T, trazo(T, BORDE)) + P(pelo, T, trazo(T, BORDE)) + P(piel, C.piel) + `<g clip-path="url(#${id}p)">${c}${rapado}</g>` + P(pelo, C.pelo) + luz;
}

/** Tres cuartos mirando a la izquierda; se refleja para el otro lado. */
function tresCuartos(k) {
  const { C, id, g } = k, b = g.baja, dy = -Math.sin(k.cabecea * G) * 50;
  const pt = (x, y) => [-40 + (x > 0 ? x * 0.98 : x * 0.62), y + dy], F = (pts, f) => P(via(pts.map(([x, y, q]) => [x, y + dy, q])), f);
  const piel = via([[-66, -100], [-86, -66], [-93, -30], [-88, -8], [-95, 18], [-90, 42], [-88, 70 + b * 0.4], [-86, 100 + b], [-76, 122 + b], [-50, 130 + b], [-22, 122 + b], [18, 104 + b * 0.8], [46, 82], [58, 46], [62, 0], [70, -60], [30, -110]].map(([x, y, q]) => [x, y + dy, q]));
  let c = F([[70, 14], [44, 30], [12, 58, 1], [22, 78], [6, 100 + b], [-30, 118 + b], [-50, 140 + b], [40, 130], [90, 60]], C.pielOsc) + F([[-96, 34], [-82, 46], [-78, 66, 1], [-84, 84], [-100, 80]], C.pielOsc) + F([[-90, -84], [-30, -84], [30, -84], [30, -68], [-20, -73], [-90, -71]], C.pielOsc)
    + F([[-46, -8], [-44, 10], [-40, 30], [-30, 44], [-44, 52], [-56, 44], [-54, 20]], C.pielOsc) + F([[-72, 54], [-54, 58], [-36, 53], [-44, 62], [-62, 62]], C.pielOsc);
  c += pincel([48, 26 + dy], [30, 38 + dy], [14, 58 + dy], 1.4) + gesto(k, pt);
  c += F([[-54, -8], [-62, 12], [-78, 34], [-78, 46], [-62, 50], [-54, 30]], C.piel) + P(via([[-56, -6], [-61, 10], [-73, 28], [-80, 40], [-74, 50], [-62, 50], [-54, 54], [-42, 51], [-36, 44], [-39, 36]].map(([x, y]) => [x, y + dy]), false), 'none', trazo(T, INT));
  const rapado = P(via([[34, -90, 1], [33, -42, 1], [42, -24], [43, 6], [47, 20, 1], [58, 16, 1], [66, 40, 1], [76, 62], [88, 58], [101, 22], [108, -30], [106, -86, 1]]), C.rapado);
  const pelo = via(copete(k, [[-86, -66, 1], [-97, -88], [-96, -114], [-82, -132], [-68, -137, 1], [-56, -147], [-22, -155], [10, -153, 1], [40, -154], [74, -142], [98, -118], [109, -88], [109, -60, 1], [84, -66], [56, -70], [32, -78], [2, -82], [-36, -82], [-64, -80]]));
  const luz = brillos(k, [[[-88, -84], [-88, -112], [-58, -127], 1.9], [[-72, -88], [-64, -122], [-14, -140], 2.4], [[-46, -90], [-20, -128], [42, -142], 2.6], [[-14, -90], [22, -124], [76, -126], 2.4], [[16, -86], [48, -106], [94, -102], 2.2], [[52, -78], [76, -84], [102, -76], 1.6]]);
  const nuca = `M 20 60 L 60 20 L 98 30 C 80 62 62 90 ${n(50.5 / k.v.ancho)} 130 L -40 130 L -40 80 Z`, atras = via([[60, -90], [108, -86], [110, -30], [103, 22], [90, 58], [76, 64], [60, 20]]);
  const OR = [[56, 0], [66, -18], [84, -22], [97, -10], [96, 10], [87, 28], [75, 44], [62, 48], [55, 34]];
  return `<defs><clipPath id="${id}p"><path d="${piel}"/></clipPath></defs>` + P(nuca, C.piel) + P('M 60 20 L 98 30 C 80 60 66 80 60 98 C 34 118 0 128 -40 128 L -40 80 Z', C.pielOsc) + P(`M 92 40 C 78 66 60 92 ${n(50.5 / k.v.ancho)} 130`, 'none', trazo(T, 6)) + P(atras, T, trazo(T, BORDE)) + P(piel, T, trazo(T, BORDE)) + P(pelo, T, trazo(T, BORDE)) + P(piel, C.piel) + `<g clip-path="url(#${id}p)">${c}</g>` + rapado + P(pelo, C.pelo) + luz
    + P(via(OR), C.piel, trazo(T, 5.5)) + P(via([[66, 2], [78, -10], [87, -4], [85, 10], [75, 24], [68, 30], [70, 14]]), C.pielOsc) + P(via([[65, 2], [76, -11], [88, -5], [86, 10]], false), 'none', trazo(T, 2.8));
}

/** De espaldas: copete arriba, rapado con borde nítido y cuello recto hacia la camiseta. */
function espaldas(k, gira) {
  const { C } = k, o = Math.sin(gira * G) * 14, dy = Math.sin(k.cabecea * G) * 30;
  const craneo = via(espejo([[0, -130], [60, -120], [90, -84], [94, -40], [90, 0], [82, 30], [70, 50], [60, 60, 1], [30, 64], [0, 62]]));
  const orejas = par((l) => P(via([[82, -8], [95, -20], [109, -16], [112, 2], [106, 24], [97, 42], [86, 46]].map(([x, y]) => [l * x + o, y])), C.piel, trazo(T, 6)));
  const pelo = via(copete(k, [[-96, -58, 1], [-99, -92], [-86, -124], [-60, -146], [-24, -160], [16, -163], [54, -152], [84, -128], [98, -94], [97, -56, 1], [80, -40], [66, -26, 1], [44, -28], [26, -12, 1], [2, -18], [-20, -6, 1], [-42, -24], [-62, -22, 1], [-78, -42]]).map(([x, y, q]) => [x, y + dy, q]));
  const luz = `<g transform="translate(0 ${n(dy)})">${brillos(k, [[[-70, -58], [-78, -98], [-44, -130], 2.3], [[-36, -44], [-46, -98], [-6, -142], 2.6], [[4, -40], [0, -96], [34, -138], 2.6], [[42, -46], [48, -92], [70, -116], 2.4]])}</g>`;
  return orejas + P(craneo, T, trazo(T, BORDE)) + P(pelo, T, trazo(T, BORDE)) + P(craneo, C.rapado) + P('M -50 60 C -30 66 30 66 50 60 L 45 104 L -45 104 Z', C.piel) + par((l) => pincel([l * 17, 74], [l * 13, 90], [l * 17, 104], 1.4)) + P(pelo, C.pelo) + luz;
}
