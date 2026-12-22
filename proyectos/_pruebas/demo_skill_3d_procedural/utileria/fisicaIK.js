// Solver analítico de Cinemática Inversa (IK) de 2 huesos y curvas de física acoplada (v4)
import * as THREE from 'three';

const EJE_ABAJO = new THREE.Vector3(0, -1, 0);

/**
 * Resuelve la articulación intermedia (codo o rodilla) con Ley de los Cosenos.
 */
export function resolverIK2Huesos(origen, objetivo, L1, L2, poleDir) {
  const vec = objetivo.clone().sub(origen);
  const distCruda = vec.length();
  const minDist = Math.abs(L1 - L2) + 0.015;
  const maxDist = (L1 + L2) * 0.992;
  const d = THREE.MathUtils.clamp(distCruda, minDist, maxDist);

  const dir = distCruda > 1e-5 ? vec.normalize() : new THREE.Vector3(0, -1, 0);
  const extremoFinal = origen.clone().addScaledVector(dir, d);

  const cosAlpha = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  const ejeFlexion = poleDir.clone().addScaledVector(dir, -poleDir.dot(dir));
  if (ejeFlexion.lengthSq() < 1e-5) {
    ejeFlexion.set(0, 0, 1);
  }
  ejeFlexion.normalize();

  const articulacionMedia = origen
    .clone()
    .addScaledVector(dir, L1 * cosAlpha)
    .addScaledVector(ejeFlexion, L1 * sinAlpha);

  return { articulacionMedia, extremoFinal };
}

/**
 * Orienta un pivote cuyo hueso crece en -Y hacia `destinoLocal` (en espacio del padre).
 */
export function orientarHuesoHacia(pivote, origenLocal, destinoLocal) {
  const dir = destinoLocal.clone().sub(origenLocal);
  if (dir.lengthSq() < 1e-8) return;
  dir.normalize();
  pivote.quaternion.setFromUnitVectors(EJE_ABAJO, dir);
}

/**
 * Curva física acoplada de bombeo hidráulico:
 * En cada ciclo: 0..0.48 baja palanca y sube el auto 1/N; 0.48..1.0 sube palanca y el auto queda fijo.
 */
export function curvaBombeoHidraulico(t, tIni, tFin, ciclos = 4) {
  if (t <= tIni) return { progresoElevacion: 0, anguloPalanca: 0.55 };
  if (t >= tFin) return { progresoElevacion: 1, anguloPalanca: 0.55 };

  const u = (t - tIni) / (tFin - tIni);
  const total = u * ciclos;
  const idx = Math.floor(total);
  const fase = total - idx;

  let aporteCiclo = 0;
  let anguloPalanca = 0.55;

  if (fase < 0.48) {
    const fBaja = fase / 0.48;
    const ease = fBaja * fBaja * (3 - 2 * fBaja);
    aporteCiclo = ease;
    anguloPalanca = THREE.MathUtils.lerp(0.58, 0.14, ease);
  } else {
    const fSube = (fase - 0.48) / 0.52;
    const ease = fSube * fSube * (3 - 2 * fSube);
    aporteCiclo = 1.0;
    anguloPalanca = THREE.MathUtils.lerp(0.14, 0.58, ease);
  }

  return {
    progresoElevacion: THREE.MathUtils.clamp((idx + aporteCiclo) / ciclos, 0, 1),
    anguloPalanca,
  };
}
