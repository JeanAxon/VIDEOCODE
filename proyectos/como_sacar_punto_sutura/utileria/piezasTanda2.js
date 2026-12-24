// Piezas anatómicas 3D cinematográficas para Tanda 2 (Beats 07–13) de `como_sacar_punto_sutura`
// - `rodillaInteractiva`: Rodilla 3D articulada (flexiona en 3D) con 6 puntos retirables individualmente,
//   4 Steri-Strips (tiras adhesivas) y 3 señales de alerta sutiles (calor, pus estilizado, bordes abiertos)
// - `flechaTraccion`: Flecha 3D extruida para vector de tirón (Beat 07)
// - `puntosInternos`: 3 puntos absorbibles translúcidos en la dermis (Beat 08)
// - `siluetaZonas`: Figura anatómica 3D clínica con focos en cara (5 d), brazos (10 d) y rodilla (14 d) (Beat 11)
// - `marcasTren`: Cicatrices paralelas en «vías de tren» 3D con hoyuelos epitelizados (Beat 12)
import * as THREE from 'three';
import {
  hashDet,
  crearTexturaPiel,
  crearBumpPiel,
  crearTexturaHiloSucio,
} from './texturasPBR.js';
import { clamp01, smoothstep, lerp } from './piezasAnatomicas.js';

function crearNudoMini(matHilo, escala = 0.2) {
  const g = new THREE.Group();
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.068 * escala, 0.032 * escala, 8, 14), matHilo);
  t1.rotation.set(0.4, 0.3, 0.2);
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.062 * escala, 0.03 * escala, 8, 14), matHilo);
  t2.rotation.set(-0.4, 0.6, 0.8);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * escala, 0.022 * escala, 0.38 * escala, 6), matHilo);
  c1.position.set(-0.12 * escala, 0.14 * escala, 0.04 * escala);
  c1.rotation.z = 0.65;
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024 * escala, 0.02 * escala, 0.34 * escala, 6), matHilo);
  c2.position.set(-0.18 * escala, 0.06 * escala, -0.04 * escala);
  c2.rotation.z = 1.15;
  g.add(t1, t2, c1, c2);
  return g;
}

/**
 * 1) Rodilla 3D articulada + 6 puntos individuales retirables + 4 Steri-Strips + señales de alerta (Beats 08, 09, 10, 11, 13)
 */
