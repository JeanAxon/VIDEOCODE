// Las cinco expresiones de cada variante, de frente y en tres cuartos, con una camiseta distinta por fila.
import { DEFS_ESCENA } from '@libreria/personajes2d/index.js';
import { jugador } from './jugador.js';
import { DEFS, busto } from './planos.js';
const GESTOS = { grito: 'Grito de celebración', seguro: 'Seguro', sonrisa: 'Sonrisa', pensativo: 'Pensativo', triste: 'Triste contenido', calma: 'Serio' };
const fila = (v, equipo, gira) => { const q = jugador(equipo, v, false); return `<div class="f">${Object.entries(GESTOS).map(([boca, t]) => `<figure><div class="m"><svg viewBox="0 0 452 544">${DEFS_ESCENA}${DEFS}${busto(q, { boca, gira }, { x: 226, y: 280, e: 2.5 })}</svg></div><figcaption>${t}</figcaption></figure>`).join('')}</div>`; };
document.body.innerHTML = [['marcado', 'A · Cómic 2D · rostro marcado'], ['sobrio', 'B · Cómic 2D · rostro sobrio']].map(([v, t]) => `<h2 style="margin-bottom:14px">${t}</h2>${fila(v, 'portugal', 0)}${fila(v, 'united', -32)}`).join('');
window.__LISTA__ = true;
