// Lugares propios del video: el banco del faro (fachada, vestíbulo, ventanilla y gerencia), la tienda y la oficina de quejas.
// Todo se dibuja en un cuadro de 720 × 1280; caras y textos quedan por encima de y = 860.
import { K, lin, g, rect, elipse, txt, txtDecorado, centro, fondoFijo } from '@libreria/personajes2d/index.js';
import { emblema, torreFaro, fajoBueno } from './piezas.js';

const n = (v) => Number(v).toFixed(1);
const fina = `stroke="${K.tinta}" stroke-width="4" stroke-linejoin="round"`;
const poli = (pts, f, e = fina) => `<path d="M ${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L ')} Z" fill="${f}" ${e}/>`;
const MURO = '#33406F', MUROCLARO = '#43528A', PIEDRA = '#E9DFC8', PIEDRAOSC = '#C2B498', PIEDRAMED = '#D8CBB0';

/** Cajero del banco: el de la librería con el faro encima. */
export const placaFaro = (x, y, e = 1, luz = 1) => rect(x - 9 * e, y + 40 * e, 18 * e, 60 * e, K.metalOsc, lin) + emblema(x, y, e, luz);

/* ---------- Fachada, vista desde abajo: todo se estrecha hacia arriba ---------- */
const sube = (x, y) => [360 + (x - 360) * (0.66 + 0.4 * (y / 900)), y];
const bloque = (x0, x1, y0, y1, f, e) => poli([sube(x0, y0), sube(x1, y0), sube(x1, y1), sube(x0, y1)], f, e);
export const ACERA = rect(-60, 1010, 840, 400, '#A8AEBF');
/** `acera: false` deja solo el edificio, para marcarlo como actor sin contar el suelo que sale del cuadro. */
export function fachada({ luz = 1, noche = false, acera = true } = {}) {
  const columna = (cx) => bloque(cx - 52, cx + 52, 742, 778, PIEDRAMED) + bloque(cx - 40, cx + 40, 372, 742, PIEDRA) + bloque(cx + 14, cx + 40, 374, 740, PIEDRAOSC, 'opacity=".75"')
    + [-22, -6, 10].map((d) => { const [a, b] = sube(cx + d, 392), [c, h] = sube(cx + d, 726); return `<path d="M ${n(a)} ${b} L ${n(c)} ${h}" stroke="${PIEDRAOSC}" stroke-width="5" stroke-linecap="round"/>`; }).join('') + bloque(cx - 56, cx + 56, 336, 372, PIEDRAMED);
  const escalon = (i) => poli([[-20 - i * 34, 790 + i * 44], [740 + i * 34, 790 + i * 44], [760 + i * 34, 834 + i * 44], [-40 - i * 34, 834 + i * 44]], i % 2 ? PIEDRAMED : PIEDRA) + poli([[-40 - i * 34, 822 + i * 44], [760 + i * 34, 822 + i * 44], [760 + i * 34, 834 + i * 44], [-40 - i * 34, 834 + i * 44]], PIEDRAOSC, '');
  const [tx] = sube(-60, 222), [tx2] = sube(780, 222);
  return bloque(-20, 740, 330, 790, noche ? '#39426A' : '#8F8672')
    + [120, 600].map((x) => bloque(x - 46, x + 46, 420, 690, '#5E88B8') + bloque(x - 46, x + 46, 552, 562, PIEDRA, '')).join('')
    + bloque(258, 462, 430, 790, '#2C3F63') + bloque(272, 354, 446, 790, '#7FB4DE') + bloque(366, 448, 446, 790, '#7FB4DE') + bloque(340, 348, 600, 690, K.ambar) + bloque(372, 380, 600, 690, K.ambar)
    + [40, 214, 506, 680].map(columna).join('')
    + bloque(-60, 780, 222, 336, PIEDRA) + bloque(-60, 780, 318, 336, PIEDRAOSC, '') + txt('BANCO', 360, 311, 92, K.renglon, `${centro} letter-spacing="10"`)
    + poli([[tx - 26, 222], [360, 6], [tx2 + 26, 222]], PIEDRAMED, lin) + poli([[tx + 56, 206], [360, 40], [tx2 - 56, 206]], PIEDRA) + emblema(360, 136, 1.02, luz)
    + [0, 1, 2, 3, 4].map(escalon).join('') + (acera ? ACERA : '');
}
export const cieloBanco = fondoFijo({ lugar: 'plaza', hora: 'dia', cosas: [], cielo: { nubes: 0.6, semilla: 4 } });