export function construirRodillaInteractiva() {
  const grupo = new THREE.Group();
  const texPiel = crearTexturaPiel({ conVello: true });
  const bumpPiel = crearBumpPiel();
  const matPiel = new THREE.MeshStandardMaterial({
    map: texPiel,
    bumpMap: bumpPiel,
    bumpScale: 0.015,
    roughness: 0.58,
    metalness: 0.02,
  });

  // Camilla médica blanca + consultorio al fondo
  const colchon = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 0.9, 3.2),
    new THREE.MeshStandardMaterial({ color: 0xe6edf2, roughness: 0.65 })
  );
  colchon.position.set(0, 1.35, -2.15);
  colchon.receiveShadow = true;
  grupo.add(colchon);

  const bordeCamilla = new THREE.Mesh(
    new THREE.BoxGeometry(8.1, 0.18, 3.3),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.35 })
  );
  bordeCamilla.position.set(0, 0.85, -2.15);
  grupo.add(bordeCamilla);

  // Muslo superior (fijo en la camilla)
  const musloGrupo = new THREE.Group();
  const perfilMuslo = [
    new THREE.Vector2(1.08, 0.0),
    new THREE.Vector2(1.16, 0.55),
    new THREE.Vector2(1.34, 1.45),
    new THREE.Vector2(1.48, 2.35),
    new THREE.Vector2(1.54, 3.0),
  ];
  const muslo = new THREE.Mesh(new THREE.LatheGeometry(perfilMuslo, 40), matPiel);
  muslo.scale.set(0.94, 1.0, 1.06);
  muslo.castShadow = true;
  muslo.receiveShadow = true;
  musloGrupo.add(muslo);

  // Esfera articular interior para continuidad al flexionar (sin costura UV visible en reposo)
  const esferaRodilla = new THREE.Mesh(new THREE.SphereGeometry(1.03, 32, 24), matPiel);
  esferaRodilla.scale.set(0.92, 0.98, 1.0);
  esferaRodilla.position.set(0, 0.0, 0.02);
  esferaRodilla.receiveShadow = true;
  musloGrupo.add(esferaRodilla);

  // Short oscuro con dobladillo
  const shortMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.62, 1.46, 1.65, 36),
    new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.88 })
  );
  shortMesh.position.set(0, 2.25, -0.02);
  musloGrupo.add(shortMesh);
  const dobladillo = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.055, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.82 })
  );
  dobladillo.rotation.x = Math.PI / 2;
  dobladillo.position.set(0, 1.44, -0.02);
  musloGrupo.add(dobladillo);

  // Pantorrilla articulada (pivota en y = 0 para flexionar la rodilla!)
  const pantorrillaPivote = new THREE.Group();
  pantorrillaPivote.position.set(0, 0.0, 0.0);
  const perfilPant = [
    new THREE.Vector2(0.76, -3.35),
    new THREE.Vector2(0.84, -2.35),
    new THREE.Vector2(0.96, -1.4),
    new THREE.Vector2(0.94, -0.65),
    new THREE.Vector2(1.06, 0.0),
  ];
  const pantorrilla = new THREE.Mesh(new THREE.LatheGeometry(perfilPant, 40), matPiel);
  pantorrilla.scale.set(0.94, 1.0, 1.05);
  pantorrilla.castShadow = true;
  pantorrilla.receiveShadow = true;
  pantorrillaPivote.add(pantorrilla);

  // Zona de herida frontal en la rodilla (z = 1.18 para 0 clipping con muslo/pantorrilla)
  const heridaGrupo = new THREE.Group();
  heridaGrupo.position.set(0, 0.08, 1.18);

  const matCicatriz = new THREE.MeshStandardMaterial({ color: 0x9b3e3c, roughness: 0.52 });
  const cicatriz = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 1.48, 8, 12), matCicatriz);
  heridaGrupo.add(cicatriz);

  // Apertura de bordes (para señal de alerta en Beat 13)
  const matApertura = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    transparent: true,
    opacity: 0,
  });
  const bordesAbiertosMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.52, 8, 12), matApertura);
  bordesAbiertosMesh.position.set(0, -0.1, 0.015);
  heridaGrupo.add(bordesAbiertosMesh);

  // 6 puntos de sutura individuales retirables
  const matHiloBase = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio(),
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.15,
    roughness: 0.4,
  });
  const puntos = [];
  for (let i = 0; i < 6; i++) {
    const y = 0.62 - i * 0.245;
    const zOff = -Math.abs(y) * 0.04;
    const pg = new THREE.Group();
    pg.position.set(0, y, zOff);

    // Orificios rosados fijos en la piel
    for (const xOr of [-0.22, 0.22]) {
      const orif = new THREE.Mesh(
        new THREE.CircleGeometry(0.032, 12),
        new THREE.MeshBasicMaterial({ color: 0x8e3230 })
      );
      orif.position.set(xOr, y, zOff + 0.002);
      heridaGrupo.add(orif);
    }

    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0, -0.02),
      new THREE.Vector3(-0.09, 0, 0.055),
      new THREE.Vector3(0.09, 0, 0.055),
      new THREE.Vector3(0.22, 0, -0.02),
    ]);
    const hilo = new THREE.Mesh(new THREE.TubeGeometry(curva, 16, 0.016, 8, false), matHiloBase);
    hilo.castShadow = true;
    pg.add(hilo);

    const nudo = crearNudoMini(matHiloBase, 0.23);
    nudo.position.set(-0.11, 0, 0.055);
    pg.add(nudo);

    heridaGrupo.add(pg);
    puntos.push({ grupo: pg, yBase: y, zBase: zOff });
  }

  // 4 tiras adhesivas médicas (Steri-Strips) curvadas sobre la superficie de la rodilla (sin hundirse)
  const matTira = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.68,
    metalness: 0.02,
    transparent: true,
    opacity: 0.98,
  });
  const tiras = [];
  for (let i = 0; i < 4; i++) {
    const yT = 0.48 - i * 0.32;
    const zT = 0.068 - Math.abs(yT) * 0.02;
    const tg = new THREE.Group();
    const curvaTira = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.48, 0, -0.05),
      new THREE.Vector3(-0.22, 0, 0.015),
      new THREE.Vector3(0.0, 0, 0.032),
      new THREE.Vector3(0.22, 0, 0.015),
      new THREE.Vector3(0.48, 0, -0.05),
    ]);
    const cuerpo = new THREE.Mesh(new THREE.TubeGeometry(curvaTira, 18, 0.058, 8, false), matTira);
    cuerpo.scale.set(1, 1.15, 0.28);
    cuerpo.castShadow = true;
    const linea = new THREE.Mesh(
      new THREE.TubeGeometry(curvaTira, 18, 0.014, 6, false),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1 })
    );
    linea.position.z = 0.014;
    tg.add(cuerpo, linea);
    tg.position.set(0, yT, zT);
    tg.visible = false;
    heridaGrupo.add(tg);
    tiras.push({ grupo: tg, yBase: yT, zBase: zT });
  }

  // Señal de alerta 1: Calor creciente (rubor térmico radial difuminado suave, sin borde duro)
  const cCalor = document.createElement('canvas');
  cCalor.width = 256;
  cCalor.height = 256;
  const gCalor = cCalor.getContext('2d');
  const gradCalor = gCalor.createRadialGradient(128, 128, 12, 128, 128, 124);
  gradCalor.addColorStop(0, 'rgba(239, 68, 68, 0.92)');
  gradCalor.addColorStop(0.45, 'rgba(249, 115, 22, 0.55)');
  gradCalor.addColorStop(0.8, 'rgba(239, 68, 68, 0.14)');
  gradCalor.addColorStop(1, 'rgba(239, 68, 68, 0)');
  gCalor.fillStyle = gradCalor;
  gCalor.fillRect(0, 0, 256, 256);
  const texCalor = new THREE.CanvasTexture(cCalor);
  texCalor.colorSpace = THREE.SRGBColorSpace;

  const matCalor = new THREE.MeshBasicMaterial({
    map: texCalor,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const haloCalor = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.05), matCalor);
  haloCalor.position.set(0, 0.06, 0.045);
  heridaGrupo.add(haloCalor);

  // Señal de alerta 2: Pus representado de forma anatómica estilizada/sutil (aprobado por dueño)
  const matPus = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xeab308,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    transparent: true,
    opacity: 0,
  });
  const gotaPus = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), matPus);
  gotaPus.scale.set(1.15, 0.9, 0.55);
  gotaPus.position.set(0.06, 0.14, 0.04);
  heridaGrupo.add(gotaPus);

  // Líneas de tensión 3D (flechas sutiles alrededor de los puntos al flexionar en Beat 08)
  const grupoTension = new THREE.Group();
  const matTension = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
  for (const lado of [-1, 1]) {
    const barra = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.02), matTension);
    barra.position.set(lado * 0.42, 0.08, 0.05);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 10), matTension);
    punta.rotation.z = lado > 0 ? -Math.PI / 2 : Math.PI / 2;
    punta.position.set(lado * 0.6, 0.08, 0.05);
    grupoTension.add(barra, punta);
  }
  heridaGrupo.add(grupoTension);

  musloGrupo.add(pantorrillaPivote, heridaGrupo);
  grupo.add(musloGrupo);
  grupo.visible = false;

  function resetear() {
    grupo.visible = false;
    pantorrillaPivote.rotation.x = 0.08;
    heridaGrupo.scale.set(1, 1, 1);
    matHiloBase.emissiveIntensity = 0.15;
    matTension.opacity = 0;
    matCalor.opacity = 0;
    matPus.opacity = 0;
    matApertura.opacity = 0;
    for (const p of puntos) {
      p.grupo.visible = true;
      p.grupo.position.set(0, p.yBase, p.zBase);
      p.grupo.scale.setScalar(1);
    }
    for (const t of tiras) {
      t.grupo.visible = false;
      t.grupo.position.set(0, t.yBase, t.zBase);
      t.grupo.rotation.set(0, 0, 0);
      t.grupo.scale.setScalar(1);
    }
  }

  function fijarFlexion(radianes = 0.08) {
    pantorrillaPivote.rotation.x = radianes;
    // Ligero estiramiento vertical de la piel de la rodilla al flexionar
    heridaGrupo.scale.y = 1 + Math.max(0, radianes - 0.08) * 0.16;
  }

  return {
    grupo,
    puntos,
    tiras,
    matHiloBase,
    matTension,
    matCalor,
    haloCalor,
    matPus,
    gotaPus,
    matApertura,
    resetear,
    fijarFlexion,
  };
}

