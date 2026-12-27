// Agua del video: lluvia, gotas que resbalan por una cara y un hilo que crece por un camino. Un solo material para todo.
import * as THREE from 'three';
import { V3, lim, mez, suave, mate, bola } from './malla.js';
import { azar, ruido } from './obra.js';

let mat = null;
export const materialAgua = () => (mat ||= mate('#a9d4ea', { roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.62, emissive: new THREE.Color('#2f6f95'), emissiveIntensity: 0.12 }));

/** Lluvia en una caja [x0,x1,y0,y1,z0,z1]. `.poner(t, cuanta)` */
export function crearLluvia(n, [x0, x1, y0, y1, z0, z1], { v = 9, viento = -0.10 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0055, 0.0055, 1, 6), new THREE.MeshBasicMaterial({ color: '#cfe9ff', transparent: true, opacity: 0.55, depthWrite: false }), n); m.frustumCulled = false; const o = new THREE.Object3D();
  m.poner = (t, cuanta = 1) => { for (let i = 0; i < n; i += 1) { const h = y1 - y0; const y = y1 - ((azar(i) * h + t * v * (0.8 + 0.4 * azar(i + 7))) % h); o.position.set(mez(x0, x1, azar(i + 100)) + viento * (y1 - y), y, mez(z0, z1, azar(i + 200))); o.rotation.z = -viento; o.scale.set(1, i / n < cuanta ? 0.20 + 0.18 * azar(i + 5) : 0, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; m.visible = cuanta > 0; return m; };
  return m;
}
/** Gotas que resbalan. donde(u, w) → { p, n }: punto y normal de la cara; u a lo ancho, w de arriba (0) a abajo (1). */
export function crearGotas(n, donde, { r = 0.045, v = 0.18 } = {}) {
  const g = new THREE.Group(); const D = Array.from({ length: n }, (_, i) => { const e = r * (0.45 + 0.75 * azar(i + 31)); const b = bola(e, materialAgua()); b.castShadow = false; const estela = bola(e * 0.55, materialAgua()); estela.castShadow = false; g.add(b, estela); return { b, estela, e, i }; });
  g.poner = (t, cuanta = 1) => { for (const { b, estela, e, i } of D) { b.visible = estela.visible = i / n < cuanta; if (!b.visible) continue; const s = t * v * (0.5 + azar(i + 3)); const w = (azar(i) + s + 0.05 * Math.sin(s * 14 + i)) % 1; const { p, n: N } = donde(lim(azar(i + 60) + 0.015 * Math.sin(w * 30 + i)), w); b.position.copy(p).addScaledVector(N, e * 0.25); b.scale.set(0.8, 1.25, 0.8); estela.position.copy(p).add(V3(0, e * 1.9, 0)); estela.visible = false; } return g; };
  return g;
}
let matR = null;
/** Agua delgada sobre una superficie: transparente en el centro, más oscura en la orilla y con brillo donde le pega la luz. */
export const materialEscurre = () => {
  if (matR) return matR; matR = mate('#8fb4c6', { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide });
  matR.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float borde=1.-abs(dot(normalize(vViewPosition),normal)); vec3 br=reflectedLight.directSpecular+reflectedLight.indirectSpecular+clearcoatSpecularDirect+clearcoatSpecularIndirect; float luz=clamp(dot(br,vec3(.45)),0.,1.); outgoingLight=mix(diffuseColor.rgb*.42,outgoingLight,.35)+br*1.2; diffuseColor.a=clamp(.20+.42*borde*borde+luz*1.3,0.,1.); }
#include <opaque_fragment>`); }; matR.customProgramCacheKey = () => 'agua_escurre'; return matR;
};
/**
 * Escurrimiento pegado a una superficie: cinta abombada, ancha en la cabeza y fina en la cola. camino: puntos; normal(p) → hacia dónde mira la cara.
 * `.poner(avance, t)`
 */
export function crearEscurre(camino, normal, { radio = 0.02, alto = 0.45, semilla = 1 } = {}) {
  const NS = 72; const NC = 10; const c = new THREE.CatmullRomCurve3(camino.map((p) => V3(...p)), false, 'centripetal'); const largo = c.getLength(); const LUT = Array.from({ length: 121 }, (_, i) => c.getPointAt(i / 120)); const en = (k) => { const q = lim(k) * 120; const i = Math.min(119, Math.floor(q)); return LUT[i].clone().lerp(LUT[i + 1], q - i); };
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array((NS + 1) * (NC + 1) * 3); const nor = new Float32Array(pos.length); const ind = []; for (let i = 0; i < NS; i += 1) for (let j = 0; j < NC; j += 1) { const a = i * (NC + 1) + j; const b = a + NC + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); } geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); const m = new THREE.Mesh(geo, materialEscurre()); m.frustumCulled = false; m.receiveShadow = true;
  m.punto = en; m.poner = (k, t = 0) => {
    m.visible = k > 0.01; if (!m.visible) return m; const L = lim(k) * largo;
    for (let i = 0; i <= NS; i += 1) {
      const s = 1 - (1 - i / NS) ** 1.6; const d = L * s; const p = en(d / largo); const T = en(d / largo + 0.012).sub(en(d / largo - 0.012)).normalize(); const N = normal(p); const B = T.clone().cross(N).normalize(); const falta = (L - d) / radio; // distancia a la cabeza, en radios
      const cabeza = Math.exp(-(((falta - 1.5) / 1.5) ** 2)); const punta = falta < 1.4 ? Math.sqrt(lim(1 - ((1.4 - falta) / 1.4) ** 2)) : 1; const cuenta = 0.62 + 0.55 * (ruido(d / radio * 0.22 - t * 1.6, semilla) - 0.25) + 0.25 * (ruido(d / radio * 0.6, semilla + 5) - 0.5); const w = Math.max(1e-4, radio * (cuenta + 0.75 * cabeza) * punta * (0.35 + 0.65 * suave(d / (radio * 3)))); const h = alto * w * (0.9 + 0.5 * cabeza); const lateral = 0.35 * radio * (ruido(d / radio * 0.35, semilla + 9) - 0.5) * 2; const cae = falta < 1.4 ? (1.4 - falta) / 1.4 : 0;
      for (let j = 0; j <= NC; j += 1) { const u = (j / NC) * 2 - 1; const v = Math.sqrt(Math.max(0, 1 - u * u)); const a = (i * (NC + 1) + j) * 3; const x = B.clone().multiplyScalar(w * u + lateral).addScaledVector(N, h * v + 0.001).add(p); const n = B.clone().multiplyScalar(u * alto * 1.3).addScaledVector(N, v + 0.05).addScaledVector(T, 0.9 * cae).normalize(); x.toArray(pos, a); n.toArray(nor, a); }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; return m;
  };
  return m;
}
/** Hilo de agua que baja por una cara que mira a +z. `.poner(avance, t)`; `.punto(k)` da el sitio de la cabeza. */
export function crearHilo(puntos, radio = 0.028) {
  const e = crearEscurre(puntos, () => V3(0, 0, 1), { radio, semilla: 3 }); const g = new THREE.Group(); g.add(e); g.punto = e.punto; g.poner = (k, t = 0) => { e.poner(k, t); return g; }; return g;
}