/* ---------- Interior ---------- */
export const boveda = (x, y, e = 1) => g(x, y, e, `<circle r="128" fill="${K.metalOsc}" ${lin}/><circle r="108" fill="${K.metal}" ${lin}/><circle r="74" fill="#6F7CA8" ${fina}/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${n(118 * Math.cos(i * Math.PI / 6))}" cy="${n(118 * Math.sin(i * Math.PI / 6))}" r="6" fill="#A9B6E0"/>`).join('')}<path d="M -52 0 H 52 M 0 -52 V 52 M -37 -37 L 37 37 M 37 -37 L -37 37" stroke="${K.ambar}" stroke-width="10" stroke-linecap="round"/><circle r="17" fill="${K.ambar}" ${fina}/>`);
const lampara = (x) => rect(x - 74, 26, 148, 20, '#FFF3CF', `rx="10" ${fina}`) + `<path d="M ${x - 70} 46 H ${x + 70} L ${x + 150} 520 H ${x - 150} Z" fill="#FFF3CF" opacity=".07"/>`;
const poste = (x, y, e = 1) => g(x, y, e, elipse(0, 0, 34, 9, '#05060D', 'opacity=".5"') + rect(-26, -10, 52, 12, K.ambarOsc, `rx="6" ${fina}`) + rect(-6, -150, 12, 142, K.ambar, fina) + `<circle cy="-156" r="13" fill="${K.ambar}" ${fina}/>`);
const cinta = (x0, y0, x1, y1, w = 14) => `<path d="M ${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.max(y0, y1) + 34} ${x1} ${y1}" fill="none" stroke="${K.tinta}" stroke-width="${w + 7}"/><path d="M ${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.max(y0, y1) + 34} ${x1} ${y1}" fill="none" stroke="${K.naranja}" stroke-width="${w}"/>`;
export const fila = (y = 1000, e = 1) => { const p = [[70, y], [270, y - 40], [470, y - 40], [670, y]]; return p.slice(1).map(([x, b], i) => cinta(p[i][0], p[i][1] - 138 * e, x, b - 138 * e)).join('') + p.map(([x, b]) => poste(x, b, e)).join(''); };

/** Vestíbulo: ventanillas numeradas, pantalla de turnos y puerta de la bóveda. */
export function vestibulo({ conBoveda = true, turno = 'A 27', postes = false, cartel = true } = {}) {
  const ventana = (x, num) => rect(x - 78, 330, 156, 190, '#1E2850', fina) + rect(x - 66, 342, 132, 166, '#9CC9EE', 'opacity=".75"') + `<path d="M ${x - 20} 350 L ${x - 56} 440 M ${x + 14} 350 L ${x - 40} 490" stroke="#fff" stroke-width="7" opacity=".45" stroke-linecap="round"/>` + rect(x - 34, 288, 68, 50, K.azul, `rx="8" ${fina}`) + txtDecorado(num, x, 326, 36, K.blanco, centro) + rect(x - 34, 492, 68, 12, '#0B0D18', 'rx="6"');
  return rect(-60, -60, 840, 760, MURO) + rect(-60, -60, 840, 90, '#262F57') + [130, 360, 590].map(lampara).join('') + [-30, 236, 484, 750].map((x) => rect(x - 17, 30, 34, 640, MUROCLARO, fina)).join('')
    + (conBoveda ? boveda(604, 420, 0.86) : ventana(604, '3')) + ventana(112, '1') + ventana(360, '2')
    + rect(-60, 520, conBoveda ? 540 : 840, 34, '#B98452', fina) + rect(-60, 554, conBoveda ? 532 : 840, 116, '#5B3B2A', fina) + [30, 200, 370].concat(conBoveda ? [] : [540]).map((x) => rect(x - 60, 574, 130, 76, '#6E4934', 'rx="6"')).join('')
    + (cartel ? rect(188, 96, 344, 108, K.azul, `rx="14" ${lin}`) + g(248, 150, 0.72, `<circle r="60" fill="${K.azulOsc}"/>${g(0, 3, 0.86, torreFaro(K.blanco, K.azulOsc))}`) + txt('BANCO', 402, 172, 60, K.blanco, centro) : '')
    + (turno ? rect(24, 116, 130, 86, K.tinta, `rx="10" stroke="${K.metal}" stroke-width="5"`) + txtDecorado('TURNO', 89, 144, 18, K.gris, centro) + txtDecorado(turno, 89, 186, 38, K.lima, centro) : '')
    + rect(-60, 670, 840, 740, '#59648F', 'data-vc-superficie="suelo"') + Array.from({ length: 9 }, (_, i) => `<path d="M ${360 + (i - 4) * 100} 670 L ${360 + (i - 4) * 330} 1300" stroke="#46507A" stroke-width="4"/>`).join('') + [720, 800, 930, 1130].map((y) => `<path d="M -60 ${y} H 780" stroke="#46507A" stroke-width="4"/>`).join('') + rect(-60, 670, 840, 10, '#2A3258')
    + (postes ? fila(960) : '');
}

/** Vidrio que acaba antes del mostrador: deja un hueco para pasar papeles y manos. `suelo` = altura del mostrador. */
export const vidrioAbierto = (x0, x1, op = {}, suelo = 720) => vidrio(x0, x1, { y1: 600, ...op }) + rect(x0 - 24, 600, 26, suelo - 600, K.metalOsc, lin) + rect(x1 - 2, 600, 26, suelo - 600, K.metalOsc, lin);
/** Suelo del lado del público, delante de un mostrador. */
export const sueloPublico = (y = 1040) => rect(-60, y, 840, 400, '#59648F', `${lin} data-vc-superficie="suelo"`) + [y + 60, y + 150].map((k) => `<path d="M -60 ${k} H 780" stroke="#46507A" stroke-width="4"/>`).join('') + Array.from({ length: 7 }, (_, i) => `<path d="M ${360 + (i - 3) * 130} ${y} L ${360 + (i - 3) * 190} 1400" stroke="#46507A" stroke-width="4"/>`).join('');
/** Detrás de la empleada: archivadores, bóveda y emblema. */
export const trasVentanilla = ({ bovedaX = 610 } = {}) => rect(-60, -60, 840, 1400, MURO) + rect(-60, -60, 840, 100, '#262F57') + [160, 520].map(lampara).join('') + boveda(bovedaX, 420, 1.05)
  + Array.from({ length: 8 }, (_, i) => rect(-30 + (i % 2) * 132, 300 + Math.floor(i / 2) * 104, 126, 98, '#6F7CA8', fina) + rect(10 + (i % 2) * 132, 336 + Math.floor(i / 2) * 104, 46, 14, K.metalOsc, 'rx="7"')).join('');

/** Vidrio con marco, rótulo del banco y número de ventanilla. (x0..x1) es el ancho del vidrio. */
export const vidrio = (x0, x1, { y0 = 200, y1 = 720, num = '2', numX = x1 - 40, rotulo = true } = {}) => rect(x0, y0, x1 - x0, y1 - y0, '#8FD3FF', 'opacity=".13"') + `<path d="M ${x1 - 130} ${y0 + 30} L ${x1 - 250} ${y1 - 150} M ${x1 - 74} ${y0 + 30} L ${x1 - 150} ${y1 - 270}" stroke="#fff" stroke-width="10" opacity=".17" stroke-linecap="round"/>`
  + rect(x0 - 24, y0 - 26, 26, y1 - y0 + 26, K.metalOsc, lin) + rect(x1 - 2, y0 - 26, 26, y1 - y0 + 26, K.metalOsc, lin) + rect(x0 - 24, y0 - 30, x1 - x0 + 48, 30, K.metalOsc, lin)
  + (rotulo ? rect(x0 + 6, y0 - 140, x1 - x0 - 12, 106, K.azul, `rx="14" ${lin}`) + g(x0 + 66, y0 - 88, 0.7, `<circle r="60" fill="${K.azulOsc}"/>${g(0, 3, 0.86, torreFaro(K.blanco, K.azulOsc))}`) + txt('BANCO', (x0 + x1) / 2 + 52, y0 - 68, Math.min(66, (x1 - x0 - 130) / 4.1), K.blanco, centro) : '') + (num ? g(numX, y0 + 40, 1, rect(-30, -30, 60, 60, K.ambar, `rx="10" ${fina}`) + txt(num, 0, 15, 42, K.tinta, centro)) : '');

/** Mostrador de madera con cantos; `ranura` dibuja el paso de documentos bajo el vidrio. */
export const mostrador = (y = 720, { x0 = -60, x1 = 780, ranura = null } = {}) => rect(x0, y + 40, x1 - x0, 700, '#5B3B2A', lin) + Array.from({ length: Math.ceil((x1 - x0) / 210) }, (_, i) => rect(x0 + 24 + i * 210, y + 80, 170, 220, '#6E4934', 'rx="10"')).join('') + rect(x0, y, x1 - x0, 46, '#B98452', `rx="8" ${lin}`) + rect(x0 + 6, y + 6, x1 - x0 - 12, 8, '#D6A673', 'rx="4"') + (ranura ? rect(ranura - 110, y - 20, 220, 26, '#0B0D18', `rx="10" stroke="${K.metal}" stroke-width="6"`) : '');

/** Mesa vista desde arriba, para los detalles de papeles. */
export const mesaArriba = (c = '#8A5A3B', o = '#754A2F') => rect(-60, -60, 840, 1400, c) + [70, 260, 450, 640, 830, 1020, 1210].map((y, i) => `<path d="M -60 ${y} H 780" stroke="${o}" stroke-width="6"/><path d="M ${120 + i * 70} ${y + 60} q 90 -24 190 0" stroke="${o}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');

