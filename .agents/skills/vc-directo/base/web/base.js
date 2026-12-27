import * as T from 'three';
import {v3,cl,lerp,ss,back,G,load,mat,vm,mesh,Char} from './core.js';
const W=1080,H=1920,O=document.getElementById('o'),X=O.getContext('2d');
let R,S,C,VO,LI={},w,m,mz,men=[],P={},room,board,key,rimC,rimM,hemi,cand,shots=[];
const lab={};
const cvt=(cw,ch,f)=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;f(c.getContext('2d'),cw,ch);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.c=c;t.f=f;return t};
let GT;const glow=(p,c,s,par,op=.6)=>{GT=GT||cvt(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.5)');g.addColorStop(.5,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  const o=new T.Sprite(new T.SpriteMaterial({map:GT,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));o.position.set(...p);o.scale.setScalar(s);par.add(o);o.op=op;return o};
const rr=(w,h,d,r=.08)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+a)/w,(p.getY(i)+b)/h);return g};
const lathe=(pts,m,p,par,sh=true)=>mesh(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),40),m,p,par,sh);

function env(){const s=new T.Scene();s.background=new T.Color(0x120a20);const p=(c,i,x,y,z,a,b)=>{const o=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);s.add(o)};
  p(0xffc890,5,-4,5,6,4,3);p(0xff2a9a,4,-7,1,-2,3,6);p(0x25c8ff,4,7,1,-2,3,6);p(0xffa040,2.5,3,-3,7,6,2);p(0x5030a0,1.2,0,8,0,10,10);
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(s,.03).texture;S.environmentIntensity=.38}

// ---------- texto
const OUT='#140a18';function tx(s,x,y,sz,c,a=1,sc=1){if(a<=0)return;X.save();X.translate(x,y);X.scale(sc,sc);X.globalAlpha=cl(a);X.font=`800 ${sz}px F`;X.textAlign='center';X.lineJoin='round';X.strokeStyle=OUT;X.lineWidth=sz*.24;X.shadowColor='rgba(0,0,0,.45)';X.shadowBlur=14;X.shadowOffsetY=6;X.strokeText(s,0,0);X.shadowColor='transparent';X.fillStyle=c;X.fillText(s,0,0);X.restore()}
const pop=(t,a=0)=>lerp(.6,1,back((t-a)/.25)),ap=(t,a=0)=>cl((t-a)/.1);const OR='#ffa03c',CY='#4fdcff',YE='#ffd23f';
let CAPS=[];function mkCaps(){for(const l of VO.lines){let g=[],n=0;const push=()=>{if(g.length)CAPS.push(g);g=[];n=0};for(const q of l.words){if(n&&n+q[0].length>19)push();g.push(q);n+=q[0].length+1;if(/[,.!?]$/.test(q[0]))push()}push()}
  CAPS.forEach((g,i)=>{const e=g.at(-1)[2],nx=CAPS[i+1]?.[0][1]??1e9;g.end=Math.min(nx,e+.6)})
  for(let i=CAPS.length-1;i>0;i--)if(CAPS[i].length==1&&CAPS[i][0][0].length<9&&CAPS[i-1].at(-1)[0].match(/[^,.!?]$/)&&CAPS[i-1].length>2){CAPS[i].unshift(CAPS[i-1].pop())}
  CAPS.forEach((g,i)=>{if(i)CAPS[i-1].end=Math.min(CAPS[i-1].end,g[0][1])})}
function caps(t){const g=CAPS.find(g=>t>=g[0][1]-.02&&t<g.end);if(!g)return;X.font='800 62px F';const sp=17,ws=g.map(q=>X.measureText(q[0]).width),tot=ws.reduce((a,b)=>a+b)+sp*(g.length-1);let x=540-tot/2;let k=0;g.forEach((q,i)=>{if(t>=q[1])k=i});const s=lerp(.93,1,cl((t-g[0][1])/.08));X.save();X.translate(540,1412);X.scale(s,s);X.translate(-540,0);X.lineJoin='round';X.textAlign='left';X.strokeStyle=OUT;X.lineWidth=15;let xx=x;X.shadowColor='rgba(0,0,0,.4)';X.shadowBlur=10;X.shadowOffsetY=5;g.forEach((q,i)=>{X.strokeText(q[0],xx,0);xx+=ws[i]+sp});X.shadowColor='transparent';xx=x;g.forEach((q,i)=>{X.fillStyle=i==k?YE:'#fff';X.fillText(q[0],xx,0);xx+=ws[i]+sp});X.restore()}


