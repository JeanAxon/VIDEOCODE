// Acabado de luz del modo directo: luz que rebota del lugar, sombras que se ablandan al alejarse, oscurecimiento donde
// las cosas se tocan, brillo suave en lo más claro y fondo algo desenfocado. El mismo segundo da siempre la misma imagen.
import * as T from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { LightProbeGenerator } from 'three/examples/jsm/lights/LightProbeGenerator.js';

const VERT = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const FONDO = `varying vec2 vU; uniform sampler2D uProf; uniform float uCerca, uLejos;
float lejos(vec2 p) { float d = texture2D(uProf, p).r; return uCerca * uLejos / (uCerca + (1. - d) * (uLejos - uCerca)); }`; // restar primero 1 - d: al revés se pierden decimales y salen franjas en las paredes
/** Sombra de contacto: solo cuenta lo que está cerca en metros, así no deja halo alrededor de las personas. */
const CONTACTO = `${FONDO} uniform vec2 uPx, uTan; uniform float uRadio, uAlto;
vec2 centro(vec2 p) { return (floor(p / uPx) + .5) * uPx; } // justo en un píxel de la profundidad: entre dos, la pared sale con franjas
vec3 punto(vec2 p) { p = centro(p); float z = lejos(p); return vec3((p * 2. - 1.) * uTan * z, -z); }
void main() {
  if (texture2D(uProf, vU).r > .99999) { gl_FragColor = vec4(1., 1e3, 0., 1.); return; }
  vec2 u = centro(vU + uPx * .25); vec3 P = punto(u), a = punto(u + vec2(uPx.x, 0.)) - P, b = P - punto(u - vec2(uPx.x, 0.)), c = punto(u + vec2(0., uPx.y)) - P, d = P - punto(u - vec2(0., uPx.y));
  vec3 N = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d));
  float z = -P.z, r = min(uRadio * uAlto / z, .16), giro = 6.2832 * fract(52.9829 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))), suma = 0., r2 = uRadio * uRadio;
  for (int i = 0; i < 24; i++) {
    float k = (float(i) + .5) / 24., g = giro + float(i) * 2.39996; vec2 q = u + vec2(cos(g) * uTan.y / uTan.x, sin(g)) * k * r;
    if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) continue;
    vec3 v = punto(q) - P; float vv = dot(v, v), f = max(r2 - vv, 0.) / r2; suma += f * f * max(dot(v, N) - .004 * z, 0.) / sqrt(vv + 1e-6);
  }
  gl_FragColor = vec4(clamp(1. - suma / 24. * 4.2, 0., 1.), z, 0., 1.);
}`;
const SUAVIZA = `varying vec2 vU; uniform sampler2D uT; uniform vec2 uPaso; uniform float uRadio;
void main() { vec2 c = texture2D(uT, vU).rg; float s = 0., p = 0.; for (int i = -4; i <= 4; i++) { vec2 q = texture2D(uT, vU + uPaso * float(i)).rg; float w = exp(-float(i * i) * .09) * max(0., 1. - abs(q.g - c.g) / (uRadio * .35)); s += q.r * w; p += w; } gl_FragColor = vec4(s / max(p, 1e-4), c.g, 0., 1.); }`;
const CLARO = `varying vec2 vU; uniform sampler2D uT, uProf; uniform vec2 uPaso; uniform float uCorta;
void main() { vec3 s = vec3(0.); float p = 0.; for (int i = -8; i <= 8; i++) { vec2 u = vU + uPaso * float(i); float w = exp(-float(i * i) * .035); vec3 c = min(texture2D(uT, u).rgb, vec3(8.));
  if (uCorta > 0.) { float m = max(c.r, max(c.g, c.b)); c *= step(texture2D(uProf, u).r, .99999) * smoothstep(uCorta, uCorta * 2.5, m); } s += c * w; p += w; } gl_FragColor = vec4(s / p, 1.); }`;
