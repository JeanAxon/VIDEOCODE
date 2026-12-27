// Consola antigua, diseño propio: 0,30 × 0,07 × 0,24, con mando de cable. Origen: centro en su apoyo; mira a +Z.
// crearConsola({ mando: [x, z, giro] | null }): el mando se apoya en el mismo plano, por defecto a su derecha (hasta x = 0,33).
// .encender(k) piloto ámbar · .mando (grupo con .botones) · .entrada = ancla del cable, detrás.
import * as THREE from 'three';
import { MAT, cajaR, cil, pieza, grupo, ancla } from './materiales.js';
import { placaHueca, crearPiloto, girada } from './formas2a.js';
import { crearCable, ruta } from './cable.js';
import { sombraContacto } from './sombra.js';

const gris = new THREE.MeshPhysicalMaterial({ color: '#A9ABB0', roughness: 0.5, clearcoat: 0.12 }); const grisO = new THREE.MeshPhysicalMaterial({ color: '#6B6F7A', roughness: 0.5 }); const azul = new THREE.MeshPhysicalMaterial({ color: '#4F6791', roughness: 0.4, clearcoat: 0.3 });
export function crearMando() {
  const g = grupo(); const s = new THREE.Shape(); s.moveTo(-0.040, 0.030); s.lineTo(0.040, 0.030); s.bezierCurveTo(0.066, 0.031, 0.078, 0.010, 0.076, -0.018); s.bezierCurveTo(0.075, -0.043, 0.050, -0.050, 0.042, -0.030); s.bezierCurveTo(0.037, -0.019, 0.028, -0.016, 0.018, -0.016); s.lineTo(-0.018, -0.016); s.bezierCurveTo(-0.028, -0.016, -0.037, -0.019, -0.042, -0.030); s.bezierCurveTo(-0.050, -0.050, -0.075, -0.043, -0.076, -0.018); s.bezierCurveTo(-0.078, 0.010, -0.066, 0.031, -0.040, 0.030);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 8, curveSegments: 20 }); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.007, 0); g.add(pieza(geo, gris)); const y = 0.022;
  g.add(cil(0.0165, 0.0170, 0.0016, grisO, -0.047, y, -0.006, 40), cajaR(0.024, 0.006, 0.0078, MAT.hueco, -0.047, y + 0.002, -0.006, 0.0014), cajaR(0.0078, 0.006, 0.024, MAT.hueco, -0.047, y + 0.0021, -0.006, 0.0014), cil(0.0165, 0.0170, 0.0016, grisO, 0.047, y, -0.006, 40));
  g.botones = [[0, -0.0095], [0.0095, 0], [0, 0.0095], [-0.0095, 0]].map(([x, z], i) => { const b = cil(0.0036, 0.0040, 0.006, i % 2 ? azul : MAT.claro, 0.047 + x, y + 0.002, -0.006 + z, 24); g.add(b); return b; });
  for (const x of [-0.008, 0.008]) g.add(cajaR(0.011, 0.003, 0.0045, grisO, x, y + 0.0004, -0.001, 0.0014)); g.add(cajaR(0.012, 0.010, 0.014, grisO, 0, 0.011, -0.037, 0.003)); g.salida = girada(ancla(g, 0, 0.011, -0.043), 0, Math.PI);
  g.add(sombraContacto(0.088, 0.052, { fuerza: 0.6, y: 0.0007, dz: 0.004 })); return g;
}
export function crearConsola({ mando = [0.245, 0.055, -0.22] } = {}) {
  const g = grupo(); const w = 0.30; const d = 0.24;
  g.add(cajaR(w - 0.014, 0.026, d - 0.014, grisO, 0, 0.018, 0, 0.005), cajaR(w, 0.037, d, gris, 0, 0.0465, 0, 0.009, 5));
  // Tapa: rejilla a la izquierda, redondel del disco y dos teclas.
  for (let i = 0; i < 9; i += 1) { const q = cajaR(0.052, 0.0012, 0.0042, MAT.hueco, -0.107, 0.0648, -0.082 + i * 0.0115, 0.0005); q.castShadow = false; g.add(q); }
  const a = pieza(new THREE.TorusGeometry(0.076, 0.0016, 10, 80), grisO, 0.012, 0.0650, -0.022); a.rotation.x = Math.PI / 2; g.add(a, cil(0.0735, 0.0745, 0.0028, gris, 0.012, 0.0660, -0.022, 80), cil(0.017, 0.017, 0.0012, azul, 0.012, 0.0676, -0.022, 40));
  g.add(cajaR(0.028, 0.008, 0.016, azul, 0.120, 0.0665, 0.082, 0.003), cajaR(0.028, 0.008, 0.016, grisO, 0.120, 0.0665, 0.058, 0.003));
  // Frente: ranura del disco con labio, dos puertos hundidos y piloto.
  const zf = d / 2; g.add(cajaR(0.150, 0.0125, 0.002, grisO, -0.045, 0.0500, zf, 0.0009)); const ran = cajaR(0.138, 0.0042, 0.0012, MAT.hueco, -0.045, 0.0500, zf + 0.0009, 0.0004); ran.castShadow = false; g.add(ran);
  const px = [0.065, 0.110]; for (const x of px) { const m = placaHueca(0.036, 0.021, 0.005, 0.005, [[0, 0, 0.025, 0.0105, 0.002]], grisO, { b: 0.0008 }); m.position.set(x, 0.0460, zf - 0.001); const f = cajaR(0.028, 0.013, 0.001, MAT.hueco, x, 0.0460, zf + 0.0003, 0.0004); f.castShadow = false; g.add(m, f); }
  const piloto = crearPiloto(0.0021); piloto.position.set(-0.133, 0.0500, zf + 0.0004); g.add(piloto);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(cil(0.011, 0.010, 0.006, MAT.hueco, x * 0.12, 0.003, z * 0.09, 24)); g.add(sombraContacto(0.175, 0.142, { fuerza: 0.6, y: 0.0008 }));
  g.add(cajaR(0.022, 0.016, 0.010, MAT.hueco, -0.085, 0.042, -d / 2 - 0.001, 0.003)); g.entrada = girada(ancla(g, -0.085, 0.042, -d / 2 - 0.005), 0, Math.PI);
  if (mando) {
    const m = crearMando(); m.position.set(mando[0], 0, mando[1]); m.rotation.y = mando[2]; g.add(m); g.mando = m; g.add(cajaR(0.022, 0.009, 0.018, MAT.cableOscuro, px[1], 0.0460, zf + 0.010, 0.003)); m.updateMatrix(); const s = new THREE.Vector3(0, 0.011, -0.043).applyMatrix4(m.matrix); const t = new THREE.Vector3(0, 0.011, -0.066).applyMatrix4(m.matrix); const R = 0.0021;
    // Cae del puerto, hace un lazo delante y pasa entre la consola y el mando.
    const cable = crearCable({ color: 'oscuro', radio: R }); cable.poner(ruta([[px[1], 0.0460, zf + 0.018], [px[1] + 0.001, 0.040, zf + 0.030], [px[1] + 0.012, 0.012, zf + 0.040], [px[1] + 0.026, R, zf + 0.026], [px[1] + 0.052, R, zf - 0.03], [px[1] + 0.056, R, zf - 0.105], [(px[1] + 0.056 + t.x) / 2 + 0.01, R, zf - 0.155], [t.x + 0.012, R, t.z - 0.028], t, s], { radio: R, n: 120 })); g.add(cable);
  }
  g.encender = (k = 1) => { piloto.poner(k, '#FFB454'); return g; }; return g.encender(1);
}
