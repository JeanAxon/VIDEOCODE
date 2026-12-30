// Cielo nocturno 3D como se ve sin contaminación: Vía Láctea con polvo, miles de estrellas con su color y brillo, y resplandor del horizonte.
// Lo comparten ciudad, campo, mar y las ventanas de noche. Lee solo GUIA.md. El mismo segundo da siempre la misma imagen.
import * as THREE from 'three';
import { GLSL_LUNA, GLSL_LUNA_DISCO, ponerLuna, uniformesLuna } from './astros.js';
export { haciaCielo } from './astros.js';

const G = Math.PI / 180;
/** Marco de la Vía Láctea antes de girar: centro bajo en el cielo, delante (-z), y la banda sube inclinada hacia la derecha. */
const ALTURA = 21 * G, INCLINA = 58 * G;
const CENTRO = new THREE.Vector3(0, Math.sin(ALTURA), -Math.cos(ALTURA));
const BANDA = new THREE.Vector3(1, 0, 0).multiplyScalar(Math.cos(INCLINA)).addScaledVector(new THREE.Vector3(0, Math.cos(ALTURA), Math.sin(ALTURA)), Math.sin(INCLINA));
const POLO = new THREE.Vector3().crossVectors(CENTRO, BANDA).normalize();
/** Eje alrededor del que gira el cielo en una noche. */
const EJE = new THREE.Vector3(0.18, 0.62, -0.76).normalize();
const sorteo = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const NUBES = `uniform float uNubes, uT;
float az2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ru2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1., 0.)), f.x), mix(az2(i + vec2(0., 1.)), az2(i + 1.), f.x), f.y); }
float nu2(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ru2(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
float tapa(vec3 d) { if (uNubes <= 0.) return 0.; float h = max(d.y, 0.); vec2 q = d.xz / (h + .16) * vec2(.8, 1.25) + 20. + uT * .004; return smoothstep(1. - uNubes, 1.3 - uNubes, nu2(q) + .16 * nu2(q * 3.)) * smoothstep(.01, .12, h); }`;

