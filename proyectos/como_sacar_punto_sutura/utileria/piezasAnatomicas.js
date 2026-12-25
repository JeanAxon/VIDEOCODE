// Piezas anatómicas 3D de alto detalle para `como_sacar_punto_sutura` (acabado estilo DeepLook):
// 1. `rodillaCompleta`: Pierna/rodilla esculpida con rótula, short oscuro, camilla médica y consultorio con profundidad
// 2. `lazoAislado`: Lazo azul 3D con nudo trenzado multi-vuelta girando en estudio
// 3. `pielCorte`: Bloque anatómico 3D profundo con fila de 6 puntos orgánicos (nudos trenzados + costra 3D moteada),
//    epidermis con poros (bumpMap), dermis con capilares, 220 lóbulos de grasa 3D empaquetados (InstancedMesh)
// 4. `instrumental`: Tijera Iris biselada con tornillo, Pinza Adson con estrías + dedos con guante de nitrilo morado, Gotero
// 5. `biologiaFX`: 34 bacterias variadas (bacilos + cocos orgánicos) + 16 células inmunes con seudópodos
import * as THREE from 'three';
import {
  hashDet,
  voronoi2D,
  crearTexturaPiel,
  crearBumpPiel,
  crearTexturaOrificioSutura,
  crearTexturaHaloSuave,
  crearTexturaDermis,
  crearTexturaGrasa,
  crearBumpGrasa,
  crearTexturaHiloSucio,
  crearTexturaCostra,
  crearTexturaAcero,
} from './texturasPBR.js';

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / Math.max(1e-5, b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * clamp01(t);

/**
 * Nudo quirúrgico trenzado multi-vuelta realista (sin bolita artificial)
 * + micro-grumos opcionales de costra/suciedad orgánica marrón-ocre adherida
 */
function crearNudoTrenzado(matHilo, escala = 1, matSuciedad = null) {
  const g = new THREE.Group();

  // 3 vueltas helicoidales apretadas formando un nudo plano quirúrgico real
  const vueltaSpecs = [
    { rx: 0.42, ry: 0.25, rz: 0.15, x: -0.025, y: 0.0, z: 0.0, r: 0.068 },
    { rx: -0.35, ry: 0.65, rz: 0.82, x: 0.025, y: 0.015, z: 0.01, r: 0.064 },
    { rx: 0.72, ry: -0.3, rz: -0.4, x: 0.0, y: 0.032, z: -0.012, r: 0.056 },
  ];
  for (const v of vueltaSpecs) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(v.r * escala, 0.032 * escala, 10, 20), matHilo);
    t.position.set(v.x * escala, v.y * escala, v.z * escala);
    t.rotation.set(v.rx, v.ry, v.rz);
    t.castShadow = true;
    g.add(t);
  }

  // Cabos curvos de grosor fino natural con terminación cortada
  const curvaCabo1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02 * escala, 0),
    new THREE.Vector3(-0.15 * escala, 0.21 * escala, 0.06 * escala),
    new THREE.Vector3(-0.29 * escala, 0.4 * escala, 0.12 * escala),
  ]);
  const cabo1 = new THREE.Mesh(new THREE.TubeGeometry(curvaCabo1, 12, 0.03 * escala, 8, false), matHilo);
  cabo1.castShadow = true;

  const curvaCabo2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02 * escala, 0.01 * escala, 0),
    new THREE.Vector3(-0.2 * escala, 0.11 * escala, -0.11 * escala),
    new THREE.Vector3(-0.38 * escala, 0.2 * escala, -0.19 * escala),
  ]);
  const cabo2 = new THREE.Mesh(new THREE.TubeGeometry(curvaCabo2, 12, 0.029 * escala, 8, false), matHilo);
  cabo2.castShadow = true;
  g.add(cabo1, cabo2);

  // Sin migajas poligonales sueltas: la suciedad orgánica va integrada en la textura PBR del hilo
  return g;
}

/**
 * Orificio hundido orgánico en la piel: hoyuelo sombreado al centro y rubor radial suave difuminado
 */
let _texOrificioCache = null;
function crearOrificioSutura(x, y, z, escala = 1) {
  if (!_texOrificioCache) _texOrificioCache = crearTexturaOrificioSutura();
  const mat = new THREE.MeshBasicMaterial({
    map: _texOrificioCache,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * escala, 0.36 * escala), mat);
  decal.rotation.x = -Math.PI / 2;
  decal.position.set(x, y + 0.003, z);
  return decal;
}

/**
 * 1) Rodilla y pierna 3D anatómica sobre camilla médica + consultorio con profundidad (Beat 01)
 */
