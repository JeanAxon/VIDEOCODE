// Base común de la naturaleza: azar con semilla, viento en la gráfica, texturas con transparencia limpia y luz que atraviesa hojas y pétalos.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Azar con semilla: el mismo número da siempre la misma planta. */
export function crearAzar(semilla = 1) {
  let a = (semilla * 2654435761) >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.entre = (x, y) => x + (y - x) * r();
  return r;
}

/** Viento de una pieza: uniformes propios, así dos escenas nunca se pisan. `poner(t)` es lo único que cambia por fotograma. */
export function crearViento({ fuerza = 1, direccion = [1, 0, 0.35] } = {}) {
  const d = new THREE.Vector3(...direccion).normalize();
  const u = { uT: { value: 0 }, uViento: { value: d.clone().multiplyScalar(fuerza) } };
  return { u, poner(t = 0, f = fuerza) { u.uT.value = Number.isFinite(t) ? t : 0; u.uViento.value.copy(d).multiplyScalar(f); } };
}

/** aViento = (fase de la rama, cuánto cede la rama, cuánto tiembla la hoja); uCede = cuánto cede el conjunto por metro de altura. */
export const GLSL_VIENTO = /* glsl */`
attribute vec3 aViento; uniform float uT, uCede; uniform vec3 uViento;
vec3 mecer(vec3 p) {
  vec3 o = vec3(0.);
  #ifdef USE_INSTANCING
    o = instanceMatrix[3].xyz;
  #endif
  vec3 w = uViento;
  #ifdef USE_INSTANCING
    mat3 g = mat3(instanceMatrix); w = (transpose(g) * w) / dot(g[0], g[0]) * length(g[0]);
  #endif
  float fase = dot(o.xz, vec2(.9, .55)), rafaga = .62 + .38 * sin(uT * .8 - fase * .6) * sin(uT * .37 + 1.3);
  float h = max(p.y, 0.), tronco = h * h * uCede * (.55 + .45 * sin(uT * 1.25 - fase)) * rafaga;
  float r = aViento.x * 6.2832 + fase, rama = aViento.y * (sin(uT * 1.9 + r) + .5 * sin(uT * 3.1 + r * 1.7)) * rafaga;
  float hoja = aViento.z * sin(uT * 7.3 + r * 9. + dot(p, vec3(7., 5., 6.))) * rafaga;
  vec3 q = p + w * (tronco + rama * .05); q.y += length(w) * (rama * .03 + hoja * .02) - tronco * tronco * .25 / max(h, .05); q.xz += w.zx * hoja * vec2(-.014, .018);
  return q;
}`;

/** Recorte con borde suave que no deja la imagen final medio transparente (el alfa del lienzo se conserva). */
export function bordeLimpio(m, corte) { m.alphaTest = corte; m.alphaToCoverage = true; Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); return m; }

