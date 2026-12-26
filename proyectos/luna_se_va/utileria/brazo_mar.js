// El brazo de mar: agua del océano que se hincha, se estira y termina en una mano de cuatro dedos.
// Se dibuja en la tarjeta gráfica (superficie de distancia), así el agua, la mano y el mar se funden sin costuras.
// La CPU solo coloca unos cuantos puntos por fotograma.
import * as THREE from 'three';
import { V, lim, paso } from './tiempo.js';
import { TINTA } from './rasgos.js';

const N = 14, G = 9; // tramos del brazo y gotas
const vert = 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const frag = /* glsl */`
precision highp float; varying vec3 vP;
uniform vec4 uBrazo[${N + 1}]; uniform vec4 uDedos[12]; uniform vec4 uPalma; uniform vec3 uNormal; uniform vec4 uBulto; uniform vec4 uGotas[${G}];
uniform vec3 uCentro, uMin, uMax, uSol, uHondo, uMedio, uClaro, uTinta; uniform float uR, uT, uBorde, uHay; uniform mat4 uPV;
float azar(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ruido(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(azar(i),azar(i+vec3(1,0,0)),f.x),mix(azar(i+vec3(0,1,0)),azar(i+vec3(1,1,0)),f.x),f.y),mix(mix(azar(i+vec3(0,0,1)),azar(i+vec3(1,0,1)),f.x),mix(azar(i+vec3(0,1,1)),azar(i+vec3(1,1,1)),f.x),f.y),f.z); }
float une(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float tramo(vec3 p, vec4 a, vec4 b, out float h){ vec3 d = b.xyz-a.xyz; h = clamp(dot(p-a.xyz,d)/max(dot(d,d),1e-5),0.,1.); return length(p-a.xyz-d*h)-mix(a.w,b.w,h); }
float gAgua, gAlto, gS, gRaya, gGota; vec3 gDir;
float mapa(vec3 p){
  float h, d = 1e5; gS = 0.; gDir = vec3(0,1,0);
  if (uHay > .5) {
    for (int i=0;i<${N};i++){ float q = tramo(p,uBrazo[i],uBrazo[i+1],h); if(q<d){ d=q; gS=(float(i)+h)/${N}.; gDir=uBrazo[i+1].xyz-uBrazo[i].xyz; } }
    vec3 q = p-uPalma.xyz; float a = dot(q,uNormal); q += uNormal*a*.55;
    if (uPalma.w > .01) {
      d = une(d,(length(q)-uPalma.w)*.72,.14);
      float d1 = 1e5, d2 = 1e5;
      for (int i=0;i<4;i++){ float f = min(tramo(p,uDedos[i*3],uDedos[i*3+1],h),tramo(p,uDedos[i*3+1],uDedos[i*3+2],h)); if(f<d1){d2=d1;d1=f;} else if(f<d2) d2=f; }
      gRaya = (d2-d1) + max(0., .10-(d-d1))*2.; if (d1<d) gS = 1.; d = une(d,d1,.07);
    } else gRaya = 1.;
  }
  d = une(d, length(p-uBulto.xyz)-uBulto.w, .3);
  d += .022*sin(p.x*7.+uT*3.1)*sin(p.y*8.-uT*4.3)*sin(p.z*7.+uT*2.);
  float g = 1e5; for (int i=0;i<${G};i++) g = min(g,length(p-uGotas[i].xyz)-uGotas[i].w);
  gAgua = d; gAlto = length(p-uCentro)-uR*1.008; gGota = g;
  return min(une(d,gAlto,.34), g);
}
void escribe(vec3 p, vec3 c){ vec4 k = uPV*vec4(p,1.); gl_FragDepth = clamp(.5*k.z/k.w+.5,0.,1.); gl_FragColor = vec4(c,1.);
  #include <colorspace_fragment>
}
void main(){
  vec3 ro = cameraPosition, rd = normalize(vP-ro), i1 = (uMin-ro)/rd, i2 = (uMax-ro)/rd, a = min(i1,i2), b = max(i1,i2);
  float t = max(max(a.x,max(a.y,a.z)),0.), fin = min(b.x,min(b.y,b.z)); if (fin<t) discard;
  float mU = 1e5, mA = 1e5; vec3 pU = ro, pA = ro, p = ro; bool toca = false;
  for (int i=0;i<170;i++){
    p = ro+rd*t; float d = mapa(p); float da = min(gAgua,gGota);
    if (da<.4 && d<mU){ mU=d; pU=p; }
    float x = da/smoothstep(.10,.34,gAlto+.0001); if (gAlto>.1 && x<mA){ mA=x; pA=p; }
    if (d<.0009){ toca=true; break; } t += max(d*.72,.002); if (t>fin) break;
  }
  if (!toca){ if (mU<uBorde) { escribe(pU,uTinta); return; } discard; }
  mapa(p); float agua = gAgua, alto = gAlto, s = gS, raya = gRaya, gota = gGota; vec3 dir = normalize(gDir+1e-5);
  float r1 = ruido(p*6.+vec3(0,uT*.8,0)), r2 = ruido(p*15.-vec3(uT*.7));
  if (alto<.010 && gota>.02){ // superficie de la Tierra: solo se pintan los anillos de espuma y el contorno del brazo por delante
    if (mA<uBorde){ escribe(pA,uTinta); return; }
    float an = agua-.40-.10*(r1-.5)-.04*sin(uT*3.); if (abs(an)<.020 && r2>.34){ escribe(p,vec3(.86,.97,1.)); return; }
    float an2 = agua-.56-.12*(r1-.5)-.04*sin(uT*3.+1.); if (abs(an2)<.012 && r1>.48){ escribe(p,vec3(.70,.90,1.)); return; }
    discard;
  }
  vec2 e = vec2(.004,-.004); vec3 n = normalize(e.xyy*mapa(p+e.xyy)+e.yyx*mapa(p+e.yyx)+e.yxy*mapa(p+e.yxy)+e.xxx*mapa(p+e.xxx));
  float luz = dot(n,uSol)*.5+.5, filo = pow(1.-max(dot(n,-rd),0.),2.2);
  vec3 c = mix(uHondo,uMedio,smoothstep(.05,1.1,alto)); c = mix(c*.62,c*1.12,smoothstep(.22,.72,luz)); c = mix(c,uClaro,filo*.62);
  // Corriente: hebras claras que suben por el brazo, como la red de luz de una piscina.
  vec3 q = p-dir*dot(p,dir)*.72; q = q*5.2+dir*(-uT*1.7); float f = ruido(q)+.35*ruido(q*2.3); float red = smoothstep(.05,.015,abs(f-.66)); c = mix(c,uClaro,red*.8*(1.-smoothstep(.9,1.,s)*.55));
  if (raya<.03 && s>.9) c = uTinta; // línea entre dedos
  // Espuma: en la orilla del mar, en la cresta del brazo y salpicada.
  float orilla = smoothstep(.060,.040,alto+.05*(r1-.5)+.05*(r2-.5)); float cresta = smoothstep(.70,.75,r1*.55+r2*.3+.42*max(dot(n,uSol),0.)-.25*smoothstep(.45,.95,s)); 
  c = mix(c,vec3(.93,.99,1.),max(orilla,cresta*.95));
  vec3 m = normalize(uSol-rd); c = mix(c,vec3(1.),smoothstep(.965,.985,dot(n,m)));
  escribe(p,c);
}`;