export function construirRodillaCompleta() {
  const grupo = new THREE.Group();
  const texPielPierna = crearTexturaPiel({ conVello: true });
  const bumpPiel = crearBumpPiel();
  const matPiel = new THREE.MeshStandardMaterial({
    map: texPielPierna,
    bumpMap: bumpPiel,
    bumpScale: 0.015,
    roughness: 0.6,
    metalness: 0.02,
  });

  // Grupo de pierna con ligera flexión natural sentada en la camilla
  const piernaGrupo = new THREE.Group();
  piernaGrupo.rotation.x = -0.07;

  // Perfil anatómico esculpido (espinilla estrecha -> depresión infrarrotuliana -> rodilla -> muslo ancho)
  const perfil = [
    new THREE.Vector2(0.76, -3.5),
    new THREE.Vector2(0.84, -2.5),
    new THREE.Vector2(0.95, -1.55), // pantorrilla alta
    new THREE.Vector2(0.91, -0.78), // cuello tibial bajo rótula
    new THREE.Vector2(1.06, -0.15), // base rodilla
    new THREE.Vector2(1.12, 0.2), // centro rodilla
    new THREE.Vector2(1.15, 0.75), // cuádriceps bajo
    new THREE.Vector2(1.34, 1.65), // muslo
    new THREE.Vector2(1.48, 2.55),
    new THREE.Vector2(1.54, 3.2),
  ];
  const pierna = new THREE.Mesh(new THREE.LatheGeometry(perfil, 44), matPiel);
  pierna.scale.set(0.94, 1.0, 1.06);
  pierna.castShadow = true;
  pierna.receiveShadow = true;
  piernaGrupo.add(pierna);

  // Rótula sutil integrada orgánicamente al volumen de la rodilla
  const rotula = new THREE.Mesh(new THREE.SphereGeometry(0.64, 28, 22), matPiel);
  rotula.scale.set(0.95, 1.16, 0.24);
  rotula.position.set(0, 0.14, 0.91);
  rotula.receiveShadow = true;
  piernaGrupo.add(rotula);

  const vastoMed = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 16), matPiel);
  vastoMed.scale.set(0.8, 1.35, 0.55);
  vastoMed.position.set(0.42, 0.95, 0.72);
  piernaGrupo.add(vastoMed);

  const vastoLat = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 16), matPiel);
  vastoLat.scale.set(0.8, 1.35, 0.55);
  vastoLat.position.set(-0.42, 0.98, 0.7);
  piernaGrupo.add(vastoLat);

  // Short / bermuda deportiva oscura con dobladillo y costura real arriba del muslo
  const matShort = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.88, metalness: 0.02 });
  const shortMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.46, 1.75, 36), matShort);
  shortMesh.position.set(0, 2.38, -0.02);
  shortMesh.castShadow = true;
  piernaGrupo.add(shortMesh);

  const dobladillo = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.055, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.82 })
  );
  dobladillo.rotation.x = Math.PI / 2;
  dobladillo.position.set(0, 1.52, -0.02);
  piernaGrupo.add(dobladillo);

  // Cicatriz vertical orgánica con halo inflamatorio rosado suave
  const haloCicatriz = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 1.72),
    new THREE.MeshStandardMaterial({
      color: 0xd96b66,
      transparent: true,
      opacity: 0.22,
      roughness: 0.7,
    })
  );
  haloCicatriz.position.set(0, 0.14, 1.2);
  piernaGrupo.add(haloCicatriz);

  const matCicatriz = new THREE.MeshStandardMaterial({ color: 0x9b3e3c, roughness: 0.52 });
  const cicatriz = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 1.48, 8, 12), matCicatriz);
  cicatriz.position.set(0, 0.14, 1.205);
  piernaGrupo.add(cicatriz);

  // Fila vertical de 6 puntos de sutura detallados con halo en cada orificio
  const matHilo = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio(),
    color: 0x3b82f6,
    roughness: 0.45,
  });
  const matSuc = new THREE.MeshStandardMaterial({ color: 0x7c5321, roughness: 0.88 });
  for (let i = 0; i < 6; i++) {
    const y = 0.74 - i * 0.24;
    const zSurf = 1.205 - Math.abs(y - 0.14) * 0.035;

    // Halos rosados en entrada/salida del punto
    for (const xOr of [-0.21, 0.21]) {
      const puntoOr = new THREE.Mesh(
        new THREE.CircleGeometry(0.036, 12),
        new THREE.MeshBasicMaterial({ color: 0x8e3230 })
      );
      puntoOr.position.set(xOr, y, zSurf - 0.005);
      piernaGrupo.add(puntoOr);
    }

    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.21, y, zSurf - 0.02),
      new THREE.Vector3(-0.08, y, zSurf + 0.048),
      new THREE.Vector3(0.08, y, zSurf + 0.048),
      new THREE.Vector3(0.21, y, zSurf - 0.02),
    ]);
    const hilo = new THREE.Mesh(new THREE.TubeGeometry(curva, 14, 0.013, 8, false), matHilo);
    hilo.castShadow = true;
    piernaGrupo.add(hilo);

    const nudo = crearNudoTrenzado(matHilo, 0.19, matSuc);
    nudo.position.set(-0.11, y, zSurf + 0.045);
    nudo.rotation.set(0.3, 0.4, 0.2);
    piernaGrupo.add(nudo);
  }
  grupo.add(piernaGrupo);

  // Camilla médica blanca acolchada + detalle de consultorio al fondo con profundidad
  const matCamilla = new THREE.MeshStandardMaterial({ color: 0xe6edf2, roughness: 0.65 });
  const colchon = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.9, 3.2), matCamilla);
  colchon.position.set(0, 1.35, -2.15);
  colchon.receiveShadow = true;
  grupo.add(colchon);

  const bordeCamilla = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.18, 3.3),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.35 })
  );
  bordeCamilla.position.set(0, 0.85, -2.15);
  grupo.add(bordeCamilla);

  // Pared clínica desenfocada y mobiliario sutil al fondo
  const gabinete = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 4.5, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x526577, roughness: 0.75 })
  );
  gabinete.position.set(3.2, 0.6, -5.8);
  grupo.add(gabinete);

  grupo.visible = false;
  return { grupo };
}

/**
 * 2) Lazo de sutura azul aislado con nudo trenzado multi-vuelta girando en 3D (Beat 02)
 */
export function construirLazoAislado() {
  const grupo = new THREE.Group();
  const matAzul = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.24,
    roughness: 0.24,
    metalness: 0.14,
  });

  const pts = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    const r = 1.05 + Math.sin(a * 2) * 0.055;
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.93, Math.sin(a * 3) * 0.045));
  }
  const curva = new THREE.CatmullRomCurve3(pts, true);
  const anillo = new THREE.Mesh(new THREE.TubeGeometry(curva, 64, 0.068, 14, true), matAzul);
  anillo.castShadow = true;

  const nudo = crearNudoTrenzado(matAzul, 1.38);
  nudo.position.set(0.35, 0.92, 0.04);
  nudo.rotation.set(0.18, 0.22, -0.42);

  grupo.add(anillo, nudo);
  grupo.visible = false;
  return { grupo, matAzul };
}

