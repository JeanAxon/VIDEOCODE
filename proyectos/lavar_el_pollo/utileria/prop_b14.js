// Parte 14: los tres consejos del refri (solo se lee el de la llave tachada) y la mesa larga con las siete ensaladas.
import * as THREE from 'three';
import { crearRefri } from './refri.js';
import { crearPlatoEnsalada } from './platos.js';
import { M, al, caja, lienzo } from './base_objetos.js';
/** Dedo índice estirado, los demás cerrados. */
export const SENALA = { d: [[0.02, 0.06, 0.04, 0.04], [1.20, 1.45, 0.90, 0.0], [1.25, 1.50, 0.90, -0.04], [1.25, 1.50, 0.90, -0.10]], p: [[0.62, -0.66, 0.38], [-0.10, -0.80, 0.58]] };
const renglones = (sem, fondo) => lienzo(400, 520, (g) => { g.fillStyle = fondo; g.fillRect(0, 0, 400, 520); g.strokeStyle = '#8b8378'; g.lineCap = 'round'; g.lineWidth = 15; g.beginPath(); g.moveTo(70, 128); g.lineTo(250 + 60 * al(sem), 128); g.stroke(); g.lineWidth = 10; for (let i = 0; i < 7; i += 1) { g.beginPath(); g.moveTo(50, 192 + i * 42); for (let x = 50; x <= 230 + 120 * al(i + sem, 4); x += 10) g.lineTo(x, 192 + i * 42 + 2.5 * Math.sin(x * 0.09 + i)); g.stroke(); } });
/** Refri de la casa con los papeles más arriba; el de la llave queda a la derecha, sobre la nuera. */
export function crearRefriConsejos() {
  const r = crearRefri(); const [llave, b, c] = r.papeles; [[llave, 0.385, 2.70], [b, 0.0, 2.68], [c, -0.385, 2.71]].forEach(([p, x, y]) => { p.position.x = x; p.position.y = y; p.scale.setScalar(1.13); }); [[b, 3, '#fff3c4'], [c, 8, '#fffdf6']].forEach(([p, s, f]) => { p.children[0].material.map = renglones(s, f); }); const sitio = [c, b, llave].map((p) => [p, p.position.clone(), p.rotation.z]); /** Los papeles llegan uno a uno desde el frente y el imán los clava. `k`: 0..1 de cada uno. */ r.llegan = (ks, t) => sitio.forEach(([p, q, g], i) => { const k = ks[i]; const u = 1 - k; p.visible = k > 0.01; p.position.set(q.x + 0.08 * u * (i - 1), q.y + 0.42 * u, q.z + 0.85 * u); p.rotation.z = g + 0.9 * u * (i % 2 ? 1 : -1); p.rotation.x = -0.5 * u; p.scale.setScalar(1.13 * (1 + 0.10 * Math.sin(Math.PI * Math.min(1, Math.max(0, (k - 0.85) / 0.15))))); }); r.llave = llave; r.otros = [b, c]; return r;
}
export const MESA = { y: 1.27, z0: -0.70, z1: 2.14, w: 1.42 };
/** Siete platos en dos filas alternadas; el último (junto a ellas) es el único que brilla. */
export function crearMesaSiete() {
  const grupo = new THREE.Group(); const veta = M('#ffffff', 0.5, { clearcoat: 0.25, map: lienzo(512, 1024, (g) => { g.fillStyle = '#c98f52'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 170; i += 1) { g.strokeStyle = '#7d4a1e'; g.globalAlpha = 0.05 + al(i) * 0.14; g.lineWidth = 0.6 + al(i, 4) * 2.6; g.beginPath(); const x = al(i, 9) * 512; for (let y = 0; y <= 1024; y += 16) g.lineTo(x + Math.sin(y * 0.009 + al(i) * 6) * 8, y); g.stroke(); } g.globalAlpha = 0.5; g.fillStyle = '#6b3d18'; for (const x of [128, 256, 384]) g.fillRect(x - 1.5, 0, 3, 1024); }) }); const pata = M('#8a5427', 0.55); const { y, z0, z1, w } = MESA; const L = z1 - z0; const zc = (z0 + z1) / 2;
  const tabla = caja(w, 0.07, L, veta, 0, y - 0.035, zc, 0.03); const uv = tabla.geometry.attributes.uv; const p = tabla.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) uv.setXY(i, p.getX(i) / w + 0.5, p.getZ(i) / L + 0.5); grupo.add(tabla, caja(w - 0.16, 0.12, L - 0.16, pata, 0, y - 0.13, zc)); for (const a of [-1, 1]) for (const b of [z0 + 0.14, z1 - 0.14]) grupo.add(caja(0.11, y - 0.08, 0.11, pata, a * (w / 2 - 0.14), (y - 0.08) / 2, b));
  const platos = Array.from({ length: 7 }, (_, i) => { const q = crearPlatoEnsalada({ duena: 'mitad', semilla: i * 3 + 1, bacterias: 2 }); q.grupo.position.set(i % 2 ? 0.325 : -0.325, y + 0.001, 1.76 - i * 0.35); grupo.add(q.grupo); return q; }); return { grupo, tabla, platos, /** Cada plato cae en su sitio: baja, pega y rebota una vez. */ servir(k) { platos.forEach((q, i) => { const v = k(i); const h = v < 0.6 ? 1 - (v / 0.6) ** 2 : 0.09 * Math.sin((Math.PI * (v - 0.6)) / 0.4); q.grupo.visible = v > 0; q.grupo.position.y = y + 0.001 + 0.85 * h; }); } };
}
/** Las diez pantallas de abajo que no hicieron caso. */
export const GRISES = new Set(Array.from({ length: 150 }, (_, i) => i + 150).sort((a, b) => al(a, 41) - al(b, 41)).slice(0, 10));
/** Hoja que tapa la lente y se va. */
export function crearHojaLente(hoja) { const g = new THREE.Group(); const h = hoja(4.2, 0.62, 0.30); h.position.y = -0.33; g.add(h); return { grupo: g, /** k = 0 tapa el cuadro, 1 ya salió por abajo. */ quitar(camara, k) { g.visible = k < 0.999; g.quaternion.copy(camara.quaternion); g.position.set(0.05 * k, -0.62 * k, -0.42).applyQuaternion(camara.quaternion).add(camara.position); g.rotateZ(0.5 * k); } }; }
/** Quita la barra del fregadero para mirar la cocina desde la sala. `C.limpio` la devuelve sola en el fotograma siguiente. */
export function despejarFrente(C) {
  if (!C.frente14) { C.frente14 = C.cocina.children.filter((o) => !C.fondo.includes(o)); const antes = C.limpio; C.limpio = (o) => { C.frente14.forEach((m) => { m.visible = true; }); antes(o); }; } C.frente14.forEach((m) => { m.visible = false; });
}
