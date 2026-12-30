// Materiales del campo: suelo (pasto, tierra, surcos, grava, camino, grietas, roca), agua que corre y piedra. El detalle fino se calcula en la gráfica.
import * as THREE from 'three';
import { dibujoRuido } from '../ciudad3d/realce.js';

/** Color de la tierra seca y de la mojada. */
export const TIERRAS = { parda: ['#806650', '#3a2a1f'], negra: ['#54443a', '#1f1713'], roja: ['#94573b', '#4a2519'], arenosa: ['#b8976a', '#6b4f33'], arcilla: ['#a1795a', '#573a29'] };
const COMUN = `varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D uRuido;
float az1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 az2(vec2 p) { return vec2(az1(p), az1(p + 41.7)); }
vec3 celda(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + az2(i + g) * .8 + .1 - f); if (d < a) { b = a; a = d; id = az1(i + g + 7.); } else b = min(b, d); } return vec3(a, b - a, id); }
vec3 relieve(vec3 n, float h) { vec3 p = -vViewPosition, sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); vec3 q = abs(d) * n - g; float l = dot(q, q); return l > 1e-20 && l < 1e10 ? q / sqrt(l) : n; }
vec3 desvia(vec3 n, vec3 g) { return normalize(n - (g - n * dot(g, n))); }
float gAlto = 0., gOculta = 1., gRugoso = .95;
`;
const VERTICE = (declara = '', cuerpo = '') => (q) => { q.vertexShader = `varying vec3 vMundo; varying vec3 vNorM; ${declara}\n${q.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 pM = vec4(transformed, 1.); vec3 nO = normal;
#ifdef USE_INSTANCING
 pM = instanceMatrix * pM; nO = mat3(instanceMatrix) * nO;
#endif
vMundo = (modelMatrix * pM).xyz; vNorM = mat3(modelMatrix) * nO; ${cuerpo}`); };
const FINAL = (f) => f.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRugoso, .04, 1.);').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gOculta; reflectedLight.indirectSpecular *= gOculta;');

/** Rectángulos [x0, x1, z0, z1] donde el terreno no se dibuja, porque ahí va una obra con su propio suelo. */
const NADA = [1e9, 1e9, 1e9, 1e9]; const conHuecos = (l) => ({ value: (l.length ? l : [NADA]).map((h) => new THREE.Vector4(...h)) });
const HUECOS = (n) => `for (int i = 0; i < ${Math.max(1, n)}; i++) if (vMundo.x > uHueco[i].x && vMundo.x < uHueco[i].y && vMundo.z > uHueco[i].z && vMundo.z < uHueco[i].w) discard;`;
const DECLARA = (n) => `uniform vec4 uHueco[${Math.max(1, n)}];`;

