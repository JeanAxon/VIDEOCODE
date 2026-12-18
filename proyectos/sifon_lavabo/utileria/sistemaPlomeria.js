import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
  crearAleatorio,
} from '@motor/materiales.js';

export const PALETA_SIFON = {
  fondoVerdeMate: 0xcbe3ad,
  fondoCremaMate: 0xf0e6c8,
  fondoArenaMate: 0xe6d9b5,
  sueloVerde: 0xaed082,
  ceramica: 0xfaf8f2,
  ceramicaSombra: 0xd3dbe3,
  ceramicaCavidad: 0xbec9d4,
  cromo: 0x9aa6b2,
  cromoOscuro: 0x5c6773,
  pvc: 0xd6dde4,
  pvcInterior: 0x8d9bab,
  tuerca: 0x6f7e8e,
  alcantarilla: 0x5c6670,
  agua: 0x0ea5e9,
  aguaProfunda: 0x0284c7,
  aguaBrillo: 0xbae6fd,
  gas: 0x84cc16,
  gasNucleo: 0xd9f99d,
  gasOscuro: 0x4d7c0f,
  alertaRojo: 0xe5392e,
  acentoAzul: 0x1e73be,
  acentoAzulClaro: 0x60a5fa,
  anilloOro: 0xf2b705,
  maderaClara: 0xc99d6b,
  maderaBorde: 0xa67848,
  vapor: 0xf0f9ff,
};

// Proporciones realistas respecto al lavabo (tubería esbelta, curva en U proporcionada)
export const X_DESAGUE = -0.22;
export const Y_FONDO_LAVABO = 2.15;
export const X_BAJANTE = 0.92;
export const Y_SALIDA_SIFON = 1.52;
export const RADIO_TUBO = 0.115;
export const RADIO_AGUA = 0.092;
export const CENTRO_U_X = 0.08;
export const CENTRO_U_Y = 1.24;
export const RADIO_U = 0.30;

/**
 * Crea el plano de suelo pastel mate + rejillas de alcantarilla proporcionadas (cuarta pared abierta).
 */
export function crearEntornoBano({ semilla = 401 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'entorno_bano';

  const geoSuelo = new THREE.PlaneGeometry(46, 46);
  geoSuelo.rotateX(-Math.PI / 2);
  const matSuelo = crearMaterialToon(PALETA_SIFON.fondoVerdeMate);
  const suelo = new THREE.Mesh(geoSuelo, matSuelo);
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  // Disco rasante al suelo (Y = 0.004) para que ningún objeto se hunda ni se fusione con la base
  const geoBase = new THREE.CircleGeometry(2.85, 48);
  geoBase.rotateX(-Math.PI / 2);
  const matBase = crearMaterialToon(PALETA_SIFON.sueloVerde);
  const base = new THREE.Mesh(geoBase, matBase);
  base.position.set(0.18, 0.004, 0);
  base.receiveShadow = true;
  base.userData.sinContorno = true;
  grupo.add(base);

  const crearBocaDrenaje = (x) => {
    const g = new THREE.Group();
    const aro = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.24, 0.06, 24),
      crearMaterialToon(PALETA_SIFON.alcantarilla)
    );
    aro.position.set(x, 0.034, 0);
    aro.castShadow = true;
    aro.receiveShadow = true;
    agregarAristasNegras(aro, { anguloUmbral: 32 });
    g.add(aro);

    const hueco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.064, 20),
      crearMaterialToon(0x2d343a)
    );
    hueco.position.set(x, 0.036, 0);
    g.add(hueco);
    return g;
  };

  const bocaRecta = crearBocaDrenaje(X_DESAGUE);
  const bocaBajante = crearBocaDrenaje(X_BAJANTE);
  grupo.add(bocaRecta, bocaBajante);

  const rand = crearAleatorio(semilla);
  const geoPiedra = new THREE.BoxGeometry(0.16, 0.02, 0.16);
  const matPiedra = crearMaterialToon(PALETA_SIFON.ceramicaSombra);
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(geoPiedra, matPiedra);
    const ang = (i / 8) * Math.PI * 2 + rand() * 0.3;
    const rad = 2.15 + rand() * 0.45;
    m.position.set(0.18 + Math.cos(ang) * rad, 0.014, Math.sin(ang) * rad * 0.65 - 0.3);
    m.rotation.y = rand() * Math.PI;
    m.userData.sinContorno = true;
    grupo.add(m);
  }

  return { grupo, suelo, base, bocaRecta, bocaBajante };
}

