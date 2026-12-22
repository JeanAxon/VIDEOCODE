// Personajes 3D articulados de estudio (estilo Pixar/cartoon 3D + rostro 2D HD + modo híbrido 2D/3D).
// 100% determinista: basado únicamente en PRNG con semilla (Mulberry32) y tiempo t / progreso.
import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import { crearRng, lim, curvas, squashStretch } from './nucleo.js';
import { crearMaterialEstilizado, agregarTinta } from './materiales3d.js';

const COLOR_TINTA_DEFECTO = 0x241a2b;
const COLOR_TINTA_HEX = '#241a2b';
const GROSOR_TINTA_DEFECTO = 1.022;
const OPACIDAD_TINTA_DEFECTO = 0.55;

/**
 * Catálogo de 16 expresiones faciales estilizadas para el rostro HD.
 */
export const EXPRESIONES_3D = Object.freeze({
  neutral: Object.freeze({
    nombre: 'neutral',
    cejaIzq: { y: 0, ang: 0 },
    cejaDer: { y: 0, ang: 0 },
    ojoApertura: 1.0,
    parpadoSup: 0.08,
    parpadoInf: 0.0,
    pupilaEscala: 1.0,
    boca: 'neutral',
    rubor: 0.15,
    extra: null,
  }),
  feliz: Object.freeze({
    nombre: 'feliz',
    cejaIzq: { y: -10, ang: -0.08 },
    cejaDer: { y: -10, ang: 0.08 },
    ojoApertura: 0.92,
    parpadoSup: 0.0,
    parpadoInf: 0.25,
    pupilaEscala: 1.08,
    boca: 'sonrisa',
    rubor: 0.45,
    extra: null,
  }),
  risa: Object.freeze({
    nombre: 'risa',
    cejaIzq: { y: -16, ang: -0.14 },
    cejaDer: { y: -16, ang: 0.14 },
    ojoApertura: 0.18,
    parpadoSup: 0.0,
    parpadoInf: 0.72,
    pupilaEscala: 1.05,
    boca: 'carcajada',
    rubor: 0.62,
    extra: 'arcos_risa',
  }),
  orgulloso: Object.freeze({
    nombre: 'orgulloso',
    cejaIzq: { y: -12, ang: -0.1 },
    cejaDer: { y: -12, ang: 0.1 },
    ojoApertura: 0.62,
    parpadoSup: 0.32,
    parpadoInf: 0.18,
    pupilaEscala: 0.96,
    boca: 'sonrisa_ancha',
    rubor: 0.35,
    extra: 'brillo',
  }),
  malvado: Object.freeze({
    nombre: 'malvado',
    cejaIzq: { y: 12, ang: 0.38 },
    cejaDer: { y: 12, ang: -0.38 },
    ojoApertura: 0.74,
    parpadoSup: 0.36,
    parpadoInf: 0.15,
    pupilaEscala: 0.82,
    boca: 'malvada',
    rubor: 0.08,
    extra: 'sombra_ojos',
  }),
  smug: Object.freeze({
    nombre: 'smug',
    cejaIzq: { y: -14, ang: -0.16 },
    cejaDer: { y: 6, ang: -0.12 },
    ojoApertura: 0.68,
    parpadoSup: 0.36,
    parpadoInf: 0.12,
    pupilaEscala: 0.95,
    boca: 'ladina',
    rubor: 0.2,
    extra: null,
  }),
  esfuerzo: Object.freeze({
    nombre: 'esfuerzo',
    cejaIzq: { y: 10, ang: 0.28 },
    cejaDer: { y: 10, ang: -0.28 },
    ojoApertura: 0.32,
    parpadoSup: 0.45,
    parpadoInf: 0.45,
    pupilaEscala: 0.9,
    boca: 'apretada',
    rubor: 0.55,
    extra: 'sudor',
  }),
  panico: Object.freeze({
    nombre: 'panico',
    cejaIzq: { y: -22, ang: -0.34 },
    cejaDer: { y: -22, ang: 0.34 },
    ojoApertura: 1.25,
    parpadoSup: 0.0,
    parpadoInf: 0.0,
    pupilaEscala: 0.52,
    boca: 'grito_zigzag',
    rubor: 0.05,
    extra: 'sudor_doble',
  }),
  sorpresa: Object.freeze({
    nombre: 'sorpresa',
    cejaIzq: { y: -24, ang: -0.12 },
    cejaDer: { y: -24, ang: 0.12 },
    ojoApertura: 1.2,
    parpadoSup: 0.0,
    parpadoInf: 0.0,
    pupilaEscala: 0.78,
    boca: 'o_sorpresa',
    rubor: 0.22,
    extra: null,
  }),
  triste: Object.freeze({
    nombre: 'triste',
    cejaIzq: { y: -6, ang: -0.34 },
    cejaDer: { y: -6, ang: 0.34 },
    ojoApertura: 0.85,
    parpadoSup: 0.24,
    parpadoInf: 0.15,
    pupilaEscala: 1.12,
    boca: 'triste',
    rubor: 0.18,
    extra: 'lagrima',
  }),
  decepcion: Object.freeze({
    nombre: 'decepcion',
    cejaIzq: { y: 4, ang: -0.12 },
    cejaDer: { y: 4, ang: 0.12 },
    ojoApertura: 0.56,
    parpadoSup: 0.48,
    parpadoInf: 0.05,
    pupilaEscala: 0.94,
    boca: 'decepcion',
    rubor: 0.08,
    extra: null,
  }),
  confundido: Object.freeze({
    nombre: 'confundido',
    cejaIzq: { y: -16, ang: -0.18 },
    cejaDer: { y: 8, ang: -0.22 },
    ojoApertura: 0.95,
    parpadoSup: 0.1,
    parpadoInf: 0.0,
    pupilaEscala: 0.92,
    boca: 'onda',
    rubor: 0.14,
    extra: null,
  }),
  determinado: Object.freeze({
    nombre: 'determinado',
    cejaIzq: { y: 8, ang: 0.24 },
    cejaDer: { y: 8, ang: -0.24 },
    ojoApertura: 0.82,
    parpadoSup: 0.24,
    parpadoInf: 0.16,
    pupilaEscala: 0.98,
    boca: 'firme',
    rubor: 0.22,
    extra: null,
  }),
  dormido: Object.freeze({
    nombre: 'dormido',
    cejaIzq: { y: 4, ang: -0.06 },
    cejaDer: { y: 4, ang: 0.06 },
    ojoApertura: 0.0,
    parpadoSup: 1.0,
    parpadoInf: 0.0,
    pupilaEscala: 1.0,
    boca: 'dormido',
    rubor: 0.32,
    extra: 'zzz',
  }),
  alivio: Object.freeze({
    nombre: 'alivio',
    cejaIzq: { y: -8, ang: -0.2 },
    cejaDer: { y: -8, ang: 0.2 },
    ojoApertura: 0.22,
    parpadoSup: 0.72,
    parpadoInf: 0.2,
    pupilaEscala: 1.0,
    boca: 'suspiro_feliz',
    rubor: 0.42,
    extra: 'sudor',
  }),
  enojo: Object.freeze({
    nombre: 'enojo',
    cejaIzq: { y: 16, ang: 0.44 },
    cejaDer: { y: 16, ang: -0.44 },
    ojoApertura: 0.78,
    parpadoSup: 0.34,
    parpadoInf: 0.22,
    pupilaEscala: 0.86,
    boca: 'gruno',
    rubor: 0.58,
    extra: 'vena',
  }),
});

/**
 * Catálogo de animaciones procedimentales soportadas por el personaje.
 */
export const ANIMACIONES_PERSONAJE = Object.freeze({
  respirar: Object.freeze({ nombre: 'respirar', cicloSeg: 2.8, descripcion: 'Reposo vivo con respiración y microbalanceo' }),
  caminar: Object.freeze({ nombre: 'caminar', cicloSeg: 0.95, descripcion: 'Caminata cíclica con braceo en contrafase' }),
  correr: Object.freeze({ nombre: 'correr', cicloSeg: 0.56, descripcion: 'Carrera enérgica inclinada hacia adelante' }),
  sigilo: Object.freeze({ nombre: 'sigilo', cicloSeg: 1.45, descripcion: 'Paso sigiloso agachado mirando alrededor' }),
  martillar: Object.freeze({ nombre: 'martillar', cicloSeg: 0.85, descripcion: 'Anticipación arriba e impacto con mazo' }),
  celebrar: Object.freeze({ nombre: 'celebrar', cicloSeg: 0.78, descripcion: 'Saltos alegres con brazos alzados' }),
  saludando: Object.freeze({ nombre: 'saludando', cicloSeg: 1.1, descripcion: 'Saludo amistoso con mano derecha' }),
  encoger_hombros: Object.freeze({ nombre: 'encoger_hombros', cicloSeg: 1.6, descripcion: 'Encogimiento expresivo de hombros y manos' }),
  senalar: Object.freeze({ nombre: 'senalar', cicloSeg: 1.2, descripcion: 'Señalar hacia adelante con énfasis' }),
  sentado: Object.freeze({ nombre: 'sentado', cicloSeg: 2.6, descripcion: 'Pose sentada relajada con respiración' }),
  dormido_silla: Object.freeze({ nombre: 'dormido_silla', cicloSeg: 3.4, descripcion: 'Cabeceo dormido en silla' }),
  hablar: Object.freeze({ nombre: 'hablar', cicloSeg: 1.35, descripcion: 'Gesticulación expresiva al narrar o conversar' }),
  asustarse: Object.freeze({ nombre: 'asustarse', cicloSeg: 0.9, descripcion: 'Sobresalto con encogimiento y temblor' }),
});

/**
 * Configuración por defecto del aspecto del personaje.
 */
export const ASPECTO_DEFECTO = Object.freeze({
  piel: '#F3C5A2',
  ropa: '#2F6FED',
  pantalon: '#2B3A55',
  gorro: 'ninguno',
  pelo: 'pelo_corto',
  accesorio: 'nada',
  altura: 1.75,
  modo: '3d_completo',
  vestuario: 'camisa',
  colorPelo: '#3B2820',
  colorGorro: '#E04F3E',
  colorZapatos: '#231D26',
  colorAcento: '#F5C443',
  colorIris: '#3A281E',
  semilla: 1337,
});

// ============================================================================
// UTILIDADES INTERNAS DETERMINISTAS
// ============================================================================

function suavizar(v) {
  const x = lim(v, 0, 1);
  if (curvas && typeof curvas.smoothstep === 'function') return curvas.smoothstep(x);
  return x * x * (3 - 2 * x);
}

/**
 * Convierte cualquier color aceptado por Three.js (número 0xrrggbb, string CSS o THREE.Color)
 * a formato hexadecimal CSS '#rrggbb' seguro para Canvas 2D y CanvasGradient.
 */
function normalizarColorHex(color, respaldo = '#ffffff') {
  if (typeof color === 'number' && Number.isFinite(color)) {
    const entero = Math.max(0, Math.min(0xffffff, Math.round(color)));
    return `#${entero.toString(16).padStart(6, '0')}`;
  }
  if (typeof color === 'string') {
    const limpio = color.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(limpio)) return limpio.toLowerCase();
    if (/^0x[0-9a-fA-F]{6}$/i.test(limpio)) return `#${limpio.slice(2).toLowerCase()}`;
    try {
      const c = new THREE.Color(limpio);
      return `#${c.getHexString()}`;
    } catch {
      return respaldo;
    }
  }
  if (color && typeof color === 'object' && typeof color.getHexString === 'function') {
    return `#${color.getHexString()}`;
  }
  return respaldo;
}

function colorHexARgba(color, alfa = 1) {
  const hex = normalizarColorHex(color, '#ffffff');
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${lim(alfa, 0, 1).toFixed(3)})`;
}

function mezclarColorHex(hexA, hexB, factor) {
  const f = lim(factor, 0, 1);
  const cA = new THREE.Color(normalizarColorHex(hexA, '#808080'));
  const cB = new THREE.Color(normalizarColorHex(hexB, '#808080'));
  cA.lerp(cB, f);
  return `#${cA.getHexString()}`;
}

function oscurecerHex(hex, cantidad = 0.22) {
  return mezclarColorHex(hex, '#1A1220', cantidad);
}

function aclararHex(hex, cantidad = 0.22) {
  return mezclarColorHex(hex, '#FFFFFF', cantidad);
}

/**
 * Aplica squash & stretch conservando volumen sobre un nodo 3D,
 * compatible con `squashStretch(obj3D, factor)` de `./nucleo.js`.
 */
function aplicarSquashNodo(nodo, factorEstiramiento) {
  if (!nodo) return;
  const f = lim(factorEstiramiento, -0.35, 0.35);
  if (typeof squashStretch === 'function') {
    squashStretch(nodo, f);
    return;
  }
  const sy = 1 + f;
  const sx = 1 / Math.sqrt(Math.max(0.5, sy));
  nodo.scale.set(sx, sy, sx);
}

/**
 * Calcula apertura de parpadeo determinista (0 = abierto, 1 = cerrado).
 */
function calcularParpadeoDeterminista(t, faseSemilla) {
  const periodo = 3.6;
  const ciclo = ((t + faseSemilla * periodo) % periodo + periodo) % periodo;
  // Parpadeo principal de 0.16s
  if (ciclo < 0.16) {
    const p = ciclo / 0.16;
    return Math.sin(p * Math.PI);
  }
  // Doble parpadeo determinista cada 3 ciclos
  const indiceCiclo = Math.floor((t + faseSemilla * periodo) / periodo);
  if (indiceCiclo % 3 === 1 && ciclo >= 0.24 && ciclo < 0.38) {
    const p = (ciclo - 0.24) / 0.14;
    return Math.sin(p * Math.PI);
  }
  return 0;
}

// ============================================================================
// GENERADORES DE TEXTURAS PROCEDURALES EN CANVAS 2D
// ============================================================================

function crearTexturaPiel(colorEntrada, semilla) {
  const colorBase = normalizarColorHex(colorEntrada, ASPECTO_DEFECTO.piel);
  const rng = crearRng(semilla + 11);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, aclararHex(colorBase, 0.1));
    grad.addColorStop(0.52, colorBase);
    grad.addColorStop(1, oscurecerHex(colorBase, 0.08));
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Calidez sutil de piel (subsurface pintado con acabado porcelana suave)
    const calido = mezclarColorHex(colorBase, '#E87A64', 0.25);
    for (let i = 0; i < 28; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 18 + rng() * 34;
      const rg = c.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, colorHexARgba(calido, 0.09));
      rg.addColorStop(1, colorHexARgba(calido, 0));
      c.fillStyle = rg;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
}

