// Escena 18: guirnalda de papel con dos grupos de cuatro niños de la mano; en cada uno, uno distinto y sus tres amigos.
import * as THREE from 'three';
import { V3, lienzo, mate, malla } from './malla.js';
import { CM } from './papel.js';
const TINTA = '#1f4fa8'; const PASO = 58; const ALTO = 158; const E = 8;

/** Cada niño: [centímetros, color de la camisa, pelo]. */
export const GRUPO = { bajo: [[126, null, 0], [104, '#1f8f7c', 1], [129, null, 1], [125, null, 0]], alto: [[125, null, 1], [128, null, 0], [150, '#c4472f', 1], [126, null, 0]] };
/** Tira de papel con cuatro niños: `abrir(k)` 0 = plegada, 1 = casi recta. El centro abajo queda en el origen. */
export function crearTira(niños) {
  const N = niños.length; const ancho = PASO * N + 6; const W = ancho * E; const H = ALTO * E; const cx = (i) => (3 + PASO * (i + 0.5)) * E; const Y = (cm) => H - (cm + 1.5) * E;
  const uniones = niños.slice(1).map((b, i) => { const a = niños[i]; return { x: 3 + PASO * (i + 1), y: 0.46 * (a[0] + b[0]) / 2 }; });
  const tex = lienzo(W, H, (g) => {
    g.lineCap = g.lineJoin = 'round';
    const cuerpo = (crece, color) => { g.fillStyle = g.strokeStyle = color; const linea = (w, ps) => { g.lineWidth = w * E + 2 * crece; g.beginPath(); ps.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
      niños.forEach(([h], i) => { const x = cx(i); const q = (a, b) => [x + a * h * E, Y(b * h)]; g.beginPath(); g.arc(x, Y(0.868 * h), 0.128 * h * E + crece, 0, 7); g.fill(); linea(0.07 * h, [q(0, 0.74), q(0, 0.68)]); g.beginPath(); [q(-0.10, 0.69), q(0.10, 0.69), q(0.125, 0.37), q(-0.125, 0.37)].forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.lineWidth = 0.03 * h * E + 2 * crece; g.stroke(); g.fill(); for (const s of [-1, 1]) { linea(0.105 * h, [q(s * 0.072, 0.36), q(s * 0.080, 0.055)]); linea(0.075 * h, [q(s * 0.085, 0.040), q(s * 0.125, 0.040)]); const u = s < 0 ? uniones[i - 1] : uniones[i]; linea(0.082 * h, u ? [q(s * 0.10, 0.665), [u.x * E, Y(u.y)]] : [q(s * 0.10, 0.665), q(s * 0.20, 0.47)]); } });
      for (const u of uniones) { g.beginPath(); g.arc(u.x * E, Y(u.y), 6.4 * E + crece, 0, 7); g.fill(); } };
    cuerpo(20, '#f6f2ea'); cuerpo(6, TINTA); cuerpo(0, '#fbf8f0');
    niños.forEach(([h, camisa, pelo], i) => { const x = cx(i); const u = h * E; const q = (a, b) => [x + a * u, Y(b * h)]; g.save(); g.beginPath(); [q(-0.10, 0.70), q(0.10, 0.70), q(0.125, 0.37), q(-0.125, 0.37)].forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.lineWidth = 0.03 * u; if (camisa) { g.fillStyle = g.strokeStyle = camisa; g.fill(); g.stroke(); } g.restore();
      g.strokeStyle = g.fillStyle = TINTA; g.lineWidth = 6; if (!camisa) for (const b of [0.60, 0.53]) { g.beginPath(); g.moveTo(...q(-0.105, b)); g.lineTo(...q(0.105, b)); g.stroke(); } g.beginPath(); g.moveTo(...q(-0.125, 0.362)); g.lineTo(...q(0.125, 0.362)); g.stroke();
      const r = 0.128 * u; const cy = Y(0.868 * h); for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.36, cy, r * 0.10, 0, 7); g.fill(); } g.lineWidth = 7; g.beginPath(); g.arc(x, cy + r * 0.16, r * 0.38, 0.35, Math.PI - 0.35); g.stroke();
      g.save(); g.beginPath(); g.arc(x, cy, r + 2, 0, 7); g.clip(); g.beginPath(); g.moveTo(x - r * 1.1, cy - r * (pelo ? 0.05 : 0.30)); g.quadraticCurveTo(x - r * 0.2, cy - r * 0.55, x + r * 0.4, cy - r * 0.62); g.quadraticCurveTo(x + r * 0.85, cy - r * 0.45, x + r * 1.1, cy - r * (pelo ? 0.05 : 0.30)); g.lineTo(x + r * 1.1, cy - r * 1.2); g.lineTo(x - r * 1.1, cy - r * 1.2); g.closePath(); g.fill(); g.restore(); });
  });
  const L = ancho * CM; const A = ALTO * CM; const S = N * 12; const geo = new THREE.PlaneGeometry(L, A, S, 1); const base = geo.attributes.position.array.slice(); const mat = mate('#ffffff', { map: tex, alphaTest: 0.5, roughness: 1, specularIntensity: 0.12, side: THREE.DoubleSide, emissive: new THREE.Color('#fff3df'), emissiveMap: tex, emissiveIntensity: 0.06 });
  const g = new THREE.Group(); const hoja = malla(geo, mat); g.add(hoja); const p = PASO * CM; let ang = 0;
  const lugar = (x, y) => { const u = x + L / 2 - 3 * CM; const i = Math.floor(u / p); const f = u / p - i; const z = (i % 2 ? 1 - f : f) * p; return V3(x * Math.cos(ang), y, (z - p / 2) * Math.sin(ang)); };
  // luz de cada par de manos
  const halo = lienzo(256, 256, (c) => { const f = c.createRadialGradient(128, 128, 10, 128, 128, 126); f.addColorStop(0, 'rgba(255,236,120,1)'); f.addColorStop(0.36, 'rgba(255,190,20,.95)'); f.addColorStop(0.46, 'rgba(255,150,10,.45)'); f.addColorStop(1, 'rgba(255,190,40,0)'); c.fillStyle = f; c.fillRect(0, 0, 256, 256); });
  const luces = uniones.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); m.renderOrder = 3; g.add(m); return m; });
  g.encender = (...k) => { luces.forEach((m, i) => { const v = k[i] ?? k[0] ?? 0; m.visible = v > 0.01; m.scale.setScalar(0.4 + 0.6 * v); m.material.opacity = Math.min(1, v); }); return g; };
  g.abrir = (k) => { ang = (1 - k) * 1.45; const q = geo.attributes.position; for (let i = 0; i < q.count; i += 1) { const v = lugar(base[i * 3], base[i * 3 + 1] + A / 2); q.setXYZ(i, v.x, v.y, v.z); } q.needsUpdate = true; geo.computeVertexNormals(); luces.forEach((m, i) => { m.position.copy(lugar(uniones[i].x * CM - L / 2, (uniones[i].y + 1.5) * CM)).add(V3(0, 0, 0.012)); }); return g; };
  g.largo = () => L * Math.cos(ang); g.punta = (s, y) => { g.updateMatrixWorld(true); return g.localToWorld(lugar(s * (L / 2 - 5 * CM), y)); }; g.colocar = (x, y, z, giro = 0) => { g.position.set(x, y, z); g.rotation.y = giro; return g; }; g.encender(0); return g.abrir(0.75);
}
