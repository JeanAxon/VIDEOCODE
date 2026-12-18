// Paleta oficial, bombas, transiciones emparejadas y decoraciones de capas
// para telefono_segunda_mano (Papel 2D Cinético).
import {
  C as C_BASE,
  FUENTE,
  FUENTE_MONO,
  objeto as objetoBase,
  hash01,
  crearAnillo,
  crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';

export function objeto(padre, html, w, h, opts) {
  const raw = objetoBase(padre, html, w, h, opts);
  const st = { x: 360, y: 640, s: 1, r: 0, op: 1 };
  return {
    el: raw.el,
    w: raw.w,
    h: raw.h,
    poner(o) {
      Object.assign(st, o);
      raw.poner(st);
    },
    pos(x = st.x, y = st.y, s = st.s, r = st.r) {
      st.x = x;
      st.y = y;
      st.s = s;
      st.r = r;
      raw.poner(st);
    },
    op(v) {
      st.op = v;
      raw.poner(st);
    },
  };
}

export const C = {
  ...C_BASE,
  cremaTicket: '#FFF3D6',
  coralAlerta: '#FFE0DC',
  mentaGanancia: '#D2F5E3',
  ambarSospecha: '#FFE8B6',
  azulInspeccion: '#D8ECFF',
  cremaEditorial: '#F6EFE0',
  rojo: '#E63946',
  verde: '#0FA958',
  oro: '#F5B700',
  amarillo: '#FFD23F',
  naranja: '#F77F00',
  azul: '#1D4ED8',
  tinta: '#111827',
  blanco: '#FFFFFF',
  gris: '#94A3B8',
  grisClaro: '#E2E8F0',
  grisOscuro: '#475569',
};

export const FONDO_BEAT = {
  1: C.cremaTicket, 2: C.cremaTicket, 3: C.cremaTicket,
  4: C.coralAlerta, 5: C.coralAlerta, 6: C.coralAlerta, 7: C.coralAlerta,
  8: C.mentaGanancia, 9: C.mentaGanancia, 10: C.mentaGanancia, 11: C.mentaGanancia,
  12: C.ambarSospecha, 13: C.ambarSospecha, 14: C.ambarSospecha,
  15: C.azulInspeccion, 16: C.azulInspeccion, 17: C.azulInspeccion, 18: C.azulInspeccion,
  19: C.cremaEditorial, 20: C.cremaEditorial,
};

export const BOMBAS = {
  1: { texto: 'PERDISTE', fondo: C.rojo, color: C.blanco, fs: 66 },
  2: { texto: 'MISMO PRECIO', fondo: C.verde, color: C.tinta, fs: 54 },
  3: { texto: 'TERCERO', fondo: C.rojo, color: C.blanco, fs: 66 },
  4: { texto: 'USADO', fondo: C.rojo, color: C.blanco, fs: 68 },
  5: { texto: 'CAÍDA', fondo: C.rojo, color: C.blanco, fs: 68 },
  6: { texto: 'SE FRENA', fondo: C.verde, color: C.tinta, fs: 62 },
  7: { texto: 'PLÁSTICO', fondo: C.tinta, color: C.amarillo, fs: 62 },
  8: { texto: 'CUOTAS', fondo: C.rojo, color: C.blanco, fs: 68 },
  9: { texto: 'TREINTA', fondo: C.verde, color: C.tinta, fs: 66 },
  10: { texto: 'GANAR', fondo: C.oro, color: C.tinta, fs: 68 },
  11: { texto: 'COMPRAS', fondo: C.verde, color: C.tinta, fs: 64 },
  12: { texto: 'MIEDO', fondo: C.rojo, color: C.blanco, fs: 68 },
  13: { texto: 'LADRILLO', fondo: C.rojo, color: C.blanco, fs: 64 },
  14: { texto: 'MAQUILLADOS', fondo: C.naranja, color: C.tinta, fs: 54 },
  15: { texto: 'IMEI', fondo: C.azul, color: C.blanco, fs: 72 },
  16: { texto: 'BATERÍA', fondo: C.verde, color: C.tinta, fs: 64 },
  17: { texto: 'GANGA', fondo: C.oro, color: C.tinta, fs: 68 },
  18: { texto: 'PÚBLICO', fondo: C.azul, color: C.blanco, fs: 66 },
  19: { texto: 'SIN DEUDAS', fondo: C.verde, color: C.tinta, fs: 58 },
  20: { texto: 'DECIDIR', fondo: C.amarillo, color: C.tinta, fs: 66 },
};

// Transiciones emparejadas (§2.3 del plan maestro) — X5 prohibida, Frame 0 descubierto.
const FRONTERAS = {
  0: { tipo: 'X6_INICIAL', foco: [360, 595] },
  1: { tipo: 'X1', color: C.rojo, dir: 'der' },
  2: { tipo: 'X2', color: C.verde },
  3: { tipo: 'X4', color: C.rojo },
  4: { tipo: 'X3', color: C.coralAlerta },
  5: { tipo: 'X1', color: C.verde, dir: 'izq' },
  6: { tipo: 'X6', foco: [360, 595] },
  7: { tipo: 'X2', color: C.mentaGanancia },
  8: { tipo: 'X4', color: C.verde },
  9: { tipo: 'X1', color: C.oro, dir: 'der' },
  10: { tipo: 'X3', color: C.mentaGanancia },
  11: { tipo: 'X6', foco: [360, 595] },
  12: { tipo: 'X2', color: C.rojo },
  13: { tipo: 'X1', color: C.naranja, dir: 'izq' },
  14: { tipo: 'X4', color: C.azul },
  15: { tipo: 'X3', color: C.azulInspeccion },
  16: { tipo: 'X1', color: C.oro, dir: 'der' },
  17: { tipo: 'X6', foco: [360, 595] },
  18: { tipo: 'X2', color: C.tinta },
  19: { tipo: 'X4', color: C.amarillo },
  20: { tipo: 'X6', foco: [360, 595] },
};

export function transicionDeBeat(n) {
  return {
    entra: FRONTERAS[n - 1] || null,
    sale: FRONTERAS[n] || null,
  };
}

/**
 * Puebla la capa `fondo` con cuadrícula editorial animada y puntos deterministas.
 */
export function crearDecorFondo(capaFondo, { color = C.tinta, semilla = 1 } = {}) {
  const lineas = [];
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 120;
    lineas.push(`<line x1="${x}" y1="0" x2="${x}" y2="1280" stroke="${color}" stroke-width="2" stroke-opacity="0.06"/>`);
  }
  for (let j = 0; j < 11; j++) {
    const y = 60 + j * 120;
    lineas.push(`<line x1="0" y1="${y}" x2="720" y2="${y}" stroke="${color}" stroke-width="2" stroke-opacity="0.06"/>`);
  }
  const puntos = [];
  for (let k = 0; k < 10; k++) {
    const px = Math.round(60 + hash01(semilla * 17 + k) * 600);
    const py = Math.round(120 + hash01(semilla * 31 + k) * 980);
    const r = 4 + Math.round(hash01(semilla * 43 + k) * 5);
    puntos.push(`<circle cx="${px}" cy="${py}" r="${r}" fill="${color}" fill-opacity="0.08"/>`);
  }

  const rejilla = objeto(
    capaFondo,
    `<svg width="720" height="1280" viewBox="0 0 720 1280">${lineas.join('')}${puntos.join('')}</svg>`,
    720,
    1280,
    { sombra: 0 }
  );
  rejilla.pos(360, 640);

  return {
    actualizar(t) {
      const dx = Math.sin(t * 0.6 + semilla) * 8;
      const dy = Math.cos(t * 0.5 + semilla * 0.7) * 8;
      rejilla.pos(360 + dx, 640 + dy);
    },
  };
}