/**
 * 2) Flecha 3D extruida de dirección de tracción (Beat 07)
 */
export function construirFlechaTraccion3D() {
  const grupo = new THREE.Group();
  const forma = new THREE.Shape();
  forma.moveTo(0, -0.07);
  forma.lineTo(0.85, -0.07);
  forma.lineTo(0.85, -0.19);
  forma.lineTo(1.28, 0);
  forma.lineTo(0.85, 0.19);
  forma.lineTo(0.85, 0.07);
  forma.lineTo(0, 0.07);
  forma.closePath();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.2,
    transparent: true,
    opacity: 0.95,
  });
  const mesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(forma, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }),
    mat
  );
  mesh.position.z = -0.035;
  mesh.castShadow = true;
  grupo.add(mesh);
  grupo.visible = false;

  function fijarEstado({ visible = false, esCorrecta = true, x = 0, y = 1.3, z = 1.25, rotZ = 0, escala = 1 } = {}) {
    grupo.visible = visible;
    if (!visible) return;
    grupo.position.set(x, y, z);
    grupo.rotation.set(0, 0, rotZ);
    grupo.scale.setScalar(escala);
    if (esCorrecta) {
      mat.color.setHex(0x10b981);
      mat.emissive.setHex(0x059669);
    } else {
      mat.color.setHex(0xef4444);
      mat.emissive.setHex(0xdc2626);
    }
  }

  return { grupo, fijarEstado };
}

