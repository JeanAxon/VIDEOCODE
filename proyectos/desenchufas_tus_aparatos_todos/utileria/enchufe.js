// Enchufe de pared, clavija, cargador y punta de cable. Todos miran a +Z; su origen toca la pared (z = 0) o la cara de la toma.
// crearEnchufe(): placa 72 × 116 mm · .tomas[0|1] = arriba/abajo (ancla; ahí va la clavija) · .aflojar(k) ladea la placa · .quemar(k) oscurece el borde.
// crearClavija(): cuerpo 30 × 25 × 40 mm, patas de 16 mm · .salida = ancla del cable · .calentar(k) patas ámbar.
// crearCargador(): 46 × 50 × 44 mm · .salida = ancla del cable · .punta() no incluida: usa crearPunta().
// enchufar(pieza, enchufe, toma, fuera): la coloca en la toma; `fuera` en metros (0 = metida; 0.02 = patas libres).
import * as THREE from 'three';
import { MAT, cajaR, placaR, pieza, cil, grupo, ancla, propio, lienzo } from './materiales.js';

const rect = (s, w, h, r) => { const x = -w / 2; const y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const ranura = (x, y, w, h) => { const p = new THREE.Path(); p.moveTo(x - w / 2, y - h / 2); p.lineTo(x + w / 2, y - h / 2); p.lineTo(x + w / 2, y + h / 2); p.lineTo(x - w / 2, y + h / 2); p.closePath(); return p; };
const PATA = 0.0064; // media separación entre patas
export const CARA_TOMA = 0.0098;
const bisel = new THREE.MeshStandardMaterial({ color: '#B9AE9E', roughness: 0.8 });
let geoToma = null; let quemado = null;

export function crearEnchufe() {
  const g = grupo(); const placa = grupo(); g.add(placa);
  placa.add(placaR(0.072, 0.116, 0.007, 0.006, MAT.claro));
  if (!geoToma) { const s = rect(new THREE.Shape(), 0.034, 0.029, 0.009); s.holes.push(ranura(-PATA, 0.003, 0.0026, 0.0085), ranura(PATA, 0.003, 0.0026, 0.0075)); const t = new THREE.Path(); t.absarc(0, -0.0078, 0.0024, 0, Math.PI * 2); s.holes.push(t); geoToma = new THREE.ExtrudeGeometry(s, { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 3, curveSegments: 14 }); }
  g.tomas = [0.0205, -0.0205].map((y) => {
    const marco = placaR(0.0375, 0.0325, 0.0010, 0.0105, bisel, 0, y, 0.0068); const fondo = cajaR(0.026, 0.022, 0.0006, MAT.hueco, 0, y, 0.0078, 0.0002); fondo.castShadow = false;
    placa.add(marco, fondo, pieza(geoToma, MAT.claro, 0, y, 0.0070)); return ancla(placa, 0, y, CARA_TOMA);
  });
  const torn = cil(0.0032, 0.0032, 0.0016, MAT.metal, 0, 0, 0.0074, 24); torn.rotation.x = Math.PI / 2; const raya = cajaR(0.0048, 0.0008, 0.0004, MAT.hueco, 0, 0, 0.0083, 0.0001); raya.rotation.z = 0.5; placa.add(torn, raya);
  quemado ||= lienzo(256, 256, (c) => { const d = c.createRadialGradient(128, 128, 20, 128, 128, 126); d.addColorStop(0, 'rgba(28,14,8,.95)'); d.addColorStop(0.45, 'rgba(58,28,12,.62)'); d.addColorStop(1, 'rgba(90,50,20,0)'); c.fillStyle = d; c.fillRect(0, 0, 256, 256); });
  const mancha = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.050), new THREE.MeshStandardMaterial({ map: quemado, transparent: true, opacity: 0, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); mancha.position.set(0, 0.0215, CARA_TOMA + 0.0004); mancha.visible = false; placa.add(mancha);
  g.placa = placa;
  g.aflojar = (k = 0) => { placa.rotation.set(0.10 * k, -0.07 * k, -0.075 * k); placa.position.set(0, 0, 0.007 * k); return g; };
  g.quemar = (k = 0) => { mancha.visible = k > 0.01; mancha.material.opacity = k; return g; };
  return g;
}

function patas(g, y = 0.003) { const m = propio(MAT.metal); m.emissive = new THREE.Color('#FF8A2A'); m.emissiveIntensity = 0; for (const s of [-1, 1]) g.add(cajaR(0.0016, 0.0065, 0.0175, m, s * PATA, y, -0.0078, 0.0005)); g.calentar = (k = 0) => { m.emissiveIntensity = 1.7 * k; return g; }; }

export function crearClavija({ color = 'oscuro' } = {}) {
  const m = color === 'claro' ? MAT.cableClaro : MAT.cableOscuro; const g = grupo(); patas(g);
  g.add(placaR(0.030, 0.025, 0.0055, 0.0055, m));
  // Cuerpo que se afina hacia el cable, con cuatro surcos para agarrar.
  const cuerpo = cajaR(0.028, 0.0235, 0.030, m, 0, 0, 0.018, 0.0055, 6); cuerpo.geometry = cuerpo.geometry.clone(); const p = cuerpo.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) { const k = 1 - 0.30 * Math.max(0, (p.getZ(i) + 0.004) / 0.019) ** 1.4; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } g.add(cuerpo);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) { const c = cajaR(0.0016, 0.013, 0.0016, m, s * (0.0139 - i * 0.0006), 0, 0.011 + i * 0.0038, 0.0007); g.add(c); }
  // Cuello estriado: anillos que bajan de tamaño.
  const cuello = cil(0.0036, 0.0066, 0.016, m, 0, 0, 0.040, 24); cuello.rotation.x = Math.PI / 2; g.add(cuello); for (let i = 0; i < 4; i += 1) { const a = pieza(new THREE.TorusGeometry(0.0064 - i * 0.0007, 0.0010, 10, 28), m, 0, 0, 0.0345 + i * 0.0034); g.add(a); }
  g.salida = ancla(g, 0, 0, 0.046); return g;
}

