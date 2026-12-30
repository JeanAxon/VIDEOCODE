// El mar: playa, muelle, mar abierto, barco pesquero y palmera. En metros; los lugares, con suelo en y = 0 y abiertos hacia +z.
import * as T from 'three';
import { cvt, mat, mesh } from '../motor/web/formas.js';
import { azar, bola, caja, cil, madera, superficie, tubo } from '../motor/web/detalle.js';
import { crearCieloNubes, roca, rugoso } from './escenarios.js';

const PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mez = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const TONOS = {
  dia: { hondo: '#0f5f8c', claro: '#4cc7c4', cielo: '#bfe3f7', costa: '#8fb3c4' }, atardecer: { hondo: '#2f4a78', claro: '#c98a72', cielo: '#ffd2a0', costa: '#9a7f98' },
  gris: { hondo: '#2f5264', claro: '#7f9fa4', cielo: '#d5dde2', costa: '#93a3ad' }, noche: { hondo: '#1b4470', claro: '#3f86a8', cielo: '#3f62a0', costa: '#16263f' },
};
const OLAS = [[.55, .23, .8, .30], [-.31, .62, 1.1, .24], [.9, -.75, 1.5, .16], [-1.5, 1.1, 2.0, .10], [2.3, 1.7, 2.7, .06]]; // [kx, kz, velocidad, alto]
/** Altura de una ola en un punto: la misma que dibuja el agua, para que flote lo que va encima. */
const alturaOla = (x, z, t, ola) => OLAS.reduce((s, [a, b, v, h]) => s + h * Math.sin(x * a + z * b + t * v), 0) * ola;
let RUIDO; function ruidoAgua() {
  if (RUIDO) return RUIDO; const n = 256, d = new Uint8Array(n * n * 4), capa = (s) => { const r = azar(s), v = [8, 16, 32, 64].map((c) => Array.from({ length: c * c }, r)); return (x, y) => { let q = 0, p = 0; [8, 16, 32, 64].forEach((c, i) => { const k = 1 / (i + 1), u = x / n * c, w = y / n * c, a = u | 0, b = w | 0, e = (a + 1) % c, f = (b + 1) % c, m = ss(0, 1, u - a), o = ss(0, 1, w - b); q += k * mez(mez(v[i][b * c + a], v[i][b * c + e], m), mez(v[i][f * c + a], v[i][f * c + e], m), o); p += k; }); return cl((q / p - .5) * 1.9 + .5); }; };
  const c = [3, 9].map(capa); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = 255 * c[0](x, y); d[i + 1] = 255 * c[1](x, y); d[i + 3] = 255; }
  RUIDO = new T.DataTexture(d, n, n); RUIDO.wrapS = RUIDO.wrapT = T.RepeatWrapping; RUIDO.magFilter = T.LinearFilter; RUIDO.minFilter = T.LinearMipmapLinearFilter; RUIDO.generateMipmaps = true; RUIDO.anisotropy = 8; RUIDO.needsUpdate = true; return RUIDO;
}
/** Fondo de la playa: plano donde se pisa y luego baja hacia el mar. */
const ORILLA = -2.1, fondoPlaya = (x, z) => { const o = ORILLA + .35 * Math.sin(x * .33) + .2 * Math.sin(x * .81 + 1); return z > o ? 0 : -.075 * (o - z) - .004 * (o - z) ** 2; };
/**
 * Agua del mar hasta el horizonte, con olas, brillo del cielo y espuma. y: nivel; ola: 0 a 1.5; playa: se aclara y rompe en la orilla de crearPlaya.
 * Sin playa rodea por completo a la cámara. poner(t).
 */
