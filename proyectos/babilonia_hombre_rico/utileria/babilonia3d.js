// utileria/babilonia3d.js
// Escenario y props 3D estilizados de la Antigua Babilonia construidos sobre
// @libreria/estudio3d/index.js: Puerta de Ishtar azul lapislázuli, zigurat,
// palmeras, tablillas de arcilla, bolsa de monedas, pilas de oro, joyas falsas
// que se rompen en pedazos, escudo de bronce, mesa de festín, árbol del interés
// compuesto y cofre del tesoro. 100% determinista.

import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import {
  crearRng,
  curvas,
  crearMaterialEstilizado,
  crearTexturaPintada,
  agregarTinta,
  crearDomoCielo3D,
  crearPersonajeEstudio3D,
} from '@libreria/estudio3d/index.js';

export function crearPalmeraBabilonia(escala = 1, semilla = 1) {
  const g = new THREE.Group();
  const matTronco = crearMaterialEstilizado({ color: 0x8a5b36, rugosidad: 0.85 });
  const matHoja = crearMaterialEstilizado({ color: 0x4b8c3b, rugosidad: 0.72 });

  // Tronco ligeramente curvado en segmentos
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry((0.24 - i * 0.022) * escala, (0.28 - i * 0.022) * escala, 0.85 * escala, 8),
      matTronco
    );
    seg.position.set(Math.sin(i * 0.22 + semilla) * 0.25 * escala, (0.42 + i * 0.78) * escala, 0);
    seg.rotation.z = -Math.cos(i * 0.22 + semilla) * 0.08;
    agregarTinta(seg, { modo: 'aristas', opacidad: 0.35 });
    g.add(seg);
  }

  const copaY = 5.1 * escala;
  const copaX = Math.sin(1.2 + semilla) * 0.25 * escala;
  const copa = new THREE.Group();
  copa.position.set(copaX, copaY, 0);
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const hoja = new THREE.Mesh(new THREE.BoxGeometry(2.1 * escala, 0.1 * escala, 0.48 * escala), matHoja);
    hoja.position.set(Math.cos(ang) * 1.0 * escala, -0.15 * escala, Math.sin(ang) * 1.0 * escala);
    hoja.rotation.y = -ang;
    hoja.rotation.z = -0.35;
    agregarTinta(hoja, { modo: 'aristas', opacidad: 0.35 });
    copa.add(hoja);
  }
  g.add(copa);
  g.userData.copa = copa;
  g.userData.semilla = semilla;
  return g;
}

function crearAnforaTerracota(matTerracota, matFranja, escala = 1) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.28 * escala, 12, 10), matTerracota);
  cuerpo.scale.set(1, 1.38, 1);
  cuerpo.position.y = 0.36 * escala;
  agregarTinta(cuerpo, { modo: 'aristas', color: 0x4a2414, opacidad: 0.3 });
  g.add(cuerpo);

  const franja = new THREE.Mesh(
    new THREE.CylinderGeometry(0.275 * escala, 0.275 * escala, 0.08 * escala, 12),
    matFranja
  );
  franja.position.y = 0.44 * escala;
  g.add(franja);

  const cuello = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * escala, 0.14 * escala, 0.28 * escala, 10),
    matTerracota
  );
  cuello.position.y = 0.78 * escala;
  g.add(cuello);

  const borde = new THREE.Mesh(new THREE.TorusGeometry(0.125 * escala, 0.028 * escala, 8, 14), matFranja);
  borde.rotation.x = Math.PI / 2;
  borde.position.y = 0.91 * escala;
  g.add(borde);

  for (const sx of [-1, 1]) {
    const asa = new THREE.Mesh(
      new THREE.TorusGeometry(0.12 * escala, 0.022 * escala, 6, 12, Math.PI),
      matTerracota
    );
    asa.position.set(sx * 0.17 * escala, 0.68 * escala, 0);
    asa.rotation.z = sx * -Math.PI * 0.5;
    g.add(asa);
  }
  return g;
}

function crearCanastaEspecias(matCesta, colorEspecia, escala = 1) {
  const g = new THREE.Group();
  const cesta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * escala, 0.22 * escala, 0.28 * escala, 12),
    matCesta
  );
  cesta.position.y = 0.14 * escala;
  agregarTinta(cesta, { modo: 'aristas', color: 0x4d3118, opacidad: 0.35 });
  g.add(cesta);

  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.31 * escala, 0.03 * escala, 6, 14), matCesta);
  aro.rotation.x = Math.PI / 2;
  aro.position.y = 0.28 * escala;
  g.add(aro);

  const especia = new THREE.Mesh(
    new THREE.ConeGeometry(0.28 * escala, 0.24 * escala, 12),
    crearMaterialEstilizado({ color: colorEspecia, rugosidad: 0.92 })
  );
  especia.position.y = 0.36 * escala;
  g.add(especia);
  return g;
}

function crearPuestoMercado({ colorToldoA, colorToldoB, semilla = 1, especias = [0xf4b400, 0xc83e2b, 0x2459a8] }) {
  const g = new THREE.Group();
  const texMadera = crearTexturaPintada('madera', {
    colorBase: 0x8b5a2b,
    colorDetalle: 0x5c3718,
    semilla: semilla + 11,
    repetir: [2, 2],
  });
  const matMadera = crearMaterialEstilizado({ color: 0xffffff, textura: texMadera, rugosidad: 0.82 });
  const texToldo = crearTexturaPintada('tela_rayas', {
    colorBase: colorToldoA,
    colorDetalle: colorToldoB,
    semilla: semilla + 31,
    repetir: [2, 1],
  });
  const matToldo = crearMaterialEstilizado({ color: 0xffffff, textura: texToldo, rugosidad: 0.76, dobleCara: true });
  const matTerracota = crearMaterialEstilizado({ color: 0xc96b43, rugosidad: 0.84 });
  const matFranjaAnfora = crearMaterialEstilizado({ color: 0xebd3a4, rugosidad: 0.72 });
  const matCesta = crearMaterialEstilizado({ color: 0xb5864c, rugosidad: 0.9 });
  const matMantel = crearMaterialEstilizado({ color: colorToldoA, rugosidad: 0.8 });

  // 4 postes de madera
  const posicionesPostes = [
    [-1.65, -0.95, 3.15],
    [1.65, -0.95, 3.15],
    [-1.65, 0.95, 2.75],
    [1.65, 0.95, 2.75],
  ];
  for (const [px, pz, alto] of posicionesPostes) {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, alto, 8), matMadera);
    poste.position.set(px, alto * 0.5, pz);
    agregarTinta(poste, { modo: 'aristas', opacidad: 0.35 });
    g.add(poste);
  }

  // Vigas superiores
  const vigaTrasera = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.12), matMadera);
  vigaTrasera.position.set(0, 3.1, -0.95);
  g.add(vigaTrasera);

  const vigaFrontal = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.12), matMadera);
  vigaFrontal.position.set(0, 2.7, 0.95);
  g.add(vigaFrontal);

  // Toldo inclinado a rayas
  const toldo = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.08, 2.45), matToldo);
  toldo.position.set(0, 2.95, 0.02);
  toldo.rotation.x = 0.2;
  agregarTinta(toldo, { modo: 'aristas', opacidad: 0.35 });
  g.add(toldo);

  // Cenefa delantera colgante
  const cenefa = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.38, 0.06), matToldo);
  cenefa.position.set(0, 2.52, 1.18);
  g.add(cenefa);

  // Mesa / mostrador de madera
  const tablero = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.14, 1.18), matMadera);
  tablero.position.set(0, 1.02, 0.35);
  agregarTinta(tablero, { modo: 'aristas', opacidad: 0.38 });
  g.add(tablero);

  const frenteMesa = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.92, 0.96), matMadera);
  frenteMesa.position.set(0, 0.48, 0.35);
  agregarTinta(frenteMesa, { modo: 'aristas', opacidad: 0.32 });
  g.add(frenteMesa);

  const mantel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 1.24), matMantel);
  mantel.position.set(0, 1.03, 0.36);
  g.add(mantel);

  // Canastas de especias sobre el mostrador
  especias.forEach((colEsp, idx) => {
    const canasta = crearCanastaEspecias(matCesta, colEsp, 0.88 + (idx % 2) * 0.1);
    canasta.position.set(-0.95 + idx * 0.72, 1.09, 0.42 + (idx % 2) * 0.08);
    g.add(canasta);
  });

  // Ánforas de terracota (en el mostrador y al costado del puesto)
  const anforaMesa = crearAnforaTerracota(matTerracota, matFranjaAnfora, 0.72);
  anforaMesa.position.set(1.18, 1.09, 0.35);
  g.add(anforaMesa);

  const anforaSuelo1 = crearAnforaTerracota(matTerracota, matFranjaAnfora, 1.12);
  anforaSuelo1.position.set(-1.95, 0, 0.65);
  g.add(anforaSuelo1);

  const anforaSuelo2 = crearAnforaTerracota(matTerracota, matFranjaAnfora, 0.86);
  anforaSuelo2.position.set(-2.35, 0, 0.18);
  anforaSuelo2.rotation.y = 0.6;
  g.add(anforaSuelo2);

  // Rollos de tela babilónica a un lado
  const rollo1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.95, 10),
    crearMaterialEstilizado({ color: colorToldoB, rugosidad: 0.8 })
  );
  rollo1.position.set(1.92, 0.48, 0.3);
  rollo1.rotation.z = 0.18;
  g.add(rollo1);

  return g;
}

