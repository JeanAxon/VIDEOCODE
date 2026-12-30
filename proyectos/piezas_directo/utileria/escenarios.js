// Lugares con detalle: materiales con relieve, cantos redondeados, hierba, cielo con nubes. En metros, suelo en y = 0, abiertos hacia +z.
import * as T from 'three';
import { crearCieloNoche } from '@libreria/cielo3d/index.js';
import { GLSL_SOL, ponerSol, uniformesSol } from '@libreria/cielo3d/astros.js';
import { cvt, lathe, mat, mesh } from '../motor/web/formas.js';
import { azar, bola, caja, cil, madera, sillares, tubo } from '../motor/web/detalle.js';

const TAU = Math.PI * 2, cl = (x) => Math.min(1, Math.max(0, x));
const rep = (t, x, y) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
/** Ruido suave de 0 a 1 en n × n que se repite sin costura. */
function ruido(n, semilla, base = 4, octavas = 5) {
  const r = azar(semilla), s = new Float32Array(n * n); let peso = 0;
  for (let o = 0, c = base, k = 1; o < octavas && c <= n; o++, c *= 2, k *= .55) {
    const v = Float32Array.from({ length: c * c }, r); peso += k;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let u = x / n * c, w = y / n * c; const a = u | 0, b = w | 0, e = (a + 1) % c, f = (b + 1) % c; u -= a; w -= b; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w);
      s[y * n + x] += k * ((v[b * c + a] * (1 - u) + v[b * c + e] * u) * (1 - w) + (v[f * c + a] * (1 - u) + v[f * c + e] * u) * w);
    }
  }
  return s.map((q) => cl((q / peso - .5) * 1.8 + .5));
}
const lienzo = (n, pinta) => rep(cvt(n, n, (x) => { const d = x.createImageData(n, n), c = [0, 0, 0]; for (let i = 0; i < n * n; i++) { pinta(i, c); d.data[i * 4] = c[0]; d.data[i * 4 + 1] = c[1]; d.data[i * 4 + 2] = c[2]; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); }), 1, 1);
const rgb = (c) => { const k = new T.Color(c); return [k.r, k.g, k.b].map((v) => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); };
/** Material de dos tonos con relieve: yeso, tierra, piedra, mármol (vetas). `veces`: repeticiones a lo ancho y a lo alto. */
export function rugoso(claro, oscuro, { veces = [1, 1], relieve = .01, semilla = 1, base = 4, vetas = 0, grano = .25, ...o } = {}) {
  const n = 256, a = ruido(n, semilla, base), b = ruido(n, semilla + 7, 32, 3), A = rgb(claro), B = rgb(oscuro);
  const k = (i) => (vetas ? Math.pow(1 - Math.abs(2 * a[i] - 1), vetas) : a[i]) * (1 - grano) + b[i] * grano;
  const mapa = lienzo(n, (i, c) => { const q = k(i); for (let j = 0; j < 3; j++) c[j] = A[j] + (B[j] - A[j]) * q; }), alto = lienzo(n, (i, c) => { c[0] = c[1] = c[2] = 255 * (1 - k(i)); });
  mapa.repeat.set(...veces); alto.repeat.set(...veces); alto.colorSpace = T.NoColorSpace;
  return mat({ map: mapa, bumpMap: alto, bumpScale: relieve, roughness: .92, ...o });
}
/** Baldosas con junta hundida y tono algo distinto en cada una. tono(i, j) → color. n: baldosas por repetición. */
export function baldosas(n, tono, { junta = '#cfc6b4', veces = [1, 1], relieve = .006, hueco = .035, roughness = .35, ...o } = {}) {
  const N = 1024, l = N / n, h = l * hueco, r = azar(n + 3), v = Array.from({ length: n * n }, () => .9 + r() * .16);
  const dibuja = (alto) => { const t = rep(cvt(N, N, (x) => { x.fillStyle = alto ? '#000' : junta; x.fillRect(0, 0, N, N); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = alto ? '#fff' : new T.Color(tono(i, j)).multiplyScalar(v[j * n + i]).getStyle(); x.beginPath(); x.roundRect(i * l + h, j * l + h, l - 2 * h, l - 2 * h, l * .06); x.fill(); } }), ...veces); t.anisotropy = 8; if (alto) t.colorSpace = T.NoColorSpace; return t; };
  return mat({ map: dibuja(false), bumpMap: dibuja(true), bumpScale: relieve, roughness, ...o });
}
const suelo = (a, f, m, p, g) => { const s = mesh(new T.PlaneGeometry(a, f), m, p, g); s.rotation.x = -Math.PI / 2; s.castShadow = false; return s; };
const azar3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const ruido3 = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), s = (q) => q * q * (3 - 2 * q), u = s(x - a), v = s(y - b), w = s(z - c); let t = 0; for (let i = 0; i < 8; i++) { const p = i & 1, q = i >> 1 & 1, r = i >> 2; t += azar3(a + p, b + q, c + r) * (p ? u : 1 - u) * (q ? v : 1 - v) * (r ? w : 1 - w); } return t; };
const tonoPiedra = (x, y, z) => { const g = ruido3(x * 7, y * 7, z * 7), m = ruido3(x * 24, y * 24, z * 24), f = ruido3(x * 75, y * 75, z * 75); return .62 + .3 * g + .16 * m + (f > .74 ? -.16 : f < .2 ? .1 : 0); };
export const roca = (r, m, pos, g, semilla = 1, aplana = .7) => {
  const q = new T.SphereGeometry(r, 128, 96), a = q.attributes.position, v = new T.Vector3(), z = azar(semilla), planos = Array.from({ length: 11 }, () => new T.Vector3(z() - .5, z() - .5, z() - .5).normalize());
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); for (const n of planos) { const d = v.dot(n) - r * .8; if (d > 0) v.addScaledVector(n, -d * .8); } const k = 1 + .05 * Math.sin(v.x / r * 5 + semilla) * Math.cos(v.z / r * 4) + .03 * Math.sin(v.y / r * 9 + semilla * 2); a.setXYZ(i, v.x * k, v.y * k * aplana, v.z * k); }
  const c = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const k = tonoPiedra(a.getX(i) + semilla, a.getY(i), a.getZ(i)); c[i * 3] = k; c[i * 3 + 1] = k * .985; c[i * 3 + 2] = k * .95; } q.setAttribute('color', new T.BufferAttribute(c, 3)); // color en el volumen: ni estrella ni rayas
  q.computeVertexNormals(); return mesh(q, m, pos, g);
};
/** Matas de hierba: n briznas curvas donde diga sitio(azar) → [x, y, z] (o null). Una sola malla. */
export function hierba(n, sitio, { alto = .12, color = '#5f9a38', punta = '#a8cf5c', semilla = 4 } = {}) {
  const g = new T.BufferGeometry(), p = [], c = [], id = [], A = new T.Color(color), B = new T.Color(punta);
  for (let b = 0; b < 5; b++) { const a = b * 2.4, w = .009, dx = Math.cos(a), dz = Math.sin(a), h = .7 + (b * 37 % 10) / 22; for (let k = 0; k < 4; k++) { const t = k / 3, e = .55 * t * t, x = dx * (.02 + e * .5), z = dz * (.02 + e * .5), s = w * (1 - t * .92) / .12; for (const q of [-1, 1]) { p.push(x - dz * s * q, t * h, z + dx * s * q); const m = A.clone().multiplyScalar(.45 + .55 * t).lerp(B, t * t); c.push(m.r, m.g, m.b); } if (k) { const i = b * 8 + k * 2; id.push(i - 2, i - 1, i, i - 1, i + 1, i); } } }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(id);
  const m = new T.InstancedMesh(g, mat({ vertexColors: true, roughness: .85, side: T.DoubleSide }), n), r = azar(semilla), M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0); let k = 0;
  for (let i = 0; i < n; i++) { const s = sitio(r); if (!s) continue; const e = alto * (.6 + r() * .8); M.compose(new T.Vector3(...s), q.setFromAxisAngle(Y, r() * TAU), new T.Vector3(e, e, e)); m.setMatrixAt(k, M); m.setColorAt(k, new T.Color().setScalar(.8 + r() * .4)); k++; }
  m.count = k; m.receiveShadow = true; m.castShadow = false; m.computeBoundingSphere(); return m;
}
/** Copa de hojas: masa redonda hecha de muchas hojitas, sin que se noten bolas. */
function follaje(radio, color, claro, n = 900, semilla = 2) {
  const h = new T.CircleGeometry(.5, 8); h.scale(.6, 1, 1); const m = new T.InstancedMesh(h, mat({ roughness: .8, side: T.DoubleSide }), n), r = azar(semilla), M = new T.Matrix4(), q = new T.Quaternion(), A = new T.Color(color), B = new T.Color(claro), g = new T.Group();
  const lob = Array.from({ length: 7 }, () => new T.Vector3((r() - .5) * 1.2, (r() - .4) * .8, (r() - .5) * 1.1));
  for (let i = 0; i < n; i++) { const d = new T.Vector3(r() - .5, r() - .5, r() - .5).normalize(), L = lob[i % 7], v = d.clone().multiplyScalar(.55 * (.84 + r() * .32)).add(L).multiplyScalar(radio), e = radio * (.085 + r() * .07); q.setFromUnitVectors(new T.Vector3(0, 0, 1), d.clone().add(new T.Vector3(r() - .5, r() - .5, r() - .5)).normalize()); M.compose(v, q, new T.Vector3(e, e, e)); m.setMatrixAt(i, M); m.setColorAt(i, A.clone().lerp(B, cl(d.y * .5 + .4 + (r() - .5) * .4))); }
  for (const L of lob) bola(radio * .53, mat({ color: A.clone().multiplyScalar(.8), roughness: 1 }), L.clone().multiplyScalar(radio).toArray(), g);
  m.castShadow = m.receiveShadow = true; g.add(m); return g;
}
/** Árbol frondoso, de unos 3 m. familia: arbol */
export function crearArbolHojas({ alto = 3, color = '#3d6f2b', claro = '#8dbb4a', semilla = 2 } = {}) {
  const g = new T.Group(), k = alto / 3, m = rugoso('#7a5836', '#3f2a18', { veces: [2, 3], relieve: .03, base: 8 });
  tubo([[0, 0, 0], [.03 * k, .6 * k, 0], [-.02 * k, 1.2 * k, .03 * k], [.02 * k, 1.9 * k, 0]], .09 * k, m, g); tubo([[0, 1 * k, 0], [.25 * k, 1.4 * k, .05 * k], [.45 * k, 1.9 * k, .05 * k]], .045 * k, m, g);
  const c = follaje(.95 * k, color, claro, 4200, semilla); c.position.y = 2.15 * k; g.add(c); return g;
}