function crearAgua({ hora = 'dia', y = 0, ola = .5, playa = false, largo = 230, astro = null } = {}) {
  const C = TONOS[hora], NX = 170, NZ = 190, p = [], ix = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, w = 1 - j / NZ * 2, lejos = (k, a) => Math.sign(k) * (Math.abs(k) * a + Math.abs(k) ** 5 * 230); p.push(lejos(u, playa ? 14 : 24), 0, playa ? -(j / NZ) * 22 - (j / NZ) ** 6 * largo : lejos(w, 24)); if (i < NX && j < NZ) { const a = j * (NX + 1) + i; ix.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(ix);
  if (playa) g.setAttribute('aHondo', new T.Float32BufferAttribute(Array.from({ length: p.length / 3 }, (_, i) => y - fondoPlaya(p[i * 3], p[i * 3 + 2])), 1));
  const u = { uT: { value: 0 }, uOla: { value: ola }, uR: { value: ruidoAgua() }, uHondo: { value: new T.Color(C.hondo) }, uClaro: { value: new T.Color(C.claro) }, uCielo: { value: new T.Color(C.cielo) }, uLuzE: { value: hora === 'noche' ? .5 : 1 }, uAstro: { value: new T.Vector3(0, 1, 0) }, uAstroC: { value: new T.Color(0, 0, 0) }, uTarde: { value: 0 } };
  /** El camino de luz de la luna o el sol; null lo quita y deja el agua de siempre. */
  const ponerAstro = (a) => {
    const oro = Boolean(a) && hora === 'atardecer'; u.uTarde.value = oro ? 1 : 0; u.uCielo.value.set(oro ? '#ffac52' : C.cielo); u.uHondo.value.set(oro ? '#5a4a78' : C.hondo); u.uClaro.value.set(oro ? '#d98a5a' : C.claro); u.uAstroC.value.setRGB(0, 0, 0);
    if (a) { u.uAstro.value.copy(a.direccion); if (oro) u.uAstroC.value.set('#ffa03c').multiplyScalar(1.7); else u.uAstroC.value.copy(a.color).multiplyScalar(a.luz * (hora === 'noche' ? .55 : 1.5)); } // con el sol a la vista, el agua refleja oro y guarda violeta en las sombras
  }; ponerAstro(astro);
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .16, metalness: 0, envMapIntensity: .35, transparent: playa });
  const COMUN = `uniform float uT, uOla; uniform sampler2D uR; varying vec3 vP; varying float vH;
const vec4 OL[5] = vec4[5](${OLAS.map((o) => `vec4(${o.map((n) => n.toFixed(3)).join(',')})`).join(',')});
float rompe(vec2 p, float h) { return h * 7. + uT * .95 + 1.1 * sin(p.x * .27) + .5 * sin(p.x * .9 + 2.); }`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `${playa ? 'attribute float aHondo;' : ''}\n${COMUN}\n${s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; vP = position; vH = ${playa ? 'aHondo' : '9.'};
  float lejos = 1. - smoothstep(12., 60., length(position.xz)), calma = smoothstep(.05, 1.1, vH), y = 0.; for (int i = 0; i < 5; i++) y += OL[i].w * sin(dot(position.xz, OL[i].xy) + uT * OL[i].z);
  transformed.y += y * uOla * lejos * calma;
  ${playa ? 'float c = pow(.5 + .5 * sin(rompe(position.xz, vH)), 5.); transformed.y += c * .17 * smoothstep(.04, .22, vH) * (1. - smoothstep(.5, 1.0, vH)) + .028 * sin(uT * .95 + 1.1 * sin(position.x * .27) + .6) * (1. - smoothstep(0., .5, vH));' : ''}`)}`;
    s.fragmentShader = `${COMUN}\nuniform vec3 uHondo, uClaro, uCielo, uAstro, uAstroC; uniform float uLuzE, uTarde;\n${s.fragmentShader.replace('#include <normal_fragment_maps>', `vec2 d = vec2(0.); float dist = length(vViewPosition), fina = 1. - smoothstep(8., 55., dist), calma = smoothstep(.05, 1.1, vH);
  for (int i = 0; i < 5; i++) d += OL[i].xy * OL[i].w * uOla * calma * cos(dot(vP.xz, OL[i].xy) + uT * OL[i].z);
  vec2 q = vP.xz; float e = .004; vec2 a1 = q * .11 + uT * vec2(.012, .016), a2 = q * .27 + uT * vec2(-.02, .011), a3 = q * .031 + uT * vec2(.003, .004);
  #define ALT(o) (texture2D(uR, a1 + o).r * .30 + texture2D(uR, a2 + o).g * .12)
  float n0 = ALT(vec2(0.)); d += vec2(ALT(vec2(e, 0.)) - n0, ALT(vec2(0., e)) - n0) / e * .11 * mix(.25, 1., fina); d += (vec2(texture2D(uR, a3).r, texture2D(uR, a3 + .37).g) - .5) * .16;
  normal = normalize((viewMatrix * vec4(normalize(vec3(-d.x, 1., -d.y)), 0.)).xyz);`).replace('#include <color_fragment>', `#include <color_fragment>
  { float n1 = texture2D(uR, vP.xz * .12 + uT * .01).r, n2 = texture2D(uR, vP.xz * .55 + uT * vec2(.02, -.03)).g, n3 = texture2D(uR, vP.xz * 1.7 - uT * vec2(.03, .02)).r;
    float hondo = clamp(1. - exp(-vH * 1.9), 0., 1.); vec3 c = mix(uClaro, uHondo, hondo * (.86 + .14 * n1)); float espuma = 0.;
    ${playa ? `float fase = .5 + .5 * sin(rompe(vP.xz, vH)), cresta = smoothstep(.80, .97, fase) * smoothstep(.05, .2, vH) * (1. - smoothstep(.45, .8, vH)), rastro = smoothstep(.15, .8, fase) * (1. - smoothstep(.0, .42, vH)) * .75, borde = 1. - smoothstep(.0, .035 + .035 * n1, vH + .012 * (n2 - .5));
    float red = smoothstep(.10, .0, abs(n2 - .5)) * .7 + smoothstep(.45, .8, n3) * .5; espuma = clamp(cresta * (.55 + .8 * n3) + rastro * red + borde * (.45 + .7 * n3), 0., 1.);
    diffuseColor.a = clamp(.16 + smoothstep(.0, .55, vH) * .84 + espuma, 0., 1.) * smoothstep(-.012, .008, vH + .02);` : `espuma = smoothstep(.70, .86, n1 * .62 + n3 * .38) * smoothstep(.35, 1., uOla) * .55 * (1. - smoothstep(10., 60., length(vP.xz)));`}
    diffuseColor.rgb = mix(c, vec3(.95, .98, 1.), espuma); vEsp = espuma; }`).replace('void main() {', 'float vEsp = 0.;\nvoid main() {').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .9, vEsp);').replace('#include <opaque_fragment>', `float camino = 0.; vec3 refleja = uCielo * uLuzE; if (uAstroC.r > 0.) { vec2 va = normalize(vP.xz - (inverse(viewMatrix) * vec4(0., 0., 0., 1.)).xz); float D0 = length(vViewPosition), al = acos(clamp(dot(va, normalize(uAstro.xz)), -1., 1.)) * mix(1., 1.5, smoothstep(5., 60., D0)), c = exp(-al * al / .018); camino = c; refleja = mix(refleja, mix(vec3(.80, .37, .22), refleja, exp(-al * al / .30)), uTarde); outgoingLight -= reflectedLight.directSpecular * (1. - camino) * .92; }
  { float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), f = (.02 + .98 * pow(1. - nv, 5.)) * (1. - vEsp); outgoingLight = mix(outgoingLight + uTarde * vec3(.085, .032, .060) * (1. - vEsp), refleja, f * .72); float hz = smoothstep(60., 230., length(vViewPosition)); outgoingLight = mix(outgoingLight, refleja, hz * .55); }
  if (uAstroC.r > 0.) { // camino de luz de la luna o el sol: ancho en la orilla, roto en destellos por las olas
    vec3 V = normalize(vViewPosition), A = (viewMatrix * vec4(uAstro, 0.)).xyz; float D = length(vViewPosition), h = max(dot(normal, normalize(V + A)), 0.), g1 = texture2D(uR, vP.xz * vec2(.35, .9) + uT * vec2(.03, .05)).r, g2 = texture2D(uR, vP.xz * vec2(1.3, 2.6) - uT * vec2(.05, .04)).g;
    float brillo = pow(h, mix(260., 90., smoothstep(6., 70., D))) * (.25 + 2.2 * smoothstep(.50, .72, g1 * .55 + g2 * .45)); outgoingLight += uAstroC * brillo * camino * (1. - vEsp * .6); outgoingLight *= min(1., 1.3 / max(max(outgoingLight.r, outgoingLight.g), max(outgoingLight.b, .001))); } // con tope: un destello suelto muy fuerte hacía parpadear la exposición de todo el cuadro