function crearTexturaTela(colorEntrada, colorAcentoEntrada, vestuario, semilla) {
  const colorBase = normalizarColorHex(colorEntrada, ASPECTO_DEFECTO.ropa);
  const colorAcento = normalizarColorHex(colorAcentoEntrada, ASPECTO_DEFECTO.colorAcento);
  const rng = crearRng(semilla + 29);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, aclararHex(colorBase, 0.12));
    grad.addColorStop(0.48, colorBase);
    grad.addColorStop(1, oscurecerHex(colorBase, 0.14));
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Pliegues suaves pintados en la tela para dar volumen estilizado
    const sombraTela = oscurecerHex(colorBase, 0.28);
    const luzTela = aclararHex(colorBase, 0.22);
    for (let i = 0; i < 9; i++) {
      const px = (i + 0.5) * (w / 9) + (rng() - 0.5) * 12;
      const ancho = 16 + rng() * 18;
      const esLuz = i % 2 === 0;
      const gPliegue = c.createLinearGradient(px - ancho, 0, px + ancho, h * 0.35);
      gPliegue.addColorStop(0, colorHexARgba(esLuz ? luzTela : sombraTela, 0));
      gPliegue.addColorStop(0.5, colorHexARgba(esLuz ? luzTela : sombraTela, esLuz ? 0.11 : 0.13));
      gPliegue.addColorStop(1, colorHexARgba(esLuz ? luzTela : sombraTela, 0));
      c.fillStyle = gPliegue;
      c.fillRect(px - ancho, 0, ancho * 2, h);
    }

    // Trama textil fina y elegante
    c.strokeStyle = 'rgba(255,255,255,0.045)';
    c.lineWidth = 1;
    for (let y = 0; y < h; y += 5) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = 'rgba(24,18,34,0.04)';
    for (let x = 0; x < w; x += 7) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }

    if (vestuario === 'vestido_lunares') {
      c.fillStyle = aclararHex(colorAcento, 0.38);
      for (let fila = 0; fila < 8; fila++) {
        for (let col = 0; col < 8; col++) {
          const ox = (fila % 2) * 16;
          const px = col * 32 + ox + 10;
          const py = fila * 32 + 12;
          c.beginPath();
          c.arc(px, py, 5.8, 0, Math.PI * 2);
          c.fill();
        }
      }
    } else if (vestuario === 'overol') {
      // Pespuntes finos de mezclilla
      c.strokeStyle = colorHexARgba(colorAcento, 0.72);
      c.lineWidth = 2.4;
      c.setLineDash([6, 5]);
      c.strokeRect(18, 18, w - 36, h - 36);
      c.setLineDash([]);
    } else if (vestuario === 'traje') {
      // Raya diplomática elegante muy sutil
      c.strokeStyle = 'rgba(255,255,255,0.075)';
      c.lineWidth = 1.6;
      for (let x = 12; x < w; x += 20) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
    } else if (vestuario === 'bata') {
      // Pliegue central limpio de bata
      c.fillStyle = 'rgba(36,26,43,0.06)';
      c.fillRect(w * 0.485, 0, 6, h);
    }

    // Veladuras suaves de pincelada textil
    for (let i = 0; i < 16; i++) {
      c.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(24,16,32,0.035)';
      c.beginPath();
      c.ellipse(rng() * w, rng() * h, 18 + rng() * 24, 5 + rng() * 9, rng() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
  });
}

function crearTexturaPelo(colorEntrada, semilla) {
  const colorBase = normalizarColorHex(colorEntrada, ASPECTO_DEFECTO.colorPelo);
  const rng = crearRng(semilla + 53);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, aclararHex(colorBase, 0.16));
    grad.addColorStop(0.45, colorBase);
    grad.addColorStop(1, oscurecerHex(colorBase, 0.22));
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Banda de brillo sedoso estilo animación 3D
    const gBrillo = c.createLinearGradient(0, h * 0.18, 0, h * 0.42);
    gBrillo.addColorStop(0, 'rgba(255,255,255,0)');
    gBrillo.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    gBrillo.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gBrillo;
    c.fillRect(0, h * 0.18, w, h * 0.24);

    // Hebras suaves longitudinales
    const claro = aclararHex(colorBase, 0.22);
    const oscuro = oscurecerHex(colorBase, 0.26);
    c.lineCap = 'round';
    for (let i = 0; i < 54; i++) {
      const x = (i / 54) * w + (rng() - 0.5) * 4;
      c.strokeStyle = colorHexARgba(i % 2 === 0 ? claro : oscuro, 0.14 + rng() * 0.12);
      c.lineWidth = 1.4 + rng() * 2.2;
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x + (rng() - 0.5) * 14, h * 0.5, x + (rng() - 0.5) * 8, h);
      c.stroke();
    }
  });
}

function crearTexturaMadera(colorEntrada, semilla) {
  const colorBase = normalizarColorHex(colorEntrada, '#9a6238');
  const rng = crearRng(semilla + 73);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = colorBase;
    c.fillRect(0, 0, w, h);
    const oscuro = oscurecerHex(colorBase, 0.28);
    const claro = aclararHex(colorBase, 0.14);
    for (let i = 0; i < 28; i++) {
      const y = (i / 28) * h;
      c.strokeStyle = i % 2 === 0 ? oscuro : claro;
      c.globalAlpha = 0.28 + rng() * 0.25;
      c.lineWidth = 2 + rng() * 4;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(w * 0.33, y + (rng() - 0.5) * 14, w * 0.66, y + (rng() - 0.5) * 14, w, y);
      c.stroke();
    }
    c.globalAlpha = 1;
  });
}

function crearMaterialConTextura(opciones, textura = null) {
  const mat = crearMaterialEstilizado(opciones);
  if (textura && mat) {
    mat.map = textura;
    mat.needsUpdate = true;
  }
  return mat;
}

function agregarContornoSilueta(malla, grosor = GROSOR_TINTA_DEFECTO, opacidad = OPACIDAD_TINTA_DEFECTO) {
  if (!malla) return malla;
  try {
    agregarTinta(malla, {
      modo: 'silueta',
      color: COLOR_TINTA_HEX,
      grosor,
      opacidad,
    });
  } catch {
    // Respaldo seguro si la malla no admite contorno
  }
  return malla;
}

// ============================================================================
// PINTADO DE ROSTRO 2D DE ALTA RESOLUCIÓN (512x512)
// ============================================================================

function mezclarExpresionCfg(expA, expB, k) {
  const f = lim(Number(k) || 0, 0, 1);
  if (!expA || f >= 0.999) return expB || EXPRESIONES_3D.neutral;
  if (!expB || f <= 0.001) return expA;
  const mezclar = (a, b) => a + (b - a) * f;
  return {
    nombre: f < 0.5 ? expA.nombre : expB.nombre,
    cejaIzq: {
      y: mezclar(expA.cejaIzq.y, expB.cejaIzq.y),
      ang: mezclar(expA.cejaIzq.ang, expB.cejaIzq.ang),
    },
    cejaDer: {
      y: mezclar(expA.cejaDer.y, expB.cejaDer.y),
      ang: mezclar(expA.cejaDer.ang, expB.cejaDer.ang),
    },
    ojoApertura: mezclar(expA.ojoApertura, expB.ojoApertura),
    parpadoSup: mezclar(expA.parpadoSup, expB.parpadoSup),
    parpadoInf: mezclar(expA.parpadoInf, expB.parpadoInf),
    pupilaEscala: mezclar(expA.pupilaEscala, expB.pupilaEscala),
    boca: f < 0.5 ? expA.boca : expB.boca,
    rubor: mezclar(expA.rubor, expB.rubor),
    extra: f < 0.5 ? expA.extra : expB.extra,
  };
}