/**
 * 3) Puntos internos absorbibles translúcidos bajo la dermis (Beat 08)
 */
export function construirPuntosInternos() {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0xcbd5e1,
    emissiveIntensity: 0.42,
    roughness: 0.18,
    transparent: true,
    opacity: 0.85,
  });

  const anillos = [];
  for (let i = 0; i < 3; i++) {
    const y = -0.18 - i * 0.22;
    const curva = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.48, y + 0.08, 1.23),
        new THREE.Vector3(0.0, y + 0.16, 1.24),
        new THREE.Vector3(0.48, y + 0.08, 1.23),
        new THREE.Vector3(0.32, y - 0.14, 1.23),
        new THREE.Vector3(-0.32, y - 0.14, 1.23),
      ],
      true
    );
    const m = new THREE.Mesh(new THREE.TubeGeometry(curva, 32, 0.032, 10, true), mat);
    grupo.add(m);
    anillos.push(m);
  }
  grupo.visible = false;

  function actualizar(visible, disolucion = 0) {
    grupo.visible = visible;
    if (!visible) return;
    mat.opacity = clamp01(0.88 * (1 - disolucion * 0.55));
    for (let i = 0; i < anillos.length; i++) {
      anillos[i].scale.setScalar(1 - disolucion * 0.14);
    }
  }

  return { grupo, actualizar };
}

/**
 * 4) Piezas anatómicas orgánicas PBR para Beat 11 (`CARA · 5 DÍAS`, `BRAZOS · 10 DÍAS`)
 * Mismo universo visual PBR (piel con poros, bumpMap, manga oscura, camilla y puntos azules) que la pierna.
 */
