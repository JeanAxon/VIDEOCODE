// Prendas que se ponen encima del cuerpo: tela de flores, mandil, bata de laboratorio, overol y saco.
import * as THREE from 'three';
import { tela, boton, arrugar } from './ropa.js';
import { paño } from './tejidos.js';
import { plegar, uvFalda, mapaFalda, mapaDelantal, mapaPeto, mapaBolsillo, mapaCapucha } from './pliegues.js';
import { V3, mez, lim, suave, gauss, mate, malla, tubo, lienzo } from './malla.js';

/** Flores crema sobre el color de la tela. */
export function telaFlores(color, rx, ry) {
  const tx = lienzo(512, 512, (g) => {
    g.fillStyle = color; g.fillRect(0, 0, 512, 512);
    const flor = (x, y, r, giro) => { for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.save(); g.translate(x + ox, y + oy); g.rotate(giro); g.fillStyle = '#fbe9cf'; for (let i = 0; i < 5; i += 1) { g.rotate((Math.PI * 2) / 5); g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.36, r * 0.5, 0, 0, 7); g.fill(); } g.fillStyle = '#f0a63a'; g.beginPath(); g.arc(0, 0, r * 0.28, 0, 7); g.fill(); g.restore(); } };
    const hoja = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#7c1f26'; g.beginPath(); g.ellipse(0, 0, 9, 24, 0, 0, 7); g.fill(); g.restore(); };
    for (const [x, y, a] of [[190, 120, 0.7], [330, 210, -0.5], [100, 330, 1.2], [400, 420, 0.3], [250, 400, -1.0]]) hoja(x, y, a);
    flor(110, 110, 52, 0.2); flor(370, 100, 40, 1.1); flor(250, 265, 54, 0.6); flor(90, 400, 40, 0.9); flor(405, 350, 50, 0.1); flor(250, 480, 34, 1.6);
  }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rx, ry); return paño('#ffffff', { map: tx, side: THREE.DoubleSide });
}
/** Mandil: peto y falda que siguen el torso, ribete crema y tirantes al cuello. */
export function ponerMandil(torso, F, color, rTorso) {
  const N = 48; const M = 40; const y0 = -0.04; const y1 = F.cuello * 0.76; const media = (y) => mez(1.25, 0.62, suave((y - 0.10) / 0.22)); const P = (u, y, e = 0.013) => { const a = u * media(y); const r = rTorso(y) + e; return V3(Math.sin(a) * r, y, Math.cos(a) * r * F.hondo + 0.002); };
  const g = new THREE.PlaneGeometry(1, 1, N, M); const q = g.attributes.position; for (let j = 0; j <= M; j += 1) for (let i = 0; i <= N; i += 1) { const v = P((i / N) * 2 - 1, mez(y1, y0, j / M), 0.013 + 0.004 * Math.sin(i * 0.9) * (j / M)); q.setXYZ(j * (N + 1) + i, v.x, v.y, v.z); } g.computeVertexNormals();
  const verde = plegar(paño(color, { rx: 9, ry: 9, side: THREE.DoubleSide }), mapaDelantal()); const crema = paño('#f3e3c4', { rx: 2, ry: 6 }); torso.add(malla(g, verde));
  const borde = []; for (let j = 0; j <= 16; j += 1) borde.push(P(-1, mez(y0, y1, j / 16), 0.016)); for (let i = 1; i < 12; i += 1) borde.push(P((i / 12) * 2 - 1, y1, 0.016)); for (let j = 16; j >= 0; j -= 1) borde.push(P(1, mez(y0, y1, j / 16), 0.016)); torso.add(tubo(borde, [0.011, 0.011], crema, 160, 10));
  for (const s of [-1, 1]) { const a = P(s * 0.94, y1, 0.014); torso.add(tubo([a, P(s * 0.80, mez(y1, F.cuello, 0.45), 0.014), V3(s * F.rCuello * 1.5, F.cuello - 0.015, F.rCuello * 0.75), V3(s * F.rCuello * 1.25, F.cuello + 0.012, -F.rCuello * 0.8)], [0.014, 0.014, 0.014], crema, 40, 10)); }
}

