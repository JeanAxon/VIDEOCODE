// Objetos propios del video, centrados en (x, y): nota, sobre, monitor, calendario, botella, planta, ventanal, vejiga y compuerta.
import { txt, txtDecorado, sv } from '@libreria/personajes2d/index.js';
import { estrella } from './mobiliario.js';

const B = 'stroke="#0B1020" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const en = (x, y, e, giro, c) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${e})">${c}</g>`;
const MEDIO = 'text-anchor="middle"';

// Nota amarilla: lo que el cuerpo pide y la palabra DESPUÉS. a y b = cuánto se ha escrito de cada línea (0..1).
export function nota(pide, { x = 360, y = 480, e = 1, giro = -4, a = 1, b = 1 } = {}) {
  const corta = (s, p) => s.slice(0, Math.round(s.length * p));
  const letra = (s, fy, fs) => (s ? txt(s, -128, fy, fs, '#2B2140', 'font-style="italic" transform="skewX(-6)"') : '');
  return en(x, y, e, giro, `<path d="M-142 -128H150V126H-150z" fill="#05060D" opacity=".35"/><path d="M-150 -140H150V96Q146 112 120 126L-150 130z" fill="#FFD84D" ${B}/><path d="M150 96Q120 92 120 126z" fill="#D9A92B" ${B}/><rect x="-150" y="-140" width="300" height="34" fill="#F2C233"/>${letra(corta(`${pide}:`, a), -16, 66)}${letra(corta('DESPUÉS', b), 66, 62)}`);
}

export function sobre(x, y, e = 1, { abre = 0, sello = '1', giro = 0 } = {}) {
  const pico = -10 + 70 * (1 - abre) - 110 * abre;
  return en(x, y, e, giro, `${abre > 0.5 ? `<path d="M-120 -70L0 ${pico - 60}L120 -70z" fill="#C9D3E6" ${B}/>` : ''}<rect x="-120" y="-70" width="240" height="150" rx="8" fill="#F4F0E4" ${B}/><path d="M-116 76L-14 2M116 76L14 2" stroke="#8792B8" stroke-width="5"/>${abre <= 0.5 ? `<path d="M-120 -68L0 ${pico - 38}L120 -68z" fill="#DDE3EE" ${B}/>` : ''}${sello ? `<circle cx="112" cy="-68" r="34" fill="#E5382C" ${B}/>${txt(sello, 112, -54, 42, '#fff', MEDIO)}` : ''}`);
}

export const monitor = (x, y, w, h, dentro = '') => `<path d="M${x - w * 0.1} ${y + h / 2}h${w * 0.2}l${w * 0.05} ${h * 0.24}h${-w * 0.3}z" fill="#2B3346" ${B}/><ellipse cx="${x}" cy="${y}" rx="${w * 0.8}" ry="${h * 0.9}" fill="#9CC8FF" opacity=".1"/><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="14" fill="#1A2032" ${B}/><rect x="${x - w / 2 + 14}" y="${y - h / 2 + 14}" width="${w - 28}" height="${h - 28}" rx="6" fill="#CFE2FA"/>${dentro}`;

// Mes entero en la pared; llenas = cuántos días tienen ya su estrella (admite decimales).
export function mes(x, y, llenas) {
  let c = `<rect x="-232" y="-258" width="480" height="560" rx="14" fill="#05060D" opacity=".35"/><rect x="-240" y="-270" width="480" height="560" rx="14" fill="#F4F0E4" ${B}/><path d="M-240 -180V-256Q-240 -270 -226 -270H226Q240 -270 240 -256V-180z" fill="#D8432F" ${B}/>${txt('TODOS LOS DÍAS', 0, -210, 46, '#fff', MEDIO)}`;
  for (let i = 0; i < 30; i++) {
    const cx = -186 + (i % 6) * 74.5, cy = -132 + Math.floor(i / 6) * 86, q = Math.min(1, Math.max(0, llenas - i));
    c += `<rect x="${cx - 32}" y="${cy - 36}" width="64" height="72" rx="6" fill="${i % 2 ? '#E9E3D2' : '#EFEADB'}" stroke="#B9B29C" stroke-width="2"/>${q > 0 ? estrella(cx, cy, 29 * (1.7 - 0.7 * q), (i * 37) % 24 - 12) : txtDecorado(i + 1, cx, cy + 11, 30, '#7D7766', MEDIO)}`;
  }
  return en(x, y, 1, 0, c);
}

