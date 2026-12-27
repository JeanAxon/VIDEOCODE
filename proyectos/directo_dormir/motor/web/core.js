import * as T from 'three';
export const v3=(x,y,z)=>new T.Vector3(x,y,z);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
export const G={}; export let HM;
export async function load(){
  const man=await (await fetch('m/man.json')).json(); HM=await (await fetch('m/hm.json')).json();
  await Promise.all(Object.entries(man).map(async([n,[nv,nt]])=>{const b=await (await fetch(`m/${n}.bin`)).arrayBuffer();const g=new T.BufferGeometry();
    ['position','normal','color'].forEach((k,i)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(b,i*nv*12,nv*3),3)));
    g.setIndex(new T.BufferAttribute(new Uint32Array(b,nv*36,nt*3),1));g.computeBoundingSphere();G[n]=g}));
}
export const mat=(o={})=>new T.MeshStandardMaterial({roughness:.55,...o});
export const vm=(o={})=>mat({vertexColors:true,...o});
export function mesh(g,m,p,parent,sh=true){const o=new T.Mesh(g,m);if(p)o.position.set(...p);if(parent)parent.add(o);o.castShadow=o.receiveShadow=sh;return o}
function hz(k,x,y){const H=HM[k];let i=cl((x+.7)/1.4*70,0,69.99),j=cl((y+1.05)/1.8*90,0,89.99);const a=i|0,b=j|0;i-=a;j-=b;
  const f=(q,w)=>Math.max(H[q][w],-.2);return (f(b,a)*(1-i)+f(b,a+1)*i)*(1-j)+(f(b+1,a)*(1-i)+f(b+1,a+1)*i)*j}
