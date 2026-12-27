// Parte 10: la falda de la suegra cuando cae sentada, los pies de las dos y el horno visto desde dentro.
import * as THREE from 'three';
import { caja, lienzo, M, tubo } from './base_objetos.js';
import { manoSobre } from './manos.js';
/** Un punto del cuerpo (x: su izquierda, z: hacia delante; metros) puesto en el piso de la cocina. */
export const desde = ([x, , z], g, a, b) => [x + a * Math.cos(g) + b * Math.sin(g), z - a * Math.sin(g) + b * Math.cos(g)];
export const pies = (pos, g, { sep = 0.13, delante = 0, y = 0.079, punta = 0 }) => [-1, 1].map((s) => { const [x, z] = desde(pos, g, s * sep, delante + 0.02); return [x, y, z, g + s * 0.10, punta]; });
const suave = (k) => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); }; const mez = (a, b, k) => a + (b - a) * k; const UP = new THREE.Vector3(0, 1, 0);
/** Cadera y rodilla de cada pierna (en el espacio del cuerpo), con las mismas cuentas del esqueleto. */
export function piernasDe(p, { pos, giro }, P, rodillas) {
  const F = p.ficha; const E = p.grupo.scale.y; const [a, b] = F.pierna; const l = (v) => new THREE.Vector3(...v).applyAxisAngle(UP, -giro);
  return [-1, 1].map((s, i) => { const H = new THREE.Vector3(s * F.cadera, 0.01, 0); const d = l([0, 1, 2].map((j) => P[i][j] - pos[j])).divideScalar(E).sub(H); const L = Math.min((a + b) * 0.998, d.length()); d.normalize(); const o = l(rodillas[i]); o.addScaledVector(d, -o.dot(d)).normalize(); const x = (a * a - b * b + L * L) / (2 * L); return { H, R: H.clone().addScaledVector(d, x).addScaledVector(o, Math.sqrt(Math.max(0, a * a - x * x))) }; });
}
/** Mano que descansa sobre la rodilla; `aire`: la tela que hay debajo. */
export function sobreRodilla(p, q, { pos, giro }, pierna, aire) { const R = pierna[q > 0 ? 1 : 0].R; const w = (v) => v.applyAxisAngle(UP, giro); const punto = w(new THREE.Vector3(R.x + q * 0.01, R.y + p.ficha.rPierna[0] + aire, R.z + 0.02).multiplyScalar(p.grupo.scale.y)).add(new THREE.Vector3(...pos)); return manoSobre(p, q, punto.toArray(), [0, 1, 0], { hacia: w(new THREE.Vector3(q * 0.10, 0, 1)).toArray(), codo: w(new THREE.Vector3(q, -0.2, -0.35)).toArray() }); }
/** La falda sigue los muslos: de pie cuelga; sentada se acuesta sobre ellos, se hunde entre los dos y el resto cae al piso. Al ocultarse las piezas propias (`C.limpio`) recupera sola su forma: ninguna otra parte se entera.
 *  `vuelo` 0..1 = el aire la infla al caer; `bote` −1..1 = rebote amortiguado del ruedo. */
