// Gafete en blanco: SOY y una línea vacía. La madre le escribe CARLITOS con un plumón; la tinta sigue a la punta.
import * as THREE from 'three';
import { V3, aV3, lienzo, malla, caja, cilindro, mate, mez } from './malla.js';
import { liston } from './tela_plana.js';

const W = 0.42; const H = 0.27; const PX = 1024; const PY = Math.round((PX * H) / W);
// trazos de cada letra en una caja de 1 × 1 (y hacia abajo)
const arco = (cx, cy, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const q = a + ((b - a) * i) / n; return [cx + rx * Math.cos(q), cy + ry * Math.sin(q)]; }); const P = Math.PI;
const LETRAS = { C: [arco(0.55, 0.5, 0.45, 0.5, -0.25 * P, -1.75 * P)], A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.64], [0.8, 0.64]]], R: [[[0.08, 1], [0.08, 0], [0.5, 0], ...arco(0.5, 0.26, 0.40, 0.26, -0.5 * P, 0.5 * P), [0.08, 0.52]], [[0.5, 0.52], [0.95, 1]]], L: [[[0.1, 0], [0.1, 1], [0.85, 1]]], I: [[[0.5, 0], [0.5, 1]]], T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]], O: [arco(0.5, 0.5, 0.48, 0.5, -0.5 * P, 1.5 * P, 24)], S: [[...arco(0.5, 0.25, 0.40, 0.25, -0.15 * P, -1.5 * P), ...arco(0.5, 0.75, 0.42, 0.25, -0.5 * P, 0.85 * P)]] };
const ANCHO = { I: 0.30, C: 0.95, L: 0.80, O: 1.05 }; const X0 = 92; const Y0 = 372; const ALTO = 158; const ESP = 30; const LETRA = 98;
const trazos = (() => { const r = []; let x = X0; for (const l of 'CARLITOS') { const a = (ANCHO[l] || 0.92) * LETRA; for (const q of LETRAS[l]) r.push(q.map(([u, v]) => [x + u * a, Y0 + v * ALTO + 5 * Math.sin(x * 0.05)])); x += a + ESP; } return r; })();
// recorrido con saltos en el aire entre trazos; el salto cuenta la mitad
const tramos = []; let total = 0; trazos.forEach((q, i) => { if (i) { const a = trazos[i - 1].at(-1); const L = 0.45 * Math.hypot(q[0][0] - a[0], q[0][1] - a[1]); tramos.push({ a, b: q[0], de: total, L, aire: true }); total += L; } for (let j = 1; j < q.length; j += 1) { const L = Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1]); tramos.push({ a: q[j - 1], b: q[j], de: total, L, aire: false }); total += L; } });