function crearBraseroBabilonia(semilla = 1) {
  const g = new THREE.Group();
  const matPiedra = crearMaterialEstilizado({ color: 0xc99c68, rugosidad: 0.86 });
  const matBronce = crearMaterialEstilizado({ color: 0xb8732d, rugosidad: 0.36, metalicidad: 0.74 });
  const matOro = crearMaterialEstilizado({ color: 0xf4c430, rugosidad: 0.26, metalicidad: 0.82 });

  // Pedestal escalonado
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.15), matPiedra);
  base1.position.y = 0.14;
  agregarTinta(base1, { modo: 'aristas', opacidad: 0.35 });
  g.add(base1);

  const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.84), matPiedra);
  base2.position.y = 0.4;
  g.add(base2);

  // Columna de bronce y aro dorado
  const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.45, 10), matBronce);
  columna.position.y = 1.24;
  agregarTinta(columna, { modo: 'aristas', opacidad: 0.35 });
  g.add(columna);

  const aroColumna = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 16), matOro);
  aroColumna.rotation.x = Math.PI / 2;
  aroColumna.position.y = 1.88;
  g.add(aroColumna);

  // Cuenco del brasero
  const cuenco = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.26, 0.44, 14), matBronce);
  cuenco.position.y = 2.12;
  agregarTinta(cuenco, { modo: 'aristas', opacidad: 0.38 });
  g.add(cuenco);

  const bordeOro = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 18), matOro);
  bordeOro.rotation.x = Math.PI / 2;
  bordeOro.position.y = 2.34;
  g.add(bordeOro);

  // Lecho de brasas incandescentes
  const brasas = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.46, 0.12, 12),
    crearMaterialEstilizado({ color: 0x8a2408, emisivo: 0xff4500, intensidadEmisivo: 0.85, rugosidad: 0.9 })
  );
  brasas.position.y = 2.32;
  g.add(brasas);

  // Llamas 3D multicapa animables
  const grupoLlama = new THREE.Group();
  grupoLlama.position.y = 2.38;

  const matLlamaExt = new THREE.MeshStandardMaterial({
    color: 0xff5a12,
    emissive: 0xff4500,
    emissiveIntensity: 1.15,
    roughness: 0.4,
    transparent: true,
    opacity: 0.9,
  });
  const llamaExt = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.15, 7), matLlamaExt);
  llamaExt.position.y = 0.52;
  grupoLlama.add(llamaExt);

  const matLlamaMed = new THREE.MeshStandardMaterial({
    color: 0xffa818,
    emissive: 0xff9500,
    emissiveIntensity: 1.35,
    roughness: 0.35,
    transparent: true,
    opacity: 0.92,
  });
  const llamaMed = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.88, 6), matLlamaMed);
  llamaMed.position.set(0.04, 0.44, 0.02);
  grupoLlama.add(llamaMed);

  const matLlamaNuc = new THREE.MeshStandardMaterial({
    color: 0xfff4b0,
    emissive: 0xffe46b,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const llamaNuc = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56, 6), matLlamaNuc);
  llamaNuc.position.y = 0.28;
  grupoLlama.add(llamaNuc);

  const matHalo = new THREE.MeshBasicMaterial({
    color: 0xffae34,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), matHalo);
  halo.position.y = 0.46;
  grupoLlama.add(halo);

  g.add(grupoLlama);

  const fase = semilla * 1.73;
  function actualizar(t, factorAtmosfera = 1) {
    const pulsoA = Math.sin(t * 7.8 + fase) * 0.12 + Math.sin(t * 13.4 + fase * 1.9) * 0.07;
    const pulsoB = Math.cos(t * 9.2 + fase * 0.7) * 0.1;
    llamaExt.scale.set(1 - pulsoA * 0.45, 1 + pulsoA * 1.15, 1 + pulsoB * 0.4);
    llamaExt.rotation.z = Math.sin(t * 5.6 + fase) * 0.1;
    llamaExt.rotation.y = t * 1.2 + fase;

    llamaMed.scale.set(1 + pulsoB * 0.35, 1 - pulsoA * 0.85, 1 - pulsoB * 0.35);
    llamaMed.rotation.z = Math.cos(t * 6.8 + fase) * 0.14;
    llamaMed.rotation.y = -t * 1.7 + fase;

    llamaNuc.scale.setScalar(0.95 + Math.abs(pulsoA) * 0.55);

    matLlamaExt.emissiveIntensity = (1.05 + pulsoA * 0.6) * factorAtmosfera;
    matLlamaMed.emissiveIntensity = (1.28 + pulsoB * 0.5) * factorAtmosfera;
    matHalo.opacity = Math.min(0.45, (0.16 + Math.abs(pulsoA) * 0.16) * factorAtmosfera);
    halo.scale.setScalar(0.92 + Math.abs(pulsoA) * 0.35);
  }

  return { grupo: g, actualizar };
}

