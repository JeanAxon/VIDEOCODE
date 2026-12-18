import * as THREE from 'three';
import { easing, mezclar } from '@motor/escenaBase.js';
import { CASA } from './paletaObra.js';

const CX = CASA.colProtX;
const CZ = CASA.colProtZ;
const H = CASA.altoMuro;

/**
 * Convierte coordenadas esféricas (azimutGrados, elevacionGrados, distancia) respecto a `obj`
 * manteniendo estrictamente el cuadrante frontal (azimut entre -65° y +20°).
 */
function desdeEsfericas(obj, azimutDeg, elevacionDeg, dist) {
  const az = THREE.MathUtils.degToRad(Math.max(-65, Math.min(20, azimutDeg)));
  const el = THREE.MathUtils.degToRad(Math.max(4, Math.min(68, elevacionDeg)));
  const cosEl = Math.cos(el);
  return [
    obj[0] + dist * Math.sin(az) * cosEl,
    obj[1] + dist * Math.sin(el),
    obj[2] + dist * Math.cos(az) * cosEl,
  ];
}

/**
 * Pose inicial absoluta en t = 0.00 s (Beat 01 Frame 0):
 * Plano medio-cerrado en 3/4 frontal (azimut -38°, elevación 26°),
 * casa centrada-izquierda ocupando ~60% del ancho y acopio visible a la derecha.
 */
export const POSE_INICIAL = {
  obj: [0.92, 1.25, 0.25],
  az: -38,
  el: 26,
  dist: 16.5,
  grosor: 1.15,
};

/**
 * Secuencia continua de 14 tramos sin un solo corte (inicio(N) === fin(N-1)).
 * Todos los azimuts permanecen entre -62° y +18° (cero cruces de eje).
 */