// ---------- planos
const cam=(px,py,pz,tx_,ty,tz,f=30)=>{C.position.set(px,py,pz);C.up.set(0,1,0);C.fov=f;C.lookAt(tx_,ty,tz);C.updateProjectionMatrix()};
const WX=-1.62,MX=1.66;const loc=(c,x,y,z)=>c.g.localToWorld(v3(x,y,z));
const cu=(c,d,y,off=0,az=0,yy=0)=>{const b=c.g.position;const a=c.g.rotation.y+az;cam(b.x+Math.sin(a)*d+off,y+yy,b.z+Math.cos(a)*d,b.x+off,y,0)};
let env30=t=>VO.env[Math.round(t*30)]||0;const talk=t=>{const a=(env30(t-.03)+env30(t)+env30(t+.03))/3;return cl(a*2.3-.03,0,.34)*(.75+.25*Math.sin(t*31))};
const ANG={lid:.62,tilt:-.28,bi:-.13,bo:.05,sm:-.28,mw:.19},SAD={lid:.62,tilt:.22,bi:.13,bo:-.07,sm:-.34,mw:.17},LAU={lid:.12,low:.55,tilt:.06,bi:.02,bo:.02,bl:.06,br:.06,sm:.44,op:.26,mw:.30},SMK={lid:.52,low:.3,bi:-.03,br:.10,sm:.36,mw:.22,sk:.5},SHO={lid:1,low:.0,bi:.07,bo:.05,bl:.1,br:.1,sm:-.1,op:.17,mw:.13,teeth:.4},FAKE={lid:.92,low:.2,bl:.06,br:.06,sm:.45,op:.11,mw:.27,teeth:1.9};
const mx=(a,b,k)=>{const o={};for(const q of new Set([...Object.keys(a),...Object.keys(b)])){const d={lid:.72,low:.12,mw:.2,teeth:1}[q]??0;const u=a[q]??d,z=b[q]??d;o[q]=typeof u=='number'?lerp(u,z,k):(k<.5?a[q]:b[q])}return o};
const rest=(w)=>w?{ar:{p:[-.55,-3.36,.95],f:[.5,0,1],n:[.1,-1,.1]},al:{p:[.55,-3.36,.95],f:[-.5,0,1],n:[-.1,-1,.1]}}:{ar:{p:[-.75,-3.33,1.0],f:[.45,0,1],n:[0,-1,.1]},al:{p:[.75,-3.33,1.0],f:[-.45,0,1],n:[0,-1,.1]}};
const wob=(t,s)=>({yaw:.025*Math.sin(t*1.7+s),pitch:.02*Math.sin(t*2.3+s*2),roll:.02*Math.sin(t*1.3+s)});
const PO=(c,t,o)=>{const q=wob(t,c==w?0:3);c.pose({...rest(c.w),...o,yaw:(o.yaw||0)+q.yaw,pitch:(o.pitch||0)+q.pitch,roll:(o.roll||0)+q.roll,blink:o.noblink?1:blk(t,c==w?0:1.3)});c.b.rotation.z=.008*Math.sin(t*1.9);c.b.position.y=.012*Math.sin(t*2.4)};
const blk=(t,s)=>{const u=(t+s)%2.9;return u<.16?Math.abs(u-.08)/.08:1};
const inH=(c,i,o,p,r,s=1)=>{const A=c.arms[i].prop;if(o.parent!==A)A.add(o);o.visible=true;o.position.set(...p);o.rotation.set(...r);o.scale.setScalar(s)};
