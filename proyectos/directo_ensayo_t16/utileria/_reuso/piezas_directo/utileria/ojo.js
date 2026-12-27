// Globo ocular procedural con dos pupilas en un mismo iris (del video; nace del ojo de la muestra elegida).
// Las fibras del iris siguen las líneas de campo que nacen de las DOS pupilas, así cada una
// tiene su propio anillo muscular y las dos pertenecen visiblemente al mismo iris.
import * as THREE from 'three';

const VERTICE = /* glsl */ `
  varying vec3 vLocal; varying vec3 vMundo; varying mat3 vRot;
  void main() {
    vLocal = normalize(position);
    vRot = mat3(modelMatrix);
    vec4 m = modelMatrix * vec4(position, 1.0);
    vMundo = m.xyz;
    gl_Position = projectionMatrix * viewMatrix * m;
  }`;

export const GLSL_IRIS = /* glsl */ `
  #define TAU 6.2831853
  uniform vec4 uP1; uniform vec4 uP2;           // xy centro, z radio
  uniform vec3 uColExt; uniform vec3 uColMed; uniform vec3 uColInt; uniform vec3 uColAnillo;
  uniform float uAncho; uniform float uSuave; uniform float uAnillo; uniform float uLuz; uniform vec2 uDirLuz;
  uniform float uCoral; uniform float uGuia; uniform float uGuiaK;    // aro del músculo encendido · radio de la guía punteada
  float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
  float ruidoPer(float u, float n, float y){ float x=u*n; float i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
    float a=mod(i,n), b=mod(i+1.,n); float j=floor(y), g=fract(y); g=g*g*(3.-2.*g);
    return mix(mix(hh(vec2(a,j)+n),hh(vec2(b,j)+n),f),mix(hh(vec2(a,j+1.)+n),hh(vec2(b,j+1.)+n),f),g); }
  float fbm(vec2 p){ return ruido(p)*.55+ruido(p*2.1+7.)*.3+ruido(p*4.3+3.)*.15; }

  // p en unidades de radio de iris. Devuelve color; a = 1 dentro de una pupila.
  vec4 iris(vec2 p){
    vec2 a = p-uP1.xy, b = p-uP2.xy;
    float an1 = atan(a.y,a.x), an2 = atan(b.y,b.x);
    float r1 = uP1.z*(1.+.018*sin(an1*3.+1.)+.012*sin(an1*7.));
    float r2 = uP2.z*(1.+.025*sin(an2*2.+2.)+.015*sin(an2*5.));
    float d1 = length(a)-r1, d2 = length(b)-r2;
    float d = min(d1,d2);
    float u = (an1+an2)/TAU;
    float phi = .5*(log(length(a)+.02)+log(length(b)+.02));
    u += (fbm(p*5.)-.5)*.022;
    float f1 = ruidoPer(u,46.,phi*2.2);
    float f2 = ruidoPer(u,104.,phi*3.1+4.);
    float f3 = ruidoPer(u,230.,phi*4.+9.);
    float fib = f1*.42+f2*.36+f3*.22;
    float cresta = pow(1.-abs(2.*f2-1.),3.)*.6+pow(1.-abs(2.*f3-1.),4.)*.4;
    float r = length(p);
    float haciaBorde = clamp(d/(d+max(1.-r,.001)),0.,1.);
    vec3 c = mix(uColInt,uColMed,smoothstep(.10,.42,haciaBorde+(f1-.5)*.18));
    c = mix(c,uColExt,smoothstep(.45,.95,haciaBorde+(f1-.5)*.22));
    float contraste = mix(1.,.45,uSuave);
    c *= mix(1.,.34+1.25*fib,contraste);
    c += uColMed*cresta*.55*contraste*smoothstep(.02,.2,d);
    // criptas: huecos oscuros alargados por las fibras
    float cr = smoothstep(.66,.86,ruidoPer(u,23.,phi*3.+2.))*smoothstep(.12,.25,haciaBorde)*(1.-smoothstep(.6,.85,haciaBorde));
    c *= 1.-.5*cr*contraste;
    // surcos de contracción concéntricos al borde
    c *= 1.-.10*contraste*(1.-uSuave)*smoothstep(.55,.9,sin(r*46.+fbm(p*4.)*5.))*smoothstep(.55,.8,r);
    // anillo muscular propio de cada pupila
    float ancho = uAncho;
    float an = max(smoothstep(-.005,.012,d1)*(1.-smoothstep(ancho*.72,ancho*1.15,d1+(f2-.5)*.03)),
                   smoothstep(-.005,.012,d2)*(1.-smoothstep(ancho*.72,ancho*1.15,d2+(f2-.5)*.03)));
    vec3 colAn = uColAnillo*(.62+.65*f2)*(1.+.35*sin(d*190.)*(1.-uSuave)*.5);
    c = mix(c,colAn*mix(vec3(1.),.55+c*1.4,1.-uSuave),an*uAnillo);
    c *= 1.-.35*smoothstep(ancho*.9,ancho*1.2,d)*(1.-smoothstep(ancho*1.2,ancho*2.,d))*uAnillo;
    // la luz que entra por un lado enciende el lado contrario
    float opuesto = clamp(dot(p,-uDirLuz),-1.,1.);
    c *= (.62+.5*smoothstep(-.7,.9,opuesto))*uLuz;
    // aro limbal
    c *= mix(1.,.16,smoothstep(.80,1.,r));
    float aa = fwidth(d)*1.2+.004;
    float pup = 1.-smoothstep(-aa,aa,d);
    c *= mix(.45,1.,smoothstep(0.,.03,d));
    // aro coral: el músculo de cada pupila, trenzado como el cordón de la tela
    float ang = d1<d2 ? an1 : an2;
    float aro = smoothstep(.0,.014,d)*(1.-smoothstep(.062,.078,d));
    float hebra = .5+.5*sin(ang*22.+d*70.);
    float bulto = sqrt(max(0.,1.-pow((d-.036)/.042,2.)));
    c = mix(c,vec3(.96,.13,.065)*(.42+.55*bulto+.32*hebra*bulto),aro*uCoral);
    vec3 fondo = vec3(.0022,.0025,.004);
    vec3 q = mix(c,fondo,pup);
    // guía punteada: tamaño que tenía la pupila
    float dg = abs(length(a)-uGuia); float tr = smoothstep(.34,.42,abs(fract(an1/TAU*14.)-.5)*2.);
    q = mix(q,vec3(.05,.02,.01),(1.-smoothstep(.034,.046,dg))*tr*.75*uGuiaK);
    q = mix(q,vec3(1.35,1.3,1.1),(1.-smoothstep(.019,.027,dg))*tr*uGuiaK);
    return vec4(q,pup);
  }`;