/**
 * 3) Bloque anatómico 3D orgánico estilo DeepLook:
 * - Epidermis superior mate-satinada limpia con ligera depresión en la fisura y borde dermoepidérmico ondulado
 * - Dermis rosada orgánica con estrías tisulares suaves y borde inferior ondulado
 * - Hipodermis / grasa subcutánea como masa orgánica CONTINUA con relieve lobulado Voronoi (cero semillas sueltas)
 * - Fila real de 5 puntos traseros en Z con nudos 3D volumétricos y hoyuelos con rubor radial
 */
export function construirPielCorte() {
  const grupo = new THREE.Group();
  const ancho = 7.6;
  const largoZ = 10.2;
  const zFrente = 1.2;
  const zCentro = zFrente - largoZ * 0.5;

  // Curvas orgánicas suaves entre capas (sin zigzag rígido en la frontera dermis-grasa)
  const yOndaGrasa = (x) =>
    -0.58 + Math.sin(x * 1.15 + 0.4) * 0.095 + Math.sin(x * 2.7 - 0.8) * 0.042 + Math.cos(x * 0.55) * 0.04;
  const yOndaEpi = (x) =>
    0.53 + Math.sin(x * 3.1 + 0.6) * 0.016 + Math.sin(x * 6.8) * 0.007;

  // 1) HIPODERMIS / GRASA SUBCUTÁNEA: RACIMO COMPACTO 3D DE LÓBULOS ADIPOSOS GLOBOSOS REALES
  // Fondo continuo de tejido conectivo rosado-crema justo detrás de los lóbulos (CERO huecos claros)
  const grasaBase = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, 1.38, largoZ - 0.06),
    new THREE.MeshStandardMaterial({ color: 0xc9967a, roughness: 0.72, metalness: 0.0 })
  );
  grasaBase.position.set(0, -1.26, zCentro - 0.03);
  grasaBase.receiveShadow = true;
  grupo.add(grasaBase);

  // Racimo 3D de lóbulos adiposos esféricos/elipsoidales globosos empaquetados en panal compacto
  const lobulosSpecs = [];
  const pasoX = 0.215;
  const pasoY = 0.168;
  const filas = 10;
  const cols = 38;
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      const idx = f * cols + c;
      const offsetFila = (f % 2) * (pasoX * 0.5);
      const gx = -ancho * 0.5 + 0.12 + c * pasoX + offsetFila + (hashDet(idx * 13 + 1) - 0.5) * 0.075;
      if (gx < -ancho * 0.5 - 0.05 || gx > ancho * 0.5 + 0.05) continue;
      const yLim = yOndaGrasa(gx);
      const gy = yLim - 0.05 - f * pasoY + (hashDet(idx * 13 + 2) - 0.5) * 0.065;
      if (gy < -1.96) continue;
      lobulosSpecs.push({
        x: gx,
        y: gy,
        z: zFrente - 0.015 + (hashDet(idx * 17 + 3) - 0.5) * 0.045,
        sx: 0.88 + hashDet(idx * 19 + 4) * 0.42,
        sy: 0.8 + hashDet(idx * 23 + 5) * 0.36,
        sz: 0.46 + hashDet(idx * 29 + 6) * 0.2,
        rx: (hashDet(idx * 3 + 1) - 0.5) * 0.6,
        ry: (hashDet(idx * 5 + 2) - 0.5) * 0.6,
        rz: hashDet(idx * 7 + 3) * Math.PI,
        colorIdx: idx,
      });
    }
  }

  const geoLobulo = new THREE.SphereGeometry(0.158, 20, 16);
  const matLobulo = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.44,
    metalness: 0.0,
  });
  const instLobulos = new THREE.InstancedMesh(geoLobulo, matLobulo, lobulosSpecs.length);
  instLobulos.castShadow = true;
  instLobulos.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const colorTemp = new THREE.Color();
  const paletaGrasa = [0xebd68c, 0xe4ca76, 0xdec066, 0xe9d282, 0xd9b95c];
  for (let i = 0; i < lobulosSpecs.length; i++) {
    const sp = lobulosSpecs[i];
    dummy.position.set(sp.x, sp.y, sp.z);
    dummy.rotation.set(sp.rx, sp.ry, sp.rz);
    dummy.scale.set(sp.sx, sp.sy, sp.sz);
    dummy.updateMatrix();
    instLobulos.setMatrixAt(i, dummy.matrix);
    colorTemp.setHex(paletaGrasa[sp.colorIdx % paletaGrasa.length]);
    instLobulos.setColorAt(i, colorTemp);
  }
  instLobulos.instanceMatrix.needsUpdate = true;
  if (instLobulos.instanceColor) instLobulos.instanceColor.needsUpdate = true;
  grupo.add(instLobulos);

  // 2) DERMIS ROSADA ORGÁNICA (borde inferior suave bajando ligeramente detrás de la fila superior de lóbulos -> 0 huecos)
  const texDermis = crearTexturaDermis();
  const matDermis = new THREE.MeshStandardMaterial({
    map: texDermis,
    roughness: 0.56,
    metalness: 0.0,
  });

  const dermisBase = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, 1.06, largoZ - 0.14),
    new THREE.MeshStandardMaterial({ color: 0xde8f8c, roughness: 0.62, metalness: 0.0 })
  );
  dermisBase.position.set(0, -0.02, zCentro - 0.07);
  dermisBase.receiveShadow = true;
  grupo.add(dermisBase);

  const segDX = 140;
  const segDY = 32;
  const geoDermisFrente = new THREE.PlaneGeometry(ancho, 1.15, segDX, segDY);
  const posD = geoDermisFrente.attributes.position;
  const uvD = geoDermisFrente.attributes.uv;
  for (let i = 0; i < posD.count; i++) {
    const u = uvD.getX(i);
    const v = uvD.getY(i);
    const x = (u - 0.5) * ancho;
    const yInf = yOndaGrasa(x) - 0.08;
    const ySup = yOndaEpi(x);
    const y = lerp(yInf, ySup, v);
    const fadeInf = smoothstep(0.0, 0.14, v);
    const relieve = (Math.sin(x * 2.1 + y * 5.2) * 0.011 + Math.cos(x * 4.3 - y * 3.1) * 0.005) * fadeInf;
    const depHerida = -0.024 * Math.exp(-((x / 0.14) ** 2)) * smoothstep(0.65, 1.0, v);
    posD.setXYZ(i, x, y, zFrente - 0.012 + relieve + depHerida);
  }
  geoDermisFrente.computeVertexNormals();
  const dermisFrente = new THREE.Mesh(geoDermisFrente, matDermis);
  dermisFrente.receiveShadow = true;
  grupo.add(dermisFrente);

  // 3) EPIDERMIS SUPERIOR MATE-SATINADA LIMPIA (sin vetas de madera) en 2 mitades separables
  const matPiel = new THREE.MeshPhysicalMaterial({
    color: 0xd09574,
    roughness: 0.68,
    metalness: 0.0,
    sheen: 0.14,
    sheenRoughness: 0.88,
    sheenColor: new THREE.Color(0xf6c9ae),
  });

  // Cada mitad de la epidermis tiene una ligera depresión redondeada hacia la fisura central (x = 0)
  const construirMitadEpidermis = (lado) => {
    const mitadAncho = ancho * 0.5;
    const geo = new THREE.BoxGeometry(mitadAncho, 0.22, largoZ + 0.02, 28, 6, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const ly = pos.getY(i);
      const lz = pos.getZ(i);
      const xMundo = lx + lado * mitadAncho * 0.5;
      // Distancia al borde de la incisión (xMundo = 0)
      const distCentro = Math.abs(xMundo);
      // Hundimiento suave en la cara superior justo en la línea de la herida (fisura natural)
      const esArriba = ly > 0;
      let ny = ly;
      if (esArriba) {
        const hund = 0.042 * Math.exp(-((distCentro / 0.11) ** 2));
        ny -= hund;
      } else {
        // Borde inferior ondulado (unión dermoepidérmica)
        ny += (yOndaEpi(xMundo) - 0.53);
      }
      pos.setXYZ(i, lx, ny, lz);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, matPiel);
    mesh.position.set(lado * mitadAncho * 0.5, 0.64, zCentro);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    return mesh;
  };

  const epiIzq = construirMitadEpidermis(-1);
  const epiDer = construirMitadEpidermis(1);
  grupo.add(epiIzq, epiDer);

  // (Sin banda blanca artificial entre epidermis y dermis: el borde inferior ondulado de la epidermis empalma directo con la dermis)

  // Línea de cicatriz muy fina y orgánica hundida en la fisura central (NO una barra roja gruesa)
  const matHerida = new THREE.MeshStandardMaterial({
    color: 0xa45e52,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.62,
  });
  const ptsCic = [];
  for (let i = 0; i <= 24; i++) {
    const z = zFrente + 0.005 - (i / 24) * (largoZ + 0.01);
    const xSinuoso = Math.sin(i * 1.15) * 0.014;
    ptsCic.push(new THREE.Vector3(xSinuoso, 0.706, z));
  }
  const cicatriz = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsCic), 40, 0.014, 6, false),
    matHerida
  );
  cicatriz.receiveShadow = true;
  grupo.add(cicatriz);

  const matFisura = new THREE.MeshStandardMaterial({
    color: 0xd94854,
    emissive: 0x9f1239,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  const fisura = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.2, largoZ * 0.6), matFisura);
  fisura.position.set(0, 0.61, zFrente - largoZ * 0.3);
  fisura.visible = false;
  grupo.add(fisura);

  // Orificios hundidos con hoyuelo y rubor radial suave para el punto delantero
  grupo.add(crearOrificioSutura(-0.74, 0.748, zFrente - 0.03, 0.95));
  grupo.add(crearOrificioSutura(0.74, 0.748, zFrente - 0.03, 0.95));

  // FILA DE 5 PUNTOS TRASEROS EN Z (hilo azul trenzado + nudo 3D sin migajas sueltas)
  const grupoFilaTrasera = new THREE.Group();
  const matHiloTrasero = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio({ intensidadSuciedad: 0.55 }),
    color: 0x3b72f0,
    roughness: 0.44,
    metalness: 0.05,
  });
  const zPuntosTraseros = [-0.25, -1.45, -2.65, -3.85, -5.05];
  for (let i = 0; i < zPuntosTraseros.length; i++) {
    const zP = zPuntosTraseros[i];
    const pG = new THREE.Group();

    pG.add(crearOrificioSutura(-0.74, 0.748, zP, 0.85));
    pG.add(crearOrificioSutura(0.74, 0.748, zP, 0.85));

    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.74, 0.67, zP),
      new THREE.Vector3(-0.71, 0.77, zP + 0.01),
      new THREE.Vector3(-0.36, 0.93, zP + 0.025),
      new THREE.Vector3(0.04, 0.96, zP),
      new THREE.Vector3(0.42, 0.91, zP - 0.02),
      new THREE.Vector3(0.71, 0.76, zP),
      new THREE.Vector3(0.74, 0.67, zP),
    ]);
    const arco = new THREE.Mesh(new THREE.TubeGeometry(curva, 26, 0.035, 10, false), matHiloTrasero);
    arco.castShadow = true;
    pG.add(arco);

    const nudo = crearNudoTrenzado(matHiloTrasero, 0.78);
    nudo.position.set(-0.42, 0.92, zP + 0.025);
    nudo.rotation.set(0.15, (hashDet(i * 11) - 0.5) * 0.45, 0.1);
    pG.add(nudo);

    grupoFilaTrasera.add(pG);
  }
  grupo.add(grupoFilaTrasera);

  // Costras secas 3D sobre el punto delantero (Beat 04)
  const grupoCostras = new THREE.Group();
  const matCostra = new THREE.MeshStandardMaterial({
    map: crearTexturaCostra(),
    color: 0x6e231c,
    roughness: 0.9,
    transparent: true,
    opacity: 0,
  });
  const costras = [];
  const specsCostras = [
    { x: -0.92, y: 0.78, z: zFrente - 0.05, sx: 0.27, sy: 0.085, sz: 0.23 },
    { x: -0.72, y: 0.79, z: zFrente - 0.02, sx: 0.21, sy: 0.075, sz: 0.18 },
    { x: -1.06, y: 0.77, z: zFrente - 0.14, sx: 0.18, sy: 0.068, sz: 0.16 },
    { x: -0.14, y: 0.77, z: zFrente - 0.25, sx: 0.23, sy: 0.058, sz: 0.4 },
    { x: 0.14, y: 0.77, z: zFrente - 0.45, sx: 0.19, sy: 0.052, sz: 0.34 },
  ];
  for (let i = 0; i < specsCostras.length; i++) {
    const sp = specsCostras[i];
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), matCostra);
    m.position.set(sp.x, sp.y, sp.z);
    m.scale.set(sp.sx, sp.sy, sp.sz);
    m.rotation.set(hashDet(i * 3) * 0.6, hashDet(i * 5) * 3, hashDet(i * 7) * 0.5);
    m.castShadow = true;
    grupoCostras.add(m);
    costras.push({ mesh: m, base: sp });
  }
  const matHumedad = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    roughness: 0.05,
    metalness: 0.14,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const charcoSuero = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.018, 28), matHumedad);
  charcoSuero.position.set(-0.62, 0.752, zFrente - 0.12);
  grupoCostras.add(charcoSuero);
  grupo.add(grupoCostras);

  // Halo inflamatorio subcutáneo muy difuminado (gradiente radial suave, nunca óvalo sólido)
  const matInflamacion = new THREE.MeshBasicMaterial({
    map: crearTexturaHaloSuave(212, 48, 56),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const haloInflamacion = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.05), matInflamacion);
  haloInflamacion.position.set(0.0, -0.08, zFrente + 0.025);
  grupo.add(haloInflamacion);

  // Destello de microdesgarro en borde izquierdo (Beat 04)
  const matDesgarro = new THREE.MeshBasicMaterial({
    map: crearTexturaHaloSuave(235, 45, 72),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const haloDesgarro = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.55), matDesgarro);
  haloDesgarro.position.set(-0.85, 0.76, zFrente + 0.02);
  grupo.add(haloDesgarro);

  function resetear() {
    grupo.visible = true;
    grupoFilaTrasera.visible = true;
    epiIzq.position.set(-ancho * 0.25, 0.64, zCentro);
    epiDer.position.set(ancho * 0.25, 0.64, zCentro);
    matHerida.emissive.setHex(0x000000);
    matHerida.emissiveIntensity = 0;
    fisura.visible = false;
    matInflamacion.opacity = 0;
    haloInflamacion.position.set(0.0, -0.08, zFrente + 0.025);
    matCostra.opacity = 0;
    matCostra.roughness = 0.9;
    matHumedad.opacity = 0;
    matDesgarro.opacity = 0;
    for (const c of costras) {
      c.mesh.position.set(c.base.x, c.base.y, c.base.z);
      c.mesh.scale.set(c.base.sx, c.base.sy, c.base.sz);
    }
  }

  function fijarSeparacion(apertura = 0, alerta = 0) {
    epiIzq.position.x = -ancho * 0.25 - apertura * 0.14;
    epiDer.position.x = ancho * 0.25 + apertura * 0.14;
    fisura.visible = apertura > 0.02;
    fisura.scale.x = 1 + apertura * 3.5;
    matHerida.emissive.setHex(0xef4444);
    matHerida.emissiveIntensity = alerta * 0.7;
  }

  function actualizarCostras({ opacidad = 0, disolucion = 0, humedad = 0, tiron = 0, desgarro = 0 } = {}) {
    matCostra.opacity = opacidad * (1 - disolucion * 0.85);
    matCostra.roughness = lerp(0.9, 0.22, humedad);
    matHumedad.opacity = humedad * 0.45;
    matDesgarro.opacity = desgarro * 0.72;
    for (let i = 0; i < costras.length; i++) {
      const c = costras[i];
      const fac = Math.max(0.12, 1 - disolucion * 0.78);
      c.mesh.scale.set(c.base.sx * fac, c.base.sy * fac, c.base.sz * fac);
      const lift = i < 3 ? tiron * 0.14 : 0;
      c.mesh.position.set(c.base.x, c.base.y + lift, c.base.z);
    }
    epiIzq.position.y = 0.64 + tiron * 0.055;
  }

  return {
    grupo,
    zFrente,
    haloInflamacion,
    matInflamacion,
    resetear,
    fijarSeparacion,
    actualizarCostras,
  };
}

