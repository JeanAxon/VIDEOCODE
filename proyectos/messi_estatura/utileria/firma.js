// La servilleta que se firma trazo a trazo: repite los garabatos de `servilleta` (objetos2.js) y da dónde va la punta del bolígrafo.
import { servilleta } from './objetos2.js';
import { lim, mez } from './base3d.js';
const FILAS = [[0.16, 0.12, 0.72], [0.16, 0.24, 0.66], [0.16, 0.36, 0.52]];
const fila = ([x, y, l], f, q) => [x + l * q, y + (11 * Math.sin(q * 120 + f) + 6 * Math.sin(q * 71 + f * 3)) / 1024];
const lazo = (q) => [0.30 + 0.46 * q + 0.055 * Math.sin(q * 34), 0.70 + 0.085 * Math.cos(q * 34) * (1 - 0.6 * q) - 0.03 * q];
const raya = (q) => [(1 - q) ** 2 * 0.26 + 2 * q * (1 - q) * 0.60 + q * q * 0.84, (1 - q) ** 2 * 0.81 + 2 * q * (1 - q) * 0.77 + q * q * 0.80];
/** `.escribe(a, b, c)`: cuánto va de la tercera línea, de la firma y de la raya final (0 a 1). `.punta(parte, k)`: punta en el mundo. */
export function servilletaFirmada() {
  const g = servilleta({ escrito: 0, arruga: 1 }); const mat = g.children[0].material; const t = mat.map; const lienzo = t.image; const limpia = document.createElement('canvas'); limpia.width = limpia.height = 1024; limpia.getContext('2d').drawImage(lienzo, 0, 0, 1024, 1024); const c = lienzo.getContext('2d'); let ultimo = '';
  const traza = (fn, k, ancho, corte = null) => { if (k <= 0) return; c.lineWidth = ancho; c.beginPath(); for (let i = 0; i <= 200 * k; i += 1) { const [x, y] = fn(i / 200); if (i && !corte?.(i / 200)) c.lineTo(x * 1024, y * 1024); else c.moveTo(x * 1024, y * 1024); } c.stroke(); };
  g.escribe = (a, b, d) => { const clave = [a, b, d].map((x) => lim(x).toFixed(3)).join(); if (clave === ultimo) return g; ultimo = clave; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(limpia, 0, 0); c.strokeStyle = '#23408f'; c.lineCap = c.lineJoin = 'round'; FILAS.forEach((q, f) => traza((k) => fila(q, f, k), f < 2 ? 1 : lim(a), 5, (k) => Math.sin(k * 23 + f * 2) > 0.90)); traza(lazo, lim(b), 7); traza(raya, lim(d), 7); t.needsUpdate = true; return g; };
  g.punta = (parte, k) => { const [u, v] = parte === 'linea' ? fila(FILAS[2], 2, k) : parte === 'firma' ? lazo(k) : raya(k); const r = g.rotation.y; const x = (u - 0.5) * g.S; const z = (v - 0.5) * g.S; return [g.position.x + x * Math.cos(r) + z * Math.sin(r), g.position.y + 0.012, g.position.z - x * Math.sin(r) + z * Math.cos(r)]; };
  g.entre = (a, b, k, alto = 0.03) => a.map((x, i) => mez(x, b[i], k) + (i === 1 ? alto * Math.sin(Math.PI * k) : 0)); return g.escribe(0, 0, 0);
}