function crearEstandarteIshtar(semilla = 1) {
  const g = new THREE.Group();
  const matOro = crearMaterialEstilizado({ color: 0xf4c430, rugosidad: 0.28, metalicidad: 0.78 });

  // Barra superior con remates dorados
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.48, 10), matOro);
  barra.rotation.z = Math.PI / 2;
  g.add(barra);
  for (const sx of [-0.76, 0.76]) {
    const remate = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), matOro);
    remate.position.x = sx;
    g.add(remate);
  }

  // Textura pintada del estandarte (azul lapislázuli + franjas doradas + estrella de Ishtar)
  const texBandera = crearTexturaLienzo(256, 512, (c, w, h) => {
    c.fillStyle = '#184682';
    c.fillRect(0, 0, w, h);

    // Franjas verticales doradas laterales
    c.fillStyle = '#f4c430';
    c.fillRect(16, 0, 18, h);
    c.fillRect(w - 34, 0, 18, h);

    // Franjas horizontales decorativas
    c.fillRect(0, 34, w, 16);
    c.fillRect(0, h - 72, w, 18);

    // Estrella de Ishtar de 8 puntas en el centro
    c.save();
    c.translate(w * 0.5, h * 0.44);
    c.fillStyle = '#ffd54f';
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.beginPath();
      c.moveTo(0, -68);
      c.lineTo(14, -18);
      c.lineTo(0, 0);
      c.lineTo(-14, -18);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#184682';
    c.beginPath();
    c.arc(0, 0, 18, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffe082';
    c.beginPath();
    c.arc(0, 0, 9, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Triángulo inferior dorado
    c.fillStyle = '#f4c430';
    for (let x = 20; x < w - 20; x += 24) {
      c.fillRect(x, h - 42, 12, 42);
    }
  });

  const matTela = crearMaterialEstilizado({ color: 0xffffff, textura: texBandera, rugosidad: 0.74, dobleCara: true });
  const segmentos = [];
  let padreActual = g;
  const altoSeg = 0.85;

  for (let i = 0; i < 4; i++) {
    const pivote = new THREE.Group();
    pivote.position.y = i === 0 ? -0.05 : -altoSeg;
    const geom = new THREE.PlaneGeometry(1.18, altoSeg);
    // Recortar UV verticalmente por segmento para mostrar toda la textura continua
    const uv = geom.attributes.uv;
    const vTop = 1 - i / 4;
    const vBot = 1 - (i + 1) / 4;
    for (let k = 0; k < uv.count; k++) {
      const vOrig = uv.getY(k);
      uv.setY(k, vOrig > 0.5 ? vTop : vBot);
    }
    uv.needsUpdate = true;

    const malla = new THREE.Mesh(geom, matTela);
    malla.position.y = -altoSeg * 0.5;
    pivote.add(malla);
    padreActual.add(pivote);
    segmentos.push(pivote);
    padreActual = pivote;
  }

  const fase = semilla * 1.37;
  function actualizar(t) {
    for (let i = 0; i < segmentos.length; i++) {
      const amp = 0.055 + i * 0.032;
      segmentos[i].rotation.x = Math.sin(t * 2.4 - i * 0.65 + fase) * amp + 0.04;
      segmentos[i].rotation.z = Math.cos(t * 1.6 - i * 0.5 + fase) * 0.025;
    }
  }

  return { grupo: g, actualizar };
}

function crearHorizonteBabilonia(matLapis, matOro, matArenisca) {
  const g = new THREE.Group();
  const rnd = crearRng(2025);

  const texAdobe = crearTexturaPintada('ladrillo', {
    colorBase: 0xd9ae78,
    colorDetalle: 0xb2814c,
    semilla: 145,
    repetir: [2, 2],
  });
  const matAdobeClaro = crearMaterialEstilizado({ color: 0xffffff, textura: texAdobe, rugosidad: 0.9 });
  const matAdobeCalido = crearMaterialEstilizado({ color: 0xcf945b, rugosidad: 0.9 });
  const matVentana = crearMaterialEstilizado({ color: 0x3b2616, rugosidad: 0.95 });
  const matAgua = crearMaterialEstilizado({ color: 0x2fa4c7, rugosidad: 0.25, metalicidad: 0.15 });
  const matVerde1 = crearMaterialEstilizado({ color: 0x3e8438, rugosidad: 0.78 });
  const matVerde2 = crearMaterialEstilizado({ color: 0x5ca642, rugosidad: 0.74 });
  const matDuna = crearMaterialEstilizado({ color: 0xdba96c, rugosidad: 0.95 });
  const matDunaLejana = crearMaterialEstilizado({ color: 0xcf9658, rugosidad: 0.96 });

  // ���� Casitas escalonadas de adobe y cúpulas doradas ����
  const casasSpecs = [
    { x: -16.5, z: -24, w: 4.8, h: 4.2, d: 4.2, cupula: true },
    { x: -12.0, z: -26, w: 4.2, h: 5.4, d: 3.8, cupula: false },
    { x: -24.5, z: -22, w: 5.2, h: 3.8, d: 4.6, cupula: false },
    { x: -29.0, z: -28, w: 6.0, h: 6.2, d: 5.0, cupula: true },
    { x: 13.5, z: -24, w: 4.6, h: 4.6, d: 4.0, cupula: false },
    { x: 17.8, z: -26, w: 5.0, h: 5.8, d: 4.4, cupula: true },
    { x: 28.5, z: -24, w: 5.4, h: 4.4, d: 4.6, cupula: false },
    { x: 32.0, z: -31, w: 6.2, h: 6.6, d: 5.2, cupula: true },
    { x: -7.5, z: -34, w: 5.4, h: 6.4, d: 4.8, cupula: false },
    { x: 7.5, z: -36, w: 5.8, h: 7.0, d: 4.8, cupula: true },
    { x: -19.0, z: -42, w: 6.8, h: 7.2, d: 5.6, cupula: false },
    { x: 15.0, z: -44, w: 6.4, h: 6.8, d: 5.4, cupula: false },
  ];

  casasSpecs.forEach((c, idx) => {
    const casa = new THREE.Group();
    casa.position.set(c.x, 0, c.z);
    const matPared = idx % 2 === 0 ? matAdobeClaro : matAdobeCalido;

    // Cuerpo principal
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, c.d), matPared);
    cuerpo.position.y = c.h * 0.5;
    agregarTinta(cuerpo, { modo: 'aristas', opacidad: 0.28 });
    casa.add(cuerpo);

    // Segundo nivel escalonado
    const w2 = c.w * 0.64;
    const h2 = c.h * 0.45;
    const d2 = c.d * 0.64;
    const nivel2 = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, d2), matArenisca);
    nivel2.position.set((idx % 2 === 0 ? -0.35 : 0.35), c.h + h2 * 0.5, 0);
    agregarTinta(nivel2, { modo: 'aristas', opacidad: 0.25 });
    casa.add(nivel2);

    // Ventanas oscuras frontales
    for (let v = -1; v <= 1; v += 2) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.14), matVentana);
      vent.position.set(v * c.w * 0.24, c.h * 0.58, c.d * 0.5 + 0.02);
      casa.add(vent);
    }

    // Cúpula dorada sobre palacetes seleccionados
    if (c.cupula) {
      const tambor = new THREE.Mesh(
        new THREE.CylinderGeometry(w2 * 0.34, w2 * 0.38, 0.7, 14),
        matLapis
      );
      tambor.position.set(nivel2.position.x, c.h + h2 + 0.35, 0);
      casa.add(tambor);

      const cupula = new THREE.Mesh(
        new THREE.SphereGeometry(w2 * 0.36, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        matOro
      );
      cupula.position.set(nivel2.position.x, c.h + h2 + 0.65, 0);
      casa.add(cupula);

      const pinaculo = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 8), matOro);
      pinaculo.position.set(nivel2.position.x, c.h + h2 + 0.65 + w2 * 0.36 + 0.28, 0);
      casa.add(pinaculo);
    }

    g.add(casa);
  });

  // ���� Jardines Colgantes de Babilonia (a la izquierda, equilibrando el Zigurat) ����
  const jardines = new THREE.Group();
  jardines.position.set(-22, 0, -33);
  for (let nivel = 0; nivel < 4; nivel++) {
    const ancho = 14.5 - nivel * 2.8;
    const alto = 2.4;
    const yBase = nivel * alto;

    const terraza = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, ancho * 0.85), matArenisca);
    terraza.position.y = yBase + alto * 0.5;
    agregarTinta(terraza, { modo: 'aristas', opacidad: 0.32 });
    jardines.add(terraza);

    // Borde verde de césped en cada terraza
    const franjaVerde = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.25, 0.32, ancho * 0.85 + 0.25), matVerde2);
    franjaVerde.position.y = yBase + alto + 0.12;
    jardines.add(franjaVerde);

    // Arcos oscuros decorativos en el frente
    const numArcos = Math.max(2, 5 - nivel);
    for (let a = 0; a < numArcos; a++) {
      const ax = ((a + 0.5) / numArcos - 0.5) * (ancho - 1.6);
      const arco = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.2), matVentana);
      arco.position.set(ax, yBase + 0.95, ancho * 0.425 + 0.05);
      jardines.add(arco);
    }

    // Cascadas de enredaderas colgando desde el borde de cada terraza
    const numEnredaderas = 7 - nivel;
    for (let e = 0; e < numEnredaderas; e++) {
      const ex = ((e + 0.5) / numEnredaderas - 0.5) * (ancho - 0.8);
      const largo = 1.1 + rnd() * 1.35;
      const enredadera = new THREE.Mesh(
        new THREE.BoxGeometry(0.52 + rnd() * 0.35, largo, 0.35),
        e % 2 === 0 ? matVerde1 : matVerde2
      );
      enredadera.position.set(ex, yBase + alto - largo * 0.42, ancho * 0.425 + 0.22);
      jardines.add(enredadera);
    }

    // Arbustos redondeados en las esquinas de la terraza
    for (const sx of [-1, 1]) {
      const arbusto = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.75 + rnd() * 0.25, 0),
        sx < 0 ? matVerde1 : matVerde2
      );
      arbusto.position.set(sx * (ancho * 0.42), yBase + alto + 0.55, ancho * 0.32);
      jardines.add(arbusto);
    }
  }

  // Fuente azul y palmeritas coronando los Jardines Colgantes
  const estanque = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 2.8), matAgua);
  estanque.position.set(0, 9.85, 0);
  jardines.add(estanque);

  const palmeraCima1 = crearPalmeraBabilonia(0.62, 41);
  palmeraCima1.position.set(-1.6, 9.6, -0.6);
  jardines.add(palmeraCima1);

  const palmeraCima2 = crearPalmeraBabilonia(0.55, 42);
  palmeraCima2.position.set(1.7, 9.6, -0.3);
  jardines.add(palmeraCima2);

  g.add(jardines);

  // ���� Dunas suaves en el horizonte lejano ����
  const dunasSpecs = [
    { x: -52, z: -64, rx: 32, ry: 9.5, rz: 18, lejana: false },
    { x: -16, z: -72, rx: 36, ry: 11.5, rz: 20, lejana: true },
    { x: 24, z: -70, rx: 34, ry: 10.5, rz: 19, lejana: true },
    { x: 56, z: -62, rx: 30, ry: 9.0, rz: 18, lejana: false },
    { x: -64, z: -28, rx: 24, ry: 6.5, rz: 26, lejana: false },
    { x: 64, z: -26, rx: 24, ry: 6.8, rz: 26, lejana: false },
  ];
  for (const d of dunasSpecs) {
    const duna = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      d.lejana ? matDunaLejana : matDuna
    );
    duna.scale.set(d.rx, d.ry, d.rz);
    duna.position.set(d.x, -0.2, d.z);
    g.add(duna);
  }

  return g;
}

