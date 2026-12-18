import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import {
  PALETA_V3,
  TROCHA,
  ALTURA_TOPE_RIEL,
  RADIO_RUEDA_BASE,
  ANCHO_BANDA,
  ALTURA_PESTANA,
  GROSOR_PESTANA,
  deltaRadioPorTipo,
  cinematicaConicaExacta,
  crearTexturaCorteCAD,
  crearTexturaAceroMate,
} from './paletaTren.js';

/**
 * Construye una rueda ferroviaria individual orientada sobre X SIN geometrías solapadas
 * (elimina el z-fighting de v2) y con una tapa sólida CAD opcional para cortes transversales.
 */
function crearRuedaTrenV3({ lado = 'der', tipo = 'conica', colorAcero = PALETA_V3.acero } = {}) {
  const grupo = new THREE.Group();
  grupo.name = `rueda_v3_${tipo}_${lado}`;

  const delta = deltaRadioPorTipo(tipo);
  const rInt = RADIO_RUEDA_BASE + delta * 0.5;
  const rExt = RADIO_RUEDA_BASE - delta * 0.5;
  const rPestana = rInt + ALTURA_PESTANA;
  const mitad = ANCHO_BANDA * 0.5;
  const signo = lado === 'der' ? 1 : -1;

  // 1) Cuerpo principal (banda de rodadura cónica + alma rebajada), termina exactamente en xLocal = -mitad (donde nace la pestaña)
  const ptsCuerpo = [
    new THREE.Vector2(0.145, -mitad),
    new THREE.Vector2(rInt, -mitad),
    new THREE.Vector2(rExt, mitad),
    new THREE.Vector2(rExt * 0.78, mitad),
    new THREE.Vector2(rExt * 0.78, mitad * 0.44),
    new THREE.Vector2(0.24, mitad * 0.44),
    new THREE.Vector2(0.24, mitad * 0.88),
    new THREE.Vector2(0.145, mitad * 0.88),
  ];
  const geoCuerpo = new THREE.LatheGeometry(ptsCuerpo, 40);
  geoCuerpo.rotateZ(lado === 'der' ? -Math.PI / 2 : Math.PI / 2);

  const texAcero = crearTexturaAceroMate();
  const matCuerpo = crearMaterialToon(colorAcero, texAcero);
  const mallaCuerpo = new THREE.Mesh(geoCuerpo, matCuerpo);
  mallaCuerpo.castShadow = true;
  mallaCuerpo.receiveShadow = true;
  agregarAristasNegras(mallaCuerpo, { anguloUmbral: 26 });
  grupo.add(mallaCuerpo);

  // 2) Pestaña vertical interior como LatheGeometry CONTIGUA (cero solapamiento con el cuerpo!)
  const ptsPestana = [
    new THREE.Vector2(0.145, -mitad - GROSOR_PESTANA),
    new THREE.Vector2(rInt * 0.74, -mitad - GROSOR_PESTANA),
    new THREE.Vector2(rInt, -mitad - GROSOR_PESTANA),
    new THREE.Vector2(rPestana, -mitad - GROSOR_PESTANA * 0.74),
    new THREE.Vector2(rPestana, -mitad - GROSOR_PESTANA * 0.16),
    new THREE.Vector2(rInt, -mitad),
    new THREE.Vector2(0.145, -mitad),
  ];
  const geoPestana = new THREE.LatheGeometry(ptsPestana, 40);
  geoPestana.rotateZ(lado === 'der' ? -Math.PI / 2 : Math.PI / 2);

  const matPestana = crearMaterialToon(PALETA_V3.aceroClaro);
  const mallaPestana = new THREE.Mesh(geoPestana, matPestana);
  mallaPestana.castShadow = true;
  mallaPestana.receiveShadow = true;
  agregarAristasNegras(mallaPestana, { anguloUmbral: 28 });
  grupo.add(mallaPestana);

  // 3) Marcas radiales de alto contraste para leer exactamente las revoluciones
  const xMarca = signo * (mitad + 0.014);
  const marcaBlanca = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, rExt * 0.62, 0.08),
    crearMaterialToon(PALETA_V3.blanco)
  );
  marcaBlanca.position.set(xMarca, rExt * 0.34, 0);
  marcaBlanca.userData.sinContorno = true;
  const marcaAzul = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, rExt * 0.28, 0.065),
    crearMaterialToon(PALETA_V3.acentoAzul)
  );
  marcaAzul.position.set(xMarca, -rExt * 0.44, 0);
  marcaAzul.userData.sinContorno = true;
  grupo.add(marcaBlanca, marcaAzul);

  // 4) Tapa sólida CAD para cortes transversales (se monta sobre el plano z = 0, sin rotar con la rueda)
  const formaSeccion = new THREE.Shape();
  // En coords locales de la rueda (X horizontal, Y vertical): perfil simétrico superior + inferior
  const xIni = signo * (-mitad - GROSOR_PESTANA);
  const xMed = signo * (-mitad);
  const xFin = signo * mitad;
  const xPesA = signo * (-mitad - GROSOR_PESTANA * 0.74);
  const xPesB = signo * (-mitad - GROSOR_PESTANA * 0.16);
  // Perfil superior
  formaSeccion.moveTo(xIni, 0.135);
  formaSeccion.lineTo(xIni, rInt);
  formaSeccion.lineTo(xPesA, rPestana);
  formaSeccion.lineTo(xPesB, rPestana);
  formaSeccion.lineTo(xMed, rInt);
  formaSeccion.lineTo(xFin, rExt);
  // Bajar por la cara exterior hasta el perfil inferior
  formaSeccion.lineTo(xFin, -rExt);
  formaSeccion.lineTo(xMed, -rInt);
  formaSeccion.lineTo(xPesB, -rPestana);
  formaSeccion.lineTo(xPesA, -rPestana);
  formaSeccion.lineTo(xIni, -rInt);
  formaSeccion.lineTo(xIni, -0.135);
  formaSeccion.closePath();

  const texCAD = crearTexturaCorteCAD('#DCE3EC', '#425066');
  const matTapa = crearMaterialToon(0xffffff, texCAD);
  matTapa.side = THREE.DoubleSide;
  const tapaCorte = new THREE.Mesh(new THREE.ShapeGeometry(formaSeccion), matTapa);
  tapaCorte.visible = false;
  tapaCorte.userData.sinContorno = true;
  // Borde de tinta negro exacto alrededor de la sección CAD
  const bordeTapa = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(formaSeccion.getPoints(24)),
    new THREE.LineBasicMaterial({ color: 0x141414 })
  );
  tapaCorte.add(bordeTapa);

  function resaltarPestana(enAlerta) {
    matPestana.color.setHex(enAlerta ? PALETA_V3.alertaRojo : PALETA_V3.aceroClaro);
  }
  function fijarColorCuerpo(hex) {
    matCuerpo.color.setHex(hex);
  }

  return {
    grupo,
    tapaCorte,
    mallaCuerpo,
    mallaPestana,
    resaltarPestana,
    fijarColorCuerpo,
  };
}

