// Personaje 3D Procedural Fino con IK Analítico de Piernas y Brazos (v4)
// Escala real (1u = 1m). Pies siempre clavados a y = 0, manos conectadas a gripPoints, ojos en 4 capas y ropa texturizada.
import * as THREE from 'three';
import { resolverIK2Huesos, orientarHuesoHacia } from './fisicaIK.js';
import { crearTexturasTela, crearTexturaSombraContacto } from './texturasPBR.js';

const MULTIPLICADOR_COMPLEXION = { slim: 0.88, average: 1.0, broad: 1.15 };

function activarSombras(objeto) {
  objeto.traverse((h) => {
    if (h.isMesh && !h.userData.sinSombra) {
      h.castShadow = true;
      h.receiveShadow = true;
    }
  });
}

export function calcularParametrosRostro(expresion, frame = 0) {
  const parpadeo = (Math.floor(frame) % 110) < 4;
  const escalaOjoY = parpadeo ? 0.1 : expresion === 'surprised' ? 1.2 : 1.0;

  const presets = {
    neutral: { cejaIzqZ: 0.0, cejaDerZ: 0.0, cejaY: 0, bocaRotX: 0, bocaEscalaY: 0.4, bocaY: 0 },
    happy: { cejaIzqZ: 0.08, cejaDerZ: -0.08, cejaY: 0.008, bocaRotX: 0, bocaEscalaY: 1.05, bocaY: -0.003 },
    relieved: { cejaIzqZ: 0.05, cejaDerZ: -0.05, cejaY: 0.005, bocaRotX: 0, bocaEscalaY: 0.85, bocaY: -0.002 },
    worried: { cejaIzqZ: 0.28, cejaDerZ: -0.28, cejaY: -0.004, bocaRotX: Math.PI, bocaEscalaY: 0.85, bocaY: -0.007 },
    focused: { cejaIzqZ: -0.2, cejaDerZ: 0.2, cejaY: -0.007, bocaRotX: 0, bocaEscalaY: 0.25, bocaY: 0 },
    surprised: { cejaIzqZ: 0.1, cejaDerZ: -0.1, cejaY: 0.014, bocaRotX: 0, bocaEscalaY: 1.2, bocaY: -0.004 },
  };
  return { escalaOjoY, ...(presets[expresion] || presets.neutral) };
}

