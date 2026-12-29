// Primitivas de alto acabado 2D (@libreria/vfx2d/index.js):
// texturas editoriales (grano, madera, metal cepillado, cerámica), iluminación/reflejos y física de agua/gas 2D.

const n = (v) => Number(v).toFixed(1);
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mz = (a, b, p) => a + (b - a) * p;

/** Definiciones SVG reutilizables: grano editorial, reflejo metálico, glow volumétrico, blur de gas y madera. */
export const DEFS_VFX2D = `
  <filter id="vfxGrano" x="0%" y="0%" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="ruido"/>
    <feColorMatrix type="saturate" values="0" in="ruido" result="gris"/>
    <feComponentTransfer in="gris" result="suave"><feFuncA type="linear" slope="0.06"/></feComponentTransfer>
    <feBlend mode="overlay" in="SourceGraphic" in2="suave"/>
  </filter>
  <filter id="vfxGasBlur" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="7"/>
  </filter>
  <filter id="vfxGlowSuave" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="4.5" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="vfxSombraPiso" x="-30%" y="-50%" width="160%" height="200%">
    <feGaussianBlur stdDeviation="6"/>
  </filter>
  <linearGradient id="vfxMetal" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#8A99BF"/>
    <stop offset="28%" stop-color="#F2F6FF"/>
    <stop offset="55%" stop-color="#A8B7DC"/>
    <stop offset="82%" stop-color="#DCE6FA"/>
    <stop offset="100%" stop-color="#6A79A0"/>
  </linearGradient>
  <linearGradient id="vfxAguaProf" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#7CE6FF"/>
    <stop offset="35%" stop-color="#32B2F5"/>
    <stop offset="100%" stop-color="#145EB8"/>
  </linearGradient>
  <linearGradient id="vfxAguaBrillo" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.05"/>
    <stop offset="35%" stop-color="#E6FAFF" stop-opacity="0.58"/>
    <stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.1"/>
    <stop offset="100%" stop-color="#9CEBFF" stop-opacity="0.35"/>
  </linearGradient>
  <radialGradient id="vfxGasNube" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#BBF7D0" stop-opacity="0.72"/>
    <stop offset="48%" stop-color="#4ADE80" stop-opacity="0.38"/>
    <stop offset="100%" stop-color="#16A34A" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="vfxHazLuz" x1="0" y1="0" x2="0.2" y2="1">
    <stop offset="0%" stop-color="#FFF5D6" stop-opacity="0.22"/>
    <stop offset="55%" stop-color="#9BD4FF" stop-opacity="0.08"/>
    <stop offset="100%" stop-color="#9BD4FF" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="vfxMadera" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#262D4A"/>
    <stop offset="100%" stop-color="#14192E"/>
  </linearGradient>
`;

/** Textura procedural de tablas de madera con vetas y reflejo ambiental. */
export function sueloMaderaEditorial(x, y, w, h, { colorBase = '#1A213A', colorVeta = '#111629', brillo = 0.08 } = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colorBase}"/>`;
  // Tablas con ligera variación tonal
  for (let i = 0; i < 8; i++) {
    const ty = y + i * (h / 8);
    const op = i % 2 === 0 ? 0.16 : 0.06;
    s += `<rect x="${x}" y="${n(ty)}" width="${w}" height="${n(h / 8)}" fill="${colorVeta}" opacity="${op}"/>`;
    s += `<line x1="${x}" y1="${n(ty)}" x2="${x + w}" y2="${n(ty)}" stroke="#0B0F1E" stroke-width="1.6" opacity="0.55"/>`;
    // Vetas orgánicas suaves
    const vy = ty + h / 16;
    s += `<path d="M ${x} ${n(vy)} Q ${x + w * 0.3} ${n(vy + (i % 2 ? 5 : -5))} ${x + w * 0.65} ${n(vy)} T ${x + w} ${n(vy + 2)}" fill="none" stroke="${colorVeta}" stroke-width="2" opacity="0.35"/>`;
  }
  // Reflejo difuso de la ventana en el piso
  s += `<ellipse cx="${x + w * 0.56}" cy="${y + 42}" rx="${w * 0.24}" ry="28" fill="#B6E1FF" opacity="${brillo}" filter="url(#vfxGasBlur)"/>`;
  return s;
}

