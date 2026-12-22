// Catálogo Procedural Fino de Entorno, Auto Esculpido, Perro y Herramientas con Anclas Mundo (v4)
// Escala real (1u = 1m). Texturas PBR en CanvasTexture, ExtrudeGeometry biselado y obtenerAnclasMundo().
import * as THREE from 'three';
import {
  crearPRNG,
  crearTexturasAsfalto,
  crearTexturasConcreto,
  crearTexturasEstuco,
  crearTexturasTejas,
  crearTexturasCaucho,
  crearTexturasCesped,
  crearTexturaSombraContacto,
} from './texturasPBR.js';

function activarSombras(grupo) {
  grupo.traverse((obj) => {
    if (obj.isMesh && !obj.userData.sinSombra) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

// =========================================================================
// 1. CALLE Y ACERAS CON TEXTURAS PBR (Asfalto granulado + Losas de concreto)
// =========================================================================
export function crearCalleProcedural({ largo = 42 } = {}) {
  const grupo = new THREE.Group();
  const texAsfalto = crearTexturasAsfalto();
  const texConcreto = crearTexturasConcreto();
  const texCesped = crearTexturasCesped();

  const asfalto = new THREE.Mesh(
    new THREE.BoxGeometry(largo, 0.2, 7.2),
    new THREE.MeshStandardMaterial({
      map: texAsfalto.map,
      bumpMap: texAsfalto.bumpMap,
      bumpScale: 0.025,
      roughness: 0.88,
    }),
  );
  asfalto.position.set(0, -0.1, 0);
  asfalto.receiveShadow = true;
  grupo.add(asfalto);

  const matLinea = new THREE.MeshStandardMaterial({ color: '#e6c252', roughness: 0.78 });
  for (let x = -largo / 2 + 2; x < largo / 2 - 1; x += 3.2) {
    const linea = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.01, 0.14), matLinea);
    linea.position.set(x, 0.006, 0);
    linea.receiveShadow = true;
    grupo.add(linea);
  }

  const matAcera = new THREE.MeshStandardMaterial({
    map: texConcreto.map,
    bumpMap: texConcreto.bumpMap,
    bumpScale: 0.018,
    roughness: 0.84,
  });
  const matBordillo = new THREE.MeshStandardMaterial({ color: '#a9a297', roughness: 0.86 });

  [-4.8, 4.8].forEach((zA, idx) => {
    const acera = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.15, 2.4), matAcera);
    acera.position.set(0, 0.075, zA);
    acera.receiveShadow = true;
    grupo.add(acera);

    const dir = idx === 0 ? 1 : -1;
    const bordillo = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.16, 0.18), matBordillo);
    bordillo.position.set(0, 0.08, zA + dir * 1.15);
    bordillo.receiveShadow = true;
    grupo.add(bordillo);
  });

  const matCesped = new THREE.MeshStandardMaterial({ map: texCesped, roughness: 0.92 });
  const cespedFondo = new THREE.Mesh(new THREE.BoxGeometry(largo + 20, 0.14, 24), matCesped);
  cespedFondo.position.set(0, 0.07, -18);
  cespedFondo.receiveShadow = true;
  grupo.add(cespedFondo);

  const cespedFrente = new THREE.Mesh(new THREE.BoxGeometry(largo + 20, 0.14, 16), matCesped);
  cespedFrente.position.set(0, 0.07, 14);
  cespedFrente.receiveShadow = true;
  grupo.add(cespedFrente);

  // Poste de alumbrado con base moldurada
  const poste = new THREE.Group();
  const matHierro = new THREE.MeshStandardMaterial({ color: '#3c4654', roughness: 0.34, metalness: 0.65 });
  const baseP = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.45, 12), matHierro);
  baseP.position.y = 0.225;
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 4.4, 12), matHierro);
  mastil.position.y = 2.45;
  const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.05), matHierro);
  brazo.position.set(0, 4.6, 0.48);
  const farol = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.12, 0.42),
    new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.25, emissive: '#fde68a', emissiveIntensity: 0.35 }),
  );
  farol.position.set(0, 4.53, 0.95);
  poste.add(baseP, mastil, brazo, farol);
  poste.position.set(3.8, 0.15, -3.85);
  activarSombras(poste);
  grupo.add(poste);

  return grupo;
}

