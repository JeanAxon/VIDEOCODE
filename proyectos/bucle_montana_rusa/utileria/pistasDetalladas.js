// utileria/pistasDetalladas.js
// Montañas rusas 3D con estructura de celosía metálica real (rieles gemelos + viga
// central + tirantes), andamiaje de madera, grúa amarilla, estación con techo de zinc
// y letrero "ABRE MAÑANA", plataforma del rival con "¡PRIMERO!" y carrito rojo "GIRO TOTAL".

import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import { crearLetrero } from './cieloYTerreno.js';

function matStd(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.25, ...extras });
}

function agregarContorno(malla, color = 0x141218) {
  const edges = new THREE.EdgesGeometry(malla.geometry, 28);
  malla.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 })));
}

export function evaluarCurvaPista(u, {
  anchoX = 4.6,
  altoY = 9.8,
  aplanarBase = 0,
  estrecharLados = 0,
  doblarCima = 0,
  colinaEntrada = 4.2,
} = {}) {
  const largo = 18;
  const r = altoY * 0.5;

  if (u < 0.24) {
    const s = u / 0.24;
    const x = -largo + s * largo;
    // Colina inicial pronunciada para el POV de bajada (Shots 19–22)
    const y = 0.75 + Math.pow(Math.max(0, 1 - s * 1.15), 2) * colinaEntrada;
    return new THREE.Vector3(x, y, -0.58);
  }
  if (u > 0.76) {
    const s = (u - 0.76) / 0.24;
    return new THREE.Vector3(s * largo, 0.75, 0.58);
  }

  const t = (u - 0.24) / 0.52;
  const theta = -Math.PI / 2 + t * Math.PI * 2;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const hNorm = (sinT + 1) * 0.5;

  const anchoEf = anchoX * (1 + aplanarBase * 0.34 * (1 - hNorm) - estrecharLados * 0.52 * (0.28 + 0.72 * hNorm));
  const altoEf = r * (1 + estrecharLados * 0.42);

  let x = cosT * anchoEf;
  let y = 0.75 + (1 + sinT) * altoEf;

  // Efecto bucle doblado/cuadrado de los primeros planos (Shots 01–02)
  if (doblarCima > 0) {
    const sq = Math.pow(Math.abs(cosT), 0.78) * Math.sign(cosT);
    x = THREE.MathUtils.lerp(x, sq * anchoEf * 1.05, doblarCima);
    if (hNorm > 0.7) y -= doblarCima * 0.55 * (hNorm - 0.7);
  }

  if (aplanarBase > 0) {
    y -= aplanarBase * 0.42 * Math.pow(1 - hNorm, 2);
  }

  const z = -0.58 + t * 1.16;
  return new THREE.Vector3(x, Math.max(0.68, y), z);
}

/**
 * Montaña rusa 3D con estructura de celosía (twin rails + espina + tirantes).
 */
