// Lugares del video: jardín de noche, paisaje medido, patio del vecino, viaje por el cielo y sala con puerta.
import { fondoFijo, g, rect, elipse, calido, txt, centro, K, mz, lim } from '@libreria/personajes2d/index.js';
import { ambiente, camara, clima, nube, UNIDADES_PERSONA } from '@libreria/escenarios2d/index.js';
import { azar, trazo, oscuro } from '@libreria/escenarios2d/base.js';
import { destello, NARANJA } from './tormenta.js';

const LLUVIOSO = ambiente('noche', 'lluvia'), VISTA = camara({});
export const lluvia = (t) => clima(LLUVIOSO, VISTA, t);

/* ------------------------------------------------------------ primer término (tercio inferior) */

const mata = (x, y, e, c, s) => g(x, y, e, Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 9 + azar(s, i) * 8, h = 60 + azar(s, i, 2) * 55; return `<path d="M${(i - 4) * 10 - 11} 6Q${a * 0.6 - 6} ${-h * 0.6} ${a * 1.5} ${-h}Q${a * 0.9 + 12} ${-h * 0.5} ${(i - 4) * 10 + 12} 6Z" fill="${i % 2 ? c : oscuro(c, 0.18)}" stroke="${K.tinta}" stroke-width="3" stroke-linejoin="round"/>`; }).join(''));
/** Charco con reflejo y ondas de gota. */
function charco(x, y, rx, ry, t, s, { agua = '#3E5BB0', luz = '#A9C4FF' } = {}) {
  const ondas = Array.from({ length: 3 }, (_, i) => { const p = (t * 0.9 + azar(s, i)) % 1, k = Math.floor(t * 0.9 + azar(s, i)), a = x + (azar(s, i, k) - 0.5) * rx * 1.2, b = y + (azar(s, k, i) - 0.5) * ry * 0.9; return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${(6 + p * rx * 0.3).toFixed(1)}" ry="${(2 + p * ry * 0.3).toFixed(1)}" fill="none" stroke="${luz}" stroke-width="3" opacity="${(0.9 * (1 - p)).toFixed(2)}"/>`; }).join('');
  return elipse(x, y + 4, rx + 6, ry + 5, '#0E1A33') + elipse(x, y, rx, ry, agua) + elipse(x - rx * 0.15, y - ry * 0.25, rx * 0.72, ry * 0.45, luz, 'opacity=".35"') + ondas;
}
/** Suelo cercano mojado: charcos y matas. Llena el tercio inferior sin tapar a nadie. */
export const mojado = (t, { claroDia = 0, dx = 0 } = {}) => { const o = { agua: claroDia > 0.3 ? '#9DBFF0' : '#3E5BB0' }; return g(dx, 0, 1, charco(590, 1112, 150, 26, t, 3, o) + charco(120, 1168, 190, 34, t, 7, o) + charco(500, 1236, 170, 24, t, 11, o)); };
export const matas = (c = '#4FA67E') => mata(40, 1296, 1.25, c, 1) + mata(330, 1306, 1, c, 4) + mata(690, 1300, 1.35, c, 2);

/* ------------------------------------------------------------ jardín de noche */

const CAM = { alto: 1.25, horizonte: 660, foco: 1250 };
const PASTO = { tipo: 'pasto', color: '#4F9468' }, CIELO = { semilla: 3, nubes: 0.8 }, CERROS = { capas: 2, nieve: false };
const jardin = (hora) => fondoFijo({ hora, clima: 'nublado', suelo: PASTO, montanas: CERROS, camara: CAM, cielo: CIELO, cosas: [
  { tipo: 'casa', x: 5.4, z: 42, ancho: 7, color: '#E3B98A', colorTecho: '#7A4A5E', chimenea: true }, { tipo: 'arbol', especie: 'pino', x: 8.6, z: 24, alto: 520 }, { tipo: 'arbol', especie: 'pino', x: 0.6, z: 34, alto: 560 },
  { tipo: 'arbol', x: -0.85, z: 5.3, alto: 560, semilla: 2 }, { tipo: 'flores', x: 0.95, z: 5.6 }] });
export const noche = jardin('noche');
/** Noche que el relámpago aclara un instante. `f` = destello 0..1. */
export const conDestello = (f) => noche + (f > 0.01 ? `<g opacity="${(f * 0.85).toFixed(3)}">${jardin('dia')}</g>` : '');
export const jardinCon = (tb) => conDestello(destello(tb));
/** Gotas gruesas que caen de la copa. */
export const goteo = (t, { x0 = 20, x1 = 560, y0 = 330, y1 = 1050, n = 16, e = 1, v = 1 } = {}) => Array.from({ length: n }, (_, i) => { const p = (t * (0.75 + azar(i, 61) * 0.4) * v + azar(i, 62)) % 1, x = mz(x0, x1, azar(i, 63)), y = mz(y0, y1, p * p); return `<path d="M0 -15C8 -3 9 3 9 8A9 9 0 0 1 -9 8C-9 3 -8 -3 0 -15Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(e * (0.7 + azar(i, 64) * 0.6)).toFixed(2)})" fill="#BFE8FF" stroke="#1E2A5C" stroke-width="2.5"/>`; }).join('');

/** El mismo árbol visto desde abajo: la copa llena el cuadro. */
export const bajoCopa = fondoFijo({ hora: 'noche', clima: 'nublado', suelo: PASTO, montanas: CERROS, camara: { alto: 0.35, horizonte: 930, foco: 1000 }, cielo: { ...CIELO, semilla: 6 }, cosas: [] });
export const copaEnorme = (() => {
  const B = [[110, 330, 200], [230, 150, 230], [470, 120, 230], [610, 310, 200], [150, 420, 150], [360, 380, 190], [570, 420, 150], [360, 170, 290], [120, 90, 215], [600, 90, 215]], cs = (f, k = 1, dx = 0, dy = 0) => B.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r * k}" fill="${f}"/>`).join('');
  const hojas = Array.from({ length: 46 }, (_, i) => { const x = azar(i, 71) * 740 - 10, y = azar(i, 72) * 520 - 20; return `<path d="M0 0Q14 -14 34 -4Q18 12 0 0Z" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(azar(i, 73) * 360).toFixed(0)}) scale(${(0.9 + azar(i, 74) * 0.9).toFixed(2)})" fill="${i % 3 ? '#3F9272' : '#1B4A44'}" opacity=".8"/>`; }).join('');
  const tronco = `<path d="M70 1010C110 800 112 640 96 420L20 230L120 340L170 210L190 380C200 640 214 830 262 1012Z" fill="#5B3B34" stroke="${K.tinta}" stroke-width="7" stroke-linejoin="round"/><path d="M196 420C206 660 216 830 250 1008L200 1010C184 820 178 640 170 440Z" fill="#3B2529"/><path d="M130 520Q142 660 134 820M156 600Q166 720 160 900" stroke="#3B2529" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return { tronco, copa: `<g>${B.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="${K.tinta}"/>`).join('')}${cs('#235B50')}${cs('#2F7A63', 0.8, -12, -22)}${hojas}</g>` };
})();

/** El jardín con la casa encendida ya cerca: hacia allá se corre. */
export const haciaCasa = fondoFijo({ hora: 'noche', clima: 'nublado', suelo: { tipo: 'pasto', color: '#4F9468', sendero: 1.1 }, montanas: CERROS, camara: CAM, cielo: { ...CIELO, semilla: 5 }, cosas: [
  { tipo: 'casa', x: 2.3, z: 15, ancho: 6.4, color: '#E3B98A', colorTecho: '#7A4A5E', chimenea: true, porche: true }, { tipo: 'arbol', especie: 'pino', x: -1.2, z: 30, alto: 560 }, { tipo: 'arbol', x: -2.6, z: 8.2, alto: 560, semilla: 2 }, { tipo: 'arbusto', x: 0.1, z: 13 }, { tipo: 'flores', x: 1.9, z: 7 }] });

/* ------------------------------------------------------------ paisaje medido */

/** Rayo, 1 KM y 2 KM sobre el mismo suelo. 76,67 px = un segundo de sonido: 3,0 s por kilómetro. */
export const MEDIDA = { rayo: [612, 806], km1: 382, ellos: 152, suelo: 806, porSegundo: 230 / 3 };
const NOCHE_LEJOS = { nube: '#56619C', nubeS: '#2C3568' };
const paisajeBase = fondoFijo({ hora: 'noche', clima: 'nublado', suelo: { tipo: 'pasto', color: '#4F9468' }, montanas: { capas: 2, nieve: false }, camara: { alto: 7, horizonte: 640, foco: 900 }, cielo: { semilla: 9, nubes: 0.35 }, cosas: [{ tipo: 'arbol', especie: 'pino', x: 1.5, z: 60, alto: 700 }, { tipo: 'arbol', especie: 'pino', x: 9, z: 70, alto: 800 }, { tipo: 'arbol', x: -12.9, z: 38.2, alto: 1900, semilla: 2 }] });
export const paisajeMedido = (t) => {
  const [x] = MEDIDA.rayo; let d = ''; for (let i = 0; i < 26; i += 1) { const a = ((i * 37) % 240) - 120, b = (i * 83 + t * 420) % 480; d += `M${(x + a - b * 0.12).toFixed(1)} ${(300 + b).toFixed(1)}l-5 26`; }
  return paisajeBase + mojado(t) + `<path d="${d}" stroke="#BFD6FF" stroke-width="3" opacity=".4" stroke-linecap="round"/>`;
};
export const nubeMedida = () => { const [x] = MEDIDA.rayo; return nube(x - 4, 306, 330, 5, NOCHE_LEJOS) + nube(x - 80, 262, 230, 9, NOCHE_LEJOS);
};
/** Poste alto con letrero de distancia. `luz` 0..1 lo enciende. */
export function estaca(texto, x, y, luz = 0, e = 1, h = 340) {
  const w = 132, c = luz > 0.5 ? K.ambar : '#2A3570';
  return (luz > 0 ? calido(x, y - (h - 33) * e, 130 * e, luz.toFixed(2)) : '') + elipse(x, y, 26 * e, 6 * e, '#05060D', 'opacity=".6"') + g(x, y, e * (1 + 0.14 * Math.sin(Math.PI * lim(luz))), rect(-7, -h + 20, 14, h - 18, '#8A5A34', `stroke="${K.tinta}" stroke-width="5" rx="3"`) + rect(-w / 2, -h, w, 66, c, `rx="10" stroke="${K.tinta}" stroke-width="6"`) + txt(texto, 0, -h + 49, 45, luz > 0.5 ? K.tinta : '#DDE6FF', centro));
}

/* ------------------------------------------------------------ puerta */

const PIDE = (C) => (p, c, w = 0) => trazo(C.ruta(p), c, w);
/** Vano con hoja que gira. Pared en `z`; vano de `x0` a `x1`. `abre` 0..1. `fuera` = svg que se ve por el vano. */
export function puerta(C, { x0, x1, z, alto = 2.1, abre = 0, hoja = '#C4553D', marco = '#F7F5EF', fuera = '', id = 'vano', perilla = 1, vidrio = '', parte = '', tras = '', encima = '' }) {
  const P = PIDE(C), a = abre * 100 * Math.PI / 180, w = x1 - x0, m = 0.09, q = (u, v) => [x0 + w * u * Math.cos(a), v, z - w * u * Math.sin(a) - 0.01], vano = [[x0, 0, z], [x1, 0, z], [x1, alto, z], [x0, alto, z]];
  const panel = (u0, u1, v0, v1, c = oscuro(hoja, 0.2)) => P([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], c, 3), [hx, hy, he] = C.pto(q(0.86, alto * 0.47));
  const hueco = P([[x0 - m, 0, z], [x1 + m, 0, z], [x1 + m, alto + m, z], [x0 - m, alto + m, z]], marco, 5) + `<clipPath id="${id}"><path d="${C.ruta(vano)}"/></clipPath><g clip-path="url(#${id})">${rect(-400, -400, 1600, 2000, '#101740')}${fuera}</g>`;
  const deHoja = trazo(C.ruta(vano), 'none', 4) + P([q(0, 0.01), q(1, 0.01), q(1, alto), q(0, alto)], hoja, 5) + panel(0.14, 0.86, 0.2, alto * 0.42) + (vidrio ? panel(0.14, 0.86, alto * 0.54, alto - 0.18, vidrio) + panel(0.48, 0.52, alto * 0.54, alto - 0.18, hoja) : panel(0.14, 0.86, alto * 0.54, alto - 0.18)) + (perilla ? `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${(0.045 * he).toFixed(1)}" fill="${K.ambar}" stroke="${K.tinta}" stroke-width="4"/>` : '');
  return parte === 'vano' ? hueco : parte === 'hoja' ? deHoja : hueco + tras + (encima ? `<g clip-path="url(#${id})">${encima}</g>` : '') + deHoja; // `tras`: luz sobre el hueco · `encima`: quien está dentro, delante de esa luz
}

/* ------------------------------------------------------------ sala */

const CSALA = { alto: 1.3, horizonte: 600, foco: 1250 };
export const SALA = camara(CSALA), VANO = { x0: -0.95, x1: 0.1, z: 4.6 };
const FICHA_SALA = (mas) => ({ hora: 'noche', clima: 'nublado', camara: CSALA, suelo: { tipo: 'cuarto', pared: '#E9B98C', piso: '#B87F54', alfombra: { color: '#D9604A', x: 0.05, z: 3.2, w: 1.9, h: 1 }, ventana: { x: 1.12, y: 1.05, w: 0.8, h: 1.1, cortina: '#3F7FB8' }, ancho: 5 }, cosas: mas });
export const sala = fondoFijo(FICHA_SALA([{ tipo: 'maceta', x: 0.42, z: 4.45 }, { tipo: 'sofa', x: 1.55, z: 4.2, color: '#3F8F8A' }]));
export const salaReloj = fondoFijo({ ...FICHA_SALA([]), camara: { ...CSALA, x: 0.72, z: 1.1 } });
const NOCHE_FUERA = fondoFijo({ hora: 'noche', clima: 'nublado', suelo: PASTO, camara: { alto: 1.3, horizonte: 600, foco: 1250 }, cielo: { semilla: 2, nubes: 0.6 }, cosas: [{ tipo: 'arbol', x: -2.6, z: 12, alto: 520, semilla: 2 }] });
/** Ventana de `salaReloj`: lluvia y lo que pase afuera, detrás de los travesaños. */
export function ventanaLluvia(t, extra = '') {
  const C = camara({ ...CSALA, x: 0.72, z: 1.1 }), z = 4.59, [a, b] = C.pto([0.72, 2.15, z]), [c, d] = C.pto([1.52, 1.05, z]), [m] = C.pto([1.12, 0, z]), y2 = mz(b, d, 0.46);
  return `<clipPath id="vidrio"><path d="M${a} ${b}H${c}V${d}H${a}Z"/></clipPath><g clip-path="url(#vidrio)">${lluvia(t)}${extra}</g><path d="M${m} ${b}V${d}M${a} ${y2}H${c}" stroke="${K.tinta}" stroke-width="15"/><path d="M${m} ${b}V${d}M${a} ${y2}H${c}" stroke="#F7F5EF" stroke-width="9"/>`;
}
/** `dentro` = quien aún está afuera, visto por el hueco. `parte` 'vano' u 'hoja' para dibujarlas por separado. */
export const puertaSala = (t, abre, { dentro = '', parte = '' } = {}) => puerta(SALA, { ...VANO, abre, parte, id: 'vanoSala', fuera: NOCHE_FUERA + dentro + lluvia(t) });
/** Pies en metros → sitio en pantalla para `cuerpo`. */
export const enSitio = (C, x, z) => { const [a, b, e] = C.pto([x, 0, z]); return { x: a, y: b, e: e / UNIDADES_PERSONA * 1.06 }; };

/* ------------------------------------------------------------ casa y patio del vecino */

const CPATIO = { alto: 1.35, horizonte: 640, foco: 1150 };
export const PATIO = camara(CPATIO);
const CASA = { x0: -4.2, x1: -0.35, z: 5.6, alto: 3 };
export const VANO_PATIO = { x0: -1.62, x1: -0.62, z: 5.6 };
const PLANTAS = [{ tipo: 'maceta', x: 0.98, z: 5.2, color: '#D9704A', escala: 0.62 }, { tipo: 'maceta', x: 1.5, z: 5.05, color: '#3F7FB8', hoja: '#57B36B', escala: 0.7 }];
const patio = (hora, cielo, nubes) => fondoFijo({ hora, clima: 'despejado', suelo: { tipo: 'pasto', color: hora === 'dia' ? '#C9B26A' : '#5E9468' }, montanas: CERROS, camara: CPATIO, cielo: { nubes, semilla: 4, ...cielo }, cosas: [{ tipo: 'cerca', x: 1.7, z: 9, ancho: 420 }, { tipo: 'arbusto', x: 2.6, z: 8.4 }, ...PLANTAS] });
export const patioDia = patio('dia', { sol: false }, 0), patioNoche = patio('noche', { luna: false, estrellas: 0.7 }, 0.25);
/** Fachada del vecino con su puerta. `luz` = interior encendido. */
export function fachada(hora, { abre = 0, luz = 0, dentro: alguien = '' } = {}) {
  const A = ambiente(hora, 'despejado'), P = PIDE(PATIO), { x0, x1, z, alto } = CASA, m = A.c('#F0D9A8'), dentro = luz ? rect(-400, 0, 1500, 1300, '#FFD27A') + rect(-400, 860, 1500, 300, '#C98A4E') : rect(-400, 0, 1500, 1300, '#6B4A3C'), V = [[-3.1, 1, z], [-2.05, 1, z], [-2.05, 2, z], [-3.1, 2, z]];
  const resplandor = calido(...PATIO.pto([-1.1, 1.1, z]).slice(0, 2), 420, (0.8 * luz * (0.35 + 0.65 * abre)).toFixed(2));
  return P([[x1, 0, z], [x1, 0, z + 4], [x1, alto, z + 4], [x1, alto, z]], oscuro(m, 0.25), 5) + P([[x0, 0, z], [x1, 0, z], [x1, alto, z], [x0, alto, z]], m, 5) + P([[x0, 0, z], [x1, 0, z], [x1, 0.22, z], [x0, 0.22, z]], A.c('#B5645A'), 4) + P([[x0, alto - 0.04, z], [x1 + 0.28, alto - 0.04, z], [x1 + 0.12, alto + 0.55, z], [x0, alto + 0.55, z]], A.c('#B5645A'), 5) + P([[x0, alto - 0.12, z], [x1 + 0.3, alto - 0.12, z], [x1 + 0.3, alto, z], [x0, alto, z]], A.c('#8A4A44'), 4)
    + P(V, luz ? '#FFD98A' : A.c('#8FC4E8'), 7) + P([[-2.6, 1, z], [-2.55, 1, z], [-2.55, 2, z], [-2.6, 2, z]], A.c('#F7F5EF'), 3) + puerta(PATIO, { ...VANO_PATIO, abre: abre * 0.86, id: 'vanoPatio', vidrio: luz ? '#FFD98A' : '#8FC4E8', hoja: A.c('#2F7FA8'), marco: A.c('#F7F5EF'), fuera: dentro, encima: alguien, tras: luz ? resplandor : '' })
    + (luz ? P([[-1.6, 0, z], [-0.62, 0, z], [-0.1, 0, 3.4], [-2, 0, 3.4]], '#FFD98A').replace('<path', `<path opacity="${(0.32 * luz * abre).toFixed(2)}"`) : '');
}

/* ------------------------------------------------------------ viaje por el cielo */

/** Panorama de 2.300 px: a la izquierda cayó el rayo, a la derecha llueve. */
export const CAMPO = { ancho: 2300, golpe: [150, 752], nube: [1690, 330], suelo: 760 };
const campoSeco = fondoFijo({ hora: 'dia', clima: 'despejado', suelo: { tipo: 'pasto', color: '#D2B765' }, montanas: CERROS, camara: { alto: 5, horizonte: 690, foco: 1000, ancho: CAMPO.ancho, largo: 1280 }, cielo: { sol: false, nubes: 0, semilla: 4 }, cosas: [{ tipo: 'arbol', especie: 'seco', x: -19, z: 40, alto: 620 }, { tipo: 'arbusto', x: -5, z: 26 }, { tipo: 'roca', x: -1.5, z: 16 }, { tipo: 'arbol', especie: 'seco', x: 4, z: 48, alto: 600 }, { tipo: 'arbusto', x: 9, z: 30 }, { tipo: 'arbol', x: 24, z: 40, alto: 640, semilla: 2 }, { tipo: 'roca', x: -10.5, z: 17 }] });
/** Avance 0..1 del viaje: arranca rápido, mantiene la velocidad y frena (pico 1,33 veces la media). */
export const viaje = (u) => { const a = 0.2, b = 0.3, V = 1 / (1 - (a + b) / 2), q = lim(u); return q < a ? V * q * q / (2 * a) : q < 1 - b ? V * (q - a / 2) : 1 - V * (1 - q) ** 2 / (2 * b); };
export const campo = () => campoSeco;
/** La nube con su cortina de lluvia, al final del viaje. */
export function nubeLejana(t) {
  const [x, y] = CAMPO.nube; let d = ''; for (let i = 0; i < 90; i += 1) { const a = ((i * 47) % 340) - 170, b = (i * 61 + t * 700) % 390; d += `M${(x + a - b * 0.1).toFixed(1)} ${(y - 4 + b).toFixed(1)}l-6 34`; }
  const gris = { nube: '#8E9DBC', nubeS: '#5C6A8E' };
  return elipse(x - 20, CAMPO.suelo + 28, 230, 30, '#6E8F5C') + elipse(x - 20, CAMPO.suelo + 30, 150, 15, '#8FC4E8') + `<path d="M${x - 165} ${y}L${x - 205} ${CAMPO.suelo + 24}H${x + 145}L${x + 165} ${y}Z" fill="#7F97C4" opacity=".32"/><path d="${d}" stroke="#3E5BB0" stroke-width="4" opacity=".75" stroke-linecap="round"/>` + nube(x, y, 430, 5, gris) + nube(x - 70, y - 56, 300, 9, gris);
}
/** Tierra seca en primer término: grietas, piedras y pasto quemado. Va más rápido que el fondo. */
export const secano = (() => {
  let s = ''; for (let i = 0; i < 30; i += 1) { const x = i * 128 + azar(i, 81) * 60, y = 985 + azar(i, 82) * 250, k = 0.7 + (y - 985) / 300; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(38 * k).toFixed(0)} ${(12 * k).toFixed(0)}l${(24 * k).toFixed(0)} ${(-10 * k).toFixed(0)}l${(46 * k).toFixed(0)} ${(14 * k).toFixed(0)}m${(-46 * k).toFixed(0)} ${(-14 * k).toFixed(0)}l${(-6 * k).toFixed(0)} ${(30 * k).toFixed(0)}" fill="none" stroke="#7E6430" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`; if (i % 3 === 0) s += elipse(x + 70, y + 40, 34 * k, 18 * k, '#9A9080', `stroke="${K.tinta}" stroke-width="4"`) + elipse(x + 62, y + 33, 20 * k, 8 * k, '#C4BAA6'); }
  return s + Array.from({ length: 12 }, (_, i) => mata(60 + i * 330, 1300 - (i % 2) * 50, 1.05 + (i % 3) * 0.2, '#E0BE5E', i)).join('');
})();
/** Cota de distancia entre dos puntos del suelo. */
export const cota = (x0, x1, y, p) => { const x = mz(x0, x1, p); return ['#0B0D18', '#F7F5EF'].map((c, i) => `<path d="M${x0} ${y - 24}V${y + 24}M${x0} ${y}H${x.toFixed(1)}M${(x - 24).toFixed(1)} ${y - 18}L${x.toFixed(1)} ${y}L${(x - 24).toFixed(1)} ${y + 18}" fill="none" stroke="${c}" stroke-width="${i ? 8 : 18}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''); };

/* ------------------------------------------------------------ reloj de pared */

/** Reloj grande. `media` 0..1 pinta la media esfera; `minuto` mueve la aguja. */
export function relojGrande(x, y, r, { media = 0, minuto = 0 } = {}) {
  const a = Math.PI * media, R = r * 0.86, fin = [Math.sin(a) * R, -Math.cos(a) * R], ag = (ang, l, w, c) => `<path d="M0 ${r * 0.1}V${-l}" transform="rotate(${ang.toFixed(2)})" stroke="${K.tinta}" stroke-width="${w + 9}" stroke-linecap="round"/><path d="M0 ${r * 0.1}V${-l}" transform="rotate(${ang.toFixed(2)})" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return elipse(x + 14, y + 20, r * 1.08, r * 1.08, '#3B2519', 'opacity=".28"') + g(x, y, 1, `<circle r="${r * 1.08}" fill="#8A5230" stroke="${K.tinta}" stroke-width="7"/><circle r="${r * 0.94}" fill="${K.papel}" stroke="${K.tinta}" stroke-width="5"/>` + (media > 0.005 ? `<path d="M0 0V${-R}A${R} ${R} 0 0 1 ${fin.map((v) => v.toFixed(1)).join(' ')}Z" fill="${NARANJA}" opacity=".9"/>` : '')
    + Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r * 0.82}V${-r * (i % 3 ? 0.73 : 0.64)}" stroke="${K.tinta}" stroke-width="${i % 3 ? 6 : 10}" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('') + ag(240 + minuto / 2, r * 0.42, 13, K.tinta) + ag(minuto * 6, r * 0.68, 9, K.ambar) + `<circle r="${r * 0.075}" fill="${K.tinta}"/>`);
}