const FRAGMENTO = /* glsl */ `
  varying vec3 vLocal; varying vec3 vMundo; varying mat3 vRot;
  uniform float uRIris; uniform vec3 uSol; uniform float uAmb; uniform vec3 uEscl; uniform float uVenas;
  uniform vec4 uParpado;   // x altura del borde superior, y inferior, z suavidad, w fuerza (medidas en la cabeza, no en el globo)
  uniform vec2 uMira;      // giro del globo: arriba o abajo, y a los lados
  uniform float uChispa;   // punto de luz que acompaña al iris cuando la ventana ya no se refleja
  uniform vec3 uVentana;   // dirección del reflejo grande
  uniform vec3 uLampara; uniform float uLampInt; uniform float uReflejo; uniform float uTiraLuces; uniform vec2 uVentTam; uniform float uSilueta; uniform sampler2D uRetrato;
  ${GLSL_IRIS}
  float caja(vec2 q, vec2 t, float s){ vec2 d=abs(q)-t; return 1.-smoothstep(-s,s,max(d.x,d.y)); }
  void main(){
    vec3 n = normalize(vLocal);
    vec3 N = normalize(vRot*n);
    vec3 V = normalize(cameraPosition-vMundo);
    vec3 Vl = normalize(transpose(vRot)*V);
    vec2 p0 = n.xy/uRIris;
    float r0 = length(p0);
    float frente = step(0.,n.z);
    // refracción: el iris queda por detrás de la córnea
    vec2 p = p0;
    float prof = .34*(1.-min(r0*r0,1.));
    p -= (Vl.xy/max(Vl.z,.35)-n.xy)*prof*.55;
    vec4 ir = iris(p);
    // esclerótica
    float dif = clamp(dot(N,normalize(uSol))*.55+.5,0.,1.);
    vec3 es = uEscl*(uAmb+(1.-uAmb)*dif);
    vec2 qv = n.xy*vec2(5.,9.); qv += (vec2(fbm(qv*1.3),fbm(qv*1.3+9.))-.5)*2.6;
    float ve = pow(1.-abs(2.*ruido(qv)-1.),14.)+.5*pow(1.-abs(2.*ruido(qv*2.2+5.)-1.),16.);
    float lejos = smoothstep(1.05,1.9,r0);
    es = mix(es,es*vec3(1.,.42,.36),clamp(ve*lejos*uVenas,0.,.7));
    es = mix(es,es*vec3(1.,.78,.72),lejos*.5*uVenas);
    es *= mix(.62,1.,smoothstep(.98,1.16,r0));
    es *= 1.-.20*smoothstep(.60,1.,abs(n.x))-.03*fbm(n.xy*6.); // más oscuro parecía gris
    float lim = smoothstep(.955,1.035,r0)*frente+(1.-frente);
    vec3 c = mix(ir.rgb,es,clamp(lim,0.,1.));
    // sombra de los párpados sobre el globo
    float ny = cos(uMira.x)*n.y-sin(uMira.x)*(cos(uMira.y)*n.z-sin(uMira.y)*n.x); // el globo gira; el párpado que da sombra, no
    float som = smoothstep(0.,uParpado.z,uParpado.x-ny)*mix(.72,1.,smoothstep(0.,uParpado.z*.5,ny-uParpado.y));
    c *= mix(1.,.22+.78*som,uParpado.w);
    // reflejos en la córnea (más curva que el globo)
    float enC = (1.-smoothstep(.9,1.15,r0))*frente;
    vec3 nc = normalize(mix(n,normalize(vec3(n.xy*1.55,n.z)),enC));
    vec3 R = reflect(-V,normalize(vRot*nc));
    vec3 W = normalize(uVentana); vec3 ux = normalize(cross(vec3(0.,1.,0.),W)); vec3 uy = cross(W,ux);
    vec2 q = vec2(dot(R,ux),dot(R,uy));
    float vis = step(0.,dot(R,W));
    float ven = caja(q,uVentTam,.02)*(1.-.92*caja(q,vec2(.014,.5),.006))*(1.-.92*caja(q-vec2(0.,.03),vec2(.5,.014),.006));
    ven *= 1.-min(1.,uChispa*1.6)*smoothstep(-.20,0.,uMira.x); // de lado o hacia abajo caería en el borde del iris y se vería doblado: queda la chispa
    if(uSilueta>.001){ // reflejo entero sobre la córnea, por encima de las pupilas: el retrato real de quien lo mira
      vec2 w = (n.xy-uVentTam)/vec2(.265,.215); float r = 1.-smoothstep(.93,1.,pow(pow(abs(w.x),4.)+pow(abs(w.y),4.),.25));
      vec3 x = max(texture2D(uRetrato,w*.5+.5).rgb,0.)*.42; // la textura es lineal: se le aplica la misma curva de cine que a la escena
      vec3 y = pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));
      y = pow(clamp(mix(vec3(dot(y,vec3(.3,.59,.11))),y,1.5),0.,1.),vec3(1.25)); ven *= 1.-uSilueta; c = mix(c,y,r*frente*uSilueta*.95); }
    vec3 brillo = vec3(.78,.9,1.)*ven*vis*uReflejo;
    // luces de techo de un pasillo de hospital
    if(uTiraLuces>.001){ for(int i=0;i<4;i++){ float k=float(i); float e=1./(1.+k*.75);
      brillo += vec3(.85,.95,1.)*caja(q-vec2(.0,-.34+.30*(1.-e)*1.5),vec2(.17*e,.035*e),.012)*vis*uTiraLuces; } }
    float la = dot(R,normalize(uLampara));
    brillo += vec3(1.,.96,.86)*(smoothstep(.985,.992,la)*2.2+smoothstep(.90,1.,la)*.22)*uLampInt;
    float ch = 1.-smoothstep(.13,.17,length((p0-vec2(-.30,.30))*vec2(1.,1.1))); brillo += vec3(1.,.98,.94)*ch*frente*uChispa;
    float fres = pow(1.-clamp(dot(N,V),0.,1.),3.);
    c += brillo*(.55+.45*enC)+vec3(.5,.62,.75)*fres*.10;
    gl_FragColor = vec4(c,1.);
  }`;

