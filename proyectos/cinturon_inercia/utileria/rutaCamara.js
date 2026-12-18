import { ESTACIONES } from './estadoEscena.js';

const X_M = ESTACIONES.MITOS_X;      // -9.5
const X_R = ESTACIONES.RETRACTOR_X;  //  0.0
const X_A = ESTACIONES.AUTO_X;       // 10.5
const X_P = ESTACIONES.PRIMOS_X;     // 19.5

/**
 * Ruta continua de 25 poses calibradas para cámara perspectiva cinematográfica (FOV 34°).
 * En perspectiva real, acercar/alejar la cámara físicamente cambia el parallax entre el sujeto,
 * la pradera, los árboles, las colinas y las nubes con desenfoque óptico (DoF) automático.
 */
export const POSES_CAMARA = [
  // 0 -> inicio beat 01: plano general frontal 3/4 con perspectiva espacial y cielo/nubes al fondo
  { pos: [X_R - 4.6, 3.6, 11.2], obj: [X_R, 2.25, 0], zoom: 1.0 },
  // 1 -> fin beat 01 / inicio beat 02: acercamiento dolly-in hacia el retractor
  { pos: [X_R - 2.6, 3.3, 9.2], obj: [X_R, 2.35, 0], zoom: 1.0 },
  // 2 -> fin beat 02 / inicio beat 03: travelling continuo al auto frenando en carretera
  { pos: [X_A + 2.2, 3.1, 10.6], obj: [X_A + 0.4, 1.9, 0], zoom: 1.0 },
  // 3 -> fin beat 03 / inicio beat 04: travelling panorámico a la mesa de madera (chip PCB)
  { pos: [X_M - 0.5, 4.3, 8.6], obj: [X_M - 1.35, 1.45, 0], zoom: 1.0 },
  // 4 -> fin beat 04 / inicio beat 05: paneo lateral sobre la misma mesa hacia la batería 12V
  { pos: [X_M + 2.8, 3.7, 9.0], obj: [X_M + 1.35, 1.55, 0], zoom: 1.0 },
  // 5 -> fin beat 05 / inicio beat 06: regreso fluido al retractor abriendo la tapa frontal
  { pos: [X_R - 1.4, 3.4, 9.6], obj: [X_R + 0.1, 2.3, 0], zoom: 1.0 },
  // 6 -> fin beat 06 / inicio beat 07: órbita frontal hacia el costado izquierdo (resorte espiral)
  { pos: [X_R - 5.6, 2.8, 5.2], obj: [X_R - 0.85, 2.35, 0], zoom: 1.0 },
  // 7 -> fin beat 07 / inicio beat 08: órbita frontal hacia el costado derecho (trinquete)
  { pos: [X_R + 5.6, 2.9, 5.4], obj: [X_R + 0.78, 2.45, 0], zoom: 1.0 },
  // 8 -> fin beat 08 / inicio beat 09: primer plano de los dientes asimétricos del trinquete
  { pos: [X_R + 5.6, 2.5, 3.2], obj: [X_R + 0.84, 2.35, 0], zoom: 1.0 },
  // 9 -> fin beat 09 / inicio beat 10: grúa descendente hacia la uña metálica roja
  { pos: [X_R + 5.2, 2.25, 4.6], obj: [X_R + 0.84, 1.85, 0.1], zoom: 1.0 },
  // 10 -> fin beat 10 / inicio beat 11: acercamiento bajo a la bolita de latón en su copita
  { pos: [X_R + 4.4, 2.15, 5.0], obj: [X_R + 0.84, 1.6, 0.08], zoom: 1.0 },
  // 11 -> fin beat 11 / inicio beat 12: travelling hacia el auto circulando tranquilo en carretera
  { pos: [X_A + 2.8, 3.2, 10.6], obj: [X_A + 0.6, 1.9, 0], zoom: 1.0 },
  // 12 -> fin beat 12 / inicio beat 13: regreso al péndulo y uña trabando el trinquete
  { pos: [X_R + 5.4, 2.4, 4.6], obj: [X_R + 0.84, 1.95, 0.08], zoom: 1.0 },
  // 13 -> fin beat 13 / inicio beat 14: travelling al auto estacionado (velocidad cero)
  { pos: [X_A + 2.6, 3.1, 10.2], obj: [X_A, 1.85, 0], zoom: 1.0 },
  // 14 -> fin beat 14 / inicio beat 15: vista lateral despejada al costado derecho del carrete (entra el tambor)
  { pos: [X_R + 6.4, 2.75, 4.2], obj: [X_R + 1.24, 2.35, 0], zoom: 1.0 },
  // 15 -> fin beat 15 / inicio beat 16: primer plano frontal directo al embrague centrífugo (como carátula de reloj!)
  { pos: [X_R + 6.2, 2.40, 1.4], obj: [X_R + 1.24, 2.28, 0], zoom: 1.0 },
  // 16 -> fin beat 16 / inicio beat 17: primer plano limpio para comparar giro lento vs jalón rápido centrífugo
  { pos: [X_R + 6.3, 2.45, 1.8], obj: [X_R + 1.24, 2.28, 0], zoom: 1.0 },
  // 17 -> fin beat 17 / inicio beat 18: plano 3/4 mostrando el enganche del anillo -> leva -> uña -> trinquete!
  { pos: [X_R + 6.2, 2.35, 3.6], obj: [X_R + 1.05, 1.95, 0], zoom: 1.0 },
  // 18 -> fin beat 18 / inicio beat 19: travelling al auto inclinado en la subida empinada
  { pos: [X_A + 2.0, 3.5, 11.4], obj: [X_A, 2.4, 0], zoom: 1.0 },
  // 19 -> fin beat 19 / inicio beat 20: regreso al retractor inclinado por gravedad
  { pos: [X_R + 5.5, 2.45, 4.9], obj: [X_R + 0.84, 1.92, 0.12], zoom: 1.0 },
  // 20 -> fin beat 20 / inicio beat 21: ligero retiro mostrando cómo se destraba al soltar
  { pos: [X_R + 6.4, 2.8, 5.8], obj: [X_R + 0.84, 2.1, 0.08], zoom: 1.0 },
  // 21 -> fin beat 21 / inicio beat 22: travelling hacia los 3 primos mecánicos en la pradera
  { pos: [X_P + 1.0, 3.7, 13.4], obj: [X_P, 1.6, 0], zoom: 1.0 },
  // 22 -> fin beat 22 / inicio beat 23: regreso panorámico al retractor ensamblándose en vivo
  { pos: [X_R + 3.2, 3.5, 9.8], obj: [X_R + 0.15, 2.2, 0], zoom: 1.0 },
  // 23 -> fin beat 23 / inicio beat 24: plano 3/4 frontal de la demostración final sin electricidad
  { pos: [X_R + 2.4, 3.2, 9.0], obj: [X_R + 0.2, 2.15, 0], zoom: 1.0 },
  // 24 -> fin beat 24: plano general cálido de cierre con personaje, hormiguita y fondo desenfocado
  { pos: [X_R + 0.5, 3.5, 11.6], obj: [X_R + 0.45, 2.05, 0], zoom: 1.0 },
];

export function obtenerTramoCamara(indiceBeat1a24) {
  return {
    inicio: POSES_CAMARA[indiceBeat1a24 - 1],
    fin: POSES_CAMARA[indiceBeat1a24],
  };
}