/**
 * Cielo con nubes de verdad (masas que se deshilachan y se iluminan por arriba), para ver detrás de cualquier exterior. fluir(t) las mueve. familia: cielo
 * sol: true o { rumbo, alto, tamano } dibuja el disco del sol (de noche, `noche: { luna }`); `astro` de la salida dice de dónde viene la luz.
 * noche: ficha del cielo de noche (contaminacion, rumbo, fugaces...) · hora: 'dia' | 'atardecer' | 'gris' | 'noche' · nubes: 0 a 1 · radio: 60 en el mundo de los dos de medio cuerpo.
 */
export function crearCieloNubes({ hora = 'dia', nubes = .6, radio = 38, semilla = 1, noche = {}, sol = null } = {}) {
  if (hora === 'noche') { const c = crearCieloNoche({ nubes: nubes * .2, ...noche }); return { grupo: c.grupo, astro: c.luna, ponerAstro: (o) => c.poner({ luna: o || null }).luna, fluir: (t = 0) => { c.poner({ t }); } }; } // Vía Láctea y estrellas: libreria/cielo3d
  const C = { dia: ['#3a8fe0', '#bfe3f7', '#ffffff', '#b7d0e8'], atardecer: ['#5e79b8', '#ffd2a0', '#fff0dc', '#c98f8c'], gris: ['#8fa2b2', '#d5dde2', '#eef1f3', '#9aa8b4'], noche: ['#0b1534', '#2c4672', '#7f94bd', '#22345a'] }[hora];
  const n = 256, R = [3, 11, 19, 27].map((s) => ruido(n, s + semilla)), d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) for (let j = 0; j < 4; j++) d[i * 4 + j] = 255 * R[j][i];
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  const u = { uR: { value: t }, uT: { value: 0 }, uN: { value: nubes }, uS: { value: semilla }, ...Object.fromEntries(['uAlto', 'uBajo', 'uLuz', 'uSom'].map((k, i) => [k, { value: new T.Color(C[i]) }])), ...uniformesSol() }, astro = ponerSol(u, hora === 'gris' ? null : sol);
  const m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uR; uniform float uT, uN, uS; uniform vec3 uAlto, uBajo, uLuz, uSom;
