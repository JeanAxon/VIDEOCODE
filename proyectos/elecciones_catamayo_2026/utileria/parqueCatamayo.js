import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { crearCesped } from '@libreria/cesped.js';
import { crearLetrasCatamayo3D } from './urnaYBarras.js';

/**
 * Mantiene compatibilidad con la precarga en proyecto.js (ya no requiere telón plano 2D).
 */
export async function precargarFondoParque() {
  return null;
}

/**
 * Crea una banca clásica cel-shaded del Parque Central de Catamayo (apoyada en y = 0).
 */
function crearBancaParque() {
  const banca = new THREE.Group();
  const matMadera = crearMaterialToon(0xb67b46);
  const matHierro = crearMaterialToon(0x242830);

  const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.36), matMadera);
  asiento.position.set(0, 0.34, 0);
  asiento.castShadow = true;
  asiento.receiveShadow = true;
  agregarAristasNegras(asiento, { anguloUmbral: 26 });
  banca.add(asiento);

  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.06), matMadera);
  respaldo.position.set(0, 0.56, -0.15);
  respaldo.rotation.x = -0.15;
  respaldo.castShadow = true;
  agregarAristasNegras(respaldo, { anguloUmbral: 26 });
  banca.add(respaldo);

  for (const sx of [-0.46, 0.46]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.34), matHierro);
    pata.position.set(sx, 0.17, 0);
    pata.castShadow = true;
    agregarAristasNegras(pata, { anguloUmbral: 26 });
    banca.add(pata);
  }

  return banca;
}

/**
 * Crea una palmera tropical cel-shaded del Parque Central de Catamayo.
 */
function crearPalmera3D(altura = 2.6) {
  const palma = new THREE.Group();
  const matTronco = crearMaterialToon(0x8c6239);
  const matHoja = crearMaterialToon(0x4f9a4b);

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, altura, 8), matTronco);
  tronco.position.y = altura / 2;
  tronco.castShadow = true;
  agregarAristasNegras(tronco, { anguloUmbral: 32, opacidad: 0.65 });
  palma.add(tronco);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const piv = new THREE.Group();
    piv.position.y = altura;
    piv.rotation.y = ang;
    piv.rotation.z = 0.68;

    const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.22), matHoja);
    hoja.position.x = 0.42;
    hoja.castShadow = true;
    agregarAristasNegras(hoja, { anguloUmbral: 28, opacidad: 0.6 });
    piv.add(hoja);
    palma.add(piv);
  }

  return palma;
}

/**
 * Crea la Iglesia Matriz María Auxiliadora de Catamayo en 3D real cel-shaded
 * (torre central alta azul/dorada con reloj y cruz, frontón triangular, dos torres laterales).
 */
function crearIglesiaMariaAuxiliadora3D() {
  const iglesia = new THREE.Group();
  iglesia.name = 'iglesia_maria_auxiliadora_3d';

  const matMuro = crearMaterialToon(0xd7c8b0);
  const matMuroOsc = crearMaterialToon(0xc2b299);
  const matTecho = crearMaterialToon(0xf4f2eb);
  const matAzulTorre = crearMaterialToon(0x287c96);
  const matDorado = crearMaterialToon(0xd4a63a);
  const matVentana = crearMaterialToon(0x3b6c94);

  // Nave central base
  const nave = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.3, 1.8), matMuro);
  nave.position.set(0, 1.15, 0);
  nave.castShadow = true;
  nave.receiveShadow = true;
  agregarAristasNegras(nave, { anguloUmbral: 26 });
  iglesia.add(nave);

  // Dos torres laterales grises/beige con ventanas verticales azules
  for (const sx of [-2.15, 2.15]) {
    const torreLat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.1, 1.65), matMuroOsc);
    torreLat.position.set(sx, 1.55, 0.12);
    torreLat.castShadow = true;
    torreLat.receiveShadow = true;
    agregarAristasNegras(torreLat, { anguloUmbral: 26 });
    iglesia.add(torreLat);

    for (const wx of [-0.20, 0.20]) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.06), matVentana);
      vent.position.set(sx + wx, 2.45, 0.96);
      agregarAristasNegras(vent, { anguloUmbral: 28, opacidad: 0.7 });
      iglesia.add(vent);
    }
  }

  // Frontón triangular clásico de entrada
  const techoTri = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.15, 3), matTecho);
  techoTri.rotation.y = Math.PI / 6;
  techoTri.scale.set(1.25, 1.0, 0.45);
  techoTri.position.set(0, 1.82, 0.95);
  techoTri.castShadow = true;
  agregarAristasNegras(techoTri, { anguloUmbral: 26 });
  iglesia.add(techoTri);

  // Puerta principal
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.08), crearMaterialToon(0x7a5638));
  puerta.position.set(0, 0.525, 0.92);
  agregarAristasNegras(puerta, { anguloUmbral: 26 });
  iglesia.add(puerta);

  // Torre central icónica alta (con panel azul/dorado, reloj y cruz)
  const torreCentral = new THREE.Mesh(new THREE.BoxGeometry(1.08, 4.9, 1.15), matMuro);
  torreCentral.position.set(0, 2.45, 0.15);
  torreCentral.castShadow = true;
  agregarAristasNegras(torreCentral, { anguloUmbral: 26 });
  iglesia.add(torreCentral);

  const panelAzul = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.85, 0.08), matAzulTorre);
  panelAzul.position.set(0, 3.18, 0.74);
  agregarAristasNegras(panelAzul, { anguloUmbral: 28 });
  iglesia.add(panelAzul);

  // Rayos dorados verticales sobre el panel azul
  for (const rx of [-0.18, 0, 0.18]) {
    const rayo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.0, 0.04), matDorado);
    rayo.position.set(rx, 2.95, 0.79);
    iglesia.add(rayo);
  }

  // Reloj circular superior
  const reloj = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 18), matTecho);
  reloj.rotation.x = Math.PI / 2;
  reloj.position.set(0, 4.35, 0.79);
  agregarAristasNegras(reloj, { anguloUmbral: 26 });
  iglesia.add(reloj);

  // Cruz dorada en la cima
  const cruzV = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.56, 0.10), matDorado);
  cruzV.position.set(0, 5.18, 0.15);
  agregarAristasNegras(cruzV, { anguloUmbral: 26 });
  iglesia.add(cruzV);

  const cruzH = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.10, 0.10), matDorado);
  cruzH.position.set(0, 5.28, 0.15);
  agregarAristasNegras(cruzH, { anguloUmbral: 26 });
  iglesia.add(cruzH);

  return iglesia;
}

/**
 * Crea el Parque Central de Catamayo como un DIORAMA 100% 3D CEL-SHADED
 * (sin telón 2D desfasado): toda la iglesia, el obelisco, las letras "CATAMAYO",
 * la glorieta, palmeras, bancas y plazoleta comparten exactamente el mismo suelo y=0
 * y la misma cámara ortográfica que la urna y los candidatos.
 */
