import fs from 'node:fs';
const p='C:/Users/Jean/Desktop/VIDEOCODE/salida/cosas_de_antes/audio_tiempos.json';
const d=JSON.parse(fs.readFileSync(p,'utf8'));
const k=1/1.15;
d.duracionTotalSeg = d.duracionTotalSeg*k;
d.duracionMezclaSeg = d.duracionMezclaSeg*k;
let t=0;
for(const b of d.beats){
  b.duracionVozSeg = b.duracionVozSeg*k;
  b.duracionSeg = b.duracionSeg*k;
  b.inicioSeg = t;
  t += b.duracionSeg;
  b.finSeg = t;
  b.inicioFrame = Math.round(b.inicioSeg*30);
  b.frames = Math.round(b.duracionSeg*30);
}
d.framesTotales = Math.round(t*30);
fs.writeFileSync(p, JSON.stringify(d,null,2));
console.log('done', t);
