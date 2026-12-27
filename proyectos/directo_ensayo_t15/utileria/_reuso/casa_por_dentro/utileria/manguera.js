// Agua que se mueve por el aire y lo que la lleva: chorro (cubeta y manguera), manguera verde con su boquilla y llave de paso.
import * as THREE from 'three';
import { V3, lim, mez, malla, caja, bola, cilindro, tubo, crearTubo, mate } from './malla.js';
import { azar } from './obra.js';
import { materialAgua } from './agua.js';

/** `.poner({ de, a, alto, ini, fin, r, t, salpica })`: arco de agua de `de` a `a`; ini y fin (0..1) dicen qué tramo existe; salpica = tamaño del choque. */
export function crearChorro() {
  const g = new THREE.Group(); const m = crearTubo(materialAgua(), { seg: 48, lados: 16 }); const hebra = crearTubo(mate('#eaf7ff', { roughness: 0.05, transparent: true, opacity: 0.75, emissive: new THREE.Color('#bfe6fa'), emissiveIntensity: 0.25 }), { seg: 48, lados: 8 }); m.castShadow = hebra.castShadow = false; g.add(m, hebra);
  const gs = Array.from({ length: 46 }, (_, i) => { const b = bola(0.012 + 0.024 * azar(i) ** 2, materialAgua()); b.castShadow = false; g.add(b); return b; });
  g.poner = ({ de, a, alto = 0.2, ini = 0, fin = 1, r = [0.10, 0.07, 0.05], t = 0, salpica = 1, hacia = [0, 1, 0] }) => {
    const A = V3(...de); const B = V3(...a); const en = (s) => A.clone().lerp(B, s).add(V3(0.012 * Math.sin(s * 9 - t * 22), alto * 4 * s * (1 - s), 0.012 * Math.sin(s * 13 - t * 17))); m.visible = hebra.visible = fin - ini > 0.03; if (m.visible) { const P = Array.from({ length: 11 }, (_, i) => en(mez(ini, fin, i / 10))); const R = P.map((_, i) => { const k = mez(ini, fin, i / 10) * (r.length - 1); const j = Math.min(r.length - 2, Math.floor(k)); return mez(r[j], r[j + 1], k - j) * (1 + 0.12 * Math.sin(i * 2.3 - t * 25)); }); m.poner(P, R); hebra.poner(P.map((p) => p.clone().add(V3(-0.2 * r[0], 0.25 * r[0], 0.55 * r[0]))), R.map((x) => x * 0.22)); }
    const H = V3(...hacia); gs.forEach((b, i) => { b.visible = fin >= 0.98 && salpica > 0 && ini < 0.98; if (!b.visible) return; const k = (azar(i + 9) + t * (1.8 + azar(i + 2))) % 1; const v = V3(azar(i + 3) - 0.5, azar(i + 4) - 0.3, azar(i + 5) - 0.35).multiplyScalar(1.1).addScaledVector(H, 0.65).multiplyScalar(salpica * k * 0.62); b.position.copy(B).add(v); b.position.y -= 0.42 * salpica * k * k; b.scale.setScalar(1 - 0.6 * k); }); return g;
  };
  return g;
}
const VERDE = '#3f9a55';
/** Manguera: `.poner(puntos)` la tiende (la última punta lleva la boquilla). */
export function crearManguera() {
  const g = new THREE.Group(); const m = crearTubo(mate(VERDE, { roughness: 0.4, clearcoat: 0.4 }), { seg: 150, lados: 14 }); const raya = crearTubo(mate('#f0d04a', { roughness: 0.4 }), { seg: 150, lados: 8 }); const boq = new THREE.Group(); const lat = mate('#d3a23c', { roughness: 0.28, metalness: 0.75 }); boq.add(cilindro(0.058, 0.052, 0.10, lat, 0, 0.0, 0), cilindro(0.030, 0.050, 0.15, lat, 0, 0.12, 0), cilindro(0.040, 0.034, 0.035, lat, 0, 0.205, 0)); g.add(m, raya, boq);
  g.poner = (P) => { const q = P.map((p) => V3(...p)); m.poner(q, [0.040, 0.040]); raya.poner(q.map((p) => p.clone().add(V3(0, 0.010, 0.034))), [0.010, 0.010]); const n = q.length; const d = q[n - 1].clone().sub(q[n - 2]).normalize(); boq.position.copy(q[n - 1]); boq.quaternion.setFromUnitVectors(V3(0, 1, 0), d); g.punta = q[n - 1].clone().addScaledVector(d, 0.23); return g; };
  return g;
}
/** Llave de paso sobre un tubo de fierro. Volante rojo en el origen + [0, 1.32, 0.17]. `.girar(a)` */
export function crearLlave() {
  const g = new THREE.Group(); const f = mate('#a9b0b3', { roughness: 0.38, metalness: 0.7 }); const lat = mate('#d3a23c', { roughness: 0.28, metalness: 0.75 }); g.add(cilindro(0.055, 0.055, 1.22, f, 0, 0.61, 0), cilindro(0.075, 0.075, 0.09, f, 0, 1.22, 0), cilindro(0.16, 0.20, 0.10, mate('#a39c90', { roughness: 0.95 }), 0, 0.05, 0));
  g.add(bola(0.088, lat, 0, 1.32, 0, 1, 1.05, 1), tubo([V3(0, 1.32, 0), V3(0.13, 1.33, 0), V3(0.23, 1.30, 0), V3(0.26, 1.19, 0)], [0.058, 0.052, 0.050, 0.052], lat, 30, 18), cilindro(0.064, 0.064, 0.07, lat, 0.26, 1.16, 0), cilindro(0.030, 0.030, 0.15, lat, 0, 1.32, 0.11).rotateX(Math.PI / 2));
  const v = new THREE.Group(); const rojo = mate('#d13a2c', { roughness: 0.35, clearcoat: 0.5 }); v.add(malla(new THREE.TorusGeometry(0.135, 0.021, 14, 50), rojo), cilindro(0.036, 0.036, 0.05, rojo, 0, 0, 0).rotateX(Math.PI / 2)); for (let i = 0; i < 5; i += 1) { const a = i * Math.PI * 0.4; v.add(tubo([V3(0, 0, 0), V3(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0), V3(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0)], [0.015, 0.013, 0.015], rojo, 8, 10)); } v.position.set(0, 1.32, 0.19); g.add(v); g.girar = (a) => { v.rotation.z = a; return g; }; g.salida = [0.26, 1.12, 0]; return g;
}
void caja; void lim;