/**
 * Puebla la capa `medio` con un marco editorial sutil o banda contextual detrás del héroe.
 */
export function crearEscenaMedio(capaMedio, { color = C.tinta, acento = C.rojo, semilla = 1 } = {}) {
  const marco = objeto(
    capaMedio,
    `<svg width="620" height="500" viewBox="0 0 620 500">
      <rect x="14" y="14" width="592" height="472" rx="34" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="14 10" stroke-opacity="0.16"/>
      <circle cx="42" cy="42" r="7" fill="${acento}" fill-opacity="0.28"/>
      <circle cx="578" cy="458" r="7" fill="${acento}" fill-opacity="0.28"/>
    </svg>`,
    620,
    500,
    { sombra: 0 }
  );
  marco.pos(360, 600);

  return {
    actualizar(t) {
      const s = 1 + Math.sin(t * 1.4 + semilla) * 0.012;
      const r = Math.sin(t * 0.8 + semilla) * 0.6;
      marco.pos(360, 600, s, r);
    },
  };
}

/**
 * Puebla la capa `frente` con anillo expansivo, partículas continuas deterministas y FX de pantalla.
 */
export function crearCapaFrente(capaFrente, ctx, { color = C.rojo, semilla = 1 } = {}) {
  const anillo = crearAnillo(capaFrente, { color, grosor: 7 });
  const particulas = crearParticulas(capaFrente, 10, 'cuadro', {
    colores: [color, C.tinta, C.amarillo, C.blanco],
  });
  const fx = ctx ? crearFXPantalla(null, { ctx }) : null;

  return {
    anillo,
    particulas,
    fx,
    actualizar(t, duracion, tBomba) {
      const tb = tBomba || duracion * 0.5;
      anillo.poner(t, tb, { x: 360, y: 600, r0: 45, r1: 250, dur: 0.55, col: color });
      // Dispara ráfagas deterministas en entrada (0.15s), tBomba y cierre (dur - 1.5s)
      if (t >= tb && t <= tb + 0.65) {
        particulas.poner(t, tb, { origen: { x: 360, y: 600 }, vel: [160, 380], vida: 0.6, semilla });
      } else if (t >= 0.15 && t <= 0.75) {
        particulas.poner(t, 0.15, { origen: { x: 360, y: 600 }, vel: [110, 260], vida: 0.55, semilla: semilla + 7 });
      } else {
        particulas.poner(t, Math.max(0.8, duracion - 1.6), { origen: { x: 360, y: 600 }, vel: [120, 280], vida: 0.6, semilla: semilla + 13 });
      }

      if (fx && duracion > 0) {
        const p = Math.max(0, Math.min(1, t / duracion));
        const pBomba = Math.max(0.05, Math.min(0.95, tb / duracion));
        fx.flash(p, { inicio: pBomba, duracion: 0.06, opacidadMax: 0.28 });
        fx.lineasImpacto(p, { inicio: pBomba, duracion: 0.14, color });
      }
    },
  };
}

/**
 * Etiqueta vertical rotada -90° pegada al margen izquierdo (x 96-130, y <= 855).
 */
export function etiquetaVertical(capa, x, y, texto, { fondo = C.tinta, color = C.blanco } = {}) {
  const el = objeto(
    capa,
    `<div style="
      font-family:${FUENTE};
      font-weight:900;
      font-size:18px;
      letter-spacing:1.5px;
      color:${color};
      background:${fondo};
      border:4px solid ${C.tinta};
      border-radius:12px;
      padding:6px 14px;
      white-space:nowrap;
      text-align:center;
      box-shadow:4px 4px 0 ${C.tinta};
    ">${texto}</div>`,
    310,
    44,
    { sombra: 0 }
  );
  el.pos(Math.max(96, Math.min(130, x)), Math.min(720, y), 1, -90);
  return el;
}

export { FUENTE, FUENTE_MONO };
