// Recipientes, líquidos y utensilios de los beats: todos entran desde el borde, sin manos.
import * as THREE from 'three';
import { azar, mezclar, paso, ruido } from './ruido3d.js';
import { crearMaterialLiquido, hondura } from './salsa.js';
import { lathe, mate, metal, sombras } from './cocina.js';
import { lienzo } from './estudio.js';
import { geoMiga } from './capa.js';

/** Vidrio barato: casi invisible de frente, blanco en los cantos y con los reflejos enteros. */
export function crearVidrio(tinte = '#eaf4f2') {
  const m = new THREE.MeshPhysicalMaterial({ color: tinte, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2 });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float nv = abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.a = clamp(.05 + .5*pow(1.-nv, 3.) + max(0., dot(outgoingLight, vec3(.33)) - .55)*.7, 0., .92);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'vidrio_v1'; return m;
}
const R_CUENCO = 2.1;
/** Cuenco de vidrio; fondo en y = 0, borde a 1.55. */
export function crearCuenco() { const m = new THREE.Mesh(lathe([[0, 0.05], [0.9, 0.05], [1.5, 0.35], [1.95, 0.95], [2.12, 1.5], [2.19, 1.57], [2.24, 1.5], [2.06, 0.92], [1.6, 0.25], [0.95, -0.02], [0, -0.02]]), crearVidrio()); m.renderOrder = 5; m.castShadow = false; return m; }
const radioA = (y) => { const P = [[0.05, 0.9], [0.35, 1.48], [0.95, 1.93], [1.5, 2.1]]; for (let i = 1; i < P.length; i += 1) if (y <= P[i][0]) return mezclar(P[i - 1][1], P[i][1], (y - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return R_CUENCO; };

/** Líquido del cuenco: `poner(nivel)`; `mezcla` 0..1 mete vetas del segundo color; `tenir(a,b,k)`. */
export function crearLiquido() {
  const g = new THREE.Group(), mat = crearMaterialLiquido({ claro: '#f3e3a0', hondo: '#e6c878', aFino: 0.4, aHondo: 0.75, luz: 0.05, onda: 0.012 }), u = mat.userData.u;
  const disco = new THREE.Mesh(hondura(new THREE.CircleGeometry(1, 90).rotateX(-Math.PI / 2), 0.8), mat), cuerpo = new THREE.Mesh(hondura(lathe([[0, 0.07], [0.86, 0.07], [1.42, 0.36], [1.86, 0.95], [2.02, 1.5]], 80, 40), 0.55), mat.clone());
  cuerpo.material.userData.u = u; cuerpo.material.onBeforeCompile = mat.onBeforeCompile; cuerpo.material.customProgramCacheKey = mat.customProgramCacheKey; cuerpo.material.side = THREE.DoubleSide; cuerpo.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 1)];
  disco.receiveShadow = true; disco.renderOrder = 3; cuerpo.renderOrder = 2; g.add(disco, cuerpo); const w = new THREE.Vector3(), c = new THREE.Color();
  return { g, u, poner(nivel) { g.visible = nivel > 0.09; const r = radioA(nivel) - 0.05; disco.position.y = nivel; disco.scale.set(r, 1, r); cuerpo.material.clippingPlanes[0].constant = g.getWorldPosition(w).y + nivel; g.userData.r = r; }, mover(t) { u.uT.value = t; }, tenir(a, b, k) { u.uClaro.value.set(a[0]).lerp(c.set(b[0]), k); u.uHondo.value.set(a[1]).lerp(c.set(b[1]), k); u.uFino.value = mezclar(a[2], b[2], k); u.uDenso.value = mezclar(a[3], b[3], k); }, veta(h, k) { u.uMez.value.set(h); u.uVeta.value = k; } };
}
/** Tonos de la marinada: [claro, hondo, opacidad fina, opacidad honda]. */
export const TONOS = { clara: ['#f6e9b4', '#ecd388', 0.35, 0.7], soya: ['#c07a2e', '#7a3a10', 0.7, 0.92], marinada: ['#b87a3c', '#874c1c', 0.8, 0.96], espesa: ['#d6a56c', '#b27a42', 0.95, 1] };

