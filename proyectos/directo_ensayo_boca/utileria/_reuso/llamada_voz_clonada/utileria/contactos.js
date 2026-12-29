// La lista de contactos de la madre y la llamada entrante que también dice HIJO. Una sola textura con todos sus estados.
import { lienzo, mez, lim } from './malla.js';

const FILA = 168; const TOPE = 176; const TONOS = ['#2f9c8f', '#d9822b', '#7a5fb0', '#3f78a8', '#c2577a', '#5f8f3f'];
const silueta = (c, x, y, r, k) => { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = k; c.fill(); c.clip(); c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.arc(x, y - r * 0.18, r * 0.36, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y + r * 0.95, r * 0.68, r * 0.62, 0, 0, 7); c.fill(); c.restore(); };
/** nombres: [texto, foto?]. `.poner({ baja, marca, toca, entra, ondas })`: filas que ha bajado, fila resaltada, 0..1 del toque, 0..1 de la llamada entrante. */
export function pantallaContactos(nombres, fotoHijo) {
  const pintar = (c, W, H, { baja = 0, marca = -1, toca = 0, entra = 0, ondas = 0 }) => {
    c.fillStyle = '#f7f4ec'; c.fillRect(0, 0, W, H); c.textBaseline = 'middle'; c.textAlign = 'left';
    nombres.forEach(([n, foto], i) => { const y = TOPE + (i - baja) * FILA; if (y < -FILA || y > H) return; if (i === marca) { c.fillStyle = '#ffd866'; c.beginPath(); c.roundRect(10, y + 6, W - 20, FILA - 12, 30); c.fill(); if (toca > 0) { c.fillStyle = `rgba(30,140,90,${0.55 * toca})`; c.beginPath(); c.roundRect(10, y + 6, W - 20, FILA - 12, 30); c.fill(); } } else { c.fillStyle = '#ded8ca'; c.fillRect(140, y + FILA - 2, W - 160, 3); }
      if (foto) { c.save(); c.beginPath(); c.arc(76, y + FILA / 2, 56, 0, 7); c.clip(); c.drawImage(foto, 18, y + FILA / 2 - 58, 116, 116); c.restore(); } else silueta(c, 76, y + FILA / 2, 54, TONOS[i % TONOS.length]); c.fillStyle = '#1b2430'; let px = 54; c.font = `800 ${px}px SoraVideo, sans-serif`; while (c.measureText(n).width > W - 172) { px -= 2; c.font = `800 ${px}px SoraVideo, sans-serif`; } c.fillText(n, 150, y + FILA / 2 + 3); });
    c.fillStyle = '#1f3f73'; c.fillRect(0, 0, W, 156); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 58px SoraVideo, sans-serif'; c.fillText('CONTACTOS', W / 2, 88);
    if (entra > 0) { const y = mez(-H, 0, entra); c.save(); c.translate(0, y); const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#1d4f6e'); f.addColorStop(1, '#0d2233'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.textBaseline = 'alphabetic'; c.fillStyle = '#ffffff'; c.font = '800 150px SoraVideo, sans-serif'; c.fillText('HIJO', W / 2, 160); c.font = '800 54px SoraVideo, sans-serif'; c.fillStyle = '#9fe0b4'; c.fillText('TE LLAMA', W / 2, 232);
      for (let i = 0; i < 2; i += 1) { const q = (ondas * 1.2 + i / 2) % 1; c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; c.lineWidth = 9; c.beginPath(); c.arc(W / 2, 480, 190 + 50 * q, 0, 7); c.stroke(); } c.save(); c.beginPath(); c.arc(W / 2, 480, 188, 0, 7); c.clip(); c.drawImage(fotoHijo, W / 2 - 198, 282, 396, 396); c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 12; c.beginPath(); c.arc(W / 2, 480, 190, 0, 7); c.stroke();
      for (const [y, k, n] of [[790, '#e2483a', 'RECHAZAR'], [925, '#2fa866', 'CONTESTAR']]) { c.fillStyle = k; c.beginPath(); c.roundRect(34, y - 56, W - 68, 112, 56); c.fill(); c.fillStyle = '#ffffff'; c.font = '800 62px SoraVideo, sans-serif'; c.textBaseline = 'middle'; c.fillText(n, W / 2, y + 4); } c.restore(); }
  };
  const tx = lienzo(512, 1040, (c, W, H) => pintar(c, W, H, {})); let ult = ''; tx.poner = (o) => { const q = JSON.stringify(Object.values({ baja: 0, marca: -1, toca: 0, entra: 0, ondas: 0, ...o }).map((v) => Math.round(v * 300))); if (q === ult) return; ult = q; tx.repintar((c, W, H) => pintar(c, W, H, o)); }; return tx;
}
/** Sitio de la fila `i` en el cristal, en (u, v), para el pulgar. */
export const enFila = (i, baja = 0, u = 0.12) => [u, 0.5 - (TOPE + (i - baja + 0.5) * FILA) / 1040];
/** Botón rojo de la llamada entrante: barra ancha, en el extremo que alcanza el pulgar derecho. */
export const RECHAZA = [0.26, 0.5 - 790 / 1040];
void lim;