export function vestirFalda(C, { pos, pierna, vuelo = 0, bote = 0 }) {
  const p = C.suegra; const f = p.grupo.children.find((o) => o.geometry?.type === 'LatheGeometry'); const g = f.geometry; const A = g.attributes.position; const N = g.attributes.normal;
  const b = C.tener('faldaViva', () => { const v = new THREE.Group(); v.pos0 = A.array.slice(); v.nor0 = N.array.slice(); Object.defineProperty(v, 'visible', { get: () => false, set(x) { if (!x) { A.array.set(v.pos0); N.array.set(v.nor0); A.needsUpdate = N.needsUpdate = true; f.scale.z = 0.8; } } }); return v; });
  const F = p.ficha; const largo = F.pierna[0]; const D = pierna[0].R.clone().sub(pierna[0].H).add(pierna[1].R).sub(pierna[1].H); const cx = D.x / 2 / largo; D.x = 0; D.normalize(); const q = suave((D.y + 1) / 0.85); const Nx = new THREE.Vector3(0, D.z, -D.y); const piso = (0.012 - pos[1]) / p.grupo.scale.y; const c = new THREE.Vector3(); const n = new THREE.Vector3(); f.scale.z = 1;
  for (let i = 0; i < A.count; i += 1) {
    const x = b.pos0[i * 3]; const y = b.pos0[i * 3 + 1]; const z = b.pos0[i * 3 + 2]; if (y >= 0) { A.setXYZ(i, x, y, z * 0.8); continue; }
    const l = -y; const s = Math.min(1, l / 0.52); const r = Math.hypot(x, z) || 1e-6; const sn = x / r; const cs = z / r; const w = suave(l / 0.16); const qw = q * w; const muslo = mez(F.rMuslo[0], F.rMuslo[2], l / largo); const xt = Math.max(...pierna.map((m) => Math.abs(mez(m.H.x, m.R.x, l / largo) - cx * l)));
    const W = mez(r, Math.max(r * 0.9, xt + muslo + 0.030), qw); const alto = mez(0.8 * r, muslo + 0.026, qw); const e = mez(1, 0.55, qw); const pliegue = 0.010 * qw * Math.sin(sn * 16 + 2 * s) * s;
    const X = Math.sign(sn) * Math.abs(sn) ** mez(1, 0.80, qw) * W; let off = Math.sign(cs) * Math.abs(cs) ** e * alto + pliegue; if (cs > 0) off -= qw * 0.27 * suave(s * 1.15) * Math.exp(-((X / 0.085) ** 2)) * (1 - 0.5 * vuelo); /* cae entre las rodillas */ off += s * s * (0.16 * vuelo * (0.35 + 0.65 * Math.max(0, cs)) + 0.022 * bote * q) * (0.8 + 0.2 * Math.sin(sn * 9));
    n.set(0, 0, 1).lerp(Nx, w).normalize(); c.set(cx * l + X * (1 + 0.10 * vuelo * s), 0, 0).addScaledVector(D, l).addScaledVector(n, off);
    const cuelga = qw * suave((0.42 - cs) / 0.62) * (1 - 0.55 * vuelo * s); c.y = mez(c.y, piso + 0.010 + 0.012 * s * (1 + Math.sin(sn * 11 + cs * 5)), cuelga); c.x *= 1 + 0.16 * cuelga * s; A.setXYZ(i, c.x, Math.max(piso, c.y), c.z);
  }
  A.needsUpdate = true; g.computeVertexNormals(); const M1 = g.parameters.points.length; const u = A.count - M1; for (let j = 0; j < M1; j += 1) { n.set(N.getX(j) + N.getX(u + j), N.getY(j) + N.getY(u + j), N.getZ(j) + N.getZ(u + j)).normalize(); N.setXYZ(j, n.x, n.y, n.z); N.setXYZ(u + j, n.x, n.y, n.z); } N.needsUpdate = true;
}
export const HORNO = { x: -0.25, w: 1.10, y0: 1.45, y1: 2.72, z: -1.5 };
/** Horno de pared mirado desde el fondo: paredes de esmalte oscuro, resistencia encendida y parrilla. */
export function crearHorno() {
  const g = new THREE.Group(); const { x, w, y0, y1, z } = HORNO; const L = 2.4; const zc = z - L / 2; const e = M('#ffffff', 0.42, { clearcoat: 0.5, clearcoatRoughness: 0.35, map: lienzo(256, 256, (q) => { q.fillStyle = '#4a4441'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i += 1) { const v = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; const u = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1; q.fillStyle = i % 2 ? 'rgba(210,200,190,.35)' : 'rgba(20,16,14,.4)'; q.fillRect(u * 256, v * 256, 1.6, 1.6); } }, 2, 3) });
  const p = [caja(0.05, y1 - y0 + 0.1, L, e, x - w / 2 - 0.025, (y0 + y1) / 2, zc), caja(0.05, y1 - y0 + 0.1, L, e, x + w / 2 + 0.025, (y0 + y1) / 2, zc), caja(w + 0.1, 0.05, L, e, x, y1 + 0.025, zc), caja(w + 0.1, 0.05, L, e, x, y0 - 0.055, zc)]; const canto = M('#d9d4cb', 0.3, { metalness: 0.7 }); p.push(caja(0.07, y1 - y0 + 0.16, 0.05, canto, x - w / 2 - 0.02, (y0 + y1) / 2, z), caja(0.07, y1 - y0 + 0.16, 0.05, canto, x + w / 2 + 0.02, (y0 + y1) / 2, z), caja(w + 0.1, 0.07, 0.05, canto, x, y1 + 0.02, z), caja(w + 0.1, 0.06, 0.05, canto, x, y0 - 0.05, z));
  const cromo = M('#d8dadb', 0.22, { metalness: 0.9 }); for (let i = 0; i <= 11; i += 1) { const a = x - w / 2 + 0.05 + ((w - 0.1) * i) / 11; p.push(tubo([[a, y0 + 0.055, z - 0.04], [a, y0 + 0.055, z - 1.2], [a, y0 + 0.055, z - L]], 0.007, cromo, 8, 10)); } for (const q of [0.05, 0.85, 1.6]) p.push(tubo([[x - w / 2, y0 + 0.045, z - q], [x, y0 + 0.045, z - q], [x + w / 2, y0 + 0.045, z - q]], 0.011, cromo, 8, 10));
  const roja = new THREE.MeshStandardMaterial({ color: '#ff7a2a', emissive: '#ff5a14', emissiveIntensity: 2.4 }); const r = []; for (let i = 0; i < 5; i += 1) { const a = z - 0.22 - i * 0.24; r.push([x + (i % 2 ? 1 : -1) * 0.42, y1 - 0.06, a], [x + (i % 2 ? -1 : 1) * 0.42, y1 - 0.06, a]); } p.push(tubo(r, 0.016, roja, 200, 12)); const luz = new THREE.PointLight('#ff9a4a', 0.75, 2.6, 1.5); luz.position.set(x, y1 - 0.25, z - 0.45); p.forEach((m) => { m.castShadow = false; }); g.add(luz, ...p); return g;
}
/** Los dos tramos del filo de la charola que van sobre los dedos: invisibles, viajan con ella y solo sirven para medir que las manos de verdad la sostienen. */
export function crearFiloAgarrado(charola, media, alto) {
  return [-1, 1].map((q) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 0.012)); m.visible = false; m.position.set(q * media, alto, 0.072); charola.add(m); return m; });
}
/** Deja a la persona con su postura de este fotograma antes de medir un apoyo contra sus manos (el rayo usa matrices y esferas guardadas). */
export const alDia = (grupo) => { grupo.updateMatrixWorld(true); grupo.traverse((o) => { if (o.isSkinnedMesh) o.boundingSphere = null; }); return grupo; };
