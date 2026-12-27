// Expresiones de las dos (y de la científica, que solo usa ojos y cejas): estados con nombre que se mezclan entre sí.
// Uso: persona.expresar(cara('orgullo')) · cara('furia', { mira: [0.5, 0] }) · entre('burla', 'golpe', k) · caeSonrisa(k) para la parte 09.
// Cada estado trae `cabeza` (inclinación que lo acompaña); posar({ cabeza: CARAS.orgullo.cabeza, cara: cara('orgullo') }).
const BASE = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abajo: 0, boca: 0, ancho: 0.06, abreBoca: 0, arriba: 0.5, ladeo: 0, linea: 0, dientes: 0, mira: [0, 0], luz: 0.2, pomulo: 0, inflar: 0, rubor: 0, arruga: 0, nariz: 0, lengua: 0 };
export const CARAS = {
  neutra: { linea: 1, boca: 0.15 },
  furia: { enojo: 1.05, ceja: -0.75, abre: 0.80, abajo: 0.40, boca: -0.75, ancho: 0.092, abreBoca: 0.105, arriba: 0.42, dientes: 1.35, arruga: 0.7, rubor: 0.55, cabeza: [0.06, 0, 0] },
  orgullo: { ceja: 0.55, abre: 0.46, abajo: 0.30, boca: 0.80, ancho: 0.082, linea: 1, pomulo: 0.8, mira: [0, -0.10], cabeza: [-0.20, 0, 0.05] },
  asco: { enojo: 0.10, pena: 0.80, ceja: -0.15, cejaI: 0.40, abre: 0.43, abajo: 1.05, boca: -1.30, ladeo: 0.9, ancho: 0.098, abreBoca: 0.115, arriba: 0.60, dientes: 1.1, arruga: 1.9, nariz: 1, lengua: 1, pomulo: 1, cabeza: [-0.24, 0.10, -0.20] },
  burla: { ceja: 0.10, cejaI: 0.85, enojo: 0.35, abre: 0.60, abajo: 0.50, boca: 0.85, ladeo: 1.5, ancho: 0.092, linea: 1, pomulo: 0.9, mira: [0.35, 0], cabeza: [0.02, 0, 0.12] },
  maldad: { ceja: -0.05, enojo: 0.70, abre: 0.66, abajo: 0.62, boca: 1.10, ancho: 0.112, abreBoca: 0.040, arriba: 0.25, dientes: 2.3, pomulo: 1, cabeza: [0.14, 0, 0] },
  risa: { ceja: 0.50, abre: 0.24, abajo: 1.15, boca: 1.10, ancho: 0.112, abreBoca: 0.085, arriba: 0.12, dientes: 1, pomulo: 1.1, rubor: 0.3, cabeza: [-0.10, 0, 0.06] },
  risa_aguantada: { ceja: 0.65, pena: 0.75, abre: 0.62, abajo: 1.0, boca: 0.95, ancho: 0.056, linea: 1.2, inflar: 1.55, pomulo: 0.5, rubor: 0.95, mira: [0.45, 0], cabeza: [0.08, 0, 0.05] },
  riendose: { ceja: 0.40, abre: 0.74, abajo: 0.72, boca: 1.10, ancho: 0.114, abreBoca: 0.062, arriba: 0.14, dientes: 1.1, pomulo: 1, mira: [0, 0], cabeza: [-0.05, 0, 0.06] },
  sonrisa_caida: { ceja: 0.40, abre: 0.98, abajo: 0.10, boca: -0.30, ancho: 0.060, abreBoca: 0.034, arriba: 0.35, dientes: 0.5, pomulo: 0, cabeza: [0, 0, 0.03] },
  golpe: { ceja: 0.15, pena: 1.15, abre: 1.10, abajo: 0, boca: -0.90, ancho: 0.066, abreBoca: 0.040, arriba: 0.45, luz: 0.75, cabeza: [0.05, 0, 0] },
  verguenza: { ceja: 0.05, pena: 1.10, abre: 0.56, abajo: 0.15, boca: -0.85, ladeo: 0.9, ancho: 0.058, linea: 1, rubor: 1.15, mira: [0.50, -0.42], cabeza: [0.20, 0.10, -0.08] },
  alivio: { ceja: 0.40, pena: 0.55, abre: 0.06, abajo: 0, boca: 0.75, ancho: 0.050, abreBoca: 0.040, arriba: 0.45, pomulo: 0.35, cabeza: [-0.12, 0, 0] },
  risa_nerviosa: { ceja: 0.35, pena: 1.0, abre: 1.0, abajo: 0.42, boca: 0.85, ancho: 0.106, abreBoca: 0.044, arriba: 0.45, dientes: 2.5, pomulo: 0.8, rubor: 0.7, mira: [0.42, 0.05], cabeza: [0.05, 0, 0.08] },
  susto: { ceja: 0.80, pena: 0.40, abre: 1.10, boca: -0.30, ancho: 0.048, abreBoca: 0.075, luz: 0.6 },
  duda: { ceja: 0.10, cejaI: 0.75, pena: 0.35, abre: 0.92, boca: -0.45, ladeo: 1.2, ancho: 0.050, linea: 1, cabeza: [0.02, 0, 0.14] },
};
const mez = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const cara = (nombre, extra = {}) => { const { cabeza, ...c } = CARAS[nombre]; return { ...BASE, ...c, ...extra }; };
export const cabezaDe = (nombre) => CARAS[nombre].cabeza || [0, 0, 0];
/** Mezcla dos estados (nombres o caras ya hechas). */
export const entre = (a, b, k) => { const A = typeof a === 'string' ? cara(a) : a; const B = typeof b === 'string' ? cara(b) : b; return Object.fromEntries(Object.keys(BASE).map((q) => [q, mez(A[q], B[q], k)])); };
const CEJAS = ['ceja', 'pena', 'enojo', 'cejaI', 'cejaD'];
/** Parte 09, k de 0 a 1: riéndose → se cae la boca (0–0,35) → se caen las cejas (0,35–0,65) → baja la vista a su plato (0,72–1). */
export function caeSonrisa(k, plato = [0.02, -0.50]) {
  const b = suave(0.02, 0.34, k); const c = suave(0.36, 0.64, k); const m = suave(0.72, 0.96, k); const e = entre(entre('riendose', 'sonrisa_caida', b), 'golpe', c); if (c === 0) for (const q of CEJAS) e[q] = cara('riendose')[q];
  e.mira = mez([0, 0], plato, m); e.abre += -0.16 * m; return { cara: e, cabeza: mez(mez(cabezaDe('riendose'), cabezaDe('golpe'), b), [0.20, 0, 0], m) };
}
