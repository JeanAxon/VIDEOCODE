// Beat 2 · la cámara persigue la grieta, entra por ella sin corte y baja hasta la varilla oxidada.
// El macro está metido a escala dentro del muro de la sala: no hay cambio de mundo, solo una cámara que avanza.
import { armarBeat, ver, dura, acercar } from '../utileria/montaje.js';
import { viaje, curva } from '../utileria/animar.js';
import { lim, mez, suave } from '../utileria/malla.js';
import { ZC, ENTRADA_Y, ESC_SALA } from '../utileria/sala.js';
import { sala, FIN_01 } from './beat_01.js';

// la varilla queda a la derecha: a la izquierda cabe el título sin pisarla
export const FIN_02 = [[-0.08, 0.10, 3.0], [-0.33, 0, -0.15], 40];
export const beat02 = armarBeat('beat_02', (w) => [{ texto: 'HAY|ÓXIDO', x: 200, y: 150, px: 84, de: w('varilla') + 0.1, a: 5.6 }], (t, w, cam) => {
  const T1 = dura('beat_01'); const a = 1.30; const b = w('varilla') - 0.05; const D1 = 3.7; const s = ESC_SALA; const g = sala(T1 + t, t, ['macro']); const m = ver(['sala', 'macro'], 0.27)[1];
  const gx = g.columna.centro(ENTRADA_Y); const M = [gx, ENTRADA_Y, ZC - 0.08 - 10.3 * s]; m.colocar(M, s); const D0 = 1.0 - M[2]; let P; let Q; let F; let giro = 0;
  if (t < a) { [P, Q, F] = viaje(t, [[-0.05, ...FIN_01], [a + 0.12, [gx + 0.08, 3.05, 0.95], [gx, 3.52, ZC], 40]]); }
  else if (t < b) {
    const k = curva((t - a) / (b - a)) * 0.55 + suave((t - a) / (b - a)) * 0.45; const D = acercar(D0, D1 * s, k); const fr = lim((D - D1 * s) / (D0 - D1 * s)); const off = fr ** 1.7; const loc = 1 - lim((D / s - D1) / 5); P = [gx + 0.08 * off - 0.35 * s * suave(loc), ENTRADA_Y - 0.50 * off - 0.10 * s * suave(loc), M[2] + D]; Q = [gx, ENTRADA_Y - 0.03 * off, mez(M[2], ZC, off)]; Q[0] -= 0.10 * s * suave(loc); F = 40 + 6 * Math.sin(Math.PI * lim(k)) + 2 * k; giro = 0.10 * Math.sin(Math.PI * k);
  } else { const [p, q, f] = viaje(t, [[b, [-0.35, -0.10, D1], [-0.10, 0, 0], 42], [b + 0.9, [-0.24, 0.02, 3.25], [-0.28, 0, -0.1], 41], [dura('beat_02'), ...FIN_02]]); P = m.enMundo(p); Q = m.enMundo(q); F = f; }
  const hondo = ZC - P[2]; const luz = 1 - suave((hondo + 0.02) / 0.5); if (hondo > 0.62) ver(['macro'], 0.10); else { ver(['sala', 'macro'], mez(0.10, 0.27, luz)); g.atenuar(luz); }
  const c = cam(P, Q, F, giro, 0.010 * (1 - suave((t - a) / 0.8)), hondo > -0.6 ? 0.002 : 0.02); m.poner({ intensidad: mez(0.55, 1, 1 - luz), deSala: luz * suave((hondo + 1.2) / 1.0), camara: c, costra: t > b - 0.4 ? t - w('óxido') - 0.04 : null });
});