function crearPolvoDoradoBabilonia(cantidad = 56, semilla = 303) {
  const rnd = crearRng(semilla);
  const posiciones = new Float32Array(cantidad * 3);
  const base = [];

  for (let i = 0; i < cantidad; i++) {
    const x = (rnd() - 0.5) * 28;
    const y = 0.8 + rnd() * 9.5;
    const z = -16 + rnd() * 26;
    posiciones[i * 3] = x;
    posiciones[i * 3 + 1] = y;
    posiciones[i * 3 + 2] = z;
    base.push({
      x,
      y,
      z,
      vel: 0.35 + rnd() * 0.65,
      ampX: 0.35 + rnd() * 0.7,
      ampY: 0.25 + rnd() * 0.55,
      fase: rnd() * Math.PI * 2,
    });
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));

  const texMota = crearTexturaLienzo(64, 64, (c, w, h) => {
    const grad = c.createRadialGradient(w * 0.5, h * 0.5, 2, w * 0.5, h * 0.5, w * 0.5);
    grad.addColorStop(0, 'rgba(255, 245, 195, 1)');
    grad.addColorStop(0.45, 'rgba(255, 212, 85, 0.72)');
    grad.addColorStop(1, 'rgba(255, 195, 45, 0)');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
  });

  const mat = new THREE.PointsMaterial({
    map: texMota,
    size: 0.34,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const puntos = new THREE.Points(geom, mat);

  function actualizar(t, factorOpacidad = 1) {
    const attr = geom.attributes.position;
    for (let i = 0; i < cantidad; i++) {
      const b = base[i];
      const ang = t * b.vel + b.fase;
      attr.setXYZ(
        i,
        b.x + Math.sin(ang) * b.ampX,
        b.y + Math.sin(ang * 0.7 + b.fase) * b.ampY,
        b.z + Math.cos(ang * 0.6) * 0.35
      );
    }
    attr.needsUpdate = true;
    mat.opacity = Math.min(0.95, (0.58 + Math.sin(t * 1.4) * 0.14) * factorOpacidad);
  }

  return { objeto: puntos, actualizar };
}

function crearAvesDesierto(cantidad = 7, semilla = 505) {
  const g = new THREE.Group();
  const rnd = crearRng(semilla);
  const matAve = crearMaterialEstilizado({ color: 0x3b2a20, rugosidad: 0.85 });
  const aves = [];

  for (let i = 0; i < cantidad; i++) {
    const aveG = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.52, 6), matAve);
    cuerpo.rotation.x = Math.PI / 2;
    aveG.add(cuerpo);

    const pivAlaIzq = new THREE.Group();
    const alaIzq = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.22), matAve);
    alaIzq.position.x = -0.34;
    pivAlaIzq.add(alaIzq);
    aveG.add(pivAlaIzq);

    const pivAlaDer = new THREE.Group();
    const alaDer = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.22), matAve);
    alaDer.position.x = 0.34;
    pivAlaDer.add(alaDer);
    aveG.add(pivAlaDer);

    const esc = 0.85 + rnd() * 0.55;
    aveG.scale.setScalar(esc);
    g.add(aveG);

    aves.push({
      grupo: aveG,
      alaIzq: pivAlaIzq,
      alaDer: pivAlaDer,
      centroX: (rnd() - 0.5) * 18,
      centroZ: -22 - rnd() * 14,
      altura: 13.5 + rnd() * 6.5,
      radioX: 8 + rnd() * 10,
      radioZ: 5 + rnd() * 6,
      vel: (0.22 + rnd() * 0.14) * (i % 2 === 0 ? 1 : -1),
      fase: rnd() * Math.PI * 2,
      aleteoVel: 4.5 + rnd() * 2.2,
    });
  }

  function actualizar(t) {
    for (const a of aves) {
      const ang = t * a.vel + a.fase;
      const x = a.centroX + Math.cos(ang) * a.radioX;
      const z = a.centroZ + Math.sin(ang) * a.radioZ;
      const y = a.altura + Math.sin(ang * 2) * 0.75;
      const dx = -Math.sin(ang) * a.radioX * a.vel;
      const dz = Math.cos(ang) * a.radioZ * a.vel;

      a.grupo.position.set(x, y, z);
      a.grupo.rotation.y = Math.atan2(dx, dz);
      a.grupo.rotation.z = -a.vel * 0.45;

      // Alternar planeo suave y aleteo determinista
      const cicloAleteo = Math.max(0, Math.sin(t * 0.9 + a.fase));
      const angAla = 0.12 + Math.sin(t * a.aleteoVel + a.fase) * 0.42 * cicloAleteo;
      a.alaIzq.rotation.z = -angAla;
      a.alaDer.rotation.z = angAla;
    }
  }

  return { grupo: g, actualizar };
}

