import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras, crearAleatorio } from '@motor/materiales.js';
import { crearTexturaMadera } from '@libreria/madera.js';

/**
 * Paleta técnica desaturada de FORMULA_STUPY_DOO.md (contraste bajo 0.16–0.24).
 */
export const PALETA_TREN = {
  fondoVerdeMate: 0xc9deb5,
  fondoCremaMate: 0xefe9d8,
  fondoArenaMate: 0xc0b99e,
  cieloMate: 0x91aac0,
  cespedMate: 0x97bc67,
  balasto: 0xc0b99e,
  balastoBorde: 0xb0a88d,
  maderaDurmiente: 0x845f3d,
  maderaClara: 0xc99d6b,
  acero: 0x888485,
  aceroClaro: 0xb2b0b3,
  aceroOscuro: 0x5b595e,
  acentoAzul: 0x1e73be,
  acentoAzulClaro: 0x4a90e2,
  alertaRojo: 0xe5392e,
  blanco: 0xf7f7f4,
  tinta: 0x141414,
  cartonVaso: 0xd8c3a5,
  cartonFranja: 0x1e73be,
};

/**
 * Separación estándar entre centros de rieles (trocha en unidades de escena).
 */
export const TROCHA = 2.0;
const ALTURA_RIEL = 0.28;
const ALTURA_DURMIENTE = 0.14;
export const ALTURA_TOPE_RIEL = ALTURA_DURMIENTE + ALTURA_RIEL; // 0.42

/**
 * Construye el perfil transversal realista de un riel Vignoles simplificado.
 */
function crearFormaRiel() {
  const f = new THREE.Shape();
  // Base (patín)
  f.moveTo(-0.11, 0);
  f.lineTo(0.11, 0);
  f.lineTo(0.11, 0.04);
  // Alma
  f.lineTo(0.04, 0.07);
  f.lineTo(0.04, 0.20);
  // Cabeza del riel (hongo)
  f.lineTo(0.075, 0.22);
  f.lineTo(0.075, 0.27);
  f.lineTo(0.055, ALTURA_RIEL);
  f.lineTo(-0.055, ALTURA_RIEL);
  f.lineTo(-0.075, 0.27);
  f.lineTo(-0.075, 0.22);
  f.lineTo(-0.04, 0.20);
  f.lineTo(-0.04, 0.07);
  f.lineTo(-0.11, 0.04);
  f.closePath();
  return f;
}

/**
 * Crea la vía recta (balasto + durmientes de madera + dos rieles de acero)
 * orientada a lo largo del eje Z (avance en +Z, ancho en X = ±TROCHA/2).
 */