/**
 * 4) Punto héroe delantero en el corte transversal (`lazo_azul`)
 * Hilo fino realista (0.044) + nudo trenzado con grumos orgánicos + túnel húmedo
 */
export function construirLazoAzul() {
  const grupo = new THREE.Group();
  const zHilo = 1.208;

  // Bucle proporcionado y ceñido a la epidermis/dermis (sin cortes en el borde ni aro gigante)
  const curvaLazo = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.74, 0.72, zHilo - 0.006),
      new THREE.Vector3(-0.46, 0.91, zHilo - 0.006),
      new THREE.Vector3(0.0, 0.96, zHilo - 0.006),
      new THREE.Vector3(0.46, 0.91, zHilo - 0.006),
      new THREE.Vector3(0.74, 0.72, zHilo - 0.006),
      new THREE.Vector3(0.62, 0.02, zHilo + 0.008),
      new THREE.Vector3(0.0, -0.26, zHilo + 0.014),
      new THREE.Vector3(-0.62, 0.02, zHilo + 0.008),
    ],
    true,
    'centripetal'
  );

  const puntosSup = [];
  const puntosInf = [];
  for (let i = 0; i <= 36; i++) {
    puntosSup.push(curvaLazo.getPoint((i / 36) * 0.5));
    puntosInf.push(curvaLazo.getPoint(0.5 + (i / 36) * 0.5));
  }

  // Túnel subcutáneo sutil y sombreado (nunca un borde rojo grueso)
  const matTunel = new THREE.MeshStandardMaterial({
    color: 0x9c4b4d,
    roughness: 0.6,
    metalness: 0.02,
  });
  const mallaTunel = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosInf), 42, 0.048, 12, false),
    matTunel
  );
  mallaTunel.position.z = -0.022;
  grupo.add(mallaTunel);

  const matHiloSucio = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio({ intensidadSuciedad: 0.55 }),
    color: 0x3b72f0,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.44,
    metalness: 0.05,
  });
  const matHiloLimpio = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio({ intensidadSuciedad: 0.0 }),
    color: 0x2563eb,
    emissive: 0x10318a,
    emissiveIntensity: 0.16,
    roughness: 0.28,
    metalness: 0.08,
  });

  // Arco superior proporcionado (sin migajas poligonales sueltas)
  const mallaSup = new THREE.Group();
  const tuboSup = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosSup), 44, 0.036, 12, false),
    matHiloSucio
  );
  tuboSup.castShadow = true;
  mallaSup.add(tuboSup);

  const mallaInf = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosInf), 44, 0.036, 12, false),
    matHiloLimpio
  );

  // Cuello de hilo azul eléctrico LIMPIO que emerge del orificio al levantar el nudo
  const cuelloLimpio = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.42, 14),
    matHiloLimpio
  );
  cuelloLimpio.position.set(-0.72, 0.88, zHilo - 0.01);
  cuelloLimpio.rotation.z = -0.2;
  cuelloLimpio.castShadow = true;
  cuelloLimpio.visible = false;

  // Fragmento inferior atrapado para Beat 06
  const puntosAtrapado = [];
  for (let i = 0; i <= 28; i++) {
    puntosAtrapado.push(curvaLazo.getPoint(0.54 + (i / 28) * 0.42));
  }
  const mallaAtrapado = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosAtrapado), 32, 0.037, 12, false),
    matHiloLimpio
  );
  mallaAtrapado.visible = false;

  // Nudo trenzado realista del punto delantero + curva tangente continua hacia el orificio izquierdo (jamás en T)
  const grupoNudo = crearNudoTrenzado(matHiloSucio, 0.82);
  const curvaTramoNudo = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(-0.04, -0.22, -0.004),
      new THREE.Vector3(-0.14, -0.48, -0.006),
      new THREE.Vector3(-0.22, -0.76, -0.006),
    ],
    false,
    'centripetal'
  );
  const tramoConectado = new THREE.Mesh(
    new THREE.TubeGeometry(curvaTramoNudo, 16, 0.035, 10, false),
    matHiloSucio
  );
  tramoConectado.castShadow = true;
  tramoConectado.visible = false;
  grupoNudo.add(tramoConectado);
  const posNudoBase = curvaLazo.getPoint(0.11);
  grupoNudo.position.copy(posNudoBase);

  // Anillos de corte 3D
  const matAlerta1 = new THREE.MeshBasicMaterial({
    color: 0xff3b30,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const anilloCorteMal = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.25, 28), matAlerta1);
  const posCorteMal = curvaLazo.getPoint(0.36);
  anilloCorteMal.position.set(posCorteMal.x, posCorteMal.y, posCorteMal.z + 0.14);

  const matAlerta2 = new THREE.MeshBasicMaterial({
    color: 0xff3b30,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const anilloCorteMal2 = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.24, 28), matAlerta2);
  const posCorteIzq = curvaLazo.getPoint(0.05);
  anilloCorteMal2.position.set(posCorteIzq.x, posCorteIzq.y, posCorteIzq.z + 0.14);

  const matAcierto = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const anilloCorteBien = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.24, 28), matAcierto);
  const posCorteBien = new THREE.Vector3(-0.88, 0.86, zHilo + 0.14);
  anilloCorteBien.position.copy(posCorteBien);

  grupo.add(
    mallaSup,
    mallaInf,
    cuelloLimpio,
    mallaAtrapado,
    grupoNudo,
    anilloCorteMal,
    anilloCorteMal2,
    anilloCorteBien
  );

  function resetear() {
    grupo.visible = true;
    mallaSup.visible = true;
    mallaInf.visible = true;
    mallaSup.position.set(0, 0, 0);
    mallaSup.scale.set(1, 1, 1);
    mallaInf.position.set(0, 0, 0);
    cuelloLimpio.visible = false;
    mallaAtrapado.visible = false;
    mallaAtrapado.position.set(0, 0, 0);
    grupoNudo.visible = true;
    grupoNudo.position.copy(posNudoBase);
    grupoNudo.rotation.set(0, 0, 0);
    tramoConectado.visible = false;
    matHiloSucio.color.setHex(0x3b72f0);
    matHiloSucio.emissive.setHex(0x000000);
    matHiloSucio.emissiveIntensity = 0;
    matHiloLimpio.color.setHex(0x2563eb);
    matHiloLimpio.emissive.setHex(0x10318a);
    matHiloLimpio.emissiveIntensity = 0.16;
    matAlerta1.opacity = 0;
    matAlerta2.opacity = 0;
    matAcierto.opacity = 0;
  }

  return {
    grupo,
    curvaLazo,
    mallaSup,
    mallaInf,
    cuelloLimpio,
    mallaAtrapado,
    grupoNudo,
    tramoConectado,
    posNudoBase,
    posCorteMal,
    posCorteIzq,
    posCorteBien,
    anilloCorteMal,
    anilloCorteMal2,
    anilloCorteBien,
    matAlerta1,
    matAlerta2,
    matAcierto,
    matHiloSucio,
    matHiloLimpio,
    resetear,
  };
}

