// Pelo ligero para cualquier piel: capas repetidas en la gráfica (volumen y mechones) + hebras largas en el contorno.
// Todo el pelaje son 3 dibujos (piel, capas, hebras); la CPU no toca ni un pelo por fotograma.
import * as THREE from 'three';
import { bordeLimpio, crearAzar, recordar } from './comun.js';

const CELDAS = 10; const PUNTOS = 80;
/** Volumen repetible: en cada punto, hacia dónde está la hebra más cercana (rgb) y cuál es (a). Una sola lectura da la hebra. */
const hebras3D = () => recordar('hebras3d', () => {
  const r = crearAzar(77); const S = Float32Array.from({ length: CELDAS ** 3 * 4 }, () => r()); const d = new Uint8Array(PUNTOS ** 3 * 4); const m = (i) => (i + CELDAS) % CELDAS; let o = 0; const e = CELDAS / PUNTOS;
  for (let k = 0; k < PUNTOS; k += 1) for (let j = 0; j < PUNTOS; j += 1) for (let i = 0; i < PUNTOS; i += 1) {
    const x = (i + 0.5) * e; const y = (j + 0.5) * e; const z = (k + 0.5) * e; const cx = Math.floor(x); const cy = Math.floor(y); const cz = Math.floor(z); let b = 9; let bx = 0; let by = 0; let bz = 0; let ba = 0;
    for (let c = -1; c < 2; c += 1) for (let v = -1; v < 2; v += 1) for (let u = -1; u < 2; u += 1) { const q = ((m(cz + c) * CELDAS + m(cy + v)) * CELDAS + m(cx + u)) * 4; const dx = cx + u + S[q] - x; const dy = cy + v + S[q + 1] - y; const dz = cz + c + S[q + 2] - z; const l = dx * dx + dy * dy + dz * dz; if (l < b) { b = l; bx = dx; by = dy; bz = dz; ba = S[q + 3]; } }
    d[o] = (bx * 0.5 + 0.5) * 255; d[o + 1] = (by * 0.5 + 0.5) * 255; d[o + 2] = (bz * 0.5 + 0.5) * 255; d[o + 3] = ba * 255; o += 4;
  }
  const t = new THREE.Data3DTexture(d, PUNTOS, PUNTOS, PUNTOS); t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
});

