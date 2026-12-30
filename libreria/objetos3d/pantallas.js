// Lo que se ve en las pantallas (tele, monitor, laptop, tableta). Todo inventado: ninguna marca ni programa real.
import * as THREE from 'three';
import { pantallaTv } from '../casa3d/taller.js';

const LETRA = 'system-ui, "Segoe UI", Roboto, sans-serif';
const caja = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); };
const texto = (g, t, x, y, n, c, peso = 500, lado = 'left') => { g.fillStyle = c; g.font = `${peso} ${n}px ${LETRA}`; g.textAlign = lado; g.textBaseline = 'middle'; g.fillText(t, x, y); };
const fondo = (g, w, h, a, b) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, w, h); };

/** Cada dibujo: (g, ancho, alto, segundo). Los que usan el segundo se mueven. */
export const CONTENIDOS = {
  llamada(g, w, h) { fondo(g, w, h, '#16323f', '#0c1a22'); g.fillStyle = '#5d7f8f'; g.beginPath(); g.arc(w / 2, h * 0.3, w * 0.2, 0, 7); g.fill(); texto(g, '?', w / 2, h * 0.3, w * 0.24, '#fff', 700, 'center'); texto(g, 'Desconocido', w / 2, h * 0.5, w * 0.11, '#fff', 600, 'center'); for (const [x, col] of [[0.27, '#d9433a'], [0.73, '#3fae5a']]) { g.fillStyle = col; g.beginPath(); g.arc(w * x, h * 0.82, w * 0.12, 0, 7); g.fill(); } },
  mensaje(g, w, h) { fondo(g, w, h, '#eef2f4', '#dfe6ea'); caja(g, 0, 0, w, h * 0.12, '#2f6f86'); [[0.06, 0.2, 0.62, '#fff'], [0.32, 0.36, 0.62, '#cdeccf'], [0.06, 0.52, 0.7, '#fff']].forEach(([x, y, a, col]) => { caja(g, w * x, h * y, w * a, h * 0.11, col, w * 0.04); caja(g, w * (x + 0.05), h * (y + 0.03), w * a * 0.75, h * 0.014, '#9aa7ae', 2); caja(g, w * (x + 0.05), h * (y + 0.06), w * a * 0.5, h * 0.014, '#9aa7ae', 2); }); },
  deposito(g, w, h) { fondo(g, w, h, '#f4f7f8', '#e3eaed'); caja(g, 0, 0, w, h * 0.16, '#1f6b5a'); texto(g, 'Mi cuenta', w / 2, h * 0.09, w * 0.1, '#fff', 600, 'center'); g.fillStyle = '#3fae5a'; g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.15, 0, 7); g.fill(); texto(g, '+', w / 2, h * 0.36, w * 0.24, '#fff', 700, 'center'); texto(g, 'Recibiste dinero', w / 2, h * 0.55, w * 0.1, '#22313a', 600, 'center'); caja(g, w * 0.1, h * 0.65, w * 0.8, h * 0.1, '#fff', w * 0.03); },
  escritorio(g, w, h) { fondo(g, w, h, '#2c6e8f', '#e8a86a'); g.fillStyle = 'rgba(255,255,255,.16)'; for (const [x, y, r] of [[0.78, 0.3, 0.3], [0.62, 0.72, 0.42], [0.2, 0.95, 0.4]]) { g.beginPath(); g.arc(x * w, y * h, r * h, 0, 7); g.fill(); }
    ['#f2c14e', '#5fb0e5', '#7fc27a', '#e36f5d'].forEach((c, i) => { caja(g, w * 0.035, h * (0.07 + i * 0.17), h * 0.09, h * 0.09, c, h * 0.02); caja(g, w * 0.035, h * (0.175 + i * 0.17), h * 0.09, h * 0.012, 'rgba(255,255,255,.85)', 3); });
    caja(g, 0, h * 0.93, w, h * 0.07, 'rgba(18,28,38,.82)'); ['#e9eef2', '#f2c14e', '#5fb0e5', '#7fc27a', '#c78be0'].forEach((c, i) => caja(g, w * (0.4 + i * 0.043), h * 0.945, h * 0.042, h * 0.042, c, h * 0.01)); texto(g, '10:42', w * 0.975, h * 0.966, h * 0.032, '#fff', 500, 'right'); },
  codigo(g, w, h, t) { caja(g, 0, 0, w, h, '#171b26'); caja(g, 0, 0, w * 0.17, h, '#11141d'); caja(g, 0, 0, w, h * 0.055, '#232938'); ['#e36f5d', '#f2c14e', '#7fc27a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(w * (0.018 + i * 0.018), h * 0.028, h * 0.011, 0, 7); g.fill(); });
    const C = ['#c792ea', '#82aaff', '#c3e88d', '#f78c6c', '#a6b1cc'], n = Math.floor(6 + (t * 1.6) % 15); for (let i = 0; i < 9; i += 1) caja(g, w * 0.02, h * (0.1 + i * 0.05), w * (0.07 + ((i * 37) % 5) * 0.012), h * 0.014, '#4a5470', 3);
    for (let i = 0; i < n; i += 1) { let x = w * (0.215 + [0, 0.03, 0.06, 0.03][i % 4]); caja(g, w * 0.183, h * (0.1 + i * 0.04), w * 0.012, h * 0.012, '#3b445c', 2); for (let k = 0; k < 2 + ((i * 7) % 4); k += 1) { const l = w * (0.035 + ((i * 13 + k * 29) % 7) * 0.014); caja(g, x, h * (0.097 + i * 0.04), l, h * 0.018, C[(i + k * 2) % 5], 4); x += l + w * 0.01; } } },
  documento(g, w, h) { caja(g, 0, 0, w, h, '#cfd6dc'); caja(g, 0, 0, w, h * 0.1, '#2f5f8a'); for (let i = 0; i < 9; i += 1) caja(g, w * (0.03 + i * 0.05), h * 0.035, h * 0.035, h * 0.035, 'rgba(255,255,255,.75)', 4); caja(g, w * 0.25, h * 0.15, w * 0.5, h, '#fff'); caja(g, w * 0.31, h * 0.22, w * 0.24, h * 0.035, '#26323c', 3); for (let i = 0; i < 13; i += 1) caja(g, w * 0.31, h * (0.31 + i * 0.05), w * (i % 5 === 4 ? 0.2 : 0.38), h * 0.014, '#9aa6b0', 3); },
  navegador(g, w, h) { caja(g, 0, 0, w, h, '#fff'); caja(g, 0, 0, w, h * 0.12, '#e3e7eb'); caja(g, w * 0.02, h * 0.012, w * 0.2, h * 0.05, '#fff', 8); caja(g, w * 0.12, h * 0.067, w * 0.7, h * 0.04, '#fff', h * 0.02); caja(g, w * 0.06, h * 0.17, w * 0.88, h * 0.32, '#4f8f8a', 14); caja(g, w * 0.1, h * 0.25, w * 0.36, h * 0.05, '#fff', 6); caja(g, w * 0.1, h * 0.33, w * 0.26, h * 0.025, 'rgba(255,255,255,.7)', 5); caja(g, w * 0.1, h * 0.39, w * 0.12, h * 0.055, '#f2b441', 10); ['#e9b7a0', '#a9cfe0', '#cfe0a9'].forEach((c, i) => { caja(g, w * (0.06 + i * 0.3), h * 0.54, w * 0.28, h * 0.24, c, 12); caja(g, w * (0.06 + i * 0.3), h * 0.81, w * 0.22, h * 0.022, '#3a4650', 4); caja(g, w * (0.06 + i * 0.3), h * 0.855, w * 0.16, h * 0.016, '#a5afb8', 4); }); },
  noticias(g, w, h, t) { fondo(g, w, h, '#16355f', '#2f79a8'); g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 6; i += 1) { g.beginPath(); g.arc(w * 0.72, h * 0.38, h * (0.1 + i * 0.07), 0, 7); g.fill(); } g.fillStyle = '#e2aa86'; g.beginPath(); g.ellipse(w * 0.34, h * 0.36, h * 0.095, h * 0.125, 0, 0, 7); g.fill(); g.fillStyle = '#33241d'; g.beginPath(); g.ellipse(w * 0.34, h * 0.28, h * 0.105, h * 0.075, 0, 0, 7); g.fill(); g.fillStyle = '#a8322e'; g.beginPath(); g.ellipse(w * 0.34, h * 0.78, h * 0.27, h * 0.29, 0, 0, 7); g.fill();
    caja(g, 0, h * 0.74, w, h * 0.15, '#f4f4f0'); caja(g, 0, h * 0.74, w * 0.2, h * 0.15, '#c62f2b'); texto(g, 'EN VIVO', w * 0.1, h * 0.817, h * 0.055, '#fff', 800, 'center'); texto(g, 'NOTICIAS DE HOY', w * 0.23, h * 0.817, h * 0.07, '#182634', 800); caja(g, 0, h * 0.89, w, h * 0.11, '#12233a'); for (let i = 0; i < 8; i += 1) caja(g, ((i * 0.24 - t * 0.05) % 1.7 + 1.7) % 1.7 * w - w * 0.3, h * 0.93, w * 0.17, h * 0.025, '#8fb4d0', 5); },
  estatica(g, w, h, t) { let s = Math.floor(t * 24) * 7919 + 13; const n = 8; for (let y = 0; y < h; y += n) for (let x = 0; x < w; x += n) { s = (s * 16807 + 7) % 2147483647; const v = 30 + (s % 200); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, n, n); } },
  error(g, w, h) { caja(g, 0, 0, w, h, '#1f5fa8'); texto(g, ':(', w * 0.12, h * 0.28, h * 0.24, '#fff', 400); texto(g, 'Algo salió mal', w * 0.12, h * 0.52, h * 0.085, '#fff', 600); texto(g, 'El equipo se va a reiniciar', w * 0.12, h * 0.64, h * 0.05, '#d9e8f8', 400); },
};

