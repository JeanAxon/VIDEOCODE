// Piezas propias del video: billete por los dos lados, emblema del faro, cajón por dentro y multa que se vuelve barrotes.
// Billete, número, banco y faro son inventados: sin país, sin moneda real y sin retrato.
import { K, lin, g, mz, sv, lim, rect, txt, txtDecorado, centro, elipse } from '@libreria/personajes2d/index.js';

export const NUMERO = 'K7 480 215';
const fino = (c, w = 2) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

/** Torre del faro (alto 100, base en y = 50). `luz` 0..1 enciende los haces. */
export const torreFaro = (color = K.blanco, corte = K.azul, luz = 1) => `
  ${luz > 0 ? `<path d="M -9 -33 L -62 -52 L -62 -14 Z M 9 -33 L 62 -52 L 62 -14 Z" fill="${K.ambar}" opacity="${(0.9 * luz).toFixed(2)}"/>` : ''}
  <path d="M -11 -22 H 11 L 18 44 H -18 Z" fill="${color}"/><path d="M -13 -4 H 13 L 14.6 11 H -14.6 Z M -16.2 27 H 16.2 L 18 44 H -18 Z" fill="${corte}"/>
  <path d="M -16 -22 H 16 V -16 H -16 Z M -9 -40 H 9 V -22 H -9 Z M -13 -40 L 0 -54 L 13 -40 Z" fill="${color}"/><circle cy="-31" r="5" fill="${K.ambar}"/>`;

/** Emblema del banco: el faro dentro de un círculo azul (radio 60). */
export const emblema = (x, y, e = 1, luz = 1) => g(x, y, e, `<circle r="60" fill="${K.azul}" stroke="${K.tinta}" stroke-width="6"/><circle r="51" fill="none" stroke="${K.blanco}" stroke-width="3.5"/><clipPath id="cbfEmb"><circle r="49"/></clipPath><g clip-path="url(#cbfEmb)">${g(0, 3, 0.86, torreFaro(K.blanco, K.azulOsc, luz))}</g>`);

/** Número del billete, cifra por cifra; `enciende` 0..1 las resalta de izquierda a derecha. Centrado en (0,0). */
export function numeroBillete(enciende = 0, fs = 12, lejos = true, numero = NUMERO) {
  const paso = fs * 0.64, total = numero.length, letra = lejos ? txtDecorado : txt;
  return [...numero].map((c, i) => {
    const x = (i - (total - 1) / 2) * paso, p = lim(enciende * total - i);
    return (p > 0 && c !== ' ' ? rect((x - paso * 0.52).toFixed(2), (-fs * 0.62).toFixed(2), (paso * 1.04).toFixed(2), (fs * 1.2).toFixed(2), K.lima, `rx="${fs * 0.12}" opacity="${p.toFixed(2)}"`) : '') + (c === ' ' ? '' : letra(c, x.toFixed(2), (fs * 0.35).toFixed(2), fs, K.tinta, centro));
  }).join('');
}

const onda = (y, x0, x1, amp, n) => { let d = `M ${x0} ${y}`; const p = (x1 - x0) / n; for (let i = 0; i < n; i += 1) d += ` q ${p / 2} ${i % 2 ? amp : -amp} ${p} 0`; return d; };
const ONDAS = [-20, -14, -8, -2, 4, 10].map((y) => onda(y, -72, -28, 5, 4)).join(' ');
const RAYOS = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return `M ${(25 * Math.cos(a)).toFixed(1)} ${(25 * Math.sin(a)).toFixed(1)} L ${(29 * Math.cos(a)).toFixed(1)} ${(29 * Math.sin(a)).toFixed(1)}`; }).join(' ');

/** Sello FALSO; `p` 0..1 cae y se estampa. */
export const selloFalso = (p = 1, rot = -9) => g(0, 0, 1 + (1 - p) * 1.2, rect(-66, -24, 132, 48, K.naranja, `rx="8" stroke="${K.blanco}" stroke-width="4"`) + txt('FALSO', 0, 13, 38, K.blanco, centro), rot, `opacity="${Math.min(1, p * 2).toFixed(2)}"`);

