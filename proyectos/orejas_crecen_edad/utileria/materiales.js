// Materiales de Julián: piel con poro fino y luz que la atraviesa, pelo, tela de punto y ojos.
import * as THREE from 'three';
const RUIDO = `
float az(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ru(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z); }
const mat3 GI=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);`;
// Celdas al azar: distancia a las dos más cercanas, hacia dónde queda cada una y un número propio. Una sola pasada da relieve y pendiente.
const CELDAS = `
vec3 az3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
vec2 celdas(vec3 p, out vec3 g1, out vec3 g2, out float id){ vec3 i=floor(p), f=fract(p); float a=9.,b=9.; g1=vec3(0.); g2=vec3(0.); vec3 c=vec3(0.);
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 o=vec3(float(x),float(y),float(z)); vec3 r=o+az3(i+o)-f; float d=dot(r,r); if(d<a){ b=a; g2=g1; a=d; g1=r; c=i+o; } else if(d<b){ b=d; g2=r; } }
  a=sqrt(a); b=sqrt(b); g1/=-max(a,1e-3); g2/=-max(b,1e-3); id=az3(c+7.).x; return vec2(a,b); }
// Ondulación suave y arrugas finas a lo ancho (frente, cuello, párpados, dedos).
float arrugas(vec3 p){ vec3 q=vec3(p.x*1.1,p.y*7.5,p.z*1.1)+vec3(0.,1.7*ru(p*1.9),0.); float r=1.-abs(2.*ru(q)-1.); return -pow(r,7.); }
float estrias(vec3 p){ float r=1.-abs(2.*ru(vec3(p.x*1.5,p.y*2.2,p.z*13.)+.6*ru(p*4.))-1.); return -pow(r,4.); }
vec3 gLisa; float gFino;`;
// La luz entra en la piel: el rojo casi no ve el poro (viaja más), el azul sí; rodea los bordes y atraviesa lo delgado de la oreja. El brillo sí ve cada poro.
const LUCES = CELDAS + THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );', `vec3 env = vec3(.26,.10,.06); vec3 caras = vec3( dot( normalize(mix(gLisa,geometryNormal,.22)), directLight.direction ), dot( normalize(mix(gLisa,geometryNormal,.5)), directLight.direction ), dot( normalize(mix(gLisa,geometryNormal,.62)), directLight.direction ) );
  vec3 rodea = pow( saturate( ( caras + env ) / ( 1. + env ) ), vec3(1.12) ) * directLight.color; reflectedLight.directDiffuse += rodea * diffuseBRDF * ( 1.0 - F );
  reflectedLight.directDiffuse += gFino * vec3(.36,.075,.035) * pow( saturate( .25 - .9*dot( gLisa, directLight.direction ) ), 1.3 ) * directLight.color * RECIPROCAL_PI;`);
const INICIO = THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*\)) : 1\.0;/, 'if ( directLight.visible && receiveShadow ) { float som = mix( 1., clamp( $1, 0., 1. ), smoothstep( -.05, .22, dot( geometryNormal, directLight.direction ) ) ); directLight.color *= pow( vec3(som), vec3(.62,1.05,1.2) ); }');
// Uña: rectángulo de esquinas redondas en sus propias coordenadas, con media luna tenue, borde libre fino y sombra en el surco.
const UNAS = `{ vec2 c=vec2(vUna.x-.16, vUna.y); vec2 m=vec2(.74,.62); float r=.46; vec2 k=abs(c)-m+r; float d=length(max(k,0.))+min(max(k.x,k.y),0.)-r; float w=fwidth(d)+.012; float dentro=1.-smoothstep(-w,w,d);
  vec3 plato=mix(vec3(.47,.225,.175), vec3(.55,.33,.27), .5*(1.-smoothstep(-.42,-.26,vUna.x-.35*vUna.y*vUna.y))); plato=mix(plato, vec3(.55,.40,.29), .55*smoothstep(.78,.84,vUna.x+.16*vUna.y*vUna.y)); plato*=.94+.08*ru(vec3(vUna.y*16.,vUna.x*1.2,3.));
  diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(.62,.45,.40),vec3(1.),smoothstep(0.,.13,d)), plato*mix(.72,1.,smoothstep(0.,-.12,d)), dentro); brilla=mix(brilla,.4,dentro); }`;
/**
 * Piel. Cada punto trae `zona`: [poro (negativo = labio), barba, delgadez, arruga fina]. `unas`: dibuja las uñas de la mano.
 * El grano se mide en milímetros reales: poro cada 1 mm solo en nariz, mejilla y mentón; red fina de 0,4 mm en lo demás.
 */
export function piel({ poro = 1, unas = false } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, specularIntensity: 0.6 });
  m.customProgramCacheKey = () => `piel_${poro}_${unas}`; // sin esto, la mano reutiliza el programa sin uñas
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 base; attribute vec4 zona; varying vec3 vLoc; varying vec4 vZona;${unas ? 'attribute vec2 una; varying vec2 vUna;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvLoc = base; vZona = zona;${unas ? 'vUna = una;' : ''}`);
    const COLOR = poro ? `{ vec3 p=vLoc; float fw=length(fwidth(p)); float pz=max(vZona.x,0.); float labio=max(-vZona.x,0.); float id, id2; vec3 a1,a2,b1,b2; id2=.5;
  float A=9.5; vec2 c=celdas(p*A+.35*ru(p*5.),a1,a2,id); float vA=1.-smoothstep(.45,.95,fw*A); float R=mix(.17,.30,id); hoyo=exp(-pow(c.x/R,2.))*pz*vA; gRel+=2.*c.x/(R*R)*hoyo*a1*R*.42;
  float B=23.; float vB=1.-smoothstep(.3,.75,fw*B); if(vB>.01){ vec2 e=celdas(GI*p*B,b1,b2,id2); float k=e.y-e.x; float zurco=exp(-pow(k/.16,2.)); gRel+=transpose(GI)*(2.*k/.0256*zurco*(b2-b1))*.020*vB*(.35+.9*ru(p*3.7))*(.75+.25*vZona.w)*(1.-labio); hoyo+=.25*zurco*vB*vZona.w; }
  { float e=.012; float w=vZona.w*(1.-smoothstep(.35,.9,fw*7.5)); float q0=arrugas(p); vec3 g=vec3(arrugas(p+vec3(e,0,0))-q0,arrugas(p+vec3(0,e,0))-q0,arrugas(p+vec3(0,0,e))-q0)/e; gRel+=g*.0075*w*smoothstep(.25,.8,ru(p*1.3+3.)); hoyo-=.10*q0*w; }
  if(labio>.02){ float e=.01; float q0=estrias(p); vec3 g=vec3(estrias(p+vec3(e,0,0))-q0,estrias(p+vec3(0,e,0))-q0,estrias(p+vec3(0,0,e))-q0)/e; gRel+=g*.012*labio; hoyo-=.5*q0*labio; }
  // Color a varias escalas: sangre, zonas amarillas y azuladas, pecas, poro oscuro y raíz de la barba.
  float sangre=.42*ru(p*.9+2.)+.33*ru(GI*p*2.7)+.25*ru(GI*GI*p*8.); sangre=smoothstep(.34,.70,sangre); diffuseColor.rgb*=mix(vec3(1.03,1.05,1.03),vec3(1.0,.87,.845),sangre);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.97,1.03),smoothstep(.5,.8,ru(p*1.3+11.))*.8); diffuseColor.rgb*=.93+.14*ru(GI*p*17.);
  float peca=smoothstep(.70,.90,ru(GI*p*2.6+5.)*.7+ru(p*6.)*.3); diffuseColor.rgb*=mix(vec3(1.),vec3(.87,.79,.74),peca*(1.-labio));
  float venita=pow(1.-abs(2.*ru(GI*p*5.3+1.5*ru(p*3.))-1.),12.); diffuseColor.rgb*=mix(vec3(1.),vec3(.96,.74,.72),venita*max(.55*smoothstep(.35,.8,pz),.7*vZona.z));
  diffuseColor.rgb*=1.-vec3(.30,.42,.45)*clamp(hoyo,0.,1.)*.75;
  float raiz=smoothstep(.30,.16,c.x)*step(.25,id)*vA; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.075,.075),vZona.y*(.34*raiz*(.5+id2)+.11)); seco=ru(p*2.2+8.)*.6+ru(GI*p*11.)*.4; gFino=vZona.z; }` : 'gFino=0.;';
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLoc; varying vec4 vZona;${unas ? 'varying vec2 vUna;' : ''}${RUIDO}`)
      .replace('#include <color_fragment>', `float brilla = vColor.a; float hoyo=0.; float seco=.5; vec3 gRel=vec3(0.); diffuseColor.rgb *= vColor.rgb*vColor.rgb; ${COLOR}${unas ? UNAS : ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix( roughness*(.80+.42*seco)+.10*clamp(hoyo,0.,1.), .26, brilla );`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
gLisa=normal; { float freno=1.-smoothstep(.3,.7,brilla)*${unas ? '1.' : '0.'}; normal=normalize(normal-freno*(viewMatrix*vec4(gRel,0.)).xyz); }`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\nmaterial.specularF90 *= .5; { float q=smoothstep(.001,.03,dot(diffuseColor.rgb,vec3(.333)))*(1.-.7*clamp(hoyo,0.,1.))*mix(1.25,.55,seco); material.specularColor*=q; material.specularF90*=q; }`)
      .replace('#include <lights_physical_pars_fragment>', LUCES).replace('#include <lights_fragment_begin>', INICIO)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= vec3(.86,.72,.67); reflectedLight.indirectSpecular *= .45;'); // en sombra la piel se ve más roja, no gris
  };
  return m;
}
export function pelo() {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, specularIntensity: 0.55, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;').replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; return m;
}
export function tela() {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.92, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color('#6f94cf') });
  m.onBeforeCompile = (s) => { // punto liso: columnas de «V»
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 base; varying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = base;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLoc;${RUIDO}
float punto(vec3 p){ float c=(p.z+p.x*.55)*3.4; float f=abs(fract(c)-.5)*2.; float v=sin((p.y*3.6+f*.42)*6.2832); return (1.-f*f)*.7+v*.35*f+.25*ru(p*14.); }`).replace('#include <color_fragment>', 'float pt=punto(vLoc); diffuseColor.rgb *= vColor.rgb*vColor.rgb*(.72+.36*pt);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float e=.02; vec3 gr=vec3(punto(vLoc+vec3(e,0,0))-pt,punto(vLoc+vec3(0,e,0))-pt,punto(vLoc+vec3(0,0,e))-pt)/e; normal=normalize(normal-.05*(viewMatrix*vec4(gr,0.)).xyz); }');
  }; return m;
}
export function texturaIris() {
  const N = 512; const c = document.createElement('canvas'); c.width = N; c.height = N; const g = c.getContext('2d'); const q = (i) => { const s = Math.sin(i * 78.233) * 43758.5453; return s - Math.floor(s); }; g.fillStyle = '#b8a99b'; g.fillRect(0, 0, N, N); g.translate(N / 2, N / 2); const R = N * 0.455;
  const f = g.createRadialGradient(0, 0, 0, 0, 0, R); f.addColorStop(0, '#5a3820'); f.addColorStop(0.5, '#4a2e1a'); f.addColorStop(0.8, '#331e10'); f.addColorStop(0.92, '#1c110b'); f.addColorStop(1, 'rgba(60,45,38,0)'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  for (let i = 0; i < 420; i += 1) { const a = q(i) * Math.PI * 2; const r0 = R * (0.36 + 0.12 * q(i + 500)); const r1 = R * (0.6 + 0.3 * q(i + 900)); g.strokeStyle = q(i + 77) > 0.45 ? `rgba(172,116,60,${0.1 + 0.25 * q(i + 3)})` : `rgba(30,15,6,${0.15 + 0.25 * q(i + 3)})`; g.lineWidth = 0.8 + 1.8 * q(i + 11); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a + 0.05 * (q(i + 5) - 0.5)) * r1, Math.sin(a + 0.05 * (q(i + 5) - 0.5)) * r1); g.stroke(); }
  const p = g.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 0.4); p.addColorStop(0, '#050303'); p.addColorStop(1, 'rgba(10,5,3,0)'); g.fillStyle = p; g.beginPath(); g.arc(0, 0, R * 0.4, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Blanco del ojo: ni blanco ni liso; rosado hacia las esquinas y con venitas que se afinan hacia el iris. */
export function texturaBlanco() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'); const q = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }; g.fillStyle = '#cfc2b4'; g.fillRect(0, 0, 2048, 1024);
  for (const l of [0, 1]) { const X = (u) => (l ? 2048 - u * 2048 : u * 2048); const d = g.createLinearGradient(X(0.07), 0, X(0.2), 0); d.addColorStop(0, 'rgba(176,88,72,0)'); d.addColorStop(1, 'rgba(176,88,72,.55)'); g.fillStyle = d; g.fillRect(l ? 1536 : 0, 0, 512, 1024);
    for (let i = 0; i < 46; i += 1) { let u = 0.21; let v = 0.5 + 0.2 * (q(i + l * 90) - 0.5) * 2; const fin = 0.085 + 0.07 * q(i + 200 + l * 90); let k = 0; g.strokeStyle = `rgba(170,52,44,${0.18 + 0.3 * q(i + 300)})`; while (u > fin && k < 40) { const u1 = u - 0.004; const v1 = v + 0.012 * (q(i * 41 + k * 7 + l) - 0.5); g.lineWidth = 0.6 + 2.2 * (u - fin) / 0.12; g.beginPath(); g.moveTo(X(u), v * 1024); g.lineTo(X(u1), v1 * 1024); g.stroke(); u = u1; v = v1; k += 1; } } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
