// Paletas 3D curadas, texturas procedurales pintadas en Canvas 2D, contornos estilizados y materiales (@libreria/estudio3d/materiales3d.js).
// 100% determinista: basado únicamente en semillas Mulberry32 y Canvas 2D.
import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import { crearRng } from './nucleo.js';

/**
 * Paletas 3D curadas para dirección de arte estilizada (Pixar / cartoon 3D).
 */
export const PALETAS_3D = {
  parque_dia: {
    cieloAlto: 0x3b82d6,
    cieloHorizonte: 0xc8ebff,
    niebla: 0xd9f0ff,
    suelo: 0x5ca84f,
    acento1: 0xff6b4a,
    acento2: 0xffcf40,
    tinta: 0x1b2432,
    tintaPersonaje: 0x1d1624,
  },
  noche_lunar: {
    cieloAlto: 0x0b132b,
    cieloHorizonte: 0x264173,
    niebla: 0x1b2d52,
    suelo: 0x25324a,
    acento1: 0x5de2ff,
    acento2: 0xffb84d,
    tinta: 0x090d1a,
    tintaPersonaje: 0x0d101f,
  },
  atardecer_epico: {
    cieloAlto: 0x3c2159,
    cieloHorizonte: 0xff9b6a,
    niebla: 0xf4a886,
    suelo: 0x7d4c42,
    acento1: 0xffc847,
    acento2: 0xff4d79,
    tinta: 0x241326,
    tintaPersonaje: 0x1e1120,
  },
  laboratorio_limpio: {
    cieloAlto: 0xbcd8ee,
    cieloHorizonte: 0xf2f8fc,
    niebla: 0xeaf3fa,
    suelo: 0xd5dfe8,
    acento1: 0x00b8c4,
    acento2: 0xff5a5f,
    tinta: 0x1f2d3d,
    tintaPersonaje: 0x18212c,
  },
  taller_industrial: {
    cieloAlto: 0x2f3b47,
    cieloHorizonte: 0x7c6f63,
    niebla: 0x55524f,
    suelo: 0x4b4e52,
    acento1: 0xff7a1a,
    acento2: 0x3ad1e8,
    tinta: 0x16181c,
    tintaPersonaje: 0x141318,
  },
};

// ── Utilidades internas de color para pintado procedural ────────────────────

function aRgb(color, respaldo) {
  const tmp = new THREE.Color(color !== undefined && color !== null ? color : respaldo);
  return {
    r: Math.round(tmp.r * 255),
    g: Math.round(tmp.g * 255),
    b: Math.round(tmp.b * 255),
  };
}

