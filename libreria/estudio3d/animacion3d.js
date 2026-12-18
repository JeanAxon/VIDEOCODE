// ============================================================================
// libreria/estudio3d/animacion3d.js
// Animación procedimental y física determinista para objetos 3D en Three.js
// 100% determinista: sin estado acumulado por frame, cero Math.random/Date.now
// ============================================================================

import * as THREE from 'three';
import { lim, mezcla, curvas, squashStretch } from './nucleo.js';

const EJE_ARRIBA = new THREE.Vector3(0, 1, 0);
const EJE_Z = new THREE.Vector3(0, 0, 1);

function extraerVec3(valor, defecto = [0, 0, 0]) {
  if (!valor) return [defecto[0], defecto[1], defecto[2]];
  if (Array.isArray(valor)) {
    return [
      Number.isFinite(valor[0]) ? valor[0] : defecto[0],
      Number.isFinite(valor[1]) ? valor[1] : defecto[1],
      Number.isFinite(valor[2]) ? valor[2] : defecto[2],
    ];
  }
  return [
    Number.isFinite(valor.x) ? valor.x : defecto[0],
    Number.isFinite(valor.y) ? valor.y : defecto[1],
    Number.isFinite(valor.z) ? valor.z : defecto[2],
  ];
}

// ============================================================================
// 1. animarEnCurva
// ============================================================================

/**
 * Posiciona y orienta suavemente un objeto 3D a lo largo de una curva Three.js
 * (como CatmullRomCurve3), soportando desfase normal e inclinación (peralte).
 */
export function animarEnCurva(
  obj3D,
  curvaTHREE,
  u,
  { desfaseNormal = 0.5, inclinacion = 0, planoXY = true } = {}
) {
  if (!obj3D || !curvaTHREE || typeof curvaTHREE.getPointAt !== 'function') {
    return null;
  }

  const uSeguro = lim(Number(u) || 0, 0, 1);
  const punto = curvaTHREE.getPointAt(uSeguro);
  const tangente = curvaTHREE.getTangentAt(uSeguro).normalize();
  const normal = new THREE.Vector3();

  if (planoXY) {
    // Normal en el plano XY perpendicular a la tangente (apuntando hacia "arriba" de la pista)
    normal.set(-tangente.y, tangente.x, 0);
    if (normal.lengthSq() < 1e-6) {
      normal.set(0, 1, 0);
    } else {
      normal.normalize();
    }

    obj3D.position.set(
      punto.x + normal.x * desfaseNormal,
      punto.y + normal.y * desfaseNormal,
      punto.z
    );

    const anguloZ = Math.atan2(tangente.y, tangente.x);
    obj3D.rotation.set(inclinacion, 0, anguloZ);
  } else {
    // Marco estable en 3D libre (evita giros bruscos cerca de la vertical)
    const refArriba = Math.abs(tangente.dot(EJE_ARRIBA)) > 0.98 ? EJE_Z : EJE_ARRIBA;
    const binormal = new THREE.Vector3().crossVectors(tangente, refArriba).normalize();
    normal.crossVectors(binormal, tangente).normalize();

    obj3D.position.copy(punto).addScaledVector(normal, desfaseNormal);

    // Base ortonormal: +X avanza con la tangente, +Y sigue la normal, +Z es la binormal
    const matriz = new THREE.Matrix4().makeBasis(tangente, normal, binormal);
    const quat = new THREE.Quaternion().setFromRotationMatrix(matriz);

    if (inclinacion !== 0) {
      const qPeralte = new THREE.Quaternion().setFromAxisAngle(tangente, inclinacion);
      quat.premultiply(qPeralte);
    }
    obj3D.quaternion.copy(quat);
  }

  return { posicion: obj3D.position, tangente, normal };
}

// ============================================================================
// 2. fisicaProyectil
// ============================================================================

/**
 * Trayectoria parabólica analítica 100% determinista con rotación en 3 ejes
 * y colisión/rebote amortiguado contra sueloY (ideal para vuelcos, escombros y objetos lanzados).
 */