/**
 * Par montado ferroviario con cinemática cónica exacta (posicionarSobreRieles) y cortes CAD sólidos.
 */
export function crearParMontado({ tipo = 'conica' } = {}) {
  const grupo = new THREE.Group();
  grupo.name = `par_montado_v3_${tipo}`;

  const pivoteGiro = new THREE.Group();
  grupo.add(pivoteGiro);

  const largoEje = TROCHA + 0.54;
  const geoEje = new THREE.CylinderGeometry(0.138, 0.138, largoEje, 24);
  geoEje.rotateZ(Math.PI / 2);
  const eje = new THREE.Mesh(geoEje, crearMaterialToon(PALETA_V3.aceroOscuro));
  eje.castShadow = true;
  eje.receiveShadow = true;
  agregarAristasNegras(eje, { anguloUmbral: 28 });
  pivoteGiro.add(eje);

  // Collarines de soldadura
  const geoCollar = new THREE.CylinderGeometry(0.21, 0.21, 0.13, 20);
  geoCollar.rotateZ(Math.PI / 2);
  const matCollar = crearMaterialToon(PALETA_V3.aceroClaro);
  const collarIzq = new THREE.Mesh(geoCollar, matCollar);
  collarIzq.position.x = -TROCHA * 0.5 + 0.23;
  const collarDer = new THREE.Mesh(geoCollar, matCollar);
  collarDer.position.x = TROCHA * 0.5 - 0.23;
  pivoteGiro.add(collarIzq, collarDer);

  const ruedaIzq = crearRuedaTrenV3({ lado: 'izq', tipo });
  const ruedaDer = crearRuedaTrenV3({ lado: 'der', tipo });
  ruedaIzq.grupo.position.x = -TROCHA * 0.5;
  ruedaDer.grupo.position.x = TROCHA * 0.5;
  pivoteGiro.add(ruedaIzq.grupo, ruedaDer.grupo);

  // Grupo de tapas CAD (no giran con pivoteGiro para mantenerse siempre en el plano de corte Z)
  const grupoTapas = new THREE.Group();
  ruedaIzq.tapaCorte.position.set(-TROCHA * 0.5, 0, 0.002);
  ruedaDer.tapaCorte.position.set(TROCHA * 0.5, 0, 0.002);
  const formaEjeCAD = new THREE.Shape();
  formaEjeCAD.moveTo(-largoEje * 0.5, -0.138);
  formaEjeCAD.lineTo(largoEje * 0.5, -0.138);
  formaEjeCAD.lineTo(largoEje * 0.5, 0.138);
  formaEjeCAD.lineTo(-largoEje * 0.5, 0.138);
  formaEjeCAD.closePath();
  const tapaEje = new THREE.Mesh(
    new THREE.ShapeGeometry(formaEjeCAD),
    crearMaterialToon(0xffffff, crearTexturaCorteCAD('#A8B2BF', '#3A4554'))
  );
  tapaEje.material.side = THREE.DoubleSide;
  tapaEje.position.z = 0.004;
  tapaEje.visible = false;
  tapaEje.userData.sinContorno = true;
  grupoTapas.add(ruedaIzq.tapaCorte, ruedaDer.tapaCorte, tapaEje);
  grupo.add(grupoTapas);

  const alturaCentroY = ALTURA_TOPE_RIEL + RADIO_RUEDA_BASE;
  grupo.position.y = alturaCentroY;

  function fijarSeparacionAxial(sep = 0) {
    ruedaIzq.grupo.position.x = -TROCHA * 0.5 - sep;
    ruedaDer.grupo.position.x = TROCHA * 0.5 + sep;
    ruedaIzq.tapaCorte.position.x = -TROCHA * 0.5 - sep;
    ruedaDer.tapaCorte.position.x = TROCHA * 0.5 + sep;
  }

  function girar(anguloRad) {
    pivoteGiro.rotation.x = anguloRad;
  }

  /**
   * Posiciona el par montado sobre los rieles rectos con física cónica exacta:
   * cero penetración, cero flotación, inclinación rollZ realista.
   */
  function posicionarSobreRieles(xDesp = 0, zPos = 0, opts = {}) {
    const k = cinematicaConicaExacta(xDesp, tipo, opts);
    grupo.position.set(k.x, k.yCentro, zPos);
    grupo.rotation.z = k.rollZ;
    return k;
  }

  function aplicarPlanoCorte(plano, zPlanoLocal = 0) {
    const planes = plano ? [plano] : [];
    const cortado = Boolean(plano);
    pivoteGiro.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material.clippingPlanes = planes;
        obj.material.side = cortado ? THREE.DoubleSide : THREE.FrontSide;
        obj.material.needsUpdate = true;
        obj.userData.sinContorno = cortado;
      } else if (obj.isLineSegments && obj.material) {
        obj.material.clippingPlanes = planes;
        obj.material.needsUpdate = true;
      }
    });
    const mostrarTapa = cortado && Math.abs(zPlanoLocal) <= 0.14;
    ruedaIzq.tapaCorte.visible = mostrarTapa;
    ruedaDer.tapaCorte.visible = mostrarTapa;
    tapaEje.visible = mostrarTapa;
    if (mostrarTapa) {
      grupoTapas.position.z = zPlanoLocal + 0.004;
    }
  }

  function resaltarPestanas(enAlerta) {
    ruedaIzq.resaltarPestana(enAlerta);
    ruedaDer.resaltarPestana(enAlerta);
  }

  function fijarColorRuedas(hex) {
    ruedaIzq.fijarColorCuerpo(hex);
    ruedaDer.fijarColorCuerpo(hex);
  }

  return {
    grupo,
    pivoteGiro,
    ruedaIzq,
    ruedaDer,
    alturaCentroY,
    tipo,
    fijarSeparacionAxial,
    girar,
    posicionarSobreRieles,
    aplicarPlanoCorte,
    resaltarPestanas,
    fijarColorRuedas,
  };
}

