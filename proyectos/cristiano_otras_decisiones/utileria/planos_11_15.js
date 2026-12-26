// Planos por palabra de los beats 11 a 15. Mismo sistema que planos.js; las piezas nuevas de esta tanda viven aquí.
import { K, g, rect, elipse, txt, centro, mz, lim, sv, golpe, ida, parpadea, actor, borroso } from '@libreria/personajes2d/index.js';
import { DEFS, pon, dePie, conFilo, alfa, zoom } from './puesta.js';
import { pasoEspaldas, celebraEspaldas, POSES, camisetaColgada, piernasEspaldas, CAMISETAS } from './cuerpo.js';
import { LUZ, MED, SOM, NEG, relleno, borde, pincel } from './trazo.js';
import { copa, copaHueca, trofeoBalon } from './trofeos.js';
import { campo, campoBorroso, vestuario } from './lugares.js';
import { quiza, dato } from './rotulos.js';

const respiro = (t, k = 2.1) => 9 * Math.sin(t * k);
const plano = (f) => (t, v) => DEFS + f(t, v);
const L = (w = 6) => `stroke="${K.tinta}" stroke-width="${w}" stroke-linejoin="round"`;
const memo = new Map(), fijo = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };

/* ------------------------------------------------------------------ piezas nuevas */
/** Sentado: el muslo viene hacia la cámara y se acorta; la espinilla cae recta. El asiento queda en la altura 2300 del dibujo. */
const PIERNAS_SENTADO = [{ codo: [345, 2620], muneca: [330, 3500], mano: -4 }, { codo: [345, 2620], muneca: [365, 3490], mano: -10 }];
const sentado = (r = 0) => ({ base: 'abajo', sobre: [true, true], mano: 'posada', cifra: [1000, 0.82], piernas: PIERNAS_SENTADO, tronco: 0, brazos: [{ codo: [640, 1640 + r], muneca: [385, 2170 + r * 0.3], mano: 14 }, { codo: [665, 1660 + r], muneca: [400, 2200 + r * 0.3], mano: 10 }] });
/** Regazo visto de frente: el pantalón corto hacia la cámara y la rodilla por delante de su borde. En unidades del dibujo. */
function regazo(equipo, w) {
  const C = CAMISETAS[equipo], X = (l, p) => p.map(([x, y, ...c]) => [446 + l * x, y, ...c]);
  return [-1, 1].map((l) => { const tela = X(l, [[6, 2060, 1], [380, 2060, 1], [470, 2210], [512, 2400], [500, 2540], [350, 2590], [180, 2570], [70, 2480], [20, 2320]]), rod = X(l, [[190, 2560], [222, 2450], [340, 2405], [462, 2450], [496, 2570], [476, 2720], [430, 2850], [250, 2850], [206, 2720]]);
    const som = l > 0 ? [[190, 2560], [222, 2450], [300, 2412], [268, 2560], [300, 2720], [320, 2850], [250, 2850], [206, 2720]] : [[496, 2570], [462, 2450], [390, 2412], [430, 2560], [400, 2720], [380, 2850], [430, 2850], [476, 2720]];
    return borde(tela, w) + relleno(tela, C.pantalon) + relleno(X(l, l > 0 ? [[6, 2060, 1], [120, 2060, 1], [130, 2300], [200, 2560], [70, 2480], [20, 2320]] : [[380, 2060, 1], [470, 2210], [512, 2400], [500, 2540], [440, 2560], [420, 2300], [330, 2060, 1]]), NEG, 'opacity=".24"')
      + pincel(X(l, [[130, 2230, 1], [250, 2300, 12], [380, 2270, 1]]), NEG, 'opacity=".3"') + borde(rod, w) + relleno(rod, LUZ) + relleno(X(l, som), MED) + pincel(X(l, [[270, 2730, 1], [345, 2768, 9], [420, 2726, 1]]), SOM); }).join('');
}
/** Con el muslo acortado, los picos de la entrepierna del pantalón quedarían colgando: se recorta ese hueco entre las rodillas. */
const sinPicos = (id, x, y, e, desde, svg) => `<clipPath id="${id}"><path clip-rule="evenodd" d="M -300 -300 H 1020 V 1600 H -300 Z M ${(x - 165 * e).toFixed(1)} ${(y + desde * e).toFixed(1)} H ${(x + 165 * e).toFixed(1)} V 1590 H ${(x - 165 * e).toFixed(1)} Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
/** Figura sentada de frente: piernas, regazo y encima el tronco con las manos sobre las rodillas. */
// La primera capa solo aporta las piernas: su cabeza queda bajo la del tronco y no lleva marca de rostro.
const ponSentado = (o, x, y, e) => sinPicos('sp_f', x, y, e, 2060, pon(o, x, y, e).replace(' data-vc-rostro="cristiano"', '')) + `<g transform="translate(${(x - 452 * e).toFixed(2)} ${(y - 400 * e).toFixed(2)}) scale(${e.toFixed(4)})">${regazo(o.equipo, o.tinta)}</g>` + pon({ ...o, piernas: false }, x, y, e);
const sentadoEspaldas = (r = 0) => ({ base: 'abajo', sinManos: true, tronco: 0, brazos: [{ dy: 34, codo: [585, 1660 + r], muneca: [360, 2040 + r] }, { dy: 34, codo: [600, 1665 + r], muneca: [350, 2050 + r] }] });
/** Cadera de quien se sienta de espaldas: el pantalón se ensancha y se aplana sobre la tabla (fondo en 2345 del dibujo). */
function cadera(equipo, w) {
  const X = (p) => p.map(([x, y, ...c]) => [463 + x, y, ...c]), f = X([[-385, 2040, 1], [385, 2040, 1], [432, 2170], [446, 2270], [400, 2336], [220, 2346], [0, 2338], [-220, 2346], [-400, 2336], [-446, 2270], [-432, 2170]]);
  return borde(f, w) + relleno(f, CAMISETAS[equipo].pantalon) + relleno(X([[-385, 2040, 1], [385, 2040, 1], [410, 2150, 1], [0, 2215], [-410, 2150, 1]]), NEG, 'opacity=".26"') + relleno(X([[-385, 2040, 1], [-250, 2040, 1], [-270, 2200], [-240, 2342, 1], [-400, 2336], [-446, 2270], [-432, 2170]]), NEG, 'opacity=".24"')
    + pincel(X([[0, 2170, 1], [-5, 2250, 10], [0, 2336, 5]]), NEG, 'opacity=".45"') + pincel(X([[150, 2290, 1], [270, 2268, 11], [390, 2215, 1]]), NEG, 'opacity=".28"');
}
/** Banca vista desde atrás y un poco desde arriba: cara de arriba, canto y cuatro patas cortas. y = borde trasero, donde apoya la cadera. */
const bancaAtras = (x1, x2, y, piso) => elipse((x1 + x2) / 2, piso - 4, (x2 - x1) / 2 + 16, 15, '#04061A', 'opacity=".5"') + [x1 + 62, x2 - 82].map((x) => rect(x, y + 16, 20, piso - y - 34, '#2E1B0D', L(5))).join('') + [x1 + 22, x2 - 50].map((x) => rect(x, y + 16, 28, piso - y - 16, '#5A371C', L())).join('')
  + `<path d="M ${x1 + 20} ${y - 30} H ${x2 - 20} L ${x2} ${y} H ${x1} Z" fill="#B47C48" ${L(7)}/><path d="M ${x1 + 14} ${y - 15} H ${x2 - 14}" stroke="#8A5A30" stroke-width="4"/>` + rect(x1, y, x2 - x1, 24, '#7A4C27', L(7));
/** Banca de madera: tabla y patas hasta el piso. */
const banca = (x1, x2, y, piso) => elipse((x1 + x2) / 2, piso, (x2 - x1) / 2 + 20, 16, '#04061A', 'opacity=".5"') + [x1 + 34, x2 - 62].map((x) => rect(x, y + 20, 28, piso - y - 20, '#4F3018', L())).join('') + rect(x1, y, x2 - x1, 34, '#8A5A30', `rx="6" ${L(7)}`) + rect(x1 + 6, y + 5, x2 - x1 - 12, 8, '#B47C48', 'rx="4"');
/** Oscurece todo el cuadro menos el haz de un foco que cae en (x, piso). */
const penumbra = (id, x, piso, op, r = 225) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1120" height="1700"><rect x="-200" y="-200" width="1120" height="1700" fill="#fff"/><g filter="url(#p2d14)"><path d="M ${360 + (x - 360) * 0.8 - 75} -80 h 150 L ${x + r} ${piso} H ${x - r} Z" fill="#000"/><ellipse cx="${x}" cy="${piso}" rx="${r}" ry="46" fill="#000"/></g></mask><rect x="-200" y="-200" width="1120" height="1700" fill="#050820" opacity="${op.toFixed(3)}" mask="url(#${id})"/>`;
const haz = (x, piso, o, r = 225, color = '#FFF1B8') => `<g filter="url(#p2d14)" opacity="${o.toFixed(3)}"><path d="M ${360 + (x - 360) * 0.8 - 75} -80 h 150 L ${x + r} ${piso} H ${x - r} Z" fill="${color}" opacity=".3"/><ellipse cx="${x}" cy="${piso}" rx="${r}" ry="42" fill="${color}" opacity=".5"/></g>`;
export const sinNumero = (equipo, o) => camisetaColgada(equipo, o).replace(/(?:<rect[^>]*>)?<g transform="translate\(442 580\)[\s\S]*?<\/g>/, '');
/** Estadio sin público: butacas vacías y cinco focos en la viga. `luces` = 0..1 por foco; `marca` envuelve los focos para nombrarlos actor. */
const FOCOS = [80, 220, 360, 500, 640];
const estadioVacio = (h, luces, marca = (x) => x) => fijo(`ev${h}`, () => { let o = rect(-200, -400, 1120, h + 420, 'url(#luNoche)');
  for (let f = 0; f < 3; f += 1) { const y = h - 330 + f * 110; o += `<path d="M -200 ${y - 90} Q 360 ${y + 60} 920 ${y - 90} V ${h + 10} H -200 Z" fill="${['#161D4A', '#1D2660', '#253078'][f]}" ${L(5)}/>`;
    for (let k = 0; k < 3; k += 1) for (let i = 0; i < 40; i += 1) { const x = -160 + i * 27 + (k % 2) * 13, u = (x - 360) / 560; o += rect((x - 9).toFixed(0), (y + 14 - 82 * u * u + k * 28).toFixed(0), 18, 15, ['#3A4890', '#445399', '#333F83'][(i + k) % 3], 'rx="4"'); } }
  o += rect(-200, h - 26, 1120, 36, '#0E1540', L(5)) + rect(-200, h, 1120, 1600 - h, 'url(#luPasto)'); for (let i = -10; i < 10; i += 2) o += `<path d="M ${360 + i * 70} ${h} L ${430 + i * 70} ${h} L ${620 + i * 260} 1500 L ${360 + i * 260} 1500 Z" fill="#7BE09A" opacity=".14"/>`;
  return o + rect(-200, 96, 1120, 18, '#39426A', L(5)); })
  + rect(-200, -400, 1120, 2000, '#050820', `opacity="${(0.62 * (1 - luces.reduce((a, b) => a + b, 0) / 5)).toFixed(3)}"`)
  + marca(FOCOS.map((x, i) => rect(x - 52, 108, 104, 52, '#39426A', `rx="8" ${L(5)}`) + [-32, 0, 32].map((d) => elipse(x + d, 134, 13, 13, '#59648F') + elipse(x + d, 134, 13, 13, '#FFF6CF', `opacity="${luces[i].toFixed(2)}"`)).join('') + (luces[i] > 0.01 ? `<g opacity="${luces[i].toFixed(2)}">${elipse(x, 134, 150, 150, 'url(#luFoco)')}<path d="M ${x - 44} 160 H ${x + 44} L ${360 + (x - 360) * 1.1 + 150} 830 H ${360 + (x - 360) * 1.1 - 150} Z" fill="url(#luHaz)" opacity=".5"/></g>` : '')).join(''));
const rotulo = (t, k, ancho) => actor('rotulo', dato(t, 360, 116, 0.8 + 0.2 * k, ancho));

/* ================================================================== 11 · Madrid */
const b11foco = plano((t, v) => {
  const mu = v.s('mucho'), no = v.s('no'), va = v.s('valorado'), k = sv(t, no - 0.05, va), x = mz(320, 800, k), alza = sv(t, mu - 0.1, mu + 0.25), y = 415, e = 0.4, asiento = y + 1880 * e, piso = 1420;
  return zoom(borroso(vestuario([0.3, 0.3, 0.3]), 6) + rect(-200, 1000, 1120, 500, '#232A55') + banca(-90, 810, asiento, piso)
    + actor('cristiano', ponSentado({ equipo: 'madrid', cara: 'seria', tinta: 13, pose: sentado(respiro(t)), giroCabeza: mz(-4, 1, alza) - 3 * k, parpado: Math.min(mz(0.45, 1, alza) - 0.3 * sv(t, va - 0.2, va + 0.2), parpadea(t, 1.9)) }, 320, y + 14 * (1 - alza), e))
    + penumbra('pn11', x, 1330, 0.6, 340) + actor('luz_foco', haz(x, 1330, 0.75, 340)), 1.0 + 0.04 * v.p, 330, 420);
});
const b11cara = plano((t, v) => borroso(vestuario([0.35, 0.2, 0.3]), 6) + pon({ retrato: true, equipo: 'madrid', cara: 'pensativo', numero: false, piernas: false, tinta: 9, giroCabeza: mz(1.5, -2, sv(t, 0, 0.9)), parpado: parpadea(t, 0.35) }, 360, 500, 0.66 + 0.03 * t)
  + rotulo('LO DIJO ÉL', golpe(t, 0.12, 0.28), 560));
const b11puestos = plano((t, v) => {
  const ve = v.s('veía'), i = v.s('indispensable'), va = i + 0.12;
  // Parpadeo escrito a mano: dos bajones y se apaga. Nada aleatorio.
  const suya = t < va ? 1 - 0.55 * ida(t, ve, ve + 0.05, ve + 0.08, ve + 0.14) - 0.75 * ida(t, ve + 0.2, ve + 0.24, ve + 0.27, ve + 0.31) : 0.02 + 0.98 * (1 - sv(t, va, va + 0.12));
  const z = mz(0.74, 1, sv(t, ve - 0.3, i + 0.5)), prende = (j) => sv(t, -0.1 + j * 0.09, 0.08 + j * 0.09);
  // El actor «perchas» es la suya, la única que se apaga; las demás siguen fuera del cuadro.
  return rect(-200, -200, 1120, 1700, '#1B2247') + rect(-200, 760, 1120, 800, '#2B3360')
    + zoom(rect(-900, 900, 2600, 900, '#2B3360') + vestuario([prende(0), prende(1), suya * prende(2), prende(3), prende(4)], (j, x) => g(x, 250, 0.225, j === 2 ? camisetaColgada('madrid', { mece: 1.5 * Math.sin(t * 2) }) : sinNumero('madrid')).replace(/^<g/, j === 2 ? '<g data-vc-actor="perchas"' : '<g'), { x0: -390 }), z, 360, 360);
});

/* ================================================================== 12 · Neutra */
const b12mira = plano((t, v) => borroso(vestuario([0.6, 0.8, 0.6]), 6)
  + actor('cristiano', ponSentado({ equipo: 'neutra', cara: 'seguro', numero: false, tinta: 11, pose: sentado(respiro(t)), giroCabeza: mz(-3, 0, sv(t, 0, 0.3)) }, 360, mz(400, 420, v.p), mz(0.36, 0.43, sv(t, 0, 0.6)))));
/** Con sus ojos: la camiseta gris en su percha, sola bajo la luz de la taquilla. Llega balanceándose y «TÚ» aparece en la tela. */
const b12camiseta = plano((t, v) => {
  const k = golpe(t, v.s('y') + 0.12, 0.3), mece = 6 * Math.exp(-t * 1.9) * Math.cos(t * 6.5) + 1.1 * Math.sin(t * 2.2), BARRA = 282;
  return zoom(zoom(vestuario([0.2, 1, 0.2]), 1.65, 360, 200) + elipse(360, 520, 330, 380, 'url(#luFoco)', 'opacity=".45"')
    + actor('manos_camiseta', g(360, BARRA, 0.38, sinNumero('neutra', { tinta: 14, mece })) + (k > 0 ? `<g transform="rotate(${mece.toFixed(2)} 360 ${BARRA})">${g(360, 580, k, txt('TÚ', 0, 56, 158, K.blanco, `${centro} stroke="${K.tinta}" stroke-width="16" stroke-linejoin="round" paint-order="stroke"`))}</g>` : '')), 1 + 0.04 * v.p, 360, 520);
});
const hueco = (x, luz, dentro, id) => `<clipPath id="${id}"><rect x="${x - 115}" y="260" width="230" height="440"/></clipPath><g clip-path="url(#${id})">${dentro}${rect(x - 115, 260, 230, 440, '#050820', `opacity="${(0.82 * (1 - luz)).toFixed(2)}"`)}</g>`;
/** Marco y luz del piso: con los letreros, es el actor «tunel»; el lugar de dentro va recortado y aparte. */
const puerta = (x, luz) => rect(x - 115, 260, 230, 440, 'none', `stroke="${K.tinta}" stroke-width="26"`) + rect(x - 115, 260, 230, 440, 'none', `stroke="${luz > 0.4 ? '#FFD36B' : '#4A5486'}" stroke-width="10"`)
  + `<path d="M ${x - 115} 705 H ${x + 115} L ${x + (x - 360) * 0.5 + 170} 1300 H ${x + (x - 360) * 0.5 - 170} Z" fill="url(#luPiso)" opacity="${luz.toFixed(2)}"/>`;
const letrero = (t, x, luz, k) => g(x, 172, 1 + 0.03 * Math.sin(Math.PI * lim(k)), rect(-137, -46, 274, 92, luz > 0.4 ? '#0B1238' : '#141A3E', `rx="16" stroke="${luz > 0.4 ? K.ambar : '#4A5486'}" stroke-width="7"`) + txt(t, 0, 16, 43, luz > 0.4 ? K.blanco : '#7F8DCB', centro));
const b12salidas = plano((t, v) => {
  const ya = v.s('ya'), va = v.s('valoran'), a = sv(t, 0, 0.16) * (1 - 0.95 * sv(t, va, va + 0.35)), b = sv(t, ya - 0.04, ya + 0.14);
  const casa = g(180 - 150 * 0.86, 210, 0.86, vestuario([1], (_, x) => g(x, 250, 0.2, sinNumero('neutra', { mece: 2 * Math.sin(t * 2) })), { x0: 0 })), calle = g(540 - 360 * 0.46, 520 - 620 * 0.46, 0.46, campo(620, 'noche', 1));
  return rect(-200, -200, 1120, 1700, '#1F285C') + rect(-200, 700, 1120, 900, '#2E376F') + rect(-200, 694, 1120, 12, K.tinta) + hueco(180, a, casa, 'pu_a') + hueco(540, b, calle, 'pu_b') + actor('tunel', puerta(180, a) + puerta(540, b) + letrero('TE QUEDAS', 184, a, t / 0.3) + letrero('TE VAS', 536, b, (t - ya) / 0.3))
    + dePie({ equipo: 'neutra', cara: 'silueta', variante: 'corto', numero: false, tinta: 16, giroCabeza: mz(-5, 5, sv(t, ya, ya + 0.3)), pose: { base: 'abajo', tronco: mz(-2, 2.4, sv(t, ya, ya + 0.4)), brazos: [{ a: 6, c: -8 }, { a: 8, c: -10 }], piernas: [{ a: 3 }, { a: 7, c: -3 }] } }, 360, 838, 0.125, 0, 620, 'puContraluz');
});

/* ================================================================== 13 · United · sobrio: solo cambia la luz */
const b13estadio = plano((t, v) => {
  const apaga = [v.s('En') + 0.15, v.s('vivió') + 0.4, 99, v.s('durísimo'), v.s('vivió') - 0.05], luces = apaga.map((a) => 1 - sv(t, a, a + 0.3));
  return zoom(estadioVacio(620, luces, (x) => actor('estadio', x)) + g(360, 722, 0.36, bancaAtras(-230, 230, 0, 140)), 1.02 + 0.12 * v.p, 360, 620);
});
const b13solo = plano((t, v) => {
  const h = v.s('hijo'), n = v.s('nacido'), baja = sv(t, h - 0.3, n), calida = sv(t, n - 0.35, n + 0.5), y = 335, e = 0.19, asiento = y + 1950 * e, piso = asiento + 142;
  // La cadera y la camiseta van por delante de la tabla; las piernas bajan al otro lado: bajo la tabla asoman medias y botas, algo más lejos que las patas.
  const eP = 0.17, suelas = piso - 14, pies = `<clipPath id="pies13"><rect x="100" y="${asiento + 10}" width="520" height="200"/></clipPath><g clip-path="url(#pies13)">${[-62, 62].map((x) => elipse(360 + x, suelas - 1, 44, 8, '#04061A', 'opacity=".6"')).join('')}<g filter="url(#puContraluz)"><g transform="translate(${360 - 463 * eP} ${suelas - 4328 * eP}) scale(${eP})">${fijo('pies13', () => piernasEspaldas('united', 14, [{ a: 4 }, { a: 4.6, s2: 0.985 }]))}</g></g></g>`;
  const el = actor('cristiano', `<g filter="url(#puContraluz)"><g transform="translate(${360 - 463 * e} ${y - 400 * e}) scale(${e})">${cadera('united', 13)}</g>${pon({ equipo: 'united', cara: 'espaldas', piernas: false, tinta: 13, giroCabeza: mz(0, 3, sv(t, 0.2, 1.8)), pose: sentadoEspaldas(6 * Math.sin(t * 1.5)) }, 360, y, e)}</g>`);
  const sombraBanca = `<g filter="url(#p2d14)">${elipse(360, piso - 12, 225, 24, '#04061A', 'opacity=".55"')}</g>`;
  return zoom(borroso(estadioVacio(640, [0, 0, 1 - 0.5 * baja, 0, 0]), 6) + sombraBanca + pies + bancaAtras(125, 595, asiento, piso) + elipse(360, asiento - 4, 104, 10, '#1A0D05', 'opacity=".55"') + el + penumbra('pn13', 360, piso, mz(0.3, 0.66, baja), 230)
    + actor('luz_foco', haz(360, piso, mz(1, 0.5, baja), 230) + haz(360, piso, 0.75 * calida, 230, '#FFB45E')), 1.0 + 0.07 * v.p, 360, 560);
});

/* ================================================================== 14 · United · sobrio */
const CAL = { x: 95, y: 170, w: 530, h: 640 };
const b14calendario = plano((t, v) => {
  const hi = v.s('hija'), es = v.s('estuvo'), ho = v.s('hospital'), { x, y, w, h } = CAL, c = 66, gx = x + (w - 7 * c) / 2, gy = y + 210;
  const paso = (ho + 0.12 - es) / 6, luz = sv(t, hi - 0.15, hi + 0.65), pasa = sv(t, 0.08, 0.8), fin = sv(t, ho + 0.1, ho + 0.8);
  const cabecera = (f) => rect(x, y, w, 150, f, L(7)) + rect(x + 150, y + 62, w - 300, 26, '#FBF3E4', 'rx="13" opacity=".85"');
  const celdas = Array.from({ length: 35 }, (_, i) => { const f = Math.floor(i / 7), k = i % 7, q = f === 2 ? luz : 0, s = f === 2 ? sv(t, es + k * paso - 0.05, es + k * paso + 0.4) : 0, X = gx + k * c + 4, Y = gy + f * (c + 12);
    return rect(X, Y, c - 8, c - 2, '#EFE6D2', `rx="9" stroke="#B9AE97" stroke-width="3"`) + (q > 0 ? rect(X, Y, c - 8, c - 2, '#FFD88A', `rx="9" stroke="#C8933C" stroke-width="4" opacity="${(q * (1 - s)).toFixed(3)}"`) : '') + (s > 0 ? rect(X, Y, c - 8, c - 2, '#8790B4', `rx="9" stroke="#5C658F" stroke-width="4" opacity="${s.toFixed(3)}"`) : ''); }).join('');
  const hoja = pasa < 1 ? `<g transform="translate(0 ${y + 150}) scale(1 ${(1 - pasa).toFixed(3)}) translate(0 ${-(y + 150)})">${rect(x, y + 150, w, h - 150, '#F7EFDD', L(7))}${Array.from({ length: 35 }, (_, i) => rect(gx + (i % 7) * c + 4, gy + Math.floor(i / 7) * (c + 12), c - 8, c - 2, '#EFE6D2', 'rx="9" stroke="#B9AE97" stroke-width="3"')).join('')}${rect(x, y + 150, w, h - 150, '#141A3E', `opacity="${(0.4 * pasa).toFixed(2)}"`)}</g>` : '';
  // La luz de una ventana cruza la pared y el papel.
  const vx = mz(-560, 60, sv(t, hi - 0.5, hi + 0.9)) + 16 * t, ventana = [0, 1].map((a) => [0, 1].map((b) => `<path d="M ${vx + a * 250 + b * 90} ${120 + b * 370} h 225 l 84 345 h -225 Z" fill="#FFE2A0"/>`).join('')).join('');
  return zoom(rect(-200, -200, 1120, 1700, '#2A3468') + rect(-200, 1010, 1120, 30, '#1B2247') + rect(-200, 1040, 1120, 500, '#202853') + rect(x + 14, y + 18, w, h, '#0B0F2A', 'opacity=".45"')
    + actor('calendario', rect(x, y, w, h, '#FBF3E4', L(7)) + celdas + hoja + cabecera('#4A5EA8') + [0, 1, 2, 3, 4, 5, 6].map((i) => rect(x + 52 + i * 68, y - 20, 14, 44, '#B9BFD6', `rx="7" ${L(4)}`)).join(''))
    + `<g opacity="${(0.24 * (1 - 0.65 * fin)).toFixed(3)}">${ventana}</g>` + rect(-200, -200, 1120, 1700, '#0A1030', `opacity="${(0.22 * fin).toFixed(3)}"`), 1 + 0.05 * v.p, 360, 560);
});
/** Globo de diálogo; la punta sale por abajo hacia (px, py). */
const globo = (x, y, w, h, px, py, dentro) => { const a = x + w * 0.24, r = 44, d = `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${a + 62} L ${px} ${py} L ${a} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`; return `<path d="${d}" fill="#05060D" opacity=".45" transform="translate(9 11)"/><path d="${d}" fill="${K.blanco}" ${L(8)}/>${dentro}`; };
const segunEl = (k = 1) => rotulo('SEGÚN ÉL', k, 500);
const b14cara = plano((t, v) => {
  const co = v.s('contó'), k = golpe(t, co - 0.04, 0.32);
  const lineas = [230, 180, 214].map((w, i) => { const q = sv(t, co + 0.16 + i * 0.24, co + 0.42 + i * 0.24); return q > 0 ? rect(420, 282 + i * 44, (w * q).toFixed(1), 20, '#5C658F', 'rx="10"') : ''; }).join('');
  return borroso(vestuario([0.4, 0.3, 0.5]), 14) + pon({ retrato: true, equipo: 'united', cara: 'seria', numero: false, piernas: false, tinta: 9, giroCabeza: mz(2, -1.5, sv(t, 0, 0.8)), parpado: Math.min(0.72, parpadea(t, 0.9)) }, 226, 540, 0.56 + 0.02 * t)
    + (k > 0 ? actor('globo', `<g transform="translate(400 460) scale(${k.toFixed(3)}) translate(-400 -460)">${globo(384, 236, 296, 190, 356, 632, lineas)}</g>`) : '') + segunEl(golpe(t, 0.02, 0.28));
});
const b14duda = plano((t, v) => {
  const de = v.s('de'), pa = v.s('palabra'), k = golpe(t, de + 0.06, 0.34), late = 0.05 * ida(t, pa, pa + 0.12, pa + 0.18, pa + 0.5);
  const lineas = [440, 360, 420, 250].map((w, i) => { const q = sv(t, 0.08 + i * 0.08, 0.36 + i * 0.08); return q >= 1 ? '' : g(140 + w / 2, 290 + i * 66, 1 - 0.5 * q, rect(-w / 2, -14, w, 28, '#5C658F', `rx="14" opacity="${(1 - q).toFixed(2)}"`), (i % 2 ? 1 : -1) * 9 * q); }).join('');
  return borroso(vestuario([0.4, 0.3, 0.5]), 14) + actor('globo', globo(70, 222, 580, 330, 300, 660, lineas + (k > 0 ? g(360, 392, k * (1 + late), txt('¿?', 0, 84, 250, '#4A5EA8', centro)) : '')))
    + conFilo(pon({ retrato: true, equipo: 'united', cara: 'espaldas', tinta: 10, piernas: false, giroCabeza: mz(2, -2, sv(t, de, pa + 0.4)), pose: { base: 'abajo', tronco: mz(0, -1, v.p) } }, 250, 770, 0.4), 'puFiloAzul') + segunEl();
});

/* ================================================================== 15 · todas y cierre Portugal */
const b15hincha = plano((t, v) => {
  const c = v.s('creció'), j = v.s('jugar'), k = sv(t, c - 0.12, j - 0.2), al = sv(t, j - 0.04, j + 0.25), alto = t > j - 0.06, e = mz(0.098, 0.142, k), s = mz(0.76, 1, k);
  const pose = { base: alto ? 'arriba' : 'abajo', tronco: 1.5 * Math.sin(t * 3), piernas: [{ a: 3, s1: s, s2: s }, { a: 6, c: -3, s1: s, s2: s }], brazos: alto ? [-1, 1].map((l) => ({ a: mz(-20, -2, al) + 2 * Math.sin(t * 9 + l), c: mz(30, 4, al), s1: 0.96, s2: 0.94 })) : [{ a: 5, c: -6 }, { a: 7, c: -9 }].map((q) => ({ ...q, s1: mz(0.86, 1, k), s2: mz(0.86, 1, k) })) };
  const f = 0.1 + t * 1.3, jx = mz(520, 600, v.p);
  return zoom(campo(430, 'noche', 1), 1.03) + dePie({ cara: 'espaldas', tinta: 24, pose: pasoEspaldas(f) }, jx, mz(655, 610, v.p), 0.045) + elipse(jx + 40, mz(653, 608, v.p), 7, 7, K.blanco, L(3))
    // Grada: baranda, peldaño donde pisa y respaldos de la fila de abajo.
    + rect(-60, 690, 840, 16, '#8290C8', L(5)) + [30, 210, 510, 690].map((x) => rect(x - 7, 700, 14, 110, '#6F7EC2', L(5))).join('') + rect(-60, 796, 840, 90, '#33408F', L(6)) + rect(-60, 800, 840, 12, '#6F7EC2') + rect(-60, 886, 840, 500, '#1D2660', L(6))
    + [0, 1, 2, 3, 4, 5].map((i) => rect(-24 + i * 132, 960, 112, 130, '#33408F', `rx="16" ${L(6)}`) + rect(-24 + i * 132, 1120, 112, 180, '#2A3570', `rx="16" ${L(6)}`)).join('')
    + actor('hincha', dePie({ cara: 'silueta', variante: 'corto', pelo: '#4A3020', piel: '#CC8A60', tinta: Math.round(mz(18, 14, k)), giroCabeza: 2 * Math.sin(t * 2), pose }, 280, 850, e));
});
const b15perchas = plano((t, v) => {
  const EQ = ['madrid', 'juventus', 'united', 'portugal'], luces = EQ.map((_, i) => sv(t, 0.02 + i * 0.19, 0.14 + i * 0.19)), z = mz(0.555, 0.57, v.p);
  return rect(-200, -200, 1120, 1700, '#1B2247') + rect(-200, 700, 1120, 900, '#2B3360') + zoom(rect(-900, 900, 2600, 900, '#2B3360') + actor('perchas', vestuario(luces, (i, x) => g(x, 250, 0.235 * (1 + 0.06 * Math.sin(Math.PI * luces[i])), camisetaColgada(EQ[i], { mece: 2 * Math.sin(t * 3 + i) })), { x0: -240 })), z, 360, 420);
});
const SITIOS = [[84, 712, 0.19], [156, 712, 0.19], [46, 838, 0.21], [118, 838, 0.21], [190, 838, 0.21]];
const b15celebra = plano((t, v) => {
  const es = v.s('eso'), q = v.s('quita'), luz = 0.35 + 0.65 * sv(t, es - 0.1, es + 0.25), sale = sv(t, q + 0.1, v.dur - 0.02), cae = sv(t, 0, 0.3);
  const brillo = (i) => ida(t, q - 0.3 + i * 0.05, q - 0.15 + i * 0.05, q, q + 0.3), pieza = (x, y, e, d) => elipse(x, y - 2, 88 * e, 15 * e, '#041209', 'opacity=".5"') + g(x, y, e, d);
  const flashes = luz > 0.6 ? Array.from({ length: 14 }, (_, i) => { const s = Math.max(0, Math.sin(t * 12 + i * 2.4)); return `<path d="M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z" transform="translate(${(i * 149) % 720} ${270 + ((i * 67) % 210)}) scale(${(s * 1.2).toFixed(2)})" fill="#FFFBE6"/>`; }).join('') : '';
  return zoom(actor('estadio', campo(560, 'noche', luz)) + flashes + actor('copas', SITIOS.map(([x, y, e], i) => pieza(x, y, e, copa(brillo(i)))).join('')) + actor('balones', SITIOS.map(([x, y, e], i) => pieza(720 - x, y, e * 1.25, trofeoBalon(20 + i * 40)) + (brillo(i) > 0.02 ? elipse(720 - x, y - 230 * e, 170 * e, 170 * e, 'url(#coBrillo)', `opacity="${(0.8 * brillo(i)).toFixed(2)}"`) : '')).join(''))
    + actor('cristiano', dePie({ cara: 'espaldas', tinta: 14, giroCabeza: 1.2 * Math.sin(t * 2), pose: celebraEspaldas(cae, ida(t, 0.24, 0.32, 0.36, 0.7)) }, 360, 800, 0.146, 60 * (1 - cae), 900)), mz(1.02, 2.3, sale), 360, 330);
});
const b15final = plano((t, v) => {
  const de = v.s('decisiones'), qu = v.s('quizá'), to = v.s('todavía'), k = sv(t, qu - 0.08, qu + 0.7), z = sv(t, to - 0.35, v.s('mayor') + 0.25), c = golpe(t, 0.16, 0.34), fuera = 1 - sv(z, 0.15, 0.7);
  const e = mz(0.255 + 0.006 * t, 0.74, z), y = mz(560, 500, z);
  return zoom(campo(700, 'oro'), 1 + 0.35 * z, 360, 460) + elipse(360, 400, 500, 500, 'url(#luSol)', `opacity="${(0.4 + 0.4 * k).toFixed(2)}"`)
    + (k > 0 ? actor('figura_dorada', `<g opacity="${(0.94 * k * (1 - z)).toFixed(3)}"><g filter="url(#puFigura)">${pon({ cara: 'seguro', numero: false, piernas: false, tinta: 12, pose: { base: 'abajo' } }, 478 + 60 * z, mz(470, 335, k) - 60 * z, mz(0.34, 0.42, k) + 0.3 * z)}</g></g>`) : '')
    + (fuera > 0.01 ? alfa(fuera, actor('copa_hueca', g(596 + 160 * z, 826, 0.74 * c, copaHueca(0.4 + 0.5 * ida(t, de, de + 0.2, de + 0.5, de + 0.9))))) : '')
    + conFilo(pon({ retrato: true, cara: 'seguro', tinta: Math.round(mz(12, 9, z)), piernas: z < 0.5, pose: { ...POSES.jarras(respiro(t)), tronco: mz(-1.4, 0, sv(t, 0, 1.2)) }, giroCabeza: mz(-2.5, 0, sv(t, 0.2, 1.4)), parpado: parpadea(t, 0.9, to + 0.02) }, mz(236, 360, z), y, e))
    + actor('rotulo', quiza(360, 104, 0.8 + 0.2 * golpe(t, 0, 0.28)));
});

export const PLANOS_11_15 = {
  beat_11: [{ en: 'inicio', svg: b11foco }, { en: 'Del', svg: b11cara }, { en: 'presidente', svg: b11puestos }],
  beat_12: [{ en: 'inicio', svg: b12mira }, { en: 'lugar', svg: b12camiseta }, { en: 'qué', svg: b12salidas }],
  beat_13: [{ en: 'inicio', svg: b13estadio }, { en: 'y', svg: b13solo }],
  beat_14: [{ en: 'inicio', svg: b14calendario }, { en: 'Él#2', svg: b14cara }, { en: 'dudaron', svg: b14duda }],
  beat_15: [{ en: 'inicio', svg: b15hincha }, { en: 'Su', svg: b15perchas }, { en: 'y', svg: b15celebra }, { en: 'Pero', svg: b15final }],
};
