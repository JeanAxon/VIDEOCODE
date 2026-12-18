import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearEngranaje } from '@libreria/mecanismos.js';
import { PALETA_CINTURON } from './paletaCinturon.js';
import { obtenerTexturasCinturon } from './texturasCinturon.js';

/**
 * Suelo mate limpio (sin ruido ni contornos Sobel) apoyado exactamente en y = 0.
 */
export function crearSueloMate(colorHex = PALETA_CINTURON.fondoVerdeMate) {
  const mat = crearMaterialToon(colorHex);
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), mat);
  plano.rotation.x = -Math.PI / 2;
  plano.position.y = 0;
  plano.receiveShadow = true;
  plano.userData.sinContorno = true;
  plano.name = 'suelo_mate_cinturon';
  return plano;
}

/**
 * Crea un maniquí articulado de pruebas de choque (crash-test dummy) sentado en un asiento
 * con torso/cabeza/brazos articulados por inercia y cinturón de seguridad diagonal real.
 */
function crearManiquiConAsiento(tex, { conVolante = false } = {}) {
  const grupo = new THREE.Group();

  const matAsiento = crearMaterialToon(0x4b5563);
  const matDummy = crearMaterialToon(0xf2c94c);
  const matMarca = crearMaterialToon(0x1f2937);
  const matCinta = crearMaterialToon(0xffffff, tex.cinta);

  // Asiento y respaldo apoyados en el piso del habitáculo (y = 0)
  const cojin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.40), matAsiento);
  cojin.position.set(0, 0.05, 0);
  agregarAristasNegras(cojin);
  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.56, 0.40), matAsiento);
  respaldo.position.set(-0.20, 0.34, 0);
  respaldo.rotation.z = 0.12;
  agregarAristasNegras(respaldo);
  const cabecera = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.22), matAsiento);
  cabecera.position.set(-0.24, 0.68, 0);
  agregarAristasNegras(cabecera);
  grupo.add(cojin, respaldo, cabecera);

  // Piernas flexionadas apoyadas en el cojín y piso
  const muslos = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.28), matDummy);
  muslos.position.set(0.10, 0.16, 0);
  agregarAristasNegras(muslos);
  const pantorrillas = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.26), matDummy);
  pantorrillas.position.set(0.28, 0.10, 0);
  agregarAristasNegras(pantorrillas);
  grupo.add(muslos, pantorrillas);

  // Pivote del torso (cintura en x = -0.04, y = 0.18) -> gira hacia adelante (+X = -rotation.z) por inercia
  const pivoteTorso = new THREE.Group();
  pivoteTorso.position.set(-0.04, 0.18, 0);
  grupo.add(pivoteTorso);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.30), matDummy);
  torso.position.set(0, 0.18, 0);
  agregarAristasNegras(torso);
  pivoteTorso.add(torso);

  // Marca de prueba de choque en el pecho
  const marcaPecho = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12), matMarca);
  marcaPecho.rotation.z = Math.PI / 2;
  marcaPecho.position.set(0.115, 0.22, 0);
  pivoteTorso.add(marcaPecho);

  // Pivote de cabeza (cuello en y = 0.38) -> sufre latigazo independiente al frenar
  const pivoteCabeza = new THREE.Group();
  pivoteCabeza.position.set(0, 0.38, 0);
  pivoteTorso.add(pivoteCabeza);

  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), matDummy);
  cabeza.position.set(0, 0.12, 0);
  agregarAristasNegras(cabeza, { umbralAngulo: 38 });
  const bandaCabeza = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.035, 16), matMarca);
  bandaCabeza.position.set(0, 0.12, 0);
  pivoteCabeza.add(cabeza, bandaCabeza);

  // Gorra deportiva cómica en el conductor (sale volando hacia el tablero al frenar sin seguro!)
  let gorra = null;
  if (conVolante) {
    gorra = new THREE.Group();
    const matGorra = crearMaterialToon(0x2563eb);
    const copaGorra = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), matGorra);
    const visera = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.16), matGorra);
    visera.position.set(0.11, 0.01, 0);
    gorra.add(copaGorra, visera);
    gorra.position.set(0, 0.19, 0);
    pivoteCabeza.add(gorra);
  }

  // Brazos pivoteando desde los hombros
  const pivoteBrazos = new THREE.Group();
  pivoteBrazos.position.set(0.04, 0.30, 0);
  pivoteTorso.add(pivoteBrazos);
  for (const lz of [-0.18, 0.18]) {
    const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.08), matDummy);
    brazo.position.set(0.16, -0.02, lz);
    agregarAristasNegras(brazo);
    pivoteBrazos.add(brazo);
  }

  // Cinta diagonal del cinturón de seguridad (anclada al pilar detrás del hombro y al frente del pecho)
  // Se calcula dinámicamente entre anclajePilar (-0.22, 0.56, -0.17) y anclajePecho (en el torso)
  const geoBanda = new THREE.BoxGeometry(0.035, 1.0, 0.065);
  const bandaCinturon = new THREE.Mesh(geoBanda, matCinta);
  bandaCinturon.userData.sinContorno = true;
  grupo.add(bandaCinturon);

  // Volante si es el conductor
  if (conVolante) {
    const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10), matAsiento);
    columna.rotation.z = 0.65;
    columna.position.set(0.46, 0.32, 0);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.024, 8, 18), matMarca);
    aro.rotation.y = Math.PI / 2;
    aro.rotation.x = 0.35;
    aro.position.set(0.34, 0.42, 0);
    grupo.add(columna, aro);
  }

  const pAnclajeHombro = new THREE.Vector3(-0.22, 0.56, -0.15);
  const pAnclajePecho = new THREE.Vector3();
  const dirTmp = new THREE.Vector3();
  const ejeY = new THREE.Vector3(0, 1, 0);

  function actualizarPose({
    inclinacionTorso = 0,
    latigazoCabeza = 0,
    giroCabezaY = 0,
    elevacionBrazos = 0,
    cinturonTenso = false,
    gorraVolando = 0,
  } = {}) {
    // inclinacionTorso > 0 inclina hacia adelante (+X -> rotation.z negativo)
    pivoteTorso.rotation.z = -inclinacionTorso;
    pivoteCabeza.rotation.z = -latigazoCabeza;
    pivoteCabeza.rotation.y = giroCabezaY;
    pivoteBrazos.rotation.z = elevacionBrazos;

    if (gorra) {
      const g = Math.max(0, Math.min(1, gorraVolando));
      gorra.position.set(g * 0.34, 0.19 + Math.sin(g * Math.PI) * 0.18 - g * 0.12, 0);
      gorra.rotation.z = -g * 0.85;
    }

    // Calcular punto de contacto real del cinturón sobre el pecho del maniquí
    const xPecho = -0.04 + Math.sin(inclinacionTorso) * 0.24 + Math.cos(inclinacionTorso) * 0.13;
    const yPecho = 0.18 + Math.cos(inclinacionTorso) * 0.24 - Math.sin(inclinacionTorso) * 0.13;
    pAnclajePecho.set(xPecho, yPecho, 0.15);

    dirTmp.subVectors(pAnclajePecho, pAnclajeHombro);
    const longitud = Math.max(0.15, dirTmp.length());
    bandaCinturon.position.copy(pAnclajeHombro).addScaledVector(dirTmp, 0.5);
    bandaCinturon.scale.set(1, longitud, cinturonTenso ? 1.25 : 1.0);
    bandaCinturon.quaternion.setFromUnitVectors(ejeY, dirTmp.normalize());
  }

  actualizarPose();
  return { grupo, actualizarPose };
}