function dibujarRostro2D(ctx, w, h, estado) {
  const {
    expresion = 'neutral',
    expresionAnterior = null,
    mezclaExpresion = 1,
    parpadeo = 0,
    miradaX = 0,
    miradaY = 0,
    habla = 0,
    limpiarLienzo = true,
  } = estado;

  const colorPelo = normalizarColorHex(estado.colorPelo, ASPECTO_DEFECTO.colorPelo);
  const colorIris = normalizarColorHex(estado.colorIris, ASPECTO_DEFECTO.colorIris);
  const colorPiel = normalizarColorHex(estado.colorPiel, ASPECTO_DEFECTO.piel);

  const cfgDestino = EXPRESIONES_3D[expresion] || EXPRESIONES_3D.neutral;
  const cfgOrigen = expresionAnterior && EXPRESIONES_3D[expresionAnterior] ? EXPRESIONES_3D[expresionAnterior] : null;
  const cfg = cfgOrigen && mezclaExpresion < 0.999 ? mezclarExpresionCfg(cfgOrigen, cfgDestino, mezclaExpresion) : cfgDestino;
  const nombreExp = cfg.nombre || expresion;
  if (limpiarLienzo) {
    ctx.clearRect(0, 0, w, h);
  }

  const cx = w * 0.5;
  const cyOjos = h * 0.47;
  const sepOjos = w * 0.165;
  const radioOjoX = w * 0.092;
  const radioOjoY = h * 0.104;
  const trazoRostro = oscurecerHex(colorPelo, 0.42);

  // 1. Sutil rubor cálido en mejillas (siempre con un toque saludable mínimo)
  const intensidadRubor = Math.max(0.18, cfg.rubor || 0);
  const ruborY = cyOjos + h * 0.125;
  const colorRubor = mezclarColorHex('#F48472', colorPiel, 0.18);
  for (const signo of [-1, 1]) {
    const rx = cx + signo * (sepOjos + w * 0.055);
    const rg = ctx.createRadialGradient(rx, ruborY, 4, rx, ruborY, w * 0.088);
    rg.addColorStop(0, colorHexARgba(colorRubor, intensidadRubor * 0.46));
    rg.addColorStop(0.65, colorHexARgba(colorRubor, intensidadRubor * 0.16));
    rg.addColorStop(1, colorHexARgba(colorRubor, 0));
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(rx, ruborY, w * 0.088, h * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Sombra dramática en ojos (expresión malvado)
  if (cfg.extra === 'sombra_ojos') {
    for (const signo of [-1, 1]) {
      const ox = cx + signo * sepOjos;
      const rg = ctx.createRadialGradient(ox, cyOjos, 10, ox, cyOjos, radioOjoX * 1.55);
      rg.addColorStop(0, 'rgba(36, 26, 43, 0.30)');
      rg.addColorStop(1, 'rgba(36, 26, 43, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(ox, cyOjos, radioOjoX * 1.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Ojos modernos y expresivos con iris cálido, pupila nítida y doble catchlight
  const cierreParpadeo = lim(parpadeo, 0, 1);
  const aperturaFinal = lim(cfg.ojoApertura * (1 - cierreParpadeo), 0, 1.25);

  // Calidez sutil en el iris para que nunca se vea apagado
  const irisCalido = mezclarColorHex(colorIris, '#8C5230', 0.24);
  const irisLuz = aclararHex(irisCalido, 0.34);
  const irisBorde = oscurecerHex(irisCalido, 0.48);

  for (const signo of [-1, 1]) {
    const ox = cx + signo * sepOjos;
    const oy = cyOjos;
    const cejaLado = signo < 0 ? cfg.cejaIzq : cfg.cejaDer;

    if (cfg.extra === 'arcos_risa' || (nombreExp === 'alivio' && cierreParpadeo < 0.5)) {
      // Arcos de risa o alivio siempre nítidos y legibles
      ctx.strokeStyle = COLOR_TINTA_HEX;
      ctx.lineWidth = cfg.extra === 'arcos_risa' ? 7.2 : 6.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (cfg.extra === 'arcos_risa') {
        ctx.arc(ox, oy + 16, radioOjoX * 0.86, Math.PI * 1.15, Math.PI * 1.85, false);
      } else {
        ctx.arc(ox, oy - 6, radioOjoX * 0.8, Math.PI * 0.16, Math.PI * 0.84, false);
      }
      ctx.stroke();
      if (cfg.extra === 'arcos_risa') {
        ctx.strokeStyle = colorHexARgba(COLOR_TINTA_HEX, 0.42);
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(ox, oy + 28, radioOjoX * 0.62, Math.PI * 1.22, Math.PI * 1.78, false);
        ctx.stroke();
      }
      continue;
    }

    if (aperturaFinal <= 0.12) {
      // Ojo cerrado limpio y expresivo
      ctx.strokeStyle = COLOR_TINTA_HEX;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (nombreExp === 'feliz' || nombreExp === 'orgulloso') {
        ctx.arc(ox, oy + 14, radioOjoX * 0.82, Math.PI * 1.18, Math.PI * 1.82, false);
      } else if (nombreExp === 'esfuerzo') {
        // Ojos apretados > <
        const s = signo;
        ctx.moveTo(ox - s * radioOjoX * 0.65, oy - 14);
        ctx.lineTo(ox + s * radioOjoX * 0.45, oy);
        ctx.lineTo(ox - s * radioOjoX * 0.65, oy + 14);
      } else {
        ctx.arc(ox, oy - 8, radioOjoX * 0.78, Math.PI * 0.18, Math.PI * 0.82, false);
      }
      ctx.stroke();
      continue;
    }

    const ry = radioOjoY * Math.min(1.15, aperturaFinal);

    // Sombra suave bajo el ojo (integración con la piel)
    ctx.fillStyle = colorHexARgba(oscurecerHex(colorPiel, 0.25), 0.16);
    ctx.beginPath();
    ctx.ellipse(ox, oy + 4, radioOjoX * 1.04, ry * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ox, oy, radioOjoX, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    // Esclerótica blanca suave con sombra superior del párpado
    const gradOjo = ctx.createLinearGradient(ox, oy - ry, ox, oy + ry);
    gradOjo.addColorStop(0, '#E3E7F0');
    gradOjo.addColorStop(0.24, '#FFFFFF');
    gradOjo.addColorStop(1, '#FAF8F6');
    ctx.fillStyle = gradOjo;
    ctx.fillRect(ox - radioOjoX - 4, oy - ry - 4, radioOjoX * 2 + 8, ry * 2 + 8);

    // Iris + pupila siguiendo la mirada
    const mx = lim(miradaX, -1, 1) * radioOjoX * 0.3;
    const my = lim(miradaY, -1, 1) * ry * 0.24;
    const ix = ox + mx;
    const iy = oy + my;
    const radioIris = radioOjoX * 0.62 * cfg.pupilaEscala;

    // Aro limbal y degradado rico del iris cálido
    const gradIris = ctx.createRadialGradient(
      ix,
      iy + radioIris * 0.22,
      radioIris * 0.08,
      ix,
      iy,
      radioIris
    );
    gradIris.addColorStop(0, irisLuz);
    gradIris.addColorStop(0.55, irisCalido);
    gradIris.addColorStop(0.86, irisBorde);
    gradIris.addColorStop(1, COLOR_TINTA_HEX);
    ctx.fillStyle = gradIris;
    ctx.beginPath();
    ctx.arc(ix, iy, radioIris, 0, Math.PI * 2);
    ctx.fill();

    // Reflejo cálido inferior dentro del iris (efecto cristalino Pixar)
    const gradReflejoInf = ctx.createRadialGradient(
      ix,
      iy + radioIris * 0.45,
      1,
      ix,
      iy + radioIris * 0.42,
      radioIris * 0.52
    );
    gradReflejoInf.addColorStop(0, colorHexARgba(aclararHex(irisCalido, 0.55), 0.58));
    gradReflejoInf.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradReflejoInf;
    ctx.beginPath();
    ctx.arc(ix, iy, radioIris * 0.88, 0, Math.PI * 2);
    ctx.fill();

    // Pupila nítida
    ctx.fillStyle = '#140E1C';
    ctx.beginPath();
    ctx.arc(ix, iy, radioIris * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Sombra suave superior sobre iris y esclerótica
    const gradSombraSup = ctx.createLinearGradient(ox, oy - ry, ox, oy - ry * 0.15);
    gradSombraSup.addColorStop(0, 'rgba(36, 26, 43, 0.28)');
    gradSombraSup.addColorStop(1, 'rgba(36, 26, 43, 0)');
    ctx.fillStyle = gradSombraSup;
    ctx.fillRect(ox - radioOjoX - 4, oy - ry - 4, radioOjoX * 2 + 8, ry * 0.9);

    // Doble brillo especular blanco (catchlights)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(
      ix - radioIris * 0.34,
      iy - radioIris * 0.34,
      Math.max(4.2, radioIris * 0.26),
      Math.max(3.4, radioIris * 0.21),
      -0.35,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(
      ix + radioIris * 0.3,
      iy + radioIris * 0.28,
      Math.max(2.2, radioIris * 0.115),
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Párpado superior con inclinación expresiva acoplada al ángulo de la ceja
    const parpSup = lim(cfg.parpadoSup + cierreParpadeo * 0.65, 0, 1);
    if (parpSup > 0.02) {
      const yCorte = oy - ry + ry * 2 * parpSup;
      const incl = lim((cejaLado?.ang || 0) * 0.55, -0.35, 0.35);
      const dyIncl = Math.tan(incl) * (radioOjoX + 4);
      ctx.fillStyle = oscurecerHex(colorPiel, 0.05);
      ctx.beginPath();
      ctx.moveTo(ox - radioOjoX - 6, oy - ry - 12);
      ctx.lineTo(ox + radioOjoX + 6, oy - ry - 12);
      ctx.lineTo(ox + radioOjoX + 6, yCorte + dyIncl);
      ctx.quadraticCurveTo(ox, yCorte - 5, ox - radioOjoX - 6, yCorte - dyIncl);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLOR_TINTA_HEX;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ox - radioOjoX - 2, yCorte - dyIncl);
      ctx.quadraticCurveTo(ox, yCorte - 5, ox + radioOjoX + 2, yCorte + dyIncl);
      ctx.stroke();
    }

    // Párpado inferior suave
    if (cfg.parpadoInf > 0.02) {
      const yInf = oy + ry - ry * 2 * cfg.parpadoInf;
      ctx.fillStyle = colorPiel;
      ctx.fillRect(ox - radioOjoX - 4, yInf, radioOjoX * 2 + 8, oy + ry + 6 - yInf);
      ctx.strokeStyle = colorHexARgba(COLOR_TINTA_HEX, 0.65);
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(ox - radioOjoX - 2, yInf);
      ctx.quadraticCurveTo(ox, yInf - 8, ox + radioOjoX + 2, yInf);
      ctx.stroke();
    }
    ctx.restore();

    // Contorno refinado: sutil abajo y línea de pestaña limpia arriba
    ctx.strokeStyle = colorHexARgba(COLOR_TINTA_HEX, 0.35);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(ox, oy, radioOjoX, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = COLOR_TINTA_HEX;
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(ox, oy, radioOjoX, ry, 0, Math.PI * 1.06, Math.PI * 1.94);
    ctx.stroke();
  }

  // 4. Cejas suaves arqueadas con simetría espejo real (más gruesas hacia el entrecejo)
  const dibujarCeja = (signo, datosCeja) => {
    const bx = cx + signo * sepOjos;
    const by = cyOjos - radioOjoY * 1.42 + (datosCeja?.y || 0);
    const ancho = radioOjoX * 0.94;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(datosCeja?.ang || 0);
    // Espejo horizontal: signo = -1 (ceja izq, entrecejo a +x), signo = +1 (ceja der, entrecejo a -x)
    ctx.scale(signo, 1);
    ctx.fillStyle = oscurecerHex(colorPelo, 0.08);
    ctx.beginPath();
    ctx.moveTo(-ancho, 3);
    ctx.quadraticCurveTo(-ancho * 0.15, -11, ancho, 0);
    ctx.quadraticCurveTo(ancho * 0.1, -2, -ancho, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = colorHexARgba(trazoRostro, 0.45);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  };
  dibujarCeja(-1, cfg.cejaIzq);
  dibujarCeja(1, cfg.cejaDer);

  // 5. Boca limpia y armónica (expresión + modulación emocional del habla)
  const my = h * 0.705;
  const aperturaHabla = lim(habla, 0, 1);
  ctx.save();
  ctx.translate(cx, my);
  ctx.strokeStyle = COLOR_TINTA_HEX;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (aperturaHabla > 0.14 && nombreExp !== 'dormido') {
    const esPositiva = ['feliz', 'risa', 'orgulloso', 'alivio', 'smug'].includes(nombreExp);
    const esNegativa = ['enojo', 'malvado', 'triste', 'decepcion', 'esfuerzo'].includes(nombreExp);
    const esAsombro = ['panico', 'sorpresa'].includes(nombreExp);

    const anchoB = (esAsombro ? 28 : 38) + aperturaHabla * (esPositiva ? 30 : 22);
    const altoB = (esAsombro ? 22 : 12) + aperturaHabla * (esAsombro ? 36 : 30);
    ctx.fillStyle = '#6A2234';
    ctx.lineWidth = 5.5;

    ctx.beginPath();
    if (esPositiva) {
      ctx.moveTo(-anchoB * 0.54, -altoB * 0.24);
      ctx.quadraticCurveTo(0, -altoB * 0.1, anchoB * 0.54, -altoB * 0.24);
      ctx.quadraticCurveTo(0, altoB * 0.85, -anchoB * 0.54, -altoB * 0.24);
    } else if (esNegativa) {
      ctx.moveTo(-anchoB * 0.52, altoB * 0.34);
      ctx.quadraticCurveTo(0, -altoB * 0.62, anchoB * 0.52, altoB * 0.34);
      ctx.quadraticCurveTo(0, altoB * 0.12, -anchoB * 0.52, altoB * 0.34);
    } else {
      ctx.ellipse(0, altoB * 0.12, anchoB * 0.52, altoB * 0.56, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Dientes superiores limpios (clip dentro de la cavidad)
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-anchoB * 0.38, -altoB * 0.42, anchoB * 0.76, Math.min(14, altoB * 0.36), 5);
    ctx.fill();

    // Lengua suave
    ctx.fillStyle = '#E67382';
    ctx.beginPath();
    ctx.ellipse(0, altoB * 0.46, anchoB * 0.28, altoB * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.lineWidth = 6.2;
    switch (cfg.boca) {
      case 'sonrisa':
        ctx.beginPath();
        ctx.moveTo(-36, -3);
        ctx.quadraticCurveTo(0, 24, 36, -3);
        ctx.stroke();
        break;
      case 'sonrisa_ancha':
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-44, -6);
        ctx.quadraticCurveTo(0, 32, 44, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case 'carcajada':
        ctx.fillStyle = '#6A2234';
        ctx.beginPath();
        ctx.moveTo(-46, -10);
        ctx.quadraticCurveTo(0, 48, 46, -10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-34, -8, 68, 11);
        ctx.fillStyle = '#E67382';
        ctx.beginPath();
        ctx.ellipse(0, 17, 22, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'malvada':
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-44, -8);
        ctx.quadraticCurveTo(0, 28, 46, -14);
        ctx.quadraticCurveTo(0, 8, -44, -8);
        ctx.fill();
        ctx.stroke();
        break;
      case 'ladina':
        ctx.beginPath();
        ctx.moveTo(-28, 5);
        ctx.quadraticCurveTo(10, 13, 38, -10);
        ctx.stroke();
        break;
      case 'apretada':
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(-36, -9, 72, 20, 10);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 3.2;
        for (let tx = -18; tx <= 18; tx += 18) {
          ctx.beginPath();
          ctx.moveTo(tx, -9);
          ctx.lineTo(tx, 11);
          ctx.stroke();
        }
        break;
      case 'grito_zigzag':
        ctx.fillStyle = '#5D1B2C';
        ctx.beginPath();
        ctx.roundRect(-34, -20, 68, 46, 20);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-22, -9);
        ctx.lineTo(22, -9);
        ctx.stroke();
        break;
      case 'o_sorpresa':
        ctx.fillStyle = '#5D1B2C';
        ctx.beginPath();
        ctx.ellipse(0, 3, 19, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'triste':
        ctx.beginPath();
        ctx.moveTo(-32, 14);
        ctx.quadraticCurveTo(0, -14, 32, 14);
        ctx.stroke();
        break;
      case 'decepcion':
        ctx.beginPath();
        ctx.moveTo(-30, 6);
        ctx.quadraticCurveTo(0, 0, 32, 10);
        ctx.stroke();
        break;
      case 'onda':
        ctx.beginPath();
        ctx.moveTo(-32, 3);
        ctx.bezierCurveTo(-14, -10, 14, 15, 32, 0);
        ctx.stroke();
        break;
      case 'firme':
        ctx.beginPath();
        ctx.moveTo(-28, 3);
        ctx.lineTo(28, 0);
        ctx.stroke();
        break;
      case 'dormido':
        ctx.fillStyle = '#6A2234';
        ctx.beginPath();
        ctx.ellipse(4, 3, 11, 8, 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'suspiro_feliz':
        ctx.beginPath();
        ctx.moveTo(-28, 2);
        ctx.quadraticCurveTo(0, 17, 28, 2);
        ctx.stroke();
        break;
      case 'gruno':
        ctx.fillStyle = '#6A2234';
        ctx.beginPath();
        ctx.moveTo(-36, 12);
        ctx.quadraticCurveTo(0, -18, 36, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      default:
        ctx.beginPath();
        ctx.moveTo(-24, 2);
        ctx.quadraticCurveTo(0, 11, 24, 2);
        ctx.stroke();
        break;
    }
  }
  ctx.restore();

  // 6. Extras emocionales sutiles
  if (cfg.extra === 'sudor' || cfg.extra === 'sudor_doble') {
    const dibujarGota = (gx, gy, s) => {
      ctx.fillStyle = '#8AD8FF';
      ctx.strokeStyle = COLOR_TINTA_HEX;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 17 * s);
      ctx.quadraticCurveTo(gx + 13 * s, gy + 3 * s, gx, gy + 14 * s);
      ctx.quadraticCurveTo(gx - 13 * s, gy + 3 * s, gx, gy - 17 * s);
      ctx.fill();
      ctx.stroke();
    };
    dibujarGota(w * 0.83, h * 0.28, 0.95);
    if (cfg.extra === 'sudor_doble') dibujarGota(w * 0.17, h * 0.34, 0.74);
  } else if (cfg.extra === 'lagrima') {
    ctx.fillStyle = '#8CDFFF';
    ctx.beginPath();
    ctx.ellipse(cx - sepOjos - 22, cyOjos + 44, 7, 11, 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.extra === 'vena') {
    ctx.strokeStyle = '#D93848';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const vx = w * 0.8;
    const vy = h * 0.23;
    ctx.beginPath();
    ctx.moveTo(vx - 12, vy - 5);
    ctx.quadraticCurveTo(vx - 4, vy - 3, vx - 5, vy - 14);
    ctx.moveTo(vx + 12, vy + 5);
    ctx.quadraticCurveTo(vx + 4, vy + 3, vx + 5, vy + 14);
    ctx.stroke();
  } else if (cfg.extra === 'brillo') {
    const dibujarEstrella = (sx, sy, r) => {
      ctx.fillStyle = '#FFE066';
      ctx.strokeStyle = COLOR_TINTA_HEX;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx + r * 0.16, sy - r * 0.16, sx + r, sy);
      ctx.quadraticCurveTo(sx + r * 0.16, sy + r * 0.16, sx, sy + r);
      ctx.quadraticCurveTo(sx - r * 0.16, sy + r * 0.16, sx - r, sy);
      ctx.quadraticCurveTo(sx - r * 0.16, sy - r * 0.16, sx, sy - r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    dibujarEstrella(w * 0.83, h * 0.26, 20);
    dibujarEstrella(w * 0.18, h * 0.30, 13);
  } else if (cfg.extra === 'zzz') {
    ctx.fillStyle = '#5C7AEA';
    ctx.strokeStyle = COLOR_TINTA_HEX;
    ctx.lineWidth = 3.5;
    ctx.font = '900 40px "Montserrat", "Segoe UI", sans-serif';
    ctx.strokeText('Z', w * 0.78, h * 0.25);
    ctx.fillText('Z', w * 0.78, h * 0.25);
  }
}

// ============================================================================
// CONSTRUCTORES 3D: PELO/GORROS, VESTUARIO Y PROPS
// ============================================================================

function crearPeloYGorro3D(aspecto, mats) {
  const grupo = new THREE.Group();
  grupo.name = 'cabeza_pelo_gorro';

  // Compatibilidad: si se pasó gorro='copete'|'pelo_largo'|'pelo_corto', tratarlo como pelo sin gorro
  const gorroEsPelo = aspecto.gorro === 'copete' || aspecto.gorro === 'pelo_largo' || aspecto.gorro === 'pelo_corto';
  const tipoPelo = gorroEsPelo ? aspecto.gorro : (aspecto.pelo || 'pelo_corto');
  const tipoGorro = gorroEsPelo ? 'ninguno' : (aspecto.gorro || 'ninguno');
  const tieneGorro = Boolean(tipoGorro && tipoGorro !== 'ninguno');

  // Nuca y patillas discretas (compatibles incluso cuando el personaje usa gorra o casco)
  if (tipoPelo !== 'ninguno') {
    const nuca = new THREE.Mesh(new THREE.SphereGeometry(0.205, 20, 16), mats.pelo);
    nuca.position.set(0, -0.014, -0.058);
    nuca.scale.set(0.95, 0.82, 0.84);
    grupo.add(nuca);

    for (const sx of [-1, 1]) {
      const patilla = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.056, 6, 10), mats.pelo);
      patilla.position.set(sx * 0.194, 0.022, 0.024);
      patilla.rotation.z = sx * 0.08;
      grupo.add(patilla);
    }
  }

  // Cabello superior esculpido únicamente si NO hay gorro (evita que mechones atraviesen la gorra/casco)
  // y con línea frontal alta (thetaLength 0.43π) para dejar frente y cejas 100 % despejadas.
  if (!tieneGorro && tipoPelo === 'pelo_corto') {
    const casqueteGeo = new THREE.SphereGeometry(0.224, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.44);
    const casquete = new THREE.Mesh(casqueteGeo, mats.pelo);
    casquete.position.set(0, 0.042, -0.018);
    casquete.rotation.x = -0.34;
    casquete.scale.set(1.0, 1.02, 1.0);
    casquete.castShadow = true;
    agregarContornoSilueta(casquete);
    grupo.add(casquete);

    // Flequillo alto y estilizado que enmarca la frente sin tapar nunca las cejas
    const flequilloCentro = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.11, 8, 14), mats.pelo);
    flequilloCentro.position.set(-0.015, 0.196, 0.12);
    flequilloCentro.rotation.set(0.55, 0.1, 1.32);
    flequilloCentro.scale.set(1.0, 1.0, 0.68);
    agregarContornoSilueta(flequilloCentro, 1.02, 0.42);
    grupo.add(flequilloCentro);

    const flequilloDer = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.09, 8, 12), mats.pelo);
    flequilloDer.position.set(0.09, 0.175, 0.108);
    flequilloDer.rotation.set(0.45, -0.35, -1.05);
    flequilloDer.scale.set(1.0, 1.0, 0.68);
    grupo.add(flequilloDer);

    const flequilloIzq = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.08, 8, 12), mats.pelo);
    flequilloIzq.position.set(-0.105, 0.168, 0.098);
    flequilloIzq.rotation.set(0.4, 0.42, 0.85);
    flequilloIzq.scale.set(1.0, 1.0, 0.68);
    grupo.add(flequilloIzq);
  } else if (!tieneGorro && tipoPelo === 'copete') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.224, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.44), mats.pelo);
    base.position.set(0, 0.042, -0.018);
    base.rotation.x = -0.32;
    base.scale.set(1.0, 1.02, 1.0);
    base.castShadow = true;
    agregarContornoSilueta(base);
    grupo.add(base);

    const ola1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.14, 10, 16), mats.pelo);
    ola1.position.set(0.012, 0.248, 0.078);
    ola1.rotation.set(0.76, 0.12, -0.25);
    ola1.scale.set(1.08, 1.0, 0.84);
    ola1.castShadow = true;
    agregarContornoSilueta(ola1, 1.02, 0.48);
    grupo.add(ola1);

    const ola2 = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), mats.pelo);
    ola2.position.set(-0.045, 0.23, 0.122);
    ola2.scale.set(1.18, 0.82, 1.08);
    grupo.add(ola2);

    const ola3 = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.085, 8, 12), mats.pelo);
    ola3.position.set(0.09, 0.184, 0.104);
    ola3.rotation.set(0.42, -0.32, -0.88);
    grupo.add(ola3);
  } else if (!tieneGorro && tipoPelo === 'pelo_largo') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.228, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.46), mats.pelo);
    base.position.set(0, 0.044, -0.016);
    base.rotation.x = -0.3;
    agregarContornoSilueta(base);
    grupo.add(base);

    // Melena trasera y mechones laterales suaves
    const melena = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.24, 10, 18), mats.pelo);
    melena.position.set(0, -0.09, -0.095);
    melena.scale.set(1.08, 1.0, 0.65);
    agregarContornoSilueta(melena, 1.02, 0.45);
    grupo.add(melena);

    for (const sx of [-1, 1]) {
      const mechon = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.24, 8, 12), mats.pelo);
      mechon.position.set(sx * 0.175, -0.035, 0.015);
      mechon.rotation.z = sx * 0.12;
      grupo.add(mechon);
    }
    const fleq = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.11, 8, 12), mats.pelo);
    fleq.position.set(0.03, 0.195, 0.115);
    fleq.rotation.set(0.48, -0.18, 1.28);
    grupo.add(fleq);
  }

  // Lentes 3D estilizados opcionales asentados sobre el puente nasal (0 clipping con cabello)
  if (aspecto.lentes) {
    const matAro = crearMaterialEstilizado({ color: 0x1b2230, metalicidad: 0.45, rugosidad: 0.3 });
    const matCristal = crearMaterialEstilizado({ color: 0xdff5ff, transparente: true, opacidad: 0.24, rugosidad: 0.1 });
    for (const sx of [-1, 1]) {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0065, 10, 22), matAro);
      aro.position.set(sx * 0.068, 0.012, 0.205);
      aro.rotation.y = sx * 0.12;
      const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.044, 18), matCristal);
      cristal.position.set(sx * 0.068, 0.012, 0.205);
      cristal.rotation.y = sx * 0.12;
      const patilla = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.15), matAro);
      patilla.position.set(sx * 0.122, 0.014, 0.125);
      grupo.add(aro, cristal, patilla);
    }
    const puente = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.008), matAro);
    puente.position.set(0, 0.016, 0.21);
    grupo.add(puente);
  }

  // Gorro 3D opcional elevado con holgura sobre la frente (nunca corta cejas ni deja atravesar pelo)
  if (tipoGorro === 'gorra') {
    const copa = new THREE.Mesh(new THREE.SphereGeometry(0.232, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), mats.gorro);
    copa.position.set(0, 0.092, -0.008);
    copa.scale.set(1.0, 0.94, 1.01);
    copa.castShadow = true;
    agregarContornoSilueta(copa);
    grupo.add(copa);

    const bandaGorra = new THREE.Mesh(new THREE.TorusGeometry(0.226, 0.013, 10, 28), mats.gorro);
    bandaGorra.position.set(0, 0.098, -0.008);
    bandaGorra.rotation.x = Math.PI * 0.5;
    grupo.add(bandaGorra);

    // Visera semicircular sólida y limpia orientada hacia +Z
    const visera = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.018, 24), mats.gorro);
    visera.position.set(0, 0.104, 0.125);
    visera.rotation.x = 0.05;
    visera.scale.set(1.0, 1.0, 0.72);
    visera.castShadow = true;
    agregarContornoSilueta(visera, 1.02, 0.45);
    grupo.add(visera);

    const boton = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), mats.acento);
    boton.position.set(0, 0.312, -0.008);
    grupo.add(boton);
  } else if (tipoGorro === 'casco') {
    const domo = new THREE.Mesh(new THREE.SphereGeometry(0.242, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.gorro);
    domo.position.set(0, 0.098, 0);
    domo.castShadow = true;
    agregarContornoSilueta(domo);
    grupo.add(domo);

    const cresta = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.22, 8, 12), mats.gorro);
    cresta.position.set(0, 0.326, -0.005);
    cresta.rotation.x = Math.PI * 0.5;
    grupo.add(cresta);

    const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.248, 0.268, 0.02, 26), mats.gorro);
    ala.position.set(0, 0.102, 0.018);
    ala.scale.set(1.0, 1.0, 1.1);
    agregarContornoSilueta(ala, 1.02, 0.45);
    grupo.add(ala);

    const banda = new THREE.Mesh(new THREE.CylinderGeometry(0.238, 0.242, 0.026, 24), mats.acento);
    banda.position.set(0, 0.142, 0);
    grupo.add(banda);
  } else if (tipoGorro === 'sombrero') {
    const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.022, 30), mats.gorro);
    ala.position.set(0, 0.165, 0);
    ala.castShadow = true;
    agregarContornoSilueta(ala, 1.02, 0.5);
    grupo.add(ala);

    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.185, 24), mats.gorro);
    copa.position.set(0, 0.26, 0);
    copa.castShadow = true;
    agregarContornoSilueta(copa);
    grupo.add(copa);

    const cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.204, 0.212, 0.04, 24), mats.acento);
    cinta.position.set(0, 0.19, 0);
    grupo.add(cinta);
  }

  return grupo;
}

