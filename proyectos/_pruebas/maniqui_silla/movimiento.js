// Tiempo del ejercicio: una repetición dura 4 s y termina como empieza, así el video se repite sin salto.
export const REPETICION = 4;
export const SEGUNDOS = 30;
const suave = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * k * (k * (k * 6 - 15) + 10); };

/** 0 = pie en el suelo, 1 = pierna extendida. Baja más despacio de lo que sube. */
export function extension(t) {
  const u = ((t % REPETICION) + REPETICION) % REPETICION;
  return suave((u - 0.25) / 1.15) * (1 - suave((u - 2.2) / 1.55));
}

/** El músculo se enciende un poco antes de que la pierna se mueva. */
export const esfuerzo = (t) => Math.max(extension(t + 0.14), extension(t) * 0.96);