/**
 * Construye una escena de auto ROJO transparente (vista rayos-X/cutaway) sobre carretera inclinable
 * para ver claramente en su interior a los dos maniquíes y el cinturón actuando en frenado real.
 */
export function crearEscenaAuto() {
  const tex = obtenerTexturasCinturon();
  const grupo = new THREE.Group();
  grupo.name = 'escena_auto_3d';

  // Pivote de rampa (se eleva exactamente sin(θ)*5.25 al inclinarse para que jamás se hunda bajo la pradera)
  const pivoteRampa = new THREE.Group();
  pivoteRampa.position.set(0, 0.25, 0);
  grupo.add(pivoteRampa);

  // Carretera sólida con textura de asfalto granulado apoyada exactamente sobre y = 0
  const matAsfalto = crearMaterialToon(0xffffff, tex.asfalto);
  const carretera = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.36, 3.2), matAsfalto);
  carretera.position.set(0, -0.07, 0);
  carretera.receiveShadow = true;
  carretera.castShadow = true;
  agregarAristasNegras(carretera);
  pivoteRampa.add(carretera);

  // Líneas discontinuas de la carretera
  const matLinea = crearMaterialToon(PALETA_CINTURON.lineaCarretera);
  for (let i = -3; i <= 3; i++) {
    const linea = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.03, 0.14), matLinea);
    linea.position.set(i * 1.45, 0.125, 0);
    linea.userData.sinContorno = true;
    pivoteRampa.add(linea);
  }

  // Auto ROJO con carrocería cutaway transparente para ver el interior y los maniquíes
  const grupoAuto = new THREE.Group();
  grupoAuto.position.set(0, 0.11, 0);
  pivoteRampa.add(grupoAuto);

  const pivoteCarroceria = new THREE.Group();
  pivoteCarroceria.position.set(0, 0.42, 0);
  grupoAuto.add(pivoteCarroceria);

  const matAutoSolido = crearMaterialToon(0xffffff, tex.auto);
  const matAutoTransp = crearMaterialToon(0xd9382e, null, {
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const matPisoAuto = crearMaterialToon(0x3f4852);
  const matVentanaTransp = crearMaterialToon(PALETA_CINTURON.autoVentana, null, {
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const matFaro = crearMaterialToon(0xffffff, tex.laton);
  const matFreno = crearMaterialToon(0xff3b30);

  // Piso sólido del habitáculo + cofre delantero + cajuela trasera sólidos en ROJO
  const pisoAuto = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.16, 1.44), matPisoAuto);
  pisoAuto.position.set(0, 0.02, 0);
  pisoAuto.castShadow = true;
  agregarAristasNegras(pisoAuto);
  pivoteCarroceria.add(pisoAuto);

  // Cofre delantero rojo sólido (x = +0.85..+1.65)
  const cofre = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.50, 1.44), matAutoSolido);
  cofre.position.set(1.22, 0.34, 0);
  cofre.castShadow = true;
  agregarAristasNegras(cofre);
  pivoteCarroceria.add(cofre);

  // Cajuela trasera roja sólida (x = -1.62..-1.05)
  const cajuela = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.50, 1.44), matAutoSolido);
  cajuela.position.set(-1.34, 0.34, 0);
  cajuela.castShadow = true;
  agregarAristasNegras(cajuela);
  pivoteCarroceria.add(cajuela);

  // Techo y pared trasera lejana (-Z) en rojo semitransparente + marco superior rojo para silueta inconfundible
  const paredLejana = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.48, 0.08), matAutoSolido);
  paredLejana.position.set(-0.12, 0.34, -0.68);
  pivoteCarroceria.add(paredLejana);

  const techo = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 1.36), matAutoSolido);
  techo.position.set(-0.18, 1.18, 0);
  techo.castShadow = true;
  agregarAristasNegras(techo);
  pivoteCarroceria.add(techo);

  // Pilares A, B y C en rojo sólido (enmarcan la cabina y dejan 100% visible el interior)
  for (const [px, rotZ] of [[0.66, 0.24], [-0.20, 0], [-1.02, -0.18]]) {
    for (const pz of [-0.64, 0.64]) {
      const pilar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.08), matAutoSolido);
      pilar.position.set(px, 0.88, pz);
      pilar.rotation.z = rotZ;
      agregarAristasNegras(pilar);
      pivoteCarroceria.add(pilar);
    }
  }

  // Puerta lateral cercana (+Z) y parabrisas en cristal/rojo transparente para efecto rayos-X real
  const puertaTransp = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.50, 0.05), matAutoTransp);
  puertaTransp.position.set(-0.12, 0.34, 0.70);
  puertaTransp.userData.sinContorno = true;
  pivoteCarroceria.add(puertaTransp);

  const parabrisas = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 1.24), matVentanaTransp);
  parabrisas.position.set(0.70, 0.88, 0);
  parabrisas.rotation.z = 0.24;
  parabrisas.userData.sinContorno = true;
  pivoteCarroceria.add(parabrisas);

  // Faros delanteros y luces de freno traseras apoyados al ras
  const faro = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.20, 1.16), matFaro);
  faro.position.set(1.66, 0.36, 0);
  pivoteCarroceria.add(faro);

  const luzFreno = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 1.18), matFreno);
  luzFreno.position.set(-1.66, 0.38, 0);
  pivoteCarroceria.add(luzFreno);

  // Interior: Dos maniquíes articulados con cinturón de seguridad (conductor adelante, pasajero atrás)
  const maniquiDelantero = crearManiquiConAsiento(tex, { conVolante: true });
  maniquiDelantero.grupo.position.set(0.18, 0.10, 0.16);
  pivoteCarroceria.add(maniquiDelantero.grupo);

  const maniquiTrasero = crearManiquiConAsiento(tex, { conVolante: false });
  maniquiTrasero.grupo.position.set(-0.62, 0.10, -0.18);
  pivoteCarroceria.add(maniquiTrasero.grupo);

  // Ejes reales + ruedas montadas en Z = ±0.92 (cero penetración con el chasis Z = ±0.72!)
  const matLlanta = crearMaterialToon(PALETA_CINTURON.llantaGris);
  const matRin = crearMaterialToon(0xffffff, tex.acero);
  for (const xEje of [-0.95, 0.95]) {
    const ejeR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.84, 10), matRin);
    ejeR.rotation.x = Math.PI / 2;
    ejeR.position.set(xEje, 0.36, 0);
    grupoAuto.add(ejeR);
  }
  const ruedas = [];
  const posicionesRuedas = [
    [-0.95, 0.36, 0.92],
    [0.95, 0.36, 0.92],
    [-0.95, 0.36, -0.92],
    [0.95, 0.36, -0.92],
  ];
  for (const [rx, ry, rz] of posicionesRuedas) {
    const rueda = new THREE.Group();
    const llanta = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 20), matLlanta);
    llanta.rotation.x = Math.PI / 2;
    llanta.castShadow = true;
    agregarAristasNegras(llanta);
    const rin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12), matRin);
    rin.rotation.x = Math.PI / 2;
    rueda.add(llanta, rin);
    rueda.position.set(rx, ry, rz);
    grupoAuto.add(rueda);
    ruedas.push(rueda);
  }

  // Indicador de péndulo de inercia montado visible encima del techo
  const cajaIndicador = new THREE.Group();
  cajaIndicador.position.set(-0.18, 1.92, 0);
  const marcoInd = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.055, 10, 28),
    crearMaterialToon(PALETA_CINTURON.carcasaPizarra)
  );
  agregarAristasNegras(marcoInd, { umbralAngulo: 34 });
  cajaIndicador.add(marcoInd);

  const pivoteMiniPendulo = new THREE.Group();
  pivoteMiniPendulo.position.set(0, -0.20, 0);
  const miniBola = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 20, 16),
    crearMaterialToon(0xffffff, tex.laton)
  );
  miniBola.position.set(0, 0.20, 0);
  agregarAristasNegras(miniBola, { umbralAngulo: 38 });
  const miniPalanca = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.30, 0.08),
    crearMaterialToon(PALETA_CINTURON.unaRoja)
  );
  miniPalanca.position.set(0, 0.42, 0);
  pivoteMiniPendulo.add(miniBola, miniPalanca);
  cajaIndicador.add(pivoteMiniPendulo);
  pivoteCarroceria.add(cajaIndicador);

  function fijarEstado({
    xAuto = 0,
    inclinacionRampa = 0,
    cabeceoAuto = 0,
    compresionSuspension = 0,
    anguloRuedas = null,
    anguloPendulo = 0,
    mostrarIndicador = true,
    inclinacionManiquies = 0,
    latigazoCabeza = 0,
    giroCabezaY = 0,
    elevacionBrazos = 0,
    cinturonTenso = false,
    gorraVolando = 0,
  } = {}) {
    pivoteRampa.rotation.z = inclinacionRampa;
    pivoteRampa.position.y = 0.25 + Math.abs(Math.sin(inclinacionRampa)) * 5.25;
    grupoAuto.position.x = xAuto;
    pivoteCarroceria.position.y = 0.42 - compresionSuspension;
    pivoteCarroceria.rotation.z = cabeceoAuto;
    const rotRuedas = anguloRuedas !== null ? anguloRuedas : -xAuto / 0.36;
    for (const r of ruedas) r.rotation.z = rotRuedas;
    cajaIndicador.visible = mostrarIndicador;
    pivoteMiniPendulo.rotation.z = anguloPendulo;

    maniquiDelantero.actualizarPose({
      inclinacionTorso: inclinacionManiquies,
      latigazoCabeza,
      giroCabezaY,
      elevacionBrazos,
      cinturonTenso,
      gorraVolando,
    });
    maniquiTrasero.actualizarPose({
      inclinacionTorso: inclinacionManiquies * 0.92,
      latigazoCabeza: latigazoCabeza * 0.92,
      giroCabezaY: giroCabezaY * 0.5,
      elevacionBrazos: elevacionBrazos * 0.85,
      cinturonTenso,
    });
  }

  return {
    grupo,
    pivoteRampa,
    grupoAuto,
    fijarEstado,
  };
}