export function materialSuelo({ tierra = 'parda', verdor = 0.7, huecos = [] } = {}) {
  const T = TIERRAS[tierra]; if (!T) throw new Error(`[campo3d] Tierra «${tierra}» no existe: ${Object.keys(TIERRAS).join(', ')}`);
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, { uRuido: { value: dibujoRuido() }, uSeca: { value: new THREE.Color(T[0]) }, uMojada: { value: new THREE.Color(T[1]) }, uVerdor: { value: verdor }, uHueco: conHuecos(huecos) });
    VERTICE('attribute vec4 aSuelo, aSurco; attribute vec3 aExtra; varying vec4 vSuelo, vSurco; varying vec3 vExtra;', 'vSuelo = aSuelo; vSurco = aSurco; vExtra = aExtra;')(q);
    q.fragmentShader = FINAL(q.fragmentShader.replace('#include <common>', `#include <common>\n${COMUN}varying vec4 vSuelo, vSurco; varying vec3 vExtra; uniform vec3 uSeca, uMojada; ${DECLARA(huecos.length)} uniform float uVerdor; float gPend = 0., gFino = 0.; vec2 gGrad = vec2(0.);
float fino(vec2 p, float d) { return texture2D(uRuido, p * .41).r * .05 + (texture2D(uRuido, p * 1.9).r * .02 + texture2D(uRuido, p * 1.13 + .4).g * .022 + texture2D(uRuido, p * .47).b * .009 + texture2D(uRuido, p * 1.3 + .7).b * .0035) * d; }`)
      .replace('#include <color_fragment>', `${HUECOS(huecos.length)}
{
  vec2 p = vMundo.xz; float px = max(length(dFdx(p)), length(dFdy(p))), cerca = smoothstep(.06, .006, px), medioC = smoothstep(.5, .06, px);
  vec4 r0 = texture2D(uRuido, p * .0021), r1 = texture2D(uRuido, p * .013 + .2), r2 = mix(vec4(.5), texture2D(uRuido, p * .071 + .37), smoothstep(1.3, .2, px)), r3 = mix(vec4(.5), texture2D(uRuido, p * .41), smoothstep(.2, .035, px)), r4 = texture2D(uRuido, p * 1.9 + r3.rg * .05);
  float moja = clamp(vSurco.z, 0., 1.);
  // pasto
  float seco = clamp(1.15 - uVerdor + (r1.r - .5) * .9 + (r0.g - .5) * .7, 0., 1.);
  vec3 pasto = mix(mix(vec3(.052, .1, .02), vec3(.13, .205, .04), r2.r), mix(vec3(.24, .2, .075), vec3(.36, .29, .12), r2.g), seco * seco);
  pasto *= mix(.72, 1.25, r3.g) * mix(1., mix(.55, 1.4, r4.b), medioC) * mix(1., .55, cerca); float hP = r3.r * .05 + r4.g * .02, monte = smoothstep(.42, .82, r1.a * .55 + texture2D(uRuido, p * .037 + .6).g * .45 + (r2.r - .5) * .5) * smoothstep(3., 12., vMundo.y) * smoothstep(.02, .3, px); pasto = mix(pasto, vec3(.028, .055, .016) * mix(.6, 1.5, r2.g), monte * .62);
  // tierra: terrones, lomo claro y surco oscuro
  float fa = vSurco.x * 6.28318 / vExtra.z, cs = cos(fa), nit = smoothstep(.42, .12, fwidth(vSurco.x) / vExtra.z), hay = clamp(vSurco.y * 11., 0., 1.), terron = r3.r * .55 + r4.r * .45, k3 = vExtra.z > 1. ? .66 : .3;
  gPend = -vSurco.y * 6.28318 / vExtra.z * (sin(fa) - k3 * sin(3. * fa)) * nit;
  float agua = clamp(moja + (.35 - .35 * cs) * hay * nit * .5 + (r2.g - .5) * .35, 0., 1.);
  vec3 tierra = mix(uSeca, uMojada, smoothstep(.05, .95, agua)) * mix(.5, 1.45, smoothstep(.2, .85, terron)) * mix(.86, 1.12, r1.g) * mix(1., mix(.62, 1.4, texture2D(uRuido, p * .47).b) * mix(.75, 1.25, texture2D(uRuido, p * 1.3 + .7).b), cerca); tierra = mix(tierra, tierra * vec3(1.14, 1.04, .9), r2.a);
  float hT = terron * .05 + r4.b * .008, ocT = mix(1., mix(.5, 1., smoothstep(-1., .5, cs)), hay * nit) * mix(.7, 1., smoothstep(.2, .6, terron));
  if (vExtra.x > .01) { vec3 c = celda(p * 2.7 + (r3.rg - .5) * .35), d = celda(p * 8.5 + (r3.ba - .5) * .3); float g = max(1. - smoothstep(.02, .085, c.y), (1. - smoothstep(.01, .06, d.y)) * .45 * cerca) * vExtra.x * medioC; tierra = mix(mix(tierra, uSeca * mix(1.05, 1.4, c.z), vExtra.x * .75), uMojada * .35, g); hT = mix(hT, -.045 * (1. - smoothstep(.02, .1, c.y)) + .012 * smoothstep(0., .3, c.y), vExtra.x); ocT *= 1. - .5 * g; }
  if (vSurco.w > .01) { float hil = mix(.62, smoothstep(-.35, .3, cs + (r3.r - .5) * 1.4), nit); vec3 v = vSurco.w > 1.05 ? mix(vec3(.4, .27, .08), vec3(.56, .41, .15), r2.r) : mix(vec3(.045, .12, .02), vec3(.1, .22, .035), r2.r) * mix(.8, 1.3, vExtra.y); tierra = mix(tierra, v * mix(.6, 1.3, r4.g), clamp(vSurco.w, 0., 1.) * max(hil, step(1.05, vSurco.w) * .9)); }
  // grava de río: cantos grandes y pequeños
  vec3 grava = vec3(.3, .275, .235) * mix(.7, 1.2, r3.g); float hG = r3.r * .02, ocG = 1.;
  if (vSuelo.y > .01) { vec3 c = celda(p * 6.5 + (r3.rg - .5) * .5), d = celda(p * 17. + (r4.rg - .5) * .5); float rc = mix(.3, .52, fract(c.z * 9.1)), rd = mix(.36, .56, fract(d.z * 9.1)), a = sqrt(max(0., 1. - pow(c.x / rc, 2.))), b = sqrt(max(0., 1. - pow(d.x / rd, 2.))), gr = step(.5, c.z) * smoothstep(0., .25, a); vec3 t1 = mix(mix(vec3(.34, .33, .31), vec3(.5, .45, .37), fract(c.z * 7.3)), vec3(.2, .19, .185), step(.8, fract(c.z * 3.7))), t2 = mix(vec3(.24, .22, .19), vec3(.47, .42, .34), fract(d.z * 5.1)); grava = mix(grava, mix(mix(vec3(.2, .175, .14), t2, smoothstep(0., .35, b)), t1 * mix(.85, 1.15, r4.r), gr), smoothstep(.12, .02, px)); hG = mix(b * .012, .012 + a * .032, gr); ocG = mix(1., mix(.5, 1., max(smoothstep(0., .7, a) * gr, smoothstep(0., .8, b))), smoothstep(.12, .02, px)); grava *= mix(1., .48, moja); }
  // camino apisonado
  vec3 cam = mix(uSeca * 1.28, vec3(.4, .33, .25), .45) * mix(.78, 1.15, r2.r) * mix(.85, 1.12, r4.g); float hC = r4.r * .012 + r3.r * .012;
  vec3 col = pasto; float h = hP, oc = mix(.72, 1., r3.r);
  vec3 nM = normalize(vNorM); float suelto = 1. - max(max(vSuelo.x, vSuelo.y), max(vSuelo.z, vSuelo.w)), roca = smoothstep(.2, .34, 1. - nM.y + (r2.r - .5) * .22) * suelto * step(1.5, vMundo.y); vec3 cR = mix(vec3(.2, .18, .16), vec3(.4, .36, .31), texture2D(uRuido, vec2((p.x + p.y) * .006, vMundo.y * .021)).r) * mix(.75, 1.15, r1.g); col = mix(col, cR, roca); h = mix(h, r3.r * .15, roca);
  float b1 = smoothstep(.25, .75, vSuelo.z + (r3.r - .5) * .7); col = mix(col, cam, b1); h = mix(h, hC, b1); oc = mix(oc, 1., b1);
  float b2 = smoothstep(.3, .7, vSuelo.y + (r3.g - .5) * .6); col = mix(col, grava, b2); h = mix(h, hG, b2); oc = mix(oc, ocG, b2);
  float b3 = smoothstep(.3, .7, vSuelo.x + (r3.r - .5) * .6); col = mix(col, tierra, b3); h = mix(h, hT, b3); oc = mix(oc, ocT, b3); gPend *= b3;
  vec2 ju = abs(fract(vec2(p.y / 3., 0.)) - .5); vec3 cem = vec3(.47, .455, .425) * mix(.72, 1.1, r2.r) * mix(.88, 1.08, r4.g) * mix(1., .55, smoothstep(.494, .498, ju.x)) * mix(1., .5, moja); float b4 = smoothstep(.4, .6, vSuelo.w); col = mix(col, cem, b4); h = mix(h, r4.g * .004, b4); oc = mix(oc, 1., b4);
  diffuseColor.rgb = col; { float nivel = smoothstep(.05, .006, px), e = max(.004, px); float f0 = fino(p, nivel); gGrad = vec2(fino(p + vec2(e, 0.), nivel) - f0, fino(p + vec2(0., e), nivel) - f0) / e * smoothstep(.25, .02, px) * mix(.35, 1.15, b3) * (1. - .85 * max(b4, b2)) * (1. - .75 * vExtra.x); }
  gAlto = (b2 * hG + b3 * vExtra.x * hT) * smoothstep(.05, .004, px); gOculta = oc; gRugoso = mix(.97, mix(.42, .7, terron), max(moja * max(b2, max(b3, b4)), 0.) * .9);
}`)
      .replace('#include <normal_fragment_maps>', `{ vec3 nM = normalize(vNorM); nM = normalize(nM - vec3(gPend + gGrad.x, 0., gGrad.y) * nM.y); normal = normalize((viewMatrix * vec4(nM, 0.)).xyz); normal = relieve(normal, gAlto); }`));
  };
  m.customProgramCacheKey = () => `campo_suelo${huecos.length}`; return m;
}