export const TRAMOS_OBRA = {
  // 01: Frame 0 3/4 frontal viendo construcción rápida (pilares -> muros -> losa con golpe)
  1: {
    tViaje: 0.42,
    llegada: { obj: [0.55, 1.18, 0.15], az: -34, el: 24, dist: 14.6, grosor: 1.08 },
    fin: { obj: [0.30, 1.18, 0.12], az: -29, el: 23, dist: 13.8, grosor: 1.05 },
  },
  // 02: Sismo con muros cayendo al piso + polvo + losa hecha pedazos
  2: {
    tViaje: 0.22,
    llegada: { obj: [-0.25, 0.95, 0.05], az: -56, el: 33, dist: 14.2, grosor: 1.12 },
    fin: { obj: [-0.30, 0.88, 0.08], az: -62, el: 36, dist: 14.8, grosor: 1.12 },
  },
  // 03: Reconstrucción desde pilares y vigas de acero -> concreto -> muros
  3: {
    tViaje: 0.24,
    llegada: { obj: [-0.15, 1.28, 0.22], az: -24, el: 26, dist: 12.6, grosor: 1.00 },
    fin: { obj: [-0.90, 1.30, 0.85], az: -16, el: 21, dist: 9.2, grosor: 0.84 },
  },
  // 04: Columna abierta: entra PVC delgado -> se vuelve transparente viendo diámetro interno
  4: {
    tViaje: 0.22,
    llegada: { obj: [CX - 0.04, 1.32, CZ], az: -14, el: 16, dist: 5.4, grosor: 0.64 },
    fin: { obj: [CX - 0.02, 1.26, CZ], az: -6, el: 13, dist: 4.5, grosor: 0.54 },
  },
  // 05: Corte de estribos -> quiebre real de columna -> zoom out para colapso total de la obra
  5: {
    subTramos: [
      { p: 0.36, obj: [CX, 1.15, CZ + 0.04], az: -4, el: 10, dist: 3.6, grosor: 0.44 },
      { p: 0.58, obj: [CX + 0.12, 1.18, CZ], az: -28, el: 15, dist: 5.2, grosor: 0.62 },
      { p: 1.00, obj: [-0.25, 1.05, 0.10], az: -46, el: 26, dist: 12.4, grosor: 1.04 },
    ],
  },
  // 06: Bajante de acero atrás + cubierta con pendiente y canaletas + flujo real de lluvia al piso
  6: {
    subTramos: [
      { p: 0.36, obj: [CX - 0.38, 1.36, 0.10], az: -34, el: 19, dist: 7.4, grosor: 0.76 },
      { p: 0.66, obj: [-0.55, 1.48, -0.18], az: -52, el: 26, dist: 10.6, grosor: 0.96 },
      { p: 1.00, obj: [-0.45, 1.42, -0.15], az: -56, el: 29, dist: 11.8, grosor: 1.00 },
    ],
  },
  // 07: Concreto gris entra primero por tolva y luego el balde hueco derrama exceso de agua
  7: {
    tViaje: 0.24,
    llegada: { obj: [CX + 0.14, H - 0.06, CZ], az: -22, el: 25, dist: 6.4, grosor: 0.72 },
    fin: { obj: [CX + 0.12, H - 0.14, CZ], az: -18, el: 23, dist: 5.8, grosor: 0.68 },
  },
  // 08: Zoom enorme al núcleo esponjoso + lupa microscópica 100x viendo grietas capilares
  8: {
    tViaje: 0.24,
    llegada: { obj: [CX, 1.24, CZ], az: -8, el: 11, dist: 4.0, grosor: 0.50 },
    fin: { obj: [CX, 1.22, CZ], az: -3, el: 9, dist: 3.2, grosor: 0.42 },
  },
  // 09: Exterior gris duro -> transparencia viendo varilla oxidada inflarse y reventar lascas reales
  9: {
    tViaje: 0.22,
    llegada: { obj: [CX, 1.20, CZ + 0.04], az: 4, el: 10, dist: 3.1, grosor: 0.40 },
    fin: { obj: [CX - 0.05, 1.24, CZ + 0.04], az: 18, el: 16, dist: 3.85, grosor: 0.46 },
  },
  // 10: Probeta exacta visible completa + vibrador con aguja -> zoom out colando losa fresca para Beat 11
  10: {
    subTramos: [
      { p: 0.20, obj: [CX + 0.22, H + 0.08, CZ], az: -18, el: 27, dist: 7.8, grosor: 0.78 },
      { p: 0.64, obj: [CX + 0.14, H - 0.10, CZ], az: -20, el: 27, dist: 7.4, grosor: 0.76 },
      { p: 1.00, obj: [0.05, H + 0.28, 0.10], az: -19, el: 17, dist: 10.6, grosor: 0.94 },
    ],
  },
  // 11: Día siguiente con el sol real saliendo en el horizonte sobre las colinas verdes y la losa humeando
  11: {
    tViaje: 0.26,
    llegada: { obj: [0.05, H + 0.56, 0.02], az: -17.5, el: 8.8, dist: 11.4, grosor: 0.94 },
    fin: { obj: [0.05, H + 0.52, 0.05], az: -15.5, el: 9.6, dist: 10.8, grosor: 0.92 },
  },
  // 12: Vista inclinada sobre la losa reseca con grietas orgánicas, junta de retracción y sol en horizonte
  12: {
    tViaje: 0.24,
    llegada: { obj: [0.02, H + 0.26, 0.12], az: -18.5, el: 14.5, dist: 8.9, grosor: 0.84 },
    fin: { obj: [0.02, H + 0.22, 0.16], az: -13.5, el: 16.0, dist: 8.3, grosor: 0.80 },
  },
  // 13: Curado húmedo continuo con regadera despejada debajo del medidor y película radial cerrando grietas
  13: {
    tViaje: 0.24,
    llegada: { obj: [0.12, H - 0.25, 0.14], az: -16, el: 25, dist: 9.8, grosor: 0.88 },
    fin: { obj: [0.18, H - 0.18, 0.14], az: -30, el: 24, dist: 10.8, grosor: 0.94 },
  },
  // 14: Plano general con paisaje verde, cubierta inclinada bajando limpia, canaletas y resumen final
  14: {
    tViaje: 0.34,
    llegada: { obj: [0.22, 1.52, 0.15], az: -36, el: 22, dist: 13.6, grosor: 1.06 },
    fin: { obj: [0.42, 1.42, 0.20], az: -42, el: 21, dist: 15.0, grosor: 1.12 },
  },
};

