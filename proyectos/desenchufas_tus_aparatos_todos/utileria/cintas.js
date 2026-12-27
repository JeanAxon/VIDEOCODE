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

/** Soplo de aire: un velo ancho, translúcido y sin bordes, con vetas borrosas que avanzan. Mismos ejes y `dobla` que crearCintas; `veta`: cuántas a lo ancho. */
export function crearSoplo({ ancho = 0.7, largo = 0.8, color = '#D8ECFF', opacidad = 0.5, abre = 0.25, dobla = null, veta = 9, rapidez = 0.9 } = {}) {
  const g = new THREE.Group(); const u = { uDobla: { value: new THREE.Vector4(...(dobla || [largo, 0, 0, 1])) }, uT: { value: 0 }, uK: { value: 0 }, uColor: { value: new THREE.Color(color) } };
  for (let i = 0; i < 3; i += 1) {
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: u,
      vertexShader: `uniform float uT; uniform vec4 uDobla; varying vec2 vU; void main(){ vU=uv; float v=uv.y; float l=v*${largo.toFixed(3)}; float h=${((i - 1) * 0.022).toFixed(3)}*(.4+v)+.012*v*sin(v*5.+uv.x*4.-uT*1.5+${i}.); vec2 q=vec2(l,h);
 if(uDobla.y>0.){ float R=uDobla.y/(uDobla.w-uDobla.z); float s=clamp(l-uDobla.x,0.,uDobla.y); float f=uDobla.z+s/R; float a=min(l,uDobla.x); float r=max(0.,l-uDobla.x-uDobla.y); q=vec2(a*cos(uDobla.z)+R*(sin(f)-sin(uDobla.z))+r*cos(f)+h*sin(f), a*sin(uDobla.z)+R*(cos(uDobla.z)-cos(f))+r*sin(f)-h*cos(f)); }
 gl_Position=projectionMatrix*modelViewMatrix*vec4((uv.x-.5)*${ancho.toFixed(3)}*(1.+${abre.toFixed(3)}*v),q,1.); }`,
      fragmentShader: `uniform vec3 uColor; uniform float uT,uK; varying vec2 vU; float az(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
 float ru(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y); }
 void main(){ float v=vU.y; vec2 p=vec2(vU.x*${veta.toFixed(2)}+${(i * 7.3).toFixed(2)},v*2.2-uT*${rapidez.toFixed(2)}); p.x+=1.1*v*(ru(vec2(vU.x*3.+${i}.,v*2.6-uT*.7))-.5)*2.;
 float n=.62*ru(p)+.38*ru(p*vec2(2.1,1.7)+9.); float a=.22+.78*smoothstep(.34,.78,n);
 a*=smoothstep(0.,.16,vU.x)*(1.-smoothstep(.84,1.,vU.x)); a*=smoothstep(0.,.14,v)*pow(1.-smoothstep(.22,1.,v+.22*(ru(vec2(vU.x*5.,uT*.5+${i}.))-.5)),1.3); a*=1.-smoothstep(uK*1.3-.3,uK*1.3,v);
 gl_FragColor=vec4(uColor,a*uK*${(opacidad / 1.8).toFixed(3)});
 #include <colorspace_fragment>
 }` });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 24, 48), mat); m.frustumCulled = false; m.renderOrder = 6 + i; g.add(m);
  }
  g.actualizar = (t, k = 1) => { g.visible = k > 0.01; u.uT.value = t; u.uK.value = k; return g; }; return g.actualizar(0, 0);
}