// =========================================================================
// 2. CASAS CON ESTUCO, TEJAS Y VENTANAS EMPOTRADAS
// =========================================================================
export function crearCasaProcedural({
  ancho = 6.2,
  fondo = 5.0,
  colorMuro = '#ebe2d3',
  colorTecho = '#7d4a3a',
  pisos = 2,
} = {}) {
  const grupo = new THREE.Group();
  const altoPiso = 2.85;
  const altoTotal = pisos * altoPiso;

  const texEstuco = crearTexturasEstuco(colorMuro);
  const texTejas = crearTexturasTejas(colorTecho);

  const matMuro = new THREE.MeshStandardMaterial({
    map: texEstuco.map,
    bumpMap: texEstuco.bumpMap,
    bumpScale: 0.02,
    roughness: 0.86,
  });
  const matZocalo = new THREE.MeshStandardMaterial({ color: '#8f887e', roughness: 0.9 });
  const matTecho = new THREE.MeshStandardMaterial({
    map: texTejas.map,
    bumpMap: texTejas.bumpMap,
    bumpScale: 0.024,
    roughness: 0.78,
  });
  const matMarco = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.62 });
  const matVidrio = new THREE.MeshPhysicalMaterial({
    color: '#5f8cad',
    roughness: 0.09,
    metalness: 0.15,
    clearcoat: 1.0,
  });
  const matPuerta = new THREE.MeshStandardMaterial({ color: '#5c3c28', roughness: 0.72 });

  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ancho, altoTotal, fondo), matMuro);
  cuerpo.position.y = altoTotal * 0.5;
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.08, 0.45, fondo + 0.08), matZocalo);
  zocalo.position.y = 0.225;
  grupo.add(cuerpo, zocalo);

  const techo = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(ancho, fondo) * 0.8, 1.95, 4),
    matTecho,
  );
  techo.rotation.y = Math.PI / 4;
  techo.scale.set(ancho / Math.max(ancho, fondo), 1, fondo / Math.max(ancho, fondo));
  techo.position.y = altoTotal + 0.95;
  grupo.add(techo);

  // Puerta panelada
  const marcoP = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.18, 0.1), matMarco);
  marcoP.position.set(0, 1.09, fondo * 0.5 + 0.02);
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.08, 0.12), matPuerta);
  puerta.position.set(0, 1.04, fondo * 0.5 + 0.03);
  const manija = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#d4a64a', roughness: 0.25, metalness: 0.8 }),
  );
  manija.position.set(0.35, 1.0, fondo * 0.5 + 0.11);
  grupo.add(marcoP, puerta, manija);

  // Ventanas con alféizar y travesaños en cruz
  for (let p = 0; p < pisos; p++) {
    const yV = p * altoPiso + 1.55;
    const xs = p === 0 ? [-ancho * 0.3, ancho * 0.3] : [-ancho * 0.3, 0, ancho * 0.3];
    for (const xV of xs) {
      const marco = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.18, 0.1), matMarco);
      marco.position.set(xV, yV, fondo * 0.5 + 0.01);
      const vidrio = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.98, 0.11), matVidrio);
      vidrio.position.set(xV, yV, fondo * 0.5 + 0.02);
      const cruzV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.98, 0.13), matMarco);
      cruzV.position.set(xV, yV, fondo * 0.5 + 0.025);
      const cruzH = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.13), matMarco);
      cruzH.position.set(xV, yV, fondo * 0.5 + 0.025);
      const alfeizar = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.09, 0.2), matMarco);
      alfeizar.position.set(xV, yV - 0.61, fondo * 0.5 + 0.06);
      grupo.add(marco, vidrio, cruzV, cruzH, alfeizar);
    }
  }

  activarSombras(grupo);
  return grupo;
}

