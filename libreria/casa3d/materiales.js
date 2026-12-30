// Materiales de la casa: dibujos que se repiten en metros reales. El color lo pone cada pieza (color de vértice).
import * as THREE from 'three';

const guardadas = new Map(), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), paso = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const az = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 1, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Ruido que se repite sin costura cada nx × ny celdas. u, v: 0 a 1. */
const ruido = (u, v, nx, ny, s = 0) => { const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const e = (a, b) => az(((i + a) % nx + nx) % nx, ((j + b) % ny + ny) % ny, s); return (e(0, 0) * (1 - f) + e(1, 0) * f) * (1 - g) + (e(0, 1) * (1 - f) + e(1, 1) * f) * g; };
const nube = (u, v, nx, ny, s = 0, o = 4) => { let r = 0, a = 0.5, t = 0; for (let k = 0; k < o; k += 1) { r += a * ruido(u, v, nx << k, ny << k, s + k); t += a; a *= 0.5; } return r / t; };
/** Juntas de una cuadrícula: 1 en la junta. filas alternadas con `corre`. */
const pieza = (u, v, nx, ny, junta, corre = 0) => { const y = v * ny, j = Math.floor(y), x = u * nx + (j % 2) * corre, i = Math.floor(x), f = x - i, g = y - j, d = Math.min(Math.min(f, 1 - f) / nx, Math.min(g, 1 - g) / ny); return { i: ((i % nx) + nx) % nx, j, f, g, junta: 1 - paso(junta * 0.5, junta, d), orilla: paso(junta, junta * 3.2, d) }; };
const veta = (u, v, s = 0) => { const o = nube(u, v, 2, 6, s, 3), l = nube(u, v + o * 0.03, 2, 48, s + 9, 3), p = ruido(u, v, 10, 190, s + 5); return 0.72 + 0.2 * l + 0.12 * o - 0.16 * paso(0.72, 0.95, p); };

