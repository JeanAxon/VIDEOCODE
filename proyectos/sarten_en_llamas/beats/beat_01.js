// 01 · «Para quemar tu cocina basta con que corras a salvarla con agua.» El instante del beat 7 contado por adelantado: se corta antes de verter.
import { beat, toma, pasos, conJarra, correConJarra, suave, golpe, mez } from '../utileria/escena.js';

const O = Math.PI / 2, QUEMA = { quema: 0.85, hervor: 0.9 };
/** Encuadre que comparte con el 7: delante del sartén, Carmen de tres cuartos detrás de la llama. */
export const FRENTE = { de: [-5.42, 1.40, -3.62], a: [-4.34, 1.17, -4.36], fov: 50 };
/** Carmen a un brazo del sartén; el pico queda sobre el borde cercano. k 0..1: cuánto adelanta e inclina la jarra. */
export const vertiendo = (k) => ({ d: mez(0.29, 0.355, k), y: mez(1.03, 1.10, k), inclina: 0.52 * k });

export default beat('beat_01', (C) => {
  const { A, carmen } = C, cara = (n) => A.cara(n);
  return { caras: () => [carmen], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: ya arde y ella ya viene del fregadero con la jarra llena, asustada, a pasos cortos y rápidos
      C.situar(); const q = pasos(carmen, u, [[-0.16, [-3.46, -5.06], -0.86], [0.22, [-3.56, -4.98], -0.84], [0.60, [-3.66, -4.89], -0.82], [0.98, [-3.77, -4.79], -0.82], [1.36, [-3.88, -4.69], -0.82], [1.74, [-3.99, -4.59], -0.82]], { alza: 0.10 });
      C.preparar({ t, fuego: { intensidad: 0.86 + 0.14 * suave(0, 0.3, u), salto: 0.32 * golpe(u, -0.05, 0.12, 0.1, 0.5), humo: 0.5 }, sarten: QUEMA, estufa: 1, personas: ['carmen'], jarra: null });
      conJarra(u, q, { d: 0.30, y: 0.95 + 0.012 * Math.sin(u * 18.5), gira: 0.55, ola: 0.34 * Math.sin(u * 13 + 0.8) }, { cara: cara('susto'), ve: C.aceite(), inclina: 0.16 });
      const c = toma(u, [[0, [-5.12, 1.27, -3.66], [-4.087, 1.235, -4.748], 38], [1.68, [-5.13, 1.29, -3.60], [-4.11, 1.235, -4.70], 38]], { golpe: golpe(u, 0, 0.05, 0.05, 0.25) }); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.66, { tipo: 'PM' }, (t, u) => { // B: corre hacia nosotros
      C.situar(); C.preparar({ t, fuego: { intensidad: 1, humo: 0.25 }, sarten: QUEMA, estufa: 1, personas: ['carmen'], brillo: 1.3, naranja: { en: C.W(-4.55, 1.25, -3.75), fuerza: 1.5 * (0.9 + 0.1 * Math.sin(t * 24)) } });
      correConJarra(u, { de: [-2.20, -4.70], a: [-4.02, -4.34], ritmo: 1.9, t0: -0.12 }, cara('susto'), { d: 0.31, y: 1.05 });
      const x = mez(-2.45, -3.9, suave(-0.2, 1.1, u)), c = toma(u, [[0, [-5.02, 1.36, -4.02], [x, 1.16, -4.50], 46], [1.00, [-5.10, 1.38, -4.02], [x, 1.22, -4.42], 50]], { pulso: 0.010, golpe: 0.5 }); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [2.66, { tipo: 'PM' }, (t, u) => { // C: frena a un brazo y la jarra se inclina sobre las llamas. Corte antes de que caiga
      C.situar(); const q = pasos(carmen, u, [[-0.16, [-3.78, -4.36], -O], [0.26, [-4.04, -4.33], -O], [1.2, [-4.04, -4.33], -O]]), k = suave(0.24, 1.08, u);
      C.preparar({ t, fuego: { intensidad: 1, humo: 0.35, salto: 0.12 * golpe(u, 0.6, 0.2, 0.1, 0.3) }, sarten: QUEMA, estufa: 1, personas: ['carmen'], brillo: 1.2 });
      conJarra(u, q, { ...vertiendo(k), ola: 0.55 * Math.cos(u * 15) * Math.exp(-u * 2.6), cae: u > 0.86 ? u - 1.24 : null }, { cara: cara('susto'), ve: C.aceite(), inclina: 0.10 + 0.10 * golpe(u, 0.02, 0.18, 0, 0.35) }, [{ t: 0.42, d: 0.35, cara: cara('susto'), inclina: 0.13 }]);
      const c = toma(u, [[0, FRENTE.de, FRENTE.a, 53], [1.21, FRENTE.de, FRENTE.a, FRENTE.fov - 3]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
});
