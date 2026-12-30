// Dónde se toca un carro y dónde se para quien lo toca, en medidas del carro (mira a +X; el conductor va en −Z).
// Sin dependencias: lo leen el carro, el director de Flash 3D y el montaje, que corre sin navegador.
/** punto [x, y, z] aproximado (la altura exacta la busca el director sobre la chapa) · n: hacia dónde mira esa superficie · pie: [x, z] de quien la toca, por el lado +Z. */
export const PUNTOS_CARRO = {
  cofre: { en: [1.5, 0.94, 0.66], n: [0, 1, 0], pie: [1.5, 1.16] },
  parabrisas: { en: [0.74, 1.09, 0.5], n: [0.62, 0.78, 0], pie: [0.92, 1.14] },
  techo: { en: [-0.3, 1.42, 0.52], n: [0, 1, 0], pie: [-0.3, 1.2] },
  puerta: { en: [-0.05, 0.84, 0.92], n: [0, 0, 1], pie: [-0.05, 1.42] },
  ventana: { en: [0.2, 1.14, 0.72], n: [0, 0.3, 0.95], pie: [0.2, 1.26] },
  faro: { en: [2.3, 0.7, 0.55], n: [1, 0, 0], pie: [2.76, 0.55] },
  cajuela: { en: [-1.9, 1.0, 0.62], n: [0, 1, 0], pie: [-1.9, 1.16] },
};
/** Punto y sitio en el suelo de la escena. `en`: [x, z] del carro; `giro` en radianes; lado: 1 (+Z) o −1. */
export function tocarCarro(cual, { en = [0, 0], giro = 0, lado = 1 } = {}) {
  const P = PUNTOS_CARRO[cual]; if (!P) throw new Error(`en un carro no hay «${cual}». Hay: ${Object.keys(PUNTOS_CARRO).join(' ')}`);
  const c = Math.cos(giro); const s = Math.sin(giro); const mundo = (x, z) => [en[0] + x * c + z * s, en[1] - x * s + z * c]; const pie = mundo(P.pie[0], P.pie[1] * lado); const [x, z] = mundo(P.en[0], P.en[2] * lado);
  return { punto: [x, P.en[1], z], pie, giro: Math.atan2(x - pie[0], z - pie[1]) };
}
