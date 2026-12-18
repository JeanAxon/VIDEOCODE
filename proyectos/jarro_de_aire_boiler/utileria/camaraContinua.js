// utileria/camaraContinua.js — Plano secuencia 2D continuo con empalme exacto entre beats
// y bucle perfecto en el fotograma final regresando a K[0] (llave y lavabo).
// 100 % determinista: solo depende de (numero, t, duracion).
import { lim, mezcla, ease } from '@libreria/papel2d/index.js';

export const MUNDO = {
  ancho: 1800,
  alto: 1400,
  cx: 900,
  cy: 700,
  ax: 360,
  ay: 595,
};

export const PIEZAS = {
  llave: [778, 722],
  lavabo: [805, 768],
  manometro: [150, 875],
  cisterna: [450, 1080],
  cuelloCisterna: [535, 868],
  flotadorMecanico: [395, 955],
  bomba: [420, 800],
  pichancha: [440, 1236],
  flotadorCisterna: [536, 1070],
  tinaco: [860, 210],
  flotadorTinaco: [895, 165],
  regadera2: [1130, 445],
  regadera1: [1130, 685],
  boiler: [1315, 770],
  jarroPunta: [1405, 100],
  jarroBase: [1375, 420],
  casaCentro: [960, 600],
};

// Estado de cámara: [wx, wy, zoom, ax, ay]
const K = {
  0: [865, 700, 0.46, 360, 595],
  1: [645, 795, 1.75, 360, 595],
  2: [740, 775, 2.25, 360, 595],
  3: [470, 1015, 1.32, 360, 595],
  4: [455, 980, 1.42, 360, 595],
  5: [385, 955, 2.15, 360, 595],
  6: [580, 935, 1.12, 360, 595],
  7: [440, 875, 1.62, 360, 595],
  8: [710, 740, 0.78, 360, 595],
  9: [855, 360, 1.08, 360, 595],
  10: [935, 485, 0.88, 360, 595],
  11: [845, 245, 1.92, 360, 595],
  12: [425, 815, 2.20, 360, 595],
  13: [465, 935, 1.44, 360, 595],
  14: [445, 885, 1.78, 360, 595],
  15: [440, 1210, 2.95, 360, 595],
  16: [885, 860, 0.72, 360, 595],
  17: [1210, 520, 1.48, 360, 595],
  18: [1315, 310, 0.96, 360, 595],
  19: [1135, 235, 1.12, 360, 595],
  20: [1050, 475, 0.88, 360, 595],
  21: [955, 345, 1.14, 360, 595],
  22: [880, 690, 0.45, 360, 595],
};

const DERIVA = {
  1: [-25, 8, -0.08],
  2: [18, -6, 0.08],
  3: [-12, 16, 0.06],
  4: [0, -14, 0.05],
  5: [14, -4, 0.09],
  6: [22, -18, -0.05],
  7: [-8, -18, 0.07],
  8: [18, -12, 0.03],
  9: [10, -20, 0.08],
  10: [0, 16, -0.04],
  11: [-35, 24, -0.14],
  12: [6, -4, 0.10],
  13: [10, 14, -0.04],
  14: [0, 24, 0.06],
  15: [0, -10, 0.12],
  16: [95, -22, 0.18],
  17: [-18, -22, 0.06],
  18: [16, -34, 0.06],
  19: [-14, 8, 0.05],
  20: [12, 14, -0.03],
  21: [0, -18, 0.05],
  22: [0, 0, 0.02],
};

export function estadoFinal(n) {
  const k = K[n];
  if (!k) return K[0].slice();
  if (n === 0) return k.slice();
  if (n === 22) return K[0].slice();
  const d = DERIVA[n] || [0, 0, 0];
  return [k[0] + d[0], k[1] + d[1], k[2] + d[2], k[3], k[4]];
}

function interp(a, b, q) {
  return a.map((v, i) => mezcla(v, b[i], q));
}

export function camaraHidraulica(
  numero,
  t,
  duracion,
  { tBomba = null, punch = 0.05, sacudida = 0 } = {}
) {
  const n = Math.max(1, Math.min(22, numero));
  const inicio = estadoFinal(n - 1);
  const destino = K[n];
  const d = DERIVA[n] || [0, 0, 0];
  const finPanoramico = [destino[0] + d[0], destino[1] + d[1], destino[2] + d[2], destino[3], destino[4]];
  const dur = Math.max(0.5, duracion || 6);
  const tViaje = Math.min(1.45, dur * 0.34);

  let st;
  if (n === 22) {
    const tLoop = Math.min(1.25, dur * 0.25);
    const tInicioLoop = Math.max(tViaje + 0.4, dur - tLoop);
    if (t <= tViaje) {
      st = interp(inicio, destino, ease.inOut(lim(t / tViaje, 0, 1)));
    } else if (t < tInicioLoop) {
      const qDeriva = lim((t - tViaje) / Math.max(0.1, tInicioLoop - tViaje), 0, 1);
      st = interp(destino, finPanoramico, qDeriva);
    } else {
      const qLoop = ease.inOut(lim((t - tInicioLoop) / Math.max(0.1, dur - tInicioLoop), 0, 1));
      st = interp(finPanoramico, K[0], qLoop);
    }
  } else if (t <= tViaje) {
    st = interp(inicio, destino, ease.inOut(lim(t / tViaje, 0, 1)));
  } else {
    st = interp(destino, finPanoramico, lim((t - tViaje) / Math.max(0.1, dur - tViaje), 0, 1));
  }

  let [wx, wy, z, ax, ay] = st;

  if (Number.isFinite(tBomba) && t >= tBomba && t <= tBomba + 0.42) {
    const dt = t - tBomba;
    const k = dt < 0.09 ? ease.out(dt / 0.09) : 1 - ease.out(lim((dt - 0.09) / 0.33, 0, 1));
    z *= 1 + punch * k;
  }

  let shx = 0;
  let shy = 0;
  if (sacudida > 0) {
    shx = Math.sin(t * 47) * sacudida * 5.0;
    shy = Math.cos(t * 39) * sacudida * 3.5;
  }

  const aPantalla = (px, py) => ({
    x: ax + (px - wx) * z + shx,
    y: ay + (py - wy) * z + shy,
    s: z,
  });

  const centro = aPantalla(MUNDO.cx, MUNDO.cy);
  return {
    wx,
    wy,
    z,
    ax,
    ay,
    x: centro.x,
    y: centro.y,
    s: z,
    aPantalla,
  };
}

export function ponerMundo(mundo, cam, op = 1) {
  mundo.obj.poner({ x: cam.x, y: cam.y, s: cam.s, op });
}

export function ponerEnMundo(obj, cam, wx, wy, {
  escala = 1,
  op = 1,
  r = 0,
  seguirZoom = 0.5,
  acotarZona = false,
} = {}) {
  const p = cam.aPantalla(wx, wy);
  const s = escala * (1 + (cam.z - 1) * seguirZoom);
  const x = acotarZona ? lim(p.x, 96, 616) : p.x;
  const y = acotarZona ? lim(p.y, 345, 815) : p.y;
  obj.poner({ x, y, s, op, r });
}