/** Material de hoja o pétalo: la luz lo atraviesa, no se oscurece por detrás y se mece. Vale para malla suelta o repetida (InstancedMesh). */
export function materialVegetal({ mapa = null, corte = 0, paso = 0.5, tintePaso = '#d9f07a', cede = 0.01, viento, rugoso = 0.6, brillo = 0.35, relieve = null, relieveK = 1, dosCaras = true, volumen = true, extraVertice = '', declara = '', uniformes = {} } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: mapa, vertexColors: true, roughness: rugoso, specularIntensity: brillo, side: dosCaras ? THREE.DoubleSide : THREE.FrontSide, bumpMap: relieve, bumpScale: relieveK });
  if (corte) bordeLimpio(m, corte);
  const u = { ...viento.u, uCede: { value: cede }, uPaso: { value: paso }, uTintePaso: { value: new THREE.Color(tintePaso) }, ...uniformes };
  const sombraDe = (s) => !s.vertexShader.includes('#define STANDARD'); // las sombras no llevan normales
  const clave = `vegetal${volumen ? 'v' : 'c'}${extraVertice.length}_${declara.length}`;
  // `extraVertice` puede mover `transformed` y girar `objectNormal` (pétalos que se abren): la normal se rehace al final.
  const NORMAL = '#include <fog_vertex>\nvec3 nFinal = objectNormal;\n#ifdef USE_INSTANCING\n nFinal = mat3(instanceMatrix) * nFinal;\n#endif\nvNormal = normalize(normalMatrix * nFinal);';
  const vertice = (s) => {
    Object.assign(s.uniforms, u); const sombra = sombraDe(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GLSL_VIENTO}\n${declara}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${extraVertice && sombra ? 'vec3 objectNormal = vec3(0., 1., 0.);' : ''}\n${extraVertice}\ntransformed = mecer(transformed);`);
    if (extraVertice && !sombra) s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', NORMAL);
  };
  m.onBeforeCompile = (s) => {
    vertice(s);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uPaso; uniform vec3 uTintePaso;')
      // `volumen`: las dos caras comparten la normal de la copa, que se lee como una masa y no como papelitos.
      .replace(volumen ? '#include <normal_fragment_begin>' : '@', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection; nonPerturbedNormal = normal;\n#endif')
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Direct_Hoja(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 Nc, const in PhysicalMaterial M, inout ReflectedLight R) {
  RE_Direct_Physical(L, P, N, V, Nc, M, R);
  float nl = dot(N, L.direction), envuelve = max(0., (nl + .45) / 1.45) - max(0., nl), tras = pow(saturate(dot(V, -L.direction)), 3.) * .9 + max(0., -nl) * .55;
  R.directDiffuse += L.color * BRDF_Lambert(M.diffuseColor) * (envuelve * .7 + tras * uPaso * uTintePaso * 1.6);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Hoja`);
  };
  m.customProgramCacheKey = () => clave;
  /** La sombra se mece igual que la hoja. */
  const sombra = (T) => { const d = new T({ map: mapa, alphaTest: corte }); d.onBeforeCompile = vertice; d.customProgramCacheKey = () => `${clave}_sombra`; return d; };
  m.userData = { sombra: sombra(THREE.MeshDepthMaterial), sombraPunto: sombra(THREE.MeshDistanceMaterial), u };
  return m;
}

/** Malla (o repetición, si se dan matrices) con su sombra mecida. */
export function plantar(geo, mat, matrices = null) {
  const m = matrices ? new THREE.InstancedMesh(geo, mat, matrices.length) : new THREE.Mesh(geo, mat);
  if (matrices) { matrices.forEach((q, i) => m.setMatrixAt(i, q)); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  if (mat.userData.sombra) { m.customDepthMaterial = mat.userData.sombra; m.customDistanceMaterial = mat.userData.sombraPunto; }
  m.castShadow = true; m.receiveShadow = true; return m;
}

/** Matrices de una siembra: [{ x, y, z, giro, escala, inclina }]. */
export const matricesDe = (sitios) => sitios.map(({ x = 0, y = 0, z = 0, giro = 0, escala = 1, inclina = 0 }) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(inclina, giro, inclina * 0.6, 'YXZ')), new THREE.Vector3(escala, escala, escala)));

/** Acumula vértices de una planta entera para dibujarla de una sola vez. */
export function crearCosedora(extras = {}) {
  const P = []; const N = []; const U = []; const C = []; const W = []; const I = []; const E = Object.fromEntries(Object.keys(extras).map((k) => [k, []]));
  return {
    get n() { return P.length / 3; },
    v(p, n, u, v, c, w = [0, 0, 0], e = {}) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(u, v); C.push(c.r, c.g, c.b); W.push(...w); for (const k in E) E[k].push(...(e[k] || extras[k])); return P.length / 3 - 1; },
    tri(...i) { I.push(...i); },
    /** Cose una rejilla de (nu+1)×(nv+1) puntos ya añadidos desde `b`. */
    rejilla(b, nu, nv) { for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = b + j * (nu + 1) + i; const d = a + nu + 1; I.push(a, a + 1, d, d, a + 1, d + 1); } },
    /** Normales reales de la forma para los vértices desde `b`. */
    alisar(b, i0) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I.slice(i0)); q.computeVertexNormals(); const n = q.attributes.normal.array; for (let i = b * 3; i < P.length; i += 1) N[i] = n[i]; },
    get indices() { return I.length; },
    cerrar() {
      const g = new THREE.BufferGeometry(); g.setIndex(P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1));
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aViento', new THREE.Float32BufferAttribute(W, 3));
      for (const k in E) g.setAttribute(k, new THREE.Float32BufferAttribute(E[k], extras[k].length));
      g.computeBoundingSphere(); g.computeBoundingBox(); return g;
    },
  };
}
export const unir = (geos) => mergeGeometries(geos, false);

