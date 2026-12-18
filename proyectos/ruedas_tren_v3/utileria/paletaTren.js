import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';

/**
 * Paleta cel-shaded mate controlada para cumplir FORMULA_STUPY_DOO
 * (brillo 0.56–0.68, contraste <= 0.24, saturación 0.19–0.34, modo ganador pastel_claro / toon_verde).
 */
export const PALETA_V3 = {
  cieloDia: 0xb8d4e3,
  cieloCalido: 0xdce7d6,
  cieloEstudio: 0xefe9d8,
  cieloArena: 0xd8d1be,
  horizonte: 0xdbe5da,
  pradera: 0x9fc274,
  praderaClara: 0xb2d189,
  colinaLejana: 0x8eb378,
  balasto: 0xc2baa0,
  balastoPiedra: 0xa9a086,
  maderaDurmiente: 0x825e3e,
  maderaMesa: 0xc89e6f,
  asfalto: 0x6f757c,
  lineaAsfalto: 0xf1d26a,
  acero: 0x999da4,
  aceroClaro: 0xc0c3c9,
  aceroOscuro: 0x6f747d,
  aceroCorte: 0xd8dde4,
  locoRojo: 0xd85749,
  locoCrema: 0xf0ebe0,
  locoTecho: 0x646d78,
  autoAzul: 0x3b7bb8,
  autoCristal: 0xa8d1e8,
  balaBlanco: 0xf3f6fa,
  balaAzul: 0x1d6ec2,
  acentoAzul: 0x1e73be,
  acentoAzulClaro: 0x4c96e6,
  alertaRojo: 0xe5392e,
  amarilloVivo: 0xf5c842,
  verdeOk: 0x2e9c5f,
  cartonVaso: 0xdfc8a6,
  cartonBorde: 0xf6f3eb,
  blanco: 0xf8f8f5,
  tinta: 0x141414,
};

// Constantes geométricas exactas compartidas entre vías, ruedas y vehículos (0 flotación, 0 clipping)
export const TROCHA = 2.0;
export const ALTURA_DURMIENTE = 0.14;
export const ALTURA_RIEL = 0.28;
export const ALTURA_TOPE_RIEL = ALTURA_DURMIENTE + ALTURA_RIEL; // 0.42 exacto en recta y curva
export const ANCHO_CABEZA_RIEL = 0.15; // x en [-0.075 .. +0.075]
export const RADIO_RUEDA_BASE = 0.62;
export const ANCHO_BANDA = 0.36;
export const ALTURA_PESTANA = 0.145;
export const GROSOR_PESTANA = 0.068;

// Holgura física real: cara interior riel derecho = TROCHA/2 - 0.075 = 0.925.
// Cara exterior pestaña derecha en x=0: TROCHA/2 - ANCHO_BANDA/2 = 1.0 - 0.18 = 0.82.
// Espacio libre real = 0.105 u; acotamos desplazamiento máximo a 0.098 para contacto exacto sin penetrar!
export const HOLGURA_MAX = 0.098;

export function deltaRadioPorTipo(tipo) {
  if (tipo === 'cilindrica') return 0.0;
  if (tipo === 'bala') return 0.036;
  return 0.082; // conica 1:20 (ligeramente realzada para máxima claridad didáctica)
}

/**
 * Calcula los parámetros cinemáticos exactos de un par montado sobre los rieles
 * dado un desplazamiento lateral `xDesp`, evitando que una rueda se hunda o flote.
 */
export function cinematicaConicaExacta(xDesp, tipo = 'conica', { forzarSinLimite = false } = {}) {
  const x = forzarSinLimite ? xDesp : Math.max(-HOLGURA_MAX, Math.min(HOLGURA_MAX, xDesp));
  const delta = deltaRadioPorTipo(tipo);
  const pendiente = delta / ANCHO_BANDA; // dr / dx
  // Si el eje se corre +x (derecha), el riel derecho toca más hacia el interior (-x local) -> radio MAYOR.
  // El riel izquierdo toca más hacia el exterior (-x local) -> radio MENOR.
  const rDer = RADIO_RUEDA_BASE + pendiente * x;
  const rIzq = RADIO_RUEDA_BASE - pendiente * x;
  const yCentro = ALTURA_TOPE_RIEL + (rDer + rIzq) * 0.5;
  // Inclinación Z positiva eleva el lado derecho (+X) y baja el lado izquierdo (-X)
  const rollZ = Math.atan2(rDer - rIzq, TROCHA);
  return { x, yCentro, rollZ, rDer, rIzq, pendiente };
}

/**
 * Textura procedural de rayado CAD diagonal limpio para tapas sólidas de corte transversal
 * (sin borde perimetral en el tile, evitando líneas cruzadas negras al mapear ShapeGeometry).
 */
export function crearTexturaCorteCAD(colorBase = '#CFD7E0', colorLinea = '#495464') {
  const tex = crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = colorBase;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = colorLinea;
    c.lineWidth = 4;
    for (let i = -h * 2; i < w + h * 2; i += 24) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i - h, h);
      c.stroke();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  return tex;
}

/**
 * Textura sutil de acero cepillado mate para ruedas y rieles.
 */
export function crearTexturaAceroMate(base = '#9EA2AA', banda = '#AEB2BA', sombra = '#868B94') {
  const tex = crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      c.fillStyle = y % 12 === 0 ? banda : sombra;
      c.globalAlpha = 0.16;
      c.fillRect(0, y, w, 2);
    }
    c.globalAlpha = 1;
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Textura de asfalto granulado con línea amarilla central para el tramo del auto.
 */
export function crearTexturaAsfalto() {
  const tex = crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#6D737A';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const gx = ((i * 73) % 251) * (w / 251);
      const gy = ((i * 139) % 257) * (h / 257);
      c.fillStyle = i % 2 === 0 ? '#7D838B' : '#5C6168';
      c.fillRect(gx, gy, 3, 3);
    }
    // Franja amarilla discontinua
    c.fillStyle = '#F2D063';
    c.fillRect(w * 0.48, 16, w * 0.04, 88);
    c.fillRect(w * 0.48, 144, w * 0.04, 88);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  return tex;
}
