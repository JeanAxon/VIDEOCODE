// Dibujo de la prueba «cajero actuado»: personajes que actúan, cajero y calle, como SVG puro.
// Todo es función de sus parámetros (sin estado ni azar), así que admite saltar a cualquier fotograma.
export const K = Object.freeze({ tinta: '#0B0D18', noche: '#0E1226', muro: '#1B2140', muroLuz: '#2A3260', azul: '#3446E8', azulOsc: '#1E2A9C', cian: '#8FD3FF', piel: '#E7AC82', pielOsc: '#B9764F', pelo: '#2A1B18', ambar: '#F5BE45', ambarOsc: '#C98A1E', naranja: '#F2552C', blanco: '#F7F5EF', verde: '#3FD08A', verdeOsc: '#1F9A60', gris: '#8792B8', metal: '#5B678F', metalOsc: '#39426A', capucha: '#3B4060', capuchaOsc: '#23273F', lima: '#D8F23A' });
const n = (v) => Number(v).toFixed(1);
export const mz = (a, b, p) => a + (b - a) * p;
export const g = (x, y, s, c, rot = 0, extra = '') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${s})" ${extra}>${c}</g>`;
const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const linea = `stroke="${K.tinta}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
export const txt = (t, x, y, fs, c, e = '') => `<text x="${x}" y="${y}" font-size="${fs}" fill="${c}" font-family="'Bricolage Grotesque','Archivo',sans-serif" font-weight="800" ${e}>${t}</text>`;

export const DEFS = `<defs>
<radialGradient id="gPant" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8FD3FF" stop-opacity=".55"/><stop offset="1" stop-color="#8FD3FF" stop-opacity="0"/></radialGradient>
<radialGradient id="gFarol" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFD98A" stop-opacity=".5"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
<radialGradient id="gVin" cx=".5" cy=".42" r=".75"><stop offset=".5" stop-color="#05060D" stop-opacity="0"/><stop offset="1" stop-color="#05060D" stop-opacity=".85"/></radialGradient>
<linearGradient id="gCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0D20"/><stop offset="1" stop-color="#27306B"/></linearGradient>
<linearGradient id="gPie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05060D" stop-opacity="0"/><stop offset=".55" stop-color="#05060D" stop-opacity=".82"/><stop offset="1" stop-color="#05060D" stop-opacity=".95"/></linearGradient>
<linearGradient id="gCara" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4FA8F5" stop-opacity=".42"/><stop offset=".55" stop-color="#4FA8F5" stop-opacity="0"/></linearGradient>
<linearGradient id="gPanta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24349B"/><stop offset="1" stop-color="#121A52"/></linearGradient>
<linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7885B4"/><stop offset="1" stop-color="#3D4670"/></linearGradient>
<filter id="d2"><feGaussianBlur stdDeviation="2"/></filter><filter id="d6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter><filter id="d14" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>`;

