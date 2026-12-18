// Ticket de turno estilo papel recortado (v2.1 TURNO).
// Rejilla estricta sin solapamiento: "TU TURNO" / número gigante / bloque de rótulo.
import * as THREE from 'three';
import { crearTexturaLienzo, FUENTE } from './texturas.js';

const COLORES_TURNO = {
  deudas: { fondo: '#FF3B30', tinta: '#FFFFFF' },
  impuesto: { fondo: '#5B2EFF', tinta: '#FFFFFF' },
  familia: { fondo: '#FF9F1C', tinta: '#14121F' },
  estado: { fondo: '#5B2EFF', tinta: '#FFFFFF' },
};

export function crearTicketTurno({
  numero = '1',
  rotulo = 'DEUDAS',
  tipo = 'deudas',
  ancho = 1.8,
  alto = 2.4,
  etiquetaSuperior = 'TU TURNO',
} = {}) {
  const pal = COLORES_TURNO[tipo] || COLORES_TURNO.deudas;
  const textura = crearTexturaLienzo(512, 680, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    // Cuerpo con muesca superior.
    c.beginPath();
    c.moveTo(24, 24);
    c.lineTo(w * 0.38, 24);
    c.lineTo(w * 0.5, 56);
    c.lineTo(w * 0.62, 24);
    c.lineTo(w - 24, 24);
    c.lineTo(w - 24, h - 24);
    c.lineTo(24, h - 24);
    c.closePath();
    c.fillStyle = '#FFFFFF';
    c.fill();
    c.lineWidth = 14;
    c.strokeStyle = '#14121F';
    c.stroke();

    c.textAlign = 'center';
    c.textBaseline = 'middle';

    // Banda 1: etiqueta superior (0.10h - 0.20h).
    c.fillStyle = '#14121F';
    c.font = `900 52px ${FUENTE}`;
    c.fillText(etiquetaSuperior, w / 2, h * 0.155);

    // Banda 2: número gigante monoespaciado (0.30h - 0.46h); separada de banda 1 y 3.
    c.font = `900 150px "Cascadia Mono", "Consolas", monospace`;
    c.fillText(String(numero), w / 2, h * 0.36);

    // Banda 3: bloque de color con rótulo (0.55h - 0.80h).
    const bx = 44;
    const by = h * 0.55;
    const bw = w - 88;
    const bh = h * 0.25;
    c.fillStyle = pal.fondo;
    c.fillRect(bx, by, bw, bh);
    c.strokeStyle = '#14121F';
    c.lineWidth = 8;
    c.strokeRect(bx, by, bw, bh);
    c.fillStyle = pal.tinta;
    // El rótulo se ajusta para no salirse del bloque.
    let tam = 60;
    c.font = `900 ${tam}px ${FUENTE}`;
    while (tam > 30 && c.measureText(String(rotulo).toUpperCase()).width > bw - 32) {
      tam -= 2;
      c.font = `900 ${tam}px ${FUENTE}`;
    }
    c.fillText(String(rotulo).toUpperCase(), w / 2, by + bh / 2);
  });

  const grupo = new THREE.Group();
  grupo.name = `ticket_${tipo}`;
  const tarjeta = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  tarjeta.userData.sinContorno = true;
  grupo.add(tarjeta);

  // Sombra dura desplazada (sticker).
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ color: 0x14121f, transparent: true, opacity: 0.2, depthWrite: false })
  );
  sombra.position.set(0.08, -0.08, -0.02);
  sombra.userData.sinContorno = true;
  grupo.add(sombra);
  return { grupo, tarjeta, textura };
}