export function crearPistaCelosia({
  modo = 'circulo', // 'doblado' | 'circulo' | 'suave' | 'clotoide'
  colorMetal = 0x2f3640,
  colorSoportes = 0x6b5340,
  brilloZona = null, // null | 'base' | 'cima' | 'todo'
  colorBrillo = 0xffc145,
  conAndamio = false,
  conGrua = false,
  colinaEntrada = 4.2,
} = {}) {
  let aBase = 0, eLados = 0, doblar = 0, altoY = 10.0, anchoX = 4.8;
  if (modo === 'doblado') { doblar = 0.85; anchoX = 4.6; altoY = 9.4; }
  else if (modo === 'suave') { aBase = 1.0; anchoX = 5.2; altoY = 9.6; }
  else if (modo === 'clotoide') { aBase = 0.92; eLados = 1.0; anchoX = 4.6; altoY = 10.4; }

  const params = { anchoX, altoY, aplanarBase: aBase, estrecharLados: eLados, doblarCima: doblar, colinaEntrada };
  const grupo = new THREE.Group();

  const n = 128;
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(evaluarCurvaPista(i / n, params));
  const curva = new THREE.CatmullRomCurve3(pts);

  const matRiel = matStd(colorMetal, { roughness: 0.4, metalness: 0.45 });
  const matEspina = matStd(colorMetal, { roughness: 0.55, metalness: 0.35 });

  // Rieles gemelos
  for (const dz of [-0.44, 0.44]) {
    const ptsR = pts.map((p) => new THREE.Vector3(p.x, p.y, p.z + dz));
    const cR = new THREE.CatmullRomCurve3(ptsR);
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(cR, 128, 0.085, 7, false), matRiel));
  }

  // Espina inferior desplazada hacia afuera del bucle (celosía triangular)
  const ptsEsp = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p = curva.getPointAt(u);
    const tan = curva.getTangentAt(u).normalize();
    const normExt = new THREE.Vector3(tan.y, -tan.x, 0).normalize();
    ptsEsp.push(p.clone().addScaledVector(normExt, 0.46));
  }
  const cEsp = new THREE.CatmullRomCurve3(ptsEsp);
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(cEsp, 128, 0.075, 6, false), matEspina));

  // Traviesas y tirantes metálicos de celosía
  const geoTrav = new THREE.BoxGeometry(0.11, 0.09, 0.96);
  const geoCostilla = new THREE.BoxGeometry(0.08, 0.46, 0.08);
  for (let i = 0; i <= n; i += 2) {
    const u = i / n;
    const p = curva.getPointAt(u);
    const tan = curva.getTangentAt(u).normalize();
    const ang = Math.atan2(tan.y, tan.x);
    const tr = new THREE.Mesh(geoTrav, matEspina);
    tr.position.copy(p);
    tr.rotation.z = ang;
    grupo.add(tr);

    if (i % 4 === 0) {
      const normExt = new THREE.Vector3(tan.y, -tan.x, 0).normalize();
      for (const dz of [-0.36, 0.36]) {
        const cost = new THREE.Mesh(geoCostilla, matEspina);
        cost.position.copy(p).addScaledVector(normExt, 0.23);
        cost.position.z += dz;
        cost.rotation.z = ang;
        grupo.add(cost);
      }
    }
  }

  // Pilares de soporte en A bajo las entradas y el bucle
  const matSop = matStd(colorSoportes, { roughness: 0.82, metalness: 0.08 });
  const usPilares = [0.05, 0.12, 0.19, 0.26, 0.74, 0.82, 0.90, 0.96];
  for (const u of usPilares) {
    const p = curva.getPointAt(u);
    if (p.y > 0.5) {
      for (const sz of [-0.55, 0.55]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, p.y, 7), matSop);
        col.position.set(p.x, p.y * 0.5, p.z + sz);
        grupo.add(col);
      }
    }
  }

  // Andamiaje de madera con refuerzos en X (Shots 02–03!)
  if (conAndamio) {
    const matMad = matStd(0xcfb482, { roughness: 0.88, metalness: 0.02 });
    const torre = new THREE.Group();
    torre.position.set(-7.5, 0, 1.2);
    const altT = 7.4;
    for (const dx of [-1.4, 1.4]) {
      for (const dz of [-1.2, 1.2]) {
        const viga = new THREE.Mesh(new THREE.BoxGeometry(0.22, altT, 0.22), matMad);
        viga.position.set(dx, altT * 0.5, dz);
        agregarContorno(viga);
        torre.add(viga);
      }
    }
    for (let y = 1.6; y <= altT; y += 1.8) {
      const piso = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 2.7), matMad);
      piso.position.y = y;
      torre.add(piso);
      // Crucetas diagonales
      const diag = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.1), matMad);
      diag.position.set(0, y - 0.9, 1.2);
      diag.rotation.z = 0.52;
      torre.add(diag);
      const diag2 = diag.clone();
      diag2.rotation.z = -0.52;
      torre.add(diag2);
    }
    grupo.add(torre);
  }

  // Grúa amarilla de construcción sobre el bucle del rival (Shot 06!)
  if (conGrua) {
    const matGrua = matStd(0xe8b923, { roughness: 0.5, metalness: 0.25 });
    const grua = new THREE.Group();
    grua.position.set(7.5, 0, -2.5);
    const mastil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 13.5, 0.42), matGrua);
    mastil.position.y = 6.75;
    grua.add(mastil);
    const brazo = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.34, 0.34), matGrua);
    brazo.position.set(-4.5, 13.8, 0);
    brazo.rotation.z = -0.22;
    grua.add(brazo);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.2, 4), new THREE.MeshBasicMaterial({ color: 0x222222 }));
    cable.position.set(-7.8, 10.6, 0);
    grua.add(cable);
    grupo.add(grua);
  }

  // Cinta luminosa (base caliente nocturna / peligro en círculo / cima clotoide)
  let mallaBrillo = null;
  if (brilloZona) {
    let u0 = 0.24, u1 = 0.76;
    if (brilloZona === 'base') { u0 = 0.18; u1 = 0.36; }
    else if (brilloZona === 'cima') { u0 = 0.43; u1 = 0.57; }
    const ptsB = [];
    for (let i = 0; i <= 40; i++) ptsB.push(curva.getPointAt(u0 + (u1 - u0) * (i / 40)));
    const cB = new THREE.CatmullRomCurve3(ptsB);
    mallaBrillo = new THREE.Mesh(
      new THREE.TubeGeometry(cB, 42, 0.26, 10, false),
      new THREE.MeshBasicMaterial({ color: colorBrillo, transparent: true, opacity: 0.9 })
    );
    grupo.add(mallaBrillo);
  }

  function posicionarEnPista(obj, u, desfase = 0.56) {
    const uc = Math.max(0.002, Math.min(0.998, u));
    const p = curva.getPointAt(uc);
    const tan = curva.getTangentAt(uc).normalize();
    const norm = new THREE.Vector3(-tan.y, tan.x, 0).normalize();
    obj.position.copy(p).addScaledVector(norm, desfase);
    obj.rotation.set(0, 0, Math.atan2(tan.y, tan.x));
  }

  return { grupo, curva, mallaBrillo, posicionarEnPista };
}

