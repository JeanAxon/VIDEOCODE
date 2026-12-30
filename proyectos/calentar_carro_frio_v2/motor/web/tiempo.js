// Cámara lenta: el tiempo de la acción frente al del reloj. Solo cuentas, sin estado: lo usan el director y scripts/directo_montar.mjs.
const RAMPA = .25; // segundos que tarda en frenar y en volver
const paso = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), suma = (x) => (x <= 0 ? 0 : x < 1 ? RAMPA * (x ** 3 - x ** 4 / 2) : RAMPA * (x - .5));

/** Segundo de la acción cuando el reloj del plano marca `u`. L: { t, hasta, k }: desde cuándo, hasta cuándo y a qué velocidad (0,3 = 30 %). */
export function aLento(u, L) {
  if (!L) return u; const { t = 0, hasta = Infinity, k = .3 } = L; return u - (1 - k) * (suma((u - t) / RAMPA) - suma((u - hasta) / RAMPA));
}
/** Velocidad de la acción en ese segundo: 1 es la normal. */
export function velocidad(u, L) {
  if (!L) return 1; const { t = 0, hasta = Infinity, k = .3 } = L; return 1 - (1 - k) * (paso((u - t) / RAMPA) - paso((u - hasta) / RAMPA));
}
