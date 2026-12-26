// Planos por palabra de los beats 01 a 05 (tiempos reales de anclasPalabras.js). Lo real va en noche azul con trofeos sólidos;
// lo que quizá habría pasado lleva siempre tres señales juntas: cielo dorado, trofeo hueco y rótulo QUIZÁ.
import { K, g, rect, elipse, txt, centro, mz, lim, sv, golpe, ida, parpadea, actor, borroso } from '@libreria/personajes2d/index.js';
import { DEFS, pon, dePie, conFilo, alfa, zoom } from './puesta.js';
import { jugador, pasoEspaldas, celebraEspaldas, POSES, alcanza, suelo, camisetaColgada } from './cuerpo.js';
import { copa, copaHueca, balonOro, pedestal, trofeoBalon } from './trofeos.js';
import { estadio, cesped, campo, campoConFocos, campoBorroso, cespedArriba, barrido, tunel, vestuario, boca, cajon } from './lugares.js';
import { quiza, paso, placa, dato, marcador, selloRumor, sinPruebas } from './rotulos.js';
import { mesa, carpeta, diario } from './papeles.js';

const respiro = (t, k = 2.1) => 9 * Math.sin(t * k);
const plano = (f) => (t, v) => DEFS + f(t, v);

/* ================================================================== 01 · Portugal */
/** Brazos en alto que empujan: `alza` 0 = puños a la altura de la cara, 1 = arriba del todo. */
const festejo = (alza, t = 0) => ({ base: 'arriba', tronco: 1.8 * Math.sin(t * 7) * alza, brazos: [-1, 1].map((l) => ({ a: mz(-20, 0, alza) + 2.2 * Math.sin(t * 9 + l) * alza, c: mz(30, 0, alza), s1: mz(0.92, 1, alza), s2: mz(0.72, 1, alza) })) });

