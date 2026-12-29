// Manzana de casas bajas con jardín, reja y techo. Son de fondo: la que se habita es `crearCasa` (@libreria/casa3d), que cabe en el solar que se deja libre.
import { planta } from './lote.js';

const FACHADAS = ['#e8c07a', '#d98f6a', '#8fb7b3', '#efe3cc', '#c9a0a0', '#a9b98a', '#e2b2a0', '#9db3cf'];
export const ANCHO = 44 / 3, FRENTE = 9.8, FONDO = 11.8; // un solar: metros a lo ancho, y del centro de la casa a la calle y al fondo
/** Casa vecina: frente a +z, centrada donde iría la de verdad. */
export function casaVecina(L, az, arbol) {
  const col = az.de(FACHADAS), dos = az() < 0.4, h = dos ? 6.7 : 3.4, X = ANCHO / 2, claro = '#fbf4e6', teja = az() < 0.55, x0 = az() < 0.5 ? -1 : 1, puerta = az.de(['#8a4b2c', '#2f4a5c', '#b8432f', '#3f6a4c']), P = planta(10.4, 12);
  L.caja(0, 'liso', 0, 0, (FRENTE - FONDO) / 2, 2 * X - 0.1, 0.05, FRENTE + FONDO - 0.1, '#86a255'); L.caja(0, 'liso', x0, 0.01, (FRENTE + 6) / 2, 1.5, 0.06, FRENTE - 6, '#d6cfc0');
  L.cuerpo(0, 'estuco', P, 0, h, { color: col, techo: '#c9c1b2', vano: 3.47, piso: 3.4, du: az.entero(0, 7), dv: az.entero(0, 7) }); L.caja(1, 'liso', 0, 0, 0, 10.5, 0.45, 12.1, claro);
  if (teja) { const a = 1.7, m = 6.5, w = 5.6; L.cuad(0, 'liso', [-w, h - 0.12, m], [w, h - 0.12, m], [w, h + a, 0], [-w, h + a, 0], '#c4633c'); L.cuad(0, 'liso', [w, h - 0.12, -m], [-w, h - 0.12, -m], [-w, h + a, 0], [w, h + a, 0], '#c4633c'); for (const s of [-1, 1]) { const x = s * 5.2, t = [[x, h, s * 6], [x, h, -s * 6], [x, h + a - 0.12, 0]]; L.cuad(0, 'liso', t[0], t[1], t[2], t[2], col); } for (let i = -18; i <= 18; i += 1) for (const s of [-1, 1]) L.viga(2, 'liso', [i * 0.305, h - 0.1, s * m], [i * 0.305, h + a + 0.02, 0], 0.07, '#b25632'); L.viga(1, 'liso', [-w, h + a + 0.02, 0], [w, h + a + 0.02, 0], 0.2, '#b25632'); } else { for (const [x, z, w, d] of [[0, 5.9, 10.5, 0.2], [0, -5.9, 10.5, 0.2], [5.1, 0, 0.2, 11.6], [-5.1, 0, 0.2, 11.6]]) L.caja(1, 'liso', x, h, z, w, 0.7, d, col); L.caja(1, 'liso', 0, h + 0.7, 5.9, 10.6, 0.08, 0.32, claro); L.caja(1, 'metal', 3, h + 0.05, -3, 1.1, 1.3, 1.1, '#2f3236'); }
  L.caja(1, 'liso', x0, 0.03, 6.03, 1.25, 2.3, 0.1, claro); L.caja(1, 'pintado', x0, 0.03, 6.08, 0.98, 2.14, 0.08, puerta); L.caja(1, 'liso', x0, 2.42, 6.6, 2.2, 0.12, 1.2, claro, true); for (const s of [-1, 1]) L.caja(1, 'liso', x0 + s * 0.98, 0.03, 7.1, 0.12, 2.4, 0.12, claro); L.caja(1, 'foco', x0 + 0.8, 1.8, 6.1, 0.1, 0.2, 0.1, '#fff2d8');
  const z = FRENTE - 0.12, tramo = (a, b) => { L.caja(1, 'liso', (a + b) / 2, 0, z, b - a, 0.5, 0.18, col); L.caja(1, 'metal', (a + b) / 2, 1.12, z, b - a, 0.04, 0.04, '#2b2d2f', true); for (let x = a + 0.1; x < b; x += 0.16) L.caja(2, 'metal', x, 0.5, z, 0.025, 0.72, 0.025, '#2b2d2f'); }; tramo(-X, x0 - 0.8); tramo(x0 + 0.8, X); for (const s of [-1, 1]) { L.caja(1, 'liso', x0 + s * 0.88, 0, z, 0.26, 1.5, 0.26, claro); L.caja(1, 'liso', s * (X - 0.08), 0, (FRENTE - FONDO) / 2, 0.14, 2, FRENTE + FONDO - 0.3, claro); }
  arbol(L, -x0 * 5, 8, az, 0.62); arbol(L, x0 * 5.4, -8.8, az, 0.75);
}
/** Seis solares, tres por lado. libre: número del que se deja vacío para la casa de verdad. */
export function barrio(L, az, arbol, libre = -1) { for (let i = 0; i < 6; i += 1) { const g = i < 3 ? 0 : Math.PI; L.en(0, 0.16, 0, g, () => L.en(((i % 3) - 1) * ANCHO, 0, 22 - FRENTE, 0, () => { if (i !== libre) casaVecina(L, az, arbol); })); } }