/** Textura de una pantalla. que: nombre de CONTENIDOS, 'paisaje', una función (g, w, h, t), un canvas, una imagen o una textura. Devuelve { mapa, pinta(t) }. */
export function contenido(que = 'escritorio', w = 1280, h = 720) {
  if (que?.isTexture) return { mapa: que, pinta() {} };
  if (que === 'paisaje') return { mapa: pantallaTv(), pinta() {} };
  const dibuja = typeof que === 'function' ? que : CONTENIDOS[que];
  if (!dibuja && typeof que === 'string') throw new Error(`[objetos3d] No hay pantalla «${que}»: paisaje, ${Object.keys(CONTENIDOS).join(', ')}, o tu función (g, ancho, alto, t)`);
  const lienzo = dibuja ? document.createElement('canvas') : que; if (dibuja) { lienzo.width = w; lienzo.height = h; }
  const mapa = new THREE.CanvasTexture(lienzo); mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 8;
  let antes = null; const vivo = dibuja && dibuja.length > 3;
  const pinta = (t = 0) => { if (!dibuja || (antes !== null && (!vivo || antes === t))) return; antes = t; const g = lienzo.getContext('2d'); g.clearRect(0, 0, w, h); dibuja(g, w, h, t); mapa.needsUpdate = true; };
  pinta(0); return { mapa, pinta };
}