export function crearViaRecta({ longitud = 26, semilla = 401 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'via_recta';

  // Suelo plano amplio mate (sin contornos ruidosos)
  const geoSuelo = new THREE.PlaneGeometry(46, 46);
  geoSuelo.rotateX(-Math.PI / 2);
  const matSuelo = crearMaterialToon(PALETA_TREN.fondoVerdeMate);
  const suelo = new THREE.Mesh(geoSuelo, matSuelo);
  suelo.position.y = -0.02;
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  // Lecho de balasto trapezoidal claro mate (#C0B99E)
  const geoBalasto = new THREE.BoxGeometry(3.5, 0.08, longitud);
  const matBalasto = crearMaterialToon(PALETA_TREN.balasto);
  const balasto = new THREE.Mesh(geoBalasto, matBalasto);
  balasto.position.set(0, 0.02, 0);
  balasto.receiveShadow = true;
  balasto.userData.sinContorno = true;
  grupo.add(balasto);

  // Piedritas decorativas sutiles sobre el balasto (instanciadas deterministas)
  const rand = crearAleatorio(semilla);
  const geoPiedra = new THREE.DodecahedronGeometry(0.045, 0);
  const matPiedra = crearMaterialToon(PALETA_TREN.balastoBorde);
  const numPiedras = 110;
  const piedras = new THREE.InstancedMesh(geoPiedra, matPiedra, numPiedras);
  piedras.userData.sinContorno = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < numPiedras; i++) {
    dummy.position.set(
      (rand() - 0.5) * 3.2,
      0.06,
      (rand() - 0.5) * (longitud - 1)
    );
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    const s = 0.6 + rand() * 0.7;
    dummy.scale.set(s, s * 0.55, s);
    dummy.updateMatrix();
    piedras.setMatrixAt(i, dummy.matrix);
  }
  piedras.instanceMatrix.needsUpdate = true;
  grupo.add(piedras);

  // Durmientes de madera con textura procedural (#845F3D)
  const texMadera = crearTexturaMadera({
    ancho: 512,
    alto: 128,
    semilla: semilla + 7,
    colorBase: '#845F3D',
    colorVeta: '#68482B',
    colorVetaSuave: '#9A724D',
  });
  const matDurmiente = crearMaterialToon(0xffffff, texMadera);
  const geoDurmiente = new THREE.BoxGeometry(2.95, ALTURA_DURMIENTE, 0.28);

  const pasoDurmiente = 0.78;
  const cantidadDurmientes = Math.floor(longitud / pasoDurmiente);
  const grupoDurmientes = new THREE.Group();
  grupoDurmientes.name = 'durmientes_rectos';
  for (let i = 0; i < cantidadDurmientes; i++) {
    const z = -longitud * 0.5 + 0.4 + i * pasoDurmiente;
    const durmiente = new THREE.Mesh(geoDurmiente, matDurmiente);
    durmiente.position.set(0, ALTURA_DURMIENTE * 0.5, z);
    durmiente.castShadow = true;
    durmiente.receiveShadow = true;
    agregarAristasNegras(durmiente, { anguloUmbral: 30, opacidad: 0.75 });
    grupoDurmientes.add(durmiente);
  }
  grupo.add(grupoDurmientes);

  // Dos rieles metálicos extruidos
  const formaRiel = crearFormaRiel();
  const geoRiel = new THREE.ExtrudeGeometry(formaRiel, {
    depth: longitud,
    bevelEnabled: false,
    steps: 1,
  });
  geoRiel.translate(0, 0, -longitud * 0.5);

  const matRielIzq = crearMaterialToon(PALETA_TREN.acero);
  const matRielDer = crearMaterialToon(PALETA_TREN.acero);

  const rielIzq = new THREE.Mesh(geoRiel, matRielIzq);
  rielIzq.name = 'riel_izquierdo';
  rielIzq.position.set(-TROCHA * 0.5, ALTURA_DURMIENTE, 0);
  rielIzq.castShadow = true;
  rielIzq.receiveShadow = true;
  agregarAristasNegras(rielIzq, { anguloUmbral: 28 });

  const rielDer = new THREE.Mesh(geoRiel, matRielDer);
  rielDer.name = 'riel_derecho';
  rielDer.position.set(TROCHA * 0.5, ALTURA_DURMIENTE, 0);
  rielDer.castShadow = true;
  rielDer.receiveShadow = true;
  agregarAristasNegras(rielDer, { anguloUmbral: 28 });

  grupo.add(rielIzq, rielDer);

  /**
   * Aplica o limpia un plano de corte sobre los rieles rectos, ocultando los
   * durmientes y el balasto delanteros (z > 0.05) para no tapar la sección transversal.
   */
  function aplicarPlanoCorteRieles(plano) {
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
    for (const durmiente of grupoDurmientes.children) {
      if (!plano) {
        durmiente.visible = true;
      } else {
        // Dejar solo un único durmiente limpio debajo de la sección transversal (evita rayado de fondo)
        durmiente.visible = durmiente.position.z <= -0.18 && durmiente.position.z >= -0.98;
      }
    }
  }

  return {
    grupo,
    suelo,
    balasto,
    rielIzq,
    rielDer,
    aplicarPlanoCorteRieles,
  };
}

/**
 * Crea una vía curva de radio `radioCurva` centrada en `(-radioCurva, 0, 0)`
 * que gira hacia la izquierda (-X) cuando se avanza en +Z.
 * Riel exterior: radio = radioCurva + TROCHA/2.
 * Riel interior: radio = radioCurva - TROCHA/2.
 */
export function crearViaCurva({ radioCurva = 7.5, anguloTotal = 1.25, semilla = 505 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'via_curva';

  // Suelo plano mate
  const geoSuelo = new THREE.PlaneGeometry(50, 50);
  geoSuelo.rotateX(-Math.PI / 2);
  const matSuelo = crearMaterialToon(PALETA_TREN.fondoVerdeMate);
  const suelo = new THREE.Mesh(geoSuelo, matSuelo);
  suelo.position.y = -0.02;
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  const centroX = -radioCurva;
  const angInicio = -anguloTotal * 0.5;
  const angFin = anguloTotal * 0.5;

  // Balasto curvo
  const pasosBalasto = 36;
  const formaBalasto = new THREE.Shape();
  const rExtB = radioCurva + 1.75;
  const rIntB = radioCurva - 1.75;
  for (let i = 0; i <= pasosBalasto; i++) {
    const a = angInicio + (angFin - angInicio) * (i / pasosBalasto);
    const x = centroX + Math.cos(a) * rExtB;
    const z = Math.sin(a) * rExtB;
    if (i === 0) formaBalasto.moveTo(x, z);
    else formaBalasto.lineTo(x, z);
  }
  for (let i = pasosBalasto; i >= 0; i--) {
    const a = angInicio + (angFin - angInicio) * (i / pasosBalasto);
    const x = centroX + Math.cos(a) * rIntB;
    const z = Math.sin(a) * rIntB;
    formaBalasto.lineTo(x, z);
  }
  formaBalasto.closePath();

  const geoBalasto = new THREE.ExtrudeGeometry(formaBalasto, {
    depth: 0.08,
    bevelEnabled: false,
  });
  geoBalasto.rotateX(Math.PI / 2);
  const matBalasto = crearMaterialToon(PALETA_TREN.balasto);
  const balasto = new THREE.Mesh(geoBalasto, matBalasto);
  balasto.position.y = 0.06;
  balasto.receiveShadow = true;
  balasto.userData.sinContorno = true;
  grupo.add(balasto);

  // Durmientes radiales a lo largo del arco
  const texMadera = crearTexturaMadera({
    ancho: 512,
    alto: 128,
    semilla: semilla + 11,
    colorBase: '#845F3D',
    colorVeta: '#68482B',
    colorVetaSuave: '#9A724D',
  });
  const matDurmiente = crearMaterialToon(0xffffff, texMadera);
  const geoDurmiente = new THREE.BoxGeometry(2.95, ALTURA_DURMIENTE, 0.28);
  const numDurmientes = 18;
  for (let i = 0; i < numDurmientes; i++) {
    const u = i / (numDurmientes - 1);
    const a = angInicio + (angFin - angInicio) * u;
    const durmiente = new THREE.Mesh(geoDurmiente, matDurmiente);
    durmiente.position.set(
      centroX + Math.cos(a) * radioCurva,
      ALTURA_DURMIENTE * 0.5,
      Math.sin(a) * radioCurva
    );
    durmiente.rotation.y = -a;
    durmiente.castShadow = true;
    durmiente.receiveShadow = true;
    agregarAristasNegras(durmiente, { anguloUmbral: 30, opacidad: 0.7 });
    grupo.add(durmiente);
  }

  // Función auxiliar para construir un riel curvo como tubo cuadrado/perfilado
  function crearRielCurvo(radio, colorHex, nombre) {
    const puntos = [];
    const segs = 40;
    for (let i = 0; i <= segs; i++) {
      const a = angInicio + (angFin - angInicio) * (i / segs);
      puntos.push(
        new THREE.Vector3(
          centroX + Math.cos(a) * radio,
          ALTURA_DURMIENTE + ALTURA_RIEL * 0.5,
          Math.sin(a) * radio
        )
      );
    }
    const curva = new THREE.CatmullRomCurve3(puntos);
    const geo = new THREE.TubeGeometry(curva, 48, 0.09, 8, false);
    const mat = crearMaterialToon(colorHex);
    const malla = new THREE.Mesh(geo, mat);
    malla.name = nombre;
    malla.castShadow = true;
    malla.receiveShadow = true;
    return { malla, puntos, curva };
  }

  const rielExterior = crearRielCurvo(radioCurva + TROCHA * 0.5, PALETA_TREN.acero, 'riel_curvo_exterior');
  const rielInterior = crearRielCurvo(radioCurva - TROCHA * 0.5, PALETA_TREN.acero, 'riel_curvo_interior');
  grupo.add(rielExterior.malla, rielInterior.malla);

  /**
   * Calcula posición (x, z) y ángulo de dirección Y sobre el centro de la curva para u en [0..1].
   */
  function puntoEnCurva(u, desfaseRadial = 0) {
    const a = angInicio + (angFin - angInicio) * u;
    const r = radioCurva + desfaseRadial;
    return {
      x: centroX + Math.cos(a) * r,
      z: Math.sin(a) * r,
      anguloY: -a,
    };
  }

  return {
    grupo,
    suelo,
    rielExterior,
    rielInterior,
    radioCurva,
    puntoEnCurva,
  };
}

/**
 * Crea una mesa de madera limpia para la analogía de los dos vasos de cartón (beat 07).
 */
export function crearMesaAnalogia() {
  const grupo = new THREE.Group();
  grupo.name = 'mesa_analogia';

  const tex = crearTexturaMadera({
    ancho: 1024,
    alto: 256,
    semilla: 777,
    colorBase: '#C99D6B',
    colorVeta: '#A6784B',
    colorVetaSuave: '#D8B488',
  });
  const matTablero = crearMaterialToon(0xffffff, tex);
  const geoTablero = new THREE.BoxGeometry(6.8, 0.24, 4.4);
  const tablero = new THREE.Mesh(geoTablero, matTablero);
  tablero.position.set(0, -0.12, 0);
  tablero.receiveShadow = true;
  agregarAristasNegras(tablero, { anguloUmbral: 28 });
  grupo.add(tablero);

  return { grupo, tablero };
}
