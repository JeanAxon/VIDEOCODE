// Cielo, sol, bruma y reflejos de la ciudad según la hora. La sombra sigue a la cámara para verse nítida donde se mira.
import * as THREE from 'three';
import { crearCieloNoche } from '../cielo3d/index.js';
import { GLSL_SOL, haciaCielo, ponerSol, uniformesSol } from '../cielo3d/astros.js';
import { sorteo } from './lote.js';

export const HORAS = {
  dia: { alto: '#3f7ab4', bajo: '#b4cfe3', sol: [0.55, 0.72, 0.5], color: '#ffe9c4', fuerza: 4.3, cielo: '#c4d2de', suelo: '#9a8468', relleno: 0.45, entorno: 0.8, bruma: 0.00062, nube: '#ffffff', nubes: 0.44, luces: 0, expo: 0.95 },
  atardecer: { alto: '#3c5ca8', bajo: '#eeb083', sol: [-0.72, 0.3, 0.55], color: '#ffa560', fuerza: 2.9, cielo: '#9aa4e0', suelo: '#8a6650', relleno: 0.7, entorno: 0.85, bruma: 0.0011, nube: '#e8987c', nubes: 0.42, luces: 0.2, expo: 0.95 },
  noche: { alto: '#070d26', bajo: '#1f2b4a', sol: [0.45, 0.7, -0.5], color: '#9db8ff', fuerza: 0.8, cielo: '#5b74b8', suelo: '#8a5c34', relleno: 1.5, entorno: 1.3, bruma: 0.0011, nube: '#2a3557', nubes: 0.35, luces: 1, expo: 1.1 },
};

