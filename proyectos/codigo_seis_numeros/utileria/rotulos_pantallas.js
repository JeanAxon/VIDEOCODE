// Lo que se lee dentro del celular (celular de la librería, 300 × 600 centrado en 0,0) y los avisos sueltos.
// Chat inventado: sin logotipos ni colores de ninguna aplicación real. A escala 1,75, letra 18 = 31 px reales.
import { txt, rect, g, golpe, sv, primerPlano, K, centro } from '@libreria/personajes2d/index.js';

const caja = (x, y, w, h, color, r = 14, extra = '') => rect(x, y, w, h, color, `rx="${r}" ${extra}`);
const sinMarcas = (s) => s.replace(/ data-vc-(personaje|rostro)="[^"]*"/g, '');
const guardadas = new Map();

/** Foto de perfil redonda: la cara de la persona con su ficha real. */
export function foto(nombre, persona, x, y, r, { gesto = { boca: 'sonrisa' }, aro = K.blanco, e = 1 } = {}) {
  const clave = `${nombre}_${r}`;
  if (!guardadas.has(clave)) {
    const cara = sinMarcas(primerPlano(persona, gesto, { x: 0, y: r * 0.2, e: r / 138 }));
    guardadas.set(clave, `<clipPath id="fp_${clave}"><circle r="${r}"/></clipPath><circle r="${r}" fill="#8792B8"/><g clip-path="url(#fp_${clave})">${cara}</g>`);
  }
  return g(x, y, e, `${guardadas.get(clave)}<circle r="${r}" fill="none" stroke="${aro}" stroke-width="${Math.max(3, r * 0.08)}"/>`);
}

/** Aparece con rebote alrededor de (x, y). */
export const salta = (t, a, x, y, svg) => (t < a ? '' : g(x, y, Math.max(0.01, golpe(t, a)), `<g transform="translate(${-x} ${-y})">${svg}</g>`));

/** Globo de mensaje: lado 'otro' (izquierda, claro) o 'yo' (derecha, azul). `y` es el borde de arriba. */
export function globo(lineas, y, { lado = 'otro', tam = 26, w = 214, t = 9, a = 0 } = {}) {
  const h = lineas.length * tam * 1.2 + 22, x = lado === 'yo' ? 124 - w : -124;
  const letra = lado === 'yo' ? '#FFFFFF' : K.tinta;
  return salta(t, a, lado === 'yo' ? 110 : -110, y + h / 2, caja(x, y, w, h, lado === 'yo' ? K.azul : K.papel, 18)
    + lineas.map((l, i) => txt(l, x + w / 2, y + tam * (1.2 * i + 1) + 8, tam, letra, centro)).join(''));
}

export const cabecera = (nombre, persona, titulo) => caja(-134, -256, 268, 84, '#232B56', 0) + foto(nombre, persona, -92, -214, 32) + txt(titulo, -48, -204, 29, K.blanco);

export const boton = (texto, y, { color = K.azul, letra = '#FFFFFF', tam = 28, x = 0, w = 236, h = 58, hundido = 0 } = {}) => g(x, y, 1 - 0.07 * hundido, caja(-w / 2, -h / 2, w, h, color, 18) + txt(texto, 0, tam * 0.35, tam, letra, centro));

export const titulo = (lineas, y, tam = 28, color = K.blanco) => lineas.map((l, i) => txt(l, 0, y + i * tam * 1.15, tam, color, centro)).join('');

/** Seis casillas en dos filas de tres. `n` = cuántas ya tienen número; `sello(i)` da el salto de cada una. */
export function casillas(codigo, y, { n = 6, pop = () => 1, color = K.ambar, letra = K.tinta, vacia = '#0E1226' } = {}) {
  return [...codigo].map((d, i) => {
    const x = (i % 3 - 1) * 80, yy = y + Math.floor(i / 3) * 94, lleno = i < n;
    return g(x, yy, lleno ? Math.max(0.6, pop(i)) : 1, caja(-35, -41, 70, 82, lleno ? color : vacia, 14, `stroke="${lleno ? K.blanco : K.gris}" stroke-width="3"`) + (lleno ? txt(d, 0, 21, 60, letra, centro) : ''));
  }).join('');
}

/** Letrero suelto en el cuadro (720 × 1280), centrado en (x, y). */
export function letrero(texto, x, y, { tam = 54, color = K.naranja, letra = '#FFFFFF', w = texto.length * tam * 0.67 + 56, e = 1, rot = 0 } = {}) {
  return g(x, y, e, caja(-w / 2, -tam * 0.82, w, tam * 1.64, color, 22, `stroke="${K.tinta}" stroke-width="6"`) + txt(texto, 0, tam * 0.35, tam, letra, centro), rot);
}

/** Ficha de contacto: foto y nombre, como la ve quien recibe el mensaje. */
export function contacto(nombre, persona, texto, x, y, { color = K.papel, letra = K.tinta, e = 1, w = 400 } = {}) {
  return g(x, y, e, caja(-w / 2, -62, w, 124, color, 62, `stroke="${K.tinta}" stroke-width="6"`) + foto(nombre, persona, -w / 2 + 64, 0, 50) + txt(texto, -w / 2 + 132, 18, 52, letra));
}
export const entra = (t, a, d = 0.3) => sv(t, a, a + d);
export const txtP = (texto, y, tam, color = K.blanco) => txt(texto, 0, y, tam, color, centro);
