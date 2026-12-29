// Mismo personaje y mismas tomas que comic_cara_aprobada; solo cambia el fondo: gráfico plano, sin estadio.
import { gancho } from '../../comic_cara_aprobada/utileria/planos.js';

const cache = new Map();
/** Rayos planos desde (x, y), trama de puntos y suelo opcional a la altura `h`. */
const lamina = (a, b, h = 0, x = 360, y = 430) => {
  const k = [a, b, h].join(); if (cache.has(k)) return cache.get(k);
  let s = `<rect x="-80" y="-300" width="900" height="1900" fill="${a}"/>`;
  for (let i = 0; i < 14; i += 1) { const u = (i / 14) * Math.PI * 2, v = u + Math.PI / 14; s += `<path d="M${x} ${y} L${(x + Math.cos(u) * 1600).toFixed(0)} ${(y + Math.sin(u) * 1600).toFixed(0)} L${(x + Math.cos(v) * 1600).toFixed(0)} ${(y + Math.sin(v) * 1600).toFixed(0)}Z" fill="${b}"/>`; }
  if (h) s += `<rect x="-80" y="${h}" width="900" height="1000" fill="#12263F"/><rect x="-80" y="${h}" width="900" height="9" fill="#17100f"/>`;
  for (let f = 0; f < 9; f += 1) for (let i = 0; i < 26; i += 1) s += `<circle cx="${i * 30 + (f % 2) * 15 - 15}" cy="${1290 - f * 26}" r="${(11 - f * 1.15).toFixed(1)}" fill="#17100f" opacity=".2"/>`;
  cache.set(k, s); return s;
};
const p = gancho({ cerca: () => lamina('#F2B63C', '#F6C75F'), medio: () => lamina('#2E6FB7', '#3B80CB'), lejos: (h) => lamina('#2E6FB7', '#3B80CB', h) });
export const PLANOS = { beat_01: [
  { en: 'inicio', svg: p.cara },
  { en: 'paso', svg: p.espalda },
  { en: 'mil', svg: p.meta },
  { en: 'Pero', svg: p.duda },
  { en: 'carrera', svg: p.equipos },
  { en: 'todavía', svg: p.mayor },
] };