export function crearPersonajeProcedural(configEntrada = {}) {
  const config = {
    height: 1.76,
    build: 'average',
    skinTone: '#dfa884',
    hairStyle: 'short',
    hairColor: '#2c2019',
    topStyle: 'jacket',
    topColor: '#275473',
    bottomStyle: 'jeans',
    bottomColor: '#34475c',
    shoeColor: '#2a3038',
    glasses: true,
    ...configEntrada,
  };

  const sf = config.height / 1.75;
  const footHeight = 0.085 * sf;
  const thighLen = 0.42 * sf;
  const shinLen = 0.38 * sf;
  const legLength = footHeight + thighLen + shinLen;
  const torsoLength = 0.54 * sf;
  const upperArmLen = 0.27 * sf;
  const forearmLen = 0.25 * sf;
  const headRadius = 0.118 * (0.85 + 0.15 * sf);
  const bm = MULTIPLICADOR_COMPLEXION[config.build] || 1.0;

  // Materiales PBR con texturas procedurales de tela
  const texChaqueta = crearTexturasTela(config.topColor, 'chaqueta');
  const texDenim = crearTexturasTela(config.bottomColor, 'denim');

  const matPiel = new THREE.MeshStandardMaterial({ color: config.skinTone, roughness: 0.68, metalness: 0.0 });
  const matCabello = new THREE.MeshStandardMaterial({ color: config.hairColor, roughness: 0.76, metalness: 0.04 });
  const matTop = new THREE.MeshStandardMaterial({
    map: texChaqueta.map,
    bumpMap: texChaqueta.bumpMap,
    bumpScale: 0.008,
    roughness: 0.82,
    metalness: 0.03,
  });
  const matCamiseta = new THREE.MeshStandardMaterial({ color: '#eef1f4', roughness: 0.85 });
  const matPantalon = new THREE.MeshStandardMaterial({
    map: texDenim.map,
    bumpMap: texDenim.bumpMap,
    bumpScale: 0.01,
    roughness: 0.85,
    metalness: 0.02,
  });
  const matCinturon = new THREE.MeshStandardMaterial({ color: '#2b211a', roughness: 0.55 });
  const matHebilla = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25, metalness: 0.8 });
  const matZapato = new THREE.MeshStandardMaterial({ color: config.shoeColor, roughness: 0.62, metalness: 0.08 });
  const matSuela = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.78 });
  const matBoca = new THREE.MeshStandardMaterial({ color: '#8a4640', roughness: 0.6 });

  const rootGroup = new THREE.Group();
  rootGroup.name = 'rootGroup';

  // Sombra de contacto sutil bajo el personaje
  const sombraPie = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 0.75),
    new THREE.MeshBasicMaterial({
      map: crearTexturaSombraContacto(),
      transparent: true,
      depthWrite: false,
    }),
  );
  sombraPie.rotation.x = -Math.PI / 2;
  sombraPie.position.y = 0.004;
  sombraPie.userData.sinSombra = true;
  rootGroup.add(sombraPie);

  // Pelvis
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.y = legLength;
  rootGroup.add(pelvisGroup);

  const anchoCadera = 0.28 * bm;
  const caderaMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(anchoCadera * 0.52, anchoCadera * 0.48, 0.14 * sf, 18),
    matPantalon,
  );
  caderaMesh.scale.set(1.0, 1.0, 0.72);
  caderaMesh.position.y = -0.01;
  pelvisGroup.add(caderaMesh);

  // Cinturón con hebilla metálica
  const cinturon = new THREE.Mesh(
    new THREE.CylinderGeometry(anchoCadera * 0.545, anchoCadera * 0.545, 0.04, 18),
    matCinturon,
  );
  cinturon.scale.set(1.0, 1.0, 0.73);
  cinturon.position.y = 0.045 * sf;
  const hebilla = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.044, 0.018), matHebilla);
  hebilla.position.set(0, 0.045 * sf, anchoCadera * 0.545 * 0.73 + 0.004);
  pelvisGroup.add(cinturon, hebilla);

  // Torso esculpido ahusado (hombros más anchos que la cintura, cero aspecto de caja)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.055 * sf;
  pelvisGroup.add(torsoGroup);

  const anchoHombro = 0.35 * bm;
  const torsoMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(anchoHombro * 0.52, anchoCadera * 0.48, torsoLength, 20),
    matTop,
  );
  torsoMesh.scale.set(1.0, 1.0, 0.64);
  torsoMesh.position.y = torsoLength * 0.5;
  torsoGroup.add(torsoMesh);

  // Hombros redondeados suaves
  const tapaHombros = new THREE.Mesh(
    new THREE.SphereGeometry(anchoHombro * 0.51, 18, 12),
    matTop,
  );
  tapaHombros.scale.set(1.0, 0.28, 0.63);
  tapaHombros.position.y = torsoLength - 0.015;
  torsoGroup.add(tapaHombros);

  if (config.topStyle === 'jacket') {
    // Camiseta interior SOLO en la cara frontal + solapas de chaqueta
    const camiseta = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.054, torsoLength * 0.94, 12, 1, false, -0.55, 1.1),
      matCamiseta,
    );
    camiseta.scale.set(1.0, 1.0, 1.65);
    camiseta.position.set(0, torsoLength * 0.5, 0.008);
    torsoGroup.add(camiseta);

    [-1, 1].forEach((lado) => {
      const solapa = new THREE.Mesh(new THREE.BoxGeometry(0.042, torsoLength * 0.92, 0.022), matTop);
      solapa.position.set(lado * 0.062, torsoLength * 0.5, anchoHombro * 0.32);
      solapa.rotation.y = -lado * 0.22;
      torsoGroup.add(solapa);
    });

    const cuelloChaqueta = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.022, 10, 20, Math.PI * 1.45),
      matTop,
    );
    cuelloChaqueta.rotation.x = Math.PI / 2;
    cuelloChaqueta.rotation.z = -Math.PI * 0.22;
    cuelloChaqueta.position.set(0, torsoLength + 0.01, -0.005);
    torsoGroup.add(cuelloChaqueta);
  }

  // Cuello y Cabeza estilizada
  const neckGroup = new THREE.Group();
  neckGroup.position.y = torsoLength;
  torsoGroup.add(neckGroup);

  const cuelloMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.050, 0.058, 0.095 * sf, 14),
    matPiel,
  );
  cuelloMesh.position.y = 0.045 * sf;
  neckGroup.add(cuelloMesh);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.08 * sf + headRadius;
  neckGroup.add(headGroup);

  const cabezaMesh = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 28, 22), matPiel);
  cabezaMesh.scale.set(0.93, 1.07, 0.96);
  headGroup.add(cabezaMesh);

  // Orejas redondeadas
  [-1, 1].forEach((lado) => {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), matPiel);
    oreja.scale.set(0.55, 1.2, 0.85);
    oreja.position.set(lado * headRadius * 0.91, -0.004, -0.008);
    headGroup.add(oreja);
  });

  // Nariz estilizada
  const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.032, 10), matPiel);
  nariz.rotation.x = Math.PI * 0.45;
  nariz.position.set(0, -0.01, headRadius * 0.97);
  headGroup.add(nariz);

  // Ojos en 4 capas (esclerótica + iris + pupila + catchlight)
  function crearOjoCompuesto(x) {
    const g = new THREE.Group();
    g.position.set(x, 0.018, headRadius * 0.87);
    const esclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.0175, 14, 12),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 }),
    );
    esclera.scale.set(1.0, 1.08, 0.65);
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.0105, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#473022', roughness: 0.2 }),
    );
    iris.scale.set(1.0, 1.0, 0.55);
    iris.position.set(0, 0, 0.009);
    const pupila = new THREE.Mesh(
      new THREE.SphereGeometry(0.006, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.15 }),
    );
    pupila.position.set(0, 0, 0.012);
    const brillo = new THREE.Mesh(
      new THREE.SphereGeometry(0.0032, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    );
    brillo.position.set(0.0045, 0.005, 0.0145);
    g.add(esclera, iris, pupila, brillo);
    return g;
  }

  const leftEye = crearOjoCompuesto(0.036);
  const rightEye = crearOjoCompuesto(-0.036);
  headGroup.add(leftEye, rightEye);

  const geoCeja = new THREE.CapsuleGeometry(0.005, 0.026, 4, 8);
  const leftEyebrow = new THREE.Mesh(geoCeja, matCabello);
  leftEyebrow.rotation.z = Math.PI / 2;
  leftEyebrow.position.set(0.036, 0.044, headRadius * 0.9);
  const rightEyebrow = new THREE.Mesh(geoCeja, matCabello);
  rightEyebrow.rotation.z = Math.PI / 2;
  rightEyebrow.position.set(-0.036, 0.044, headRadius * 0.9);
  headGroup.add(leftEyebrow, rightEyebrow);

  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0048, 8, 16, Math.PI), matBoca);
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.04, headRadius * 0.9);
  headGroup.add(mouth);

  // Cabello con volumen y mechones
  const casquete = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 1.05, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    matCabello,
  );
  casquete.scale.set(0.96, 1.08, 1.0);
  casquete.position.set(0, 0.012, -0.006);
  casquete.rotation.x = -0.22;
  headGroup.add(casquete);

  [
    [-0.045, 0.088, 0.068, 0.25, 0.2, 0.45],
    [0.0, 0.095, 0.075, 0.18, 0.0, 0.12],
    [0.048, 0.086, 0.066, 0.22, -0.22, -0.35],
    [-0.092, 0.035, 0.02, 0.0, 0.0, 0.15],
    [0.092, 0.035, 0.02, 0.0, 0.0, -0.15],
  ].forEach(([mx, my, mz, rx, ry, rz]) => {
    const mechon = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.045, 6, 10), matCabello);
    mechon.position.set(mx, my, mz);
    mechon.rotation.set(rx, ry, rz);
    headGroup.add(mechon);
  });

  // Lentes finos con patillas y cristal translúcido
  if (config.glasses) {
    const matMarco = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.25, metalness: 0.65 });
    const matCristal = new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      roughness: 0.08,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1.0,
    });
    [-0.036, 0.036].forEach((gx) => {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0032, 8, 20), matMarco);
      aro.position.set(gx, 0.018, headRadius * 0.96);
      const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.023, 16), matCristal);
      cristal.position.set(gx, 0.018, headRadius * 0.96);
      const patilla = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.11), matMarco);
      patilla.position.set(gx + Math.sign(gx) * 0.025, 0.02, headRadius * 0.48);
      headGroup.add(aro, cristal, patilla);
    });
    const puente = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.004, 0.004), matMarco);
    puente.position.set(0, 0.021, headRadius * 0.96);
    headGroup.add(puente);
  }

  // =========================================================================
  // BRAZOS CON JOINT CAPS Y MANOS CON PULGAR (Preparados para IK de 2 huesos)
  // =========================================================================
  function crearBrazo(lado) {
    const hombroPivot = new THREE.Group();
    const posHombro = new THREE.Vector3(lado * (anchoHombro * 0.5 + 0.036), torsoLength - 0.05, 0);
    hombroPivot.position.copy(posHombro);
    torsoGroup.add(hombroPivot);

    const capHombro = new THREE.Mesh(new THREE.SphereGeometry(0.048 * bm, 14, 12), matTop);
    hombroPivot.add(capHombro);

    const brazoSup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044 * bm, 0.039 * bm, upperArmLen, 14),
      matTop,
    );
    brazoSup.position.y = -upperArmLen * 0.5;
    hombroPivot.add(brazoSup);

    const codoPivot = new THREE.Group();
    codoPivot.position.y = -upperArmLen;
    hombroPivot.add(codoPivot);

    const capCodo = new THREE.Mesh(new THREE.SphereGeometry(0.040 * bm, 12, 10), matTop);
    codoPivot.add(capCodo);

    const antebrazo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038 * bm, 0.032 * bm, forearmLen, 14),
      matTop,
    );
    antebrazo.position.y = -forearmLen * 0.5;
    codoPivot.add(antebrazo);

    const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * bm, 0.035 * bm, 0.025, 12), matCamiseta);
    puno.position.y = -forearmLen + 0.01;
    codoPivot.add(puno);

    // Mano con palma + dedos curvados + pulgar
    const mano = new THREE.Group();
    mano.position.y = -forearmLen - 0.022;
    const palma = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.056, 0.024), matPiel);
    const dedos = new THREE.Mesh(new THREE.CapsuleGeometry(0.020, 0.024, 6, 10), matPiel);
    dedos.position.set(0, -0.034, 0.008);
    dedos.rotation.x = 0.35;
    const pulgar = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.022, 4, 8), matPiel);
    pulgar.position.set(-lado * 0.026, -0.008, 0.014);
    pulgar.rotation.z = lado * 0.55;
    mano.add(palma, dedos, pulgar);
    codoPivot.add(mano);

    return { hombroPivot, codoPivot, mano, posHombro };
  }

  const brazoIzq = crearBrazo(1);
  const brazoDer = crearBrazo(-1);

  // =========================================================================
  // PIERNAS CON JOINT CAPS, TOBILLO COMPENSADO Y TENIS DETALLADOS (IK 2 huesos)
  // =========================================================================
  function crearPierna(lado) {
    const caderaPivot = new THREE.Group();
    const posCadera = new THREE.Vector3(lado * (anchoCadera * 0.29), -0.04, 0);
    caderaPivot.position.copy(posCadera);
    pelvisGroup.add(caderaPivot);

    const capCadera = new THREE.Mesh(new THREE.SphereGeometry(0.062 * bm, 14, 12), matPantalon);
    caderaPivot.add(capCadera);

    const muslo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.060 * bm, 0.050 * bm, thighLen, 14),
      matPantalon,
    );
    muslo.position.y = -thighLen * 0.5;
    caderaPivot.add(muslo);

    const rodillaPivot = new THREE.Group();
    rodillaPivot.position.y = -thighLen;
    caderaPivot.add(rodillaPivot);

    const capRodilla = new THREE.Mesh(new THREE.SphereGeometry(0.051 * bm, 12, 10), matPantalon);
    rodillaPivot.add(capRodilla);

    const pantorrilla = new THREE.Mesh(
      new THREE.CylinderGeometry(0.049 * bm, 0.039 * bm, shinLen, 14),
      matPantalon,
    );
    pantorrilla.position.y = -shinLen * 0.5;
    rodillaPivot.add(pantorrilla);

    const bastilla = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044 * bm, 0.044 * bm, 0.028, 14),
      matPantalon,
    );
    bastilla.position.y = -shinLen + 0.014;
    rodillaPivot.add(bastilla);

    const tobilloPivot = new THREE.Group();
    tobilloPivot.position.y = -shinLen;
    rodillaPivot.add(tobilloPivot);

    // Tenis / Zapato estilizado (suela blanca, cuerpo ahusado, puntera y agujetas)
    const zapatoGrupo = new THREE.Group();
    zapatoGrupo.position.set(0, -footHeight * 0.55, 0.048);

    const suela = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.024, 0.235), matSuela);
    suela.position.y = -footHeight * 0.3;
    const cuerpoZapato = new THREE.Mesh(new THREE.BoxGeometry(0.090, footHeight * 0.65, 0.195), matZapato);
    cuerpoZapato.position.set(0, 0.006, -0.01);
    const puntera = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), matZapato);
    puntera.scale.set(0.98, 0.65, 1.15);
    puntera.position.set(0, -0.004, 0.088);

    zapatoGrupo.add(suela, cuerpoZapato, puntera);
    for (let i = 0; i < 3; i++) {
      const agujeta = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.008, 0.01), matSuela);
      agujeta.position.set(0, 0.034, 0.018 + i * 0.024);
      zapatoGrupo.add(agujeta);
    }
    tobilloPivot.add(zapatoGrupo);

    return { caderaPivot, rodillaPivot, tobilloPivot, posCadera };
  }

  const piernaIzq = crearPierna(1);
  const piernaDer = crearPierna(-1);

  activarSombras(rootGroup);

  /**
   * Resuelve un brazo con IK analítico de 2 huesos hacia un objetivo en espacio MUNDO.
   */
  function aplicarIKBrazo(brazo, lado, objetivoMundo) {
    torsoGroup.updateMatrixWorld(true);
    const objLocalTorso = torsoGroup.worldToLocal(objetivoMundo.clone());
    const poleLocal = new THREE.Vector3(lado * 0.45, -0.35, -0.82).normalize();
    const { articulacionMedia, extremoFinal } = resolverIK2Huesos(
      brazo.posHombro,
      objLocalTorso,
      upperArmLen,
      forearmLen,
      poleLocal,
    );

    orientarHuesoHacia(brazo.hombroPivot, brazo.posHombro, articulacionMedia);

    // Convertir `extremoFinal` al espacio local de `hombroPivot` para orientar el codo
    brazo.hombroPivot.updateMatrixWorld(true);
    const codoEnHombro = new THREE.Vector3(0, -upperArmLen, 0);
    const manoEnHombro = extremoFinal
      .clone()
      .sub(brazo.posHombro)
      .applyQuaternion(brazo.hombroPivot.quaternion.clone().invert());
    orientarHuesoHacia(brazo.codoPivot, codoEnHombro, manoEnHombro);
  }

  /**
   * Resuelve una pierna con IK analítico de 2 huesos hacia un tobillo fijo en el suelo (espacio MUNDO).
   */
  function aplicarIKPierna(pierna, tobilloMundo) {
    pelvisGroup.updateMatrixWorld(true);
    const objLocalPelvis = pelvisGroup.worldToLocal(tobilloMundo.clone());
    const poleRodilla = new THREE.Vector3(0, 0.08, 1.0).normalize();
    const { articulacionMedia, extremoFinal } = resolverIK2Huesos(
      pierna.posCadera,
      objLocalPelvis,
      thighLen,
      shinLen,
      poleRodilla,
    );

    orientarHuesoHacia(pierna.caderaPivot, pierna.posCadera, articulacionMedia);
    const rodillaEnCadera = new THREE.Vector3(0, -thighLen, 0);
    const tobilloEnCadera = extremoFinal
      .clone()
      .sub(pierna.posCadera)
      .applyQuaternion(pierna.caderaPivot.quaternion.clone().invert());
    orientarHuesoHacia(pierna.rodillaPivot, rodillaEnCadera, tobilloEnCadera);

    // Compensar tobillo para que la suela quede 100% horizontal paralela al suelo
    const qAcum = pierna.caderaPivot.quaternion.clone().multiply(pierna.rodillaPivot.quaternion);
    pierna.tobilloPivot.quaternion.copy(qAcum.invert());
  }

  /**
   * Aplica pose completa: pelvis, torso, IK de piernas (pies clavados a sueloY),
   * IK de brazos (hacia gripPoints o pose libre) y mirada automática.
   */
  function aplicarPoseCompleta({
    posicion = [0, 0, 0],
    rotacionY = 0,
    sueloY = 0,
    bajadaPelvis = 0, // 0 = de pie, 0.36 = agachado profundo
    desplazamientoPelvisZ = 0,
    torsoPitch = 0,
    torsoYaw = 0,
    expresion = 'neutral',
    frame = 0,
    pieIzqMundo = null,
    pieDerMundo = null,
    manoIzqMundo = null,
    manoDerMundo = null,
    brazosLibres = null, // { izqHombro, izqCodo, derHombro, derCodo }
    lookAtMundo = null,
    headYaw = 0,
    headPitch = 0,
  } = {}) {
    rootGroup.position.set(posicion[0], sueloY, posicion[2]);
    rootGroup.rotation.set(0, rotacionY, 0);

    pelvisGroup.position.set(0, legLength - bajadaPelvis, desplazamientoPelvisZ);
    torsoGroup.rotation.set(torsoPitch, torsoYaw, 0);

    rootGroup.updateMatrixWorld(true);

    // 1. Pies clavados al suelo con IK analítico de 2 huesos
    const defPieIzq = rootGroup.localToWorld(new THREE.Vector3(anchoCadera * 0.34, footHeight, 0.04));
    const defPieDer = rootGroup.localToWorld(new THREE.Vector3(-anchoCadera * 0.34, footHeight, -0.04));
    aplicarIKPierna(piernaIzq, pieIzqMundo || defPieIzq);
    aplicarIKPierna(piernaDer, pieDerMundo || defPieDer);

    // 2. Brazos: IK hacia ancla real o ángulos libres (ej. pensar / celebrar)
    if (manoIzqMundo) {
      aplicarIKBrazo(brazoIzq, 1, manoIzqMundo);
    } else if (brazosLibres?.izqHombro) {
      brazoIzq.hombroPivot.rotation.set(...brazosLibres.izqHombro);
      brazoIzq.codoPivot.rotation.set(...(brazosLibres.izqCodo || [-0.2, 0, 0]));
    } else {
      brazoIzq.hombroPivot.rotation.set(0.06, 0, 0.1);
      brazoIzq.codoPivot.rotation.set(-0.18, 0, 0);
    }

    if (manoDerMundo) {
      aplicarIKBrazo(brazoDer, -1, manoDerMundo);
    } else if (brazosLibres?.derHombro) {
      brazoDer.hombroPivot.rotation.set(...brazosLibres.derHombro);
      brazoDer.codoPivot.rotation.set(...(brazosLibres.derCodo || [-0.2, 0, 0]));
    } else {
      brazoDer.hombroPivot.rotation.set(0.06, 0, -0.1);
      brazoDer.codoPivot.rotation.set(-0.18, 0, 0);
    }

    // 3. Mirada automática hacia el objeto o ángulo manual
    if (lookAtMundo) {
      neckGroup.updateMatrixWorld(true);
      const localObj = neckGroup.worldToLocal(lookAtMundo.clone()).sub(headGroup.position);
      const yaw = Math.atan2(localObj.x, localObj.z);
      const distXZ = Math.hypot(localObj.x, localObj.z);
      const pitch = -Math.atan2(localObj.y, Math.max(0.05, distXZ));
      headGroup.rotation.y = THREE.MathUtils.clamp(yaw, -0.82, 0.82);
      headGroup.rotation.x = THREE.MathUtils.clamp(pitch, -0.45, 0.55);
    } else {
      headGroup.rotation.y = headYaw;
      headGroup.rotation.x = headPitch;
    }

    // 4. Expresión facial + parpadeo determinista
    const rostro = calcularParametrosRostro(expresion, frame);
    leftEye.scale.y = rostro.escalaOjoY;
    rightEye.scale.y = rostro.escalaOjoY;
    leftEyebrow.rotation.z = Math.PI / 2 + rostro.cejaIzqZ;
    rightEyebrow.rotation.z = Math.PI / 2 + rostro.cejaDerZ;
    leftEyebrow.position.y = 0.044 + rostro.cejaY;
    rightEyebrow.position.y = 0.044 + rostro.cejaY;
    mouth.rotation.x = rostro.bocaRotX;
    mouth.scale.y = rostro.bocaEscalaY;
    mouth.position.y = -0.04 + rostro.bocaY;
  }

  return {
    grupo: rootGroup,
    footHeight,
    aplicarPoseCompleta,
  };
}