export function fisicaProyectil(
  obj3D,
  {
    origen = [0, 0, 0],
    velocidad = [0, 8, 0],
    gravedad = 12,
    giro = [4, 2, 5],
    t = 0,
    sueloY = 0,
  } = {}
) {
  if (!obj3D) return null;

  const [ox, oy, oz] = extraerVec3(origen, [0, 0, 0]);
  const [vx, vy, vz] = extraerVec3(velocidad, [0, 8, 0]);
  const [gx, gy, gz] = extraerVec3(giro, [4, 2, 5]);
  const g = Math.max(0.001, Number(gravedad) || 12);
  const tiempo = Math.max(0, Number(t) || 0);

  // Altura inicial por encima del suelo
  const h0 = Math.max(0, oy - sueloY);
  // Instante analítico exacto del primer impacto con sueloY
  const disc = vy * vy + 2 * g * h0;
  const tImpacto = (vy + Math.sqrt(Math.max(0, disc))) / g;

  let x;
  let y;
  let z;
  let tGiro;
  let enSuelo = false;

  if (tiempo <= tImpacto) {
    // Vuelo parabólico libre
    x = ox + vx * tiempo;
    y = oy + vy * tiempo - 0.5 * g * tiempo * tiempo;
    z = oz + vz * tiempo;
    tGiro = tiempo;
  } else {
    // Post-impacto: pequeño rebote elástico amortiguado + deslizamiento con fricción
    const dt1 = tiempo - tImpacto;
    const xImp = ox + vx * tImpacto;
    const zImp = oz + vz * tImpacto;
    const vyImpacto = Math.abs(vy - g * tImpacto);
    const restitucion = 0.28;
    const vyRebote = vyImpacto * restitucion;
    const durRebote = (2 * vyRebote) / g;

    if (dt1 < durRebote && durRebote > 0.04) {
      x = xImp + vx * 0.62 * dt1;
      y = sueloY + Math.max(0, vyRebote * dt1 - 0.5 * g * dt1 * dt1);
      z = zImp + vz * 0.62 * dt1;
      tGiro = tImpacto + dt1 * 0.55;
    } else {
      enSuelo = true;
      const dtSuelo = Math.max(0, dt1 - durRebote);
      const xR = xImp + vx * 0.62 * durRebote;
      const zR = zImp + vz * 0.62 * durRebote;
      // Deslizamiento desacelerado exponencialmente hasta detenerse
      const factorFriccion = (1 - Math.exp(-3.6 * dtSuelo)) / 3.6;
      x = xR + vx * 0.38 * factorFriccion;
      y = sueloY;
      z = zR + vz * 0.38 * factorFriccion;
      tGiro = tImpacto + durRebote * 0.55 + factorFriccion * 0.25;
    }
  }

  obj3D.position.set(x, Math.max(sueloY, y), z);
  obj3D.rotation.set(gx * tGiro, gy * tGiro, gz * tGiro);

  return { posicion: obj3D.position, enSuelo, tImpacto };
}

// ============================================================================
// 3. animarResorte
// ============================================================================

/**
 * Oscilador armónico amortiguado analítico (sin estado previo).
 * Retorna el valor interpolado desde valorInicio hacia valorObjetivo en el tiempo t >= 0.
 */
export function animarResorte(
  valorInicio,
  valorObjetivo,
  t,
  { rigidez = 180, amortiguacion = 14 } = {}
) {
  const tiempo = Math.max(0, Number(t) || 0);
  if (tiempo <= 0) return valorInicio;

  const factor = curvas && typeof curvas.resorte === 'function'
    ? curvas.resorte(tiempo, rigidez, amortiguacion)
    : (() => {
        const k = Math.max(1, Number(rigidez) || 180);
        const c = Math.max(0.1, Number(amortiguacion) || 14);
        const w0 = Math.sqrt(k);
        const zeta = c / (2 * w0);
        if (zeta < 1) {
          const wd = w0 * Math.sqrt(1 - zeta * zeta);
          const env = Math.exp(-zeta * w0 * tiempo);
          return 1 - env * (Math.cos(wd * tiempo) + ((zeta * w0) / wd) * Math.sin(wd * tiempo));
        }
        const env = Math.exp(-w0 * tiempo);
        return 1 - env * (1 + w0 * tiempo);
      })();

  return mezcla(valorInicio, valorObjetivo, factor);
}

