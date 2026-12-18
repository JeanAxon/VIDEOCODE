// utileria/camaraContinua.js — Cámara continua tipo Stupy Doo (plano secuencia sin cortes, centrada).
// La olla vive en un MUNDO fijo; la cámara viaja de una pieza a otra entre beats sin saltos:
// el estado final del beat N es exactamente el estado inicial del beat N+1.
// 100 % determinista: solo depende de (numero, t, duracion).
import { lim, mezcla, ease } from '@libreria/papel2d/index.js';

// Coordenadas de MUNDO: la olla (SVG 480×500) centrada en (360, 630) con escala base 0.94.
export const MUNDO = { x: 360, y: 630, sBase: 0.94 };

export function localAMundo(lx, ly) {
  return [MUNDO.x + (lx - 240) * MUNDO.sBase, MUNDO.y + (ly - 250) * MUNDO.sBase];
}

export const PIEZAS = {
  general: [360, 630],
  tapa: localAMundo(240, 150),
  valvulaReg: localAMundo(240, 112),
  valvulaSeg: localAMundo(315, 138),
  empaqueIzq: localAMundo(112, 182),
  empaqueDer: localAMundo(368, 182),
  mangoDer: localAMundo(405, 190),
  agua: localAMundo(240, 300),
  fondo: localAMundo(240, 404),
  flama: localAMundo(240, 425),
};

// Guion de cámara centrado en el lienzo limpio (720×1280)
const P = PIEZAS;
const K = {
  0: [P.agua[0], P.agua[1], 1.85, 360, 610], // arranque muy cerrado al agua y frijoles
  1: [P.general[0], P.general[1], 1.04, 360, 620], // abre al plano completo de la olla
  2: [P.tapa[0], P.tapa[1] + 15, 1.62, 360, 595], // sube a la tapa: vapor escapando
  3: [P.agua[0], P.agua[1] + 10, 1.62, 360, 610], // baja al caldo que se evapora
  4: [P.empaqueIzq[0], P.empaqueIzq[1], 2.25, 310, 600], // primer plano borde izquierdo: empaque
  5: [P.general[0], P.general[1] - 10, 1.34, 360, 620], // interior: vapor encerrado
  6: [P.agua[0], P.agua[1] - 15, 1.58, 360, 620], // agua a 120 °C
  7: [P.general[0], P.general[1], 0.94, 360, 625], // se aleja: la olla se abomba y explota
  8: [P.valvulaReg[0], P.valvulaReg[1] + 18, 2.15, 360, 615], // primerísimo plano al tubito superior
  9: [P.valvulaReg[0], P.valvulaReg[1] + 30, 1.75, 360, 625], // ciclo estable de la reguladora
  10: [P.valvulaReg[0], P.valvulaReg[1] + 10, 2.22, 360, 625], // primerísimo plano del ducto tapado
  11: [P.general[0], P.general[1] - 10, 1.12, 360, 610], // retrocede: silencio peligroso
  12: [P.valvulaSeg[0], P.valvulaSeg[1] + 16, 2.22, 345, 620], // primer plano al botón rojo
  13: [P.mangoDer[0], P.mangoDer[1], 2.10, 330, 615], // primer plano a los mangos
  14: [P.tapa[0], P.tapa[1] + 50, 0.84, 360, 705], // abre plano: la tapa sale al techo sin tapar titular
  15: [P.mangoDer[0], P.mangoDer[1], 2.28, 330, 615], // primerísimo plano del perno con resorte
  16: [P.fondo[0], P.fondo[1], 1.78, 360, 745], // primer plano a la base y flama sin tocar titular arriba
  17: [P.fondo[0], P.fondo[1], 1.86, 360, 755], // primer plano al disco difusor bimetálico sin tocar titular arriba
  18: [P.tapa[0], P.tapa[1] + 45, 1.05, 360, 520], // diagnóstico: olla arriba, cota limpia abajo
  19: [P.agua[0], P.agua[1] - 40, 1.45, 360, 615], // línea de 2/3
  20: [P.general[0], P.general[1], 0.96, 360, 620], // plano final completo
};
const DERIVA = {
  1: [0, -10, 0.04], 2: [28, 0, 0.06], 3: [-18, 10, 0.05], 4: [220, 0, 0.0], 5: [0, -10, 0.06],
  6: [18, 0, 0.06], 7: [0, 0, -0.03], 8: [0, -8, 0.08], 9: [0, -6, 0.05], 10: [0, 6, 0.07],
  11: [0, 0, -0.04], 12: [-12, -8, 0.06], 13: [10, 0, 0.05], 14: [0, -28, -0.03], 15: [0, -6, 0.07],
  16: [36, 0, 0.04], 17: [-54, 0, 0.03], 18: [0, 0, 0.04], 19: [0, -10, 0.05], 20: [0, 0, -0.04],
};

function estadoFinal(n) {
  const k = K[n];
  const d = DERIVA[n] || [0, 0, 0];
  if (n === 0) return k.slice();
  return [k[0] + d[0], k[1] + d[1], k[2] + d[2], k[3], k[4]];
}

function interp(a, b, q) {
  return a.map((v, i) => mezcla(v, b[i], q));
}

export function camaraOlla(numero, t, duracion, { tBomba = null, punch = 0.05, sacudida = 0 } = {}) {
  const n = Math.max(1, Math.min(20, numero));
  const inicio = estadoFinal(n - 1);
  const destino = K[n];
  const fin = estadoFinal(n);
  const dur = Math.max(0.5, duracion || 6);
  const tViaje = Math.min(1.25, dur * 0.32);

  let st;
  if (t <= tViaje) {
    st = interp(inicio, destino, ease.inOut(lim(t / tViaje, 0, 1)));
  } else {
    st = interp(destino, fin, lim((t - tViaje) / Math.max(0.1, dur - tViaje), 0, 1));
  }
  let [wx, wy, z, ax, ay] = st;

  if (Number.isFinite(tBomba) && t >= tBomba && t <= tBomba + 0.45) {
    const dt = t - tBomba;
    const k = dt < 0.1 ? ease.out(dt / 0.1) : 1 - ease.out(lim((dt - 0.1) / 0.35, 0, 1));
    z *= 1 + punch * k;
  }
  let shx = 0;
  let shy = 0;
  if (sacudida > 0) {
    shx = Math.sin(t * 47) * sacudida * 5.5;
    shy = Math.cos(t * 39) * sacudida * 3.8;
  }

  const aPantalla = (px, py) => ({
    x: ax + (px - wx) * z + shx,
    y: ay + (py - wy) * z + shy,
    s: z,
  });
  const c = aPantalla(MUNDO.x, MUNDO.y);
  return { wx, wy, z, ax, ay, x: c.x, y: c.y, s: MUNDO.sBase * z, aPantalla };
}

export function ponerOlla(olla, cam, op = 1) {
  olla.obj.poner({ x: cam.x, y: cam.y, s: cam.s, op });
}

export function ponerEnMundo(obj, cam, wx, wy, { escala = 1, op = 1, r = 0, seguirZoom = 0.5 } = {}) {
  const p = cam.aPantalla(wx, wy);
  const s = escala * (1 + (cam.z - 1) * seguirZoom);
  obj.poner({ x: p.x, y: p.y, s, op, r });
}
