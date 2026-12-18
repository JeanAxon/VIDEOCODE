// siluetaQuimera3d.js — Atlas anatómico humano 3D de alta fidelidad:
// - Cerebro esculpido con circunvoluciones/surcos reales + cerebelo + tronco
// - Pulmones con forma anatómica real (ápice, base diafragmática cóncava, escotadura cardíaca) + tráquea/bronquios
// - Hígado bilobulado, estómago en J, páncreas, riñones, intestino delgado y colon en marco
// - Red arterial/venosa orgánica de 24+ ramas curvas con 45 micro-pulsos celulares
// - Sistema útero-ovárico anatómico para beat_03
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

function crearTorsoAnatomico(material) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, -1.22),
    new THREE.Vector2(0.42, -1.16),
    new THREE.Vector2(0.44, -0.88),
    new THREE.Vector2(0.36, -0.58),
    new THREE.Vector2(0.32, -0.32),
    new THREE.Vector2(0.39, -0.02),
    new THREE.Vector2(0.49, 0.25),
    new THREE.Vector2(0.57, 0.43),
    new THREE.Vector2(0.42, 0.53),
    new THREE.Vector2(0.18, 0.59),
    new THREE.Vector2(0.135, 0.69),
    new THREE.Vector2(0.125, 0.78),
  ];
  const geoTorso = new THREE.LatheGeometry(pts, 36);
  geoTorso.scale(1.04, 1.0, 0.58);
  g.add(new THREE.Mesh(geoTorso, material));

  // Cabeza esculpida (cráneo + mandíbula suave)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 22), material);
  cranium.position.set(0, 1.04, -0.01);
  cranium.scale.set(0.86, 1.03, 0.96);
  g.add(cranium);

  const mandibula = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.12, 0.22, 20), material);
  mandibula.position.set(0, 0.85, 0.04);
  mandibula.scale.set(0.95, 1.0, 0.95);
  g.add(mandibula);

  // Hombros + brazos
  for (const s of [-1, 1]) {
    const deltoides = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), material);
    deltoides.position.set(s * 0.53, 0.36, 0);
    deltoides.scale.set(0.95, 1.12, 0.85);
    g.add(deltoides);

    const curvaBrazo = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.54, 0.34, 0),
      new THREE.Vector3(s * 0.61, -0.08, 0.02),
      new THREE.Vector3(s * 0.64, -0.58, 0.05),
      new THREE.Vector3(s * 0.62, -0.98, 0.07),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaBrazo, 20, 0.10, 14, false), material));
  }

  return g;
}

function crearCajaToracica() {
  const g = new THREE.Group();
  const matHueso = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.20,
  });

  const esternon = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.36, 6, 10), matHueso);
  esternon.position.set(0, 0.25, 0.23);
  g.add(esternon);

  for (const s of [-1, 1]) {
    const curvaClav = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.04, 0.49, 0.19),
      new THREE.Vector3(s * 0.26, 0.52, 0.14),
      new THREE.Vector3(s * 0.49, 0.44, 0.04),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaClav, 14, 0.018, 8, false), matHueso));
  }

  for (let i = 0; i < 6; i++) {
    const y = 0.41 - i * 0.092;
    const ancho = 0.35 + Math.sin((i / 5) * Math.PI) * 0.09;
    const prof = 0.22 + Math.sin((i / 5) * Math.PI) * 0.04;
    for (const s of [-1, 1]) {
      const curvaCostilla = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.03, y + 0.03, -0.17),
        new THREE.Vector3(s * ancho, y, -0.02),
        new THREE.Vector3(s * (ancho * 0.72), y - 0.04, prof),
        new THREE.Vector3(s * (i < 4 ? 0.04 : 0.15), y - 0.06, prof * 0.92),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaCostilla, 16, 0.013, 8, false), matHueso));
    }
  }

  for (let i = 0; i < 15; i++) {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 10), matHueso);
    v.position.set(0, 0.62 - i * 0.105, -0.17);
    g.add(v);
  }
  return g;
}

