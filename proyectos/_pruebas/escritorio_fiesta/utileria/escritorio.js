import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { crearPlanoCorte } from '@motor/escenaBase.js';
import { crearTexturaMadera } from '@libreria/madera.js';

/**
 * Crea un escritorio elegante de madera nogal con estructura metálica negra mate,
 * travesaño inferior, 4 escuadras con orificios alineados para tornillos y una
 * capa de pintura laca revelable progresivamente mediante plano de corte.
 *
 * @param {object} [opciones]
 * @param {number} [opciones.largo=3.2]
 * @param {number} [opciones.ancho=1.6]
 * @param {number} [opciones.alto=1.35]
 */
export function crearEscritorioElegante({
  largo = 3.2,
  ancho = 1.6,
  alto = 1.35,
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'escritorio_elegante';

  const grosorTablero = 0.11;
  const alturaSuperficie = alto;
  const yInferiorTablero = alto - grosorTablero;
  const yCentroTablero = alto - grosorTablero / 2;

  // Plano de corte para revelar la pintura de izquierda (-largo/2) a derecha (+largo/2)
  const planoCortePintura = crearPlanoCorte(
    new THREE.Vector3(-1, 0, 0),
    -largo / 2
  );

  // 1. Tablero grueso de madera nogal + capa de pintura ultra-ceñida revelable
  const tablero = new THREE.Group();
  tablero.name = 'escritorio_tablero';
  tablero.position.set(0, yCentroTablero, 0);
  grupo.add(tablero);

  const texturaNogal = crearTexturaMadera({
    ancho: 1024,
    alto: 512,
    semilla: 303,
    colorBase: 0x5c361f,
    colorVeta: 0x3b2011,
    colorVetaSuave: 0x73462a,
  });
  const matNogal = crearMaterialToon(0xffffff, texturaNogal);

  const mallaTablero = new THREE.Mesh(
    new THREE.BoxGeometry(largo, grosorTablero, ancho),
    matNogal
  );
  mallaTablero.name = 'tablero_nogal';
  mallaTablero.castShadow = true;
  mallaTablero.receiveShadow = true;
  agregarAristasNegras(mallaTablero, { anguloUmbral: 25 });
  tablero.add(mallaTablero);

  // Capa de pintura laca azul petróleo oscuro ultra-ceñida sobre el tablero
  const margenPintura = 0.008;
  const matPintura = crearMaterialToon(0x1e4d5c, null, {
    clippingPlanes: [planoCortePintura],
    clipShadows: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mallaPintura = new THREE.Mesh(
    new THREE.BoxGeometry(
      largo + margenPintura,
      grosorTablero + margenPintura,
      ancho + margenPintura
    ),
    matPintura
  );
  mallaPintura.name = 'tablero_capa_pintura';
  mallaPintura.castShadow = true;
  mallaPintura.receiveShadow = true;
  const aristasPintura = agregarAristasNegras(mallaPintura, { anguloUmbral: 25 });
  aristasPintura.material.clippingPlanes = [planoCortePintura];
  mallaPintura.visible = false;
  tablero.add(mallaPintura);

  // 2. Patas metálicas negras mate estilizadas (marco industrial elegante) + travesaño
  const patas = new THREE.Group();
  patas.name = 'escritorio_patas';
  grupo.add(patas);

  const matMetal = crearMaterialToon(0x25282e);
  const matRegaton = crearMaterialToon(0x15171b);

  const seccionPerfil = 0.075;
  const xPata = largo / 2 - 0.24;
  const anchoMarco = ancho - 0.22;
  const zDelantero = anchoMarco / 2 - seccionPerfil / 2;
  const zTrasero = -anchoMarco / 2 + seccionPerfil / 2;
  const alturaMarco = yInferiorTablero;

  const lados = [-1, 1];
  for (const signo of lados) {
    const marcoLateral = new THREE.Group();
    marcoLateral.name = signo < 0 ? 'pata_izquierda' : 'pata_derecha';
    marcoLateral.position.x = signo * xPata;

    // Barra superior bajo el tablero
    const barraSup = new THREE.Mesh(
      new THREE.BoxGeometry(seccionPerfil, seccionPerfil, anchoMarco),
      matMetal
    );
    barraSup.position.set(0, alturaMarco - seccionPerfil / 2, 0);
    barraSup.castShadow = true;
    barraSup.receiveShadow = true;
    agregarAristasNegras(barraSup, { anguloUmbral: 25 });
    marcoLateral.add(barraSup);

    // Barra inferior de apoyo
    const barraInf = new THREE.Mesh(
      new THREE.BoxGeometry(seccionPerfil, seccionPerfil, anchoMarco),
      matMetal
    );
    barraInf.position.set(0, seccionPerfil / 2 + 0.015, 0);
    barraInf.castShadow = true;
    barraInf.receiveShadow = true;
    agregarAristasNegras(barraInf, { anguloUmbral: 25 });
    marcoLateral.add(barraInf);

    // Dos regatones protectores a ras del suelo (y = 0)
    for (const zReg of [zDelantero - 0.06, zTrasero + 0.06]) {
      const regaton = new THREE.Mesh(
        new THREE.BoxGeometry(seccionPerfil + 0.01, 0.018, 0.14),
        matRegaton
      );
      regaton.position.set(0, 0.009, zReg);
      marcoLateral.add(regaton);
    }

    // Dos columnas verticales del marco
    const altoColumna = alturaMarco - seccionPerfil * 2 - 0.015;
    const yColumna = seccionPerfil + 0.015 + altoColumna / 2;
    for (const zCol of [zDelantero, zTrasero]) {
      const columna = new THREE.Mesh(
        new THREE.BoxGeometry(seccionPerfil, altoColumna, seccionPerfil),
        matMetal
      );
      columna.position.set(0, yColumna, zCol);
      columna.castShadow = true;
      columna.receiveShadow = true;
      agregarAristasNegras(columna, { anguloUmbral: 25 });
      marcoLateral.add(columna);
    }

    patas.add(marcoLateral);
  }

  // Travesaño inferior estructural conectando ambos marcos
  const largoTravesano = xPata * 2 - seccionPerfil;
  const travesano = new THREE.Mesh(
    new THREE.BoxGeometry(largoTravesano, 0.055, 0.055),
    matMetal
  );
  travesano.name = 'travesano_inferior';
  travesano.position.set(0, 0.34, zTrasero + 0.12);
  travesano.castShadow = true;
  travesano.receiveShadow = true;
  agregarAristasNegras(travesano, { anguloUmbral: 25 });
  patas.add(travesano);

  // Larguero superior discreto bajo el tablero para rigidez
  const largueroSup = new THREE.Mesh(
    new THREE.BoxGeometry(largoTravesano, 0.05, 0.05),
    matMetal
  );
  largueroSup.position.set(0, alturaMarco - 0.035, 0);
  largueroSup.castShadow = true;
  agregarAristasNegras(largueroSup, { anguloUmbral: 25 });
  patas.add(largueroSup);

  // 3. Cuatro escuadras de unión con orificios alineados para libreria/tornillo.js
  const escuadras = new THREE.Group();
  escuadras.name = 'escritorio_escuadras';
  grupo.add(escuadras);

  const matEscuadra = crearMaterialToon(0x464e5a);
  const matOrificio = crearMaterialToon(0x14161a);
  const posicionesTornillos = [];

  const esquinas = [
    { sx: -1, sz: 1 },
    { sx: 1, sz: 1 },
    { sx: -1, sz: -1 },
    { sx: 1, sz: -1 },
  ];

  esquinas.forEach(({ sx, sz }, idx) => {
    const esc = new THREE.Group();
    esc.name = `escuadra_${idx + 1}`;

    // Posicionada contra la cara interior del marco lateral y bajo el tablero
    const xBase = sx * (xPata - seccionPerfil / 2);
    const zBase = sz * (anchoMarco / 2 - 0.22);
    const yBase = yInferiorTablero;

    esc.position.set(xBase, yBase, zBase);

    // Ala horizontal (atornillada al tablero)
    const largoAlaH = 0.16;
    const alaH = new THREE.Mesh(
      new THREE.BoxGeometry(largoAlaH, 0.022, 0.11),
      matEscuadra
    );
    alaH.position.set(-sx * (largoAlaH / 2), -0.011, 0);
    alaH.castShadow = true;
    agregarAristasNegras(alaH, { anguloUmbral: 25 });
    esc.add(alaH);

    // Ala vertical (apoyada contra el marco de la pata)
    const altoAlaV = 0.15;
    const alaV = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, altoAlaV, 0.11),
      matEscuadra
    );
    alaV.position.set(-sx * 0.011, -altoAlaV / 2, 0);
    alaV.castShadow = true;
    agregarAristasNegras(alaV, { anguloUmbral: 25 });
    esc.add(alaV);

    // Orificio circular alineado en el ala horizontal para recibir el tornillo
    const xOrificioLocal = -sx * 0.095;
    const orificio = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.026, 14),
      matOrificio
    );
    orificio.position.set(xOrificioLocal, -0.012, 0);
    esc.add(orificio);

    escuadras.add(esc);

    // Posición exacta del orificio en coordenadas locales del escritorio
    posicionesTornillos.push(
      new THREE.Vector3(xBase + xOrificioLocal, yBase - 0.022, zBase)
    );
  });

  /**
   * Actualiza la revelación progresiva de la capa de pintura (0 = madera vista, 1 = pintado completo).
   * @param {number} progreso0a1
   */
  function actualizarPintado(progreso0a1) {
    const p = Math.max(0, Math.min(1, progreso0a1));
    if (p <= 0.0001) {
      mallaPintura.visible = false;
      planoCortePintura.constant = grupo.position.x - largo / 2 - 0.02;
      return;
    }
    mallaPintura.visible = true;
    const inicioX = -largo / 2 - margenPintura;
    const finX = largo / 2 + margenPintura;
    const xCorte = inicioX + (finX - inicioX) * p;
    planoCortePintura.constant = grupo.position.x + xCorte;
  }

  return {
    grupo,
    partes: {
      tablero,
      patas,
      escuadras,
      posicionesTornillos,
    },
    planoCortePintura,
    actualizarPintado,
    alturaSuperficie,
  };
}