/** Bata de laboratorio abierta: faldón, escote con blusa, solapas y bolsillo con plumas. */
export function ponerBata(raiz, torso, F, color, rTorso, ancho = 1) {
  const blanca = tela(color, { rx: 15, ry: 9, side: THREE.DoubleSide }); const P = (x, y, e) => { const r = rTorso(y) + e / F.hondo; return V3(x, y, F.hondo * Math.sqrt(Math.max(0.0001, r * r - x * x))); };
  const parche = (fn, mat, n = 24, m = 30) => { const g = new THREE.PlaneGeometry(1, 1, n, m); const q = g.attributes.position; for (let j = 0; j <= m; j += 1) for (let i = 0; i <= n; i += 1) { const v = fn(i / n, j / m); q.setXYZ(j * (n + 1) + i, v.x, v.y, v.z); } g.computeVertexNormals(); const o = malla(g, mat); torso.add(o); return o; };
  const yA = F.cuello * 0.970; const yB = F.cuello * 0.46; const med = (k) => mez(0.088, 0.006, k); const blusa = tela('#2f8f8a', { rx: 4, ry: 6, side: THREE.DoubleSide });
  parche((u, v) => P((u * 2 - 1) * (med(v) + 0.012), mez(yA, yB, v), 0.013), blusa); for (const y of [0.80, 0.68, 0.57]) { const b = boton(0.011, '#1f6a66'); b.position.copy(P(0, F.cuello * y, 0.018)); b.rotation.x = -0.12; torso.add(b); }
  for (const s of [-1, 1]) { const an = (v) => 0.060 * Math.min(1, v < 0.42 ? 0.55 + v * 1.07 : 1.0) * lim((1.02 - v) / 0.55); parche((u, v) => P(s * (med(v) + u * an(v)), mez(yA, yB, v), 0.020 + 0.007 * Math.sin(u * Math.PI)), blanca); const canto = Array.from({ length: 14 }, (_, i) => { const v = i / 13; return P(s * (med(v) + an(v)), mez(yA, yB, v), 0.020); }); torso.add(tubo(canto, [0.0035, 0.0035], blanca, 50, 8)); }
  const px = 0.125; const py = F.cuello * 0.56; parche((u, v) => P(px + (u - 0.5) * 0.085, py + (0.5 - v) * 0.095, 0.010), blanca, 10, 10); torso.add(tubo([P(px - 0.043, py + 0.046, 0.012), P(px, py + 0.046, 0.013), P(px + 0.043, py + 0.046, 0.012)], [0.004, 0.004], blanca, 12, 8)); ['#e0523a', '#2f6fb0'].forEach((c, i) => { const a = P(px - 0.014 + i * 0.026, py + 0.03, 0.016); torso.add(tubo([a, a.clone().add(V3(0, 0.050, 0.002))], [0.0065, 0.0065], mate(c, { roughness: 0.3 }), 6, 12)); });
  const fa = malla(new THREE.LatheGeometry(new THREE.SplineCurve([[0.262, 0.075], [0.272, 0.0], [0.290, -0.16], [0.325, -0.52], [0.318, -0.525], [0.27, -0.2]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(44), 140, 0.07, Math.PI * 2 - 0.14), plegar(tela(color, { side: THREE.DoubleSide }), mapaFalda(.5, { nace: .12 }))); uvFalda(fa.geometry, 0.075, -0.525); arrugar(fa.geometry, (y, a) => 0.010 * lim((0.02 - y) / 0.5) * (Math.sin(a * 7 + 0.8 * Math.sin(a * 2)) + 0.3 * Math.sin(a * 13 + 1)), 140); fa.scale.set(ancho, 1, 0.8 * ancho); fa.userData.falda = true; raiz.add(fa);
}

/** Punto del cuerpo: ángulo (0 = frente), altura y cuánto se separa. */
const sobre = (p) => (an, y, o) => { const r = p.rTorso(Math.min(y, p.ficha.torso.at(-1)[1] - 0.004)) + o; return V3(Math.sin(an) * r, y, Math.cos(an) * r * p.ficha.hondo); };
const lamina = (g, na, nv, fn, mat) => { const P = []; const I = []; const U = []; for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= na; i += 1) { P.push(...fn(i / na, j / nv).toArray()); U.push(i / na, j / nv); if (i < na && j < nv) { const a = j * (na + 1) + i; I.push(a, a + 1, a + na + 1, a + 1, a + na + 2, a + na + 1); } } const q = new THREE.BufferGeometry(); q.setIndex(I); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.computeVertexNormals(); const m = malla(q, mat); g.add(m); return m; };

/** Peto de overol con tirantes y broches; el pantalón ya es del mismo color. */
export function ponerOverol(p, color) {
  const F = p.ficha; const g = new THREE.Group(); p.torso.add(g); const en = sobre(p); const m = tela(color, { side: THREE.DoubleSide }); const alto = F.hombro[1] * 0.80; const canto = (u, v) => 0.024 - 0.012 * Math.max(Math.abs(u * 2 - 1) ** 10, v ** 12);
  lamina(g, 96, 14, (u, v) => en(u * Math.PI * 2, mez(-0.085, 0.20 * F.cuello, v), 0.030 - 0.006 * v), m); lamina(g, 40, 30, (u, v) => en((u * 2 - 1) * mez(1.10, 0.66, suave(v * 1.3)), mez(0.10 * F.cuello, alto, v), canto(u, v)), plegar(tela(color, { side: THREE.DoubleSide }), mapaPeto()));
  const bol = alto * 0.80; lamina(g, 16, 14, (u, v) => en((u * 2 - 1) * 0.27, mez(bol - 0.15, bol, v), 0.030 - 0.004 * Math.abs(u * 2 - 1) ** 8), plegar(tela(color, { side: THREE.DoubleSide }), mapaBolsillo())); const oro = mate('#d9b45a', { roughness: 0.3, metalness: 0.7 });
  for (const s of [-1, 1]) { const h = Math.max(F.rCuello * 1.45, F.hombro[0] * 0.50); const y = F.hombro[1] + 0.075; g.add(tubo([en(s * 0.50, alto - 0.03, 0.024), en(s * 0.52, mez(alto, F.hombro[1], 0.6), 0.020), V3(s * h, y + 0.012, 0.03), V3(s * h, y - 0.01, -0.07), en(Math.PI - s * 0.55, alto, 0.020), en(Math.PI - s * 0.30, 0.18 * F.cuello, 0.024)], [0.016, 0.016], m, 70, 10)); const b = malla(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 24), oro); b.position.copy(en(s * 0.50, alto - 0.03, 0.044)); b.rotation.x = Math.PI / 2; g.add(b); }
}

