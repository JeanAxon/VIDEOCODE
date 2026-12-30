// Ayudas de forma para construir piezas. Al importarse no hace nada: vale en escenas.js, en utileria/ y en otro video.
//   mesh(geo, material, [x, y, z], padre) · mat({ color }) · lathe([[radio, y], ...], material, pos, padre)
//   rr(ancho, alto, fondo, radio) · cvt(w, h, dibujar) textura de lienzo · glow(pos, color, tam, padre)
import * as T from 'three';
export const v3=(x,y,z)=>new T.Vector3(x,y,z);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
export const mat=(o={})=>new T.MeshStandardMaterial({roughness:.55,...o});
export const vm=(o={})=>mat({vertexColors:true,...o});
export function mesh(g,m,p,parent,sh=true){const o=new T.Mesh(g,m);if(p)o.position.set(...p);if(parent)parent.add(o);o.castShadow=o.receiveShadow=sh;return o}
export const cvt=(cw,ch,f)=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;f(c.getContext('2d'),cw,ch);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.c=c;t.f=f;return t};
let GT;
export const glow=(p,c,s,par,op=.6)=>{GT=GT||cvt(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.5)');g.addColorStop(.5,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  const o=new T.Sprite(new T.SpriteMaterial({map:GT,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));o.position.set(...p);o.scale.setScalar(s);par.add(o);o.op=op;return o};
export const rr=(w,h,d,r=.08)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+a)/w,(p.getY(i)+b)/h);return g};
export const lathe=(pts,m,p,par,sh=true)=>mesh(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),40),m,p,par,sh);
