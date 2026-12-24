// Consultorio clínico 3D continuo + Paciente anatómico v5 sentado en la camilla
// Sigue las reglas duras v5 de `video-3d-procedural-remotion/references/personaje-procedural.md`:
// - Cabeza con elipsoide craneal único, ojos en 4 capas, cejas en piel libre, cabello esculpido con nuca 100% cubierta y frente despejada
// - Torso LatheGeometry, hombros continuos, extremidades ahusadas LatheGeometry, tenis esculpidos ExtrudeGeometry
// - Rodilla derecha héroe en el origen mundial (0, 0, 0) para acoplamiento exacto del cutaway anatómico in situ
import * as THREE from 'three';
import {
  crearTexturaPiel,
  crearBumpPiel,
  crearTexturaHiloSucio,
} from './texturasPBR.js';

function crearCabelloCortoEsculpido(rx, ry, rz, matCabello) {
  const geo = new THREE.SphereGeometry(1, 32, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Frente (z > 0): corta alto (+0.58) -> frente despejada y cejas 100% libres
    // Lados (z ≈ 0): baja (+0.12) sobre las orejas
    // Nuca (z < 0): baja hasta (-0.45) -> cobertura completa sin nuca pelada
    const tAtras = THREE.MathUtils.clamp((0.25 - z) / 1.15, 0, 1);
    const yCorte = THREE.MathUtils.lerp(0.58, -0.45, tAtras * tAtras * (3 - 2 * tAtras));
    const volumen = y > yCorte ? 1.055 + Math.max(0, y) * 0.045 + (z > 0.35 && y > 0.5 ? 0.03 : 0) : 0.92;
    if (y < yCorte) {
      pos.setXYZ(i, x * rx * 0.91, yCorte * ry * 0.98, z * rz * 0.91);
    } else {
      pos.setXYZ(i, x * rx * volumen, y * ry * volumen, z * rz * volumen);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, matCabello);
  mesh.castShadow = true;
  return mesh;
}

function crearTenisEsculpido(matZapato, matSuela) {
  const g = new THREE.Group();
  // Perfil lateral esculpido del tenis (talón curvo, empeine con pendiente, puntera redondeada)
  const forma = new THREE.Shape();
  forma.moveTo(-0.075, 0.02);
  forma.quadraticCurveTo(-0.088, 0.06, -0.055, 0.082); // talón
  forma.lineTo(0.01, 0.085); // cuello tobillo
  forma.quadraticCurveTo(0.075, 0.075, 0.13, 0.048); // empeine
  forma.quadraticCurveTo(0.175, 0.036, 0.17, 0.018); // puntera redondeada
  forma.lineTo(-0.075, 0.018);

  const cuerpo = new THREE.Mesh(
    new THREE.ExtrudeGeometry(forma, {
      depth: 0.082,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.008,
      bevelSegments: 3,
    }),
    matZapato
  );
  cuerpo.rotation.y = -Math.PI / 2;
  cuerpo.position.set(0.041, -0.085, 0.0);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  g.add(cuerpo);

  // Entresuela blanca ligeramente más ancha
  const suela = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.022, 0.26), matSuela);
  suela.position.set(0, -0.074, 0.048);
  suela.castShadow = true;
  g.add(suela);

  // 3 agujetas curvas sobre el empeine
  for (let i = 0; i < 3; i++) {
    const ag = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 6, 12, Math.PI), matSuela);
    ag.position.set(0, -0.028 - i * 0.008, 0.045 + i * 0.026);
    g.add(ag);
  }
  return g;
}

function crearNudoMini(matHilo, escala = 0.012) {
  const g = new THREE.Group();
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.68 * escala, 0.32 * escala, 8, 12), matHilo);
  t1.rotation.set(0.4, 0.3, 0.2);
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.62 * escala, 0.3 * escala, 8, 12), matHilo);
  t2.rotation.set(-0.4, 0.6, 0.8);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * escala, 0.2 * escala, 3.4 * escala, 6), matHilo);
  c1.position.set(-1.1 * escala, 1.3 * escala, 0.3 * escala);
  c1.rotation.z = 0.65;
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * escala, 0.18 * escala, 3.0 * escala, 6), matHilo);
  c2.position.set(-1.6 * escala, 0.6 * escala, -0.3 * escala);
  c2.rotation.z = 1.15;
  g.add(t1, t2, c1, c2);
  return g;
}

