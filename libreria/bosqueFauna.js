import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
  crearAleatorio,
} from '@motor/materiales.js';

/**
 * Crea un fondo de bosque pastel cel-shaded ubicado estrictamente detrás y a los lados
 * (Z <= -3.4) para respetar la cuarta pared abierta y mantener despejado el 24% superior del HUD.
 */
export function crearBosqueFondo({ semilla = 2026 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'bosque_fondo';

  const rand = crearAleatorio(semilla);

  // Colinas suaves en el horizonte lejano (Z = -13..-17)
  const matColina1 = crearMaterialToon(0xa7c97e);
  const matColina2 = crearMaterialToon(0x93b86b);
  const colinas = [
    { x: -6.5, z: -13.5, rx: 7.5, ry: 2.2, rz: 4.0, mat: matColina1 },
    { x: 1.5, z: -15.5, rx: 9.0, ry: 2.6, rz: 4.5, mat: matColina2 },
    { x: 8.5, z: -13.0, rx: 7.0, ry: 2.1, rz: 4.0, mat: matColina1 },
  ];
  for (const c of colinas) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), c.mat);
    m.scale.set(c.rx, c.ry, c.rz);
    m.position.set(c.x, -0.35, c.z);
    m.receiveShadow = true;
    m.userData.sinContorno = true;
    grupo.add(m);
  }

  // Árboles estilizados cel-shaded (tronco cálido + copa de 2-3 esferas/conos en verdes pastel)
  const matTronco = crearMaterialToon(0x8d5f3c);
  const matsCopa = [
    crearMaterialToon(0x74a34d),
    crearMaterialToon(0x84b35a),
    crearMaterialToon(0x659244),
  ];

  // Posiciones en arco trasero con copas contenidas para mantener despejado el 24% superior del HUD
  const posicionesArboles = [
    { x: -6.4, z: -5.2, esc: 0.78, tipo: 'frondoso' },
    { x: -4.8, z: -7.4, esc: 0.86, tipo: 'pino' },
    { x: -3.2, z: -9.4, esc: 0.80, tipo: 'frondoso' },
    { x: -1.1, z: -10.2, esc: 0.76, tipo: 'pino' },
    { x: 1.1, z: -10.5, esc: 0.82, tipo: 'frondoso' },
    { x: 3.1, z: -9.2, esc: 0.80, tipo: 'pino' },
    { x: 4.7, z: -6.8, esc: 0.84, tipo: 'frondoso' },
    { x: 6.2, z: -4.8, esc: 0.78, tipo: 'pino' },
    { x: -7.8, z: -8.2, esc: 0.88, tipo: 'pino' },
    { x: 7.4, z: -8.4, esc: 0.85, tipo: 'frondoso' },
    { x: -4.1, z: -4.4, esc: 0.68, tipo: 'frondoso' },
    { x: 3.9, z: -4.4, esc: 0.72, tipo: 'pino' },
  ];

  posicionesArboles.forEach((p, idx) => {
    const arbol = new THREE.Group();
    const matCopa = matsCopa[idx % matsCopa.length];

    const hTronco = 1.35 * p.esc;
    const tronco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * p.esc, 0.17 * p.esc, hTronco, 10),
      matTronco
    );
    tronco.position.y = hTronco * 0.5;
    tronco.castShadow = true;
    tronco.receiveShadow = true;
    agregarAristasNegras(tronco, { anguloUmbral: 34, opacidad: 0.55 });
    arbol.add(tronco);

    if (p.tipo === 'pino') {
      for (let i = 0; i < 3; i++) {
        const r = (0.82 - i * 0.20) * p.esc;
        const h = (1.10 - i * 0.14) * p.esc;
        const cono = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), matCopa);
        cono.position.y = hTronco * 0.85 + i * (0.58 * p.esc) + h * 0.42;
        cono.castShadow = true;
        arbol.add(cono);
      }
    } else {
      const copaCentro = new THREE.Mesh(new THREE.DodecahedronGeometry(0.86 * p.esc, 1), matCopa);
      copaCentro.position.y = hTronco + 0.58 * p.esc;
      copaCentro.castShadow = true;
      arbol.add(copaCentro);

      for (const [dx, dy, dz, r] of [
        [-0.48, -0.12, 0.18, 0.56],
        [0.48, -0.08, -0.12, 0.54],
        [0.05, 0.42, -0.15, 0.52],
      ]) {
        const sub = new THREE.Mesh(new THREE.DodecahedronGeometry(r * p.esc, 1), matCopa);
        sub.position.set(dx * p.esc, hTronco + (0.58 + dy) * p.esc, dz * p.esc);
        arbol.add(sub);
      }
    }

    arbol.position.set(p.x, 0, p.z);
    arbol.rotation.y = rand() * Math.PI * 2;
    grupo.add(arbol);
  });

  // Arbustos bajos ubicados en claros limpios (>= 1.8 unidades lejos de cualquier tronco para cero sobreposición)
  const matArbusto = crearMaterialToon(0x7eb052);
  const matPasto = crearMaterialToon(0x699b42);
  const arbustos = [
    [-5.6, -3.2, 0.44],
    [-1.8, -5.6, 0.42],
    [1.9, -5.4, 0.46],
    [5.4, -3.1, 0.42],
  ];
  for (const [ax, az, r] of arbustos) {
    // Semiesfera apoyada exactamente al ras del suelo (Y = 0.004) para evitar fusión o hundimiento
    const arb = new THREE.Mesh(
      new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      matArbusto
    );
    arb.scale.set(1.25, 0.88, 1.05);
    arb.position.set(ax, 0.004, az);
    arb.userData.sinContorno = true;
    grupo.add(arb);
  }

  // Manojitos de pasto comestible justo donde pasta el antílope (-2.3, -3.4)
  for (let i = 0; i < 16; i++) {
    const px = -3.4 + rand() * 5.8;
    const pz = -2.8 - rand() * 3.0;
    const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 5), matPasto);
    hoja.position.set(px, 0.11, pz);
    hoja.rotation.z = (rand() - 0.5) * 0.35;
    hoja.userData.sinContorno = true;
    grupo.add(hoja);
  }

  return { grupo };
}

