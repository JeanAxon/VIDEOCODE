// Lugares del video en sus dos mundos: 'noche' (PASÓ) y 'oro' (QUIZÁ). Sin escudos ni marcas.
import { K, g, rect, elipse, lin, borroso } from '@libreria/personajes2d/index.js';

const azar = (i) => { const s = Math.sin(i * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
const PAL = {
  noche: { cielo: 'url(#luNoche)', grada: ['#161D4A', '#1D2660', '#253078'], gente: ['#4A5AA8', '#6B7BC6', '#C22B3A', '#F5BE45', '#F7F5EF', '#38458C'], pasto: 'url(#luPasto)', franja: '#7BE09A', valla: '#0E1540', torre: '#39426A' },
  oro: { cielo: 'url(#luOro)', grada: ['#7A3414', '#93431A', '#AD5622'], gente: ['#C9702E', '#E79A45', '#8E3A17', '#FFD36B', '#FFEFC4', '#6E2C12'], pasto: 'url(#luPastoOro)', franja: '#FFE58A', valla: '#54210C', torre: '#6E3416' },
};
const memo = new Map();
const fijo = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
/** Estadio con gradas, público y torres. `h` = línea del césped · `luz` 0..1 focos (solo de noche) · `gente` 0..1 luces en la grada. */
export function estadio(h, mundo = 'noche', luz = 1) {
  const p = PAL[mundo];
  const s = fijo(`${h}${mundo}`, () => {
    let o = rect(-200, -400, 1120, h + 420, p.cielo);
    if (mundo === 'oro') { o += elipse(360, h - 330, 420, 420, 'url(#luSol)'); for (let i = 0; i < 6; i += 1) { const y = h - 690 + i * 62, x = azar(i + 3) * 720; o += `<path d="M ${x - 230} ${y} Q ${x} ${y - 26} ${x + 230} ${y} Q ${x} ${y + 14} ${x - 230} ${y} Z" fill="#FFF0BE" opacity=".38"/>`; } }
    else for (let i = 0; i < 46; i += 1) o += elipse(azar(i) * 760 - 20, h - 420 - azar(i + 60) * 480, 1.6 + azar(i + 9) * 1.8, 1.6 + azar(i + 9) * 1.8, '#DCE4FF', 'opacity=".7"');
    for (let f = 0; f < 3; f += 1) {
      const y = h - 330 + f * 110;
      o += `<path d="M -200 ${y - 90} Q 360 ${y + 60} 920 ${y - 90} V ${h + 10} H -200 Z" fill="${p.grada[f]}" stroke="${K.tinta}" stroke-width="5"/>`;
      for (let k = 0; k < 3; k += 1) for (let i = 0; i < 52; i += 1) { const n = f * 900 + k * 90 + i, x = -150 + i * 20 + (k % 2) * 10, u = (x - 360) / 560, yy = y + 26 - 82 * u * u + k * 26; o += elipse(x, yy, 7.5, 8.5, p.gente[Math.floor(azar(n) * 6)], `opacity="${(0.45 + 0.45 * azar(n + 5)).toFixed(2)}"`); }
    }
    o += '<g class="torres">'; for (const x of [58, 662]) { o += rect(x - 7, h - 580, 14, 260, p.torre, lin) + rect(x - 62, h - 620, 124, 58, p.torre, `rx="8" ${lin}`); for (let i = 0; i < 6; i += 1) o += elipse(x - 42 + (i % 3) * 42, h - 605 + Math.floor(i / 3) * 27, 11, 11, mundo === 'oro' ? '#B8672C' : '#7F8BC0'); } o += '</g>';
    return o + rect(-200, h - 26, 1120, 36, p.valla, `stroke="${K.tinta}" stroke-width="5"`);
  });
  if (mundo === 'oro' || luz <= 0) return s;
  return s + `<g opacity="${luz.toFixed(2)}">${[58, 662].map((x) => [0, 1, 2, 3, 4, 5].map((i) => elipse(x - 42 + (i % 3) * 42, h - 605 + Math.floor(i / 3) * 27, 12, 12, '#FFF6CF')).join('') + elipse(x, h - 590, 260, 260, 'url(#luFoco)')).join('')}</g>`;
}
export const cesped = (h, mundo = 'noche') => fijo(`c${h}${mundo}`, () => { const p = PAL[mundo]; let s = rect(-200, h, 1120, 1600 - h, p.pasto); for (let i = -10; i < 10; i += 2) s += `<path d="M ${360 + i * 70} ${h} L ${360 + (i + 1) * 70} ${h} L ${360 + (i + 1) * 260} 1500 L ${360 + i * 260} 1500 Z" fill="${p.franja}" opacity=".14"/>`; return s; });
export const campo = (h, mundo, luz) => estadio(h, mundo, luz) + cesped(h, mundo);
/** El campo con sus torres de luz marcadas como el actor «estadio»: son lo que se enciende; gradas y césped siguen fuera del cuadro. */
export const campoConFocos = (h, mundo, luz) => campo(h, mundo, luz).replace('<g class="torres">', '<g data-vc-actor="estadio">');
export const campoBorroso = (h, mundo, k = 14, luz = 1) => borroso(campo(h, mundo, luz), k);
/** Césped visto desde arriba, para los balones que ruedan. */
export const cespedArriba = () => fijo('arriba', () => { let s = rect(-200, -200, 1120, 1700, '#1C7A45'); for (let i = 0; i < 9; i += 2) s += rect(-200, -160 + i * 180, 1120, 180, '#239152'); for (let i = 0; i < 260; i += 1) { const x = azar(i) * 760 - 20, y = azar(i + 400) * 1300; s += `<path d="M ${x.toFixed(0)} ${y.toFixed(0)} l 4 -13 l 4 12" stroke="${i % 3 ? '#145C34' : '#3DBB74'}" stroke-width="3" fill="none" opacity=".7"/>`; } return s + '<path d="M -40 170 H 800" stroke="#F7F5EF" stroke-width="16" opacity=".85"/><path d="M 90 170 A 270 270 0 0 1 630 170" fill="none" stroke="#F7F5EF" stroke-width="16" opacity=".85" transform="scale(1 -1) translate(0 -340)"/>'; });

/** Cambio de mundo: barrido de tinta de izquierda a derecha. p 0..1. */
export function barrido(antes, despues, p, id = 'luBarrido') {
  if (p <= 0) return antes; if (p >= 1) return despues;
  const x = -260 + p * 1240, borde = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [x + 120 * Math.sin(i * 1.9 + 0.6) - i * 16 + 60, -60 + i * 175]);
  const d = `M ${borde.map(([a, b], i) => (i ? `S ${(a + 70 * (i % 2 ? 1 : -1)).toFixed(0)} ${(b - 60).toFixed(0)} ${a.toFixed(0)} ${b}` : `${a.toFixed(0)} ${b}`)).join(' ')}`;
  return `${antes}<clipPath id="${id}"><path d="${d} L -400 1400 L -400 -100 Z"/></clipPath><g clip-path="url(#${id})">${despues}</g><path d="${d}" fill="none" stroke="${K.tinta}" stroke-width="54" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${K.tinta}" stroke-width="20" stroke-dasharray="4 58" stroke-linecap="round" transform="translate(56 20)"/>`;
}

/** Túnel hacia el campo. `luz` 0..1 enciende la salida y las lámparas del techo. */
export function tunel(luz = 1) {
  const sal = { x: 250, y: 300, w: 220, h: 270 };
  const fondo = fijo('tunel', () => rect(-200, -200, 1120, 1700, '#141A3E')
    + `<path d="M -200 -200 H 920 L 470 300 H 250 Z" fill="#1A2150"/><path d="M -200 -200 L 250 300 V 570 L -200 1500 Z" fill="#27306B"/><path d="M 920 -200 L 470 300 V 570 L 920 1500 Z" fill="#1F285C"/><path d="M -200 1500 L 250 570 H 470 L 920 1500 Z" fill="#2E376F"/>`
    + [0.18, 0.4, 0.7].map((k) => { const a = (u, v) => `${(360 + (u - 360) * k * 2.3).toFixed(0)} ${(435 + (v - 435) * k * 2.3).toFixed(0)}`; return `<path d="M ${a(250, 300)} V ${(435 + 135 * k * 2.3).toFixed(0)} M ${a(470, 300)} V ${(435 + 135 * k * 2.3).toFixed(0)} M ${a(250, 300)} L ${a(470, 300)}" stroke="#0B0F2A" stroke-width="${(5 + 10 * k).toFixed(0)}" fill="none"/>`; }).join('')
    + '<path d="M -200 610 L 250 455 M 920 610 L 470 455" stroke="#4C5AA6" stroke-width="10"/>');
  const lamp = [0.62, 1.05, 1.75].map((k) => `<path d="M ${360 - 46 * k} ${435 - 135 * k} H ${360 + 46 * k} L ${360 + 60 * k} ${435 - 158 * k} H ${360 - 60 * k} Z" fill="#FFF6CF" opacity="${(0.15 + 0.8 * luz).toFixed(2)}" stroke="${K.tinta}" stroke-width="4"/>`);
  return fondo + lamp.slice(1).join('') + `<clipPath id="luSal"><rect x="${sal.x}" y="${sal.y}" width="${sal.w}" height="${sal.h}"/></clipPath><g clip-path="url(#luSal)">${g(360 - 360 * 0.42, 555 - 640 * 0.42, 0.42, campo(640, 'noche', luz))}</g>`
    + rect(sal.x, sal.y, sal.w, sal.h, '#05070F', `opacity="${(0.75 * (1 - luz)).toFixed(2)}"`) + rect(sal.x, sal.y, sal.w, sal.h, 'none', `stroke="${K.tinta}" stroke-width="9"`)
    + `<path d="M 256 572 H 464 L 610 1400 H 110 Z" fill="url(#luPiso)" opacity="${luz.toFixed(2)}"/>` + elipse(360, 435, 330, 330, 'url(#luFoco)', `opacity="${(0.34 * luz).toFixed(2)}"`);
}

/** Vestuario: pared de puestos de madera con balda, lámpara y barra. `luces` = lista 0..1 por puesto; `dentro(i, xCentro)` dibuja lo que cuelga de la barra (y = 250). */
export function vestuario(luces = [1, 1, 1], dentro = () => '', { ancho = 300, x0 = -90 } = {}) {
  return rect(-200, -200, 1120, 1700, '#1B2247') + rect(-200, 900, 1120, 700, '#2B3360') + luces.map((l, i) => {
    const x = x0 + i * ancho, c = x + ancho / 2;
    return rect(x, 60, ancho, 860, '#6B4423', lin) + rect(x + 22, 176, ancho - 44, 640, '#3E2613', lin) + rect(x + 8, 128, ancho - 16, 34, '#8A5A30', lin) + rect(x + 22, 238, ancho - 44, 16, '#B9BFD6', lin) + rect(x - 6, 806, ancho + 12, 52, '#8A5A30', lin) + rect(x + 14, 858, ancho - 28, 60, '#4F3018', lin)
      + rect(c - 34, 88, 68, 26, l > 0.4 ? '#FFF6CF' : '#4A4550', `rx="10" ${lin}`) + `<path d="M ${c - 34} 114 H ${c + 34} L ${x + ancho - 24} 806 H ${x + 24} Z" fill="url(#luHaz)" opacity="${l.toFixed(2)}"/>` + dentro(i, c) + (l < 1 ? rect(x, 60, ancho, 860, '#070A1C', `opacity="${(0.55 * (1 - l)).toFixed(2)}"`) : '');
  }).join('');
}

/** Boca del túnel: marco grueso con el estadio detrás. `cielo` = svg del fondo. */
export const boca = (cielo, claro = false) => `${cielo}<path fill-rule="evenodd" d="M -200 -200 H 920 V 1500 H -200 Z M 60 1500 V 330 Q 60 70 300 70 H 420 Q 660 70 660 330 V 1500 Z" fill="${claro ? '#4A2210' : '#0F1433'}"/><path d="M 60 1500 V 330 Q 60 70 300 70 H 420 Q 660 70 660 330 V 1500" fill="none" stroke="${K.tinta}" stroke-width="26"/><path d="M 60 1500 V 330 Q 60 70 300 70 H 420 Q 660 70 660 330 V 1500" fill="none" stroke="${claro ? '#FFC45C' : '#5B678F'}" stroke-width="12"/>`;

/** Escalón del podio visto desde abajo: solo la cara frontal, que tapa las piernas de quien está encima. */
export const escalon = (cx, y, ancho, n, luz = 0, alto = 640) => `<path d="M ${cx - ancho / 2 + 14} ${y} H ${cx + ancho / 2 - 14} L ${cx + ancho / 2 + 22} ${y + alto} H ${cx - ancho / 2 - 22} Z" fill="${luz > 0.05 ? '#33449C' : '#222B60'}" ${lin} style="stroke-width:8"/>` + (luz ? `<path d="M ${cx - ancho / 2 + 14} ${y} H ${cx + ancho / 2 - 14} L ${cx + ancho / 2 + 22} ${y + alto} H ${cx - ancho / 2 - 22} Z" fill="#6F86FF" opacity="${(0.35 * luz).toFixed(2)}"/>` : '')
  + rect(cx - ancho / 2 - 2, y - 6, ancho + 4, 26, luz > 0.4 ? '#FFE08A' : '#8290C8', `rx="6" ${lin} style="stroke-width:7"`) + (luz ? elipse(cx, y + 90, 230, 150, 'url(#coBrillo)', `opacity="${(0.75 * luz).toFixed(2)}"`) : '')
  + `<text x="${cx}" y="${y + 112}" font-size="118" text-anchor="middle" font-family="'Bricolage Grotesque','Montserrat',sans-serif" font-weight="800" fill="${luz > 0.4 ? '#FFF6CF' : '#7F8DCB'}" stroke="${K.tinta}" stroke-width="10" paint-order="stroke">${n}</text>`;

/** Cajón de podio macizo, visto un poco desde arriba. Las suelas van en `y`, en mitad de la tapa; llega hasta el césped en `piso`. */
export const cajon = (cx, y, ancho, n, luz = 0, piso = 1010) => { const a = cx - ancho / 2, b = cx + ancho / 2, on = luz > 0.4, L = `stroke="${K.tinta}" stroke-width="6" stroke-linejoin="round"`;
  return `<path d="M ${a} ${y + 16} L ${a + 20} ${y - 22} H ${b - 20} L ${b} ${y + 16} Z" fill="${on ? '#FFE9AE' : '#A9B6E4'}" ${L}/>` + rect(a, y + 16, ancho, piso - y - 16, on ? '#3A4CB0' : '#2A3570', L) + rect(a + 3, y + 19, ancho - 6, 12, on ? '#FFD36B' : '#6F7EC2')
    + (luz ? elipse(cx, y + 88, ancho * 0.5, 90, 'url(#coBrillo)', `opacity="${(0.75 * luz).toFixed(2)}"`) : '')
    + `<text x="${cx}" y="${y + 95}" font-size="86" text-anchor="middle" font-family="'Bricolage Grotesque','Montserrat',sans-serif" font-weight="800" fill="${on ? '#FFF6CF' : '#93A1DB'}" stroke="${K.tinta}" stroke-width="9" paint-order="stroke">${n}</text>`; };

export const DEFS_LUGARES = `<linearGradient id="luNoche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070A20"/><stop offset="1" stop-color="#2A3A8C"/></linearGradient><linearGradient id="luOro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C2571B"/><stop offset=".45" stop-color="#F0952E"/><stop offset="1" stop-color="#FFDE7E"/></linearGradient>
<linearGradient id="luPasto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2FA35C"/><stop offset="1" stop-color="#12502F"/></linearGradient><linearGradient id="luPastoOro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9A53C"/><stop offset="1" stop-color="#55501B"/></linearGradient>
<radialGradient id="luFoco"><stop offset="0" stop-color="#FFFBE6" stop-opacity=".95"/><stop offset=".25" stop-color="#FFF1B8" stop-opacity=".42"/><stop offset="1" stop-color="#FFF1B8" stop-opacity="0"/></radialGradient><radialGradient id="luSol"><stop offset="0" stop-color="#FFFBE0"/><stop offset=".3" stop-color="#FFE99A" stop-opacity=".75"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
<linearGradient id="luPiso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8" stop-opacity=".6"/><stop offset="1" stop-color="#FFF1B8" stop-opacity="0"/></linearGradient><linearGradient id="luHaz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8" stop-opacity=".62"/><stop offset="1" stop-color="#FFF1B8" stop-opacity=".06"/></linearGradient>`;