// =========================================================================
// 3. ÁRBOLES MULTICAPA ORGÁNICOS
// =========================================================================
export function crearArbolProcedural({ altura = 4.6, semilla = 'arbol-1' } = {}) {
  const rand = crearPRNG(semilla);
  const grupo = new THREE.Group();
  const matTronco = new THREE.MeshStandardMaterial({ color: '#5f3e29', roughness: 0.9 });
  const tonos = ['#416e3a', '#528546', '#679b52'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.84 }),
  );

  const altoTronco = altura * 0.45;
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.26, altoTronco, 12), matTronco);
  tronco.position.y = altoTronco * 0.5;
  grupo.add(tronco);

  const cumulos = [
    [0, altoTronco + 0.85, 0, 1.05, 1],
    [-0.68, altoTronco + 0.55, 0.3, 0.78, 0],
    [0.68, altoTronco + 0.6, -0.25, 0.82, 0],
    [0.05, altoTronco + 1.55, 0.1, 0.76, 2],
    [-0.45, altoTronco + 1.2, -0.35, 0.68, 1],
    [0.48, altoTronco + 1.15, 0.35, 0.7, 2],
  ];
  for (const [x, y, z, r, idxT] of cumulos) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.92 + rand() * 0.16), 2), tonos[idxT]);
    m.position.set(x, y, z);
    m.scale.set(1.06, 0.92, 1.02);
    grupo.add(m);
  }
  activarSombras(grupo);
  return grupo;
}