#include <opaque_fragment>`)}`;
  };
  m.customProgramCacheKey = () => `mar_${playa}`;
  const o = new T.Mesh(g, m); o.position.y = y; o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = 1; return { malla: o, ponerAstro, poner: (t) => { u.uT.value = t; } };
}
/** Tierra lejana, difuminada por la distancia. */
function costaLejos(padre, hora, sitios) { const m = new T.MeshBasicMaterial({ color: TONOS[hora].costa }); for (const [x, z, a, h] of sitios) { const s = superficie(60, 8, (u, v) => { const k = Math.sin(PI * u) ** .6, y = h * k * (.62 + .25 * Math.sin(u * 9 + x) + .13 * Math.sin(u * 23 + z)); return [x + (u - .5) * a, y * v - .5, z]; }); m.side = T.DoubleSide; const o = mesh(s, m, null, padre, false); o.castShadow = o.receiveShadow = false; } }

/** Palmera con tronco curvo de anillos y hojas de verdad, con cocos. poner({ t, viento }). familia: palmera */
export function crearPalmera({ alto = 4.4, inclina = .9, semilla = 3 } = {}) {
  const grupo = new T.Group(), r = azar(semilla), corteza = rugoso('#a98d68', '#6b5238', { veces: [2, 5], relieve: .012, semilla: 6 });
  const eje = (v) => [inclina * v ** 1.8, alto * v, 0], radio = (v) => (.15 - .06 * v + .09 * Math.exp(-v * 16)) * (alto / 4.4) * (1 + .05 * Math.abs(((v * 26) % 1) * 2 - 1));
  mesh(superficie(28, 208, (u, v) => { const [x, y, z] = eje(v), a = u * PI * 2, q = radio(v); return [x + Math.cos(a) * q, y, z - Math.sin(a) * q]; }, { cerrada: true }), corteza, null, grupo);
  const copa = new T.Group(); copa.position.set(...eje(1)); grupo.add(copa);
  // una hoja: nervio en arco y foliolos que cuelgan a los lados
  const L = alto * .46, pos = [], ind = [], col = [], base = new T.Color('#3f7d2c'), punta = new T.Color('#93bb4c'), arco = (k) => [L * k * (1 - .13 * k), L * (.36 * k - .66 * k * k), 0];
  const tri = (a, b, c, d, q) => { const i = pos.length / 3; pos.push(...a, ...b, ...c, ...d); const t = base.clone().lerp(punta, q), s = t.clone().multiplyScalar(.72); for (const w of [s, s, t, t]) col.push(w.r, w.g, w.b); ind.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); };
  for (let i = 0; i < 24; i++) { const A = arco(i / 24), B = arco((i + 1) / 24), w = .022 * (1 - i / 28); tri([A[0], A[1], -w], [A[0], A[1], w], [B[0], B[1], -w], [B[0], B[1], w], .9); }
  for (let i = 0; i < 46; i++) for (const s of [-1, 1]) { const k = .1 + .88 * i / 46, A = arco(k), l = L * .36 * Math.sin(PI * Math.min(1, k * .84 + .14)) ** .7 * (.9 + .2 * r()), e = .031 * L / 2, caeA = .10 + .12 * r(); const m = [A[0] + l * .30, A[1] + l * .06, s * l * .52], f = [A[0] + l * .58, A[1] - l * (.22 + caeA), s * l * .88]; tri([A[0] - e, A[1], 0], [A[0] + e, A[1], 0], [m[0] - e, m[1], m[2]], [m[0] + e, m[1], m[2]], .15 + .3 * k); tri([m[0] - e, m[1], m[2]], [m[0] + e, m[1], m[2]], [f[0] - e * .1, f[1], f[2]], [f[0] + e * .1, f[1], f[2]], .5 + .4 * k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ind); g.computeVertexNormals();
  const verde = mat({ vertexColors: true, roughness: .62, side: T.DoubleSide }), hojas = Array.from({ length: 15 }, (_, i) => { const o = mesh(g, verde, [0, 0, 0], copa); o.userData = { a: i * 2.39996 + r() * .3, b: i < 5 ? .55 - i * .05 : .12 - (i % 5) * .13, f: r() * 6 }; const e = .86 + .24 * r(); o.scale.set(e, e, e); return o; });
  const coco = rugoso('#7d5a35', '#4a3119', { veces: [2, 2], relieve: .01 }); for (let i = 0; i < 5; i++) bola(.085 * alto / 4.4, coco, [Math.cos(i * 1.3) * .13, -.1 - (i % 2) * .05, Math.sin(i * 1.3) * .13], copa, [1, 1.15, 1]);
  const poner = ({ t = 0, viento = 1 } = {}) => hojas.forEach((o) => { const { a, b, f } = o.userData; o.rotation.set(0, a + .03 * viento * Math.sin(t * .9 + f), b + .05 * viento * Math.sin(t * 1.35 + f), 'YXZ'); });
  poner(); return { grupo, poner };
}

