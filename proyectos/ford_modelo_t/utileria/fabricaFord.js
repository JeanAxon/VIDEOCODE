import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
  crearAleatorio,
} from '@motor/materiales.js';

/**
 * Genera una textura procedural determinista de piso de concreto industrial claro
 * con juntas de dilatación sutiles (sin ruido de bordes).
 */
function crearTexturaConcreto(semilla = 1913) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = crearAleatorio(semilla);

  ctx.fillStyle = '#cbc7bc';
  ctx.fillRect(0, 0, 512, 512);

  // Variación muy suave de losas industriales
  ctx.strokeStyle = 'rgba(130, 126, 116, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Manchas minerales muy tenues para romper monotonía sin ensuciar
  for (let i = 0; i < 90; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 6 + rand() * 22;
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(90,86,78,0.05)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 11);
  return tex;
}

/**
 * Genera una textura procedural determinista de pared de ladrillo industrial
 * claro y desaturado de 1913.
 */
function crearTexturaLadrillo(semilla = 1914) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = crearAleatorio(semilla);

  // Mortero claro
  ctx.fillStyle = '#b9ad9e';
  ctx.fillRect(0, 0, 512, 512);

  const filas = 16;
  const cols = 8;
  const alto = 512 / filas;
  const ancho = 512 / cols;
  const paleta = ['#cbb8a3', '#c6b19b', '#d0bea9', '#bfa892'];

  for (let f = 0; f < filas; f++) {
    const desfase = (f % 2) * (ancho * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * ancho + desfase;
      const y = f * alto;
      ctx.fillStyle = paleta[Math.floor(rand() * paleta.length)];
      ctx.fillRect(x + 2, y + 2, ancho - 4, alto - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  return tex;
}

/**
 * Crea una placa industrial vintage "HIGHLAND PARK · 1913" para la pared trasera.
 */
function crearTexturaPlaca() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2e333c';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#d4a63a';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#f2ece1';
  ctx.font = '900 34px "Arial Black", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HIGHLAND PARK · 1913', 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crea el diorama industrial limpio de la fábrica Ford de 1913 (sin techo para
 * no obstruir la cámara ortográfica), con banda transportadora animable,
 * 2 pórticos de estación, gancho de grúa aérea y modo fiesta nocturno.
 *
 * @param {object} [opciones]
 * @param {number} [opciones.largoLinea=18] Longitud de la línea móvil en eje X
 * @returns {{
 *   grupo: THREE.Group,
 *   alturaBanda: number,
 *   largoLinea: number,
 *   gancho: THREE.Group,
 *   actualizar: (tGlobal: number, velocidad?: number) => void,
 *   fijarAlturaGancho: (y: number, x?: number) => void,
 *   cambiarModoFiesta: (activo: boolean) => void
 * }}
 */
export function crearFabricaFord({ largoLinea = 18 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'fabrica_ford_1913';

  const alturaBanda = 0.22;
  const anchoBanda = 1.96;

  // Materiales reutilizables (referencias guardadas para cambiarModoFiesta)
  const matPiso = crearMaterialToon(0xffffff, crearTexturaConcreto(1913));
  const matPared = crearMaterialToon(0xffffff, crearTexturaLadrillo(1914));
  const matZocalo = crearMaterialToon(0x9d998f);
  const matAcero = crearMaterialToon(0x454c57);
  const matAceroClaro = crearMaterialToon(0x69717e);
  const matBandaBase = crearMaterialToon(0x383e47);
  const matEslabon = crearMaterialToon(0x525a66);
  const matAmarillo = crearMaterialToon(0xd4a63a);
  const matMarcoVentana = crearMaterialToon(0x303640);
  const matVidrio = new THREE.MeshBasicMaterial({ color: 0xbdd4e7 });
  const matCampana = crearMaterialToon(0x2f483e);
  const matBombilla = new THREE.MeshBasicMaterial({ color: 0xfff4c2 });
  const matCable = crearMaterialToon(0x242830);

  // --- 1. PISO DE CONCRETO CLARO ---
  // Extendido hacia el frente (+Z) y laterales (±X) para que en planos bajos no asome el borde.
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(80, 72), matPiso);
  piso.name = 'piso_concreto';
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(0, 0, 16);
  piso.receiveShadow = true;
  grupo.add(piso);

  // --- 2. PARED TRASERA DE LADRILLO + VENTANALES EN CUADRÍCULA ---
  const zPared = -4.6;
  const paredTrasera = new THREE.Mesh(
    new THREE.BoxGeometry(36, 8.2, 0.32),
    matPared
  );
  paredTrasera.name = 'pared_ladrillo_trasera';
  paredTrasera.position.set(0, 4.1, zPared - 0.16);
  paredTrasera.receiveShadow = true;
  grupo.add(paredTrasera);

  const zocalo = new THREE.Mesh(
    new THREE.BoxGeometry(36, 1.15, 0.14),
    matZocalo
  );
  zocalo.position.set(0, 0.575, zPared + 0.05);
  zocalo.receiveShadow = true;
  agregarAristasNegras(zocalo, { anguloUmbral: 30, opacidad: 0.5 });
  grupo.add(zocalo);

  // Ventanales altos industriales en cuadrícula (4 módulos)
  const posicionesVentanas = [-7.8, -2.6, 2.6, 7.8];
  const anchoVent = 3.5;
  const altoVent = 4.0;
  const yCentroVent = 4.05;

  for (const xVent of posicionesVentanas) {
    const grupoVent = new THREE.Group();
    grupoVent.position.set(xVent, yCentroVent, zPared + 0.06);

    const vidrio = new THREE.Mesh(
      new THREE.PlaneGeometry(anchoVent - 0.16, altoVent - 0.16),
      matVidrio
    );
    vidrio.position.z = 0.01;
    grupoVent.add(vidrio);

    // Marco perimetral
    const marcoSup = new THREE.Mesh(
      new THREE.BoxGeometry(anchoVent, 0.14, 0.12),
      matMarcoVentana
    );
    marcoSup.position.y = altoVent / 2;
    grupoVent.add(marcoSup);

    const marcoInf = new THREE.Mesh(
      new THREE.BoxGeometry(anchoVent + 0.16, 0.16, 0.18),
      matMarcoVentana
    );
    marcoInf.position.y = -altoVent / 2;
    agregarAristasNegras(marcoInf, { anguloUmbral: 30, opacidad: 0.7 });
    grupoVent.add(marcoInf);

    for (const sx of [-1, 1]) {
      const poste = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, altoVent, 0.12),
        matMarcoVentana
      );
      poste.position.x = sx * (anchoVent / 2);
      grupoVent.add(poste);
    }

    // Cuadrícula interior (2 verticales x 3 horizontales)
    for (const fx of [-1 / 3, 1 / 3]) {
      const parteluzV = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, altoVent - 0.14, 0.06),
        matMarcoVentana
      );
      parteluzV.position.set(fx * (anchoVent / 2), 0, 0.03);
      grupoVent.add(parteluzV);
    }
    for (const fy of [-0.5, 0, 0.5]) {
      const parteluzH = new THREE.Mesh(
        new THREE.BoxGeometry(anchoVent - 0.14, 0.055, 0.06),
        matMarcoVentana
      );
      parteluzH.position.set(0, fy * (altoVent / 2), 0.03);
      grupoVent.add(parteluzH);
    }

    grupo.add(grupoVent);
  }

  // Pilastras estructurales entre ventanas (se omite la central para despejar el cartel)
  for (const xPil of [-10.4, -5.2, 5.2, 10.4]) {
    const pilastra = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 7.8, 0.24),
      matZocalo
    );
    pilastra.position.set(xPil, 3.9, zPared + 0.12);
    pilastra.receiveShadow = true;
    agregarAristasNegras(pilastra, { anguloUmbral: 30, opacidad: 0.45 });
    grupo.add(pilastra);
  }

  // Placa vintage "HIGHLAND PARK · 1913" a altura media-baja, centrada en el vano
  // despejado: sin pilastra ni pórtico que la crucen en desplazamientos laterales.
  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.62, 0.06),
    crearMaterialToon(0xffffff, crearTexturaPlaca())
  );
  placa.position.set(0, 1.62, zPared + 0.34);
  agregarAristasNegras(placa, { anguloUmbral: 30 });
  grupo.add(placa);

  // --- 3. BANDA TRANSPORTADORA / RIEL MÓVIL CENTRAL ---
  const grupoBanda = new THREE.Group();
  grupoBanda.name = 'banda_transportadora';
  grupo.add(grupoBanda);

  // Cama metálica principal
  const cama = new THREE.Mesh(
    new THREE.BoxGeometry(largoLinea, alturaBanda - 0.04, anchoBanda - 0.24),
    matBandaBase
  );
  cama.position.set(0, (alturaBanda - 0.04) / 2, 0);
  cama.receiveShadow = true;
  cama.castShadow = true;
  agregarAristasNegras(cama, { anguloUmbral: 28 });
  grupoBanda.add(cama);

  // Dos rieles guía laterales en acero + franjas de seguridad amarillas en piso
  for (const sz of [-1, 1]) {
    const riel = new THREE.Mesh(
      new THREE.BoxGeometry(largoLinea, alturaBanda, 0.14),
      matAceroClaro
    );
    riel.position.set(0, alturaBanda / 2, sz * (anchoBanda / 2 - 0.07));
    riel.castShadow = true;
    riel.receiveShadow = true;
    agregarAristasNegras(riel, { anguloUmbral: 26 });
    grupoBanda.add(riel);

    const franja = new THREE.Mesh(
      new THREE.BoxGeometry(largoLinea + 0.4, 0.012, 0.14),
      matAmarillo
    );
    franja.position.set(0, 0.006, sz * (anchoBanda / 2 + 0.22));
    franja.receiveShadow = true;
    grupoBanda.add(franja);
  }

  // Rodillos transversales fijos que giran deterministamente
  const pasoRodillo = 0.72;
  const numRodillos = Math.floor(largoLinea / pasoRodillo);
  const rodillos = [];
  const geoRodillo = new THREE.CylinderGeometry(
    0.055,
    0.055,
    anchoBanda - 0.34,
    10
  );
  geoRodillo.rotateX(Math.PI / 2);

  for (let i = 0; i < numRodillos; i++) {
    const rx = -largoLinea / 2 + pasoRodillo * 0.5 + i * pasoRodillo;
    const rodillo = new THREE.Mesh(geoRodillo, matAceroClaro);
    rodillo.position.set(rx, alturaBanda - 0.055, 0);
    rodillo.receiveShadow = true;
    grupoBanda.add(rodillo);
    rodillos.push(rodillo);
  }

  // Tablillas / eslabones de cadena móvil (InstancedMesh determinista)
  const pasoEslabon = 0.45;
  const numEslabones = Math.ceil(largoLinea / pasoEslabon);
  const geoEslabon = new THREE.BoxGeometry(0.24, 0.035, anchoBanda - 0.32);
  const instEslabones = new THREE.InstancedMesh(
    geoEslabon,
    matEslabon,
    numEslabones
  );
  instEslabones.name = 'eslabones_cadena';
  instEslabones.receiveShadow = true;
  instEslabones.castShadow = false;
  grupoBanda.add(instEslabones);

  // Eslabón central de cadena de arrastre (carril guía amarillo/acero)
  const geoPernoCadena = new THREE.BoxGeometry(0.14, 0.05, 0.14);
  const instCadenaCentral = new THREE.InstancedMesh(
    geoPernoCadena,
    matAmarillo,
    numEslabones
  );
  instCadenaCentral.name = 'cadena_central';
  grupoBanda.add(instCadenaCentral);

  const dummy = new THREE.Object3D();

  // --- 4. DOS PÓRTICOS METÁLICOS DE ESTACIÓN + LÁMPARAS ---
  // Cuarta pared abierta: los dos postes de cada pórtico se desplazan al fondo (z < 0)
  // para que ningún soporte quede entre la cámara principal y la banda transportadora.
  const alturaPortico = 4.6;
  const zPilares = [-2.8, -3.4];
  const posicionesPorticos = [-3.4, 3.4];

  for (const xPort of posicionesPorticos) {
    const portico = new THREE.Group();
    portico.name = `portico_${xPort < 0 ? 'izq' : 'der'}`;
    portico.position.set(xPort, 0, 0);

    zPilares.forEach((zPilar, indice) => {
      // Las riostras se orientan hacia el centro del pórtico sin invadir el frente.
      const orientacion = indice === 0 ? -1 : 1;

      // Base atornillada
      const zapata = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.16, 0.46),
        matAmarillo
      );
      zapata.position.set(0, 0.08, zPilar);
      zapata.castShadow = true;
      agregarAristasNegras(zapata, { anguloUmbral: 26 });
      portico.add(zapata);

      // Pilar vertical
      const pilar = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, alturaPortico, 0.24),
        matAcero
      );
      pilar.position.set(0, alturaPortico / 2, zPilar);
      pilar.castShadow = true;
      pilar.receiveShadow = true;
      agregarAristasNegras(pilar, { anguloUmbral: 26 });
      portico.add(pilar);

      // Riostra diagonal superior
      const riostra = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.85, 0.14),
        matAceroClaro
      );
      riostra.position.set(0, alturaPortico - 0.45, zPilar + orientacion * 0.35);
      riostra.rotation.x = orientacion * (Math.PI / 4);
      agregarAristasNegras(riostra, { anguloUmbral: 28 });
      portico.add(riostra);
    });

    // Viga superior limitada al tramo trasero: no cruza el cartel en travellings laterales.
    const zCentroViga = (zPilares[0] + zPilares[1]) / 2;
    const largoViga = Math.abs(zPilares[0] - zPilares[1]) + 0.45;
    const vigaSup = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.26, largoViga),
      matAcero
    );
    vigaSup.position.set(0, alturaPortico, zCentroViga);
    vigaSup.castShadow = true;
    agregarAristasNegras(vigaSup, { anguloUmbral: 26 });
    portico.add(vigaSup);

    // Lámpara industrial colgante en cada pórtico (desplazada hacia atrás z = -0.95)
    const campana = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.24, 14, 1, false),
      matCampana
    );
    campana.position.set(0, alturaPortico - 0.34, -0.95);
    agregarAristasNegras(campana, { anguloUmbral: 28 });
    portico.add(campana);

    const bombilla = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 8),
      matBombilla
    );
    bombilla.position.set(0, alturaPortico - 0.46, -0.95);
    portico.add(bombilla);

    grupo.add(portico);
  }

  // --- 5. RIEL DE GRÚA AÉREA Y GANCHO ANIMABLE ---
  const rielGrua = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.22, 0.24),
    matAmarillo
  );
  rielGrua.name = 'riel_grua_aerea';
  rielGrua.position.set(0, alturaPortico + 0.2, 0);
  rielGrua.castShadow = true;
  agregarAristasNegras(rielGrua, { anguloUmbral: 26 });
  grupo.add(rielGrua);

  const carroGrua = new THREE.Group();
  carroGrua.name = 'carro_grua';
  carroGrua.position.set(0, alturaPortico + 0.06, 0);
  grupo.add(carroGrua);

  const cuerpoCarro = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.28, 0.44),
    matAcero
  );
  cuerpoCarro.castShadow = true;
  agregarAristasNegras(cuerpoCarro, { anguloUmbral: 26 });
  carroGrua.add(cuerpoCarro);

  // Cable vertical (altura unitaria 1.0, escalado en Y en fijarAlturaGancho)
  const cableGrua = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8),
    matCable
  );
  cableGrua.name = 'cable_grua';
  carroGrua.add(cableGrua);

  // Gancho de grúa (su origen y=0 local es el punto de sujeción inferior del gancho)
  const gancho = new THREE.Group();
  gancho.name = 'gancho_grua';
  carroGrua.add(gancho);

  const poleaBloque = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.28, 0.18),
    matAmarillo
  );
  poleaBloque.position.y = 0.32;
  poleaBloque.castShadow = true;
  agregarAristasNegras(poleaBloque, { anguloUmbral: 26 });
  gancho.add(poleaBloque);

  const vastagoGancho = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.14, 10),
    matAcero
  );
  vastagoGancho.position.y = 0.14;
  gancho.add(vastagoGancho);

  const arcoGancho = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.032, 8, 16, Math.PI * 1.45),
    matAcero
  );
  arcoGancho.position.set(0.02, 0.04, 0);
  arcoGancho.rotation.z = Math.PI * 0.85;
  arcoGancho.castShadow = true;
  agregarAristasNegras(arcoGancho, { anguloUmbral: 32, opacidad: 0.65 });
  gancho.add(arcoGancho);

  /**
   * Posiciona el gancho de la grúa aérea a la altura `y` y coordenada `x`.
   * @param {number} y Altura del punto de enganche en coordenadas de mundo
   * @param {number} [x=0] Posición horizontal sobre la línea
   */
  function fijarAlturaGancho(y, x = 0) {
    const yCarro = alturaPortico + 0.06;
    const yClamped = Math.max(0.3, Math.min(yCarro - 0.38, y));
    const yLocalGancho = yClamped - yCarro;

    carroGrua.position.x = x;
    gancho.position.set(0, yLocalGancho, 0);

    const largoCable = Math.max(0.05, yCarro - (yClamped + 0.42));
    cableGrua.scale.set(1, largoCable, 1);
    cableGrua.position.set(0, -largoCable / 2 - 0.1, 0);
  }

  /**
   * Actualiza la banda transportadora (eslabones y rodillos) de forma 100% determinista.
   * @param {number} tGlobal Tiempo global en segundos
   * @param {number} [velocidad=1.2] Velocidad lineal de avance hacia +X (unidades/s)
   */
  function actualizar(tGlobal, velocidad = 1.2) {
    const desplazamiento = tGlobal * velocidad;
    const inicioX = -largoLinea / 2;

    for (let i = 0; i < numEslabones; i++) {
      const posCruda = i * pasoEslabon + desplazamiento;
      const posMod = ((posCruda % largoLinea) + largoLinea) % largoLinea;
      const x = inicioX + posMod;

      dummy.position.set(x, alturaBanda - 0.012, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instEslabones.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, alturaBanda + 0.004, 0);
      dummy.updateMatrix();
      instCadenaCentral.setMatrixAt(i, dummy.matrix);
    }
    instEslabones.instanceMatrix.needsUpdate = true;
    instCadenaCentral.instanceMatrix.needsUpdate = true;

    // Rotación de rodillos consistente con avance hacia +X
    const anguloRodillo = -desplazamiento / 0.055;
    for (let i = 0; i < rodillos.length; i++) {
      rodillos[i].rotation.z = anguloRodillo;
    }
  }

  /**
   * Activa o desactiva el modo fiesta nocturno (oscurece ventanales y atenúa la nave).
   * @param {boolean} activo
   */
  function cambiarModoFiesta(activo) {
    if (activo) {
      matVidrio.color.setHex(0x0d1528);
      matPiso.color.setHex(0x3a3f4d);
      matPared.color.setHex(0x404656);
      matZocalo.color.setHex(0x282d38);
      matBombilla.color.setHex(0x1f2430);
    } else {
      matVidrio.color.setHex(0xbdd4e7);
      matPiso.color.setHex(0xffffff);
      matPared.color.setHex(0xffffff);
      matZocalo.color.setHex(0x9d998f);
      matBombilla.color.setHex(0xfff4c2);
    }
  }

  // Estado inicial determinista
  fijarAlturaGancho(4.15, 0);
  actualizar(0, 1.2);
  cambiarModoFiesta(false);

  return {
    grupo,
    alturaBanda,
    largoLinea,
    gancho,
    actualizar,
    fijarAlturaGancho,
    cambiarModoFiesta,
  };
}