export function crearCargador() {
  const g = grupo(); patas(g, 0.003);
  g.add(cajaR(0.046, 0.050, 0.041, MAT.claro, 0, -0.004, 0.0208, 0.0085, 6), placaR(0.0405, 0.0445, 0.0030, 0.0075, MAT.claroMate, 0, -0.004, 0.0001));
  g.add(cajaR(0.0135, 0.0062, 0.0012, MAT.hueco, 0, -0.011, 0.0411, 0.0005)); // puerto
  g.add(cajaR(0.0108, 0.0046, 0.004, MAT.metal, 0, -0.011, 0.0425, 0.001), cajaR(0.0128, 0.0074, 0.016, MAT.cableClaro, 0, -0.011, 0.0515, 0.0034, 5)); const c = cil(0.0018, 0.0031, 0.009, MAT.cableClaro, 0, -0.011, 0.0630, 20); c.rotation.x = Math.PI / 2; g.add(c);
  const luz = pieza(new THREE.CircleGeometry(0.0013, 20), MAT.piloto, 0.0125, 0.0125, 0.04145); luz.castShadow = false; g.add(luz); g.piloto = luz;
  g.salida = ancla(g, 0, -0.011, 0.0665); return g;
}
/** Punta libre del cable (la que iría al celular). Origen donde entra el cable; el metal sale hacia −Z. */
export function crearPunta() { const g = grupo(cajaR(0.0128, 0.0074, 0.019, MAT.cableClaro, 0, 0, -0.0095, 0.0034, 5), cajaR(0.0084, 0.0027, 0.009, MAT.metal, 0, 0, -0.0225, 0.0012)); g.salida = ancla(g, 0, 0, 0); return g; }

const q = new THREE.Quaternion(); const e = new THREE.Vector3();
export function enchufar(cosa, enchufe, toma = 0, fuera = 0) {
  const a = enchufe.tomas[toma]; a.updateWorldMatrix(true, false); a.matrixWorld.decompose(cosa.position, q, e); cosa.position.add(new THREE.Vector3(0, 0, fuera + 0.0002).applyQuaternion(q));
  if (cosa.parent) { cosa.parent.updateWorldMatrix(true, false); const inv = cosa.parent.matrixWorld.clone().invert(); cosa.position.applyMatrix4(inv); q.premultiply(new THREE.Quaternion().setFromRotationMatrix(inv)); } cosa.quaternion.copy(q); return cosa;
}
