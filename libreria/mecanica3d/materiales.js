// Metales de taller: los de `piezas3d/metales.js` con grasa y polvo en el propio material, y corte para ver por dentro.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { acero, aluminio, caucho, cromo, plasticoNegro, torno } from '../piezas3d/metales.js';

export const RUIDO = `float azM(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float ruM(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(azM(i), azM(i + vec3(1,0,0)), f.x), mix(azM(i + vec3(0,1,0)), azM(i + vec3(1,1,0)), f.x), f.y), mix(mix(azM(i + vec3(0,0,1)), azM(i + vec3(1,0,1)), f.x), mix(azM(i + vec3(0,1,1)), azM(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

/** Ensucia un material (mugre 0..1) y, con `corte` ({ value: metros }), deja de dibujar lo que pase de esa z propia. */
export function gastar(m, { mugre = 0.35, corte = null } = {}) {
  const uMugre = { value: mugre }; m.userData.mugre = uMugre;
  m.onBeforeCompile = (s) => {
    s.uniforms.uMugre = uMugre; if (corte) s.uniforms.uCorte = corte;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMec;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMec = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMec; uniform float uMugre; ${corte ? 'uniform float uCorte;' : ''}\n${RUIDO}\nfloat gMugre;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${corte ? 'if (vMec.z > uCorte) discard;' : ''}
        { float a = ruM(vMec * 16.), b = ruM(vMec * 55. + 9.); gMugre = smoothstep(.42, .82, a * .65 + b * .35) * uMugre; diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .16 * uMugre * b), vec3(.035, .028, .022), gMugre * .8); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (ruM(vMec * 90.) - .4) * .22 * uMugre + gMugre * .25, .04, 1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - gMugre * .8;');
  };
  m.customProgramCacheKey = () => `mecanica_${corte ? 'corte' : 'normal'}`; return m;
}
export const pintado = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.1, ...o });
/** Juego de materiales compartido por una pieza. */
export function juego({ entorno = 'estudio', mugre = 0.3, corte = null } = {}) {
  const e = { entorno }; const g = (m, k = 1) => gastar(m, { mugre: mugre * k, corte }); const lado = corte ? { side: THREE.DoubleSide } : {};
  return {
    acero: g(acero({ ...e, ...lado, color: '#9aa0a6' })), hierro: g(acero({ ...e, ...lado, color: '#565b61', roughness: 0.55 }), 1.3), aluminio: g(aluminio({ ...e, ...lado, roughness: 0.42 })), cromo: g(cromo({ ...e, ...lado, roughness: 0.14 }), 0.35),
    negro: g(plasticoNegro({ ...e, ...lado }), 0.6), goma: g(caucho({ ...lado, color: '#1c1d20' }), 0.5),
    rojo: g(pintado('#b3201c', lado)), azul: g(pintado('#1f5fa8', lado)), amarillo: g(pintado('#e8b21a', lado), 0.7), naranja: g(pintado('#e0641a', lado)), gris: g(pintado('#6b7178', lado)), blanco: g(pintado('#e7e5dd', lado), 0.5), cobre: g(new THREE.MeshStandardMaterial({ color: '#b4683a', metalness: 0.9, roughness: 0.4, ...lado })), corte: new THREE.MeshStandardMaterial({ color: '#c23a2c', roughness: 0.55, side: THREE.DoubleSide }),
  };
}

/* ---------- formas que se repiten */
export const caja = (w, h, d, x = 0, y = 0, z = 0, r = Math.min(w, h, d) * 0.18) => new RoundedBoxGeometry(w, h, d, 2, r).translate(x, y, z);
export const cil = (r, h, x = 0, y = 0, z = 0, eje = 'y', lados = 24, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, h, lados); if (eje === 'x') g.rotateZ(-Math.PI / 2); if (eje === 'z') g.rotateX(Math.PI / 2); return g.translate(x, y, z); };
/** Torno con el eje en Y. perfil: [radio, altura]. */
export const girado = (perfil, lados = 28) => torno(perfil, lados).rotateZ(Math.PI / 2);
/** Tornillo hexagonal con arandela; `eje` es hacia dónde mira la cabeza. */
export function tornillo(x, y, z, eje = 'y', r = 0.007) { const k = r * 0.9; return [cil(r * 1.35, r * 0.25, 0, r * 0.12, 0, 'y', 14), cil(r, k, 0, r * 0.25 + k / 2, 0, 'y', 6)].map((g) => { if (eje === 'z') g.rotateX(Math.PI / 2); if (eje === '-z') g.rotateX(-Math.PI / 2); if (eje === 'x') g.rotateZ(-Math.PI / 2); return g.translate(x, y, z); }); }
/** Placa con forma dibujada: puntos [x, y], agujeros y grosor (centrada en z). */
export function placa(puntos, grosor, agujeros = [], bisel = 0) {
  const s = new THREE.Shape(puntos.map((p) => new THREE.Vector2(...p))); for (const h of agujeros) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(...p))));
  return new THREE.ExtrudeGeometry(s, { depth: grosor - bisel * 2, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -(grosor - bisel * 2) / 2);
}
export const redondo = (x, y, r, n = 20, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + (a1 - a0 < 6.28 ? 1 : 0) }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
/** Contorno que abraza varios círculos [x, y, r]: correas y bandas. */
export function abrazo(circulos, extra = 0) {
  const P = circulos.flatMap(([x, y, r]) => redondo(x, y, r + extra, 40)).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const media = (l) => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...media(P), ...media([...P].reverse())];
}
/** Objeto a partir de pares [material, ...geometrías]: una sola malla por material. */
export function montar(lista, nombre = '') {
  const g = new THREE.Group(); g.name = nombre; const lotes = new Map(); for (const [mat, ...geos] of lista) lotes.set(mat, [...(lotes.get(mat) || []), ...geos.flat()]);
  for (const [mat, geos] of lotes) { const limpias = geos.map((x) => { const q = x.index ? x.toNonIndexed() : x.clone(); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); q.clearGroups(); return q; }); const m = new THREE.Mesh(mergeGeometries(limpias), mat); const claro = mat.transparent; m.castShadow = !claro; m.receiveShadow = !claro; g.add(m); } return g;
}
