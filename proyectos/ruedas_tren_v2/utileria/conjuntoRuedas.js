import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { PALETA_TREN, TROCHA, ALTURA_TOPE_RIEL } from './entornoFerroviario.js';

const RADIO_RUEDA_BASE = 0.62;
const ANCHO_BANDA = 0.34;
const ALTURA_PESTANA = 0.14;
const GROSOR_PESTANA = 0.065;

/**
 * Crea una rueda ferroviaria individual orientada con su eje a lo largo de X.
 * @param {object} opciones
 * @param {'izq'|'der'} [opciones.lado='der'] Lado del eje (-X = izq, +X = der).
 * @param {'conica'|'cilindrica'|'bala'} [opciones.tipo='conica'] Perfil de rodadura.
 * @param {number} [opciones.colorAcero=PALETA_TREN.acero]
 */
function crearRuedaTren({
  lado = 'der',
  tipo = 'conica',
  colorAcero = PALETA_TREN.acero,
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = `rueda_${tipo}_${lado}`;

  // Caída cónica exagerada ligeramente para máxima lectura en cámara ortográfica 9:16
  // (conica 1:20 -> pendiente visual clara; bala 1:40 -> mitad de pendiente; cilindrica -> 0)
  const deltaRadio =
    tipo === 'cilindrica' ? 0.0 : tipo === 'bala' ? 0.032 : 0.072;

  const rInt = RADIO_RUEDA_BASE + deltaRadio * 0.5; // lado interior (junto a la pestaña)
  const rExt = RADIO_RUEDA_BASE - deltaRadio * 0.5; // lado exterior
  const rPestana = rInt + ALTURA_PESTANA;
  const mitad = ANCHO_BANDA * 0.5;

  // Perfil para LatheGeometry (gira alrededor de Y; luego rotamos Z +-90° para alinear con X)
  // y en Lathe: negativo = lado interior (hacia centro del eje), positivo = lado exterior
  const puntosPerfil = [
    new THREE.Vector2(0.14, -mitad - GROSOR_PESTANA),
    new THREE.Vector2(rInt * 0.72, -mitad - GROSOR_PESTANA),
    new THREE.Vector2(rInt * 0.72, -mitad - GROSOR_PESTANA * 0.4),
    new THREE.Vector2(rInt, -mitad - GROSOR_PESTANA),
    // Pestaña vertical interior
    new THREE.Vector2(rPestana, -mitad - GROSOR_PESTANA * 0.75),
    new THREE.Vector2(rPestana, -mitad - GROSOR_PESTANA * 0.2),
    new THREE.Vector2(rInt, -mitad),
    // Banda de rodadura cónica (o plana si cilíndrica)
    new THREE.Vector2(rExt, mitad),
    // Cara exterior con rebaje técnico del alma
    new THREE.Vector2(rExt * 0.78, mitad),
    new THREE.Vector2(rExt * 0.78, mitad * 0.45),
    new THREE.Vector2(0.24, mitad * 0.45),
    new THREE.Vector2(0.24, mitad * 0.9),
    new THREE.Vector2(0.14, mitad * 0.9),
  ];

  const geoRueda = new THREE.LatheGeometry(puntosPerfil, 40);
  // Alinear eje Y de Lathe con +X (lado derecho) o -X (lado izquierdo)
  if (lado === 'der') {
    geoRueda.rotateZ(-Math.PI / 2);
  } else {
    geoRueda.rotateZ(Math.PI / 2);
  }

  const matCuerpo = crearMaterialToon(colorAcero);
  const mallaCuerpo = new THREE.Mesh(geoRueda, matCuerpo);
  mallaCuerpo.name = `cuerpo_${lado}`;
  mallaCuerpo.castShadow = true;
  mallaCuerpo.receiveShadow = true;
  agregarAristasNegras(mallaCuerpo, { anguloUmbral: 26 });
  grupo.add(mallaCuerpo);

  // Aro independiente para resaltar la pestaña (en acero por defecto o rojo alerta #E5392E)
  const geoPestanaAro = new THREE.CylinderGeometry(
    rPestana + 0.004,
    rPestana + 0.004,
    GROSOR_PESTANA * 0.85,
    36,
    1,
    false
  );
  geoPestanaAro.rotateZ(Math.PI / 2);
  const xPestana =
    lado === 'der'
      ? -mitad - GROSOR_PESTANA * 0.5
      : mitad + GROSOR_PESTANA * 0.5;
  geoPestanaAro.translate(xPestana, 0, 0);

  const matPestana = crearMaterialToon(PALETA_TREN.aceroClaro);
  const mallaPestana = new THREE.Mesh(geoPestanaAro, matPestana);
  mallaPestana.name = `pestana_${lado}`;
  mallaPestana.castShadow = true;
  agregarAristasNegras(mallaPestana, { anguloUmbral: 28 });
  grupo.add(mallaPestana);

  // Franja blanca radial de referencia para percibir claramente las revoluciones (ω)
  const geoMarca = new THREE.BoxGeometry(0.03, rExt * 0.62, 0.075);
  const matMarca = crearMaterialToon(PALETA_TREN.blanco);
  const marca = new THREE.Mesh(geoMarca, matMarca);
  const xMarca = lado === 'der' ? mitad + 0.015 : -mitad - 0.015;
  marca.position.set(xMarca, rExt * 0.34, 0);
  marca.userData.sinContorno = true;
  grupo.add(marca);

  // Segunda marca opuesta pequeña en azul técnico para contraste de giro
  const geoMarca2 = new THREE.BoxGeometry(0.03, rExt * 0.25, 0.06);
  const matMarca2 = crearMaterialToon(PALETA_TREN.acentoAzul);
  const marca2 = new THREE.Mesh(geoMarca2, matMarca2);
  marca2.position.set(xMarca, -rExt * 0.45, 0);
  marca2.userData.sinContorno = true;
  grupo.add(marca2);

  function resaltarPestana(enAlerta) {
    matPestana.color.setHex(enAlerta ? PALETA_TREN.alertaRojo : PALETA_TREN.aceroClaro);
  }

  function fijarColorCuerpo(hex) {
    matCuerpo.color.setHex(hex);
  }

  return {
    grupo,
    mallaCuerpo,
    mallaPestana,
    matCuerpo,
    matPestana,
    resaltarPestana,
    fijarColorCuerpo,
  };
}

/**
 * Crea un par montado completo (rueda izquierda + eje sólido + rueda derecha)
 * con soporte para:
 * - ensamblaje/desensamblaje axial (separación de ruedas y eje),
 * - intercambio de tipo de rueda (cónica 1:20, cilíndrica plana, tren bala 1:40),
 * - aplicación de plano de corte transversal `crearPlanoCorte()` sin contornos fantasma.
 */
export function crearParMontado({ tipo = 'conica' } = {}) {
  const grupo = new THREE.Group();
  grupo.name = `par_montado_${tipo}`;

  // Pivote interno que gira en X (rodadura)
  const pivoteGiro = new THREE.Group();
  pivoteGiro.name = 'pivote_giro';
  grupo.add(pivoteGiro);

  // Eje sólido central
  const largoEje = TROCHA + 0.56;
  const geoEje = new THREE.CylinderGeometry(0.135, 0.135, largoEje, 24);
  geoEje.rotateZ(Math.PI / 2);
  const matEje = crearMaterialToon(PALETA_TREN.aceroOscuro);
  const eje = new THREE.Mesh(geoEje, matEje);
  eje.name = 'eje_solido';
  eje.castShadow = true;
  eje.receiveShadow = true;
  agregarAristasNegras(eje, { anguloUmbral: 28 });
  pivoteGiro.add(eje);

  // Collarines de soldadura en las uniones eje-rueda
  const geoCollar = new THREE.CylinderGeometry(0.20, 0.20, 0.12, 20);
  geoCollar.rotateZ(Math.PI / 2);
  const matCollar = crearMaterialToon(PALETA_TREN.aceroClaro);
  const collarIzq = new THREE.Mesh(geoCollar, matCollar);
  collarIzq.position.x = -TROCHA * 0.5 + 0.22;
  const collarDer = new THREE.Mesh(geoCollar, matCollar);
  collarDer.position.x = TROCHA * 0.5 - 0.22;
  pivoteGiro.add(collarIzq, collarDer);

  // Ruedas izquierda y derecha
  const ruedaIzq = crearRuedaTren({ lado: 'izq', tipo });
  const ruedaDer = crearRuedaTren({ lado: 'der', tipo });
  ruedaIzq.grupo.position.x = -TROCHA * 0.5;
  ruedaDer.grupo.position.x = TROCHA * 0.5;
  pivoteGiro.add(ruedaIzq.grupo, ruedaDer.grupo);

  // Posición base Y para apoyar la banda de rodadura justo sobre la cabeza del riel
  const alturaCentroY = ALTURA_TOPE_RIEL + RADIO_RUEDA_BASE;
  grupo.position.y = alturaCentroY;

  /**
   * Separa o ensambla axialmente las ruedas respecto al eje (0 = ensamblado, >0 = explosión).
   */
  function fijarSeparacionAxial(sep = 0) {
    ruedaIzq.grupo.position.x = -TROCHA * 0.5 - sep;
    ruedaDer.grupo.position.x = TROCHA * 0.5 + sep;
  }

  /**
   * Rota el eje y ambas ruedas solidariamente (en radianes).
   */
  function girar(anguloRad) {
    pivoteGiro.rotation.x = anguloRad;
  }

  /**
   * Aplica o limpia un `THREE.Plane` (de `crearPlanoCorte`) a todas las mallas y aristas
   * del par montado. Desactiva el shader de silueta en las mallas cortadas para evitar
   * contornos fantasma de la parte recortada, manteniendo las aristas `EdgesGeometry` cortadas.
   */
  function aplicarPlanoCorte(plano) {
    const planes = plano ? [plano] : [];
    const cortado = Boolean(plano);
    grupo.traverse((obj) => {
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
    eje,
    ruedaIzq,
    ruedaDer,
    alturaCentroY,
    fijarSeparacionAxial,
    girar,
    aplicarPlanoCorte,
    resaltarPestanas,
    fijarColorRuedas,
  };
}

/**
 * Crea la analogía de los dos vasos de cartón cónicos pegados por la base (beat 07).
 * Soporta separación axial y corte transversal `crearPlanoCorte()`.
 */
export function crearVasosCarton() {
  const grupo = new THREE.Group();
  grupo.name = 'vasos_carton';

  const pivote = new THREE.Group();
  grupo.add(pivote);

  // Vaso cono truncado (base más grande en el centro x=0, boca más chica afuera)
  // Nota: como las ruedas de tren son más anchas por dentro y más angostas por fuera,
  // dos vasos unidos por la boca ancha (el centro tiene radio mayor) replican la conicidad 1:20!
  const rCentro = 0.56;
  const rExterno = 0.36;
  const largoVaso = 0.92;

  const matCarton = crearMaterialToon(PALETA_TREN.cartonVaso);
  const matFranja = crearMaterialToon(PALETA_TREN.cartonFranja);
  const matCinta = crearMaterialToon(PALETA_TREN.alertaRojo);

  function crearUnVaso(signo) {
    const g = new THREE.Group();
    // CylinderGeometry(radioTop, radioBottom, altura)
    const geo = new THREE.CylinderGeometry(rExterno, rCentro, largoVaso, 32, 1, false);
    geo.rotateZ(signo > 0 ? -Math.PI / 2 : Math.PI / 2);
    geo.translate(signo * largoVaso * 0.5, 0, 0);
    const malla = new THREE.Mesh(geo, matCarton);
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 28 });
    g.add(malla);

    // Franja azul decorativa
    const geoF = new THREE.CylinderGeometry(
      rExterno + (rCentro - rExterno) * 0.42 + 0.005,
      rExterno + (rCentro - rExterno) * 0.58 + 0.005,
      0.16,
      32
    );
    geoF.rotateZ(signo > 0 ? -Math.PI / 2 : Math.PI / 2);
    geoF.translate(signo * largoVaso * 0.5, 0, 0);
    const franja = new THREE.Mesh(geoF, matFranja);
    g.add(franja);
    return g;
  }

  const vasoIzq = crearUnVaso(-1);
  const vasoDer = crearUnVaso(1);
  pivote.add(vasoIzq, vasoDer);

  // Cinta adhesiva roja en la unión central
  const geoCinta = new THREE.CylinderGeometry(rCentro + 0.012, rCentro + 0.012, 0.14, 32);
  geoCinta.rotateZ(Math.PI / 2);
  const cinta = new THREE.Mesh(geoCinta, matCinta);
  pivote.add(cinta);

  grupo.position.y = rCentro;

  function fijarSeparacion(sep = 0) {
    vasoIzq.position.x = -sep;
    vasoDer.position.x = sep;
    cinta.visible = sep < 0.08;
  }

  function aplicarPlanoCorte(plano) {
    const planes = plano ? [plano] : [];
    const cortado = Boolean(plano);
    grupo.traverse((obj) => {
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
  }

  return {
    grupo,
    pivote,
    vasoIzq,
    vasoDer,
    cinta,
    rCentro,
    fijarSeparacion,
    aplicarPlanoCorte,
  };
}

/**
 * Crea una plataforma ferroviaria estilizada (bogie + cubierta de madera/acero)
 * que se apoya sobre dos pares montados para beats 22–24 (incluye espacio para personajeBailando).
 */
export function crearPlataformaVagon() {
  const grupo = new THREE.Group();
  grupo.name = 'plataforma_vagon';

  const parDelantero = crearParMontado({ tipo: 'conica' });
  parDelantero.grupo.position.z = 1.55;
  const parTrasero = crearParMontado({ tipo: 'conica' });
  parTrasero.grupo.position.z = -1.55;
  grupo.add(parDelantero.grupo, parTrasero.grupo);

  // Bastidor de acero lateral
  const matBastidor = crearMaterialToon(PALETA_TREN.aceroOscuro);
  const geoViga = new THREE.BoxGeometry(0.18, 0.22, 4.4);
  const vigaIzq = new THREE.Mesh(geoViga, matBastidor);
  vigaIzq.position.set(-TROCHA * 0.5 - 0.14, parDelantero.alturaCentroY + 0.14, 0);
  vigaIzq.castShadow = true;
  agregarAristasNegras(vigaIzq, { anguloUmbral: 28 });

  const vigaDer = new THREE.Mesh(geoViga, matBastidor);
  vigaDer.position.set(TROCHA * 0.5 + 0.14, parDelantero.alturaCentroY + 0.14, 0);
  vigaDer.castShadow = true;
  agregarAristasNegras(vigaDer, { anguloUmbral: 28 });

  // Plataforma superior clara con franja azul técnica
  const matCubierta = crearMaterialToon(PALETA_TREN.maderaClara);
  const geoCubierta = new THREE.BoxGeometry(2.65, 0.18, 4.65);
  const cubierta = new THREE.Mesh(geoCubierta, matCubierta);
  const alturaSuperficie = parDelantero.alturaCentroY + 0.34;
  cubierta.position.set(0, alturaSuperficie - 0.09, 0);
  cubierta.castShadow = true;
  cubierta.receiveShadow = true;
  agregarAristasNegras(cubierta, { anguloUmbral: 28 });

  const matBanda = crearMaterialToon(PALETA_TREN.acentoAzul);
  const geoBanda = new THREE.BoxGeometry(2.70, 0.06, 4.70);
  const banda = new THREE.Mesh(geoBanda, matBanda);
  banda.position.set(0, alturaSuperficie - 0.16, 0);

  grupo.add(vigaIzq, vigaDer, cubierta, banda);

  function girarRuedas(anguloRad) {
    parDelantero.girar(anguloRad);
    parTrasero.girar(anguloRad);
  }

  return {
    grupo,
    parDelantero,
    parTrasero,
    alturaSuperficie,
    girarRuedas,
  };
}
