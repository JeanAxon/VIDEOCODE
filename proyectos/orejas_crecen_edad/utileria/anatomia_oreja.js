// Oreja izquierda en su propio marco: el oído en el origen, +Y arriba, +Z hacia afuera, el frente hacia −X.
// Se esculpe como a los veinte (65 mm); hoy mide 70 mm: 3,2 mm más en el lóbulo y 1,8 en el resto.
import { une, funde, resta, elipsoide, capsula, curva, cordon, lim, paso } from './escultor.js';

const plano = (x) => 0.35 + 0.42 * (x + 0.95);
const alza = (pts) => pts.map(([x, y, h, r]) => [x, y, plano(x) + h, r]);
const helix = alza(curva([[0.45, -0.02, -0.5, 0.05], [-0.1, 0.1, -0.12, 0.14], [-0.55, 0.36, 0.12, 0.19], [-0.98, 0.95, 0.3, 0.23], [-0.86, 2.0, 0.42, 0.25], [-0.1, 2.95, 0.5, 0.27], [0.9, 3.12, 0.5, 0.29], [1.72, 2.5, 0.42, 0.3], [2.08, 1.4, 0.32, 0.26], [2.0, 0.2, 0.24, 0.23], [1.7, -0.9, 0.16, 0.2], [1.36, -1.7, 0.08, 0.17], [1.05, -2.2, 0.0, 0.12], [0.75, -2.6, -0.12, 0.06]], 44));
const antihelix = alza(curva([[0.42, -1.3, 0.22, 0.2], [0.98, -0.8, 0.2, 0.25], [1.24, 0.1, 0.2, 0.27], [1.1, 0.95, 0.2, 0.27], [0.75, 1.55, 0.17, 0.27], [0.3, 2.25, 0.08, 0.22]], 20));
const rama = alza(curva([[0.95, 1.2, 0.18, 0.24], [0.3, 1.45, 0.12, 0.19], [-0.5, 1.5, 0.02, 0.14]], 8));
const borde = curva([[-1.0, 1.0], [-0.86, 2.0], [-0.1, 2.95], [0.9, 3.12], [1.72, 2.5], [2.08, 1.4], [2.0, 0.2], [1.68, -0.9], [1.15, -1.9], [0.7, -2.5], [0, -2.6], [-0.6, -2.2], [-0.95, -1.4], [-1.1, -0.3], [-1.0, 1.0]], 56);
function silueta(x, y) {
  let d = 1e9; let s = 1;
  for (let i = 0, j = borde.length - 2; i < borde.length - 1; j = i, i += 1) {
    const a = borde[i]; const b = borde[j]; const ex = b[0] - a[0]; const ey = b[1] - a[1]; const wx = x - a[0]; const wy = y - a[1]; const h = lim((wx * ex + wy * ey) / (ex * ex + ey * ey || 1)); d = Math.min(d, (wx - ex * h) ** 2 + (wy - ey * h) ** 2);
    const c1 = y >= a[1]; const c2 = y < b[1]; const c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d);
}
export const ESCALA = 0.956;
/** Pabellón sin la piel de la cabeza (coordenadas reales, en cm). */
export function pabellonF(X, Y, Z) {
  const x = X / ESCALA; const y = Y / ESCALA; const z = Z / ESCALA; const lejos = elipsoide(x, y, z, [0.45, 0, 0.6], [2.9, 4.5, 2.6]); if (lejos > 0.7) return lejos * ESCALA; const p = plano(x);
  const cx = (x - 0.12) / 1.0; const cy = (y + 0.25) / 1.12; const hondo = Math.exp(-((cx * cx + cy * cy) ** 1.6));
  const orilla = silueta(x, y) + 0.1; const lamina = (Math.abs(z - (p - 0.85 * hondo)) - 0.13) * 0.75; const kl = 1.1 * paso(-0.9, -2.0, y); let d = kl > 0.02 ? resta(orilla, -lamina, kl) : Math.max(orilla, lamina); // el lóbulo se redondea hacia su borde, sin escalón
  d = une(d, cordon(x, y, z, helix), 0.2); d = une(d, cordon(x, y, z, antihelix), 0.3); d = une(d, cordon(x, y, z, rama), 0.3);
  d = une(d, elipsoide(x, y, z, [0.38, -1.42, p + 0.12], [0.42, 0.3, 0.3]), 0.3);
  d = funde(d, elipsoide(x, y, z, [0.12, -2.45, plano(0.12) + 0.06], [0.88, 0.87, 0.33]), 1.0);
  d = une(d, elipsoide(x, y, z, [0.05, 0.2, 0.0], [0.75, 1.8, 0.5]), 0.4);
  return d * ESCALA;
}
// El conducto entra, dobla hacia el frente y sigue más allá de lo que alcanza la vista: no hay fondo que se vea.
const CONDUCTO = curva([[0.05, -0.36, 0.5, 0.38], [-0.42, -0.3, 0.05, 0.35], [-0.72, -0.2, -0.6, 0.33], [-0.95, 0.0, -1.5, 0.32], [-1.5, 0.2, -2.8, 0.32]], 14);
export const conductoF = (x, y, z) => cordon(x / ESCALA, y / ESCALA, z / ESCALA, CONDUCTO) * ESCALA;
/** Une la oreja a la piel `d` de la cabeza y abre el conducto. */
export function conOreja(d0, x, y, z) {
  if (x < -2.6 || x > 3.4 || y > 4.4 || y < -5.2) return d0;
  let d = z > -1.6 ? une(d0, pabellonF(x, y, z), 0.45) : d0; d = resta(d, conductoF(x, y, z), 0.22);
  // Trago: una solapa que nace en la mejilla y tapa a medias la entrada; enfrente queda la muesca.
  if (z > -1.6) d = funde(d, elipsoide(x, y, z, [-0.66, -0.46, 0.46], [0.42, 0.52, 0.24]), 0.6);
  return d;
}
/** Cuánto baja cada altura al pasar de los veinte (k = 0) a hoy (k = 1). */
export const TOPE = 3.24; const CORTE = -1.3;
export const baja = (y) => 0.18 * lim((TOPE - y) / (TOPE - CORTE)) + 0.32 * paso(0, 1.3, CORTE - y);
