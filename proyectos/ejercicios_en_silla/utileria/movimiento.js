// La ronda entera como función del segundo global (tiempos de `direccion.md`). Sin estado: cualquier segundo se dibuja solo.
import { brazos } from './esqueleto.js';
export const DURACION = 1099 / 30;
export const suave = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Arranque y frenado suaves con velocidad pareja en medio (para brazos y tobillos). */
export const pareja = (x, r = 0.3) => {
  const k = Math.max(0, Math.min(1, x)); const rampa = (d) => { const u = d / r; return (r * (u ** 3 - u ** 4 / 2)) / (1 - r); };
  if (k < r) return rampa(k); if (k > 1 - r) return 1 - rampa(1 - k); return (k - r / 2) / (1 - r);
};
// Recorrido de la mano según `alza`: con él los brazos avanzan por distancia, y la mano no corre más abajo que arriba.
const PASOS = 240; const camino = [0];
for (let i = 1; i <= PASOS; i++) camino.push(camino[i - 1] + brazos({ alza: i / PASOS }).punta.distanceTo(brazos({ alza: (i - 1) / PASOS }).punta));
const porMano = (x) => {
  const d = pareja(x, 0.24) * camino[PASOS]; if (d <= 0) return 0; if (d >= camino[PASOS]) return 1;
  const i = camino.findIndex((c) => c >= d); return (i - 1 + (d - camino[i - 1]) / (camino[i] - camino[i - 1])) / PASOS;
};
const NUNCA = 1e6;

// [empieza a subir, llega arriba, empieza a bajar, apoya]
const RODILLA = {
  der: [[-0.375, 0.375, 0.475, 1.45], [3.62, 4.34, 4.42, 5.2], [7, 7.72, 7.8, 8.7], [DURACION - 0.375, DURACION + 0.375, NUNCA, NUNCA + 1]],
  izq: [[5.25, 5.97, 6.05, 6.95], [8.75, 9.47, 9.55, 10.45], [34.48, 35.2, 35.3, 36.22]],
};
const EXTENSION = {
  der: [[11.1, 12.25, 12.65, 14.6], [22.96, 23.68, 25.55, 26.5]],
  izq: [[1.5, 2.35, 2.5, 3.4], [14.8, 15.85, 16.15, 17.75], [18.52, 19.22, 22.2, 22.92]],
};
const BRAZOS = [[26.65, 27.85, 28.2, 29.85], [30, 31.2, 31.55, 33.2]];
// [desde, hasta, valor al llegar]: -1 punta lejos, 1 hacia ti
const TOBILLO = {
  izq: [[19.6, 20.25, -1], [21, 21.45, 1], [21.45, 21.9, -1], [21.9, 22.35, 1], [22.35, 22.75, 0]],
  der: [[23.7, 24.17, -1], [24.17, 24.64, 1], [24.64, 25.11, -1], [25.11, 25.58, 1], [25.58, 26.1, 0]],
};

const gesto = (lista, t, curva = lista === BRAZOS ? porMano : suave) => lista.reduce((m, [a, b, c, d]) => Math.max(m, curva((t - a) / (b - a)) * curva(1 - Math.max(0, (t - c) / (d - c)))), 0);
// Se interpola en radianes (punta lejos -0,76, hacia ti 0,17) para que el tobillo gire a velocidad pareja al cruzar el centro.
const cadena = (lista, t) => {
  const giro = lista.reduce((v, [a, b, fin]) => (t <= a ? v : v + ((fin < 0 ? 0.76 : 0.17) * fin - v) * pareja((t - a) / (b - a))), 0);
  return giro / (giro < 0 ? 0.76 : 0.17);
};
/** El músculo se enciende 0,14 s antes de moverse y no se apaga hasta apoyar. */
const esfuerzo = (lista, t) => Math.max(gesto(lista, t + 0.14), gesto(lista, t) * 0.96);
// El talón se despega antes que la punta y al bajar llega primero la punta. [antes, hasta el máximo, despegue, llegada]
const talon = (lista, t, antes, sube, baja) => lista.reduce((m, [a, b, , d]) => Math.max(m,
  sube * suave((t - a + antes) / 0.24) * (1 - suave((t - a - 0.12) / (b - a - 0.12))),
  baja * suave((t - d + 0.5) / 0.32) * (1 - suave((t - d + 0.18) / 0.2))), 0);