/** Billete de 180 × 84 centrado en (0,0). cara: 'frente' | 'reverso'. `chico`: su 100 es decorado (no hace falta leerlo). `marca`: en un detalle más grande que el cuadro, el actor es la etiqueta del número, que es lo que se ve. */
export function papel({ cara = 'frente', sello = 0, enciende = 0, faro = 0, relieve = 0, lejos = true, luz = 0, tinta = 5, numero = NUMERO, chico = true, marca = '' } = {}) {
  const borde = `stroke="${K.tinta}" stroke-width="${tinta}" stroke-linejoin="round"`;
  if (cara === 'reverso') return `${rect(-90, -42, 180, 84, '#35BFA2', `rx="8" ${borde}`)}${rect(-80, -32, 160, 64, 'none', `rx="5" stroke="#17806B" stroke-width="3"`)}
    ${rect(-54, -24, 108, 42, '#BDEBDD', 'rx="21"')}<path d="M -40 8 q 6 -5 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 8 0 V 13 H -40 Z" fill="#17806B"/>
    <path d="M -20 0 H 20 L 13 9 H -13 Z" fill="${K.tinta}"/><path d="M 0 -20 V -2 M 0 -20 L 17 -4 H 0 Z" fill="${K.blanco}" stroke="${K.tinta}" stroke-width="2.4" stroke-linejoin="round"/><path d="M -3 -16 L -14 -4 H -3 Z" fill="${K.ambar}" stroke="${K.tinta}" stroke-width="2"/>
    ${txtDecorado('100', -66, 28, 12, '#0D5344', centro)}${txtDecorado('100', 66, -19, 12, '#0D5344', centro)}${sello > 0 ? selloFalso(sello) : ''}`;
  const alza = relieve > 0 ? `<path d="${ONDAS}" transform="translate(${1.4 * relieve} ${1.6 * relieve})" ${fino('#0C5B38', 2.6)}/><path d="${ONDAS}" transform="translate(${-0.9 * relieve} ${-1.1 * relieve})" ${fino('#C9FFE3', 2)}/>` : '';
  return `${rect(-90, -42, 180, 84, luz ? '#7BE8B4' : K.verde, `rx="8" ${borde}`)}
    ${rect(-82, -34, 164, 68, 'none', `rx="5" stroke="${K.verdeOsc}" stroke-width="3"`)}
    ${alza}<path d="${ONDAS}" ${fino(K.verdeOsc, 1.8)}/>
    <path d="${RAYOS}" ${fino(K.verdeOsc, 2)}/><circle r="22" fill="${K.verdeOsc}"/>${(chico ? txtDecorado : txt)('100', 0, 7.5, 21, '#D9FFE9', centro)}
    ${txtDecorado('100', 62, -18, 15, K.verdeOsc, centro)}<path d="M 34 -24 H 44 M 34 -18 H 44 M 34 -12 H 40" ${fino(K.verdeOsc, 2)}/>
    ${txtDecorado('100', -64, 28, 11, K.verdeOsc, centro)}
    ${marca ? `<g data-vc-actor="${marca}">` : ''}${rect(5, 14.5, 74, 16, K.papel, 'rx="3"')}${g(42, 22.5, 1, numeroBillete(enciende, 10.8, lejos, numero))}${marca ? '</g>' : ''}
    ${faro > 0 ? g(-50, -4, 0.52, torreFaro('#F4FFF8', '#2A9C67', 0.8), 0, `opacity="${faro.toFixed(2)}"`) : ''}${sello > 0 ? g(0, -13, 1, selloFalso(sello)) : ''}`;
}
export const billeteK = (x, y, e, rot = 0, op = {}) => g(x, y, e, papel({ chico: e < 1.5, ...op }), rot);