/** Huella de rueda: la misma tierra, apretada, con la marca de los tacos en V. aHuella: metros recorridos, ancho −1..1, tacos, sitio a lo largo. */
export function materialHuella(o = {}) {
  const m = materialSuelo(o), antes = m.onBeforeCompile, u = { uTramo: { value: new THREE.Vector3(0, 1e6, 0) } }; Object.assign(m, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 });
  m.onBeforeCompile = (q) => {
    antes(q); Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('attribute vec4 aSuelo', 'attribute vec4 aHuella; varying vec4 vHuella; attribute vec4 aSuelo').replace('vSuelo = aSuelo;', 'vHuella = aHuella; vSuelo = aSuelo;');
    q.fragmentShader = q.fragmentShader.replace('uniform float uVerdor;', 'uniform float uVerdor; varying vec4 vHuella; uniform vec3 uTramo;').replace('gOculta = oc;', `gOculta = oc;
  if (!(vHuella.x < uTramo.x || (vHuella.w > uTramo.y && vHuella.x < uTramo.z))) discard;
  { float k = abs(vHuella.y), pasa = smoothstep(1.06, .94, k + (r4.r - .5) * .12), nitido = smoothstep(.35, .08, fwidth(vHuella.z)), fase = abs(fract(vHuella.z - k * .78 - (vHuella.y > 0. ? 0. : .5)) - .5), taco = smoothstep(.24, .15, fase + (r3.g - .5) * .16 + (r4.g - .5) * .08) * smoothstep(.03, .10, k) * pasa * mix(.3, 1., smoothstep(.28, .52, r2.g * .6 + r3.a * .4));
    float fresca = mix(.35, taco, nitido); diffuseColor.rgb = mix(diffuseColor.rgb, mix(uSeca, uMojada, .45 + .4 * moja) * mix(.78, 1.12, r4.g), pasa * .55) * mix(1., mix(1.06, .52, fresca), pasa);
    gAlto = mix(gAlto, gAlto * .3 - .022 * taco * nitido, pasa); gOculta *= mix(1., mix(1., .55, fresca), pasa); gGrad *= mix(1., .45, pasa); gPend = 0.; diffuseColor.a = smoothstep(1.42, 1.12, k + (r3.r - .5) * .3) * smoothstep(-.001, .06, vHuella.x); }`);
  };
  m.customProgramCacheKey = () => 'campo_huella'; m.userData.u = u; return m;
}