/**
 * Carrito rojo "GIRO TOTAL" con letrero lateral blanco, barra de seguridad,
 * asientos y opción de maniquí aplastado como lata de refresco.
 */
export function crearCarritoDetallado({ aplastado = false } = {}) {
  const g = new THREE.Group();
  const matRojo = matStd(0xb81f24, { roughness: 0.42, metalness: 0.2 });
  const matBorde = matStd(0xd8dde3, { roughness: 0.35, metalness: 0.55 });
  const matInt = matStd(0x3a2520, { roughness: 0.8 });
  const matNegro = matStd(0x1f2329, { roughness: 0.5 });

  // Texto lateral "GIRO TOTAL" (réplica de UPSIDE-DOWNER en S19–S20 y S28C!)
  const texLado = crearTexturaLienzo(512, 160, (c) => {
    c.fillStyle = '#b81f24';
    c.fillRect(0, 0, 512, 160);
    c.fillStyle = '#8f1519';
    c.fillRect(0, 0, 512, 16);
    c.fillRect(0, 144, 512, 16);
    c.fillStyle = '#ffffff';
    c.font = '900 58px "Arial Black", Impact, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('GIRO TOTAL', 256, 84);
  });
  const matLado = new THREE.MeshStandardMaterial({ map: texLado, roughness: 0.45, metalness: 0.15 });

  const cuerpo = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 0.92, 1.32),
    [matRojo, matRojo, matInt, matRojo, matLado, matLado]
  );
  cuerpo.position.y = 0.48;
  agregarContorno(cuerpo);
  g.add(cuerpo);

  // Borde metálico superior y barra de seguridad negra
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.24, 10), matNegro);
  barra.rotation.x = Math.PI / 2;
  barra.position.set(0.52, 1.02, 0);
  g.add(barra);

  const parachoques = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 1.36), matBorde);
  parachoques.position.set(1.3, 0.26, 0);
  g.add(parachoques);

  for (const rx of [-0.78, 0.82]) {
    for (const rz of [-0.68, 0.68]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 12), matNegro);
      r.rotation.x = Math.PI / 2;
      r.position.set(rx, 0.1, rz);
      g.add(r);
    }
  }

  if (aplastado) {
    // Maniquí de prueba aplastado como una lata de refresco sobre el asiento (S07B/C!)
    const texLata = crearTexturaLienzo(256, 128, (c) => {
      c.fillStyle = '#f2c12e';
      c.fillRect(0, 0, 256, 128);
      c.fillStyle = '#d62828';
      c.fillRect(0, 44, 256, 40);
      c.fillStyle = '#1b1420';
      c.fillRect(0, 0, 256, 12);
    });
    const matLata = new THREE.MeshStandardMaterial({ map: texLata, roughness: 0.4, metalness: 0.35 });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.24, 14), matLata);
    torso.scale.set(1.18, 0.55, 0.92);
    torso.position.set(0.05, 1.0, 0);
    agregarContorno(torso);
    g.add(torso);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), matStd(0xf2c12e));
    cab.scale.set(1.3, 0.32, 1.15);
    cab.position.set(0.1, 1.15, 0);
    g.add(cab);
  }

  return g;
}

/**
 * Estación cubierta de madera con techo corrugado oscuro, tablones, franja roja,
 * tocón con mazo apoyado y cartel "ABRE MAÑANA" (Shots 07–08 y 17–18!).
 */
