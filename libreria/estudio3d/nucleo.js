// Núcleo matemático y de animación determinista para @libreria/estudio3d/.
// 100% determinista: basado únicamente en semillas Mulberry32 y tiempo t.

/**
 * Convierte una semilla numérica o textual en entero sin signo de 32 bits.
 * @param {number|string} semilla
 * @returns {number}
 */
function normalizarSemilla(semilla) {
  if (typeof semilla === 'string') {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < semilla.length; i += 1) {
      h ^= semilla.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  const n = Number(semilla);
  if (!Number.isFinite(n)) return 1;
  return (Math.floor(n * 2654435761) ^ Math.floor(n)) >>> 0;
}

/**
 * Crea un generador pseudoaleatorio determinista Mulberry32 que retorna valores en [0, 1).
 * @param {number|string} [semilla=1]
 * @returns {() => number}
 */
export function crearRng(semilla = 1) {
  let estado = normalizarSemilla(semilla);
  return function siguiente() {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Limita un valor numérico al rango [a, b].
 * @param {number} v
 * @param {number} [a=0]
 * @param {number} [b=1]
 * @returns {number}
 */
export function lim(v, a = 0, b = 1) {
  const min = a <= b ? a : b;
  const max = a <= b ? b : a;
  if (v <= min) return min;
  if (v >= max) return max;
  return v;
}

/**
 * Interpolación lineal entre a y b según el factor t.
 * @param {number} a
 * @param {number} b
 * @param {number} t
 * @returns {number}
 */
export function mezcla(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Colección de curvas de animación deterministas inspiradas en principios de animación clásica.
 */
export const curvas = {
  lineal(t) {
    return lim(t, 0, 1);
  },

  smoothstep(t) {
    const x = lim(t, 0, 1);
    return x * x * (3 - 2 * x);
  },

  smootherstep(t) {
    const x = lim(t, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
  },

  easeOutCubic(t) {
    const x = lim(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  },

  easeInCubic(t) {
    const x = lim(t, 0, 1);
    return x * x * x;
  },

  easeInOutCubic(t) {
    const x = lim(t, 0, 1);
    return x < 0.5
      ? 4 * x * x * x
      : 1 - Math.pow(-2 * x + 2, 3) / 2;
  },

  easeInOutQuint(t) {
    const x = lim(t, 0, 1);
    return x < 0.5
      ? 16 * x * x * x * x * x
      : 1 - Math.pow(-2 * x + 2, 5) / 2;
  },

  easeOutBack(t) {
    const x = lim(t, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  },

  easeOutElastic(t) {
    const x = lim(t, 0, 1);
    if (x === 0 || x === 1) return x;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
  },

  easeOutBounce(t) {
    let x = lim(t, 0, 1);
    const n1 = 7.5625;
    const d1 = 2.75;
    if (x < 1 / d1) {
      return n1 * x * x;
    }
    if (x < 2 / d1) {
      x -= 1.5 / d1;
      return n1 * x * x + 0.75;
    }
    if (x < 2.5 / d1) {
      x -= 2.25 / d1;
      return n1 * x * x + 0.9375;
    }
    x -= 2.625 / d1;
    return n1 * x * x + 0.984375;
  },

  /**
   * Pequeño retroceso de anticipación antes de acelerar con energía hacia 1.
   */
  anticipar(t) {
    const x = lim(t, 0, 1);
    if (x === 0 || x === 1) return x;
    const c1 = 2.15;
    const c3 = c1 + 1;
    return c3 * x * x * x - c1 * x * x;
  },

  /**
   * Solución analítica de resorte amortiguado desde 0 hacia 1 en función del tiempo t >= 0.
   * @param {number} t Tiempo transcurrido (en segundos o progreso normalizado).
   * @param {number} [rigidez=180] Constante elástica k.
   * @param {number} [amortiguacion=14] Coeficiente de amortiguación c.
   * @returns {number}
   */
  resorte(t, rigidez = 180, amortiguacion = 14) {
    if (t <= 0) return 0;
    const k = Math.max(1, Number(rigidez) || 180);
    const c = Math.max(0.1, Number(amortiguacion) || 14);
    const w0 = Math.sqrt(k);
    const zeta = c / (2 * w0);

    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const env = Math.exp(-zeta * w0 * t);
      return 1 - env * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
    }
    if (Math.abs(zeta - 1) < 1e-4) {
      const env = Math.exp(-w0 * t);
      return 1 - env * (1 + w0 * t);
    }
    const r = Math.sqrt(zeta * zeta - 1);
    const r1 = -w0 * (zeta - r);
    const r2 = -w0 * (zeta + r);
    const a = r2 / (r2 - r1);
    const b = -r1 / (r2 - r1);
    return 1 - (a * Math.exp(r1 * t) + b * Math.exp(r2 * t));
  },
};

/**
 * Normaliza t dentro del intervalo [a, b] y aplica la curva indicada.
 * @param {number} t
 * @param {number} a
 * @param {number} b
 * @param {(p: number) => number} [curva=curvas.smootherstep]
 * @returns {number}
 */
export function tramo(t, a, b, curva = curvas.smootherstep) {
  if (a === b) return t >= b ? 1 : 0;
  const p = lim((t - a) / (b - a), 0, 1);
  return typeof curva === 'function' ? curva(p) : p;
}

/**
 * Aplica compresión/estiramiento (squash & stretch) preservando el volumen (x * y * z constante).
 * factor > 0 estira en el eje elegido; factor < 0 comprime en el eje elegido.
 * @param {{ scale?: { set: (x: number, y: number, z: number) => void } }|null} obj3D
 * @param {number} [factor=0]
 * @param {{ eje?: 'x'|'y'|'z', escalaBase?: [number, number, number] }} [opciones]
 * @returns {[number, number, number]} Escala resultante [sx, sy, sz].
 */
export function squashStretch(obj3D, factor = 0, { eje = 'y', escalaBase = [1, 1, 1] } = {}) {
  const bx = Array.isArray(escalaBase) ? (Number(escalaBase[0]) || 1) : (Number(escalaBase) || 1);
  const by = Array.isArray(escalaBase) ? (Number(escalaBase[1]) || 1) : (Number(escalaBase) || 1);
  const bz = Array.isArray(escalaBase) ? (Number(escalaBase[2]) || 1) : (Number(escalaBase) || 1);

  const principal = lim(1 + (Number(factor) || 0), 0.28, 2.4);
  const transversal = 1 / Math.sqrt(principal);

  let sx = bx * transversal;
  let sy = by * transversal;
  let sz = bz * transversal;

  if (eje === 'x') {
    sx = bx * principal;
  } else if (eje === 'z') {
    sz = bz * principal;
  } else {
    sy = by * principal;
  }

  if (obj3D && obj3D.scale && typeof obj3D.scale.set === 'function') {
    obj3D.scale.set(sx, sy, sz);
  }
  return [sx, sy, sz];
}

/**
 * Genera una oscilación sinusoidal determinista en función del tiempo t.
 * @param {number} t
 * @param {{ frecuencia?: number, amplitud?: number, fase?: number }} [opciones]
 * @returns {number}
 */
export function oscilar(t, { frecuencia = 2, amplitud = 1, fase = 0 } = {}) {
  return Math.sin(t * frecuencia * Math.PI * 2 + fase) * amplitud;
}

/**
 * Interpola entre dos vectores 3D ([x, y, z] o { x, y, z }) aplicando una curva de animación.
 * @param {number[]|{ x: number, y: number, z: number }} a
 * @param {number[]|{ x: number, y: number, z: number }} b
 * @param {number} t
 * @param {(p: number) => number} [curva=curvas.lineal]
 * @returns {[number, number, number]}
 */
export function interpolarVec3(a, b, t, curva = curvas.lineal) {
  const ax = Array.isArray(a) ? a[0] : a.x;
  const ay = Array.isArray(a) ? a[1] : a.y;
  const az = Array.isArray(a) ? a[2] : a.z;
  const bx = Array.isArray(b) ? b[0] : b.x;
  const by = Array.isArray(b) ? b[1] : b.y;
  const bz = Array.isArray(b) ? b[2] : b.z;
  const k = typeof curva === 'function' ? curva(lim(t, 0, 1)) : lim(t, 0, 1);
  return [
    mezcla(ax, bx, k),
    mezcla(ay, by, k),
    mezcla(az, bz, k),
  ];
}