// malla dinámica de anillos
class Rings{constructor(n,m,mt,par,closed=true){this.n=n;this.m=m;const g=this.g=new T.BufferGeometry();this.p=new Float32Array(n*(m+1)*3);g.setAttribute('position',new T.BufferAttribute(this.p,3));
  const ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,a+1,b,b,a+1,b+1)}g.setIndex(ix);this.o=mesh(g,mt,null,par);this.o.frustumCulled=false}
  set(i,j,x,y,z){const k=(i*(this.m+1)+j)*3;this.p[k]=x;this.p[k+1]=y;this.p[k+2]=z}
  done(seam=true){this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();
    if(seam){const N=this.g.attributes.normal;for(let i=0;i<this.n;i++){const a=i*(this.m+1),b=a+this.m;const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}}
  tube(P,R,flat=1){const f=v3(0,0,0),a=v3(0,0,0),b=v3(0,0,0);let ref=v3(0,0,1);for(let i=0;i<this.n;i++){f.copy(P[Math.min(i+1,this.n-1)]).sub(P[Math.max(i-1,0)]).normalize();
     a.crossVectors(ref,f).normalize();b.crossVectors(f,a).normalize();ref=b.clone();for(let j=0;j<=this.m;j++){const t=j/this.m*6.28318,c=Math.cos(t)*R[i],s=Math.sin(t)*R[i]*flat;this.set(i,j,P[i].x+a.x*c+b.x*s,P[i].y+a.y*c+b.y*s,P[i].z+a.z*c+b.z*s)}}this.done()}
}
export const FACE={lx:0,ly:0,lid:.72,low:.12,tilt:0,bi:0,bo:0,bl:0,br:0,mw:.2,sm:0,op:0,mx:0,teeth:1,yaw:0,pitch:0,roll:0,blink:1};
export class Char{
  constructor(kind,o={}){this.k=kind;const w=this.w=kind=='W';const s=this.g=new T.Group();this.b=new T.Group();s.add(this.b);
    const sk=this.skin=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.48,color:o.tint||0xffffff,sheen:.35,sheenRoughness:.5,sheenColor:new T.Color(1,.35,.25)});
    const base=(w?[.90,.63,.47]:[.74,.47,.32]).map(x=>x**2.2);this.flat=new T.MeshStandardMaterial({roughness:.5,color:new T.Color(...base).multiply(new T.Color(o.tint||0xffffff))});
    this.cloth=vm({roughness:.72,...(o.cloth?{color:o.cloth}:{})});
    mesh(w?G.skinW:G.skinM,sk,null,this.b);mesh(w?G.dress:(o.vest?G.shirtV:G.shirtM),this.cloth,null,this.b);
    if(!w)for(let i=0;i<5;i++)mesh(new T.SphereGeometry(.045,12,8),mat({color:o.vest?0x111111:0x3a1c0a,roughness:.3}),[0,-2.32-i*.5,.41+Math.min(i,1)*.035],this.b).scale.z=.5;
    if(o.vest){const m=mat({color:0xc01040});for(const q of[-1,1]){const c=mesh(new T.ConeGeometry(.14,.3,4),m,[q*.15,-1.98,.40],this.b);c.rotation.z=q*1.57;c.scale.z=.5}}
    const h=this.h=new T.Group();h.position.set(0,-1.36,-.15);this.b.add(h);const f=this.f=new T.Group();f.position.set(0,1.0,.15);h.add(f);
    const hd=w?'headW':'headM';this.hd=hd;mesh(G[hd],sk,null,f);
    const hair=vm({roughness:.42,color:o.hair||0xffffff});
    if(!o.bald)mesh(w?G.hairW:G.hairM,hair,null,f);if(!w&&o.beard!==0)mesh(G.beard,vm({roughness:.75,color:o.hair||0xffffff}),null,f);if(o.must)mesh(G.must,hair,null,f);
    this.eyes=[-1,1].map(q=>{const e=new T.Group();e.position.set(q*.33,.09,.565);f.add(e);const r=.232;const E={q,e};
      E.ball=new T.Group();e.add(E.ball);mesh(new T.SphereGeometry(r,32,24),mat({color:0xf4f0ee,roughness:.18}),null,E.ball,false);
      const cap=(a,rr,c,ro)=>{const g=new T.SphereGeometry(rr,32,10,0,6.2832,0,a);g.rotateX(Math.PI/2);return mesh(g,mat({color:c,roughness:ro}),null,E.ball,false)};
      cap(.50,r*1.006,w?0x0d2a14:0x1a0a04,.2);cap(.45,r*1.012,w?0x3f7a35:0x6b3512,.15);cap(.25,r*1.02,0x050304,.1);
      const hl=mesh(new T.SphereGeometry(.03,10,8),new T.MeshBasicMaterial({color:0xffffff}),[-.07,.085,.215],E.ball,false);hl.scale.z=.4;E.hl=hl;
      const lidm=w?this.flat.clone():this.flat;if(w)lidm.color.multiply(new T.Color(.82,.62,.72));
      const lid=(up)=>{const L=new T.Group();e.add(L);const g=new T.SphereGeometry(r*(up?1.075:1.035),32,14,0,6.2832,0,Math.PI/2);if(!up)g.rotateX(Math.PI);const m=mesh(g,up?lidm:this.flat,null,L);m.material.side=T.DoubleSide;
        const t=new T.TorusGeometry(r*1.085,up?(w?.021:.013):.006,8,28,Math.PI*.92);t.rotateX(Math.PI/2);t.rotateY(-.04*Math.PI);mesh(t,mat({color:up?0x090507:(w?0x7a4030:0x54301c)}),null,L,false);
        if(up&&w)for(let i=0;i<5;i++){const a=.28+i*.20;const c=new T.ConeGeometry(.013,.10,6);c.translate(0,.05,0);const M=mesh(c,mat({color:0x090507}),[q*Math.cos(a)*r*1.09,0,Math.sin(a)*r*1.09],L,false);M.lookAt(v3(0,0,0));
          const dir=v3(q*Math.cos(a),.75,Math.sin(a)*.9).normalize();M.quaternion.setFromUnitVectors(v3(0,1,0),dir)}
        return L};
      E.up=lid(1);E.lo=lid(0);E.brow=new Rings(10,8,mat({color:w?0x1a0806:(o.brow||0x080505),roughness:.8}),f);return E});
    if(w)for(const q of[-1,1]){const r=mesh(new T.TorusGeometry(.17,.022,10,32),mat({color:0xffc040,metalness:1,roughness:.22}),[q*.87,-.42,-.02],f);r.rotation.y=1.2*q}
    const lipc=w?0xa80f2c:(o.lip||0x7a3527);this.lipU=new Rings(25,8,mat({color:lipc,roughness:w?.28:.5}),f);this.lipL=new Rings(25,8,this.lipU.o.material,f);
    this.inn=new Rings(8,24,mat({color:0x2a0408,roughness:.6,side:T.DoubleSide}),f);this.tee=new Rings(5,24,mat({color:0xf7f3ee,roughness:.25,side:T.DoubleSide}),f);
    const armM=w?this.flat:(o.vest?mat({color:0xd9d7dd,roughness:.7}):mat({color:o.cloth?new T.Color(.852,.349,.0094).multiply(new T.Color(o.cloth)):new T.Color(.852,.349,.0094),roughness:.72}));
    this.arms=[-1,1].map(q=>{const A={q};A.t=new Rings(28,16,armM,this.b);A.h=new T.Group();this.b.add(A.h);A.in=new T.Group();A.h.add(A.in);A.in.scale.set(-q*1.0,1,1);A.in.scale.multiplyScalar(w?.92:1.12);
      A.ms={};for(const n of['open','relax','grip','fist','point','pinch']){const m=mesh(G['h_'+n],new T.MeshStandardMaterial({vertexColors:true,color:this.flat.color,roughness:.5,side:T.DoubleSide}),null,A.in);m.visible=false;A.ms[n]=m}
      A.cuff=w?null:mesh(new T.CylinderGeometry(.185,.20,.2,20),armM,[0,-.10,0],A.h);A.prop=new T.Group();A.h.add(A.prop);return A});
    this.pose({})}
  pose(P){const f={...FACE,...P},w=this.w;this.h.rotation.set(-f.pitch,f.yaw,f.roll,'YXZ');
    this.h.position.y=-1.36+(f.hy||0);
    for(const E of this.eyes){const q=E.q;E.ball.rotation.set(-f.ly*.5,f.lx*.55,0);E.hl.position.set(-.07,.085,.212);
      const op=cl(f.lid*f.blink),bl=q<0?f.bl:f.br;const tilt=f.tilt*q;
      E.up.rotation.set(lerp(.42,-.95,op),0,tilt,'ZXY');E.lo.rotation.set(lerp(-.30,.62,1-cl(f.low+(.55*(1-f.blink)))),0,-tilt*.4,'ZXY');
      const P=[],R=[];for(let i=0;i<10;i++){const u=i/9,x=q*(.13+u*(w?.46:.47));const y=.40+f.bi*(1-u)*(1-u)+f.bo*u*u+bl+.085*Math.sin(u*2.6)*(w?1.15:.7)-.05*u*u;P.push(v3(x,y,hz(this.hd,x,Math.min(y,.7))+.012-(u>.8?(u-.8)*.1:0)));R.push((w?.034:.052)*Math.sin((.18+.82*(1-u)*.9+.05)*2.2)*(u>.9?.6:1))}
      E.brow.tube(P,R,.6)}
    // boca
    const y0=-.545,W=f.mw,N=25,op=f.op,up=[],lo=[];const cy=u=>y0+f.sm*(u*u-.35)*.5+(f.sk||0)*u*.06;const pr=u=>Math.sqrt(Math.max(0,1-u*u));
    const U=[],L=[],Ru=[],Rl=[];for(let i=0;i<N;i++){const u=-1+2*i/(N-1),x=f.mx+W*u;const a=cy(u)+op*.35*pr(u)*(1-.5*cl(f.sm*3)),b=cy(u)-op*.65*pr(u)*(1+.3*cl(f.sm*3));up.push(a);lo.push(b);
      const bow=1-.28*Math.exp(-((u/.13)**2)); const ru=(w?.043:.026)*Math.pow(pr(u),.7)*bow+.004,rl=(w?.05:.034)*Math.pow(pr(u),.8)+.004;const z=(y)=>hz(this.hd,x,y)+(w?.005:.02+op*.2);
      U.push(v3(x,a+ru*.6,z(a)));L.push(v3(x,b-rl*.6,z(b)));Ru.push(ru);Rl.push(rl)}
    const flat=.75;this.lipU.tube(U,Ru,flat);this.lipL.tube(L,Rl,flat);
    const vis=op>.012;this.inn.o.visible=this.tee.o.visible=vis;this.tee.o.visible=vis&&f.teeth>0;
    if(vis){for(let j=0;j<N;j++){const u=-1+2*j/(N-1),x=f.mx+W*u;for(let i=0;i<8;i++){const y=lerp(up[j],lo[j],i/7);this.inn.set(i,j,x,y,hz(this.hd,x,y)+(w?.012:.030+op*.2))}
        const tb=lerp(up[j],lo[j],cl(.42*f.teeth*pr(u*.98)));for(let i=0;i<5;i++){const y=lerp(up[j]+.01,tb,i/4);this.tee.set(i,j,x*1,y,hz(this.hd,x,y)+(w?.02:.038+op*.2))}}this.inn.done(false);this.tee.done(false)}
    this.arms.forEach((A,i)=>{const a=(i==0?P.ar:P.al)||{};this.arm(A,a)})}
  arm(A,a){const w=this.w,q=A.q,S=w?v3(q*.72,-2.03,-.25):v3(q*.97,-2.14,-.25),l1=w?1.05:1.18,l2=w?1.0:1.1;const Wp=a.p?v3(...a.p):v3(q*(w?.75:.95),-3.35,.75);
    let d=Wp.clone().sub(S),L=Math.min(d.length(),(l1+l2)*.995);d.normalize();const W=S.clone().addScaledVector(d,L);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
    const pole=a.e?v3(...a.e):v3(q*.7,-1,-.25);pole.addScaledVector(d,-pole.dot(d)).normalize();const E=S.clone().addScaledVector(d,x).addScaledVector(pole,h);
    const P=[],R=[];for(let i=0;i<28;i++){const t=i/27;const c=t<.5?S.clone().lerp(E,t*2):E.clone().lerp(W,(t-.5)*2);const k=Math.exp(-(((t-.5)/.09)**2))*.13;const mid=S.clone().add(W).multiplyScalar(.5);c.lerp(mid,k);P.push(c);
      R.push(w?(t<.5?lerp(.205,.155,t*2)+.012*Math.sin(t*6.28):lerp(.158,.105,(t-.5)*2)+.015*Math.sin((t-.5)*6.28)):(t<.5?lerp(.31,.235,t*2):lerp(.235,.18,(t-.5)*2))+.012*Math.sin(t*46)*(1-Math.abs(t-.5)))}
    A.t.tube(P,R);const f=a.f?v3(...a.f).normalize():W.clone().sub(E).normalize();let n=a.n?v3(...a.n):v3(-q,0,.2);n.addScaledVector(f,-n.dot(f)).normalize();const X=v3(0,0,0).crossVectors(f,n);
    A.h.position.copy(W);A.h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,f,n));if(A.cuff)A.cuff.visible=true;for(const k in A.ms)A.ms[k].visible=k==(a.h||'relax')}
}