function crearHeridaConPuntos({ cantidad = 6, largo = 0.095, ancho = 0.026, grosor = 0.0011, matHilo }) {
  const g = new THREE.Group();
  const matCic = new THREE.MeshStandardMaterial({ color: 0x9b3e3c, roughness: 0.52 });
  const cic = new THREE.Mesh(new THREE.CapsuleGeometry(grosor * 1.4, largo, 6, 10), matCic);
  g.add(cic);

  const puntos = [];
  for (let i = 0; i < cantidad; i++) {
    const y = largo * 0.44 - (i / Math.max(1, cantidad - 1)) * (largo * 0.88);
    const zOff = -Math.abs(y) * 0.05;
    const pg = new THREE.Group();
    pg.position.set(0, y, zOff);

    for (const xOr of [-ancho * 0.5, ancho * 0.5]) {
      const orif = new THREE.Mesh(
        new THREE.CircleGeometry(grosor * 2.1, 10),
        new THREE.MeshBasicMaterial({ color: 0x8e3230 })
      );
      orif.position.set(xOr, y, zOff + 0.0005);
      g.add(orif);
    }

    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-ancho * 0.5, 0, -0.0015),
      new THREE.Vector3(-ancho * 0.2, 0, 0.0038),
      new THREE.Vector3(ancho * 0.2, 0, 0.0038),
      new THREE.Vector3(ancho * 0.5, 0, -0.0015),
    ]);
    const hilo = new THREE.Mesh(new THREE.TubeGeometry(curva, 14, grosor, 8, false), matHilo);
    hilo.castShadow = true;
    const nudo = crearNudoMini(matHilo, grosor * 2.5);
    nudo.position.set(-ancho * 0.25, 0, 0.0038);
    pg.add(hilo, nudo);
    g.add(pg);
    puntos.push({ grupo: pg, yBase: y, zBase: zOff });
  }
  return { grupo: g, puntos };
}

/**
 * Construye el Consultorio 3D completo + Paciente anatómico v5 sentado en la camilla
 * Coordenadas clave (metros):
 * - Rodilla derecha héroe (con 6 puntos + Steri-Strips + señales): (0, 0, 0)
 * - Rostro / mejilla derecha (con 3 puntos finos): (-0.06, +0.76, -0.32)
 * - Antebrazo derecho (con 5 puntos): (+0.15, +0.16, -0.24)
 */