// Los dedos sueltan el asiento antes de subir los brazos y lo agarran cuando la mano ya ha vuelto.
const suelta = (t) => suave((t - 26.4) / 0.26) * (1 - suave((t - 33.24) / 0.28));
const enPuntaTalon = (t) => t > 18.3 && t < 26.7;

function lado(l, t) {
  const rodilla = esfuerzo(RODILLA[l], t); const ext = esfuerzo(EXTENSION[l], t);
  const [ini, fin] = [TOBILLO[l][0][0], TOBILLO[l].at(-1)[1]];
  return {
    postura: { rodilla: gesto(RODILLA[l], t), extension: gesto(EXTENSION[l], t), tobillo: cadena(TOBILLO[l], t), talon: talon(RODILLA[l], t, 0.12, 0.3, 0.2) + talon(EXTENSION[l], t, 0, 0.2, 0.1) },
    zona: {
      cadera: rodilla, muslo: Math.max(rodilla, ext * (enPuntaTalon(t) ? 0.07 : 1)),
      pantorrilla: suave((t - ini + 0.14) / 0.35) * (1 - suave((t - fin + 0.45) / 0.45)) * (cadena(TOBILLO[l], t) < 0 ? 1 : 0.8),
      hombro: esfuerzo(BRAZOS, t),
    },
  };
}

const CAMARAS = {
  // A: arranque y cierre (la misma, para que el video enlace). M: marcha, un poco más lejos para dejar libre el aviso.
  A: { giro: 40, altura: 6, escala: 1, mira: [0.046, 0.79, 0.259] },
  M: { giro: 40, altura: 6, escala: 0.9, mira: [0.038, 0.682, 0.252] },
  // MI: la marcha desde su lado izquierdo (repetición 4), centrada para no acercar la cabeza al contador.
  MI: { giro: -40, altura: 6, escala: 0.9, mira: [0.029, 0.682, 0.195] },
  // AI: el cierre desde su lado izquierdo, al tamaño y altura de A y centrado como MI.
  AI: { giro: -40, altura: 6, escala: 1, mira: [0.029, 0.79, 0.195] },
  D: { giro: 57.3, altura: 6, escala: 1, mira: [0, 0.95, 0.27] },
  I: { giro: -57.3, altura: 6, escala: 1, mira: [0, 0.95, 0.27] },
  PI: { giro: -65, altura: 5, escala: 0.97, mira: [0, 0.94, 0.345] },
  PD: { giro: 65, altura: 5, escala: 0.97, mira: [0, 0.94, 0.345] },
  B: { giro: 20, altura: 6, escala: 0.66, mira: [-0.06, 1.09, 0.03] },
};
// [desde, hasta, cámara]; con la misma marca de tiempo es un corte (a medio fotograma, para que caiga siempre en el mismo)
const RECORRIDO = [[2.95, 3.65, 'M'], [261.5 / 30, 261.5 / 30, 'MI'], [327.5 / 30, 327.5 / 30, 'D'], [14.7, 14.7, 'I'], [17.75, 18.45, 'PI'], [688 / 30, 688 / 30, 'PD'], [25.93, 26.95, 'B'], [1002.5 / 30, 1002.5 / 30, 'AI'], [1086.5 / 30, 1086.5 / 30, 'A']];
export function camaraEn(t) {
  let c = CAMARAS.A;
  for (const [a, b, id] of RECORRIDO) {
    if (t < a) break;
    const n = CAMARAS[id]; const k = a === b ? 1 : suave((t - a) / (b - a)); const m = (x, y) => x + (y - x) * k;
    c = { giro: m(c.giro, n.giro), altura: m(c.altura, n.altura), escala: m(c.escala, n.escala), mira: c.mira.map((x, i) => m(x, n.mira[i])) };
  }
  return c;
}

export const estado = (t) => ({ der: lado('der', t), izq: lado('izq', t), alza: gesto(BRAZOS, t), alzaAnte: gesto(BRAZOS, t - 0.05), alzaMano: gesto(BRAZOS, t - 0.09), suelta: suelta(t), camara: camaraEn(t), respiro: Math.sin((2 * Math.PI * 9 * t) / DURACION) });