// =========================================================================
// 4. SEDÁN ESCULPIDO (ExtrudeGeometry biselado, pintura clearcoat, rines 5 radios + tuercas)
// =========================================================================
export function crearAutoProcedural({ color = '#b84a39' } = {}) {
  const raiz = new THREE.Group();
  const pivoteElevacion = new THREE.Group();
  // Pivote de inclinación real sobre las ruedas opuestas (z = -0.88, y = 0.34)
  pivoteElevacion.position.set(0, 0.34, -0.88);
  raiz.add(pivoteElevacion);

  const carroceria = new THREE.Group();
  carroceria.position.set(0, -0.34, 0.88);
  pivoteElevacion.add(carroceria);

  // Sombra de contacto bajo el auto
  const sombraAuto = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 2.2),
    new THREE.MeshBasicMaterial({ map: crearTexturaSombraContacto(), transparent: true, depthWrite: false }),
  );
  sombraAuto.rotation.x = -Math.PI / 2;
  sombraAuto.position.set(0, 0.005, 0);
  sombraAuto.userData.sinSombra = true;
  raiz.add(sombraAuto);

  const matPintura = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.24,
    metalness: 0.35,
    clearcoat: 0.88,
    clearcoatRoughness: 0.12,
  });
  const matVidrio = new THREE.MeshPhysicalMaterial({
    color: '#1f3040',
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
  });
  const matOscuro = new THREE.MeshStandardMaterial({ color: '#242931', roughness: 0.72, metalness: 0.18 });
  const matCromo = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.18, metalness: 0.88 });
  const matFaro = new THREE.MeshStandardMaterial({
    color: '#fffce8',
    roughness: 0.15,
    emissive: '#fef08a',
    emissiveIntensity: 0.2,
  });
  const matStop = new THREE.MeshStandardMaterial({
    color: '#b83232',
    roughness: 0.22,
    emissive: '#991b1b',
    emissiveIntensity: 0.25,
  });

  // Perfil aerodinámico lateral en Shape + ExtrudeGeometry biselado (ancho = 1.62 + bisel = 1.74m)
  const perfil = new THREE.Shape();
  perfil.moveTo(-2.02, 0.36);
  perfil.lineTo(2.04, 0.36);
  perfil.lineTo(2.08, 0.56);
  perfil.lineTo(1.98, 0.80);
  perfil.lineTo(1.12, 0.90); // capó inclinado
  perfil.lineTo(0.55, 1.40); // parabrisas en ángulo
  perfil.lineTo(-0.78, 1.42); // techo suave
  perfil.lineTo(-1.42, 0.94); // medallón trasero
  perfil.lineTo(-1.98, 0.88); // maletero
  perfil.lineTo(-2.08, 0.58);
  perfil.closePath();

  const geoCuerpo = new THREE.ExtrudeGeometry(perfil, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  geoCuerpo.translate(0, 0, -0.78);
  const cuerpoMesh = new THREE.Mesh(geoCuerpo, matPintura);
  carroceria.add(cuerpoMesh);

  // Pasos de rueda oscuros para que la llanta se lea con profundidad
  [[1.28, 0.38], [-1.28, 0.38]].forEach(([wx, wy]) => {
    [-0.84, 0.84].forEach((wz) => {
      const arco = new THREE.Mesh(
        new THREE.CylinderGeometry(0.41, 0.41, 0.14, 20, 1, false, 0, Math.PI),
        matOscuro,
      );
      arco.rotation.x = Math.PI / 2;
      arco.rotation.z = -Math.PI / 2;
      arco.position.set(wx, wy, wz);
      carroceria.add(arco);
    });
  });

  // Parabrisas y ventanas laterales con perfil limpio (sobresalen lo justo del bisel para reflejar el cielo)
  const vidrioFront = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 1.44), matVidrio);
  vidrioFront.position.set(0.87, 1.18, 0);
  vidrioFront.rotation.z = -0.71;
  const vidrioTras = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 1.42), matVidrio);
  vidrioTras.position.set(-1.12, 1.20, 0);
  vidrioTras.rotation.z = 0.65;
  const vidrioLat = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.38, 1.73), matVidrio);
  vidrioLat.position.set(-0.14, 1.15, 0);
  carroceria.add(vidrioFront, vidrioTras, vidrioLat);

  // Espejos retrovisores + manijas de puerta + parrilla frontal cromada
  [-0.92, 0.92].forEach((zL) => {
    const espejo = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.18), matPintura);
    espejo.position.set(0.72, 0.98, zL);
    const manija1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.04), matCromo);
    manija1.position.set(0.08, 0.84, Math.sign(zL) * 0.87);
    const manija2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.04), matCromo);
    manija2.position.set(-0.68, 0.84, Math.sign(zL) * 0.87);
    carroceria.add(espejo, manija1, manija2);
  });

  const parrilla = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.86), matOscuro);
  parrilla.position.set(2.11, 0.60, 0);
  carroceria.add(parrilla);
  for (let i = -1; i <= 1; i++) {
    const barraG = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.82), matCromo);
    barraG.position.set(2.12, 0.60 + i * 0.06, 0);
    carroceria.add(barraG);
  }

  const faros = [];
  [-0.64, 0.64].forEach((zF) => {
    const faro = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.32), matFaro.clone());
    faro.position.set(2.09, 0.68, zF);
    const stop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.34), matStop);
    stop.position.set(-2.09, 0.68, zF);
    carroceria.add(faro, stop);
    faros.push(faro);
  });

  // =========================================================================
  // RUEDAS DE ALTA DEFINICIÓN (banda de rodadura + rin 5 radios + 5 tuercas)
  // =========================================================================
  const bumpCaucho = crearTexturasCaucho();
  const matCaucho = new THREE.MeshStandardMaterial({
    color: '#20242b',
    bumpMap: bumpCaucho,
    bumpScale: 0.028,
    roughness: 0.8,
  });
  const matDiscoFreno = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35, metalness: 0.72 });

  function crearRuedaFina(pinchada = false) {
    const g = new THREE.Group();
    // Neumático principal + flancos suaves
    const neumatico = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28), matCaucho);
    neumatico.rotation.x = Math.PI / 2;
    if (pinchada) neumatico.scale.set(1.07, 1.0, 0.76);
    g.add(neumatico);

    // Aro exterior del rin
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.022, 10, 24), matCromo);
    aro.position.z = 0.115;
    g.add(aro);

    // Disco de freno interior
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 18), matDiscoFreno);
    disco.rotation.x = Math.PI / 2;
    disco.position.z = 0.05;
    g.add(disco);

    // 5 radios de aleación + 5 tuercas hexagonales
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const radioMesh = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.19, 0.022), matCromo);
      radioMesh.position.set(Math.cos(ang) * 0.10, Math.sin(ang) * 0.10, 0.11);
      radioMesh.rotation.z = ang - Math.PI / 2;
      g.add(radioMesh);

      const tuerca = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.026, 6), matCromo);
      tuerca.rotation.x = Math.PI / 2;
      tuerca.position.set(Math.cos(ang) * 0.055, Math.sin(ang) * 0.055, 0.126);
      g.add(tuerca);
    }

    const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 14), matOscuro);
    centro.rotation.x = Math.PI / 2;
    centro.position.z = 0.122;
    g.add(centro);

    activarSombras(g);
    return {
      grupo: g,
      obtenerAnclasMundo() {
        g.updateMatrixWorld(true);
        return {
          centro: g.localToWorld(new THREE.Vector3(0, 0, 0)),
          tuercaFrontal: g.localToWorld(new THREE.Vector3(0, 0.055, 0.14)),
          bordeIzq: g.localToWorld(new THREE.Vector3(-0.33, 0.04, 0.02)),
          bordeDer: g.localToWorld(new THREE.Vector3(0.33, 0.04, 0.02)),
        };
      },
    };
  }

  // Eje de freno fijo en el chasis (queda visible al retirar la rueda pinchada)
  const ejeDelDer = new THREE.Group();
  ejeDelDer.position.set(1.28, 0.34, 0.84);
  const discoVisible = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), matDiscoFreno);
  discoVisible.rotation.x = Math.PI / 2;
  const mordaza = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.14, 0.09),
    new THREE.MeshStandardMaterial({ color: '#c43e35', roughness: 0.35, metalness: 0.4 }),
  );
  mordaza.position.set(-0.14, 0.04, 0.01);
  ejeDelDer.add(discoVisible, mordaza);
  carroceria.add(ejeDelDer);

  const posRuedas = [
    [1.28, 0.34, -0.86],
    [1.28, 0.34, 0.86], // 1: delantera derecha (pinchada)
    [-1.28, 0.34, -0.86],
    [-1.28, 0.34, 0.86],
  ];

  const ruedas = posRuedas.map(([rx, ry, rz], idx) => {
    const r = crearRuedaFina(idx === 1);
    r.grupo.position.set(rx, ry, rz);
    // Ruedas traseras e izquierda siempre en el suelo; la delantera derecha sigue al eje cuando sube
    raiz.add(r.grupo);
    return r;
  });

  activarSombras(carroceria);

  return {
    grupo: raiz,
    carroceria,
    ruedas,
    crearRuedaRepuesto: () => crearRuedaFina(false),
    actualizarEstado({ alturaGato = 0, llantaPinchada = true, farosEncendidos = false } = {}) {
      const caida = llantaPinchada ? -0.055 * (1 - Math.min(1, alturaGato / 0.1)) : 0;
      const elevacionReal = alturaGato + caida;
      // Pivote real alrededor de las ruedas izquierdas (z = -0.88)
      pivoteElevacion.rotation.x = -Math.atan2(elevacionReal, 1.76);
      pivoteElevacion.rotation.z = elevacionReal * 0.06;

      for (const faro of faros) {
        faro.material.emissiveIntensity = farosEncendidos ? 1.5 : 0.18;
      }
    },
    obtenerAnclasMundo() {
      raiz.updateMatrixWorld(true);
      return {
        puntoApoyoGato: carroceria.localToWorld(new THREE.Vector3(0.72, 0.34, 0.74)),
        centroEjeDelDer: carroceria.localToWorld(new THREE.Vector3(1.28, 0.34, 0.88)),
      };
    },
  };
}