/** Playa con arena mojada, olas que rompen, palmeras, sombrilla y rocas; el centro queda libre para actuar. hora: dia, atardecer, gris o noche. familia: playa */
export function crearPlaya({ hora = 'dia', palmeras = true, sombrilla = true, nubes = .5, noche, sol } = {}) {
  const grupo = new T.Group(), cielo = crearCieloNubes({ hora, nubes, radio: 240, noche, sol }), agua = crearAgua({ hora, astro: cielo.astro, y: -.10, ola: .42, playa: true }); grupo.add(cielo.grupo, agua.malla);
  const arena = rugoso('#ecd6a6', '#cfae78', { veces: [26, 14], relieve: .018, base: 16, grano: .5, vertexColors: true });
  const NX = 220, NZ = 170, g = new T.PlaneGeometry(1, 1, NX, NZ), a = g.attributes.position, c = [];
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) * 2, v = .5 - a.getY(i), x = Math.sign(u) * (Math.abs(u) * 9 + Math.abs(u) ** 4 * 60), z = -9 + v * 24, h = fondoPlaya(x, z), libre = ss(.9, 2.6, Math.hypot(x * .7, z)) * ss(ORILLA - .2, ORILLA + 1.4, z);
    const duna = libre * (.035 * Math.sin(x * 1.7 + z * .8) * Math.sin(z * 2.1 - x * .6) + .016 * Math.sin(x * 5 + z * 3)) - .003; a.setXYZ(i, x, h + duna, z);
    const moja = ss(ORILLA + .75 + .15 * Math.sin(x * 1.3), ORILLA + .1, z), k = mez(1, .55, moja); c.push(k, k * mez(1, .97, moja), k * mez(1, .95, moja));
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); mesh(g, arena, null, grupo).castShadow = false;
  costaLejos(grupo, hora, [[-120, -205, 150, 15], [130, -215, 110, 9]]);
  const piedra = mat({ color: hora === 'noche' ? '#6c7078' : '#a69c8d', vertexColors: true, roughness: .9 }); [[-3.6, -.12, -3.1, .55], [-4.4, -.14, -2.7, .4], [-3.0, -.14, -2.8, .24], [4.6, -.16, -3.8, .5], [5.3, -.2, -3.4, .36]].forEach(([x, y, z, r], i) => roca(r, piedra, [x, y, z], grupo, i + 4, .75));
  const P = palmeras ? [[-2.35, -1.7, 3.0, .55, .3], [-3.5, -.7, 4.2, -.8, .6], [4.0, -1.3, 4.6, -1.0, .4]].map(([x, z, alto, inclina, giro], i) => { const q = crearPalmera({ alto, inclina, semilla: i + 3 }); q.grupo.position.set(x, -.05, z); q.grupo.rotation.y = giro; grupo.add(q.grupo); return q; }) : [];
  if (palmeras) { // islote con palmeras, para que se vean enteras detrás de quien actúa
    const I = new T.Group(); I.position.set(-3.4, -.5, -34); grupo.add(I); const m = bola(1, arena.clone(), [0, 0, 0], I, [6.2, 1.1, 2.6]); m.material.vertexColors = false; const mata = rugoso('#5f9a43', '#2f6330', { veces: [6, 3], relieve: .05, base: 16 });
    for (const [x, y, z, r] of [[-2.4, .75, 0, .9], [-.8, .95, -.4, .75], [2.6, .7, -.2, .8]]) bola(r, mata, [x, y, z], I, [1.5, .7, .9]);
    [[-1.6, 5.2, 1.1, .2], [.5, 6.2, -.9, -.3], [2.3, 4.6, 1.2, .1]].forEach(([x, alto, inclina, giro], i) => { const q = crearPalmera({ alto, inclina, semilla: i + 11 }); q.grupo.position.set(x, .8, 0); q.grupo.rotation.y = giro; I.add(q.grupo); P.push(q); });
  }
  if (sombrilla) {
    const S = new T.Group(); S.position.set(2.05, 0, -1.0); S.rotation.z = -.1; grupo.add(S); cil(.022, 2.3, mat({ color: '#f1ede4', roughness: .4 }), [0, 1.1, 0], S);
    const lona = cvt(1024, 8, (x) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#fdf6e8' : '#e4483a'; x.fillRect(i * 64, 0, 64, 8); } }), tela = mat({ map: lona, roughness: .85, side: T.DoubleSide });
    mesh(superficie(96, 14, (u, v) => { const w = u * PI * 2, gajo = Math.abs(Math.sin(u * PI * 8)), r = 1.08 * v, y = 2.3 - .46 * v * v - .045 * gajo * v * v; return [Math.cos(w) * r, y, -Math.sin(w) * r]; }, { reves: true }), tela, null, S); bola(.035, mat({ color: '#e4483a' }), [0, 2.32, 0], S);
    const toalla = cvt(256, 256, (x) => { ['#2f8fb0', '#fdf6e8', '#f4b740', '#fdf6e8'].forEach((k, i) => { for (let j = 0; j < 2; j++) { x.fillStyle = k; x.fillRect((i + j * 4) * 32, 0, 32, 256); } }); });
    mesh(superficie(30, 40, (u, v) => { const x = (u - .5) * .8, z = (v - .5) * 1.6; return [x, .028 + .008 * Math.sin(x * 9 + z * 5) + .006 * Math.sin(z * 11), z]; }, { reves: true }), mat({ map: toalla, roughness: .95, side: T.DoubleSide }), [2.35, 0, -.85], grupo).rotation.y = .25;
  }
  const poner = ({ t = 0, viento = 1 } = {}) => { agua.poner(t); cielo.fluir(t); P.forEach((q, i) => q.poner({ t: t + i * 1.7, viento })); }; poner(); return { grupo, poner, astro: cielo.astro, ponerAstro: (o) => { const a = cielo.ponerAstro(o); agua.ponerAstro(a); return a; }, vivo: true };
}

