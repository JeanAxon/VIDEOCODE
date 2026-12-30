// Fuego de aceite en un sartén, calculado por volumen: lenguas que nacen pegadas al aceite, suben, se sueltan y se deshacen en humo.
// Se maneja con `poner({ en, t, intensidad, salto, tapa, humo, … })`. No usa partículas. Las cuentas van en metros desde la superficie del aceite.
import * as THREE from 'three';

const N = 28, DENTRO = 18; // lenguas en total · las que nacen del aceite; el resto sale por la rendija de la tapa
const VERTICE = `varying vec3 vMundo; void main(){ vec4 m = modelMatrix * vec4(position,1.); vMundo = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }`;
const FRAGMENTO = `
varying vec3 vMundo;
uniform vec3 uBase; uniform float uHebra, uRend; uniform float uT, uAlto, uRadio, uExt, uBorde, uRBorde, uLado, uTecho, uCapa, uAzul, uBrillo, uHumo, uHumoAncho, uHumoDesde, uHumoTono, uCalor;
uniform vec2 uHumoEn; uniform vec4 uTapa; uniform mat4 uVP; uniform vec4 uL[${N}]; uniform vec4 uM[${N}];
float azar(vec3 p){ p = fract(p * .3183099 + vec3(.1,.27,.43)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(azar(i),azar(i+vec3(1,0,0)),f.x),mix(azar(i+vec3(0,1,0)),azar(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(azar(i+vec3(0,0,1)),azar(i+vec3(1,0,1)),f.x),mix(azar(i+vec3(0,1,1)),azar(i+vec3(1,1,1)),f.x),f.y),f.z); }
float capas(vec3 p){ return ruido(p)*.56 + ruido(p*2.07+3.1)*.29 + ruido(p*4.3+7.7)*.15; }
bool bajoTapa(vec3 p){ return uTapa.w > 0. && p.y > uTapa.y - .004 && length(p.xz - uTapa.xz) < uTapa.w; }
/* x: cuánto hay de llama · y: temperatura 0..1 · z: azul de la base */
vec3 llama(vec3 p){
  if (p.y < 0. || uExt < .01 || p.y > uAlto*1.7 + .05) return vec3(0.);
  bool tapado = bajoTapa(p); if (tapado) { float k = dot(p.xz - uTapa.xz, p.xz - uTapa.xz) / (uTapa.w*uTapa.w); if (uRend < .5 || p.y > uTapa.y + .16 || k < .30 || p.y < uTapa.y - .002 + .034*(1. - k)) return vec3(0.); } // las de la rendija sí se inclinan por encima del canto
  float sube = smoothstep(.0, .16, p.y); vec3 q = p;
  q.x += (ruido(vec3(p.x*8., p.y*7. - uT*2.7, p.z*8. + uT*.6)) - .5) * .075 * sube + (ruido(vec3(p.x*24., p.y*15. - uT*5.4, p.z*24.)) - .5) * .038 * sube;
  q.z += (ruido(vec3(p.x*8. + 31., p.y*7. - uT*2.9, p.z*8.)) - .5) * .075 * sube + (ruido(vec3(p.x*24. + 17., p.y*15. - uT*5.1, p.z*24.)) - .5) * .038 * sube;
  float m = 0., alto = 0., fuera = 0., pies = 1.;
  for (int i = 0; i < ${N}; i++) {
    vec4 L = uL[i], M = uM[i]; if (M.x < .001 || (tapado && M.w < .5)) continue; float s = (p.y - L.z) / max(L.w - L.z, .001); if (s < -.03 || s > 1.) continue;
    float A = M.w > .5 ? .002 + .15 * max(0., p.y - L.z) : .004 + .062 * p.y, sale = clamp((p.y - L.z) * 90., 0., 1.); vec2 eje = L.xy * (1. - .28*smoothstep(0., .3, p.y)) * (M.w > .5 ? 1. + .05*sale - .30*max(0., p.y - L.z - .022) : 1.) + A * vec2(sin(p.y*19. - uT*8.2 + M.y), sin(p.y*16. - uT*7.1 + M.y*1.7 + 2.));
    float pie = mix(smoothstep(-.03, .05, s), smoothstep(-.03, .42, s), M.z), w = M.x * pow(1. - max(s,0.), .82) * pie * (1. + .35*exp(-s*7.)*(1.-M.z));
    vec2 rel = q.xz - eje; float base = 1.; if (M.w > .5) { vec2 rd = normalize(L.xy - uTapa.xz); rel = vec2(dot(rel, rd) * 1.15, dot(rel, vec2(-rd.y, rd.x)) * mix(.55, 1., smoothstep(0., .45, s))); w = M.x * pow(1. - max(s,0.), .90) * (.60 + .52*exp(-max(s,0.)*4.)); base = smoothstep(-.03, .16, s) * smoothstep(.0015, .0085, w); } // a lo largo del canto son anchas; hacia la punta, finas
    float e = 1. - length(rel) / max(w, .0015); if (e > m) { m = e; alto = max(s,0.); fuera = step(.5, M.w); pies = base; }
  }
  float r = length(q.xz), faldon = .008 + .050 * pow(ruido(vec3(q.x*34., uT*3.2, q.z*34.)), 1.6) * uCapa; // sábana baja, pegada al aceite
  float R = uRadio * uExt, sab = (1. - p.y / faldon) * smoothstep(R, R*.74, r + .016*ruido(vec3(q.x*48., uT*2., q.z*48.))) * uCapa; if (!tapado && sab > m && r < R) { m = sab; alto = .1; }
  if (m <= 0.) return vec3(0.);
  float n = capas(vec3(q.x*38., q.y*13. - uT*6.2, q.z*38.)), come = mix(.16 + .60 * alto, .10 + .74 * alto, fuera);
  float e = m - come * (1.15 - n) * .9, d = smoothstep(.0, mix(.17, .50, fuera), e);
  float t = clamp(e * 1.15 + .10 + .42 * (1. - smoothstep(.0, .42, alto)) * smoothstep(.12, .55, e) - .42 * alto - .34 * p.y / max(uAlto, .05) + (n - .5) * 1.05 + fuera * .26 * (1. - alto), 0., 1.);
  float az = smoothstep(.020, .002, p.y) * (1. - smoothstep(.10, .55, e)) * .80 + uAzul;
  return vec3(d * (1. - .22 * alto) * (1. + .9 * fuera) * mix(1., pies, fuera), t, clamp(az, 0., 1.));
}
float humo(vec3 p){
  if (uHumo < .005 || (bajoTapa(p) && (uHumoTono < .3 || p.y < uTapa.y + .035))) return 0.; /* el humo gris del final sí pasa por encima de la tapa */ float y = p.y - uHumoDesde; if (y < 0.) return 0.;
  vec2 c = uHumoEn + vec2(sin(p.y*9. - uT*1.7), sin(p.y*7.3 - uT*1.3 + 2.1)) * (.012 + .055 * y); float R = uHumoAncho * (.55 + 1.2*smoothstep(0., .12, y)) + y * (.10 + uHumoAncho * 1.3);
  float hs = capas(vec3(p.x*11., p.y*6.2 - uT*1.9, p.z*11.) + 21.), hebra = 1. - abs(2.*capas(vec3(p.x*15., p.y*5.5 - uT*2.1, p.z*15.) + 5.) - 1.);
  float cae = 1. - length(p.xz - c) / R; return smoothstep(.0, .55, cae + (hs - .5) * 1.25) * mix(uHebra, 1., smoothstep(.55, .95, hebra)) * smoothstep(0., .06, y) * (1. - smoothstep(uTecho*.74, uTecho*.99, p.y)) * uHumo;
}
vec3 color(vec3 m){ vec3 rojo = vec3(.80,.060,.004), nar = vec3(1.22,.235,.012), amb = vec3(1.75,.66,.075); float t = m.y;
  vec3 c = t < .42 ? mix(rojo, nar, t/.42) : mix(nar, amb, smoothstep(.42, 1., t)); c = mix(c, vec3(2.9,1.85,.50), smoothstep(.62, .95, t)); return mix(c, vec3(.035,.13,.62), m.z * .80); }
void main(){
  vec3 o = cameraPosition - uBase, v = normalize(vMundo - cameraPosition);
  vec3 i1 = (vec3(-uLado,0.,-uLado) - o)/v, i2 = (vec3(uLado,uTecho,uLado) - o)/v, a = min(i1,i2), b = max(i1,i2);
  float hondo = -1., t0 = max(0., max(a.x,max(a.y,a.z))), t1 = min(b.x,min(b.y,b.z)); if (t1 <= t0) discard;
  const int P = 132; float dt = (t1-t0)/float(P), t = t0 + dt*azar(vec3(gl_FragCoord.xy, 3.7)), tr = 1., pesos = 0., tm = 0.; vec3 luz = vec3(0.);
  for (int i = 0; i < P; i++, t += dt) {
    vec3 p = o + v*t;
    if (uRend > .5 && o.y > uTapa.y) { vec2 c = (p.xz - uTapa.xz) / uTapa.w; float k = dot(c, c); if (k < 1. && p.y < uTapa.y - .002 + .034*(1. - k)) break; } // la tapa es opaca: lo de detrás no se suma
    if (p.y < uBorde) { if (o.y <= uBorde) continue; float s = (uBorde - p.y)/(o.y - p.y); if (length(mix(p.xz, o.xz, s)) > uRBorde) continue; } // lo tapa la pared del sartén
    vec3 m = llama(p); float h = humo(p) * max(0., 1. - m.x); if (m.x + h < .003) continue;
    float f = 1. - exp(-m.x * mix(190., 30., m.z) * dt), g = 1. - exp(-h * 17. * dt);
    vec3 gris = mix(vec3(.022,.018,.016), vec3(.30,.29,.28), uHumoTono) * (.75 + .5*ruido(p*14. - vec3(0., uT*2., 0.))) + vec3(.42,.11,.015) * uCalor * exp(-max(0., p.y - uAlto*.55) * 13.);
    luz += tr * f * color(m) * uBrillo; tr *= 1. - f; luz += tr * g * gris; tr *= 1. - g;
    if (hondo < 0. && tr < (uRend > .5 ? .985 : .80)) hondo = t; float q = f + g; pesos += q * tr + .0001; tm += (q * tr + .0001) * t; if (tr < .02) break;
  }
  if (1. - tr < .003) discard;
  float td = hondo > 0. ? hondo : tm/pesos; if (uRend > .5) td -= .032; /* las de delante no se clavan en la tapa */ else if (o.y > uBorde) td -= .060 * (1. - smoothstep(.03, .10, o.y + v.y*td)); // las papas no asoman por delante de la llama
  vec4 clip = uVP * vec4(cameraPosition + v*td, 1.); gl_FragDepth = clamp(clip.z/clip.w*.5+.5, 0., 1.);
  gl_FragColor = vec4(luz, 1.-tr);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const mez = (a, b, k) => a + (b - a) * k, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), paso = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** brazo: dirección (x, z) desde la que se sujeta la tapa; por ahí no asoman lenguas · radio: del aceite · borde: lo que sobresale la pared del sartén · alto: de la llama con intensidad 1 (m) · altoSalto: con salto 1. */
export function crearFuegoAceite({ radio = 0.115, alto = 0.33, altoSalto = 0.56, borde = 0.036, radioBorde = radio * 1.17, techo = 0.62, lenguas = 17, brazo = [0.88, 0.47] } = {}) {
  const grupo = new THREE.Group(), lado = Math.max(techo * 0.5, radio * 2), v4 = () => Array.from({ length: N }, () => new THREE.Vector4()), u = {
    uBase: { value: new THREE.Vector3() }, uT: { value: 0 }, uAlto: { value: alto }, uRadio: { value: radio }, uExt: { value: 1 }, uBorde: { value: borde }, uRBorde: { value: radioBorde }, uLado: { value: lado }, uTecho: { value: techo }, uCapa: { value: 1 }, uAzul: { value: 0 }, uBrillo: { value: 1 },
    uHumo: { value: 0 }, uHumoAncho: { value: 0.09 }, uHumoDesde: { value: 0 }, uHumoTono: { value: 0 }, uHebra: { value: 0.35 }, uRend: { value: 0 }, uHumoEn: { value: new THREE.Vector2() }, uCalor: { value: 1 }, uTapa: { value: new THREE.Vector4() }, uVP: { value: new THREE.Matrix4() }, uL: { value: v4() }, uM: { value: v4() } };
  const material = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const caja = new THREE.Mesh(new THREE.BoxGeometry(lado * 2, techo, lado * 2).translate(0, techo / 2, 0), material);
  caja.renderOrder = 8; caja.frustumCulled = false; caja.userData.sinContorno = true; caja.castShadow = false;
  caja.onBeforeRender = (r, s, c) => { u.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); };
  // resplandor entre el borde del sartén y la tapa
  const uR = { uT: { value: 0 }, uK: { value: 0 }, uAzul: { value: 0 } }, banda = new THREE.Mesh(new THREE.CylinderGeometry(radioBorde * 0.985, radioBorde * 0.985, 0.016, 96, 1, true), new THREE.ShaderMaterial({ uniforms: uR, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; uniform float uT, uK, uAzul; void main(){ float a = atan(vP.z, vP.x), y = vP.y/.016 + .5, f = .55 + .20*sin(a*9. + uT*7. + 3.*y) + .15*sin(a*23. - uT*11. - 4.*y) + .12*sin(a*41. + uT*17.) - .35*y; vec3 c = mix(mix(vec3(.95,.11,.006), vec3(1.45,.50,.05), clamp(f*1.3,0.,1.)), vec3(.06,.18,.85), uAzul); gl_FragColor = vec4(c * (.55 + .7*f), clamp(uK * (.45 + .75*f), 0., 1.));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  banda.renderOrder = 6; banda.userData.sinContorno = true;
  const luz = new THREE.PointLight('#ffa565', 0, 3.6, 1.5); luz.castShadow = false; grupo.add(caja, banda, luz);

  /**
   * en: centro de la superficie del aceite, en el mundo · intensidad: 0 apagado, 0.3 recién prendido, 1 normal · salto: 0..1, el brinco de la gota.
   * tapa: null o { x, z, y, radio } relativos a `en` (la da `tapa.sobre`): solo arde lo que queda descubierto · rendija: 0..1, resplandor bajo la tapa · asoman: 0..1, lenguas que salen por ella y se estrechan al bajar (si no se dice, igual que rendija) · azul: 0..1, llama que se rinde.
   * humo: 0..1 o { cantidad, ancho (m), desde (m), tono: 0 negro..1 gris, hebra: 0 hilos sueltos..1 columna lisa, en: [x, z] } · brillo: de su luz sobre las personas.
   */
  function poner({ en, t = 0, intensidad, fuerza, salto = 0, tapa = null, rendija = 0, asoman = tapa ? rendija : 0, azul = 0, humo = null, brillo = 1 }) {
    const I = lim(intensidad ?? (fuerza ?? 1) / 1.15), h0 = alto * (0.30 + 0.70 * I) * paso(0, 0.12, I), H = h0 + (altoSalto - h0) * salto * (I > 0 ? 1 : 0), ext = I <= 0 ? 0 : 0.30 + 0.70 * paso(0, 0.55, I);
    grupo.position.set(...en); u.uBase.value.set(...en); u.uT.value = t; u.uAlto.value = Math.max(H, 0.01); u.uExt.value = ext; u.uAzul.value = azul; u.uCapa.value = lim(0.35 + 0.65 * I) * (1 - 0.3 * azul);
    const T = tapa ? [tapa.x, tapa.z, tapa.radio] : null; if (T) u.uTapa.value.set(T[0], tapa.y ?? borde, T[1], T[2]); else u.uTapa.value.set(0, 0, 0, 0);
    let vivas = 0, mx = 0, mz = 0; const cuantas = Math.round(lenguas * (0.45 + 0.55 * ext));
    for (let i = 0; i < DENTRO; i += 1) {
      const L = u.uL.value[i], M = u.uM.value[i]; M.set(0, 0, 0, 0); if (i >= cuantas || ext <= 0) continue;
      const P = (0.46 + 0.34 * azar(i + 0.3)) * (1 + 0.25 * salto), c = t / P + azar(i * 3.7), k = Math.floor(c), w = c - k, s = i * 13.7 + k * 5.31;
      const a = i * 2.39996 + (azar(s) - 0.5) * 0.9, r = radio * ext * Math.sqrt((i + 0.35) / cuantas) * 0.86; let x = Math.cos(a) * r, z = Math.sin(a) * r, q = 1, gordo = 1;
      if (T) { const dx = x - T[0], dz = z - T[1], d = Math.hypot(dx, dz) || 1e-4, libre = d - T[2]; if (libre < 0.012) { const e = T[2] + 0.005; x = T[0] + (dx / d) * e; z = T[1] + (dz / d) * e; const cabe = radioBorde - Math.hypot(x, z); q = paso(-0.004, 0.05, cabe) * 0.62 + 0.36 * paso(-0.008, 0.000, cabe); gordo = 0.36 + 0.5 * paso(0, 0.05, cabe); if (cabe < -0.008) q = 0; } }
      if (q <= 0.01) continue; vivas += q; mx += x * q; mz += z * q;
      const alta = H * (0.52 + 0.56 * azar(s + 1)) * (1 - 0.42 * (r / radio) ** 2) * q, sube = w < 0.55 ? (w / 0.55) ** 0.65 : 1 + 0.42 * (w - 0.55) / 0.45, suelta = paso(0.58, 0.70, w);
      L.set(x, z, w < 0.58 ? 0 : alta * 1.05 * ((w - 0.58) / 0.42) ** 1.25, alta * sube); M.set((0.027 + 0.021 * azar(s + 2)) * (radio / 0.115) * gordo * paso(0, 0.16, w) * (1 - paso(0.76, 1, w)) * (0.62 + 0.38 * ext) * (1 + 0.22 * salto), azar(s + 3) * 6.28, suelta, 0);
    }
    const parte = T ? lim(vivas / cuantas) : 1; if (T) u.uCapa.value *= 0.25 + 0.75 * parte;
    const o = typeof humo === 'number' || humo === null ? { cantidad: humo ?? 0.55 * I } : humo; u.uHumo.value = o.cantidad ?? 0; u.uHumoAncho.value = o.ancho ?? 0.085; u.uHumoDesde.value = o.desde ?? H * 0.62; u.uHumoTono.value = o.tono ?? 0; u.uHebra.value = o.hebra ?? 0.35; u.uHumoEn.value.set(...(o.en || (T && vivas ? [mx / vivas, mz / vivas] : [0, 0]))); u.uCalor.value = I * parte;
    caja.visible = I > 0.005 || u.uHumo.value > 0.005; banda.visible = rendija > 0.01; banda.position.y = borde - 0.003; uR.uT.value = t; uR.uK.value = rendija; uR.uAzul.value = azul;
    // Lenguas de la rendija: el mismo fuego, pocas; nacen bajo el canto, lo rodean y suben. Con `asoman` bajando son menos altas y más finas, hasta un hilo.
    const hay = T && asoman > 0.015, yT = hay ? (tapa.y ?? borde) : 0, ox = 0.022 - (T ? T[0] : 0), oz = -(T ? T[1] : 0), oh = Math.hypot(ox, oz) || 1; u.uRend.value = hay ? 1 : 0;
    for (let j = 0; j < N - DENTRO; j += 1) {
      const L = u.uL.value[DENTRO + j], M = u.uM.value[DENTRO + j]; M.set(0, 0, 0, 0); if (!hay) continue;
      const P = 0.62 + 0.40 * azar(j + 40.3), c = t / P + azar(j * 5.3 + 2), k = Math.floor(c), w = c - k, s = j * 17.3 + k * 7.13 + 90, a = (j / (N - DENTRO)) * Math.PI * 2 + (azar(s) - 0.5) * 0.75, dx = Math.cos(a), dz = Math.sin(a);
      if (dx * brazo[0] + dz * brazo[1] > 0.55) continue; // por ahí pasa el brazo de Carmen: ninguna llama bajo la manopla
      const lado = 0.68 + 0.32 * paso(-0.4, 0.8, (dx * ox + dz * oz) / oh), vive = paso(0, 0.24, w) * (1 - paso(0.68, 1, w)), h = (0.072 + 0.050 * azar(s + 1)) * lado * asoman * (0.35 + 0.65 * vive), R = T[2] - 0.004;
      L.set(T[0] + dx * R, T[1] + dz * R, yT - 0.005, yT - 0.005 + h); M.set((0.030 + 0.011 * azar(s + 2)) * (0.25 + 0.75 * asoman) * (0.25 + 0.75 * vive) * (0.6 + 0.4 * lado), azar(s + 3) * 6.28, 0.25, 1);
    }
    if (hay) { u.uExt.value = Math.max(ext, 0.05); u.uAlto.value = Math.max(H, 0.16); caja.visible = true; }
    const junto = hay && vivas === 0 && u.uHumo.value < 0.005; u.uLado.value = junto ? radio * 1.75 : lado; u.uTecho.value = junto ? 0.20 : techo; // caja justa: el mismo cálculo da más detalle
    const tiembla = 0.86 + 0.08 * Math.sin(t * 23) + 0.06 * Math.sin(t * 37 + 1.3), fuerte = Math.max(I * parte * (0.8 + 0.6 * salto), 0.16 * rendija * (1 - azul), 0.30 * asoman * (1 - azul));
    luz.position.set(T && vivas ? mx / vivas : 0, borde + mez(-0.02, Math.max(0.05, H * 0.5), T ? paso(0.02, 0.35, parte) : 1), T && vivas ? mz / vivas : 0); luz.intensity = 0.62 * brillo * fuerte * tiembla;
    return { intensidad: I, parte, alto: H };
  }
  return { grupo, luz, poner };
}
