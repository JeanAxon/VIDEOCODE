// Ensaladera de barro esmaltado con lechuga rizada, jitomate y pepino.
import * as THREE from 'three';
const al = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
const mez = (a, b, k) => a + (b - a) * k;
const F = (color, r = 0.5, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: r, ...extra });
/** Hoja de lechuga: punta redonda, nervio claro y borde con ondas anchas y suaves (sin picos). */
function hoja(sem, L, W) {
  const N = 90; const M = 72; const g = new THREE.PlaneGeometry(1, 1, M, N); const p = g.attributes.position; const col = new Float32Array(p.count * 3); const c = new THREE.Color(); const claro = new THREE.Color('#e6f0b4'); const verde = new THREE.Color('#86c437'); const oscuro = new THREE.Color('#4f9a24');
  const s1 = 1.6 + al(sem) * 0.5; for (let j = 0; j <= N; j += 1) for (let i = 0; i <= M; i += 1) {
    const u = j / N; const v = (i / M) * 2 - 1; const a = Math.abs(v); const lado = v < 0 ? 1.7 : 0; const cuerpo = u < 0.60 ? mez(0.34, 1, Math.sin((u / 0.60) * Math.PI / 2) ** 1.3) : Math.sqrt(Math.max(0, 1 - ((u - 0.60) / 0.402) ** 2)); const ancho = W * 1.06 * cuerpo;
    const vuelta = u * 2.6 * Math.PI * s1 / 1.6 + lado + sem; const punta = Math.max(0, (u - 0.72) / 0.28); const riz = a ** 2.6 * (1 - punta) + punta ** 1.5 * 0.40; const ola = Math.sin(vuelta * (1 - punta) + punta * (v * 2.6 + sem + 2.6 * Math.PI)) + 0.22 * Math.sin(vuelta * 2.1 + 1.3) * (1 - punta);
    const k = j * (M + 1) + i; p.setXYZ(k, v * ancho * (1 + 0.035 * Math.sin(vuelta * 1.0 + 0.8) * a), u * L, 0.18 * L * Math.sin(u * 2.5) + 0.34 * W * v * v * cuerpo + W * 0.135 * ola * riz - 0.010 * Math.exp(-((v / 0.07) ** 2)) * (1 - u) + 0.0022 * Math.sin(u * 34 - a * 10) * (1 - a) * Math.min(1, a * 5));
    const t = Math.min(1, a * 0.75 + u * 0.55); c.copy(claro).lerp(verde, Math.min(1, t * 1.25)).lerp(oscuro, Math.max(0, t - 0.80) * 1.5); const nervio = Math.exp(-((v / (0.075 * (1.15 - u))) ** 2)) * (1 - 0.75 * u); const venas = 0.30 * Math.max(0, Math.sin(u * 34 - a * 10)) ** 6 * (1 - a) * (1 - 0.5 * u); c.lerp(claro, Math.min(1, 0.85 * nervio + venas)); col.set([c.r, c.g, c.b], k * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, F('#ffffff', 0.46, { vertexColors: true, side: THREE.DoubleSide, clearcoat: 0.35, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#dfff8a') })); m.castShadow = m.receiveShadow = true; return m;
}
export const crearHoja = hoja;
export function crearEnsalada({ R = 0.22 } = {}) {
  const grupo = new THREE.Group(); const perfil = [[0, 0.01], [0.40, 0.0], [0.46, 0.05], [0.78, 0.30], [0.97, 0.66], [1.0, 0.80], [0.965, 0.80], [0.90, 0.62], [0.70, 0.32], [0.4, 0.12], [0, 0.10]].map(([x, y]) => new THREE.Vector2(x * R, y * R));
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c8693a'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#f6e7c8'; g.fillRect(0, 86, 1024, 44); g.fillStyle = '#a83a24'; for (let i = 0; i < 32; i += 1) { g.beginPath(); g.moveTo(i * 32, 130); g.lineTo(i * 32 + 16, 88); g.lineTo(i * 32 + 32, 130); g.fill(); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping;
  const plato = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(70), 90), F('#ffffff', 0.35, { map: tx, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide })); plato.castShadow = plato.receiveShadow = true; grupo.add(plato); const hojas = [];
  const poner = (n, r, y, incl, L, W, f) => { for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2 + f; const h = hoja(i * 2.3 + f * 7, L * (0.9 + 0.2 * al(i + f)), W); h.rotation.order = 'YXZ'; h.rotation.set(incl + 0.18 * (al(i + 3 + f) - 0.5), a, 0.25 * (al(i + 9 + f) - 0.5)); h.position.set(Math.sin(a) * r, y, Math.cos(a) * r); grupo.add(h); hojas.push(h); } };
  poner(9, R * 0.36, R * 0.36, 0.95, R * 1.05, R * 0.42, 0.2); poner(7, R * 0.18, R * 0.55, 0.72, R * 0.90, R * 0.40, 0.9); poner(4, R * 0.04, R * 0.70, 0.42, R * 0.66, R * 0.34, 0.4);
  const rojo = F('#d8301e', 0.25, { clearcoat: 1, clearcoatRoughness: 0.1 }); for (const [a, r, y, e] of [[0.363, 0.60, 0.98, 0.19], [4.775, 0.608, 0.96, 0.19], [5.413, 0.568, 0.992, 0.17]] /* medidos: ninguno atraviesa una hoja */) { const t = new THREE.Mesh(new THREE.SphereGeometry(R * e, 28, 20), rojo); t.position.set(Math.sin(a) * r * R, y * R, Math.cos(a) * r * R); t.castShadow = true; grupo.add(t); }
  const pulpa = F('#dcebb0', 0.35, { clearcoat: 0.6 }); const cascara = F('#3f7d2a', 0.4); for (const [a, r, y] of [[1.2, 0.66, 0.98], [3.4, 0.62, 1.0]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.20, R * 0.20, R * 0.05, 32), [cascara, pulpa, pulpa]); p.position.set(Math.sin(a) * r * R, y * R, Math.cos(a) * r * R); p.rotation.set(0.7, a, 0.2, 'YXZ'); p.castShadow = true; grupo.add(p); }
  return { grupo, hojas, R };
}