export function construirSiluetaZonas3D() {
  const grupo = new THREE.Group();
  const texPielCara = crearTexturaPiel({ conVello: false });
  const texPielBrazo = crearTexturaPiel({ conVello: true });
  const bumpPiel = crearBumpPiel();

  const matPielCara = new THREE.MeshStandardMaterial({
    map: texPielCara,
    bumpMap: bumpPiel,
    bumpScale: 0.012,
    roughness: 0.56,
    metalness: 0.02,
  });
  const matPielBrazo = new THREE.MeshStandardMaterial({
    map: texPielBrazo,
    bumpMap: bumpPiel,
    bumpScale: 0.015,
    roughness: 0.58,
    metalness: 0.02,
  });
  const matHilo = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio(),
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.16,
    roughness: 0.38,
  });
  const matCicatriz = new THREE.MeshStandardMaterial({ color: 0xa24542, roughness: 0.52 });
  const matRopa = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.88 });

  // --- A) ROSTRO / MEJILLA ANATÓMICA 3D (CARA · 5 DÍAS) ---
  const caraGrupo = new THREE.Group();
  // Cráneo/rostro esculpido suavemente (perfil orgánico cuello -> mandíbula -> mejilla -> frente)
  const perfilCabeza = [
    new THREE.Vector2(0.72, -2.1),
    new THREE.Vector2(0.68, -1.35), // cuello
    new THREE.Vector2(0.82, -0.9), // mandíbula baja
    new THREE.Vector2(1.06, -0.35), // mejilla baja
    new THREE.Vector2(1.16, 0.25), // pómulo
    new THREE.Vector2(1.14, 0.9), // frente
    new THREE.Vector2(0.95, 1.48), // coronilla
    new THREE.Vector2(0.05, 1.72),
  ];
  const cabeza = new THREE.Mesh(new THREE.LatheGeometry(perfilCabeza, 40), matPielCara);
  cabeza.scale.set(0.88, 1.0, 1.06);
  cabeza.castShadow = true;
  cabeza.receiveShadow = true;
  caraGrupo.add(cabeza);

  // Nariz estilizada integrada en el frente (+Z)
  const nariz = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.38, 10, 14), matPielCara);
  nariz.position.set(0, 0.14, 1.18);
  nariz.rotation.x = -0.22;
  caraGrupo.add(nariz);

  // Oreja lateral derecha (+X)
  const oreja = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.068, 10, 18), matPielCara);
  oreja.position.set(0.98, 0.12, -0.05);
  oreja.rotation.y = Math.PI / 2 - 0.18;
  oreja.scale.set(0.75, 1.2, 0.8);
  caraGrupo.add(oreja);

  // Cabello oscuro estilizado cubriendo coronilla y nuca (sin invadir la frente ni mejilla)
  const matPelo = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.78 });
  const pelo = new THREE.Mesh(new THREE.SphereGeometry(1.18, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.56), matPelo);
  pelo.scale.set(0.91, 1.0, 1.08);
  pelo.position.set(0, 0.56, -0.14);
  pelo.rotation.x = -0.38;
  caraGrupo.add(pelo);

  // Cuello de camiseta oscura abajo
  const cuelloRopa = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.32, 0.95, 32), matRopa);
  cuelloRopa.position.set(0, -2.15, -0.05);
  caraGrupo.add(cuelloRopa);

  // Pequeña herida limpia en la mejilla derecha con 3 puntos finos azules (5 DÍAS)
  const heridaCara = new THREE.Group();
  heridaCara.position.set(0.56, -0.05, 0.92);
  heridaCara.rotation.set(0.05, 0.52, -0.18);
  const cicCara = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.62, 6, 10), matCicatriz);
  heridaCara.add(cicCara);
  for (let i = 0; i < 3; i++) {
    const y = 0.22 - i * 0.22;
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, y, -0.01),
      new THREE.Vector3(0, y, 0.042),
      new THREE.Vector3(0.14, y, -0.01),
    ]);
    const h = new THREE.Mesh(new THREE.TubeGeometry(curva, 12, 0.012, 8, false), matHilo);
    h.castShadow = true;
    const n = crearNudoMini(matHilo, 0.16);
    n.position.set(-0.07, y, 0.036);
    heridaCara.add(h, n);
  }
  caraGrupo.add(heridaCara);
  caraGrupo.visible = false;
  grupo.add(caraGrupo);

  // --- B) ANTEBRAZO / BRAZO ANATÓMICO 3D (BRAZOS · 10 DÍAS) ---
  const brazoGrupo = new THREE.Group();
  const perfilBrazo = [
    new THREE.Vector2(0.58, -3.1), // muñeca
    new THREE.Vector2(0.68, -2.1),
    new THREE.Vector2(0.84, -1.0), // antebrazo medio
    new THREE.Vector2(0.94, 0.1), // braquiorradial
    new THREE.Vector2(0.92, 0.85), // codo
    new THREE.Vector2(1.06, 1.75), // bíceps
    new THREE.Vector2(1.16, 2.7),
  ];
  const brazo = new THREE.Mesh(new THREE.LatheGeometry(perfilBrazo, 40), matPielBrazo);
  brazo.scale.set(0.96, 1.0, 1.04);
  brazo.castShadow = true;
  brazo.receiveShadow = true;
  brazoGrupo.add(brazo);

  // Manga oscura de camiseta arriba (mismo lenguaje visual que el short de la pierna)
  const manga = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.12, 1.45, 36), matRopa);
  manga.position.set(0, 2.15, 0);
  manga.castShadow = true;
  const dobladilloManga = new THREE.Mesh(
    new THREE.TorusGeometry(1.11, 0.045, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.82 })
  );
  dobladilloManga.rotation.x = Math.PI / 2;
  dobladilloManga.position.set(0, 1.44, 0);
  brazoGrupo.add(manga, dobladilloManga);

  // Camilla médica suave detrás del brazo
  const camillaBrazo = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.9, 3.0),
    new THREE.MeshStandardMaterial({ color: 0xe6edf2, roughness: 0.65 })
  );
  camillaBrazo.position.set(0, 0.95, -2.05);
  camillaBrazo.receiveShadow = true;
  brazoGrupo.add(camillaBrazo);

  // Herida con 5 puntos azules en el antebrazo (10 DÍAS)
  const heridaBrazo = new THREE.Group();
  heridaBrazo.position.set(0, -0.35, 0.94);
  const cicBrazo = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 1.25, 8, 12), matCicatriz);
  heridaBrazo.add(cicBrazo);
  for (let i = 0; i < 5; i++) {
    const y = 0.48 - i * 0.24;
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, y, -0.02),
      new THREE.Vector3(-0.07, y, 0.048),
      new THREE.Vector3(0.07, y, 0.048),
      new THREE.Vector3(0.2, y, -0.02),
    ]);
    const h = new THREE.Mesh(new THREE.TubeGeometry(curva, 14, 0.015, 8, false), matHilo);
    h.castShadow = true;
    const n = crearNudoMini(matHilo, 0.2);
    n.position.set(-0.1, y, 0.045);
    heridaBrazo.add(h, n);
    for (const xOr of [-0.2, 0.2]) {
      const orif = new THREE.Mesh(
        new THREE.CircleGeometry(0.028, 10),
        new THREE.MeshBasicMaterial({ color: 0x8e3230 })
      );
      orif.position.set(xOr, y, 0.002);
      heridaBrazo.add(orif);
    }
  }
  brazoGrupo.add(heridaBrazo);
  brazoGrupo.visible = false;
  grupo.add(brazoGrupo);

  grupo.visible = false;

  function mostrarZona(zona = 'ninguna') {
    grupo.visible = zona === 'cara' || zona === 'brazo';
    caraGrupo.visible = zona === 'cara';
    brazoGrupo.visible = zona === 'brazo';
  }

  return { grupo, caraGrupo, brazoGrupo, mostrarZona };
}