/**
 * Crea un lavabo de baño moderno y esculpido cel-shaded:
 * - Encimera biselada con zócalo trasero y estructura metálica fina trasera (cuarta pared 100% abierta).
 * - Tazón cerámico curvo (LatheGeometry) con cavidad honda sombreada para alto contraste con el agua.
 * - Grifo cuello de cisne cromado con aireador, monomando y chorro de agua animado con salpicaduras y gotas.
 */
export function crearLavabo() {
  const grupo = new THREE.Group();
  grupo.name = 'lavabo_completo';

  const matMadera = crearMaterialToon(PALETA_SIFON.maderaClara);
  const matMaderaOsc = crearMaterialToon(PALETA_SIFON.maderaBorde);
  const matMetal = crearMaterialToon(PALETA_SIFON.cromoOscuro);

  // Encimera de madera con borde inferior biselado elegante
  const encimera = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.11, 1.18), matMadera);
  encimera.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.065, -0.05);
  encimera.castShadow = true;
  encimera.receiveShadow = true;
  agregarAristasNegras(encimera, { anguloUmbral: 28 });
  grupo.add(encimera);

  const zocaloEncimera = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.055, 1.10), matMaderaOsc);
  zocaloEncimera.position.set(X_DESAGUE, Y_FONDO_LAVABO - 0.015, -0.05);
  agregarAristasNegras(zocaloEncimera, { anguloUmbral: 28 });
  grupo.add(zocaloEncimera);

  // Salpicadero trasero discreto en madera clara
  const salpicadero = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.16, 0.06), matMaderaOsc);
  salpicadero.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.19, -0.61);
  agregarAristasNegras(salpicadero, { anguloUmbral: 28 });
  grupo.add(salpicadero);

  // Estructura metálica trasera esbelta apoyada limpiamente sobre el suelo (Y = 0.004)
  const alturaPata = Y_FONDO_LAVABO - 0.07;
  const geoPata = new THREE.CylinderGeometry(0.048, 0.048, alturaPata, 14);
  for (const dx of [-0.92, 0.92]) {
    const pata = new THREE.Mesh(geoPata, matMetal);
    pata.position.set(X_DESAGUE + dx, 0.054 + alturaPata * 0.5, -0.56);
    pata.castShadow = true;
    agregarAristasNegras(pata, { anguloUmbral: 32 });
    grupo.add(pata);

    // Base niveladora apoyada exactamente al ras del suelo (Y = 0.004..0.054)
    const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 14), matMetal);
    pie.position.set(X_DESAGUE + dx, 0.029, -0.56);
    agregarAristasNegras(pie, { anguloUmbral: 30 });
    grupo.add(pie);
  }
  const travesano = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.84, 12), matMetal);
  travesano.rotation.z = Math.PI / 2;
  travesano.position.set(X_DESAGUE, 0.42, -0.56);
  grupo.add(travesano);

  // Tazón cerámico esculpido por revolución (100% opaco y cerrado hasta r=0, DoubleSide sin transparencias)
  const matCeramica = crearMaterialToon(PALETA_SIFON.ceramica, null, { side: THREE.DoubleSide });
  const matCavidad = crearMaterialToon(PALETA_SIFON.ceramicaCavidad, null, { side: THREE.DoubleSide });

  const perfilExt = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.02),
    new THREE.Vector2(0.68, 0.12),
    new THREE.Vector2(0.80, 0.28),
    new THREE.Vector2(0.83, 0.44),
    new THREE.Vector2(0.76, 0.47),
  ];
  const geoTazonExt = new THREE.LatheGeometry(perfilExt, 32);
  const cuerpoTazon = new THREE.Mesh(geoTazonExt, matCeramica);
  cuerpoTazon.scale.set(1.16, 1.0, 0.84);
  cuerpoTazon.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.11, -0.02);
  cuerpoTazon.castShadow = true;
  cuerpoTazon.receiveShadow = true;
  agregarAristasNegras(cuerpoTazon, { anguloUmbral: 34 });
  grupo.add(cuerpoTazon);

  // Cavidad interior cóncava completamente cerrada y opaca (cero huecos ni culling trasero)
  const perfilInt = [
    new THREE.Vector2(0.0, 0.085),
    new THREE.Vector2(0.48, 0.12),
    new THREE.Vector2(0.69, 0.26),
    new THREE.Vector2(0.75, 0.46),
  ];
  const geoCavidad = new THREE.LatheGeometry(perfilInt, 32);
  const cavidadInt = new THREE.Mesh(geoCavidad, matCavidad);
  cavidadInt.scale.set(1.14, 1.0, 0.82);
  cavidadInt.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.11, -0.02);
  grupo.add(cavidadInt);

  // Reborde superior redondeado de cerámica
  const bordeTazon = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.048, 12, 36), matCeramica);
  bordeTazon.rotation.x = Math.PI / 2;
  bordeTazon.scale.set(1.16, 0.84, 1);
  bordeTazon.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.56, -0.02);
  grupo.add(bordeTazon);

  // Coladera cromada con aro oscuro central en el fondo de la cavidad
  const matCromo = crearMaterialToon(PALETA_SIFON.cromo);
  const aroColadera = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 20), matCromo);
  aroColadera.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.20, -0.02);
  grupo.add(aroColadera);

  const centroColadera = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.035, 16),
    crearMaterialToon(0x3a434d)
  );
  centroColadera.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.205, -0.02);
  grupo.add(centroColadera);

  // Grifo moderno cuello de cisne cromado sobre pedestal en la repisa trasera
  const pedestalGrifo = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.16, 18), matCromo);
  pedestalGrifo.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.62, -0.52);
  agregarAristasNegras(pedestalGrifo, { anguloUmbral: 32 });
  grupo.add(pedestalGrifo);

  const curvaGrifo = new THREE.CatmullRomCurve3([
    new THREE.Vector3(X_DESAGUE, Y_FONDO_LAVABO + 0.68, -0.52),
    new THREE.Vector3(X_DESAGUE, Y_FONDO_LAVABO + 1.06, -0.49),
    new THREE.Vector3(X_DESAGUE, Y_FONDO_LAVABO + 1.15, -0.22),
    new THREE.Vector3(X_DESAGUE, Y_FONDO_LAVABO + 0.96, -0.04),
  ]);
  const grifo = new THREE.Mesh(new THREE.TubeGeometry(curvaGrifo, 28, 0.044, 14, false), matCromo);
  grifo.castShadow = true;
  agregarAristasNegras(grifo, { anguloUmbral: 34 });
  grupo.add(grifo);

  // Aireador en la punta del grifo
  const aireador = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.07, 16), matMetal);
  aireador.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.94, -0.04);
  grupo.add(aireador);

  // Manija monomando con indicador azul/rojo
  const manija = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.038, 0.05), matCromo);
  manija.position.set(X_DESAGUE + 0.15, Y_FONDO_LAVABO + 0.72, -0.52);
  agregarAristasNegras(manija, { anguloUmbral: 28 });
  grupo.add(manija);

  const indicadorAgua = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.018, 0.055),
    crearMaterialToon(PALETA_SIFON.agua)
  );
  indicadorAgua.position.set(X_DESAGUE + 0.18, Y_FONDO_LAVABO + 0.74, -0.52);
  grupo.add(indicadorAgua);

  // === SISTEMA MEJORADO DE AGUA CAYENDO EN EL LAVABO (chorro + anillos cayendo + salpicadura animada) ===
  const grupoChorro = new THREE.Group();
  grupoChorro.name = 'sistema_chorro_agua';
  grupoChorro.visible = false;
  grupo.add(grupoChorro);

  const matAguaCore = crearMaterialToon(PALETA_SIFON.aguaProfunda);
  const matAguaBrillo = crearMaterialToon(PALETA_SIFON.aguaBrillo);

  // Núcleo continuo del chorro desde el aireador (Y+0.91) hasta la coladera (Y+0.21)
  const largoChorro = 0.70;
  const nucleoChorro = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.048, largoChorro, 14),
    matAguaCore
  );
  nucleoChorro.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.21 + largoChorro * 0.5, -0.03);
  nucleoChorro.userData.sinContorno = true;
  grupoChorro.add(nucleoChorro);

  // 4 bandas/gotas luminosas descendiendo rápidamente por el chorro (sensación real de agua cayendo)
  const bandasChorro = [];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), matAguaBrillo);
    b.scale.set(0.85, 1.55, 0.85);
    b.userData.sinContorno = true;
    grupoChorro.add(b);
    bandasChorro.push(b);
  }

  // Charco azul en el fondo de la cavidad + onda concéntrica de impacto
  const charco = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.26, 0.025, 22),
    crearMaterialToon(PALETA_SIFON.agua)
  );
  charco.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.23, -0.02);
  charco.userData.sinContorno = true;
  grupoChorro.add(charco);

  const ondaImpacto = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.018, 8, 24),
    matAguaBrillo
  );
  ondaImpacto.rotation.x = Math.PI / 2;
  ondaImpacto.position.set(X_DESAGUE, Y_FONDO_LAVABO + 0.25, -0.02);
  ondaImpacto.userData.sinContorno = true;
  grupoChorro.add(ondaImpacto);

  // 6 gotitas de salpicadura rebotando alrededor del impacto
  const gotasSalpicadura = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), matAguaBrillo);
    g.userData.sinContorno = true;
    grupoChorro.add(g);
    gotasSalpicadura.push({ malla: g, ang: (i / 6) * Math.PI * 2, fase: i / 6 });
  }

  let tRelojInterno = 0;

  function fijarTiempo(tGlobal) {
    tRelojInterno = tGlobal;
  }

  function fijarChorro(intensidad0a1, tGlobalOpcional = null) {
    const t = tGlobalOpcional !== null ? tGlobalOpcional : tRelojInterno;
    if (intensidad0a1 <= 0.02) {
      grupoChorro.visible = false;
      return;
    }
    grupoChorro.visible = true;
    const esc = Math.min(1.8, intensidad0a1);
    const pulso = 1.0 + Math.sin(t * 24.0) * 0.07;
    nucleoChorro.scale.set(esc * pulso, 1, esc * pulso);

    // Anillos de brillo descendiendo por el chorro
    for (let i = 0; i < bandasChorro.length; i++) {
      const u = (t * 2.8 + i / bandasChorro.length) % 1;
      bandasChorro[i].position.set(
        X_DESAGUE,
        Y_FONDO_LAVABO + 0.90 - u * largoChorro,
        -0.03
      );
      bandasChorro[i].scale.set(0.85 * esc, 1.4, 0.85 * esc);
    }

    // Charco + onda de impacto pulsante
    const uOnda = (t * 2.2) % 1;
    charco.scale.set(0.85 + Math.min(0.65, esc * 0.45), 1, 0.85 + Math.min(0.65, esc * 0.45));
    ondaImpacto.scale.setScalar(0.55 + uOnda * 1.35 * Math.min(1.25, esc));

    // Gotitas rebotando en parábola alrededor de la coladera
    for (let i = 0; i < gotasSalpicadura.length; i++) {
      const gt = gotasSalpicadura[i];
      const u = (t * 3.1 + gt.fase) % 1;
      const r = (0.06 + u * 0.24) * Math.min(1.3, esc);
      const yArco = 4.0 * u * (1.0 - u) * 0.19 * Math.min(1.35, esc);
      gt.malla.position.set(
        X_DESAGUE + Math.cos(gt.ang + t * 0.8) * r,
        Y_FONDO_LAVABO + 0.25 + yArco,
        -0.02 + Math.sin(gt.ang + t * 0.8) * r
      );
      gt.malla.scale.setScalar(Math.max(0.001, (1.0 - u * 0.7) * Math.min(1.2, esc)));
    }
  }

  return { grupo, grupoChorro, fijarTiempo, fijarChorro };
}