/** Motas de polvo flotando suavemente dentro de un haz de luz de ventana. */
export function motasDeLuz(t, x0, y0, w, h, cantidad = 14) {
  let s = '';
  for (let i = 0; i < cantidad; i++) {
    const px = x0 + ((i * 73.1 + t * (8 + (i % 4) * 3)) % w);
    const py = y0 + ((i * 47.3 + Math.sin(t * 0.9 + i * 1.7) * 18 + h) % h);
    const r = 1.6 + (i % 3) * 0.9;
    const op = (0.22 + 0.25 * Math.sin(t * 2.1 + i * 2.3));
    s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(r)}" fill="#FFF8DC" opacity="${n(lim(op, 0.08, 0.55))}"/>`;
  }
  return s;
}

/**
 * Chorro de agua volumétrico con refracción interna, gotas con física parabólica y salpicaduras al impactar.
 */
export function chorroAguaFisico(t, x, yInicio, largo, intensidad = 1) {
  if (intensidad <= 0.02) return '';
  const L = largo * lim(intensidad);
  const yFin = yInicio + L;
  // Borde ondulado por tensión superficial (inestabilidad de Plateau-Rayleigh)
  const wTop = 6.5 * intensidad;
  const wBot = 5.2 * intensidad;
  const ox1 = Math.sin(t * 18) * 1.6, ox2 = Math.cos(t * 22 + 1.1) * 1.8;
  const dChorro = `M ${n(x - wTop)} ${n(yInicio)}
    C ${n(x - wTop + ox1)} ${n(yInicio + L * 0.35)} ${n(x - wBot + ox2)} ${n(yInicio + L * 0.7)} ${n(x - wBot)} ${n(yFin)}
    L ${n(x + wBot)} ${n(yFin)}
    C ${n(x + wBot + ox2)} ${n(yInicio + L * 0.7)} ${n(x + wTop + ox1)} ${n(yInicio + L * 0.35)} ${n(x + wTop)} ${n(yInicio)} Z`;

  let s = `<g opacity="${n(lim(intensidad))}">`;
  s += `<path d="${dChorro}" fill="url(#vfxAguaProf)"/>`;
  // Reflejo especular interno que desciende con la velocidad del agua
  s += `<path d="${dChorro}" fill="url(#vfxAguaBrillo)"/>`;
  for (let i = 0; i < 4; i++) {
    const f = ((t * 2.6 + i * 0.25) % 1);
    const py = yInicio + f * f * L; // aceleración por gravedad (y = 1/2 g t^2)
    const rx = 1.6 + (1 - f) * 1.4;
    s += `<ellipse cx="${n(x - 1.5 + Math.sin(t * 12 + i) * 1.5)}" cy="${n(py)}" rx="${n(rx)}" ry="${n(rx * 2.2)}" fill="#E8FAFF" opacity="0.72"/>`;
  }
  // Salpicadura parabólica y espuma al impactar en yFin
  if (intensidad > 0.35) {
    s += `<ellipse cx="${n(x)}" cy="${n(yFin)}" rx="${n(14 * intensidad + Math.sin(t * 20) * 3)}" ry="4.5" fill="#CCF3FF" opacity="0.78"/>`;
    for (let k = 0; k < 6; k++) {
      const f = ((t * 2.2 + k * 0.17) % 1);
      const dir = k % 2 === 0 ? 1 : -1;
      const vx = dir * (16 + (k % 3) * 10);
      const vy0 = -34 - (k % 2) * 14;
      const g = 110;
      const gx = x + vx * f;
      const gy = yFin + vy0 * f + 0.5 * g * f * f;
      const r = (1 - f) * 3.4 * intensidad;
      if (r > 0.4) s += `<circle cx="${n(gx)}" cy="${n(gy)}" r="${n(r)}" fill="#D6F6FF" opacity="${n((1 - f) * 0.85)}"/>`;
    }
  }
  s += '</g>';
  return s;
}

/**
 * Superficie ondulada con física de olas + menisco curvo + burbujas ascendentes dentro de una tubería.
 */