const V = (x) => ({ value: x });
const col = (h) => new THREE.Color(h);

export function uniformesIris(o = {}) {
  return {
    uP1: V(new THREE.Vector4(-0.27, 0.05, 0.25, 0)), uP2: V(new THREE.Vector4(0.36, -0.10, 0.18, 0)),
    uColExt: V(col(o.ext || '#2f6f86')), uColMed: V(col(o.med || '#6fb4bd')), uColInt: V(col(o.int || '#c98f3c')), uColAnillo: V(col(o.anillo || '#e0a64e')),
    uAncho: V(o.anchoAnillo ?? 0.105), uSuave: V(o.suave ?? 0), uAnillo: V(o.fuerzaAnillo ?? 0.85), uLuz: V(1), uDirLuz: V(new THREE.Vector2(-0.5, 0.7)), uCoral: V(0), uGuia: V(0), uGuiaK: V(0),
  };
}

export function crearGlobo({ radio = 1, rIris = 0.5, venas = 1, ...o } = {}) {
  const uniforms = {
    ...uniformesIris(o),
    uRIris: V(rIris), uSol: V(new THREE.Vector3(-0.4, 0.8, 0.9)), uAmb: V(0.62), uEscl: V(col(o.esclera || '#e9e4de')), uVenas: V(venas),
    uParpado: V(new THREE.Vector4(1, -1, 0.3, 0)), uMira: V(new THREE.Vector2()), uChispa: V(0), uVentana: V(new THREE.Vector3(-0.55, 0.62, 0.75)),
    uLampara: V(new THREE.Vector3(0.4, 0.1, 1)), uLampInt: V(0), uReflejo: V(1), uTiraLuces: V(0), uVentTam: V(new THREE.Vector2(0.2, 0.27)), uSilueta: V(0), uRetrato: V(null),
  };
  const malla = new THREE.Mesh(new THREE.SphereGeometry(radio, 96, 72), new THREE.ShaderMaterial({ uniforms, vertexShader: VERTICE, fragmentShader: FRAGMENTO }));
  /** contraccion 0 = penumbra (grandes) · 1 = mucha luz (chiquitas). Las dos se mueven juntas. */
  const pupilas = (contraccion) => {
    const k = 1 - 0.5 * contraccion;
    uniforms.uP1.value.z = 0.27 * k;
    uniforms.uP2.value.z = 0.2 * k;
  };
  pupilas(0.2);
  return { malla, u: uniforms, pupilas };
}