function crearAldeanosBabilonia() {
  const g = new THREE.Group();

  // Mercader 1 (puesto izquierdo trasero)
  const mercader1 = crearPersonajeEstudio3D({
    modo: '3d_completo',
    vestuario: 'camisa',
    ropa: '#c85a32',
    pantalon: '#6b3e26',
    colorAcento: '#f4c430',
    gorro: 'pelo_corto',
    colorPelo: '#24160e',
    piel: '#d69e72',
    altura: 2.38,
    semilla: 601,
  });
  mercader1.grupo.position.set(-7.6, 0.14, -4.8);
  mercader1.grupo.rotation.y = 0.95;
  g.add(mercader1.grupo);

  // Mercader 2 (puesto derecho trasero)
  const mercader2 = crearPersonajeEstudio3D({
    modo: '3d_completo',
    vestuario: 'traje',
    ropa: '#265c96',
    pantalon: '#1b3a5c',
    colorAcento: '#f2c14e',
    gorro: 'copete',
    colorPelo: '#362116',
    piel: '#cfa078',
    altura: 2.42,
    semilla: 602,
  });
  mercader2.grupo.position.set(7.6, 0.14, -4.8);
  mercader2.grupo.rotation.y = -0.95;
  g.add(mercader2.grupo);

  // Aldeano 3 (paseando suavemente por el fondo izquierdo de la plaza)
  const aldeano3 = crearPersonajeEstudio3D({
    modo: '3d_completo',
    vestuario: 'overol',
    ropa: '#d4a359',
    pantalon: '#7a5230',
    colorAcento: '#b83b2a',
    gorro: 'pelo_corto',
    colorPelo: '#2b1b12',
    piel: '#d9a47a',
    altura: 2.32,
    semilla: 603,
  });
  g.add(aldeano3.grupo);

  // Aldeano 4 (paseando suavemente por el fondo derecho de la plaza)
  const aldeano4 = crearPersonajeEstudio3D({
    modo: '3d_completo',
    vestuario: 'camisa',
    ropa: '#e6d5b8',
    pantalon: '#8a4f2d',
    colorAcento: '#1d4f91',
    gorro: 'copete',
    colorPelo: '#1f140d',
    piel: '#c99268',
    altura: 2.36,
    semilla: 604,
  });
  g.add(aldeano4.grupo);

  function actualizar(t) {
    mercader1.actualizar({
      animacion: 'hablar',
      expresion: 'feliz',
      t: t * 0.9 + 0.5,
      habla: 0.35 + Math.sin(t * 4.2) * 0.2,
    });
    mercader2.actualizar({
      animacion: 'respirar',
      expresion: 'orgulloso',
      t: t * 0.85 + 1.4,
    });

    // Paseo determinista suave sin invadir el centro de la plaza
    const p3 = Math.sin(t * 0.32 + 0.4);
    const x3 = -5.4 + p3 * 2.1;
    const z3 = -8.4 + Math.cos(t * 0.32 + 0.4) * 0.7;
    const dir3 = Math.cos(t * 0.32 + 0.4) >= 0 ? Math.PI * 0.45 : -Math.PI * 0.45;
    aldeano3.grupo.position.set(x3, 0.14, z3);
    aldeano3.grupo.rotation.y = dir3;
    aldeano3.actualizar({ animacion: 'caminar', expresion: 'neutral', t: t * 0.85 });

    const p4 = Math.sin(t * 0.28 + 2.3);
    const x4 = 5.4 + p4 * 2.0;
    const z4 = -8.0 + Math.cos(t * 0.28 + 2.3) * 0.65;
    const dir4 = Math.cos(t * 0.28 + 2.3) >= 0 ? Math.PI * 0.48 : -Math.PI * 0.48;
    aldeano4.grupo.position.set(x4, 0.14, z4);
    aldeano4.grupo.rotation.y = dir4;
    aldeano4.actualizar({ animacion: 'caminar', expresion: 'feliz', t: t * 0.8 + 1.1 });
  }

  return { grupo: g, actualizar };
}

