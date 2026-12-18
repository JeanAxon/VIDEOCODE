// Documento sticker con esquina doblada y firma animada (v2.1).
import * as THREE from 'three';
import { crearTexturaLienzo, rectRedondeado, FUENTE } from './texturas.js';

export function crearDocumentoSticker({
  cabecera = 'DOCUMENTO',
  titulo = 'TITULO',
  colorCabecera = '#5B2EFF',
  ancho = 1.2,
  alto = 1.6,
} = {}) {
  const textura = crearTexturaLienzo(760, 1000, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 10, 10, w - 20, h - 20, 24);
    c.fillStyle = '#FFFFFF';
    c.fill();
    c.lineWidth = 12;
    c.strokeStyle = '#14121F';
    c.stroke();
    // Esquina doblada
    c.fillStyle = '#E9E4D8';
    c.beginPath();
    c.moveTo(w - 120, 10);
    c.lineTo(w - 10, 120);
    c.lineTo(w - 10, 10);
    c.closePath();
    c.fill();
    c.strokeStyle = '#14121F';
    c.lineWidth = 6;
    c.stroke();
    // Cabecera
    c.fillStyle = colorCabecera;
    c.fillRect(10, 10, w - 20, 120);
    c.fillStyle = '#FFFFFF';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 56px ${FUENTE}`;
    c.fillText(cabecera, w / 2, 70);
    c.fillStyle = '#14121F';
    c.font = `900 64px ${FUENTE}`;
    c.fillText(titulo, w / 2, 220);
    // 3 líneas
    c.strokeStyle = '#9CA3AF';
    c.lineWidth = 6;
    [340, 420, 500].forEach((y) => {
      c.beginPath(); c.moveTo(80, y); c.lineTo(w - 80, y); c.stroke();
    });
    // Firma
    c.strokeStyle = '#5B2EFF';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(120, h - 180);
    c.bezierCurveTo(220, h - 240, 300, h - 130, 380, h - 185);
    c.bezierCurveTo(450, h - 230, 520, h - 150, 600, h - 180);
    c.stroke();
  });

  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  malla.userData.sinContorno = true;
  return { grupo: malla, malla, textura };
}
