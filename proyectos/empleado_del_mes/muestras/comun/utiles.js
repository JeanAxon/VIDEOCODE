// Piezas de la muestra de oficina: estrella, puerta del baño, garrafón y silla.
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