/** Cuchara: la cazoleta queda en el origen y el mango sale hacia +X y arriba. `llenar(k)` sube el contenido; girar `g.rotation.x` la vuelca. */
export function crearCuchara(contenido = '#4a1c08', { polvo = false, op = 0.8 } = {}) {
  const g = new THREE.Group(), acero = metal('#dfe3e8', 0.2); acero.side = THREE.DoubleSide;
  const caz = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), acero); caz.scale.set(0.66, 0.3, 0.48);
  const mango = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.6, -0.02, 0], [0.95, 0.12, 0], [1.6, 0.4, 0], [3.2, 0.95, 0], [7, 2.2, 0]].map((p) => new THREE.Vector3(...p))), 60, 0.075, 12).scale(1, 1, 1.5), acero);
  const geo = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2); if (polvo) { const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (ruido(x * 5, y * 5, z * 5) - 0.5) * 0.28 + (ruido(x * 14, y * 14, z * 14) - 0.5) * 0.1; p.setXYZ(i, x * k, y * k, z * k); } geo.computeVertexNormals(); } hondura(geo, 0.9);
  const lleno = new THREE.Mesh(geo, polvo ? mate(contenido, 0.95) : crearMaterialLiquido({ claro: contenido, hondo: contenido, aFino: op, aHondo: Math.min(0.97, op + 0.17), luz: 0.02 })); lleno.position.y = -0.02;
  g.add(sombras(caz), sombras(mango), lleno); lleno.castShadow = true;
  return { g, llenar(k) { lleno.visible = k > 0.02; lleno.scale.set(0.62 * Math.sqrt(k), (polvo ? 0.42 : 0.05) * k, 0.45 * Math.sqrt(k)); }, ini() { this.llenar(1); return this; } }.ini();
}
export function crearTenedor() {
  const g = new THREE.Group(), a = metal('#dfe3e8', 0.2), tubo = (p, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), 30, r, 10), a);
  for (let i = 0; i < 4; i += 1) { const x = (i - 1.5) * 0.17; g.add(tubo([[x, -0.75, 0.12], [x, -0.35, 0.02], [x, 0.1, 0], [x * 0.7, 0.35, 0]], 0.04)); }
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), a); base.scale.set(0.95, 0.7, 0.14); base.position.y = 0.42; g.add(base, tubo([[0, 0.55, 0], [0, 1.2, -0.05], [0, 3, -0.3], [0, 7, -1.2]], 0.085)); return sombras(g);
}
/** Tacita amarilla con asa. */
export function crearTacita() {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: '#f5b916', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide }); g.add(new THREE.Mesh(lathe([[0, 0.08], [0.42, 0.09], [0.62, 0.3], [0.72, 0.8], [0.77, 0.84], [0.8, 0.78], [0.7, 0.26], [0.46, 0], [0, 0]], 70, 50), m));
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 14, 30, Math.PI * 1.15), m); asa.position.set(0.76, 0.45, 0); asa.rotation.z = -Math.PI * 0.575; g.add(asa); sombras(g);
  const liq = new THREE.Mesh(hondura(new THREE.CircleGeometry(1, 50).rotateX(-Math.PI / 2), 0.9), crearMaterialLiquido({ claro: '#c07a2e', hondo: '#8a4712', aFino: 0.9, aHondo: 1, luz: 0.05 })); g.add(liq); return { g, llenar(k) { liq.visible = k > 0.02; liq.position.y = 0.12 + 0.56 * k; const r = mezclar(0.48, 0.69, paso(0, 0.8, k)); liq.scale.set(r, 1, r); } };
}
/** Cuenco de barro vacío, para la capa seca. */
export function crearCuencoCapa() { const g = new THREE.Group(); g.add(new THREE.Mesh(lathe([[0, 0.12], [1.0, 0.13], [1.7, 0.45], [2.15, 1.1], [2.35, 1.55], [2.45, 1.6], [2.5, 1.5], [2.28, 1.0], [1.8, 0.3], [1.1, 0], [0, 0]]), new THREE.MeshPhysicalMaterial({ color: '#e8dcc6', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide }))); const aro = new THREE.Mesh(new THREE.TorusGeometry(2.44, 0.035, 12, 110), mate('#b5542a', 0.4)); aro.rotation.x = Math.PI / 2; aro.position.y = 1.585; g.add(aro); return sombras(g); }