function crearProp3D(tipo, semilla) {
  const grupo = new THREE.Group();
  grupo.name = `prop_${tipo}`;
  if (!tipo || tipo === 'nada') return grupo;

  const texMadera = crearTexturaMadera('#9A6238', semilla + 101);
  const matMadera = crearMaterialConTextura({ color: '#FFFFFF', rugosidad: 0.78, metalicidad: 0.04 }, texMadera);
  const matMetal = crearMaterialEstilizado({ color: '#9BA8B8', rugosidad: 0.32, metalicidad: 0.78 });
  const matOscuro = crearMaterialEstilizado({ color: '#272230', rugosidad: 0.65, metalicidad: 0.12 });

  if (tipo === 'mazo') {
    const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.48, 12), matMadera);
    mango.position.set(0, 0.18, 0);
    mango.castShadow = true;
    agregarContornoSilueta(mango, 1.022, 0.5);
    grupo.add(mango);

    const cabeza = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.26, 16), matMadera);
    cabeza.position.set(0, 0.42, 0);
    cabeza.rotation.z = Math.PI * 0.5;
    cabeza.castShadow = true;
    agregarContornoSilueta(cabeza, 1.022, 0.5);
    grupo.add(cabeza);

    for (const sx of [-0.11, 0.11]) {
      const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.028, 16), matMetal);
      aro.position.set(sx, 0.42, 0);
      aro.rotation.z = Math.PI * 0.5;
      grupo.add(aro);
    }
  } else if (tipo === 'billetera_vacia') {
    const matCuero = crearMaterialEstilizado({ color: '#7D4427', rugosidad: 0.82, metalicidad: 0.04 });
    const ladoA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.016), matCuero);
    ladoA.position.set(-0.04, 0.04, 0.015);
    ladoA.rotation.y = 0.45;
    agregarContornoSilueta(ladoA, 1.022, 0.5);
    grupo.add(ladoA);

    const ladoB = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.016), matCuero);
    ladoB.position.set(0.04, 0.04, 0.015);
    ladoB.rotation.y = -0.45;
    agregarContornoSilueta(ladoB, 1.022, 0.5);
    grupo.add(ladoB);

    // Mosca cómica saliendo de la billetera vacía
    const mosca = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), matOscuro);
    mosca.position.set(0, 0.14, 0.03);
    grupo.add(mosca);
  } else if (tipo === 'rama' || tipo === 'rama_rota') {
    const matHoja = crearMaterialEstilizado({ color: '#46A856', rugosidad: 0.65, metalicidad: 0.02 });
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, tipo === 'rama_rota' ? 0.3 : 0.46, 10), matMadera);
    tronco.position.set(0, 0.16, 0);
    tronco.rotation.z = 0.14;
    agregarContornoSilueta(tronco, 1.022, 0.5);
    grupo.add(tronco);

    const brote = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.18, 8), matMadera);
    brote.position.set(0.06, 0.24, 0.02);
    brote.rotation.z = -0.65;
    grupo.add(brote);

    if (tipo === 'rama') {
      for (const [lx, ly, lz] of [[0.12, 0.31, 0.03], [-0.04, 0.36, 0.02], [0.02, 0.4, -0.02]]) {
        const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), matHoja);
        hoja.scale.set(1.4, 0.55, 0.8);
        hoja.position.set(lx, ly, lz);
        grupo.add(hoja);
      }
    } else {
      // Punta rota colgando
      const punta = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.2, 8), matMadera);
      punta.position.set(-0.08, 0.28, 0.03);
      punta.rotation.z = 1.15;
      grupo.add(punta);
    }
  } else if (tipo === 'llave_inglesa') {
    const barra = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.34, 0.018), matMetal);
    barra.position.set(0, 0.14, 0);
    agregarContornoSilueta(barra, 1.022, 0.5);
    grupo.add(barra);

    const boca = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.018, 10, 18, Math.PI * 1.45), matMetal);
    boca.position.set(0, 0.33, 0);
    boca.rotation.z = Math.PI * 0.78;
    agregarContornoSilueta(boca, 1.022, 0.5);
    grupo.add(boca);
  } else if (tipo === 'telefono') {
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.165, 0.016), matOscuro);
    cuerpo.position.set(0, 0.07, 0.01);
    agregarContornoSilueta(cuerpo, 1.022, 0.5);
    grupo.add(cuerpo);

    const texPantalla = crearTexturaLienzo(128, 224, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#38BDF8');
      g.addColorStop(1, '#2563EB');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.fillRect(16, 26, w - 32, 30);
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.fillRect(16, 72, w - 48, 18);
      c.fillRect(16, 102, w - 36, 18);
    });
    const pantalla = new THREE.Mesh(
      new THREE.PlaneGeometry(0.076, 0.142),
      new THREE.MeshBasicMaterial({ map: texPantalla })
    );
    pantalla.position.set(0, 0.07, 0.019);
    grupo.add(pantalla);
  } else if (tipo === 'portapapeles') {
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.018), matMadera);
    tabla.position.set(0, 0.12, 0.02);
    agregarContornoSilueta(tabla, 1.022, 0.5);
    grupo.add(tabla);

    const texHoja = crearTexturaLienzo(192, 256, (c, w, h) => {
      c.fillStyle = '#FFFDF7';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#334155';
      for (let i = 0; i < 6; i++) {
        const y = 34 + i * 34;
        c.fillRect(46, y, w - 66, 8);
        c.strokeStyle = '#16A34A';
        c.lineWidth = 4;
        c.strokeRect(18, y - 6, 18, 18);
      }
    });
    const hoja = new THREE.Mesh(
      new THREE.PlaneGeometry(0.185, 0.245),
      new THREE.MeshBasicMaterial({ map: texHoja })
    );
    hoja.position.set(0, 0.11, 0.031);
    grupo.add(hoja);

    const pinza = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.026), matMetal);
    pinza.position.set(0, 0.255, 0.026);
    grupo.add(pinza);
  } else if (tipo === 'globo') {
    const cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.44, 6), matOscuro);
    cuerda.position.set(0, 0.22, 0);
    grupo.add(cuerda);

    const matGlobo = crearMaterialEstilizado({ color: '#FF4D6D', rugosidad: 0.22, metalicidad: 0.08 });
    const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), matGlobo);
    esfera.scale.set(0.95, 1.16, 0.95);
    esfera.position.set(0, 0.58, 0);
    esfera.castShadow = true;
    agregarContornoSilueta(esfera, 1.022, 0.5);
    grupo.add(esfera);
  }

  return grupo;
}

// ============================================================================
// CONSTRUCTOR DE PERSONAJE 3D COMPLETO ARTICULADO
// ============================================================================