/**
 * Crea el tubo recto vertical proporcionado con pivote centrado para giro heroico en beat 1.
 */
export function crearTuboRecto() {
  const grupo = new THREE.Group();
  grupo.name = 'tubo_recto';

  const altura = Y_FONDO_LAVABO - 0.064;
  const centroY = 0.064 + altura * 0.5;
  const pivote = new THREE.Group();
  pivote.name = 'pivote_tubo_recto';
  pivote.position.set(X_DESAGUE, centroY, 0);
  grupo.add(pivote);

  const matPvc = crearMaterialToon(PALETA_SIFON.pvc, null, { side: THREE.DoubleSide });
  const matTuerca = crearMaterialToon(PALETA_SIFON.tuerca);

  const cuerpo = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_TUBO, RADIO_TUBO, altura, 24, 1, true),
    matPvc
  );
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 32 });
  pivote.add(cuerpo);

  for (const yAbs of [Y_FONDO_LAVABO - 0.05, 0.12]) {
    const tuerca = new THREE.Mesh(
      new THREE.CylinderGeometry(RADIO_TUBO * 1.28, RADIO_TUBO * 1.28, 0.10, 18),
      matTuerca
    );
    tuerca.position.set(0, yAbs - centroY, 0);
    agregarAristasNegras(tuerca, { anguloUmbral: 28 });
    pivote.add(tuerca);
  }

  const matAgua = crearMaterialToon(PALETA_SIFON.aguaProfunda);
  const aguaInterna = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_AGUA * 0.75, RADIO_AGUA * 0.75, altura * 0.92, 16),
    matAgua
  );
  aguaInterna.position.set(0, 0.14 + altura * 0.46 - centroY, 0);
  aguaInterna.userData.sinContorno = true;
  aguaInterna.visible = false;
  pivote.add(aguaInterna);

  const materialesCortables = [matPvc, matTuerca];
  function aplicarCorteFrontal(activo) {
    const plano = activo ? new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.004) : null;
    for (const m of materialesCortables) {
      m.clippingPlanes = plano ? [plano] : [];
      m.needsUpdate = true;
    }
  }

  return { grupo, pivote, aguaInterna, aplicarCorteFrontal };
}