/**
 * Construye los props de desmontaje del mito (chip electrónico y batería de auto con X roja).
 */
export function crearMitoElectrico() {
  const tex = obtenerTexturasCinturon();
  const grupo = new THREE.Group();
  grupo.name = 'mito_electrico_3d';

  // 1. Placa de circuito + chip con textura PCB real de pistas de cobre
  const grupoChip = new THREE.Group();
  const matPlaca = crearMaterialToon(0xffffff, tex.pcb);
  const matChip = crearMaterialToon(0xffffff, tex.plastico);
  const matPin = crearMaterialToon(0xffffff, tex.acero);

  const placa = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 2.0), matPlaca);
  placa.position.set(0, 0.09, 0);
  placa.castShadow = true;
  agregarAristasNegras(placa);
  grupoChip.add(placa);

  const chip = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 1.05), matChip);
  chip.position.set(0, 0.30, 0);
  chip.castShadow = true;
  agregarAristasNegras(chip);
  grupoChip.add(chip);

  for (let i = -2; i <= 2; i++) {
    const pinIzq = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.09), matPin);
    pinIzq.position.set(-0.62, 0.24, i * 0.19);
    const pinDer = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.09), matPin);
    pinDer.position.set(0.62, 0.24, i * 0.19);
    grupoChip.add(pinIzq, pinDer);
  }

  // 2. Batería de auto 12V con carcasa ABS texturizada
  const grupoBateria = new THREE.Group();
  const matBat = crearMaterialToon(0xffffff, tex.plastico);
  const matTapaBat = crearMaterialToon(0xffffff, tex.plasticoInt);
  const cuerpoBat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 1.35), matBat);
  cuerpoBat.position.set(0, 0.675, 0);
  cuerpoBat.castShadow = true;
  agregarAristasNegras(cuerpoBat);
  const tapaBat = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.22, 1.42), matTapaBat);
  tapaBat.position.set(0, 1.42, 0);
  agregarAristasNegras(tapaBat);
  const bornePos = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.26, 14),
    crearMaterialToon(PALETA_CINTURON.unaRoja)
  );
  bornePos.position.set(-0.62, 1.64, 0);
  agregarAristasNegras(bornePos);
  const borneNeg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.26, 14),
    crearMaterialToon(PALETA_CINTURON.resorteAzul)
  );
  borneNeg.position.set(0.62, 1.64, 0);
  agregarAristasNegras(borneNeg);
  grupoBateria.add(cuerpoBat, tapaBat, bornePos, borneNeg);

  // 3. Cruz roja 3D de negación ("NO usa esto")
  const cruzRoja = new THREE.Group();
  const matRojo = crearMaterialToon(PALETA_CINTURON.unaRoja);
  const barraA = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 0.22), matRojo);
  barraA.rotation.z = Math.PI / 4;
  agregarAristasNegras(barraA);
  const barraB = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 0.22), matRojo);
  barraB.rotation.z = -Math.PI / 4;
  agregarAristasNegras(barraB);
  cruzRoja.add(barraA, barraB);
  cruzRoja.position.set(0, 1.15, 0.95);

  grupo.add(grupoChip, grupoBateria, cruzRoja);

  return {
    grupo,
    grupoChip,
    grupoBateria,
    cruzRoja,
  };
}