/** Fajo de billetes buenos con faja, en perspectiva de mostrador. */
export const fajoBueno = (x, y, e, alto = 7) => g(x, y, e, Array.from({ length: alto }, (_, i) => rect(-94 + (i % 3) * 3, -i * 11, 188, 14, i % 2 ? '#35B878' : K.verde, `rx="3" stroke="${K.tinta}" stroke-width="4"`)).join('') + g(0, -alto * 11 - 14, 1, `<path d="M -74 -20 H 74 L 94 20 H -94 Z" fill="${K.verde}" ${lin}/><ellipse rx="26" ry="11" fill="${K.verdeOsc}"/>${txtDecorado('100', 0, 5, 15, '#D9FFE9', centro)}`) + rect(-20, -alto * 11 + 6, 40, alto * 11 + 8, K.ambar, `stroke="${K.tinta}" stroke-width="4"`));

/** Bolsa transparente con cierre y, si se pide, etiqueta RETENIDO. Origen: centro. */
export const bolsa = (dentro, { etiqueta = '', w = 250, h = 190 } = {}) => rect(-w / 2, -h / 2, w, h, '#BFE6FF', `rx="12" opacity=".28"`) + dentro + rect(-w / 2, -h / 2, w, h, 'none', `rx="12" stroke="#D9F1FF" stroke-width="5"`) + rect(-w / 2, -h / 2, w, 22, K.azul, `rx="8" stroke="${K.tinta}" stroke-width="4"`)
  + `<path d="M ${-w / 2 + 22} ${-h / 2 + 44} L ${-w / 2 + 22} ${h / 2 - 40} M ${w / 2 - 40} ${h / 2 - 18} H ${w / 2 - 90}" stroke="#fff" stroke-width="7" opacity=".55" stroke-linecap="round"/>`
  + (etiqueta ? g(0, h / 2 - 6, 1, rect(-104, -26, 208, 54, K.naranja, `rx="8" ${lin}`) + txt(etiqueta, 0, 13, 36, K.blanco, centro), -4) : '');

/**
 * Cajón visto desde dentro: miramos desde el fondo hacia la boca. `abre` 0..1 descubre la boca; `fuera` se ve por ella
 * (en coordenadas de pantalla) y `dentro` es lo que hay en el primer plano.
 */
export function cajonDentro(abre, fuera, dentro, { madera = ['#6E4934', '#5B3B2A', '#3B2519'], y0 = 120, y1 = 520, frente = '' } = {}) {
  const x0 = 110, x1 = 610, tapa = mz(y1, y0, abre), [clara, media, osc] = madera;
  return rect(-60, -60, 840, 1400, '#07060C')
    + `<clipPath id="cbfBoca"><rect x="${x0}" y="${tapa.toFixed(1)}" width="${x1 - x0}" height="${(y1 - tapa).toFixed(1)}"/></clipPath><g clip-path="url(#cbfBoca)">${fuera}</g>`
    + `<path d="M -60 -60 H 780 L ${x1} ${y0} H ${x0} Z" fill="${osc}" ${lin}/><path d="M -60 -60 L ${x0} ${y0} V ${y1} L -60 1010 Z" fill="${media}" ${lin}/><path d="M 780 -60 L ${x1} ${y0} V ${y1} L 780 1010 Z" fill="${media}" ${lin}/>`
    + rect(x0, y0, x1 - x0, Math.max(0, tapa - y0).toFixed(1), osc, lin) + (abre < 0.98 ? rect(x0, (tapa - 16).toFixed(1), x1 - x0, 16, clara, lin) : '')
    + `<path d="M ${x0} ${y1} H ${x1} L 780 1010 V 1400 H -60 V 1010 Z" fill="${clara}" ${lin}/><path d="M 60 1000 L 190 560 M 660 1000 L 530 560 M 360 1200 V 560" stroke="${media}" stroke-width="5" opacity=".8"/>`
    + `<path d="M ${x0} ${y1} H ${x1} L ${mz(610, 760, abre)} 1100 H ${mz(110, -40, abre)} Z" fill="#FFE7B0" opacity="${(0.3 * abre + 0.06).toFixed(2)}"/>${frente}${dentro}`;
}