function crearGeometriaTorno(perfilXY, segmentos = 24) {
  const puntos = perfilXY.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y));
  const geo = new THREE.LatheGeometry(puntos, segmentos);
  geo.computeVertexNormals();
  return geo;
}

function crearCinturonDorado(torso, mats) {
  const grupoCinturon = new THREE.Group();
  grupoCinturon.name = 'cinturon';

  // Correa elíptica ajustada exactamente a la cintura del torso
  const correa = new THREE.Mesh(
    new THREE.CylinderGeometry(0.164, 0.167, 0.044, 28),
    mats.cuero
  );
  correa.position.set(0, 0.032, 0);
  correa.scale.set(1.055, 1.0, 0.805);
  correa.castShadow = true;
  grupoCinturon.add(correa);

  // Hebilla dorada sutil (marco + pasador central)
  const hebilla = new THREE.Group();
  hebilla.position.set(0, 0.032, 0.136);

  const marco = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.048, 0.014), mats.oro);
  hebilla.add(marco);

  const centro = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.016), mats.cuero);
  hebilla.add(centro);

  const pasador = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.034, 0.019), mats.oro);
  pasador.position.set(-0.006, 0, 0.001);
  hebilla.add(pasador);

  grupoCinturon.add(hebilla);
  torso.add(grupoCinturon);
}

function construirPersonaje3DCompleto(aspecto, estadoRostro) {
  const grupo = new THREE.Group();
  grupo.name = 'personaje_estudio_3d';

  const raiz = new THREE.Group();
  raiz.name = 'raiz';
  const escalaAltura = lim((Number(aspecto.altura) || 1.75) / 1.75, 0.55, 1.8);
  raiz.scale.setScalar(escalaAltura);
  grupo.add(raiz);

  // Texturas procedurales pintadas en Canvas 2D
  const texPiel = crearTexturaPiel(aspecto.piel, aspecto.semilla);
  const texRopa = crearTexturaTela(aspecto.ropa, aspecto.colorAcento, aspecto.vestuario, aspecto.semilla);
  const texPantalon = crearTexturaTela(aspecto.pantalon, aspecto.colorAcento, 'camisa', aspecto.semilla + 41);
  const texPelo = crearTexturaPelo(aspecto.colorPelo, aspecto.semilla + 59);

  const colorPielCalida = mezclarColorHex(aspecto.piel, '#E87A64', 0.16);
  const colorCuelloClaro = aclararHex(aspecto.ropa, 0.72);

  const mats = {
    piel: crearMaterialConTextura({ color: '#FFFFFF', rugosidad: 0.62, metalicidad: 0.02 }, texPiel),
    pielCalida: crearMaterialEstilizado({ color: colorPielCalida, rugosidad: 0.64, metalicidad: 0.02 }),
    ropa: crearMaterialConTextura({ color: '#FFFFFF', rugosidad: 0.74, metalicidad: 0.04 }, texRopa),
    ropaOscura: crearMaterialEstilizado({ color: oscurecerHex(aspecto.ropa, 0.22), rugosidad: 0.76, metalicidad: 0.04 }),
    pantalon: crearMaterialConTextura({ color: '#FFFFFF', rugosidad: 0.78, metalicidad: 0.03 }, texPantalon),
    pelo: crearMaterialConTextura({ color: '#FFFFFF', rugosidad: 0.64, metalicidad: 0.06 }, texPelo),
    gorro: crearMaterialEstilizado({ color: aspecto.colorGorro, rugosidad: 0.62, metalicidad: 0.06 }),
    zapatos: crearMaterialEstilizado({ color: aspecto.colorZapatos, rugosidad: 0.48, metalicidad: 0.14 }),
    acento: crearMaterialEstilizado({ color: aspecto.colorAcento, rugosidad: 0.46, metalicidad: 0.22 }),
    cuero: crearMaterialEstilizado({ color: oscurecerHex(aspecto.colorZapatos, 0.18), rugosidad: 0.44, metalicidad: 0.12 }),
    oro: crearMaterialEstilizado({ color: '#E8BE5A', rugosidad: 0.28, metalicidad: 0.82 }),
    blanco: crearMaterialEstilizado({ color: '#F9FAFC', rugosidad: 0.66, metalicidad: 0.02 }),
    cuelloCamisa: crearMaterialEstilizado({ color: colorCuelloClaro, rugosidad: 0.68, metalicidad: 0.02 }),
    suela: crearMaterialEstilizado({ color: '#F4F1EA', rugosidad: 0.74, metalicidad: 0.02 }),
  };

  // --- CADERA ESCULPIDA (suela apoyada exactamente en y = 0.000) ---
  const cadera = new THREE.Group();
  cadera.name = 'cadera';
  cadera.position.set(0, 0.728, 0);
  raiz.add(cadera);

  const geoCadera = crearGeometriaTorno([
    [0.01, -0.125],
    [0.115, -0.112],
    [0.168, -0.065],
    [0.178, -0.005],
    [0.170, 0.055],
    [0.158, 0.095],
    [0.01, 0.105],
  ], 26);
  const mallaCadera = new THREE.Mesh(
    geoCadera,
    aspecto.vestuario === 'vestido_lunares' ? mats.ropa : mats.pantalon
  );
  mallaCadera.scale.set(1.04, 1.0, 0.8);
  mallaCadera.castShadow = true;
  mallaCadera.receiveShadow = true;
  agregarContornoSilueta(mallaCadera);
  cadera.add(mallaCadera);

  // --- TORSO ESCULPIDO SUAVEMENTE AHUSADO ---
  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.set(0, 0.09, 0);
  cadera.add(torso);

  const geoTorso = crearGeometriaTorno([
    [0.01, -0.025],
    [0.156, -0.012],
    [0.162, 0.035],
    [0.155, 0.095],
    [0.172, 0.185],
    [0.192, 0.285],
    [0.186, 0.355],
    [0.152, 0.405],
    [0.095, 0.432],
    [0.062, 0.445],
    [0.01, 0.448],
  ], 28);
  const cuerpoTorso = new THREE.Mesh(geoTorso, mats.ropa);
  cuerpoTorso.scale.set(1.04, 1.0, 0.78);
  cuerpoTorso.castShadow = true;
  cuerpoTorso.receiveShadow = true;
  agregarContornoSilueta(cuerpoTorso);
  torso.add(cuerpoTorso);

  // Detalles 3D refinados según vestuario
  if (aspecto.vestuario === 'overol') {
    for (const sx of [-0.082, 0.082]) {
      const tirante = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.29, 6, 10), mats.pantalon);
      tirante.position.set(sx, 0.26, 0.132);
      tirante.rotation.x = -0.08;
      tirante.scale.set(1.15, 1.0, 0.48);
      torso.add(tirante);

      const boton = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.01, 14), mats.oro);
      boton.rotation.x = Math.PI * 0.5;
      boton.position.set(sx, 0.275, 0.152);
      torso.add(boton);
    }
    const pechera = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.168, 0.24, 22, 1, false, -0.65, 1.3), mats.pantalon);
    pechera.position.set(0, 0.15, 0.01);
    pechera.scale.set(1.04, 1.0, 0.82);
    torso.add(pechera);
  } else if (aspecto.vestuario === 'traje') {
    // Camisa blanca en V limpia
    const camisaV = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.21, 4), mats.blanco);
    camisaV.position.set(0, 0.315, 0.128);
    camisaV.rotation.z = Math.PI;
    camisaV.rotation.y = Math.PI * 0.25;
    camisaV.scale.set(1.05, 1.0, 0.22);
    torso.add(camisaV);

    // Solapas esculpidas del saco
    for (const sx of [-1, 1]) {
      const solapa = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.185, 0.016), mats.ropaOscura);
      solapa.position.set(sx * 0.056, 0.305, 0.136);
      solapa.rotation.z = sx * 0.28;
      solapa.rotation.y = -sx * 0.22;
      torso.add(solapa);
    }

    // Corbata estilizada con nudo superior
    const nudo = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), mats.acento);
    nudo.position.set(0, 0.39, 0.145);
    nudo.scale.set(1.1, 0.9, 0.65);
    torso.add(nudo);

    const corbata = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.22, 4), mats.acento);
    corbata.position.set(0, 0.27, 0.148);
    corbata.rotation.z = Math.PI;
    corbata.rotation.y = Math.PI * 0.25;
    corbata.scale.set(1.0, 1.0, 0.26);
    torso.add(corbata);

    // Botones sutiles del saco
    for (const by of [0.165, 0.105]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), mats.cuero);
      btn.position.set(0, by, 0.145);
      btn.scale.set(1.0, 1.0, 0.55);
      torso.add(btn);
    }

    crearCinturonDorado(torso, mats);
  } else if (aspecto.vestuario === 'vestido_lunares') {
    const geoFalda = crearGeometriaTorno([
      [0.152, 0.085],
      [0.175, 0.01],
      [0.225, -0.10],
      [0.285, -0.24],
      [0.315, -0.34],
      [0.295, -0.345],
    ], 28);
    const falda = new THREE.Mesh(geoFalda, mats.ropa);
    falda.scale.set(1.03, 1.0, 0.92);
    falda.castShadow = true;
    falda.receiveShadow = true;
    agregarContornoSilueta(falda);
    torso.add(falda);

    // Fajín en color acento en la cintura
    const fajin = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.166, 0.042, 26), mats.acento);
    fajin.position.set(0, 0.068, 0);
    fajin.scale.set(1.05, 1.0, 0.81);
    torso.add(fajin);
  } else if (aspecto.vestuario === 'bata') {
    const faldon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.178, 0.23, 0.42, 24, 1, false, 0.22, Math.PI * 1.86),
      mats.blanco
    );
    faldon.position.set(0, -0.06, 0);
    faldon.rotation.y = Math.PI * 0.07;
    faldon.scale.set(1.04, 1.0, 0.84);
    faldon.castShadow = true;
    agregarContornoSilueta(faldon);
    torso.add(faldon);

    for (const sx of [-1, 1]) {
      const solapaBata = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.014), mats.blanco);
      solapaBata.position.set(sx * 0.052, 0.31, 0.135);
      solapaBata.rotation.z = sx * 0.26;
      torso.add(solapaBata);
    }
  } else {
    // Camisa moderna con cuello/solapas limpias, tapeta y cinturón con hebilla dorada
    const baseCuello = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.017, 10, 22), mats.cuelloCamisa);
    baseCuello.position.set(0, 0.425, 0.002);
    baseCuello.rotation.x = Math.PI * 0.5;
    baseCuello.scale.set(1.06, 0.92, 1.0);
    torso.add(baseCuello);

    // Dos solapas limpias del cuello en V frontal
    for (const sx of [-1, 1]) {
      const picoCuello = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.042, 0.016), mats.cuelloCamisa);
      picoCuello.position.set(sx * 0.046, 0.402, 0.078);
      picoCuello.rotation.z = -sx * 0.42;
      picoCuello.rotation.y = -sx * 0.38;
      picoCuello.rotation.x = -0.18;
      torso.add(picoCuello);
    }

    // Tapeta delantera sutil con 2 botones nacarados
    const tapeta = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.24, 0.012), mats.ropaOscura);
    tapeta.position.set(0, 0.255, 0.146);
    torso.add(tapeta);

    for (const by of [0.33, 0.24]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), mats.blanco);
      btn.position.set(0, by, 0.154);
      btn.scale.set(1.0, 1.0, 0.5);
      torso.add(btn);
    }

    crearCinturonDorado(torso, mats);
  }

  // Cuello esbelto y orgánico
  const geoCuello = crearGeometriaTorno([
    [0.068, 0.0],
    [0.058, 0.032],
    [0.052, 0.088],
    [0.055, 0.125],
  ], 18);
  const cuello = new THREE.Mesh(geoCuello, mats.piel);
  cuello.position.set(0, 0.415, 0);
  cuello.castShadow = true;
  torso.add(cuello);

  // --- CABEZA PROPORCIONADA Y ESTILIZADA ---
  const cabeza = new THREE.Group();
  cabeza.name = 'cabeza';
  cabeza.position.set(0, 0.5, 0);
  torso.add(cabeza);

  // Cabeza esculpida con barbilla delicada y mejillas suaves (estilo Pixar-miniature)
  const geoCabeza = crearGeometriaTorno([
    [0.005, 0.004],
    [0.082, 0.024],
    [0.152, 0.072],
    [0.198, 0.142],
    [0.214, 0.215],
    [0.210, 0.290],
    [0.182, 0.355],
    [0.125, 0.402],
    [0.052, 0.422],
    [0.005, 0.426],
  ], 32);
  const mallaCabeza = new THREE.Mesh(geoCabeza, mats.piel);
  mallaCabeza.scale.set(0.99, 1.0, 0.96);
  mallaCabeza.castShadow = true;
  mallaCabeza.receiveShadow = true;
  agregarContornoSilueta(mallaCabeza);
  cabeza.add(mallaCabeza);

  // Pequeñas orejas redondeadas con detalle interno cálido
  for (const sx of [-1, 1]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), mats.piel);
    oreja.position.set(sx * 0.205, 0.205, -0.008);
    oreja.scale.set(0.52, 0.96, 0.72);
    oreja.castShadow = true;
    agregarContornoSilueta(oreja, 1.022, 0.48);
    cabeza.add(oreja);

    const interiorOreja = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mats.pielCalida);
    interiorOreja.position.set(sx * 0.212, 0.203, 0.002);
    interiorOreja.scale.set(0.38, 0.78, 0.55);
    cabeza.add(interiorOreja);
  }

  // Nariz pequeña y delicada con leve calidez
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 12), mats.pielCalida);
  nariz.position.set(0, 0.186, 0.204);
  nariz.scale.set(0.92, 0.76, 1.05);
  cabeza.add(nariz);

  // Rostro 2D HD (512x512) en parche esférico ceñido a la curvatura facial
  const canvasRostro = document.createElement('canvas');
  canvasRostro.width = 512;
  canvasRostro.height = 512;
  const ctxRostro = canvasRostro.getContext('2d');
  const texturaRostro = new THREE.CanvasTexture(canvasRostro);
  texturaRostro.colorSpace = THREE.SRGBColorSpace;
  texturaRostro.minFilter = THREE.LinearFilter;
  texturaRostro.magFilter = THREE.LinearFilter;
  texturaRostro.generateMipmaps = false;

  const geoRostro = new THREE.SphereGeometry(
    0.214,
    28,
    20,
    Math.PI * 0.19,
    Math.PI * 0.62,
    Math.PI * 0.24,
    Math.PI * 0.54
  );
  const matRostro = new THREE.MeshBasicMaterial({
    map: texturaRostro,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const mallaRostro = new THREE.Mesh(geoRostro, matRostro);
  mallaRostro.position.set(0, 0.212, 0.002);
  mallaRostro.scale.set(0.99, 1.0, 0.965);
  cabeza.add(mallaRostro);

  // Pelo y gorro 3D bien ajustados
  const peloYGorro = crearPeloYGorro3D(aspecto, mats);
  peloYGorro.position.set(0, 0.215, 0);
  cabeza.add(peloYGorro);

  // --- BRAZOS ESTILIZADOS CON ARTICULACIONES SUAVES ---
  const geoBrazoSup = crearGeometriaTorno([
    [0.01, -0.228],
    [0.044, -0.215],
    [0.047, -0.155],
    [0.052, -0.075],
    [0.058, -0.012],
    [0.052, 0.022],
    [0.01, 0.032],
  ], 18);

  const geoAntebrazo = crearGeometriaTorno([
    [0.01, -0.215],
    [0.035, -0.205],
    [0.038, -0.15],
    [0.044, -0.075],
    [0.046, -0.012],
    [0.042, 0.018],
    [0.01, 0.026],
  ], 18);

  const crearBrazo = (lado) => {
    const s = lado === 'Izq' ? -1 : 1;
    const hombro = new THREE.Group();
    hombro.name = `hombro${lado}`;
    hombro.position.set(s * 0.178, 0.348, 0);
    torso.add(hombro);

    // Hombro redondeado integrado orgánicamente al torso (sin bolitas sobresalientes)
    const bolaHombro = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), mats.ropa);
    bolaHombro.scale.set(0.94, 0.92, 0.88);
    bolaHombro.castShadow = true;
    agregarContornoSilueta(bolaHombro, 1.018, 0.4);
    hombro.add(bolaHombro);

    const brazo = new THREE.Group();
    brazo.name = `brazo${lado}`;
    hombro.add(brazo);

    const mallaBrazo = new THREE.Mesh(geoBrazoSup, mats.ropa);
    mallaBrazo.castShadow = true;
    mallaBrazo.receiveShadow = true;
    agregarContornoSilueta(mallaBrazo);
    brazo.add(mallaBrazo);

    const antebrazo = new THREE.Group();
    antebrazo.name = `antebrazo${lado}`;
    antebrazo.position.set(0, -0.22, 0);
    brazo.add(antebrazo);

    const usaMangaLarga = aspecto.vestuario === 'traje' || aspecto.vestuario === 'bata';
    const matAntebrazo = usaMangaLarga ? mats.ropa : mats.piel;

    // Articulación suave del codo (evita huecos al doblar)
    const codo = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), matAntebrazo);
    antebrazo.add(codo);

    const mallaAnte = new THREE.Mesh(geoAntebrazo, matAntebrazo);
    mallaAnte.castShadow = true;
    mallaAnte.receiveShadow = true;
    agregarContornoSilueta(mallaAnte);
    antebrazo.add(mallaAnte);

    // Puño limpio en manga larga o borde suave de manga corta
    if (usaMangaLarga) {
      const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.039, 0.026, 16), mats.blanco);
      puno.position.set(0, -0.195, 0);
      antebrazo.add(puno);
    } else {
      const bordeManga = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.008, 8, 16), mats.ropaOscura);
      bordeManga.position.set(0, 0.012, 0);
      bordeManga.rotation.x = Math.PI * 0.5;
      antebrazo.add(bordeManga);
    }

    // Mano bien moldeada (palma + bloque de dedos curvado + pulgar)
    const grupoMano = new THREE.Group();
    grupoMano.position.set(0, -0.23, 0.008);
    antebrazo.add(grupoMano);

    const palma = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), mats.piel);
    palma.scale.set(0.95, 1.02, 0.72);
    palma.castShadow = true;
    agregarContornoSilueta(palma, 1.022, 0.5);
    grupoMano.add(palma);

    const dedos = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.032, 8, 12), mats.piel);
    dedos.position.set(0, -0.038, 0.006);
    dedos.rotation.x = 0.22;
    dedos.scale.set(1.12, 1.0, 0.62);
    grupoMano.add(dedos);

    const pulgar = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.028, 6, 10), mats.piel);
    pulgar.position.set(-s * 0.036, -0.006, 0.026);
    pulgar.rotation.set(0.35, 0, s * 0.58);
    grupoMano.add(pulgar);

    let anclaProp = null;
    if (lado === 'Der') {
      anclaProp = new THREE.Group();
      anclaProp.name = 'anclaPropDer';
      anclaProp.position.set(0, -0.245, 0.032);
      anclaProp.rotation.x = Math.PI * 0.45;
      antebrazo.add(anclaProp);
    }

    return { hombro, brazo, antebrazo, anclaProp };
  };

  const bIzq = crearBrazo('Izq');
  const bDer = crearBrazo('Der');

  // --- PIERNAS Y CALZADO ESTILIZADOS ---
  const geoMuslo = crearGeometriaTorno([
    [0.01, -0.312],
    [0.052, -0.295],
    [0.058, -0.21],
    [0.066, -0.10],
    [0.072, -0.018],
    [0.064, 0.028],
    [0.01, 0.04],
  ], 18);

  const geoPantorrilla = crearGeometriaTorno([
    [0.01, -0.308],
    [0.042, -0.295],
    [0.047, -0.22],
    [0.055, -0.11],
    [0.054, -0.015],
    [0.048, 0.018],
    [0.01, 0.026],
  ], 18);

  const crearPierna = (lado) => {
    const s = lado === 'Izq' ? -1 : 1;
    const muslo = new THREE.Group();
    muslo.name = `muslo${lado}`;
    muslo.position.set(s * 0.094, -0.04, 0);
    cadera.add(muslo);

    const matPierna = aspecto.vestuario === 'vestido_lunares' ? mats.piel : mats.pantalon;

    // Articulación suave de cadera
    const bolaCadera = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), matPierna);
    muslo.add(bolaCadera);

    const mallaMuslo = new THREE.Mesh(geoMuslo, matPierna);
    mallaMuslo.castShadow = true;
    mallaMuslo.receiveShadow = true;
    agregarContornoSilueta(mallaMuslo);
    muslo.add(mallaMuslo);

    const pierna = new THREE.Group();
    pierna.name = `pierna${lado}`;
    pierna.position.set(0, -0.305, 0);
    muslo.add(pierna);

    // Articulación suave de rodilla
    const rodilla = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), matPierna);
    pierna.add(rodilla);

    const mallaPierna = new THREE.Mesh(geoPantorrilla, matPierna);
    mallaPierna.castShadow = true;
    mallaPierna.receiveShadow = true;
    agregarContornoSilueta(mallaPierna);
    pierna.add(mallaPierna);

    // Dobladillo limpio del pantalón
    if (aspecto.vestuario !== 'vestido_lunares') {
      const dobladillo = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 8, 18), mats.pantalon);
      dobladillo.position.set(0, -0.295, 0);
      dobladillo.rotation.x = Math.PI * 0.5;
      pierna.add(dobladillo);
    }

    // Zapato moderno y limpio (empeine moldeado + puntera suave + suela redondeada)
    const grupoZapato = new THREE.Group();
    grupoZapato.position.set(0, -0.335, 0.036);
    pierna.add(grupoZapato);

    const empeine = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.095, 10, 16), mats.zapatos);
    empeine.rotation.x = Math.PI * 0.5;
    empeine.scale.set(1.02, 1.0, 0.72);
    empeine.castShadow = true;
    empeine.receiveShadow = true;
    agregarContornoSilueta(empeine);
    grupoZapato.add(empeine);

    // Cuello/lengüeta del zapato abrazando el tobillo
    const cuelloZapato = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.042, 16), mats.zapatos);
    cuelloZapato.position.set(0, 0.025, -0.036);
    grupoZapato.add(cuelloZapato);

    // Suela limpia redondeada en tono crema/blanco
    const suela = new THREE.Mesh(new THREE.CapsuleGeometry(0.059, 0.102, 8, 14), mats.suela);
    suela.position.set(0, -0.034, 0.002);
    suela.rotation.x = Math.PI * 0.5;
    suela.scale.set(1.04, 1.0, 0.24);
    suela.receiveShadow = true;
    grupoZapato.add(suela);

    return { muslo, pierna };
  };

  const pIzq = crearPierna('Izq');
  const pDer = crearPierna('Der');

  dibujarRostro2D(ctxRostro, 512, 512, estadoRostro);
  texturaRostro.needsUpdate = true;

  const partes = {
    raiz,
    cadera,
    torso,
    cabeza,
    hombroIzq: bIzq.hombro,
    brazoIzq: bIzq.brazo,
    antebrazoIzq: bIzq.antebrazo,
    hombroDer: bDer.hombro,
    brazoDer: bDer.brazo,
    antebrazoDer: bDer.antebrazo,
    musloIzq: pIzq.muslo,
    piernaIzq: pIzq.pierna,
    musloDer: pDer.muslo,
    piernaDer: pDer.pierna,
    anclaPropDer: bDer.anclaProp,
    mallaRostro,
  };

  return {
    grupo,
    partes,
    repintarRostro(nuevoEstado) {
      dibujarRostro2D(ctxRostro, 512, 512, nuevoEstado);
      texturaRostro.needsUpdate = true;
    },
  };
}

