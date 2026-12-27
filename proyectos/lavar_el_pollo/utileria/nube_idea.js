// Nube de pensamiento de vapor: una sola masa con volumen, luz y bordes que se deshilachan. Sin esferas ni mallas: se calcula por dentro, rayo a rayo.
// `modo: 'marco'` es la misma nube pegada a la lente, con un hueco que se abre a la escena imaginada. El ruido es el del vapor de piezas_directo.
import * as THREE from 'three';
import { crearVaporCaliente } from './_reuso/piezas_directo/utileria/efectos.js';
let RUIDO = null; const ruido = () => (RUIDO ??= crearVaporCaliente().grupo.children[0].material.uniforms.uRuido.value);
const VERTICE = `varying vec2 vP; varying vec2 vCola; varying vec2 vPincha; uniform vec2 uMedio, uCaja; uniform vec3 uCola, uPincha; uniform float uMundo;
void main() { vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); float e = length(modelMatrix[0].xyz); vP = position.xy * uCaja;
  vec4 q = uMundo > .5 ? viewMatrix * vec4(uCola, 1.) : modelViewMatrix * vec4(uCola, 1.); vCola = (q.xy - c.xy) / e / uMedio.y; vec4 f = viewMatrix * vec4(uPincha, 1.); vPincha = (f.xy - c.xy) / e / uMedio.y;
  c.xy += vP * uMedio.y * e; gl_Position = projectionMatrix * c; }`;