function crearCerebroAnatomico() {
  const g = new THREE.Group();
  const matCorteza = materialToonOrganico(0xf4c27a, {
    emisivo: 0xd97706,
    intensidadEmisiva: 0.42,
  });
  const matCerebelo = materialToonOrganico(0xe09f67, {
    emisivo: 0x9a3412,
    intensidadEmisiva: 0.32,
  });
  const matSurcos = new THREE.MeshBasicMaterial({
    color: 0x7c2d12,
    transparent: true,
    opacity: 0.55,
  });

  // Dos hemisferios cerebrales esculpidos con desplazamiento sinusoidal de circunvoluciones (gyri/sulci reales)
  for (const s of [-1, 1]) {
    const geoHem = new THREE.SphereGeometry(0.118, 28, 24);
    const pos = geoHem.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      // Aplanar la cara medial (fisura interhemisférica)
      if (s * x < -0.02) x *= 0.42;
      // Lóbulo temporal inferior lateral y perfil occipital/frontal
      const gyri =
        Math.sin(x * 46 + y * 34) * 0.0085 +
        Math.cos(z * 42 - y * 38) * 0.0075 +
        Math.sin(z * 28 + x * 32) * 0.0055;
      const len = Math.sqrt(x * x + y * y + z * z) || 1;
      pos.setXYZ(i, x + (x / len) * gyri, y + (y / len) * gyri, z + (z / len) * gyri);
    }
    geoHem.computeVertexNormals();
    const hem = new THREE.Mesh(geoHem, matCorteza);
    hem.position.set(s * 0.068, 1.07, 0.0);
    hem.scale.set(0.86, 0.92, 1.18);
    g.add(hem);

    // Surcos oscuros sutiles sobre la superficie frontal para lectura inmediata en planos medios
    for (let k = 0; k < 3; k++) {
      const curvaSurco = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * (0.025 + k * 0.025), 1.13 - k * 0.035, 0.115),
        new THREE.Vector3(s * (0.085 + k * 0.015), 1.11 - k * 0.04, 0.105),
        new THREE.Vector3(s * (0.125), 1.06 - k * 0.035, 0.065),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaSurco, 12, 0.005, 6, false), matSurcos));
    }
  }

  // Cerebelo estriado posterior + tronco encefálico
  const cerebelo = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), matCerebelo);
  cerebelo.position.set(0, 0.94, -0.075);
  cerebelo.scale.set(1.48, 0.72, 0.85);
  g.add(cerebelo);

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.17, 12), matCerebelo);
  tronco.position.set(0, 0.86, -0.025);
  g.add(tronco);

  return { grupo: g, matCorteza };
}

function crearPulmonesAnatomicos() {
  const g = new THREE.Group();
  const matPulmon = materialToonOrganico(0xf48fb1, {
    emisivo: 0x9d174d,
    intensidadEmisiva: 0.25,
    opacidad: 0.62,
  });
  const matTraquea = materialToonOrganico(0xe0f2fe, {
    emisivo: COLORES_3D.cian,
    intensidadEmisiva: 0.30,
  });

  // Tráquea con anillos cartilaginosos
  const traquea = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, 0.30, 12), matTraquea);
  traquea.position.set(0, 0.56, -0.03);
  g.add(traquea);
  for (let i = 0; i < 6; i++) {
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 6, 14), matTraquea);
    anillo.position.set(0, 0.44 + i * 0.044, -0.03);
    anillo.rotation.x = Math.PI / 2;
    g.add(anillo);
  }

  // Forma anatómica real de cada pulmón (ápice superior estrecho, borde costal convexo, base diafragmática cóncava,
  // y escotadura cardíaca pronunciada en el pulmón izquierdo del cuerpo = derecha en pantalla)
  function crearPulmonForma(esIzquierdoAnatomico) {
    const sh = new THREE.Shape();
    if (!esIzquierdoAnatomico) {
      // Pulmón derecho anatómico (lado izquierdo en pantalla, x < 0): 3 lóbulos, más ancho
      sh.moveTo(-0.04, 0.43);
      sh.bezierCurveTo(-0.14, 0.46, -0.26, 0.34, -0.32, 0.14);
      sh.bezierCurveTo(-0.36, 0.00, -0.35, -0.08, -0.30, -0.10);
      sh.bezierCurveTo(-0.20, -0.04, -0.10, -0.04, -0.05, -0.07);
      sh.bezierCurveTo(-0.04, 0.08, -0.03, 0.28, -0.04, 0.43);
    } else {
      // Pulmón izquierdo anatómico (lado derecho en pantalla, x > 0): escotadura cardíaca marcada abajo-centro
      sh.moveTo(0.04, 0.43);
      sh.bezierCurveTo(0.14, 0.46, 0.26, 0.34, 0.31, 0.14);
      sh.bezierCurveTo(0.35, 0.00, 0.34, -0.08, 0.29, -0.10);
      sh.bezierCurveTo(0.20, -0.04, 0.15, -0.02, 0.14, 0.04);
      sh.bezierCurveTo(0.13, 0.12, 0.06, 0.16, 0.04, 0.26);
      sh.bezierCurveTo(0.03, 0.33, 0.03, 0.39, 0.04, 0.43);
    }
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.055,
    });
    geo.translate(0, 0, -0.11);
    return new THREE.Mesh(geo, matPulmon);
  }

  g.add(crearPulmonForma(false));
  g.add(crearPulmonForma(true));

  // Árbol bronquial ramificado visible dentro de ambos pulmones
  for (const s of [-1, 1]) {
    const bronq = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.41, -0.03),
      new THREE.Vector3(s * 0.11, 0.34, -0.04),
      new THREE.Vector3(s * 0.21, 0.21, -0.05),
      new THREE.Vector3(s * 0.25, 0.06, -0.05),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(bronq, 14, 0.015, 8, false), matTraquea));
    const subB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.13, 0.32, -0.04),
      new THREE.Vector3(s * 0.22, 0.34, -0.05),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(subB, 8, 0.010, 6, false), matTraquea));
  }

  return { grupo: g, matPulmon };
}