/**
 * Locomotora 3D estilizada con 2 bogies articulados independientes que siguen exactamente
 * la vía curva (sin desalinearse ni flotar). Soporta modo "rayos X" para ver los ejes debajo.
 */
export function crearLocomotora3D() {
  const grupo = new THREE.Group();
  grupo.name = 'locomotora_3d';

  const bogieDel = new THREE.Group();
  const bogieTras = new THREE.Group();
  const parDel = crearParMontado({ tipo: 'conica' });
  const parTras = crearParMontado({ tipo: 'conica' });
  bogieDel.add(parDel.grupo);
  bogieTras.add(parTras.grupo);
  grupo.add(bogieDel, bogieTras);

  // Chasis + carrocería de la locomotora por encima del tope de pestaña (yCentro 1.04 + rPestana 0.81 = 1.85 -> plataforma abajo 1.92 > 1.85)
  // más pedestales de bogie centrales entre las ruedas para apoyo real SIN penetración de mallas!
  const carroceria = new THREE.Group();
  carroceria.name = 'carroceria_locomotora';
  const yBase = parDel.alturaCentroY + 1.01; // 2.05 exacto -> plataforma [1.92 .. 2.18] libre por encima de las pestañas!

  const matChasis = crearMaterialToon(PALETA_V3.aceroOscuro);
  const matRojo = crearMaterialToon(PALETA_V3.locoRojo);
  const matCrema = crearMaterialToon(PALETA_V3.locoCrema);
  const matTecho = crearMaterialToon(PALETA_V3.locoTecho);
  const matCristal = crearMaterialToon(PALETA_V3.autoCristal);
  const matFaro = crearMaterialToon(PALETA_V3.amarilloVivo);
  const matsCarroceria = [matChasis, matRojo, matCrema, matTecho, matCristal, matFaro];

  const plataforma = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.24, 6.1), matChasis);
  plataforma.position.set(0, yBase, 0);
  plataforma.castShadow = true;
  agregarAristasNegras(plataforma, { anguloUmbral: 28 });

  // Pivotes de suspensión entre los bogies (centrados x in [-0.46..+0.46], z ± 1.85) que se apoyan sobre cada eje sin chocar ruedas
  for (const bz of [-1.85, 1.85]) {
    const torre = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.74, 0.34), matChasis);
    torre.position.set(0, yBase - 0.49, bz);
    torre.castShadow = true;
    agregarAristasNegras(torre, { anguloUmbral: 28 });
    carroceria.add(torre);
  }

  const cuerpoInf = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.96, 5.65), matRojo);
  cuerpoInf.position.set(0, yBase + 0.60, -0.05);
  cuerpoInf.castShadow = true;
  agregarAristasNegras(cuerpoInf, { anguloUmbral: 28 });

  const franjaCrema = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.22, 5.70), matCrema);
  franjaCrema.position.set(0, yBase + 0.68, -0.05);

  const cabina = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.86, 4.95), matCrema);
  cabina.position.set(0, yBase + 1.44, -0.18);
  cabina.castShadow = true;
  agregarAristasNegras(cabina, { anguloUmbral: 28 });

  const parabrisas = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.52, 0.14), matCristal);
  parabrisas.position.set(0, yBase + 1.48, 2.28);

  // Ventanas laterales
  for (const sx of [-1.20, 1.20]) {
    for (const wz of [-1.5, -0.35, 0.8, 1.85]) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.72), matCristal);
      vent.position.set(sx, yBase + 1.48, wz);
      carroceria.add(vent);
    }
  }

  const techo = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.22, 5.15), matTecho);
  techo.position.set(0, yBase + 1.98, -0.18);
  techo.castShadow = true;
  agregarAristasNegras(techo, { anguloUmbral: 28 });

  // Nariz frontal ligeramente inclinada + faro + topes
  const nariz = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.68, 0.72), matRojo);
  nariz.position.set(0, yBase + 0.50, 2.95);
  nariz.castShadow = true;
  agregarAristasNegras(nariz, { anguloUmbral: 28 });

  const faro = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), matFaro);
  faro.rotation.x = Math.PI / 2;
  faro.position.set(0, yBase + 0.56, 3.33);

  for (const sx of [-0.72, 0.72]) {
    const tope = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 12), matChasis);
    tope.rotation.x = Math.PI / 2;
    tope.position.set(sx, yBase + 0.04, 3.16);
    carroceria.add(tope);
  }

  carroceria.add(plataforma, cuerpoInf, franjaCrema, cabina, parabrisas, techo, nariz, faro);
  grupo.add(carroceria);

  const semiBatalla = 1.85; // distancia del centro a cada eje

  function fijarEnViaRecta(zCentro, { xDesp = 0, giroRad = 0, opacidadCarroceria = 1, ocultarParDel = false } = {}) {
    grupo.position.set(0, 0, 0);
    grupo.rotation.set(0, 0, 0);
    bogieDel.visible = !ocultarParDel;
    bogieDel.position.set(0, 0, zCentro + semiBatalla);
    bogieDel.rotation.set(0, 0, 0);
    bogieTras.position.set(0, 0, zCentro - semiBatalla);
    bogieTras.rotation.set(0, 0, 0);
    parDel.posicionarSobreRieles(xDesp, 0);
    parTras.posicionarSobreRieles(xDesp, 0);
    parDel.girar(giroRad);
    parTras.girar(giroRad);

    carroceria.position.set(xDesp, 0, zCentro);
    carroceria.rotation.set(0, 0, parDel.grupo.rotation.z * 0.5);
    fijarOpacidad(opacidadCarroceria);
  }

  /**
   * Coloca cada bogie EXACTAMENTE sobre la curva y alinea la carrocería sobre la cuerda entre bogies.
   */
  function fijarEnViaCurva(viaCurva, uCentro, { desfaseRadial = 0.06, giroRad = 0, opacidadCarroceria = 1 } = {}) {
    grupo.position.set(0, 0, 0);
    grupo.rotation.set(0, 0, 0);
    const arcoTotal = viaCurva.radioCurva * viaCurva.anguloTotal;
    const du = semiBatalla / Math.max(1, arcoTotal);
    const ptDel = viaCurva.puntoEnCurva(uCentro + du, desfaseRadial);
    const ptTras = viaCurva.puntoEnCurva(uCentro - du, desfaseRadial);

    const kin = cinematicaConicaExacta(desfaseRadial, 'conica');

    bogieDel.position.set(ptDel.x, 0, ptDel.z);
    bogieDel.rotation.set(0, ptDel.anguloY, 0);
    parDel.grupo.position.set(0, kin.yCentro, 0);
    parDel.grupo.rotation.set(0, 0, kin.rollZ);
    parDel.girar(giroRad);

    bogieTras.position.set(ptTras.x, 0, ptTras.z);
    bogieTras.rotation.set(0, ptTras.anguloY, 0);
    parTras.grupo.position.set(0, kin.yCentro, 0);
    parTras.grupo.rotation.set(0, 0, kin.rollZ);
    parTras.girar(giroRad);

    const mx = (ptDel.x + ptTras.x) * 0.5;
    const mz = (ptDel.z + ptTras.z) * 0.5;
    const angCuerda = Math.atan2(ptDel.x - ptTras.x, ptDel.z - ptTras.z);
    carroceria.position.set(mx, 0, mz);
    carroceria.rotation.set(0, angCuerda, kin.rollZ * 0.4);
    fijarOpacidad(opacidadCarroceria);
    const nx = (ptDel.normalX + ptTras.normalX) * 0.5;
    const nz = (ptDel.normalZ + ptTras.normalZ) * 0.5;
    const mLen = Math.hypot(nx, nz) || 1;
    return { x: mx, z: mz, anguloY: angCuerda, yTecho: yBase + 2.09, normalX: nx / mLen, normalZ: nz / mLen };
  }

  function fijarOpacidad(op = 1) {
    carroceria.visible = op > 0.03;
    const tr = op < 0.98;
    for (const m of matsCarroceria) {
      if (m.transparent !== tr) {
        m.transparent = tr;
        m.needsUpdate = true;
      }
      m.opacity = op;
      m.depthWrite = !tr;
    }
    carroceria.traverse((obj) => {
      if (obj.isMesh) obj.userData.sinContorno = tr;
    });
  }

  return {
    grupo,
    carroceria,
    parDel,
    parTras,
    yTecho: yBase + 2.09,
    fijarEnViaRecta,
    fijarEnViaCurva,
    fijarOpacidad,
  };
}

/**
 * Auto 3D estilizado con DIFERENCIAL trasero visible y dos ruedas que giran a distinta velocidad
 * (ω_ext > ω_int) para contrastar claramente contra el eje sólido del tren en beat_03!
 */
export function crearAutoDiferencial3D() {
  const grupo = new THREE.Group();
  grupo.name = 'auto_diferencial_3d';

  const rLlanta = 0.44;
  const trochaAuto = 1.72;

  const matNeumatico = crearMaterialToon(0x2f333a);
  const matRin = crearMaterialToon(PALETA_V3.blanco);
  const matMarca = crearMaterialToon(PALETA_V3.alertaRojo);
  const matMetal = crearMaterialToon(PALETA_V3.aceroClaro);
  const matEngrane = crearMaterialToon(PALETA_V3.amarilloVivo);

  function crearLlanta(lado) {
    const g = new THREE.Group();
    const neum = new THREE.Mesh(new THREE.CylinderGeometry(rLlanta, rLlanta, 0.28, 28), matNeumatico);
    neum.rotation.z = Math.PI / 2;
    neum.castShadow = true;
    agregarAristasNegras(neum, { anguloUmbral: 28 });
    const rin = new THREE.Mesh(new THREE.CylinderGeometry(rLlanta * 0.56, rLlanta * 0.56, 0.30, 20), matRin);
    rin.rotation.z = Math.PI / 2;
    // Barra roja alineada dentro de la llanta para leer giro sin sobresalir
    const barra = new THREE.Mesh(new THREE.BoxGeometry(0.285, rLlanta * 0.86, 0.07), matMarca);
    barra.position.y = rLlanta * 0.14;
    g.add(neum, rin, barra);
    g.position.set(lado * trochaAuto * 0.5, rLlanta, 0);
    return g;
  }

  const ruedaTrasIzq = crearLlanta(-1);
  const ruedaTrasDer = crearLlanta(1);
  ruedaTrasIzq.position.z = -1.1;
  ruedaTrasDer.position.z = -1.1;

  const ruedaDelIzq = crearLlanta(-1);
  const ruedaDelDer = crearLlanta(1);
  ruedaDelIzq.position.z = 1.1;
  ruedaDelDer.position.z = 1.1;

  // Semiejes independientes izquierdo y derecho + caja diferencial central compacta sin tocar la carrocería
  const semiejeIzq = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, trochaAuto * 0.44, 14), matMetal);
  semiejeIzq.rotation.z = Math.PI / 2;
  semiejeIzq.position.set(-trochaAuto * 0.25, rLlanta, -1.1);
  const semiejeDer = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, trochaAuto * 0.44, 14), matMetal);
  semiejeDer.rotation.z = Math.PI / 2;
  semiejeDer.position.set(trochaAuto * 0.25, rLlanta, -1.1);

  // Caja diferencial con corona dorada (tope max ~ 0.65m)
  const cajaDif = new THREE.Group();
  cajaDif.position.set(0, rLlanta, -1.1);
  const carcasa = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), matEngrane);
  carcasa.castShadow = true;
  agregarAristasNegras(carcasa, { anguloUmbral: 28 });
  const corona = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.032, 8, 18), crearMaterialToon(PALETA_V3.alertaRojo));
  corona.rotation.y = Math.PI / 2;
  cajaDif.add(carcasa, corona);

  // Carrocería azul translúcida elevada limpiamente por encima de todas las ruedas y diferencial (fondo en y=0.84 > 0.65)
  const carroceria = new THREE.Group();
  const matAuto = crearMaterialToon(PALETA_V3.autoAzul);
  matAuto.transparent = true;
  matAuto.opacity = 0.42;
  const baseAuto = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.40, 3.05), matAuto);
  baseAuto.position.set(0, rLlanta + 0.60, 0);
  agregarAristasNegras(baseAuto, { anguloUmbral: 28, opacidad: 0.45 });
  const techoAuto = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.44, 1.50), matAuto);
  techoAuto.position.set(0, rLlanta + 1.02, -0.10);
  agregarAristasNegras(techoAuto, { anguloUmbral: 28, opacidad: 0.45 });
  carroceria.add(baseAuto, techoAuto);

  grupo.add(
    ruedaTrasIzq, ruedaTrasDer, ruedaDelIzq, ruedaDelDer,
    semiejeIzq, semiejeDer, cajaDif, carroceria
  );

  function actualizarGiro(angIzq, angDer) {
    ruedaTrasIzq.rotation.x = angIzq;
    ruedaDelIzq.rotation.x = angIzq;
    ruedaTrasDer.rotation.x = angDer;
    ruedaDelDer.rotation.x = angDer;
    cajaDif.rotation.x = (angIzq + angDer) * 0.5;
  }

  return { grupo, cajaDif, carroceria, actualizarGiro };
}

