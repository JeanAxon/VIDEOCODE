// Pieza heroica 5: lampara_hendidura_consultorio — Biomicroscopio / lámpara de hendidura oftalmológica
// apoyada sobre mesa de consultorio: arco de paciente (apoyafrente + mentonera despejados), cabezal binocular óptico,
// torre vertical de iluminación pivotada alrededor del eje ocular, haz luminoso de hendidura visible y joystick ergonómico.
// Escala métrica real (1 u = 1 m): superficie de mesa en y = 0, altura total ~0.55 m.
import * as THREE from 'three';
import { V3, lim, mez, mate, metal, malla, caja, bola, cilindro, tubo, sombraApoyo } from './malla.js';

/** Construye la lámpara de hendidura oftalmológica (biomicroscopio) sobre mesa clínica. */
export function crearLamparaHendidura({
  conMesa = true,
  escala = 1,
} = {}) {
  const grupo = new THREE.Group();
  grupo.scale.setScalar(escala);

  const matBlanco = mate('#f2f4f6', { roughness: 0.30, clearcoat: 0.42, clearcoatRoughness: 0.24 });
  const matGrisClaro = mate('#d2dbe1', { roughness: 0.38, clearcoat: 0.25 });
  const matGrafito = mate('#242a32', { roughness: 0.44, clearcoat: 0.18 });
  const matGoma = mate('#181c22', { roughness: 0.78 });
  const matAcento = mate('#1c7ca4', { roughness: 0.32, clearcoat: 0.45 });
  const matAluminio = metal('#ced8de', 0.26, 0.86);
  const matCromo = metal('#e4ecef', 0.14, 0.94);
  const matLente = new THREE.MeshPhysicalMaterial({
    color: '#1b496e',
    roughness: 0.04,
    metalness: 0.15,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
  });

  // 1. Mesa clínica de apoyo (y = 0)
  if (conMesa) {
    const mesa = caja(1.08, 0.044, 0.74, mate('#e8eef2', { roughness: 0.40, clearcoat: 0.20 }), 0, -0.022, 0.02, 0.012);
    const cantoMesa = caja(1.084, 0.012, 0.744, matGrisClaro, 0, -0.036, 0.02, 0.004);
    const pata = cilindro(0.055, 0.062, 0.55, matGrisClaro, 0, -0.315, -0.02, 32);
    grupo.add(mesa, cantoMesa, pata);

    const so = sombraApoyo(0.33, 0.42);
    so.position.set(0, 0.001, 0.02);
    so.scale.set(1.05, 0.95, 1);
    grupo.add(so);
  }

  // 2. Placa base deslizante de metal + rieles
  const placa = caja(0.36, 0.016, 0.40, matAluminio, 0, 0.008, 0.015, 0.006);
  const carrilI = cilindro(0.009, 0.009, 0.35, matCromo, -0.155, 0.018, 0.015, 20);
  carrilI.rotation.x = Math.PI / 2;
  const carrilD = cilindro(0.009, 0.009, 0.35, matCromo, 0.155, 0.018, 0.015, 20);
  carrilD.rotation.x = Math.PI / 2;
  grupo.add(placa, carrilI, carrilD);

  // 3. Arco de apoyo del paciente (parte trasera -Z: columnas gemelas, apoyafrente curvo y mentonera ergonómica)
  const arcoPaciente = new THREE.Group();
  arcoPaciente.position.set(0, 0.016, -0.155);
  grupo.add(arcoPaciente);

  arcoPaciente.add(caja(0.31, 0.024, 0.042, matGrisClaro, 0, 0.012, 0, 0.008));

  for (const s of [-1, 1]) {
    arcoPaciente.add(cilindro(0.010, 0.010, 0.41, matAluminio, s * 0.135, 0.215, 0, 28));
    arcoPaciente.add(cilindro(0.016, 0.018, 0.028, matBlanco, s * 0.135, 0.026, 0, 24));
    arcoPaciente.add(cilindro(0.013, 0.013, 0.018, matGrafito, s * 0.135, 0.300, 0, 24));
    const manija = tubo(
      [V3(s * 0.135, 0.125, 0), V3(s * 0.195, 0.125, -0.01), V3(s * 0.205, 0.118, -0.015)],
      [0.007, 0.009, 0.0085],
      matGoma,
      12,
      12
    );
    arcoPaciente.add(manija);
  }

  // Arco superior + apoyafrente curvo acolchado ADHERIDO AL ARCO (sin escalado desplazado en Y)
  const arcoSup = tubo(
    [
      V3(-0.135, 0.415, 0),
      V3(-0.118, 0.445, 0.022),
      V3(0, 0.456, 0.042),
      V3(0.118, 0.445, 0.022),
      V3(0.135, 0.415, 0),
    ],
    [0.010, 0.011, 0.012, 0.011, 0.010],
    matBlanco,
    28,
    14
  );
  const grupoBandaFrente = new THREE.Group();
  grupoBandaFrente.position.set(0, 0.446, 0.038);
  const bandaFrente = tubo(
    [
      V3(-0.088, -0.008, -0.016),
      V3(-0.045, -0.001, 0.002),
      V3(0, 0.001, 0.007),
      V3(0.045, -0.001, 0.002),
      V3(0.088, -0.008, -0.016),
    ],
    [0.011, 0.016, 0.017, 0.016, 0.011],
    matGrafito,
    24,
    14
  );
  bandaFrente.scale.set(1, 1.28, 0.72);
  grupoBandaFrente.add(bandaFrente);
  arcoPaciente.add(arcoSup, grupoBandaFrente);

  // Mentonera cóncava ergonómica + rueda de ajuste de altura
  const posteMenton = cilindro(0.0085, 0.0085, 0.155, matCromo, 0, 0.085, 0.015, 22);
  const ruedaAjuste = cilindro(0.023, 0.023, 0.016, matGrafito, 0, 0.056, 0.015, 32);
  const soporteMenton = caja(0.086, 0.014, 0.042, matBlanco, 0, 0.152, 0.016, 0.006);
  const geoMenton = new THREE.SphereGeometry(0.056, 32, 22, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.46);
  const copaMenton = malla(geoMenton, mate('#2c343f', { roughness: 0.48, clearcoat: 0.22, side: THREE.DoubleSide }), 0, 0.194, 0.022);
  copaMenton.scale.set(1.18, 0.72, 0.85);
  const labioMenton = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0065, 10, 32), mate('#2c343f', { roughness: 0.45 }));
  labioMenton.rotation.x = Math.PI / 2;
  labioMenton.scale.set(1.18, 0.85, 1);
  labioMenton.position.set(0, 0.190, 0.022);
  arcoPaciente.add(posteMenton, ruedaAjuste, soporteMenton, copaMenton, labioMenton);

  // 4. Carro deslizante central móvil (lado doctor +Z)
  const carro = new THREE.Group();
  carro.position.set(0, 0.016, 0.065);
  grupo.add(carro);

  const baseCarro = caja(0.24, 0.058, 0.24, matBlanco, 0, 0.032, 0, 0.018);
  const bandaBase = caja(0.244, 0.014, 0.244, matAcento, 0, 0.016, 0, 0.005);
  const perillaPotencia = cilindro(0.016, 0.018, 0.020, matGrafito, 0.128, 0.034, 0.055, 24);
  perillaPotencia.rotation.z = Math.PI / 2;
  const ledVerde = bola(0.0045, new THREE.MeshBasicMaterial({ color: '#39f29a' }), 0.088, 0.044, 0.121);
  carro.add(baseCarro, bandaBase, perillaPotencia, ledVerde);

  const pivoteCentral = cilindro(0.038, 0.046, 0.055, matAluminio, 0, 0.086, -0.025, 36);
  const anilloPivote = cilindro(0.042, 0.042, 0.014, matGrafito, 0, 0.114, -0.025, 36);
  carro.add(pivoteCentral, anilloPivote);

  // Joystick ergonómico negro en el frente del carro (+Z)
  const joystick = new THREE.Group();
  joystick.position.set(0, 0.060, 0.095);
  const fuelle = cilindro(0.012, 0.026, 0.030, matGoma, 0, 0.015, 0, 24);
  const vastago = cilindro(0.006, 0.007, 0.055, matCromo, 0, 0.048, 0, 18);
  const perfilMango = [
    [0.008, 0.068],
    [0.013, 0.082],
    [0.017, 0.112],
    [0.016, 0.140],
    [0.011, 0.156],
    [0.000, 0.160],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const mango = malla(new THREE.LatheGeometry(perfilMango, 28), matGrafito);
  const botonJoy = bola(0.0055, matAcento, 0, 0.156, 0.006);
  joystick.add(fuelle, vastago, mango, botonJoy);
  carro.add(joystick);

  // 5. Brazo y cabezal biomicroscopio binocular
  const cabezaOptica = new THREE.Group();
  cabezaOptica.position.set(0, 0.116, -0.025);
  carro.add(cabezaOptica);

  const brazoMicro = tubo(
    [V3(0, 0, 0), V3(0, 0.035, 0.072), V3(0, 0.115, 0.085), V3(0, 0.178, 0.042)],
    [0.022, 0.020, 0.019, 0.022],
    matBlanco,
    24,
    16
  );
  cabezaOptica.add(brazoMicro);

  const bloqueOptico = new THREE.Group();
  bloqueOptico.position.set(0, 0.194, 0.018);
  cabezaOptica.add(bloqueOptico);

  const carcasaOptica = caja(0.086, 0.076, 0.118, matBlanco, 0, 0, 0, 0.018);
  const bandaOptica = caja(0.089, 0.014, 0.084, matAcento, 0, -0.012, 0.006, 0.004);
  const barrilObj = cilindro(0.027, 0.032, 0.056, matGrafito, 0, 0, -0.082, 32);
  barrilObj.rotation.x = Math.PI / 2;
  const aroObj = cilindro(0.029, 0.029, 0.008, matCromo, 0, 0, -0.106, 32);
  aroObj.rotation.x = Math.PI / 2;
  const lenteObj = new THREE.Mesh(new THREE.SphereGeometry(0.025, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), matLente);
  lenteObj.rotation.x = -Math.PI / 2;
  lenteObj.position.set(0, 0, -0.102);

  for (const s of [-1, 1]) {
    const perilla = cilindro(0.022, 0.022, 0.024, matGrafito, s * 0.054, -0.004, -0.010, 28);
    perilla.rotation.z = Math.PI / 2;
    const tapaP = cilindro(0.016, 0.016, 0.028, matAluminio, s * 0.054, -0.004, -0.010, 24);
    tapaP.rotation.z = Math.PI / 2;
    bloqueOptico.add(perilla, tapaP);
  }

  const prismas = caja(0.108, 0.044, 0.052, matGrisClaro, 0, 0.026, 0.068, 0.014);
  prismas.rotation.x = -0.22;
  bloqueOptico.add(carcasaOptica, bandaOptica, barrilObj, aroObj, lenteObj, prismas);

  for (const s of [-1, 1]) {
    const oc = new THREE.Group();
    oc.position.set(s * 0.033, 0.034, 0.086);
    oc.rotation.set(-0.26, -s * 0.06, 0);
    const tuboOc = cilindro(0.0145, 0.0185, 0.072, matGrafito, 0, 0, 0.036, 26);
    tuboOc.rotation.x = Math.PI / 2;
    const anilloDiopt = cilindro(0.0165, 0.0165, 0.012, matCromo, 0, 0, 0.054, 24);
    anilloDiopt.rotation.x = Math.PI / 2;
    const copaGoma = new THREE.Mesh(new THREE.TorusGeometry(0.0145, 0.0045, 10, 26), matGoma);
    copaGoma.position.z = 0.072;
    const lenteOc = new THREE.Mesh(new THREE.CircleGeometry(0.0125, 22), matLente);
    lenteOc.position.z = 0.070;
    oc.add(tuboOc, anilloDiopt, copaGoma, lenteOc);
    bloqueOptico.add(oc);
  }

  // 6. Torre vertical de iluminación soldada al pivote central coaxial (sin extremos sueltos) y apuntando a la mentonera
  const torreLuz = new THREE.Group();
  torreLuz.position.set(0, 0.116, -0.025);
  carro.add(torreLuz);

  // Brazo inferior continuo nacido directamente en el eje central (0,0,0) hacia la columna de luz
  const brazoTorre = tubo(
    [V3(0, -0.008, 0), V3(0, -0.012, -0.056), V3(0, 0.018, -0.098)],
    [0.019, 0.017, 0.019],
    matAluminio,
    20,
    14
  );
  torreLuz.add(brazoTorre);

  // Columna vertical de la lámpara: orientada hacia el plano focal de la mentonera
  const columnaTorre = new THREE.Group();
  columnaTorre.position.set(0, 0.020, -0.098);
  torreLuz.add(columnaTorre);

  const baseTorre = cilindro(0.025, 0.029, 0.044, matGrafito, 0, 0.022, 0, 32);
  const cuerpoTorre = cilindro(0.021, 0.024, 0.136, matBlanco, 0, 0.110, 0, 32);
  const collarFiltro = cilindro(0.024, 0.024, 0.018, matAcento, 0, 0.138, 0, 32);
  const tuboCondensador = cilindro(0.015, 0.017, 0.082, matAluminio, 0, 0.216, 0, 28);
  const cabezaLampara = cilindro(0.028, 0.025, 0.092, matGrafito, 0, 0.298, 0, 32);
  const tapaLampara = bola(0.028, matGrafito, 0, 0.344, 0, 1, 0.42, 1);
  columnaTorre.add(baseTorre, cuerpoTorre, collarFiltro, tuboCondensador, cabezaLampara, tapaLampara);

  for (let i = 0; i < 4; i += 1) {
    const aleta = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0024, 8, 32), matAluminio);
    aleta.rotation.x = Math.PI / 2;
    aleta.position.y = 0.276 + i * 0.015;
    columnaTorre.add(aleta);
  }

  const perillaRendija = cilindro(0.012, 0.012, 0.032, matGrafito, 0.030, 0.090, 0, 22);
  perillaRendija.rotation.z = Math.PI / 2;
  columnaTorre.add(perillaRendija);

  // Espejo prismático a 45° a altura ocular (y_local = 0.194 → y_mundo = 0.330) apuntando hacia el foco sobre la mentonera
  const cabezaEspejo = new THREE.Group();
  cabezaEspejo.position.set(0, 0.194, 0);
  columnaTorre.add(cabezaEspejo);

  const soporteEspejo = caja(0.034, 0.044, 0.024, matGrafito, 0, 0, -0.010, 0.005);
  const espejo = caja(0.022, 0.036, 0.005, matCromo, 0, 0, -0.019, 0.002);
  espejo.rotation.x = 0.42;
  const emisorRendija = new THREE.Mesh(
    new THREE.PlaneGeometry(0.008, 0.036),
    new THREE.MeshBasicMaterial({ color: '#c4f8ff', side: THREE.DoubleSide })
  );
  emisorRendija.position.set(0, 0, -0.024);
  cabezaEspejo.add(soporteEspejo, espejo, emisorRendija);

  // 7. Haz luminoso vertical de hendidura (cinta vertical nítida + abanico volumétrico cruzando hasta la zona de mentonera)
  const matHazCentro = new THREE.MeshBasicMaterial({
    color: '#6ce8ff',
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const matHazSuave = new THREE.MeshBasicMaterial({
    color: '#34b8ff',
    transparent: true,
    opacity: 0.30,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const hazLamina = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.058), matHazCentro);
  hazLamina.rotation.y = Math.PI / 2;
  hazLamina.position.set(0, 0, -0.095);
  hazLamina.renderOrder = 10;

  const hazAbanico = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.030, 0.148, 20, 1, true), matHazSuave);
  hazAbanico.rotation.x = Math.PI / 2;
  hazAbanico.scale.set(0.28, 1, 1.35);
  hazAbanico.position.set(0, 0, -0.096);
  hazAbanico.renderOrder = 9;

  const puntoFoco = new THREE.Mesh(
    new THREE.PlaneGeometry(0.006, 0.056),
    new THREE.MeshBasicMaterial({ color: '#e8feff', transparent: true, opacity: 0.90, depthWrite: false, side: THREE.DoubleSide })
  );
  puntoFoco.position.set(0, 0, -0.155);
  puntoFoco.renderOrder = 11;

  const luzRendija = new THREE.PointLight('#7ce8ff', 1.5, 0.55);
  luzRendija.position.set(0, 0, -0.140);
  cabezaEspejo.add(hazAbanico, hazLamina, puntoFoco, luzRendija);

  const actualizar = (t = 0, {
    anguloTorre = 0.72,
    intensidadHaz = 1.0,
    inclinacionJoystick = [0, 0],
    focoX = 0,
    focoZ = 0,
    modoLaser = 0,
  } = {}) => {
    const intH = lim(intensidadHaz, 0, 1.6);
    const las = lim(modoLaser);

    torreLuz.rotation.y = anguloTorre;
    // Apuntar el espejo y el haz de hendidura siempre de vuelta hacia el foco del ojo del paciente (0, 0.33, -0.135)
    cabezaEspejo.rotation.y = -anguloTorre * 0.72;
    carro.position.x = mez(0, 0.04, lim(focoX, -1, 1));
    carro.position.z = 0.065 + mez(0, 0.025, lim(focoZ, -1, 1));
    joystick.rotation.z = -inclinacionJoystick[0] * 0.22;
    joystick.rotation.x = inclinacionJoystick[1] * 0.22;

    const colC = new THREE.Color('#66e8ff').lerp(new THREE.Color('#2dff86'), las);
    const colS = new THREE.Color('#2eb8ff').lerp(new THREE.Color('#00d95a'), las);
    matHazCentro.color.copy(colC);
    matHazSuave.color.copy(colS);
    emisorRendija.material.color.copy(colC);
    puntoFoco.material.color.copy(colC);
    luzRendija.color.copy(colC);

    const pulso = 0.94 + 0.06 * Math.sin(t * 6);
    matHazCentro.opacity = 0.78 * intH * pulso;
    matHazSuave.opacity = 0.28 * intH * pulso;
    puntoFoco.material.opacity = 0.88 * intH * pulso;
    luzRendija.intensity = 1.45 * intH * pulso;
    hazLamina.visible = intH > 0.02;
    hazAbanico.visible = intH > 0.02;
    puntoFoco.visible = intH > 0.02;
  };

  actualizar(0);
  return { grupo, cabezaOptica, torreLuz, joystick, actualizar };
}
