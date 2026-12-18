import * as THREE from 'three';
import { crearMaterialToon } from '@motor/materiales.js';

const EJE_Y = new THREE.Vector3(0, 1, 0);

/**
 * Flecha 3D estilizada de precisión técnica (fina, proporcionada, sin tapar geometría).
 * - calibre 'macro': radio 0.013, punta 0.085 (ideal para cortes CAD, 6-10 mm, pendiente 1:20)
 * - calibre 'escena': radio 0.024, punta 0.14 (ideal para planos medios/generales)
 */
export function crearFlechaPrecision({
  colorHex = 0x1e73be,
  calibre = 'macro',
  nombre = 'flecha_precision',
} = {}) {
  const esMacro = calibre === 'macro';
  const radioTallo = esMacro ? 0.013 : 0.023;
  const radioPunta = esMacro ? 0.036 : 0.058;
  const largoPunta = esMacro ? 0.088 : 0.145;
  const radioAncla = esMacro ? 0.022 : 0.034;

  const grupo = new THREE.Group();
  grupo.name = nombre;
  grupo.visible = false;

  const mat = crearMaterialToon(colorHex);
  const matBorde = new THREE.MeshBasicMaterial({ color: 0x141414, side: THREE.BackSide });

  const geoTallo = new THREE.CylinderGeometry(radioTallo, radioTallo, 1, 14);
  geoTallo.translate(0, 0.5, 0);
  const tallo = new THREE.Mesh(geoTallo, mat);
  tallo.userData.sinContorno = true;

  const geoPunta = new THREE.ConeGeometry(radioPunta, largoPunta, 16);
  geoPunta.translate(0, largoPunta * 0.5, 0);
  const punta = new THREE.Mesh(geoPunta, mat);
  punta.userData.sinContorno = true;

  // Silueta tinta fina detrás de la punta para lectura nítida sin engrosar el tallo
  const puntaInk = new THREE.Mesh(geoPunta, matBorde);
  puntaInk.scale.set(1.16, 1.05, 1.16);
  puntaInk.userData.sinContorno = true;
  punta.add(puntaInk);

  const puntoOrigen = new THREE.Mesh(new THREE.SphereGeometry(radioAncla, 12, 10), mat);
  puntoOrigen.userData.sinContorno = true;

  grupo.add(tallo, punta, puntoOrigen);

  const vIni = new THREE.Vector3();
  const vFin = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  function actualizar(desde, hasta, escala = 1) {
    const s = Math.max(0, Math.min(1, Number(escala) || 0));
    if (s <= 0.015) {
      grupo.visible = false;
      return;
    }
    vIni.set(desde.x, desde.y, desde.z);
    vFin.set(hasta.x, hasta.y, hasta.z);
    dir.subVectors(vFin, vIni);
    const distTotal = dir.length();
    if (distTotal < 0.02) {
      grupo.visible = false;
      return;
    }

    grupo.visible = true;
    const distActual = distTotal * s;
    const dirNorm = dir.clone().divideScalar(distTotal);
    quat.setFromUnitVectors(EJE_Y, dirNorm);

    grupo.position.copy(vIni);
    grupo.quaternion.copy(quat);

    const pLen = Math.min(largoPunta, distActual * 0.45);
    const tLen = Math.max(0.005, distActual - pLen);

    tallo.scale.set(1, tLen, 1);
    punta.position.set(0, tLen, 0);
    punta.scale.set(pLen / largoPunta, pLen / largoPunta, pLen / largoPunta);
    puntoOrigen.scale.setScalar(s);
  }

  function ocultar() {
    grupo.visible = false;
  }

  return { grupo, actualizar, ocultar };
}

/**
 * Cota CAD de doble punta (<--->) con topes perpendiculares exactos en ambos extremos.
 * Perfecta para medir radios (R MAYOR vs R MENOR), holgura (6-10 mm) y diámetros con precisión milimétrica.
 */
export function crearCotaCAD({
  colorHex = 0x1e73be,
  calibre = 'macro',
  nombre = 'cota_cad',
} = {}) {
  const esMacro = calibre === 'macro';
  const radioTallo = esMacro ? 0.011 : 0.019;
  const radioPunta = esMacro ? 0.030 : 0.048;
  const largoPunta = esMacro ? 0.072 : 0.115;
  const largoTope = esMacro ? 0.11 : 0.18;

  const grupo = new THREE.Group();
  grupo.name = nombre;
  grupo.visible = false;

  const mat = crearMaterialToon(colorHex);
  const geoTallo = new THREE.CylinderGeometry(radioTallo, radioTallo, 1, 12);
  geoTallo.translate(0, 0.5, 0);
  const tallo = new THREE.Mesh(geoTallo, mat);
  tallo.userData.sinContorno = true;

  const geoPunta = new THREE.ConeGeometry(radioPunta, largoPunta, 14);
  const puntaA = new THREE.Mesh(geoPunta, mat);
  puntaA.rotation.x = Math.PI; // apunta hacia -Y (origen)
  puntaA.userData.sinContorno = true;

  const puntaB = new THREE.Mesh(geoPunta, mat);
  puntaB.userData.sinContorno = true; // apunta hacia +Y (destino)

  const geoTope = new THREE.BoxGeometry(largoTope, radioTallo * 1.4, radioTallo * 1.4);
  const topeA = new THREE.Mesh(geoTope, mat);
  const topeB = new THREE.Mesh(geoTope, mat);
  topeA.userData.sinContorno = true;
  topeB.userData.sinContorno = true;

  grupo.add(tallo, puntaA, puntaB, topeA, topeB);

  const vIni = new THREE.Vector3();
  const vFin = new THREE.Vector3();
  const vMed = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  function actualizar(desde, hasta, escala = 1) {
    const s = Math.max(0, Math.min(1, Number(escala) || 0));
    if (s <= 0.015) {
      grupo.visible = false;
      return;
    }
    vIni.set(desde.x, desde.y, desde.z);
    vFin.set(hasta.x, hasta.y, hasta.z);
    dir.subVectors(vFin, vIni);
    const distTotal = dir.length();
    if (distTotal < 0.03) {
      grupo.visible = false;
      return;
    }

    grupo.visible = true;
    // Se expande simétricamente desde el centro hacia ambos extremos exactos
    vMed.addVectors(vIni, vFin).multiplyScalar(0.5);
    const mitad = distTotal * 0.5 * s;
    const dirNorm = dir.clone().divideScalar(distTotal);
    quat.setFromUnitVectors(EJE_Y, dirNorm);

    grupo.position.copy(vMed).addScaledVector(dirNorm, -mitad);
    grupo.quaternion.copy(quat);

    const len = mitad * 2;
    const pLen = Math.min(largoPunta, len * 0.34);
    const tLen = Math.max(0.004, len - pLen * 2);

    tallo.position.set(0, pLen, 0);
    tallo.scale.set(1, tLen, 1);

    puntaA.position.set(0, pLen * 0.5, 0);
    puntaA.scale.setScalar(pLen / largoPunta);
    puntaB.position.set(0, len - pLen * 0.5, 0);
    puntaB.scale.setScalar(pLen / largoPunta);

    topeA.position.set(0, 0, 0);
    topeB.position.set(0, len, 0);
  }

  function ocultar() {
    grupo.visible = false;
  }

  return { grupo, actualizar, ocultar };
}
