// pies clavados, continuidad y rebote de andar(), sin navegador
import * as THREE from '/home/jean/Escritorio/VIDEOCODE/node_modules/three/build/three.module.js';
import { andar } from '/home/jean/Escritorio/VIDEOCODE/libreria/piezas3d/andar.js';
const p={alto:.955,grupo:{scale:{y:.9}},ficha:{pierna:[.42,.45],tobillo:.085,hombro:[.24,.7,0],brazo:[.3,.3],cadera:.12,rBrazo:[.06,.06,.05,.04]}};
const esc=[];for(let i=0;i<5;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(i===4?1.2:.3,.17*(i+1),1.4));o.position.set(-.65+i*.3+(i===4?.45:0),.085*(i+1),0);o.updateMatrixWorld();esc.push(o)}
for(const [n,o] of Object.entries({normal:{de:[-2,0],a:[2,0]},corre:{de:[-4,0],a:[4,0],ritmo:'corre'},corto:{de:[0,0],a:[.4,0]},escalera:{de:[-1.6,0],a:[1.4,0],suelo:esc},curva:{de:[0,0],a:[2,2],por:[[1.5,.2]],giro1:0}})){
 let A,mx=0,my=0,ymin=9,ymax=-9,suelo=9;const fin=andar(p,0,o).fin,g=andar(p,0,o).golpes;
 for(let t=-.1;t<fin+.2;t+=1/60){const m=andar(p,t,o);if(A){for(const i of[0,1])mx=Math.max(mx,Math.hypot(...[0,1,2].map(k=>m.pies[i][k]-A.pies[i][k])));my=Math.max(my,Math.hypot(...[0,1,2].map(k=>m.pos[k]-A.pos[k])))}A=m;if(m.anda>.9){ymin=Math.min(ymin,m.pos[1]);ymax=Math.max(ymax,m.pos[1])}for(const q of m.pies)suelo=Math.min(suelo,q[1]);if(!m.pos.concat(...m.pies).every(Number.isFinite))throw n}
 console.log(n,'dura',fin.toFixed(2),'pie max/cuadro',(mx*100).toFixed(1),'cm · cadera',(my*100).toFixed(1),'cm · rebote',((ymax-ymin)*100).toFixed(1),'cm · tobillo min',(suelo*100).toFixed(1),'· pisadas',g.map(x=>x.toFixed(2)).join(' '))}
