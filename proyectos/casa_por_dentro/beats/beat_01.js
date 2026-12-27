// Beat 1 · la sala tiembla, la pared se abre junto al niño y papá lo encierra en un abrazo; luego, el recibo del pintor.
import { armarBeat, ver } from '../utileria/montaje.js';
import { actuar, viaje, pulso } from '../utileria/animar.js';
import { NINO_ABRAZADO, PAPA_ABRAZA } from '../utileria/familia.js';

const N0 = [0.0, 0.905, -1.15]; const P0 = [-1.12, 1.27, -1.25];
const NINO = [
  { pos: N0, giro: -0.05, lado: 0.10, cabeza: [-0.12, 0.12, 0.10], pies: [[-0.20, 0.075, -1.10, -0.25], [0.20, 0.075, -1.12, 0.25]], cara: { ceja: 0.9, pena: 0.5, abre: 1.12, mira: [0.10, 0.22], abreBoca: 0.05, ancho: 0.045, boca: -0.3 }, manoI: { loc: true, en: [0.55, 0.42, 0.18], dedos: [0.8, 0.25, 0.4], palma: [0, -1, 0.2], pose: 'abierta', codo: [0.5, -0.8, -0.3] }, manoD: { loc: true, en: [-0.52, 0.36, 0.22], dedos: [-0.8, 0.2, 0.45], palma: [0, -1, 0.2], pose: 'abierta', codo: [-0.5, -0.8, -0.3] } },
  { t: 0.45, d: 0.5, lado: -0.12, cabeza: [-0.10, -0.25, -0.10], cara: { mira: [-0.25, 0.10], abreBoca: 0.035, pena: 0.8 } },
  // la pared se abre a su lado: salta hacia su papá con la boca abierta
  { t: 1.56, d: 0.26, pos: [-0.16, 0.88, -1.02], giro: 0.25, lado: 0.12, cabeza: [-0.05, 0.35, 0.12], pies: [[-0.34, 0.075, -0.94, 0.0], [0.06, 0.075, -1.00, 0.3]], cara: { ceja: 1.2, pena: 1, abre: 1.2, abajo: 0.2, mira: [0.42, -0.05], abreBoca: 0.13, ancho: 0.075, boca: -0.5, dientes: 0.6 } },
  { t: 1.95, d: 0.45, ...NINO_ABRAZADO },
];
const PAPA = [
  { pos: P0, giro: 0.35, inclina: 0.06, lado: 0.08, cabeza: [-0.10, 0.25, 0.04], pies: [[-1.36, 0.095, -1.20, 0.1], [-0.88, 0.095, -1.05, 0.5]], rodillas: [[0, 0.25, 1], [0.3, 0.25, 1]], cara: { ceja: 0.8, pena: 0.3, abre: 1.05, mira: [0.15, 0.25], abreBoca: 0.03, ancho: 0.06, boca: -0.3 }, manoI: { loc: true, en: [0.62, 0.42, 0.32], dedos: [0.5, 0.2, 0.85], palma: [0, -1, 0.1], pose: 'abierta', codo: [0.6, -0.7, -0.4] }, manoD: { loc: true, en: [-0.55, 0.30, 0.20], dedos: [-0.7, 0.1, 0.6], palma: [0, -1, 0.1], pose: 'abierta', codo: [-0.6, -0.7, -0.4] } },
  { t: 0.5, d: 0.45, lado: -0.06, cabeza: [0.16, 0.45, -0.05], cara: { mira: [0.30, -0.18], pena: 0.7, ceja: 1 } },
  // abre los brazos mientras cae de rodillas y los cierra cuando el niño ya está dentro
  { t: 1.62, d: 0.36, pos: [-1.12, 0.92, -1.36], giro: 0.45, inclina: 0.10, cabeza: [0.06, -0.10, -0.06], manoI: { loc: true, en: [0.62, 0.40, 0.62], dedos: [0.2, 0.1, 1], palma: [-1, 0, 0], pose: 'abierta', codo: [1, -0.3, 0], estira: 1.2 }, manoD: { loc: true, en: [-0.42, 0.42, 0.66], dedos: [0.2, 0.1, 1], palma: [1, 0, 0], pose: 'abierta', codo: [-1, -0.3, 0], estira: 1.2 } },
  { t: 2.02, d: 0.42, ...PAPA_ABRAZA },
];
/** La sala en el segundo t del temblor; t2 es el segundo del beat 2, cuando la grieta ya sube por la columna. */
export function sala(t, t2 = -1, conOtros = null) {
  const [g] = ver(['sala', ...(conOtros || [])], 0.27); g.poner(t, t2); const tr = (a) => 0.016 * Math.sin(t * 38 + a) * Math.exp(-t * 0.22); const juntos = t > 2.35 ? 0 : 1;
  actuar(g.nino, t, NINO, { parpadea: [1.2, 3.1], fase: 0.2, luego: (r) => ({ ...r, lado: r.lado + tr(0), cabeza: [r.cabeza[0] + tr(1), r.cabeza[1], r.cabeza[2] + tr(2) * 1.4] }) });
  actuar(g.papa, t, PAPA, { parpadea: [0.95, 2.9], fase: 0.2, luego: (r) => ({ ...r, lado: r.lado + tr(juntos * 3), cabeza: [r.cabeza[0] + tr(1), r.cabeza[1], r.cabeza[2]] }) });
  const v = { ventana: [-0.5, 1, 0.8], reflejo: 1.2 }; g.nino.brilloOjos(v); g.papa.brilloOjos(v); return g;
}
export const FIN_01 = [[1.40, 1.26, 2.05], [1.40, 1.24, -2.4], 40];
export const beat01 = armarBeat('beat_01', (w) => [{ texto: 'SE ABRIÓ|TU PARED', y: 150, px: 78, de: w('abre'), a: 3.35 }], (t, w, cam) => {
  sala(t); const [p, q, f] = viaje(t, [[0, [0.0, 1.5, 6.0], [-0.32, 2.05, -1.2], 40], [1.5, [-0.05, 1.6, 5.5], [-0.24, 2.0, -1.2], 40], [2.45, [-0.05, 1.62, 3.35], [-0.40, 1.76, -1.3], 40], [3.35, [0.0, 1.58, 3.1], [-0.38, 1.74, -1.3], 40], [4.35, [1.34, 1.32, 2.4], [1.36, 1.28, -2.4], 40], [5.24, ...FIN_01]]);
  cam(p, q, f, 0.03 * Math.sin(t * 1.3) * Math.exp(-t * 0.3), 0.030 * Math.exp(-t * 0.35) + 0.060 * pulso(t, 1.52, 0.6));
});