/**
 * Crea un antílope cel-shaded articulado que puede:
 *  - 'pastando': comer pasto y alzar la cabeza alerta de forma cíclica determinista
 *  - 'huyendo': sobresaltarse y salir corriendo hacia la izquierda con galope articulado
 */
export function crearAntilope({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'antilope_fondo';

  const cuerpoGrupo = new THREE.Group();
  grupo.add(cuerpoGrupo);

  const matPelaje = crearMaterialToon(0xc88b52);
  const matPanza = crearMaterialToon(0xf0e4cf);
  const matCuerno = crearMaterialToon(0x3a322c);
  const matPezuna = crearMaterialToon(0x2c2724);
  const matOjo = crearMaterialToon(0x141414);

  // Torso esbelto orientado hacia +X (luego se puede girar con grupo.rotation.y)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.62, 6, 12), matPelaje);
  torso.rotation.z = Math.PI / 2;
  torso.position.set(0, 0.88, 0);
  torso.castShadow = true;
  agregarAristasNegras(torso, { anguloUmbral: 32, opacidad: 0.7 });
  cuerpoGrupo.add(torso);

  const panza = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.52, 4, 10), matPanza);
  panza.rotation.z = Math.PI / 2;
  panza.position.set(0, 0.78, 0);
  panza.userData.sinContorno = true;
  cuerpoGrupo.add(panza);

  // Colita blanca
  const cola = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 8), matPanza);
  cola.position.set(-0.46, 0.90, 0);
  cola.rotation.z = 0.55;
  cuerpoGrupo.add(cola);

  // 4 patas articuladas desde la cadera/hombro
  const crearPata = (x, z) => {
    const pivote = new THREE.Group();
    pivote.position.set(x, 0.76, z);
    const muslo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.036, 0.72, 8), matPelaje);
    muslo.position.y = -0.36;
    muslo.castShadow = true;
    pivote.add(muslo);

    const pezuna = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.07, 8), matPezuna);
    pezuna.position.y = -0.73;
    pivote.add(pezuna);
    cuerpoGrupo.add(pivote);
    return pivote;
  };

  const pataDelIzq = crearPata(0.28, 0.11);
  const pataDelDer = crearPata(0.28, -0.11);
  const pataTraIzq = crearPata(-0.28, 0.11);
  const pataTraDer = crearPata(-0.28, -0.11);

  // Pivote del cuello (en el pecho delantero x = 0.34, y = 0.96)
  const pivoteCuello = new THREE.Group();
  pivoteCuello.position.set(0.32, 0.96, 0);
  cuerpoGrupo.add(pivoteCuello);

  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.56, 10), matPelaje);
  cuello.position.set(0.10, 0.24, 0);
  cuello.rotation.z = -0.32;
  cuello.castShadow = true;
  pivoteCuello.add(cuello);

  // Cabeza en la punta del cuello
  const cabezaGrupo = new THREE.Group();
  cabezaGrupo.position.set(0.20, 0.50, 0);
  pivoteCuello.add(cabezaGrupo);

  const craneo = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), matPelaje);
  craneo.scale.set(1.25, 0.92, 0.85);
  cabezaGrupo.add(craneo);

  const hocico = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.085, 0.22, 10), matPanza);
  hocico.rotation.z = -Math.PI / 2;
  hocico.position.set(0.16, -0.03, 0);
  cabezaGrupo.add(hocico);

  // Ojos
  for (const dz of [-0.085, 0.085]) {
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), matOjo);
    ojo.position.set(0.05, 0.03, dz);
    cabezaGrupo.add(ojo);
  }

  // Orejas
  for (const dz of [-0.09, 0.09]) {
    const oreja = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.15, 7), matPelaje);
    oreja.position.set(-0.05, 0.12, dz);
    oreja.rotation.z = 0.45;
    oreja.rotation.x = dz > 0 ? 0.35 : -0.35;
    cabezaGrupo.add(oreja);
  }

  // Cuernos largos curvos hacia atrás (silueta inconfundible de antílope)
  for (const dz of [-0.048, 0.048]) {
    const curvaCuerno = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.09, dz),
      new THREE.Vector3(-0.10, 0.30, dz * 1.4),
      new THREE.Vector3(-0.26, 0.44, dz * 1.7),
      new THREE.Vector3(-0.22, 0.52, dz * 1.5),
    ]);
    const cuerno = new THREE.Mesh(new THREE.TubeGeometry(curvaCuerno, 14, 0.020, 7, false), matCuerno);
    cabezaGrupo.add(cuerno);
  }

  // Polvo de pezuñas al correr (3 esferitas simples deterministas)
  const polvoGrupo = new THREE.Group();
  const matPolvo = crearMaterialToon(0xece6d4);
  const bolitasPolvo = [];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), matPolvo);
    b.userData.sinContorno = true;
    polvoGrupo.add(b);
    bolitasPolvo.push(b);
  }
  polvoGrupo.visible = false;
  grupo.add(polvoGrupo);

  grupo.scale.setScalar(escala);

  /**
   * Actualiza la animación determinista del antílope:
   * - modo 'pastando': baja a comer pasto y alza la cabeza cíclicamente cada 4.4 s
   * - modo 'huyendo': se asusta (progreso 0..0.22) y sale corriendo hacia la izquierda (0.22..1.0)
   */
  function actualizar(tGlobal, { modo = 'pastando', progresoHuida = 0 } = {}) {
    polvoGrupo.visible = false;
    cuerpoGrupo.position.set(0, 0, 0);
    cuerpoGrupo.rotation.set(0, 0, 0);

    if (modo === 'pastando') {
      // Posición despejada más atrás a la izquierda: visible en el claro sin encimarse con el lavabo
      grupo.position.set(-3.35, 0, -4.85);
      grupo.rotation.y = 0.26;

      // Ciclo de 4.4 s: 0..2.2 s agachado comiendo, 2.2..2.7 s levanta la cabeza, 2.7..3.9 s alerta, 3.9..4.4 s baja
      const ciclo = (tGlobal % 4.4) / 4.4;
      let agachado = 0; // 1 = comiendo pasto, 0 = cabeza alzada alerta
      if (ciclo < 0.48) {
        agachado = 1.0;
      } else if (ciclo < 0.58) {
        agachado = 1.0 - (ciclo - 0.48) / 0.10;
      } else if (ciclo < 0.86) {
        agachado = 0.0;
      } else {
        agachado = (ciclo - 0.86) / 0.14;
      }
      // Suavizado smoothstep
      const s = agachado * agachado * (3 - 2 * agachado);
      const masticar = s > 0.7 ? Math.sin(tGlobal * 11.0) * 0.09 : 0;
      const mirarLados = s < 0.25 ? Math.sin(tGlobal * 2.6) * 0.32 : 0;

      // Inclinación del cuello: -1.48 rad agachado al pasto, +0.10 rad erguido alerta
      pivoteCuello.rotation.z = -1.48 * s + 0.08 * (1 - s) + masticar;
      cabezaGrupo.rotation.y = mirarLados;
      cabezaGrupo.rotation.z = 0.35 * s;

      // Patas estables con ligera respiración
      pataDelIzq.rotation.z = 0.05 * s;
      pataDelDer.rotation.z = -0.05 * s;
      pataTraIzq.rotation.z = 0;
      pataTraDer.rotation.z = 0;
      cola.rotation.z = 0.55 + Math.sin(tGlobal * 3.5) * 0.12;
    } else {
      // MODO HUYENDO (Beat 9): sobresalto (0..0.22) + carrera despavorida hacia la izquierda (0.22..1.0)
      if (progresoHuida < 0.22) {
        const f = progresoHuida / 0.22;
        grupo.position.set(-3.35, 0, -4.85);
        // Gira rápido la cabeza hacia la derecha (donde aparece el león) y pega un respingo
        grupo.rotation.y = 0.26 + f * 0.45;
        cuerpoGrupo.position.y = Math.sin(f * Math.PI) * 0.28;
        pivoteCuello.rotation.z = 0.28; // Cabeza bien alta asustado
        cabezaGrupo.rotation.y = -0.35;
        cabezaGrupo.rotation.z = 0;
        pataDelIzq.rotation.z = -0.25 * Math.sin(f * Math.PI);
        pataDelDer.rotation.z = -0.25 * Math.sin(f * Math.PI);
        pataTraIzq.rotation.z = 0.25 * Math.sin(f * Math.PI);
        pataTraDer.rotation.z = 0.25 * Math.sin(f * Math.PI);
      } else {
        const u = (progresoHuida - 0.22) / 0.78;
        // Se da media vuelta hacia -X y corre acelerando fuera de pantalla
        const easeAcel = u * u * 0.35 + u * 0.65;
        grupo.position.set(-3.35 - easeAcel * 10.5, 0, -4.85 - u * 1.2);
        grupo.rotation.y = Math.PI + 0.12; // Mirando hacia -X (izquierda)

        // Galope articulado rápido
        const faseGalope = tGlobal * 18.0;
        cuerpoGrupo.position.y = Math.abs(Math.sin(faseGalope)) * 0.32;
        cuerpoGrupo.rotation.z = Math.cos(faseGalope) * 0.14;

        pivoteCuello.rotation.z = -0.15 + Math.sin(faseGalope) * 0.08;
        cabezaGrupo.rotation.y = 0;
        cabezaGrupo.rotation.z = 0.15;

        const angDel = Math.sin(faseGalope) * 0.78;
        const angTra = -Math.sin(faseGalope + 0.45) * 0.78;
        pataDelIzq.rotation.z = angDel;
        pataDelDer.rotation.z = angDel * 0.85 + 0.12;
        pataTraIzq.rotation.z = angTra;
        pataTraDer.rotation.z = angTra * 0.85 - 0.12;
        cola.rotation.z = 1.15;

        // Nubecitas de polvo detrás de las pezuñas
        polvoGrupo.visible = true;
        for (let i = 0; i < bolitasPolvo.length; i++) {
          const p = (tGlobal * 3.2 + i * 0.25) % 1;
          bolitasPolvo[i].position.set(-0.55 - p * 0.85, 0.08 + p * 0.28, (i % 2 === 0 ? 0.12 : -0.12));
          bolitasPolvo[i].scale.setScalar(Math.max(0.001, (1 - p) * 1.15));
        }
      }
    }
  }

  return { grupo, actualizar };
}

