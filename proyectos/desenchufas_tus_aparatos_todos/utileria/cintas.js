// Cintas suaves que avanzan: aire frío, aire cálido, humo fino y vapor. Origen en la salida; corren por +Y local (gira el grupo).
// crearCintas({ n, ancho, largo, grosor, color, onda, opacidad, abre }) · .actualizar(t, k) k 0..1. `abre` ensancha el haz al alejarse.
// dobla: [recto, curva, desde, hasta] (metros y radianes): sale por +Y, inclinada `desde`, y se dobla hacia +Z local hasta `hasta`.
import * as THREE from 'three';
import { azar } from './materiales.js';

const V = `uniform float uT,uLargo,uOnda,uGrosor,uAbre; uniform vec4 uDobla; attribute vec3 aDato; varying vec2 vU; varying float vF; void main(){ vU=uv; vF=aDato.y; float v=uv.y;
 float x=aDato.x*(1.+uAbre*v)+uOnda*v*sin(v*7.+aDato.y*6.28-uT*2.1)+uOnda*.45*v*sin(v*15.-aDato.y*9.-uT*3.3); float g=uGrosor*(.45+.75*v); float l=v*uLargo*(.78+.22*aDato.z); float h=uOnda*.6*v*cos(v*6.+aDato.y*4.-uT*1.7)+aDato.z*.02; vec2 q=vec2(l,h);
 if(uDobla.y>0.){ float R=uDobla.y/(uDobla.w-uDobla.z); float s=clamp(l-uDobla.x,0.,uDobla.y); float f=uDobla.z+s/R; float a=min(l,uDobla.x); float r=max(0.,l-uDobla.x-uDobla.y);
  q=vec2(a*cos(uDobla.z)+R*(sin(f)-sin(uDobla.z))+r*cos(f)+h*sin(f), a*sin(uDobla.z)+R*(cos(uDobla.z)-cos(f))+r*sin(f)-h*cos(f)); }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(x+position.x*g,q,1.); }`;
const F = `uniform vec3 uColor; uniform float uT,uK; varying vec2 vU; varying float vF; void main(){ float c=1.-abs(vU.x*2.-1.); float a=smoothstep(0.,.9,c)*smoothstep(0.,.10,vU.y)*(1.-smoothstep(.45,1.,vU.y));
 float b=fract(vU.y*1.15-uT*.62+vF); a*=.30+.70*smoothstep(0.,.45,b)*(1.-smoothstep(.55,1.,b)); a*=1.-smoothstep(uK*1.25-.25,uK*1.25,vU.y); gl_FragColor=vec4(uColor,a*uK*UOP); 
 #include <colorspace_fragment>
 }`;
export function crearCintas({ n = 9, ancho = 0.6, largo = 0.7, grosor = 0.045, color = '#8FC4F2', onda = 0.03, opacidad = 0.75, abre = 0.25, dobla = null } = {}) {
  const base = new THREE.PlaneGeometry(1, 1, 4, 40); const geo = new THREE.InstancedBufferGeometry(); geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv); geo.instanceCount = n;
  const d = new Float32Array(n * 3); for (let i = 0; i < n; i += 1) d.set([n > 1 ? (i / (n - 1) - 0.5) * ancho : 0, azar(i * 5 + 2), azar(i * 7 + 3)], i * 3); geo.setAttribute('aDato', new THREE.InstancedBufferAttribute(d, 3));
  const mat = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F.replace('UOP', opacidad.toFixed(3)), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uDobla: { value: new THREE.Vector4(...(dobla || [0, 0, 0, 1])) }, uT: { value: 0 }, uK: { value: 0 }, uLargo: { value: largo }, uOnda: { value: onda }, uGrosor: { value: grosor }, uAbre: { value: abre }, uColor: { value: new THREE.Color(color) } } });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 6; m.actualizar = (t, k = 1) => { m.visible = k > 0.01; mat.uniforms.uT.value = t; mat.uniforms.uK.value = k; return m; }; return m.actualizar(0, 0);
}
/** Hilo de humo gris para la clavija floja. */
export const crearHumo = () => crearCintas({ n: 3, ancho: 0.012, largo: 0.20, grosor: 0.016, color: '#8B8791', onda: 0.013, opacidad: 0.85, abre: 1.2 });