/** Oficina del gerente: mampara con el faro, persiana y planta. */
export const gerencia = rect(-60, -60, 840, 1400, '#39426F') + rect(-60, -60, 840, 80, '#262F57') + lampara(360) + rect(390, 130, 300, 420, '#7FB4DE', lin) + Array.from({ length: 11 }, (_, i) => rect(394, 142 + i * 36, 292, 20, '#DCE4F5', `stroke="#9AA6CC" stroke-width="2"`)).join('')
  + rect(40, 150, 270, 200, '#2A3258', lin) + emblema(175, 250, 1.25) + rect(30, 430, 290, 24, '#6E4934', fina) + [[50, 70, K.naranja], [82, 96, K.verde], [112, 84, K.ambar], [142, 100, K.azul], [174, 76, '#A99BF5']].map(([x, h, c]) => rect(x, 430 - h, 28, h, c, fina)).join('') + rect(-60, 720, 840, 700, '#59648F') + rect(-60, 712, 840, 14, '#2A3258');
export const planta = (x, y, e = 1) => g(x, y, e, [-58, -30, 0, 30, 58].map((a) => `<path d="M 0 0 Q -34 -90 0 -190 Q 34 -90 0 0 Z" fill="${Math.abs(a) > 40 ? '#23794F' : '#2FA067'}" ${fina} transform="rotate(${a})"/>`).join('') + `<path d="M -52 0 H 52 L 38 96 H -38 Z" fill="#D9704A" ${lin}/>`);
/** Escritorio visto de frente. y = canto superior. */
export const escritorio = (y = 700, dentro = '') => rect(-60, y + 36, 840, 640, '#6E4934', lin) + rect(60, y + 80, 600, 300, '#5B3B2A', `rx="8" ${fina}`) + rect(-60, y, 840, 42, '#B98452', lin) + rect(-60, y + 5, 840, 8, '#D6A673') + dentro;
export const respaldo = (x, y, e = 1) => g(x, y, e, rect(-104, -210, 208, 360, '#20274B', `rx="46" ${lin}`) + rect(-78, -184, 156, 300, '#2D3768', 'rx="34"'));

