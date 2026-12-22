// Componentes de HUD retro, cajas de diálogo RPG y callouts 3D proyectados
// calibrados para el grid virtual 270x480 de @libreria/pixel3d v2.
import * as THREE from 'three';
import { dibujarTextoPixel, dibujarLineasResaltadas, medirTextoPixel } from './fuenteBitmap.js';
import { ANCHO_VIRTUAL, ALTO_VIRTUAL } from './motorPixel3D.js';

const _vecTemp = new THREE.Vector3();

/** Barra superior persistente: estado de velocidad + barra LED + cadencia viva. */
export function dibujarBarraSuperior(ctx, estado = {}) {
  const {
    etiquetaModo = '▶ VELOCIDAD REAL',
    progresoLed = 1.0,
    multiplicador = '',
    multiplicadorGrande = '',
    cadenciaValor = '1210/MIN',
    colorCadencia = '#62F5DA',
  } = estado;

  const bx = 8;
  const by = 22;
  const bw = 136;
  const bh = 15;

  ctx.fillStyle = '#000000';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

  const colorEtiqueta = etiquetaModo.includes('FRENANDO') ? '#FFE640' : '#FFFFFF';
  dibujarTextoPixel(ctx, etiquetaModo, bx + 5, by + 4, colorEtiqueta, 1);

  // Barra LED segmentada (12 bloques verde → amarillo → rojo)
  const totalLeds = 12;
  const encendidos = Math.max(0, Math.min(totalLeds, Math.round(progresoLed * totalLeds)));
  const ledY = by + bh + 3;
  for (let i = 0; i < totalLeds; i++) {
    const lx = bx + i * 6;
    if (i < encendidos) {
      if (i < 5) ctx.fillStyle = '#4CE668';
      else if (i < 9) ctx.fillStyle = '#FFE640';
      else ctx.fillStyle = '#FF4242';
    } else {
      ctx.fillStyle = '#2B2B42';
    }
    ctx.fillRect(lx, ledY, 5, 7);
    ctx.fillStyle = '#000000';
    ctx.fillRect(lx + 5, ledY, 1, 7);
  }

  if (multiplicador) {
    dibujarTextoPixel(ctx, multiplicador, bx + totalLeds * 6 + 5, ledY, '#FFE640', 1, {
      sombra: '#000000',
    });
  }
  if (multiplicadorGrande) {
    dibujarTextoPixel(ctx, multiplicadorGrande, bx + bw + 6, by + 1, '#FFE640', 2, {
      sombra: '#000000',
    });
  }

  const rx = ANCHO_VIRTUAL - 8;
  dibujarTextoPixel(ctx, 'CADENCIA', rx, by + 1, '#C5C0E0', 1, {
    alineacion: 'right',
    sombra: '#000000',
  });
  dibujarTextoPixel(ctx, cadenciaValor, rx, by + 12, colorCadencia, 1, {
    alineacion: 'right',
    sombra: '#000000',
  });
}

/**
 * Caja de diálogo estilo RPG (doble borde, medalla 1..5, typewriter).
 * En 270x480 el texto escala limpiamente a 2x2 (cuadrado, grueso y proporcionado)
 * para frases <=19 chars, sin deformar nunca los glifos.
 */