function crearOrganosAbdominales() {
  const g = new THREE.Group();

  // 1) Hígado bilobulado (cuadrante superior derecho = x negativo en pantalla, debajo del pulmón derecho)
  const matHigado = materialToonOrganico(0xa4161a, { emisivo: 0x660708, intensidadEmisiva: 0.38 });
  const shHig = new THREE.Shape();
  shHig.moveTo(-0.30, -0.12);
  shHig.bezierCurveTo(-0.26, -0.04, -0.08, -0.05, 0.10, -0.11);
  shHig.bezierCurveTo(0.06, -0.17, -0.08, -0.20, -0.18, -0.27);
  shHig.bezierCurveTo(-0.28, -0.32, -0.34, -0.22, -0.30, -0.12);
  const geoHig = new THREE.ExtrudeGeometry(shHig, { depth: 0.10, bevelEnabled: true, bevelSegments: 5, bevelSize: 0.035, bevelThickness: 0.04 });
  geoHig.translate(0, 0, -0.02);
  const higado = new THREE.Mesh(geoHig, matHigado);
  g.add(higado);

  // 2) Estómago en forma de "J" (cuadrante superior izquierdo = x positivo)
  const matEstomago = materialToonOrganico(0xe07a5f, { emisivo: 0x7c2d12, intensidadEmisiva: 0.25 });
  const curvaEst = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, -0.08, -0.01),
    new THREE.Vector3(0.18, -0.14, 0.02),
    new THREE.Vector3(0.22, -0.26, 0.03),
    new THREE.Vector3(0.11, -0.33, 0.02),
    new THREE.Vector3(0.02, -0.28, 0.0),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaEst, 18, 0.068, 12, false), matEstomago));

  // 3) Páncreas (amarillo-ocre detrás/debajo del estómago)
  const matPancreas = materialToonOrganico(0xe9c46a, { emisivo: 0x92400e, intensidadEmisiva: 0.28 });
  const curvaPan = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, -0.31, -0.04),
    new THREE.Vector3(0.08, -0.29, -0.05),
    new THREE.Vector3(0.22, -0.24, -0.06),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaPan, 12, 0.034, 10, false), matPancreas));

  // 4) Riñones (par en forma de frijol en la zona lumbar posterior)
  const matRinon = materialToonOrganico(0x9b2226, { emisivo: 0x4a0812, intensidadEmisiva: 0.3 });
  for (const s of [-1, 1]) {
    const rinon = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.065, 8, 12), matRinon);
    rinon.position.set(s * 0.17, -0.36 + (s < 0 ? -0.02 : 0.02), -0.10);
    rinon.rotation.z = s * 0.2;
    g.add(rinon);
  }

  // 5) Colon (intestino grueso en marco) + asas de intestino delgado
  const matColon = materialToonOrganico(0xc97b84, { emisivo: 0x5c2330, intensidadEmisiva: 0.22, opacidad: 0.78 });
  const curvaColon = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, -0.72, 0.02),
    new THREE.Vector3(-0.24, -0.44, 0.02),
    new THREE.Vector3(0.0, -0.41, 0.04),
    new THREE.Vector3(0.24, -0.44, 0.02),
    new THREE.Vector3(0.22, -0.72, 0.02),
    new THREE.Vector3(0.04, -0.82, -0.01),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaColon, 28, 0.044, 12, false), matColon));

  const matIntestino = materialToonOrganico(0xf2a6a6, { emisivo: 0x7f1d1d, intensidadEmisiva: 0.18, opacidad: 0.72 });
  const ptsInt = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    ptsInt.push(new THREE.Vector3(Math.sin(u * Math.PI * 5) * 0.14, -0.49 - u * 0.26, 0.04 + Math.cos(u * Math.PI * 4) * 0.02));
  }
  const curvaInt = new THREE.CatmullRomCurve3(ptsInt);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaInt, 36, 0.026, 8, false), matIntestino));

  return { grupo: g, higado, matHigado };
}

