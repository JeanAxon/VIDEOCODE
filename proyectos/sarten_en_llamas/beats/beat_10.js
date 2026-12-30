// 10 · «El fuego sigue dentro del sartén y ella desliza encima la tapa de metal.» La tapa entra plana por el borde cercano; el sartén no se mueve.
import { beat, toma, pasos, actua, acerca, foco, suave, golpe, mez, lim, dice } from '../utileria/escena.js';
import { manoTapa } from '../utileria/agarres.js';

const QUEMA = { quema: 1, hervor: 0.2 }, APOYA = 2.30, CIERRA = 3.73, POSA = 0.20, id = 'beat_10'; // APOYA y CIERRA: el roce y el «clanc» del guion · POSA: cuánto cubre al tocar el borde
/** Cuánto tapa en cada segundo: arranca con peso, corta las llamas y frena contra el borde. */
export const desliza = (t) => (t < APOYA ? POSA : POSA + (1 - POSA) * (0.42 * suave(APOYA, 3.0, t) + 0.58 * suave(2.85, CIERRA, t)));

export default beat(id, (C) => {
  const { A, carmen, W, P } = C, cara = (n) => A.cara(n);
  const conTapa = (u, q, extra) => { const b = { ...q, cara: cara('determinado'), ve: C.aceite(), ...extra }; actua(carmen, u + 2, b); return manoTapa(carmen, C.tapa, { hacia: q.giro + 0.10 - C.tapa.grupo.rotation.y }); };
  return { caras: () => [carmen], rotulo: [[dice(id, 'tapa'), 99, 'TAPA DE<br>METAL']], planos: [
    [0, { tipo: 'PD' }, (t, u) => { // A: la llama lame el borde por dentro; el foco pasa a la tapa y la manopla la toma
      C.situar(); const q = { en: C.piso([-4.17, -3.34]), giro: -1.62 }, k = suave(1.02, 1.52, u), alza = suave(1.56, 1.74, u), T = W(P.tapa); C.preparar({ t, fuego: { intensidad: 0.72 + 0.06 * Math.sin(u * 4), humo: 0.4 }, sarten: QUEMA, personas: ['carmen'], tapa: { en: [T[0], T[1] + 0.009 + 0.03 * alza, T[2]], giro: 0.4, ladea: [0, 0.10 * alza], puesta: true } });
      const m = conTapa(u, q, { inclina: 0.06 + 0.17 * k }); actua(carmen, u + 2, { ...q, cara: cara('determinado'), ve: C.aceite(), inclina: 0.06 + 0.17 * k, manoD: acerca(carmen, 'D', m, k, 0.17) }); C.enguantar();
      const c = toma(u, [[0, [-4.60, 1.12, -2.60], [-4.69, 0.99, -4.1], 37], [0.7, [-4.60, 1.12, -2.58], [-4.70, 0.97, -4.0], 37], [1.5, [-4.60, 1.20, -2.50], [-4.70, 0.92, -3.8], 39]]); C.camaraEn(c.de, c.a, c.fov); const f = suave(0.62, 1.12, u); foco(mez(1.75, 0.92, f), { zona: mez(0.35, 0.30, f), rango: 2.2, radio: 7 });
    }],
    [1.72, { tipo: 'PM' }, (t, u) => { // B: tapa por delante como escudo, medio paso y la apoya en el borde cercano
      C.situar(); const q = pasos(carmen, u, [[0, [-4.10, -3.66], -2.05], [0.52, [-4.17, -3.88], -2.18], [2, [-4.17, -3.88], -2.18]]), b = suave(0.05, APOYA - 1.72, u), Z = W(P.tapaCerrada), alto = [Z[0] + 0.12, Z[1] + 0.17, Z[2] + 0.44], toca = [Z[0] + 0.018 * (1 - POSA), Z[1] + 0.004 * Math.sin(Math.PI * POSA), Z[2] + 0.36 * (1 - POSA)];
      C.preparar({ t, fuego: { intensidad: 0.85, humo: 0.4 }, sarten: QUEMA, personas: ['carmen'], brillo: 1.2, tapa: t < APOYA ? { en: mez(alto, toca, b), giro: 0.4 * 0, ladea: [-0.42 * (1 - b), 0], puesta: true } : { desliza: desliza(t), puesta: true } });
      const cu = { inclina: 0.15 + 0.07 * b }, m = conTapa(u, q, cu); actua(carmen, u + 2, { ...q, cara: cara('determinado'), ve: C.aceite(), ...cu, cabeza: [-0.10, 0, 0], manoD: m }); C.enguantar();
      const c = toma(u, [[0, [-6.10, 1.44, -3.82], [-4.40, 1.17, -3.92], 50], [0.55, [-5.98, 1.43, -3.86], [-4.40, 1.16, -4.04], 47], [1.2, [-5.80, 1.42, -3.88], [-4.42, 1.15, -4.10], 45]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [2.92, { tipo: 'PD' }, (t, u) => { // C: detalle; la tapa se desliza y corta las llamas; queda la rendija naranja que late
      C.situar(); const q = pasos(carmen, u, [[-0.4, [-4.17, -3.88], -2.18], [0.7, [-4.17, -4.07], -2.10], [3, [-4.17, -4.07], -2.10]]), k = desliza(t), cierra = suave(CIERRA - 0.22, CIERRA, t), late = 0.80 + 0.20 * Math.sin((t - CIERRA) * 9), busca = suave(3.30, 3.58, t); // las lenguas ya buscan la rendija mientras la tapa cierra: el fuego no desaparece
      C.preparar({ t, fuego: { intensidad: 0.9 - 0.25 * cierra, humo: 0.35 * (1 - cierra), rendija: busca * late, asoman: busca * late * (1 - suave(CIERRA - 0.16, CIERRA + 0.04, t)) }, sarten: QUEMA, personas: ['carmen'], brillo: 1.2, tapa: { desliza: k, rendija: cierra * 0.9, puesta: true } });
      const cu = { inclina: 0.21 }, m = conTapa(u, q, cu); actua(carmen, u + 2, { ...q, cara: cara('determinado'), ve: C.aceite(), ...cu, cabeza: [-0.10, 0, 0], manoD: m }); C.enguantar();
      const c = toma(u, [[0, [-4.93, 1.27, -3.36], [-4.65, 1.01, -4.14], 41], [1.0, [-4.92, 1.24, -3.44], [-4.70, 1.01, -4.20], 39], [2.1, [-4.90, 1.21, -3.47], [-4.692, 0.995, -4.20], 38.5]], { golpe: 0.7 * golpe(t, CIERRA, 0.03, 0.03, 0.18) }); C.camaraEn(c.de, c.a, c.fov);
    }],
  ] }; void lim; void golpe;
});