/**
 * 5) Cicatrices en «vías de tren» 3D sobre la superficie de la piel (Beat 12)
 */
export function construirMarcasViasTren3D() {
  const grupo = new THREE.Group();
  const matMarca = new THREE.MeshStandardMaterial({
    color: 0xb85b58,
    roughness: 0.55,
    transparent: true,
    opacity: 0,
  });
  const matHoyuelo = new THREE.MeshStandardMaterial({
    color: 0x5c1d1f,
    roughness: 0.8,
    transparent: true,
    opacity: 0,
  });

  const zPos = [0.65, -0.35, -1.35, -2.35, -3.35, -4.35];
  for (const z of zPos) {
    // Traviesa transversal de cicatriz (efecto «vía de tren»)
    const traviesa = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 1.55, 6, 12), matMarca);
    traviesa.rotation.z = Math.PI / 2;
    traviesa.position.set(0, 0.748, z);
    grupo.add(traviesa);

    // Hoyuelos epitelizados a izquierda y derecha
    for (const xH of [-0.9, 0.9]) {
      const hoyo = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.068, 0.03, 14), matHoyuelo);
      hoyo.position.set(xH, 0.745, z);
      grupo.add(hoyo);
    }
  }
  grupo.visible = false;

  function fijarOpacidad(op = 0) {
    grupo.visible = op > 0.02;
    matMarca.opacity = op * 0.92;
    matHoyuelo.opacity = op * 0.95;
  }

  return { grupo, fijarOpacidad };
}
