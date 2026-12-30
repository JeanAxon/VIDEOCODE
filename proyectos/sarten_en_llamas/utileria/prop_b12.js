// Humo del beat 12: hilos finos y translúcidos que salen por la rendija de la tapa, suben ondulando, se ensanchan y se deshacen. Son cintas que miran a la cámara; no hay volumen ni partículas.
import * as THREE from 'three';

const TRAMOS = 110, VERTICE = `
varying vec2 vU; uniform vec3 uBase, uFuera; uniform float uT, uAlto, uFase, uAncho; uniform vec2 uViento;
vec3 eje(float h){ float a = .0015 + .030 * pow(h, 1.25), s = smoothstep(0., .07, h); vec3 l = vec3(-uFuera.z, 0., uFuera.x);
  return uBase + uFuera * (.017 * s + a * .8 * sin(h * 8.5 - uT * 3.1 + uFase * 1.7)) + l * a * (sin(h * 11. - uT * 3.9 + uFase) + .45 * sin(h * 23. - uT * 6.3 + uFase * 2.3)) + vec3(uViento.x, 0., uViento.y) * h * h + vec3(0., uAlto * h, 0.); }
void main(){ float h = position.y; vec3 p = eje(h), d = normalize(eje(h + .01) - eje(h - .01)), l = normalize(cross(d, normalize(cameraPosition - p)));
  vU = vec2(position.x, h); gl_Position = projectionMatrix * viewMatrix * vec4(p + l * position.x * uAncho * (.0030 + .030 * pow(h, 1.15)), 1.); }`, FRAGMENTO = `
varying vec2 vU; uniform float uT, uK, uSube, uFase;
float az(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 x){ vec2 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(az(i), az(i+vec2(1,0)), f.x), mix(az(i+vec2(0,1)), az(i+vec2(1,1)), f.x), f.y); }
void main(){ float x = vU.x, h = vU.y, n = ruido(vec2(x * 1.6 + uFase * 9., h * 7. - uT * 2.4)) * .65 + ruido(vec2(x * 4.2 + uFase * 5., h * 15. - uT * 4.6)) * .35;
  float borde = exp(-x * x * 4.2) * smoothstep(1., .72, abs(x)), hebra = exp(-pow((x - .45 * sin(h * 9. - uT * 3. + uFase)) / .30, 2.)) * smoothstep(.12, .4, h);
  float a = borde * mix(1., smoothstep(.22, .78, n), smoothstep(.10, .55, h)) * (.72 + .55 * hebra) * mix(1., .34, smoothstep(0., .6, h));
  a *= smoothstep(0., .035, h) * pow(max(0., 1. - h), 1.15) * smoothstep(uSube, uSube - .22, h); a = clamp(a * uK, 0., .62); if (a < .002) discard;
  gl_FragColor = vec4(vec3(.74, .75, .78) * a, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** poner({ centro, radio, y, t, k, nace }): `centro` de la tapa en el mundo, `y` de la rendija, k 0..1 cuánto humo, `nace`: segundo en que empieza a subir, `viento`: [x, z] metros que se corre la punta. */
export function crearHilosHumo({ alto = 0.27, hilos = [[-74, 0.0, 0.95], [-87, 2.4, 1.1], [-101, 4.3, 0.85]] } = {}) {
  const grupo = new THREE.Group(), g = new THREE.BufferGeometry(), p = [], I = []; for (let i = 0; i <= TRAMOS; i += 1) for (const x of [-1, 0, 1]) p.push(x, i / TRAMOS, 0);
  for (let i = 0; i < TRAMOS; i += 1) for (const j of [0, 1]) { const a = i * 3 + j; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I);
  const cintas = hilos.map(([grados, fase, ancho], i) => { const r = grados * Math.PI / 180, u = { uBase: { value: new THREE.Vector3() }, uFuera: { value: new THREE.Vector3(Math.cos(r), 0, Math.sin(r)) }, uT: { value: 0 }, uAlto: { value: alto * (1 - 0.10 * i) }, uFase: { value: fase }, uAncho: { value: ancho }, uViento: { value: new THREE.Vector2(-0.01, -0.05) }, uK: { value: 0 }, uSube: { value: 0 } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = 9; m.userData.sinContorno = true; grupo.add(m); return { m, u }; });
  return { grupo, poner({ centro, radio = 0.150, y, t, k, nace, viento = [-0.05, -0.02] }) { cintas.forEach(({ m, u }, i) => { const F = u.uFuera.value, s = (t - nace - 0.09 * i) / 0.75; u.uBase.value.set(centro[0] + F.x * radio, y, centro[2] + F.z * radio); u.uViento.value.set(...viento); u.uT.value = t; u.uK.value = k; u.uSube.value = Math.max(0, s) * 1.25; m.visible = k > 0.004 && s > 0; }); } };
}
