// 05 · «Se voltea por la sal y el sartén se prende a su espalda.» El público ve la llama antes que ella.
import { beat, toma, pasos, actua, acerca, desvio, suave, golpe, mez, lim } from '../utileria/escena.js';
import { manoVertical } from '../utileria/agarres.js';

const PRENDE = 2.37, HUMO = (k) => ({ cantidad: 0.9, ancho: 0.055, tono: 0.5 - 0.2 * k }); // PRENDE: el «fuuum» del guion
const llama = (t) => { const s = t - PRENDE; return s < 0 ? { intensidad: 0, humo: HUMO(0) } : { intensidad: 0.30 * suave(0, 0.10, s) + 0.65 * suave(0.12, 0.75, s), salto: 0.75 * golpe(s, 0.02, 0.12, 0.04, 0.35), humo: 0.45, brillo: 3 }; };

export default beat('beat_05', (C) => {
  const { A, carmen, nieto, W, P } = C, cara = (n) => A.cara(n), base = (t, o) => ({ t, centro: 'mesa', sarten: { quema: 0.55 + 0.1 * lim(t / 3), hervor: 1 }, estufa: 1, fuego: llama(t), ...o });
  const niño = (u, c, mas = []) => { const q = C.casa.sitio(P.nieto); A.sienta(nieto, u + 6, { ...q, cara: cara(c), luego: mas }); };
  const conSal = (u, q, sube, gira = 0) => { const s = Math.sin(q.giro), c = Math.cos(q.giro), en = [q.en[0] + s * 0.30 - c * 0.13, sube, q.en[1] + c * 0.30 + s * 0.13]; return { en, giro: q.giro + gira, mano: () => manoVertical(carmen, 'D', en, q.giro) }; };
  const sigue = (s) => { const d = desvio(carmen, 'D', s.mano()); C.salero.grupo.position.set(s.en[0] + d[0], s.en[1] + d[1], s.en[2] + d[2]); };
  return { caras: () => [carmen, nieto], planos: [
    [0, { tipo: 'PG' }, (t, u) => { // A: deja la estufa, dos pasos a la mesa y toma el salero
      C.situar('mesa'); const mesa = W(P.salero), k = suave(0.50, 0.98, u), alza = suave(1.10, 1.42, u), en = [mesa[0] - 0.05 * alza, mesa[1] + 0.20 * alza, mesa[2] - 0.05 * alza];
      C.preparar(base(t, { salero: { en, giro: 0.3 } })); niño(u, 'feliz');
      const via = { de: C.piso([-4.06, -4.12]), a: C.piso([-3.27, -2.28]), t0: -0.22, t1: 0.92, ritmo: 'prisa', giro0: -0.2, giro1: 0.72 }, f = cara('tierno'); A.camina(carmen, u, via, f);
      if (k > 0) A.camina(carmen, u, { ...via, manoD: acerca(carmen, 'D', manoVertical(carmen, 'D', en, 0.72), k) }, f);
      const c = toma(u, [[0, [-2.92, 1.50, -0.30], [-3.66, 1.10, -3.0], 48], [1.42, [-2.96, 1.46, -0.52], [-3.52, 1.10, -2.8], 46]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.42, { tipo: 'PM' }, (t, u) => { // B: ella sonríe de frente; detrás de su hombro nace la llama
      C.situar('mesa'); const q = pasos(carmen, u, [[-0.2, [-3.27, -2.34], 0.52], [0.34, [-3.26, -2.32], 0.22], [2, [-3.26, -2.32], 0.22]]), s = conSal(u, q, 1.12 + 0.03 * Math.sin(u * 5) + 0.05 * suave(0, 0.4, u), 0.25 * Math.sin(u * 7)), arde = suave(PRENDE + 0.05, PRENDE + 0.4, t);
      C.preparar(base(t, { salero: s, naranja: { en: W(-3.72, 1.62, -2.74), fuerza: 1.1 * arde * (0.88 + 0.12 * Math.sin(t * 25)) } })); niño(u, 'feliz');
      actua(carmen, u, { ...q, cara: cara('tierno'), ve: W(-2.55, 1.18, -0.9), cabeza: [0, 0, 0.05 * Math.sin(u * 2.2)], manoD: s.mano() }, [{ t: 0.35, d: 0.4, cara: cara('feliz') }]); sigue(s);
      const c = toma(u, [[0, [-2.72, 1.50, -0.12], [-3.58, 1.22, -2.72], 36], [1.30, [-2.76, 1.50, -0.20], [-3.62, 1.21, -2.76], 35]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [2.74, { tipo: 'PP' }, (t, u) => { // C: el naranja le llega a la cara, la sonrisa se cae y gira
      C.situar('mesa'); const q = pasos(carmen, u, [[0.26, [-3.26, -2.32], 0.22], [0.62, [-3.24, -2.30], -0.90], [1.0, [-3.22, -2.28], -1.6]], { primero: 1 }), s = conSal(u, q, 1.17 - 0.10 * suave(0.1, 0.4, u));
      C.preparar(base(t, { salero: s, naranja: { en: W(-3.86, 1.55, -2.05), fuerza: 1.5 * suave(-0.05, 0.22, u) * (0.88 + 0.12 * Math.sin(t * 25)) } })); niño(u, 'susto');
      actua(carmen, u, { ...q, cara: cara('feliz'), ve: W(-2.6, 1.30, -1.0), manoD: s.mano() }, [{ t: 0.12, d: 0.16, cara: cara('duda'), ve: W(-3.9, 1.35, -1.5) }, { t: 0.30, d: 0.2, cara: cara('susto'), ve: C.aceite() }]); sigue(s);
      const c = toma(u, [[0, [-3.06, 1.45, -1.14], [-3.30, 1.36, -2.32], 38], [0.62, [-3.12, 1.45, -0.98], [-3.17, 1.35, -2.32], 40]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [3.36, { tipo: 'PP' }, (t, u) => { // D: el nieto lo ve
      C.situar('mesa'); const q = pasos(carmen, u, [[-1, [-3.26, -2.36], -1.7], [0, [-3.26, -2.36], -2.3]]); C.preparar(base(t, { frutero: false, naranja: { en: W(-2.75, 1.35, -2.0), fuerza: 0.9 * (0.85 + 0.15 * Math.sin(t * 25)) } }));
      A.gente(carmen, u + 2, [{ ...q, cara: cara('susto'), ve: C.aceite() }]);
      A.sienta(nieto, u + 6, { ...C.casa.sitio(P.nieto), cara: cara('feliz'), luego: [{ t: 6.02, d: 0.16, cara: cara('susto'), inclina: -0.14 }] }); nieto.mirar?.(C.aceite(), { k: suave(-0.05, 0.12, u) });
      const c = toma(u, [[0, [-2.95, 1.16, -2.62], [-1.98, 1.02, -1.40], 34], [0.57, [-2.78, 1.16, -2.44], [-2.03, 1.03, -1.362], 36]]); C.camaraEn(c.de, c.a, c.fov, nieto);
    }],
  ] };
});
