// Gestos del protagonista y cómo se mezclan. Valores de cabeza.js.
import { mez } from '@libreria/piezas3d/index.js';
export const GESTOS = {
  feliz: { boca: 0.85, abreBoca: 0, ladeo: 0, ancho: 0.100, ceja: 0.45, abre: 1.0, abajo: 0.25, mira: [0, 0], luz: 0.2, arriba: 0.40, pena: 0, enojo: 0, aprieta: 0 },
  susto: { boca: -0.5, abreBoca: 0.074, ladeo: 0, ancho: 0.080, ceja: 1.15, abre: 1.42, abajo: 0, mira: [0.10, 0], luz: 0.75, arriba: 0.10, pena: 0.5, enojo: 0, aprieta: 0 },
  dolor: { boca: -0.70, abreBoca: 0.105, ladeo: 0.40, ancho: 0.134, ceja: -0.30, abre: 0.30, abreI: 0.0, abreD: 0.55, abajo: 0.9, mira: [0.15, 0.1], luz: 0.3, arriba: 0.46, pena: 0.35, enojo: 1.05, aprieta: 0.5 },
  grito: { boca: -0.30, abreBoca: 0.165, ladeo: 0, ancho: 0.120, ceja: 0.35, abre: 0.12, abreI: 0.0, abreD: 0.0, abajo: 0.9, mira: [0, 0], luz: 0.3, arriba: 0.20, pena: 0.9, enojo: 0.5, aprieta: 0 },
  raspa: { boca: -0.25, abreBoca: 0.120, ladeo: -0.25, ancho: 0.120, ceja: 0.10, abre: 0.7, abreI: 0.0, abreD: 0.95, abajo: 0.6, mira: [0.12, -0.35], luz: 0.3, arriba: 0.42, pena: 0.55, enojo: 0.45, aprieta: 0 },
  concentrado: { boca: 0.10, abreBoca: 0, ladeo: 0.2, ancho: 0.090, ceja: 0.1, abre: 0.80, abajo: 0.2, mira: [0, -0.55], luz: 0.2, arriba: 0.4, pena: 0, enojo: 0.35, aprieta: 0.3 },
  sonrisa: { boca: 0.95, abreBoca: 0.080, ladeo: 0, ancho: 0.150, ceja: 0.75, abre: 1.05, abajo: 0.45, mira: [0, 0], luz: 0.2, arriba: 0.40, pena: 0, enojo: 0, aprieta: 0 },
  frota: { boca: 0.35, abreBoca: 0.082, ladeo: 0, ancho: 0.148, ceja: 0.55, abre: 1.12, abajo: 0.2, mira: [0, -0.1], luz: 0.2, arriba: 0.42, pena: 0.15, enojo: 0.35, aprieta: 0 },
};
export function mezclar(a, b, k) { const A = typeof a === 'string' ? GESTOS[a] : a; const B = typeof b === 'string' ? GESTOS[b] : b; const v = (o, c) => o[c] ?? ({ abreI: o.abre, abreD: o.abre }[c] ?? 0); const r = {}; for (const c of new Set([...Object.keys(A), ...Object.keys(B)])) { const x = v(A, c); const y = v(B, c); r[c] = Array.isArray(x) ? x.map((q, i) => mez(q, y[i], k)) : mez(x, y, k); } return r; }