/**
 * Construye la curva proporcionada del sifón en U (P-trap) debajo del lavabo.
 */
export function obtenerCurvaSifon() {
  const puntos = [];
  puntos.push(new THREE.Vector3(X_DESAGUE, Y_FONDO_LAVABO, 0));
  puntos.push(new THREE.Vector3(X_DESAGUE, 1.72, 0));
  puntos.push(new THREE.Vector3(X_DESAGUE, CENTRO_U_Y, 0));

  for (let i = 1; i <= 12; i++) {
    const ang = Math.PI + (i / 12) * Math.PI;
    puntos.push(
      new THREE.Vector3(
        CENTRO_U_X + Math.cos(ang) * RADIO_U,
        CENTRO_U_Y + Math.sin(ang) * RADIO_U,
        0
      )
    );
  }

  puntos.push(new THREE.Vector3(0.38, 1.38, 0));
  puntos.push(new THREE.Vector3(0.44, 1.49, 0));
  puntos.push(new THREE.Vector3(0.56, Y_SALIDA_SIFON, 0));
  puntos.push(new THREE.Vector3(X_BAJANTE, Y_SALIDA_SIFON, 0));

  return new THREE.CatmullRomCurve3(puntos);
}

/**
 * Crea el sifón en U con corte transversal limpio y sello de agua de 2 tonos + meniscos luminosos.
 */