export function superficieAguaTubo(t, cx, yNivel, radio, agitacion = 0.4) {
  const amp = 1.5 + agitacion * 4.2;
  const o1 = Math.sin(t * 9.5) * amp;
  const o2 = Math.cos(t * 13.2 + 0.8) * amp * 0.5;
  // Menisco curvo que se adhiere a las paredes del tubo
  const d = `M ${n(cx - radio)} ${n(yNivel - 2.5)}
    Q ${n(cx - radio * 0.5)} ${n(yNivel + o1 + 1.5)} ${n(cx)} ${n(yNivel + o2)}
    Q ${n(cx + radio * 0.5)} ${n(yNivel - o1 + 1.5)} ${n(cx + radio)} ${n(yNivel - 2.5)}
    L ${n(cx + radio)} ${n(yNivel + 7)}
    L ${n(cx - radio)} ${n(yNivel + 7)} Z`;
  let s = `<path d="${d}" fill="#8EEBFF" opacity="0.82"/>`;
  s += `<path d="M ${n(cx - radio + 2)} ${n(yNivel - 1)} Q ${n(cx)} ${n(yNivel + o2 + 1.5)} ${n(cx + radio - 2)} ${n(yNivel - 1)}" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>`;
  return s;
}

/**
 * Gas volumétrico con turbulencia orgánica que fluye por la tubería y rebota físicamente contra el sello de agua.
 */
export function gasVolumetricoBloqueado(t, xInicio, xTope, yCanal, ySello, intensidad = 1) {
  if (intensidad <= 0.02) return '';
  let s = `<g opacity="${n(lim(intensidad))}">`;
  // 1. Nubes difusas volumétricas con blur que se comprimen y rebotan en el tope
  s += `<g filter="url(#vfxGasBlur)">`;
  for (let i = 0; i < 7; i++) {
    const ciclo = (t * 0.52 + i * 0.143) % 1;
    // Física: avanza hacia la curva, se comprime contra el sello y retrocede suavemente
    const p = ciclo < 0.6 ? Math.sin((ciclo / 0.6) * (Math.PI / 2)) : 1 - Math.pow((ciclo - 0.6) / 0.4, 1.5) * 0.72;
    const gx = mz(xInicio, xTope, p);
    const baja = p > 0.78 ? Math.pow((p - 0.78) / 0.22, 1.4) * (ySello - yCanal - 18) : 0;
    const gy = yCanal + baja + Math.sin(t * 4.5 + i * 1.9) * 5;
    const rx = 18 + Math.sin(t * 3.2 + i) * 5 + (p > 0.85 ? 5 : 0);
    const ry = 13 + Math.cos(t * 4 + i) * 3 - (p > 0.85 ? 3 : 0);
    s += `<ellipse cx="${n(gx)}" cy="${n(gy)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#vfxGasNube)"/>`;
  }
  s += `</g>`;
  // 2. Filamentos / volutas finas de vapor con movimiento fluido
  for (let k = 0; k < 4; k++) {
    const f = (t * 0.65 + k * 0.25) % 1;
    const px = mz(xInicio - 4, xTope + 8, Math.sin(f * Math.PI));
    const py = yCanal + (k - 1.5) * 5 + Math.sin(t * 6 + k * 2) * 3;
    s += `<path d="M ${n(px + 22)} ${n(py)} Q ${n(px + 8)} ${n(py - 8)} ${n(px - 6)} ${n(py + 2)}" fill="none" stroke="#86EFAC" stroke-width="2.4" stroke-linecap="round" opacity="${n(0.55 * Math.sin(f * Math.PI))}"/>`;
  }
  // 3. Onda de rebote en el límite del sello de agua (feedback visual físico)
  const reb = (t * 1.4) % 1;
  s += `<ellipse cx="${n(xTope)}" cy="${n(ySello - 10 - reb * 14)}" rx="${n(10 + reb * 12)}" ry="${n(3 + reb * 3)}" fill="none" stroke="#86EFAC" stroke-width="2" opacity="${n((1 - reb) * 0.65)}"/>`;
  s += `</g>`;
  return s;
}
