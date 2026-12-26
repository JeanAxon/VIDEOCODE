// Piezas de la tormenta compartidas por las dos muestras (y aprovechables en las escenas): elenco, rayo, conteo y correa.
import { crear, g, txt, centro, K, sv, golpe, actor } from '@libreria/personajes2d/index.js';
import { azar } from '@libreria/escenarios2d/base.js';

/** Segundo del beat en que se ve el relámpago. El trueno suena 6,0 s después. */
export const RELAMPAGO = 0.45;
export const TRUENO = RELAMPAGO + 6;
export const segundoContado = (tBeat) => Math.max(0, Math.min(6, Math.floor(tBeat - RELAMPAGO + 1e-6)));

export const ella = crear({ base: 'mujer', nombre: 'ella', peinado: 'mono', colores: { ropa: '#F5BE45', ropaOsc: '#C98A1E', puno: '#E0A52E', pantalon: '#35509A', pantalonOsc: '#22356E', zapato: '#F2552C', zapatoOsc: '#B8391A', suela: '#7A2412' } });
export const perro = crear({ base: 'perro', nombre: 'perro' });

/** Un solo destello suave: sube rápido y se apaga despacio. */
export const destello = (tBeat) => sv(tBeat, RELAMPAGO - 0.1, RELAMPAGO + 0.04) * (1 - sv(tBeat, RELAMPAGO + 0.2, RELAMPAGO + 0.95));

/** Rayo quebrado de (x0, y0) a (x1, y1), con ramas. `w` = grosor arriba. */
export function rayo(x0, y0, x1, y1, w = 16, { color = '#FFFFFF', halo = '#BFD6FF', semilla = 3 } = {}) {
  const k = 7, alto = Math.abs(y1 - y0);
  const eje = Array.from({ length: k + 1 }, (_, i) => { const u = i / k, d = i === 0 || i === k ? 0 : (i % 2 ? 1 : -1) * (0.05 + 0.06 * azar(semilla, i)) * alto; return [x0 + (x1 - x0) * u + d, y0 + (y1 - y0) * (u + (i % 2 ? 0.03 : 0))]; });
  const cinta = (P, a) => { const n = P.length - 1, lado = (s) => P.map(([x, y], i) => `${(x + (s * a * (1 - i / n)) / 2).toFixed(1)} ${y.toFixed(1)}`); return `M${lado(-1).join('L')}L${lado(1).reverse().join('L')}Z`; };
  const rama = (i, s) => { const [x, y] = eje[i], h = alto * 0.15; return [[x, y], [x + s * h * 0.7, y + h * 0.5], [x + s * h * 0.6, y + h * 0.9], [x + s * h * 1.3, y + h * 1.5]]; };
  const d = cinta(eje, w) + cinta(rama(2, 1), w * 0.55) + cinta(rama(4, -1), w * 0.5);
  return `<path d="${d}" fill="none" stroke="${halo}" stroke-width="${w * 1.6}" stroke-linejoin="round" opacity=".28"/><path d="${d}" fill="${color}" stroke="${color}" stroke-width="${w * 0.22}" stroke-linejoin="round"/>`;
}

/** Número del segundo en curso; entra con golpe. */
export function conteo(tBeat, x, y, fs, { color = K.ambar, borde = K.tinta, nombre = 'segundos' } = {}) {
  const n = segundoContado(tBeat); if (!n) return '';
  const p = golpe(tBeat, RELAMPAGO + n - 0.02, 0.26);
  return g(x, y, 0.55 + 0.45 * p, actor(nombre, txt(n, 0, fs * 0.36, fs, color, `${centro} stroke="${borde}" stroke-width="${fs * 0.09}" stroke-linejoin="round" paint-order="stroke"`)));
}

/** Brazo que lleva la correa: sale del puño y termina en (dx, dy), en unidades de la persona. */
export const brazoCorrea = (dx, dy, cuelga = 60, meta = [96, 10, 50]) => ({ meta, mano: { cierre: 1 }, objeto: { agarre: 'puno', plano: 'camara', svg: [K.tinta, '#F2552C'].map((c, i) => `<path d="M0 0Q${dx * 0.55} ${dy * 0.5 + cuelga} ${dx} ${dy}" fill="none" stroke="${c}" stroke-width="${i ? 7 : 15}" stroke-linecap="round"/>`).join('') } });