/** Barco pesquero de 7 m con casco curvo, cabina, mástil, llantas y salvavidas. La línea de agua es y = 0 y la proa va hacia +x. poner({ t, mece }). familia: barco */
export function crearBarcoPesquero({ color = '#1f6fa5', nombre = 'ESPERANZA' } = {}) {
  const grupo = new T.Group(), G = new T.Group(); grupo.add(G);
  const X = (s) => -3.3 + 6.9 * s, manga = (s) => 1.12 * (s < .5 ? mez(.86, 1, Math.sin(s * PI)) : Math.max(0, 1 - ((s - .5) / .5) ** 2.4)), borda = (s) => .86 + .62 * s ** 2.6 + .06 * (1 - s) ** 2, quilla = (s) => -.52 + .30 * ss(.72, 1, s);
  const casco = (s, v, lado) => { const b = manga(s), y = mez(quilla(s), borda(s), v), lanza = .55 * v * ss(.55, 1, s); return [X(s) + lanza - .25 * (1 - s) ** 8 * (1 - v), y, lado * b * Math.pow(Math.sin(v * PI / 2), mez(.5, .95, s))]; };
  const Y0 = -.6, Y1 = 1.6, pinta = (dentro) => cvt(8, 1024, (x) => { const f = (y) => 1024 * (1 - (y - Y0) / (Y1 - Y0)); x.fillStyle = dentro ? '#d9d3c4' : color; x.fillRect(0, 0, 8, 1024); if (dentro) return; x.fillStyle = '#a8352b'; x.fillRect(0, f(.06), 8, 1024); x.fillStyle = '#f4f1e8'; x.fillRect(0, f(.13), 8, f(.06) - f(.13)); });
  const forro = (lado) => { const g = superficie(90, 40, (u, v) => casco(u, v, lado), { reves: lado > 0 }), p = g.attributes.position, q = g.attributes.uv; if (q) for (let i = 0; i < p.count; i++) q.setXY(i, .5, (p.getY(i) - Y0) / (Y1 - Y0)); else g.setAttribute('uv', new T.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => [.5, (p.getY(i) - Y0) / (Y1 - Y0)]).flat(), 2)); return g; };
  const barniz = mat({ map: pinta(), roughness: .34, side: T.DoubleSide }), blanco = mat({ color: '#f4f1e8', roughness: .42 }), crema = mat({ color: '#e9e1cf', roughness: .5 }), oscuro = mat({ color: '#23282e', roughness: .55 }), metal = mat({ color: '#c3cad0', metalness: .8, roughness: .3 }), naranja = mat({ color: '#e8642c', roughness: .45 }), vidrio = mat({ color: '#274a5e', roughness: .08, metalness: .3 }), tabla = madera('#a9794a', { relieve: .003 });
  for (const l of [-1, 1]) mesh(forro(l), barniz, null, G);
  mesh(superficie(24, 20, (u, v) => { const [x, y, z] = casco(0, v, 1); return [x, y, z * (u * 2 - 1)]; }), mat({ map: pinta(), roughness: .34, side: T.DoubleSide }), null, G);
  const piso = (s) => borda(s) - .34; mesh(superficie(60, 12, (u, v) => { const s = .005 + u * .955, y = piso(s), w = cl((y - quilla(s)) / (borda(s) - quilla(s))), q = casco(s, w, 1); return [q[0], y, q[2] * .985 * (v * 2 - 1)]; }), Object.assign(tabla.clone(), { side: T.DoubleSide }), null, G);
  for (const l of [-1, 1]) { tubo(Array.from({ length: 22 }, (_, i) => { const q = casco(i / 21 * .995, 1, l); return [q[0], q[1] + .01, q[2]]; }), .042, blanco, G); tubo(Array.from({ length: 20 }, (_, i) => { const q = casco(i / 19 * .985, .80, l); return [q[0], q[1], q[2] + l * .012]; }), .026, tabla, G); }
  tubo([casco(0, 1, -1), casco(0, 1, 0), casco(0, 1, 1)], .042, blanco, G); tubo(Array.from({ length: 8 }, (_, i) => { const q = casco(1, i / 7, 0); return [q[0] + .01, q[1], 0]; }), .035, blanco, G);
  // cabina con ventanas de marco y techo volado
  const y0 = .5, cx = .35; caja(1.75, 1.35, 1.36, blanco, [cx, y0 + .675, 0], G, .07); caja(2.15, .09, 1.66, naranja, [cx + .06, y0 + 1.4, 0], G, .04); caja(1.77, .10, 1.38, mat({ color, roughness: .4 }), [cx, y0 + .42, 0], G, .02);
  const ventana = (w, h, pos, giro) => { const q = new T.Group(); q.position.set(...pos); q.rotation.y = giro; caja(w + .09, h + .09, .035, crema, [0, 0, 0], q, .03); caja(w, h, .04, vidrio, [0, 0, .006], q, .025); G.add(q); };
  for (const l of [-1, 1]) for (const x of [-.32, .32]) ventana(.42, .40, [cx + .08 + x, y0 + .98, l * .69], l > 0 ? 0 : PI); for (const z of [-.33, .33]) ventana(.5, .42, [cx + .885, y0 + .98, z], PI / 2); caja(.03, 1.02, .54, tabla, [cx - .885, y0 + .62, .12], G, .012); bola(.03, metal, [cx - .92, y0 + .62, -.07], G);
  // mástil, antena, radar y luces
  cil(.045, 1.75, blanco, [cx - .35, y0 + 2.28, 0], G, .028); cil(.018, 1.1, metal, [cx - .35, y0 + 2.75, 0], G).rotation.x = PI / 2; caja(.62, .07, .12, crema, [cx + .45, y0 + 1.62, 0], G, .03); cil(.05, .12, oscuro, [cx + .45, y0 + 1.52, 0], G); bola(.05, new T.MeshBasicMaterial({ color: '#ff5a44', toneMapped: false }), [cx - .35, y0 + 3.2, 0], G);
  const cabo = mat({ color: '#d8c7a0', roughness: .9 }); tubo([[cx - .35, y0 + 3.05, 0], [1.9, 2.55, 0], [3.65, 1.52, 0]], .011, cabo, G); tubo([[cx - .35, y0 + 3.05, 0], [-1.7, 2.35, 0], [-3.15, 1.0, 0]], .011, cabo, G);
  for (const [x, z] of [[-.35, .32], [-.35, -.32]]) tubo([[cx + x, y0 + 2.75, z * 1.6], [cx + x, y0 + 2.62, z * 1.6]], .03, naranja, G);
  // proa: barandilla, ancla; popa: cajas, red y pluma
  for (const l of [-1, 1]) { const R = Array.from({ length: 9 }, (_, i) => { const q = casco(.70 + i / 8 * .285, 1, l); return [q[0] - .03, q[1] + .42, q[2] * .93]; }); tubo(R, .016, metal, G); for (let i = 0; i < 9; i += 2) cil(.013, .42, metal, [R[i][0], R[i][1] - .21, R[i][2]], G); }
  caja(.3, .16, .3, tabla, [2.55, 1.02, 0], G); cil(.05, .24, oscuro, [2.55, 1.2, 0], G);
  const pez = mat({ color: '#9fb4c2', metalness: .35, roughness: .35 }), z = azar(8); for (const [x, y, w, k] of [[-2.55, .5, .5, '#2f7fb8'], [-2.5, .5, -.12, '#e8b23a']]) { const m = mat({ color: k, roughness: .5 }), q = new T.Group(); q.position.set(x, y, w); q.rotation.y = (w - .2) * .4; G.add(q); caja(.6, .04, .42, m, [0, .04, 0], q, .015); for (const l of [-1, 1]) { caja(.6, .24, .03, m, [0, .16, l * .2], q, .012); caja(.03, .24, .42, m, [l * .29, .16, 0], q, .012); } for (let i = 0; i < 9; i++) { const f = bola(.05, pez, [(z() - .5) * .38, .2 + z() * .06, (z() - .5) * .24], q, [2.3, .75, .5]); f.rotation.y = (z() - .5) * 1.4; } }
  const red = rugoso('#3f8f78', '#24584b', { veces: [5, 5], relieve: .03, base: 16 }); const mon = superficie(60, 24, (u, v) => { const a = u * PI * 2, r = Math.sin(v * PI / 2) * (.40 + .05 * Math.sin(a * 5) + .04 * Math.sin(a * 9 + 2)); return [Math.cos(a) * r, .34 * Math.cos(v * PI / 2) + .02 * Math.sin(a * 7 + v * 12), -Math.sin(a) * r]; }, { cerrada: true, reves: true }); mesh(mon, red, [-1.55, .53, -.42], G); for (let i = 0; i < 6; i++) bola(.05, naranja, [-1.55 + Math.cos(i * 1.05) * .3, .72 - (i % 2) * .08, -.42 + Math.sin(i * 1.05) * .28], G);
  tubo([[-1.15, .5, .62], [-1.2, 1.6, .62], [-1.55, 2.2, .62], [-2.35, 2.45, .62]], .045, mat({ color: '#e8b23a', roughness: .4 }), G); tubo([[-2.3, 2.44, .62], [-2.32, 1.7, .62]], .009, oscuro, G); mesh(new T.TorusGeometry(.05, .014, 10, 20, PI * 1.4), metal, [-2.32, 1.65, .62], G);
  // salvavidas en la cabina y llantas de defensa
  for (const l of [-1, 1]) { const q = new T.Group(); q.position.set(cx - .62, y0 + .66, l * .73); G.add(q); mesh(new T.TorusGeometry(.15, .045, 16, 48), naranja, null, q); for (let i = 0; i < 4; i++) { const b = mesh(new T.TorusGeometry(.15, .048, 16, 10, .32), blanco, null, q); b.rotation.z = i * PI / 2 + .6; } for (const s of [.24, .46, .66]) { const p = casco(s, .74, l); mesh(new T.TorusGeometry(.15, .062, 14, 36), oscuro, [p[0], p[1] - .06, p[2] + l * .055], G); tubo([[p[0], p[1] + .08, p[2] + l * .05], [p[0], borda(s) + .03, casco(s, 1, l)[2]]], .010, cabo, G); } }
  const letra = new T.MeshStandardMaterial({ map: cvt(1024, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '800 118px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText(nombre, w / 2, h / 2, w * .96); }), transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const l of [-1, 1]) mesh(superficie(24, 4, (u, v) => { const s = mez(.70, .90, l > 0 ? u : 1 - u), q = casco(s, mez(.52, .74, v), l); return [q[0], q[1], q[2] + l * .012]; }), Object.assign(letra, { side: T.DoubleSide }), null, G, false);
  const poner = ({ t = 0, mece = 1 } = {}) => { G.position.y = .045 * mece * Math.sin(t * 1.1); G.rotation.set(.035 * mece * Math.sin(t * .85), 0, .022 * mece * Math.sin(t * 1.1 + .9)); }; poner(); return { grupo, poner, flota: true };
}

/** Muelle de madera que entra en el mar, con pilotes, cabos, farol y un barco amarrado. hora: dia, atardecer, gris o noche. familia: muelle */
export function crearMuelle({ hora = 'dia', barco = true, nombre, nubes = .55, noche, sol } = {}) {
  const grupo = new T.Group(), cielo = crearCieloNubes({ hora, nubes, radio: 240, noche, sol }), agua = crearAgua({ hora, astro: cielo.astro, y: -.95, ola: .34 }), r = azar(5); grupo.add(cielo.grupo, agua.malla); costaLejos(grupo, hora, [[-90, -200, 170, 20], [110, -212, 150, 12]]);
  const tonos = ['#a57c53', '#94704c', '#b08a62', '#8a6644'].map((c, i) => madera(c, { semilla: i + 2, relieve: .004 })), viejo = madera('#6f543a', { alta: true, relieve: .006 }), cabo = mat({ color: '#d2bd92', roughness: .95 }), fierro = mat({ color: '#2c3238', roughness: .45, metalness: .5 });
  for (let i = 0, z = 6; z > -4.6; i++, z -= .232) { const q = caja(4.6 + r() * .07, .07, .216, tonos[(r() * 4) | 0], [(r() - .5) * .05, -.035 - r() * .005, z], grupo, .012); q.rotation.y = (r() - .5) * .006; }
  for (const x of [-1.9, 0, 1.9]) caja(.16, .2, 10.6, viejo, [x, -.18, .75], grupo, .02);
  for (const x of [-2.24, 2.24]) for (const z of [-4.4, -2.2, 0, 2.2, 4.4]) { const h = z === -4.4 || z === 0 ? .72 : .42; cil(.13, 2.6 + h, viejo, [x, h - (2.6 + h) / 2, z], grupo, .12); cil(.135, .05, mat({ color: '#e9e4d6', roughness: .7 }), [x, h + .01, z], grupo, .125); }
  for (const x of [-2.24, 2.24]) tubo([[x, .55, -4.4], [x, .27, -3.3], [x, .33, -2.2], [x, .27, -1.1], [x, .55, 0]], .024, cabo, grupo);
  for (const x of [-1.3, 1.3]) { cil(.09, .2, fierro, [x, .1, -4.2], grupo, .07); const q = bola(.12, fierro, [x, .23, -4.2], grupo, [1, .5, 1]); q.castShadow = true; }
  for (let i = 0; i < 4; i++) mesh(new T.TorusGeometry(.2 - i * .012, .024, 12, 44), cabo, [-1.55, .024 + i * .042, -3.2], grupo).rotation.x = PI / 2;
  { const caj = madera('#b98d5b', { relieve: .004 }), Q = new T.Group(); Q.position.set(1.65, 0, -3.1); Q.rotation.y = .25; grupo.add(Q); for (const [y, g0] of [[0, 0], [.36, .2]]) { const q = new T.Group(); q.position.y = y; q.rotation.y = g0; Q.add(q); for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { caja(.62, .095, .02, caj, [0, .06 + i * .115, l * .22], q, .006); caja(.02, .095, .44, caj, [l * .3, .06 + i * .115, 0], q, .006); } caja(.6, .02, .42, caj, [0, .33, 0], q, .006); } }
  const F = new T.Group(); F.position.set(-2.05, 0, -1.9); grupo.add(F); cil(.045, 2.9, fierro, [0, 1.45, 0], F, .035); tubo([[0, 2.85, 0], [.1, 3.05, 0], [.36, 3.02, 0]], .022, fierro, F); const pantalla = cil(.15, .13, fierro, [.36, 2.92, 0], F, .05); pantalla.castShadow = false; const foco = bola(.07, new T.MeshBasicMaterial({ color: hora === 'noche' || hora === 'atardecer' ? '#ffe2a0' : '#f3efe2', toneMapped: false }), [.36, 2.84, 0], F); foco.castShadow = false;
  if (hora === 'noche') { const l = new T.PointLight('#ffcf87', 9, 9, 1.8); l.position.set(-1.6, 2.7, -1.7); grupo.add(l); }
  const B = barco && crearBarcoPesquero(nombre ? { nombre } : {}); if (B) { B.grupo.position.set(-.6, -.95, -6.6); B.grupo.rotation.y = .12; grupo.add(B.grupo); tubo([[-1.3, .22, -4.2], [-1.75, -.1, -4.9], [-2.2, -.02, -5.45]], .022, cabo, grupo); tubo([[1.3, .22, -4.2], [1.7, -.05, -4.9], [1.95, .15, -5.75]], .022, cabo, grupo); }
  const poner = ({ t = 0, mece = 1 } = {}) => { agua.poner(t); cielo.fluir(t); B?.poner({ t, mece: mece * .6 }); }; poner(); return { grupo, poner, astro: cielo.astro, ponerAstro: (o) => { const a = cielo.ponerAstro(o); agua.ponerAstro(a); return a; }, vivo: true };
}

/** Mar abierto hasta el horizonte, sin tierra: para un barco o algo que flote en y = 0. ola: 0 calma, 1.4 tormenta. hora: dia, atardecer, gris o noche. familia: mar */
export function crearMarAbierto({ hora = 'dia', ola = .55, nubes = .6, noche, sol } = {}) {
  const grupo = new T.Group(), cielo = crearCieloNubes({ hora, nubes, radio: 240, noche, sol }), agua = crearAgua({ hora, astro: cielo.astro, ola }); grupo.add(cielo.grupo, agua.malla);
  const poner = ({ t = 0 } = {}) => { agua.poner(t); cielo.fluir(t); }; poner(); return { grupo, poner, astro: cielo.astro, ponerAstro: (o) => { const a = cielo.ponerAstro(o); agua.ponerAstro(a); return a; }, vivo: true, altura: (x, z, t) => alturaOla(x, z, t, ola) };
}
