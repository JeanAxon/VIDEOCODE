import * as THREE from 'three';
import { crearAleatorio } from '@motor/materiales.js';
import { crearTexturaMadera } from '@libreria/madera.js';

function crearCanvasTex(ancho, alto, dibujar, { repetirX = 1, repetirY = 1 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext('2d');
  dibujar(ctx, ancho, alto);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repetirX, repetirY);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Textura de tejido trenzado en espiga (herringbone/twill) auténtico de cinturón de seguridad.
 */
export function crearTexturaCintaTejida() {
  return crearCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e08a2e';
    ctx.fillRect(0, 0, w, h);

    // Trama diagonal de nylon trenzado
    ctx.strokeStyle = 'rgba(130, 62, 12, 0.34)';
    ctx.lineWidth = 4;
    for (let y = -h; y < h * 2; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w * 0.5, y + 32);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Hilos longitudinales sutiles
    ctx.fillStyle = 'rgba(255, 224, 175, 0.22)';
    for (let x = 22; x < w - 22; x += 18) {
      ctx.fillRect(x, 0, 3, h);
    }

    // Costuras reforzadas en los bordes laterales de la cinta
    ctx.fillStyle = '#b95d14';
    ctx.fillRect(0, 0, 18, h);
    ctx.fillRect(w - 18, 0, 18, h);
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(14, h);
    ctx.moveTo(w - 14, 0);
    ctx.lineTo(w - 14, h);
    ctx.stroke();
  }, { repetirX: 1, repetirY: 2 });
}

/**
 * Textura de metal cepillado lineal (acero, latón, uña pintada).
 */
export function crearTexturaMetalCepillado({
  base = '#b8c3ce',
  rayaOscura = 'rgba(40, 52, 65, 0.16)',
  rayaClara = 'rgba(255, 255, 255, 0.24)',
  semilla = 101,
} = {}) {
  const rand = crearAleatorio(semilla);
  return crearCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 160; i++) {
      const y = rand() * h;
      ctx.fillStyle = i % 2 === 0 ? rayaOscura : rayaClara;
      ctx.fillRect(0, y, w, 1 + rand() * 2);
    }

    // Sutiles marcas de mecanizado
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    for (let y = 32; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  });
}

/**
 * Textura micro-granulada mate tipo plástico ABS automotriz (carcasa del retractor y batería).
 */
export function crearTexturaPlasticoMate({ base = '#627182', semilla = 202 } = {}) {
  const rand = crearAleatorio(semilla);
  return crearCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Micro-grano mate automotriz
    for (let i = 0; i < 1200; i++) {
      const x = rand() * w;
      const y = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(15,22,30,0.09)';
      ctx.fillRect(x, y, 2, 2);
    }

    // Nervaduras sutiles de moldeado
    ctx.strokeStyle = 'rgba(20, 28, 36, 0.18)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);
  });
}

/**
 * Textura de asfalto granulado realista para la carretera.
 */
export function crearTexturaAsfalto({ semilla = 303 } = {}) {
  const rand = crearAleatorio(semilla);
  return crearCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b9490';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1800; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 1 + rand() * 2.5;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(52, 58, 56, 0.18)' : 'rgba(225, 228, 220, 0.16)';
      ctx.fillRect(x, y, s, s);
    }
  }, { repetirX: 4, repetirY: 1 });
}

/**
 * Textura orgánica de pradera cel-shaded (mantiene brillo alto y bajo contraste).
 */
export function crearTexturaPradera({ semilla = 404 } = {}) {
  const rand = crearAleatorio(semilla);
  return crearCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#97bc67';
    ctx.fillRect(0, 0, w, h);

    // Parches suaves de tono soleado y sombra ligera
    for (let i = 0; i < 65; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 18 + rand() * 44;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(167, 206, 114, 0.35)' : 'rgba(122, 168, 72, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Finos trazos orgánicos de pasto
    ctx.strokeStyle = 'rgba(110, 156, 62, 0.26)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 240; i++) {
      const x = rand() * w;
      const y = rand() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 8, y - 8 - rand() * 8);
      ctx.stroke();
    }
  }, { repetirX: 16, repetirY: 12 });
}