const VERT = 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }';
const FRAG = (acabado) => `varying vec3 vD; uniform vec3 uAlto, uBajo, uCentro, uBanda, uPolo; uniform mat3 uGiro; uniform float uSucio, uVia, uFugaces, uRumbo;
${acabado ? '#include <tonemapping_pars_fragment>' : ''}
${NUBES}
${GLSL_LUNA}
${GLSL_LUNA_DISCO}
float az3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float ru3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  return mix(mix(mix(az3(i), az3(i + e.yxx), f.x), mix(az3(i + e.xyx), az3(i + e.yyx), f.x), f.y), mix(mix(az3(i + e.xxy), az3(i + e.yxy), f.x), mix(az3(i + e.xyy), az3(i + 1.), f.x), f.y), f.z); }
float fb(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * ru3(p); p = p * 2.07 + vec3(3.1, 7.7, 1.3); a *= .52; } return s; }
/** Vía Láctea: g, dirección ya girada. Luz de estrellas sin resolver, bulbo cálido, polvo que la tapa (más el azul que el rojo) y nebulosas rosadas. */
vec3 via(vec3 g) {
  float b = dot(g, uPolo), l = atan(dot(g, uBanda), dot(g, uCentro)); if (abs(b) > .75) return vec3(0.);
  float cerca = exp(-l * l * .9), w = fb(g * 2.6 + 5.) - .5, bb = b + w * .07, ancho = mix(.062, .115, cerca);
  float n = fb(g * 6.5 + w * 1.5), f = fb(g * 24. + n * 2.), m = fb(g * 60.), banda = exp(-bb * bb / (ancho * ancho)), halo = exp(-abs(bb) / (ancho * 1.5));
  float luz = (banda * .75 + halo * .20) * (.55 + .75 * smoothstep(.3, .72, n)) * (.72 + .56 * f) * (.85 + .3 * m);
  float bulbo = exp(-(l * l / .11 + bb * bb / .010)) * (.75 + .5 * f);
  vec3 c = luz * mix(vec3(.34, .52, 1.), vec3(1., .78, .62), smoothstep(.0, 1., banda * cerca) * .9) * mix(.6, 1., cerca) + bulbo * vec3(1., .70, .42) * .95;
  float eje = b + .006 + (fb(g * 4.2 + 11.) - .5) * .13 + (f - .5) * .035, r = 1. - abs(2. * fb(g * 10. + w * 2.5 + 3.) - 1.), z = fb(g * 30. + n * 2. + 8.); // grieta central deshilachada y ramas finas
  float polvo = exp(-eje * eje / .0011) * (.5 + 1.3 * smoothstep(.35, .7, z)) + banda * smoothstep(.80, .99, r) * (.3 + z) * .75;
  c *= exp(-polvo * mix(.6, 1., cerca) * vec3(1.35, 1.65, 1.95) * 1.35);
  float rosa = smoothstep(.62, .80, fb(g * 14. + 17.)) * exp(-bb * bb / .005) * smoothstep(.4, .65, n); c += rosa * vec3(1., .24, .42) * .5;
  return c + exp(-b * b / .085) * vec3(.10, .20, .52) * .10;
}
/** Estrella fugaz: un trazo corto por turno, siempre por la zona del centro de la Vía Láctea. */
float fugaz(vec3 d) {
  float s = 0.; for (int i = 0; i < 3; i++) { float q = uT * uFugaces / 30. + float(i) / 3. + .21, k = floor(q) * 3. + float(i), f = fract(q) * 30. / uFugaces / .75; if (f > 1.) continue;
    float a = uRumbo + (az2(vec2(k, 1.)) - .5) * .75, e = .38 + az2(vec2(k, 2.)) * .5, v = (az2(vec2(k, 3.)) < .5 ? -1. : 1.) * (.25 + .2 * az2(vec2(k, 4.)));
    vec3 A = vec3(sin(a) * cos(e), sin(e), -cos(a) * cos(e)), B = normalize(A + vec3(cos(a) * v, -.22, sin(a) * v)), P = normalize(mix(A, B, f + .01)), C = normalize(mix(A, B, max(0., f - .45))), m = P - C; float x = dot(d - C, m) / dot(m, m), h = clamp(x, 0., 1.);
    float o = length(vec2(dot(d, normalize(cross(C, P))), (x - h) * length(m))); // distancia al arco, medida sobre la bóveda
    s += (exp(-o * o * 3e5) + .22 * exp(-o * 300.)) * h * h * sin(3.1416 * f) * 2.6; } return s;
}
void main() {
  vec3 d = normalize(vD); float h = max(d.y, 0.), aire = smoothstep(-.01, .26, d.y);
  vec3 c = mix(uBajo, uAlto, pow(smoothstep(0., .62, h), .55));
  ${acabado ? 'c = ACESFilmicToneMapping(c);' : `#ifdef TONE_MAPPING
  c = toneMapping(c);
  #endif`}
  { float b = dot(d * uGiro, uPolo), l = dot(d * uGiro, uCentro); c *= 1. - .55 * exp(-b * b / .006) * smoothstep(.2, .9, l) * aire * (1. - uSucio); } // el polvo también tapa el azul del aire
  float limpio = pow(1. - uSucio, 2.2) * (1. - .88 * uLunaLuz) * (uLunaR > 0. ? smoothstep(uLunaR, uLunaR * 7., acos(clamp(dot(d, uLuna), -1., 1.))) : 1.), n = tapa(d);
  c += (via(d * uGiro) * .52 * uVia * mix(vec3(1., .72, .5), vec3(1.), aire) * aire + vec3(.010, .030, .020) * exp(-pow((d.y - .13) / .09, 2.))) * limpio * (1. - n * .92);
  c = mix(c, uBajo * .55 + uAlto * .3, n * .55 * (1. - uSucio)); if (uFugaces > 0.) c += fugaz(d) * vec3(.85, .95, 1.) * (1. - n) * (1. - uSucio);
  c = mix(c, vec3(.105, .072, .056) * (.16 + 1.15 * exp(-h * 3.4)) * (1. + n * .9) + vec3(.010, .011, .018), uSucio * .95); // luz de ciudad devuelta por el aire
  c = conLuna(c, d, n);
  gl_FragColor = vec4(c + (az2(gl_FragCoord.xy) - .5) * .0016, 1.);
  #include <colorspace_fragment>
}`;

const VERT_E = `attribute vec3 aColor; attribute vec2 aDato; uniform mat3 uGiro; uniform float uPx, uSucio, uEstrellas; varying vec3 vC; varying vec2 vR;
${NUBES}
${GLSL_LUNA}
void main() {
  vec3 d = uGiro * position; float s = clamp(d.y, 0., 1.), bajo = 1. - smoothstep(.03, .5, s), F = aDato.x * uEstrellas * pow(1. - uSucio, 5.) * smoothstep(.0, .2, d.y) * (1. - tapa(d) * .96) * trasLuna(d);
  F *= 1. + (.10 + .28 * bajo) * (sin(uT * (3.1 + 4. * fract(aDato.y * 7.)) + aDato.y * 40.) * .6 + sin(uT * (7.3 + 3. * fract(aDato.y * 13.)) + aDato.y * 90.) * .4); // titila más cerca del horizonte
  float t = 1.9 + 1.15 * log2(max(F, 1.)); vC = mix(aColor * vec3(1., .82, .62), aColor, smoothstep(.0, .3, s)) * min(F, 1.); vR = vec2(max(1., t * 3. * uPx), t * uPx);
  vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(d, 1.); gl_Position = F < .02 ? vec4(2., 2., 2., 1.) : p.xyww; gl_PointSize = vR.x;
}`;
const FRAG_E = `varying vec3 vC; varying vec2 vR; void main() { float r = length(gl_PointCoord - .5) * vR.x, a = max(vR.y * .42, .62), g = exp(-r * r / (a * a)), halo = .085 * exp(-r / max(vR.y * .55, .5)) * smoothstep(3.4, 6., vR.y) * smoothstep(.5, .3, r / vR.x);
  gl_FragColor = vec4(mix(vC, vec3(1.), g * .35 * step(3.4, vR.y)) * g + vC * halo, 1.);
  #include <colorspace_fragment>
}`;

/** Color por temperatura: pocas azules y naranjas, la mayoría blancas. */
const COLORES = [['#9fbcff', 0.16], ['#c9d8ff', 0.36], ['#ffffff', 0.62], ['#fff0d6', 0.80], ['#ffd9a8', 0.93], ['#ffb27a', 1]].map(([c, k]) => [new THREE.Color(c), k]);
const geometrias = {};
function estrellas(semilla) {
  if (geometrias[semilla]) return geometrias[semilla];
  const r = sorteo(semilla), sueltas = 15000, banda = 26000, n = sueltas + banda, P = new Float32Array(n * 3), C = new Float32Array(n * 3), D = new Float32Array(n * 2), v = new THREE.Vector3();
  const normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28318 * r());
  for (let i = 0; i < n; i++) {
    const enBanda = i >= sueltas; let f;
    if (enBanda) { const l = r() < 0.5 ? normal() * 0.75 : r() * 6.28318; let b = normal() * 0.11; if (r() < 0.8 * Math.exp(-((b / 0.04) ** 2))) b += Math.sign(b) * 0.05; v.copy(CENTRO).multiplyScalar(Math.cos(l)).addScaledVector(BANDA, Math.sin(l)).addScaledVector(POLO, b).normalize(); f = Math.min(0.15 * (1 - r()) ** (-1 / 1.6), 3); } // finas: dan grano a la banda
    else { const y = r() * 2 - 1, a = r() * 6.28318, q = Math.sqrt(1 - y * y); v.set(q * Math.cos(a), y, q * Math.sin(a)); f = Math.min(0.17 * (1 - r()) ** (-1 / 1.05), 40); } // pocas muy brillantes, muchísimas débiles
    v.toArray(P, i * 3); const k = r(), c = COLORES.find((x) => k <= x[1])[0]; c.toArray(C, i * 3); D[i * 2] = f; D[i * 2 + 1] = r();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aColor', new THREE.BufferAttribute(C, 3)); g.setAttribute('aDato', new THREE.BufferAttribute(D, 2)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
  return geometrias[semilla] = g;
}

/**
 * Cielo de noche entero. Rodea siempre a la cámara y queda detrás de todo; no da luz a la escena.
 * contaminacion 0 (desierto) a 1 (ciudad grande) · via y estrellas: fuerza, 1 = de serie · rumbo: grados hacia donde se ve el centro de la Vía Láctea (0 = -z, 90 = +x)
 * nubes 0 a 1 · fugaces: estrellas fugaces cada 10 s · gira: grados por segundo (0.05 apenas se nota; 6, cámara rápida) · alto y bajo: color del cenit y del horizonte
 * luna: true o { fase, rumbo, alto, tamano } (astros.js); sin ella, noche sin luna. Apaga parte de las estrellas, como la de verdad. `luna` de la salida dice de dónde viene su luz.
 * acabado: true si el horizonte debe casar con una niebla que pasa por `crearAcabado` (ciudad y campo).
 */
export function crearCieloNoche({ contaminacion = 0, via = 1, estrellas: fuerza = 1, rumbo = 0, nubes = 0.12, fugaces = 0, gira = 0.05, alto = '#050a1e', bajo = '#17223f', acabado = false, semilla = 7, luna = null } = {}) {
  const v = (value) => ({ value }), base = new THREE.Matrix4().makeRotationY(-rumbo * G), giro = new THREE.Matrix4(), eje = EJE.clone().applyMatrix4(base);
  const u = { uAlto: v(new THREE.Color(alto)), uBajo: v(new THREE.Color(bajo)), uCentro: v(CENTRO), uBanda: v(BANDA), uPolo: v(POLO), uGiro: v(new THREE.Matrix3()), uSucio: v(contaminacion), uVia: v(via), uEstrellas: v(fuerza), uFugaces: v(fugaces), uRumbo: v(rumbo * G), uNubes: v(nubes), uT: v(0), uPx: v(1), ...uniformesLuna(), ...(acabado && { toneMappingExposure: v(1) }) };
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG(acabado), uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false }));
  const puntos = new THREE.Points(estrellas(semilla), new THREE.ShaderMaterial({ vertexShader: VERT_E, fragmentShader: FRAG_E, uniforms: u, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  const grupo = new THREE.Group(), medida = new THREE.Vector2(); grupo.name = 'cielo_noche'; cupula.renderOrder = -10; puntos.renderOrder = -9; cupula.frustumCulled = puntos.frustumCulled = false; cupula.raycast = puntos.raycast = () => {}; grupo.add(cupula, puntos);
  // El tamaño de cada estrella va con el del cuadro; el acabado de cámara lee `cieloNitido` para no borrarlas con el desenfoque del fondo.
  puntos.onBeforeRender = (R, escena) => { const d = R.getRenderTarget(); u.uPx.value = (d ? d.height : R.getDrawingBufferSize(medida).y) / 1920; puntos.material.uniformsNeedUpdate = true; escena.userData.cieloNitido = true; };
  const api = {
    grupo, uniformes: u, luna: ponerLuna(u, luna),
    /** t: segundo. También cambia en vivo contaminacion, via, estrellas y nubes. */
    poner({ t = 0, contaminacion: c, via: b, estrellas: e, nubes: n, luna: l } = {}) {
      if (l !== undefined) api.luna = ponerLuna(u, l);
      u.uT.value = t; if (c !== undefined) u.uSucio.value = c; if (b !== undefined) u.uVia.value = b; if (e !== undefined) u.uEstrellas.value = e; if (n !== undefined) u.uNubes.value = n;
      u.uGiro.value.setFromMatrix4(giro.makeRotationAxis(eje, -gira * t * G).multiply(base)); return api;
    },
  };
  return api.poner();
}