export function crearEstacionTechada() {
  const g = new THREE.Group();

  // Textura de tablones de madera con franja roja de seguridad
  const texMadera = crearTexturaLienzo(512, 512, (c) => {
    c.fillStyle = '#a87c52';
    c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 36) {
      c.fillStyle = x % 72 === 0 ? 'rgba(90,55,25,0.18)' : 'rgba(255,235,200,0.08)';
      c.fillRect(x, 0, 34, 512);
      c.fillStyle = '#5e3d21';
      c.fillRect(x, 0, 2, 512);
    }
    // Franja roja pintada junto al borde del andén
    c.fillStyle = '#b52822';
    c.fillRect(390, 0, 56, 512);
  });
  const matPiso = new THREE.MeshStandardMaterial({ map: texMadera, roughness: 0.88 });
  const pisoIzq = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 12), matPiso);
  pisoIzq.position.set(-2.5, 0.22, 0);
  g.add(pisoIzq);

  // Rieles entrando a la estación
  const matAcero = matStd(0x525d6b, { roughness: 0.35, metalness: 0.6 });
  for (const rx of [0.5, 1.55]) {
    const riel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 14), matAcero);
    riel.position.set(rx, 0.2, 0);
    g.add(riel);
  }
  for (let z = -6; z <= 6; z += 0.85) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.2), matStd(0x5e3d21));
    tr.position.set(1.02, 0.1, z);
    g.add(tr);
  }

  // Techo de lámina corrugada oscura
  const texTecho = crearTexturaLienzo(512, 512, (c) => {
    for (let y = 0; y < 512; y += 16) {
      c.fillStyle = y % 32 === 0 ? '#2b3442' : '#434f61';
      c.fillRect(0, y, 512, 16);
    }
  });
  const techo = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.26, 12.5),
    new THREE.MeshStandardMaterial({ map: texTecho, roughness: 0.55, metalness: 0.4 })
  );
  techo.position.set(-0.2, 4.65, 0);
  g.add(techo);

  // Postes y barandilla de madera
  const matPoste = matStd(0x8a5b34);
  for (const px of [-4.4, 3.8]) {
    for (const pz of [-5.2, 0, 5.2]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.5, 0.26), matPoste);
      p.position.set(px, 2.35, pz);
      g.add(p);
    }
  }

  // Cartel colgante "ABRE MAÑANA"
  const texBanner = crearLetrero('ABRE MAÑANA', {
    anchoPx: 640, altoPx: 120, fondo: '#f0e7d8', borde: '#a82222', colorTexto: '#a82222', tamFuente: 58, desgastado: true,
  });
  const cartel = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.15, 0.12),
    new THREE.MeshBasicMaterial({ map: texBanner })
  );
  cartel.position.set(-0.2, 3.72, -1.8);
  g.add(cartel);

  // Tocón de madera con mazo apoyado (detalle exacto de S07C–S08B!)
  const tocon = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.85, 12), matStd(0x6b4426));
  tocon.position.set(-1.35, 0.85, 0.6);
  agregarContorno(tocon);
  g.add(tocon);

  return g;
}

/**
 * Plataforma de carga del rival con señal "¡PRIMERO!" y maniquí verde (Shots 15–16!).
 */
export function crearPlataformaRival() {
  const g = new THREE.Group();
  const piso = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.5, 10), matStd(0xc9a359));
  piso.position.set(-2.2, 0.25, 0);
  g.add(piso);

  // Rieles azules y blancos del rival
  for (const rx of [0.8, 2.0]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 12), matStd(0x2268b8));
    r.position.set(rx, 0.35, 0);
    g.add(r);
  }

  // Maniquí verde con cartel amarillo "¡PRIMERO!" (detalle exacto de S15–S16!)
  const bolsa = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.2, 6, 12), matStd(0x5b7a38));
  bolsa.rotation.x = Math.PI / 2;
  bolsa.position.set(-1.2, 0.85, 2.2);
  g.add(bolsa);

  const texPri = crearLetrero('¡PRIMERO!', {
    anchoPx: 320, altoPx: 110, fondo: '#ffd43b', borde: '#1b1420', colorTexto: '#c92a2a', tamFuente: 44,
  });
  const cartel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.52, 0.08), new THREE.MeshBasicMaterial({ map: texPri }));
  cartel.position.set(-1.2, 1.55, 1.8);
  g.add(cartel);

  // Barandilla para el público
  const baranda = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 0.14), matStd(0xd93829));
  baranda.position.set(-2.2, 1.35, -2.2);
  g.add(baranda);

  return g;
}