export function crearMundoBabilonia() {
  const grupo = new THREE.Group();

  const domo = crearDomoCielo3D({ modo: 'dia', semilla: 12 });
  const nodoDomo = domo.grupo || domo;
  grupo.add(nodoDomo);

  // Suelo de arena dorada y losas de arenisca
  const texArena = crearTexturaPintada('tierra', {
    colorBase: 0xd9a86c,
    colorDetalle: 0xb88146,
    semilla: 77,
    repetir: [70, 70],
  });
  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    crearMaterialEstilizado({ color: 0xffffff, textura: texArena, rugosidad: 0.92 })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  grupo.add(suelo);

  // Plaza central de arenisca labrada
  const texPiedra = crearTexturaPintada('ladrillo', {
    colorBase: 0xdcb98a,
    colorDetalle: 0xa67c52,
    semilla: 88,
    repetir: [20, 20],
  });
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 12.2, 0.22, 32),
    crearMaterialEstilizado({ color: 0xffffff, textura: texPiedra, rugosidad: 0.85 })
  );
  plaza.position.y = 0.08;
  plaza.receiveShadow = true;
  grupo.add(plaza);

  // Puerta de Ishtar estilizada al fondo (ladrillo lapislázuli azul + remate dorado)
  const puerta = new THREE.Group();
  puerta.position.set(0, 0, -14);
  const texLapis = crearTexturaPintada('ladrillo', {
    colorBase: 0x1d4f91,
    colorDetalle: 0x143869,
    semilla: 91,
    repetir: [4, 4],
  });
  const matLapis = crearMaterialEstilizado({ color: 0xffffff, textura: texLapis, rugosidad: 0.45, metalicidad: 0.12 });
  const matOro = crearMaterialEstilizado({ color: 0xf4c430, rugosidad: 0.28, metalicidad: 0.72 });

  for (const sx of [-5.2, 5.2]) {
    const torre = new THREE.Mesh(new THREE.BoxGeometry(3.8, 11.5, 2.8), matLapis);
    torre.position.set(sx, 5.75, 0);
    agregarTinta(torre, { modo: 'aristas', opacidad: 0.45 });
    puerta.add(torre);

    const franjaOro = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.55, 3.0), matOro);
    franjaOro.position.set(sx, 9.8, 0);
    puerta.add(franjaOro);

    const franjaMedia = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.34, 2.94), matOro);
    franjaMedia.position.set(sx, 4.4, 0);
    puerta.add(franjaMedia);

    // Almenas
    for (let ax = -1.3; ax <= 1.3; ax += 0.85) {
      const almena = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.55), matLapis);
      almena.position.set(sx + ax, 11.95, 1.0);
      puerta.add(almena);
    }
  }
  const dintel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 2.4), matLapis);
  dintel.position.set(0, 8.6, 0);
  agregarTinta(dintel, { modo: 'aristas', opacidad: 0.45 });
  puerta.add(dintel);

  const cenefaOro = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.48, 2.6), matOro);
  cenefaOro.position.set(0, 7.1, 0);
  puerta.add(cenefaOro);

  // Relieve central dorado en el dintel de la Puerta de Ishtar
  const texRelieve = crearTexturaLienzo(512, 160, (c, w, h) => {
    c.fillStyle = '#18447d';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f4c430';
    c.lineWidth = 10;
    c.strokeRect(10, 10, w - 20, h - 20);
    // Rosetas babilónicas doradas
    for (let rx = 76; rx <= w - 76; rx += 90) {
      c.save();
      c.translate(rx, h * 0.5);
      c.fillStyle = '#ffd54f';
      for (let p = 0; p < 8; p++) {
        c.rotate(Math.PI / 4);
        c.beginPath();
        c.ellipse(0, -24, 7, 15, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#d48d1e';
      c.beginPath();
      c.arc(0, 0, 11, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });
  const relieveDintel = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 1.65),
    crearMaterialEstilizado({ color: 0xffffff, textura: texRelieve, rugosidad: 0.42, metalicidad: 0.25 })
  );
  relieveDintel.position.set(0, 8.75, 1.24);
  puerta.add(relieveDintel);

  // Estandartes colgantes ondeando en la Puerta de Ishtar
  const estandartes = [];
  const posEstandartes = [
    [-5.2, 9.2, 1.56],
    [5.2, 9.2, 1.56],
    [-2.55, 6.9, 1.38],
    [2.55, 6.9, 1.38],
  ];
  posEstandartes.forEach(([ex, ey, ez], idx) => {
    const est = crearEstandarteIshtar(idx + 1);
    est.grupo.position.set(ex, ey, ez);
    puerta.add(est.grupo);
    estandartes.push(est);
  });

  grupo.add(puerta);

  // Zigurat escalonado lejano a la derecha
  const zigurat = new THREE.Group();
  zigurat.position.set(22, 0, -34);
  const matArenisca = crearMaterialEstilizado({ color: 0xcfa068, rugosidad: 0.88 });
  for (let nivel = 0; nivel < 4; nivel++) {
    const w = 16 - nivel * 3.2;
    const bloque = new THREE.Mesh(new THREE.BoxGeometry(w, 2.8, w), matArenisca);
    bloque.position.y = 1.4 + nivel * 2.8;
    agregarTinta(bloque, { modo: 'aristas', opacidad: 0.35 });
    zigurat.add(bloque);
  }
  const santuario = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 4.2), matLapis);
  santuario.position.y = 12.5;
  zigurat.add(santuario);
  grupo.add(zigurat);

  // Horizonte urbano: casitas de adobe, cúpulas doradas, Jardines Colgantes y dunas
  const horizonte = crearHorizonteBabilonia(matLapis, matOro, matArenisca);
  grupo.add(horizonte);

  // 4 puestos de mercado babilónico rodeando la plaza sin invadir el centro
  const puestosSpecs = [
    { x: -9.6, z: -6.2, rotY: 0.58, colorToldoA: 0xc0392b, colorToldoB: 0xf6ead4, especias: [0xf4b400, 0xc83e2b, 0x4d8c3a] },
    { x: 9.6, z: -6.2, rotY: -0.58, colorToldoA: 0x1d4f91, colorToldoB: 0xf4c430, especias: [0xe68a1e, 0x2459a8, 0xf4b400] },
    { x: -10.2, z: 2.0, rotY: 1.28, colorToldoA: 0x1d4f91, colorToldoB: 0xf4c430, especias: [0xc83e2b, 0xf4b400, 0x9b59b6] },
    { x: 10.2, z: 2.0, rotY: -1.28, colorToldoA: 0xc0392b, colorToldoB: 0xf6ead4, especias: [0x4d8c3a, 0xe68a1e, 0xc83e2b] },
  ];
  puestosSpecs.forEach((ps, idx) => {
    const puesto = crearPuestoMercado({
      colorToldoA: ps.colorToldoA,
      colorToldoB: ps.colorToldoB,
      semilla: 120 + idx * 17,
      especias: ps.especias,
    });
    puesto.position.set(ps.x, 0.12, ps.z);
    puesto.rotation.y = ps.rotY;
    grupo.add(puesto);
  });

  // 4 braseros / antorchas doradas flanqueando la Puerta de Ishtar y la plaza
  const braseros = [];
  const posBraseros = [
    [-3.15, 0.1, -11.5],
    [3.15, 0.1, -11.5],
    [-6.9, 0.16, -2.0],
    [6.9, 0.16, -2.0],
  ];
  posBraseros.forEach(([bx, by, bz], idx) => {
    const b = crearBraseroBabilonia(idx + 1);
    b.grupo.position.set(bx, by, bz);
    grupo.add(b.grupo);
    braseros.push(b);
  });

  // Palmeras alrededor
  const palmeras = [];
  const posPalmeras = [[-12.2, -9.8], [12.2, -10.2], [-14.8, -2.2], [14.8, -2.8], [-8.5, -20.5], [9.2, -21.5]];
  posPalmeras.forEach(([x, z], i) => {
    const p = crearPalmeraBabilonia(0.95 + (i % 3) * 0.22, i + 3);
    p.position.set(x, 0, z);
    grupo.add(p);
    palmeras.push(p);
  });

  // Partículas de polvo dorado flotando en el aire
  const polvoDorado = crearPolvoDoradoBabilonia(58, 303);
  grupo.add(polvoDorado.objeto);

  // Aves del desierto planeando suavemente en lo alto
  const aves = crearAvesDesierto(7, 505);
  grupo.add(aves.grupo);

  // 4 aldeanos / mercaderes de fondo dando vida a la ciudad
  const aldeanos = crearAldeanosBabilonia();
  grupo.add(aldeanos.grupo);

  let factorFuegoAtmosfera = 1.0;
  let factorPolvoAtmosfera = 1.0;

  function establecerAtmosfera(ctx, modo = 'dia') {
    if (typeof domo.cambiarModo === 'function') domo.cambiarModo(modo);
    factorFuegoAtmosfera = modo === 'noche' ? 1.55 : modo === 'atardecer' ? 1.28 : 1.0;
    factorPolvoAtmosfera = modo === 'noche' ? 0.85 : modo === 'atardecer' ? 1.15 : 0.95;
    if (ctx?.escena) {
      const col = modo === 'noche' ? 0x101c3a : modo === 'atardecer' ? 0xe58e58 : 0x5ea6e8;
      const niebla = modo === 'noche' ? 0x182a52 : modo === 'atardecer' ? 0xf2b580 : 0xd8c6a6;
      ctx.escena.background = new THREE.Color(col);
      ctx.escena.fog = new THREE.Fog(niebla, 32, 130);
    }
    if (ctx?.luzSol) {
      ctx.luzSol.intensity = modo === 'noche' ? 0.9 : modo === 'atardecer' ? 1.85 : 1.75;
      ctx.luzSol.color.setHex(modo === 'noche' ? 0x9ec5ff : modo === 'atardecer' ? 0xffb36b : 0xfff5dc);
    }
    if (ctx?.luzHemi) {
      ctx.luzHemi.intensity = modo === 'noche' ? 0.55 : 0.92;
    }
  }

  return {
    grupo,
    establecerAtmosfera,
    actualizar(t) {
      if (typeof domo.actualizar === 'function') domo.actualizar(t);
      for (const b of braseros) b.actualizar(t, factorFuegoAtmosfera);
      for (const e of estandartes) e.actualizar(t);
      polvoDorado.actualizar(t, factorPolvoAtmosfera);
      aves.actualizar(t);
      aldeanos.actualizar(t);
      for (const p of palmeras) {
        if (p.userData?.copa) {
          p.userData.copa.rotation.z = Math.sin(t * 1.1 + p.userData.semilla) * 0.04;
        }
      }
    },
  };
}

export function crearTablillaArcilla(texto = 'LEY IX · 10%') {
  const g = new THREE.Group();
  const tex = crearTexturaLienzo(512, 640, (c, w, h) => {
    c.fillStyle = '#c48f5a';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7c4f26';
    c.lineWidth = 18;
    c.strokeRect(16, 16, w - 32, h - 32);
    // Líneas grabadas estilo cuneiforme
    c.strokeStyle = '#5c3718';
    c.lineWidth = 5;
    for (let y = 130; y <= 540; y += 54) {
      c.beginPath(); c.moveTo(56, y); c.lineTo(w - 56, y); c.stroke();
      for (let x = 70; x < w - 80; x += 48) {
        c.fillStyle = '#5c3718';
        c.beginPath();
        c.moveTo(x, y - 16); c.lineTo(x + 22, y - 12); c.lineTo(x + 6, y - 4);
        c.closePath(); c.fill();
      }
    }
    c.fillStyle = '#3b200c';
    c.font = '900 46px "Arial Black", sans-serif';
    c.textAlign = 'center';
    c.fillText(texto, w / 2, 86);
  });

  const tabla = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 2.35, 0.24),
    crearMaterialEstilizado({ color: 0xffffff, textura: tex, rugosidad: 0.85 })
  );
  tabla.position.y = 1.45;
  agregarTinta(tabla, { modo: 'silueta', grosor: 1.03, color: 0x2b190d });
  g.add(tabla);

  // Pedestal de madera
  const mesa = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.2, 1.4),
    crearMaterialEstilizado({ color: 0x7c4d2b, rugosidad: 0.8 })
  );
  mesa.position.y = 0.2;
  g.add(mesa);
  return g;
}