// =========================================================================
// 5. GATO HIDRÁULICO CON RUEDITAS Y ANCLA `puntaPalanca` PARA IK
// =========================================================================
export function crearGatoHidraulico() {
  const grupo = new THREE.Group();
  const matRojo = new THREE.MeshPhysicalMaterial({ color: '#b53930', roughness: 0.32, metalness: 0.4, clearcoat: 0.5 });
  const matAcero = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25, metalness: 0.82 });
  const matGoma = new THREE.MeshStandardMaterial({ color: '#1e242b', roughness: 0.88 });

  // Placas laterales + 4 rueditas metálicas en y = 0.035
  [-0.10, 0.10].forEach((zP) => {
    const placa = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.025), matRojo);
    placa.position.set(0, 0.08, zP);
    grupo.add(placa);
  });
  [[-0.22, 0.12], [-0.22, -0.12], [0.22, 0.12], [0.22, -0.12]].forEach(([rx, rz]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 12), matAcero);
    r.rotation.x = Math.PI / 2;
    r.position.set(rx, 0.035, rz);
    grupo.add(r);
  });

  // Brazo elevador con platillo dentado
  const brazoPivot = new THREE.Group();
  brazoPivot.position.set(-0.14, 0.10, 0);
  const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.055, 0.09), matAcero);
  brazo.position.set(0.20, 0, 0);
  const platillo = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.035, 14), matGoma);
  platillo.position.set(0.40, 0.04, 0);
  brazoPivot.add(brazo, platillo);
  grupo.add(brazoPivot);

  // Palanca articulada con empuñadura negra estriada (hacia +Z para acceso limpio del personaje)
  const palancaPivot = new THREE.Group();
  palancaPivot.position.set(-0.22, 0.11, 0);
  const varilla = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 10), matAcero);
  varilla.rotation.x = Math.PI / 2;
  varilla.position.set(0, 0, 0.36);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.18, 12), matGoma);
  mango.rotation.x = Math.PI / 2;
  mango.position.set(0, 0, 0.68);
  palancaPivot.add(varilla, mango);
  grupo.add(palancaPivot);

  activarSombras(grupo);

  return {
    grupo,
    actualizar({ progresoElevacion = 0, anguloPalanca = 0.45 } = {}) {
      brazoPivot.rotation.z = THREE.MathUtils.lerp(0.10, 0.68, THREE.MathUtils.clamp(progresoElevacion, 0, 1));
      palancaPivot.rotation.x = -anguloPalanca;
    },
    obtenerAnclasMundo() {
      grupo.updateMatrixWorld(true);
      return {
        puntaPalanca: palancaPivot.localToWorld(new THREE.Vector3(0, 0, 0.68)),
        platillo: brazoPivot.localToWorld(new THREE.Vector3(0.40, 0.05, 0)),
      };
    },
  };
}