const FRAGMENTO = `varying vec2 vP; varying vec2 vCola; varying vec2 vPincha; uniform sampler2D uRuido; uniform vec2 uMedio, uCaja; uniform vec3 uLuz, uSombra; uniform float uT, uSale, uRevienta, uEstela, uSem;
vec4 ru(vec3 p) { float z = p.z * 5., i = floor(z), f = fract(z); f = f * f * (3. - 2. * f); vec2 o = vec2(.37, .17); return mix(textureLod(uRuido, p.xy + i * o, 0.), textureLod(uRuido, p.xy + (i + 1.) * o, 0.), f); }
float bulto(vec3 p, vec3 c, float r) { return r - length((p - c) * vec3(1., 1.06, 1.)); }
float junta(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return max(a, b) + h * h * k * .25; }
/* densidad en un punto; vertical ±1 = medio alto de la nube */
float campo(vec3 p, bool fino) {
  vec4 w = ru(p * .20 + vec3(uSem, -uT * .035, uT * .030)); vec3 q = p + (w.xyz - .5) * vec3(.95, .75, .6) * (.75 + 1.3 * uRevienta);
  vec4 w2 = ru(q * .42 + vec3(.3 - uT * .02, uSem, uT * .05)); q += (w2.yzx - .5) * (.42 + .9 * uRevienta); float base;
  float s = max(uSale, .001); vec3 g = q; g.xy = vPincha + (g.xy - vPincha) / (1. + .75 * uRevienta); g = mix(vec3(vCola * .8, 0.), vec3(0.), smoothstep(0., .8, s)) * -1. + g; g /= mix(.25, 1., s); float A = uMedio.x / uMedio.y;
  base = bulto(g, vec3(0., -.05, 0.), .74); base = junta(base, bulto(g, vec3(-A * .50, -.16, .05), .50), .45); base = junta(base, bulto(g, vec3(A * .52, -.14, 0.), .52), .45); base = junta(base, bulto(g, vec3(-A * .22, .34, -.08), .52), .40); base = junta(base, bulto(g, vec3(A * .27, .30, .10), .54), .40); base = junta(base, bulto(g, vec3(A * .04, -.34, .22), .44), .40);
  base = base * mix(.25, 1., s) * 1.5 - (1. - smoothstep(0., .25, s)) * 1.2;
  if (uEstela > .01) { /* hebra de vapor que sale de la cabeza, se tuerce y entra en la nube */
    vec2 a = vCola, d = -vCola; float u = clamp(dot(p.xy - a, d) / max(dot(d, d), 1e-4), 0., 1.); vec2 n = normalize(vec2(-d.y, d.x) + 1e-5); vec2 eje = a + d * u + n * (sin(u * 7.5 - uT * 2.6) * .13 * u + (w.x - .5) * .5 * u); float gr = mix(.06, .30, u) * (.8 + .5 * w2.x);
    float he = (gr - length(vec3(p.xy - eje, p.z * 1.2))) * 2.4 + .14; he -= (1. - smoothstep(u - .12, u + .12, uEstela * 1.3)) * 2.; he = min(he, .34) - smoothstep(.0, .10, .06 - u) * .5; base = max(base, he); }
  base -= uRevienta * 1.05 + (1. - smoothstep(uRevienta * 2.6 - .7, uRevienta * 2.6 + .25, length(p.xy - vPincha))) * step(.001, uRevienta) * 1.6;
  float n = (ru(q * .50 + vec3(0., -uT * .05, uSem)).b - .5) * .95; if (fino) n += (ru(q * 1.25 + vec3(uT * .03, -uT * .08, 0.)).a - .5) * .52 + (ru(q * 2.9 + vec3(0., -uT * .12, uT * .04)).r - .5) * .24;
  return smoothstep(0., .62, base + n * (.85 + .7 * uRevienta) + .06);
}
void main() {
  vec3 L = normalize(vec3(-.50, .78, .42)); float ve = 1., grano = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 col = vec3(0.); const int N = 30; float dz = 2.3 / float(N);
  for (int i = 0; i < N; i++) { vec3 p = vec3(vP, 1.15 - (float(i) + grano) * dz); float d = campo(p, true); if (d < .003) continue;
    float o = campo(p + L * .16, true) * .34 + campo(p + L * .42, false) * .46 + campo(p + L * .85, false) * .40; float luz = exp(-o * 1.75); 
    luz = clamp(luz * 1.05 + .16 * p.y + .10, 0., 1.);
    float a = 1. - exp(-d * dz * 5.2); col += ve * a * mix(uSombra, uLuz, luz); ve *= 1. - a; if (ve < .02) break; }
  float al = 1. - ve; vec2 b = abs(vP) / uCaja * 2.;
  al *= smoothstep(1., .82, max(b.x, b.y)) * (1. - smoothstep(.55, 1., uRevienta)); /* nunca llega al borde de su lámina */
  if (al < .004) discard; gl_FragColor = vec4(col / max(1. - ve, 1e-3), al * .985);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// La nube pegada a la lente: tres bancos de lomos (fondo, medio y frente), cada uno con su luz arriba, su sombra azulada debajo y su velocidad.
const FRAGMENTO_MARCO = `varying vec2 vP; uniform sampler2D uRuido; uniform vec2 uMedio; uniform vec3 uLuz, uSombra; uniform float uT, uAbre, uCae, uSem;
vec2 azar(vec2 p) { vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
/* lomos redondos que se funden: 1 en la cima, baja en los pliegues */
float lomos(vec2 p, float s) { vec2 i = floor(p), f = p - i; float m = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), h = azar(i + g + s); vec2 o = g + .5 + .34 * sin(uT * .7 + 6.2832 * h) - f; m += exp(-7. * dot(o, o)) * (.55 + .9 * h.x); } return max(1. + log(m + 1e-4) / 7., 0.); }
float hueco(vec2 p) { /* negativo dentro del hueco, positivo en la nube */
  if (uCae < 1.) return p.y - mix(1.40, -1.32, uCae) - .30 * p.x * p.x;
  float A = uMedio.x / uMedio.y; vec2 m = vec2(A - .085, .845), q = abs(p) - m + .30; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .30 + (1. - uAbre) * .70; }
float alto(vec2 p, float c, bool fino, out float borde) {
  float z = 1. + uAbre * (.30 + .22 * c); vec2 q = p / z + vec2(uT * (.020 + .022 * c) * (c == 1. ? -1. : 1.), -(1. - uCae) * (1.1 + .25 * c)) + c * vec2(3.7, 1.9) + uSem; /* al abrirse, los lomos se apartan hacia los lados */
  vec2 w = textureLod(uRuido, q * .33 + vec2(0., -uT * .03), 0.).rg - .5; q += w * .15; float e = 4.6 - .7 * c;
  float b = lomos(q * e, c) * .60 + lomos(q * e * 2.15 + w * .6, c + 5.) * .27; float n = textureLod(uRuido, q * 1.1 + vec2(uT * .02, -uT * .05), 0.).a - .5; b += n * .11; if (fino) b += lomos(q * e * 4.6 + w * 1.3, c + 9.) * .10 + (textureLod(uRuido, q * 2.7 - vec2(0., uT * .07), 0.).b - .5) * .10;
  borde = hueco(p) + .055 - .075 * c + (b - .74) * .60; return b + .45 * (1. - exp(-max(borde, 0.) * 9.)); }
