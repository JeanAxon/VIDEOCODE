// Dirección de cámara cinematográfica continua (C1) para @libreria/pixel3d.
// Soporta interpolación Catmull-Rom sin cortes ni frenazos, FOV dinámico, roll y shake amortiguado.
import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Interpolación Catmull-Rom escalar entre p1 y p2 usando vecinos p0 y p3. */
function catmullRom(p0, p1, p2, p3, u) {
  const u2 = u * u;
  const u3 = u2 * u;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * u +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * u3
  );
}

/** Easing cúbico suave para tramos de cámara. */
export function easingSuave(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/**
 * Evalúa una trayectoria de cámara por segmentos continuos (tomas).
 * Cada toma es una lista de keyframes `{ t, pos:[x,y,z], mira:[x,y,z], fov?:number, roll?:number }`.
 * Dentro de cada toma la cámara fluye con continuidad Catmull-Rom (cero tirones).
 * Solo cambia de toma cuando explícitamente empieza otra toma (corte editorial real).
 */
export function evaluarCamaraCine(t, tomas, camara, opciones = {}) {
  const { shakeX = 0, shakeY = 0, shakeRot = 0, respiracion = 0.04 } = opciones;

  // Buscar la toma activa
  let toma = tomas[0];
  for (let i = 0; i < tomas.length; i++) {
    const kIni = tomas[i][0].t;
    const kFin = tomas[i][tomas[i].length - 1].t;
    if (t >= kIni && t <= kFin) {
      toma = tomas[i];
      break;
    }
    if (t > kFin) toma = tomas[i];
  }

  // Encontrar índice de segmento dentro de la toma
  let idx = 0;
  for (let i = 0; i < toma.length - 1; i++) {
    if (t >= toma[i].t && t <= toma[i + 1].t) {
      idx = i;
      break;
    }
    if (t > toma[i + 1].t) idx = i;
  }

  const k0 = toma[Math.max(0, idx - 1)];
  const k1 = toma[idx];
  const k2 = toma[Math.min(toma.length - 1, idx + 1)];
  const k3 = toma[Math.min(toma.length - 1, idx + 2)];

  const dt = Math.max(0.0001, k2.t - k1.t);
  const u = clamp((t - k1.t) / dt, 0, 1);
  // Mezcla 65% lineal + 35% smooth para evitar pausas muertas pero mantener suavidad
  const uSuave = u * 0.55 + easingSuave(u) * 0.45;

  const px = catmullRom(k0.pos[0], k1.pos[0], k2.pos[0], k3.pos[0], uSuave);
  const py = catmullRom(k0.pos[1], k1.pos[1], k2.pos[1], k3.pos[1], uSuave);
  const pz = catmullRom(k0.pos[2], k1.pos[2], k2.pos[2], k3.pos[2], uSuave);

  const mx = catmullRom(k0.mira[0], k1.mira[0], k2.mira[0], k3.mira[0], uSuave);
  const my = catmullRom(k0.mira[1], k1.mira[1], k2.mira[1], k3.mira[1], uSuave);
  const mz = catmullRom(k0.mira[2], k1.mira[2], k2.mira[2], k3.mira[2], uSuave);

  const fov1 = k1.fov ?? 36;
  const fov2 = k2.fov ?? 36;
  const fov = fov1 + (fov2 - fov1) * easingSuave(u);

  const roll1 = k1.roll ?? 0;
  const roll2 = k2.roll ?? 0;
  const roll = roll1 + (roll2 - roll1) * easingSuave(u);

  // Micro-respiración sutil en bucle (periodo compatible con 28.8 s)
  const respX = Math.sin(t * (Math.PI * 2 / 7.2)) * respiracion;
  const respY = Math.cos(t * (Math.PI * 2 / 4.8)) * respiracion * 0.7;

  camara.fov = fov;
  camara.updateProjectionMatrix();
  camara.position.set(px + respX + shakeX, py + respY + shakeY, pz);
  camara.up.set(Math.sin(roll + shakeRot), Math.cos(roll + shakeRot), 0);
  camara.lookAt(mx + shakeX * 0.3, my + shakeY * 0.3, mz);
}