/* ---------- Tienda ---------- */
const PRODUCTOS = [[K.naranja, 44, 74], [K.ambar, 34, 92], ['#8FD3FF', 50, 60], ['#A99BF5', 36, 84], [K.verde, 46, 70], ['#F2607D', 34, 96], ['#F4F0E4', 48, 64]];
const tabla = (y, k) => { let x = -46, s = ''; for (let i = 0; x < 760; i += 1) { const [c, w, h] = PRODUCTOS[(i * 3 + k) % PRODUCTOS.length]; s += rect(x, y - h, w, h, c, `rx="7" ${fina}`) + rect(x + 6, y - h * 0.62, w - 12, h * 0.26, '#fff', 'opacity=".6" rx="3"'); x += w + 12 + ((i + k) % 3) * 6; } return s + rect(-60, y, 840, 20, '#8A5A3B', fina); };
export const tienda = rect(-60, -60, 840, 1400, '#3E6B62') + rect(-60, -60, 840, 1000, '#2E524B', 'opacity=".55"') + [190, 330, 470, 610].map(tabla).join('')
  + `<path d="M -60 -60 H 780 V 60 H -60 Z" fill="${K.naranja}"/>` + Array.from({ length: 7 }, (_, i) => `<path d="M ${-60 + i * 120} -60 h 60 V 60 a 30 26 0 0 1 -60 0 Z" fill="${K.blanco}" ${fina}/><path d="M ${i * 120} -60 h 60 V 60 a 30 26 0 0 1 -60 0 Z" fill="${K.naranja}" ${fina}/>`).join('');