/**
 * 5) Instrumental quirúrgico detallado + dedos con guante de nitrilo morado
 */
export function construirInstrumental() {
  const texAcero = crearTexturaAcero();
  const matAcero = new THREE.MeshStandardMaterial({
    map: texAcero,
    bumpMap: texAcero,
    bumpScale: 0.006,
    color: 0xf1f5f9,
    emissive: 0x334155,
    emissiveIntensity: 0.14,
    metalness: 0.82,
    roughness: 0.18,
  });
  const matAceroOscuro = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.28,
  });
  const matDorado = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x713f12,
    emissiveIntensity: 0.14,
    metalness: 0.8,
    roughness: 0.2,
  });
  const matGuante = new THREE.MeshStandardMaterial({
    color: 0x6b58c8, // Guante quirúrgico de nitrilo morado-lavanda (escala humana tipo DeepLook)
    roughness: 0.44,
    metalness: 0.05,
  });

  // 1) Tijera quirúrgica Iris con hojas perfiladas (se estrechan hacia la punta) + tornillo con ranura
  const tijeraGrupo = new THREE.Group();
  const crearHoja = (signo) => {
    const h = new THREE.Group();
    const formaFilo = new THREE.Shape();
    formaFilo.moveTo(-1.42, 0.0);
    formaFilo.lineTo(-0.1, signo * 0.068);
    formaFilo.lineTo(0.12, signo * 0.055);
    formaFilo.lineTo(0.12, -signo * 0.015);
    formaFilo.lineTo(-1.42, 0.0);
    const filo = new THREE.Mesh(
      new THREE.ExtrudeGeometry(formaFilo, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }),
      matAcero
    );
    filo.position.z = signo > 0 ? 0.004 : -0.036;
    filo.castShadow = true;

    const mango = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.068, 0.044), matAcero);
    mango.position.set(0.74, signo * 0.088, signo * 0.02);
    mango.rotation.z = signo * 0.085;

    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.042, 12, 24), matDorado);
    aro.position.set(1.56, signo * 0.28, signo * 0.02);
    h.add(filo, mango, aro);
    return h;
  };
  const hojaSup = crearHoja(1);
  const hojaInf = crearHoja(-1);

  const pivote = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.11, 16), matDorado);
  pivote.rotation.x = Math.PI / 2;
  const ranura = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.118), matAceroOscuro);
  tijeraGrupo.add(hojaSup, hojaInf, pivote, ranura);

  // 2) Pinza Adson detallada: dos ramas finas que abrazan/muerden el nudo por fuera (sin atravesarlo)
  const pinzaGrupo = new THREE.Group();
  const crearBrazoPinza = (signo) => {
    const b = new THREE.Group();
    const forma = new THREE.Shape();
    forma.moveTo(signo * 0.048, -0.02);
    forma.lineTo(signo * 0.072, -0.02);
    forma.lineTo(signo * 0.115, 1.55);
    forma.lineTo(signo * 0.11, 2.35);
    forma.lineTo(signo * 0.045, 2.35);
    forma.lineTo(signo * 0.068, 1.48);
    forma.lineTo(signo * 0.048, -0.02);
    const mesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(forma, { depth: 0.068, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.007, bevelSegments: 2 }),
      matAcero
    );
    mesh.position.z = -0.034;
    mesh.castShadow = true;
    b.add(mesh);

    // Estrías transversales de agarre en la zona donde presionan los dedos
    for (let k = 0; k < 7; k++) {
      const estria = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.092), matAceroOscuro);
      estria.position.set(signo * 0.105, 1.15 + k * 0.065, 0);
      b.add(estria);
    }
    return b;
  };
  const brazoIzq = crearBrazoPinza(-1);
  const brazoDer = crearBrazoPinza(1);

  const unionPinza = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.12), matDorado);
  unionPinza.position.set(0, 2.38, 0);

  // Puntas de dedos (pulgar e índice) con guante de nitrilo morado sosteniendo la pinza en cuadro
  const grupoDedos = new THREE.Group();
  const dedoIzq = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.52, 10, 16), matGuante);
  dedoIzq.position.set(-0.28, 0.92, 0.04);
  dedoIzq.rotation.set(0.15, 0, -1.16);
  dedoIzq.castShadow = true;

  const dedoDer = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.54, 10, 16), matGuante);
  dedoDer.position.set(0.29, 0.98, -0.02);
  dedoDer.rotation.set(-0.1, 0, 1.14);
  dedoDer.castShadow = true;

  grupoDedos.add(dedoIzq, dedoDer);
  pinzaGrupo.add(brazoIzq, brazoDer, unionPinza, grupoDedos);

  // 3) Gotero de suero estéril + 4 gotas translúcidas
  const goteroGrupo = new THREE.Group();
  const matPlastico = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.14,
    metalness: 0.08,
    transparent: true,
    opacity: 0.88,
  });
  const matTapaAzul = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28 });
  const cuerpoAmpolla = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 1.15, 22), matPlastico);
  cuerpoAmpolla.position.set(0, 0.92, 0);
  const cuelloAmpolla = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.2, 0.36, 18), matPlastico);
  cuelloAmpolla.position.set(0, 0.18, 0);
  const puntaGotero = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.045, 0.14, 14), matTapaAzul);
  puntaGotero.position.set(0, -0.06, 0);
  const bandaAzul = new THREE.Mesh(new THREE.CylinderGeometry(0.246, 0.246, 0.18, 22), matTapaAzul);
  bandaAzul.position.set(0, 1.28, 0);
  goteroGrupo.add(cuerpoAmpolla, cuelloAmpolla, puntaGotero, bandaAzul);

  const grupoGotas = new THREE.Group();
  const matGota = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.05,
    metalness: 0.12,
    transparent: true,
    opacity: 0.92,
  });
  const gotas = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), matGota);
    g.scale.set(0.82, 1.28, 0.82);
    g.visible = false;
    grupoGotas.add(g);
    gotas.push(g);
  }

  function resetear() {
    tijeraGrupo.visible = false;
    pinzaGrupo.visible = false;
    goteroGrupo.visible = false;
    for (const g of gotas) g.visible = false;
  }

  function posicionarTijera(x, y, z, rx, ry, rz, apertura = 0.2) {
    tijeraGrupo.visible = true;
    tijeraGrupo.position.set(x, y, z);
    tijeraGrupo.rotation.set(rx, ry, rz);
    hojaSup.rotation.z = apertura;
    hojaInf.rotation.z = -apertura;
  }

  function posicionarPinza(x, y, z, rx, ry, rz, apertura = 0.05, mostrarDedos = true) {
    pinzaGrupo.visible = true;
    pinzaGrupo.position.set(x, y, z);
    pinzaGrupo.rotation.set(rx, ry, rz);
    brazoIzq.rotation.z = -apertura;
    brazoDer.rotation.z = apertura;
    grupoDedos.visible = mostrarDedos;
  }

  return {
    tijeraGrupo,
    pinzaGrupo,
    goteroGrupo,
    grupoGotas,
    gotas,
    resetear,
    posicionarTijera,
    posicionarPinza,
  };
}