${GLSL_SOL}
float azar(float i) { return fract(sin(i * 91.7 + uS * 7.3) * 4375.85); }
float masa(vec2 p) {
  vec2 w = textureLod(uR, p * 2.2 + uT * .002, 0.).rg - .5; float n = textureLod(uR, p * 4.2 + w * .12, 0.).b * .6 + textureLod(uR, p * 12.5 + w * .3, 0.).a * .28 + textureLod(uR, p * 31., 0.).b * .12, d = 0.;
  float corre = uT * .003; for (int j = 0; j < 4; j++) for (int i = -1; i <= 1; i++) { // una nube posible por casilla del cielo
    float f = float(j), ancho = .19 + f * .05, x = p.x + corre * (1. + f * .3) + f * .41, k = floor(x / ancho) + float(i), s = k * 7.13 + f * 31.7; if (azar(s) > uN) continue;
    vec2 c = vec2((k + .3 + .4 * azar(s + 1.)) * ancho, .13 + f * .1 + .05 * azar(s + 2.)), q = (vec2(x, p.y) + w * .03 - c) / (ancho * (.42 + .3 * azar(s + 3.)));
    q.y *= q.y < 0. ? 4.2 : 1.9; d = max(d, 1. - length(q)); }
  return d * 1.25 + (n - .6) * .8;
}
void main() {
  vec3 D = normalize(vD); vec2 p = vec2(atan(D.x, -D.z), asin(clamp(D.y, -1., 1.)));
  vec3 c = mix(uBajo, uAlto, smoothstep(-.02, .42, p.y)); float e = masa(p), d = smoothstep(.0, .42, e);
  if (d > .003) { float l = clamp(.74 + (e - masa(p + vec2(-.006, .011))) * 1.5 + (e - masa(p + vec2(-.018, .034))) * .55, 0., 1.); c = mix(c, mix(uSom, uLuz, l), d * .97); }
  c = conSol(c, D, d * .97);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}` });
  const o = new T.Mesh(new T.SphereGeometry(radio, 48, 32), m); o.frustumCulled = false; o.renderOrder = -10; const grupo = new T.Group(); grupo.add(o);
  return { grupo, astro, ponerAstro: (o) => ponerSol(u, hora === 'gris' ? null : o), fluir: (s = 0) => { u.uT.value = s; } };
}

/** Prado con hierba, lomas, árboles y cielo con nubes; el centro queda libre para actuar. fluir(t) mueve las nubes. familia: campo */
export function crearPrado({ hora = 'dia', arboles = true } = {}) {
  const grupo = new T.Group(), verde = rugoso('#86b04c', '#4f8230', { veces: [14, 14], relieve: .03, base: 8 }), cielo = crearCieloNubes({ hora }); grupo.add(cielo.grupo);
  suelo(60, 34, verde, [0, 0, -9], grupo);
  grupo.add(hierba(5200, (r) => { const x = (r() - .5) * 9, z = 2 - r() * 7; return Math.hypot(x, z) < .75 ? null : [x, 0, z]; }, { alto: .1 }));
  lomas(grupo, verde); if (arboles) [[-2.5, -4.2, 3.1], [2.9, -5.4, 3.6], [-5.2, -8, 4]].forEach(([x, z, a], i) => { const q = crearArbolHojas({ alto: a, semilla: i + 2 }); q.position.set(x, 0, z); grupo.add(q); });
  return { grupo, fluir: cielo.fluir, ponerAstro: cielo.ponerAstro };
}
function lomas(grupo, m) {
  [[-9, -19, 11, 1.7, '#c4d6a4'], [9, -22, 13, 2.2, '#bcd6bb'], [0, -27, 17, 3, '#b8d4d6']].forEach(([x, z, r, h, c]) => { const q = m.clone(); q.color.set(c); const o = mesh(new T.SphereGeometry(1, 64, 32), q, [x, -.4, z], grupo); o.scale.set(r, h, r * .5); o.castShadow = false; });
}

/** Orilla de río con piedra plana para golpear ropa, juncos, hierba, lomas y cielo con nubes; fluir(t) mueve el agua y las nubes. familia: rio */
export function crearRio({ hora = 'dia' } = {}) {
  const { grupo, fluir: nubes, ponerAstro } = (() => { const c = crearCieloNubes({ hora, nubes: .7 }), g = new T.Group(); g.add(c.grupo); return { grupo: g, fluir: c.fluir, ponerAstro: c.ponerAstro }; })();
  const verde = rugoso('#86b04c', '#4f8230', { veces: [12, 6], relieve: .03, base: 8 }), p = mat({ color: '#b5afa3', vertexColors: true, roughness: .92 }), barro = rugoso('#a98a5c', '#6c5232', { veces: [10, 1], relieve: .02, base: 8 });
  suelo(40, .75, verde, [0, .02, -.55], grupo); suelo(60, 26, verde, [0, .02, -16.9], grupo); suelo(20, .7, barro, [0, .012, .1], grupo); lomas(grupo, verde);
  suelo(20, 6, rugoso('#7d8a72', '#3d4c42', { veces: [10, 3], relieve: .03, base: 16 }), [0, -.16, 3.15], grupo); suelo(20, 3.2, barro, [0, -.16, -2.4], grupo);
  const g = new T.PlaneGeometry(20, 6, 150, 60), a = g.attributes.position; g.rotateX(-Math.PI / 2);
  const onda = rugoso('#fff', '#000', { veces: [9, 5], base: 8, grano: .1 }).bumpMap, liquido = new T.MeshPhysicalMaterial({ color: '#2b8fae', roughness: .06, bumpMap: onda, bumpScale: .035, transparent: true, opacity: .82, envMapIntensity: 1.6 });
  mesh(g, liquido, [0, 0, 3.15], grupo, false).receiveShadow = true; const otra = mesh(g, liquido, [0, 0, -2.45], grupo, false); otra.scale.z = .54; otra.receiveShadow = true;
  const mesa = roca(.4, p, [0, .37, .52], grupo, 3, .9); { const q = mesa.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y > .2) q.setY(i, .2 + .03 * (1 - Math.exp(-(y - .2) / .03))); } mesa.geometry.computeVertexNormals(); mesa.scale.set(1.12, 1.49, 1.12); }
  [[-1.05, .1, .55, .3], [1.1, .08, .7, .34], [-.75, .02, 1.35, .2], [.85, 0, 1.7, .16], [-1.9, .1, .2, .4], [2.0, .1, .1, .42], [-.6, .01, .2, .08], [.62, .01, .16, .1], [.45, .01, .95, .09], [-1.4, .02, .1, .13]].forEach(([x, y, z, r], i) => roca(r, p, [x, y, z], grupo, i + 5));
  grupo.add(hierba(2600, (r) => { const x = (r() - .5) * 9, z = -.2 - r() * .7; return Math.abs(x) < .55 && z > -.75 ? null : [x, .02, z]; }, { alto: .13 }), hierba(3600, (r) => [(r() - .5) * 15, .02, -4.1 - r() * 5], { alto: .18, semilla: 9 }));
  const hoja = mat({ color: '#5b9440', roughness: .75, side: T.DoubleSide }), puro = rugoso('#7a4a24', '#4e2c12', { veces: [3, 3] }), z0 = azar(12);
  for (let i = 0; i < 34; i++) { const x = (i % 2 ? 1 : -1) * (1.02 + z0() * 1.3), z = -.32 + z0() * .5, h = .45 + z0() * .5, s = (z0() - .5) * .35, q = tubo([[x, 0, z], [x + s * .25, h * .5, z + .01], [x + s, h, z + s * .4]], .007, hoja, grupo); q.castShadow = true; if (i % 3 === 0) { const c = mesh(new T.CapsuleGeometry(.02, .1, 6, 14), puro, [x + s, h + .02, z + s * .4], grupo); c.rotation.z = -s; } }
  for (const [x, z, k] of [[-3.1, -5.6, 3.2], [3.4, -6.8, 3.8]]) { const q = crearArbolHojas({ alto: k, semilla: k * 10 | 0 }); q.position.set(x, 0, z); grupo.add(q); }
  const fluir = (t = 0) => { for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, .016 * Math.sin(x * 5 - t * 4 + Math.sin(z * 3)) + .01 * Math.sin(z * 9 + t * 3 + x * 2)); } a.needsUpdate = true; g.computeVertexNormals(); onda.offset.set(t * .06, t * .025); nubes(t); };
  fluir(); return { grupo, fluir, ponerAstro, alturaPiedra: .71 };
}

/** Lavandería romana: muro pintado con zócalo, columnas acanaladas, hornacina con ánforas y piso de mosaico. familia: lavanderia */
export function crearLavanderiaRomana() {
  const grupo = new T.Group(), marmol = rugoso('#efe7d8', '#b7a78d', { veces: [1, 2], relieve: .004, vetas: 5, roughness: .45 }), largo = marmol.clone(), crema = rugoso('#ecdcb6', '#d3bd8c', { veces: [6, 1], relieve: .003 }), M = [9, -1.5];
  for (const k of ['map', 'bumpMap']) { largo[k] = marmol[k].clone(); largo[k].repeat.set(9, .6); }
  const rojo = rugoso('#a93a28', '#852618', { veces: [5, 2], relieve: .006, semilla: 3 }), ocre = rugoso('#dba844', '#bb842c', { veces: [5, 1], relieve: .006, semilla: 5 }), hondo = rugoso('#8f2a1c', '#6d1c12', { veces: [1, 1.4], relieve: .006, semilla: 8 });
  mesh(new T.PlaneGeometry(M[0], 2.05), rojo, [0, 1.02, M[1]], grupo); mesh(new T.PlaneGeometry(M[0], 1.4), ocre, [0, 2.75, M[1]], grupo);
  caja(M[0], .3, .06, largo, [0, .15, M[1] + .03], grupo, .012); caja(M[0], .05, .09, crema, [0, .32, M[1] + .04], grupo, .02); caja(M[0], .08, .1, crema, [0, 2.06, M[1] + .04], grupo, .025); caja(M[0], .05, .06, crema, [0, 2.16, M[1] + .03], grupo, .02);
  for (let i = -3; i <= 3; i++) { const x = i * 1.25 + .625; mesh(new T.PlaneGeometry(.92, 1.36), hondo, [x, 1.18, M[1] + .006], grupo); for (const [w, h, dx, dy] of [[.98, .035, 0, .69], [.98, .035, 0, -.69], [.035, 1.41, .475, 0], [.035, 1.41, -.475, 0]]) caja(w, h, .03, crema, [x + dx, 1.18 + dy, M[1] + .015], grupo, .01); }
  const s = azar(6), T4 = ['#e6dac0', '#dccfb2', '#d2c3a2', '#e9dfca'], piso = baldosas(32, (i, j) => { const q = Math.max(Math.abs(i % 16 - 7.5), Math.abs(j % 16 - 7.5)), c = Math.abs(i % 16 - 7.5) + Math.abs(j % 16 - 7.5); return q > 6.6 ? '#33414f' : c < 2.2 ? '#b4553c' : c > 6 && c < 7.6 ? '#b98a4a' : T4[s() * 4 | 0]; }, { junta: '#a89c84', veces: [4.5, 4], hueco: .06, relieve: .004, roughness: .5 });
  suelo(9, 8, piso, [0, 0, 1.8], grupo);
  const fuste = (() => { const g = new T.CylinderGeometry(.122, .138, 2.14, 96, 12), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z); if (r < .05) continue; const k = 1 - .075 * Math.abs(Math.sin(Math.atan2(z, x) * 10)) ** .7; a.setX(i, x * k); a.setZ(i, z * k); } g.computeVertexNormals(); return g; })();
  for (const x of [-1.25, 1.25, -3.6, 3.6]) { caja(.44, .07, .44, marmol, [x, .035, -1.1], grupo, .012); lathe([[.2, .07], [.205, .1], [.19, .13], [.165, .14], [.165, .16], [.178, .18], [.165, .21], [.14, .22]], marmol, [x, 0, -1.1], grupo); mesh(fuste, marmol, [x, 1.28, -1.1], grupo); lathe([[.12, 2.34], [.14, 2.35], [.14, 2.37], [.125, 2.38], [.15, 2.43], [.19, 2.46], [.19, 2.48], [0, 2.48]], marmol, [x, 0, -1.1], grupo); caja(.44, .08, .44, marmol, [x, 2.52, -1.1], grupo, .012); }
  caja(9, .16, .34, largo, [0, 2.64, -1.1], grupo, .015); caja(9, .05, .42, largo, [0, 2.75, -1.1], grupo, .015); caja(9, .16, .36, crema, [0, 2.86, -1.1], grupo, .015);
  const barro = rugoso('#c9683a', '#96431f', { veces: [2, 2], relieve: .004 }); for (const [x, k] of [[-2.35, 1], [-2.02, .72], [2.5, .9]]) { const v = lathe([[0, 0], [.07, 0], [.08, .03], [.17, .26], [.19, .4], [.15, .53], [.07, .6], [.06, .7], [.09, .73], [.075, .74], [.05, .7]], barro, [x, 0, -1.22], grupo); v.scale.setScalar(k); for (const q of [-1, 1]) tubo([[q * .062, .68, 0], [q * .15, .67, 0], [q * .16, .56, 0], [q * .14, .5, 0]], .014, barro, v); }
  return grupo;
}

/** Patio antiguo de entramado: vigas con clavijas, yeso, zócalo de piedra, ventana emplomada con flores, leña y suelo de tierra con cantos. familia: patio */
export function crearPatioAntiguo() {
  const grupo = new T.Group(), z = -1.6, v = madera('#6e4a2c', { alta: true, relieve: .012 }), h = madera('#6a4629', { relieve: .012, semilla: 7 }), yeso = rugoso('#f1e6cd', '#cdb88f', { veces: [5, 2], relieve: .012, grano: .4 });
  mesh(new T.PlaneGeometry(9, 3.6), yeso, [0, 1.8, z], grupo); const zoc = mesh(new T.PlaneGeometry(9, .42), sillares('#a59c8c', 8, .375, { relieve: .02 }), [0, .21, z + .1], grupo); zoc.castShadow = false; caja(9, .05, .13, rugoso('#b3aa98', '#8a8172', { veces: [8, 1] }), [0, .44, z + .05], grupo, .015);
  const r = azar(4), viga = (a, l, m, pos, giro = 0) => { const o = caja(a, l, .12, m, pos, grupo, .022); o.rotation.z = giro + (r() - .5) * .012; return o; }, clavo = mat({ color: '#3c2614', roughness: .8 });
  for (const x of [-4.2, -3.1, -2, -.9, .9, 2, 3.1, 4.2]) { viga(.15 + r() * .02, 3.2, v, [x, 2.05, z + .04]); for (const y of [.62, .98, 2.14, 2.28]) cil(.012, .02, clavo, [x + (r() - .5) * .05, y, z + .105], grupo).rotation.x = Math.PI / 2; }
  for (const y of [.55, .95, 2.22, 3.3]) { const o = caja(9, .14, .13, h, [0, y, z + .05], grupo, .022); o.rotation.z = (r() - .5) * .004; }
  for (const q of [-1, 1]) for (const x of [1.45, 2.55]) viga(.11, 1.62, v, [q * x, 1.58, z + .025], q * (x < 2 ? .68 : -.68));
  // ventana de cristales pequeños, con repisa y maceta
  mesh(new T.PlaneGeometry(.8, .86), new T.MeshPhysicalMaterial({ color: '#35505c', roughness: .12, clearcoat: 1, emissive: '#e8a24a', emissiveIntensity: .1 }), [0, 1.58, z + .02], grupo); const plomo = mat({ color: '#3a3d42', metalness: .6, roughness: .5 });
  for (let i = -5; i <= 5; i++) for (const q of [-1, 1]) { const x = i * .15, a = Math.max(-.4, x - .43), b = Math.min(.4, x + .43); if (b - a < .05) continue; const o = caja((b - a) * 1.414, .009, .012, plomo, [(a + b) / 2, 1.58 + q * ((a + b) / 2 - x), z + .03], grupo, .003); o.rotation.z = q * Math.PI / 4; }
  for (const [a, l, x, y] of [[.07, 1, -.42, 1.58], [.07, 1, .42, 1.58], [.05, .9, 0, 1.58]]) caja(a, l, .1, v, [x, y, z + .05], grupo, .014); for (const y of [1.12, 2.04]) caja(.92, .07, .11, h, [0, y, z + .055], grupo, .014); caja(1.06, .045, .24, h, [0, 1.07, z + .12], grupo, .014);
  caja(.7, .11, .13, h, [0, 1.15, z + .16], grupo, .012); grupo.add(hierba(70, (q) => [(q() - .5) * .62, 1.19, z + .16 + (q() - .5) * .06], { alto: .13, color: '#3f7a30' })); const f = azar(8), pet = ['#e2483c', '#f0a53a', '#e2483c'].map((c) => mat({ color: c, roughness: .7, side: T.DoubleSide }));
  for (let i = 0; i < 17; i++) { const o = new T.Group(); o.position.set((f() - .5) * .62, 1.27 + f() * .07, z + .18 + f() * .06); o.rotation.set(f() * .8, f(), f()); grupo.add(o); for (let k = 0; k < 6; k++) { const e = mesh(new T.CircleGeometry(.014, 10), pet[i % 3], [Math.cos(k * 1.047) * .015, Math.sin(k * 1.047) * .015, 0], o); e.rotation.x = .3; } bola(.008, mat({ color: '#f6d34a' }), [0, 0, .004], o); }
  // suelo, cantos y briznas
  suelo(10, 8, rugoso('#b8946a', '#7c5b3a', { veces: [6, 5], relieve: .025, base: 6, grano: .4 }), [0, 0, 1.6], grupo);
  const canto = new T.IcosahedronGeometry(1, 3), I = new T.InstancedMesh(canto, rugoso('#b5ada0', '#857d70', { relieve: .1 }), 260), Q = new T.Matrix4(), giro = new T.Quaternion(), E = new T.Euler(), c = azar(15);
  for (let i = 0; i < 260; i++) { const cerca = i < 170, x = (c() - .5) * 9, zz = cerca ? z + .22 + c() * .42 : z + .7 + c() * 4, e = cerca ? .05 + c() * .05 : .012 + c() * .02; Q.compose(new T.Vector3(x, 0, zz), giro.setFromEuler(E.set(0, c() * 6, 0)), new T.Vector3(e * 1.3, e * .45, e)); I.setMatrixAt(i, Q); I.setColorAt(i, new T.Color().setScalar(.75 + c() * .4)); } I.receiveShadow = true; I.castShadow = true; grupo.add(I);
  grupo.add(hierba(420, (q) => [(q() - .5) * 9, 0, z + .16 + q() * .2], { alto: .09 }));
  // leña apilada, con anillos en el corte
  const corte = cvt(128, 128, (x) => { x.fillStyle = '#e3c08a'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#a87a46'; for (let q = 5; q < 62; q += 7) { x.globalAlpha = .55; x.lineWidth = 2; x.beginPath(); x.ellipse(64 + q * .06, 64, q, q * .94, 0, 0, 7); x.stroke(); } x.globalAlpha = .6; x.beginPath(); x.moveTo(64, 64); x.lineTo(112, 40); x.stroke(); }), punta = mat({ map: corte, roughness: .9 }), corteza = rugoso('#73512f', '#3a2614', { veces: [3, 2], relieve: .03, base: 8 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) { const q = .066 + r() * .012, x = 1.0 + (i + j * .5) * .15, y = .075 + j * .13, l = mesh(new T.CylinderGeometry(q, q * .95, .5, 22), [corteza, punta, punta], [x, y, z + .5 + (r() - .5) * .05], grupo); l.rotation.set(Math.PI / 2, r() * 6, 0, 'XYZ'); }
  return grupo;
}

/** Cuarto de lavado de hoy: azulejo con junta, repisa con botellas y toallas, zócalo y piso de baldosa. familia: lavadero */
export function crearCuartoLavado() {
  const grupo = new T.Group(), z = -.75, tonos = ['#8fd0c8', '#9dd8d0', '#84c8c0', '#a8ded6'], a = azar(5);
  const az = baldosas(8, () => tonos[a() * 4 | 0], { junta: '#eef3ee', veces: [6.5, 1.25], relieve: .006, roughness: .14, envMapIntensity: 1.4 });
  mesh(new T.PlaneGeometry(8, 1.5), az, [0, .75, z], grupo); mesh(new T.PlaneGeometry(8, 1.9), rugoso('#fff1d8', '#ecd6ae', { veces: [5, 1.2], relieve: .006, grano: .5 }), [0, 2.45, z], grupo); const blanco = mat({ color: '#fbf6ea', roughness: .4 });
  caja(8, .05, .035, blanco, [0, 1.51, z + .015], grupo, .012); caja(8, .11, .03, blanco, [0, .055, z + .015], grupo, .01);
  suelo(9, 7, baldosas(4, (i, j) => ((i + j) % 2 ? '#efe2cc' : '#d3b88f'), { junta: '#b7a68a', veces: [5, 4], hueco: .015, relieve: .004, roughness: .3 }), [0, 0, 2.6], grupo);
  const m = madera('#c48e56', { relieve: .004 }); caja(1.9, .045, .28, m, [.1, 1.62, z + .15], grupo, .012); for (const x of [-.65, .85]) { caja(.035, .2, .035, m, [x, 1.5, z + .03], grupo, .008); const o = caja(.03, .26, .03, m, [x, 1.52, z + .12], grupo, .008); o.rotation.x = .85; }
  [['#f0714a', -.6, .2], ['#4d86e8', -.38, .25], ['#ffcf45', .5, .21]].forEach(([c, x, h]) => { const p = new T.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .5 }); lathe([[0, 0], [.055, 0], [.062, .012], [.062, h * .62], [.052, h * .78], [.026, h * .9], [.026, h]], p, [x, 1.643, z + .15], grupo); lathe([[.031, 0], [.031, .045], [.026, .05], [0, .05]], blanco, [x, 1.638 + h, z + .15], grupo); const e = mesh(new T.CylinderGeometry(.0632, .0632, h * .34, 32, 1, true, -.9, 1.8), mat({ color: '#fffaf0', roughness: .6 }), [x, 1.643 + h * .35, z + .15], grupo); e.castShadow = false; });
  ['#e98a7a', '#fbf3e4', '#7fb7c9'].forEach((c, i) => { const t = rugoso(c, new T.Color(c).multiplyScalar(.82).getStyle(), { veces: [6, 2], relieve: .01, base: 32 }), y = 1.67 + i * .052; for (const d of [0, .024]) caja(.3 - i * .012, .025, .2, t, [.02, y + d, z + .16], grupo, .012); });
  const maceta = lathe([[0, 0], [.05, 0], [.068, .1], [.074, .1], [.074, .12], [.06, .12], [.055, .1], [0, .1]], rugoso('#c8693c', '#a04c26', { relieve: .003 }), [.84, 1.643, z + .15], grupo); maceta.add(hierba(46, (q) => [(q() - .5) * .07, .1, (q() - .5) * .07], { alto: .17, color: '#3f7d3a', punta: '#86c26a' }));
  return grupo;
}
