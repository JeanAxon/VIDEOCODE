// Planos por palabra de los beats 06 a 10 y sus piezas propias (vitrina, túnel doble, mano de cerca, balón, red, bota y trofeo de liga).
// Misma regla que planos.js: lo real en noche azul con trofeos sólidos; lo que quizá habría pasado, cielo dorado, trofeo hueco y QUIZÁ.
import { K, g, rect, elipse, lin, txt, centro, mz, lim, sv, golpe, ida, parpadea, actor, borroso } from '@libreria/personajes2d/index.js';
import { DEFS, pon, dePie, conFilo, alfa, zoom } from './puesta.js';
import { pasoEspaldas, celebraEspaldas, POSES, alcanza, camisetaColgada } from './cuerpo.js';
import { mano } from './manos.js';
import { LUZ, MED, SOM, relleno, borde } from './trazo.js';
import { copa, copaHueca, balonOro, trofeoBalon, balonHueco, PEANA_ORO } from './trofeos.js';
import { campo, campoBorroso, barrido, vestuario } from './lugares.js';
import { quiza, paso, dato, placa } from './rotulos.js';
import { sinNumero } from './planos_11_15.js';

const DEFS_B = `<defs><linearGradient id="nbPlata" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8790AC"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#C3CADB"/><stop offset="1" stop-color="#6A7390"/></linearGradient>
<linearGradient id="nbOro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".5" stop-color="#F2B235"/><stop offset="1" stop-color="#B4701A"/></linearGradient>
<radialGradient id="nbCeleste"><stop offset="0" stop-color="#BFE9FF" stop-opacity=".95"/><stop offset=".45" stop-color="#7CC4EE" stop-opacity=".5"/><stop offset="1" stop-color="#7CC4EE" stop-opacity="0"/></radialGradient>
<radialGradient id="nbRoja"><stop offset="0" stop-color="#FFB3A8" stop-opacity=".95"/><stop offset=".45" stop-color="#E8404C" stop-opacity=".5"/><stop offset="1" stop-color="#E8404C" stop-opacity="0"/></radialGradient></defs>`;
const plano = (f) => (t, v) => DEFS + DEFS_B + f(t, v);
const respiro = (t, k = 2.1) => 9 * Math.sin(t * k);

/* ================================================================== piezas propias */
const guion = (d) => `<path d="${d}" fill="none" stroke="#5B2606" stroke-width="16" stroke-dasharray="20 12" stroke-linejoin="round" opacity=".9"/><path d="${d}" fill="none" stroke="#FFF9E3" stroke-width="9" stroke-dasharray="20 12" stroke-linejoin="round"/>`;
const velo = (d) => `<path d="${d}" fill="#FFF9E3" opacity=".24"/>`;
const halo = (y, r, luz) => elipse(0, y, r, r, 'url(#coBrillo)', `opacity="${(0.25 + 0.6 * luz).toFixed(2)}"`);
/** Balón de Oro hueco con su pedestal: la silueta del sólido. Base en (0,0). */
const trofeoBalonHueco = () => velo(PEANA_ORO) + guion(PEANA_ORO) + g(0, -190, 1, balonHueco());
/** Bota de Oro como trofeo: bota de fútbol de perfil, inclinada con la punta hacia abajo, sujeta por el puente a un soporte. Los tacos quedan al aire. Base en (0,0), 300 de ancho.
 * La bota se dibuja recta, con la suela en y = 0, y `enSoporte` la inclina. */
const BOTA = 'M -134 -4 C -148 -30 -142 -58 -132 -80 C -128 -92 -128 -104 -124 -114 C -106 -94 -66 -90 -38 -114 L -26 -118 C -4 -106 24 -84 52 -70 C 82 -62 120 -56 142 -38 C 158 -26 162 -8 150 0 C 100 6 60 6 30 -2 C 0 -8 -30 -8 -56 -2 C -84 4 -112 4 -134 -4 Z';
const TALON = 'M -134 -4 C -148 -30 -142 -58 -132 -80 C -112 -76 -94 -56 -88 -30 C -86 -18 -86 -8 -88 1 C -106 3 -122 1 -134 -4 Z', PUNTERA = 'M 92 -60 C 80 -44 78 -20 86 4', BORDE_CANA = 'M -124 -110 C -106 -92 -66 -88 -38 -110';
const SUELA = 'M -138 -6 C -112 2 -84 2 -56 -4 C -30 -10 0 -10 30 -4 C 60 4 100 4 154 -3 C 154 8 142 13 120 13 C 80 14 50 10 26 6 C 0 0 -30 0 -54 6 C -84 13 -130 12 -138 -6 Z';
const TACOS = [[-116, 9], [-78, 8], [44, 9], [80, 11], [116, 11]].map(([x, y]) => `M ${x - 13} ${y} H ${x + 13} L ${x + 6} ${y + 25} Q ${x} ${y + 30} ${x - 6} ${y + 25} Z`).join(' ');
const CORDONES = [0, 1, 2, 3, 4].map((i) => `M ${-22 + i * 14} ${-111 + i * 8.6} l -11 17`).join(' '), FRANJAS = 'M -44 -78 L -26 -72 L -46 -8 L -66 -5 Z M -12 -66 L 6 -58 L -12 -8 L -32 -9 Z';
const PEANA = 'M -96 -34 H 96 L 108 0 H -108 Z', FUSTE = 'M -30 -34 C -14 -50 -14 -70 -22 -100 H 14 C 6 -70 8 -50 24 -34 Z';
const enSoporte = (svg) => `<g transform="translate(-4 -108) rotate(13)">${svg}</g>`;
const bota = (luz = 0) => (luz ? elipse(0, -150, 260, 260, 'url(#coBrillo)', `opacity="${luz.toFixed(2)}"`) : '') + `<path d="${FUSTE}" fill="url(#nbOro)" ${lin} style="stroke-width:7"/><path d="${PEANA}" fill="#23264A" ${lin} style="stroke-width:7"/>${rect(-44, -26, 88, 18, '#F2B235', `rx="3" stroke="${K.tinta}" stroke-width="4"`)}`
  + enSoporte(`<path d="${TACOS}" fill="#D9942A" ${lin} style="stroke-width:6"/><path d="M -124 -114 C -104 -124 -60 -126 -34 -116 L -40 -100 C -66 -88 -106 -92 -124 -114 Z" fill="#5E3509" ${lin} style="stroke-width:7"/><path d="${BOTA}" fill="url(#nbOro)" ${lin} style="stroke-width:8"/>`
    + `<path d="${FRANJAS}" fill="#A8661A" stroke="#6B3A08" stroke-width="3" stroke-linejoin="round"/><path d="${TALON}" fill="#C9852A" stroke="#6B3A08" stroke-width="4"/><path d="M -130 -56 C -118 -50 -108 -38 -104 -20" fill="none" stroke="#FFDF85" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="${PUNTERA}" fill="none" stroke="#6B3A08" stroke-width="5" stroke-linecap="round"/><path d="${PUNTERA}" fill="none" stroke="#6B3A08" stroke-width="3" stroke-dasharray="6 6" transform="translate(9 1)"/><path d="M 112 -46 C 130 -40 142 -30 145 -20" fill="none" stroke="#FFFDF0" stroke-width="8" stroke-linecap="round" opacity=".9"/><path d="M 20 -48 C 36 -40 52 -38 66 -40" fill="none" stroke="#FFF1B8" stroke-width="7" stroke-linecap="round" opacity=".8"/>`
    + `<path d="M -40 -96 C -10 -80 14 -62 34 -50 L 56 -68" fill="none" stroke="#6B3A08" stroke-width="4" stroke-linejoin="round"/><path d="${CORDONES}" stroke="#6B3A08" stroke-width="10" stroke-linecap="round"/><path d="${CORDONES}" stroke="#FFDF85" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="${BORDE_CANA}" fill="none" stroke="${K.tinta}" stroke-width="20" stroke-linecap="round"/><path d="${BORDE_CANA}" fill="none" stroke="#FFCF5E" stroke-width="11" stroke-linecap="round"/><path d="${SUELA}" fill="#B4701A" ${lin} style="stroke-width:6"/>`);
