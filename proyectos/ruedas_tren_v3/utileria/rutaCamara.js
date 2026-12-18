import { easing, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL } from './paletaTren.js';

/**
 * Coordenadas coherentes de las 5 estaciones permanentes dentro de UN SOLO MUNDO CONTINUO.
 * Separadas para cero invasión visual y encuadradas con margen en 9:16 (720×1280, FOV 34°).
 */
export const EST = {
  MESA_X: -20.5,   // Mesa de laboratorio con las 2 pistas de vasos desechables (A boca vs B fondo)
  AUTO_X: -10.5,   // Carretera asfaltada con Auto 3D y diferencial trasero hacia +Z
  RECTA_X: 0.0,    // Vía recta Vignoles + Par montado de estudio + Andén de estación
  CURVA_X: 13.0,   // Vía curva Vignoles real (tope 0.42 exacto) + Locomotora 500 ton
  BALA_X: 26.5,    // Viaducto elevado moderno + Tren Bala Shinkansen 300 km/h
};

const XM = EST.MESA_X;
const XA = EST.AUTO_X;
const XR = EST.RECTA_X;
const XC = EST.CURVA_X;
const XB = EST.BALA_X;
const RX_DER = XR + TROCHA * 0.5;

/**
 * Pose inicial absoluta del video (t = 0.00 s en beat_01):
 * plano general amplio viendo TODA la locomotora en la vía curva con aire lateral y superior.
 */
export const POSE_INICIAL = {
  pos: [XC + 11.4, 5.4, 14.2],
  obj: [XC - 0.6, 2.2, 0.2],
};

/**
 * Cada beat N (1..24) define:
 * - `llegada`: a dónde llega el travelling fluido desde `fin(beat N-1)` en [0..tViaje]
 * - `fin`: hacia dónde continúa el dolly/órbita viva sobre el sujeto en [tViaje..1.0]
 * - `arcoY` (opcional): elevación parabólica de grúa (0 en inicio y fin del travelling) para saltar por arriba de trenes/estructuras!
 * REGLA DURA DE CERO CORTES: el punto `inicio` de beat N es EXACTAMENTE el punto `fin` de beat N-1!
 */
