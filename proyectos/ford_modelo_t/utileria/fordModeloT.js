import * as THREE from 'three';
import {
  crearMaterialToon,
  crearMaterialFantasma,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { crearTexturaMadera } from '@libreria/madera.js';

/**
 * Clona recursivamente un grupo de mallas reemplazando sus materiales por un
 * material fantasma translúcido y aristas suaves, para usar como guía de ensamblaje.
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
          anguloUmbral: 32,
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
 * Crea un modelo 3D estilizado, reconocible y modular del Ford Modelo T (1913)
 * en estilo cel-shaded toon, con los neumáticos apoyados exactamente en y = 0
 * y orientado hacia +X.
 *
 * Expone cada subgrupo por separado en `partes` con su `posicionFinal` guardada,
 * su copia guía en `fantasmas` y el helper determinista `configurarEstadoArmado`.
 *
 * @param {object} [opciones]
 * @param {number} [opciones.escala=1.0]
 * @returns {{
 *   grupo: THREE.Group,
 *   partes: {
 *     chasis: THREE.Group,
 *     ejeDelantero: THREE.Group,
 *     ejeTrasero: THREE.Group,
 *     motor: THREE.Group,
 *     radiador: THREE.Group,
 *     volante: THREE.Group,
 *     ruedas: THREE.Group[],
 *     carroceria: THREE.Group,
 *     guardafangos: THREE.Group,
 *     faros: THREE.Group,
 *     capota: THREE.Group
 *   },
 *   fantasmas: {
 *     chasis: THREE.Group,
 *     ejeDelantero: THREE.Group,
 *     ejeTrasero: THREE.Group,
 *     motor: THREE.Group,
 *     radiador: THREE.Group,
 *     volante: THREE.Group,
 *     ruedas: THREE.Group[],
 *     carroceria: THREE.Group,
 *     guardafangos: THREE.Group,
 *     faros: THREE.Group,
 *     capota: THREE.Group
 *   },
 *   posicionesFinales: Record<string, THREE.Vector3 | THREE.Vector3[]>,
 *   configurarEstadoArmado: (listaPartesVisibles: string[] | 'todas') => void,
 *   girarRuedas: (anguloRad: number) => void
 * }}
 */
export function crearFordModeloT({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'ford_modelo_t_1913';
  grupo.scale.setScalar(escala);

  // Paleta oficial del Modelo T 1913 (gris carbón, nunca negro puro, + latón + madera)
  const matCarbon = crearMaterialToon(0x2e323a);
  const matAcero = crearMaterialToon(0x4b525e);
  const matAceroOscuro = crearMaterialToon(0x3a404a);
  const matLaton = crearMaterialToon(0xd4a63a);
  const matMadera = crearMaterialToon(
    0xffffff,
    crearTexturaMadera({
      ancho: 512,
      alto: 256,
      semilla: 1913,
      colorBase: '#b67b46',
      colorVeta: '#8f5b33',
      colorVetaSuave: '#c99d6b',
    })
  );
  const matCaucho = crearMaterialToon(0x24272c);
  const matCuero = crearMaterialToon(0x3b2c26);
  const matCapota = crearMaterialToon(0x252932);
  const matRejilla = crearMaterialToon(0x1f2228);
  const matLente = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const matPilotoRojo = crearMaterialToon(0xe5392e);
  const matCristal = crearMaterialFantasma(0xdbeafe, 0.34);
  const matFantasma = crearMaterialFantasma(0x7dd3fc, 0.24);

  function anadirMalla(padre, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], umbral = 26) {
    const malla = new THREE.Mesh(geo, mat);
    malla.position.set(pos[0], pos[1], pos[2]);
    malla.rotation.set(rot[0], rot[1], rot[2]);
    malla.castShadow = true;
    malla.receiveShadow = true;
    if (umbral > 0) {
      agregarAristasNegras(malla, { anguloUmbral: umbral });
    }
    padre.add(malla);
    return malla;
  }

  // --- 1. CHASIS ESCALERA ---
  const chasis = new THREE.Group();
  chasis.name = 'chasis';
  chasis.position.set(0, 0.56, 0);

  for (const sz of [-1, 1]) {
    // Largueros principales
    anadirMalla(chasis, new THREE.BoxGeometry(2.74, 0.095, 0.075), matCarbon, [0.02, 0, sz * 0.34]);
  }
  // 4 travesaños estructurales
  for (const tx of [-1.25, -0.35, 0.45, 1.32]) {
    anadirMalla(chasis, new THREE.BoxGeometry(0.08, 0.085, 0.68), matAceroOscuro, [tx, 0, 0]);
  }
  // Manivela de arranque frontal en latón
  anadirMalla(chasis, new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10), matLaton, [1.46, -0.02, 0], [0, 0, Math.PI / 2], 0);
  anadirMalla(chasis, new THREE.BoxGeometry(0.035, 0.16, 0.035), matLaton, [1.56, -0.08, 0], [0, 0, 0], 28);
  anadirMalla(chasis, new THREE.CylinderGeometry(0.024, 0.024, 0.12, 10), matCarbon, [1.62, -0.15, 0], [0, 0, Math.PI / 2], 0);

  // --- 2. EJE DELANTERO Y BALLESTA ---
  const ejeDelantero = new THREE.Group();
  ejeDelantero.name = 'ejeDelantero';
  ejeDelantero.position.set(1.05, 0.44, 0);

  // Barra eje en I + barra de dirección
  anadirMalla(ejeDelantero, new THREE.BoxGeometry(0.07, 0.07, 1.38), matAcero, [0, 0, 0]);
  anadirMalla(ejeDelantero, new THREE.CylinderGeometry(0.022, 0.022, 1.24, 8), matAceroOscuro, [-0.08, -0.02, 0], [Math.PI / 2, 0, 0], 0);
  // Manguetas de rueda
  for (const sz of [-1, 1]) {
    anadirMalla(ejeDelantero, new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10), matAcero, [0, 0, sz * 0.69], [Math.PI / 2, 0, 0], 28);
  }
  // Ballesta transversal arqueada (3 hojas escalonadas)
  anadirMalla(ejeDelantero, new THREE.BoxGeometry(0.06, 0.035, 1.06), matCarbon, [0, 0.075, 0]);
  anadirMalla(ejeDelantero, new THREE.BoxGeometry(0.06, 0.032, 0.72), matCarbon, [0, 0.105, 0]);
  anadirMalla(ejeDelantero, new THREE.BoxGeometry(0.06, 0.03, 0.42), matCarbon, [0, 0.132, 0]);

  // --- 3. EJE TRASERO Y DIFERENCIAL ---
  const ejeTrasero = new THREE.Group();
  ejeTrasero.name = 'ejeTrasero';
  ejeTrasero.position.set(-1.05, 0.44, 0);

  anadirMalla(ejeTrasero, new THREE.CylinderGeometry(0.042, 0.042, 1.42, 12), matAcero, [0, 0, 0], [Math.PI / 2, 0, 0], 28);
  // Carcasa esférica/cilíndrica del diferencial central
  anadirMalla(ejeTrasero, new THREE.SphereGeometry(0.145, 14, 12), matCarbon, [0, 0, 0], [0, 0, 0], 32);
  // Tubo de transmisión hacia la caja
  anadirMalla(ejeTrasero, new THREE.CylinderGeometry(0.035, 0.04, 1.15, 10), matAceroOscuro, [0.58, 0.08, 0], [0, 0, Math.PI / 2 - 0.12], 0);
  // Ballesta transversal trasera
  anadirMalla(ejeTrasero, new THREE.BoxGeometry(0.065, 0.038, 1.1), matCarbon, [0, 0.08, 0]);
  anadirMalla(ejeTrasero, new THREE.BoxGeometry(0.065, 0.032, 0.74), matCarbon, [0, 0.112, 0]);

  // --- 4. MOTOR 4 CILINDROS ---
  const motor = new THREE.Group();
  motor.name = 'motor';
  motor.position.set(0.62, 0.78, 0);

  // Bloque motor y cárter
  anadirMalla(motor, new THREE.BoxGeometry(0.68, 0.34, 0.32), matAcero, [0.06, 0.02, 0]);
  anadirMalla(motor, new THREE.BoxGeometry(0.72, 0.1, 0.34), matAceroOscuro, [0.06, 0.22, 0]);
  anadirMalla(motor, new THREE.BoxGeometry(0.58, 0.12, 0.26), matCarbon, [0.06, -0.18, 0]);
  // 4 bujías/tapas en latón en línea
  for (let i = 0; i < 4; i++) {
    const bx = -0.15 + i * 0.14;
    anadirMalla(motor, new THREE.CylinderGeometry(0.026, 0.028, 0.09, 10), matLaton, [bx, 0.30, 0], [0, 0, 0], 0);
  }
  // Colector de escape lateral
  anadirMalla(motor, new THREE.CylinderGeometry(0.032, 0.032, 0.62, 10), matCarbon, [0.04, 0.10, 0.20], [0, 0, Math.PI / 2], 0);
  // Caja planetaria trasera
  anadirMalla(motor, new THREE.CylinderGeometry(0.15, 0.13, 0.34, 14), matAceroOscuro, [-0.42, -0.02, 0], [0, 0, Math.PI / 2], 28);
  // Ventilador delantero
  anadirMalla(motor, new THREE.CylinderGeometry(0.04, 0.04, 0.08, 10), matLaton, [0.44, 0.08, 0], [0, 0, Math.PI / 2], 0);
  anadirMalla(motor, new THREE.BoxGeometry(0.02, 0.28, 0.055), matCarbon, [0.47, 0.08, 0]);
  anadirMalla(motor, new THREE.BoxGeometry(0.02, 0.055, 0.28), matCarbon, [0.47, 0.08, 0]);

  // --- 5. RADIADOR DE LATÓN 1913 ---
  const radiador = new THREE.Group();
  radiador.name = 'radiador';
  radiador.position.set(1.36, 0.94, 0);

  // Marco principal de latón dorado
  anadirMalla(radiador, new THREE.BoxGeometry(0.14, 0.68, 0.64), matLaton, [0, 0, 0]);
  // Tanque superior abombado en latón
  anadirMalla(radiador, new THREE.BoxGeometry(0.15, 0.12, 0.56), matLaton, [0, 0.36, 0]);
  // Núcleo de panal oscuro
  anadirMalla(radiador, new THREE.BoxGeometry(0.16, 0.54, 0.50), matRejilla, [0.005, -0.02, 0], [0, 0, 0], 30);
  // Tapón superior de latón
  anadirMalla(radiador, new THREE.CylinderGeometry(0.045, 0.045, 0.075, 12), matLaton, [0, 0.45, 0], [0, 0, 0], 26);

  // --- 6. COLUMNA Y VOLANTE DE MADERA ---
  const volante = new THREE.Group();
  volante.name = 'volante';
  volante.position.set(0.04, 1.24, -0.24);

  const subColumna = new THREE.Group();
  subColumna.rotation.z = -0.62; // inclinada hacia adelante/abajo
  volante.add(subColumna);

  anadirMalla(subColumna, new THREE.CylinderGeometry(0.028, 0.032, 0.72, 10), matCarbon, [0, -0.34, 0], [0, 0, 0], 0);
  // Aro de madera del volante
  anadirMalla(subColumna, new THREE.TorusGeometry(0.18, 0.022, 10, 20), matMadera, [0, 0.02, 0], [Math.PI / 2, 0, 0], 0);
  // 4 radios de latón + cubo central
  anadirMalla(subColumna, new THREE.CylinderGeometry(0.04, 0.04, 0.04, 10), matLaton, [0, 0.02, 0], [0, 0, 0], 0);
  anadirMalla(subColumna, new THREE.BoxGeometry(0.34, 0.018, 0.024), matLaton, [0, 0.02, 0], [0, 0, 0], 0);
  anadirMalla(subColumna, new THREE.BoxGeometry(0.024, 0.018, 0.34), matLaton, [0, 0.02, 0], [0, 0, 0], 0);

  // --- 7. CUATRO RUEDAS DE RADIOS DE MADERA (apoyo exacto en y = 0) ---
  function crearRueda(nombre, pos) {
    const rueda = new THREE.Group();
    rueda.name = nombre;
    rueda.position.set(pos[0], pos[1], pos[2]);

    // Neumático (0.37 + 0.07 = 0.44 => toca y = 0 exacto)
    anadirMalla(rueda, new THREE.TorusGeometry(0.37, 0.07, 12, 26), matCaucho, [0, 0, 0], [0, 0, 0], 34);
    // Llanta metálica interior
    anadirMalla(rueda, new THREE.TorusGeometry(0.315, 0.024, 8, 24), matCarbon, [0, 0, 0], [0, 0, 0], 0);
    // 12 radios de madera
    const geoRadio = new THREE.CylinderGeometry(0.014, 0.017, 0.58, 7);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 6;
      const radioMalla = new THREE.Mesh(geoRadio, matMadera);
      radioMalla.rotation.z = ang;
      radioMalla.castShadow = true;
      rueda.add(radioMalla);
    }
    // Cubo central + tapacubo de latón dorado
    anadirMalla(rueda, new THREE.CylinderGeometry(0.075, 0.075, 0.11, 14), matCarbon, [0, 0, 0], [Math.PI / 2, 0, 0], 26);
    const signoExterior = pos[2] >= 0 ? 1 : -1;
    anadirMalla(
      rueda,
      new THREE.CylinderGeometry(0.048, 0.056, 0.06, 12),
      matLaton,
      [0, 0, signoExterior * 0.07],
      [Math.PI / 2, 0, 0],
      28
    );

    return rueda;
  }

  const ruedas = [
    crearRueda('rueda_del_izq', [1.05, 0.44, -0.74]),
    crearRueda('rueda_del_der', [1.05, 0.44, 0.74]),
    crearRueda('rueda_tras_izq', [-1.05, 0.44, -0.74]),
    crearRueda('rueda_tras_der', [-1.05, 0.44, 0.74]),
  ];

  // --- 8. CARROCERÍA TOURING 1913 ---
  const carroceria = new THREE.Group();
  carroceria.name = 'carroceria';
  carroceria.position.set(0, 0.98, 0);

  // Capó del motor (frente al cortafuegos, hasta el radiador)
  anadirMalla(carroceria, new THREE.BoxGeometry(0.86, 0.46, 0.62), matCarbon, [0.86, 0.02, 0]);
  // Lomo superior ligeramente biselado del capó
  anadirMalla(carroceria, new THREE.BoxGeometry(0.86, 0.08, 0.50), matCarbon, [0.86, 0.27, 0]);

  // Cortafuegos (firewall) de madera con ribete de latón
  anadirMalla(carroceria, new THREE.BoxGeometry(0.08, 0.60, 0.88), matMadera, [0.41, 0.04, 0]);
  anadirMalla(carroceria, new THREE.BoxGeometry(0.095, 0.04, 0.90), matLaton, [0.41, 0.35, 0]);

  // Parabrisas con marco de latón dorado
  const xParabrisas = 0.39;
  anadirMalla(carroceria, new THREE.BoxGeometry(0.04, 0.045, 0.90), matLaton, [xParabrisas, 0.84, 0]);
  anadirMalla(carroceria, new THREE.BoxGeometry(0.04, 0.035, 0.90), matLaton, [xParabrisas, 0.60, 0]);
  for (const sz of [-1, 1]) {
    anadirMalla(carroceria, new THREE.BoxGeometry(0.04, 0.50, 0.04), matLaton, [xParabrisas, 0.60, sz * 0.44]);
  }
  const cristalParabrisas = new THREE.Mesh(
    new THREE.BoxGeometry(0.015, 0.44, 0.84),
    matCristal
  );
  cristalParabrisas.position.set(xParabrisas, 0.60, 0);
  carroceria.add(cristalParabrisas);

  // Habitáculo Touring abierto (piso, laterales, trasera)
  anadirMalla(carroceria, new THREE.BoxGeometry(1.66, 0.12, 1.02), matCarbon, [-0.44, -0.30, 0]);
  for (const sz of [-1, 1]) {
    anadirMalla(carroceria, new THREE.BoxGeometry(1.66, 0.56, 0.08), matCarbon, [-0.44, 0.02, sz * 0.49]);
  }
  // Panel trasero del habitáculo
  anadirMalla(carroceria, new THREE.BoxGeometry(0.10, 0.64, 1.06), matCarbon, [-1.26, 0.06, 0]);

  // Banqueta delantera y trasera de cuero acolchado
  anadirMalla(carroceria, new THREE.BoxGeometry(0.42, 0.16, 0.90), matCuero, [-0.22, -0.14, 0]);
  anadirMalla(carroceria, new THREE.BoxGeometry(0.14, 0.42, 0.90), matCuero, [-0.42, 0.10, 0]);
  anadirMalla(carroceria, new THREE.BoxGeometry(0.44, 0.18, 0.92), matCuero, [-0.94, -0.12, 0]);
  anadirMalla(carroceria, new THREE.BoxGeometry(0.14, 0.48, 0.92), matCuero, [-1.16, 0.14, 0]);

  // --- 9. GUARDAFANGOS Y ESTRIBOS ---
  const guardafangos = new THREE.Group();
  guardafangos.name = 'guardafangos';
  guardafangos.position.set(0, 0.62, 0);

  for (const sz of [-1, 1]) {
    const zExt = sz * 0.74;
    // Estribo lateral largo (running board)
    anadirMalla(guardafangos, new THREE.BoxGeometry(1.26, 0.05, 0.30), matCarbon, [0.0, -0.22, zExt]);
    anadirMalla(guardafangos, new THREE.BoxGeometry(1.14, 0.015, 0.22), matLaton, [0.0, -0.19, zExt], [0, 0, 0], 0);

    // Guardafango delantero (tramo plano superior + caída hacia el estribo)
    anadirMalla(guardafangos, new THREE.BoxGeometry(0.74, 0.05, 0.32), matCarbon, [1.14, 0.32, zExt], [0, 0, -0.12]);
    anadirMalla(guardafangos, new THREE.BoxGeometry(0.56, 0.05, 0.30), matCarbon, [0.72, 0.06, zExt], [0, 0, 0.88]);

    // Guardafango trasero (tramo curvo sobre rueda trasera + caída al estribo)
    anadirMalla(guardafangos, new THREE.BoxGeometry(0.76, 0.05, 0.32), matCarbon, [-1.06, 0.34, zExt], [0, 0, 0.14]);
    anadirMalla(guardafangos, new THREE.BoxGeometry(0.56, 0.05, 0.30), matCarbon, [-0.66, 0.08, zExt], [0, 0, -0.88]);
  }

  // --- 10. FAROS DE LATÓN Y BOCINA ---
  const faros = new THREE.Group();
  faros.name = 'faros';
  faros.position.set(1.42, 0.94, 0);

  for (const sz of [-1, 1]) {
    // Soporte en horquilla
    anadirMalla(faros, new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), matCarbon, [-0.04, -0.14, sz * 0.44], [0, 0, 0], 0);
    // Carcasa cilíndrica de faro de carburo en latón
    anadirMalla(faros, new THREE.CylinderGeometry(0.12, 0.10, 0.18, 16), matLaton, [0.02, 0.0, sz * 0.44], [0, 0, Math.PI / 2], 28);
    // Lente delantero brillante
    const lente = new THREE.Mesh(
      new THREE.CircleGeometry(0.105, 16),
      matLente
    );
    lente.position.set(0.115, 0.0, sz * 0.44);
    lente.rotation.y = Math.PI / 2;
    faros.add(lente);
  }
  // Farolillo trasero de latón + luz roja
  anadirMalla(faros, new THREE.BoxGeometry(0.10, 0.14, 0.10), matLaton, [-2.74, -0.12, -0.36]);
  anadirMalla(faros, new THREE.SphereGeometry(0.038, 10, 8), matPilotoRojo, [-2.80, -0.12, -0.36], [0, 0, 0], 0);
  // Bocina lateral de latón junto al conductor
  anadirMalla(faros, new THREE.ConeGeometry(0.065, 0.18, 12), matLaton, [-0.95, 0.26, -0.54], [0, 0, -Math.PI / 2], 28);

  // --- 11. CAPOTA PLEGABLE 1913 ---
  const capota = new THREE.Group();
  capota.name = 'capota';
  capota.position.set(-0.42, 1.84, 0);

  // Techo de tela carbón
  anadirMalla(capota, new THREE.BoxGeometry(1.74, 0.11, 1.12), matCapota, [0, 0.08, 0]);
  anadirMalla(capota, new THREE.BoxGeometry(1.64, 0.06, 0.96), matCapota, [0, 0.15, 0]);
  // Cortina trasera con ventanilla ovalada
  anadirMalla(capota, new THREE.BoxGeometry(0.07, 0.56, 1.06), matCapota, [-0.84, -0.24, 0]);
  const ventanillaTrasera = new THREE.Mesh(
    new THREE.CircleGeometry(0.13, 16),
    matCristal
  );
  ventanillaTrasera.scale.set(1.5, 0.85, 1);
  ventanillaTrasera.position.set(-0.885, -0.18, 0);
  ventanillaTrasera.rotation.y = -Math.PI / 2;
  capota.add(ventanillaTrasera);

  // 3 pares de varillas metálicas de soporte
  for (const sz of [-1, 1]) {
    anadirMalla(capota, new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), matAcero, [0.76, -0.26, sz * 0.48], [0, 0, 0.08], 0);
    anadirMalla(capota, new THREE.CylinderGeometry(0.018, 0.018, 0.64, 8), matAcero, [-0.04, -0.26, sz * 0.50], [0, 0, 0], 0);
    anadirMalla(capota, new THREE.CylinderGeometry(0.018, 0.018, 0.64, 8), matAcero, [-0.78, -0.26, sz * 0.50], [0, 0, -0.08], 0);
  }

  // Registro de partes, posicionesFinales y fantasmas
  const partes = {
    chasis,
    ejeDelantero,
    ejeTrasero,
    motor,
    radiador,
    volante,
    ruedas,
    carroceria,
    guardafangos,
    faros,
    capota,
  };

  const fantasmas = {};
  const posicionesFinales = {};

  for (const [clave, valor] of Object.entries(partes)) {
    if (Array.isArray(valor)) {
      fantasmas[clave] = [];
      posicionesFinales[clave] = [];
      for (const item of valor) {
        item.userData.posicionFinal = item.position.clone();
        posicionesFinales[clave].push(item.position.clone());
        grupo.add(item);

        const fant = crearClonFantasma(item, matFantasma);
        grupo.add(fant);
        fantasmas[clave].push(fant);
      }
    } else {
      valor.userData.posicionFinal = valor.position.clone();
      posicionesFinales[clave] = valor.position.clone();
      grupo.add(valor);

      const fant = crearClonFantasma(valor, matFantasma);
      grupo.add(fant);
      fantasmas[clave] = fant;
    }
  }

  /**
   * Fija instantáneamente qué partes del Modelo T están ensambladas en su
   * `posicionFinal`, reseteando rotaciones/escalas y ocultando todos los fantasmas.
   *
   * @param {string[] | 'todas'} listaPartesVisibles
   */
  function configurarEstadoArmado(listaPartesVisibles = []) {
    const todas = listaPartesVisibles === 'todas';
    const conjunto = todas ? null : new Set(listaPartesVisibles);

    for (const [clave, valor] of Object.entries(partes)) {
      if (Array.isArray(valor)) {
        const activarTodasRuedas = todas || conjunto.has(clave);
        valor.forEach((item, idx) => {
          const visible = activarTodasRuedas || conjunto.has(`${clave}[${idx}]`);
          item.visible = visible;
          item.position.copy(posicionesFinales[clave][idx]);
          item.rotation.set(0, 0, 0);
          item.scale.set(1, 1, 1);
          fantasmas[clave][idx].visible = false;
          fantasmas[clave][idx].scale.set(1, 1, 1);
        });
      } else {
        const visible = todas || conjunto.has(clave);
        valor.visible = visible;
        valor.position.copy(posicionesFinales[clave]);
        valor.rotation.set(0, 0, 0);
        valor.scale.set(1, 1, 1);
        fantasmas[clave].visible = false;
        fantasmas[clave].scale.set(1, 1, 1);
      }
    }
  }

  /**
   * Rota las 4 ruedas de forma sincronizada para rodar avanzando hacia +X.
   * @param {number} anguloRad Ángulo acumulado en radianes (positivo = avanzar hacia +X)
   */
  function girarRuedas(anguloRad) {
    for (const rueda of ruedas) {
      rueda.rotation.z = -anguloRad;
    }
  }

  return {
    grupo,
    partes,
    fantasmas,
    posicionesFinales,
    configurarEstadoArmado,
    girarRuedas,
  };
}
