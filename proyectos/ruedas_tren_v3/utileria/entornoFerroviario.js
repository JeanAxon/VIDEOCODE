import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras, crearAleatorio } from '@motor/materiales.js';
import { crearTexturaMadera } from '@libreria/madera.js';
import {
  PALETA_V3,
  TROCHA,
  ALTURA_DURMIENTE,
  ALTURA_RIEL,
  ALTURA_TOPE_RIEL,
  crearTexturaCorteCAD,
  crearTexturaAceroMate,
  crearTexturaAsfalto,
} from './paletaTren.js';

/**
 * Perfil transversal Vignoles real (altura exacta ALTURA_RIEL = 0.28, tope en y = 0.28).
 */
export function crearFormaRielVignoles() {
  const f = new THREE.Shape();
  f.moveTo(-0.11, 0);
  f.lineTo(0.11, 0);
  f.lineTo(0.11, 0.042);
  f.lineTo(0.042, 0.075);
  f.lineTo(0.042, 0.195);
  f.lineTo(0.075, 0.218);
  f.lineTo(0.075, 0.268);
  f.lineTo(0.056, ALTURA_RIEL);
  f.lineTo(-0.056, ALTURA_RIEL);
  f.lineTo(-0.075, 0.268);
  f.lineTo(-0.075, 0.218);
  f.lineTo(-0.042, 0.195);
  f.lineTo(-0.042, 0.075);
  f.lineTo(-0.11, 0.042);
  f.closePath();
  return f;
}

/**
 * Riel curvo barrido con perfil Vignoles real cuya altura superior es EXACTAMENTE ALTURA_TOPE_RIEL = 0.42.
 */
function crearGeometriaRielCurvoVignoles(centroX, radio, angInicio, angFin, segs = 56) {
  const perfil2D = [
    [-0.11, 0], [0.11, 0], [0.11, 0.042], [0.042, 0.075], [0.042, 0.195],
    [0.075, 0.218], [0.075, 0.268], [0.056, ALTURA_RIEL], [-0.056, ALTURA_RIEL],
    [-0.075, 0.268], [-0.075, 0.218], [-0.042, 0.195], [-0.042, 0.075], [-0.11, 0.042],
  ];
  const nP = perfil2D.length;
  const posiciones = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const a = angInicio + (angFin - angInicio) * u;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    for (let j = 0; j < nP; j++) {
      const [offR, offY] = perfil2D[j];
      const r = radio + offR;
      posiciones.push(centroX + cosA * r, ALTURA_DURMIENTE + offY, sinA * r);
      uvs.push(u * 10, j / nP);
    }
  }

  for (let i = 0; i < segs; i++) {
    const baseA = i * nP;
    const baseB = (i + 1) * nP;
    for (let j = 0; j < nP; j++) {
      const jSig = (j + 1) % nP;
      indices.push(baseA + j, baseA + jSig, baseB + jSig, baseA + j, baseB + jSig, baseB + j);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * UN SOLO MUNDO CONTINUO DE PRADERA, COLINAS, ÁRBOLES Y NUBES que alberga permanentemente
 * las 5 estaciones (Mesa X=-24, Auto X=-12, Recta X=0, Curva X=+16.5, Viaducto X=+33.5).
 * Cuarta pared +Z 100 % abierta en todo el corredor X para travellings sin obstrucciones.
 */
export function crearPaisajeFerroviario({ semilla = 901 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'mundo_continuo_ferroviario';
  const rand = crearAleatorio(semilla);

  // ÚNICO plano de suelo continuo (cero z-fighting entre estaciones!)
  const geoSuelo = new THREE.PlaneGeometry(240, 180);
  geoSuelo.rotateX(-Math.PI / 2);
  const suelo = new THREE.Mesh(geoSuelo, crearMaterialToon(PALETA_V3.pradera));
  suelo.position.set(4, -0.02, -4);
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  // Colinas lejanas pastel recorriendo todo el horizonte (-Z) de izquierda a derecha
  const matColina = crearMaterialToon(PALETA_V3.colinaLejana);
  const colinas = [
    { x: -38, z: -24, rx: 14, ry: 3.6, rz: 8 },
    { x: -20, z: -26, rx: 13, ry: 3.4, rz: 8 },
    { x: -4, z: -25, rx: 15, ry: 4.1, rz: 8 },
    { x: 14, z: -24, rx: 14, ry: 3.8, rz: 8 },
    { x: 32, z: -25, rx: 15, ry: 4.0, rz: 8 },
    { x: 48, z: -23, rx: 13, ry: 3.5, rz: 8 },
  ];
  for (const c of colinas) {
    const geo = new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const m = new THREE.Mesh(geo, matColina);
    m.position.set(c.x, -0.05, c.z);
    m.scale.set(c.rx, c.ry, c.rz);
    m.userData.sinContorno = true;
    grupo.add(m);
  }

  // Árboles estilizados bajos entre estaciones en el fondo (-Z), jamás tapando ninguna estación ni la cuarta pared +Z
  const matTronco = crearMaterialToon(0x7d5738);
  const matCopa1 = crearMaterialToon(0x79a853);
  const matCopa2 = crearMaterialToon(0x8bb862);
  const geoTronco = new THREE.CylinderGeometry(0.11, 0.16, 0.95, 8);
  const geoCopa = new THREE.DodecahedronGeometry(0.72, 1);

  const posArboles = [
    [-31, -8], [-29, -14], [-18.5, -7.5], [-17.5, -14],
    [-6.5, -7.5], [-5.5, -14], [5.8, -8.5], [7.2, -14],
    [10.2, -11], [23.5, -8.5], [25.5, -14], [28.0, -10.5],
    [40.0, -8.5], [42.0, -14],
  ];
  posArboles.forEach(([x, z], idx) => {
    const arbol = new THREE.Group();
    const s = 0.85 + rand() * 0.45;
    const tronco = new THREE.Mesh(geoTronco, matTronco);
    tronco.position.y = 0.45 * s;
    tronco.scale.setScalar(s);
    tronco.castShadow = true;
    const copa = new THREE.Mesh(geoCopa, idx % 2 === 0 ? matCopa1 : matCopa2);
    copa.position.set(0, 1.28 * s, 0);
    copa.scale.set(s * 1.05, s * 0.92, s);
    copa.castShadow = true;
    arbol.add(tronco, copa);
    arbol.position.set(x, 0, z);
    grupo.add(arbol);
  });

  // Señal ferroviaria elegante junto a la vía recta (fondo +X, nunca en frente)
  const matPoste = crearMaterialToon(PALETA_V3.aceroOscuro);
  const matBlanco = crearMaterialToon(PALETA_V3.blanco);
  const matRojo = crearMaterialToon(PALETA_V3.alertaRojo);
  for (const zP of [-9.5, -4.8]) {
    const poste = new THREE.Group();
    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.2, 8), matPoste);
    barra.position.y = 1.1;
    const caja = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.16), matPoste);
    caja.position.set(0, 1.92, 0);
    const focoR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), matRojo);
    focoR.position.set(0, 2.04, 0.08);
    const focoB = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), matBlanco);
    focoB.position.set(0, 1.80, 0.08);
    poste.add(barra, caja, focoR, focoB);
    poste.position.set(3.45, 0, zP);
    grupo.add(poste);
  }

  // Nubes 3D suaves recorriendo todo el cielo del mundo continuo
  const grupoNubes = new THREE.Group();
  const matNube = crearMaterialToon(0xf4f7f5);
  const nubes = [];
  for (let i = 0; i < 12; i++) {
    const nube = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.75 + (k === 1 ? 0.3 : 0), 12, 10), matNube);
      b.position.set((k - 1) * 0.85, k === 1 ? 0.25 : 0, 0);
      b.scale.set(1.28, 0.72, 0.75);
      b.userData.sinContorno = true;
      nube.add(b);
    }
    const baseX = -42 + i * 8.2;
    nube.position.set(baseX, 9.2 + (i % 2) * 1.6, -21 - (i % 3) * 3);
    grupoNubes.add(nube);
    nubes.push({ nube, baseX, vel: 0.22 + (i % 3) * 0.07 });
  }
  grupo.add(grupoNubes);

  // Andén de estación ferroviaria permanente a un costado de la vía recta (-X en tramo norte, libre de la vía)
  const anden = new THREE.Group();
  anden.name = 'anden_estacion';
  const matAnden = crearMaterialToon(0xd7d2c6);
  const matLineaAm = crearMaterialToon(PALETA_V3.amarilloVivo);
  const bloqueAnden = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 11.0), matAnden);
  bloqueAnden.position.set(-3.45, 0.36, -6.5);
  bloqueAnden.receiveShadow = true;
  agregarAristasNegras(bloqueAnden, { anguloUmbral: 30, opacidad: 0.55 });
  const franjaSeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 11.0), matLineaAm);
  franjaSeg.position.set(-2.25, 0.735, -6.5);
  // Marquesina pequeña de estación al fondo
  const techoEst = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 6.0), crearMaterialToon(PALETA_V3.locoTecho));
  techoEst.position.set(-3.45, 2.45, -7.5);
  const pilar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.75, 8), matPoste);
  pilar1.position.set(-3.45, 1.58, -5.2);
  const pilar2 = pilar1.clone();
  pilar2.position.set(-3.45, 1.58, -9.8);
  anden.add(bloqueAnden, franjaSeg, techoEst, pilar1, pilar2);
  grupo.add(anden);

  function actualizar(tGlobal) {
    for (const item of nubes) {
      const x = ((item.baseX + tGlobal * item.vel + 50) % 104) - 50;
      item.nube.position.x = x;
    }
  }

  return { grupo, suelo, anden, grupoNubes, actualizar };
}

/**
 * Vía recta Vignoles (sin plano de suelo propio: se posa sobre la pradera continua).
 */
export function crearViaRecta({ longitud = 28, semilla = 401 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'via_recta_v3';

  const formaBalasto = new THREE.Shape();
  formaBalasto.moveTo(-2.1, 0);
  formaBalasto.lineTo(2.1, 0);
  formaBalasto.lineTo(1.72, 0.09);
  formaBalasto.lineTo(-1.72, 0.09);
  formaBalasto.closePath();
  const geoBalasto = new THREE.ExtrudeGeometry(formaBalasto, { depth: longitud, bevelEnabled: false });
  geoBalasto.translate(0, -0.01, -longitud * 0.5);
  const balasto = new THREE.Mesh(geoBalasto, crearMaterialToon(PALETA_V3.balasto));
  balasto.receiveShadow = true;
  balasto.userData.sinContorno = true;
  grupo.add(balasto);

  const rand = crearAleatorio(semilla);
  const geoPiedra = new THREE.DodecahedronGeometry(0.048, 0);
  const matPiedra = crearMaterialToon(PALETA_V3.balastoPiedra);
  const numPiedras = 120;
  const piedras = new THREE.InstancedMesh(geoPiedra, matPiedra, numPiedras);
  piedras.userData.sinContorno = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < numPiedras; i++) {
    dummy.position.set((rand() - 0.5) * 3.3, 0.08, (rand() - 0.5) * (longitud - 1));
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    const s = 0.55 + rand() * 0.65;
    dummy.scale.set(s, s * 0.52, s);
    dummy.updateMatrix();
    piedras.setMatrixAt(i, dummy.matrix);
  }
  piedras.instanceMatrix.needsUpdate = true;
  grupo.add(piedras);

  const texMadera = crearTexturaMadera({
    ancho: 512, alto: 128, semilla: semilla + 13,
    colorBase: '#825E3E', colorVeta: '#64442A', colorVetaSuave: '#9A724F',
  });
  const matDurmiente = crearMaterialToon(0xffffff, texMadera);
  const geoDurmiente = new THREE.BoxGeometry(2.96, ALTURA_DURMIENTE, 0.28);
  const paso = 0.76;
  const cantidad = Math.floor(longitud / paso);
  const grupoDurmientes = new THREE.Group();
  for (let i = 0; i < cantidad; i++) {
    const z = -longitud * 0.5 + 0.4 + i * paso;
    const d = new THREE.Mesh(geoDurmiente, matDurmiente);
    d.position.set(0, ALTURA_DURMIENTE * 0.5, z);
    d.castShadow = true;
    d.receiveShadow = true;
    agregarAristasNegras(d, { anguloUmbral: 30, opacidad: 0.65 });
    grupoDurmientes.add(d);
  }
  grupo.add(grupoDurmientes);

  const texAcero = crearTexturaAceroMate();
  const formaRiel = crearFormaRielVignoles();
  const geoRiel = new THREE.ExtrudeGeometry(formaRiel, { depth: longitud, bevelEnabled: false, steps: 1 });
  geoRiel.translate(0, 0, -longitud * 0.5);

  const matRielIzq = crearMaterialToon(0xffffff, texAcero);
  const matRielDer = crearMaterialToon(0xffffff, texAcero);

  const rielIzq = new THREE.Mesh(geoRiel, matRielIzq);
  rielIzq.position.set(-TROCHA * 0.5, ALTURA_DURMIENTE, 0);
  rielIzq.castShadow = true;
  rielIzq.receiveShadow = true;
  agregarAristasNegras(rielIzq, { anguloUmbral: 28 });

  const rielDer = new THREE.Mesh(geoRiel, matRielDer);
  rielDer.position.set(TROCHA * 0.5, ALTURA_DURMIENTE, 0);
  rielDer.castShadow = true;
  rielDer.receiveShadow = true;
  agregarAristasNegras(rielDer, { anguloUmbral: 28 });
  grupo.add(rielIzq, rielDer);

  // Tapas sólidas CAD para cortes transversales de riel
  const texCAD = crearTexturaCorteCAD('#D5DCE4', '#4B5768');
  const matTapaRiel = crearMaterialToon(0xffffff, texCAD);
  matTapaRiel.side = THREE.DoubleSide;
  const geoTapaRiel = new THREE.ShapeGeometry(formaRiel);
  const tapaRielIzq = new THREE.Mesh(geoTapaRiel, matTapaRiel);
  tapaRielIzq.position.set(-TROCHA * 0.5, ALTURA_DURMIENTE, 0.002);
  tapaRielIzq.visible = false;
  tapaRielIzq.userData.sinContorno = true;
  const tapaRielDer = new THREE.Mesh(geoTapaRiel, matTapaRiel);
  tapaRielDer.position.set(TROCHA * 0.5, ALTURA_DURMIENTE, 0.002);
  tapaRielDer.visible = false;
  tapaRielDer.userData.sinContorno = true;
  grupo.add(tapaRielIzq, tapaRielDer);

  function aplicarPlanoCorteRieles(plano, zPlano = 0) {
    const planes = plano ? [plano] : [];
    for (const riel of [rielIzq, rielDer]) {
      riel.material.clippingPlanes = planes;
      riel.material.side = plano ? THREE.DoubleSide : THREE.FrontSide;
      riel.material.needsUpdate = true;
      riel.userData.sinContorno = Boolean(plano);
      riel.traverse((h) => {
        if (h.isLineSegments && h.material) {
          h.material.clippingPlanes = planes;
          h.material.needsUpdate = true;
        }
      });
    }
    balasto.material.clippingPlanes = planes;
    balasto.material.needsUpdate = true;
    piedras.visible = !plano;
    tapaRielIzq.visible = Boolean(plano);
    tapaRielDer.visible = Boolean(plano);
    if (plano) {
      tapaRielIzq.position.z = zPlano + 0.003;
      tapaRielDer.position.z = zPlano + 0.003;
    }
    for (const d of grupoDurmientes.children) {
      d.visible = !plano || (d.position.z <= zPlano - 0.16 && d.position.z >= zPlano - 1.1);
    }
  }

  return { grupo, balasto, rielIzq, rielDer, aplicarPlanoCorteRieles };
}

/**
 * Vía curva Vignoles (sin suelo propio) situada en `offsetX` dentro del mundo continuo.
 */
export function crearViaCurva({ radioCurva = 8.5, anguloTotal = 1.45, semilla = 505, offsetX = 0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'via_curva_v3';
  grupo.position.x = offsetX;

  const centroX = -radioCurva;
  const angInicio = -anguloTotal * 0.5;
  const angFin = anguloTotal * 0.5;

  const pasosB = 44;
  const formaB = new THREE.Shape();
  const rExtB = radioCurva + 1.85;
  const rIntB = radioCurva - 1.85;
  for (let i = 0; i <= pasosB; i++) {
    const a = angInicio + (angFin - angInicio) * (i / pasosB);
    const x = centroX + Math.cos(a) * rExtB;
    const z = Math.sin(a) * rExtB;
    if (i === 0) formaB.moveTo(x, z);
    else formaB.lineTo(x, z);
  }
  for (let i = pasosB; i >= 0; i--) {
    const a = angInicio + (angFin - angInicio) * (i / pasosB);
    formaB.lineTo(centroX + Math.cos(a) * rIntB, Math.sin(a) * rIntB);
  }
  formaB.closePath();
  const geoBalasto = new THREE.ExtrudeGeometry(formaB, { depth: 0.08, bevelEnabled: false });
  geoBalasto.rotateX(Math.PI / 2);
  const balasto = new THREE.Mesh(geoBalasto, crearMaterialToon(PALETA_V3.balasto));
  balasto.position.y = 0.07;
  balasto.receiveShadow = true;
  balasto.userData.sinContorno = true;
  grupo.add(balasto);

  const texMadera = crearTexturaMadera({
    ancho: 512, alto: 128, semilla: semilla + 17,
    colorBase: '#825E3E', colorVeta: '#64442A', colorVetaSuave: '#9A724F',
  });
  const matDurmiente = crearMaterialToon(0xffffff, texMadera);
  const geoDurmiente = new THREE.BoxGeometry(2.96, ALTURA_DURMIENTE, 0.28);
  const numD = 22;
  for (let i = 0; i < numD; i++) {
    const u = i / (numD - 1);
    const a = angInicio + (angFin - angInicio) * u;
    const d = new THREE.Mesh(geoDurmiente, matDurmiente);
    d.position.set(centroX + Math.cos(a) * radioCurva, ALTURA_DURMIENTE * 0.5, Math.sin(a) * radioCurva);
    d.rotation.y = -a;
    d.castShadow = true;
    d.receiveShadow = true;
    agregarAristasNegras(d, { anguloUmbral: 30, opacidad: 0.65 });
    grupo.add(d);
  }

  const texAcero = crearTexturaAceroMate();
  const matRiel = crearMaterialToon(0xffffff, texAcero);

  function construirRielCurvo(radio, nombre) {
    const geo = crearGeometriaRielCurvoVignoles(centroX, radio, angInicio, angFin, 56);
    const malla = new THREE.Mesh(geo, matRiel);
    malla.name = nombre;
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 34, opacidad: 0.72 });

    // Puntos en coordenadas MUNDIALES (sumando offsetX) para flujos sobre la curva!
    const puntos = [];
    for (let i = 0; i <= 40; i++) {
      const a = angInicio + (angFin - angInicio) * (i / 40);
      puntos.push(new THREE.Vector3(offsetX + centroX + Math.cos(a) * radio, ALTURA_TOPE_RIEL, Math.sin(a) * radio));
    }
    return { malla, puntos };
  }

  const rielExterior = construirRielCurvo(radioCurva + TROCHA * 0.5, 'riel_curvo_exterior');
  const rielInterior = construirRielCurvo(radioCurva - TROCHA * 0.5, 'riel_curvo_interior');
  grupo.add(rielExterior.malla, rielInterior.malla);

  /**
   * Devuelve posición MUNDIAL (incluyendo offsetX) sobre la curva para u en [0..1].
   */
  function puntoEnCurva(u, desfaseRadial = 0) {
    const a = angInicio + (angFin - angInicio) * u;
    const r = radioCurva + desfaseRadial;
    return {
      x: offsetX + centroX + Math.cos(a) * r,
      z: Math.sin(a) * r,
      anguloY: -a,
      normalX: Math.cos(a),
      normalZ: Math.sin(a),
      tangenteX: -Math.sin(a),
      tangenteZ: Math.cos(a),
      arcoRecorrido: (a - angInicio) * radioCurva,
    };
  }

  return { grupo, rielExterior, rielInterior, radioCurva, anguloTotal, offsetX, puntoEnCurva };
}

/**
 * Carretera asfaltada situada en EST.AUTO_X (sin suelo propio: se posa directo sobre la pradera continua).
 */
export function crearCarreteraAuto({ offsetX = 0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'carretera_auto';
  grupo.position.x = offsetX;

  const texAsf = crearTexturaAsfalto();
  const pista = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.08, 22), crearMaterialToon(0xffffff, texAsf));
  pista.position.set(0, 0.03, 0);
  pista.receiveShadow = true;
  pista.userData.sinContorno = true;
  grupo.add(pista);

  // Bordillos claros a ambos lados de la carretera
  const matBordillo = crearMaterialToon(0xd9d4c7);
  for (const sx of [-2.6, 2.6]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 22), matBordillo);
    b.position.set(sx, 0.06, 0);
    grupo.add(b);
  }

  return { grupo, pista };
}

/**
 * Viaducto moderno elevado situado en EST.BALA_X con rieles propios y postes móviles.
 */
export function crearViaductoBala({ offsetX = 0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'viaducto_bala';
  grupo.position.x = offsetX;

  const matHormigon = crearMaterialToon(0xd7dce0);
  const matBorde = crearMaterialToon(0xb8c0c8);
  const tablero = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.42, 34), matHormigon);
  tablero.position.set(0, 0.18, 0);
  tablero.receiveShadow = true;
  agregarAristasNegras(tablero, { anguloUmbral: 30, opacidad: 0.65 });
  grupo.add(tablero);

  for (const signo of [-1, 1]) {
    // Frente (-1 cámara) rebajado a bordillo bajo para dejar las ruedas bala 100% visibles sin taparlas
    const altoP = signo < 0 ? 0.20 : 0.54;
    const yP = signo < 0 ? 0.38 + altoP * 0.5 : 0.38 + altoP * 0.5;
    const parapeto = new THREE.Mesh(new THREE.BoxGeometry(0.24, altoP, 34), matBorde);
    parapeto.position.set(signo * 2.28, yP, 0);
    agregarAristasNegras(parapeto, { anguloUmbral: 30, opacidad: 0.6 });
    grupo.add(parapeto);
  }

  // Rieles de alta velocidad sobre el tablero (tope exacto en y = ALTURA_TOPE_RIEL + 0.38 -> elevamos trenBala +0.38!)
  const texAcero = crearTexturaAceroMate();
  const formaRiel = crearFormaRielVignoles();
  const geoRiel = new THREE.ExtrudeGeometry(formaRiel, { depth: 34, bevelEnabled: false });
  geoRiel.translate(0, 0, -17);
  const matR = crearMaterialToon(0xffffff, texAcero);
  for (const sx of [-TROCHA * 0.5, TROCHA * 0.5]) {
    const r = new THREE.Mesh(geoRiel, matR);
    r.position.set(sx, 0.39, 0);
    grupo.add(r);
  }

  // Postes de catenaria espaciados
  const matPoste = crearMaterialToon(PALETA_V3.aceroOscuro);
  const postes = [];
  for (let i = 0; i < 7; i++) {
    const z = -15 + i * 5.0;
    const p = new THREE.Group();
    const mastil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 0.12), matPoste);
    mastil.position.set(2.3, 2.2, 0);
    const brazo = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.09, 0.09), matPoste);
    brazo.position.set(1.1, 3.85, 0);
    p.add(mastil, brazo);
    p.position.z = z;
    grupo.add(p);
    postes.push(p);
  }

  function desplazarPostes(despZ) {
    for (let i = 0; i < postes.length; i++) {
      const zBase = -15 + i * 5.0;
      postes[i].position.z = ((zBase - despZ + 17.5) % 35.0) - 17.5;
    }
  }

  return { grupo, tablero, yBaseRiel: 0.25, desplazarPostes };
}

/**
 * Mesa de laboratorio permanente en EST.MESA_X con las DOS pistas lado a lado siempre presentes
 * (izquierda -1.65 = Opción A boca con boca, derecha +1.65 = Opción B fondo con fondo).
 */
export function crearMesaLaboratorio({ offsetX = 0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'mesa_laboratorio';
  grupo.position.x = offsetX;

  const tex = crearTexturaMadera({
    ancho: 1024, alto: 256, semilla: 777,
    colorBase: '#C89E6F', colorVeta: '#A4784B', colorVetaSuave: '#D9B68B',
  });
  const matTablero = crearMaterialToon(0xffffff, tex);
  const tablero = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.34, 6.2), matTablero);
  tablero.position.set(0, 0.17, 0);
  tablero.receiveShadow = true;
  agregarAristasNegras(tablero, { anguloUmbral: 28 });
  grupo.add(tablero);

  // Dos pistas permanentes lado a lado sobre el tablero (y tope tablero = 0.34, rieles altura 0.22 -> tope 0.56)
  // Suficiente altura para que el labio externo del par B nunca choque con la madera al bambolear!
  const matVarilla = crearMaterialToon(PALETA_V3.aceroClaro);
  for (const centroX of [-1.25, 1.25]) {
    for (const sx of [-0.56, 0.56]) {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 5.2), matVarilla);
      v.position.set(centroX + sx, 0.34 + 0.11, 0);
      v.castShadow = true;
      v.receiveShadow = true;
      agregarAristasNegras(v, { anguloUmbral: 28 });
      grupo.add(v);
    }
  }

  return { grupo, tablero, alturaTopeRielMesa: 0.56, xPistaA: -1.25, xPistaB: 1.25 };
}