function obtenerPoseFin(n) {
  if (n <= 0) return POSE_INICIAL;
  const tramo = TRAMOS_OBRA[n];
  if (!tramo) return POSE_INICIAL;
  if (tramo.subTramos) return tramo.subTramos[tramo.subTramos.length - 1];
  return tramo.fin;
}

function interpolarEstado(a, b, f) {
  return {
    obj: [mezclar(a.obj[0], b.obj[0], f), mezclar(a.obj[1], b.obj[1], f), mezclar(a.obj[2], b.obj[2], f)],
    az: mezclar(a.az, b.az, f),
    el: mezclar(a.el, b.el, f),
    dist: mezclar(a.dist, b.dist, f),
    grosor: mezclar(a.grosor, b.grosor, f),
  };
}

/**
 * Calcula e instala la pose exacta de cámara para el beat N (1..14) en `progreso [0..1]`,
 * aplicando deriva viva constante (±1.0° orbital y ±1.5% distancia) y grosor de tinta adaptativo.
 */
export function aplicarCamaraObra(ctx, numeroBeat, progreso, tGlobal, { sacudida = 0 } = {}) {
  const p = Math.max(0, Math.min(1, progreso));
  const inicio = obtenerPoseFin(numeroBeat - 1);
  const cfg = TRAMOS_OBRA[numeroBeat];

  let estado;
  if (cfg.subTramos) {
    const puntos = [{ p: 0, ...inicio }, ...cfg.subTramos];
    let idx = 0;
    while (idx < puntos.length - 2 && p > puntos[idx + 1].p) idx++;
    const s0 = puntos[idx];
    const s1 = puntos[idx + 1];
    const u = easing.easeInOutCubic(Math.max(0, Math.min(1, (p - s0.p) / Math.max(0.001, s1.p - s0.p))));
    estado = interpolarEstado(s0, s1, u);
  } else {
    const tv = cfg.tViaje ?? 0.25;
    if (p <= tv) {
      const u = easing.easeInOutCubic(p / Math.max(0.001, tv));
      estado = interpolarEstado(inicio, cfg.llegada, u);
    } else {
      const u = easing.easeInOutCubic((p - tv) / Math.max(0.001, 1 - tv));
      estado = interpolarEstado(cfg.llegada, cfg.fin, u);
    }
  }

  // Deriva viva constante (±1.0° orbital, ±1.5% respiración de distancia)
  // Amortiguada en las fronteras (p=0 y p=1) para garantizar empate al milímetro entre beats
  const envFrontera = Math.sin(p * Math.PI);
  const derivaAz = Math.sin(tGlobal * 1.1) * 1.0 * (0.35 + 0.65 * envFrontera);
  const derivaEl = Math.cos(tGlobal * 0.85) * 0.6 * (0.35 + 0.65 * envFrontera);
  const derivaDist = estado.dist * (1 + Math.sin(tGlobal * 0.95) * 0.015 * envFrontera);

  // Sacudida sísmica determinista cuando hay temblor
  const temblorX = sacudida > 0 ? Math.sin(tGlobal * 54) * 0.14 * sacudida : 0;
  const temblorY = sacudida > 0 ? Math.cos(tGlobal * 43) * 0.10 * sacudida : 0;

  const pos = desdeEsfericas(estado.obj, estado.az + derivaAz, estado.el + derivaEl, derivaDist);
  const rig = ctx.camaraRig || ctx.rigCamara;
  rig.posicion.set(pos[0] + temblorX, pos[1] + temblorY, pos[2]);
  rig.objetivo.set(estado.obj[0] + temblorX * 0.4, estado.obj[1] + temblorY * 0.4, estado.obj[2]);
  rig.zoom = 1.0;
  rig.aplicar();

  // Contorno de tinta adaptativo (#1C1F24) según plano
  const paseContornos = ctx.paseContornos || (typeof window !== 'undefined' ? window.__VIDEOCODE_BASE__?.paseContornos : null);
  if (paseContornos?.uniforms?.uGrosor) {
    paseContornos.uniforms.uGrosor.value = estado.grosor;
  }
  if (paseContornos?.uniforms?.uColorContorno) {
    paseContornos.uniforms.uColorContorno.value.setHex(0x1C1F24);
  }
}