/** Lo pequeño va con trazo seguido: punteado se volvía ruido. */
const fino = (d, a = 5) => `<path d="${d}" fill="none" stroke="#5B2606" stroke-width="${a + 6}" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="${d}" fill="none" stroke="#FFF9E3" stroke-width="${a}" stroke-linecap="round" stroke-linejoin="round"/>`;
const botaHueca = (luz = 0) => halo(-150, 230, luz) + guion(PEANA) + fino(FUSTE) + enSoporte(fino(TACOS) + velo(BOTA) + velo(FRANJAS) + fino(BORDE_CANA, 6) + fino(PUNTERA) + fino(CORDONES, 4) + guion(BOTA));
/** Trofeo de liga genérico: cuerpo plateado esbelto, corona dorada, asas altas y zócalo oscuro. Base en (0,0), 390 de alto. */
const ANFORA = 'M -60 -316 C -64 -246 -54 -190 -20 -152 L -13 -108 C -18 -82 -44 -68 -54 -56 H 54 C 44 -68 18 -82 13 -108 L 20 -152 C 54 -190 64 -246 60 -316 Z', CORONA = 'M -64 -308 L -78 -372 L -40 -344 L 0 -390 L 40 -344 L 78 -372 L 64 -308 C 30 -298 -30 -298 -64 -308 Z', ASAS = 'M -60 -290 C -112 -356 -164 -248 -34 -180 M 60 -290 C 112 -356 164 -248 34 -180', ZOCALO = 'M -70 -56 H 70 L 78 0 H -78 Z';
const liga = (luz = 0, cintas = false) => (luz ? elipse(0, -210, 280, 280, 'url(#nbCeleste)', `opacity="${luz.toFixed(2)}"`) : '') + `<path d="${ASAS}" fill="none" stroke="${K.tinta}" stroke-width="27" stroke-linecap="round"/><path d="${ASAS}" fill="none" stroke="#D9942A" stroke-width="15"/><path d="${ASAS}" fill="none" stroke="#FFDF85" stroke-width="5" transform="translate(-2 -3)"/>`
  + `<path d="${ANFORA}" fill="url(#nbPlata)" ${lin} style="stroke-width:7"/><path d="M -44 -284 C -44 -240 -38 -206 -20 -176" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity=".85"/><path d="M -20 -156 C -8 -150 8 -150 20 -156 L 17 -138 C 8 -133 -8 -133 -17 -138 Z" fill="#F2B235" stroke="${K.tinta}" stroke-width="4"/>`
  + `<path d="${CORONA}" fill="url(#coOro)" ${lin} style="stroke-width:7"/><path d="M -62 -322 C -30 -312 30 -312 62 -322" fill="none" stroke="#8A5212" stroke-width="5"/>${[[-78, -374], [0, -392], [78, -374]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#FFE08A" ${lin} style="stroke-width:5"/>`).join('')}`
  + `<path d="${ZOCALO}" fill="#23264A" ${lin} style="stroke-width:7"/>${rect(-40, -42, 80, 26, '#F2B235', `rx="3" stroke="${K.tinta}" stroke-width="4"`)}`
  + (cintas ? [-1, 1].map((l) => `<path d="M ${l * 106} -236 C ${l * 128} -180 ${l * 92} -140 ${l * 116} -84 L ${l * 134} -96 L ${l * 146} -78 C ${l * 124} -136 ${l * 156} -184 ${l * 126} -240 Z" fill="#7CC4EE" ${lin} style="stroke-width:5"/>`).join('') : '');
const ligaHueca = (luz = 0) => halo(-200, 240, luz) + guion(ASAS) + velo(ANFORA) + velo(CORONA) + guion(ANFORA) + guion(CORONA) + guion(ZOCALO);
/** Columna maciza donde descansa un trofeo: tapa en y; baja hasta salir del cuadro. */
const columna = (x, y, w, oro = true) => rect(x - w / 2 + 12, y, w - 24, 1400 - y, oro ? '#8E3F17' : '#2A3570', lin) + rect(x - w / 2 + 12, y, (w - 24) * 0.3, 1400 - y, '#150b22', 'opacity=".28"') + rect(x - w / 2, y - 16, w, 34, oro ? '#D98A3A' : '#8290C8', `rx="6" ${lin}`);
/** Pedestal bajo que se apoya en el césped (suelo en y + 92). */
const basa = (x, y, w, oro = true) => elipse(x + 10, y + 92, w * 0.62, 16, '#041209', 'opacity=".5"') + rect(x - w / 2 + 14, y, w - 28, 92, oro ? '#8E3F17' : '#2A3570', lin) + rect(x - w / 2 + 14, y, (w - 28) * 0.3, 92, '#150b22', 'opacity=".28"') + rect(x - w / 2, y - 16, w, 34, oro ? '#D98A3A' : '#8290C8', `rx="6" ${lin}`);
/** Balón de cuero blanco y negro: la misma esfera del dorado con otros colores. Radio 100. */
const balon = (rot = 0, eje = [0, 0, 1]) => balonOro(rot, eje).replace('fill="url(#coEsfera)"', 'fill="#F7F5EF"').replace('fill="#A8641A" opacity=".5"', 'fill="#23264A"').replace('fill="#6B3A08" opacity=".34"', 'fill="#8B93B8" opacity=".3"').replace('fill="#FFD36B" opacity=".6"', 'fill="#FFFFFF" opacity=".35"').replace('stroke="#6B3A08"', 'stroke="#3A3E55"').replace(/<path d="[^"]*" fill="none" stroke="#FFE9A8"[^>]*>/, '').replace('url(#coSombraEsfera)', '#23264A" opacity=".1');
const pelota = (x, y, e, rot, eje, sombra = true) => (sombra ? elipse(x + 6 * e, y + 96 * e, 88 * e, 16 * e, '#041209', 'opacity=".5"') : '') + g(x, y, e, balon(rot, eje));
/** Vitrina de seis huecos (3 × 2). `pieza(i)` se apoya en la balda; `sexto` 0..1 enciende en dorado el último. */
const HUECO = { x: 42, y: 236, w: 212, h: 290 };
function vitrina(pieza, brillo, sexto) {
  let s = rect(22, 214, 676, 640, '#05060D', 'rx="16" opacity=".45" transform="translate(8 12)"') + rect(22, 214, 676, 640, '#5B3218', `rx="14" ${lin} style="stroke-width:8"`);
  for (let i = 0; i < 6; i += 1) {
    const x = HUECO.x + (i % 3) * HUECO.w, y = HUECO.y + Math.floor(i / 3) * (HUECO.h + 14), c = x + HUECO.w / 2, w = HUECO.w - 10, oro = i === 5;
    s += rect(x + 5, y, w, HUECO.h, '#17205A', lin) + `<path d="M ${c - 26} ${y} H ${c + 26} L ${x + w} ${y + HUECO.h} H ${x + 10} Z" fill="#8FA6FF" opacity="${(oro ? 0.08 : 0.2 + 0.2 * brillo(i)).toFixed(2)}"/>`;
    if (oro && sexto > 0) s += alfa(lim(sexto), rect(x + 5, y, w, HUECO.h, 'url(#luOro)', lin));
    s += rect(x + 5, y + HUECO.h - 26, w, 26, oro && sexto > 0.5 ? '#D98A3A' : '#8A5A30', lin) + (oro ? '' : elipse(c, y + HUECO.h - 24, 62, 8, '#070A1C', 'opacity=".6"')) + pieza(i, c, y + HUECO.h - 26);
  }
  return s + `<path d="M 70 250 L 170 250 L 60 470 L 60 270 Z" fill="#FFFFFF" opacity=".07"/>`;
}
/** Túnel con dos salidas, celeste y roja; dentro de cada una cuelga su camiseta. */
function tunelDoble(abre, t) {
  const puerta = (x, eq, halo2, color) => { const k = lim(abre), id = `nbP${eq}`; return `<clipPath id="${id}"><rect x="${x}" y="262" width="226" height="352"/></clipPath><g clip-path="url(#${id})">${rect(x, 262, 226, 352, color)}${elipse(x + 113, 420, 210, 260, `url(#${halo2})`)}${rect(x, 282, 226, 12, '#B9BFD6', `stroke="${K.tinta}" stroke-width="4"`)}${g(x + 113, 288, 0.168, camisetaColgada(eq, { tinta: 18, mece: 2 * Math.sin(t * 2.4 + x) }))}${rect(x - 113 * k - 2, 262, 115, 352, '#2A3570', lin)}${rect(x + 113 + 113 * k, 262, 115, 352, '#2A3570', lin)}</g>${rect(x, 262, 226, 352, 'none', `stroke="${K.tinta}" stroke-width="22"`)}${rect(x, 262, 226, 352, 'none', 'stroke="#5B678F" stroke-width="10"')}`; };
  const piso = (x, c) => `<path d="M ${x} 622 H ${x + 226} L ${x < 300 ? 330 : 900} 1400 H ${x < 300 ? -180 : 390} Z" fill="${c}" opacity="${(0.34 * lim(abre)).toFixed(2)}"/>`;
  return rect(-200, -200, 1120, 830, '#1A2150') + [-20, 110].map((y) => `<path d="M -200 ${y} H 920" stroke="#111842" stroke-width="8"/>`).join('') + rect(-200, 620, 1120, 900, '#2E376F') + [0, 1, 2, 3, 4].map((i) => `<path d="M ${360 + (i - 2) * 110} 620 L ${360 + (i - 2) * 420} 1400" stroke="#232B5C" stroke-width="7"/>`).join('') + `<path d="M -200 622 H 920" stroke="${K.tinta}" stroke-width="9"/>`
    // El actor son las dos salidas: paredes y piso siguen más allá del cuadro.
    + piso(86, '#7CC4EE') + piso(408, '#E8404C') + actor('tunel', puerta(86, 'city', 'nbCeleste', '#1D4A70') + puerta(408, 'united', 'nbRoja', '#5C1420')) + elipse(360, 60, 420, 200, 'url(#luFoco)', 'opacity=".25"');
}
/** Mano de cerca con su antebrazo. (x, y) = punto del cuadro donde cae (u, v); `ang` = hacia dónde apuntan los dedos (0 derecha, 90 arriba). El actor «mano» es la mano; el antebrazo sale del cuadro. */
function manoCerca(tipo, [x, y], [u0, v0], ang, tam) {
  const a = (ang * Math.PI) / 180, d = [Math.cos(a) * tam, -Math.sin(a) * tam], n = tipo === 'agarra' ? [-d[1], d[0]] : [d[1], -d[0]];
  const W = [x - d[0] * v0 - n[0] * u0, y - d[1] * v0 - n[1] * u0], m = (u, v) => [W[0] + d[0] * v + n[0] * u, W[1] + d[1] * v + n[1] * u], q = (p) => p.map(([u, v, ...r]) => [...m(u, v), ...r]);
  const b = [[42, 12, 1], [44, -60], [62, -200], [84, -360], [92, -760, 1], [-92, -760, 1], [-88, -360], [-66, -200], [-46, -60], [-42, 12, 1]];
  // Al agarrar, antebrazo y puño comparten silueta y sombra: sin junta en la muñeca.
  if (tipo === 'agarra') {
    const br = [[-64, 74, 1], [-53, 22], [-49, -40], [-62, -200], [-88, -400], [-94, -760, 1], [92, -760, 1], [84, -360], [60, -190], [49, -40], [46, 22], [46, 74, 1]];
    const so = [[-64, 74, 1], [-53, 22], [-49, -40], [-62, -200], [-88, -400], [-94, -760, 1], [-20, -760, 1], [-24, -400], [-18, -190], [-16, -14], [-32, 74, 1]], h = mano(tipo, m, 11, { pulgar: false });
    return borde(q(br), 11) + h.borde + relleno(q(br), LUZ) + relleno(q(so), MED) + relleno(q([[-49, -40, 1], [-62, -200], [-88, -400], [-94, -760, 1], [-62, -760, 1], [-60, -400], [-50, -200]]), SOM) + actor('mano', h.piel);
  }
  // Lado de la sombra: el que mira abajo y a la izquierda.
  const s = n[0] * -0.8 + n[1] * 0.6 > 0 ? 1 : -1, h = mano(tipo, m, 11, { pulgar: tipo !== 'agarra', brazo: s });
  return borde(q(b), 11) + h.borde + relleno(q(b), LUZ) + relleno(q([[s * 41, 0, 1], [s * 43, -60], [s * 64, -200], [s * 86, -360], [s * 91, -760, 1], [s * 20, -760, 1], [s * 26, -360], [s * 14, -160], [s * 12, -14, 1]]), MED) + relleno(q([[s * 41, -20, 1], [s * 44, -70], [s * 64, -200], [s * 86, -360], [s * 91, -760, 1], [s * 60, -760, 1], [s * 62, -360], [s * 44, -190]]), SOM) + actor('mano', h.piel);
}
/** Percha grande con la celeste a la derecha: el mismo encuadre sirve al beat 07 (no la toca) y al 09 (la toma). */
const perchaCerca = (mece, dx = 0) => rect(-60, 128, 840, 26, '#8A5A30', lin) + g(706 + dx, 146, 0.58, camisetaColgada('city', { tinta: 14, mece }));
const confeti = (t, colores, n = 40) => (t <= 0 ? '' : Array.from({ length: n }, (_, i) => { const u = (i * 0.137) % 1, y = -60 + t * (420 + 200 * u) - ((i * 53) % 420); return y < -50 ? '' : rect(-6, -10, 12, 20, colores[i % colores.length], `transform="translate(${(i * 127) % 720} ${(y % 1300).toFixed(0)}) rotate(${(t * 260 + i * 50).toFixed(0)})"`); }).join(''));

/* ------------------------------------------------------------------ poses de remate */
const mez = (a, b, p) => { const o = {}; for (const k of ['a', 'c', 's1', 's2', 'mano']) o[k] = mz(a[k] ?? (k[0] === 's' ? 1 : 0), b[k] ?? (k[0] === 's' ? 1 : 0), p); return o; };
/** Remate de frente. carga 0..1 lleva la pierna atrás (se acorta la espinilla); pega 0..1 la lanza hacia nosotros y enseña la suela. */
function remate(carga, pega) {
  const pie = pega > 0 ? { ...mez({ a: 15, c: -12, s1: 0.95, s2: 0.6 }, { a: 11, c: 3, s1: 0.68, s2: 0.74, mano: 8 }, pega), suela: pega > 0.6 ? 1 : 0 } : mez({ a: 4 }, { a: 15, c: -12, s1: 0.95, s2: 0.6 }, carga), k = Math.max(carga, pega);
  return { base: 'abajo', mano: 'abierta', tronco: mz(0, 5, k) - 9 * pega, brazos: [mez({ a: 8, c: -10 }, { a: 54, c: -14, s1: 0.98, s2: 0.95 }, k), mez({ a: 8, c: -10 }, { a: 34, c: 14, s1: 0.95, s2: 0.85 }, k)], piernas: [mez({ a: 3 }, { a: 9, c: -11, s1: 0.98 }, k), pie] };
}
/** Trote de frente. */
const trote = (f) => { const p = (h) => { const z = Math.max(0, Math.sin(h * Math.PI * 2)); return { a: 1 + 5 * z, c: -6 * z, s1: 1 - 0.12 * z, s2: 1 - 0.34 * z }; }, b = (h) => { const z = Math.sin(h * Math.PI * 2); return { a: 13 + 4 * z, c: -30 - 8 * z, s1: 0.95, s2: 0.72 + 0.12 * z }; }; return { base: 'abajo', tronco: 1.5 * Math.sin(f * Math.PI * 2), brazos: [b(f + 0.5), b(f)], piernas: [p(f), p(f + 0.5)] }; };
const punos = (t) => ({ base: 'arriba', tronco: 1.6 * Math.sin(t * 7), brazos: [-1, 1].map((l) => ({ a: 2.2 * Math.sin(t * 9 + l) })) });

/* ================================================================== 06 · Madrid · QUIZÁ */
const b06cara = plano((t, v) => { const c = v.s('Cristiano'), k = golpe(t, 0.06, 0.34);
  return campoBorroso(700, 'oro') + columna(588, 640, 190) + actor('copa_hueca', g(588, 624, 0.66 * k, copaHueca(0.3 + 0.6 * ida(t, c, c + 0.15, c + 0.25, c + 0.5))))
    + conFilo(pon({ retrato: true, equipo: 'madrid', cara: t > c - 0.02 ? 'seguro' : 'seria', numero: false, piernas: false, tinta: 9, giroCabeza: mz(-2.5, 2, sv(t, 0, 0.7)), parpado: parpadea(t, 0.36) }, 292, 440, 0.66 + 0.03 * t)) + actor('rotulo', quiza(360, 104, 0.85 + 0.15 * golpe(t, 0, 0.26))); });
const fondoVitrina = () => borroso(campo(700, 'oro'), 6);
const destella = (t, i, ini = 0) => ida(t, ini + i * 0.07, ini + 0.09 + i * 0.07, ini + 0.13 + i * 0.07, ini + 0.34 + i * 0.07);
const b06copas = plano((t, v) => { const s = v.s('seis'), ch = v.s('Champions'), on = lim(golpe(t, s - 0.03, 0.2)), z = mz(1, 1.03, sv(t, s + 0.05, v.dur));
  const caja = vitrina((i, x, y) => (i < 5 ? g(x, y + 8, 0.62, copa(0.7 * destella(t, i))) : (t > s ? actor('copa_hueca', g(x, y + 8, 0.62 * golpe(t, s, 0.3), copaHueca(0.3 + 0.7 * ida(t, ch, ch + 0.12, ch + 0.2, ch + 0.4)))) : '')), (i) => destella(t, i), on);
  return fondoVitrina() + actor('vitrina', zoom(caja, z, 360, 850)) + actor('rotulo', quiza(360, 104)); });
const b06balones = plano((t, v) => { const o = v.s('otro'), oro = v.s('Oro'), on = lim(golpe(t, o - 0.03, 0.2)), z = mz(1, 1.03, sv(t, o + 0.1, oro + 0.25)), entra = golpe(t, 0, 0.3);
  const caja = vitrina((i, x, y) => (i < 5 ? g(x, y + 8, 0.76, trofeoBalon([8, 70, -36, 120, 200][i] + 50 * (1 - sv(t, 0, 0.6)), [0, 1, 0])) : (t > o + 0.1 ? actor('balon_hueco', g(x, y + 6, 0.76 * golpe(t, o + 0.1, 0.32), halo(-150, 200, ida(t, oro, oro + 0.12, oro + 0.25, oro + 0.5)) + trofeoBalonHueco())) : '')), (i) => destella(t, i, 0.1), on);
  return fondoVitrina() + actor('vitrina', g(0, mz(520, 0, entra), 1, zoom(caja, z, 360, 850))) + actor('rotulo', quiza(360, 104)); });

/* ================================================================== 07 · Juventus y luego United */
const segunEl = (e = 1) => actor('rotulo', dato('SEGÚN ÉL', 360, 128, e, 520));
const b07tunel = plano((t, v) => { const d = v.s('decisión'), a = v.s('mil'), k = sv(t, 0, v.dur);
  return zoom(tunelDoble(golpe(t, d - 0.05, 0.5), t), 1 + 0.07 * k, 360, 440) + actor('cristiano', dePie({ equipo: 'juventus', cara: 'espaldas', tinta: 16, pose: pasoEspaldas(0.1 + t * 1.05), giroCabeza: t > d + 0.3 ? 3 * Math.sin((t - d - 0.3) * 2.6) : 0 }, 360, mz(838, 796, k), mz(0.142, 0.118, k)))
    + (t > a - 0.02 ? actor('rotulo', placa('2021', 360, 130, 0.98 * golpe(t, a, 0.3))) : ''); });
const b07cara = plano((t, v) => campoBorroso(760, 'noche') + pon({ retrato: true, equipo: 'juventus', cara: 'seria', numero: false, piernas: false, tinta: 9, giroCabeza: mz(-2, 2, sv(t, 0, 0.7)), parpado: parpadea(t, 0.5) }, 360, 500, 0.7 + 0.04 * t) + segunEl(golpe(t, 0.02, 0.28)));
const b07mano = plano((t, v) => { const c = v.s('City'), p = v.s('pero'), va = sv(t, 0, c - 0.02), vuelve = sv(t, p - 0.05, p + 0.3), x = mz(130, 326, va) - 150 * vuelve + 4 * Math.sin(t * 9) * va;
  return borroso(vestuario([0.4, 0.7, 0.9]), 6) + elipse(600, 420, 420, 420, 'url(#nbCeleste)', `opacity="${(0.25 + 0.35 * va).toFixed(2)}"`) + actor('camiseta_celeste', perchaCerca(1.6 * Math.sin(t * 2.2)))
    + manoCerca('abierta', [x, mz(640, 500, va) + 70 * vuelve], [16, 392], 30 - 4 * vuelve, 0.98) + segunEl(); });
const ROJA = { x: 562, y: 262, e: 0.27 }, EL7 = { x: 172, y: 1330, e: 0.236 };
const b07roja = plano((t, v) => { const u = v.s('United'), llega = sv(t, 0, 0.34), tira = sv(t, 0.36, 0.62), p = lim((t - u + 0.16) / 0.36), dx = -26 * tira;
  // La mano va al borde de la manga y tira de ella; la prenda sigue a la mano.
  const punto = [mz(396, 431, llega) + dx, mz(520, 432, llega)], hombro = { ...alcanza(1, 'arriba', EL7, punto, { fuera: 0.9 }), agarra: 1, tam: 1.15, sisa: true };
  const antes = vestuario([0.35, 0.9, 0.7]) + elipse(560, 430, 330, 330, 'url(#nbRoja)', 'opacity=".55"') + rect(-60, 244, 840, 24, '#B9BFD6', lin) + actor('camiseta_roja', g(ROJA.x + dx * 0.6, ROJA.y, ROJA.e, camisetaColgada('united', { tinta: 14, mece: 3.5 * tira + 1.2 * Math.sin(t * 5) * (1 - tira) })))
    + actor('cristiano', dePie({ equipo: 'juventus', cara: 'espaldas', tinta: 13, giroCabeza: 3, pose: { base: 'abajo', tronco: 2, brazos: [{ a: 7, c: -8 }, hombro] } }, EL7.x, EL7.y, EL7.e));
  const despues = p > 0 ? campoBorroso(760, 'noche', 6) + actor('cristiano', pon({ equipo: 'united', cara: 'seguro', tinta: 11, pose: POSES.jarras(respiro(t)), giroCabeza: mz(-2, 1.5, sv(t, u, u + 0.6)), parpado: parpadea(t, u + 0.5) }, 360, 440, 0.36 + 0.02 * (t - u))) : '';
  // Hasta que el barrido pasa por la cara, esta aún no está en pantalla: la marca entra con ella.
  return barrido(antes, p < 0.7 ? despues.replace(' data-vc-rostro="cristiano"', '') : despues, p) + (p > 0.4 ? actor('rotulo', paso(360, 122, golpe(t, u, 0.28))) : ''); });

/* ================================================================== 08 · United */
const b08remate = plano((t, v) => { const m = v.s('metió'), d = v.s('dieciocho'), hit = m - 0.02, carga = sv(t, 0.02, hit - 0.12), pega = lim((t - hit + 0.12) / 0.16), q = lim((t - hit) / (d - hit)), cerca = t >= d - 0.01;
  // El balón crece hasta tapar el cuadro; detrás de él se cambia a su cara gritando el gol.
  if (cerca) { const abre = lim((t - d + 0.01) / 0.2);
    return borroso(campo(700, 'noche'), 6) + actor('cristiano', pon({ equipo: 'united', cara: 'grito', pose: punos(t), tinta: 11, giroCabeza: 1.6 * Math.sin(t * 9) }, 360, 500 - 14 * Math.abs(Math.sin((t - d) * 7)), 0.392 + 0.02 * (t - d))) + (abre < 1 ? pelota(360 + 260 * abre, 560 + 1500 * abre, 7.4, 60, [1, 0, 0], false) : '') + actor('rotulo', dato('18 GOLES', 360, 128, golpe(t, d + 0.05, 0.28), 520)); }
  const esc = q > 0 ? 0.36 / (1 - 0.951 * q) : 0.36;
  return campo(620, 'noche') + actor('cristiano', dePie({ equipo: 'united', cara: q > 0 ? 'grito' : 'seria', tinta: 14, pose: remate(carga, pega) }, 326, 832, 0.166)) + pelota(mz(430, 360, q), mz(800, 560, q), esc, 380 * q, [1, 0.2, 0], q <= 0); });
/** Pila de 18: filas de 7, 6 y 5. */
const PILA18 = [7, 6, 5].flatMap((n, f) => Array.from({ length: n }, (_, i) => [360 + (i - (n - 1) / 2) * 86, 796 - f * 74]));
const b08red = plano((t, v) => { const te = v.s('temporada'), ORDEN = [3, 1, 5, 0, 6, 2, 4, 9, 7, 11, 8, 12, 10, 15, 13, 17, 14, 16];
  const bolas = ORDEN.map((i, n) => { const [x, y] = PILA18[i], q = lim((t + 0.2 - n * 0.07) / 0.3); if (q <= 0) return ''; const s = 1 / (6 - 5 * q); return pelota(mz(360, x, q), mz(470, y, q) - 150 * Math.sin(q * Math.PI) * (1 - 0.3 * q), 0.43 * s, i * 47 + 220 * (1 - q), [1, 0.3, 0.2], q >= 1 && i < 7); }).join('');
  const golpeRed = Math.sin(t * 24) * 5 * (1 - sv(t, 0.9, 1.6)), malla = [];
  for (let i = -1; i < 14; i += 1) malla.push(`M ${20 + i * 56} 316 Q ${20 + i * 56 + golpeRed * Math.sin(i)} 580 ${20 + i * 56} 850`); for (let j = 0; j < 10; j += 1) malla.push(`M -40 ${330 + j * 56} Q 360 ${330 + j * 56 + 16 + golpeRed} 760 ${330 + j * 56}`);
  return zoom(campo(600, 'noche'), 1.04) + actor('cristiano', dePie({ equipo: 'united', cara: 'seguro', tinta: 17, pose: { ...punos(t), piernas: [{ a: 7 }, { a: 7 }] } }, 360, 640, 0.058))
    + actor('red', rect(30, 300, 660, 24, '#F7F5EF', lin) + rect(26, 300, 24, 552, '#F7F5EF', lin) + rect(670, 300, 24, 552, '#F7F5EF', lin) + bolas + `<path d="${malla.join(' ')}" fill="none" stroke="#F7F5EF" stroke-width="3.5" opacity=".5"/>`)
    + actor('rotulo', dato('18 GOLES', 360, 116, 0.9, 520) + (t > te - 0.02 ? g(360, 232, 0.62 * golpe(t, te, 0.28), dato('2021-22', 0, 0, 1, 460)) : '')); });
const b08bota = plano((t, v) => { const b = v.s('Bota'), ga = v.s('ganó'), f = v.s('veintitrés'), D = 63, X = 544, Y = 806, llenos = 18 + 5 * lim((t - ga) / (f - ga + 0.1));
  const bolas = Array.from({ length: 23 }, (_, i) => { const n = i < 18 ? 1 : lim(llenos - i); if (n <= 0) return ''; const fila = Math.floor(i / 3); return pelota(X + ((i % 3) - 1) * D, Y - fila * D - 420 * (1 - n) * (1 - n), D / 212, i * 51, [0.4, 1, 0.3], false); }).join(''), y18 = Y + D / 2 - 6 * D, brilla = ida(t, b, b + 0.15, b + 0.4, b + 0.8);
  const tubo = rect(X - 104, 300, 208, 540, '#8FA6FF', 'opacity=".18"') + bolas + rect(X - 104, 300, 208, 540, 'none', 'stroke="#DDE6FF" stroke-width="8" rx="8"') + columna(X, 852, 250, false) + `<path d="M ${X - 86} 320 V 800" stroke="#FFFFFF" stroke-width="8" opacity=".35" stroke-linecap="round"/>`
    + `<path d="M ${X - 122} ${y18} H ${X + 122}" stroke="${K.tinta}" stroke-width="15" stroke-linecap="round"/><path d="M ${X - 122} ${y18} H ${X + 122}" stroke="#E8404C" stroke-width="8" stroke-linecap="round"/>` + g(X - 158, y18, 1, rect(-46, -34, 92, 68, '#C21F2B', `rx="12" stroke="${K.blanco}" stroke-width="5"`) + txt('18', 0, 18, 52, K.blanco, centro));
  return borroso(campo(640, 'noche'), 6) + actor('bota', columna(190, 680, 300, false) + zoom(g(190, 664, 0.95, bota(0.35 + 0.55 * brilla)), 0.9 + 0.1 * golpe(t, 0, 0.3), 190, 664)) + actor('pila', tubo)
    + actor('rotulo', t < f - 0.03 ? (t > b - 0.03 ? dato('BOTA DE ORO', 360, 128, 0.93 * golpe(t, b, 0.28), 620) : '') : dato('23 GOLES', 360, 128, golpe(t, f, 0.28), 540)); });
const b08liga = plano((t, v) => { const c = v.s('City'), k = golpe(t, 0, 0.32), luz = lim(golpe(t, c, 0.25));
  return zoom(borroso(campo(640, 'noche'), 2), 1.05) + elipse(360, 470, 460, 460, 'url(#nbCeleste)', `opacity="${(0.25 + 0.6 * luz).toFixed(2)}"`) + columna(360, 800, 330, false) + actor('trofeo_liga', g(360, 784, (1.24 + 0.05 * t) * mz(0.86, 1, k), liga(0.3 + 0.4 * luz, true)))
    + confeti(t - c + 0.3, ['#7CC4EE', '#F7F5EF', '#BFE9FF']) + actor('rotulo', t < c - 0.03 ? dato('CAMPEÓN', 360, 128, k, 500) : dato('CITY', 360, 128, golpe(t, c, 0.28), 330)); });

/* ================================================================== 09 · City · QUIZÁ */
const b09mano = plano((t, v) => { const h = 0.34, va = sv(t, 0, h), cierra = t >= h, tira = sv(t, h + 0.06, h + 0.42), dx = -64 * tira;
  const tela = perchaCerca(cierra ? 5 * tira + 1.5 * Math.sin((t - h) * 12) * Math.exp(-(t - h) * 5) : 1.4 * Math.sin(t * 3), dx * 0.3);
  return borroso(campo(700, 'oro'), 6) + actor('camiseta_celeste', conFilo(tela)) + conFilo(cierra ? manoCerca('agarra', [404 + dx, 520 + 10 * tira], [8, 130], 50, 1.02) : manoCerca('abierta', [mz(230, 440, va), mz(660, 505, va)], [16, 392], 38, 1))
    + actor('rotulo', quiza(360, 104, 0.85 + 0.15 * golpe(t, 0, 0.26))); });
const b09celebra = plano((t, v) => { const cae = v.s('otra') + 0.02, pr = v.s('Premier'), p = lim(t / cae), alto = t < cae ? 90 * 4 * (0.4 + 0.6 * p) * (0.6 - 0.6 * p) : 0, gs = ida(t, cae - 0.01, cae + 0.06, cae + 0.1, cae + 0.4);
  return zoom(campo(620, 'oro'), 1.05 - 0.02 * v.p, 360, 620) + actor('trofeo_liga_hueco', t > pr - 0.14 ? elipse(116, 836, 74, 12, '#3A2508', 'opacity=".5"') + g(116, 834, 0.66 * golpe(t, pr - 0.12, 0.32), ligaHueca(ida(t, pr + 0.1, pr + 0.25, pr + 0.4, pr + 0.6))) : '')
    + actor('cristiano', dePie({ equipo: 'city', cara: 'espaldas', tinta: 14, pose: celebraEspaldas(sv(t, cae - 0.2, cae + 0.06), gs), giroCabeza: 1.2 * Math.sin(t * 2) }, 404, 836, 0.144, alto, 940, 'puFilo')) + actor('rotulo', quiza(360, 104)); });
const b09cara = plano((t, v) => { const b = v.s('Bota'), o = v.s('Oro'), luz = ida(t, o - 0.02, o + 0.12, o + 0.25, o + 0.5);
  return campoBorroso(700, 'oro', 6) + columna(108, 530, 170) + g(108, 514, 0.56, ligaHueca(luz)) + columna(596, 530, 214) + (t > b - 0.2 ? actor('bota_hueca', g(596, 514, 0.6 * golpe(t, b - 0.16, 0.3), botaHueca(luz))) : '')
    + actor('cristiano', conFilo(pon({ equipo: 'city', cara: 'seguro', tinta: 10, pose: { ...POSES.cruzados(respiro(t)) }, giroCabeza: mz(-2, 2.5, sv(t, b - 0.2, b + 0.2)), parpado: parpadea(t, 0.3) }, 352, 390, 0.35 + 0.02 * t))) + actor('rotulo', quiza(360, 104)); });

/* ================================================================== 10 · City · QUIZÁ y PASÓ */
const b10remate = plano((t, v) => { const d = v.s('después'), j = v.s('jugaba'), hit = j - 0.02, k = sv(t, 0, hit - 0.35), carga = sv(t, hit - 0.35, hit - 0.12), pega = lim((t - hit + 0.12) / 0.16), q = lim((t - hit) / 0.34), bx = mz(372, 398, k);
  const pose = carga > 0 ? remate(carga, pega) : trote(t * 2.1);
  return campo(620, 'oro') + columna(612, 610, 160) + actor('copa_hueca', g(612, 594, 0.56, copaHueca(0.35 + 0.3 * Math.sin(t * 4)))) + actor('cristiano', dePie({ equipo: 'city', cara: 'seria', tinta: 14, pose }, mz(262, 290, k), mz(790, 834, k), mz(0.132, 0.149, k), 0, 620, 'puFilo'))
    + pelota(bx + 620 * q, mz(784, 806, k) - 150 * q, mz(0.28, 0.33, k) * (1 + 0.8 * q), t * 420, [1, 0, 0], q <= 0) + actor('rotulo', quiza(360, 104)) + (t > d - 0.02 ? actor('rotulo', placa('2022', 588, 262, 0.56 * golpe(t, d, 0.3), true, -2)) : ''); });
const b10junto = plano((t, v) => { const h = v.s('Haaland'), q = sv(t, 0.02, h + 0.1), e9 = lim(golpe(t, h - 0.28, 0.4)), x9 = mz(860, 524, e9), quieto = e9 >= 1, bx = mz(262, 440, q);
  const pose9 = quieto ? { base: 'abajo', brazos: [{ a: 16, c: -12 }, { a: 20, c: -16 }], piernas: [{ a: 8 }, { a: 7 }] } : { ...pasoEspaldas(t * 1.8), tronco: 0 };
  return zoom(campo(620, 'oro'), 1.04 + 0.03 * v.p) + actor('silueta_9', dePie({ equipo: 'neutra', cara: 'silueta', variante: 'rapado', numero: false, tinta: 15, pose: pose9 }, x9, 830, 0.146, 0, 620, 'puSombra') + txt('9', x9 + 2, 830 - 361, 118, '#FFE9A8', centro))
    + actor('cristiano', dePie({ equipo: 'city', cara: 'espaldas', tinta: 14, giroCabeza: 3 * q, pose: { ...pasoEspaldas(0.55 + 0.5 * q), tronco: 0 } }, 190, 836, 0.15, 0, 620, 'puFilo')) + pelota(bx, 806, 0.32, q * 330, [0, 0, 1]) + actor('rotulo', quiza(360, 104)); });
const b10copa = plano((t, v) => { const c = v.s('Champions'), e = v.s('Esa'), ga = v.s('ganó'), p = lim((t - e + 0.06) / 0.42), q = lim(t / (e + 0.1)), luz = lim(golpe(t, ga, 0.3));
  const oro = zoom(campo(620, 'oro'), 1.12) + basa(360, 730, 300) + (p < 1 ? actor('copa_hueca', g(360, 716, 1.32 + 0.06 * q, copaHueca(0.3 + 0.7 * ida(t, c, c + 0.15, c + 0.3, c + 0.6)))) : '') + pelota(mz(-60, 780, q), 792, 0.56, q * 900, [0, 0, 1]);
  const real = p > 0 ? zoom(campo(620, 'noche', 1 - 0.5 * luz), 1.12) + elipse(360, 500, 520, 520, 'url(#nbCeleste)', `opacity="${(0.85 * luz).toFixed(2)}"`) + basa(360, 730, 300, false) + actor('copa', g(360, 716, 1.38, copa(0.25 + 0.4 * luz))) : '';
  return barrido(oro, real, p) + actor('rotulo', p < 0.45 ? quiza(360, 104) : paso(360, 104, golpe(t, e + 0.1, 0.28))); });
const b10percha = plano((t, v) => { const m = v.s('mil'), k = v.p;
  return zoom(vestuario([0.12, 1, 0.12]) + elipse(360, 470, 330, 380, 'url(#nbCeleste)', `opacity="${(0.3 + 0.25 * sv(t, 0, 0.5)).toFixed(2)}"`) + actor('camiseta_celeste', g(360, 246, 0.37, sinNumero('city', { tinta: 13, mece: 2.6 * Math.sin(t * 2.4) + 3 * Math.exp(-t * 2) }))), 1 + 0.07 * k, 360, 480)
    + actor('rotulo', t < m - 0.02 ? paso(360, 104) : placa('2023', 360, 122, 0.98 * golpe(t, m, 0.3))); });

export const PLANOS_06_10 = {
  beat_06: [{ en: 'inicio', svg: b06cara }, { en: 'tendría', svg: b06copas }, { en: 'y', svg: b06balones }],
  beat_07: [{ en: 'inicio', svg: b07tunel }, { en: 'Él', svg: b07cara }, { en: 'cerca', svg: b07mano }, { en: 'volvió', svg: b07roja }],
  beat_08: [{ en: 'inicio', svg: b08remate }, { en: 'Premier', svg: b08red }, { en: 'La#2', svg: b08bota }, { en: 'el', svg: b08liga }],
  beat_09: [{ en: 'inicio', svg: b09mano }, { en: 'quizá', svg: b09celebra }, { en: 'quizá#2', svg: b09cara }],
  beat_10: [{ en: 'inicio', svg: b10remate }, { en: 'junto', svg: b10junto }, { en: 'peleaba', svg: b10copa }, { en: 'City', svg: b10percha }],
};