/** La sombra del terreno respeta la zanja: sin esto el corte quedaría a oscuras. */
export function sombraConHueco(huecos) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = (q) => { q.uniforms.uHueco = conHuecos(huecos); q.vertexShader = `varying vec3 vMundo;\n${q.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.)).xyz;'); q.fragmentShader = `varying vec3 vMundo; ${DECLARA(huecos.length)}\n${q.fragmentShader}`.replace('void main() {', `void main() { ${HUECOS(huecos.length)}`); };
  m.customProgramCacheKey = () => `campo_sombra${huecos.length}`; return m;
}

/** Pared del corte: capa fértil oscura, subsuelo y fondo con piedras. aProf: metros bajo la superficie. uRiego: hasta dónde bajó el agua. */
export function materialCorte({ tierra = 'parda', desde = 0 } = {}) { // desde > 0: solo se dibuja donde ya se excavó esa hondura
  const T = TIERRAS[tierra], u = { uRiego: { value: 0 } }, m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...(desde && { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }) });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, u, { uRuido: { value: dibujoRuido() }, uSeca: { value: new THREE.Color(T[0]) }, uMojada: { value: new THREE.Color(T[1]) } });
    VERTICE('attribute float aProf; varying float vProf;', 'vProf = aProf;')(q);
    q.fragmentShader = FINAL(q.fragmentShader.replace('#include <common>', `#include <common>\n${COMUN}varying float vProf; uniform vec3 uSeca, uMojada; uniform float uRiego; vec2 gGrad = vec2(0.); vec3 gLado = vec3(1., 0., 0.), gSube = vec3(0., 1., 0.);
float fino(vec2 p, float d) { return texture2D(uRuido, p * .41).r * .05 + (texture2D(uRuido, p * 1.9).r * .02 + texture2D(uRuido, p * .47).b * .01 + texture2D(uRuido, p * 1.3 + .7).b * .004) * d; }`)
      .replace('#include <color_fragment>', `{
  vec3 a = abs(vNorM); vec2 p = a.y > .7 ? vMundo.xz : a.x > a.z ? vMundo.zy : vMundo.xy; gLado = a.x > a.z && a.y <= .7 ? vec3(0., 0., 1.) : vec3(1., 0., 0.); gSube = a.y > .7 ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
  float px = max(length(dFdx(p)), length(dFdy(p))), cerca = smoothstep(.04, .004, px), d = max(vProf, 0.); vec4 r1 = texture2D(uRuido, p * .11 + .2), r2 = texture2D(uRuido, p * .37 + .1), r3 = texture2D(uRuido, p * 1.1), b1 = texture2D(uRuido, p * .47), b2 = texture2D(uRuido, p * 1.3 + .7);
  ${desde ? `if (d < max(.03, ${desde.toFixed(3)} + (r2.r - .5) * .16 + (r3.g - .5) * .05)) discard;` : ''}
  float k1 = smoothstep(.24, .36, d + (r1.r - .5) * .22 + (r3.g - .5) * .07), k2 = smoothstep(.62, .8, d + (r1.g - .5) * .3 + (r3.r - .5) * .06), terron = r2.g * .5 + r3.r * .5;
  vec3 c1 = mix(uMojada, uSeca, .3) * vec3(.92, .9, .88), c2 = uSeca * vec3(1.04, .93, .8), c3 = mix(uSeca * 1.15, vec3(.42, .34, .24), .45), c = mix(mix(c1, c2, k1), c3, k2);
  c *= mix(.72, 1.25, smoothstep(.2, .82, terron)) * mix(1., mix(.65, 1.35, b1.b) * mix(.78, 1.22, b2.b), cerca) * mix(.88, 1.1, r1.a);
  vec3 g = celda(p * 11. + (r3.rg - .5) * .5); float r = mix(.16, .42, fract(g.z * 9.1)), grano = sqrt(max(0., 1. - pow(g.x / r, 2.))) * step(mix(.9, .6, k2), g.z) * smoothstep(.03, .07, d); c = mix(c, mix(vec3(.36, .33, .29), vec3(.52, .46, .37), fract(g.z * 31.)) * mix(.8, 1.15, r3.r)${desde ? ' * mix(vec3(.5), uSeca * 1.6, .45)' : ''}, smoothstep(0., .3, grano) * .9); // piedritas
  float poro = smoothstep(.7, .8, texture2D(uRuido, p * .83 + .3).g) * (1. - k1) * .55; c *= 1. - poro;
  float seco = 1. - smoothstep(.0, .05, d + (r3.r - .5) * .04), baja = uRiego * 1.25, agua = smoothstep(.05, -.05, d - baja - (r1.r - .5) * .4 * min(baja * 3., 1.) - (r3.g - .5) * .08) * step(.001, uRiego); c = mix(c, uSeca * mix(.8, 1.15, terron), seco * .5 * (1. - agua)); c *= mix(vec3(1.), vec3(.47, .45, .46), agua) * mix(.8, 1., smoothstep(0., .03, d));
  diffuseColor.rgb = c; { float e = max(.003, px); float f0 = fino(p, cerca); gGrad = vec2(fino(p + vec2(e, 0.), cerca) - f0, fino(p + vec2(0., e), cerca) - f0) / e * smoothstep(.1, .01, px) * .55; }
  gAlto = grano * .008 * smoothstep(.02, .003, px); gOculta = mix(.62, 1., smoothstep(.25, .6, terron)) * mix(1., .62, smoothstep(.2, 1.2, d)) * (1. - poro * .5); gRugoso = mix(.96, .5, agua * .8); }`)
      .replace('#include <normal_fragment_maps>', 'normal = desvia(normal, (viewMatrix * vec4(gLado * gGrad.x + gSube * gGrad.y, 0.)).xyz); normal = relieve(normal, gAlto);'));
  };
  m.customProgramCacheKey = () => `campo_corte${desde}`; m.userData.u = u; return m;
}

/** Agua que corre a lo largo de uv.x. aHondo: metros hasta el fondo, para que la orilla sea clara y el centro oscuro. */
export function materialAgua({ color = '#2f4a3c', turbia = '#6d5b3c', turbidez = 0.35, corriente = 0.7, onda = 1, huecos = [], cae = false } = {}) { // cae: pide el atributo aCae (0–1), donde el agua baja por una pared
  const u = { uT: { value: 0 } }, m = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.08, metalness: 0 });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, u, { uRuido: { value: dibujoRuido() }, uFondo: { value: new THREE.Color(color) }, uTurbia: { value: new THREE.Color(turbia) }, uTurbidez: { value: turbidez }, uCorre: { value: corriente }, uOnda: { value: onda }, uHueco: conHuecos(huecos) });
    VERTICE('attribute float aHondo; attribute vec2 aFlujo, aRumbo; varying float vHondo; varying vec2 vFlujo, vRumbo;', 'vRumbo = aRumbo; vHondo = aHondo; vFlujo = aFlujo;')(q);
    q.fragmentShader = FINAL(q.fragmentShader.replace('#include <common>', `#include <common>\n${COMUN}varying float vHondo; varying vec2 vFlujo, vRumbo; vec2 gGrad = vec2(0.); uniform float uT, uTurbidez, uCorre, uOnda; uniform vec3 uFondo, uTurbia; ${DECLARA(huecos.length)}
float olas(vec2 p) { float t = uT * uCorre; vec2 d = (texture2D(uRuido, p * vec2(.05, .09) - vec2(t * .03, 0.)).rg - .5) * .5; return (texture2D(uRuido, (p + d) * vec2(.11, .24) - vec2(t * .11, .01 * t)).r * .055 + texture2D(uRuido, (p + d) * vec2(.33, .6) - vec2(t * .33, -.03 * t)).g * .02 + texture2D(uRuido, (p - d) * vec2(1.1, 1.7) - vec2(t * 1.05, .06 * t)).r * .005) * uOnda; }`)
      .replace('#include <color_fragment>', `${huecos.length ? HUECOS(huecos.length) : ''}{ float px = length(fwidth(vFlujo)), h = max(vHondo, 0.); float e0 = max(.012, px), o0 = olas(vFlujo); gGrad = vec2(olas(vFlujo + vec2(e0, 0.)) - o0, olas(vFlujo + vec2(0., e0)) - o0) / e0 * smoothstep(.6, .04, px) * smoothstep(0., .1, h);
  vec3 v = normalize(cameraPosition - vMundo); float f = pow(1. - max(v.y, 0.), 4.), tapa = 1. - exp(-h * mix(2.2, 9., uTurbidez));
  float t = uT * uCorre, e = texture2D(uRuido, vFlujo * vec2(.5, .9) - vec2(t * .5, 0.)).r * texture2D(uRuido, vFlujo * vec2(1.3, 2.) - vec2(t * 1.3, .3)).g; float espuma = smoothstep(.36, .52, e) * smoothstep(.14, .02, h) * smoothstep(.0, .02, h) * step(.7, uCorre);
  diffuseColor.rgb = mix(mix(uTurbia, uFondo, smoothstep(.1, .8, h) * (1. - uTurbidez * .6)), vec3(.75, .78, .76), espuma * .6); diffuseColor.a = clamp(max(tapa, max(f, espuma * .6)) , 0., 1.) * smoothstep(0., .025, h); gRugoso = mix(.07, .5, espuma); gOculta = 1.; }`)
      .replace('#include <normal_fragment_maps>', '{ vec2 r = normalize(vRumbo); vec3 g = vec3(r.x, 0., r.y) * gGrad.x + vec3(-r.y, 0., r.x) * gGrad.y; normal = normalize((viewMatrix * vec4(normalize(vec3(0., 1., 0.) - g), 0.)).xyz); }'));
  };
  { const antes = m.onBeforeCompile; m.onBeforeCompile = (q) => { antes(q); q.fragmentShader = q.fragmentShader.replace('reflectedLight.indirectSpecular *= gOculta;', 'reflectedLight.indirectSpecular *= 2.1;'); }; } // el acabado de cámara baja los reflejos; el agua los recupera
  if (cae) { const antes = m.onBeforeCompile; m.onBeforeCompile = (q) => { antes(q); q.vertexShader = q.vertexShader.replace('attribute float aHondo;', 'attribute float aHondo, aCae; varying float vCae;').replace('vRumbo = aRumbo;', 'vCae = aCae; vRumbo = aRumbo;'); q.fragmentShader = q.fragmentShader.replace('varying float vHondo;', 'varying float vHondo, vCae;').replace('gOculta = 1.; }', `gOculta = 1.;
  vec2 b = vec2((vMundo.x + vMundo.z) * 1.7, vMundo.y * .32 + uT * .55); float hilo = texture2D(uRuido, b).r * .6 + texture2D(uRuido, b * vec2(2.3, 1.7) + .3).g * .4, k = smoothstep(.05, .5, vCae); diffuseColor.rgb = mix(diffuseColor.rgb, mix(uTurbia * .8, vec3(.33, .28, .21), smoothstep(.42, .66, hilo)), k); diffuseColor.a = mix(diffuseColor.a, mix(.4, .85, smoothstep(.32, .6, hilo)), k); gRugoso = mix(gRugoso, .3, k); }`); }; }
  m.customProgramCacheKey = () => `campo_agua${huecos.length}${cae ? 'c' : ''}`; m.userData.u = u; return m;
}

/** Piedra (con musgo arriba si se pide) o terrón de tierra. */
export function materialPiedra({ musgo = 0, tierra = null, hoja = false, cemento = false, fina = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: tierra ? new THREE.Color(TIERRAS[tierra][0]).multiplyScalar(0.85) : '#ffffff', vertexColors: !tierra });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, { uRuido: { value: dibujoRuido() }, uMusgo: { value: musgo }, uClase: { value: fina ? -2 : cemento ? -1 : hoja ? 2 : tierra ? 1 : 0 } }); VERTICE()(q);
    q.fragmentShader = FINAL(q.fragmentShader.replace('#include <common>', `#include <common>\n${COMUN}uniform float uMusgo, uClase; vec3 gG = vec3(0.);`).replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 n = normalize(vNorM), w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z; vec3 p = vMundo; float px = length(fwidth(p));
  #define TRI(k) (texture2D(uRuido, p.zy * k) * w.x + texture2D(uRuido, p.xz * k) * w.y + texture2D(uRuido, p.xy * k) * w.z)
  vec4 a = TRI(.6), b = TRI(2.7); float veta = smoothstep(.045, .0, abs(a.a - .5)) * smoothstep(.45, .6, a.g) * step(uClase, .5); diffuseColor.rgb *= uClase < -.5 ? mix(.85, 1.12, a.r) * mix(.93, 1.07, b.g) * (uClase < -1.5 ? 1. : mix(.55, 1., smoothstep(-.25, .15, p.y))) : mix(.6, 1.35, a.r) * mix(.7, 1.3, b.g); if (uClase > .5 && uClase < 1.5) diffuseColor.rgb *= mix(.6, 1.35, TRI(.9).b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .6, .52), smoothstep(.66, .78, b.r + (a.g - .5) * .5) * .4 * uMusgo); if (uClase < -.5) veta = 0.; diffuseColor.rgb *= 1. - .3 * veta;
  float mu = smoothstep(.55, .85, n.y + (a.g - .5) * 1.1) * uMusgo; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .1, .025) * mix(.6, 1.6, b.r), mu * .75);
  { float e = max(.006, px), K = uClase < -.5 ? .006 : uClase > .5 ? .05 : .028; vec4 q0 = b; vec3 p0 = p; vec3 g; p = p0 + vec3(e, 0., 0.); g.x = TRI(2.7).r; p = p0 + vec3(0., e, 0.); g.y = TRI(2.7).r; p = p0 + vec3(0., 0., e); g.z = TRI(2.7).r; p = p0; gG = (g - b.r) / e * K * smoothstep(.12, .01, px); } gOculta = mix(.45, 1., smoothstep(-.7, .5, n.y)); gRugoso = .92;
  if (uClase > 1.5 && n.y < 2.) { vec4 c = TRI(.95), d = TRI(.31); float f = dot(n, normalize(cameraPosition - vMundo)); if (diffuseColor.g > diffuseColor.r * .95 && c.b * .5 + d.r * .5 > f * 1.5 + .28) discard; diffuseColor.rgb *= mix(.6, 1.45, smoothstep(.3, .7, c.r)) * mix(.55, 1.1, smoothstep(-.6, .6, n.y)); gOculta *= mix(.5, 1., c.r); gG = vec3(c.r, c.b, c.g) * 1.1 - .55; } }`)
      .replace('#include <normal_fragment_maps>', 'normal = desvia(normal, (viewMatrix * vec4(gG, 0.)).xyz);'));
  };
  m.customProgramCacheKey = () => 'campo_piedra'; return m;
}