export function crearParqueCatamayo({ semilla = 2026 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'parque_central_catamayo';

  // 1. Suelo 3D real: césped base con briznas instanciadas (nombre propio para que configurarEntorno no lo oculte)
  const cesped = crearCesped({
    tamano: 48,
    cantidadBriznas: 280,
    radioDispersion: 13,
    semilla,
  });
  cesped.name = 'cesped_parque_catamayo';
  cesped.position.set(0, -0.015, 2.0);
  grupo.add(cesped);

  // 2. Plazoleta central adoquinada 3D (tope exacto en y = 0 para sombras reales)
  const matAdoquin = crearMaterialToon(0xdcc7a1);
  const matAdoquinBorde = crearMaterialToon(0xc7b089);
  const matBordillo = crearMaterialToon(0xe8e0d2);

  const plazaCentral = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.75, 0.08, 36),
    matAdoquin
  );
  plazaCentral.position.set(0, -0.04, 0.0);
  plazaCentral.receiveShadow = true;
  agregarAristasNegras(plazaCentral, { anguloUmbral: 32, opacidad: 0.7 });
  grupo.add(plazaCentral);

  const anilloPiedra = new THREE.Mesh(
    new THREE.RingGeometry(2.85, 3.15, 36),
    matAdoquinBorde
  );
  anilloPiedra.rotation.x = -Math.PI / 2;
  anilloPiedra.position.set(0, 0.004, 0.0);
  anilloPiedra.receiveShadow = true;
  grupo.add(anilloPiedra);

  const caminera = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.07, 6.2), matAdoquin);
  caminera.position.set(0, -0.036, 3.6);
  caminera.receiveShadow = true;
  grupo.add(caminera);

  for (const sx of [-1.88, 1.88]) {
    const bordillo = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 5.4), matBordillo);
    bordillo.position.set(sx, 0.05, 3.4);
    bordillo.castShadow = true;
    bordillo.receiveShadow = true;
    agregarAristasNegras(bordillo, { anguloUmbral: 28, opacidad: 0.7 });
    grupo.add(bordillo);
  }

  // 3. Bancas del parque en los extremos laterales
  const bancaIzq = crearBancaParque();
  bancaIzq.position.set(-3.15, 0, 0.15);
  bancaIzq.rotation.y = 0.55;
  grupo.add(bancaIzq);

  const bancaDer = crearBancaParque();
  bancaDer.position.set(3.15, 0, 0.15);
  bancaDer.rotation.y = -0.55;
  grupo.add(bancaDer);

  // 4. Iglesia Matriz María Auxiliadora 3D real al fondo de la plazoleta
  const iglesia = crearIglesiaMariaAuxiliadora3D();
  iglesia.position.set(0, 0, -5.1);
  iglesia.scale.setScalar(0.92);
  grupo.add(iglesia);

  // 5. Obelisco / Monumento central 3D a la izquierda
  const obelisco = new THREE.Group();
  obelisco.position.set(-2.95, 0, -2.55);
  const matPiedra = crearMaterialToon(0xcfb58c);
  for (let i = 0; i < 3; i++) {
    const grada = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75 - i * 0.14, 0.82 - i * 0.14, 0.12, 18),
      matPiedra
    );
    grada.position.y = 0.06 + i * 0.12;
    grada.receiveShadow = true;
    agregarAristasNegras(grada, { anguloUmbral: 28 });
    obelisco.add(grada);
  }
  const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.05, 8), matPiedra);
  fuste.position.y = 1.38;
  fuste.castShadow = true;
  agregarAristasNegras(fuste, { anguloUmbral: 26 });
  obelisco.add(fuste);
  const estatua = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.42, 8), crearMaterialToon(0x8c7350));
  estatua.position.y = 2.62;
  obelisco.add(estatua);
  grupo.add(obelisco);

  // 6. Letras emblemáticas 3D "CATAMAYO" (bandera real verde/amarillo/azul+estrellas) a la derecha
  const letrasParque = crearLetrasCatamayo3D();
  letrasParque.position.set(2.35, 0, -2.25);
  letrasParque.rotation.y = -0.24;
  letrasParque.scale.setScalar(0.46);
  grupo.add(letrasParque);

  // 7. Glorieta circular 3D detrás de las letras
  const glorieta = new THREE.Group();
  glorieta.position.set(2.85, 0, -3.45);
  const techoGlorieta = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.12, 0.24, 16),
    crearMaterialToon(0xd96b38)
  );
  techoGlorieta.position.y = 1.35;
  techoGlorieta.castShadow = true;
  agregarAristasNegras(techoGlorieta, { anguloUmbral: 26 });
  glorieta.add(techoGlorieta);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.32, 8), matPiedra);
    col.position.set(Math.cos(a) * 0.82, 0.66, Math.sin(a) * 0.82);
    col.castShadow = true;
    glorieta.add(col);
  }
  grupo.add(glorieta);

  // 8. Palmeras 3D reales enmarcando el parque
  const p1 = crearPalmera3D(2.7);
  p1.position.set(-3.7, 0, -3.5);
  grupo.add(p1);
  const p2 = crearPalmera3D(2.4);
  p2.position.set(-2.35, 0, -3.85);
  grupo.add(p2);
  const p3 = crearPalmera3D(2.6);
  p3.position.set(3.85, 0, -2.9);
  grupo.add(p3);

  // 9. Cordillera azulada de Catamayo al fondo lejano (3D real, integrada al horizonte)
  const matMont = crearMaterialToon(0x6d8aa6);
  const picos = [
    { x: -5.5, r: 4.2, h: 3.4 },
    { x: -1.8, r: 4.8, h: 3.9 },
    { x: 2.6, r: 4.5, h: 3.6 },
    { x: 6.2, r: 4.0, h: 3.1 },
  ];
  for (const m of picos) {
    const cerro = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 5), matMont);
    cerro.position.set(m.x, m.h / 2 - 0.1, -10.5);
    cerro.scale.set(1.3, 1.0, 0.4);
    cerro.userData.sinContorno = true;
    grupo.add(cerro);
  }

  return {
    grupo,
    iglesia,
  };
}