function crearRedVascularOrganica() {
  const g = new THREE.Group();
  const matArteria = new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: 0.72 });
  const matVena = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.56 });

  // 20 rutas arteriales y venosas curvas, orgánicas y ramificadas por todo el cuerpo
  const rutas = [
    // Carótidas + yugulares curvas hacia hemisferios cerebrales
    [[0.03, 0.30, 0.02], [-0.04, 0.54, 0.02], [-0.08, 0.78, 0.02], [-0.11, 1.02, 0.04]],
    [[0.03, 0.30, 0.02], [0.06, 0.54, 0.02], [0.09, 0.78, 0.02], [0.11, 1.02, 0.04]],
    [[-0.03, 0.32, 0.0], [-0.08, 0.60, -0.01], [-0.12, 0.96, 0.0]],
    [[0.06, 0.32, 0.0], [0.11, 0.60, -0.01], [0.13, 0.96, 0.0]],
    // Ramas cerebrales superiores
    [[-0.11, 1.02, 0.04], [-0.06, 1.12, 0.08], [-0.02, 1.14, 0.04]],
    [[0.11, 1.02, 0.04], [0.06, 1.12, 0.08], [0.02, 1.14, 0.04]],
    // Aorta descendente + vena cava inferior (curvatura anatómica)
    [[0.02, 0.28, -0.03], [-0.03, 0.02, -0.04], [-0.02, -0.28, -0.04], [-0.01, -0.62, -0.02]],
    [[-0.05, 0.28, -0.02], [-0.07, -0.02, -0.03], [-0.06, -0.34, -0.03], [-0.04, -0.64, -0.02]],
    // Subclavias y braquiales curvas hacia ambos brazos
    [[0.02, 0.38, 0.01], [-0.22, 0.44, 0.02], [-0.46, 0.34, 0.01], [-0.58, -0.06, 0.03], [-0.62, -0.68, 0.06]],
    [[0.04, 0.38, 0.01], [0.24, 0.44, 0.02], [0.47, 0.34, 0.01], [0.59, -0.06, 0.03], [0.63, -0.68, 0.06]],
    [[-0.04, 0.36, -0.01], [-0.26, 0.41, -0.01], [-0.50, 0.26, 0.0], [-0.60, -0.28, 0.03]],
    [[0.05, 0.36, -0.01], [0.28, 0.41, -0.01], [0.51, 0.26, 0.0], [0.61, -0.28, 0.03]],
    // Ramas pulmonares izquierda y derecha
    [[0.02, 0.26, -0.01], [-0.14, 0.28, -0.04], [-0.26, 0.16, -0.05]],
    [[0.05, 0.26, -0.01], [0.16, 0.28, -0.04], [0.27, 0.16, -0.05]],
    // Ramas hepática, esplénica y renales
    [[-0.02, -0.14, -0.03], [-0.15, -0.16, 0.02], [-0.24, -0.20, 0.04]],
    [[-0.02, -0.20, -0.03], [0.12, -0.22, 0.02], [0.20, -0.24, 0.03]],
    [[-0.02, -0.36, -0.04], [-0.16, -0.37, -0.09]],
    [[-0.02, -0.35, -0.04], [0.16, -0.34, -0.09]],
    // Ilíacas y femorales curvas hacia pelvis y piernas
    [[-0.01, -0.62, -0.02], [-0.14, -0.80, 0.01], [-0.24, -1.14, 0.02]],
    [[-0.01, -0.62, -0.02], [0.14, -0.80, 0.01], [0.24, -1.14, 0.02]],
  ];

  const curvas = [];
  for (let i = 0; i < rutas.length; i++) {
    const c = new THREE.CatmullRomCurve3(rutas[i].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    curvas.push(c);
    const esPrincipal = i === 6 || i === 7;
    const radio = esPrincipal ? 0.018 : 0.0095;
    const mat = i % 2 === 0 ? matArteria : matVena;
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 22, radio, 6, false), mat));
  }

  // 46 micro-células doradas diminutas viajando a lo largo de todas las venas y arterias
  const geoPulso = new THREE.SphereGeometry(0.018, 8, 8);
  const matPulso = new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado });
  const pulsos = [];
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(geoPulso, matPulso);
    g.add(m);
    pulsos.push({
      m,
      curva: curvas[i % curvas.length],
      offset: (i * 0.29) % 1,
      vel: 0.24 + (i % 5) * 0.07,
    });
  }
  return { grupo: g, pulsos };
}