export const registradora = (x, y, e = 1) => g(x, y, e, rect(-86, -74, 172, 74, '#2F3A63', `rx="10" ${lin}`) + `<path d="M -70 -74 L -52 -128 H 52 L 70 -74 Z" fill="#46558C" ${lin}/>` + rect(-40, -168, 84, 44, K.tinta, `rx="8" ${lin}`) + rect(-32, -160, 68, 28, '#1F9A60', 'rx="4"') + Array.from({ length: 8 }, (_, i) => rect(-48 + (i % 4) * 25, -116 + Math.floor(i / 4) * 20, 18, 13, '#D9E0F5', 'rx="3"')).join('') + rect(-70, -34, 140, 10, K.tinta, 'rx="5"'));
export const frasco = (x, y, e = 1, c = K.naranja) => g(x, y, e, rect(-34, -92, 68, 92, '#CFEBFF', `rx="12" opacity=".55"`) + [[-14, -14], [12, -16], [0, -36], [-18, -44], [18, -46], [2, -62]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="12" fill="${i % 2 ? c : K.ambar}" stroke="${K.tinta}" stroke-width="2.5"/>`).join('') + rect(-34, -92, 68, 92, 'none', `rx="12" ${fina}`) + rect(-38, -108, 76, 20, K.naranja, `rx="6" ${fina}`));

/* ---------- Oficina de quejas: luz cálida ---------- */
export const quejas = rect(-60, -60, 840, 1400, '#B9775A') + rect(-60, -60, 840, 1400, '#7A3F3A', 'opacity=".25"') + rect(388, 120, 280, 330, '#FFD98A', lin) + `<path d="M 528 120 V 450 M 388 285 H 668" stroke="#F4F0E4" stroke-width="14"/><path d="M 388 450 L 668 450 L 560 1100 H 60 Z" fill="#FFE7B0" opacity=".16"/>`
  + rect(36, 330, 210, 380, '#6E4934', lin) + [330, 456, 582].map((y, k) => rect(48, y + 12, 186, 106, '#4A2F22') + Array.from({ length: 6 }, (_, i) => rect(54 + i * 30, y + 30 + ((i + k) % 3) * 8, 24, 88 - ((i + k) % 3) * 8, [K.azul, K.naranja, '#F4F0E4', K.verde, '#A99BF5', K.ambar][(i + k) % 6], `stroke="${K.tinta}" stroke-width="3"`)).join('')).join('') + rect(-60, 760, 840, 640, '#8A5A3B');
export const letreroQuejas = (x, y, e = 1) => g(x, y, e, `<path d="M -90 -80 V -40 M 90 -80 V -40" stroke="${K.tinta}" stroke-width="6"/>` + rect(-140, -44, 280, 88, K.papel, `rx="12" ${lin}`) + txt('QUEJAS', 0, 20, 56, '#7A3F3A', centro));
export { fajoBueno };