export function construirConsultorioYPaciente() {
  const mundo = new THREE.Group();

  // =========================================================================
  // 1) CONSULTORIO CLÍNICO 3D (mismo espacio continuo para los 99.70 s)
  // =========================================================================
  const consultorio = new THREE.Group();
  const sueloY = -0.56;

  // Suelo clínico suave gris-azulado
  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b4a52, roughness: 0.78 })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.set(0, sueloY, -1.2);
  suelo.receiveShadow = true;
  consultorio.add(suelo);

  // Pared trasera de consultorio verde-salvia clínica
  const paredTrasera = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshStandardMaterial({ color: 0x4b625f, roughness: 0.85 })
  );
  paredTrasera.position.set(0, 1.5, -2.6);
  paredTrasera.receiveShadow = true;
  consultorio.add(paredTrasera);

  // Zócalo + gabinete médico desenfocado al fondo
  const gabinete = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.2, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 })
  );
  gabinete.position.set(1.15, sueloY + 0.6, -2.25);
  gabinete.castShadow = true;
  gabinete.receiveShadow = true;
  consultorio.add(gabinete);

  // Camilla médica acolchada donde está sentado el paciente
  const matColchon = new THREE.MeshStandardMaterial({ color: 0xe6eef4, roughness: 0.62 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.75 });
  const colchon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.92), matColchon);
  colchon.position.set(-0.11, -0.14, -0.5);
  colchon.castShadow = true;
  colchon.receiveShadow = true;
  consultorio.add(colchon);

  const marco = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.95), matMetal);
  marco.position.set(-0.11, -0.22, -0.5);
  consultorio.add(marco);

  for (const [px, pz] of [
    [-0.64, -0.08],
    [0.42, -0.08],
    [-0.64, -0.92],
    [0.42, -0.92],
  ]) {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 12), matMetal);
    pata.position.set(px, sueloY + 0.17, pz);
    pata.castShadow = true;
    consultorio.add(pata);
  }

  // Mesa auxiliar de acero a la derecha con gasa estéril
  const mesaAux = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.38), matMetal);
  mesaAux.position.set(0.75, -0.16, -0.35);
  mesaAux.receiveShadow = true;
  consultorio.add(mesaAux);

  mundo.add(consultorio);

  // =========================================================================
  // 2) PACIENTE ANATÓMICO V5 SENTADO EN LA CAMILLA
  // =========================================================================
  const paciente = new THREE.Group();
  const texPielSuave = crearTexturaPiel({ conVello: false });
  const texPielPierna = crearTexturaPiel({ conVello: true });
  const bumpPiel = crearBumpPiel();

  const matPielCara = new THREE.MeshStandardMaterial({
    map: texPielSuave,
    bumpMap: bumpPiel,
    bumpScale: 0.002,
    roughness: 0.58,
    metalness: 0.02,
  });
  const matPielCuerpo = new THREE.MeshStandardMaterial({
    map: texPielPierna,
    bumpMap: bumpPiel,
    bumpScale: 0.0025,
    roughness: 0.6,
    metalness: 0.02,
  });
  const matCabello = new THREE.MeshStandardMaterial({ color: 0x261c15, roughness: 0.78, metalness: 0.04 });
  const matCamiseta = new THREE.MeshStandardMaterial({ color: 0x2d4a64, roughness: 0.84, metalness: 0.03 });
  const matShort = new THREE.MeshStandardMaterial({ color: 0x181e28, roughness: 0.86, metalness: 0.02 });
  const matZapato = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.62, metalness: 0.06 });
  const matSuela = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 });
  const matBoca = new THREE.MeshStandardMaterial({ color: 0x99524c, roughness: 0.58 });
  const matHilo = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio(),
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.18,
    roughness: 0.38,
  });

  // Centro de la pelvis sentada sobre el colchón (rodilla derecha quedará en (0, 0, 0)!)
  const pelvisX = -0.105;
  const pelvisY = -0.01;
  const pelvisZ = -0.4;
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(pelvisX, pelvisY, pelvisZ);
  paciente.add(pelvisGroup);

  // Pelvis / short
  const cadera = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.15, 0.13, 24), matShort);
  cadera.scale.set(1.05, 1.0, 0.76);
  cadera.position.y = 0.0;
  cadera.castShadow = true;
  pelvisGroup.add(cadera);

  // Torso esculpido LatheGeometry (regla dura v5)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.05, 0);
  pelvisGroup.add(torsoGroup);

  const perfilTorso = [
    new THREE.Vector2(0.0, -0.04),
    new THREE.Vector2(0.142, -0.02),
    new THREE.Vector2(0.132, 0.06), // cintura
    new THREE.Vector2(0.146, 0.2), // costillas
    new THREE.Vector2(0.172, 0.35), // pecho
    new THREE.Vector2(0.182, 0.45), // hombros/clavícula
    new THREE.Vector2(0.142, 0.5), // trapecio suave
    new THREE.Vector2(0.066, 0.53), // base cuello
  ];
  const torsoGeo = new THREE.LatheGeometry(perfilTorso, 32);
  torsoGeo.scale(1.0, 1.0, 0.68);
  const torsoMesh = new THREE.Mesh(torsoGeo, matCamiseta);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  // Cuello conectado sin escalón
  const cuelloMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.1, 18), matPielCara);
  cuelloMesh.position.set(0, 0.56, 0.005);
  cuelloMesh.castShadow = true;
  torsoGroup.add(cuelloMesh);

  // Cabeza anatómica v5 (elipsoide craneal único)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.715, 0.015);
  torsoGroup.add(headGroup);

  const rx = 0.108;
  const ry = 0.125;
  const rz = 0.113;
  const zFrente = (x, y) => rz * Math.sqrt(Math.max(0.02, 1 - (x / rx) ** 2 - (y / ry) ** 2));

  const cráneo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), matPielCara);
  cráneo.scale.set(rx, ry, rz);
  cráneo.castShadow = true;
  cráneo.receiveShadow = true;
  headGroup.add(cráneo);

  // Cabello corto esculpido v5 (frente despejada >= 15%, nuca 100% cubierta)
  const cabello = crearCabelloCortoEsculpido(rx, ry, rz, matCabello);
  headGroup.add(cabello);

  // Orejas laterales
  for (const s of [-1, 1]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.023, 14, 12), matPielCara);
    oreja.scale.set(0.55, 1.18, 0.85);
    oreja.position.set(s * rx * 0.94, -0.004, -0.008);
    headGroup.add(oreja);
  }

  // Nariz estilizada integrada
  const nariz = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.026, 8, 10), matPielCara);
  nariz.position.set(0, -0.008 * ry * 8, zFrente(0, -0.01) + 0.008);
  nariz.rotation.x = -0.22;
  headGroup.add(nariz);

  // Ojos en 4 capas (esclerótica + iris + pupila + catchlight)
  const crearOjo = (x) => {
    const og = new THREE.Group();
    const yO = 0.08 * ry;
    og.position.set(x, yO, zFrente(x, yO) - 0.004);
    const esclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.0165, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 })
    );
    esclera.scale.set(1, 1.05, 0.62);
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.01, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x473022, roughness: 0.2 })
    );
    iris.scale.set(1, 1, 0.55);
    iris.position.z = 0.008;
    const pupila = new THREE.Mesh(
      new THREE.SphereGeometry(0.0055, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 })
    );
    pupila.position.z = 0.011;
    const brillo = new THREE.Mesh(
      new THREE.SphereGeometry(0.003, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    brillo.position.set(0.004, 0.004, 0.0135);
    og.add(esclera, iris, pupila, brillo);
    return og;
  };
  const ojoIzq = crearOjo(-0.036);
  const ojoDer = crearOjo(0.036);
  headGroup.add(ojoIzq, ojoDer);

  // Cejas sobre piel despejada (nunca tocando el cabello)
  const geoCeja = new THREE.CapsuleGeometry(0.0045, 0.025, 4, 8);
  for (const s of [-1, 1]) {
    const ceja = new THREE.Mesh(geoCeja, matCabello);
    ceja.rotation.z = Math.PI / 2;
    const yC = 0.29 * ry;
    ceja.position.set(s * 0.036, yC, zFrente(s * 0.036, yC) + 0.003);
    headGroup.add(ceja);
  }

  // Boca tranquila
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0042, 8, 16, Math.PI), matBoca);
  boca.rotation.z = Math.PI;
  boca.position.set(0, -0.38 * ry, zFrente(0, -0.38 * ry) + 0.002);
  headGroup.add(boca);

  // Herida limpia de 3 puntos finos en la mejilla derecha (visible solo en Beat 11: CARA · 5 DÍAS)
  const heridaCara = crearHeridaConPuntos({ cantidad: 3, largo: 0.036, ancho: 0.013, grosor: 0.00075, matHilo });
  heridaCara.grupo.position.set(0.062, -0.018, zFrente(0.062, -0.018) + 0.001);
  heridaCara.grupo.rotation.set(0.08, 0.62, -0.2);
  heridaCara.grupo.visible = false;
  headGroup.add(heridaCara.grupo);

  // --- BRAZOS ARTICULADOS CONTINUOS (con antebrazo derecho apoyado mostrando 5 puntos en Beat 11) ---
  let heridaBrazoRef = null;
  const crearBrazo = (lado, conHerida = false) => {
    const hombroPivot = new THREE.Group();
    hombroPivot.position.set(lado * 0.185, 0.445, 0.0);
    torsoGroup.add(hombroPivot);

    // Manga corta de camiseta + joint cap de hombro
    const capHombro = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), matCamiseta);
    hombroPivot.add(capHombro);
    const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.13, 18), matCamiseta);
    manga.position.y = -0.065;
    manga.castShadow = true;
    hombroPivot.add(manga);

    // Brazo superior (LatheGeometry ahusado)
    const brazoSup = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.039, 0.17, 16), matPielCuerpo);
    brazoSup.position.y = -0.195;
    brazoSup.castShadow = true;
    hombroPivot.add(brazoSup);

    const codoCap = new THREE.Mesh(new THREE.SphereGeometry(0.039, 14, 12), matPielCuerpo);
    codoCap.position.y = -0.28;
    hombroPivot.add(codoCap);

    // Antebrazo ahusado
    const codoPivot = new THREE.Group();
    codoPivot.position.y = -0.28;
    hombroPivot.add(codoPivot);

    const perfilAnt = [
      new THREE.Vector2(0.028, -0.25), // muñeca
      new THREE.Vector2(0.034, -0.15),
      new THREE.Vector2(0.041, -0.05), // braquiorradial
      new THREE.Vector2(0.039, 0.0),
    ];
    const antebrazo = new THREE.Mesh(new THREE.LatheGeometry(perfilAnt, 20), matPielCuerpo);
    antebrazo.castShadow = true;
    antebrazo.receiveShadow = true;
    codoPivot.add(antebrazo);

    // Mano redondeada
    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), matPielCuerpo);
    mano.scale.set(0.85, 1.35, 0.55);
    mano.position.set(0, -0.285, 0.005);
    codoPivot.add(mano);

    if (conHerida) {
      const heridaBrazo = crearHeridaConPuntos({ cantidad: 5, largo: 0.078, ancho: 0.022, grosor: 0.00095, matHilo });
      heridaBrazo.grupo.position.set(0.015, -0.125, 0.037);
      heridaBrazo.grupo.rotation.y = 0.35;
      heridaBrazo.grupo.visible = false;
      heridaBrazoRef = heridaBrazo.grupo;
      codoPivot.add(heridaBrazo.grupo);
    }

    return { hombroPivot, codoPivot };
  };

  // Brazo izquierdo relajado apoyado en la camilla
  const brazoIzq = crearBrazo(-1, false);
  brazoIzq.hombroPivot.rotation.set(0.18, 0.0, -0.16);
  brazoIzq.codoPivot.rotation.set(-0.62, 0.0, 0.1);

  // Brazo derecho ligeramente adelantado para exhibir el antebrazo con 5 puntos en Beat 11
  const brazoDer = crearBrazo(1, true);
  brazoDer.hombroPivot.rotation.set(-0.22, -0.18, 0.22);
  brazoDer.codoPivot.rotation.set(-1.12, 0.2, -0.18);

  // --- PIERNAS ARTICULADAS SENTADAS (Derecha en x = +0.105 local => x = 0.0 mundo, rodilla en (0, 0, 0)!) ---
  const crearPiernaSentada = (lado, esHeroe = false) => {
    const caderaPivot = new THREE.Group();
    caderaPivot.position.set(lado * 0.105, 0.0, 0.0);
    pelvisGroup.add(caderaPivot);

    // Muslo horizontal hacia +Z (desde z = 0 hasta z = +0.40 -> rodilla exacta en (0, 0, 0) mundo!)
    const perfilMuslo = [
      new THREE.Vector2(0.068, 0.0), // rodilla
      new THREE.Vector2(0.076, 0.09),
      new THREE.Vector2(0.088, 0.22),
      new THREE.Vector2(0.098, 0.38),
      new THREE.Vector2(0.1, 0.43),
    ];
    const muslo = new THREE.Mesh(new THREE.LatheGeometry(perfilMuslo, 28), matPielCuerpo);
    muslo.rotation.x = -Math.PI / 2;
    muslo.position.set(0, 0.01, 0.4);
    muslo.castShadow = true;
    muslo.receiveShadow = true;
    caderaPivot.add(muslo);

    // Manga del short cubriendo la mitad posterior del muslo
    const piernaShort = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.092, 0.24, 24), matShort);
    piernaShort.rotation.x = Math.PI / 2;
    piernaShort.position.set(0, 0.01, 0.12);
    piernaShort.castShadow = true;
    caderaPivot.add(piernaShort);

    // Articulación de rodilla en z = +0.40 (=> (0, 0, 0) mundo para pierna derecha!)
    const rodillaPivot = new THREE.Group();
    rodillaPivot.position.set(0, 0.01, 0.4);
    caderaPivot.add(rodillaPivot);

    const rotulaCap = new THREE.Mesh(new THREE.SphereGeometry(0.067, 24, 20), matPielCuerpo);
    rotulaCap.scale.set(0.96, 1.04, 1.04);
    rotulaCap.castShadow = true;
    rotulaCap.receiveShadow = true;
    rodillaPivot.add(rotulaCap);

    // Pantorrilla colgando hacia -Y (LatheGeometry anatómico)
    const perfilPant = [
      new THREE.Vector2(0.044, -0.4), // tobillo
      new THREE.Vector2(0.052, -0.28),
      new THREE.Vector2(0.064, -0.14), // gemelo
      new THREE.Vector2(0.066, 0.0),
    ];
    const pant = new THREE.Mesh(new THREE.LatheGeometry(perfilPant, 28), matPielCuerpo);
    pant.castShadow = true;
    pant.receiveShadow = true;
    rodillaPivot.add(pant);

    // Tenis esculpido v5 en el tobillo
    const tenis = crearTenisEsculpido(matZapato, matSuela);
    tenis.position.set(0, -0.41, 0.01);
    rodillaPivot.add(tenis);

    let extrasHeroe = null;
    if (esHeroe) {
      // Herida principal sobre la rodilla derecha (6 puntos retirables + 4 Steri-Strips + 3 señales de alerta)
      const heridaGrupo = new THREE.Group();
      heridaGrupo.position.set(0, -0.025, 0.069);

      const { grupo: hG, puntos } = crearHeridaConPuntos({
        cantidad: 6,
        largo: 0.098,
        ancho: 0.028,
        grosor: 0.0011,
        matHilo,
      });
      heridaGrupo.add(hG);

      // 4 Steri-Strips curvados sobre la rodilla
      const matTira = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 });
      const tiras = [];
      for (let i = 0; i < 4; i++) {
        const yT = 0.032 - i * 0.021;
        const curvaT = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.032, 0, -0.003),
          new THREE.Vector3(0, 0, 0.0025),
          new THREE.Vector3(0.032, 0, -0.003),
        ]);
        const tg = new THREE.Group();
        const cuerpoT = new THREE.Mesh(new THREE.TubeGeometry(curvaT, 14, 0.0038, 8, false), matTira);
        cuerpoT.scale.set(1, 1.15, 0.25);
        tg.add(cuerpoT);
        tg.position.set(0, yT, 0.004);
        tg.visible = false;
        heridaGrupo.add(tg);
        tiras.push({ grupo: tg, yBase: yT, zBase: 0.004 });
      }

      // Rubor térmico radial difuminado (CALOR CRECIENTE)
      const cCal = document.createElement('canvas');
      cCal.width = 256;
      cCal.height = 256;
      const gCal = cCal.getContext('2d');
      const gr = gCal.createRadialGradient(128, 128, 10, 128, 128, 122);
      gr.addColorStop(0, 'rgba(239, 68, 68, 0.92)');
      gr.addColorStop(0.45, 'rgba(249, 115, 22, 0.55)');
      gr.addColorStop(1, 'rgba(239, 68, 68, 0)');
      gCal.fillStyle = gr;
      gCal.fillRect(0, 0, 256, 256);
      const texCal = new THREE.CanvasTexture(cCal);
      texCal.colorSpace = THREE.SRGBColorSpace;
      const matCalor = new THREE.MeshBasicMaterial({ map: texCal, transparent: true, opacity: 0, depthWrite: false });
      const haloCalor = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.14), matCalor);
      haloCalor.position.set(0, 0, 0.0045);
      heridaGrupo.add(haloCalor);

      // Pus estilizado/sutil (aprobado por dueño)
      const matPus = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xeab308,
        emissiveIntensity: 0.35,
        roughness: 0.22,
        transparent: true,
        opacity: 0,
      });
      const gotaPus = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 14, 12), matPus);
      gotaPus.scale.set(1.15, 0.9, 0.55);
      gotaPus.position.set(0.004, 0.008, 0.004);
      heridaGrupo.add(gotaPus);

      // Apertura de bordes (Beat 13)
      const matApertura = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0xbe123c,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0,
      });
      const bordesAbiertos = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.036, 8, 12), matApertura);
      bordesAbiertos.position.set(0, -0.008, 0.0025);
      heridaGrupo.add(bordesAbiertos);

      // Flechas de tensión 3D (Beat 08 y 11)
      const matTension = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
      for (const s of [-1, 1]) {
        const barra = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.0025, 0.002), matTension);
        barra.position.set(s * 0.03, 0.005, 0.005);
        const punta = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.01, 10), matTension);
        punta.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        punta.position.set(s * 0.044, 0.005, 0.005);
        heridaGrupo.add(barra, punta);
      }

      rodillaPivot.add(heridaGrupo);
      extrasHeroe = {
        heridaGrupo,
        puntos,
        tiras,
        matCalor,
        matPus,
        matApertura,
        matTension,
        matHilo,
      };
    }

    return { caderaPivot, rodillaPivot, extrasHeroe };
  };

  // Pierna izquierda (lado -1) y Pierna derecha héroe (lado +1 -> rodilla en (0, 0, 0) mundo!)
  const piernaIzq = crearPiernaSentada(-1, false);
  piernaIzq.rodillaPivot.rotation.x = 0.14;
  const piernaDer = crearPiernaSentada(1, true);
  piernaDer.rodillaPivot.rotation.x = 0.08;

  mundo.add(paciente);

  function actualizarParpadeo(tGlobal) {
    const ciclo = tGlobal % 3.8;
    const escY = ciclo < 0.12 ? 0.12 : 1.0;
    ojoIzq.scale.y = escY;
    ojoDer.scale.y = escY;
    // Respiración sutil del torso y cabeza viva
    torsoGroup.position.y = 0.05 + Math.sin(tGlobal * 1.9) * 0.0025;
    headGroup.rotation.y = Math.sin(tGlobal * 0.55) * 0.05;
  }

  function fijarFlexionRodilla(radianes = 0.08) {
    piernaDer.rodillaPivot.rotation.x = radianes;
  }

  function resetearEstadoHeroe() {
    heridaCara.grupo.visible = false;
    if (heridaBrazoRef) heridaBrazoRef.visible = false;
    const h = piernaDer.extrasHeroe;
    h.heridaGrupo.visible = true;
    h.matCalor.opacity = 0;
    h.matPus.opacity = 0;
    h.matApertura.opacity = 0;
    h.matTension.opacity = 0;
    h.matHilo.emissiveIntensity = 0.18;
    fijarFlexionRodilla(0.08);
    for (const p of h.puntos) {
      p.grupo.visible = true;
      p.grupo.position.set(0, p.yBase, p.zBase);
    }
    for (const t of h.tiras) {
      t.grupo.visible = false;
      t.grupo.position.set(0, t.yBase, t.zBase);
      t.grupo.rotation.set(0, 0, 0);
    }
  }

  return {
    grupo: mundo,
    paciente,
    piernaDer,
    headGroup,
    brazoDer,
    heridaCara: heridaCara.grupo,
    heridaBrazo: heridaBrazoRef,
    heridaHeroe: piernaDer.extrasHeroe,
    actualizarParpadeo,
    fijarFlexionRodilla,
    resetearEstadoHeroe,
  };
}
