import * as THREE from 'three';
import {
  crearMaterialToon,
  crearMaterialFantasma,
  agregarAristasNegras,
} from '@motor/materiales.js';

/**
 * Clona un subgrupo en versión guía fantasma translúcida para indicar dónde
 * encajará cada parte de la chica sobre la banda transportadora.
 */
function crearClonFantasma(grupoOrigen, matFantasma) {
  const clon = new THREE.Group();
  clon.name = `${grupoOrigen.name}_fantasma`;
  clon.position.copy(grupoOrigen.position);
  clon.rotation.copy(grupoOrigen.rotation);
  clon.scale.copy(grupoOrigen.scale);

  function copiarHijos(origen, destino) {
    for (const hijo of origen.children) {
      if (hijo.isLineSegments) continue;
      if (hijo.isMesh) {
        const mallaFant = new THREE.Mesh(hijo.geometry, matFantasma);
        mallaFant.position.copy(hijo.position);
        mallaFant.rotation.copy(hijo.rotation);
        mallaFant.scale.copy(hijo.scale);
        mallaFant.renderOrder = 2;
        agregarAristasNegras(mallaFant, {
          anguloUmbral: 34,
          color: 0x38bdf8,
          opacidad: 0.35,
        });
        destino.add(mallaFant);
      } else if (hijo.isGroup) {
        const sub = new THREE.Group();
        sub.position.copy(hijo.position);
        sub.rotation.copy(hijo.rotation);
        sub.scale.copy(hijo.scale);
        destino.add(sub);
        copiarHijos(hijo, sub);
      }
    }
  }

  copiarHijos(grupoOrigen, clon);
  clon.visible = false;
  return clon;
}

/**
 * Crea la versión despiezada en 5 subgrupos ensamblables del personaje de
 * `libreria/personajeBailando.js`, conservando exactamente su estética, colores,
 * proporciones y origen (pies en y = 0) para un intercambio invisible al
 * completar el ensamblaje en el beat 18.
 *
 * @param {object} [opciones]
 * @param {number} [opciones.escala=1.0]
 * @returns {{
 *   grupo: THREE.Group,
 *   partes: {
 *     piernas: THREE.Group,
 *     vestidoTorso: THREE.Group,
 *     brazoIzq: THREE.Group,
 *     brazoDer: THREE.Group,
 *     cabezaColeta: THREE.Group
 *   },
 *   fantasmas: {
 *     piernas: THREE.Group,
 *     vestidoTorso: THREE.Group,
 *     brazoIzq: THREE.Group,
 *     brazoDer: THREE.Group,
 *     cabezaColeta: THREE.Group
 *   },
 *   posicionesFinales: Record<string, THREE.Vector3>,
 *   configurarEstadoArmado: (listaPartesVisibles: string[] | 'todas') => void
 * }}
 */
