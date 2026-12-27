// Banco de piezas: cada vista es una lámina fija para mirar poses y objetos antes de animar.
import { DEFS_ESCENA, cuerpo, silueta } from '@libreria/personajes2d/index.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { empleado } from '../utileria/elenco.js';
import { aguantarSentado, aguantarDePie } from '../utileria/aguantar.js';
import { silla } from '../utileria/mobiliario.js';

const cara = { boca: 'dientes', ceja: 1, sudor: 1, ojo: 1 };
const celda = (i, c) => `<g transform="translate(${120 + (i % 3) * 240} ${400 + Math.floor(i / 3) * 420}) scale(.5)">${c}</g>`;
const poses = (g) => [1, 2, 3].map((n) => ['s', aguantarSentado(0.5, n, { guinada: g, ...cara })]).concat([2, 3, 4].map((n) => ['p', aguantarDePie(0.5, n, { guinada: g, ...cara })]));
const lamina = (g, negro) => poses(g).map(([k, p], i) => { const c = cuerpo(empleado, p, { x: 0, y: 0, sombra: false }); return celda(i, (k === 's' ? (negro ? '' : silla(0, 0)) : '') + (negro ? silueta(c, 1) : c)); }).join('');
const VISTAS = {
  aguantar_frente: () => lamina(12), aguantar_perfil: () => lamina(55), negro_frente: () => lamina(12, 1), negro_perfil: () => lamina(55, 1),
};
const nombres = Object.keys(VISTAS);
window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = (f, fps) => {
  const n = nombres[Math.min(nombres.length - 1, Math.floor(f / fps + 1e-6))];
  document.getElementById('app').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280" width="720" height="1280" style="display:block">${DEFS_ESCENA}<rect width="720" height="1280" fill="#56628F"/>${VISTAS[n]()}</svg>`;
};
await precargarFuentes('/libreria/fuentes');
window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
