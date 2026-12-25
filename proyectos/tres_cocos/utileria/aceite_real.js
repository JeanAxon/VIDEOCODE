// Pieza estrella del beat 09: superficie de crema a ras, burbujas que revientan y el claro de aceite que se abre.
import { az, f, lim, suave, en, cerrada, mancha } from './piezas.js';

export const DEFS_ACEITE = `<defs>
<linearGradient id="tcCremaPlano" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C9AD74"/><stop offset=".12" stop-color="#EAD6A6"/><stop offset=".4" stop-color="#FFF6DF"/><stop offset=".75" stop-color="#F8E7BF"/><stop offset="1" stop-color="#D9BC80"/></linearGradient>
<radialGradient id="tcMonton" cx="34%" cy="24%" r="74%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".45" stop-color="#FFF8E4" stop-opacity=".45"/><stop offset=".8" stop-color="#CBA762" stop-opacity=".42"/><stop offset="1" stop-color="#CBA762" stop-opacity="0"/></radialGradient>
<radialGradient id="tcBurbuja" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#FFFDF2" stop-opacity=".82"/><stop offset=".5" stop-color="#FBE9BA" stop-opacity=".86"/><stop offset=".82" stop-color="#E3BE72" stop-opacity=".95"/><stop offset="1" stop-color="#B78638"/></radialGradient>
<radialGradient id="tcOro" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(340 560) scale(330 215)"><stop offset="0" stop-color="#FFF0AE"/><stop offset=".42" stop-color="#FFD75F"/><stop offset=".78" stop-color="#F3AC27"/><stop offset="1" stop-color="#BE740F"/></radialGradient>
<radialGradient id="tcGotaOro" cx="60%" cy="72%" r="72%"><stop offset="0" stop-color="#FFEE9E"/><stop offset=".5" stop-color="#F6B02A"/><stop offset="1" stop-color="#A25A06"/></radialGradient>
<radialGradient id="tcCremaArriba" cx="42%" cy="36%" r="72%"><stop offset="0" stop-color="#FFFDF3"/><stop offset=".65" stop-color="#FBEECB"/><stop offset="1" stop-color="#DDC48C"/></radialGradient>
<radialGradient id="tcFuego"><stop offset="0" stop-color="#5FC4FF" stop-opacity=".75"/><stop offset="1" stop-color="#2A7BE0" stop-opacity="0"/></radialGradient>
<linearGradient id="tcEsmalte" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#17392F"/><stop offset="1" stop-color="#25594A"/></linearGradient>
</defs>`;

/** Punto de la superficie: u -1..1 de lado, d 0 (lejos) a 1 (cerca). Devuelve [x, y, escala]. */
export const enCrema = (u, d) => [360 + u * (400 + 330 * d), 318 + 830 * Math.pow(d, 1.35), 0.42 + 0.95 * d];

/** Interior de la olla a ras: pared, línea de crema y superficie con bultos. `corre` = lo que ha girado la crema al revolver. */
export function cremaRasante(corre, dorado) {
  let s = '<path d="M-400 92Q360 -20 1120 92L1120 400L-400 400Z" fill="url(#tcOlla)"/><path d="M-400 92Q360 -20 1120 92L1120 400L-400 400Z" fill="#2A1604" opacity=".32"/><path d="M-400 92Q360 -20 1120 92" stroke="#EAF4F2" stroke-width="14" fill="none"/><path d="M-400 112Q360 0 1120 112" stroke="#1E282B" stroke-width="6" fill="none" opacity=".6"/><path d="M-400 176Q360 74 1120 176M-400 236Q360 142 1120 236" stroke="#C6D4D4" stroke-width="3" fill="none" opacity=".25"/>';
  s += '<path d="M-400 300Q360 214 1120 300L1120 420L-400 420Z" fill="#F3DFAF" opacity=".55"/><path d="M-400 344Q360 266 1120 344L1120 1500L-400 1500Z" fill="url(#tcCremaPlano)"/><path d="M-400 344Q360 266 1120 344" stroke="#FFFBEB" stroke-width="7" fill="none"/>';
  for (let i = 0; i < 46; i += 1) {
    const d = Math.pow((i + 0.5) / 46, 0.9), u = ((az(i * 7 + 3) * 2.6 + corre * (0.6 + 0.4 * d)) % 2.6) - 1.3, [x, y, e] = enCrema(u, d), rx = (90 + az(i * 3) * 110) * e, ry = rx * (0.22 + 0.1 * az(i));
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#tcMonton)" opacity=".5"/>`;
  }
  return `${s}<rect x="-400" y="280" width="1520" height="1200" fill="#F2B73C" opacity="${(0.13 * dorado).toFixed(3)}"/>`;
}