export function dibujarCajaRPG(ctx, cfg = {}) {
  const {
    lineas = [],
    charsVisibles = Infinity,
    cursorActivo = false,
    pasoNumero = null,
    pildora = null,
    y = 66,
    ancho = 234,
    alto = 54,
    bordeExterno = '#FFFFFF',
    bordeInterno = '#FFE640',
  } = cfg;

  const x = Math.round((ANCHO_VIRTUAL - ancho) / 2);

  // Sombra desplazada
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(x + 2, y + 2, ancho, alto);

  // Fondo negro puro
  ctx.fillStyle = '#000000';
  ctx.fillRect(x, y, ancho, alto);

  // Doble borde retro de 1 px
  ctx.fillStyle = bordeExterno;
  ctx.fillRect(x, y, ancho, 1);
  ctx.fillRect(x, y + alto - 1, ancho, 1);
  ctx.fillRect(x, y, 1, alto);
  ctx.fillRect(x + ancho - 1, y, 1, alto);

  if (bordeInterno) {
    ctx.fillStyle = bordeInterno;
    ctx.fillRect(x + 2, y + 2, ancho - 4, 1);
    ctx.fillRect(x + 2, y + alto - 3, ancho - 4, 1);
    ctx.fillRect(x + 2, y + 2, 1, alto - 4);
    ctx.fillRect(x + ancho - 3, y + 2, 1, alto - 4);
  }

  // Texto proporcional 2x2 (siempre cuadrado, nunca estirado)
  if (lineas.length > 0) {
    const maxChars = Math.max(...lineas.map((segs) => segs.reduce((a, s) => a + s.texto.length, 0)));
    // En ancho 234px (útil 220px): a escala 2 con espaciado 2 (12px/char) caben 18 chars exactos;
    // con espaciado 1 (11px/char) caben 20 chars exactos!
    const esc = maxChars <= 20 ? 2 : 1;
    const esp = esc === 2 ? (maxChars <= 17 ? 2 : 1) : 2;
    const interlineado = esc === 2 ? (lineas.length >= 3 ? 17 : 19) : 12;
    const altoBloque = (lineas.length - 1) * interlineado + 7 * esc;
    const yTexto = Math.round(y + (alto - altoBloque) / 2);

    dibujarLineasResaltadas(ctx, lineas, Math.round(ANCHO_VIRTUAL / 2), yTexto, {
      escala: esc,
      espaciado: esp,
      interlineado,
      charsVisibles,
      mostrarCursor: cursorActivo,
    });
  }

  // Medalla circular roja numerada (1..5)
  if (pasoNumero != null) {
    const cx = x + 6;
    const cy = y - 1;
    const r = 11;
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= (r + 1) * (r + 1)) {
          ctx.fillStyle = d2 <= (r - 1) * (r - 1) ? '#E63946' : '#000000';
          ctx.fillRect(cx + dx, cy + dy, 1, 1);
        }
      }
    }
    ctx.fillStyle = '#FF9AA2';
    ctx.fillRect(cx - 5, cy - 6, 4, 2);
    dibujarTextoPixel(ctx, String(pasoNumero), cx, cy - 6, '#FFFFFF', 2, {
      alineacion: 'center',
      sombra: '#7A111A',
    });
  }

  // Píldora amarilla inferior
  if (pildora && pildora.texto) {
    const pw = medirTextoPixel(pildora.texto, 1, 2) + 14;
    const ph = 15;
    const px = Math.round((ANCHO_VIRTUAL - pw) / 2);
    const py = y + alto + 5;
    ctx.fillStyle = '#000000';
    ctx.fillRect(px - 1, py - 1, pw + 2, ph + 2);
    ctx.fillStyle = pildora.colorFondo || '#FFE640';
    ctx.fillRect(px, py, pw, ph);
    dibujarTextoPixel(ctx, pildora.texto, Math.round(ANCHO_VIRTUAL / 2), py + 4, pildora.colorTexto || '#000000', 1, {
      alineacion: 'center',
      espaciado: 2,
    });
  }
}

/** Etiqueta técnica flotante conectada a un punto 3D con leader line de 1 px. */
export function dibujarCallout3D(ctx, cfg) {
  const {
    texto,
    pos3D,
    camara,
    offsetX = 24,
    offsetY = -26,
    progresoTexto = 1.0,
    colorTexto = '#FFFFFF',
    colorBorde = '#FFFFFF',
  } = cfg;

  if (!pos3D || !camara || progresoTexto <= 0) return;

  _vecTemp.copy(pos3D).project(camara);
  const px = Math.round((_vecTemp.x * 0.5 + 0.5) * ANCHO_VIRTUAL);
  const py = Math.round((-_vecTemp.y * 0.5 + 0.5) * ALTO_VIRTUAL);

  const visible = texto.slice(0, Math.max(1, Math.ceil(texto.length * progresoTexto)));
  const tw = medirTextoPixel(visible, 1, 1) + 10;
  const th = 13;

  let bx = Math.round(px + offsetX);
  let by = Math.round(py + offsetY);
  bx = Math.max(6, Math.min(ANCHO_VIRTUAL - tw - 6, bx));
  by = Math.max(134, Math.min(ALTO_VIRTUAL - th - 8, by));

  const anclaX = bx + Math.round(tw / 2);
  const anclaY = by < py ? by + th : by;

  const trazarLineaPixel = (x0, y0, x1, y1, color) => {
    ctx.fillStyle = color;
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1;
    let sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let cx = x0;
    let cy = y0;
    for (let pasos = 0; pasos < 500; pasos++) {
      ctx.fillRect(cx, cy, 1, 1);
      if (cx === x1 && cy === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; cx += sx; }
      if (e2 < dx) { err += dx; cy += sy; }
    }
  };

  trazarLineaPixel(px + 1, py + 1, anclaX + 1, anclaY + 1, '#000000');
  trazarLineaPixel(px, py, anclaX, anclaY, '#FFFFFF');

  ctx.fillStyle = '#000000';
  ctx.fillRect(px - 2, py - 2, 5, 5);
  ctx.fillStyle = '#FFE640';
  ctx.fillRect(px - 1, py - 1, 3, 3);

  ctx.fillStyle = '#000000';
  ctx.fillRect(bx, by, tw, th);
  ctx.fillStyle = colorBorde;
  ctx.fillRect(bx, by, tw, 1);
  ctx.fillRect(bx, by + th - 1, tw, 1);
  ctx.fillRect(bx, by, 1, th);
  ctx.fillRect(bx + tw - 1, by, 1, th);

  dibujarTextoPixel(ctx, visible, bx + 5, by + 3, colorTexto, 1);
}