/**
 * Tren Bala Shinkansen estilizado (nariz cónica aerodinámica blanca y azul) para beat_17.
 */
export function crearTrenBala3D() {
  const grupo = new THREE.Group();
  grupo.name = 'tren_bala_3d';

  const parDel = crearParMontado({ tipo: 'bala' });
  const parTras = crearParMontado({ tipo: 'bala' });
  parDel.grupo.position.z = 2.0;
  parTras.grupo.position.z = -2.0;
  grupo.add(parDel.grupo, parTras.grupo);

  const yBase = parDel.alturaCentroY + 0.88; // fuselaje debajo en 1.92 > 1.85 (ruedas visibles y libres!)
  const matBlanco = crearMaterialToon(PALETA_V3.balaBlanco);
  const matAzul = crearMaterialToon(PALETA_V3.balaAzul);
  const matCristal = crearMaterialToon(0x2d435a);
  const matBogieBala = crearMaterialToon(PALETA_V3.aceroOscuro);

  for (const bz of [-2.0, 2.0]) {
    const torreB = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.34), matBogieBala);
    torreB.position.set(0, yBase - 0.32, bz);
    grupo.add(torreB);
  }

  const fuselaje = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.48, 6.2), matBlanco);
  fuselaje.position.set(0, yBase + 0.78, -0.35);
  fuselaje.castShadow = true;
  agregarAristasNegras(fuselaje, { anguloUmbral: 28 });

  // Nariz aerodinámica suave (cono truncado estirado en +Z)
  const geoNariz = new THREE.CylinderGeometry(0.42, 1.24, 2.5, 24);
  geoNariz.rotateX(Math.PI / 2);
  geoNariz.scale(0.96, 0.64, 1.0);
  const nariz = new THREE.Mesh(geoNariz, matBlanco);
  nariz.position.set(0, yBase + 0.66, 3.85);
  nariz.castShadow = true;
  agregarAristasNegras(nariz, { anguloUmbral: 32, opacidad: 0.6 });

  const franja = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.24, 6.5), matAzul);
  franja.position.set(0, yBase + 0.48, -0.2);

  const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 1.1), matCristal);
  cabina.position.set(0, yBase + 1.26, 2.75);
  cabina.rotation.x = 0.28;

  for (const sx of [-1.21, 1.21]) {
    for (const wz of [-2.4, -1.2, 0.0, 1.2]) {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.72), matCristal);
      v.position.set(sx, yBase + 1.04, wz);
      grupo.add(v);
    }
  }

  grupo.add(fuselaje, nariz, franja, cabina);

  function girarRuedas(rad) {
    parDel.girar(rad);
    parTras.girar(rad);
  }

  return { grupo, parDel, parTras, girarRuedas };
}