const lin = (c) => new THREE.Color(c);
export function crearBrazoMar({ borde = 0.07 } = {}) {
  const v4 = (n) => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, -5));
  const u = { uBrazo: v4(N + 1), uDedos: v4(12), uPalma: new THREE.Vector4(), uNormal: V(), uBulto: new THREE.Vector4(), uGotas: v4(G), uCentro: V(), uMin: V(), uMax: V(), uSol: V(-0.5, 0.6, 0.6).normalize(), uHondo: lin('#1c73bd'), uMedio: lin('#2fa6ea'), uClaro: lin('#b5f0ff'), uTinta: lin(TINTA), uR: 1, uT: 0, uBorde: borde, uHay: 1, uPV: new THREE.Matrix4() };
  const uniforms = Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }]));
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, side: THREE.BackSide });
  const malla = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material); malla.frustumCulled = false;
  malla.onBeforeRender = (_r, _e, cam) => { u.uPV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); material.uniformsNeedUpdate = true; };
  const grupo = new THREE.Group(); grupo.add(malla);
  return {
    grupo,
    /**
     * centro y radio: la Tierra. base: dirección (unitaria) por donde sale del mar.
     * contacto: punto que toca la palma; normal: hacia dónde empuja; arriba: hacia dónde apuntan los dedos; curva: radio de lo que agarra.
     * estira 0 a 1: de nada a brazo entero. bulto 0 a 1: hinchazón del mar. sol: dirección de la luz. mano: tamaño de la mano.
     */
    actualizar({ t, centro, radio, base, contacto = null, normal = null, arriba = V(0, 1, 0), curva = 1.2, estira = 1, bulto = 0.4, grosor = 1, mano = 1, gotas = 1, sol = null }) {
      const B = centro.clone().addScaledVector(base, radio * 0.86), hay = contacto && estira > 0.02, puntos = [];
      uniforms.uT.value = t; uniforms.uR.value = radio; uniforms.uHay.value = hay ? 1 : 0; u.uCentro.copy(centro); if (sol) u.uSol.copy(sol).normalize();
      const alza = centro.clone().addScaledVector(base, radio - 0.62 + 0.62 * bulto); u.uBulto.set(alza.x, alza.y, alza.z, bulto > 0.01 ? 0.52 : -5); puntos.push(alza);
      if (hay) {
        const fin = contacto.clone().addScaledVector(normal, -0.13 * mano), L = fin.distanceTo(B), curvaB = new THREE.CubicBezierCurve3(B, B.clone().addScaledVector(base, L * 0.5), fin.clone().addScaledVector(normal, -L * 0.42), fin);
        for (let i = 0; i <= N; i += 1) {
          const s = i / N, p = curvaB.getPoint(s * estira), r = grosor * (0.185 + 0.36 * (1 - s) ** 2.6 + 0.022 * Math.sin(s * 15 - t * 7)) * (0.55 + 0.45 * estira); u.uBrazo[i].set(p.x, p.y, p.z, r); puntos.push(p);
        }
        const punta = puntos[puntos.length - 1], k = paso(estira, 0.72, 1), m = mano * lim(paso(estira, 0.35, 0.8)), dir = curvaB.getTangent(Math.max(0.01, estira)).lerp(normal, k).normalize();
        u.uNormal.copy(dir); u.uPalma.set(punta.x, punta.y, punta.z, 0.27 * m);
        const alto = arriba.clone().addScaledVector(dir, -arriba.dot(dir)).normalize(), lado = alto.clone().cross(dir), R = curva + 0.075, C = punta.clone().addScaledVector(dir, 0.13 * mano + curva);
        [[-0.52, 1], [0, 1.1], [0.52, 1], [1.62, 0.8]].forEach(([ang, largo], d) => {
          const uu = alto.clone().multiplyScalar(Math.cos(ang)).addScaledVector(lado, Math.sin(ang));
          [0.13, 0.4, 0.64].forEach((x, j) => { const al = x * largo * m / curva, p = C.clone().addScaledVector(dir, -Math.cos(al) * R).addScaledVector(uu, Math.sin(al) * R); u.uDedos[d * 3 + j].set(p.x, p.y, p.z, [0.12, 0.118, 0.1][j] * m); puntos.push(p); });
        });
      }
      for (let i = 0; i < G; i += 1) { // gotas que saltan del brazo y vuelven al mar
        const f = t / 0.95 + i * 0.381, q = f - Math.floor(f), o = hay ? u.uBrazo[2 + ((i * 5) % (N - 3))] : u.uBulto, a = i * 2.4 + Math.floor(f), vel = V(Math.cos(a), 0.55, Math.sin(a)).multiplyScalar(0.85), p = V(o.x, o.y, o.z).addScaledVector(vel, q).add(centro.clone().sub(V(o.x, o.y, o.z)).normalize().multiplyScalar(q * q * 0.9));
        u.uGotas[i].set(p.x, p.y, p.z, gotas > 0 ? 0.075 * gotas * Math.sin(Math.PI * Math.min(1, q * 1.15)) - 0.004 : -5); puntos.push(p);
      }
      const c3 = new THREE.Box3().setFromPoints(puntos).expandByScalar(1.1); u.uMin.copy(c3.min); u.uMax.copy(c3.max);
      c3.getCenter(malla.position); c3.getSize(malla.scale);
    },
  };
}
