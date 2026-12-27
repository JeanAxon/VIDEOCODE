// Beat 4 · salimos por la grieta a la calle, la casa se abre hasta dejar la columna, volvemos a entrar y el óxido revienta el concreto.
// El macro es la misma cara de la columna vista más cerca: misma grieta, misma varilla, mismo sitio.
import { armarBeat, ver, dura, acercar } from '../utileria/montaje.js';
import { curva, viaje, pulso } from '../utileria/animar.js';
import { lim, mez, suave } from '../utileria/malla.js';
import { HEROE } from '../utileria/casa.js';
import { ESCALA, sitioMacro } from '../utileria/columna.js';

const M = sitioMacro(HEROE); const CALLE = [4.4, 3.2, 25]; const MIRA = [0.30, 3.45, 0]; const CRUCE = 5.2 * ESCALA; const [hx, , hz] = HEROE; const CERCA = 4.6 * ESCALA; const DENTRO = { abre: 0, conCanada: false, vieja: true };
export const beat04 = armarBeat('beat_04', (w) => [{ texto: 'LA CASA|SE DESARMA', y: 150, px: 74, de: w('desarma') - 0.12, a: w('dejar') + 0.35 }], (t, w, cam) => {
  const tI = w('infló') - 0.02; const tF = w('dejar') - 0.10; const sale = 0.82; const vuelve = w('sola') + 0.35;
  let P; let Q; let F = 38; let D = 99;
  if (t < sale) { const k = suave(t / sale); D = acercar(2.2 * ESCALA, CALLE[2] - M[2], k); const fr = lim(D / (CALLE[2] - M[2])); P = [mez(M[0], CALLE[0], fr), mez(M[1], CALLE[1], fr), M[2] + D]; const q = fr ** 1.5; Q = [mez(M[0], MIRA[0], q), mez(M[1], MIRA[1], q), mez(M[2], MIRA[2], fr)]; }
  else if (t < vuelve) [P, Q, F] = viaje(t, [[sale, CALLE, MIRA, 38], [tF, [4.35, 3.15, 24.2], [0.42, 3.45, 0], 38], [vuelve, [hx + 0.75, 2.55, hz + 8.4], [hx, 2.45, hz], 38]]);
  else if (t < tI) { const k = curva((t - vuelve) / (tI - vuelve)); const D0 = hz + 8.4 - M[2]; D = acercar(D0, CERCA, k); const fr = (D - CERCA) / (D0 - CERCA); P = [M[0] + (hx + 0.75 - M[0]) * fr, M[1] + (2.55 - M[1]) * fr, M[2] + D]; Q = [M[0] + (hx - M[0]) * fr, M[1] + (2.45 - M[1]) * fr, mez(M[2], hz, fr)]; }
  if (t < tI) {
    // muy cerca, el interior de la grieta es el macro, con la misma varilla y la misma luz de la calle; la cara de la columna no cambia
    const cerca = D < CRUCE; const luz = t < sale ? lim((D - 2.2 * ESCALA) / (CRUCE * 0.9 - 2.2 * ESCALA)) : 1;
    const [casa, calle, x] = ver(['casa', 'calle', cerca ? 'macro' : 'familia'], mez(0.12, 0.30, luz)); casa.poner(t - 0.60, tF - 0.60); calle.poner(t); const c = cam(P, Q, F, 0, 0, cerca ? 0.012 : 0.03);
    if (!cerca) { x.poner(t); return; } casa.heroe.varilla.visible = false; calle.atenuar(luz); x.colocar(M, ESCALA); x.poner({ ...DENTRO, camara: c, tapas: 0, piel: false, intensidad: 1 - luz, calor: 0.6 }); return;
  }
  const u = t - tI; const tB = w('reventó') + 0.08 - tI; const inf = suave(u / tB); const k = u < tB ? 0 : 1 - (1 - lim((u - tB) / 0.85)) ** 2; const no = u < tB ? 0.5 - 0.5 * Math.cos(u * 16) : 0; const tie = u < tB ? 0.004 + inf ** 1.5 : 0; const luz = 1 - suave(u / 0.6);
  const [p, q, f] = viaje(u, [[0, [0, 0, 4.6], [0, 0, 0], 38], [tB, [0.35, 0.1, 3.7], [0, 0, 0], 40], [tB + 0.35, [0.3, 0.05, 4.3], [0, 0, 0], 40], [dura('beat_04') - tI, [0.0, 0.0, 3.7], [0, 0, -0.1], 40]]);
  const [m, calle] = ver(luz > 0 ? ['macro', 'calle'] : ['macro'], mez(0.12, 0.30, luz)); if (calle) { calle.poner(t); calle.atenuar(luz); } m.colocar(M, ESCALA); const c = cam(m.enMundo(p), m.enMundo(q), f, 0, (0.012 * tie + 0.07 * pulso(u, tB - 0.03, 0.45)) * ESCALA, 0.004);
  m.poner({ ...DENTRO, camara: c, intensidad: 1 - luz, tapas: k, tiembla: tie, infla: inf, noches: no * suave(u / 0.3), calor: 1 - suave(u / 0.7), polvo: u - tB });
});
