// El baño: pared, luz de la mañana, espejo de mesa y blusa. Más la foto de joven, sacada de la misma cabeza.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { elipsoide, capsula, une, malla } from './escultor.js';
import { crearCabeza, Z0 } from './cabeza.js';

export function luces(grupo) {
  const luz = (c, i, p, sombra) => { const l = new THREE.DirectionalLight(c, i); l.position.set(...p); l.target.position.set(-2, -2, 2); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -20, right: 20, top: 20, bottom: -26, near: 1, far: 130 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.05; l.shadow.radius = 5; } grupo.add(l, l.target); };
  luz('#fff1de', 2.5, [-26, 34, 38], true); luz('#ffa870', 1.5, [30, 12, -12]); luz('#a9c9e8', 0.55, [-30, -6, 26]); grupo.add(new THREE.HemisphereLight('#fff2e0', '#8a5a44', 0.55));
}
export function blusa() {
  // Cuello alto doblado: rodea el cuello sin cortarse contra él.
  const f = (x, y, z) => { let d = une(elipsoide(x, y, z, [3.8, -32, 0], [9.5, 12, 20]), capsula(x, y, z, [2.9, -15.6, 0, 5.9], [3.6, -22, 0, 6.8]), 3); d = Math.max(d, y + 15 + 0.22 * (x - 3)); const q = Math.hypot(x - 2.9, z) - 5.75; return une(d, Math.hypot(q, (y + 15.2 + 0.22 * (x - 3)) * 0.75) - 0.75, 0.5); };
  const C1 = new THREE.Color('#1f4fa3'); const m = new THREE.Mesh(malla(f, [-9, -34, -20], [14, -11, 20], 0.36, (C, p, n, s) => { C.copy(C1).multiplyScalar(0.35 + 0.65 * s); }, { hueco: 2 }), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#86aef0') })); m.castShadow = true; m.receiveShadow = true; return m;
}
/** Azulejo desenfocado: el foco está siempre en la oreja. */
export function pared() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#e7c9a4'; g.fillRect(0, 0, 512, 512); g.filter = 'blur(5px)';
  for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { g.fillStyle = ['#efd6b6', '#e6c49c', '#ebcfab', '#e2bd94'][(i * 3 + j * 5) % 4]; g.fillRect(i * 128 + 6, j * 128 + 6, 116, 116); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); const G = new THREE.Group();
  m.side = THREE.BackSide; t.repeat.set(12, 4); G.add(new THREE.Mesh(new THREE.CylinderGeometry(115, 115, 240, 96, 1, true), m)); return G;
}
export function espejo(radio = 6.4, alto = 1.62) {
  const G = new THREE.Group(); const base = Reflector.ReflectorShader;
  const vidrio = new Reflector(new THREE.CircleGeometry(radio, 80), { textureWidth: 900, textureHeight: 1600, clipBias: 0.01, shader: { ...base, fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv;
#include <logdepthbuf_pars_fragment>
void main(){ vec2 u=vUv.xy/vUv.w; vec3 s=vec3(0.); float w=0.; for(int i=0;i<40;i++){ float a=float(i)*2.39996, r=sqrt(float(i)/40.); s+=texture2D(tDiffuse,u+vec2(cos(a),sin(a)*.5625)*r*.0050).rgb; w+=1.; } gl_FragColor=vec4(s/w*vec3(.96,.99,1.0),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` } }); vidrio.scale.y = alto; G.add(vidrio);
  const laton = new THREE.MeshStandardMaterial({ color: '#c99545', roughness: 0.3, metalness: 0.85 }); const aro = new THREE.Mesh(new THREE.TorusGeometry(radio + 0.3, 0.5, 20, 100), laton); aro.scale.y = alto; aro.castShadow = true; G.add(aro);
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 40, 24), laton); pie.position.y = -radio * alto - 20; G.add(pie); return G;
}
/** Foto instantánea con la oreja de joven a tamaño real. El oído de la foto queda en (0, 0) del grupo. */
export function foto(renderizador, entorno) {
  const W = 7.2; const H = 9.4; const cx = -1.0; const cy = 0.5; const s = new THREE.Scene(); s.environment = entorno; s.environmentIntensity = 0.4; s.background = new THREE.Color('#7fa6b0'); luces(s); const j = crearCabeza({ edad: 'joven' }); j.lobulo(0); s.add(j); const cu = j.children; void cu;
  const dist = 60; const cam = new THREE.PerspectiveCamera((2 * Math.atan(H / 2 / dist) * 180) / Math.PI, W / H, 10, 200); cam.position.set(cx + 5, cy, Z0 + 1 + dist); cam.lookAt(cx, cy, Z0 + 1); s.updateMatrixWorld(true);
  const rt = new THREE.WebGLRenderTarget(1072, 1400, { type: THREE.HalfFloatType, samples: 4 }); const previo = renderizador.getRenderTarget(); const som = renderizador.shadowMap.enabled; renderizador.shadowMap.enabled = true; renderizador.setRenderTarget(rt); renderizador.render(s, cam); renderizador.setRenderTarget(previo); renderizador.shadowMap.enabled = som;
  const G = new THREE.Group(); const papel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, H + 2.0, 0.06), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.8, emissive: '#fff3df', emissiveIntensity: 0.16 })); papel.position.set(cx, cy - 0.5, 0); papel.castShadow = true; papel.receiveShadow = true;
  const img = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: rt.texture, color: '#fff8ee' })); img.position.set(cx, cy, 0.04); G.add(papel, img); G.userData = { W: W + 0.8, abajo: cy - 0.5 - (H + 2) / 2, cx }; return G;
}