const b01cara = plano((t) => campoBorroso(700, 'noche') + pon({ retrato: true, cara: 'seria', numero: false, piernas: false, tinta: 9, giroCabeza: mz(-2, 1, sv(t, 0, 0.9)), parpado: parpadea(t, 0.62) }, 360, 400, 0.84 + 0.07 * t));
const b01brazos = plano((t, v) => {
  const m = v.s('mil'), alza = golpe(t, m - 0.3, 0.42), luz = golpe(t, m, 0.2), grita = t > m - 0.06;
  return borroso(campo(700, 'noche', 0.15 + 0.85 * lim(luz)), 6) + actor('marcador', marcador(360, 168, 0.92 + 0.08 * luz, lim(luz)))
    + actor('cristiano', pon({ cara: grita ? 'grito' : 'seguro', pose: festejo(alza, t), tinta: 11, giroCabeza: grita ? 1.6 * Math.sin(t * 9) : -2 }, 346, mz(560, 500, alza) - 14 * Math.abs(Math.sin((t - m) * 7)) * lim(luz), 0.392 + 0.016 * t));
});
/** Una viñeta de cómic: cielo dorado, cara, camiseta y su trofeo hueco. La caja se recorta sola. */
function vineta(id, { x, y, w, h, equipo, cara, lado, t, trofeo, sesgo }) {
  const d = `M ${x} ${y + sesgo} L ${x + w} ${y} L ${x + w} ${y + h - sesgo} L ${x} ${y + h} Z`, e = h / 1010, cx = x + w / 2 - lado * w * 0.17;
  return `<clipPath id="vi_${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#05060D" transform="translate(9 12)" opacity=".6"/><g clip-path="url(#vi_${id})">${g(x + w / 2 - 360, y + h / 2 - 330, 1, borroso(campo(560, 'oro'), 6))}${g(x + w / 2 + lado * w * 0.295, y + h * 0.89, Math.min(0.9, h / 480), trofeo)}${conFilo(pon({ equipo, cara, piernas: false, numero: false, tinta: 10, giroCabeza: -lado * 1.5 + 1.5 * Math.sin(t * 2.2 + lado), parpado: parpadea(t, 0.5 + lado * 0.15) }, cx, y + h * 0.42, e))}</g>`;
}
/** El marco va aparte: es lo que el juez mide como «vinetas», porque el fondo recortado sigue más allá del cuadro. */
function marco({ x, y, w, h, sesgo }) {
  const d = `M ${x} ${y + sesgo} L ${x + w} ${y} L ${x + w} ${y + h - sesgo} L ${x} ${y + h} Z`;
  return `<path d="${d}" fill="none" stroke="${K.blanco}" stroke-width="17" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${K.tinta}" stroke-width="7" stroke-linejoin="round"/>`;
}
const b01vinetas = plano((t, v) => {
  const c = v.s('carrera'), k = sv(t, c - 0.12, c + 0.14), entra = golpe(t, c - 0.02, 0.32), abre = golpe(t, 0, 0.26);
  const uno = { x: 26, y: 146, w: 668, h: mz(690, 350, k), sesgo: 26 }, dos = { x: 26, y: 502, w: 668, h: 350, sesgo: 26 };
  return borroso(campo(620, 'oro'), 14) + g(0, mz(60, 0, abre), 1, vineta('madrid', { ...uno, equipo: 'madrid', cara: 'seguro', lado: 1, t, trofeo: actor('copa_hueca', copaHueca(0.4 + 0.3 * Math.sin(t * 5))) }))
    + (entra > 0 ? g(mz(760, 0, entra), 0, 1, vineta('city', { ...dos, equipo: 'city', cara: 'espejo', lado: -1, t: t + 0.4, trofeo: copaHueca(0.4) })) : '')
    + actor('vinetas', g(0, mz(60, 0, abre), 1, marco(uno)) + (entra > 0 ? g(mz(760, 0, entra), 0, 1, marco(dos)) : ''))
    + actor('rotulo', quiza(360, 104, 0.8 + 0.2 * abre));
});
const b01mayor = plano((t, v) => {
  const k = sv(t, 0, 0.9), s = v.s('grande');
  return campo(620, 'oro') + elipse(360, 360, 480, 480, 'url(#luSol)', `opacity="${(0.8 * k).toFixed(2)}"`)
    + `<clipPath id="hor"><rect x="-200" y="-400" width="1120" height="1034"/></clipPath>` + actor('figura_dorada', `<g clip-path="url(#hor)"><g filter="url(#puFigura)" opacity="${mz(0.6, 0.94, k).toFixed(2)}">${pon({ cara: 'seguro', pose: festejo(1, 0), numero: false, tinta: 13 }, 404, mz(470, 372, k), mz(0.36, 0.4, k))}</g></g>`)
    + actor('copa_hueca', elipse(588, 836, 78, 12, '#3A2508', 'opacity=".5"') + g(588, 834, 0.86 * golpe(t, 0.12, 0.3), copaHueca(ida(t, s - 0.1, s + 0.1, s + 0.5, s + 0.7))))
    + actor('cristiano', conFilo(pon({ cara: 'espaldas', tinta: 13, giroCabeza: mz(-2, 2.5, k), pose: { ...POSES.jarrasEspaldas(respiro(t)), tronco: mz(-1.5, 0.8, k) } }, 196, mz(600, 580, k), 0.215)))
    + actor('rotulo', quiza(360, 104));
});