const VERT = 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }';
const FRAG = (acabado) => `varying vec3 vD; uniform vec3 uAlto, uBajo, uSol, uColor, uNube; uniform float uNubes, uT, uNoche;
${acabado ? '#include <tonemapping_pars_fragment>' : ''}
${GLSL_SOL}
float az(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
float nu(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ru(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
void main() {
  vec3 d = normalize(vD); float h = max(d.y, 0.); vec3 c = mix(uBajo, uAlto, pow(smoothstep(0., .75, h), .62)); float s = max(dot(d, uSol), 0.);
  c += uColor * (pow(s, 7.) * .16 + pow(s, 90.) * .35) * (1. - uNoche * .7);
  vec2 q = d.xz / (h + .13) * 1.15 + uT * .004; float n = smoothstep(1. - uNubes, 1.2 - uNubes, nu(q) + .18 * nu(q * 3.)) * smoothstep(.015, .2, h);
  c = mix(c, uNube * (1.05 + .55 * smoothstep(.2, .75, nu(q + uSol.xz * .25))), n * .85);
  vec2 e = d.xz / (h + .35) * 260.; float k = az(floor(e)); c += uNoche * step(.996, k) * (k - .996) * 250. * smoothstep(.5, .1, length(fract(e) - .5)) * smoothstep(.12, .4, h) * (1. - n) * .9;
${acabado ? '' : '  c = conSol(c, d, n);\n'}  gl_FragColor = vec4(c, 1.);
  ${acabado ? 'gl_FragColor.rgb = conSol(ACESFilmicToneMapping(gl_FragColor.rgb), d, n);' : `#include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = mix(linearToOutputTexel(vec4(uBajo, 1.)).rgb, gl_FragColor.rgb, smoothstep(0., .16, d.y));`}
}`;

/** sol: true o { rumbo, alto, tamano } dibuja el disco; la luz y las sombras vienen de él. De noche, `noche: { luna }` hace lo mismo. noche: ficha del cielo nocturno (libreria/cielo3d/GUIA.md). horas y franja: otro juego de horas y sin edificios en los reflejos (los usa campo3d). acabado: true si el cuadro final lo compone `crearAcabado` del modo directo. R: dibujante de Three.js. */
export function crearAmbienteCiudad(escena, R, { hora = 'dia', acabado = false, sombra = 4096, horas = HORAS, franja = true, noche = {}, sol: astro = null } = {}) {
  const u = { uAlto: { value: new THREE.Color() }, uBajo: { value: new THREE.Color() }, uSol: { value: new THREE.Vector3() }, uColor: { value: new THREE.Color() }, uNube: { value: new THREE.Color() }, uNubes: { value: 0.5 }, uT: { value: 0 }, uNoche: { value: 0 }, ...uniformesSol(), uAstroK: { value: acabado ? 1 : 2 } };
  if (acabado) u.toneMappingExposure = { value: 1 };
  const cupula = (f) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG(f), uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false })); m.frustumCulled = false; m.renderOrder = -10; return m; };
  const cielo = cupula(acabado), sol = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight(), dir = new THREE.Vector3(), pm = new THREE.PMREMGenerator(R), entornos = {};
  sol.castShadow = true; sol.shadow.mapSize.set(sombra, sombra); sol.shadow.bias = -0.0004; sol.shadow.radius = 2; escena.add(cielo, sol, sol.target, hemi); escena.fog = new THREE.FogExp2('#ffffff', 0.001);
  const estrellado = crearCieloNoche({ acabado, ...noche }); escena.add(estrellado.grupo);
  const mini = new THREE.Scene(); mini.add(cupula(false)); { // lo que se refleja en los vidrios: cielo arriba y una franja de ciudad abajo
    const s = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.5, 32, 1, true).translate(0, -0.14, 0), new THREE.MeshBasicMaterial({ side: THREE.BackSide })), p = new THREE.Mesh(new THREE.CircleGeometry(3, 32).rotateX(-Math.PI / 2).translate(0, -0.38, 0), new THREE.MeshBasicMaterial()); mini.add(s, p); const az = sorteo(31); for (let i = 0; franja && i < 46; i += 1) { const a = i / 46 * 6.2832, h = 0.25 + az() ** 2 * 1.3, b = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.2), s.material); b.position.set(Math.cos(a) * 2.9, h / 2 - 0.2, Math.sin(a) * 2.9); b.lookAt(0, b.position.y, 0); mini.add(b); } mini.userData = { s, p };
  }
  const listas = new WeakSet();
  const api = {
    sol, hemi, cielo, estrellado,
    hora(nombre, ciudad = null) {
      const h = horas[nombre]; if (!h) throw new Error(`[ciudad3d] Hora «${nombre}» no existe: ${Object.keys(horas).join(', ')}`);
      const luna = nombre === 'noche' ? estrellado.luna : null; dir.set(...h.sol).normalize(); if (astro?.rumbo !== undefined && nombre !== 'noche') haciaCielo(astro.rumbo, astro.alto ?? 20, dir); if (luna) { dir.copy(luna.direccion); dir.y = Math.max(dir.y, 0.14); dir.normalize(); }
      ponerSol(u, null); u.uAlto.value.set(h.alto); u.uBajo.value.set(h.bajo); u.uSol.value.copy(dir); u.uColor.value.set(h.color); u.uNube.value.set(h.nube); u.uNubes.value = h.nubes; u.uNoche.value = nombre === 'noche' ? 1 : 0; if (acabado) u.toneMappingExposure.value = h.expo;
      { const q = estrellado.uniformes, si = nombre === 'noche'; cielo.visible = !si; estrellado.grupo.visible = si; if (si) { q.uAlto.value.set(noche.alto ?? h.alto); q.uBajo.value.set(h.bajo); if (acabado) q.toneMappingExposure.value = h.expo; } }
      sol.color.set(h.color); sol.intensity = h.fuerza * (luna ? 0.35 + 1.5 * luna.luz : 1); if (luna) sol.color.lerp(luna.color, 0.35); hemi.color.set(h.cielo); hemi.groundColor.set(h.suelo); hemi.intensity = h.relleno; escena.fog.color.set(h.bajo); escena.fog.density = h.bruma; R.toneMappingExposure = h.expo;
      if (!entornos[nombre]) { const g = new THREE.Color(h.bajo).lerp(new THREE.Color(h.suelo), 0.65); mini.userData.s.material.color.copy(g).multiplyScalar(0.62); mini.userData.p.material.color.copy(g).multiplyScalar(0.4); const t = u.uT.value; u.uT.value = 0; entornos[nombre] = pm.fromScene(mini, 0.01, 0.1, 10).texture; u.uT.value = t; }
      if (astro && nombre !== 'noche') ponerSol(u, astro, dir); /* después de los reflejos: el disco no debe entrar en ellos */ escena.environment = entornos[nombre]; escena.environmentIntensity = h.entorno; ciudad?.luces(h.luces); if (ciudad && !listas.has(ciudad)) { listas.add(ciudad); for (const m of Object.values(ciudad.materiales)) for (const k of ['map', 'roughnessMap', 'bumpMap', 'emissiveMap', 'normalMap']) if (m[k]) R.initTexture(m[k]); } return api; // sin esto, el primer fotograma de cada página sale algo distinto
    },
    /** Antes de cada fotograma. alcance: metros de sombra delante de la cámara (calle 90, aérea 350). */
    seguir(camara, { alcance = 160, t = 0 } = {}) {
      u.uT.value = t; estrellado.poner({ t }); camara.updateMatrixWorld(); cielo.position.copy(camara.position); const f = new THREE.Vector3(); camara.getWorldDirection(f); const c = camara.position.clone().addScaledVector(f, alcance * 0.8); c.y = Math.max(0, Math.min(c.y, alcance * 0.35));
      // El centro salta de téxel en téxel: así el borde de las sombras no tiembla al mover la cámara.
      const lado = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), sube = dir.clone().cross(lado), px = (2 * alcance) / sombra, a = Math.round(c.dot(lado) / px) * px, b = Math.round(c.dot(sube) / px) * px, k = Math.round(c.dot(dir));
      sol.target.position.set(0, 0, 0).addScaledVector(lado, a).addScaledVector(sube, b).addScaledVector(dir, k); sol.position.copy(sol.target.position).addScaledVector(dir, 600); sol.updateMatrixWorld(); sol.target.updateMatrixWorld();
      const s = sol.shadow.camera; if (s.right !== alcance) { s.left = s.bottom = -alcance; s.right = s.top = alcance; s.near = 10; s.far = 1200; sol.shadow.bias = alcance < 40 ? -0.00003 : -0.0004; /* de cerca (casas por dentro) el margen normal dejaría entrar medio metro de sol por el techo */ sol.shadow.normalBias = px * 1.4; s.updateProjectionMatrix(); } return api;
    },
  };
  return api.hora(hora);
}