/** Fotómetro: cuánta luz hay en el cuadro (pesa más el centro y casi nada el cielo) y cuánta tienen sus partes más claras. Queda en un solo píxel, sin pasar por la CPU. */
const MIDE = `varying vec2 vU; uniform sampler2D uT, uProf;
void main() { float s = 0., p = 0., a = 0., n = 0.; for (int j = 0; j < 40; j++) for (int i = 0; i < 24; i++) { vec2 q = (vec2(float(i), float(j)) + .5) / vec2(24., 40.), d = (q - vec2(.5, .55)) * vec2(1., .8);
  float w = exp(-dot(d, d) * 5.) * (texture2D(uProf, q).r > .99999 ? .1 : 1.), l = min(dot(texture2D(uT, q).rgb, vec3(.2126, .7152, .0722)), 6.); s += log(l + .004) * w; p += w; l *= l; a += l * l * w; }
  gl_FragColor = vec4(exp(s / p), pow(a / p, .25), 0., 1.); }`;
/** Junta todo y pasa a color de pantalla. El cielo no se toca: ya viene con su color final. */
const JUNTA = `${FONDO} uniform sampler2D uT, uCon, uCla; uniform vec2 uPx; uniform float uFuerza, uBrillo, uRadio;
uniform sampler2D uMide; uniform float uFoto, uFondoD, uFondoT, uApaga, uSube, uExpo, uCielo; uniform vec4 uBruma;
#include <tonemapping_pars_fragment>
float cielo(vec2 p) { return step(.99999, texture2D(uProf, p).r); }
void main() {
  vec3 c = texture2D(uT, vU).rgb; float z = lejos(vU), s = 0., p = 0.;
  for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1. : 1., i < 2 ? -1. : 1.) * uPx, q = texture2D(uCon, vU + o).rg; float w = max(1e-4, 1. - abs(q.g - z) / (uRadio * .35)); s += q.r * w; p += w; }
  float ao = mix(1., s / p, uFuerza); vec3 b = clamp(c / (1. + c), 0., 1.) * 1.1;
  vec3 k = max(vec3(ao), ((ao * (2.0404 * b - .3324) + (-4.7951 * b + .6417)) * ao + (2.7552 * b + .6903)) * ao);
  float yo = cielo(vU), f = (yo * 2. + cielo(vU + vec2(uPx.x, 0.)) + cielo(vU - vec2(uPx.x, 0.)) + cielo(vU + vec2(0., uPx.y)) + cielo(vU - vec2(0., uPx.y))) / 6.;
  vec3 brillo = texture2D(uCla, vU).rgb * uBrillo;
  if (uFoto > 0.) { // exposición por plano, sin quemar lo claro, y el fondo un poco por debajo de quien actúa
    vec2 m = texture2D(uMide, vec2(.5)).rg * toneMappingExposure; float e = clamp(min(pow(.32 / m.r, .4), pow(1.3 / m.g, .5)), .65, uSube) * uExpo;
    e *= mix(1., uApaga, smoothstep(0., 1., (z - uFondoD) / uFondoT)); c *= mix(1., yo > .5 ? min(e, 1.) * .9 * uCielo : e, uFoto); c = mix(c, uBruma.rgb, uBruma.a * (1. - yo) * smoothstep(0., 1., (z - uFondoD) / (uFondoT * 1.6))); brillo *= mix(1., e, uFoto); }
  gl_FragColor = vec4(mix(ACESFilmicToneMapping(c * mix(k, vec3(1.), yo) + brillo), clamp(c + brillo * .4, 0., 1.), yo > .5 ? max(f, .5) : min(f, .5)), 1.);
}`;
/** Desenfoque de lo que queda detrás; lo nítido nunca se derrama sobre lo borroso. */
const LEJANIA = `${FONDO} uniform sampler2D uT; uniform vec2 uPx; uniform vec2 uBarre; uniform float uFoco, uNitido, uDesde, uTramo, uMax, uFoto, uSemilla, uSat, uCurva, uNegro, uVin; uniform vec3 uSombras, uLuces;
float az(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gris(vec3 c) { return sqrt(dot(c, vec3(.299, .587, .114))); }
/** Borde sin dientes: promedia a lo largo del canto, nunca a través. */
vec3 liso(vec3 c) {
  if (uNitido > 0. && min(min(texture2D(uProf, vU + uPx * vec2(1.5, 0.)).r, texture2D(uProf, vU - uPx * vec2(1.5, 0.)).r), min(texture2D(uProf, vU + uPx * vec2(0., 1.5)).r, texture2D(uProf, vU - uPx * vec2(0., 1.5)).r)) > .99999) return c; // una estrella no es un borde
  float m = gris(c), a = gris(texture2D(uT, vU + vec2(-uPx.x, uPx.y)).rgb), b = gris(texture2D(uT, vU + uPx).rgb), d = gris(texture2D(uT, vU - uPx).rgb), e = gris(texture2D(uT, vU + vec2(uPx.x, -uPx.y)).rgb);
  float lo = min(m, min(min(a, b), min(d, e))), hi = max(m, max(max(a, b), max(d, e))); if (hi - lo < max(.04, hi * .1)) return c;
  vec2 g = vec2(-((a + b) - (d + e)), (a + d) - (b + e)); g = clamp(g / (min(abs(g.x), abs(g.y)) + max((a + b + d + e) * .03125, .0078)), -8., 8.) * uPx;
  vec3 A = .5 * (texture2D(uT, vU - g / 6.).rgb + texture2D(uT, vU + g / 6.).rgb), B = A * .5 + .25 * (texture2D(uT, vU - g * .5).rgb + texture2D(uT, vU + g * .5).rgb); float l = gris(B); return l < lo || l > hi ? A : B;
}
float borra(vec2 p) { if (uNitido > 0. && texture2D(uProf, p).r > .99999) return 0.; float z = lejos(p), r = smoothstep(0., 1., (z - uDesde) / uTramo) * uMax; return uFoco > 0. ? max(r, smoothstep(0., 1., (abs(z - uFoco) - .17) / .5) * uMax * 2.) : r; } // uFoco: a qué distancia está lo nítido; delante y detrás se borra
void main() {
  vec3 c = texture2D(uT, vU).rgb; float r = borra(vU), p = 1.;
  if (r > .6) for (int i = 1; i < 40; i++) { float k = sqrt(float(i) / 40.) * r, a = float(i) * 2.39996; vec2 q = vU + vec2(cos(a), sin(a)) * k * uPx; float w = smoothstep(k - 1.5, k + .5, borra(q)); c += texture2D(uT, q).rgb * w; p += w; }
  c = r > .6 ? c / p : liso(c); if (abs(uBarre.x) > 1e-4) { c = vec3(0.); for (int i = 0; i < 24; i++) c += texture2D(uT, vU + uBarre * ((float(i) + az(gl_FragCoord.xy)) / 24. - .5)).rgb / 24.; } // la estela de un barrido
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
  if (uFoto > 0.) { // color de película: menos saturado en lo claro, sombras algo frías, luces algo cálidas, negros sin cerrar y grano fino
    vec3 g = gl_FragColor.rgb; float l = dot(g, vec3(.2126, .7152, .0722)); g = mix(vec3(l), g, uSat - .16 * smoothstep(.6, 1., l)); g = mix(g, g * g * (3. - 2. * g), uCurva);
    g += uLuces * smoothstep(.35, .9, l) + uSombras * (1. - smoothstep(0., .4, l)); g = g * .985 + uNegro; g *= 1. - uVin * smoothstep(.45, 1.05, length((vU - vec2(.5, .54)) * vec2(1.1, 1.25)));
    vec2 q = gl_FragCoord.xy + vec2(mod(uSemilla * 37., 911.), mod(uSemilla * 59., 727.)); float n = az(q) + az(q + 211.) - 1.;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, g + n * .018 * (1. - .7 * abs(2. * l - 1.)), uFoto); }
}`;