// =========================================================================
// 6. LLAVE CRUZ CROMADA CON ANCLAS `agarreIzq` Y `agarreDer` QUE ROTAN EN VIVO
// =========================================================================
export function crearLlaveCruz() {
  const grupo = new THREE.Group();
  const matCromo = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.2, metalness: 0.88 });

  // Eje Z va desde la boca (z = 0 en la tuerca) hasta el cruce (z = 0.22)
  const ejeTuerca = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 12), matCromo);
  ejeTuerca.rotation.x = Math.PI / 2;
  ejeTuerca.position.z = 0.14;
  const bocaHex = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.06, 6), matCromo);
  bocaHex.rotation.x = Math.PI / 2;
  bocaHex.position.z = 0.02;

  const barraTrans = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 12), matCromo);
  barraTrans.rotation.z = Math.PI / 2;
  barraTrans.position.z = 0.22;

  [-0.22, 0.22].forEach((xB) => {
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.045, 6), matCromo);
    copa.rotation.z = Math.PI / 2;
    copa.position.set(xB, 0, 0.22);
    grupo.add(copa);
  });

  grupo.add(ejeTuerca, bocaHex, barraTrans);
  activarSombras(grupo);

  return {
    grupo,
    obtenerAnclasMundo() {
      grupo.updateMatrixWorld(true);
      return {
        agarreIzq: grupo.localToWorld(new THREE.Vector3(-0.18, 0, 0.22)),
        agarreDer: grupo.localToWorld(new THREE.Vector3(0.18, 0, 0.22)),
      };
    },
  };
}