/** Cada dibujo devuelve [r, g, b, alto, aspereza], de 0 a 1. `mide`: metros que ocupa; `n`: píxeles. */
const DIBUJOS = {
  duela: { mide: 1.6, n: 1024, relieve: 1.2, f(u, v) { const j = Math.floor(v * 12), c = pieza((u + az(j, 3) ) % 1, v, 2, 12, 0.0011), t = az(c.i, c.j, 4), q = veta((u + t) % 1, (v * 1 + t) % 1, 2 + (c.j % 5)), k = q * (0.86 + 0.19 * t); return [k * (1.02 - c.junta * 0.7), k * (0.99 - c.junta * 0.7), k * (0.95 - c.junta * 0.68), 0.6 * c.orilla + 0.12 * q, 0.42 + 0.24 * (1 - q) + 0.3 * c.junta]; } },
  loseta: { mide: 1.2, n: 1024, relieve: 1, f(u, v) { const c = pieza(u, v, 3, 3, 0.0024), t = az(c.i, c.j, 7), m = nube(u, v, 5, 5, 20, 5), w = paso(0.46, 0.5, m) * (1 - paso(0.5, 0.54, m)), k = 0.9 + 0.08 * t - 0.06 * w - 0.05 * nube(u, v, 3, 3, 31, 3); return [k - c.junta * 0.3, k - c.junta * 0.31, k * 0.985 - c.junta * 0.33, 0.7 * c.orilla, 0.2 + 0.1 * m + 0.6 * c.junta]; } },
  azulejo: { mide: 0.6, n: 768, relieve: 1.4, f(u, v) { const c = pieza(u, v, 3, 8, 0.0032, 0.5), t = az(c.i, c.j, 11), k = 0.93 + 0.07 * t - 0.04 * nube(u, v, 4, 8, 3, 2); return [k - c.junta * 0.26, k - c.junta * 0.26, k - c.junta * 0.27, 0.75 * c.orilla + 0.1 * ruido(u, v, 6, 12, 8), 0.13 + 0.1 * t + 0.6 * c.junta]; } },
  mosaico: { mide: 0.4, n: 512, relieve: 1, f(u, v) { const c = pieza(u, v, 8, 8, 0.0045), t = az(c.i, c.j, 13), k = 0.84 + 0.16 * t; return [k - c.junta * 0.2, k - c.junta * 0.2, k - c.junta * 0.2, 0.7 * c.orilla, 0.24 + 0.5 * c.junta]; } },
  pared: { mide: 2, n: 1024, relieve: 0.1, f(u, v) { const m = nube(u, v, 3, 3, 40, 4), g = nube(u, v, 90, 90, 41, 2), k = 0.955 + 0.05 * (m - 0.5) + 0.025 * (g - 0.5); return [k, k, k * 0.997, g, 0.88]; } },
  estuco: { mide: 1.5, n: 1024, relieve: 0.55, f(u, v) { const m = nube(u, v, 3, 3, 50, 5), g = nube(u, v, 70, 70, 51, 3), k = 0.93 + 0.09 * (m - 0.5) + 0.05 * (g - 0.5); return [k, k * 0.997, k * 0.99, g, 0.92]; } },
  madera: { mide: 1, n: 1024, relieve: 0.5, f(u, v) { const q = veta(u, v, 60); return [q, q * 0.985, q * 0.96, q, 0.5 + 0.2 * (1 - q)]; } },
  tela: { mide: 0.32, n: 512, relieve: 1.6, f(u, v) { const x = u * 56, y = v * 56, t = (Math.floor(x) + Math.floor(y)) % 2, h = t ? Math.sin((x % 1) * Math.PI) : Math.sin((y % 1) * Math.PI), m = nube(u, v, 4, 4, 70, 4), k = 0.76 + 0.17 * h + 0.14 * (m - 0.5) + 0.06 * (az(x, y, 5) - 0.5); return [k, k, k, h, 0.94]; } },
  pelo: { mide: 0.5, n: 512, relieve: 3, f(u, v) { const g = nube(u, v, 64, 64, 80, 2), m = nube(u, v, 5, 5, 81, 3), k = 0.6 + 0.42 * g + 0.16 * (m - 0.5); return [k, k, k, g, 1]; } },
  piedra: { mide: 0.9, n: 1024, relieve: 0.1, f(u, v) { const g = az(u * 512, v * 512, 90), m = nube(u, v, 5, 5, 91, 5), w = Math.abs(nube(u, v, 3, 3, 95, 5) - 0.5), k = 0.88 + 0.1 * (m - 0.5) - 0.2 * (1 - paso(0, 0.022, w)) - 0.1 * paso(0.9, 1, g) + 0.05 * paso(0.1, 0, g); return [k, k * 0.995, k * 0.985, 0.5, 0.16 + 0.08 * m]; } },
  cepillado: { mide: 0.6, n: 512, relieve: 0.15, f(u, v) { const l = ruido(u, v, 3, 256, 100), m = nube(u, v, 3, 3, 101, 3), k = 0.93 + 0.06 * l; return [k, k, k, l, 0.27 + 0.1 * l + 0.1 * (m - 0.5)]; } },
  cemento: { mide: 2.4, n: 1024, relieve: 0.8, f(u, v) { const c = pieza(u, v, 3, 3, 0.003), m = nube(u, v, 4, 4, 110, 5), g = nube(u, v, 100, 100, 111, 2), k = 0.86 + 0.2 * (m - 0.5) + 0.1 * (g - 0.5) - 0.3 * c.junta; return [k, k * 0.99, k * 0.97, g * 0.4 + 0.5 * c.orilla, 0.9]; } },
  teja: { mide: 1.2, n: 1024, relieve: 6, f(u, v) { const j = Math.floor(v * 4), x = u * 6, i = Math.floor(x), f = x - i, g = v * 4 - j, h = Math.sin(f * Math.PI), t = az(i % 6, j, 120), k = (0.66 + 0.3 * h) * (0.8 + 0.25 * t) * (0.72 + 0.28 * paso(0, 0.18, g)); return [k, k * 0.97, k * 0.94, 0.7 * h + 0.3 * (1 - g), 0.85]; } },
  pasto: { mide: 1.6, n: 1024, relieve: 3, f(u, v) { const g = nube(u, v, 120, 120, 130, 2), m = nube(u, v, 5, 5, 131, 4), k = 0.45 + 0.6 * g + 0.4 * (m - 0.5); return [k * (0.95 + 0.25 * m), k, k * 0.72, g, 1]; } },
};
function dibujo(nombre) {
  if (guardadas.has(nombre)) return guardadas.get(nombre);
  const { n, f } = DIBUJOS[nombre], hacer = () => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); return { c, g, d: g.createImageData(n, n) }; }, A = hacer(), B = hacer();
  for (let y = 0, k = 0; y < n; y += 1) for (let x = 0; x < n; x += 1, k += 4) { const [r, g, b, h, s] = f((x + 0.5) / n, (y + 0.5) / n); A.d.data[k] = r * 255; A.d.data[k + 1] = g * 255; A.d.data[k + 2] = b * 255; B.d.data[k] = h * 255; B.d.data[k + 1] = s * 255; B.d.data[k + 2] = 255; A.d.data[k + 3] = B.d.data[k + 3] = 255; }
  const t = [A, B].map((q, i) => { q.g.putImageData(q.d, 0, 0); const o = new THREE.CanvasTexture(q.c); o.wrapS = o.wrapT = THREE.RepeatWrapping; o.anisotropy = 16; o.flipY = false; if (!i) o.colorSpace = THREE.SRGBColorSpace; return o; });
  guardadas.set(nombre, t); return t;
}
export const MIDE = Object.fromEntries(Object.entries(DIBUJOS).map(([k, d]) => [k, d.mide]));