export function crearBolsaMonedas() {
  const g = new THREE.Group();
  const matCuero = crearMaterialEstilizado({ color: 0x8c5327, rugosidad: 0.8 });
  const matCuerda = crearMaterialEstilizado({ color: 0xf4c430, rugosidad: 0.38, metalicidad: 0.45 });
  const matOro = crearMaterialEstilizado({ color: 0xffcf33, rugosidad: 0.22, metalicidad: 0.84 });

  // Escala realista (radio ~0.55, altura total ~1.05) proporcionada a los personajes
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 16), matCuero);
  cuerpo.position.y = 0.48;
  agregarTinta(cuerpo, { modo: 'silueta', grosor: 1.04, color: 0x26150a });
  g.add(cuerpo);

  const cuello = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.048, 10, 20), matCuerda);
  cuello.rotation.x = Math.PI / 2;
  cuello.position.y = 0.88;
  g.add(cuello);

  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.24, 0.22, 14), matCuero);
  boca.position.y = 0.98;
  agregarTinta(boca, { modo: 'aristas', color: 0x3b1f0d, opacidad: 0.3 });
  g.add(boca);

  // Monedas proporcionales asomando arriba
  const monedas = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 16), matOro);
    const ang = (i / 10) * Math.PI * 2;
    m.position.set(Math.cos(ang) * 0.14, 1.04 + (i % 3) * 0.04, Math.sin(ang) * 0.14);
    m.rotation.set(0.3, ang, 0.2);
    g.add(m);
    monedas.push(m);
  }

  function actualizarLlenado(llenado = 1) {
    const k = Math.max(0.15, Math.min(1.25, llenado));
    cuerpo.scale.set(0.68 + k * 0.34, 0.46 + k * 0.54, 0.68 + k * 0.34);
    cuerpo.position.y = 0.24 + k * 0.25;
    const yCuello = 0.54 + k * 0.34;
    cuello.position.y = yCuello;
    boca.position.y = yCuello + 0.1;
    for (let i = 0; i < monedas.length; i++) {
      monedas[i].visible = llenado > 0.45;
      monedas[i].position.y = yCuello + 0.16 + (i % 3) * 0.032 + Math.sin(llenado * 6 + i) * 0.028;
    }
  }

  return { grupo: g, actualizarLlenado };
}

export function crearPilasDeOro(columnas = 5) {
  const g = new THREE.Group();
  const matOro = crearMaterialEstilizado({ color: 0xffd13b, rugosidad: 0.22, metalicidad: 0.85, emisivo: 0x3b2600, intensidadEmisivo: 0.2 });
  const pilas = [];

  for (let c = 0; c < columnas; c++) {
    const colG = new THREE.Group();
    const x = (c - (columnas - 1) * 0.5) * 1.15;
    const z = (c % 2 === 0 ? 0.25 : -0.35);
    colG.position.set(x, 0, z);
    const monedas = [];
    for (let m = 0; m < 12; m++) {
      const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 18), matOro);
      disco.position.y = 0.07 + m * 0.15;
      agregarTinta(disco, { modo: 'aristas', color: 0x6b4700, opacidad: 0.4 });
      colG.add(disco);
      monedas.push(disco);
    }
    g.add(colG);
    pilas.push({ colG, monedas, alturaMax: 4 + c * 2 });
  }

  function actualizarCrecimiento(progreso, t = 0) {
    const p = Math.max(0, Math.min(1, progreso));
    pilas.forEach((pila, idx) => {
      const activas = Math.max(1, Math.round(pila.alturaMax * p));
      pila.monedas.forEach((m, mi) => {
        m.visible = mi < activas;
        m.rotation.y = t * 0.8 + idx;
      });
    });
  }

  return { grupo: g, actualizarCrecimiento };
}

export function crearJoyasFalsas() {
  const g = new THREE.Group();
  const cols = [0x00d9ff, 0xff2e93, 0x2ecc71, 0x9b59b6, 0xffbe0b];
  const piezas = [];
  const rnd = crearRng(404);

  for (let i = 0; i < 12; i++) {
    const mat = crearMaterialEstilizado({
      color: cols[i % cols.length],
      rugosidad: 0.12,
      metalicidad: 0.35,
      transparente: true,
      opacidad: 0.88,
    });
    const gema = new THREE.Mesh(new THREE.OctahedronGeometry(0.38 + (i % 3) * 0.12, 0), mat);
    const ang = (i / 12) * Math.PI * 2;
    const x0 = Math.cos(ang) * (0.6 + (i % 3) * 0.45);
    const y0 = 1.1 + (i % 4) * 0.32;
    const z0 = Math.sin(ang) * 0.6;
    gema.position.set(x0, y0, z0);
    agregarTinta(gema, { modo: 'aristas', color: 0xffffff, opacidad: 0.65 });
    g.add(gema);
    piezas.push({
      gema, x0, y0, z0,
      vx: (rnd() - 0.5) * 7.5,
      vy: 2.0 + rnd() * 4.5,
      vz: (rnd() - 0.5) * 6.0,
    });
  }

  function actualizar(roto = 0, t = 0) {
    const r = Math.max(0, Math.min(1, roto));
    for (const p of piezas) {
      if (r < 0.02) {
        p.gema.position.set(p.x0, p.y0 + Math.sin(t * 3 + p.x0) * 0.12, p.z0);
        p.gema.rotation.set(t * 0.8, t * 1.4, 0);
        p.gema.scale.setScalar(1);
      } else {
        p.gema.position.set(
          p.x0 + p.vx * r,
          Math.max(0.15, p.y0 + p.vy * r - 7.5 * r * r),
          p.z0 + p.vz * r
        );
        p.gema.rotation.set(r * 9, r * 12, r * 7);
        p.gema.scale.setScalar(Math.max(0.3, 1 - r * 0.55));
      }
    }
  }

  return { grupo: g, actualizar };
}

export function crearCofreTesoro() {
  const g = new THREE.Group();
  const matMadera = crearMaterialEstilizado({ color: 0x703e1c, rugosidad: 0.78 });
  const matOro = crearMaterialEstilizado({ color: 0xf4c430, rugosidad: 0.25, metalicidad: 0.82 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.5), matMadera);
  base.position.y = 0.58;
  agregarTinta(base, { modo: 'silueta', grosor: 1.03, color: 0x241308 });
  g.add(base);

  for (const sx of [-0.85, 0.85]) {
    const banda = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.2, 1.56), matOro);
    banda.position.set(sx, 0.58, 0);
    g.add(banda);
  }

  // Montaña de oro interior
  const oroInt = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    crearMaterialEstilizado({ color: 0xffd740, rugosidad: 0.2, metalicidad: 0.85, emisivo: 0x6b4700, intensidadEmisivo: 0.35 })
  );
  oroInt.scale.set(1.1, 0.65, 0.72);
  oroInt.position.y = 1.05;
  g.add(oroInt);

  // Tapa articulada
  const pivoteTapa = new THREE.Group();
  pivoteTapa.position.set(0, 1.16, -0.75);
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.42, 14, 1, false, 0, Math.PI), matMadera);
  tapa.rotation.z = Math.PI / 2;
  tapa.position.set(0, 0, 0.75);
  pivoteTapa.add(tapa);
  g.add(pivoteTapa);

  function actualizarApertura(p) {
    const k = curvas.easeOutBack(Math.max(0, Math.min(1, p)));
    pivoteTapa.rotation.x = -k * 1.45;
  }

  return { grupo: g, actualizarApertura };
}

