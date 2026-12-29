// El letrero que él se pone delante de la cara: la misma pantalla de la llamada, HIJO y su foto, pero de cartón y con un palo.
import * as THREE from 'three';
import { malla, caja, cilindro, mate, madera, lienzo } from './malla.js';

export function letreroHijo(foto) {
  const g = new THREE.Group(); const W = 0.70; const H = 0.86; const t = lienzo(840, 1032, (c, w, h) => { const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#1d4f6e'); f.addColorStop(1, '#0d2233'); c.fillStyle = f; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b27a'; c.lineWidth = 34; c.strokeRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 260px SoraVideo, sans-serif'; c.fillText('HIJO', w / 2, 300); c.save(); c.beginPath(); c.arc(w / 2, 660, 275, 0, 7); c.clip(); c.drawImage(foto, w / 2 - 290, 370, 580, 580); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 20; c.beginPath(); c.arc(w / 2, 660, 277, 0, 7); c.stroke(); });
  g.add(caja(W, H, 0.022, mate('#c99a5f', { roughness: 0.95 }), 0, 0, 0, 0.006)); const p = malla(new THREE.PlaneGeometry(W - 0.012, H - 0.012), mate('#ffffff', { map: t, roughness: 0.9 }), 0, 0, 0.0125); p.castShadow = false; g.add(p, cilindro(0.020, 0.020, 0.74, madera('#a8743f'), 0, -H / 2 - 0.20, -0.026)); g.mango = [0, -H / 2 - 0.30, -0.026]; return g;
}
