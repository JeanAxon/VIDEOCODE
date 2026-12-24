// Página mínima para capturar: dibuja(k) pinta el fotograma k y espera a que esté en pantalla.
import { cuadro, FPS, DURA } from '../video.js';
window.TOTAL = Math.round(DURA * FPS);
window.dibuja = (k) => { document.getElementById('c').innerHTML = cuadro(k / FPS); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };
