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
  crearTexturaPiel,
  crearBumpPiel,
  crearTexturaDermis,
  crearTexturaGrasa,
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

  // Micro-grumos orgánicos de suciedad/costra marrón-ocre pegados al nudo (como DeepLook)
  if (matSuciedad) {
    const geoGrumo = new THREE.DodecahedronGeometry(0.028 * escala, 0);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const m = new THREE.Mesh(geoGrumo, matSuciedad);
      m.position.set(
        Math.cos(a) * 0.068 * escala,
        (hashDet(i * 7 + 1) - 0.3) * 0.06 * escala,
        Math.sin(a) * 0.065 * escala
      );
      m.scale.set(
        0.7 + hashDet(i * 11) * 0.85,
        0.55 + hashDet(i * 13) * 0.7,
        0.7 + hashDet(i * 17) * 0.85
      );
      m.rotation.set(hashDet(i * 3) * 3, hashDet(i * 5) * 3, 0);
      g.add(m);
    }
  }

  return g;
}

/**
 * Orificio hundido en la piel con centro oscuro sombreado y halo rosado suave
 */
function crearOrificioSutura(x, y, z, escala = 1) {
  const g = new THREE.Group();
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.048 * escala, 0.145 * escala, 20),
    new THREE.MeshStandardMaterial({
      color: 0xc95b58,
      roughness: 0.7,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.004;

  const borde = new THREE.Mesh(
    new THREE.TorusGeometry(0.062 * escala, 0.022 * escala, 10, 20),
    new THREE.MeshStandardMaterial({ color: 0x8e3533, roughness: 0.75 })
  );
  borde.rotation.x = Math.PI / 2;

  const centro = new THREE.Mesh(
    new THREE.CircleGeometry(0.052 * escala, 16),
    new THREE.MeshBasicMaterial({ color: 0x2d0b0d })
  );
  centro.rotation.x = -Math.PI / 2;
  centro.position.y = 0.002;

  g.add(halo, borde, centro);
  g.position.set(x, y, z);
  return g;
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
 * 3) Bloque anatómico 3D profundo con:
 * - Epidermis con bumpMap de poros + capa basal
 * - Dermis fibrosa con capilares rojos
 * - 220 lóbulos de grasa amarilla 3D empaquetados (InstancedMesh) cubriendo toda la franja inferior
 * - Fila real de 5 puntos traseros en Z con nudos trenzados + micro-grumos de suciedad 3D
 */
export function construirPielCorte() {
  const grupo = new THREE.Group();
  const ancho = 7.6;
  const largoZ = 10.2;
  const zFrente = 1.2;
  const zCentro = zFrente - largoZ * 0.5;

  // 1) Base de hipodermis (intersticio sombreado detrás de los lóbulos 3D)
  const matGrasa = new THREE.MeshStandardMaterial({
    map: crearTexturaGrasa(),
    roughness: 0.6,
    metalness: 0.02,
  });
  const grasa = new THREE.Mesh(new THREE.BoxGeometry(ancho, 1.38, largoZ), matGrasa);
  grasa.position.set(0, -1.24, zCentro);
  grasa.receiveShadow = true;
  grupo.add(grasa);

  // 220 lóbulos de grasa amarilla 3D empaquetados en toda la cara frontal del corte (InstancedMesh)
  const totalLobulos = 220;
  const geoLobulo = new THREE.IcosahedronGeometry(0.135, 1);
  const matLobulo = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.44,
    metalness: 0.02,
  });
  const instLobulos = new THREE.InstancedMesh(geoLobulo, matLobulo, totalLobulos);
  instLobulos.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const colorTemp = new THREE.Color();
  const paletaGrasa = [0xf7e69e, 0xeed47a, 0xe3c260, 0xd8b14e, 0xf2df8d];
  const cols = 22;
  const filas = 10;
  let idx = 0;
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      if (idx >= totalLobulos) break;
      const gx = -3.55 + (c / (cols - 1)) * 7.1 + (hashDet(idx * 13 + 1) - 0.5) * 0.16;
      const gy = -0.62 - (f / (filas - 1)) * 1.24 + (hashDet(idx * 13 + 2) - 0.5) * 0.08;
      dummy.position.set(gx, gy, zFrente - 0.015 + (hashDet(idx * 17) - 0.5) * 0.03);
      dummy.rotation.set(hashDet(idx * 3) * 3, hashDet(idx * 5) * 3, hashDet(idx * 7) * 3);
      dummy.scale.set(
        1.15 + hashDet(idx * 19) * 0.55,
        0.72 + hashDet(idx * 23) * 0.38,
        0.38 + hashDet(idx * 29) * 0.16
      );
      dummy.updateMatrix();
      instLobulos.setMatrixAt(idx, dummy.matrix);
      colorTemp.setHex(paletaGrasa[idx % paletaGrasa.length]);
      instLobulos.setColorAt(idx, colorTemp);
      idx += 1;
    }
  }
  instLobulos.instanceMatrix.needsUpdate = true;
  if (instLobulos.instanceColor) instLobulos.instanceColor.needsUpdate = true;
  grupo.add(instLobulos);

  // 2) Dermis rosada fibrosa con capilares rojos
  const matDermis = new THREE.MeshStandardMaterial({
    map: crearTexturaDermis(),
    roughness: 0.44,
    metalness: 0.03,
  });
  const dermis = new THREE.Mesh(new THREE.BoxGeometry(ancho, 1.12, largoZ), matDermis);
  dermis.position.set(0, 0.0, zCentro);
  dermis.receiveShadow = true;
  grupo.add(dermis);

  // 3) Epidermis superior en 2 mitades separables con bumpMap de poros
  const matPiel = new THREE.MeshStandardMaterial({
    map: crearTexturaPiel(),
    bumpMap: crearBumpPiel(),
    bumpScale: 0.014,
    roughness: 0.62,
    metalness: 0.02,
  });
  const geoEpi = new THREE.BoxGeometry(ancho * 0.5 - 0.02, 0.2, largoZ + 0.02);
  const epiIzq = new THREE.Mesh(geoEpi, matPiel);
  epiIzq.position.set(-ancho * 0.25 - 0.01, 0.64, zCentro);
  epiIzq.receiveShadow = true;
  grupo.add(epiIzq);

  const epiDer = new THREE.Mesh(geoEpi, matPiel);
  epiDer.position.set(ancho * 0.25 + 0.01, 0.64, zCentro);
  epiDer.receiveShadow = true;
  grupo.add(epiDer);

  // Línea de cicatriz fina y orgánica
  const matHerida = new THREE.MeshStandardMaterial({
    color: 0xa84b47,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.48,
  });
  const cicatriz = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.215, largoZ + 0.04), matHerida);
  cicatriz.position.set(0, 0.64, zCentro);
  cicatriz.receiveShadow = true;
  grupo.add(cicatriz);

  const matFisura = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  const fisura = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, largoZ * 0.6), matFisura);
  fisura.position.set(0, 0.62, zFrente - largoZ * 0.3);
  fisura.visible = false;
  grupo.add(fisura);

  // Orificios hundidos detallados para el punto delantero
  grupo.add(crearOrificioSutura(-0.95, 0.744, zFrente - 0.04, 1.05));
  grupo.add(crearOrificioSutura(0.95, 0.744, zFrente - 0.04, 1.05));

  // FILA DE 5 PUNTOS TRASEROS EN Z (hilo fino + nudo trenzado + grumos de suciedad 3D + sombras reales)
  const grupoFilaTrasera = new THREE.Group();
  const matHiloTrasero = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio(),
    color: 0x3b82f6,
    roughness: 0.5,
    metalness: 0.06,
  });
  const matGrumoSucio = new THREE.MeshStandardMaterial({
    color: 0x7c5321,
    roughness: 0.9,
  });
  const zPuntosTraseros = [-0.25, -1.45, -2.65, -3.85, -5.05];
  for (let i = 0; i < zPuntosTraseros.length; i++) {
    const zP = zPuntosTraseros[i];
    const pG = new THREE.Group();

    pG.add(crearOrificioSutura(-0.92, 0.742, zP, 0.92));
    pG.add(crearOrificioSutura(0.92, 0.742, zP, 0.92));

    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 0.72, zP),
      new THREE.Vector3(-0.54, 1.03, zP + 0.04),
      new THREE.Vector3(0.0, 1.11, zP),
      new THREE.Vector3(0.54, 1.02, zP - 0.03),
      new THREE.Vector3(0.92, 0.72, zP),
    ]);
    const arco = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, 0.043, 10, false), matHiloTrasero);
    arco.castShadow = true;
    pG.add(arco);

    // Micro-grumos de suciedad pegados a lo largo del arco trasero
    for (let k = 0; k < 6; k++) {
      const pt = curva.getPoint(0.22 + (k / 5) * 0.56);
      const gr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.026, 0), matGrumoSucio);
      gr.position.set(pt.x, pt.y + 0.022, pt.z + (hashDet(i * 19 + k) - 0.5) * 0.03);
      gr.scale.set(1.2, 0.75, 0.9);
      pG.add(gr);
    }

    const nudo = crearNudoTrenzado(matHiloTrasero, 0.9, matGrumoSucio);
    nudo.position.set(-0.56, 1.02, zP + 0.04);
    nudo.rotation.set(0.15, (hashDet(i * 11) - 0.5) * 0.5, 0.12);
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

  // Halo inflamatorio subcutáneo
  const matInflamacion = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xe11d48,
    emissiveIntensity: 0.95,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const haloInflamacion = new THREE.Mesh(new THREE.SphereGeometry(0.76, 24, 18), matInflamacion);
  haloInflamacion.scale.set(1.75, 0.68, 0.3);
  haloInflamacion.position.set(0.0, -0.05, zFrente - 0.02);
  grupo.add(haloInflamacion);

  // Destello de microdesgarro en borde izquierdo (Beat 04)
  const matDesgarro = new THREE.MeshBasicMaterial({
    color: 0xff2d55,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const haloDesgarro = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), matDesgarro);
  haloDesgarro.scale.set(1.25, 0.65, 0.8);
  haloDesgarro.position.set(-0.85, 0.76, zFrente - 0.05);
  grupo.add(haloDesgarro);

  function resetear() {
    grupo.visible = true;
    grupoFilaTrasera.visible = true;
    epiIzq.position.set(-ancho * 0.25 - 0.01, 0.64, zCentro);
    epiDer.position.set(ancho * 0.25 + 0.01, 0.64, zCentro);
    matHerida.emissive.setHex(0x000000);
    matHerida.emissiveIntensity = 0;
    fisura.visible = false;
    matInflamacion.opacity = 0;
    haloInflamacion.position.set(0.0, -0.05, zFrente - 0.02);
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
    epiIzq.position.x = -ancho * 0.25 - 0.01 - apertura * 0.14;
    epiDer.position.x = ancho * 0.25 + 0.01 + apertura * 0.14;
    fisura.visible = apertura > 0.02;
    fisura.scale.x = 1 + apertura * 3.5;
    matHerida.emissive.setHex(0xef4444);
    matHerida.emissiveIntensity = alerta * 0.85;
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
  const zHilo = 1.22;

  const curvaLazo = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.95, 0.74, zHilo),
      new THREE.Vector3(-0.58, 1.11, zHilo),
      new THREE.Vector3(0.0, 1.21, zHilo),
      new THREE.Vector3(0.58, 1.11, zHilo),
      new THREE.Vector3(0.95, 0.74, zHilo),
      new THREE.Vector3(0.78, -0.05, zHilo + 0.01),
      new THREE.Vector3(0.0, -0.36, zHilo + 0.02),
      new THREE.Vector3(-0.78, -0.05, zHilo + 0.01),
    ],
    true,
    'catmullrom',
    0.5
  );

  const puntosSup = [];
  const puntosInf = [];
  for (let i = 0; i <= 36; i++) {
    puntosSup.push(curvaLazo.getPoint((i / 36) * 0.5));
    puntosInf.push(curvaLazo.getPoint(0.5 + (i / 36) * 0.5));
  }

  // Túnel subcutáneo sombreado con leve brillo húmedo
  const matTunel = new THREE.MeshStandardMaterial({
    color: 0x6f2124,
    roughness: 0.28,
    metalness: 0.06,
  });
  const mallaTunel = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosInf), 42, 0.088, 12, false),
    matTunel
  );
  mallaTunel.position.z = -0.05;
  grupo.add(mallaTunel);

  const matHiloSucio = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio(),
    color: 0x3b82f6,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.5,
    metalness: 0.06,
  });
  const matGrumo = new THREE.MeshStandardMaterial({ color: 0x784e1d, roughness: 0.92 });
  const matHiloLimpio = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.52,
    roughness: 0.2,
    metalness: 0.14,
  });

  // Grupo del arco superior (hilo fino + micro-grumos de suciedad adheridos)
  const mallaSup = new THREE.Group();
  const tuboSup = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosSup), 44, 0.044, 12, false),
    matHiloSucio
  );
  tuboSup.castShadow = true;
  mallaSup.add(tuboSup);

  const geoGrumo = new THREE.DodecahedronGeometry(0.025, 0);
  for (let i = 0; i < 14; i++) {
    const u = 0.08 + (i / 13) * 0.36;
    const pt = curvaLazo.getPoint(u);
    const gr = new THREE.Mesh(geoGrumo, matGrumo);
    gr.position.set(
      pt.x + (hashDet(i * 7) - 0.5) * 0.03,
      pt.y + 0.024 + (hashDet(i * 11) - 0.5) * 0.02,
      pt.z + (hashDet(i * 13) - 0.5) * 0.03
    );
    gr.scale.set(1.2, 0.72, 0.9);
    mallaSup.add(gr);
  }

  const mallaInf = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosInf), 44, 0.042, 12, false),
    matHiloLimpio
  );

  // Cuello de hilo azul eléctrico LIMPIO que emerge del orificio al levantar el nudo
  const cuelloLimpio = new THREE.Mesh(
    new THREE.CylinderGeometry(0.043, 0.043, 0.44, 14),
    matHiloLimpio
  );
  cuelloLimpio.position.set(-0.92, 0.9, zHilo);
  cuelloLimpio.rotation.z = -0.2;
  cuelloLimpio.castShadow = true;
  cuelloLimpio.visible = false;

  // Fragmento inferior atrapado para Beat 06
  const puntosAtrapado = [];
  for (let i = 0; i <= 28; i++) {
    puntosAtrapado.push(curvaLazo.getPoint(0.54 + (i / 28) * 0.42));
  }
  const mallaAtrapado = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosAtrapado), 32, 0.045, 12, false),
    matHiloLimpio
  );
  mallaAtrapado.visible = false;

  // Nudo trenzado realista del punto delantero
  const grupoNudo = crearNudoTrenzado(matHiloSucio, 0.98, matGrumo);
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
    matHiloSucio.color.setHex(0x3b82f6);
    matHiloSucio.emissive.setHex(0x000000);
    matHiloSucio.emissiveIntensity = 0;
    matHiloLimpio.color.setHex(0x38bdf8);
    matHiloLimpio.emissive.setHex(0x0284c7);
    matHiloLimpio.emissiveIntensity = 0.52;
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

  // 2) Pinza Adson detallada (brazos perfilados + estrías de agarre + dedos con guante de nitrilo morado)
  const pinzaGrupo = new THREE.Group();
  const crearBrazoPinza = (signo) => {
    const b = new THREE.Group();
    const forma = new THREE.Shape();
    forma.moveTo(0, 0);
    forma.lineTo(signo * 0.02, 0);
    forma.lineTo(signo * 0.075, 1.65);
    forma.lineTo(signo * 0.088, 2.35);
    forma.lineTo(signo * 0.025, 2.35);
    forma.lineTo(signo * 0.015, 1.5);
    forma.lineTo(0, 0);
    const mesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(forma, { depth: 0.095, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }),
      matAcero
    );
    mesh.position.z = -0.048;
    mesh.castShadow = true;
    b.add(mesh);

    // Estrías transversales de agarre en la zona donde presionan los dedos
    for (let k = 0; k < 7; k++) {
      const estria = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.116), matAceroOscuro);
      estria.position.set(signo * 0.068, 1.15 + k * 0.065, 0);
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
    new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x4d7c0f, emissiveIntensity: 0.85, roughness: 0.32 }),
    new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x65a30d, emissiveIntensity: 0.8, roughness: 0.28 }),
    new THREE.MeshStandardMaterial({ color: 0xd9f99d, emissive: 0x65a30d, emissiveIntensity: 0.72, roughness: 0.35 }),
  ];
  const geoBacilo = new THREE.CapsuleGeometry(0.026, 0.068, 6, 10);
  const geoCoco = new THREE.DodecahedronGeometry(0.032, 1);

  for (let i = 0; i < 34; i++) {
    const uBase = 0.1 + (i / 33) * 0.38;
    const esBacilo = i % 3 !== 0;
    const m = new THREE.Mesh(esBacilo ? geoBacilo : geoCoco, matsBac[i % matsBac.length]);
    const ang = hashDet(i * 13 + 7) * Math.PI * 2;
    const radio = 0.052 + hashDet(i * 13 + 9) * 0.055;
    const escalaBase = 0.72 + hashDet(i * 19) * 0.55;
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
      const vib = Math.sin(t * 7 + i) * 0.012;
      b.mesh.position.set(
        pt.x + Math.cos(b.ang) * b.radio * 0.55,
        pt.y + Math.sin(b.ang) * b.radio * 0.55 + vib,
        pt.z + 0.06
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