/**
 * 6) Biología FX orgánica:
 * - 34 bacterias variadas (bacilos + cocos + esferas rugosas en tonos verde-lima / oliva / ámbar)
 * - 16 células inmunes orgánicas con seudópodos y núcleo bilobulado
 */
export function construirBiologiaFX() {
  const grupo = new THREE.Group();

  const bacterias = [];
  const matsBac = [
    new THREE.MeshStandardMaterial({ color: 0x5c5328, emissive: 0x241f0c, emissiveIntensity: 0.06, roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: 0x6b582c, emissive: 0x2a210e, emissiveIntensity: 0.05, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0x4d5924, emissive: 0x1d240b, emissiveIntensity: 0.06, roughness: 0.7 }),
  ];
  const geoBacilo = new THREE.CapsuleGeometry(0.0085, 0.017, 5, 8);
  const geoCoco = new THREE.DodecahedronGeometry(0.01, 1);

  for (let i = 0; i < 34; i++) {
    const uBase = 0.1 + (i / 33) * 0.38;
    const esBacilo = i % 3 !== 0;
    const m = new THREE.Mesh(esBacilo ? geoBacilo : geoCoco, matsBac[i % matsBac.length]);
    const ang = hashDet(i * 13 + 7) * Math.PI * 2;
    const radio = 0.036 + hashDet(i * 13 + 9) * 0.016;
    const escalaBase = 0.72 + hashDet(i * 19) * 0.42;
    m.rotation.set(hashDet(i * 3) * 3, hashDet(i * 5) * 3, hashDet(i * 7) * 3);
    grupo.add(m);
    bacterias.push({ mesh: m, uBase, ang, radio, escalaBase });
  }

  // Células inmunes (macrófagos con seudópodos sutiles)
  const grupoInmune = new THREE.Group();
  const matCelula = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.28,
    roughness: 0.36,
  });
  const matNucleo = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x2563eb,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  const celulas = [];
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.105, 2), matCelula);
    cuerpo.scale.set(1.08, 0.92, 1.0);
    // 3 seudópodos pequeños por célula para silueta orgánica de macrófago
    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2 + i * 0.8;
      const seudo = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), matCelula);
      seudo.position.set(Math.cos(a) * 0.085, Math.sin(a) * 0.075, 0.01);
      cg.add(seudo);
    }
    const nucleo1 = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), matNucleo);
    nucleo1.position.set(-0.022, 0.01, 0.045);
    const nucleo2 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), matNucleo);
    nucleo2.position.set(0.024, -0.01, 0.045);
    cg.add(cuerpo, nucleo1, nucleo2);

    const lado = i % 2 === 0 ? -1 : 1;
    const angObj = (i / 16) * Math.PI * 2;
    const rx = 0.72 + (hashDet(i * 17) - 0.5) * 0.28;
    const ry = 0.3 + (hashDet(i * 19) - 0.5) * 0.16;
    const origen = new THREE.Vector3(
      lado * (2.5 + hashDet(i * 23) * 0.9),
      -0.25 + (hashDet(i * 29) - 0.5) * 0.9,
      1.28
    );
    const destino = new THREE.Vector3(
      Math.cos(angObj) * rx,
      -0.28 + Math.sin(angObj) * ry,
      1.28 + (i % 3) * 0.03
    );
    cg.position.copy(origen);
    cg.visible = false;
    grupoInmune.add(cg);
    celulas.push({ grupo: cg, origen, destino, fase: i * 0.7 });
  }
  grupo.add(grupoInmune);

  function resetear() {
    for (const b of bacterias) {
      b.mesh.visible = false;
      b.mesh.scale.setScalar(b.escalaBase);
    }
    for (const c of celulas) {
      c.grupo.visible = false;
      c.grupo.position.copy(c.origen);
      c.grupo.scale.setScalar(1);
    }
  }

  function posicionarBacteriasEnCurva(curva, { desplazamiento = 0, escala = 1, t = 0, uMin = 0, uMax = 1 } = {}) {
    for (let i = 0; i < bacterias.length; i++) {
      const b = bacterias[i];
      const uActual = (b.uBase + desplazamiento + 1.0) % 1.0;
      const visible = uActual >= uMin && uActual <= uMax;
      b.mesh.visible = visible;
      if (!visible) continue;
      const pt = curva.getPoint(uActual);
      const vib = Math.sin(t * 7 + i) * 0.005;
      b.mesh.position.set(
        pt.x + Math.cos(b.ang) * b.radio * 0.75,
        pt.y + Math.sin(b.ang) * b.radio * 0.75 + vib,
        pt.z + 0.026
      );
      b.mesh.scale.setScalar(b.escalaBase * escala);
    }
  }

  function actualizarCelulasInmunes(progreso, t) {
    for (const c of celulas) {
      const p = smoothstep(0.0, 1.0, progreso);
      c.grupo.visible = progreso > 0.01;
      if (!c.grupo.visible) continue;
      const x = lerp(c.origen.x, c.destino.x, p) + Math.cos(t * 2.8 + c.fase) * 0.032;
      const y = lerp(c.origen.y, c.destino.y, p) + Math.sin(t * 3.1 + c.fase) * 0.032;
      c.grupo.position.set(x, y, c.destino.z);
      c.grupo.scale.setScalar(0.84 + Math.sin(t * 6 + c.fase) * 0.09 + p * 0.16);
    }
  }

  return {
    grupo,
    resetear,
    posicionarBacteriasEnCurva,
    actualizarCelulasInmunes,
  };
}
