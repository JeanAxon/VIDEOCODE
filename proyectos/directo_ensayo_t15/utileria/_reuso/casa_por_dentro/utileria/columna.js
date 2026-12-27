// La columna de la casa, vista de fuera, con su grieta. Su contorno es el mismo que usa el macro, para entrar en ella sin que se note.
import * as THREE from 'three';
import { mez, caja, cilindro, mate } from './malla.js';
import { concreto, crearMuro } from './obra.js';
import { crearVarillaVieja } from './varilla.js';

export const A = 0.52; export const HC = 4.3; export const Y_ENTRA = 2.2; export const ANCHO_GRIETA = 0.05; export const ESCALA = 0.05 / 0.23; const VX = 0.01; const VZ = A / 2 - 0.09;
const nueva = () => crearMuro({ x0: -A / 2, x1: A / 2, y0: 0, y1: HC, linea: [[0.05, 0.9], [-0.04, 1.4], [0.05, 1.9], [0.0, 2.4], [0.06, 3.0], [-0.03, 3.6]], prof: 0.24, pintura: concreto('#cfc8ba', { rep: [0.9, 0.9] }), roto: concreto('#8f857a'), semilla: 5, borde: 0.006, zig: 0.06 });
/** Orillas de la grieta en metros del macro: [izquierda, derecha] a la altura y. */
export function crearBordeTapa() { const f = nueva(); const b = (y) => f.bordes(Y_ENTRA + y * ESCALA, ANCHO_GRIETA).map((x) => (x - VX) / ESCALA); b.piel = { color: '#cfc8ba', roto: '#8f857a', rep: 0.9 * ESCALA, corre: [0.9 * VX, 0.9 * Y_ENTRA], frente: (A / 2 - VZ) / ESCALA - 0.14 }; return b; }
/** Dónde va el macro dentro de la columna que está en `p`. */
export const sitioMacro = (p) => [p[0] + VX, p[1] + Y_ENTRA, p[2] + VZ + 0.14 * ESCALA];
export function crearColumna() {
  const h = new THREE.Group(); const gris = concreto('#cfc8ba', { rep: [0.9, 0.9] }); const fr = nueva(); fr.abrir(1, ANCHO_GRIETA); fr.position.z = A / 2; h.add(fr);
  for (const s of [-1, 1]) h.add(caja(0.02, HC, A, gris, s * (A / 2 - 0.01), HC / 2, 0, 0.004)); h.add(caja(A, HC, 0.02, gris, 0, HC / 2, -A / 2 + 0.01, 0.004), caja(A, 0.02, A, gris, 0, HC - 0.01, 0, 0.004));
  // juntas de la cimbra: marcas con grosor, no líneas sueltas; y humedad al pie
  for (const y of [0.72, 3.80]) h.add(caja(A + 0.012, 0.022, A + 0.012, concreto('#bdb5a6', { rep: [0.6, 0.1] }), 0, y, 0, 0.008)); const c = document.createElement('canvas'); c.width = 8; c.height = 128; const q = c.getContext('2d'); const f = q.createLinearGradient(0, 128, 0, 0); f.addColorStop(0, 'rgba(58,44,34,.75)'); f.addColorStop(0.5, 'rgba(70,56,44,.32)'); f.addColorStop(1, 'rgba(70,56,44,0)'); q.fillStyle = f; q.fillRect(0, 0, 8, 128); const m = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), transparent: true, roughness: 0.8, depthWrite: false }); for (let i = 0; i < 4; i += 1) { const p = new THREE.Mesh(new THREE.PlaneGeometry(A, 0.75), m); p.rotation.y = i * Math.PI / 2; p.position.set(Math.sin(i * Math.PI / 2) * (A / 2 + 0.004), 0.375, Math.cos(i * Math.PI / 2) * (A / 2 + 0.004)); p.receiveShadow = true; h.add(p); }
  const v = crearVarillaVieja(); v.scale.setScalar(ESCALA); v.position.set(VX, Y_ENTRA, VZ); h.add(v); h.varilla = v; for (const a of [-1, 1]) for (const b of [-1, 1]) h.add(cilindro(0.03, 0.03, 0.62, mate('#7d4a2c', { roughness: 0.85 }), a * 0.16, HC + 0.28, b * 0.16)); return h;
}
void mez;