// ---------- aceite ----------
const matAceite = () => crearMaterialLiquido({ claro: '#ffc648', hondo: '#c4760e', aFino: 0.62, aHondo: 0.86, luz: 0.09, onda: 0.022 });
/** Olla honda a medio llenar. `nivel` es la altura del aceite. */
export function crearOlla(R = 3.1, nivel = 1.75) {
  const g = new THREE.Group(), a = metal('#8d9196', 0.34); a.side = THREE.DoubleSide; g.add(new THREE.Mesh(lathe([[0, 0.1], [R - 0.3, 0.1], [R - 0.06, 0.3], [R, 0.7], [R, 2.9], [R + 0.1, 2.98], [R + 0.14, 2.88], [R + 0.08, 0.6], [R - 0.1, 0.05], [0, 0]], 120, 90), a));
  for (const s of [-1, 1]) { const asa = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.11, 14, 30, Math.PI), a); asa.position.set(s * (R + 0.08), 2.3, 0); asa.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); g.add(asa); } sombras(g);
  const mat = matAceite(), sup = new THREE.Mesh(hondura(new THREE.CircleGeometry(R - 0.02, 100).rotateX(-Math.PI / 2), 0.55), mat); sup.position.y = nivel; sup.receiveShadow = true; sup.renderOrder = 2; g.add(sup); return { g, nivel, mover(t) { mat.userData.u.uT.value = t * 3; } };
}
const matBurbuja = (() => { let m = null; return () => { if (!m) { m = crearVidrio('#ffc257'); m.customProgramCacheKey = () => 'burbuja_v1'; m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float nv = abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.a = clamp(.16 + .7*pow(1.-nv, 2.) + max(0., dot(outgoingLight, vec3(.33)) - .6)*.8, 0., 1.);\n#include <opaque_fragment>'); }; } return m; }; })();
/** Burbujas pegadas al borde de cada trozo: `poner(t, [[x,z,radio]...], fuerza)`. */
export function crearBurbujas(n = 140) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), matBurbuja(), n), o = new THREE.Object3D(); m.frustumCulled = false; m.renderOrder = 4; const g = new THREE.Group(); g.add(m);
  return { g, poner(t, sitios, k = 1) { for (let i = 0; i < n; i += 1) { const [x, z, r] = sitios[i % sitios.length], vel = 1.1 + azar(i) * 1.6, f = t * vel + azar(i + 60) * 9, u = f - Math.floor(f), s = i * 1.7 + Math.floor(f) * 7.3, a = azar(s) * 6.283, d = r * (0.86 + azar(s + 2) ** 2 * 0.55 + u * 0.12); o.position.set(x + Math.cos(a) * d * 1.08, 0.0, z + Math.sin(a) * d); o.scale.setScalar(Math.max(0.0001, k * (0.025 + azar(s + 4) ** 2 * 0.09) * paso(0, 0.25, u) * (1 - paso(0.9, 1, u)))); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
/** Salpicadura: corona y gotas que vuelan desde el origen. `poner(t)` con t desde el golpe. */
export function crearSalpicadura(n = 70, fuerza = 1) {
  const mat = crearMaterialLiquido({ claro: '#ffd15c', hondo: '#d98a18', aFino: 0.75, aHondo: 0.95, luz: 0.14 }), m = new THREE.InstancedMesh(hondura(new THREE.SphereGeometry(1, 14, 10), -1), mat, n), o = new THREE.Object3D(), eje = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), g = new THREE.Group(); m.frustumCulled = false; m.castShadow = true;
  const NA = 90, NL = 14, geo = new THREE.BufferGeometry(), pos = new Float32Array((NA + 1) * (NL + 1) * 3), idx = []; for (let i = 0; i < NL; i += 1) for (let j = 0; j < NA; j += 1) { const k = i * (NA + 1) + j; idx.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); } geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); hondura(geo, -1); const mc = mat.clone(); mc.onBeforeCompile = mat.onBeforeCompile; mc.customProgramCacheKey = mat.customProgramCacheKey; mc.side = THREE.DoubleSide; const corona = new THREE.Mesh(geo, mc); corona.frustumCulled = false; g.add(m, corona);
  return { g, poner(t) {
    g.visible = t > 0; if (t <= 0) return; const G = 11;
    for (let i = 0; i < n; i += 1) { const a = azar(i * 1.3) * 6.283, vy = (2 + azar(i * 2.9) * 4.6) * fuerza, vr = (0.5 + azar(i * 4.7) * 1.9) * fuerza, t0 = azar(i * 6.1) * 0.12, u = Math.max(0, t - t0), y = vy * u - G * u * u / 2, r = 0.18 + vr * u; o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); v.set(Math.cos(a) * vr, vy - G * u, Math.sin(a) * vr); const vel = v.length(); o.quaternion.setFromUnitVectors(eje, v.normalize()); const e = u <= 0 || y < -0.05 ? 0.0001 : 0.02 + azar(i * 8.3) ** 2 * 0.06; o.scale.set(e, e * (1 + vel * 0.12), e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true;
    const al = Math.max(0, 0.85 * fuerza * Math.sin(Math.min(1, t / 0.42) * Math.PI)), ra = 0.22 + t * 1.5; corona.visible = al > 0.02; let k = 0; for (let i = 0; i <= NL; i += 1) for (let j = 0; j <= NA; j += 1) { const q = i / NL, a = (j / NA) * 6.28318, pico = 0.62 + 0.4 * ruido(Math.cos(a) * 3 + 9, Math.sin(a) * 3, 2) + 0.12 * Math.sin(a * 11), r = ra * (0.8 + 0.45 * q * q); pos[k++] = Math.cos(a) * r; pos[k++] = al * pico * q; pos[k++] = Math.sin(a) * r; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  } };
}

// ---------- secos y papel ----------
/** Polvo que cae de `desde` a `hasta`: grumos finos. `poner(t)` con t desde que se vuelca; dura ~0.5 s. */
export function crearPolvo(n = 420, tono = '#fffaf0') {
  n *= 3;
  const m = new THREE.InstancedMesh(geoMiga(0), mate(tono, 0.95), n), o = new THREE.Object3D(); m.frustumCulled = false; m.castShadow = true;
  return { m, poner(t, desde, hasta) { for (let i = 0; i < n; i += 1) { const u = t - azar(i) * 0.3, y = desde - 7 * u * u - u * 0.8, viva = u > 0 && y > hasta; o.position.set((azar(i + 9) - 0.5) * 0.7 + (azar(i + 30) - 0.5) * u, y, (azar(i + 19) - 0.5) * 0.5 + (azar(i + 40) - 0.5) * u); o.scale.setScalar(viva ? 0.009 + azar(i + 50) ** 5 * 0.038 : 0.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
/** Papel de cocina que cae sobre un trozo y se moja. `poner(baja 0..1, moja 0..1)`. */
export function crearPapel(L = 3.6, altoTrozo = 1.05, rTrozo = 0.95) {
  const N = 84, geo = new THREE.PlaneGeometry(L, L, N, N).rotateX(-Math.PI / 2), p = geo.attributes.position, u = { uMoja: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: '#ddd6c8', roughness: 0.95, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uMoja = u.uMoja; sh.vertexShader = `varying vec3 vObj;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;'); sh.fragmentShader = `varying vec3 vObj; uniform float uMoja;\n${sh.fragmentShader}`.replace('#include <color_fragment>', `float d = length(vObj.xz) + sin(atan(vObj.z,vObj.x)*5.)*.07 + sin(atan(vObj.z,vObj.x)*11.+1.)*.04; float mo = uMoja > 0. ? 1.-smoothstep(uMoja*1.05-.12, uMoja*1.05, d) : 0.; vec2 q = abs(fract(vObj.xz*5.)-.5); float pto = smoothstep(.34,.16,length(q)); diffuseColor.rgb *= 1.-.06*pto; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.36,.29), mo*.85);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .45, mo);'); };
  const malla = new THREE.Mesh(geo, m); malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false; const X = Float32Array.from({ length: p.count }, (_, i) => p.getX(i)), Z = Float32Array.from({ length: p.count }, (_, i) => p.getZ(i));
  return { malla, poner(baja, moja) { for (let i = 0; i < p.count; i += 1) { const x = X[i], z = Z[i], d = Math.hypot(x, z), a = Math.atan2(z, x), cubre = altoTrozo * (1 - paso(rTrozo * 0.72, rTrozo * 1.5, d)) + 0.03, pliegue = Math.max(0, d - rTrozo * 0.8) * 0.17 * Math.sin(a * 5 + 1) * (0.6 + 0.4 * Math.sin(a * 2)); p.setY(i, mezclar(altoTrozo + 2.6 + Math.sin(x * 1.4 + 1) * 0.12 + Math.cos(z * 1.7) * 0.1, cubre + Math.max(0, pliegue + 0.05) + (ruido(x * 5, 1, z * 5) - 0.5) * 0.008, baja)); } p.needsUpdate = true; geo.computeVertexNormals(); u.uMoja.value = moja; } };
}
/** Regla de madera; una pulgada mide `pulgada` unidades y la primera va marcada. */
export function crearRegla(pulgada = 1.9, n = 3) {
  const w = pulgada * n + 0.3, t = lienzo(1024, 200, (x, W, H) => { x.fillStyle = '#f2cf86'; x.fillRect(0, 0, W, H); const k = W / w, x0 = 0.15 * k; x.fillStyle = '#e4572e'; x.fillRect(x0, 0, pulgada * k, 26); x.fillStyle = '#2a1608'; x.textAlign = 'center'; x.font = "800 84px 'Bricolage Grotesque', sans-serif"; for (let i = 0; i <= n * 8; i += 1) { const l = i % 8 === 0 ? 92 : i % 4 === 0 ? 66 : 40; x.fillRect(x0 + (i / 8) * pulgada * k - 3, 0, 6, l); if (i % 8 === 0 && i) x.fillText(String(i / 8), Math.min(W - 40, x0 + (i / 8) * pulgada * k), 175); } });
  const lado = mate('#c99a4c', 0.6), m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, w * 0.195), [lado, lado, new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }), lado, lado, lado]); m.castShadow = true; m.receiveShadow = true; m.userData.inicio = -w / 2 + 0.15; return m;
}
