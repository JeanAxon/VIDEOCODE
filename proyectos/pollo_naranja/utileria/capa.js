// La capa: maicena y harina dentro del cuenco de barro, grumos, taza medidora, polvo que cae, nube y pinzas.
import * as THREE from 'three';
import { azar, celda, glslAbollar, mezclar, paso, ruido } from './ruido3d.js';
import { lathe, mate, metal, sombras } from './cocina.js';
import { crearVapor } from './estudio.js';

const PARED = [[0.13, 1.0], [0.45, 1.68], [1.1, 2.1], [1.55, 2.3]];
/** Radio interior del cuenco de barro a la altura y. */
export const radioBarro = (y) => { for (let i = 1; i < PARED.length; i += 1) if (y <= PARED[i][0]) return mezclar(PARED[i - 1][1], PARED[i][1], Math.max(0, (y - PARED[i - 1][0]) / (PARED[i][0] - PARED[i - 1][0]))); return 2.3; };
const bulto = (x, z) => { let c = celda(x * 1.9 + 5, 0.5, z * 1.9), k = Math.sqrt(Math.max(0, 1 - (c.d / 0.62) ** 2)) * (0.35 + c.id * 0.65); c = celda(x * 4.3, 2.5, z * 4.3 + 3); k += Math.sqrt(Math.max(0, 1 - (c.d / 0.6) ** 2)) * 0.42 * c.id; return k; };
const grano = (x, z) => (ruido(x * 3, 1, z * 3) - 0.5) * 0.14 + (ruido(x * 9, 4, z * 9) - 0.5) * 0.045 + (ruido(x * 24, 7, z * 24) - 0.5) * 0.02;
const MAICENA = new THREE.Color('#f3f1ec'), HARINA = new THREE.Color('#dcc293'), MEZCLA = new THREE.Color('#eadcc0'), SOYA = new THREE.Color('#96551f'), GRUMO = new THREE.Color('#e6cfa3'), HONDO = new THREE.Color('#b8935c');

