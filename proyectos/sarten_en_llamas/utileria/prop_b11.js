// Raya de fuego bajo la puerta de entrada (beat 11): lo único que se ve del incendio con la puerta cerrada; de ella se pasa a la rendija de la tapa.
import * as THREE from 'three';

/** Va dentro de la casa. `poner(k, t)`: k 0..1. Resplandor vivo que lame el umbral y sube un poco por la hoja. */
export function crearRayaFuego() {
  const u = { uT: { value: 0 }, uK: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(0.90, 0.075).translate(0, 0.0375, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 vU; uniform float uT, uK; float h(float n){ return fract(sin(n*91.7 + 13.1)*43758.5453); } float r1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h(i), h(i+1.), f); }
      void main(){ float y = vU.y*.075, n = r1(vU.x*26. + sin(uT*2.1)*1.5)*.6 + r1(vU.x*61. - uT*5.)*.4, borde = smoothstep(0.,.03,vU.x)*smoothstep(1.,.97,vU.x), late = .82 + .18*sin(uT*13. + n*5.);
        float hilo = smoothstep(.0085 + .004*n, .0045, y), halo = exp(-y/(.010 + .012*n)) * .55; float a = clamp((hilo + halo) * borde * uK * late, 0., 1.); vec3 c = mix(vec3(.85,.10,.006), vec3(1.7,.62,.07), hilo * (.35 + .75*n)); gl_FragColor = vec4(c*a, a*.9);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.renderOrder = 6; m.userData.sinContorno = true; const grupo = new THREE.Group(); grupo.add(m); grupo.position.set(-1, 0.010, 6.026); return { grupo, poner(k, t) { u.uK.value = k; u.uT.value = t; m.visible = k > 0.01; } };
}
/** Teléfono encendido para un solo beat: el común se queda apagado, sin importar en qué orden se dibujen los beats. */
export function telefonoPropio(A, crear) { const t = crear({ color: '#2f8f83', pantalla: 'mensaje', brillo: 0.8 }); t.grupo.scale.setScalar(0.5); A.pieza(t.grupo); return t; }