export function crearGafete() {
  const g = new THREE.Group(); const pintar = (c, k) => {
    c.fillStyle = '#fdfbf4'; c.fillRect(0, 0, PX, PY); c.fillStyle = '#3f4650'; c.fillRect(0, 0, PX, 210); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 168px SoraVideo, sans-serif'; c.fillText('SOY', PX / 2, 166); c.strokeStyle = '#6b7078'; c.lineWidth = 9; c.beginPath(); c.moveTo(80, 570); c.lineTo(PX - 80, 570); c.stroke();
    c.strokeStyle = '#15357a'; c.lineWidth = 30; c.lineCap = c.lineJoin = 'round'; const s = k * total; for (const q of tramos) { if (q.aire || q.de >= s) continue; const u = Math.min(1, (s - q.de) / Math.max(1e-6, q.L)); c.beginPath(); c.moveTo(...q.a); c.lineTo(mez(q.a[0], q.b[0], u), mez(q.a[1], q.b[1], u)); c.stroke(); }
  };
  const t = lienzo(PX, PY, (c) => pintar(c, 0)); g.add(caja(W + 0.018, H + 0.018, 0.010, mate('#d8dbe0', { roughness: 0.4 }), 0, 0, 0, 0.008)); const f = malla(new THREE.PlaneGeometry(W, H), mate('#ffffff', { map: t, roughness: 0.85, specularIntensity: 0.15 }), 0, 0, 0.0058); f.castShadow = false; g.add(f);
  g.add(caja(0.055, 0.050, 0.020, new THREE.MeshStandardMaterial({ color: '#aeb5bd', metalness: 0.8, roughness: 0.3 }), 0, H / 2 + 0.020, 0.004, 0.006)); let ult = 0;
  /** k: 0 vacío, 1 CARLITOS completo. */
  g.escribir = (k) => { const q = Math.round(k * 400) / 400; if (q !== ult) { ult = q; t.repintar((c) => pintar(c, q)); } return g; };
  /** Dónde va la punta del plumón, en el mundo, y si va por el aire. */
  g.punta = (k) => { const s = Math.min(0.99999, Math.max(0, k)) * total; const q = tramos.findLast((x) => x.de <= s); const u = Math.min(1, (s - q.de) / Math.max(1e-6, q.L)); const x = mez(q.a[0], q.b[0], u); const y = mez(q.a[1], q.b[1], u); g.updateWorldMatrix(true, false); return g.localToWorld(V3((x / PX - 0.5) * W, (0.5 - y / PY) * H, 0.007 + (q.aire ? 0.022 * Math.sin(Math.PI * u) : 0))); };
  g.normal = () => V3(0, 0, 1).transformDirection(g.matrixWorld); return g;
}
/** Prende el gafete al pecho de una persona. */
export function prender(g, p, { y = 0.46, x = 0 } = {}) { const r = p.rTorso(y) + 0.012; const a = Math.asin(x / r); g.position.set(x, y, Math.cos(a) * r * p.ficha.hondo + 0.022); g.rotation.set(-0.03, a * 0.7, -0.02); p.torso.add(g); g.updateMatrix(); const cinta = new THREE.Group(); const m = mate('#2f6fa8', { roughness: 0.9, specularIntensity: 0.15, side: THREE.DoubleSide }); const yb = y + H / 2 + 0.050; const k = p.ficha.hondo; const en = (px, py, d) => { const q = p.rTorso(Math.min(py, p.ficha.cuello - 0.03)) + d; return V3(px, py, Math.sqrt(Math.max(0, q * q - px * px)) * k); };
  for (const s of [-1, 1]) cinta.add(liston([en(s * 0.195, 0.800, 0.010), en(s * 0.165, 0.755, 0.022), en(s * 0.095, 0.695, 0.022), V3(x + s * 0.010, yb, g.position.z + 0.004 + 0.003 * s)], () => 0.0145, (q) => [q.x, 0.02, q.z * 1.6], m, { grueso: 0.003 })); /* cinta azul al cuello: con los cordones de la sudadera parecía colgar de ellos */
  const aro = malla(new THREE.TorusGeometry(0.017, 0.0042, 10, 28), new THREE.MeshStandardMaterial({ color: '#c3c9cf', metalness: 0.8, roughness: 0.3 }), x, yb - 0.012, g.position.z + 0.006); cinta.add(aro); cinta.applyMatrix4(g.matrix.clone().invert()); g.add(cinta); return g; }
/** Plumón grueso: `.poner(punta, cola)`, igual que la pluma de `escribirCon`. */
export function crearPlumon() {
  const g = new THREE.Group(); const az = mate('#1d3f8f', { roughness: 0.35, clearcoat: 0.5 }); const partes = [cilindro(0.0045, 0.0085, 0.020, mate('#12275c', { roughness: 1 })), cilindro(0.010, 0.017, 0.028, mate('#e9ebee', { roughness: 0.5 })), cilindro(0.0185, 0.0185, 0.175, az), cilindro(0.0165, 0.0165, 0.012, mate('#e9ebee', { roughness: 0.5 }))]; let y = 0; for (const m of partes) { const h = m.geometry.parameters.height; m.geometry.translate(0, 0, 0); m.rotation.x = m === partes[3] ? Math.PI / 2 : -Math.PI / 2; m.position.z = y + h / 2; y += h; g.add(m); }
  // en three, el radio de arriba del cilindro es el primero: girado −90° queda hacia −Z, que es la punta
  g.poner = (punta, cola) => { const c = aV3(cola).normalize(); g.position.copy(aV3(punta)); g.quaternion.setFromUnitVectors(V3(0, 0, 1), c); g.updateMatrixWorld(true); return g; }; g.largo = y; return g;
}
