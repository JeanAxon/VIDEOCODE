// Chorro de agua que cae del pico de la jarra (beats 08 y 14): sale con el borde, se afina al caer y ondula hacia abajo.
import * as THREE from 'three';

/** `poner({ de, a, t, sale: 0..1, corta: 0..1, grueso })`: de y a, puntos del mundo; sale: hasta dónde ha caído; corta: desde dónde ya no hay. */
export function crearChorro() {
  const S = 150, L = 20, g = new THREE.BufferGeometry(), p = [], I = []; for (let i = 0; i <= S; i += 1) for (let j = 0; j <= L; j += 1) p.push(j / L * 6.28318, i / S, 0); for (let i = 0; i < S; i += 1) for (let j = 0; j < L; j += 1) { const a = i * (L + 1) + j, b = a + L + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I);
  const u = { uDe: { value: new THREE.Vector3() }, uA: { value: new THREE.Vector3() }, uT: { value: 0 }, uSale: { value: 0 }, uCorta: { value: 0 }, uR: { value: 0.008 }, uAlfa: { value: 1 }, uRompe: { value: 0 }, uFase: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `uniform vec3 uDe, uA; uniform float uT, uR, uRompe, uFase; varying vec3 vN, vV; varying float vS, vQ; vec3 eje(float s){ vec3 d = uA - uDe; float h = min(1., s*1.0); return vec3(uDe.x + d.x*(1. - (1.-h)*(1.-h)*.55 - (1.-h)*.45), uDe.y + d.y*s*s*.62 + d.y*s*.38, uDe.z + d.z*(1. - (1.-h)*(1.-h)*.55 - (1.-h)*.45)); }
      void main(){ float a = position.x, s = position.y; vec3 c = eje(s), T = normalize(eje(s+.01) - c), X = normalize(cross(T, vec3(.13,.02,.99))), Y = cross(T, X); float r = uR * mix(.55, 1.25, smoothstep(0.,.10,s)) * mix(1., .66, smoothstep(.10,.75,s)) * (1. + .06*sin(s*24. - uT*34.) + .05*sin(s*47. - uT*49. + a*2.) + .10*sin(a*2. + s*9.)); vQ = 1. + uRompe * 1.35 * smoothstep(.22,.80,s) * sin(s*(34. + 9.*s) - uT*46. + uFase); r *= sqrt(max(vQ, .001)); c += uRompe * .010 * s * (sin(s*8. - uT*19. + uFase)*X + sin(s*6.3 - uT*15. + uFase*2.)*Y); vec3 n = cos(a)*X + sin(a)*Y; vS = s; vec4 q = viewMatrix * vec4(c + n*r, 1.); vN = normalize((viewMatrix * vec4(n,0.)).xyz); vV = normalize(-q.xyz); gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying vec3 vN, vV; varying float vS, vQ; uniform float uSale, uCorta, uAlfa, uT, uRompe; void main(){ if (vS > uSale || vS < uCorta || vQ < .06) discard; vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n; float f = pow(1. - abs(dot(n,v)), 1.7), b = pow(max(0., dot(n, normalize(vec3(-.5,.25,.8)))), 40.);
      float b2 = pow(max(0., dot(n, normalize(vec3(.45,.55,.6)))), 90.); vec3 fina = mix(vec3(.16,.34,.52), vec3(.92,.98,1.), clamp(1.1*b + b2 + .55*f, 0., 1.));
      gl_FragColor = vec4(mix(mix(vec3(.30,.58,.72), vec3(1.), clamp(.55*b + .30*f, 0., 1.)), fina, uRompe), clamp(mix(.26 + .42*f + .60*b, .10 + .50*f + .95*b + .8*b2, uRompe), 0., 1.) * uAlfa * smoothstep(0., .05, vS));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 8.5; m.userData.sinContorno = true; const grupo = new THREE.Group(); grupo.add(m);
  return { grupo, poner({ de, a, t = 0, sale = 1, corta = 0, grueso = 0.007, rompe = 0, fase = 0 }) { u.uDe.value.set(...de); u.uA.value.set(...a); u.uT.value = t; u.uSale.value = sale; u.uCorta.value = corta; u.uR.value = grueso; u.uRompe.value = rompe; u.uFase.value = fase; m.visible = sale > 0.01 && corta < 0.99; } };
}
