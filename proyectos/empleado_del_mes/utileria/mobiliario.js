// Piezas comunes del video: bacteria, líquido, escritorio, reloj, estrella, puerta, garrafón y silla.
export const DEFS = `<defs>
<linearGradient id="emLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B632"/><stop offset=".45" stop-color="#C47A12"/><stop offset="1" stop-color="#5A2C06"/></linearGradient>
<radialGradient id="emCarne" cx=".5" cy=".42" r=".72"><stop offset="0" stop-color="#B0485A"/><stop offset=".6" stop-color="#6E2136"/><stop offset="1" stop-color="#2A0A17"/></radialGradient>
<linearGradient id="emBac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9E07A"/><stop offset=".55" stop-color="#6FA63C"/><stop offset="1" stop-color="#345C1E"/></linearGradient>
<linearGradient id="emMesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A5A3A"/><stop offset="1" stop-color="#4A2C1C"/></linearGradient>
<radialGradient id="emRojo"><stop offset="0" stop-color="#FF4A2E" stop-opacity=".95"/><stop offset=".5" stop-color="#FF3A2A" stop-opacity=".45"/><stop offset="1" stop-color="#FF2A2A" stop-opacity="0"/></radialGradient>
<radialGradient id="emVin" cx=".5" cy=".4" r=".75"><stop offset=".45" stop-color="#05060C" stop-opacity="0"/><stop offset="1" stop-color="#05060C" stop-opacity=".82"/></radialGradient>
</defs>`;
export const vineta = '<rect width="720" height="1280" fill="url(#emVin)"/>';