// ============================================================================
// CONSTRUCTOR DE PERSONAJE HÍBRIDO 2D/3D (BILLBOARD HD 512x680)
// ============================================================================

function dibujarPersonajeBillboardHD(ctx, w, h, aspecto, estado) {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const t = Number(estado.t) || 0;
  const anim = estado.animacion || 'respirar';
  const cfgAnim = ANIMACIONES_PERSONAJE[anim] || ANIMACIONES_PERSONAJE.respirar;
  const fase = (t * Math.PI * 2) / (cfgAnim.cicloSeg || 1.2);
  const s = Math.sin(fase);
  const c = Math.cos(fase);

  const esSentado = anim === 'sentado' || anim === 'dormido_silla';
  const esSigilo = anim === 'sigilo';
  const salto = anim === 'celebrar' ? Math.max(0, s) * 34 : anim === 'asustarse' ? Math.max(0, Math.sin(Math.min(1, (estado.progreso ?? 0.3) * 2.2) * Math.PI)) * 26 : 0;
  const paso = anim === 'caminar' ? s * 22 : anim === 'correr' ? s * 32 : esSigilo ? s * 14 : 0;
  const agacheY = esSentado ? 82 : esSigilo ? 26 : -salto;
  const inclinacionTorso = anim === 'correr' ? 0.1 : esSigilo ? 0.14 : anim === 'dormido_silla' ? 0.12 : anim === 'celebrar' ? Math.sin(fase * 0.5) * 0.07 : Math.sin(fase * 0.5) * 0.02;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Sombra de suelo exactamente en la base (y = h - 10)
  const factorSombra = lim(1 - salto / 90, 0.62, 1);
  ctx.fillStyle = 'rgba(20, 14, 28, 0.18)';
  ctx.beginPath();
  ctx.ellipse(cx, h - 10, 96 * factorSombra, 14 * factorSombra, 0, 0, Math.PI * 2);
  ctx.fill();

  // Piernas apoyadas exactamente en y = h - 4 (contacto real en y=0 en 3D)
  const dibujarPierna2D = (ox, despl) => {
    const pieY = h - 22 - Math.max(0, -despl) * 0.55 - salto;
    const largoP = esSentado ? 105 : 162;
    const cadY = pieY - largoP;
    ctx.fillStyle = aspecto.vestuario === 'vestido_lunares' ? aspecto.piel : aspecto.pantalon;
    ctx.strokeStyle = COLOR_TINTA_HEX;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(cx + ox - 23, cadY, 46, largoP, 20);
    ctx.fill();
    ctx.stroke();

    // Zapato con suela apoyada en la línea base
    ctx.fillStyle = aspecto.colorZapatos;
    ctx.beginPath();
    ctx.ellipse(cx + ox + 5, pieY + 2, 36, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  dibujarPierna2D(-38, paso);
  dibujarPierna2D(38, -paso);

  // Grupo superior (torso + brazos + cabeza) con inclinación y agache
  ctx.save();
  ctx.translate(cx, h - 210 + agacheY);
  ctx.rotate(inclinacionTorso);

  const dibujarBrazo2D = (signo, angulo) => {
    ctx.save();
    ctx.translate(signo * 84, -158);
    ctx.rotate(angulo);
    ctx.fillStyle = aspecto.ropa;
    ctx.strokeStyle = COLOR_TINTA_HEX;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(-21, 0, 42, 138, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = aspecto.piel;
    ctx.beginPath();
    ctx.arc(0, 148, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  let angIzq = 0.22 + Math.sin(fase) * 0.04;
  let angDer = -0.22 - Math.sin(fase) * 0.04;
  if (anim === 'caminar' || anim === 'correr') {
    angIzq = 0.18 + paso * 0.018;
    angDer = -0.18 - paso * 0.018;
  } else if (anim === 'celebrar') {
    angIzq = 2.45 + s * 0.22;
    angDer = -2.45 - s * 0.22;
  } else if (anim === 'saludando') {
    angIzq = 0.18;
    angDer = -2.35 + Math.sin(t * 9) * 0.32;
  } else if (anim === 'senalar') {
    angIzq = 0.22;
    angDer = -1.45 + s * 0.08;
  } else if (anim === 'martillar') {
    angIzq = 0.35;
    angDer = -1.7 + s * 0.95;
  } else if (anim === 'encoger_hombros') {
    const k = 0.5 + 0.5 * s;
    angIzq = 0.72 + k * 0.24;
    angDer = -0.72 - k * 0.24;
  } else if (anim === 'hablar') {
    angIzq = 0.45 + s * 0.28;
    angDer = -0.58 - c * 0.32;
  } else if (anim === 'asustarse') {
    angIzq = 1.65;
    angDer = -1.65;
  }
  dibujarBrazo2D(-1, angIzq);
  dibujarBrazo2D(1, angDer);

  // Torso estilizado
  ctx.fillStyle = aspecto.ropa;
  ctx.strokeStyle = COLOR_TINTA_HEX;
  ctx.lineWidth = 10;
  ctx.beginPath();
  if (aspecto.vestuario === 'vestido_lunares') {
    ctx.moveTo(-70, -176);
    ctx.lineTo(70, -176);
    ctx.lineTo(114, 24);
    ctx.lineTo(-114, 24);
    ctx.closePath();
  } else {
    ctx.roundRect(-84, -178, 168, 196, 46);
  }
  ctx.fill();
  ctx.stroke();

  if (aspecto.vestuario === 'traje') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-26, -178);
    ctx.lineTo(0, -110);
    ctx.lineTo(26, -178);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = aspecto.colorAcento;
    ctx.beginPath();
    ctx.moveTo(-10, -162);
    ctx.lineTo(10, -162);
    ctx.lineTo(14, -95);
    ctx.lineTo(0, -76);
    ctx.lineTo(-14, -95);
    ctx.closePath();
    ctx.fill();
  }

  // Cabeza proporcionada
  const headY = -286;
  ctx.fillStyle = aspecto.piel;
  ctx.beginPath();
  ctx.ellipse(0, headY, 106, 114, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pelo o gorro 2D elevado con margen sobre las cejas
  if (aspecto.gorro !== 'ninguno') {
    ctx.fillStyle = aspecto.colorGorro;
    ctx.beginPath();
    ctx.arc(0, headY - 34, 110, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (aspecto.gorro === 'gorra') {
      ctx.beginPath();
      ctx.roundRect(-114, headY - 46, 228, 22, 10);
      ctx.fill();
      ctx.stroke();
    }
  } else if (aspecto.pelo !== 'ninguno') {
    ctx.fillStyle = aspecto.colorPelo;
    ctx.beginPath();
    ctx.arc(0, headY - 26, 108, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Rostro 2D reutilizando exactamente el mismo motor expresivo 3D (sin borrar la piel debajo)
  ctx.save();
  ctx.translate(-106, headY - 92);
  ctx.scale(212 / 512, 212 / 512);
  dibujarRostro2D(ctx, 512, 512, { ...estado, limpiarLienzo: false });
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

function construirPersonajeHibrido(aspecto, estadoInicial) {
  const grupo = new THREE.Group();
  grupo.name = 'personaje_hibrido_2d3d';

  const raiz = new THREE.Group();
  raiz.name = 'raiz';
  const escalaAltura = lim((Number(aspecto.altura) || 1.75) / 1.75, 0.55, 1.8);
  raiz.scale.setScalar(escalaAltura);
  grupo.add(raiz);

  // Pivote visual separado para squash & stretch SIN sobrescribir `raiz.scale` (escalaAltura)
  const cuerpoVisual = new THREE.Group();
  cuerpoVisual.name = 'cuerpo_visual_hibrido';
  raiz.add(cuerpoVisual);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.minFilter = THREE.LinearFilter;
  textura.magFilter = THREE.LinearFilter;
  textura.generateMipmaps = false;

  dibujarPersonajeBillboardHD(ctx, 512, 680, aspecto, estadoInicial);
  textura.needsUpdate = true;

  const mat = new THREE.MeshBasicMaterial({
    map: textura,
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
  });
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.75), mat);
  plano.position.set(0, 0.875, 0);
  cuerpoVisual.add(plano);

  return {
    grupo,
    partes: { raiz, cuerpoVisual, plano, cadera: cuerpoVisual, torso: plano, cabeza: plano },
    repintarBillboard(nuevoEstado) {
      dibujarPersonajeBillboardHD(ctx, 512, 680, aspecto, nuevoEstado);
      textura.needsUpdate = true;
    },
  };
}

// ============================================================================
// MOTOR DE ANIMACIÓN PROCEDIMENTAL 3D (100% DETERMINISTA + MEZCLA DE POSES)
// ============================================================================

const CADERA_BASE_Y = 0.728;

function crearPoseNeutra3D() {
  return {
    caderaPos: [0, CADERA_BASE_Y, 0],
    caderaRot: [0, 0, 0],
    torsoPos: [0, 0.09, 0],
    torsoRot: [0, 0, 0],
    cabezaPos: [0, 0.5, 0],
    cabezaRot: [0, 0, 0],
    hombroIzqPos: [-0.215, 0.355, 0],
    hombroDerPos: [0.215, 0.355, 0],
    brazoIzqRot: [0, 0, 0.12],
    brazoDerRot: [0, 0, -0.12],
    antebrazoIzqRot: [-0.18, 0, 0],
    antebrazoDerRot: [-0.18, 0, 0],
    musloIzqRot: [0, 0, 0],
    musloDerRot: [0, 0, 0],
    piernaIzqRot: [0, 0, 0],
    piernaDerRot: [0, 0, 0],
    squashCadera: 0,
    squashTorso: 0,
  };
}

function evaluarPose3D(animacion, t, progreso) {
  const pose = crearPoseNeutra3D();
  const cfgAnim = ANIMACIONES_PERSONAJE[animacion] || ANIMACIONES_PERSONAJE.respirar;
  const ciclo = cfgAnim.cicloSeg || 1.0;
  const w = (Math.PI * 2) / ciclo;
  const fase = t * w;
  const s = Math.sin(fase);
  const c = Math.cos(fase);

  switch (animacion) {
    case 'caminar': {
      // Biomecánica correcta: punto BAJO en contacto (|s|=1), punto ALTO en paso medio (|c|=1)
      const pasoAlto = Math.abs(c);
      const acortamiento = (1 - Math.cos(Math.abs(s) * 0.58)) * 0.28;
      pose.caderaPos[1] = CADERA_BASE_Y - acortamiento + pasoAlto * 0.036;
      pose.caderaRot[2] = s * 0.05;
      pose.caderaRot[1] = s * 0.08;
      pose.torsoRot[0] = 0.08;
      pose.torsoRot[1] = -s * 0.1;

      pose.musloIzqRot[0] = s * 0.58;
      pose.musloDerRot[0] = -s * 0.58;
      pose.piernaIzqRot[0] = Math.max(0, -c) * 0.68;
      pose.piernaDerRot[0] = Math.max(0, c) * 0.68;

      pose.brazoIzqRot[0] = -s * 0.48;
      pose.brazoDerRot[0] = s * 0.48;
      pose.antebrazoIzqRot[0] = -0.32 - Math.max(0, -s) * 0.34;
      pose.antebrazoDerRot[0] = -0.32 - Math.max(0, s) * 0.34;

      pose.cabezaRot[0] = -0.05 + Math.cos(fase * 2) * 0.025;
      pose.squashCadera = (pasoAlto - 0.5) * 0.075;
      break;
    }

    case 'correr': {
      const pasoAlto = Math.abs(c);
      pose.caderaPos[1] = CADERA_BASE_Y - 0.045 + pasoAlto * 0.095;
      pose.caderaRot[1] = s * 0.14;
      pose.torsoRot[0] = 0.26;
      pose.torsoRot[1] = -s * 0.18;

      pose.musloIzqRot[0] = s * 0.98;
      pose.musloDerRot[0] = -s * 0.98;
      pose.piernaIzqRot[0] = Math.max(0, -c) * 1.18 + 0.12;
      pose.piernaDerRot[0] = Math.max(0, c) * 1.18 + 0.12;

      pose.brazoIzqRot[0] = -s * 0.9;
      pose.brazoDerRot[0] = s * 0.9;
      pose.antebrazoIzqRot[0] = -1.05 - Math.max(0, -s) * 0.42;
      pose.antebrazoDerRot[0] = -1.05 - Math.max(0, s) * 0.42;

      pose.cabezaRot[0] = -0.2;
      pose.squashCadera = (pasoAlto - 0.45) * 0.13;
      pose.squashTorso = Math.cos(fase * 2) * 0.045;
      break;
    }

    case 'sigilo': {
      const pasoAlto = Math.abs(c);
      pose.caderaPos[1] = 0.59 + pasoAlto * 0.032;
      pose.torsoRot[0] = 0.32;
      pose.musloIzqRot[0] = -0.46 + s * 0.42;
      pose.musloDerRot[0] = -0.46 - s * 0.42;
      pose.piernaIzqRot[0] = 0.78 + Math.max(0, -c) * 0.42;
      pose.piernaDerRot[0] = 0.78 + Math.max(0, c) * 0.42;

      pose.brazoIzqRot = [-0.35, 0, 0.46];
      pose.brazoDerRot = [-0.35, 0, -0.46];
      pose.antebrazoIzqRot[0] = -0.85;
      pose.antebrazoDerRot[0] = -0.85;

      pose.cabezaRot[0] = -0.24;
      pose.cabezaRot[1] = Math.sin(t * 1.7) * 0.42;
      pose.squashCadera = -0.055;
      break;
    }

    case 'martillar': {
      const p = ((t % ciclo) + ciclo) % ciclo / ciclo;
      let angBrazo;
      let angTorso;
      if (p < 0.52) {
        const k = suavizar(p / 0.52);
        angBrazo = -0.6 - k * 1.85;
        angTorso = -0.18 * k;
        pose.squashTorso = 0.08 * k;
      } else if (p < 0.72) {
        const k = suavizar((p - 0.52) / 0.2);
        angBrazo = -2.45 + k * 2.15;
        angTorso = -0.18 + k * 0.46;
        pose.squashCadera = -0.12 * k;
      } else {
        const k = suavizar((p - 0.72) / 0.28);
        angBrazo = -0.3 - k * 0.3;
        angTorso = 0.28 * (1 - k);
        pose.squashCadera = -0.12 * (1 - k);
      }
      pose.torsoRot[0] = angTorso;
      pose.brazoDerRot = [angBrazo, 0, -0.16];
      pose.antebrazoDerRot[0] = -0.55;
      pose.brazoIzqRot = [-0.25, 0, 0.26];
      pose.antebrazoIzqRot[0] = -0.65;
      pose.cabezaRot[0] = angTorso * 0.45;
      break;
    }

    case 'celebrar': {
      const salto = Math.max(0, s);
      pose.caderaPos[1] = CADERA_BASE_Y - 0.015 + salto * 0.22;
      pose.torsoRot[2] = Math.sin(fase * 0.5) * 0.1;
      // En orden Euler XYZ con X = -2.55 (brazos alzados), Z negativo abre el brazo izq hacia afuera y Z positivo abre el der
      pose.brazoIzqRot = [-2.55 + s * 0.18, 0, -0.45];
      pose.brazoDerRot = [-2.55 - s * 0.18, 0, 0.45];
      pose.antebrazoIzqRot[0] = -0.22;
      pose.antebrazoDerRot[0] = -0.22;
      pose.musloIzqRot[0] = -salto * 0.28;
      pose.musloDerRot[0] = -salto * 0.28;
      pose.piernaIzqRot[0] = salto * 0.48;
      pose.piernaDerRot[0] = salto * 0.48;
      pose.cabezaRot[2] = Math.sin(fase * 0.5) * 0.14;
      pose.squashCadera = salto > 0.1 ? salto * 0.14 : -0.1;
      break;
    }

    case 'saludando': {
      pose.torsoRot[2] = -0.06 + Math.sin(fase * 0.5) * 0.04;
      pose.brazoDerRot = [-2.25, 0, 0.48];
      pose.antebrazoDerRot = [-0.4, 0, Math.sin(t * 9.5) * 0.42];
      pose.brazoIzqRot = [0.08, 0, 0.18];
      pose.cabezaRot[2] = 0.12;
      pose.squashTorso = Math.sin(t * 2.5) * 0.03;
      break;
    }

    case 'encoger_hombros': {
      const k = 0.5 + 0.5 * s;
      pose.hombroIzqPos[1] = 0.355 + k * 0.075;
      pose.hombroDerPos[1] = 0.355 + k * 0.075;
      pose.brazoIzqRot = [-0.35, 0, 0.45 + k * 0.18];
      pose.brazoDerRot = [-0.35, 0, -0.45 - k * 0.18];
      pose.antebrazoIzqRot = [-1.15, 0.35, 0.35];
      pose.antebrazoDerRot = [-1.15, -0.35, -0.35];
      pose.cabezaRot[2] = 0.18 * (0.4 + 0.6 * k);
      pose.squashTorso = -0.05 * k;
      break;
    }

    case 'senalar': {
      const pulso = s * 0.08;
      pose.torsoRot[1] = -0.22;
      pose.brazoDerRot = [-1.42 + pulso, -0.15, -0.08];
      pose.antebrazoDerRot[0] = -0.1;
      pose.brazoIzqRot = [0.15, 0, 0.25];
      pose.antebrazoIzqRot[0] = -0.55;
      pose.cabezaRot[1] = 0.2;
      pose.cabezaRot[0] = pulso * 0.6;
      pose.squashTorso = 0.03;
      break;
    }

    case 'sentado': {
      pose.caderaPos = [0, 0.425, -0.06];
      pose.musloIzqRot[0] = -1.48;
      pose.musloDerRot[0] = -1.48;
      pose.piernaIzqRot[0] = 1.48;
      pose.piernaDerRot[0] = 1.48;
      pose.brazoIzqRot = [-0.42, 0, 0.16];
      pose.brazoDerRot = [-0.42, 0, -0.16];
      pose.antebrazoIzqRot[0] = -0.78;
      pose.antebrazoDerRot[0] = -0.78;
      pose.squashTorso = s * 0.032;
      pose.cabezaRot[0] = s * 0.03;
      break;
    }

    case 'dormido_silla': {
      pose.caderaPos = [0, 0.425, -0.06];
      pose.musloIzqRot[0] = -1.48;
      pose.musloDerRot[0] = -1.48;
      pose.piernaIzqRot[0] = 1.48;
      pose.piernaDerRot[0] = 1.48;
      pose.torsoRot[0] = 0.18 + s * 0.04;
      pose.cabezaRot[0] = 0.42 + Math.sin(fase - 0.5) * 0.1;
      pose.cabezaRot[2] = 0.16;
      pose.brazoIzqRot = [-0.2, 0, 0.14];
      pose.brazoDerRot = [-0.2, 0, -0.14];
      pose.antebrazoIzqRot[0] = -0.5;
      pose.antebrazoDerRot[0] = -0.5;
      pose.squashTorso = s * 0.055;
      break;
    }

    case 'hablar': {
      const g1 = s;
      const g2 = Math.sin(fase * 1.5 + 1.1);
      pose.torsoRot[1] = g1 * 0.12;
      pose.torsoRot[2] = g2 * 0.04;
      pose.brazoIzqRot = [-0.52 + g1 * 0.32, -0.16, 0.34 + Math.abs(g1) * 0.12];
      pose.brazoDerRot = [-0.62 - g2 * 0.38, 0.16, -0.34 - Math.abs(g2) * 0.12];
      pose.antebrazoIzqRot[0] = -0.88 + g1 * 0.25;
      pose.antebrazoDerRot[0] = -0.88 - g2 * 0.25;
      pose.cabezaRot[0] = Math.sin(fase * 2) * 0.075;
      pose.cabezaRot[1] = -g1 * 0.12;
      pose.squashTorso = Math.sin(fase * 2) * 0.032;
      break;
    }

    case 'asustarse': {
      const p = lim(progreso !== undefined ? progreso : ((t % ciclo) + ciclo) % ciclo / ciclo, 0, 1);
      const salto = Math.sin(Math.min(1, p * 2.2) * Math.PI);
      const temblor = Math.sin(t * 42) * 0.035;
      pose.caderaPos[1] = CADERA_BASE_Y - 0.02 + salto * 0.16;
      pose.caderaPos[0] = temblor;
      pose.torsoRot[0] = -0.18 * salto;
      pose.brazoIzqRot = [-0.95, 0.35, 0.45];
      pose.brazoDerRot = [-0.95, -0.35, -0.45];
      pose.antebrazoIzqRot[0] = -1.45;
      pose.antebrazoDerRot[0] = -1.45;
      pose.cabezaRot[2] = temblor * 2.2;
      pose.squashCadera = salto * 0.15 - 0.04;
      break;
    }

    case 'respirar':
    default: {
      const resp = s;
      pose.caderaPos[1] = CADERA_BASE_Y + resp * 0.008;
      pose.torsoRot[2] = Math.sin(fase * 0.5) * 0.022;
      pose.brazoIzqRot[2] = 0.13 + resp * 0.03;
      pose.brazoDerRot[2] = -0.13 - resp * 0.03;
      pose.cabezaRot[0] = resp * 0.024;
      pose.squashTorso = resp * 0.035;
      break;
    }
  }

  return pose;
}

function mezclarPoses3D(a, b, factor) {
  const k = suavizar(lim(Number(factor) || 0, 0, 1));
  const lerp3 = (vA, vB) => [
    vA[0] + (vB[0] - vA[0]) * k,
    vA[1] + (vB[1] - vA[1]) * k,
    vA[2] + (vB[2] - vA[2]) * k,
  ];
  return {
    caderaPos: lerp3(a.caderaPos, b.caderaPos),
    caderaRot: lerp3(a.caderaRot, b.caderaRot),
    torsoPos: lerp3(a.torsoPos, b.torsoPos),
    torsoRot: lerp3(a.torsoRot, b.torsoRot),
    cabezaPos: lerp3(a.cabezaPos, b.cabezaPos),
    cabezaRot: lerp3(a.cabezaRot, b.cabezaRot),
    hombroIzqPos: lerp3(a.hombroIzqPos, b.hombroIzqPos),
    hombroDerPos: lerp3(a.hombroDerPos, b.hombroDerPos),
    brazoIzqRot: lerp3(a.brazoIzqRot, b.brazoIzqRot),
    brazoDerRot: lerp3(a.brazoDerRot, b.brazoDerRot),
    antebrazoIzqRot: lerp3(a.antebrazoIzqRot, b.antebrazoIzqRot),
    antebrazoDerRot: lerp3(a.antebrazoDerRot, b.antebrazoDerRot),
    musloIzqRot: lerp3(a.musloIzqRot, b.musloIzqRot),
    musloDerRot: lerp3(a.musloDerRot, b.musloDerRot),
    piernaIzqRot: lerp3(a.piernaIzqRot, b.piernaIzqRot),
    piernaDerRot: lerp3(a.piernaDerRot, b.piernaDerRot),
    squashCadera: a.squashCadera + (b.squashCadera - a.squashCadera) * k,
    squashTorso: a.squashTorso + (b.squashTorso - a.squashTorso) * k,
  };
}

function resetearPose3D(partes) {
  partes.cadera.position.set(0, CADERA_BASE_Y, 0);
  partes.cadera.rotation.set(0, 0, 0);
  partes.cadera.scale.set(1, 1, 1);

  partes.torso.position.set(0, 0.09, 0);
  partes.torso.rotation.set(0, 0, 0);
  partes.torso.scale.set(1, 1, 1);

  partes.cabeza.position.set(0, 0.5, 0);
  partes.cabeza.rotation.set(0, 0, 0);
  partes.cabeza.scale.set(1, 1, 1);

  partes.hombroIzq.position.set(-0.215, 0.355, 0);
  partes.hombroDer.position.set(0.215, 0.355, 0);
  partes.hombroIzq.rotation.set(0, 0, 0);
  partes.hombroDer.rotation.set(0, 0, 0);

  partes.brazoIzq.rotation.set(0, 0, 0.12);
  partes.brazoDer.rotation.set(0, 0, -0.12);
  partes.antebrazoIzq.rotation.set(-0.18, 0, 0);
  partes.antebrazoDer.rotation.set(-0.18, 0, 0);

  partes.musloIzq.rotation.set(0, 0, 0);
  partes.musloDer.rotation.set(0, 0, 0);
  partes.piernaIzq.rotation.set(0, 0, 0);
  partes.piernaDer.rotation.set(0, 0, 0);
}

function aplicarAnimacion3D(partes, animacion, t, progreso, mirada, animacionAnterior = null, mezclaAnimacion = 1) {
  resetearPose3D(partes);

  const poseDest = evaluarPose3D(animacion, t, progreso);
  const kMezcla = lim(Number(mezclaAnimacion ?? 1), 0, 1);
  const pose =
    animacionAnterior && animacionAnterior !== animacion && kMezcla < 0.999
      ? mezclarPoses3D(evaluarPose3D(animacionAnterior, t, progreso), poseDest, kMezcla)
      : poseDest;

  partes.cadera.position.set(...pose.caderaPos);
  partes.cadera.rotation.set(...pose.caderaRot);
  partes.torso.position.set(...pose.torsoPos);
  partes.torso.rotation.set(...pose.torsoRot);
  partes.cabeza.position.set(...pose.cabezaPos);
  partes.cabeza.rotation.set(...pose.cabezaRot);
  partes.hombroIzq.position.set(...pose.hombroIzqPos);
  partes.hombroDer.position.set(...pose.hombroDerPos);
  partes.brazoIzq.rotation.set(...pose.brazoIzqRot);
  partes.brazoDer.rotation.set(...pose.brazoDerRot);
  partes.antebrazoIzq.rotation.set(...pose.antebrazoIzqRot);
  partes.antebrazoDer.rotation.set(...pose.antebrazoDerRot);
  partes.musloIzq.rotation.set(...pose.musloIzqRot);
  partes.musloDer.rotation.set(...pose.musloDerRot);
  partes.piernaIzq.rotation.set(...pose.piernaIzqRot);
  partes.piernaDer.rotation.set(...pose.piernaDerRot);

  // Aplicar mirada sutil a la cabeza
  if (mirada && typeof mirada === 'object') {
    const mx = lim(Number(mirada.x) || 0, -1, 1);
    const my = lim(Number(mirada.y) || 0, -1, 1);
    partes.cabeza.rotation.y += mx * 0.24;
    partes.cabeza.rotation.x += my * 0.16;
  }

  // Aplicar squash & stretch conservando volumen
  if (Math.abs(pose.squashCadera) > 0.0005) aplicarSquashNodo(partes.cadera, pose.squashCadera);
  if (Math.abs(pose.squashTorso) > 0.0005) aplicarSquashNodo(partes.torso, pose.squashTorso);
}

// ============================================================================
// FÁBRICA PRINCIPAL EXPORTADA
// ============================================================================

/**
 * Crea un personaje estilizado de estudio (3D articulado completo o híbrido 2D/3D).
 *
 * @param {object} [opciones]
 * @returns {{ grupo: THREE.Group, partes: object, actualizar: Function, cambiarExpresion: Function, cambiarProp: Function, destruir: Function }}
 */
export function crearPersonajeEstudio3D(opciones = {}) {
  const combinado = {
    ...ASPECTO_DEFECTO,
    ...(opciones || {}),
  };

  // Normaliza todos los colores (acepta tanto '#rrggbb' como 0xrrggbb)
  const aspecto = {
    ...combinado,
    piel: normalizarColorHex(combinado.piel, ASPECTO_DEFECTO.piel),
    ropa: normalizarColorHex(combinado.ropa, ASPECTO_DEFECTO.ropa),
    pantalon: normalizarColorHex(combinado.pantalon, ASPECTO_DEFECTO.pantalon),
    colorPelo: normalizarColorHex(combinado.colorPelo, ASPECTO_DEFECTO.colorPelo),
    colorGorro: normalizarColorHex(combinado.colorGorro, ASPECTO_DEFECTO.colorGorro),
    colorZapatos: normalizarColorHex(combinado.colorZapatos, ASPECTO_DEFECTO.colorZapatos),
    colorAcento: normalizarColorHex(combinado.colorAcento, ASPECTO_DEFECTO.colorAcento),
    colorIris: normalizarColorHex(combinado.colorIris, ASPECTO_DEFECTO.colorIris),
  };

  const rng = crearRng(Number(aspecto.semilla) || ASPECTO_DEFECTO.semilla);
  const faseParpadeo = rng();

  let expresionActual = EXPRESIONES_3D[opciones.expresion] ? opciones.expresion : 'neutral';
  let propActual = aspecto.accesorio || 'nada';
  let mallaPropActual = null;
  let claveRostroPrevia = '';

  const estadoRostro = {
    expresion: expresionActual,
    parpadeo: 0,
    miradaX: 0,
    miradaY: 0,
    habla: 0,
    colorPelo: aspecto.colorPelo,
    colorIris: aspecto.colorIris,
    colorPiel: aspecto.piel,
    animacion: 'respirar',
    t: 0,
  };

  const esHibrido = aspecto.modo === 'hibrido_2d3d';
  const instancia = esHibrido
    ? construirPersonajeHibrido(aspecto, estadoRostro)
    : construirPersonaje3DCompleto(aspecto, estadoRostro);

  const { grupo, partes } = instancia;

  const liberarObjeto3D = (raizObj) => {
    if (!raizObj) return;
    raizObj.traverse((hijo) => {
      if (hijo.geometry) hijo.geometry.dispose();
      if (hijo.material) {
        const mats = Array.isArray(hijo.material) ? hijo.material : [hijo.material];
        for (const m of mats) {
          if (m.map) m.map.dispose();
          if (m.dispose) m.dispose();
        }
      }
    });
  };

  const cambiarProp = (nombreProp = 'nada') => {
    const limpio = String(nombreProp || 'nada');
    if (limpio === propActual && mallaPropActual) return;
    propActual = limpio;
    if (esHibrido || !partes.anclaPropDer) return;

    if (mallaPropActual) {
      partes.anclaPropDer.remove(mallaPropActual);
      liberarObjeto3D(mallaPropActual);
      mallaPropActual = null;
    }

    if (limpio !== 'nada') {
      mallaPropActual = crearProp3D(limpio, aspecto.semilla);
      partes.anclaPropDer.add(mallaPropActual);
    }
  };

  const cambiarExpresion = (nuevaExpresion = 'neutral') => {
    const clave = EXPRESIONES_3D[nuevaExpresion] ? nuevaExpresion : 'neutral';
    expresionActual = clave;
    estadoRostro.expresion = clave;
    claveRostroPrevia = '';
    if (esHibrido) {
      instancia.repintarBillboard(estadoRostro);
    } else {
      instancia.repintarRostro(estadoRostro);
    }
  };

  // Montar prop inicial si se solicitó en opciones.accesorio
  if (!esHibrido && propActual && propActual !== 'nada') {
    const inicial = propActual;
    propActual = '__init__';
    cambiarProp(inicial);
  }

  const actualizar = (params = {}) => {
    const {
      animacion = 'respirar',
      animacionAnterior = null,
      mezclaAnimacion = 1,
      expresion,
      expresionAnterior = null,
      mezclaExpresion = 1,
      t = 0,
      progreso,
      mirada = { x: 0, y: 0 },
      habla = 0,
      prop,
      camara = null,
    } = params || {};

    if (expresion && EXPRESIONES_3D[expresion]) {
      expresionActual = expresion;
    }
    if (prop !== undefined && prop !== propActual) {
      cambiarProp(prop);
    }

    // Cuantización fina (1/60) compartida entre la clave de caché y el pintado real:
    // garantiza 100 % determinismo bit-a-bit entre render secuencial y scrub aleatorio.
    const q = (v, pasos = 60) => Math.round(v * pasos) / pasos;
    const parpadeo = expresionActual === 'dormido' ? 1 : q(calcularParpadeoDeterminista(t, faseParpadeo), 60);
    const mx = q(lim(Number(mirada?.x) || 0, -1, 1), 60);
    const my = q(lim(Number(mirada?.y) || 0, -1, 1), 60);
    const nivelHabla = q(lim(Number(habla) || 0, 0, 1), 60);
    const mezclaExp = q(lim(Number(mezclaExpresion ?? 1), 0, 1), 60);
    const tCuant = q(Number(t) || 0, 60);

    estadoRostro.expresion = expresionActual;
    estadoRostro.expresionAnterior = expresionAnterior;
    estadoRostro.mezclaExpresion = mezclaExp;
    estadoRostro.parpadeo = parpadeo;
    estadoRostro.miradaX = mx;
    estadoRostro.miradaY = my;
    estadoRostro.habla = nivelHabla;
    estadoRostro.animacion = animacion;
    estadoRostro.t = tCuant;
    estadoRostro.progreso = progreso !== undefined ? q(lim(Number(progreso) || 0, 0, 1), 60) : undefined;

    if (esHibrido) {
      // Orientación billboard cilíndrica (solo eje Y) hacia la posición mundial real de la cámara
      if (camara) {
        const posCam = typeof camara.getWorldPosition === 'function'
          ? camara.getWorldPosition(new THREE.Vector3())
          : camara.position;
        if (posCam) {
          const dx = posCam.x - grupo.position.x;
          const dz = posCam.z - grupo.position.z;
          grupo.rotation.y = Math.atan2(dx, dz);
        }
      }
      // Squash & stretch sobre `cuerpoVisual` para preservar siempre `escalaAltura` en `raiz`
      const pulso = Math.sin(tCuant * 4.2) * (animacion === 'respirar' ? 0.022 : 0.048);
      aplicarSquashNodo(partes.cuerpoVisual || partes.plano, pulso);
      const claveHibrido = [
        animacion,
        tCuant,
        estadoRostro.progreso ?? '',
        expresionActual,
        expresionAnterior || '',
        mezclaExp,
        parpadeo,
        mx,
        my,
        nivelHabla,
      ].join('|');
      if (claveHibrido !== claveRostroPrevia) {
        claveRostroPrevia = claveHibrido;
        instancia.repintarBillboard(estadoRostro);
      }
      return;
    }

    // Modo 3D completo: animar esqueleto con soporte de mezcla determinista entre animaciones
    aplicarAnimacion3D(partes, animacion, t, progreso, { x: mx, y: my }, animacionAnterior, mezclaAnimacion);

    // Repintar rostro únicamente si cambió algún parámetro ya cuantizado (función pura de claveActual)
    const claveActual = [
      expresionActual,
      expresionAnterior || '',
      mezclaExp,
      parpadeo,
      mx,
      my,
      nivelHabla,
    ].join('|');

    if (claveActual !== claveRostroPrevia) {
      claveRostroPrevia = claveActual;
      instancia.repintarRostro(estadoRostro);
    }
  };

  const destruir = () => {
    liberarObjeto3D(grupo);
  };

  return {
    grupo,
    partes,
    actualizar,
    cambiarExpresion,
    cambiarProp,
    destruir,
  };
}
