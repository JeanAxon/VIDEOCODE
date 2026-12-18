// Chip/píldora blanca con logo real de banco (v2.1).
import * as THREE from 'three';
import { crearTexturaLienzo, rectRedondeado, FUENTE } from './texturas.js';

export function crearChipBanco({ nombre = 'BANCO', logo = null, ancho = 2.2, alto = 0.7 } = {}) {
  const textura = crearTexturaLienzo(1024, 320, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 8, 8, w - 16, h - 16, h * 0.45);
    c.fillStyle = '#FFFFFF';
    c.fill();
    c.lineWidth = 12;
    c.strokeStyle = '#14121F';
    c.stroke();
    if (logo) {
      try {
        const lw = logo.naturalWidth || logo.width || 300;
        const lh = logo.naturalHeight || logo.height || 100;
        const esc = Math.min((w * 0.7) / lw, (h * 0.55) / lh);
        const dw = lw * esc;
        const dh = lh * esc;
        c.drawImage(logo, w / 2 - dw / 2, h / 2 - dh / 2 - 10, dw, dh);
      } catch (_) { /* fallback texto */ }
    }
    if (!logo) {
      c.fillStyle = '#14121F';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `900 72px ${FUENTE}`;
      c.fillText(nombre.toUpperCase(), w / 2, h / 2);
    }
  });

  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  malla.userData.sinContorno = true;
  return { grupo: malla, malla, textura };
}