/** Seco del cuenco. `poner({ nivel, a, b, junta, moja, grumos, hueco })`: montes a (maicena) y b (harina), mancha de soya, grumos y hoyo del trozo. */
export function crearSeco() {
  const NR = 90, NA = 200, n = (NR + 1) * (NA + 1), pos = new Float32Array(n * 3), cc = new Float32Array(n * 3), idx = [], F = new Float32Array(n), G = new Float32Array(n), R0 = 1.95;
  for (let i = 0, v = 0; i <= NR; i += 1) for (let j = 0; j <= NA; j += 1, v += 1) { const q = i / NR, a = (j / NA) * 6.283185, x = Math.cos(a) * q * R0, z = Math.sin(a) * q * R0; F[v] = grano(x, z); G[v] = bulto(x, z); if (i < NR && j < NA) idx.push(v, v + 1, v + NA + 1, v + 1, v + NA + 2, v + NA + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cc, 3)); geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#e9e4dc', roughness: 0.97, envMapIntensity: 0.5 });
  mat.onBeforeCompile = (sh) => { sh.vertexShader = `varying vec3 vObj;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;'); sh.fragmentShader = `varying vec3 vObj;\n${glslAbollar('return rz(p*18.)*.6 + rz(p*46.)*.4;')}${sh.fragmentShader}`.replace('#include <normal_fragment_maps>', 'normal = abollar(normal, vObj, .008); totalEmissiveRadiance += vColor.rgb * vec3(.26,.21,.15);'); }; mat.customProgramCacheKey = () => 'seco_v4';
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = true; m.frustumCulled = false; let E = {}; const c = new THREE.Color();
  const alto = (x, z, q, f, g) => { const { nivel, a, b, junta, grumos, hueco } = E, s = 0.95 * (1 - junta), an = 0.5 + junta * 0.9; let y = a * Math.exp(-((x + s) ** 2 + z * z) / an) + b * Math.exp(-((x - s) ** 2 + z * z) / an) + f * (1 - 0.4 * grumos) + g * grumos * 0.3; if (hueco) y -= hueco.h * Math.exp(-((((x - hueco.x) ** 2 + (z - hueco.z) ** 2) / hueco.r ** 2) ** 2)); return nivel + y * (1 - paso(0.84, 1, q)); };
  return { m, altura: (x, z) => alto(x, z, Math.hypot(x, z) / radioBarro(E.nivel), grano(x, z), bulto(x, z)), poner(e) {
    E = { nivel: 0.13, a: 0, b: 0, junta: 0, moja: 0, grumos: 0, hueco: null, ...e }; m.visible = E.nivel > 0.14; if (!m.visible) return; const r = radioBarro(E.nivel) - 0.01;
    for (let i = 0, v = 0; i <= NR; i += 1) for (let j = 0; j <= NA; j += 1, v += 1) {
      const q = i / NR, a = (j / NA) * 6.283185, x = Math.cos(a) * q * r, z = Math.sin(a) * q * r; pos[v * 3] = x; pos[v * 3 + 1] = alto(x, z, q, F[v], G[v]); pos[v * 3 + 2] = z;
      const giro = F[v] * 5 * (1 + 2 * E.junta), w = paso(-0.16, 0.16, x + giro + Math.sin(z * 4) * 0.5 * E.junta) * Math.min(1, E.b * 4 + E.junta); c.copy(MAICENA).lerp(HARINA, w).lerp(MEZCLA, E.junta * 0.72);
      if (E.moja > 0) c.lerp(SOYA, (1 - paso(E.moja * 0.75, E.moja, Math.hypot(x, z * 1.15) + F[v] * 3)) * 0.92 * (1 - E.grumos)); if (E.grumos > 0) c.lerp(HONDO, E.grumos * 0.55 * (1 - paso(0, 0.4, G[v]))).lerp(GRUMO, E.grumos * paso(0.25, 0.8, G[v]) * 0.7);
      cc[v * 3] = c.r; cc[v * 3 + 1] = c.g; cc[v * 3 + 2] = c.b;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  } };
}

/** Miga irregular y barata para polvo y motas: nunca una bolita lisa. */
export const geoMiga = (d = 1) => { const s = new THREE.IcosahedronGeometry(1, d), p = s.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.55 + ruido(x * 1.7 + 4, y * 1.7, z * 1.7) * 0.9; p.setXYZ(i, x * k * 1.2, y * k * 0.85, z * k); } s.computeVertexNormals(); return s; };
/** Grumos sueltos, angulosos, sobre el seco. `poner(k, seco, evita)`: k tamaño; no pisa el radio `evita` del centro. */
export function crearGrumos(n = 54) {
  const g = new THREE.Group(), por = Math.ceil(n / 3), o = new THREE.Object3D(), mat = new THREE.MeshStandardMaterial({ roughness: 0.97, envMapIntensity: 0.5 }), tandas = [], tonos = ['#ead9b8', '#e2cb9f', '#eee2c8', '#d9bc8a'].map((h) => new THREE.Color(h));
  mat.onBeforeCompile = (sh) => { sh.vertexShader = `varying vec3 vObj;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;'); sh.fragmentShader = `varying vec3 vObj;\n${glslAbollar('return rz(p*9.)*.6 + rz(p*24.)*.4;')}${sh.fragmentShader}`.replace('#include <normal_fragment_maps>', 'normal = abollar(normal, vObj, .055);'); }; mat.customProgramCacheKey = () => 'grumo_v1';
  for (let v = 0; v < 3; v += 1) { const s = new THREE.SphereGeometry(1, 84, 56), p = s.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let c = celda(x * 1.5 + v * 9, y * 1.5, z * 1.5); const a = c.id * 0.3 + c.inclina * 0.16; c = celda(x * 3.7 + v * 5, y * 3.7, z * 3.7); const k = 0.72 + a + c.id * 0.16 + c.inclina * 0.06 + (ruido(x * 7, y * 7, z * 7 + v) - 0.5) * 0.2 + (ruido(x * 17, y * 17, z * 17 + v) - 0.5) * 0.1; p.setXYZ(i, x * k, y * k * 0.82, z * k); } s.computeVertexNormals(); const m = new THREE.InstancedMesh(s, mat, por); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < por; i += 1) m.setColorAt(i, tonos[(i + v) % 4]); g.add(m); tandas.push(m); }
  return { g, poner(k, seco, evita = 0) { g.visible = k > 0.01; if (!g.visible) return; tandas.forEach((m, v) => { for (let i = 0; i < por; i += 1) { const s = i * 2.3 + v * 71, a = azar(s) * 6.283, d = Math.max(evita, Math.sqrt(azar(s + 1)) * 1.6), x = Math.cos(a) * d, z = Math.sin(a) * d, e = k * (0.07 + azar(s + 2) ** 2 * 0.2); o.position.set(x, seco.altura(x, z) + e * 0.35, z); o.rotation.set(azar(s + 3) * 6, azar(s + 4) * 6, 0); o.scale.setScalar(Math.max(0.0001, e)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }); } };
}

/** Taza medidora de metal con mango hacia `lado`; girar `g.rotation.x` la vuelca hacia la cámara. */
export function crearTazaMedidora(tono, lado = 1) {
  const g = new THREE.Group(), a = metal('#dfe3e8', 0.24); a.side = THREE.DoubleSide; g.add(new THREE.Mesh(lathe([[0, 0], [0.6, 0], [0.7, 0.06], [0.8, 0.86], [0.86, 0.9], [0.84, 0.94], [0.76, 0.9], [0.66, 0.1], [0, 0.06]], 80, 60), a));
  const mango = new THREE.Mesh(new THREE.BoxGeometry(6, 0.07, 0.36), a); mango.position.set(lado * 3.8, 0.88, 0); g.add(mango); const s = new THREE.SphereGeometry(1, 60, 24, 0, 6.2832, 0, Math.PI / 2), p = s.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setY(i, y * (1 + (ruido(x * 4, y, z * 4) - 0.5) * 0.9) + (ruido(x * 13, 2, z * 13) - 0.5) * 0.1 * y); } s.computeVertexNormals(); const lleno = new THREE.Mesh(s, mate(tono, 0.96)); g.add(sombras(lleno)); sombras(g);
  return { g, llenar(k) { lleno.visible = k > 0.03; const r = mezclar(0.66, 0.77, k); lleno.position.y = 0.1 + 0.76 * k; lleno.scale.set(r, 0.2 * k + 0.02, r); } };
}
/** Polvo cayendo sin parar entre los segundos a y b, desde `o` [x,y,z] hasta la altura `suelo`. */
export function crearLluvia(n = 600, tono = '#f3f1ec', { ancho = 0.6, fondo = 0.3, tam = 1 } = {}) {
  n *= 4;
  const m = new THREE.InstancedMesh(geoMiga(0), mate(tono, 0.96), n), o = new THREE.Object3D(); m.frustumCulled = false; m.castShadow = true;
  return { m, poner(t, a, b, [x, y, z], suelo) { const dur = Math.sqrt((2 * Math.max(0.1, y - suelo)) / 12); m.visible = t > a && t < b + dur; if (!m.visible) return; for (let i = 0; i < n; i += 1) { const f = t / dur + azar(i), u = f - Math.floor(f), nace = t - u * dur, s = i * 1.9 + Math.floor(f) * 3.7, abre = 0.55 + u * 0.75; o.position.set(x + (azar(s) - 0.5) * ancho * abre, y - 6 * (u * dur) ** 2, z + (azar(s + 1) - 0.5) * fondo * abre); o.scale.setScalar(nace > a && nace < b ? tam * (0.009 + azar(s + 2) ** 6 * 0.034) : 0.0001); o.rotation.set(azar(s + 5) * 6, azar(s + 6) * 6, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
/** Nube de polvo que se abre al caer algo. `poner(t)` desde el golpe. */
export function crearNube(tam = 1, op = 0.5, tono = '#fff6e6') {
  const v = crearVapor(11, 1); v.g.children.forEach((s) => s.material.color.set(tono));
  return { g: v.g, poner(t) { v.g.visible = t > 0 && t < 1.5; v.g.children.forEach((s, i) => { const a = (i / 11) * 6.283 + azar(i), k = 1 - Math.exp(-Math.max(0, t) * 3.4), d = k * (0.5 + azar(i + 4) * 0.7) * tam; s.position.set(Math.cos(a) * d, 0.1 + k * (0.25 + azar(i + 8) * 0.6) * tam, Math.sin(a) * d * 0.7); s.scale.setScalar((0.5 + k * 1.3) * tam); s.material.opacity = op * paso(0, 0.08, t) * (1 - paso(0.35, 1.4, t)); s.material.rotation = i + t * 0.4; }); } };
}
/** Pinzas que bajan desde arriba; las puntas aprietan en x = ±abre a la altura 0. */
export function crearPinzas(abre = 0.95) {
  const g = new THREE.Group(), a = metal('#dfe3e8', 0.22); for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[abre * s, -0.1, 0], [(abre + 0.16) * s, 0.7, 0], [(abre + 0.1) * s, 2, 0], [0.5 * s, 5, 0], [0.18 * s, 9, 0]].map((p) => new THREE.Vector3(...p))), b = new THREE.Mesh(new THREE.TubeGeometry(c, 70, 0.07, 12).scale(1, 1, 3), a), pala = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), a); pala.scale.set(0.07, 0.42, 0.36); pala.position.set(abre * s, 0.02, 0); g.add(b, pala); } return sombras(g);
}