export function crearSifonU() {
  const grupo = new THREE.Group();
  grupo.name = 'sifon_en_u';

  const curvaCompleta = obtenerCurvaSifon();

  const matExterior = crearMaterialToon(PALETA_SIFON.pvc, null, { side: THREE.FrontSide });
  const mallaExt = new THREE.Mesh(
    new THREE.TubeGeometry(curvaCompleta, 72, RADIO_TUBO, 24, false),
    matExterior
  );
  mallaExt.castShadow = true;
  mallaExt.receiveShadow = true;
  grupo.add(mallaExt);

  const matInterior = crearMaterialToon(PALETA_SIFON.pvcInterior, null, { side: THREE.BackSide });
  const mallaInt = new THREE.Mesh(
    new THREE.TubeGeometry(curvaCompleta, 72, RADIO_TUBO - 0.012, 24, false),
    matInterior
  );
  grupo.add(mallaInt);

  const matTuerca = crearMaterialToon(PALETA_SIFON.tuerca, null, { side: THREE.DoubleSide });
  const tuercaSup = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_TUBO * 1.28, RADIO_TUBO * 1.28, 0.095, 20),
    matTuerca
  );
  tuercaSup.position.set(X_DESAGUE, Y_FONDO_LAVABO - 0.06, 0);
  agregarAristasNegras(tuercaSup, { anguloUmbral: 28 });
  grupo.add(tuercaSup);

  const tuercaDer = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_TUBO * 1.28, RADIO_TUBO * 1.28, 0.095, 20),
    matTuerca
  );
  tuercaDer.rotation.z = Math.PI / 2;
  tuercaDer.position.set(0.68, Y_SALIDA_SIFON, 0);
  agregarAristasNegras(tuercaDer, { anguloUmbral: 28 });
  grupo.add(tuercaDer);

  const puntosAgua = [
    new THREE.Vector3(X_DESAGUE, 1.56, 0),
    new THREE.Vector3(X_DESAGUE, CENTRO_U_Y, 0),
  ];
  for (let i = 1; i <= 14; i++) {
    const ang = Math.PI + (i / 14) * Math.PI;
    puntosAgua.push(
      new THREE.Vector3(
        CENTRO_U_X + Math.cos(ang) * RADIO_U,
        CENTRO_U_Y + Math.sin(ang) * RADIO_U,
        0
      )
    );
  }
  puntosAgua.push(new THREE.Vector3(0.38, 1.48, 0));

  const curvaAgua = new THREE.CatmullRomCurve3(puntosAgua);
  const planoNivelAgua = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.42);
  const matAgua = crearMaterialToon(PALETA_SIFON.aguaProfunda, null, {
    side: THREE.DoubleSide,
    clippingPlanes: [planoNivelAgua],
  });
  const mallaAgua = new THREE.Mesh(
    new THREE.TubeGeometry(curvaAgua, 56, RADIO_AGUA, 20, false),
    matAgua
  );
  mallaAgua.userData.sinContorno = true;
  grupo.add(mallaAgua);

  // Meniscos brillantes con aro de reflejo superior para lectura líquida nítida
  const geoMenisco = new THREE.CylinderGeometry(RADIO_AGUA * 0.96, RADIO_AGUA * 0.96, 0.024, 18);
  const matMenisco = crearMaterialToon(PALETA_SIFON.aguaBrillo);
  const meniscoIzq = new THREE.Mesh(geoMenisco, matMenisco);
  const meniscoDer = new THREE.Mesh(geoMenisco, matMenisco);
  meniscoIzq.userData.sinContorno = true;
  meniscoDer.userData.sinContorno = true;
  grupo.add(meniscoIzq, meniscoDer);

  const materialesTubo = [matExterior, matInterior, matTuerca];

  function aplicarCorteFrontal(activo) {
    const plano = activo ? new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.003) : null;
    for (const m of materialesTubo) {
      m.clippingPlanes = plano ? [plano] : [];
      m.needsUpdate = true;
    }
  }

  function fijarNivelAgua(nivel0a1) {
    const n = Math.max(0, Math.min(1, nivel0a1));
    if (n <= 0.02) {
      mallaAgua.visible = false;
      meniscoIzq.visible = false;
      meniscoDer.visible = false;
      return;
    }
    mallaAgua.visible = true;
    const yNivel = 0.84 + n * (1.42 - 0.84);
    planoNivelAgua.constant = yNivel;

    const mostrarMeniscos = yNivel > 1.12;
    meniscoIzq.visible = mostrarMeniscos;
    meniscoDer.visible = mostrarMeniscos;
    if (mostrarMeniscos) {
      meniscoIzq.position.set(X_DESAGUE, yNivel, 0);
      meniscoDer.position.set(0.38, yNivel, 0);
    }
  }

  return {
    grupo,
    curvaCompleta,
    mallaAgua,
    aplicarCorteFrontal,
    fijarNivelAgua,
  };
}

