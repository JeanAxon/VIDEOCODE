// Cielo vivo para una ventana de la casa: noche, nubes que llegan, relámpago lejano y gotas en el vidrio.
//   const cielo = crearTormenta(m.casa.ventanas.sala);   // una sola vez; se oculta sola si no llamas a .poner
//   cielo.poner(t, { nubes: 0..1, rayo: 0..1, gotas: 0..1 }); · cielo.ocultar() devuelve el cielo normal (hazlo si la parte ya no lo usa)
// rayo: pulso corto (1 en el golpe y a 0 en unos 0,35 s).
import * as THREE from 'three';

const FS = `uniform float uT,uN,uR,uG,uA; varying vec2 vU;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
float rama(vec2 p,float x0,float y0,float y1,float s){ float fu=max(0.,max(p.y-y0,y1-p.y)); float k=clamp(y0-p.y,0.,y0-y1); float x=x0+s*k+.075*(n(vec2((y0-k)*9.,s*7.+2.))-.5)*smoothstep(0.,.06,k)+.03*(n(vec2((y0-k)*31.,s+4.))-.5); return length(vec2(p.x-x,fu))+.0035*k/(y0-y1); }
void main(){ vec2 u=vU; vec2 q=vec2(u.x*uA,u.y); vec2 lente=vec2(0.); float brillo=0.;
 if(uG>.01){ for(int k=0;k<2;k++){ float e=k==0?9.:16.; vec2 g=q*e; vec2 id=floor(g); vec2 c=vec2(h(id+3.1),h(id+7.7))*.5+.25; float r=(.07+.16*h(id+1.3))*step(h(id+5.5),.55*uG); vec2 d=(fract(g)-c)*vec2(1.,.82); float l=length(d); if(l<r){ float m=l/r; lente+=-d*.42; brillo+=.45*smoothstep(.32,0.,length(d/r-vec2(-.3,.4)))+.10*smoothstep(.2,-.8,d.y/r); } } }
 u+=lente; q=vec2(u.x*uA,u.y); vec3 c=mix(vec3(.36,.49,.71),vec3(.141,.235,.408),smoothstep(0.,1.,u.y)); vec2 g=floor(q*13.); vec2 je=vec2(h(g+2.),h(g+8.))*.7+.15; float es=step(.80,h(g))*smoothstep(1.,.3,length(fract(q*13.)-je)/(.03+.05*h(g+4.)))*(.4+.6*h(g+6.)); c+=es*vec3(.9,.85,.7); float lu=length(q-vec2(.70*uA,.74)); c=mix(c,vec3(1.,.945,.81),smoothstep(.088,.080,lu)); c+=vec3(.5,.45,.3)*.22*smoothstep(.30,.08,lu);
 float pas=uT*.035; vec2 w=q*vec2(1.9,3.0)+vec2(-pas*2.,0.); float f=fb(w+1.2*fb(w*1.3+4.)); float cub=mix(-.30,1.28,uN); float ma=smoothstep(.60,.78,f+.62*(cub-1.)+.42*smoothstep(.15,.95,u.y)*uN+.05); float som=fb(w*1.1+vec2(.12,.20)+1.2*fb(w*1.3+4.)); vec3 nu=mix(vec3(.23,.28,.40),vec3(.62,.68,.80),smoothstep(-.12,.16,f-som)); nu*=1.-.22*uN; c=mix(c,nu,ma*.96);
 c+=uR*vec3(.34,.38,.52)*(.35+.9*ma*fb(q*3.)); float b=min(rama(q,.36*uA,.80,.10,.10),min(rama(q,.392*uA,.56,.26,-.26),rama(q,.40*uA,.40,.16,.34))); float gr=.0042; c=mix(c,vec3(1.),uR*smoothstep(gr*1.6,gr*.5,b)); c+=uR*vec3(.55,.62,.95)*.55*exp(-b*30.);
 c+=brillo; gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`;
export function crearTormenta(ventana) {
  const { width, height } = ventana.cielo.geometry.parameters; const mat = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: FS, toneMapped: false, uniforms: { uT: { value: 0 }, uN: { value: 0 }, uR: { value: 0 }, uG: { value: 0 }, uA: { value: width / height } } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat); m.position.copy(ventana.cielo.position); m.position.z += 0.001; m.visible = false; ventana.add(m); const u = mat.uniforms;
  m.poner = (t, { nubes = 0, rayo = 0, gotas = 0 } = {}) => { m.visible = true; u.uT.value = t; u.uN.value = nubes; u.uR.value = rayo; u.uG.value = gotas; return m; }; m.ocultar = () => { m.visible = false; return m; }; return m;
}
