import * as THREE from 'three';
import { crearMaterialToon } from '@motor/materiales.js';

function crearMalla(geo, mat, { sombra = true, recibe = true, sinContorno = false } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = sombra;
  m.receiveShadow = recibe;
  if (sinContorno) m.userData.sinContorno = true;
  return m;
}

/**
 * Personaje 3D cel-shaded gracioso (dueño/maestro de obra con casco amarillo y overol)
 * que sale de la casa al terminarla, huye cómico en el temblor y celebra al final.
 */
export function crearPersonajeObra() {
  const grupo = new THREE.Group();
  grupo.name = 'personaje_obra';

  const matPiel = crearMaterialToon(0xF6C79C);
  const matCamisa = crearMaterialToon(0xE85A3F);
  const matOverol = crearMaterialToon(0x3B6EA5);
  const matBotas = crearMaterialToon(0x4A382B);
  const matCasco = crearMaterialToon(0xFFD147);
  const matBlanco = crearMaterialToon(0xFFFFFF);
  const matNegro = crearMaterialToon(0x1C1F24);
  const matBigote = crearMaterialToon(0x523624);

  const cuerpoGrupo = new THREE.Group();
  grupo.add(cuerpoGrupo);

  // Piernas con pivote en cadera
  const pivPiernaIzq = new THREE.Group();
  pivPiernaIzq.position.set(-0.11, 0.36, 0);
  const pIzq = crearMalla(new THREE.CylinderGeometry(0.065, 0.060, 0.30, 10), matOverol);
  pIzq.position.y = -0.15;
  const botaIzq = crearMalla(new THREE.BoxGeometry(0.13, 0.10, 0.20), matBotas);
  botaIzq.position.set(0, -0.31, 0.03);
  pivPiernaIzq.add(pIzq, botaIzq);

  const pivPiernaDer = new THREE.Group();
  pivPiernaDer.position.set(0.11, 0.36, 0);
  const pDer = crearMalla(new THREE.CylinderGeometry(0.065, 0.060, 0.30, 10), matOverol);
  pDer.position.y = -0.15;
  const botaDer = crearMalla(new THREE.BoxGeometry(0.13, 0.10, 0.20), matBotas);
  botaDer.position.set(0, -0.31, 0.03);
  pivPiernaDer.add(pDer, botaDer);

  // Torso rechoncho y simpático con overol + botones amarillos
  const torso = crearMalla(new THREE.CylinderGeometry(0.20, 0.23, 0.44, 14), matOverol);
  torso.position.y = 0.56;
  const pecho = crearMalla(new THREE.CylinderGeometry(0.195, 0.195, 0.18, 14), matCamisa);
  pecho.position.y = 0.72;
  const botonIzq = crearMalla(new THREE.SphereGeometry(0.025, 8, 8), matCasco, { sombra: false, sinContorno: true });
  botonIzq.position.set(-0.08, 0.64, 0.20);
  const botonDer = crearMalla(new THREE.SphereGeometry(0.025, 8, 8), matCasco, { sombra: false, sinContorno: true });
  botonDer.position.set(0.08, 0.64, 0.20);

  // Brazos articulados con manitas redondas
  const pivBrazoIzq = new THREE.Group();
  pivBrazoIzq.position.set(-0.24, 0.72, 0);
  const bIzq = crearMalla(new THREE.CylinderGeometry(0.052, 0.048, 0.32, 10), matCamisa);
  bIzq.position.y = -0.15;
  const manoIzq = crearMalla(new THREE.SphereGeometry(0.062, 10, 10), matPiel);
  manoIzq.position.y = -0.32;
  pivBrazoIzq.add(bIzq, manoIzq);

  const pivBrazoDer = new THREE.Group();
  pivBrazoDer.position.set(0.24, 0.72, 0);
  const bDer = crearMalla(new THREE.CylinderGeometry(0.052, 0.048, 0.32, 10), matCamisa);
  bDer.position.y = -0.15;
  const manoDer = crearMalla(new THREE.SphereGeometry(0.062, 10, 10), matPiel);
  manoDer.position.y = -0.32;
  pivBrazoDer.add(bDer, manoDer);

  // Cabeza grande caricaturesca + ojos expresivos + nariz + bigote + casco amarillo
  const cabezaGrupo = new THREE.Group();
  cabezaGrupo.position.set(0, 1.00, 0);

  const cabeza = crearMalla(new THREE.SphereGeometry(0.22, 16, 16), matPiel);
  const nariz = crearMalla(new THREE.SphereGeometry(0.048, 10, 10), matPiel, { sombra: false });
  nariz.position.set(0, -0.01, 0.22);

  // Ojos grandes caricaturescos (se agrandan en susto!)
  const ojosGrupo = new THREE.Group();
  const ojoIzq = crearMalla(new THREE.SphereGeometry(0.052, 10, 10), matBlanco, { sombra: false, sinContorno: true });
  ojoIzq.position.set(-0.078, 0.045, 0.185);
  const pupIzq = crearMalla(new THREE.SphereGeometry(0.025, 8, 8), matNegro, { sombra: false, sinContorno: true });
  pupIzq.position.set(-0.078, 0.045, 0.228);
  const ojoDer = crearMalla(new THREE.SphereGeometry(0.052, 10, 10), matBlanco, { sombra: false, sinContorno: true });
  ojoDer.position.set(0.078, 0.045, 0.185);
  const pupDer = crearMalla(new THREE.SphereGeometry(0.025, 8, 8), matNegro, { sombra: false, sinContorno: true });
  pupDer.position.set(0.078, 0.045, 0.228);
  ojosGrupo.add(ojoIzq, pupIzq, ojoDer, pupDer);

  // Bigote simpático + boca de susto (se muestra cuando susto > 0.4)
  const bigote = crearMalla(new THREE.BoxGeometry(0.16, 0.045, 0.05), matBigote, { sombra: false });
  bigote.position.set(0, -0.068, 0.205);
  const bocaSusto = crearMalla(new THREE.SphereGeometry(0.050, 10, 10), matNegro, { sombra: false, sinContorno: true });
  bocaSusto.scale.set(0.9, 1.35, 0.5);
  bocaSusto.position.set(0, -0.115, 0.20);
  bocaSusto.visible = false;

  // Casco de obra amarillo ligeramente sobredimensionado (salta gracioso en susto!)
  const cascoGrupo = new THREE.Group();
  cascoGrupo.position.set(0, 0.07, 0);
  const domoCasco = crearMalla(new THREE.SphereGeometry(0.245, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), matCasco);
  const visera = crearMalla(new THREE.CylinderGeometry(0.28, 0.29, 0.036, 16), matCasco);
  visera.position.set(0, 0.0, 0.035);
  const cresta = crearMalla(new THREE.BoxGeometry(0.075, 0.06, 0.34), matCasco);
  cresta.position.set(0, 0.22, 0);
  cascoGrupo.add(domoCasco, visera, cresta);

  cabezaGrupo.add(cabeza, nariz, ojosGrupo, bigote, bocaSusto, cascoGrupo);
  cuerpoGrupo.add(pivPiernaIzq, pivPiernaDer, torso, pecho, botonIzq, botonDer, pivBrazoIzq, pivBrazoDer, cabezaGrupo);

  function actualizar({
    visible = true,
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    faseCaminata = 0,
    amplitudPaso = 0,
    brazosArriba = 0,
    saludo = 0,
    susto = 0,
    salto = 0,
  } = {}) {
    grupo.visible = visible;
    if (!visible) return;

    const paso = Math.sin(faseCaminata) * amplitudPaso;
    const rebotePaso = Math.abs(Math.sin(faseCaminata)) * 0.07 * amplitudPaso;

    grupo.position.set(x, y + salto + rebotePaso, z);
    grupo.rotation.set(0, rotY, Math.sin(faseCaminata) * 0.08 * amplitudPaso);

    pivPiernaIzq.rotation.x = paso * 0.85;
    pivPiernaDer.rotation.x = -paso * 0.85;

    // Brazos: caminata natural, saludo alegre o pánico con brazos al cielo
    if (susto > 0.2) {
      const temblor = Math.sin(faseCaminata * 2.5) * 0.22 * susto;
      pivBrazoIzq.rotation.set(0, 0, -2.75 + temblor);
      pivBrazoDer.rotation.set(0, 0, 2.75 - temblor);
    } else if (saludo > 0.1) {
      const ola = Math.sin(faseCaminata * 1.8) * 0.35;
      pivBrazoIzq.rotation.set(0, 0, -0.35 - brazosArriba * 2.2);
      pivBrazoDer.rotation.set(0, 0, 2.55 + ola);
    } else if (brazosArriba > 0.1) {
      pivBrazoIzq.rotation.set(0, 0, -brazosArriba * 2.65);
      pivBrazoDer.rotation.set(0, 0, brazosArriba * 2.65);
    } else {
      pivBrazoIzq.rotation.set(-paso * 0.65, 0, -0.14);
      pivBrazoDer.rotation.set(paso * 0.65, 0, 0.14);
    }

    // Expresiones graciosas: ojos grandes y casco levitando un poquito en susto
    const escOjo = 1 + susto * 0.38;
    ojosGrupo.scale.set(escOjo, escOjo, 1);
    bocaSusto.visible = susto > 0.35;
    cascoGrupo.position.y = 0.07 + susto * 0.09 + Math.max(0, salto * 0.18);
    cabezaGrupo.rotation.x = -brazosArriba * 0.18 + susto * 0.12;
  }

  return { grupo, actualizar };
}