/** Mano con origen en la muñeca y dedos hacia +X. tipo: relajada | abierta | puno | agarra · lado: ±1 (dónde va el pulgar) */
export function mano(tipo = 'relajada', lado = 1, borde = 9) {
  const trazo = (x1, y1, qx, qy, x2, y2, w) => [`M ${n(x1)} ${n(y1)} Q ${n(qx)} ${n(qy)} ${n(x2)} ${n(y2)}`, w];
  if (tipo === 'puno') return g(0, 0, 1, p('M -6 -21 C 14 -30 44 -30 52 -16 C 58 -4 56 14 48 23 C 34 32 8 28 -6 20 Z', K.piel, linea) + p('M 50 -13 C 40 -15 34 -12 32 -8 M 54 0 C 42 -2 35 0 33 3 M 51 13 C 42 10 36 11 33 14', 'none', `stroke="${K.pielOsc}" stroke-width="4" stroke-linecap="round"`) + p('M 8 22 C 14 8 30 4 38 9 C 44 14 38 23 28 24 Z', '#F0BC96', `stroke="${K.tinta}" stroke-width="4" stroke-linejoin="round"`), 0, lado < 0 ? 'data-l="1"' : '').replace('scale(1)', `scale(1 ${lado})`);
  const abre = { relajada: [[-13, 60, 10], [-4, 66, 12], [6, 63, 14], [15, 54, 15]], abierta: [[-24, 66, -20], [-8, 76, -6], [9, 74, 6], [25, 62, 18]], agarra: [[-20, 58, 4], [-6, 66, 8], [8, 64, 12], [20, 54, 16]] }[tipo];
  const dedos = abre.map(([y, x, cae], k) => trazo(26, -14 + k * 9.5, (26 + x) / 2 + 6, y * 0.8 - (tipo === 'abierta' ? 0 : 3), x, y + (tipo === 'abierta' ? cae * 0.4 : cae * 0.5), 13));
  const pulgar = trazo(8, -14, 22, tipo === 'abierta' ? -38 : -30, tipo === 'abierta' ? 38 : 40, tipo === 'abierta' ? -44 : -27, 14);
  const st = ([d, w], c, m) => p(d, 'none', `stroke="${c}" stroke-width="${w + m}" stroke-linecap="round"`);
  const palma = 'M -8 -17 C 6 -24 28 -24 34 -16 C 40 -4 40 12 33 21 C 22 27 4 24 -8 17 Z';
  return `<g transform="scale(1 ${lado})">` + st(pulgar, K.tinta, borde) + dedos.map((d) => st(d, K.tinta, borde)).join('') + p(palma, K.piel, `stroke="${K.tinta}" stroke-width="${borde * 0.56}" stroke-linejoin="round"`) + dedos.map((d, k) => st(d, k % 2 ? '#DFA279' : K.piel, 0)).join('') + st(pulgar, '#F0BC96', 0) + p('M -8 -14 C 6 -20 26 -20 31 -13 C 36 -3 36 10 30 18 C 20 23 4 21 -8 14 Z', K.piel) + p('M 6 14 C 14 18 24 17 30 12', 'none', `stroke="${K.pielOsc}" stroke-width="4" stroke-linecap="round"`) + '</g>';
}

/** Ladrón (origen en la barbilla). cierra: párpados 0..1 · sonrie 0..1 · cuerpo: hombros */
export function ladron({ sonrie = 0, cierra = 0, mx = 0, cuerpoH = 420, espalda = false, luz = '#8FD3FF' } = {}) {
  const hombros = p(`M -60 60 C -150 90 -210 140 -226 ${cuerpoH} L 226 ${cuerpoH} C 210 140 150 90 60 60 Z`, K.capucha, linea) + p(`M -60 60 C -150 90 -210 140 -226 ${cuerpoH} L -110 ${cuerpoH} C -110 200 -90 120 -60 60 Z`, K.capuchaOsc);
  const cap = 'M 0 -270 C 96 -274 150 -190 148 -84 C 146 10 108 84 0 92 C -108 84 -146 10 -148 -84 C -150 -190 -96 -274 0 -270 Z';
  if (espalda) return hombros + p(cap, K.capucha, linea) + p('M 0 -270 C -96 -274 -150 -190 -148 -84 C -146 10 -108 84 0 92 C -70 40 -90 -120 0 -270 Z', K.capuchaOsc) + p('M 8 -262 C 26 -150 26 -20 6 84', 'none', `stroke="${K.tinta}" stroke-width="5"`) + p('M 60 -252 C 140 -200 152 -60 112 40', 'none', `stroke="${luz}" stroke-width="8" stroke-linecap="round" opacity=".7"`);
  const ojo = (sx) => { const h = mz(24, 5, cierra); return p(`M ${sx * 26} ${-86} Q ${sx * 56} ${-104 - h * 0.2} ${sx * 88} ${-102} Q ${sx * 72} ${-102 + h * 1.5} ${sx * 26} ${-86} Z`, '#FFD564') + `<ellipse cx="${n(sx * 58 + mx * 12)}" cy="-92" rx="6" ry="${n(8 - cierra * 5)}" fill="${K.tinta}"/>`; };
  return hombros + p('M -26 66 C -30 130 -34 190 -30 240 M 26 66 C 30 130 34 180 30 220', 'none', `stroke="${K.blanco}" stroke-width="9" stroke-linecap="round"`)
    + p(cap, K.capucha, linea) + p('M 0 -270 C -96 -274 -150 -190 -148 -84 C -146 10 -108 84 0 92 C -100 40 -130 -60 -104 -150 C -84 -210 -50 -240 0 -270 Z', K.capuchaOsc)
    + p('M 0 -214 C 74 -214 110 -150 108 -80 C 106 0 70 58 0 62 C -70 58 -106 0 -108 -80 C -110 -150 -74 -214 0 -214 Z', '#090B15', linea)
    + p('M -78 -34 C -70 26 -40 52 0 54 C 40 52 70 26 78 -34 C 50 -8 -50 -8 -78 -34 Z', '#8A5A44', 'opacity=".55"')
    + ojo(-1) + ojo(1)
    + p(`M -40 ${mz(18, 10, sonrie)} Q 4 ${mz(16, 44, sonrie)} 48 ${mz(18, -2, sonrie)} Q 6 ${mz(20, 22, sonrie)} -40 ${mz(18, 10, sonrie)} Z`, sonrie > 0.3 ? '#FFFDF6' : '#2A1512', `stroke="${K.tinta}" stroke-width="4" stroke-linejoin="round"`)
    + p('M 60 -252 C 140 -200 152 -60 112 40', 'none', `stroke="${luz}" stroke-width="7" stroke-linecap="round" opacity=".7"`);
}