export const botella = (x, y, e = 1) => en(x, y, e, 0, `<ellipse cy="4" rx="80" ry="12" fill="#05060D" opacity=".45"/><path d="M-62 0Q-72 0 -72 -14V-250Q-72 -300 -30 -318V-350H30V-318Q72 -300 72 -250V-14Q72 0 62 0z" fill="#BFE6FA" ${B}/><path d="M-62 -10V-250Q-60 -288 -26 -304H26Q60 -288 62 -250V-10z" fill="#4DB4EE"/><ellipse cy="-304" rx="27" ry="6" fill="#A8E0FC"/><path d="M-48 -240V-60" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/><rect x="-36" y="-388" width="72" height="42" rx="8" fill="#27406B" ${B}/>`);

// Planta de oficina: seca 0 = erguida, 1 = vencida; cae 0..1 = la hoja que se suelta.
export function planta(x, y, e, seca, cae = 0) {
  const verde = seca > 0.5 ? '#A79A45' : '#4FA35A', punta = [seca * 120, -330 + seca * 150];
  const hoja = (hx, hy, r, k = 1) => en(hx, hy, k, r, `<path d="M0 0Q34 -40 92 -18Q50 26 0 0z" fill="${verde}" ${B}/><path d="M6 -2Q40 -14 78 -14" stroke="#2E5E37" stroke-width="3" fill="none"/>`);
  const p = (k) => [2 * k * (1 - k) * (8 + seca * 6) + k * k * punta[0], -120 + 2 * k * (1 - k) * -190 + k * k * (punta[1] + 120)];
  const lado = [[0.35, -160, 0.9], [0.45, -20, 0.95], [0.65, -150, 0.95], [0.75, -30, 1], [1, -80, 1]];
  return en(x, y, e, 0, `<ellipse cy="4" rx="84" ry="13" fill="#05060D" opacity=".45"/><path d="M0 -110Q${8 + seca * 6} -310 ${punta[0]} ${punta[1]}" stroke="#3B6B3C" stroke-width="13" fill="none" stroke-linecap="round"/>${lado.map(([k, r, z]) => hoja(...p(k), r + seca * (r < -90 ? -75 : 85), z)).join('')}<path d="M-72 -124H72L56 0H-56z" fill="#C8653A" ${B}/><rect x="-82" y="-140" width="164" height="34" rx="8" fill="#DB7A4C" ${B}/>${cae > 0 ? hoja(-70 - Math.sin(cae * 7) * 34, -250 + cae * 250, cae * 200) : ''}`);
}

// Pared del cuerpo, compuerta de salida y escritorios: la vejiga es otra oficina.
export const vejigaFondo = (t) => `<rect x="-60" y="-60" width="840" height="1400" fill="url(#emCarne)"/>${[[90, 240], [610, 180], [340, 130], [180, 480]].map(([x, y], i) => `<path d="M${x - 90} ${y}q50 ${-34 + Math.sin(t * 1.4 + i) * 6} 96 4t90 -8" stroke="#D9667A" stroke-width="9" fill="none" opacity=".4" stroke-linecap="round"/>`).join('')}<path d="M-60 60Q160 ${128 + Math.sin(t * 1.2) * 6} 360 74T780 90V-60H-60z" fill="#4A1226" stroke="#D9667A" stroke-width="9"/>`;
export const mesita = (x, y, e = 1) => en(x, y, e, 0, `<path d="M-66 0V84M66 0V84" stroke="#3A2216" stroke-width="13" stroke-linecap="round"/><rect x="-86" y="-14" width="172" height="22" rx="7" fill="#8A5A3A" ${B}/><rect x="14" y="-34" width="56" height="20" rx="3" fill="#F3F0E6" stroke="#0B1020" stroke-width="3"/>`);

// Compuerta: abre 0 = cerrada, 1 = abierta. Mide 220 de radio y se apoya en su centro.
export function compuerta(x, y, e, abre) {
  const hojas = Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45 + abre * 40}) translate(0 ${-abre * 150})"><path d="M0 0L-78 -178Q0 -206 78 -178z" fill="${i % 2 ? '#C65267' : '#B2435A'}" stroke="#4A1226" stroke-width="6"/></g>`).join('');
  return en(x, y, e, 0, `<circle r="214" fill="#1B0610"/>${abre > 0.05 ? `<circle r="${190 * abre}" fill="#FFE9A8" opacity=".55"/>` : ''}<clipPath id="emGate"><circle r="196"/></clipPath><g clip-path="url(#emGate)">${hojas}</g><circle r="206" fill="none" stroke="#0B1020" stroke-width="44"/><circle r="206" fill="none" stroke="#E27A88" stroke-width="32"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${Math.sin(i * 0.628) * 206}" cy="${-Math.cos(i * 0.628) * 206}" r="7" fill="#7A2438"/>`).join('')}`);
}
export const aparece = (t, a, d = 0.18) => sv(t, a, a + d);
