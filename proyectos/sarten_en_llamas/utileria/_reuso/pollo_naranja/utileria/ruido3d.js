// Ruido determinista (JS para esculpir, GLSL para el grano fino) y utilidades comunes.
import * as THREE from 'three';

const revuelve = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0;
};
export const azar3 = (x, y, z) => revuelve(x | 0, y | 0, z | 0) / 4294967296;
export const azar = (n) => azar3(Math.floor(n * 977.3), Math.floor(n * 91.7) + 17, 5);
export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const paso = (a, b, v) => { const p = limitar((v - a) / (b - a)); return p * p * (3 - 2 * p); };
export const mezclar = THREE.MathUtils.lerp;
/** Rebote corto al llegar (0→1 con un pequeño exceso). */
export const llegar = (a, b, v) => { const p = limitar((v - a) / (b - a)) - 1; return p <= -1 ? 0 : 1 + 2.2 * p * p * p + 1.2 * p * p; };
/** Caída acelerada 0→1. */
export const caer = (a, b, v) => { const p = limitar((v - a) / (b - a)); return p * p; };

export function ruido(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = x - X, b = y - Y, c = z - Z;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), w = c * c * (3 - 2 * c);
  const h = (i, j, k) => azar3(X + i, Y + j, Z + k);
  const l = (p, q, t) => p + (q - p) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}

const CEL = { borde: 0, d: 0, id: 0, inclina: 0 };
/** Celdas irregulares: distancia al centro, cercanía al borde, azar propio e inclinación de la faceta. Reutiliza el objeto. */
export function celda(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let d1 = 9, d2 = 9, h1 = 0, ex = 0, ey = 0, ez = 0;
  for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) for (let k = -1; k <= 1; k += 1) {
    const h = revuelve(X + i, Y + j, Z + k);
    const a = X + i + (h & 1023) / 1023 - x, b = Y + j + ((h >>> 10) & 1023) / 1023 - y, c = Z + k + ((h >>> 20) & 1023) / 1023 - z, d = a * a + b * b + c * c;
    if (d < d1) { d2 = d1; d1 = d; h1 = h; ex = a; ey = b; ez = c; } else if (d < d2) d2 = d;
  }
  const g = Math.imul(h1, 2654435761) >>> 0;
  CEL.d = Math.sqrt(d1); CEL.borde = Math.sqrt(d2) - CEL.d; CEL.id = (g & 4095) / 4095;
  CEL.inclina = ex * (((g >>> 12) & 255) / 127 - 1) + ey * (((g >>> 20) & 255) / 127 - 1) + ez * (((g >>> 4) & 255) / 127 - 1);
  return CEL;
}

export const GLSL_RUIDO = /* glsl */`
float hz(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float rz(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
/** Define `relieve(p)` propio y `abollar(n, p, k)`: relieve fino por fragmento en espacio del objeto. */
export const glslAbollar = (relieve) => `${GLSL_RUIDO}
uniform mat3 normalMatrix;
float relieve(vec3 p){ ${relieve} }
vec3 abollar(vec3 n, vec3 p, float k){ float e = .006, o = relieve(p);
  vec3 g = vec3(relieve(p+vec3(e,0,0))-o, relieve(p+vec3(0,e,0))-o, relieve(p+vec3(0,0,e))-o)/e; g = normalMatrix * g;
  return normalize(n - k*(g - dot(g,n)*n)); }
`;