/**
 * Crea la bajante vertical a la alcantarilla + el tubo de ventilación superior proporcionados.
 */
export function crearTuboVentilacion() {
  const grupo = new THREE.Group();
  grupo.name = 'tubo_ventilacion';

  const matPvc = crearMaterialToon(PALETA_SIFON.pvc, null, { side: THREE.DoubleSide });
  const matVent = crearMaterialToon(0xb8d4e8, null, { side: THREE.DoubleSide });
  const matTuerca = crearMaterialToon(PALETA_SIFON.tuerca);

  const bajante = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_TUBO * 1.05, RADIO_TUBO * 1.05, Y_SALIDA_SIFON - 0.064, 22),
    matPvc
  );
  bajante.position.set(X_BAJANTE, 0.064 + (Y_SALIDA_SIFON - 0.064) * 0.5, 0);
  bajante.castShadow = true;
  agregarAristasNegras(bajante, { anguloUmbral: 32 });
  grupo.add(bajante);

  const unionT = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_TUBO * 1.32, RADIO_TUBO * 1.32, 0.30, 20),
    matTuerca
  );
  unionT.position.set(X_BAJANTE, Y_SALIDA_SIFON, 0);
  agregarAristasNegras(unionT, { anguloUmbral: 28 });
  grupo.add(unionT);

  const tuboAire = new THREE.Group();
  tuboAire.name = 'rama_ventilacion';

  const alturaVent = 1.42;
  const cuerpoVent = new THREE.Mesh(
    new THREE.CylinderGeometry(RADIO_TUBO * 0.86, RADIO_TUBO * 0.86, alturaVent, 22),
    matVent
  );
  cuerpoVent.position.set(X_BAJANTE, Y_SALIDA_SIFON + 0.12 + alturaVent * 0.5, 0);
  cuerpoVent.castShadow = true;
  agregarAristasNegras(cuerpoVent, { anguloUmbral: 32 });
  tuboAire.add(cuerpoVent);

  const tapa = new THREE.Mesh(
    new THREE.ConeGeometry(0.20, 0.13, 20),
    crearMaterialToon(PALETA_SIFON.acentoAzul)
  );
  tapa.position.set(X_BAJANTE, Y_SALIDA_SIFON + 0.12 + alturaVent + 0.10, 0);
  agregarAristasNegras(tapa, { anguloUmbral: 30 });
  tuboAire.add(tapa);

  grupo.add(tuboAire);

  function aplicarCorteFrontal(activo) {
    const plano = activo ? new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.003) : null;
    for (const m of [matPvc, matVent, matTuerca]) {
      m.clippingPlanes = plano ? [plano] : [];
      m.needsUpdate = true;
    }
  }

  return { grupo, bajante, unionT, tuboAire, aplicarCorteFrontal };
}