/** Lo que pide su color exacto (toneMapped: false: cielos, pantallas, carteles) deshace de antemano la curva de luz del final. */
const EXACTO = (luz) => `#include <opaque_fragment>
{ mat3 A = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777), B = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
  vec3 y = clamp(inverse(B) * gl_FragColor.rgb, 0., .95), a = 1. - .983729 * y, b = .0245786 - .432951 * y, c = -.000090537 - .238081 * y;
  gl_FragColor.rgb = max(inverse(A) * ((-b + sqrt(max(b * b - 4. * a * c, 0.))) / (2. * a)), 0.) * ${(.6 / luz).toFixed(5)}; }`;
function colorExacto(S, luz) {
  S.traverse((o) => { for (const m of [o.material].flat()) if (m && m.toneMapped === false && !m.isShaderMaterial && !m.userData.exacto) { m.userData.exacto = true; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', EXACTO(luz)); }; m.customProgramCacheKey = () => 'exacto'; m.needsUpdate = true; } });
}

/** Varias copias juntas del sol: la sombra sale nítida al pie del objeto y se ablanda al alejarse. */
function ablandar(sol, separa) {
  sol.shadow.radius *= 1.8;
  const giros = [0, 1, 2].map((i) => i * 2.0944 + .5), copias = giros.map(() => { const c = sol.clone(); c.target = new T.Object3D(); sol.parent.add(c, c.target); c.visible = false; return c; });
  const eje = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  return () => {
    const total = sol.intensity; eje.copy(sol.position).sub(sol.target.position).normalize(); a.set(0, 1, 0).cross(eje).normalize(); b.copy(eje).cross(a);
    copias.forEach((c, i) => { const p = c.shadow.camera, q = sol.shadow.camera; if (p.right !== q.right || p.top !== q.top || p.far !== q.far) { for (const n of ['left', 'right', 'top', 'bottom', 'near', 'far']) p[n] = q[n]; p.updateProjectionMatrix(); c.shadow.bias = sol.shadow.bias; c.shadow.normalBias = sol.shadow.normalBias; } c.shadow.normalBias = sol.shadow.normalBias; c.visible = sol.visible; c.color.copy(sol.color); c.intensity = total * .25; c.target.position.copy(sol.target.position); c.position.copy(sol.position).addScaledVector(a, Math.cos(giros[i]) * separa).addScaledVector(b, Math.sin(giros[i]) * separa); });
    sol.intensity = total * .25; return () => { sol.intensity = total; for (const c of copias) c.visible = false; };
  };
}

/** Ventana de plató: un cartón invisible delante del sol que solo deja pasar la luz por los vidrios, como en un rodaje. corre: aparta los barrotes del centro, donde está la cara. */
function crearVentanaLuz({ ancho = 1.9, alto = 2.15, barra = .05, calle = .7, corre = [.48, -.55], d = 2.3 } = {}) {
  const f = new T.Shape([[-9, -9], [9, -9], [9, 9], [-9, 9]].map((p) => new T.Vector2(...p))), mw = (ancho - barra) / 2, mh = (alto - barra) / 2;
  for (let n = -2; n <= 2; n++) for (const x of [0, 1]) for (const y of [0, 1]) { const a = n * (ancho + calle) - ancho / 2 + corre[0] + x * (mw + barra), b = -alto / 2 + corre[1] + y * (mh + barra); f.holes.push(new T.Path([[a, b], [a, b + mh], [a + mw, b + mh], [a + mw, b]].map((p) => new T.Vector2(...p)))); }
  const m = new T.Mesh(new T.ShapeGeometry(f), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide })); m.castShadow = true; m.frustumCulled = false; m.userData.d = d; return m;
}

/** R: dibujante; W y H: tamaño. dibujar() sustituye a R.render(). */
export function crearAcabado(R, W, H) {
  const px = new T.Vector2(1 / W, 1 / H), medio = [W >> 1, H >> 1], cuarto = [W >> 2, H >> 2], f = { type: T.HalfFloatType, depthBuffer: false };
  const cuadro = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(W, H) });
  const con = [0, 1].map(() => new T.WebGLRenderTarget(...medio, f)), cla = [0, 1].map(() => new T.WebGLRenderTarget(...cuarto, f)), junto = new T.WebGLRenderTarget(W, H, f), medida = new T.WebGLRenderTarget(1, 1, f); let ventana = null;
  const prof = { uProf: { value: cuadro.depthTexture }, uCerca: { value: 1 }, uLejos: { value: 2 }, uRadio: { value: .3 } };
  const paso = (fragmentShader, uniforms) => { const q = new FullScreenQuad(new T.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false })); return { u: uniforms, a: (donde) => { R.setRenderTarget(donde); q.render(R); } }; };
  const u = (value) => ({ value });
  const contacto = paso(CONTACTO, { ...prof, uPx: u(px), uTan: u(new T.Vector2()), uAlto: u(1) }), suaviza = paso(SUAVIZA, { uT: u(null), uPaso: u(new T.Vector2()), uRadio: prof.uRadio });
  const claro = paso(CLARO, { uT: u(null), uProf: prof.uProf, uPaso: u(new T.Vector2()), uCorta: u(0) });
  const junta = paso(JUNTA, { ...prof, uT: u(cuadro.texture), uCon: u(con[0].texture), uCla: u(cla[0].texture), uPx: u(px), uFuerza: u(.8), uBrillo: u(.16), toneMappingExposure: u(1), uMide: u(medida.texture), uFoto: u(0), uFondoD: u(1e3), uFondoT: u(3), uApaga: u(.8), uSube: u(1.7), uExpo: u(1), uCielo: u(1), uBruma: u(new T.Vector4(1, 1, 1, 0)) }), mide = paso(MIDE, { uT: u(cuadro.texture), uProf: prof.uProf });
  const lejania = paso(LEJANIA, { ...prof, uBarre: u(new T.Vector2()), uFoco: u(0), uNitido: u(0), uT: u(junto.texture), uPx: u(px), uDesde: u(1e3), uTramo: u(1), uMax: u(0), uFoto: u(0), uSemilla: u(0), uSat: u(.9), uCurva: u(.28), uNegro: u(.008), uVin: u(0), uSombras: u(new T.Vector3()), uLuces: u(new T.Vector3()) });
  const soles = new Map(), sondas = new Map(), cubo = new T.CubeCamera(.05, 80, new T.WebGLCubeRenderTarget(32, { type: T.HalfFloatType }));
  /** Luz que devuelven el suelo, las paredes y el cielo del lugar. Se calcula una vez por lugar y luz, con solo lo grande a la vista. */
  async function sonda(S, { clave, centro, soloLugar }) {
    if (!sondas.has(clave)) {
      const volver = soloLugar(); cubo.position.set(...centro); S.add(cubo); cubo.update(R, S); S.remove(cubo); volver();
      const sh = (await LightProbeGenerator.fromCubeRenderTarget(R, cubo.renderTarget)).sh; let media = 0;
      sh.coefficients.forEach((q, i) => { const l = q.x * .2126 + q.y * .7152 + q.z * .0722; if (!i) media = l * .282; q.lerp(new T.Vector3(l, l, l), .4); }); // tiñe sin comerse los colores
      sondas.set(clave, { sh, tope: .24 / Math.max(media, .01) }); // un lugar muy claro no aplana las sombras
    }
    return sondas.get(clave);
  }
  /**
   * lugar: { clave, centro, soloLugar() } para la luz que rebota · radio: alcance de la sombra de contacto, en unidades del mundo
   * desde y tramo: a qué distancia de la cámara empieza el desenfoque y en cuánto llega al máximo · separa: tamaño del sol
   * foto: acabado de fotografía (lo traen los videos nuevos; sin él, luz de antes): true o { ventana: true, relleno: .6 }. Mide y corrige la exposición, baja los rellenos que
   * no hacen sombra, oscurece algo el fondo y da color y grano de película. ventana: el sol entra por una ventana (interiores). caras: cabezas al empezar
   * el plano (Vector3): los barrotes no les caen encima. t: segundo, para el grano. foco: metros hasta lo único nítido · barre: estela de lado, en anchos de pantalla.
   */
  return { preparar: (...mundos) => { for (const S of mundos) colorExacto(S, R.toneMappingExposure); }, async dibujar(S, C, { sol, hemi, lugar, radio = .3, desde = 1e3, tramo = 4, borroso = 7, apaga = .8, separa = .22, rebote = .6, contactoK = .8, foto = globalThis.FOTOGRAFIA || null, caras = [], t = 0, foco = 0, barre = 0 }) {
    if (!soles.has(sol)) soles.set(sol, ablandar(sol, separa));
    let P = S.userData.sonda; if (!P) { P = S.userData.sonda = new T.LightProbe(); S.add(P); }
    P.intensity = 0; const { sh, tope } = await sonda(S, lugar), entorno = S.environmentIntensity, cielo = hemi.intensity, volver = soles.get(sol)(), F = foto ? { ventana: false, relleno: .6, ...(foto === true ? {} : foto) } : null, planas = [];
    if (F) { sol.parent.children.forEach((l) => { if (l.isDirectionalLight && !l.castShadow) planas.push([l, l.intensity]); }); const ve = C.getWorldDirection(new T.Vector3()); for (const [l, i] of planas) l.intensity = i * (new T.Vector3().subVectors(l.position, l.target.position).dot(ve) > 0 ? F.relleno : 1.5); // la de atrás no hace sombra y lo aplana todo; la de delante cuida la cara
      if (F.ventana) { if (!ventana) sol.parent.add(ventana = crearVentanaLuz(F.ventana === true ? {} : F.ventana)); ventana.visible = true; const hacia = new T.Vector3().subVectors(sol.position, sol.target.position).normalize(), centro = caras.length ? caras.reduce((q, p) => q.add(p), new T.Vector3()).divideScalar(caras.length) : sol.target.position;
        ventana.position.copy(centro).addScaledVector(hacia, ventana.userData.d); ventana.up.set(0, 1, 0); ventana.lookAt(ventana.position.clone().add(hacia)); ventana.scale.x = 1 + Math.max(0, ...caras.map((p) => p.distanceTo(centro))) * 1.6; } }
    P.sh.copy(sh); P.intensity = Math.min(rebote, tope) * (F ? .8 : 1); S.environmentIntensity = entorno * (F ? .5 : .6); hemi.intensity = cielo * (F ? .35 : .5);
    S.userData.cieloNitido = false; R.setRenderTarget(cuadro); R.render(S, C); volver(); S.environmentIntensity = entorno; hemi.intensity = cielo; P.intensity = 0; for (const [l, i] of planas) l.intensity = i; if (ventana) ventana.visible = false;
    if (F) mide.a(medida); junta.u.uFoto.value = lejania.u.uFoto.value = F ? 1 : 0; junta.u.uFondoD.value = desde; junta.u.uApaga.value = apaga; junta.u.uSube.value = sol.intensity < 2.2 ? .84 : 1.7; // la noche sigue siendo noche
    { const L = F?.look || {}, j = junta.u, q = lejania.u; j.uExpo.value = L.expo ?? 1; j.uCielo.value = L.cieloK ?? 1; j.uBruma.value.set(...(L.bruma || [1, 1, 1, 0])); if (L.sube) j.uSube.value = L.sube; if (L.apaga) j.uApaga.value = Math.min(L.apaga, apaga / .8); // look: fotografía por nombre (piezas.js); sin ella, los valores de siempre
      q.uSat.value = L.sat ?? .9; q.uCurva.value = L.curva ?? .28; q.uNegro.value = L.negro ?? .008; q.uVin.value = L.vin ?? 0; q.uSombras.value.set(...(L.sombras || [-.008, 0, .012])); q.uLuces.value.set(...(L.luces || [.014, .004, -.016])); }
    lejania.u.uSemilla.value = Math.round(t * 30); lejania.u.uFoco.value = foco; lejania.u.uBarre.value.set(barre, 0);
    prof.uCerca.value = C.near; prof.uLejos.value = C.far; prof.uRadio.value = radio;
    const tan = Math.tan(C.fov * Math.PI / 360); contacto.u.uTan.value.set(tan * C.aspect, tan); contacto.u.uAlto.value = .5 / tan; contacto.a(con[0]);
    for (const [i, x, y] of [[0, 2 * px.x, 0], [1, 0, 2 * px.y]]) { suaviza.u.uT.value = con[i].texture; suaviza.u.uPaso.value.set(x, y); suaviza.a(con[1 - i]); }
    claro.u.uT.value = cuadro.texture; claro.u.uCorta.value = 1.1; claro.u.uPaso.value.set(5 * px.x, 0); claro.a(cla[1]);
    claro.u.uT.value = cla[1].texture; claro.u.uCorta.value = 0; claro.u.uPaso.value.set(0, 5 * px.y); claro.a(cla[0]);
    junta.u.toneMappingExposure.value = R.toneMappingExposure; junta.u.uFuerza.value = contactoK; junta.a(junto);
    lejania.u.uNitido.value = S.userData.cieloNitido ? 1 : 0; /* un cielo estrellado no se desenfoca */ lejania.u.uDesde.value = desde; lejania.u.uTramo.value = tramo; lejania.u.uMax.value = borroso; lejania.a(null);
  } };
}