/** Cómo crece un pelo: sale de la piel, se acuesta hacia donde está peinado, cae y lo mueve el aire. h = 0 raíz, 1 punta. */
const CRECE = `
attribute vec4 aPelo; uniform float uT, uLargo, uRizo, uEsc; uniform vec3 uInercia; uniform vec4 uToca[6]; mat4 mPelo;
varying vec3 vRaiz, vHebra; varying float vCapa, vLargo;
void crecer(vec3 raiz, vec3 n, float h, float extra, out vec3 p, out vec3 t) {
  float L = aPelo.w * uLargo * extra, c = length(aPelo.xyz);
  vec3 ola = vec3(sin(uT * 2.1 + raiz.z * 9. + raiz.y * 5.), sin(uT * 1.7 + raiz.x * 8.) * .5, cos(uT * 1.9 + raiz.z * 7. - raiz.y * 6.)) * .06 + vec3(0., -.10, 0.) + uInercia;
  ola -= n * min(dot(ola, n), 0.); float alza = 1.; vec3 aparta = vec3(0.);
  // Lo que toca el pelo (una mano, una pelota): lo aplasta hasta el hueco que deja y lo peina hacia fuera.
  if (L > .0008) {
    vec3 enM = (mPelo * vec4(raiz, 1.)).xyz; mat3 gM = transpose(mat3(mPelo));
    for (int i = 0; i < 6; i++) if (uToca[i].w > 0.) { vec3 dM = enM - uToca[i].xyz; float dd = length(dM), hueco = (dd - uToca[i].w) / uEsc; float f = clamp(hueco / L, .1, 1.); alza = min(alza, f); vec3 af = gM * (dM / max(dd, 1e-4)) / uEsc; af -= n * dot(af, n); aparta += af * (1. - f) * .8; }
  }
  p = raiz + L * (n * h * (1. - .5 * c * h) * alza + (aPelo.xyz * h * (.35 + .75 * h) + ola * h * h) * mix(.75, 1., alza) + aparta * h);
  if (uRizo > 0.) { vec3 lado = normalize(cross(n, aPelo.xyz + vec3(1e-3))); p += lado * L * uRizo * h * .2 * sin(h * 8. + raiz.z * 70. + raiz.y * 50. + raiz.x * 40.); }
  t = n * (1. - c * h) * alza + aparta + aPelo.xyz * (.35 + 1.5 * h) + ola * 2. * h;
}`;
const EN_MUNDO = `\n#ifdef USE_SKINNING\n  mPelo = modelMatrix * bindMatrixInverse * skinMatrix * bindMatrix;\n#else\n  mPelo = modelMatrix;\n#endif\n`;
const ORIENTA = `#ifdef USE_SKINNING
  vHebra = normalMatrix * mat3(skinMatrix) * tPelo;
#else
  vHebra = normalMatrix * tPelo;
#endif`;
/** Luz de pelo (Kajiya-Kay): brillo a lo largo de la hebra, segundo brillo con su color y halo a contraluz. */
const LUZ = `#include <lights_physical_pars_fragment>
void RE_Direct_Pelo(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 Nc, const in PhysicalMaterial M, inout ReflectedLight R) {
  vec3 T = normalize(vHebra), H = normalize(L.direction + V); float tl = dot(T, L.direction), nl = dot(N, L.direction), seno = sqrt(max(0., 1. - tl * tl)), cae = saturate((nl + .35) / 1.35);
  R.directDiffuse += L.color * cae * mix(1., seno, .55) * BRDF_Lambert(M.diffuseColor) * 1.12;
  vec3 T1 = normalize(T + N * .10), T2 = normalize(T - N * .16); float a = dot(T1, H), b = dot(T2, H), sombra = saturate(nl * 1.6 + .15) * smoothstep(.15, .9, vCapa);
  R.directSpecular += L.color * sombra * (uBrillo * .045 * min(1., .12 + 3. * dot(M.diffuseColor, vec3(.3, .6, .1))) * pow(max(0., 1. - a * a), 46.) + M.diffuseColor * uBrillo * .42 * pow(max(0., 1. - b * b), 11.));
  R.directDiffuse += L.color * M.diffuseColor * pow(saturate(dot(V, -L.direction)), 4.) * vCapa * vCapa * saturate(1. - dot(N, V)) * .9;
}
#undef RE_Direct
#define RE_Direct RE_Direct_Pelo`;

/**
 * Viste una piel (geometría con aPelo = peinado xyz + largo, y color). La piel puede llevar huesos.
 * capas: cuántas rebanadas de pelo · hilos: hebras sueltas del contorno · densidad: hebras por metro · mechon: 0..1, cuánto se juntan las puntas.
 * Devuelve { piel, capas, hilos, mallas, u }: `u.uInercia` empuja el pelo (frenadas, saltos, viento).
 */