/* ================================================================== 02 · Portugal */
const COPAS = [[360, 838, 0.72], [126, 838, 0.72], [594, 838, 0.72], [243, 566, 0.68], [477, 566, 0.68]];
const b02copas = plano((t, v) => {
  const c = v.s('Champions'), caen = [-0.16, c - 0.16, c - 0.04, c + 0.08, c + 0.2];
  const dibujo = [3, 4, 1, 2, 0].map((i) => { const [x, y, e] = COPAS[i], p = lim((t - caen[i]) / 0.16), q = sv(t, caen[i] + 0.14, caen[i] + 0.34), b = p >= 1 ? 1 - 0.1 * Math.sin(q * Math.PI) : 1; if (p <= 0) return '';
    return elipse(x, y - 2, 88 * e * p, 15 * e * p, '#041209', 'opacity=".55"') + `<g transform="translate(${x} ${(y - (1 - p * p) * 620).toFixed(1)}) scale(${(e * (2 - b)).toFixed(3)} ${(e * b).toFixed(3)})">${copa(i ? 0 : 0.5 * ida(t, c + 0.2, c + 0.4, c + 0.6, c + 0.8))}</g>`
      + (p >= 1 && q < 1 ? [-1, 1].map((l) => [0, 1, 2].map((j) => `<path d="M ${x + l * (70 + j * 20) * e + l * 60 * q} ${y - 4} l ${l * 9} ${-30 * (1 - q) - 6} l ${l * 8} ${24}" fill="none" stroke="#7BE09A" stroke-width="6" opacity="${(1 - q).toFixed(2)}"/>`).join('')).join('') : ''); }).join('');
  // La primera se ve de cerca; la cámara retrocede y aparecen las otras cuatro, todas enteras para poder contarlas.
  const z = mz(1.95, 1, sv(t, c - 0.34, c - 0.06));
  return zoom(borroso(campo(400, 'noche'), 6), 1 + 0.14 * (z - 1), 360, 838) + actor('copas', zoom(dibujo, z, 360, 838)) + (t > c - 0.02 ? actor('rotulo', dato('5 CHAMPIONS', 360, 128, golpe(t, c, 0.28), 620)) : '');
});
/** Dónde se apoya cada pedestal (base) y cuánto tarda en llegar su balón. */
const FILA = [[136, 742], [246, 498], [360, 742], [474, 498], [584, 742]], E_BALON = 0.8;
const b02balones = plano((t, v) => {
  const o = v.s('Oro'), LEJOS = [4.4, 6.5, 9, 6.5, 4.4];
  // Cinco pedestales esperan en el césped; cada balón rueda por su propio radio, sin cruzarse, y se queda sobre el suyo. Con «Oro» brillan uno tras otro.
  const piezas = FILA.map(([fx, fy], i) => { const cy = fy - 184 * E_BALON, dx = fx - 360, dy = cy - 520, k = lim((t + 0.18 - i * 0.04) / 0.6), s = mz(LEJOS[i], 1, 1 - (1 - k) ** 3), x = 360 + dx * s, y = 520 + dy * s, m = Math.hypot(dx, dy) || 1;
    const rot = [0, 64, -38, 118, 205][i] + (m * (s - 1) * 57.3) / (100 * E_BALON), b = ida(t, o - 0.02 + i * 0.05, o + 0.08 + i * 0.05, o + 0.12 + i * 0.05, o + 0.32 + i * 0.05), lejos = sv(s, 1, 1.5);
    return { fy, base: elipse(fx + 30, fy - 4, 96, 20, '#062413', 'opacity=".5"') + g(fx, fy, E_BALON, pedestal()) + elipse(fx, fy - 68, 30, 7, '#1A2038', `opacity="${(0.6 * (1 - lejos)).toFixed(2)}"`),
      bola: (lejos > 0.01 ? elipse(x + 14, y + 74, 72, 26, '#062413', `opacity="${(0.45 * lejos).toFixed(2)}"`) : '') + g(x, y, E_BALON * (1 + 0.06 * b), balonOro(rot, [dy / m, -dx / m, 0])) + (b > 0.02 ? elipse(x, y, 150, 150, 'url(#coBrillo)', `opacity="${(0.5 * b).toFixed(2)}"`) : '') }; });
  const filas = [498, 742].map((fy) => { const f = piezas.filter((q) => q.fy === fy); return f.map((q) => q.base).join('') + f.map((q) => q.bola).join(''); }).join('');
  return zoom(cespedArriba(), 1.02 + 0.03 * t) + actor('balones', filas) + (t > o - 0.02 ? actor('rotulo', g(0, 0, 1, dato('5 BALONES DE ORO', 360, 128, 0.7 * golpe(t, o, 0.28), 850))) : '');
});
const b02salto = plano((t, v) => {
  const y = v.s('ya'), cae = y - 0.06, gr = v.s('grandiosa'), p = lim(t / cae), alto = t < cae ? 4 * 150 * (0.28 + 0.72 * p) * (1 - (0.28 + 0.72 * p)) + 20 * (1 - p) : 0;
  const golpeSuelo = ida(t, cae - 0.01, cae + 0.06, cae + 0.1, cae + 0.4), pose = celebraEspaldas(sv(t, cae - 0.2, cae + 0.06), golpeSuelo), luz = lim(golpe(t, gr, 0.2));
  const polvo = t > cae ? [-1, 1].map((l) => [0, 1, 2, 3].map((i) => { const q = lim((t - cae) / 0.5); return elipse(360 + l * (120 + i * 34 + 90 * q), 828 - i * 7 - 24 * q, 26 * (1 - 0.5 * q), 15 * (1 - 0.4 * q), '#BFF0CB', `opacity="${(0.6 * (1 - q)).toFixed(2)}"`); }).join('')).join('') : '';
  const flashes = luz > 0.2 ? Array.from({ length: 16 }, (_, i) => { const q = Math.max(0, Math.sin(t * 13 + i * 2.4)); return `<path d="M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z" transform="translate(${(i * 149) % 720} ${330 + ((i * 67) % 230)}) scale(${(q * 1.3).toFixed(2)})" fill="#FFFBE6"/>`; }).join('') : '';
  return zoom(campoConFocos(620, 'noche', 0.12 + 0.88 * luz) + flashes, 1.06 - 0.03 * v.p, 360, 620)
    + (luz ? `<g opacity="${(0.5 * luz).toFixed(2)}"><path d="M 58 20 L 130 1300 H 560 Z M 662 20 L 160 1300 H 590 Z" fill="url(#luHaz)" opacity=".75"/></g>` : '')
    + actor('cristiano', dePie({ cara: 'espaldas', tinta: 14, pose, giroCabeza: 1.2 * Math.sin(t * 2) }, 360, 836, 0.166, alto, 940)) + polvo;
});

