// Chisporroteo del salto (beat 07): gotitas de aceite encendido que brotan del sartén, suben y vuelven a caer dentro o a su lado, lejos de Carmen.
import * as THREE from 'three';

const az = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** `poner({ en, s })`: en, centro del aceite en el mundo; s, segundos desde el salto (fuera de 0..0.9 no se ve). */
export function crearChispas({ cuantas = 54 } = {}) {
  const pos = [], nace = [], vel = [], dato = [], idx = [], u = { uS: { value: 0 } };
  for (let i = 0; i < cuantas; i += 1) { const a = az(i + 0.7) * 6.283, r = 0.085 * Math.sqrt(az(i * 3.3)), l = 0.10 + 0.24 * az(i * 3.1); for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(x, y, 0); nace.push(Math.cos(a) * r, 0, Math.sin(a) * r); vel.push(Math.cos(a) * l - 0.10, 1.15 + 1.25 * az(i * 5.3), Math.sin(a) * l); dato.push(0.10 * az(i * 7.7), 0.55 + 0.9 * az(i * 9.1), i); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  const g = new THREE.BufferGeometry(); for (const [n, l] of [['position', pos], ['aNace', nace], ['aVel', vel], ['aDato', dato]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 aNace, aVel, aDato; uniform float uS; varying vec2 vU; varying float vV; vec3 donde(float s){ return aNace + aVel*s - vec3(0., 3.1*s*s, 0.); }
      void main(){ float s = uS - aDato.x; vV = step(0., s) * smoothstep(-.02, .02, donde(max(s,0.)).y); s = max(s, 0.); vec4 a = modelViewMatrix * vec4(donde(s),1.), b = modelViewMatrix * vec4(donde(max(0., s - .022)),1.); vec2 e = a.xy - b.xy; float q = length(e); e = q > 1e-5 ? e/q : vec2(0.,1.);
        vec4 m = mix(a, b, position.y); m.xy += vec2(-e.y, e.x) * position.x * .0036 * aDato.y + e * (position.y < .5 ? .004 : -.004); vU = position.xy; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying vec2 vU; varying float vV; void main(){ float y = vU.y, w = pow(1. - y, .7) * smoothstep(-.02,.18,y), e = 1. - abs(vU.x)/max(w,.001); if (e <= 0. || vV < .01) discard; float d = smoothstep(0.,.5,e) * (1. - .5*y) * vV; vec3 c = mix(vec3(1.2,.22,.01), vec3(2.8,1.5,.35), clamp(e*1.4 - y*.8, 0., 1.)); gl_FragColor = vec4(c*d, d);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 10; m.userData.sinContorno = true; const grupo = new THREE.Group(); grupo.add(m);
  return { grupo, poner({ en, s }) { grupo.position.set(...en); u.uS.value = s; m.visible = s > 0 && s < 0.9; } };
}