/**
 * Multa cuyos renglones se vuelven barrotes. `p` 0..1: los renglones se alargan, giran y se plantan verticales.
 * En p = 1 los barrotes quedan en las mismas x que `barrotes()`.
 */
export const BARRAS = [-10, 130, 250, 470, 590, 710];
export function multa(p, { y = 400, sello = 1 } = {}) {
  const papelito = 1 - 0.55 * sv(p, 0.3, 0.7) - 0.45 * sv(p, 0.8, 1);
  const hojaMulta = g(360, y, 1, rect(-250, -300, 500, 600, K.papel, `rx="8" ${lin}`) + rect(-250, -300, 500, 104, K.naranja, `rx="8" ${lin}`) + txt('MULTA', 0, -222, 82, K.blanco, centro)
    + (sello > 0 ? g(150, 232, mz(1.8, 1, sello), `<circle r="54" fill="none" stroke="${K.naranja}" stroke-width="8"/>${g(0, 3, 0.62, torreMazo)}`, -12, `opacity="${sello}"`) : ''), -2, `opacity="${papelito.toFixed(2)}"`);
  const barras = BARRAS.map((bx, i) => {
    const orden = [2, 3, 1, 4, 0, 5].indexOf(i) * 0.07, corre = sv(p, orden * 0.5, 0.4 + orden), gira = sv(p, 0.12 + orden, 0.62 + orden), crece = sv(p, 0.25 + orden, 0.65 + orden);
    const ry = y - 140 + i * 58, largo = mz(i === 5 ? 210 : 400, 1500, crece), cx = mz(i === 5 ? 265 : 360, bx, corre), cy = mz(ry, 480, gira), w = mz(13, 40, gira), a = mz(-2, 90, gira);
    return g(cx, cy, 1, rect(-largo / 2, -w / 2, largo, w, gira > 0.4 ? K.metal : K.renglon, `rx="${w / 2}" stroke="${K.tinta}" stroke-width="${mz(0, 6, gira)}"`) + (gira > 0.3 ? rect(-largo / 2, -w * 0.28, largo, w * 0.2, '#A9B6E0', `opacity="${gira}"`) : ''), a);
  }).join('');
  return hojaMulta + barras;
}
const torreMazo = `<path d="M -44 -30 H 14 V 2 H -44 Z M -20 2 H -8 V 46 H -20 Z" fill="${K.naranja}"/><path d="M -54 -34 V 6 M 24 -34 V 6" stroke="${K.naranja}" stroke-width="10"/>`;

/** Barrotes fijos (mismas x que el final de `multa`). */
export const barrotes = (xs = BARRAS, w = 40) => rect(-60, 70, 840, 34, K.metalOsc, lin) + xs.map((x) => rect(x - w / 2, -60, w, 1500, K.metal, `stroke="${K.tinta}" stroke-width="6"`) + rect(x - w * 0.28, -60, w * 0.2, 1500, '#A9B6E0')).join('');

/** Hoja de papel con título, líneas y contenido propio. Origen: centro. */
export const hojaPropia = (titulo, dentro = '', { w = 520, h = 600, color = K.azul, fs = 50, faro = true } = {}) => g(9, 12, 1, rect(-w / 2, -h / 2, w, h, '#05060D', 'rx="8" opacity=".35"')) + rect(-w / 2, -h / 2, w, h, K.papel, `rx="8" ${lin}`) + (faro ? emblema(-w / 2 + 52, -h / 2 + 56, 0.56) : '') + (titulo ? txt(titulo, -w / 2 + (faro ? 98 : 40), -h / 2 + 74, fs, K.renglon) : '') + rect(-w / 2 + 28, -h / 2 + 106, w - 56, 6, color) + dentro;
export const renglones = (x, y, w, cuantos, paso = 40, c = '#B9BDD0') => Array.from({ length: cuantos }, (_, i) => rect(x, y + i * paso, i === cuantos - 1 ? w * 0.6 : w, 10, c, 'rx="5"')).join('');
export { elipse };