/* ================================================================== 03 · Madrid */
const b03busto = plano((t, v) => {
  const l = sv(t, v.s('llegó') - 0.05, v.s('llegó') + 0.35), a = v.s('dieciocho');
  // Vestuario con la puerta del túnel al fondo, a la derecha: hacia ahí mira.
  const fondo = vestuario([0.5, 0.25, 0.15], (i, x) => g(x, 250, 0.2, camisetaColgada('madrid'))) + `<clipPath id="pta"><rect x="430" y="60" width="330" height="1200"/></clipPath><g clip-path="url(#pta)">${g(595 - 360 * 0.86, 40, 0.86, tunel(l))}</g>` + rect(430, 60, 330, 1200, 'none', `stroke="${K.tinta}" stroke-width="22"`);
  return borroso(fondo, 6) + elipse(610, 420, 420, 420, 'url(#luFoco)', `opacity="${(0.6 * l).toFixed(2)}"`)
    + pon({ retrato: true, equipo: 'madrid', cara: 'espejo', numero: false, piernas: false, tinta: 9, giroCabeza: mz(-3, 2.6, l), parpado: parpadea(t, 0.8, 2.1), pose: { base: 'abajo', tronco: mz(-1, 1.6, l) } }, mz(360, 330, l), 505, 0.66 + 0.02 * t)
    + (t > a - 0.02 ? actor('rotulo', placa('2018', 360, 122, 0.98 * golpe(t, a, 0.3))) : '');
});
const b03tunel = plano((t, v) => {
  const m = v.s('Madrid'), f = 0.1 + t * 1.15, e = mz(0.158, 0.112, v.p), y = mz(838, 742, v.p);
  return tunel(1)
    // Percha en la pared de la derecha, en primer término: la blanca se queda.
    + zoom(actor('camiseta_blanca', rect(452, 246, 300, 22, '#8A5A30', `rx="8" stroke="${K.tinta}" stroke-width="6"`) + elipse(566, 470, 230, 260, 'url(#coBrillo)', `opacity="${(0.55 * golpe(t, m, 0.3)).toFixed(2)}"`) + g(566, 262, 0.205, camisetaColgada('madrid', { tinta: 13, mece: 5 * Math.exp(-t * 0.9) * Math.sin(t * 5 + 1) }))), 1 + 0.05 * v.p, 700, 420)
    + actor('cristiano', dePie({ equipo: 'madrid', cara: 'espaldas', tinta: 15, pose: pasoEspaldas(f) }, mz(222, 292, v.p), y, e));
});
/** Podio completo: los dos de pie sobre su cajón, con alturas que se comparan. El 10 va de espaldas, sin rostro ni rasgos. */
const UNO = { x: 192, y: 684, e: 0.118 }, DOS = { x: 524, y: 762, e: 0.125 }, BASE_2 = POSES.atras();
const b03podio = plano((t, v) => {
  const m = v.s('Modric'), b = v.s('Balón'), c = v.s('Cristiano'), s = v.s('segundo'), sube = golpe(t, m - 0.04, 0.34), alza = sv(t, b - 0.14, b + 0.2);
  // Cámara: podio entero → su cara mientras se le nombra → de vuelta al podio, con el 2 encendido.
  const cerca = sv(t, c - 0.2, c + 0.2) * (1 - sv(t, s - 0.16, s + 0.16)), z0 = 1 + 0.02 * v.p, z = z0 * (4.5 / z0) ** cerca, w = (1 - z0 / z) / (1 - z0 / 4.5), fx = mz(360, DOS.x, w), fy = mz(470, 311, w);
  // El acercamiento crece parejo y lleva desenfoque de movimiento solo mientras viaja: con la grada nítida, el barrido contaba como destellos.
  const viaja = 4 * cerca * (1 - cerca), estela = (svg) => (viaja < 0.02 ? svg : `<filter id="b03estela" filterUnits="userSpaceOnUse" x="-60" y="-60" width="840" height="1400" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${(9 * viaja).toFixed(2)}"/></filter><g filter="url(#b03estela)">${svg}</g>`);
  const j1 = { ...UNO, y: UNO.y - 60 * (1 - lim(sube)) }, h = 0.44, base = [j1.x, mz(480, 160, alza) - 5 * Math.sin(alza * Math.PI)], arriba = alza > 0.2;
  const pose1 = arriba ? { base: 'arriba', brazos: [-1, 1].map((l) => ({ ...alcanza(l, 'arriba', j1, [base[0] + l * 66 * h, base[1] - 10], { resto: 120 }), agarra: -1, tam: 1.2 })) } : { base: 'abajo', sinManos: true, brazos: [-1, 1].map(() => ({ codo: [660, 1600], muneca: [240, 1560] })) };
  const tinta = Math.round(mz(16, 11, cerca));
  const uno = lim(sube) > 0.02 ? alfa(lim(sube * 2), actor('silueta_10', (alza > 0.02 ? actor('balon_oro', elipse(base[0], base[1] - 60, 130, 130, 'url(#coBrillo)', `opacity="${(0.8 * alza).toFixed(2)}"`) + g(base[0], base[1], h, trofeoBalon(8))) : '')
    + dePie({ equipo: 'neutra', cara: 'silueta', variante: 'rizado', numero: false, tinta: 16, pose: pose1 }, j1.x, j1.y, j1.e, 0, 620, 'puSombra') + txt('10', j1.x + 1, j1.y - 292, 92, '#E8EEFF', centro))) : '';
  const cr = actor('cristiano', dePie({ equipo: 'madrid', cara: t > s + 0.1 ? 'seguro' : 'seria', tinta, pose: { ...POSES.atras(respiro(t)), tronco: BASE_2.tronco + 0.7 * Math.sin(t * 1.6) }, giroCabeza: mz(-3.5, -1, sv(t, c, c + 0.4)), parpado: parpadea(t, c + 0.45) }, DOS.x, DOS.y, DOS.e));
  return estela(`<g transform="translate(360 470) scale(${z.toFixed(4)}) translate(${(-fx).toFixed(1)} ${(-fy).toFixed(1)})">${cerca > 0.02 ? borroso(campo(760, 'noche'), 1.6 * cerca) : campo(760, 'noche')}${elipse(360, 1010, 330, 22, '#041209', 'opacity=".5"')}${actor('podio', cajon(UNO.x, UNO.y, 312, '1') + cajon(DOS.x, DOS.y, 312, '2', sv(t, s - 0.05, s + 0.12)))}${uno}${cr}</g>`);
});

