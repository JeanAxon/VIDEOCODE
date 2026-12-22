import * as THREE from 'three';
import { crearTexturaTela } from './texturasPBR.js';
import { resolverIK2Huesos, orientarHuesoHacia } from './fisicaIK.js';

export function crearPersonajeProcedural(config = {}) {
  const cfg = {
    height: 1.76,
    build: 'average',
    skinTone: '#e0ad8c',
    hairColor: '#231b18',
    topColor: '#26466d',
    shirtInnerColor: '#f3f5f8',
    bottomColor: '#2c3a4b',
    shoeColor: '#222730',
    ...config,
  };

  const sf = cfg.height / 1.75;
  const bm = { slim: 0.88, average: 1.0, broad: 1.14 }[cfg.build] || 1.0;

  const M = {
    footHeight: 0.085 * sf,
    thighLen: 0.42 * sf,
    shinLen: 0.39 * sf,
    legLength: (0.085 + 0.42 + 0.39) * sf,
    torsoLength: 0.52 * sf,
    shoulderHalfWidth: 0.195 * bm,
    hipHalfWidth: 0.105 * bm,
    upperArmLen: 0.295 * sf,
    forearmLen: 0.265 * sf,
    handGripOffset: 0.045 * sf,
    headRadius: 0.118 * (0.86 + 0.14 * sf),
  };

  const texChaqueta = crearTexturaTela(cfg.topColor, 'chaqueta_p', 3);
  const texPantalon = crearTexturaTela(cfg.bottomColor, 'denim_p', 4);
  const texCamiseta = crearTexturaTela(cfg.shirtInnerColor, 'camiseta_p', 3);

  const matPiel = new THREE.MeshStandardMaterial({ color: cfg.skinTone, roughness: 0.62, metalness: 0.02 });
  const matCabello = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.72, metalness: 0.05 });
  const matChaqueta = new THREE.MeshStandardMaterial({
    map: texChaqueta.map,
    bumpMap: texChaqueta.bumpMap,
    bumpScale: 0.008,
    roughness: 0.82,
  });
  const matCamiseta = new THREE.MeshStandardMaterial({
    map: texCamiseta.map,
    bumpMap: texCamiseta.bumpMap,
    bumpScale: 0.004,
    roughness: 0.86,
  });
  const matPantalon = new THREE.MeshStandardMaterial({
    map: texPantalon.map,
    bumpMap: texPantalon.bumpMap,
    bumpScale: 0.01,
    roughness: 0.86,
  });
  const matCinturon = new THREE.MeshStandardMaterial({ color: '#3b2618', roughness: 0.52, metalness: 0.1 });
  const matHebilla = new THREE.MeshStandardMaterial({ color: '#c8b482', roughness: 0.28, metalness: 0.85 });
  const matTenis = new THREE.MeshStandardMaterial({ color: cfg.shoeColor, roughness: 0.72 });
  const matSuela = new THREE.MeshStandardMaterial({ color: '#f1f3f5', roughness: 0.78 });

  const root = new THREE.Group();
  root.name = 'personaje_procedural';

  // Pelvis (pivote central)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, M.legLength - 0.005, 0);
  root.add(pelvis);

  // Torso LatheGeometry anatómico
  const torsoGrupo = new THREE.Group();
  pelvis.add(torsoGrupo);

  const perfilTorso = [
    new THREE.Vector2(0.0, -0.06),
    new THREE.Vector2(0.135, -0.04),
    new THREE.Vector2(0.125, 0.04),
    new THREE.Vector2(0.138, 0.18),
    new THREE.Vector2(0.165, 0.34),
    new THREE.Vector2(0.175, 0.44),
    new THREE.Vector2(0.14, 0.49),
    new THREE.Vector2(0.068, 0.52),
  ];
  const geoTorso = new THREE.LatheGeometry(perfilTorso, 28);
  geoTorso.scale(bm, sf, 0.68 * bm);
  const mallaTorso = new THREE.Mesh(geoTorso, matChaqueta);
  mallaTorso.castShadow = true;
  mallaTorso.receiveShadow = true;
  torsoGrupo.add(mallaTorso);

  // Camiseta interior en V pegada al pecho (solo sector frontal en +Z)
  const geoCamisetaV = new THREE.CylinderGeometry(0.142 * bm, 0.125 * bm, 0.24 * sf, 16, 1, true, -0.26, 0.52);
  geoCamisetaV.scale(1, 1, 0.72);
  const mallaCamisetaV = new THREE.Mesh(geoCamisetaV, matCamiseta);
  mallaCamisetaV.position.set(0, 0.36 * sf, 0.006);
  torsoGrupo.add(mallaCamisetaV);

  // Cinturón ceñido
  const geoCinturon = new THREE.CylinderGeometry(0.132 * bm, 0.134 * bm, 0.042 * sf, 28);
  geoCinturon.scale(1, 1, 0.7);
  const mallaCinturon = new THREE.Mesh(geoCinturon, matCinturon);
  mallaCinturon.position.set(0, 0.025 * sf, 0);
  torsoGrupo.add(mallaCinturon);

  const hebilla = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.046, 0.018), matHebilla);
  hebilla.position.set(0, 0.025 * sf, 0.092 * bm);
  torsoGrupo.add(hebilla);

  // Cuello continuo
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * bm, 0.064 * bm, 0.105 * sf, 18), matPiel);
  cuello.position.set(0, 0.535 * sf, 0.004);
  cuello.castShadow = true;
  torsoGrupo.add(cuello);

  // Cabeza elipsoidal + rostro en 4 capas + cabello esculpido (nuca 100% cubierta, frente despejada)
  const cabezaGrupo = new THREE.Group();
  cabezaGrupo.position.set(0, 0.58 * sf + M.headRadius * 0.96, 0.006);
  torsoGrupo.add(cabezaGrupo);

  const rx = M.headRadius * 0.92;
  const ry = M.headRadius * 1.06;
  const rz = M.headRadius * 0.96;

  function zFrenteCabeza(x, y) {
    const inside = 1 - (x / rx) ** 2 - (y / ry) ** 2;
    return rz * Math.sqrt(Math.max(0.01, inside));
  }

  const geoCraneo = new THREE.SphereGeometry(1, 28, 22);
  geoCraneo.scale(rx, ry, rz);
  const craneo = new THREE.Mesh(geoCraneo, matPiel);
  craneo.castShadow = true;
  cabezaGrupo.add(craneo);

  // Cabello corto esculpido sobre el mismo elipsoide craneal
  const geoPelo = new THREE.SphereGeometry(1, 32, 24);
  const posP = geoPelo.attributes.position;
  for (let i = 0; i < posP.count; i++) {
    const x = posP.getX(i);
    const y = posP.getY(i);
    const z = posP.getZ(i);
    const tAtras = THREE.MathUtils.clamp((0.25 - z) / 1.15, 0, 1);
    const yCorte = THREE.MathUtils.lerp(0.56, -0.42, tAtras * tAtras * (3 - 2 * tAtras));
    const volumen = y > yCorte
      ? 1.058 + Math.max(0, y) * 0.048 + (z > 0.35 && y > 0.48 ? 0.038 : 0)
      : 0.94;
    if (y < yCorte) {
      posP.setXYZ(i, x * rx * 0.92, yCorte * ry * 0.99, z * rz * 0.92);
    } else {
      posP.setXYZ(i, x * rx * volumen, y * ry * volumen, z * rz * volumen);
    }
  }
  geoPelo.computeVertexNormals();
  const cabello = new THREE.Mesh(geoPelo, matCabello);
  cabello.castShadow = true;
  cabezaGrupo.add(cabello);

  // Orejas
  for (const lado of [-1, 1]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), matPiel);
    oreja.scale.set(0.55, 1.15, 0.72);
    oreja.position.set(lado * rx * 0.97, 0.02 * ry, -0.01);
    cabezaGrupo.add(oreja);
  }

  // Ojos en 4 capas (esclerótica + iris + pupila + catchlight)
  const matBlanco = new THREE.MeshStandardMaterial({ color: '#fbfcfd', roughness: 0.2 });
  const matIris = new THREE.MeshStandardMaterial({ color: '#3b2818', roughness: 0.25 });
  const matPupila = new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.1 });
  const matBrillo = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const cejas = [];

  for (const lado of [-1, 1]) {
    const ex = lado * 0.036;
    const ey = 0.08 * ry;
    const ez = zFrenteCabeza(ex, ey) - 0.003;

    const ojo = new THREE.Group();
    ojo.position.set(ex, ey, ez);
    ojo.add(new THREE.Mesh(new THREE.SphereGeometry(0.0155, 14, 12), matBlanco));

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 12, 10), matIris);
    iris.position.set(0, 0, 0.009);
    ojo.add(iris);

    const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 8), matPupila);
    pupila.position.set(0, 0, 0.0145);
    ojo.add(pupila);

    const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.0024, 8, 6), matBrillo);
    brillo.position.set(0.0032, 0.0035, 0.0175);
    ojo.add(brillo);

    cabezaGrupo.add(ojo);

    // Ceja en piel libre sobre el ojo
    const cy = 0.29 * ry;
    const cz = zFrenteCabeza(ex, cy) + 0.005;
    const ceja = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.024, 4, 8), matCabello);
    ceja.rotation.z = Math.PI / 2;
    ceja.position.set(ex, cy, cz);
    cabezaGrupo.add(ceja);
    cejas.push({ mesh: ceja, lado, yBase: cy });
  }

  // Nariz
  const ny = -0.08 * ry;
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), matPiel);
  nariz.scale.set(0.85, 1.05, 1.35);
  nariz.position.set(0, ny, zFrenteCabeza(0, ny) + 0.012);
  cabezaGrupo.add(nariz);

  // Boca expresiva
  const by = -0.38 * ry;
  const matBoca = new THREE.MeshStandardMaterial({ color: '#8f4742', roughness: 0.55 });
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0042, 8, 16, Math.PI), matBoca);
  boca.position.set(0, by, zFrenteCabeza(0, by) + 0.002);
  boca.rotation.z = Math.PI; // sonrisa por defecto
  cabezaGrupo.add(boca);

  // Helper para segmentos musculares ahusados (LatheGeometry)
  function crearSegmentoAhusado(rArriba, rAbajo, largo, material) {
    const pts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(rArriba, 0),
      new THREE.Vector2(rArriba * 0.96, -largo * 0.25),
      new THREE.Vector2(THREE.MathUtils.lerp(rArriba, rAbajo, 0.55), -largo * 0.62),
      new THREE.Vector2(rAbajo, -largo),
      new THREE.Vector2(0.001, -largo),
    ];
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), material);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Helper tenis esculpido ExtrudeGeometry
  function crearTenis() {
    const g = new THREE.Group();
    const forma = new THREE.Shape();
    forma.moveTo(-0.075, 0.0);
    forma.lineTo(0.165, 0.0);
    forma.quadraticCurveTo(0.195, 0.01, 0.19, 0.038);
    forma.quadraticCurveTo(0.15, 0.072, 0.055, 0.082);
    forma.lineTo(-0.052, 0.088);
    forma.quadraticCurveTo(-0.082, 0.06, -0.075, 0.0);

    const geoUpper = new THREE.ExtrudeGeometry(forma, {
      depth: 0.074,
      bevelEnabled: true,
      bevelThickness: 0.011,
      bevelSize: 0.008,
      bevelSegments: 3,
    });
    geoUpper.translate(-0.04, 0.018, -0.037);
    geoUpper.rotateY(-Math.PI / 2); // puntera hacia +Z
    const upper = new THREE.Mesh(geoUpper, matTenis);
    upper.castShadow = true;
    g.add(upper);

    // Entresuela blanca
    const formaSuela = new THREE.Shape();
    formaSuela.moveTo(-0.08, 0.0);
    formaSuela.lineTo(0.172, 0.0);
    formaSuela.quadraticCurveTo(0.198, 0.006, 0.192, 0.022);
    formaSuela.lineTo(-0.078, 0.024);
    formaSuela.closePath();
    const geoSuela = new THREE.ExtrudeGeometry(formaSuela, {
      depth: 0.082,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    geoSuela.translate(-0.04, 0.0, -0.041);
    geoSuela.rotateY(-Math.PI / 2);
    const suela = new THREE.Mesh(geoSuela, matSuela);
    suela.castShadow = true;
    g.add(suela);

    return g;
  }

  // Cadera / pelvis de pantalón continua entre cinturón y muslos (cero hueco)
  const geoCadera = new THREE.SphereGeometry(0.145 * bm, 22, 16);
  geoCadera.scale(1.02, 0.72 * sf, 0.68);
  const mallaCadera = new THREE.Mesh(geoCadera, matPantalon);
  mallaCadera.position.set(0, -0.025 * sf, 0);
  mallaCadera.castShadow = true;
  mallaCadera.receiveShadow = true;
  pelvis.add(mallaCadera);

  // Piernas con IK
  function crearPierna(lado) {
    const cadera = new THREE.Group();
    cadera.position.set(lado * M.hipHalfWidth, -0.02, 0);
    pelvis.add(cadera);

    const capCadera = new THREE.Mesh(new THREE.SphereGeometry(0.076 * bm, 14, 12), matPantalon);
    cadera.add(capCadera);

    cadera.add(crearSegmentoAhusado(0.074 * bm, 0.056 * bm, M.thighLen, matPantalon));
    const capRodilla = new THREE.Mesh(new THREE.SphereGeometry(0.054 * bm, 14, 12), matPantalon);
    capRodilla.position.set(0, -M.thighLen, 0);
    cadera.add(capRodilla);

    const rodilla = new THREE.Group();
    rodilla.position.set(0, -M.thighLen, 0);
    cadera.add(rodilla);

    rodilla.add(crearSegmentoAhusado(0.055 * bm, 0.042 * bm, M.shinLen, matPantalon));

    const tobillo = new THREE.Group();
    tobillo.position.set(0, -M.shinLen, 0);
    rodilla.add(tobillo);

    const tenis = crearTenis();
    tenis.position.set(0, -M.footHeight, 0);
    tobillo.add(tenis);

    return { cadera, rodilla, tobillo, lado };
  }

  const piernaIzq = crearPierna(1);
  const piernaDer = crearPierna(-1);

  // Brazos con IK + mano con pulgar
  function crearBrazo(lado) {
    const hombro = new THREE.Group();
    hombro.position.set(lado * (0.172 * bm), 0.44 * sf, 0);
    torsoGrupo.add(hombro);

    const capHombro = new THREE.Mesh(new THREE.SphereGeometry(0.055 * bm, 14, 12), matChaqueta);
    hombro.add(capHombro);
    hombro.add(crearSegmentoAhusado(0.052 * bm, 0.041 * bm, M.upperArmLen, matChaqueta));

    const codo = new THREE.Group();
    codo.position.set(0, -M.upperArmLen, 0);
    hombro.add(codo);

    const capCodo = new THREE.Mesh(new THREE.SphereGeometry(0.041 * bm, 12, 10), matChaqueta);
    codo.add(capCodo);
    codo.add(crearSegmentoAhusado(0.041 * bm, 0.032 * bm, M.forearmLen, matChaqueta));

    const muneca = new THREE.Group();
    muneca.position.set(0, -M.forearmLen, 0);
    codo.add(muneca);

    const palma = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.072, 0.026), matPiel);
    palma.position.set(0, -0.036, 0);
    palma.castShadow = true;
    muneca.add(palma);

    const pulgar = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.028, 4, 8), matPiel);
    pulgar.position.set(-lado * 0.032, -0.028, 0.012);
    pulgar.rotation.z = lado * 0.45;
    muneca.add(pulgar);

    return { hombro, codo, muneca, lado };
  }

  const brazoIzq = crearBrazo(1);
  const brazoDer = crearBrazo(-1);

  function actualizarExpresion(modo = 'neutral') {
    for (const c of cejas) {
      if (modo === 'worried') {
        c.mesh.position.y = c.yBase + 0.004;
        c.mesh.rotation.z = Math.PI / 2 - c.lado * 0.24;
      } else if (modo === 'surprised') {
        c.mesh.position.y = c.yBase + 0.01;
        c.mesh.rotation.z = Math.PI / 2;
      } else {
        c.mesh.position.y = c.yBase;
        c.mesh.rotation.z = Math.PI / 2 + c.lado * 0.04;
      }
    }
    if (modo === 'happy' || modo === 'relieved') {
      boca.rotation.z = Math.PI;
      boca.scale.set(1.15, 0.85, 1);
    } else if (modo === 'worried') {
      boca.rotation.z = 0;
      boca.scale.set(0.95, 0.72, 1);
    } else if (modo === 'surprised') {
      boca.rotation.z = 0;
      boca.scale.set(0.65, 1.3, 1);
    } else {
      boca.rotation.z = Math.PI;
      boca.scale.set(0.85, 0.35, 1);
    }
  }

  function resolverPiernaIK(pierna, objetivoTobilloMundo, poleDirMundo) {
    root.updateMatrixWorld(true);
    const origenCaderaMundo = new THREE.Vector3();
    pierna.cadera.getWorldPosition(origenCaderaMundo);

    const ik = resolverIK2Huesos(origenCaderaMundo, objetivoTobilloMundo, M.thighLen, M.shinLen, poleDirMundo);

    const invPelvis = pelvis.matrixWorld.clone().invert();
    const origL = origenCaderaMundo.clone().applyMatrix4(invPelvis);
    const rodL = ik.articulacionMedia.clone().applyMatrix4(invPelvis);
    orientarHuesoHacia(pierna.cadera, origL, rodL);

    pierna.cadera.updateMatrixWorld(true);
    const invCadera = pierna.cadera.matrixWorld.clone().invert();
    const rodL2 = ik.articulacionMedia.clone().applyMatrix4(invCadera);
    const tobL2 = ik.extremoFinal.clone().applyMatrix4(invCadera);
    orientarHuesoHacia(pierna.rodilla, rodL2, tobL2);

    // Mantener suela plana sobre y = 0
    pierna.rodilla.updateMatrixWorld(true);
    const qRodMundo = new THREE.Quaternion();
    pierna.rodilla.getWorldQuaternion(qRodMundo);
    const qRootMundo = new THREE.Quaternion();
    root.getWorldQuaternion(qRootMundo);
    pierna.tobillo.quaternion.copy(qRodMundo).invert().multiply(qRootMundo);
  }

  function resolverBrazoIK(brazo, objetivoManoMundo, poleDirMundo) {
    root.updateMatrixWorld(true);
    const origenHombroMundo = new THREE.Vector3();
    brazo.hombro.getWorldPosition(origenHombroMundo);

    const ik = resolverIK2Huesos(origenHombroMundo, objetivoManoMundo, M.upperArmLen, M.forearmLen, poleDirMundo);

    const invTorso = torsoGrupo.matrixWorld.clone().invert();
    const origL = origenHombroMundo.clone().applyMatrix4(invTorso);
    const codoL = ik.articulacionMedia.clone().applyMatrix4(invTorso);
    orientarHuesoHacia(brazo.hombro, origL, codoL);

    brazo.hombro.updateMatrixWorld(true);
    const invHombro = brazo.hombro.matrixWorld.clone().invert();
    const codoL2 = ik.articulacionMedia.clone().applyMatrix4(invHombro);
    const munL2 = ik.extremoFinal.clone().applyMatrix4(invHombro);
    orientarHuesoHacia(brazo.codo, codoL2, munL2);

    return ik;
  }

  function actualizarPose({
    pelvisY = M.legLength - 0.008,
    torsoPitch = 0.04,
    torsoYaw = 0,
    cabezaPitch = 0,
    cabezaYaw = 0,
    expresion = 'neutral',
    objetivoManoIzqMundo = null,
    objetivoManoDerMundo = null,
    tRespiracion = 0,
  } = {}) {
    pelvis.position.y = pelvisY + Math.sin(tRespiracion * 2.1) * 0.005;
    torsoGrupo.rotation.set(torsoPitch, torsoYaw, 0);
    cabezaGrupo.rotation.set(cabezaPitch, cabezaYaw, 0);
    actualizarExpresion(expresion);

    // Pies clavados en y = 0 (postura natural estable)
    root.updateMatrixWorld(true);
    const frenteMundo = new THREE.Vector3(0, 0, 1).applyQuaternion(root.quaternion);
    const pieIzqMundo = new THREE.Vector3(M.hipHalfWidth + 0.025, M.footHeight, 0.02).applyMatrix4(root.matrixWorld);
    const pieDerMundo = new THREE.Vector3(-(M.hipHalfWidth + 0.025), M.footHeight, -0.02).applyMatrix4(root.matrixWorld);
    pieIzqMundo.y = M.footHeight;
    pieDerMundo.y = M.footHeight;

    resolverPiernaIK(piernaIzq, pieIzqMundo, frenteMundo);
    resolverPiernaIK(piernaDer, pieDerMundo, frenteMundo);

    // Brazos por IK
    const poleIzq = new THREE.Vector3(0.45, -0.35, -0.65).applyQuaternion(root.quaternion).normalize();
    const poleDer = new THREE.Vector3(-0.45, -0.35, -0.65).applyQuaternion(root.quaternion).normalize();

    const defaultIzq = new THREE.Vector3(M.shoulderHalfWidth + 0.05, pelvisY + 0.08, 0.14).applyMatrix4(root.matrixWorld);
    const defaultDer = new THREE.Vector3(-(M.shoulderHalfWidth + 0.05), pelvisY + 0.08, 0.14).applyMatrix4(root.matrixWorld);

    resolverBrazoIK(brazoIzq, objetivoManoIzqMundo || defaultIzq, poleIzq);
    resolverBrazoIK(brazoDer, objetivoManoDerMundo || defaultDer, poleDer);
  }

  return {
    root,
    pelvis,
    torsoGrupo,
    cabezaGrupo,
    medidas: M,
    actualizarPose,
  };
}