export const TRAMOS_CAMARA = {
  // 01: Plano heroico completo de locomotora en curva -> dolly moderado al bogie delantero en rayos X (rueda completa visible!)
  1: {
    tViaje: 0.42,
    llegada: { pos: [XC + 10.0, 4.4, 11.8], obj: [XC - 0.4, 2.0, 0.4] },
    fin: { pos: [XC + 6.4, 2.4, 8.2], obj: [XC - 0.1, 1.45, 0.7] },
  },
  // 02: Travelling al detalle derecho + contexto completo de rueda y vía recta mostrando hueco libre (cota 6-10 mm)
  2: {
    tViaje: 0.24,
    arcoY: 1.6,
    llegada: { pos: [RX_DER - 0.35, 1.72, 7.6], obj: [RX_DER - 0.12, ALTURA_TOPE_RIEL + 0.56, 0.0] },
    fin: { pos: [RX_DER - 0.25, 1.56, 6.6], obj: [RX_DER - 0.12, ALTURA_TOPE_RIEL + 0.54, 0.0] },
  },
  // 03: Viaje en arco rápido al Auto completo (ya visible desde 10%) y regreso viendo AMBAS ruedas del eje sólido!
  3: {
    subTramos: [
      { p: 0.12, pos: [XA + 3.4, 3.3, 8.8], obj: [XA, 0.95, 0.1] },
      { p: 0.44, pos: [XA + 2.6, 2.8, 7.8], obj: [XA, 0.90, 0.2] },
      { p: 0.62, pos: [XR + 0.6, 2.75, 9.6], obj: [XR, 1.00, 0.0] },
      { p: 1.00, pos: [XR + 0.0, 2.35, 8.8], obj: [XR, 0.96, 0.0] },
    ],
  },
  // 04: Órbita fluida desde frente amplio hacia 3/4 izquierdo viendo AMBAS ruedas y marcas radiales completas
  4: {
    tViaje: 0.22,
    llegada: { pos: [XR - 5.4, 3.6, 8.2], obj: [XR, 1.15, 0.1] },
    fin: { pos: [XR - 6.2, 3.7, 7.6], obj: [XR, 1.15, 0.6] },
  },
  // 05: Grúa ascendente amplia hacia cenital completo de la curva (se ve toda la curva sin cortes!)
  5: {
    tViaje: 0.24,
    llegada: { pos: [XC - 1.1, 25.0, -1.0], obj: [XC - 1.1, 0.2, -1.0] },
    fin: { pos: [XC - 1.1, 22.8, -0.8], obj: [XC - 1.1, 0.2, -0.8] },
  },
  // 06: Descenso en grúa a 3/4 cómodo siguiendo el par cilíndrico plano descarrilando sobre la vía curva
  6: {
    tViaje: 0.24,
    llegada: { pos: [XC + 6.8, 5.8, 9.8], obj: [XC - 0.8, 1.25, -0.8] },
    fin: { pos: [XC + 5.6, 4.6, 8.6], obj: [XC - 0.5, 1.15, -0.2] },
  },
  // 07: Travelling panorámico en arco alto sobre la pradera hacia la mesa (ve los 2 vasos completos con aire a ambos lados!)
  7: {
    tViaje: 0.24,
    arcoY: 2.2,
    llegada: { pos: [XM - 1.25, 3.6, 9.2], obj: [XM - 1.25, 0.85, 0.0] },
    fin: { pos: [XM - 1.25, 3.0, 8.4], obj: [XM - 1.25, 0.82, 0.1] },
  },
  // 08: Travelling alto al corte transversal CAD 1:20 (sube la rueda y el riel claramente encima de subtítulos)
  8: {
    tViaje: 0.20,
    arcoY: 1.8,
    llegada: { pos: [RX_DER - 0.08, 1.30, 6.7], obj: [RX_DER - 0.08, ALTURA_TOPE_RIEL + 0.40, 0.0] },
    fin: { pos: [RX_DER - 0.08, 1.24, 6.0], obj: [RX_DER - 0.08, ALTURA_TOPE_RIEL + 0.40, 0.0] },
  },
  // 09: Órbita 3/4 derecha de la rueda completa + riel comparando lado interior vs exterior sin recortar
  9: {
    tViaje: 0.22,
    llegada: { pos: [RX_DER + 3.4, 2.6, 5.5], obj: [RX_DER - 0.10, ALTURA_TOPE_RIEL + 0.44, 0.1] },
    fin: { pos: [RX_DER + 2.9, 2.3, 4.9], obj: [RX_DER - 0.10, ALTURA_TOPE_RIEL + 0.44, 0.3] },
  },
  // 10: Retroceso amplio al frente del par montado viendo AMBAS ruedas + ambos rieles moverse +1 cm a la derecha!
  10: {
    tViaje: 0.22,
    llegada: { pos: [XR + 0.0, 2.5, 9.2], obj: [XR, 1.05, 0.2] },
    fin: { pos: [XR + 0.0, 2.35, 8.6], obj: [XR, 1.02, 0.0] },
  },
  // 11: Dolly frontal equilibrado viendo AMBAS ruedas cortadas en CAD + AMBAS cotas (RADIO MENOR izq vs RADIO MAYOR der)
  11: {
    tViaje: 0.20,
    llegada: { pos: [XR + 0.0, 1.95, 8.8], obj: [XR, 1.00, 0.0] },
    fin: { pos: [XR + 0.0, 1.85, 8.2], obj: [XR, 0.98, 0.0] },
  },
  // 12: Travelling en arco limpio hacia la Locomotora completa en curva detrás del panel CTA Facebook
  12: {
    tViaje: 0.24,
    arcoY: 1.8,
    llegada: { pos: [XC + 10.6, 5.4, 12.6], obj: [XC - 0.4, 1.8, 0.2] },
    fin: { pos: [XC + 9.4, 4.9, 11.4], obj: [XC - 0.3, 1.7, 0.5] },
  },
  // 13: Ángulo 3/4 elevado en perspectiva viendo volumen cónico, eje y flechas desiguales (distinto a beat_16 cenital!)
  13: {
    tViaje: 0.20,
    arcoY: 1.6,
    llegada: { pos: [XR + 4.8, 5.2, 7.6], obj: [XR, 0.85, 0.2] },
    fin: { pos: [XR + 4.0, 4.6, 8.6], obj: [XR, 0.85, 0.8] },
  },
  // 14: Descenso en grúa a plano general 3/4 amplio viendo TODA la locomotora centrándose sin sensores en vía recta
  14: {
    tViaje: 0.24,
    llegada: { pos: [XR + 9.2, 5.0, 11.6], obj: [XR, 1.65, -0.6] },
    fin: { pos: [XR + 8.4, 4.5, 12.2], obj: [XR, 1.65, 0.4] },
  },
  // 15: Travelling amplio hacia la Locomotora en rayos X en curva viendo bogie completo empujado hacia afuera
  15: {
    tViaje: 0.24,
    arcoY: 1.4,
    llegada: { pos: [XC + 8.6, 4.8, 9.6], obj: [XC - 0.5, 1.55, 0.2] },
    fin: { pos: [XC + 7.6, 4.3, 10.2], obj: [XC - 0.4, 1.50, 0.8] },
  },
  // 16: Vuelo en grúa POR ENCIMA de la locomotora (arcoY = 3.2 -> nunca choca la pared del vagón!) hacia cenital vía recta
  16: {
    tViaje: 0.24,
    arcoY: 3.4,
    llegada: { pos: [XR + 0.0, 10.8, 3.0], obj: [XR, 0.45, -1.0] },
    fin: { pos: [XR + 0.0, 10.2, 5.8], obj: [XR, 0.45, 1.4] },
  },
  // 17: Travelling rápido hacia el Viaducto encuadrando TODO el Tren Bala (nariz cónica completa + ruedas visibles!)
  17: {
    tViaje: 0.16,
    arcoY: 1.8,
    llegada: { pos: [XB - 11.4, 4.4, 15.8], obj: [XB, 1.40, 1.2] },
    fin: { pos: [XB - 10.2, 3.9, 14.6], obj: [XB, 1.40, 1.7] },
  },
  // 18: Travelling en arco sobre vía recta hacia corte CAD claro de la pestaña vertical roja (encima de subtítulos)
  18: {
    tViaje: 0.18,
    arcoY: 2.4,
    llegada: { pos: [RX_DER - 0.14, 1.30, 6.7], obj: [RX_DER - 0.14, ALTURA_TOPE_RIEL + 0.40, 0.0] },
    fin: { pos: [RX_DER - 0.14, 1.24, 6.0], obj: [RX_DER - 0.14, ALTURA_TOPE_RIEL + 0.40, 0.0] },
  },
  // 19: Órbita rasante equilibrada acotando la holgura de 6 a 10 mm entre pestaña roja y cabeza del riel
  19: {
    tViaje: 0.20,
    llegada: { pos: [RX_DER - 0.45, 1.62, 7.2], obj: [RX_DER - 0.12, ALTURA_TOPE_RIEL + 0.42, 0.1] },
    fin: { pos: [RX_DER + 0.36, 1.40, 6.3], obj: [RX_DER - 0.12, ALTURA_TOPE_RIEL + 0.42, 0.4] },
  },
  // 20: Travelling fluido hacia la Locomotora en rayos X en curva (bogie delantero completo visible recibiendo viento)
  20: {
    tViaje: 0.18,
    arcoY: 2.0,
    llegada: { pos: [XC + 8.4, 4.8, 9.2], obj: [XC - 0.4, 1.45, 0.2] },
    fin: { pos: [XC + 7.4, 4.3, 9.8], obj: [XC - 0.3, 1.40, 0.7] },
  },
  // 21: Travelling POR ENCIMA de la locomotora (arcoY = 3.8) al macro del andén y roce pestaña-riel
  21: {
    tViaje: 0.18,
    arcoY: 3.8,
    llegada: { pos: [RX_DER + 3.2, 2.1, 6.0], obj: [RX_DER - 0.10, ALTURA_TOPE_RIEL + 0.44, 0.0] },
    fin: { pos: [RX_DER + 2.6, 1.88, 5.4], obj: [RX_DER - 0.10, ALTURA_TOPE_RIEL + 0.44, 0.4] },
  },
  // 22: Grúa en retroceso amplio revelando TODA la locomotora ensamblada sobre vía recta sin recortar nariz ni cola
  22: {
    tViaje: 0.20,
    llegada: { pos: [XR + 9.2, 4.8, 11.2], obj: [XR, 1.70, 0.0] },
    fin: { pos: [XR + 12.2, 6.1, 14.8], obj: [XR, 1.75, 0.5] },
  },
  // 23: Travelling rápido en arco panorámico a la mesa encuadrando AMBAS parejas de vasos completas (A izq y B der)
  23: {
    tViaje: 0.18,
    arcoY: 2.6,
    llegada: { pos: [XM + 0.0, 8.0, 15.2], obj: [XM, 0.65, 0.1] },
    fin: { pos: [XM + 0.0, 7.2, 14.0], obj: [XM, 0.65, 0.2] },
  },
  // 24: Gran travelling triunfal en arco alto hacia TODA la Locomotora + personaje celebrando limpio debajo del titular
  24: {
    tViaje: 0.24,
    arcoY: 3.0,
    llegada: { pos: [XC + 12.6, 6.8, 15.6], obj: [XC - 0.5, 2.75, 0.2] },
    fin: { pos: [XC + 11.0, 6.1, 14.2], obj: [XC - 0.4, 2.65, 0.6] },
  },
};