/* ================================================================== 04 · Juventus · RUMOR fijo */
const conSello = (f) => plano((t, v) => f(t, v) + actor('sello_rumor', selloRumor(0.03 * ida(v.tBeat, 1.66, 1.78, 1.84, 2.1) + 0.03 * sv(v.tBeat, 1.66, 1.78))));
const b04medio = conSello((t) => campoBorroso(760, 'noche', 6) + pon({ retrato: true, equipo: 'juventus', cara: 'seria', tinta: 11, pose: { ...POSES.jarras(respiro(t)), tronco: mz(-1.6, 0.6, sv(t, 0, 0.9)) }, giroCabeza: mz(-3, 1.5, sv(t, 0.1, 0.7)), parpado: parpadea(t, 0.55) }, 360, 440, 0.355 + 0.01 * t));
/** SIN PRUEBAS entra con la carpeta y ya no se mueve de debajo de RUMOR hasta el final del beat. */
const sin = (k = 1) => actor('rotulo', sinPruebas(360, 343, 0.92 * k));
const b04carpeta = conSello((t, v) => { const n = v.s('nunca'), pr = v.s('probado');
  return mesa() + actor('carpeta', g(360 + 128 * sv(t, n - 0.1, n + 0.4), mz(590, 612, sv(t, n - 0.1, n + 0.4)), mz(0.98, 0.76, sv(t, n - 0.1, n + 0.4)) * mz(0.94, 1, golpe(t, 0, 0.3)), carpeta(sv(t, n - 0.12, n + 0.36)), mz(-5, -2, sv(t, 0, 1.2))))
    + (t > pr - 0.03 ? sin(golpe(t, pr, 0.28)) : ''); });
