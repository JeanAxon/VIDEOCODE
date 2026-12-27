// Dos albañiles sobre el cuerpo de `persona.js`: casco de ala completa, chaleco con bandas, botas y guantes.
// 'prisa': el de la cubeta (su silueta es la sombra del beat 3). 'riega': la albañil de la manguera.
import * as THREE from 'three';
import { V3, lim, suave, gauss, malla, tubo, mate, paño, lienzo } from './malla.js';
import { crearPersona } from './persona.js';

const QUIEN = {
  prisa: { tipo: 'papa', ropa: 'camisa', camisa: '#7d93a8', pantalon: '#5b5348', bota: '#8a5a2c', casco: '#f4b81f', chaleco: '#ff6a1f', pelo: '#221813', tono: [0.90, 0.85, 0.82], guante: '#c9a15c' },
  riega: { tipo: 'otra', ropa: 'sueter', camisa: '#4f7f86', pantalon: '#3f4c63', bota: '#7a4d2a', casco: '#f7f5ee', chaleco: '#c7e02c', pelo: '#2a1a12', tono: [1.0, 0.98, 0.96], guante: '#5f8f6a' },
};
function casco(color) {
  const g = new THREE.Group(); const m = mate(color, { roughness: 0.30, clearcoat: 0.6, clearcoatRoughness: 0.25, side: THREE.DoubleSide }); const s = new THREE.SphereGeometry(1, 96, 50, 0, Math.PI * 2, 0, Math.PI / 2); const p = s.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const alto = suave(y / 0.5); const k = 1 + alto * (0.050 * gauss(x, 0.09) + 0.028 * (gauss(x - 0.34, 0.06) + gauss(x + 0.34, 0.06))) * lim((0.93 - Math.abs(z)) / 0.2); p.setXYZ(i, x * 0.475 * k, y * 0.435 * k, z * 0.505 * k); } s.computeVertexNormals(); g.add(malla(s, m));
  const al = new THREE.LatheGeometry([[0.97, 0.03], [1.05, 0.004], [1.24, -0.045], [1.27, -0.062], [1.25, -0.078], [1.03, -0.035], [0.96, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 96); const q = al.attributes.position; for (let i = 0; i < q.count; i += 1) { const z = q.getZ(i); const r = Math.hypot(q.getX(i), z); q.setXYZ(i, q.getX(i) * 0.475, q.getY(i) - 0.05 * Math.max(0, r - 1) * (z / r), z * 0.505 * (z > 0 ? 1 + 0.55 * Math.max(0, r - 1) * (z / r) : 1)); } al.computeVertexNormals(); g.add(malla(al, m)); g.position.set(0, 0.175, -0.012); g.rotation.x = -0.20; return g;
}
function chaleco(F, color) {
  const g = new THREE.Group(); const c = new THREE.SplineCurve(F.torso.map(([x, y]) => new THREE.Vector2(x, y))); const pts = c.getPoints(80).filter((p) => p.y > -0.02 && p.y < 0.80).map((p) => new THREE.Vector2(p.x + 0.020, p.y)); const AB = 0.20;
  const tx = lienzo(512, 512, (k) => { k.fillStyle = color; k.fillRect(0, 0, 512, 512); const banda = (x, y, w, h) => { k.fillStyle = '#fff3a0'; k.fillRect(x - (w < h ? 7 : 0), y - (w < h ? 0 : 7), w + (w < h ? 14 : 0), h + (w < h ? 0 : 14)); k.fillStyle = '#dfe4e6'; k.fillRect(x, y, w, h); }; for (const u of [0.115, 0.385, 0.615, 0.885]) banda(u * 512 - 13, 0, 26, 300); banda(0, 318, 512, 34); banda(0, 420, 512, 34); });
  const m = paño('#ffffff', { map: tx, side: THREE.DoubleSide, rx: 26, ry: 14 }); const l = malla(new THREE.LatheGeometry(pts, 90, AB, Math.PI * 2 - 2 * AB), m); l.scale.z = F.hondo; g.add(l); const orla = paño(color); for (const s of [-1, 1]) g.add(tubo(pts.filter((_, i) => i % 6 === 0).map((p) => V3(s * Math.sin(AB) * p.x, p.y, Math.cos(AB) * p.x * F.hondo + 0.002)), [0.012, 0.012], orla, 40, 10)); g.add(tubo(Array.from({ length: 33 }, (_, i) => { const a = AB + (Math.PI * 2 - 2 * AB) * i / 32; return V3(Math.sin(a) * pts[0].x, pts[0].y, Math.cos(a) * pts[0].x * F.hondo); }), [0.011, 0.011], orla, 70, 10)); return g;
}
export function crearAlbanil(quien) {
  const Q = QUIEN[quien]; const per = crearPersona(Q.tipo, { ropa: Q.ropa }); const F = per.ficha; const tinta = (m, c) => { m.color.set(c); m.sheenColor?.set(c).lerp(new THREE.Color('#ffffff'), 0.4); };
  tinta(per.brazos[0].manga.material, Q.camisa); tinta(per.piernas[0].muslo.material, Q.pantalon); per.piernas[0].pie.material.color.set(Q.bota); const hp = new THREE.Color(F.pelo).getHex(); const vistos = new Set(); per.cabeza.traverse((o) => { if (o.isMesh && o.material.color?.getHex() === hp) vistos.add(o.material); }); vistos.forEach((m) => m.color.set(Q.pelo)); const pelo = [...vistos][0] || mate(Q.pelo); per.tono(Q.tono);
  per.cabeza.add(casco(Q.casco)); per.torso.add(chaleco(F, Q.chaleco));
  if (quien === 'prisa') { // bigote: una sola pieza que sigue la piel
    const P = (x, y) => V3(x, y, per.zCara(x, y) + 0.010); per.cabeza.add(tubo([P(-0.125, -0.248), P(-0.085, -0.216), P(-0.03, -0.200), P(0, -0.206), P(0.03, -0.200), P(0.085, -0.216), P(0.125, -0.248)], [0.006, 0.020, 0.025, 0.019, 0.025, 0.020, 0.006], pelo, 44, 14));
  } else {
    // las dos pupilas de esa ficha no van aquí; pestañas y una trenza que cae por la espalda y el hombro
    for (const o of per.ojos) { const { u } = o.globo; o.globo.pupilas = (k) => { const r = 0.44 * (1 - 0.5 * k); u.uP1.value.set(0, 0, r, 0); u.uP2.value.set(0, 0, r, 0); }; const R = F.ojo.r; for (let i = 0; i < 3; i += 1) { const a = (o.s > 0 ? 0.15 : 0.85) * Math.PI + o.s * i * 0.14; const A = V3(Math.cos(a) * R * 1.09, 0, Math.sin(a) * R * 1.09); const B = V3(Math.cos(a) * R * 1.32 + o.s * 0.008, 0.018, Math.sin(a) * R * 1.22); o.sup.add(tubo([A, A.clone().lerp(B, 0.5), B], [0.0065, 0.0045, 0.0014], mate('#1d100a'), 8, 8)); } }
    const T = [[0.02, -0.18, -0.36], [0.10, -0.34, -0.42], [0.22, -0.50, -0.36], [0.31, -0.66, -0.20], [0.34, -0.82, -0.04]]; const cur = new THREE.CatmullRomCurve3(T.map((p) => V3(...p))); for (let i = 0; i < 11; i += 1) { const k = i / 11; const a = cur.getPoint(k); const b = cur.getPoint(Math.min(1, k + 0.13)); const s = i % 2 ? 1 : -1; per.cabeza.add(tubo([a.clone().add(V3(s * 0.030, 0, 0)), a.clone().lerp(b, 0.5).add(V3(s * 0.012, 0, 0.02)), b.clone().add(V3(-s * 0.020, 0, 0))], [0.030, 0.050 * (1 - 0.35 * k), 0.026], pelo, 14, 14)); } per.cabeza.add(tubo([V3(0.335, -0.80, -0.06), V3(0.345, -0.86, 0.0)], [0.036, 0.036], mate('#e8542f'), 8, 14), tubo([V3(0.345, -0.86, 0.0), V3(0.35, -0.93, 0.03), V3(0.345, -1.0, 0.03)], [0.030, 0.040, 0.008], pelo, 12, 14)); per.grupo.scale.set(0.95, 0.97, 0.95);
  }
  /* guantes de carnaza; `.guantes(false)` deja la mano limpia */
  const gua = mate(Q.guante, { roughness: 0.85 }); const lista = []; const uñas = []; per.brazos.forEach((b) => b.mano.traverse((o) => { if (!o.isMesh) return; if (o.material === b.carne.material) lista.push([o, o.material]); else uñas.push(o); })); const puños = per.brazos.map((b) => { const p = tubo([V3(0, 0, 0.03), V3(0, 0, -0.045)], [0.040, 0.052], gua, 10, 20); b.mano.interior.add(p); return p; }); per.guantes = (si) => { lista.forEach(([o, m]) => { o.material = si ? gua : m; }); uñas.forEach((o) => { o.visible = !si; }); puños.forEach((o) => { o.visible = si; }); return per; }; per.guantes(true); per.pie = per.alto; return per;
}