/** Burbuja gorda. `p` 0..1 se infla; `q` 0..1 revienta (cráter, película rota y gotas). */
export function burbuja(r, p, q, semilla) {
  if (p <= 0.02) return '';
  if (q <= 0) {
    const w = r * (0.55 + 0.45 * p), h = r * 0.98 * Math.pow(p, 0.8), b = w * 0.27;
    return `<ellipse cy="${f(b * 0.4)}" rx="${f(w * 1.2)}" ry="${f(b * 1.45)}" fill="#C39A4C" opacity=".5"/><ellipse cy="${f(b * 0.1)}" rx="${f(w * 1.13)}" ry="${f(b * 1.25)}" fill="#FFF8E2"/><path d="M${f(-w)} 0C${f(-w)} ${f(-h * 1.32)} ${f(w)} ${f(-h * 1.32)} ${f(w)} 0A${f(w)} ${f(b)} 0 0 1 ${f(-w)} 0Z" fill="url(#tcBurbuja)" stroke="#A87A30" stroke-width="2.5"/><path d="M${f(-w * 0.72)} ${f(-h * 0.36)}Q${f(-w * 0.58)} ${f(-h * 0.8)} ${f(-w * 0.16)} ${f(-h * 0.88)}L${f(-w * 0.2)} ${f(-h * 0.68)}Q${f(-w * 0.44)} ${f(-h * 0.6)} ${f(-w * 0.54)} ${f(-h * 0.3)}Z" fill="#FFFFFF"/><circle cx="${f(-w * 0.02)}" cy="${f(-h * 0.8)}" r="${f(w * 0.05)}" fill="#FFFFFF"/><path d="M${f(w * 0.3)} ${f(-h * 0.1)}Q${f(w * 0.7)} ${f(-h * 0.2)} ${f(w * 0.78)} ${f(-h * 0.5)}" stroke="#FFF3C8" stroke-width="${f(w * 0.07)}" fill="none" stroke-linecap="round"/>`;
  }
  const o = 1 - q, k = 1 + 0.35 * q; let s = `<g opacity="${lim(o * 1.6).toFixed(2)}"><ellipse rx="${f(r * 1.12 * k)}" ry="${f(r * 0.33 * k)}" fill="#FFF9E6" stroke="#CDA85E" stroke-width="3"/><ellipse cy="4" rx="${f(r * 0.8)}" ry="${f(r * 0.22)}" fill="#D3A552"/><ellipse cy="${f(r * 0.07)}" rx="${f(r * 0.6)}" ry="${f(r * 0.13)}" fill="#F0C76B"/></g>`;
  for (let i = 0; i < 9; i += 1) { const a = -Math.PI * (0.06 + 0.88 * ((i + az(i + semilla)) / 9)), x0 = Math.cos(a) * r * 0.95, y0 = Math.sin(a) * r * 0.8, x = x0 + Math.cos(a) * r * 0.75 * q, y = y0 + Math.sin(a) * r * 0.8 * q + r * 1.25 * q * q, g = r * (0.05 + 0.06 * az(i * 3 + semilla)); if (q < 0.45) s += `<path d="M${f(x0 * 1.02)} ${f(y0 * 1.05 + r * q)}q${f(-y0 * 0.16)} ${f(x0 * 0.1)} ${f(-y0 * 0.3)} ${f(x0 * 0.3)}" stroke="#FFF4D0" stroke-width="${f(6 * (1 - q * 2))}" fill="none" stroke-linecap="round"/>`; s += `<g opacity="${lim(o * 2.4).toFixed(2)}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(g)}" fill="#FFF3CE" stroke="#BE9245" stroke-width="2"/><circle cx="${f(x - g * 0.3)}" cy="${f(y - g * 0.35)}" r="${f(g * 0.3)}" fill="#FFFFFF"/></g>`; }
  return s;
}

