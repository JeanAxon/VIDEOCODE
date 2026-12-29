// Lámina fija: cara de cerca, las cinco camisetas de frente y la espalda, en las dos variantes del rostro.
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { DEFS_ESCENA, cuerpo, borroso } from '@libreria/personajes2d/index.js';
import { jugador } from './jugador.js';
import { estadio, cesped } from './estadio.js';
import { DEFS, busto, firme } from './planos.js';

await precargarFuentes('/libreria/fuentes');
const fondo = borroso(estadio(760) + cesped(760), 6);
const cuadro = (titulo, dibujo) => `<figure><svg viewBox="0 0 720 1200">${DEFS_ESCENA}${DEFS}${fondo}${dibujo}</svg><figcaption>${titulo}</figcaption></figure>`;
const NOMBRES = { madrid: 'Madrid', juventus: 'Juventus', united: 'United', city: 'City', portugal: 'Portugal' };
document.body.innerHTML = [['marcado', 'Cómic 2D · rostro marcado'], ['sobrio', 'Cómic 2D · rostro sobrio']].map(([v, nombre]) => `<section><h2>${nombre}</h2><div class="f">${
  cuadro('De cerca', busto(jugador('madrid', v, false), { boca: 'sonrisa', gira: 4 }, { y: 490, e: 3 }))
}${Object.entries(NOMBRES).map(([k, n], i) => cuadro(n, cuerpo(jugador(k, v), { ...firme, guinada: [14, -14, 10, -12, 0][i], cabeza: { gira: [6, -6, 4, -4, 0][i], boca: i % 2 ? 'seguro' : 'sonrisa' } }, { x: 360, y: 1130, e: 1.2 }))).join('')
}</div></section>`).join('') + `<section><h2>De espaldas</h2><div class="f">${
  Object.entries(NOMBRES).map(([k, n]) => cuadro(n, cuerpo(jugador(k, 'marcado'), { ...firme, guinada: 180 }, { x: 360, y: 1130, e: 1.2 }))).join('') + cuadro('Pelo · marcado', busto(jugador('madrid', 'marcado', false), {}, { y: 470, e: 2.8, guinada: 180 })) + cuadro('Pelo · sobrio', busto(jugador('madrid', 'sobrio', false), {}, { y: 470, e: 2.8, guinada: 180 }))
}</div></section>`;
window.__LISTA__ = true;