/**
 * Crea un anillo dorado estilizado proporcionado para el mito del beat 3.
 */
export function crearAnilloOro() {
  const grupo = new THREE.Group();
  grupo.name = 'anillo_oro';

  const aro = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.022, 12, 24),
    crearMaterialToon(PALETA_SIFON.anilloOro)
  );
  aro.castShadow = true;
  grupo.add(aro);

  const gema = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.038, 0),
    crearMaterialToon(0x7dd3fc)
  );
  gema.position.set(0, 0.095, 0);
  agregarAristasNegras(gema, { anguloUmbral: 24 });
  grupo.add(gema);

  return { grupo };
}

/**
 * Sistema mejorado de gas tóxico cel-shaded: nubecitas orgánicas multi-lóbulo en 3 tonos de verde ácido
 * con rotación orgánica y compresión elástica al rebotar contra la barrera de agua.
 */
export function crearSistemaGas({ cantidad = 14, semilla = 777 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'sistema_gas';

  const rand = crearAleatorio(semilla);
  const geoMain = new THREE.SphereGeometry(0.056, 10, 8);
  const geoSub = new THREE.SphereGeometry(0.038, 8, 8);
  const matGas = crearMaterialToon(PALETA_SIFON.gas);
  const matNucleo = crearMaterialToon(PALETA_SIFON.gasNucleo);
  const matOsc = crearMaterialToon(PALETA_SIFON.gasOscuro);

  const particulas = [];
  for (let i = 0; i < cantidad; i++) {
    const nube = new THREE.Group();
    const l1 = new THREE.Mesh(geoMain, matGas);
    l1.userData.sinContorno = true;
    const l2 = new THREE.Mesh(geoSub, matNucleo);
    l2.position.set(0.036, 0.022, 0.014);
    l2.userData.sinContorno = true;
    const l3 = new THREE.Mesh(geoSub, matOsc);
    l3.position.set(-0.032, -0.020, -0.012);
    l3.userData.sinContorno = true;
    nube.add(l1, l2, l3);
    grupo.add(nube);

    particulas.push({
      malla: nube,
      fase: i / cantidad,
      desfaseX: (rand() - 0.5) * 0.05,
      desfaseZ: (rand() - 0.5) * 0.04,
      escalaBase: 0.78 + rand() * 0.42,
      velRot: (rand() > 0.5 ? 1 : -1) * (1.8 + rand() * 1.4),
    });
  }

  const curvaFuga = new THREE.CatmullRomCurve3([
    new THREE.Vector3(X_BAJANTE, 0.22, 0),
    new THREE.Vector3(X_BAJANTE, Y_SALIDA_SIFON, 0),
    new THREE.Vector3(0.55, Y_SALIDA_SIFON, 0),
    new THREE.Vector3(0.38, 1.24, 0),
    new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U, 0),
    new THREE.Vector3(X_DESAGUE, 1.24, 0),
    new THREE.Vector3(X_DESAGUE, Y_FONDO_LAVABO + 0.42, 0),
    new THREE.Vector3(X_DESAGUE + 0.14, Y_FONDO_LAVABO + 1.02, 0),
  ]);

  function actualizar(tGlobal, modo = 'subiendo_recto', intensidad = 1.0) {
    if (intensidad <= 0.02) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;

    for (let i = 0; i < particulas.length; i++) {
      const p = particulas[i];
      const u = (tGlobal * 0.44 + p.fase) % 1;
      p.malla.rotation.set(tGlobal * p.velRot * 0.4, tGlobal * p.velRot * 0.6, tGlobal * p.velRot);

      if (modo === 'subiendo_recto') {
        const y = 0.20 + u * 2.95;
        const dispersion = u > 0.72 ? (u - 0.72) * 2.6 : 0;
        const x =
          X_DESAGUE +
          p.desfaseX * (1 + dispersion * 3.0) +
          Math.sin(u * 10 + i) * (0.025 + dispersion * 0.18);
        const z = p.desfaseZ * (1 + dispersion * 2.0) + 0.03;
        p.malla.position.set(x, y, z);
        const env = Math.sin(u * Math.PI);
        const s = p.escalaBase * (0.65 + env * 0.75 + dispersion * 0.45) * intensidad;
        p.malla.scale.setScalar(Math.max(0.001, s));
      } else if (modo === 'bloqueado') {
        let x, y;
        let squashX = 1.0;
        let squashY = 1.0;
        if (u < 0.48) {
          const f = u / 0.48;
          x = X_BAJANTE + p.desfaseX * 0.35;
          y = 0.22 + f * (Y_SALIDA_SIFON - 0.22);
        } else if (u < 0.74) {
          const f = (u - 0.48) / 0.26;
          x = X_BAJANTE - f * (X_BAJANTE - 0.44);
          y = Y_SALIDA_SIFON - Math.pow(f, 2) * 0.08;
          if (f > 0.82) {
            squashX = 0.68;
            squashY = 1.32;
          }
        } else {
          const f = (u - 0.74) / 0.26;
          x = 0.44 + f * 0.36;
          y = Y_SALIDA_SIFON - 0.08 + Math.sin(f * Math.PI) * 0.09;
        }
        p.malla.position.set(x, y, 0.03 + p.desfaseZ * 0.3);
        const s = p.escalaBase * (u > 0.74 ? 1 - (u - 0.74) / 0.26 : 0.90) * intensidad;
        p.malla.scale.set(
          Math.max(0.001, s * squashX),
          Math.max(0.001, s * squashY),
          Math.max(0.001, s)
        );
      } else if (modo === 'fuga_seco') {
        const pt = curvaFuga.getPoint(u);
        p.malla.position.set(
          pt.x + p.desfaseX * 0.4,
          pt.y + Math.sin(u * 12 + i) * 0.025,
          0.03 + p.desfaseZ * 0.3
        );
        const env = Math.sin(u * Math.PI);
        p.malla.scale.setScalar(Math.max(0.001, p.escalaBase * (0.60 + env * 0.70) * intensidad));
      }
    }
  }

  return { grupo, actualizar };
}