const gotaOro = (x, y, r) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="${f(r * 0.12)}" cy="${f(r * 0.3)}" rx="${f(r * 1.12)}" ry="${f(r * 0.6)}" fill="#A87A30" opacity=".5"/><ellipse rx="${f(r)}" ry="${f(r * 0.58)}" fill="url(#tcGotaOro)" stroke="#9A5806" stroke-width="1.5"/><path d="M${f(-r * 0.62)} ${f(-r * 0.12)}Q${f(-r * 0.4)} ${f(-r * 0.42)} ${f(r * 0.05)} ${f(-r * 0.42)}" stroke="#FFFFFF" stroke-width="${f(Math.max(1.6, r * 0.16))}" fill="none" stroke-linecap="round"/></g>`;

/** El claro. Centro en (360, 590). `a` 0..1 abertura · `t` mueve el borde · `brillo` 0..1 barrido de luz al decir «aceite». */
export function claroAceite(a, t, brillo = 0) {
  if (a <= 0.01) return '';
  const X = 360, Y = 590, RX = 292, RY = 186, n = 56;
  const lob = (th) => 1 + 0.11 * Math.sin(3 * th + 0.9 + t * 0.9) + 0.075 * Math.sin(5 * th - 1.7 - t * 1.3) + 0.045 * Math.sin(9 * th + 2 + t * 1.7) + (1 - a) * 0.09 * Math.sin(4 * th + 1.2);
  const P = (k, dy = 0) => Array.from({ length: n }, (_, i) => { const th = (i / n) * 6.2832, r = lob(th) * a * k; return [X + Math.cos(th) * RX * r, Y + Math.sin(th) * RY * r + dy]; });
  const borde = P(1), forma = cerrada(borde), arco = (i0, i1, k, dy) => { const Q = P(k, dy); let d = ''; for (let i = i0; i <= i1; i += 1) { const q = Q[(i + n) % n]; d += `${d ? 'L' : 'M'}${f(q[0])} ${f(q[1])}`; } return d; };
  // La crema empujada se amontona en pliegues alrededor.
  let s = [[1.3, 60, '#FFFBEE', 0.35], [1.2, 46, '#D9B76E', 0.22], [1.17, 34, '#D9B76E', 0.25], [1.1, 40, '#FFFCF0', 0.55], [1.08, 26, '#FFFEF8', 0.95]].map(([k, w, c, o]) => `<path d="${cerrada(P(k, c === '#D9B76E' ? 12 : 0))}" fill="none" stroke="${c}" stroke-width="${f(w * a)}" stroke-linejoin="round" opacity="${o}"/>`).join('');
  s += `<path d="${forma}" fill="#B98338"/><clipPath id="tcCla"><path d="${forma}"/></clipPath><clipPath id="tcAce"><path d="${cerrada(P(1, 17 * a))}"/></clipPath><g clip-path="url(#tcCla)"><path d="${cerrada(P(1, 7 * a))}" fill="#E6C98C"/><g clip-path="url(#tcAce)"><rect x="-100" y="300" width="920" height="600" fill="url(#tcOro)"/>`;
  // Fondo de la olla que se ve a través: anillos de acero, granitos con su sombra y luz que baila.
  s += [0.3, 0.52, 0.74, 0.96].map((k, i) => `<ellipse cx="${f(X + Math.sin(t * 2 + i) * 3)}" cy="${Y + 22}" rx="${f(330 * k)}" ry="${f(196 * k)}" fill="none" stroke="${i % 2 ? '#FFF3B0' : '#9C5A0A'}" stroke-width="${i % 2 ? 4 : 5}" opacity=".3"/>`).join('');
  for (let i = 0; i < 9; i += 1) { const y = Y - 128 + i * 34, x0 = X - 250 + az(i) * 90, w = 120 + az(i + 4) * 190, o = Math.sin(t * 3.2 + i * 1.7) * 10; s += `<path d="M${f(x0)} ${f(y)}q${f(w * 0.25)} ${f(-16 + o)} ${f(w * 0.5)} 0t${f(w * 0.5)} ${f(o * 0.4)}t${f(w * 0.4)} ${f(-o * 0.5)}" stroke="#FFFBD2" stroke-width="${f(3 + az(i + 8) * 4)}" fill="none" stroke-linecap="round" opacity="${(0.3 + 0.25 * Math.sin(t * 4 + i * 2)).toFixed(2)}"/>`; }
  for (let i = 0; i < 40 + 90 * a; i += 1) { const gr = i % 9, th = (i < 104 ? az(gr * 3 + 2) + (az(i * 3 + 2) - 0.5) * 0.12 : az(i * 3 + 2)) * 6.2832, k = i < 104 ? 0.99 - 0.3 * Math.pow(az(i * 5 + 1), 1.6) : 0.15 + 0.6 * az(i * 5 + 1), r = lob(th) * a * k, x = X + Math.cos(th) * RX * r, y = Y + Math.sin(th) * RY * r + 12, g = (2 + Math.pow(az(i * 7), 2) * 5) * (0.5 + 0.5 * a); s += `<ellipse cx="${f(x + 5)}" cy="${f(y + 8)}" rx="${f(g * 1.25)}" ry="${f(g * 0.6)}" fill="#7A4204" opacity=".42"/><path d="${mancha(g * (1 + az(i * 2) * 0.7), g * 0.72, 0.42, i, 7, x, y)}" fill="${['#8A4A14', '#B06A22', '#6E370B', '#CB8A38'][i % 4]}" stroke="#4F2706" stroke-width="1.2"/><path d="M${f(x - g * 0.6)} ${f(y - g * 0.25)}q${f(g * 0.4)} ${f(-g * 0.45)} ${f(g * 0.9)} ${f(-g * 0.2)}" stroke="#FFD98A" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; }
  // Superficie: reflejo de la pared arriba, ventana de luz y brillos finos.
  s += `<path d="${arco(29, 55, 0.9, 20)}" stroke="#8A4C06" stroke-width="${f(30 * a)}" fill="none" opacity=".34" stroke-linecap="round"/>`;
  s += en(`<ellipse cx="-40" cy="-30" rx="150" ry="70" fill="url(#tcLuzClara)"/><path d="M-168 4C-160 -52 -92 -92 -14 -98C-2 -99 0 -86 -12 -83C-78 -72 -128 -42 -146 6C-150 16 -169 16 -168 4Z" fill="#FFFFFF" opacity=".95"/><path d="M20 -98Q46 -98 68 -92" stroke="#FFFFFF" stroke-width="13" fill="none" stroke-linecap="round" opacity=".95"/><circle cx="-162" cy="34" r="7" fill="#FFFFFF" opacity=".9"/><path d="M-96 -20Q-70 -46 -30 -56" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/><path d="M40 84Q128 74 160 22" stroke="#FFF8CC" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/>`, X - 24 + Math.sin(t * 2.4) * 5, Y + 6, a);
  if (brillo > 0 && brillo < 1) s += `<ellipse cx="${f(60 + 600 * brillo)}" cy="560" rx="130" ry="230" fill="url(#tcLuzClara)" opacity="${Math.sin(brillo * Math.PI).toFixed(2)}"/>`;
  s += '</g>';
  // Menisco: línea viva donde el aceite toca la crema.
  s += `<path d="${cerrada(P(0.985, 15 * a))}" fill="none" stroke="#FFF0A6" stroke-width="4.5" opacity=".95"/></g><path d="${forma}" fill="none" stroke="#FFFDF2" stroke-width="${f(5 + 6 * a)}" stroke-linejoin="round"/><path d="${arco(3, 25, 1.035, 3)}" fill="none" stroke="#D2AC62" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>`;
  // Islas de crema que se desprenden, con sombra en el fondo.
  for (const [th, k, r, z] of [[0.5, 0.68, 25, 3], [2.35, 0.72, 19, 5], [3.7, 0.7, 15, 8], [5.5, 0.62, 21, 9], [1.35, 0.5, 11, 12]]) { const d = a * (k + 0.03 * Math.sin(t * 2 + z)), x = X + Math.cos(th) * RX * d, y = Y + Math.sin(th) * RY * d + 8, e = r * lim(a * 1.6 - 0.35); if (e > 1) s += `<path d="${mancha(e * 1.2, e * 0.6, 0.14, z, 12, x + 12, y + 20)}" fill="#7A4204" opacity=".35"/><path d="${mancha(e * 1.2, e * 0.68, 0.14, z, 12, x, y + 4)}" fill="#C99F54"/><path d="${mancha(e * 1.2, e * 0.66, 0.14, z, 12, x, y)}" fill="#FFF9E6" stroke="#FFF0A6" stroke-width="2.5"/>`; }
  // Perlas de aceite que brotan sobre la crema.
  for (let i = 0; i < 26; i += 1) { const th = az(i * 9 + 4) * 6.2832, nace = lim((a - 0.25 - az(i * 5) * 0.5) * 4); if (nace <= 0) continue; const k = 1.22 + az(i * 7 + 1) * 0.62, r = lob(th) * k * (0.55 + 0.45 * a); s += gotaOro(X + Math.cos(th) * RX * r, Y + Math.sin(th) * RY * r * 1.05, (6 + az(i * 11) * 13) * nace); }
  return s;
}
/** Tres o cuatro perlas doradas antes de que se abra: la señal de que viene el aceite. */
export const perlas = (p, lista) => lista.map(([x, y, r], i) => { const q = lim(p * 1.6 - i * 0.12); return q > 0 ? gotaOro(x, y, r * q) : ''; }).join('');