export const billete = (x, y, s, r = 0) => g(x, y, s, `<rect x="-90" y="-42" width="180" height="84" rx="8" fill="${K.verde}" ${linea}/><rect x="-78" y="-31" width="156" height="62" rx="5" fill="none" stroke="${K.verdeOsc}" stroke-width="4"/><circle r="21" fill="${K.verdeOsc}"/>` + txt('20', 0, 9, 25, '#D9FFE9', 'text-anchor="middle"'), r);

/** Cajero empotrado: 420 × 700, origen arriba al centro. */
export function cajero({ saldo = '$380', baja = false, vacia = 0 } = {}) {
  return `<rect x="-210" y="0" width="420" height="720" rx="18" fill="${K.metal}" ${linea}/><rect x="-210" y="0" width="46" height="720" rx="18" fill="${K.metalOsc}"/>`
    + `<rect x="-210" y="0" width="420" height="92" rx="18" fill="${K.azul}" ${linea}/>` + txt('CAJERO', 0, 65, 54, K.blanco, 'text-anchor="middle"')
    + `<rect x="-168" y="122" width="336" height="236" rx="12" fill="url(#gPanta)" stroke="${K.tinta}" stroke-width="10"/>` + txt('Tu saldo', -138, 180, 34, '#B9C4FF') + txt(saldo, -138, 262, 84, K.blanco) + (baja ? txt('-$100', -138, 324, 46, '#FF7A55') : '')
    + Array.from({ length: 9 }, (_, i) => `<rect x="${-150 + (i % 3) * 52}" y="${396 + Math.floor(i / 3) * 40}" width="42" height="30" rx="6" fill="#C7D0EE" stroke="${K.tinta}" stroke-width="3"/>`).join('')
    + `<rect x="34" y="400" width="126" height="26" rx="8" fill="${K.tinta}"/><rect x="34" y="400" width="126" height="6" fill="${K.verde}"/>`
    + `<rect x="-170" y="556" width="340" height="86" rx="14" fill="url(#gMetal)" ${linea}/><rect x="-140" y="582" width="280" height="30" rx="8" fill="#05060D"/>` + (vacia ? `<rect x="-170" y="556" width="340" height="86" rx="14" fill="none" stroke="${K.lima}" stroke-width="7" opacity="${vacia}"/>` : '');
}

const LADRILLOS = (() => { let s = ''; for (let f = 0; f < 34; f += 1) for (let c = -1; c < 13; c += 1) { const k = (f * 7 + c * 13) % 11; if (k < 4) s += `<rect x="${c * 100 + (f % 2) * 50}" y="${f * 40}" width="92" height="32" rx="3" fill="${k < 2 ? '#232B56' : '#20274B'}"/>`; } return s; })();
export const muro = () => `<rect width="1200" height="1400" fill="${K.muro}"/>${LADRILLOS}`;