function poseFinalDe(n) {
  if (n <= 0) return POSE_INICIAL;
  const t = TRAMOS_CAMARA[n];
  if (t.subTramos) return t.subTramos[t.subTramos.length - 1];
  return t.fin;
}

function interpolarPoses(a, b, q) {
  return {
    pos: [mezclar(a.pos[0], b.pos[0], q), mezclar(a.pos[1], b.pos[1], q), mezclar(a.pos[2], b.pos[2], q)],
    obj: [mezclar(a.obj[0], b.obj[0], q), mezclar(a.obj[1], b.obj[1], q), mezclar(a.obj[2], b.obj[2], q)],
  };
}

/**
 * Aplica cámara en plano secuencia 100 % continuo (0 cortes en todo el video).
 * Garantiza empalme matemático exacto en progreso = 0 (=== fin beat N-1) y progreso = 1 (=== inicio beat N+1).
 */
export function aplicarCamaraSecuencia(ctx, numBeat, progreso, {
  deriva = 0.05,
  sacudida = 0,
} = {}) {
  const pClamped = Math.max(0, Math.min(1, Number(progreso) || 0));
  const inicio = poseFinalDe(numBeat - 1);
  const tramo = TRAMOS_CAMARA[numBeat];

  let res;
  if (tramo.subTramos) {
    let prev = { p: 0, pos: inicio.pos, obj: inicio.obj };
    res = tramo.subTramos[tramo.subTramos.length - 1];
    for (const seg of tramo.subTramos) {
      if (pClamped <= seg.p) {
        const uSeg = (pClamped - prev.p) / Math.max(1e-4, seg.p - prev.p);
        const q = easing.easeInOutCubic(uSeg);
        res = interpolarPoses(prev, seg, q);
        // Pequeño arco de grúa en vuelos laterales largos para evitar atravesar trenes o postes
        if (Math.abs(seg.pos[0] - prev.pos[0]) > 4.0) {
          res.pos[1] += Math.sin(uSeg * Math.PI) * 1.8;
        }
        break;
      }
      prev = seg;
    }
  } else {
    const tV = tramo.tViaje ?? 0.24;
    if (pClamped <= tV) {
      const uViaje = pClamped / Math.max(1e-4, tV);
      const q = easing.easeInOutCubic(uViaje);
      res = interpolarPoses(inicio, tramo.llegada, q);
      if (tramo.arcoY) {
        res.pos[1] += Math.sin(uViaje * Math.PI) * tramo.arcoY;
      }
    } else {
      const u = (pClamped - tV) / Math.max(1e-4, 1 - tV);
      const q = 0.5 - 0.5 * Math.cos(Math.PI * u);
      res = interpolarPoses(tramo.llegada, tramo.fin, q);
    }
  }

  // Envolvente exacta = 0 en p=0 y p=1 para garantizar 0 saltos entre beats
  const env = Math.sin(pClamped * Math.PI);
  const dx = sacudida ? Math.sin(ctx.tGlobal * 42) * sacudida * env : 0;
  const dy = sacudida ? Math.cos(ctx.tGlobal * 37) * sacudida * 0.55 * env : 0;

  ctx.camaraRig.posicion.set(res.pos[0] + dx, res.pos[1] + dy, res.pos[2]);
  ctx.camaraRig.objetivo.set(res.obj[0], res.obj[1], res.obj[2]);
  ctx.camaraRig.zoom = 1.0;
  if (deriva > 0) {
    ctx.camaraRig.derivaSutil(ctx.tGlobal, deriva * env);
  }
}