export function crearEscudoBronce() {
  const g = new THREE.Group();
  const matBronce = crearMaterialEstilizado({ color: 0xd48d3b, rugosidad: 0.32, metalicidad: 0.78 });
  const matBorde = crearMaterialEstilizado({ color: 0xf4c430, rugosidad: 0.25, metalicidad: 0.85 });

  const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.16, 24), matBronce);
  disco.rotation.x = Math.PI / 2;
  disco.position.y = 1.5;
  agregarTinta(disco, { modo: 'silueta', grosor: 1.03, color: 0x2b1a0a });
  g.add(disco);

  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.1, 10, 28), matBorde);
  aro.position.y = 1.5;
  g.add(aro);

  const centro = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), matBorde);
  centro.position.set(0, 1.5, 0.12);
  g.add(centro);
  return g;
}

export function crearArbolOro() {
  const g = new THREE.Group();
  const matTronco = crearMaterialEstilizado({ color: 0x8a5b36, rugosidad: 0.8 });
  const matOro = crearMaterialEstilizado({ color: 0xffd13b, rugosidad: 0.2, metalicidad: 0.85, emisivo: 0x4d3200, intensidadEmisivo: 0.25 });

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.8, 10), matTronco);
  tronco.position.y = 1.4;
  agregarTinta(tronco, { modo: 'silueta', grosor: 1.04 });
  g.add(tronco);

  const monedasCopa = [];
  const rnd = crearRng(777);
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const rad = 0.55 + (i % 4) * 0.42;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 16), matOro);
    m.position.set(Math.cos(ang) * rad, 2.9 + (i % 5) * 0.35, Math.sin(ang) * rad * 0.7);
    m.rotation.set(Math.PI / 2, ang, rnd() * 0.5);
    g.add(m);
    monedasCopa.push(m);
  }

  function actualizar(progreso, t = 0) {
    const p = curvas.easeOutBack(Math.max(0, Math.min(1, progreso)));
    g.scale.setScalar(0.3 + p * 0.85);
    monedasCopa.forEach((m, i) => {
      m.rotation.z = t * 1.8 + i * 0.4;
    });
  }

  return { grupo: g, actualizar };
}

function agregarFajaBabilonica(personaje, { colorFaja, colorOro = 0xf4c430, conBandaHombro = false } = {}) {
  const torso = personaje?.partes?.torso;
  if (!torso) return;

  const matFaja = crearMaterialEstilizado({ color: colorFaja, rugosidad: 0.62, metalicidad: 0.08 });
  const matOro = crearMaterialEstilizado({ color: colorOro, rugosidad: 0.26, metalicidad: 0.82 });

  // Faja principal en la cintura de la túnica
  const faja = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.222, 0.095, 20), matFaja);
  faja.position.set(0, 0.055, 0);
  faja.scale.set(1.04, 1, 0.88);
  torso.add(faja);

  // Doble ribete dorado bordeando la faja
  for (const dy of [-0.048, 0.048]) {
    const ribete = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.012, 8, 24), matOro);
    ribete.rotation.x = Math.PI / 2;
    ribete.scale.set(1.04, 0.88, 1);
    ribete.position.set(0, 0.055 + dy, 0);
    torso.add(ribete);
  }

  // Broche dorado frontal
  const broche = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 12), matOro);
  broche.rotation.x = Math.PI / 2;
  broche.position.set(0, 0.055, 0.195);
  torso.add(broche);

  // Banda ceremonial opcional sobre el pecho (para dignatarios como Algamish)
  if (conBandaHombro) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.02, 8, 20), matOro);
    collar.rotation.x = Math.PI / 2 + 0.14;
    collar.position.set(0, 0.365, 0.02);
    torso.add(collar);
  }
}

export function crearRepartoBabilonia() {
  // Arkad: túnica crema-arena elegante con faja azul lapislázuli y oro
  const arkad = crearPersonajeEstudio3D({
    modo: '3d_completo',
    vestuario: 'camisa',
    ropa: '#edd9b7',
    pantalon: '#9c7850',
    colorAcento: '#1e5aa8',
    piel: '#d69e74',
    gorro: 'ninguno',
    pelo: 'pelo_corto',
    colorPelo: '#2b1b12',
    altura: 2.55,
    semilla: 101,
  });
  agregarFajaBabilonica(arkad, { colorFaja: 0x1e5aa8, colorOro: 0xf4c430, conBandaHombro: false });

  // Algamish: túnica azul real profundo con acentos dorados de gran prestamista
  const algamish = crearPersonajeEstudio3D({
    modo: '3d_completo',
    vestuario: 'traje',
    ropa: '#153a7a',
    pantalon: '#0e2652',
    colorAcento: '#f4c430',
    piel: '#d29c72',
    gorro: 'ninguno',
    pelo: 'copete',
    colorPelo: '#dfe4ec',
    altura: 2.66,
    semilla: 202,
  });
  agregarFajaBabilonica(algamish, { colorFaja: 0x0e2858, colorOro: 0xf4c430, conBandaHombro: true });

  // Azmur: túnica terracota cálida con acentos ocre/oro
  const azmur = crearPersonajeEstudio3D({
    modo: '3d_completo',
    vestuario: 'camisa',
    ropa: '#c85e37',
    pantalon: '#75341c',
    colorAcento: '#eab64d',
    piel: '#cf956c',
    gorro: 'ninguno',
    pelo: 'pelo_corto',
    colorPelo: '#3d2415',
    altura: 2.55,
    semilla: 303,
  });
  agregarFajaBabilonica(azmur, { colorFaja: 0x7c3419, colorOro: 0xeab64d, conBandaHombro: false });

  return { arkad, algamish, azmur };
}


// ---------------------------------------------------------------------------
// Mobiliario de la plaza: mesa baja de escriba y banco de piedra
// (necesarios para que "copiar textos a mano" se vea sentado y escribiendo).
// ---------------------------------------------------------------------------

export function crearMesaEscriba() {
  const g = new THREE.Group();
  const matMadera = crearMaterialEstilizado({ color: 0x9a6a3a, rugosidad: 0.82 });
  const matMaderaOscura = crearMaterialEstilizado({ color: 0x6f4726, rugosidad: 0.86 });

  const tablero = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.72), matMadera);
  tablero.position.y = 0.58;
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  g.add(tablero);

  for (const sx of [-0.52, 0.52]) {
    for (const sz of [-0.27, 0.27]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), matMaderaOscura);
      pata.position.set(sx, 0.275, sz);
      pata.castShadow = true;
      g.add(pata);
    }
  }

  // Travesaño y un cuenco de agua para mojar la arcilla
  const travesano = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.06), matMaderaOscura);
  travesano.position.set(0, 0.22, 0);
  g.add(travesano);

  const cuenco = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.1, 12), matMaderaOscura);
  cuenco.position.set(0.45, 0.66, 0.2);
  cuenco.castShadow = true;
  g.add(cuenco);

  return { grupo: g, alturaTablero: 0.62 };
}

export function crearBancoPiedra() {
  const g = new THREE.Group();
  const matPiedra = crearMaterialEstilizado({ color: 0xc9a878, rugosidad: 0.9 });
  const matPiedraOscura = crearMaterialEstilizado({ color: 0xa07c52, rugosidad: 0.92 });

  const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.42), matPiedra);
  asiento.position.y = 0.42;
  asiento.castShadow = true;
  asiento.receiveShadow = true;
  g.add(asiento);

  for (const sx of [-0.34, 0.34]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.34), matPiedraOscura);
    pata.position.set(sx, 0.18, 0);
    pata.castShadow = true;
    g.add(pata);
  }

  return { grupo: g, alturaAsiento: 0.48 };
}