export function crearChicaDespiezada({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'chica_despiezada';
  grupo.scale.setScalar(escala);

  // Paleta exacta de libreria/personajeBailando.js
  const matPiel = crearMaterialToon(0xffd4b5);
  const matVestido = crearMaterialToon(0xe91e63);
  const matVestidoDetalle = crearMaterialToon(0xffd60a);
  const matCabello = crearMaterialToon(0x2c1b2e);
  const matZapato = crearMaterialToon(0x1f2229);
  const matSuela = crearMaterialToon(0xf5f5f5);
  const matOjo = crearMaterialToon(0x141418);
  const matBrilloOjo = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matRubor = crearMaterialToon(0xff8fab);
  const matBoca = crearMaterialToon(0x9b2242);
  const matFantasma = crearMaterialFantasma(0x7dd3fc, 0.26);

  // --- 1. PIERNAS (pivoteCadera 0.56 - 0.06 = 0.50; pies descansan en y = 0) ---
  const piernas = new THREE.Group();
  piernas.name = 'piernas';
  piernas.position.set(0, 0.50, 0);

  for (const signoX of [-1, 1]) {
    const pierna = new THREE.Group();
    pierna.position.set(signoX * 0.092, 0, 0);

    const muslo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.042, 0.24, 10),
      matPiel
    );
    muslo.position.y = -0.12;
    muslo.castShadow = true;
    pierna.add(muslo);

    const pantorrilla = new THREE.Mesh(
      new THREE.CylinderGeometry(0.040, 0.033, 0.22, 10),
      matPiel
    );
    pantorrilla.position.y = -0.35;
    pantorrilla.castShadow = true;
    pierna.add(pantorrilla);

    const zapato = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.065, 0.155),
      matZapato
    );
    zapato.position.set(0, -0.465, 0.032);
    zapato.castShadow = true;
    agregarAristasNegras(zapato, { anguloUmbral: 26 });
    pierna.add(zapato);

    const suela = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.018, 0.16),
      matSuela
    );
    suela.position.set(0, -0.498, 0.032);
    pierna.add(suela);

    piernas.add(pierna);
  }

  // --- 2. VESTIDO Y TORSO (pivoteCadera en y = 0.56) ---
  const vestidoTorso = new THREE.Group();
  vestidoTorso.name = 'vestidoTorso';
  vestidoTorso.position.set(0, 0.56, 0);

  const falda = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.30, 0.34, 18),
    matVestido
  );
  falda.position.y = -0.05;
  falda.castShadow = true;
  falda.receiveShadow = true;
  agregarAristasNegras(falda, { anguloUmbral: 26 });
  vestidoTorso.add(falda);

  const cinturon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.155, 0.05, 18),
    matVestidoDetalle
  );
  cinturon.position.y = 0.11;
  agregarAristasNegras(cinturon, { anguloUmbral: 28 });
  vestidoTorso.add(cinturon);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.135, 0.30, 16),
    matVestido
  );
  torso.position.y = 0.13 + 0.15;
  torso.castShadow = true;
  torso.receiveShadow = true;
  agregarAristasNegras(torso, { anguloUmbral: 26 });
  vestidoTorso.add(torso);

  const cuello = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 0.09, 12),
    matPiel
  );
  cuello.position.y = 0.13 + 0.33;
  vestidoTorso.add(cuello);

  // --- 3 y 4. BRAZO IZQUIERDO Y BRAZO DERECHO (y = 0.56 + 0.13 + 0.27 = 0.96) ---
  function construirBrazo(nombre, signoX) {
    const brazo = new THREE.Group();
    brazo.name = nombre;
    brazo.position.set(signoX * 0.185, 0.96, 0);

    const esferaHombro = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 8),
      matVestido
    );
    brazo.add(esferaHombro);

    const brazoSup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.032, 0.21, 10),
      matPiel
    );
    brazoSup.position.y = -0.105;
    brazoSup.castShadow = true;
    agregarAristasNegras(brazoSup, { anguloUmbral: 32, opacidad: 0.45 });
    brazo.add(brazoSup);

    const antebrazo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.031, 0.027, 0.20, 10),
      matPiel
    );
    antebrazo.position.y = -0.31;
    antebrazo.castShadow = true;
    agregarAristasNegras(antebrazo, { anguloUmbral: 32, opacidad: 0.45 });
    brazo.add(antebrazo);

    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), matPiel);
    mano.position.y = -0.42;
    mano.castShadow = true;
    brazo.add(mano);

    return brazo;
  }

  const brazoIzq = construirBrazo('brazoIzq', -1);
  const brazoDer = construirBrazo('brazoDer', 1);

  // --- 5. CABEZA Y COLETA (y = 0.56 + 0.13 + 0.38 = 1.07) ---
  const cabezaColeta = new THREE.Group();
  cabezaColeta.name = 'cabezaColeta';
  cabezaColeta.position.set(0, 1.07, 0);

  const radioCabeza = 0.215;
  const cabeza = new THREE.Mesh(
    new THREE.SphereGeometry(radioCabeza, 18, 14),
    matPiel
  );
  cabeza.position.y = radioCabeza * 0.92;
  cabeza.castShadow = true;
  cabeza.receiveShadow = true;
  agregarAristasNegras(cabeza, { anguloUmbral: 35, opacidad: 0.5 });
  cabezaColeta.add(cabeza);

  const cabelloBase = new THREE.Mesh(
    new THREE.SphereGeometry(
      radioCabeza * 1.06,
      18,
      14,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.62
    ),
    matCabello
  );
  cabelloBase.position.set(0, radioCabeza * 0.96, -0.02);
  cabelloBase.rotation.x = -0.18;
  cabelloBase.castShadow = true;
  cabezaColeta.add(cabelloBase);

  for (const signoX of [-1, 1]) {
    const flequillo = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 10),
      matCabello
    );
    flequillo.scale.set(1.25, 0.72, 0.7);
    flequillo.position.set(signoX * 0.095, radioCabeza * 1.48, 0.145);
    cabezaColeta.add(flequillo);
  }

  const grupoColeta = new THREE.Group();
  grupoColeta.position.set(0, radioCabeza * 1.42, -radioCabeza * 0.92);
  cabezaColeta.add(grupoColeta);

  const liga = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.018, 8, 14),
    matVestidoDetalle
  );
  liga.rotation.x = Math.PI / 2;
  grupoColeta.add(liga);

  const coletaSup = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 12, 10),
    matCabello
  );
  coletaSup.scale.set(0.85, 1.45, 0.85);
  coletaSup.position.set(0, -0.09, -0.08);
  coletaSup.rotation.x = 0.55;
  coletaSup.castShadow = true;
  grupoColeta.add(coletaSup);

  const coletaPunta = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.22, 12),
    matCabello
  );
  coletaPunta.position.set(0, -0.24, -0.16);
  coletaPunta.rotation.x = Math.PI + 0.35;
  coletaPunta.castShadow = true;
  grupoColeta.add(coletaPunta);

  for (const signoX of [-1, 1]) {
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), matOjo);
    ojo.scale.set(0.9, 1.15, 0.6);
    ojo.position.set(signoX * 0.075, radioCabeza * 0.98, radioCabeza * 0.92);
    cabezaColeta.add(ojo);

    const brillo = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 6, 6),
      matBrilloOjo
    );
    brillo.position.set(
      signoX * 0.075 + 0.008,
      radioCabeza * 1.03,
      radioCabeza * 0.99
    );
    cabezaColeta.add(brillo);

    const rubor = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), matRubor);
    rubor.position.set(signoX * 0.115, radioCabeza * 0.80, radioCabeza * 0.89);
    rubor.rotation.y = signoX * 0.35;
    cabezaColeta.add(rubor);
  }

  const sonrisa = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.009, 8, 14, Math.PI),
    matBoca
  );
  sonrisa.position.set(0, radioCabeza * 0.76, radioCabeza * 0.94);
  sonrisa.rotation.z = Math.PI;
  cabezaColeta.add(sonrisa);

  // Registro de partes, posicionesFinales y fantasmas
  const partes = {
    piernas,
    vestidoTorso,
    brazoIzq,
    brazoDer,
    cabezaColeta,
  };

  const fantasmas = {};
  const posicionesFinales = {};

  for (const [clave, parte] of Object.entries(partes)) {
    parte.userData.posicionFinal = parte.position.clone();
    posicionesFinales[clave] = parte.position.clone();
    grupo.add(parte);

    const fant = crearClonFantasma(parte, matFantasma);
    grupo.add(fant);
    fantasmas[clave] = fant;
  }

  /**
   * Fija instantáneamente qué partes de la chica están ensambladas en su
   * `posicionFinal`, reseteando rotaciones/escalas y ocultando todos los fantasmas.
   *
   * @param {string[] | 'todas'} listaPartesVisibles
   */
  function configurarEstadoArmado(listaPartesVisibles = []) {
    const todas = listaPartesVisibles === 'todas';
    const conjunto = todas ? null : new Set(listaPartesVisibles);

    for (const [clave, parte] of Object.entries(partes)) {
      const visible = todas || conjunto.has(clave);
      parte.visible = visible;
      parte.position.copy(posicionesFinales[clave]);
      parte.rotation.set(0, 0, 0);
      parte.scale.set(1, 1, 1);
      fantasmas[clave].visible = false;
      fantasmas[clave].scale.set(1, 1, 1);
    }
  }

  return {
    grupo,
    partes,
    fantasmas,
    posicionesFinales,
    configurarEstadoArmado,
  };
}
