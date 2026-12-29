// Láminas fijas: ?hoja=camisetas | expresiones | union (revisión del cuello a gran tamaño).
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { DEFS_ESCENA } from '@libreria/personajes2d/index.js';
import { DEFS, FONDO_ESTADIO, pon, dePie } from './utileria/planos.js';

await precargarFuentes('/libreria/fuentes');
const hoja = new URLSearchParams(location.search).get('hoja') || 'camisetas';
const cuadro = (titulo, dibujo, alto = 1200, fondo = FONDO_ESTADIO.medio()) => `<figure><svg viewBox="0 0 720 ${alto}">${DEFS_ESCENA}${DEFS}${fondo}${dibujo}</svg><figcaption>${titulo}</figcaption></figure>`;
const fila = (t, c) => `${t ? `<h2>${t}</h2>` : ''}<div class="f">${c.join('')}</div>`;
const EQ = { portugal: 'Portugal', madrid: 'Madrid', juventus: 'Juventus', united: 'United', city: 'City' };
const CARAS = { seria: 'Serio', seguro: 'Seguro', sonrisa: 'Sonrisa', grito: 'Grito', pensativo: 'Pensativo', triste: 'Triste' };
const cara = ([c, n]) => cuadro(n, pon({ cara: c, piernas: false, numero: false, tinta: 9 }, 360, 330, 0.74), 760, FONDO_ESTADIO.cerca());
const HOJAS = {
  camisetas: () => fila('Camisetas · de frente', Object.entries(EQ).map(([equipo, n], i) => cuadro(n, dePie({ equipo, cara: ['seria', 'seguro', 'espejo', 'seria', 'seguro'][i], tinta: 14 }, 360, 1165, 0.262))))
    + fila('De espaldas', Object.entries(EQ).map(([equipo, n]) => cuadro(n, dePie({ equipo, cara: 'espaldas', tinta: 14 }, 360, 1165, 0.262))))
    + fila('De cerca', Object.entries(EQ).map(([equipo, n], i) => cuadro(n, pon({ equipo, cara: ['seria', 'seguro', 'espejo', 'pensativo', 'sonrisa'][i], piernas: false, tinta: 10 }, 360, 330, 0.56), 860, FONDO_ESTADIO.cerca()))),
  expresiones: () => fila('Expresiones · la cara aprobada', Object.entries(CARAS).slice(0, 3).map(cara)) + fila('', Object.entries(CARAS).slice(3).map(cara)),
  union: () => fila('Unión', [['seria', 'portugal'], ['grito', 'madrid', 'arriba'], ['espaldas', 'city']].map(([c, equipo, pose = 'abajo']) => cuadro(c, pon({ cara: c, equipo, pose, tinta: 10 }, 360, 330, 0.5), 1100, '<rect width="720" height="1300" fill="#9fb4c4"/>'))),
};
document.body.innerHTML = HOJAS[hoja]();
window.__LISTA__ = true;