export function vestir(geo, { capas = 36, hilos = 16000, densidad = 560, mechon = 0.55, tamMechon = 0.15, grosor = 0.5, largo = 1, brillo = 1, rizo = 0, raiz = 0.36, corto = 0.012, grosorHilo = 0.0007, semilla = 1 } = {}) {
  const u = { uT: { value: 0 }, uLargo: { value: largo }, uInercia: { value: new THREE.Vector3() }, uRizo: { value: rizo }, uHebras: { value: hebras3D() }, uDens: { value: densidad / CELDAS }, uMecha: { value: tamMechon }, uJunta: { value: mechon }, uGrosor: { value: grosor }, uBrillo: { value: brillo }, uRaizK: { value: raiz }, uCorto: { value: corto }, uEsc: { value: 1 }, uToca: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, -1)) } };
  const conHuesos = Boolean(geo.attributes.skinIndex); const Malla = conHuesos ? THREE.SkinnedMesh : THREE.Mesh; const base = { vertexColors: true, roughness: 0.75, specularIntensity: 0.1 };
  // 1. Piel: oscura bajo el pelo, con su color donde está desnuda.
  const mPiel = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.6 }); mPiel.onBeforeCompile = (s) => { s.uniforms.uRaizK = u.uRaizK; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPelo; varying float vLargo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLargo = aPelo.w;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLargo; uniform float uRaizK;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(1., uRaizK, smoothstep(.0008, .005, vLargo));'); }; mPiel.customProgramCacheKey = () => 'piel_pelo';
  const piel = new Malla(geo, mPiel); piel.name = 'piel'; piel.castShadow = true; piel.receiveShadow = true;
  // 2. Capas: la misma piel repetida, cada vez más lejos; solo se pinta donde pasa una hebra.
  const gc = new THREE.InstancedBufferGeometry(); gc.index = geo.index; for (const k in geo.attributes) gc.setAttribute(k, geo.attributes[k]); gc.setAttribute('aCapa', new THREE.InstancedBufferAttribute(Float32Array.from({ length: capas }, (_, i) => (i + 1) / capas), 1)); gc.instanceCount = capas; gc.boundingSphere = geo.boundingSphere; gc.boundingBox = geo.boundingBox;
  const mc = bordeLimpio(new THREE.MeshPhysicalMaterial(base), 0); mc.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aCapa;${CRECE}`).replace('#include <begin_vertex>', `${EN_MUNDO}vec3 transformed, tPelo; crecer(position, normal, aCapa, 1., transformed, tPelo); vRaiz = position; vCapa = aCapa; vLargo = aPelo.w * uLargo;\n${ORIENTA}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler3D; uniform sampler3D uHebras; uniform float uDens, uMecha, uJunta, uGrosor, uBrillo, uRaizK, uCorto; varying vec3 vRaiz, vHebra; varying float vCapa, vLargo;')
      .replace('#include <color_fragment>', `#include <color_fragment>
if (vLargo < .0006) discard;
{ float h = vCapa; vec3 q = vRaiz * uDens * (vLargo < uCorto ? 1.9 : 1.); vec4 m = texture(uHebras, q * uMecha);
  float k = uJunta * h * h * .8; q -= (m.xyz * 2. - 1.) / ${CELDAS.toFixed(1)} / uMecha * k / (1. - k);
  vec4 e = texture(uHebras, q); float d = length(e.xyz * 2. - 1.), alto = mix(.5, 1., e.a) * mix(.72, 1., m.a), g = uGrosor * sqrt(max(0., 1. - h / alto));
  float a = h > alto ? 0. : clamp((g - d) / max(fwidth(d), .04) + .5, 0., 1.); if (a < .3) discard; diffuseColor.a = a;
  float entre = length(m.xyz * 2. - 1.);
  diffuseColor.rgb *= mix(uRaizK, 1.14, pow(h, .75)) * (.80 + .38 * e.a) * (.9 + .2 * m.a) * mix(1.08, .74, smoothstep(.25, .75, entre) * (1. - .4 * h)); diffuseColor.rgb += diffuseColor.rgb * h * h * .18; }`)
      .replace('#include <lights_physical_pars_fragment>', LUZ);
  }; mc.customProgramCacheKey = () => 'capas_pelo';
  const mCapas = new Malla(gc, mc); mCapas.name = 'pelo_capas'; mCapas.receiveShadow = true;
  const mallas = [piel, mCapas]; let mHilos = null;
  // 3. Hebras largas repartidas por la piel: rompen el contorno, que es donde el ojo decide si es pelo.
  if (hilos) {
    const A = geo.attributes; const I = geo.index.array; const r = crearAzar(semilla * 131); const ac = new Float32Array(I.length / 3); let t = 0; const p = [0, 1, 2].map(() => new THREE.Vector3()); for (let i = 0; i < ac.length; i += 1) { for (let k = 0; k < 3; k += 1) p[k].fromBufferAttribute(A.position, I[i * 3 + k]); const l = (A.aPelo.getW(I[i * 3]) + A.aPelo.getW(I[i * 3 + 1]) + A.aPelo.getW(I[i * 3 + 2])) / 3; t += p[1].sub(p[0]).cross(p[2].sub(p[0])).length() * (l > 0.003 ? 0.4 + Math.min(1.2, l * 25) : 0); ac[i] = t; }
    const quiere = { aRaiz: 3, normal: 3, color: 3, aPelo: 4, ...(conHuesos ? { skinWeight: 4 } : {}) }; const S = Object.fromEntries(Object.entries(quiere).map(([k, n]) => [k, new Float32Array(hilos * n)])); const si = new Uint16Array(hilos * 4); const az = new Float32Array(hilos * 2);
    for (let i = 0; i < hilos; i += 1) { const x = r() * t; let a = 0; let b = ac.length - 1; while (a < b) { const c = (a + b) >> 1; if (ac[c] < x) a = c + 1; else b = c; } let w1 = r(); let w2 = r(); if (w1 + w2 > 1) { w1 = 1 - w1; w2 = 1 - w2; } const w = [1 - w1 - w2, w1, w2]; const v = [0, 1, 2].map((k) => I[a * 3 + k]); const mayor = v[w.indexOf(Math.max(...w))]; for (const k in quiere) { const q = A[k === 'aRaiz' ? 'position' : k]; for (let c = 0; c < quiere[k]; c += 1) S[k][i * quiere[k] + c] = k === 'skinWeight' ? q.array[mayor * 4 + c] : w[0] * q.array[v[0] * quiere[k] + c] + w[1] * q.array[v[1] * quiere[k] + c] + w[2] * q.array[v[2] * quiere[k] + c]; } if (conHuesos) for (let c = 0; c < 4; c += 1) si[i * 4 + c] = A.skinIndex.array[mayor * 4 + c]; az[i * 2] = r(); az[i * 2 + 1] = r(); }
    const gh = new THREE.InstancedBufferGeometry(); const T = 5; const q = []; const ix = []; for (let j = 0; j <= T; j += 1) { q.push(-1, j / T, 0, 1, j / T, 0); if (j < T) { const a = j * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } gh.setIndex(ix); gh.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); for (const k in quiere) gh.setAttribute(k, new THREE.InstancedBufferAttribute(S[k], quiere[k])); if (conHuesos) gh.setAttribute('skinIndex', new THREE.InstancedBufferAttribute(si, 4)); gh.setAttribute('aAzar', new THREE.InstancedBufferAttribute(az, 2)); gh.instanceCount = hilos; gh.boundingSphere = geo.boundingSphere; gh.boundingBox = geo.boundingBox;
    const mh = new THREE.MeshPhysicalMaterial({ ...base, side: THREE.DoubleSide }); const uh = { ...u, uFino: { value: grosorHilo } }; mh.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uh);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aRaiz; attribute vec2 aAzar; uniform float uFino, uCorto; varying float vTono;${CRECE}`)
        .replace('#include <begin_vertex>', `${EN_MUNDO}vec3 transformed, tPelo; float hH = position.y; crecer(aRaiz, normalize(normal), hH, .85 + .5 * aAzar.x, transformed, tPelo); vec3 dH = cross(normal, vec3(aAzar.y - .5, .5 - aAzar.x, .3)); transformed += dH * aPelo.w * uLargo * hH * hH * .35; tPelo += dH * hH * .7; vRaiz = aRaiz; vCapa = hH; vLargo = aPelo.w; vTono = aAzar.y;\n${ORIENTA}`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz += normalize(cross(normalize(vHebra), normalize(mvPosition.xyz))) * position.x * uFino * uEsc * mix(.5, 1., smoothstep(uCorto * .5, uCorto * 2., aPelo.w)) * (1. - .85 * hH * hH) * smoothstep(.001, .008, aPelo.w); gl_Position = projectionMatrix * mvPosition;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBrillo, uRaizK; varying vec3 vRaiz, vHebra; varying float vCapa, vLargo, vTono;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(uRaizK, 1.2, pow(vCapa, .6)) * (.82 + .42 * vTono);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection; nonPerturbedNormal = normal;').replace('#include <lights_physical_pars_fragment>', LUZ);
    }; mh.customProgramCacheKey = () => 'hilos_pelo'; mHilos = new Malla(gh, mh); mHilos.name = 'pelo_hilos'; mHilos.receiveShadow = true; mallas.push(mHilos);
  }
  for (const m of mallas) m.frustumCulled = false; for (const m of mallas.slice(1)) m.raycast = () => {};
  return { piel, capas: mCapas, hilos: mHilos, mallas, u };
}