/** Saco sobre el mismo cuerpo: escote con camisa, corbata, solapas, cruce, botones y bolsillos. */
export function ponerSaco(p, { color, camisa, corbata }) {
  const F = p.ficha; const g = new THREE.Group(); p.torso.add(g); const en = sobre(p); const m = tela(color, { side: THREE.DoubleSide }); const y0 = F.cuello * 0.36; const y1 = F.cuello - 0.045; const abre = (y) => 0.46 * suave((y - y0) / (y1 - y0)) ** 0.75;
  lamina(g, 24, 40, (u, v) => { const y = mez(y0 - 0.01, F.cuello + 0.004, v); return en((u * 2 - 1) * (abre(Math.min(y, y1)) + 0.03 + 0.5 * suave((v - 0.85) / 0.15)), y, 0.016); }, tela(camisa, { side: THREE.DoubleSide }));
  for (const s of [-1, 1]) {
    lamina(g, 16, 50, (u, v) => { const y = mez(y0, y1 + 0.02, v); const an = 0.36 * Math.sin(Math.PI * Math.min(1, 0.05 + v * 0.78)) ** 0.8; return en(s * (abre(y) - 0.02 + u * an), y, 0.020 + 0.013 * Math.sin(Math.PI * Math.min(1, u * 1.1))); }, m);
    lamina(g, 18, 4, (u, v) => en(s * mez(0.62, 1.12, u), F.cuello * 0.12 + v * 0.038, 0.014 + 0.008 * Math.sin(Math.PI * v)), m);
  }
  g.add(tubo(Array.from({ length: 22 }, (_, i) => en(0.06, mez(-0.07, y0, i / 21), 0.004)), [0.0045, 0.0045], m, 60, 8));
  for (const k of [0.90, 0.55]) { const b = boton(0.014, '#241c20'); b.position.copy(en(0, y0 * k, 0.009)); g.add(b); }
  const c = mate(corbata, { roughness: 0.6, sheen: 0.4, side: THREE.DoubleSide }); const n = y1 - 0.035; lamina(g, 8, 30, (u, v) => en((u * 2 - 1) * Math.min(mez(0.15, 0.075, v), 0.9 * abre(mez(y0, n, v))), mez(y0, n, v), 0.022 + 0.007 * Math.cos((u - 0.5) * Math.PI)), c); const q = malla(new THREE.SphereGeometry(0.027, 20, 16), c); q.scale.set(1.15, 0.95, 0.75); q.position.copy(en(0, n + 0.004, 0.028)); g.add(q);
}

/** Capucha caída sobre la espalda, con sus dos cordones. */
export function ponerCapucha(p, color) {
  const F = p.ficha; const g = new THREE.Group(); p.torso.add(g); const m = plegar(tela(color), mapaCapucha()); const r = Math.max(F.rCuello * 1.28, 0.10); const y = F.cuello - 0.012; const P = []; const R = [];
  for (let i = 0; i <= 40; i += 1) { const a = (i / 40) * Math.PI * 2; const atras = (1 - Math.cos(a)) / 2; P.push(V3(Math.sin(a) * (r + 0.050 * atras), y - 0.030 * (1 - atras) + 0.012 * atras, Math.cos(a) * r * 0.92 - 0.050 * atras)); R.push(0.026 + 0.040 * atras ** 1.5); }
  g.add(tubo(P, R, m, 120, 20)); const c = mate('#f4f1ea', { roughness: 0.8 }); const en = sobre(p);
  for (const s of [-1, 1]) g.add(tubo([V3(s * r * 0.36, y - 0.035, r * 0.94 + 0.012), en(s * 0.24, y - 0.11, 0.026), en(s * 0.22, y - 0.19 - 0.02 * s, 0.014)], [0.007, 0.007], c, 30, 8));
}