function crearSistemaOvarico() {
  const g = new THREE.Group();
  const matUtero = new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado, transparent: true, opacity: 0 });
  const matOvario = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0 });

  const utero = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), matUtero);
  utero.position.set(0, -0.82, 0.06);
  utero.scale.set(0.95, 1.22, 0.72);
  g.add(utero);

  const ovarios = [];
  for (const s of [-1, 1]) {
    const trompa = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.05, -0.76, 0.06),
      new THREE.Vector3(s * 0.16, -0.72, 0.06),
      new THREE.Vector3(s * 0.22, -0.78, 0.07),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(trompa, 12, 0.015, 8, false), matUtero));

    const ov = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), matOvario);
    ov.position.set(s * 0.22, -0.80, 0.07);
    ov.scale.set(1.2, 0.85, 0.85);
    g.add(ov);
    ovarios.push(ov);
  }
  return { grupo: g, matUtero, matOvario, ovarios };
}

export function crearSiluetaQuimera() {
  const grupo = new THREE.Group();
  grupo.name = 'silueta_quimera';

  const matCuerpo = new THREE.MeshPhongMaterial({
    color: 0x0b4870,
    emissive: COLORES_3D.cian,
    emissiveIntensity: 0.26,
    shininess: 115,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const capaCuerpo = crearTorsoAnatomico(matCuerpo);
  grupo.add(capaCuerpo);

  const cajaToracica = crearCajaToracica();
  const redVascular = crearRedVascularOrganica();
  const cerebroObj = crearCerebroAnatomico();
  const pulmonesObj = crearPulmonesAnatomicos();
  const abdomenObj = crearOrganosAbdominales();
  const ovaricoObj = crearSistemaOvarico();

  grupo.add(
    cajaToracica,
    redVascular.grupo,
    cerebroObj.grupo,
    pulmonesObj.grupo,
    abdomenObj.grupo,
    ovaricoObj.grupo
  );

  etiquetar(grupo, { nombre: 'silueta_quimera', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    cerebro: cerebroObj.grupo,
    pulmones: pulmonesObj.grupo,
    higado: abdomenObj.higado,
    focoOvarico: ovaricoObj.grupo,
    actualizar(t, estado = {}) {
      const {
        opacidad = 0.24,
        brilloOrganos = 0.65,
        brilloOvario = 0,
        vitral = 0,
        respiracion = 1,
      } = estado;

      const resp = 1 + Math.sin(t * 2.2) * 0.015 * respiracion;
      grupo.scale.set(resp, resp, resp);

      const respPulm = 1 + Math.sin(t * 2.2) * 0.04 * respiracion;
      pulmonesObj.grupo.scale.set(respPulm, 1 + Math.sin(t * 2.2) * 0.02, respPulm);

      matCuerpo.opacity = Math.min(0.32, opacidad);
      matCuerpo.emissive.setHex(COLORES_3D.cian).lerp(new THREE.Color(COLORES_3D.dorado), vitral * 0.35);
      matCuerpo.emissiveIntensity = 0.26 + vitral * 0.25;

      cerebroObj.matCorteza.emissiveIntensity = 0.38 + brilloOrganos * 0.45 + Math.sin(t * 4.5) * 0.1;
      pulmonesObj.matPulmon.emissiveIntensity = 0.22 + brilloOrganos * 0.35;
      abdomenObj.matHigado.emissiveIntensity = 0.28 + brilloOrganos * 0.42;

      ovaricoObj.matUtero.opacity = brilloOvario * 0.78;
      ovaricoObj.matOvario.opacity = brilloOvario * 0.98;
      for (const ov of ovaricoObj.ovarios) {
        ov.scale.setScalar(1 + Math.sin(t * 6.0) * 0.16);
      }

      for (let i = 0; i < redVascular.pulsos.length; i++) {
        const p = redVascular.pulsos[i];
        const u = (p.offset + t * p.vel) % 1;
        p.m.position.copy(p.curva.getPointAt(u));
        p.m.scale.setScalar((0.75 + 0.55 * Math.sin(u * Math.PI)) * (0.85 + vitral * 0.45));
      }
    },
  };
}