/** Rincones algo más oscuros junto al suelo y al techo, y manchas grandes: una pared nunca es un color liso. */
function rincones(m, alto) {
  m.onBeforeCompile = (q) => { q.vertexShader = `varying vec3 vCasa;\n${q.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCasa = position;');
    q.fragmentShader = `varying vec3 vCasa;\n${q.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>\n{ float y = vCasa.y; float o = 1. - .16 * exp(-max(y, 0.) / .16) - .15 * exp(-max(${alto.toFixed(2)} - y, 0.) / .3); vec3 p = vCasa * 1.1; o *= 1. + .03 * sin(p.x * 1.3 + p.z * 2.1 + sin(p.y * 1.7)) ; diffuseColor.rgb *= o; }`); };
  m.customProgramCacheKey = () => `casa_rincon_${alto}`; return m;
}

/** Metal que refleja el cuarto y no el azul del cielo: conserva poco color de lo reflejado. */
function neutro(m) { m.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(vec3(dot(outgoingLight, vec3(.3, .55, .15))) * vec3(1.02, 1., .96), outgoingLight, .3);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'casa_neutro'; return m; }

/** Juego de materiales nuevo para cada casa (dos casas pueden tener luces distintas); los dibujos se comparten. */
export function crearMateriales() {
  const con = (n, o = {}) => { const [map, b] = dibujo(n); return new THREE.MeshStandardMaterial({ vertexColors: true, map, bumpMap: b, roughnessMap: b, roughness: 1, bumpScale: DIBUJOS[n].relieve, ...o }); }, liso = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  /** Los que llevan dibujo se fabrican la primera vez que alguien los pide: un objeto suelto no espera por los de una casa. */
  const M = {}, alPedir = (o) => { for (const [k, f] of Object.entries(o)) Object.defineProperty(M, k, { configurable: true, enumerable: true, get() { const m = f(); Object.defineProperty(M, k, { value: m, writable: true, configurable: true, enumerable: true }); return m; } }); };
  alPedir({
    duela: () => con('duela'), loseta: () => con('loseta'), azulejo: () => con('azulejo'), mosaico: () => con('mosaico'), pared: () => rincones(con('pared'), 2.6), estuco: () => rincones(con('estuco'), 3.4), madera: () => con('madera'), tela: () => con('tela'), pelo: () => con('pelo'), piedra: () => con('piedra'), cepillado: () => neutro(con('cepillado', { metalness: 0.92 })), cemento: () => con('cemento'), teja: () => con('teja'), pasto: () => con('pasto'),
    visillo: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, map: M.tela.map, bumpMap: M.tela.bumpMap }),
  });
  Object.assign(M, {
    laca: liso({ roughness: 0.38 }), mate: liso({ roughness: 0.82 }), loza: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.16, clearcoat: 0.7, clearcoatRoughness: 0.06 }), cromo: neutro(liso({ roughness: 0.1, metalness: 1 })), hierro: liso({ roughness: 0.55, metalness: 0.5 }), hoja: liso({ roughness: 0.6, side: THREE.DoubleSide }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: '#dfeef0', transparent: true, opacity: 0.14, roughness: 0.03, depthWrite: false, side: THREE.DoubleSide }), esmerilado: new THREE.MeshPhysicalMaterial({ color: '#e6f1f2', transparent: true, opacity: 0.72, roughness: 0.6, depthWrite: false }),
    agua: new THREE.MeshPhysicalMaterial({ color: '#cfe9f5', transparent: true, opacity: 0.5, roughness: 0.04, depthWrite: false, side: THREE.DoubleSide }),
    foco: new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffd9a0', emissiveIntensity: 0, roughness: 0.6 }), llama: new THREE.MeshBasicMaterial({ color: '#5aa2ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }),
  });
  M.tambor = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide }); M.cristalOscuro = new THREE.MeshPhysicalMaterial({ color: '#5d6f78', transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  return M;
}