// ============================================================================
// 4. animarReboteCaida
// ============================================================================

/**
 * Caída con gravedad, impacto en yFinal, rebotes decrecientes y squash & stretch elástico
 * preservando el volumen del objeto (estilo Pixar/cartoon 3D).
 */
export function animarReboteCaida(
  obj3D,
  progreso,
  { altura = 3.5, yFinal = 0, squash = 0.28, escalaBase = null } = {}
) {
  if (!obj3D) return null;

  const p = lim(Number(progreso) || 0, 0, 1);
  const ampSquash = lim(Number(squash) || 0.28, 0, 0.65);

  // Determinista ante scrub aleatorio: usa `escalaBase` explícita o `[1, 1, 1]` por defecto
  // sin capturar una escala ya deformada de un frame anterior.
  const baseResuelta = escalaBase
    ? extraerVec3(escalaBase, [1, 1, 1])
    : Array.isArray(obj3D.userData?._escalaBaseRebote)
      ? obj3D.userData._escalaBaseRebote
      : [1, 1, 1];

  let y = yFinal;
  let factorDeformacion = 0;

  if (p < 0.44) {
    // Tramo 1: Caída libre acelerada con estiramiento vertical (stretch)
    const u = p / 0.44;
    y = yFinal + altura * (1 - u * u);
    factorDeformacion = ampSquash * 0.72 * Math.sin(u * Math.PI * 0.85);
  } else if (p < 0.56) {
    // Tramo 2: Impacto principal en el suelo (squash máximo con rebote elástico)
    const u = (p - 0.44) / 0.12;
    y = yFinal;
    factorDeformacion = -ampSquash * Math.sin(u * Math.PI);
  } else if (p < 0.78) {
    // Tramo 3: Primer rebote parabólico (24% de la altura original)
    const u = (p - 0.56) / 0.22;
    y = yFinal + altura * 0.24 * 4 * u * (1 - u);
    // Estiramiento al despegar y al caer, ligeramente relajado en la cima
    const velRel = Math.abs(1 - 2 * u);
    factorDeformacion = ampSquash * 0.42 * velRel;
  } else if (p < 0.86) {
    // Tramo 4: Segundo impacto más suave
    const u = (p - 0.78) / 0.08;
    y = yFinal;
    factorDeformacion = -ampSquash * 0.48 * Math.sin(u * Math.PI);
  } else {
    // Tramo 5: Micro-rebote final y asentamiento elástico hacia escala neutra
    const u = (p - 0.86) / 0.14;
    const microSalto = u < 0.6 ? Math.sin((u / 0.6) * Math.PI) * altura * 0.045 : 0;
    y = yFinal + microSalto;
    factorDeformacion = ampSquash * 0.22 * Math.exp(-4.5 * u) * Math.sin(u * Math.PI * 2.5);
  }

  obj3D.position.y = y;
  const escalaRes = squashStretch(obj3D, factorDeformacion, { eje: 'y', escalaBase: baseResuelta });

  return { y, factorDeformacion, escala: escalaRes };
}

// ============================================================================
// 5. animarDeformacionEscala
// ============================================================================

/**
 * Deformación suave de escala en los 3 ejes desde `desde` hasta `hasta` usando la curva indicada.
 */
export function animarDeformacionEscala(
  obj3D,
  progreso,
  { desde = [1, 1, 1], hasta = [0.7, 1.3, 1], curva = curvas.smootherstep } = {}
) {
  if (!obj3D) return null;

  const p = lim(Number(progreso) || 0, 0, 1);
  const fn = typeof curva === 'function' ? curva : curvas.smootherstep;
  const k = fn(p);

  const [dx, dy, dz] = extraerVec3(desde, [1, 1, 1]);
  const [hx, hy, hz] = extraerVec3(hasta, [1, 1, 1]);

  obj3D.scale.set(
    mezcla(dx, hx, k),
    mezcla(dy, hy, k),
    mezcla(dz, hz, k)
  );

  return obj3D.scale;
}