/**
 * Textura de placa de circuito impreso (PCB verde con pistas de cobre y nodos de soldadura).
 */
export function crearTexturaPcb() {
  return crearCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5fa474';
    ctx.fillRect(0, 0, w, h);

    // Pistas doradas/cobre
    ctx.strokeStyle = '#d7c377';
    ctx.lineWidth = 4;
    const pistas = [
      [[24, 36], [96, 36], [120, 60], [220, 60]],
      [[24, 92], [80, 92], [112, 124], [232, 124]],
      [[30, 180], [110, 180], [140, 150], [228, 150]],
      [[40, 220], [160, 220], [188, 192], [232, 192]],
    ];
    for (const pts of pistas) {
      ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      for (const [x, y] of [pts[0], pts[pts.length - 1]]) {
        ctx.fillStyle = '#ebd892';
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

/**
 * Textura de pintura automotriz con líneas sutiles de panelado de puertas.
 */
export function crearTexturaAuto({ base = '#5c8fc9' } = {}) {
  return crearCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Brillo suave superior tipo pintura satinada
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.0)');
    grad.addColorStop(1, 'rgba(20, 35, 55, 0.12)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Líneas de junta de puertas
    ctx.strokeStyle = 'rgba(26, 46, 72, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 16);
    ctx.lineTo(w * 0.5, h - 16);
    ctx.stroke();
  });
}

/**
 * Textura de corteza orgánica para troncos de árboles.
 */
export function crearTexturaCorteza({ semilla = 505 } = {}) {
  const rand = crearAleatorio(semilla);
  return crearCanvasTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b67b46';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(92, 54, 24, 0.35)';
    ctx.lineWidth = 3;
    for (let x = 8; x < w; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (rand() - 0.5) * 8, h * 0.33, x + (rand() - 0.5) * 8, h * 0.66, x, h);
      ctx.stroke();
    }
  });
}

/**
 * Paquete singleton de todas las texturas procedurales del proyecto.
 */
let cacheTexturas = null;
export function obtenerTexturasCinturon() {
  if (cacheTexturas) return cacheTexturas;
  cacheTexturas = {
    cinta: crearTexturaCintaTejida(),
    acero: crearTexturaMetalCepillado({ base: '#c2ccd6', semilla: 101 }),
    aceroOsc: crearTexturaMetalCepillado({ base: '#96a2af', semilla: 102 }),
    laton: crearTexturaMetalCepillado({ base: '#ebd06b', rayaOscura: 'rgba(130, 95, 15, 0.22)', semilla: 103 }),
    unaRoja: crearTexturaMetalCepillado({ base: '#ee574d', rayaOscura: 'rgba(120, 20, 15, 0.20)', semilla: 104 }),
    resorteAzul: crearTexturaMetalCepillado({ base: '#5a9bd6', rayaOscura: 'rgba(18, 52, 92, 0.20)', semilla: 105 }),
    centrifugoVerde: crearTexturaMetalCepillado({ base: '#48b582', rayaOscura: 'rgba(16, 72, 44, 0.20)', semilla: 106 }),
    plastico: crearTexturaPlasticoMate({ base: '#6f7e8f', semilla: 202 }),
    plasticoInt: crearTexturaPlasticoMate({ base: '#8a98a8', semilla: 203 }),
    madera: crearTexturaMadera({ ancho: 512, alto: 256, semilla: 303 }),
    asfalto: crearTexturaAsfalto({ semilla: 304 }),
    pradera: crearTexturaPradera({ semilla: 404 }),
    pcb: crearTexturaPcb(),
    auto: crearTexturaAuto({ base: '#d9382e' }),
    corteza: crearTexturaCorteza({ semilla: 505 }),
  };
  return cacheTexturas;
}
