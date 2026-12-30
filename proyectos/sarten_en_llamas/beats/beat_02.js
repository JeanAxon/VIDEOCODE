// 02 · «Carmen fríe las papas que su nieto no prueba desde hace un año.» Ternura: ella cocina para alguien y ese alguien la mira con ilusión.
import { beat, toma, pasos, actua, foco, suave, mez, lim } from '../utileria/escena.js';
import { FRENTE } from './beat_01.js';
import { crearEspatula, remueve, tapaRecostada } from '../utileria/prop_b02.js';

const O = Math.PI / 2, FUEGO = 0.45; // media llama: el 03 la sube
/** El nieto sentado, un poco adelantado, sin mochila puesta. */
export function sentado(C, u, o) { const s = C.casa.sitio(C.P.nieto); C.A.sienta(C.nieto, u + 6, { ...s, en: [s.en[0], s.en[1] - 0.07], ...o, luego: (o.luego || []).map((m) => ({ ...m, t: m.t + 6 })) }); }
/** Palma sobre el borde de la mesa. x: metros de la casa. */
export const enMesa = (C, x, z = -1.70) => ({ en: C.W(x, 0.775, z), dedos: [0, -0.08, -1], palma: [0, -1, 0.05], pose: 'apoyada' });

export default beat('beat_02', (C) => {
  const { A, carmen, nieto, W } = C, cara = (n) => A.cara(n), pala = crearEspatula(); A.pieza(pala.grupo);
  const cocina = (t, o) => { C.preparar({ t, estufa: FUEGO, sarten: { hervor: 0.9 }, tapa: tapaRecostada(C), ver: [pala], ...o }); };
  return { caras: () => [carmen, nieto], rotulo: [[0, 1.3, 'MINUTOS<br>ANTES']], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: mismo encuadre del 1; la llama se recoge y quedan papas doradas
      C.situar(); const q = { en: C.piso([-4.10, -4.22]), giro: -O }, v = 1 - suave(0, 0.42, u);
      cocina(t, { personas: ['carmen'], fuego: v > 0.001 ? { intensidad: 0.9 * v, humo: 0.3 * v } : null, naranja: { en: W(-5.0, 1.55, -3.75), fuerza: 0.75 } }); remueve(C, pala, t);
      actua(carmen, u + 2, { ...q, cara: cara('tierno'), ve: C.aceite(), inclina: 0.10, cabeza: [0.04, 0, 0.05 * Math.sin(u * 3)], manoD: pala.mano(carmen, q.giro) });
      const c = toma(u, [[0, [-5.40, 1.50, -3.62], [-4.36, 1.20, -4.34], FRENTE.fov], [1.15, [-5.33, 1.66, -3.60], [-4.40, 1.17, -4.32], FRENTE.fov - 1]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.12, { tipo: 'PM' }, (t, u) => { // B: lo mira por encima del hombro y sonríe
      C.situar(); const q = pasos(carmen, u, [[-0.46, [-4.10, -4.22], -1.30], [0.14, [-4.19, -4.20], -0.22], [3, [-4.19, -4.20], -0.22]]), n = W(-1.98, 1.02, -1.42);
      cocina(t); remueve(C, pala, t, [0.22, 1, 0.12]); sentado(C, u, { cara: cara('feliz') });
      actua(carmen, u, { ...q, cara: cara('tierno'), ve: C.aceite(), inclina: 0.03, manoD: pala.mano(carmen, q.giro) }, [{ t: 0, d: 0.2, cara: cara('tierno'), ve: n, cabeza: [0, 0, 0.13] }, { t: 0.40, d: 0.3, cara: { ...cara('feliz'), abre: 1.15 }, ve: n, cabeza: [-0.03, 0, 0.17] }]);
      const c = toma(u, [[0, [-3.32, 1.46, -2.72], [-4.18, 1.24, -4.16], 44], [0.95, [-3.40, 1.45, -2.86], [-4.17, 1.26, -4.16], 41]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [2.04, { tipo: 'PM' }, (t, u) => { // C: lo que ella ve: recién llegado, huele con los ojos cerrados y se le abre la sonrisa
      C.situar('mesa'); cocina(t, { centro: 'mesa', frutero: false }); const olfatea = Math.max(0, Math.sin(u * 13)) * (1 - suave(0.5, 0.62, u)), F = cara('feliz');
      A.gente(carmen, u + 2, [{ en: C.piso([-4.08, -4.18]), giro: -0.2, cara: cara('tierno'), ve: nieto }]);
      sentado(C, u, { cara: { ...cara('alivio'), abre: 0 }, luego: [{ t: -0.4, d: 0.2, cabeza: [-0.26, 0, 0], inclina: -0.05, manoI: enMesa(C, -2.12), manoD: enMesa(C, -1.84) }, { t: 0.66, d: 0.24, cara: F, cabeza: [0.02, 0, 0.10], inclina: 0.14 }, { t: 1.12, d: 0.22, cara: { ...F, abre: 1.08 }, cabeza: [-0.06, 0, -0.10], inclina: 0.18 }] });
      nieto.mirar?.(W(-4.05, 1.40, -4.15), { k: suave(0.60, 0.80, u) });
      const c = toma(u, [[0, [-3.02, 1.22, -2.74], [-1.99, 0.965 + 0.006 * olfatea, -1.42], 37], [1.55, [-2.80, 1.17, -2.46], [-1.948, 0.995, -1.474], 39]]); C.camaraEn(c.de, c.a, c.fov, nieto); void lim; void foco;
    }],
  ] };
});
