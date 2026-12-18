import fs from 'node:fs';
const p = 'proyectos/timbre_ciego_noche/utileria/estadoEscena.js';
let s = fs.readFileSync(p, 'utf8');
const a = `export function camaraFija(ctx, pos = [0, 0, 10], zoom = 1) {\n  ctx.camaraRig.position.set(0, 0, 0);\n  ctx.camaraRig.rotation.set(0, 0, 0);\n  ctx.camara.position.set(pos[0], pos[1], pos[2]);\n  ctx.camara.lookAt(0, 0, 0);\n  ctx.camara.zoom = zoom;\n  ctx.camara.updateProjectionMatrix();\n}`;
const b = `export function camaraFija(ctx, pos = [0, 0, 10], zoom = 1) {\n  const rig = ctx.camaraRig || ctx.rigCamara;\n  if (rig?.position) { rig.position.set(0,0,0); rig.rotation.set(0,0,0); }\n  if (ctx.camara?.position) {\n    ctx.camara.position.set(pos[0], pos[1], pos[2]);\n    ctx.camara.lookAt(0, 0, 0);\n    ctx.camara.zoom = zoom;\n    ctx.camara.updateProjectionMatrix();\n  }\n}`;
if (s.includes(a)) { s=s.replace(a,b); fs.writeFileSync(p,s,'utf8'); console.log('ok'); }
else { console.log('no'); }
