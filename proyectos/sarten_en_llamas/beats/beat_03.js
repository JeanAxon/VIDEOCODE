// 03 · «Lo ve hambriento y entonces aparta la tapa y sube el fuego.» Su prisa nace de verlo así; el público aprende dónde quedan la tapa y la perilla.
import { beat, toma, pasos, actua, acerca, desvio, suave, mez } from '../utileria/escena.js';
import { manoTapa, manoPerilla } from '../utileria/agarres.js';
import { tapaRecostada } from '../utileria/prop_b02.js';
import { sentado } from './beat_02.js';

const TOMA = 1.52, POSA = 2.23, GIRA = 2.63, O = Math.PI / 2; // POSA y GIRA: el «clanc» y el clic del guion

export default beat('beat_03', (C) => {
  const { A, carmen, nieto, W, P } = C, cara = (n) => A.cara(n);
  const barriga = (l, u) => ({ loc: true, en: [l * 0.075 + 0.022 * Math.cos(u * 9 + l), 0.13 + 0.022 * Math.sin(u * 9 + l), 0.205], dedos: [-l, -0.10, 0.12], palma: [0, 0.05, -1], pose: 'apoyada', codo: [l, -0.5, -0.1] });
  return { caras: () => [carmen, nieto], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: lo que ella ve desde la estufa: él se soba la barriga vacía y se desinfla
      C.situar('mesa'); C.preparar({ t, centro: 'mesa', personas: ['nieto'], sillas: { silla2: 0.5 }, estufa: 0.45 });
      sentado(C, u, { cara: cara('cansado'), luego: [{ t: -0.5, d: 0.3, manoI: barriga(1, u), manoD: barriga(-1, u), cabeza: [0.20, 0, 0.06], inclina: 0.02 }, { t: 0.36, d: 0.40, cara: cara('triste'), manoI: barriga(1, u), manoD: barriga(-1, u), cabeza: [-0.04, 0, 0.22], inclina: 0.16 }] }); nieto.mirar?.(W(-4.05, 1.40, -4.15), { k: suave(0.50, 0.74, u) });
      const c = toma(u, [[0, [-4.14, 1.64, -4.06], [-2.02, 0.86, -1.24], 25], [1.16, [-4.02, 1.61, -3.92], [-2.00, 0.87, -1.24], 22]]); C.camaraEn(c.de, c.a, c.fov, nieto);
    }],
    [1.16, { tipo: 'PM' }, (t, u) => { // B: «ay, mi niño»: toma la tapa y la deja en primer término
      C.situar(); const g = u + 1.16, q = pasos(carmen, u, [[0.0, [-4.09, -4.10], -0.60], [0.30, [-4.17, -4.00], -1.20], [0.70, [-4.14, -3.82], -1.24], [1.10, [-4.14, -3.64], -1.26], [3, [-4.14, -3.64], -1.26]]), k = suave(TOMA - 0.24, TOMA, g), va = suave(TOMA + 0.06, POSA, g), suelta = suave(POSA + 0.02, POSA + 0.2, g);
      const r = tapaRecostada(C), T = W(P.tapa), fin = [T[0], T[1] + 0.009, T[2]], en = mez(r.en, fin, va); en[1] += 0.17 * Math.sin(Math.PI * Math.min(1, va * 1.0)) ** 0.8; en[0] += 0.07 * Math.sin(Math.PI * va);
      const tapa = { en, giro: 0.4 * va, ladea: [r.ladea[0] * (1 - suave(0, 0.35, va)) - 0.16 * Math.sin(Math.PI * va), 0.10 * Math.sin(Math.PI * va)] };
      C.preparar({ t, estufa: 0.45, sarten: { hervor: 0.9 }, tapa, personas: ['carmen'] });
      const cu = { ...q, cara: cara('preocupado'), ve: W(-1.98, 1.0, -1.42), inclina: 0.06 + 0.20 * k + 0.07 * va }, mas = [{ t: 0.24, d: 0.2, cara: cara('preocupado'), ve: C.tapa.pomo() }, { t: 1.12, d: 0.14, cara: cara('determinado'), ve: W(P.perilla) }];
      actua(carmen, u, cu, mas); const m = manoTapa(carmen, C.tapa, { lado: 'I', codo: [0.2, -0.6, 0.7] }), agarre = k * (1 - suelta); actua(carmen, u, { ...cu, manoI: acerca(carmen, 'I', m, agarre, 0.05) }, mas);
      if (agarre > 0.999) { const d = desvio(carmen, 'I', m); if (va > 0.02 && va < 0.98) C.tapa.poner({ ...tapa, en: en.map((v, i) => v + d[i]) }); }
      const c = toma(u, [[0, [-4.60, 1.42, -2.22], [-4.34, 1.20, -3.92], 50], [0.5, [-4.60, 1.41, -2.22], [-4.36, 1.16, -3.86], 50], [1.3, [-4.62, 1.36, -2.14], [-4.40, 1.05, -3.70], 50]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [2.42, { tipo: 'PD' }, (t, u) => { // C: la perilla gira y la corona azul crece
      C.situar(); const g = u + 2.42, sube = suave(GIRA - 0.05, GIRA + 0.56, g), k = 0.45 + 0.55 * sube, q = C.lugar('carmenPerilla');
      C.preparar({ t, estufa: k, sarten: { hervor: 0.9 + 0.1 * sube, quema: 0.06 * sube }, personas: ['carmen'] });
      actua(carmen, u + 2, { ...q, cara: cara('determinado'), ve: W(P.perilla), manoD: manoPerilla(carmen, C.perilla, k, { suelta: 0.9 * (1 - suave(0, 0.16, u)) + 0.8 * suave(1.02, 1.38, u) }) });
      const c = toma(u, [[0, [-3.36, 1.20, -4.28], [-4.56, 0.87, -4.175], 48], [1.45, [-3.42, 1.19, -4.30], [-4.56, 0.88, -4.18], 46]]); C.camaraEn(c.de, c.a, c.fov); void O;
    }],
  ] };
});