function rgba(rgb, alfa = 1) {
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alfa})`;
}

function ajustarBrillo(rgb, factor) {
  const f = Number(factor) || 0;
  const mover = (canal) => {
    const v = f >= 0 ? canal + (255 - canal) * f : canal * (1 + f);
    return Math.max(0, Math.min(255, Math.round(v)));
  };
  return { r: mover(rgb.r), g: mover(rgb.g), b: mover(rgb.b) };
}

function mezclarRgb(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

/**
 * Dibuja un trazo en posición (x, y) replicándolo en los bordes si cruza el tile,
 * garantizando continuidad limpia al repetir la textura.
 */
function dibujarEnvolvente(w, h, x, y, margen, fn) {
  const dxLista = [0];
  const dyLista = [0];
  if (x - margen < 0) dxLista.push(w);
  if (x + margen > w) dxLista.push(-w);
  if (y - margen < 0) dyLista.push(h);
  if (y + margen > h) dyLista.push(-h);

  for (let i = 0; i < dxLista.length; i += 1) {
    for (let j = 0; j < dyLista.length; j += 1) {
      fn(x + dxLista[i], y + dyLista[j]);
    }
  }
}

function pintarRectRedondeado(c, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.lineTo(x + w - rad, y);
  c.quadraticCurveTo(x + w, y, x + w, y + rad);
  c.lineTo(x + w, y + h - rad);
  c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  c.lineTo(x + rad, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - rad);
  c.lineTo(x, y + rad);
  c.quadraticCurveTo(x, y, x + rad, y);
  c.closePath();
}

// ── Pintores procedurales de 512x512 ────────────────────────────────────────

function pintarCesped(c, w, h, base, detalle, rng) {
  c.fillStyle = rgba(base, 1);
  c.fillRect(0, 0, w, h);

  const sombra = ajustarBrillo(base, -0.24);
  const luz = mezclarRgb(ajustarBrillo(base, 0.28), detalle, 0.45);
  const brote = mezclarRgb(detalle, { r: 245, g: 242, b: 170 }, 0.35);

  // Veladuras suaves de sol y sombra en el terreno
  for (let i = 0; i < 42; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const rad = 42 + rng() * 78;
    const esClaro = rng() > 0.48;
    const col = esClaro ? luz : sombra;
    dibujarEnvolvente(w, h, x, y, rad, (px, py) => {
      const grad = c.createRadialGradient(px, py, rad * 0.08, px, py, rad);
      grad.addColorStop(0, rgba(col, 0.24));
      grad.addColorStop(1, rgba(col, 0));
      c.fillStyle = grad;
      c.beginPath();
      c.arc(px, py, rad, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Matas de briznas estilizadas en 3 planos de tono
  c.lineCap = 'round';
  for (let i = 0; i < 240; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const alto = 11 + rng() * 18;
    const inclinacion = (rng() - 0.5) * 14;
    const tono = rng();
    const col = tono < 0.33 ? sombra : tono < 0.72 ? detalle : luz;
    const grosor = 1.6 + rng() * 1.9;
    dibujarEnvolvente(w, h, x, y, alto + 6, (px, py) => {
      c.strokeStyle = rgba(col, 0.65 + rng() * 0.28);
      c.lineWidth = grosor;
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(px + inclinacion * 0.45, py - alto * 0.55, px + inclinacion, py - alto);
      c.stroke();
    });
  }

  // Pequeños tréboles y puntitos de luz floral muy sutiles
  for (let i = 0; i < 18; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 2.2 + rng() * 2.4;
    dibujarEnvolvente(w, h, x, y, r + 4, (px, py) => {
      c.fillStyle = rgba(brote, 0.65);
      c.beginPath();
      c.arc(px, py, r, 0, Math.PI * 2);
      c.fill();
    });
  }
}

function pintarTierra(c, w, h, base, detalle, rng) {
  c.fillStyle = rgba(base, 1);
  c.fillRect(0, 0, w, h);

  const oscuro = ajustarBrillo(base, -0.32);
  const calido = mezclarRgb(base, detalle, 0.55);
  const brillo = ajustarBrillo(detalle, 0.22);

  // Manchas orgánicas de humedad y arcilla
  for (let i = 0; i < 48; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const rx = 28 + rng() * 68;
    const ry = 20 + rng() * 50;
    const ang = rng() * Math.PI;
    const col = rng() > 0.5 ? oscuro : calido;
    dibujarEnvolvente(w, h, x, y, Math.max(rx, ry), (px, py) => {
      c.save();
      c.translate(px, py);
      c.rotate(ang);
      c.fillStyle = rgba(col, 0.22);
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }

  // Piedritas estilizadas con sombra y punto de luz
  for (let i = 0; i < 85; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const rx = 3 + rng() * 7.5;
    const ry = rx * (0.62 + rng() * 0.35);
    const ang = rng() * Math.PI;
    const colPiedra = rng() > 0.45 ? calido : ajustarBrillo(base, -0.14);
    dibujarEnvolvente(w, h, x, y, rx + 4, (px, py) => {
      c.save();
      c.translate(px, py);
      c.rotate(ang);
      c.fillStyle = rgba(oscuro, 0.48);
      c.beginPath();
      c.ellipse(1.2, 2.0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = rgba(colPiedra, 0.92);
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = rgba(brillo, 0.45);
      c.beginPath();
      c.ellipse(-rx * 0.26, -ry * 0.26, rx * 0.42, ry * 0.32, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }

  // Micro-surcos orgánicos
  c.lineCap = 'round';
  for (let i = 0; i < 24; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const largo = 18 + rng() * 34;
    const ang = rng() * Math.PI * 2;
    dibujarEnvolvente(w, h, x, y, largo, (px, py) => {
      c.strokeStyle = rgba(oscuro, 0.32);
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(
        px + Math.cos(ang + 0.4) * largo * 0.5,
        py + Math.sin(ang + 0.4) * largo * 0.5,
        px + Math.cos(ang) * largo,
        py + Math.sin(ang) * largo
      );
      c.stroke();
    });
  }
}

function pintarMaderaTablones(c, w, h, base, detalle, rng) {
  const filas = 4;
  const altoTablon = h / filas;
  const juntaCol = ajustarBrillo(base, -0.58);
  const filoLuz = ajustarBrillo(base, 0.24);

  c.fillStyle = rgba(juntaCol, 1);
  c.fillRect(0, 0, w, h);

  for (let f = 0; f < filas; f += 1) {
    const y0 = f * altoTablon;
    const variacion = (rng() - 0.5) * 0.16;
    const tonoTablon = ajustarBrillo(base, variacion);
    const vetaOscura = mezclarRgb(ajustarBrillo(tonoTablon, -0.26), detalle, 0.55);
    const vetaClara = ajustarBrillo(tonoTablon, 0.14);

    // Cuerpo del tablón con degradado vertical sutil
    const grad = c.createLinearGradient(0, y0, 0, y0 + altoTablon);
    grad.addColorStop(0, rgba(ajustarBrillo(tonoTablon, 0.08), 1));
    grad.addColorStop(0.5, rgba(tonoTablon, 1));
    grad.addColorStop(1, rgba(ajustarBrillo(tonoTablon, -0.1), 1));
    c.fillStyle = grad;
    c.fillRect(0, y0 + 2, w, altoTablon - 4);

    // Vetas horizontales onduladas periódicas (seamless en X)
    const numVetas = 11;
    const faseTablon = rng() * Math.PI * 2;
    for (let v = 0; v < numVetas; v += 1) {
      const yBase = y0 + 8 + (v / numVetas) * (altoTablon - 16);
      const amp = 2 + rng() * 4.5;
      const ciclos = rng() > 0.5 ? 2 : 1;
      c.strokeStyle = rgba(v % 3 === 0 ? vetaClara : vetaOscura, 0.26 + rng() * 0.22);
      c.lineWidth = 1.2 + rng() * 2.2;
      c.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const ang = (x / w) * Math.PI * 2 * ciclos + faseTablon + v * 0.7;
        const yy = yBase + Math.sin(ang) * amp;
        if (x === 0) c.moveTo(x, yy);
        else c.lineTo(x, yy);
      }
      c.stroke();
    }

    // Nudo de madera estilizado ocasional
    if (rng() > 0.35) {
      const nx = 64 + rng() * (w - 128);
      const ny = y0 + 28 + rng() * (altoTablon - 56);
      for (let k = 3; k >= 1; k -= 1) {
        c.strokeStyle = rgba(vetaOscura, 0.34);
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(nx, ny, k * 10, k * 4.2, 0, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = rgba(juntaCol, 0.45);
      c.beginPath();
      c.ellipse(nx, ny, 5, 2.4, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Corte vertical del tablón (desfasado por fila) + clavos
    const xCorte = Math.round(((f * 0.37 + 0.18) % 1) * w);
    c.fillStyle = rgba(juntaCol, 0.88);
    c.fillRect(xCorte - 1.5, y0, 3, altoTablon);
    c.fillStyle = rgba(filoLuz, 0.25);
    c.fillRect(xCorte + 2, y0 + 2, 1.5, altoTablon - 4);

    // Clavos con brillo especular a ambos lados de la junta
    const offsetsClavo = [-16, 16];
    const ysClavo = [y0 + altoTablon * 0.28, y0 + altoTablon * 0.72];
    for (let oi = 0; oi < offsetsClavo.length; oi += 1) {
      for (let yi = 0; yi < ysClavo.length; yi += 1) {
        const cx = (xCorte + offsetsClavo[oi] + w) % w;
        const cy = ysClavo[yi];
        c.fillStyle = rgba(juntaCol, 0.85);
        c.beginPath();
        c.arc(cx, cy, 4.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = rgba(filoLuz, 0.5);
        c.beginPath();
        c.arc(cx - 1.2, cy - 1.2, 1.6, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Bisel superior iluminado y sombra inferior de cada tablón
    c.fillStyle = rgba(filoLuz, 0.26);
    c.fillRect(0, y0 + 2, w, 2.5);
    c.fillStyle = rgba(juntaCol, 0.72);
    c.fillRect(0, y0 + altoTablon - 3, w, 3);
  }
}

function pintarAsfalto(c, w, h, base, detalle, rng) {
  c.fillStyle = rgba(base, 1);
  c.fillRect(0, 0, w, h);

  const oscuro = ajustarBrillo(base, -0.25);
  const claro = mezclarRgb(ajustarBrillo(base, 0.25), detalle, 0.45);

  // Bandas sutiles de desgaste/rodadura
  for (let i = 0; i < 22; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const rad = 45 + rng() * 90;
    const col = rng() > 0.5 ? oscuro : claro;
    dibujarEnvolvente(w, h, x, y, rad, (px, py) => {
      const grad = c.createRadialGradient(px, py, 6, px, py, rad);
      grad.addColorStop(0, rgba(col, 0.14));
      grad.addColorStop(1, rgba(col, 0));
      c.fillStyle = grad;
      c.beginPath();
      c.arc(px, py, rad, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Agregado mineral estilizado (motas suaves, nunca ruido crudo)
  for (let i = 0; i < 420; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 1.1 + rng() * 2.6;
    const esClaro = rng() > 0.46;
    c.fillStyle = rgba(esClaro ? claro : oscuro, 0.28 + rng() * 0.28);
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  // Fisuras delgadas pintadas a mano
  c.lineCap = 'round';
  for (let i = 0; i < 6; i += 1) {
    let px = rng() * w;
    let py = rng() * h;
    let ang = rng() * Math.PI * 2;
    c.strokeStyle = rgba(oscuro, 0.45);
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(px, py);
    for (let s = 0; s < 7; s += 1) {
      ang += (rng() - 0.5) * 0.9;
      px += Math.cos(ang) * (12 + rng() * 14);
      py += Math.sin(ang) * (12 + rng() * 14);
      c.lineTo(px, py);
    }
    c.stroke();
  }
}

function pintarMetalCepillado(c, w, h, base, detalle, rng) {
  const luz = mezclarRgb(ajustarBrillo(base, 0.26), detalle, 0.45);
  const sombra = ajustarBrillo(base, -0.28);

  // Degradado suave metálico (simétrico en Y para tileo limpio)
  const grad = c.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, rgba(base, 1));
  grad.addColorStop(0.28, rgba(luz, 1));
  grad.addColorStop(0.55, rgba(base, 1));
  grad.addColorStop(0.82, rgba(sombra, 1));
  grad.addColorStop(1, rgba(base, 1));
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);

  // Líneas finas de cepillado horizontal
  for (let i = 0; i < 360; i += 1) {
    const y = rng() * h;
    const x = rng() * w;
    const largo = 60 + rng() * 220;
    const esBrillo = rng() > 0.45;
    c.strokeStyle = rgba(esBrillo ? luz : sombra, 0.14 + rng() * 0.2);
    c.lineWidth = 0.8 + rng() * 1.4;
    dibujarEnvolvente(w, h, x, y, largo, (px, py) => {
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px + largo, py);
      c.stroke();
    });
  }

  // Juntas de panel metálico + remaches en las esquinas
  const margen = 22;
  c.strokeStyle = rgba(sombra, 0.55);
  c.lineWidth = 3;
  c.strokeRect(2, 2, w - 4, h - 4);
  c.strokeStyle = rgba(luz, 0.35);
  c.lineWidth = 1.5;
  c.strokeRect(5, 5, w - 10, h - 10);

  const puntosRemache = [
    [margen, margen],
    [w - margen, margen],
    [margen, h - margen],
    [w - margen, h - margen],
    [w * 0.5, margen],
    [w * 0.5, h - margen],
  ];
  for (let i = 0; i < puntosRemache.length; i += 1) {
    const [rx, ry] = puntosRemache[i];
    c.fillStyle = rgba(sombra, 0.72);
    c.beginPath();
    c.arc(rx + 1.2, ry + 1.8, 6.2, 0, Math.PI * 2);
    c.fill();

    const gRem = c.createRadialGradient(rx - 2, ry - 2, 1, rx, ry, 6.2);
    gRem.addColorStop(0, rgba(ajustarBrillo(luz, 0.35), 1));
    gRem.addColorStop(0.65, rgba(base, 1));
    gRem.addColorStop(1, rgba(sombra, 1));
    c.fillStyle = gRem;
    c.beginPath();
    c.arc(rx, ry, 5.8, 0, Math.PI * 2);
    c.fill();
  }
}

function pintarZincCorrugado(c, w, h, base, detalle, rng) {
  const luz = mezclarRgb(ajustarBrillo(base, 0.32), detalle, 0.4);
  const sombra = ajustarBrillo(base, -0.36);
  const ondas = 8;

  // Acanalado sinusoidal periódico columna por columna (seamless en X)
  for (let x = 0; x < w; x += 2) {
    const fase = (x / w) * Math.PI * 2 * ondas;
    const iluminacion = Math.sin(fase) * 0.5 + 0.5;
    const col = iluminacion > 0.5
      ? mezclarRgb(base, luz, (iluminacion - 0.5) * 2)
      : mezclarRgb(sombra, base, iluminacion * 2);
    c.fillStyle = rgba(col, 1);
    c.fillRect(x, 0, 2, h);
  }

  // Pátina vertical sutil y micro-rayones
  for (let i = 0; i < 120; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const largo = 30 + rng() * 110;
    c.strokeStyle = rgba(rng() > 0.5 ? luz : sombra, 0.14);
    c.lineWidth = 1.2 + rng() * 1.6;
    dibujarEnvolvente(w, h, x, y, largo, (px, py) => {
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px, py + largo);
      c.stroke();
    });
  }

  // Solape horizontal de lámina y remaches en las crestas
  const ySolape = h * 0.5;
  c.fillStyle = rgba(sombra, 0.55);
  c.fillRect(0, ySolape, w, 4);
  c.fillStyle = rgba(luz, 0.35);
  c.fillRect(0, ySolape - 2, w, 2);

  for (let i = 0; i < ondas; i += 1) {
    const xCresta = ((i + 0.25) / ondas) * w;
    c.fillStyle = rgba(sombra, 0.78);
    c.beginPath();
    c.arc(xCresta + 1, ySolape - 12 + 1.5, 4.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = rgba(luz, 0.95);
    c.beginPath();
    c.arc(xCresta, ySolape - 12, 4.2, 0, Math.PI * 2);
    c.fill();
  }
}

function pintarLadrillo(c, w, h, base, detalle, rng) {
  // Mortero cálido de fondo
  c.fillStyle = rgba(detalle, 1);
  c.fillRect(0, 0, w, h);

  // Textura suave en el mortero
  const morteroOsc = ajustarBrillo(detalle, -0.16);
  for (let i = 0; i < 180; i += 1) {
    c.fillStyle = rgba(morteroOsc, 0.25);
    c.beginPath();
    c.arc(rng() * w, rng() * h, 1.5 + rng() * 2.5, 0, Math.PI * 2);
    c.fill();
  }

  const filas = 8;
  const cols = 4;
  const pasoY = h / filas;
  const pasoX = w / cols;
  const junta = 6;

  for (let f = 0; f < filas; f += 1) {
    const desfase = (f % 2) * (pasoX * 0.5);
    for (let col = -1; col <= cols; col += 1) {
      const x = col * pasoX + desfase + junta * 0.5;
      const y = f * pasoY + junta * 0.5;
      const anchoL = pasoX - junta;
      const altoL = pasoY - junta;

      // Semilla estable para ladrillos partidos en el borde izquierdo/derecho
      const colModulo = ((col % cols) + cols) % cols;
      const rngLadrillo = crearRng((f + 1) * 97 + (colModulo + 1) * 31 + Math.floor(rng() * 1) + 7);
      const tono = ajustarBrillo(base, (rngLadrillo() - 0.5) * 0.22);
      const luzL = ajustarBrillo(tono, 0.22);
      const sombraL = ajustarBrillo(tono, -0.26);

      // Sombra proyectada en el mortero
      pintarRectRedondeado(c, x + 1.5, y + 2.5, anchoL, altoL, 5);
      c.fillStyle = rgba(morteroOsc, 0.65);
      c.fill();

      // Cuerpo del ladrillo
      pintarRectRedondeado(c, x, y, anchoL, altoL, 5);
      const grad = c.createLinearGradient(x, y, x, y + altoL);
      grad.addColorStop(0, rgba(luzL, 1));
      grad.addColorStop(0.22, rgba(tono, 1));
      grad.addColorStop(0.82, rgba(tono, 1));
      grad.addColorStop(1, rgba(sombraL, 1));
      c.fillStyle = grad;
      c.fill();

      // Pincelada orgánica interior
      c.fillStyle = rgba(rngLadrillo() > 0.5 ? luzL : sombraL, 0.18);
      c.beginPath();
      c.ellipse(
        x + anchoL * (0.28 + rngLadrillo() * 0.44),
        y + altoL * 0.5,
        anchoL * 0.28,
        altoL * 0.24,
        0,
        0,
        Math.PI * 2
      );
      c.fill();
    }
  }
}

function pintarTelaRayas(c, w, h, base, detalle, rng) {
  const numFranjas = 8;
  const anchoFranja = w / numFranjas;

  for (let i = 0; i < numFranjas; i += 1) {
    const col = i % 2 === 0 ? base : detalle;
    const x = i * anchoFranja;
    const grad = c.createLinearGradient(x, 0, x + anchoFranja, 0);
    grad.addColorStop(0, rgba(ajustarBrillo(col, -0.1), 1));
    grad.addColorStop(0.5, rgba(ajustarBrillo(col, 0.06), 1));
    grad.addColorStop(1, rgba(ajustarBrillo(col, -0.1), 1));
    c.fillStyle = grad;
    c.fillRect(x, 0, anchoFranja + 0.5, h);
  }

  // Trama de tejido cruzado (urdimbre y trama)
  for (let y = 0; y < h; y += 4) {
    c.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,15,25,0.06)';
    c.fillRect(0, y, w, 1.5);
  }
  for (let x = 0; x < w; x += 4) {
    c.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(15,15,25,0.05)';
    c.fillRect(x, 0, 1.5, h);
  }

  // Costuras sutiles en los bordes de cada franja
  c.setLineDash([7, 5]);
  c.lineWidth = 1.4;
  c.strokeStyle = 'rgba(20, 20, 30, 0.22)';
  for (let i = 1; i < numFranjas; i += 1) {
    const x = i * anchoFranja;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, h);
    c.stroke();
  }
  c.setLineDash([]);

  // Suave variación orgánica de tela
  for (let i = 0; i < 16; i += 1) {
    const y = rng() * h;
    c.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
    c.fillRect(0, y, w, 10 + rng() * 20);
  }
}

function pintarBlueprint(c, w, h, base, detalle, rng) {
  // Fondo azul técnico con degradado radial suave
  const grad = c.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.72);
  grad.addColorStop(0, rgba(ajustarBrillo(base, 0.09), 1));
  grad.addColorStop(1, rgba(ajustarBrillo(base, -0.14), 1));
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);

  // Cuadrícula menor (16px)
  c.strokeStyle = rgba(detalle, 0.14);
  c.lineWidth = 1;
  for (let p = 0; p <= w; p += 16) {
    c.beginPath();
    c.moveTo(p, 0);
    c.lineTo(p, h);
    c.stroke();
    c.beginPath();
    c.moveTo(0, p);
    c.lineTo(w, p);
    c.stroke();
  }

  // Cuadrícula mayor (64px)
  c.strokeStyle = rgba(detalle, 0.34);
  c.lineWidth = 1.5;
  for (let p = 0; p <= w; p += 64) {
    c.beginPath();
    c.moveTo(p, 0);
    c.lineTo(p, h);
    c.stroke();
    c.beginPath();
    c.moveTo(0, p);
    c.lineTo(w, p);
    c.stroke();
  }

  // Cruces de registro en intersecciones principales
  c.strokeStyle = rgba(detalle, 0.58);
  c.lineWidth = 1.6;
  for (let y = 64; y < h; y += 128) {
    for (let x = 64; x < w; x += 128) {
      c.beginPath();
      c.moveTo(x - 8, y);
      c.lineTo(x + 8, y);
      c.moveTo(x, y - 8);
      c.lineTo(x, y + 8);
      c.stroke();
    }
  }

  // Arcos de compás y círculos técnicos sutiles
  c.strokeStyle = rgba(detalle, 0.28);
  c.setLineDash([8, 6]);
  for (let i = 0; i < 3; i += 1) {
    const cx = 128 + rng() * 256;
    const cy = 128 + rng() * 256;
    const rad = 44 + rng() * 90;
    c.beginPath();
    c.arc(cx, cy, rad, 0, Math.PI * 2);
    c.stroke();
  }
  c.setLineDash([]);
}

function pintarPapelCartel(c, w, h, base, detalle, rng) {
  c.fillStyle = rgba(base, 1);
  c.fillRect(0, 0, w, h);

  const fibraOsc = mezclarRgb(ajustarBrillo(base, -0.14), detalle, 0.45);
  const fibraCla = ajustarBrillo(base, 0.14);

  // Veladuras suaves de papel algodón / acuarela
  for (let i = 0; i < 36; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const rad = 40 + rng() * 90;
    const col = rng() > 0.5 ? fibraCla : fibraOsc;
    dibujarEnvolvente(w, h, x, y, rad, (px, py) => {
      const grad = c.createRadialGradient(px, py, 6, px, py, rad);
      grad.addColorStop(0, rgba(col, 0.13));
      grad.addColorStop(1, rgba(col, 0));
      c.fillStyle = grad;
      c.beginPath();
      c.arc(px, py, rad, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Fibras finas del papel
  c.lineCap = 'round';
  for (let i = 0; i < 220; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const largo = 6 + rng() * 14;
    const ang = rng() * Math.PI * 2;
    c.strokeStyle = rgba(rng() > 0.45 ? fibraOsc : fibraCla, 0.22);
    c.lineWidth = 0.9 + rng() * 0.9;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(ang) * largo, y + Math.sin(ang) * largo);
    c.stroke();
  }

  // Marco editorial sutil tipo cartel impreso
  c.strokeStyle = rgba(fibraOsc, 0.24);
  c.lineWidth = 3;
  c.strokeRect(14, 14, w - 28, h - 28);
}

const COLORES_DEFECTO_TEXTURA = {
  cesped: { base: 0x5aa44c, detalle: 0x86cc56 },
  tierra: { base: 0x9b6b46, detalle: 0xc29368 },
  madera_tablones: { base: 0x9f6a3f, detalle: 0x5c361c },
  asfalto: { base: 0x3b4048, detalle: 0x6f7782 },
  metal_cepillado: { base: 0x96a3b0, detalle: 0xd9e4ee },
  zinc_corrugado: { base: 0x8996a4, detalle: 0xd4e0eb },
  ladrillo: { base: 0xb6523d, detalle: 0xd7cfc2 },
  tela_rayas: { base: 0xd94848, detalle: 0xf7efe1 },
  blueprint: { base: 0x16498a, detalle: 0xd9f2ff },
  papel_cartel: { base: 0xf5ecd8, detalle: 0xc7b293 },
};

const PINTORES_TEXTURA = {
  cesped: pintarCesped,
  tierra: pintarTierra,
  madera_tablones: pintarMaderaTablones,
  asfalto: pintarAsfalto,
  metal_cepillado: pintarMetalCepillado,
  zinc_corrugado: pintarZincCorrugado,
  ladrillo: pintarLadrillo,
  tela_rayas: pintarTelaRayas,
  blueprint: pintarBlueprint,
  papel_cartel: pintarPapelCartel,
};

/**
 * Genera una textura procedural pintada en Canvas 2D (512x512) con repetición limpia.
 * @param {'cesped'|'tierra'|'madera_tablones'|'asfalto'|'metal_cepillado'|'zinc_corrugado'|'ladrillo'|'tela_rayas'|'blueprint'|'papel_cartel'} tipo
 * @param {{ colorBase?: number|string, colorDetalle?: number|string, semilla?: number|string, repetir?: [number, number]|number }} [opciones]
 * @returns {THREE.CanvasTexture}
 */
export function crearTexturaPintada(tipo, { colorBase, colorDetalle, semilla = 1, repetir = [1, 1] } = {}) {
  const clave = Object.prototype.hasOwnProperty.call(PINTORES_TEXTURA, tipo) ? tipo : 'papel_cartel';
  const defecto = COLORES_DEFECTO_TEXTURA[clave];
  const baseRgb = aRgb(colorBase, defecto.base);
  const detalleRgb = aRgb(colorDetalle, defecto.detalle);
  const rng = crearRng(`${clave}_${semilla}`);
  const pintor = PINTORES_TEXTURA[clave];

  const textura = crearTexturaLienzo(512, 512, (c) => {
    pintor(c, 512, 512, baseRgb, detalleRgb, rng);
  });

  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  const rx = Array.isArray(repetir) ? (Number(repetir[0]) || 1) : (Number(repetir) || 1);
  const ry = Array.isArray(repetir) ? (Number(repetir[1]) || 1) : (Number(repetir) || 1);
  textura.repeat.set(rx, ry);
  textura.anisotropy = 4;
  textura.needsUpdate = true;
  return textura;
}

/**
 * Añade un contorno estilizado a una malla 3D:
 * - modo 'silueta': inverted-hull (THREE.BackSide escalada por grosor, sin afectar sombras).
 * - modo 'aristas': líneas limpias con EdgesGeometry según ángulo umbral.
 * @param {THREE.Mesh} malla
 * @param {{ color?: number|string, grosor?: number, modo?: 'silueta'|'aristas', opacidad?: number, angulo?: number }} [opciones]
 * @returns {THREE.Object3D|null}
 */
export function agregarTinta(
  malla,
  { color = 0x1a1420, grosor = 1.035, modo = 'silueta', opacidad = 0.85, angulo = 28 } = {}
) {
  if (!malla || !malla.geometry) return null;

  if (modo === 'aristas') {
    const geoAristas = new THREE.EdgesGeometry(malla.geometry, angulo);
    const matAristas = new THREE.LineBasicMaterial({
      color,
      transparent: opacidad < 1,
      opacity: opacidad,
    });
    const lineas = new THREE.LineSegments(geoAristas, matAristas);
    lineas.name = 'tinta_aristas';
    lineas.castShadow = false;
    lineas.receiveShadow = false;
    lineas.userData.esTinta = true;
    malla.add(lineas);
    return lineas;
  }

  const matSilueta = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    transparent: opacidad < 1,
    opacity: opacidad,
    depthWrite: true,
  });
  const silueta = new THREE.Mesh(malla.geometry, matSilueta);
  silueta.name = 'tinta_silueta';
  silueta.scale.setScalar(grosor);
  silueta.castShadow = false;
  silueta.receiveShadow = false;
  silueta.userData.esTinta = true;
  malla.add(silueta);
  return silueta;
}

/**
 * Crea un THREE.MeshStandardMaterial calibrado para estética 3D estilizada (suave, legible y sin plástico excesivo).
 * @param {{ color?: number|string, rugosidad?: number, metalicidad?: number, textura?: THREE.Texture|null, emisivo?: number|string, intensidadEmisivo?: number, transparente?: boolean, opacidad?: number, lado?: THREE.Side }} [opciones]
 * @returns {THREE.MeshStandardMaterial}
 */
export function crearMaterialEstilizado({
  color = 0xffffff,
  rugosidad,
  roughness,
  metalicidad,
  metalness,
  textura = null,
  map = null,
  emisivo,
  emissive,
  intensidadEmisivo,
  emissiveIntensity,
  transparente,
  transparent,
  opacidad,
  opacity,
  lado,
  side,
  flatShading = false,
} = {}) {
  const op = opacidad ?? opacity ?? 1;
  const esTrans = Boolean(transparente ?? transparent ?? op < 1);
  return new THREE.MeshStandardMaterial({
    color,
    roughness: rugosidad ?? roughness ?? 0.62,
    metalness: metalicidad ?? metalness ?? 0.08,
    map: textura || map || null,
    emissive: new THREE.Color(emisivo ?? emissive ?? 0x000000),
    emissiveIntensity: intensidadEmisivo ?? emissiveIntensity ?? 0,
    transparent: esTrans,
    opacity: op,
    side: lado ?? side ?? THREE.FrontSide,
    flatShading: Boolean(flatShading),
    envMapIntensity: 0.85,
  });
}