/**
 * Crea 3 mecanismos cotidianos hermanos que usan el mismo trinquete (Beat 21):
 * carrete de cable, malacate de rescate y freno de línea de vida.
 */
export function crearPrimosMecanicos() {
  const grupo = new THREE.Group();
  grupo.name = 'primos_mecanicos_3d';

  const posiciones = [-2.0, 0, 2.0];
  const colores = [
    PALETA_CINTURON.resorteAzul,
    PALETA_CINTURON.cintaAmbar,
    PALETA_CINTURON.centrifugoVerde,
  ];
  const items = [];

  for (let i = 0; i < 3; i++) {
    const item = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.22, 1.25),
      crearMaterialToon(PALETA_CINTURON.pedestalClaro)
    );
    base.position.y = 0.11;
    base.castShadow = true;
    agregarAristasNegras(base);
    item.add(base);

    const engrane = crearEngranaje({
      dientes: 10,
      radioPrimitivo: 0.48,
      alturaDiente: 0.12,
      grosor: 0.22,
      colorHex: colores[i],
      colorEje: PALETA_CINTURON.aceroMedio,
      nombre: `primo_engrane_${i}`,
    });
    engrane.grupo.position.set(0, 0.95, 0);
    item.add(engrane.grupo);

    // Uñita roja en cada uno
    const una = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.42, 0.18),
      crearMaterialToon(PALETA_CINTURON.unaRoja)
    );
    una.position.set(0.45, 0.56, 0.08);
    una.rotation.z = 0.48;
    agregarAristasNegras(una);
    item.add(una);

    item.position.set(posiciones[i], 0, 0);
    grupo.add(item);
    items.push({ item, engrane, una });
  }

  return { grupo, items };
}
