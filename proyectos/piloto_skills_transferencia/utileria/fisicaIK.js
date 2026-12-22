import * as THREE from 'three';

const EJE_ABAJO = new THREE.Vector3(0, -1, 0);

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
  if (ejeFlexion.lengthSq() < 1e-5) ejeFlexion.set(0, 0, 1);
  ejeFlexion.normalize();

  const articulacionMedia = origen
    .clone()
    .addScaledVector(dir, L1 * cosAlpha)
    .addScaledVector(ejeFlexion, L1 * sinAlpha);

  return {
    articulacionMedia,
    extremoFinal,
    clamped: distCruda > maxDist,
    errorM: Math.max(0, distCruda - maxDist),
  };
}

export function orientarHuesoHacia(pivote, origenLocal, destinoLocal) {
  const dir = destinoLocal.clone().sub(origenLocal);
  if (dir.lengthSq() < 1e-8) return;
  pivote.quaternion.setFromUnitVectors(EJE_ABAJO, dir.normalize());
}

export function validarAlcanceIK(etiqueta, origenHombroMundo, objetivoMundo, L1, L2) {
  const d = origenHombroMundo.distanceTo(objetivoMundo);
  const maxSeguro = (L1 + L2) * 0.96;
  if (d > maxSeguro) {
    console.warn(`[IK-ALCANCE] ${etiqueta}: dist=${d.toFixed(3)}m > max=${maxSeguro.toFixed(3)}m`);
    return false;
  }
  return true;
}

export function asignarManosSinCruce(rootGroup, pA, pB) {
  rootGroup.updateMatrixWorld(true);
  const qMundo = new THREE.Quaternion();
  rootGroup.getWorldQuaternion(qMundo);
  const dirIzqPersonaje = new THREE.Vector3(1, 0, 0).applyQuaternion(qMundo);
  const delta = pA.clone().sub(pB);
  return delta.dot(dirIzqPersonaje) >= 0
    ? { manoIzq: pA, manoDer: pB }
    : { manoIzq: pB, manoDer: pA };
}
