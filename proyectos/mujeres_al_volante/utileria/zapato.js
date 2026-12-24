// Pie calzado. Origen en el tobillo (0,09 sobre el piso), +Z hacia la punta. 'ella': zapato bajo escotado, tacón corto y empeine a la vista. 'el': zapato de cordones con calcetín.
// Un solo contorno por estación del largo: la misma forma sirve de pie (cerrado y algo menor), de zapato (abierto hasta el borde) y de suela.
import * as THREE from 'three';
import { V3, mez, lim, suave, mate, malla, tubo } from './malla.js';

const T = {
  ella: { z: [-0.074, 0.262], ancho: [0.043, 0.043, 0.053, 0.044], base: [-0.050, -0.081], tacon: [-0.070, -0.012], boca: 0.112, borde: [0.028, -0.026], alto: 0.042, suela: 0.008 },
  el: { z: [-0.088, 0.300], ancho: [0.050, 0.047, 0.066, 0.056], base: [-0.056, -0.074], tacon: [-0.086, 0.010], boca: 0.080, borde: [0.040, 0.026], alto: 0.054, suela: 0.016 },
};
const pot = (v, e) => Math.sign(v) * Math.abs(v) ** e;

export function crearZapato(tipo, { cuero, suela, piel }) {
  const D = T[tipo]; const [z0, z1] = D.z; const g = new THREE.Group(); const N = 110; const M = 64;
  const curva = new THREE.CatmullRomCurve3([[0, D.ancho[0]], [0.18, D.ancho[0]], [0.42, D.ancho[1]], [0.70, D.ancho[2]], [1, D.ancho[3]]].map(([u, w]) => V3(u, w, 0)), false, 'centripetal'); const tabla = curva.getPoints(200);
  const anchoBase = (u) => { const i = tabla.findIndex((p) => p.x >= u); if (i < 1) return tabla[i < 0 ? 200 : 0].y; const a = tabla[i - 1]; const b = tabla[i]; return mez(a.y, b.y, (u - a.x) / (b.x - a.x + 1e-9)); };
  const talon = (u) => (u < 0.15 ? Math.sqrt(Math.max(0, 1 - (1 - u / 0.15) ** 2)) : 1); const punta = (u) => (u > 0.70 ? Math.max(0, 1 - ((u - 0.70) / 0.30) ** 2.3) ** 0.5 : 1);
  const U = (z) => lim((z - z0) / (z1 - z0)); const ancho = (z) => anchoBase(U(z)) * talon(U(z)) * punta(U(z));
  const base = (z) => { const u = U(z); return mez(D.base[0], D.base[1], suave((u - 0.22) / 0.40)) + 0.006 * suave((u - 0.80) / 0.20); };
  const empeine = (z) => { const k = suave((z - D.boca) / (z1 - D.boca)); return mez(D.borde[1], D.base[1] + D.alto, k); }; // lomo del zapato desde la boca hasta la punta
  const cierre = (z) => { const q = lim((D.boca - z) / 0.10); return z >= D.boca ? empeine(z) : D.borde[1] + 0.085 * Math.sqrt(q); }; // contorno imaginario sobre la boca
  const orilla = (z) => { const u = lim((D.boca - z) / (D.boca - z0)); const lado = tipo === 'ella' ? 0.002 : D.borde[1]; return mez(mez(D.borde[1], lado, suave(u / 0.38)), D.borde[0], suave((u - 0.45) / 0.55)); }; // la pared sube pronto: si no, parece una tira
  const puntera = (z) => suave((U(z) - 0.765) / 0.012) * 0.0022; const E = 0.80;
  const punto = (z, a, mas = 0) => { const w = ancho(z); const b = base(z); const s = cierre(z); const p = punta(U(z)); const top = b + (s - b) * mez(0.42, 1, p); const h = (top - b) / 2; const e = mas + (mas >= 0 ? puntera(z) * Math.min(1, w / 0.02) : 0); return V3(pot(Math.sin(a), mez(0.34, E, suave((z - D.boca + 0.05) / 0.06))) * Math.max(0, w + e), b + h - pot(Math.cos(a), E) * h + (Math.cos(a) < 0 ? e : 0), z); };
  const tope = (z) => { if (z >= D.boca) return Math.PI; const b = base(z); const h = (cierre(z) - b) / 2; return Math.min(Math.PI, Math.acos(lim(pot((b + h - orilla(z)) / h, 1 / E), -1, 1))); };
  const Zs = Array.from({ length: N + 1 }, (_, i) => mez(z0, z1, 0.5 - 0.5 * Math.cos((Math.PI * i) / N)));
  const manto = (mat, fin, mas, zs = Zs) => { const P = []; const I = []; const C = M + 1; zs.forEach((z, j) => { const f = fin(z); for (let i = 0; i <= M; i += 1) { P.push(...punto(z, mez(-f, f, i / M), mas).toArray()); if (j < zs.length - 1 && i < M) { const A = j * C + i; I.push(A, A + 1, A + C, A + 1, A + C + 1, A + C); } } }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals();
    const n = q.attributes.normal; zs.forEach((z, j) => { if (fin(z) < Math.PI - 1e-4) return; const a = j * C; const b = a + M; const v = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }); return malla(q, mat); };
  cuero.side = THREE.DoubleSide; g.add(manto(cuero, tope, 0));
  { // ribete de la boca
    const zb = Zs.filter((z) => z < D.boca); const izq = zb.map((z) => punto(z, tope(z))); const der = zb.map((z) => punto(z, -tope(z))); const r = [...izq.reverse(), ...der]; const c = new THREE.CatmullRomCurve3([punto(D.boca, Math.PI), ...r, punto(D.boca, Math.PI)], false, 'centripetal'); g.add(malla(new THREE.TubeGeometry(c, 160, 0.0034, 10, false), cuero)); }
  // costura de la puntera
  { const zc = mez(z0, z1, 0.765); const pts = []; for (let i = 6; i <= 58; i += 1) pts.push(punto(zc, mez(-Math.PI, Math.PI, 0.5 + i / 64), 0.0012)); const q = []; for (let i = 0; i <= 50; i += 1) q.push(punto(zc, mez(Math.PI * 0.32, Math.PI * 1.68, i / 50), 0.0010)); g.add(malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 80, 0.0016, 8, false), suela)); }
  { // suela: sigue la planta; tacón: bloque corto hasta el piso
    const losa = (zs, arriba, abajo, afuera, mat) => { const P = []; const I = []; const k = 4; zs.forEach((z, j) => { const w = ancho(z) + afuera * Math.min(1, ancho(z) / 0.015); P.push(-w, arriba(z), z, w, arriba(z), z, w * 0.98, abajo(z), z, -w * 0.98, abajo(z), z); if (j < zs.length - 1) for (let i = 0; i < 4; i += 1) { const a = j * k + i; const b = j * k + ((i + 1) % 4); I.push(a, a + k, b, b, a + k, b + k); } }); const n = zs.length - 1; I.push(0, 1, 2, 0, 2, 3, n * k, n * k + 2, n * k + 1, n * k, n * k + 3, n * k + 2); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); const s = q.toNonIndexed(); s.computeVertexNormals(); const m = malla(s, mat); return m; };
    const mS = suela.clone(); mS.side = THREE.DoubleSide; g.add(losa(Zs, (z) => base(z) + 0.005, (z) => base(z) - D.suela, 0.0035, mS)); const zt = Array.from({ length: 40 }, (_, i) => mez(D.tacon[0], D.tacon[1], i / 39)); g.add(losa(zt, (z) => base(z) - D.suela * 0.6, () => -0.0885, 0.0020, mS)); }
  if (tipo === 'ella') { // pie: sale del escote; el talón redondo sube por detrás hasta el tobillo
    const Zp = Zs.filter((z) => z < 0.20); const pie = (z) => (z < -0.034 ? mez(0.030, 0.085, suave((z + 0.074) / 0.040)) : mez(0.085, D.borde[1] - 0.014, suave((z + 0.020) / 0.050))); const P = []; const I = []; const C = M + 1;
    Zp.forEach((z, j) => { const w = Math.max(0, ancho(z) - 0.0075); const b = base(z) + 0.004; const s = Math.max(b + 0.004, z < D.boca + 0.01 ? pie(z) * lim(talon(U(z)) * 1.0) + (1 - talon(U(z))) * b : cierre(z) - 0.004); const h = (s - b) / 2; for (let i = 0; i <= M; i += 1) { const a = mez(-Math.PI, Math.PI, i / M); const y = b + h - Math.cos(a) * h; const est = mez(1, 0.80, suave((y + 0.02) / 0.09)); P.push(pot(Math.sin(a), 0.92) * w * est, y, z); if (j < Zp.length - 1 && i < M) { const A = j * C + i; I.push(A, A + 1, A + C, A + 1, A + C + 1, A + C); } } }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); g.add(malla(q, piel)); g.piel = true;
  } else { // lengüeta y cordones
    for (let i = 0; i < 4; i += 1) { const z = 0.098 + i * 0.024; const c = []; for (let k = 0; k <= 16; k += 1) { const a = mez(Math.PI * 0.80, Math.PI * 1.20, k / 16); const p = punto(z + 0.006 * Math.sin((k / 16) * Math.PI), a, 0.0025); c.push(p); } g.add(tubo(c, [0.0032, 0.0036, 0.0036, 0.0032], suela, 24, 8)); }
    for (const s of [-1, 1]) { const c = []; for (let k = 0; k <= 14; k += 1) { const z = mez(0.082, 0.182, k / 14); c.push(punto(z, Math.PI * (1 - s * mez(0.24, 0.20, k / 14)), 0.0008)); } g.add(tubo(c, [0.0016, 0.0016], suela, 24, 6)); }
  }
  return g;
}