/**
 * Nubecitas de evaporación subiendo desde la curva en U (beat 6).
 */
export function crearVaporEvaporacion({ cantidad = 9, semilla = 909 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'vapor_evaporacion';

  const rand = crearAleatorio(semilla);
  const geo = new THREE.SphereGeometry(0.065, 10, 8);
  const mat = crearMaterialToon(PALETA_SIFON.vapor);

  const gotas = [];
  for (let i = 0; i < cantidad; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.sinContorno = true;
    grupo.add(m);
    gotas.push({
      malla: m,
      fase: i / cantidad,
      xBase: i % 2 === 0 ? X_DESAGUE : 0.38,
      desfase: (rand() - 0.5) * 0.10,
    });
  }

  function actualizar(tGlobal, intensidad = 1.0) {
    if (intensidad <= 0.02) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    for (let i = 0; i < gotas.length; i++) {
      const g = gotas[i];
      const u = (tGlobal * 0.55 + g.fase) % 1;
      g.malla.position.set(
        g.xBase + g.desfase + Math.sin(u * 8 + i) * 0.04,
        1.15 + u * 0.85,
        0.10
      );
      const s = Math.sin(u * Math.PI) * 0.9 * intensidad;
      g.malla.scale.setScalar(Math.max(0.001, s));
    }
  }

  return { grupo, actualizar };
}