void main() {
  vec2 L = normalize(vec2(-.42, .90)); vec3 col = vec3(0.); float al = 0., h0 = hueco(vP); if (h0 < -.34) discard;
  for (int i = 0; i < 3; i++) { float c = float(i), b, bb; float H = alto(vP, c, true, b); if (b < -.12) continue;
    float a = smoothstep(0., .13 - .03 * c, b); float cerca = H - alto(vP + L * .030, c, true, bb), lejos = H - alto(vP + L * .11, c, false, bb);
    float luz = -.10 + cerca * 2.2 + lejos * 1.25 + (H - 1.26) * .95 + .06 * c + .09 * vP.y; luz = 1. / (1. + exp(-luz * 4.6)); /* sin topes: ni blanco ni azul planos */
    vec3 t = mix(uSombra, uLuz, luz); col *= 1. - .20 * smoothstep(-.12, .02, b) * (1. - a); /* el banco de delante da sombra al de atrás */
    col = t * a + col * (1. - a); al = a + al * (1. - a); }
  if (al < .004) discard; gl_FragColor = vec4(col / max(al, 1e-3), al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** `cola`: de dónde sale el vapor (local; o en el mundo si se pasa en `poner`). `ancho` y `alto`: tamaño de la nube; en 'marco', el del cuadro. */
export function crearNubeIdea({ modo = 'llena', ancho = 1.3, alto = 0.85, cola = [-0.75, -0.85, 0], semilla = 0.21 } = {}) {
  const marco = modo === 'marco'; const caja = marco ? [(ancho / alto) * 2.9, 2.9] : [(ancho / alto) * 2 * 1.75, 2 * 2.1];
  const u = { uRuido: { value: ruido() }, uMedio: { value: new THREE.Vector2(ancho / 2, alto / 2) }, uCaja: { value: new THREE.Vector2(...caja) }, uCola: { value: new THREE.Vector3(...cola) }, uPincha: { value: new THREE.Vector3(0, -99, 0) }, uMundo: { value: 0 }, uLuz: { value: new THREE.Color('#ffffff').multiplyScalar(1.12) }, uSombra: { value: new THREE.Color(marco ? '#93a1c0' : '#a9b8d2') }, uT: { value: 0 }, uSale: { value: 1 }, uRevienta: { value: 0 }, uEstela: { value: 0 }, uAbre: { value: 1 }, uCae: { value: 1 }, uSem: { value: semilla } };
  const lamina = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE, fragmentShader: marco ? FRAGMENTO_MARCO : FRAGMENTO, transparent: true, depthWrite: false, depthTest: !marco, side: THREE.DoubleSide })); lamina.frustumCulled = false; lamina.renderOrder = marco ? 30 : 8; const grupo = new THREE.Group(); grupo.userData.sinContorno = true; grupo.add(lamina);
  /** `sale` 0..1 crece desde la cabeza; `revienta` 0..1 se rasga desde `pincha` (mundo) y se disipa; `estela` 0..1 la hebra que sube desde `cola` (mundo); `abre` 0..1 el hueco del marco; `cae` 0..1 el banco de nube que baja desde arriba hasta cubrir el cuadro (con 1 manda `abre`). */
  const api = { grupo, poner({ sale = 1, revienta = 0, t = 0, estela = 0, abre = 1, cae = 1, cola: c = null, pincha = null } = {}) { u.uSale.value = sale; u.uRevienta.value = revienta; u.uT.value = t; u.uEstela.value = estela; u.uAbre.value = abre; u.uCae.value = cae; u.uMundo.value = c ? 1 : 0; u.uCola.value.set(...(c || cola)); u.uPincha.value.set(...(pincha || [0, -99, 0])); lamina.visible = (sale > 0.004 || estela > 0.01) && revienta < 0.995; return api; },
    /** Solo 'marco': lo pega a la lente, del tamaño del cuadro. Llamar después de colocar la cámara. */
    aLente(c) { grupo.quaternion.copy(c.quaternion); grupo.position.set(0, 0, -1).applyQuaternion(c.quaternion).add(c.position); grupo.scale.setScalar(2 * Math.tan(c.fov * Math.PI / 360) / alto); return api; } };
  return api.poner();
}