/**
 * Analogía de los dos vasos desechables de cartón:
 * - modo 'boca': pegados por su BOCA ANCHA en el centro (radio mayor al medio -> se autocentra!)
 * - modo 'fondo': pegados por su FONDO ANGOSTO en el centro (reloj de arena -> se cae!)
 * Incluye tapa CAD sólida al cortar (cero cáscaras grises huecas).
 */
export function crearVasosPrueba({ modo = 'boca' } = {}) {
  const grupo = new THREE.Group();
  grupo.name = `vasos_${modo}`;

  const pivote = new THREE.Group();
  grupo.add(pivote);

  const rGrande = 0.52;
  const rChico = 0.33;
  const largo = 0.86;
  const rCentro = modo === 'boca' ? rGrande : rChico;
  const rExtremo = modo === 'boca' ? rChico : rGrande;

  const matCarton = crearMaterialToon(PALETA_V3.cartonVaso);
  const matFranja = crearMaterialToon(modo === 'boca' ? PALETA_V3.acentoAzul : PALETA_V3.alertaRojo);
  const matBorde = crearMaterialToon(PALETA_V3.cartonBorde);
  const matCinta = crearMaterialToon(modo === 'boca' ? PALETA_V3.verdeOk : PALETA_V3.alertaRojo);

  function crearUnVaso(signo) {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(rExtremo, rCentro, largo, 32, 1, false);
    geo.rotateZ(signo > 0 ? -Math.PI / 2 : Math.PI / 2);
    geo.translate(signo * largo * 0.5, 0, 0);
    const malla = new THREE.Mesh(geo, matCarton);
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 28 });
    g.add(malla);

    const rMid1 = rExtremo + (rCentro - rExtremo) * 0.42 + 0.006;
    const rMid2 = rExtremo + (rCentro - rExtremo) * 0.58 + 0.006;
    const geoF = new THREE.CylinderGeometry(rMid1, rMid2, 0.16, 32);
    geoF.rotateZ(signo > 0 ? -Math.PI / 2 : Math.PI / 2);
    geoF.translate(signo * largo * 0.5, 0, 0);
    g.add(new THREE.Mesh(geoF, matFranja));

    // Labio enrollado blanco en la boca del vaso (para identificar visualmente cuál lado es la boca!)
    const rBoca = rGrande + 0.02;
    const xBoca = modo === 'boca' ? signo * 0.03 : signo * (largo - 0.02);
    const labio = new THREE.Mesh(new THREE.TorusGeometry(rBoca, 0.028, 10, 28), matBorde);
    labio.rotation.y = Math.PI / 2;
    labio.position.x = xBoca;
    g.add(labio);
    return g;
  }

  const vasoIzq = crearUnVaso(-1);
  const vasoDer = crearUnVaso(1);
  pivote.add(vasoIzq, vasoDer);

  const cinta = new THREE.Mesh(
    new THREE.CylinderGeometry(rCentro + 0.018, rCentro + 0.018, 0.14, 32),
    matCinta
  );
  cinta.rotation.z = Math.PI / 2;
  pivote.add(cinta);

  // Tapa CAD sólida para corte transversal de los vasos (beat 07)
  const fSec = new THREE.Shape();
  fSec.moveTo(-largo, -rExtremo);
  fSec.lineTo(0, -rCentro);
  fSec.lineTo(largo, -rExtremo);
  fSec.lineTo(largo, rExtremo);
  fSec.lineTo(0, rCentro);
  fSec.lineTo(-largo, rExtremo);
  fSec.closePath();
  const tapaCorte = new THREE.Mesh(
    new THREE.ShapeGeometry(fSec),
    crearMaterialToon(0xffffff, crearTexturaCorteCAD('#E8D7BC', '#8C6C44'))
  );
  tapaCorte.material.side = THREE.DoubleSide;
  tapaCorte.visible = false;
  tapaCorte.userData.sinContorno = true;
  grupo.add(tapaCorte);

  // Radio exacto donde apoya sobre las varillas a x = ±0.56 (u = 0.56 / 0.86)
  const uApoyo = 0.56 / largo;
  const radioEnRiel = rCentro + (rExtremo - rCentro) * uApoyo;

  function fijarSeparacion(sep = 0) {
    vasoIzq.position.x = -sep;
    vasoDer.position.x = sep;
    cinta.visible = sep < 0.08;
  }

  function aplicarPlanoCorte(plano, zPlanoLocal = 0) {
    const planes = plano ? [plano] : [];
    const cortado = Boolean(plano);
    pivote.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material.clippingPlanes = planes;
        obj.material.side = cortado ? THREE.DoubleSide : THREE.FrontSide;
        obj.material.needsUpdate = true;
        obj.userData.sinContorno = cortado;
      } else if (obj.isLineSegments && obj.material) {
        obj.material.clippingPlanes = planes;
        obj.material.needsUpdate = true;
      }
    });
    tapaCorte.visible = cortado && Math.abs(zPlanoLocal) <= 0.16;
    if (tapaCorte.visible) tapaCorte.position.z = zPlanoLocal + 0.004;
  }

  return {
    grupo,
    pivote,
    vasoIzq,
    vasoDer,
    cinta,
    rCentro,
    radioEnRiel,
    fijarSeparacion,
    aplicarPlanoCorte,
  };
}