// =========================================================================
// 7. PERRO PROCEDURAL DETALLADO (Ojos con catchlight + collar con placa)
// =========================================================================
export function crearPerroProcedural({ color = '#c48a4f', escala = 0.92 } = {}) {
  const grupo = new THREE.Group();
  const matPelo = new THREE.MeshStandardMaterial({ color, roughness: 0.84 });
  const matOscuro = new THREE.MeshStandardMaterial({ color: '#2b221c', roughness: 0.45 });
  const matCollar = new THREE.MeshStandardMaterial({ color: '#c44536', roughness: 0.6 });
  const matPlaca = new THREE.MeshStandardMaterial({ color: '#f4c95d', roughness: 0.25, metalness: 0.85 });

  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.36, 8, 14), matPelo);
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.position.set(0, 0.34, 0);
  grupo.add(cuerpo);

  const cabezaGrupo = new THREE.Group();
  cabezaGrupo.position.set(0.28, 0.48, 0);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), matPelo);
  const hocico = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.07, 6, 10), matPelo);
  hocico.rotation.z = Math.PI / 2;
  hocico.position.set(0.11, -0.025, 0);
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), matOscuro);
  nariz.position.set(0.175, -0.01, 0);

  [-0.088, 0.088].forEach((zO) => {
    const oreja = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.09, 4, 8), matOscuro);
    oreja.position.set(-0.02, 0.01, zO);
    oreja.rotation.x = zO > 0 ? 0.28 : -0.28;
    cabezaGrupo.add(oreja);

    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), matOscuro);
    ojo.position.set(0.092, 0.04, zO * 0.55);
    const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    brillo.position.set(0.106, 0.047, zO * 0.58);
    cabezaGrupo.add(ojo, brillo);
  });

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 16), matCollar);
  collar.rotation.y = Math.PI / 2;
  collar.position.set(-0.06, -0.08, 0);
  const placa = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 12), matPlaca);
  placa.rotation.z = Math.PI / 2;
  placa.position.set(0.04, -0.17, 0);

  cabezaGrupo.add(cabeza, hocico, nariz, collar, placa);
  grupo.add(cabezaGrupo);

  [[0.16, 0.16, 0.09], [0.16, 0.16, -0.09], [-0.18, 0.16, 0.09], [-0.18, 0.16, -0.09]].forEach(([px, py, pz]) => {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.030, 0.32, 10), matPelo);
    pata.position.set(px, py, pz);
    const patita = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), matPelo);
    patita.scale.set(1.25, 0.65, 1.0);
    patita.position.set(px + 0.018, 0.022, pz);
    grupo.add(pata, patita);
  });

  const colaPivot = new THREE.Group();
  colaPivot.position.set(-0.28, 0.40, 0);
  const colaMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.22, 6, 8), matPelo);
  colaMesh.position.set(-0.08, 0.09, 0);
  colaMesh.rotation.z = 0.65;
  colaPivot.add(colaMesh);
  grupo.add(colaPivot);

  grupo.scale.setScalar(escala);
  activarSombras(grupo);

  return {
    grupo,
    animar(frame, velCola = 0.35) {
      colaPivot.rotation.y = Math.sin(frame * velCola) * 0.55;
      cabezaGrupo.rotation.z = Math.sin(frame * 0.08) * 0.07;
    },
  };
}