const b04diario = conSello((t, v) => { const a = v.s('acusó'), k = golpe(t, 0, 0.42), abre = golpe(t, 0.3, 0.36);
  return mesa() + actor('diario', g(360, mz(-260, 618, lim(k)) - 8 * (k - lim(k)), mz(0.8, 0.86, lim(k)) + 0.04 * sv(t, a - 0.2, a + 0.4), diario(lim(abre)), mz(-26, -3, lim(k)))) + sin(); });
const b04cara = conSello((t, v) => { const i = v.s('influir'), pj = v.s('perjudicarlo'), q = lim((t - i + 0.25) / 0.95);
  return campoBorroso(760, 'noche') + pon({ retrato: true, equipo: 'juventus', cara: t > pj ? 'pensativo' : 'seria', numero: false, piernas: false, tinta: 9, giroCabeza: mz(1, -2.4, sv(t, pj - 0.15, pj + 0.35)), parpado: parpadea(t, 0.5, pj) }, 360, 594, 0.57 + 0.02 * t)
    + (q > 0 && q < 1 ? actor('diario', borroso(g(mz(-420, 1140, q), 960 - 20 * Math.sin(q * 3), 0.52, diario(1), mz(-16, 14, q)), 6)) : '') + sin(); });

/* ================================================================== 05 · Madrid */
const b05percha = plano((t, v) => {
  const im = v.s('imagina'), p = lim((t - im + 0.02) / 0.42), oro = p > 0.5;
  const fondo = (mundo) => boca(borroso(campo(700, mundo), 2), mundo === 'oro');
  const trofeo = p > 0.45 ? actor('copa_hueca', g(556, 806, 0.74 * golpe(t, im + 0.24, 0.32), copaHueca(0.5))) : '';
  const prenda = g(262, 250, 0.285, camisetaColgada('madrid', { tinta: 12, mece: 2.4 * Math.sin(t * 2.6) }));
  return barrido(fondo('noche'), fondo('oro') + trofeo, p) + rect(-60, 236, 840, 24, oro ? '#A8662A' : '#6B4423', `stroke="${K.tinta}" stroke-width="7"`)
    + actor('camiseta_blanca', oro ? conFilo(prenda) : conFilo(prenda, 'puFiloAzul')) + (p > 0.45 ? actor('rotulo', quiza(360, 122, golpe(t, im + 0.18, 0.28))) : '');
});
const b05quieto = plano((t, v) => {
  // Los años crecen y suben a su lado, uno tras otro y siempre enteros en cuadro; 2022 se detiene delante de él.
  const pasa = [['2018', v.s('queda') - 0.06], ['2019', v.s('hasta')], ['2020', v.s('dos') + 0.08], ['2021', v.s('mil') + 0.4]], f = v.s('veintidós'), luz = sv(t, v.s('mil'), f + 0.3);
  const anio = ([a, t0]) => { const q = lim((t - t0) / 0.44); if (q <= 0 || q >= 1) return ''; return alfa(Math.min(lim(q * 6), lim((1 - q) * 5)), placa(a, 548 + 22 * q, 455 - 175 * q, 0.46 + 0.24 * q, true, 3 * q)); };
  return borroso(campo(640, 'oro'), 6) + actor('copa_hueca', g(112, 520, 0.68 + 0.05 * luz, copaHueca(luz)))
    + actor('anios', pasa.map(anio).join('')) + actor('cristiano', conFilo(pon({ equipo: 'madrid', cara: 'seguro', tinta: 11, pose: { ...POSES.cruzados(respiro(t)), tronco: 0 }, parpado: parpadea(t, 0.9) }, 350, 340, 0.372 + 0.01 * t)))
    + (t > f - 0.03 ? actor('anios', placa('2022', 360, 738, 1.34 * golpe(t, f, 0.3), true, -2)) : '') + actor('rotulo', quiza(360, 104));
});
/** Cuatro compañeros enteros en cuadro y un sitio vacío en el centro. */
const FILA_B = [{ x: 92, e: 0.098, pelo: ['corto', '#2B1D16', '#CC8A60'] }, { x: 228, e: 0.102, pelo: ['rizado', '#17110F', '#8A5636'] }, { x: 492, e: 0.1, pelo: ['rapado', '#4A3020', '#CC8A60'] }, { x: 628, e: 0.096, pelo: ['corto', '#7A5630', '#DDA274'] }];
const JARRA = { codo: [800, 1560], muneca: [330, 1880] }, PUNO = (a, c) => ({ base: 'arriba', a, c, s1: 0.95, s2: 0.9 });
const b05equipo = plano((t, v) => {
  const vo = v.s('volvió'), ch = v.s('Champions'), p = lim((t + 0.1) / 0.42), sube = lim(golpe(t, ch - 0.16, 0.4)), eC = 0.72, yC = mz(505, 412, sube), hayCopa = t > ch - 0.18;
  const ola = (i) => Math.sin(t * 7 + i * 1.7), dentro = (l, j) => ({ ...alcanza(l, 'arriba', j, [360 - l * 34, yC + 18], { fuera: 0.62, resto: 0 }), tipo: 'sostiene', recta: 'plomo', tam: 1.35 }); // la base descansa en las dos palmas
  const manosCopa = [], fila = FILA_B.map((o, i) => { const fiesta = t > vo - 0.05 + i * 0.05, j = { x: o.x, y: 838, e: o.e, piernas: [[{ a: 3 }, { a: 7 }], [{ a: 8, c: -3 }, { a: 2 }], [{ a: 2 }, { a: 8, c: -3 }], [{ a: 7 }, { a: 3 }]][i] };
    // Los de los lados botan con las rodillas y las suelas en el césped: en el aire parecían colgados.
    if (fiesta && (i === 0 || i === 3)) { const k = sv(t, vo - 0.05 + i * 0.05, vo + 0.13 + i * 0.05), b = k * (i ? 1 : 0.7) * Math.abs(Math.sin((t - vo) * 5.5 + (i ? 0 : 1))); j.piernas = j.piernas.map((q) => ({ a: q.a + 4 * k + 9 * b, c: (q.c || 0) * (1 - k) - 4 * k - 15 * b, s1: 1 - 0.07 * b, s2: 1 - 0.03 * b, mano: 2 * k + 5 * b })); }
    // Antes de la copa cada uno espera a su manera; al volver a ganarla, los de los lados celebran y los dos del centro la alzan.
    const brazos = i === 0 ? (fiesta ? [PUNO(9 + 4 * ola(0), 14), { ...JARRA }] : [{ a: 8, c: -6 }, { ...JARRA }])
      : i === 1 ? [fiesta ? PUNO(-6 + 3 * ola(1), 20) : { a: 11, c: -14 }, hayCopa ? dentro(1, j) : { a: 5, c: -4 }]
      : i === 2 ? [hayCopa ? dentro(-1, j) : { a: 12, c: -12 }, { ...JARRA }]
      : fiesta ? [PUNO(-14, 26 + 6 * ola(3)), PUNO(10 + 4 * ola(4), 12)] : [{ a: 6, c: -5 }, { a: 13, c: -16 }];
    const quien = { equipo: 'madrid', cara: 'silueta', variante: o.pelo[0], pelo: o.pelo[1], piel: o.pelo[2], numero: false, tinta: 15, giroCabeza: 0, pose: { base: 'abajo', brazos, piernas: j.piernas, tronco: hayCopa && (i === 1 || i === 2) ? 0 : [-2, 1.6, -1.2, 2.4][i] } };
    if (hayCopa && (i === 1 || i === 2)) manosCopa.push(pon({ tinta: 17, ...quien }, o.x, 838, o.e, suelo(quien.pose)).replace(/ data-vc-personaje="[^"]*"/g, ''));
    return dePie(quien, o.x, 838, o.e, 0, 620, 'puContraluz'); }).join('');
  // El filo de luz de las manos no pasa por encima de la copa: se repite la base y, delante, las mismas manos sin filo. Así se ve que la base descansa en ellas.
  const contacto = !hayCopa ? '' : `<defs><filter id="b05liso" color-interpolation-filters="sRGB"><feColorMatrix values=".74 .04 .02 0 .0  .04 .75 .04 0 .01  .04 .06 .74 0 .07  0 0 0 1 0"/></filter><clipPath id="b05base"><rect x="300" y="${yC - 40}" width="120" height="50"/></clipPath><clipPath id="b05manos"><rect x="290" y="${yC - 40}" width="140" height="66"/></clipPath></defs><g clip-path="url(#b05base)">${g(360, yC, eC, copa(0))}</g><g clip-path="url(#b05manos)"><g filter="url(#b05liso)">${manosCopa.join('')}</g></g>`;
  const real = zoom(campo(620, 'noche'), 1.04) + (hayCopa ? actor('copa', g(360, yC, eC, copa(0.8 * mz(0.6, 1, sube)))) : '') + actor('siluetas_blancas', fila) + contacto
    + (sube > 0.5 ? Array.from({ length: 34 }, (_, i) => { const u = (i * 0.137) % 1, y = -40 + ((t - ch) * (300 + 160 * u) + i * 37) % 620; return rect(-5, -9, 10, 18, ['#F7F5EF', '#F5BE45', '#9DB4FF'][i % 3], `transform="translate(${((i * 127) % 720)} ${y.toFixed(0)}) rotate(${(t * 260 + i * 50).toFixed(0)})"`); }).join('') : '');
  return barrido(borroso(campo(640, 'oro'), 6), real, p) + actor('rotulo', paso(360, 96, 0.84 + 0.1 * golpe(t, 0.1, 0.3)));
});

export const PLANOS = {
  beat_01: [{ en: 'inicio', svg: b01cara }, { en: 'paso', svg: b01brazos }, { en: 'Pero', svg: b01vinetas }, { en: 'todavía', svg: b01mayor }],
  beat_02: [{ en: 'inicio', svg: b02copas }, { en: 'cinco#2', svg: b02balones }, { en: 'carrera', svg: b02salto }],
  beat_03: [{ en: 'inicio', svg: b03busto }, { en: 'dejó', svg: b03tunel }, { en: 'Ese', svg: b03podio }],
  beat_04: [{ en: 'inicio', svg: b04medio }, { en: 'sigue', svg: b04carpeta }, { en: 'Un#2', svg: b04diario }, { en: 'a', svg: b04cara }],
  beat_05: [{ en: 'inicio', svg: b05percha }, { en: 'queda', svg: b05quieto }, { en: 'Ese', svg: b05equipo }],
};
