// Lo que habría pasado (beat 08): nube de vapor con aceite ardiendo que se queda quieta en el aire, y el velo azul que separa la imaginación de lo real.
import * as THREE from 'three';

const VERTICE = 'varying vec3 vMundo; void main(){ vec4 m = modelMatrix * vec4(position,1.); vMundo = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }';
const FRAGMENTO = `
varying vec3 vMundo; uniform vec3 uBase, uLuz; uniform vec2 uHacia; uniform float uT, uK, uAbre, uAlto, uLado, uDensa; uniform mat4 uVP;
float azar(vec3 p){ p = fract(p * .3183099 + vec3(.1,.27,.43)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(azar(i),azar(i+vec3(1,0,0)),f.x),mix(azar(i+vec3(0,1,0)),azar(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(azar(i+vec3(0,0,1)),azar(i+vec3(1,0,1)),f.x),mix(azar(i+vec3(0,1,1)),azar(i+vec3(1,1,1)),f.x),f.y),f.z); }
float bola(float n){ return 1. - abs(2.*n - 1.); }
/* cuerpo de la nube: tallo que sale del sartén, se dobla hacia quien mira y se abre en coliflor */
float forma(vec3 p, out float s){
  float H = uAlto * uK; s = p.y / max(H, .01); vec2 eje = uHacia * pow(clamp(s,0.,1.2), 1.5) * uK;
  float R = mix(.105, .085, smoothstep(0.,.3,s)) + (.045 + .120*uAbre) * smoothstep(.22,.72,s); R *= sqrt(max(0., 1. - pow(clamp((s - .55)/.50, 0., 1.), 2.6)));
  return length(p.xz - eje) - R * (.35 + .65*smoothstep(0.,.25,uK)); }
float vapor(vec3 p, bool fino, out float s){
  float d = forma(p, s); d += .5*max(0., s - .90); if (d > .13 || p.y < -.005 || (p.y < .046 && length(p.xz) > .122)) return 0.; // no atraviesa la pared del sartén
  vec3 q = p - vec3(uHacia.x, 1.1, uHacia.y) * uT * .42;
  float n = bola(ruido(q*8.5))*.52 + bola(ruido(q*17. + 3.1))*.27; if (fino) n += bola(ruido(q*37. + 7.7))*.14 + ruido(q*80.)*.07; else n += .10;
  return smoothstep(0., .026, -d + (n - .56) * .21); }
/* lenguas de aceite ardiendo: vetas largas que suben por el tallo y se rompen dentro de la nube */
float fuego(vec3 p, float s){ vec3 q = p; q.xz -= uHacia * pow(clamp(s,0.,1.2), 1.5) * uK; float g = atan(q.z, q.x), r = length(q.xz);
  vec3 w = vec3(cos(g)*2.1, p.y*5.2 - uT*2.6, sin(g)*2.1) + (ruido(p*13. - uT) - .5) * 1.3; float v = bola(ruido(w*1.55 + r*4.)), v2 = bola(ruido(w*3.4 + 11.));
  return smoothstep(.58, .93, v*.66 + v2*.34 + .20*(1. - s) - .05) * smoothstep(1.02, .45, s); }
void main(){
  vec3 o = cameraPosition - uBase, v = normalize(vMundo - cameraPosition), i1 = (vec3(-uLado,0.,-uLado) - o)/v, i2 = (vec3(uLado,uAlto*1.25,uLado) - o)/v, a = min(i1,i2), b = max(i1,i2);
  float t0 = max(0., max(a.x,max(a.y,a.z))), t1 = min(b.x,min(b.y,b.z)); if (t1 <= t0 || uK < .01) discard;
  const int P = 120; float dt = (t1-t0)/float(P), t = t0 + dt*azar(vec3(gl_FragCoord.xy, 3.7)), tr = 1., hondo = -1.; vec3 luz = vec3(0.); float nada;
  for (int i = 0; i < P; i++, t += dt) { vec3 p = o + v*t; float s, d = vapor(p, true, s); if (d < .004) continue;
    float sombra = vapor(p + uLuz*.030, false, nada)*.34 + vapor(p + uLuz*.070, false, nada)*.36 + vapor(p + uLuz*.13, false, nada)*.30, f = fuego(p, s), cerca = 0.; { float s2 = s - .06; cerca = fuego(p - vec3(uHacia.x,1.,uHacia.y)*.03, s2); }
    vec3 c = mix(vec3(.60,.70,.86), vec3(.045,.085,.18), smoothstep(.05,.95,sombra)) + vec3(.85,.20,.018) * (.34*cerca + .45*(1. - smoothstep(0.,.42,s))) * (1. - .5*sombra);
    c = mix(c, mix(vec3(.95,.11,.006), vec3(1.9,.62,.06), smoothstep(.40,1.,f)), smoothstep(.02,.45,f));
    float g = 1. - exp(-d * uDensa * (1. - .25*f) * dt); luz += tr * g * c; tr *= 1. - g; if (hondo < 0. && tr < .7) hondo = t; if (tr < .015) break; }
  if (1. - tr < .004) discard; if (hondo < 0.) hondo = t1; vec4 clip = uVP * vec4(cameraPosition + v*hondo, 1.); gl_FragDepth = clamp(clip.z/clip.w*.5+.5, 0., 1.); gl_FragColor = vec4(luz, 1. - tr);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Nube: `poner({ en, hacia: [x, z], k, abre, t })`. k: 0 nada … 1 entera · hacia: metros que se dobla en el suelo · t: segundo de sus remolinos (si no avanza, se congela). */
export function crearNube({ alto = 0.86 } = {}) {
  const grupo = new THREE.Group(), lado = 0.62, u = { uBase: { value: new THREE.Vector3() }, uLuz: { value: new THREE.Vector3(0.35, 0.80, 0.48).normalize() }, uHacia: { value: new THREE.Vector2() }, uT: { value: 0 }, uK: { value: 0 }, uAbre: { value: 1 }, uAlto: { value: alto }, uLado: { value: lado }, uDensa: { value: 58 }, uVP: { value: new THREE.Matrix4() } };
  const caja = new THREE.Mesh(new THREE.BoxGeometry(lado * 2, alto * 1.25, lado * 2).translate(0, alto * 0.625, 0), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  caja.renderOrder = 9; caja.frustumCulled = false; caja.userData.sinContorno = true; caja.onBeforeRender = (r, s, c) => { u.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); };
  // salpicaduras encendidas: llamitas alargadas en su trayectoria, con cola
  const N = 34, pos = [], dir = [], dato = [], idx = []; for (let i = 0; i < N; i += 1) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(x, y, 0); const a = azar(i + 0.7) * 6.283, abre = 0.15 + 0.75 * azar(i * 3.1); dir.push(Math.cos(a) * abre, 1.5 + 1.2 * azar(i * 5.3), Math.sin(a) * abre); dato.push(azar(i * 7.7), 0.5 + 0.8 * azar(i * 9.1), i); }
  for (let i = 0; i < N; i += 1) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDir', new THREE.Float32BufferAttribute(dir, 3)); g.setAttribute('aDato', new THREE.Float32BufferAttribute(dato, 3)); g.setIndex(idx);
  const uS = { uS: { value: 0 }, uHacia: u.uHacia, uT: u.uT, uV: { value: 0 } }, gotas = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 aDir, aDato; uniform float uS; uniform vec2 uHacia; varying vec2 vU; varying float vN; vec3 donde(float s){ return vec3(aDir.x*s, aDir.y*s - 2.3*s*s, aDir.z*s) + vec3(uHacia.x, 0., uHacia.y) * s * 1.5; }
      void main(){ float s = max(0., uS - .10*aDato.x) * (.55 + .5*aDato.y), l = (.014 + .016*aDato.y); vec3 A = donde(s), B = donde(max(0., s - l)); vec4 a = modelViewMatrix * vec4(A,1.), b = modelViewMatrix * vec4(B,1.); vec2 e = a.xy - b.xy; float q = length(e); e = q > 1e-5 ? e/q : vec2(0.,1.); vec4 m = mix(a, b, position.y); m.xy += vec2(-e.y, e.x) * position.x * .0042 * aDato.y + e * (position.y < .5 ? .004 : 0.); vU = position.xy; vN = aDato.z; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying vec2 vU; varying float vN; uniform float uV, uT; void main(){ float y = vU.y, x = vU.x + .10*sin(y*5. + vN*2.1)*y, w = pow(1. - y, .75) * smoothstep(-.02,.16,y), e = 1. - abs(x)/max(w,.001); if (e <= 0. || uV < .01) discard; float d = smoothstep(0.,.5,e) * (1. - .55*y) * uV; vec3 c = mix(vec3(1.1,.14,.008), vec3(2.6,1.15,.22), clamp(e*1.3 - y*.9, 0., 1.)); gl_FragColor = vec4(c*d, d);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); gotas.renderOrder = 10; gotas.frustumCulled = false; gotas.userData.sinContorno = true; grupo.add(caja, gotas);
  return { grupo, poner({ en, hacia = [0, 0], k = 0, abre = k, t = 0, gotas: s = 0 }) { grupo.position.set(...en); u.uBase.value.set(...en); u.uHacia.value.set(...hacia); u.uK.value = k; u.uAbre.value = abre; u.uT.value = t; uS.uS.value = s; uS.uV.value = k > 0.02 ? 1 : 0; caja.visible = k > 0.01; gotas.visible = s > 0.005; } };
}
/** Velo que enfría toda la imagen: multiplica lo dibujado antes que él; la llama y la nube van después y conservan su color. `poner(0..1)`. */
export function crearVeloAzul() {
  const u = { uK: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform float uK; void main(){ gl_FragColor = vec4(mix(vec3(1.), vec3(.24,.42,.84), uK), 1.); }' }));
  m.renderOrder = 7.5; m.frustumCulled = false; m.userData.sinContorno = true; const grupo = new THREE.Group(); grupo.add(m); return { grupo, poner(k) { u.uK.value = k; m.visible = k > 0.003; } };
}