const lienzoDe = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** Dibujo con recorte: el color se extiende bajo lo transparente para que los bordes nunca salgan negros. */
export function texturaRecortada(ancho, alto, pintar, fondo) {
  const forma = lienzoDe(ancho, alto); pintar(forma.getContext('2d', { willReadFrequently: true }), ancho, alto);
  const color = lienzoDe(ancho, alto); const g = color.getContext('2d', { willReadFrequently: true }); g.fillStyle = fondo; g.fillRect(0, 0, ancho, alto);
  for (const d of [6, 4, 2, 1]) for (let k = 0; k < 8; k += 1) g.drawImage(forma, Math.cos(k * 0.785) * d, Math.sin(k * 0.785) * d); g.drawImage(forma, 0, 0);
  const a = forma.getContext('2d').getImageData(0, 0, ancho, alto).data; const c = g.getImageData(0, 0, ancho, alto).data; const s = new Uint8Array(ancho * alto * 4);
  for (let y = 0; y < alto; y += 1) for (let x = 0; x < ancho; x += 1) { const o = (y * ancho + x) * 4; const d = ((alto - 1 - y) * ancho + x) * 4; s[d] = c[o]; s[d + 1] = c[o + 1]; s[d + 2] = c[o + 2]; s[d + 3] = a[o + 3]; }
  const t = new THREE.DataTexture(s, ancho, alto, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}

/** Textura calculada punto a punto que se repite sin costura: fn(u, v) → { c: [r,g,b] 0..1 en sRGB, h: altura 0..1 }. */
export function texturaCalculada(ancho, alto, fn) {
  const c = new Uint8Array(ancho * alto * 4); const h = new Uint8Array(ancho * alto * 4);
  for (let y = 0; y < alto; y += 1) for (let x = 0; x < ancho; x += 1) { const q = fn(x / ancho, y / alto); const o = (y * ancho + x) * 4; for (let i = 0; i < 3; i += 1) { c[o + i] = Math.max(0, Math.min(255, q.c[i] * 255)); h[o + i] = Math.max(0, Math.min(255, q.h * 255)); } c[o + 3] = h[o + 3] = 255; }
  const t = (d, srgb) => { const q = new THREE.DataTexture(d, ancho, alto, THREE.RGBAFormat); if (srgb) q.colorSpace = THREE.SRGBColorSpace; q.wrapS = q.wrapT = THREE.RepeatWrapping; q.generateMipmaps = true; q.minFilter = THREE.LinearMipmapLinearFilter; q.magFilter = THREE.LinearFilter; q.anisotropy = 8; q.needsUpdate = true; return q; };
  return { mapa: t(c, true), relieve: t(h, false) };
}

const hash = (x, y, s = 0) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
/** Ruido suave que se repite cada (px, py) celdas. */
export function ruido(x, y, px, py, s = 0) {
  const xi = Math.floor(x); const yi = Math.floor(y); const f = x - xi; const g = y - yi; const u = f * f * (3 - 2 * f); const v = g * g * (3 - 2 * g); const m = (a, b) => ((a % b) + b) % b;
  const q = (i, j) => hash(m(xi + i, px), m(yi + j, py), s); return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v;
}
/** Distancia al borde entre celdas (grietas) y número de la celda. */
export function celdas(x, y, px, py, s = 0) {
  const xi = Math.floor(x); const yi = Math.floor(y); let a = 9; let b = 9; let id = 0; const m = (i, k) => ((i % k) + k) % k;
  for (let j = -1; j < 2; j += 1) for (let i = -1; i < 2; i += 1) { const cx = m(xi + i, px); const cy = m(yi + j, py); const d = Math.hypot(xi + i + hash(cx, cy, s) - x, yi + j + hash(cx, cy, s + 5) - y); if (d < a) { b = a; a = d; id = hash(cx, cy, s + 9); } else if (d < b) b = d; }
  return { borde: b - a, id };
}
export const color = (c) => new THREE.Color(c);
const memoria = new Map();
/** Guarda lo que cuesta calcular (texturas, formas) para que la segunda planta igual salga gratis. */
export const recordar = (clave, hacer) => { if (!memoria.has(clave)) memoria.set(clave, hacer()); return memoria.get(clave); };