// Bacteria oficinista, centrada en (0,0), unas 130 unidades de alto.
export function bacteria(t, { x = 0, y = 0, e = 1, corbata = '#C0392B', maletin = false, taza = false, mira = 0, semilla = 0, giro = 0 } = {}) {
  const b = Math.sin(t * 3 + semilla) * 4;
  const cilios = [-48, -24, 0, 24, 48].map((cx, i) => {
    const o = Math.sin(t * 7 + i + semilla) * 9;
    return `<path d="M${cx} 58q${o} 16 ${o * 1.4} 30" stroke="#4F7F2B" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  }).join('');
  const parp = (t * 0.7 + semilla * 0.37) % 1 > 0.94 ? 0.12 : 1;
  const ojo = (ox) => `<g transform="translate(${ox} -18) scale(1 ${parp})"><ellipse rx="17" ry="19" fill="#FBFBEA"/><circle cx="${mira * 7}" cy="3" r="8" fill="#1B2412"/><circle cx="${mira * 7 - 3}" cy="-1" r="2.6" fill="#fff"/></g><path d="M${ox - 18} -34a18 17 0 0 1 36 0l0 8q-18 -7 -36 0z" fill="#5C8E30"/>`;
  return `<g transform="translate(${x} ${y + b}) rotate(${giro + Math.sin(t * 2 + semilla) * 3}) scale(${e})">
${cilios}<path d="M-74 0c0 -48 26 -66 74 -66s74 18 74 66s-26 64 -74 64s-74 -16 -74 -64z" fill="url(#emBac)" stroke="#0B1020" stroke-width="5"/>
<path d="M-56 -22q8 -26 34 -31" stroke="#E6FBB8" stroke-width="8" stroke-linecap="round" fill="none" opacity=".75"/>
<circle cx="50" cy="26" r="7" fill="#3F6B22" opacity=".6"/><circle cx="-52" cy="28" r="5" fill="#3F6B22" opacity=".6"/>
${ojo(-22)}${ojo(22)}<path d="M-17 13q17 11 34 0" stroke="#1B2412" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M-26 27L0 36L26 27L15 45L0 37L-15 45z" fill="#F4F4EC" stroke="#0B1020" stroke-width="3"/>
<path d="M-7 36h14l-3 9l8 25l-12 11l-12 -11l8 -25z" fill="${corbata}" stroke="#3B0E0A" stroke-width="3"/>
${maletin ? `<path d="M70 14q22 4 24 20" stroke="#4F7F2B" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M84 34v-8h22v8" stroke="#0B1020" stroke-width="5" fill="none"/><rect x="68" y="34" width="54" height="38" rx="5" fill="#7A4A2A" stroke="#0B1020" stroke-width="4"/><rect x="90" y="48" width="10" height="9" fill="#E8B84A"/>` : ''}
${taza ? `<path d="M-70 14q-20 0 -24 10" stroke="#4F7F2B" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="-116" y="6" width="28" height="30" rx="4" fill="#F2EEE4" stroke="#0B1020" stroke-width="4"/>` : ''}</g>`;
}

// Líquido con oleaje: superficie en y, amplitud a.
export function liquido(t, y, a = 8) {
  const ola = (f, d) => { let p = `M-20 1300L-20 ${y + d}`; for (let x = -20; x <= 740; x += 20) p += `L${x} ${(y + d + Math.sin(x / 70 + t * f) * a + Math.sin(x / 31 - t * f * 1.4) * a * 0.4).toFixed(1)}`; return `${p}L740 1300z`; };
  let burb = '';
  for (let i = 0; i < 9; i++) { const v = (t * 0.22 + i * 0.137) % 1; const by = 1280 - v * (1280 - y - 20); burb += `<circle cx="${(i * 83 + 40) % 720 + Math.sin(t * 2 + i) * 8}" cy="${by.toFixed(1)}" r="${4 + (i % 4) * 2.5}" fill="#FFE6A0" opacity=".35"/>`; }
  return `<path d="${ola(1.6, -12)}" fill="#F7CE62" opacity=".5"/><path d="${ola(2.1, 0)}" fill="url(#emLiq)" opacity=".95"/>${burb}`;
}

// Escritorio visto de frente. y = tablero. abierto: deja ver las piernas.
export function escritorio(y, { x0 = 90, x1 = 630, alto = 240 } = {}) {
  return `<rect x="${x0 + 14}" y="${y + 20}" width="34" height="${alto}" fill="#3A2216"/><rect x="${x1 - 130}" y="${y + 20}" width="116" height="${alto}" fill="#5C3825"/>
${[0, 1, 2].map((i) => `<rect x="${x1 - 120}" y="${y + 32 + i * (alto / 3 - 4)}" width="96" height="${alto / 3 - 14}" rx="4" fill="#724733" stroke="#3A2216" stroke-width="3"/><rect x="${x1 - 86}" y="${y + 44 + i * (alto / 3 - 4)}" width="28" height="6" rx="3" fill="#D9B27A"/>`).join('')}
<rect x="${x0}" y="${y}" width="${x1 - x0}" height="26" rx="5" fill="url(#emMesa)" stroke="#0B1020" stroke-width="3"/><rect x="${x0 + 6}" y="${y + 3}" width="${x1 - x0 - 12}" height="4" fill="#D79A68" opacity=".7"/>`;
}
export const portatil = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><ellipse cy="-52" rx="130" ry="80" fill="#9CC8FF" opacity=".13"/><path d="M-72 -8L-66 -92Q-65 -98 -58 -98H58Q65 -98 66 -92L72 -8z" fill="#2B3346" stroke="#0B1020" stroke-width="4"/><circle cy="-52" r="9" fill="#7F8CA8"/><rect x="-82" y="-9" width="164" height="10" rx="4" fill="#8A95AB" stroke="#0B1020" stroke-width="3"/></g>`;
export const papeles = (x, y, n = 8) => Array.from({ length: n }, (_, i) => `<rect x="${x - 42 + ((i * 7) % 9) - 4}" y="${y - 7 - i * 7}" width="84" height="8" rx="1.5" fill="${i % 2 ? '#F3F0E6' : '#D8D4C6'}" stroke="#6D6A60" stroke-width="1.5"/>`).join('');
export const cartel = (x, y, texto, { w = 300, fondo = '#1D2330', tinta = '#F6E7B8', tam = 34, giro = 0 } = {}) => `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="${-w / 2}" y="${-tam * 0.95}" width="${w}" height="${tam * 1.9}" rx="8" fill="${fondo}" stroke="#0B1020" stroke-width="5"/><text y="${tam * 0.35}" text-anchor="middle" font-family="Montserrat, Inter, sans-serif" font-weight="800" font-size="${tam}" fill="${tinta}">${texto}</text></g>`;
// Reloj de pared; h en horas decimales.
export function relojPared(x, y, r, h) {
  const m = (a, l, w, c) => `<path d="M0 0L${Math.sin(a) * l} ${-Math.cos(a) * l}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  let marcas = ''; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; marcas += `<path d="M${Math.sin(a) * r * 0.78} ${-Math.cos(a) * r * 0.78}L${Math.sin(a) * r * 0.9} ${-Math.cos(a) * r * 0.9}" stroke="#39404F" stroke-width="${r * 0.05}"/>`; }
  return `<g transform="translate(${x} ${y})"><circle r="${r * 1.1}" fill="#1C2130"/><circle r="${r}" fill="#F1EBDA"/>${marcas}${m((h / 12) * 2 * Math.PI, r * 0.5, r * 0.09, '#1C2130')}${m(h * 2 * Math.PI, r * 0.75, r * 0.055, '#C0392B')}<circle r="${r * 0.08}" fill="#1C2130"/></g>`;
}
export const estrella = (x, y, r, giro = 0) => {
  const puntos = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5; const q = i % 2 ? r * 0.46 : r;
    return `${i ? 'L' : 'M'}${(Math.sin(a) * q).toFixed(1)} ${(-Math.cos(a) * q).toFixed(1)}`;
  }).join('');
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><path d="${puntos}z" fill="#FFC83A" stroke="#0B1020" stroke-width="5" stroke-linejoin="round"/></g>`;
};
export const puertaBano = (x, y, w, h) => `<path d="M${x} ${y + h}L${x - 210} ${y + h + 170}H${x + w + 30}L${x + w} ${y + h}z" fill="#FFE9A8" opacity=".22"/><rect x="${x - 60}" y="${y - 60}" width="${w + 120}" height="${h + 60}" fill="#FFE9A8" opacity=".1"/><rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 12}" fill="#6B4630" stroke="#0B1020" stroke-width="5"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFF0C2"/>
<path d="M${x + 12} ${y + h - 14}V${y + h - 92}h40v52h52q0 40 -34 40z" fill="#fff" stroke="#0B1020" stroke-width="5" stroke-linejoin="round"/><rect x="${x + 48}" y="${y + h - 50}" width="66" height="12" rx="6" fill="#E3ECF5" stroke="#0B1020" stroke-width="4"/>
<path d="M${x + w} ${y}L${x + w + 46} ${y - 22}V${y + h + 34}L${x + w} ${y + h}z" fill="#8A5A3A" stroke="#0B1020" stroke-width="5"/>`;
export const garrafon = (x, y, t) => {
  const g = (t * 1.5) % 1;
  return `<g transform="translate(${x} ${y})" stroke="#0B1020" stroke-width="5"><rect x="-44" y="-190" width="88" height="190" rx="8" fill="#DDE4EE"/><path d="M-36 -190v-26q-8 -10 -8 -24v-60q0 -14 14 -14h60q14 0 14 14v60q0 14 -8 24v26z" fill="#7CC7F2"/><path d="M-28 -290v46" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><rect x="-9" y="-160" width="18" height="16" fill="#2F6FD0"/><rect x="-32" y="-96" width="64" height="12" rx="4" fill="#8A95AB"/><path d="M0 ${-142 + g * 40}q9 13 0 18q-9 -5 0 -18z" fill="#3FA9F0" stroke-width="2.5"/></g>`;
};
export const silla = (x, y) => `<rect x="${x - 78}" y="${y - 390}" width="156" height="230" rx="34" fill="#27406B" stroke="#0B1020" stroke-width="5"/><path d="M${x} ${y - 160}V${y - 30}M${x - 70} ${y}L${x} ${y - 36}L${x + 70} ${y}" stroke="#0B1020" stroke-width="13" fill="none" stroke-linecap="round"/>`;