/**
 * Crea un león cel-shaded real (pelaje dorado-ocre, melena marrón esculpida, hocico crema,
 * orejas, patas articuladas apoyadas al ras del suelo y cola con mechón) acechando en el beat 9.
 */
export function crearSiluetaLeon({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'leon_real';

  const matPelaje = crearMaterialToon(0xd49b4b);
  const matPanza = crearMaterialToon(0xf2e2c4);
  const matMelena = crearMaterialToon(0x6b3e26);
  const matNariz = crearMaterialToon(0x2a1f1b);
  const matOjo = crearMaterialToon(0x141414);

  // Cuerpo musculoso agazapado orientado hacia -X (mirando al antílope)
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.76, 6, 14), matPelaje);
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.position.set(0, 0.74, 0);
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 32, opacidad: 0.65 });
  grupo.add(cuerpo);

  const panza = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.62, 4, 10), matPanza);
  panza.rotation.z = Math.PI / 2;
  panza.position.set(0, 0.63, 0);
  panza.userData.sinContorno = true;
  grupo.add(panza);

  // Melena marrón oscura voluminosa y estilizada
  const melena = new THREE.Mesh(new THREE.DodecahedronGeometry(0.40, 1), matMelena);
  melena.scale.set(1.02, 1.10, 0.94);
  melena.position.set(-0.54, 0.94, 0);
  melena.castShadow = true;
  agregarAristasNegras(melena, { anguloUmbral: 32, opacidad: 0.65 });
  grupo.add(melena);

  // Cabeza dorada y hocico crema saliendo de la melena
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), matPelaje);
  cabeza.position.set(-0.74, 0.92, 0);
  grupo.add(cabeza);

  const hocico = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.16), matPanza);
  hocico.position.set(-0.90, 0.86, 0);
  grupo.add(hocico);

  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), matNariz);
  nariz.position.set(-0.98, 0.89, 0);
  grupo.add(nariz);

  for (const dz of [-0.075, 0.075]) {
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), matOjo);
    ojo.position.set(-0.88, 0.97, dz);
    grupo.add(ojo);
  }

  for (const dz of [-0.15, 0.15]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), matPelaje);
    oreja.position.set(-0.56, 1.28, dz);
    grupo.add(oreja);
  }

  // 4 patas musculosas con garras apoyadas exactamente sobre Y = 0.004
  const patas = [];
  for (const [px, pz] of [
    [-0.36, 0.14],
    [-0.36, -0.14],
    [0.36, 0.14],
    [0.36, -0.14],
  ]) {
    const piv = new THREE.Group();
    piv.position.set(px, 0.64, pz);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.058, 0.56, 10), matPelaje);
    p.position.y = -0.28;
    p.castShadow = true;
    piv.add(p);

    const garra = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), matPanza);
    garra.scale.set(1.2, 0.58, 1.0);
    garra.position.set(-0.02, -0.59, 0);
    piv.add(garra);

    grupo.add(piv);
    patas.push(piv);
  }

  // Cola dorada curva con mechón marrón en la punta
  const curvaCola = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.48, 0.78, 0),
    new THREE.Vector3(0.80, 0.66, 0),
    new THREE.Vector3(1.04, 0.94, 0),
  ]);
  const cola = new THREE.Mesh(new THREE.TubeGeometry(curvaCola, 12, 0.034, 7, false), matPelaje);
  grupo.add(cola);

  const mechon = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), matMelena);
  mechon.position.set(1.06, 0.96, 0);
  grupo.add(mechon);

  grupo.scale.setScalar(escala);

  /**
   * El león asoma sigilosamente desde los árboles de la derecha (progreso 0..1 del beat 9).
   */
  function actualizar(tGlobal, progreso) {
    if (progreso < 0.04) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    const u = Math.min(1, (progreso - 0.04) / 0.65);
    const ease = 1 - Math.pow(1 - u, 3);
    // Avanza limpiamente al claro derecho-fondo con cuerpo completo (melena, lomo y cola) visible en cuadro
    grupo.position.set(3.2 - ease * 2.15, 0, -4.35);
    grupo.rotation.y = -0.18;

    // Paso sigiloso de acecho
    const paso = Math.sin(tGlobal * 5.2) * (1 - u * 0.45);
    patas[0].rotation.z = paso * 0.28;
    patas[1].rotation.z = -paso * 0.28;
    patas[2].rotation.z = -paso * 0.28;
    patas[3].rotation.z = paso * 0.28;
    cola.rotation.y = Math.sin(tGlobal * 3.8) * 0.16;
  }

  return { grupo, actualizar };
}

export const crearLeon = crearSiluetaLeon;
