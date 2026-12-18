import * as THREE from 'three';
import { crearAleatorio, crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { PALETA_CINTURON } from './paletaCinturon.js';
import { obtenerTexturasCinturon } from './texturasCinturon.js';

/**
 * Crea una hormiguita 3D cel-shaded con 6 patitas articuladas (marcha en trípode real)
 * y antenitas reactivas que recorre el entorno continuamente.
 */
function crearHormiga3D() {
  const grupo = new THREE.Group();
  grupo.name = 'hormiga_viva_3d';

  const matCuerpo = crearMaterialToon(0x4f3529);
  const matPata = crearMaterialToon(0x3a261d);

  // Abdomen, tórax y cabeza
  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), matCuerpo);
  abdomen.scale.set(1.0, 0.85, 1.35);
  abdomen.position.set(0, 0.08, -0.14);
  const torax = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), matCuerpo);
  torax.position.set(0, 0.075, 0.0);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), matCuerpo);
  cabeza.position.set(0, 0.085, 0.11);

  for (const m of [abdomen, torax, cabeza]) {
    m.castShadow = true;
    m.userData.sinContorno = true;
    grupo.add(m);
  }

  // Antenitas
  const antenas = [];
  for (const lado of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.09, 6), matPata);
    ant.position.set(lado * 0.032, 0.13, 0.16);
    ant.rotation.x = 0.65;
    ant.rotation.z = -lado * 0.35;
    ant.userData.sinContorno = true;
    grupo.add(ant);
    antenas.push(ant);
  }

  // 6 patitas articuladas (3 por lado)
  const patas = [];
  const zPatas = [-0.05, 0.01, 0.06];
  for (let i = 0; i < 3; i++) {
    for (const lado of [-1, 1]) {
      const piv = new THREE.Group();
      piv.position.set(lado * 0.04, 0.065, zPatas[i]);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.11, 6), matPata);
      seg.position.set(lado * 0.045, -0.035, 0);
      seg.rotation.z = lado * 0.85;
      seg.userData.sinContorno = true;
      piv.add(seg);
      grupo.add(piv);
      patas.push({ piv, fase: (i + (lado > 0 ? 1 : 0)) % 2 });
    }
  }

  // Hojita verde cómica que lleva la hormiguita sobre su espalda (toque de humor Stupy Doo)
  const hojita = new THREE.Mesh(
    new THREE.ConeGeometry(0.065, 0.16, 6),
    crearMaterialToon(0x5ea844)
  );
  hojita.position.set(0, 0.16, -0.08);
  hojita.rotation.x = -0.55;
  hojita.userData.sinContorno = true;
  grupo.add(hojita);

  function actualizar(tGlobal) {
    // Recorre un circuito orgánico 100% sobre el césped DELANTE del pedestal (z = 1.65..2.45; pedestal termina en z = 1.20!)
    // Jamás entra ni sale de la madera!
    const ang = tGlobal * 0.22;
    const x = Math.cos(ang) * 2.15;
    const z = 2.05 + Math.sin(ang) * 0.38;
    const dx = -Math.sin(ang) * 2.15;
    const dz = Math.cos(ang) * 0.38;

    grupo.position.set(x, 0.0, z);
    grupo.rotation.y = Math.atan2(dx, dz);

    // Marcha real en trípode alternado
    const paso = tGlobal * 18.0;
    for (const p of patas) {
      const s = Math.sin(paso + p.fase * Math.PI);
      p.piv.rotation.y = s * 0.42;
      p.piv.rotation.z = Math.max(0, s) * 0.18;
    }
    antenas[0].rotation.x = 0.65 + Math.sin(tGlobal * 7.0) * 0.14;
    antenas[1].rotation.x = 0.65 + Math.cos(tGlobal * 6.5) * 0.14;
    hojita.rotation.z = Math.sin(tGlobal * 6.0) * 0.12;
  }

  return { grupo, actualizar };
}

/**
 * Construye el mundo vivo continuo panorámico (pradera cel-shaded, briznas mecidas por la brisa,
 * colinas lejanas, árboles, arbustos, flores, nubes 3D en movimiento y hormiguita animada).
 * Cuarta pared (+Z) 100% abierta para nunca obstruir la cámara.
 */
export function crearMundoVivo({ semilla = 2026 } = {}) {
  const rand = crearAleatorio(semilla);
  const tex = obtenerTexturasCinturon();
  const grupo = new THREE.Group();
  grupo.name = 'mundo_vivo_continuo';

  // 1. Suelo de pradera verde pastel con textura orgánica, amplio hacia +Z para cubrir siempre el borde inferior
  const matPradera = crearMaterialToon(0xffffff, tex.pradera);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(180, 140), matPradera);
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.set(6, 0, 32);
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  // 2. Briznas de césped instanciadas (sin contorno Sobel para mantener contraste bajo <= 0.25)
  const CANT_BRIZNAS = 650;
  const geoBrizna = new THREE.ConeGeometry(0.055, 0.24, 3);
  geoBrizna.translate(0, 0.12, 0);
  const matBrizna = crearMaterialToon(PALETA_CINTURON.briznaVerde);
  const instBriznas = new THREE.InstancedMesh(geoBrizna, matBrizna, CANT_BRIZNAS);
  instBriznas.userData.sinContorno = true;

  const datosBriznas = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < CANT_BRIZNAS; i++) {
    let x = -16 + rand() * 44;
    let z = -12 + rand() * 19;
    // Evitar pisar el pedestal central (0,0), la mesa de mitos (-9.5,0) ni la carretera (x: 5..16, z: -2..2)
    if (Math.abs(x) < 2.2 && Math.abs(z) < 1.6) z += 2.2;
    if (Math.abs(x + 9.5) < 2.6 && Math.abs(z) < 1.8) z += 2.2;
    if (x > 5.0 && x < 16.5 && Math.abs(z) < 2.1) z = z >= 0 ? 2.4 + rand() * 2.5 : -2.5 - rand() * 4.5;
    if (x > 16.2 && x < 23.0 && Math.abs(z) < 1.8) z += 2.2;

    const escala = 0.75 + rand() * 0.75;
    const rotY = rand() * Math.PI * 2;
    const fase = rand() * Math.PI * 2;
    datosBriznas.push({ x, z, escala, rotY, fase });

    dummy.position.set(x, 0, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(escala);
    dummy.updateMatrix();
    instBriznas.setMatrixAt(i, dummy.matrix);
  }
  instBriznas.instanceMatrix.needsUpdate = true;
  grupo.add(instBriznas);

  // 3. Colinas suaves de horizonte en el fondo lejano (-Z)
  const matColina1 = crearMaterialToon(0x88b35b);
  const matColina2 = crearMaterialToon(0x9ac172);
  const colinasSpec = [
    [-14, -14.5, 7.5, 2.2, 4.5, matColina1],
    [-2, -16.0, 9.2, 2.8, 5.2, matColina2],
    [11, -15.0, 8.5, 2.4, 4.8, matColina1],
    [23, -15.5, 8.0, 2.6, 4.8, matColina2],
  ];
  for (const [cx, cz, sx, sy, sz, mat] of colinasSpec) {
    const colina = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat);
    colina.scale.set(sx, sy, sz);
    colina.position.set(cx, -0.35, cz);
    colina.userData.sinContorno = true;
    grupo.add(colina);
  }

  // 4. Arbolitos cel-shaded con corteza texturizada y arbustos redondeados en el fondo (-Z)
  const matTronco = crearMaterialToon(0xffffff, tex.corteza);
  const matCopa1 = crearMaterialToon(0x76a847);
  const matCopa2 = crearMaterialToon(0x8ab95c);
  const arboles = [];

  const posArboles = [
    [-13.8, -6.5, 1.05], [-5.4, -7.5, 0.95], [-2.8, -10.5, 1.10],
    [4.4, -7.8, 1.0], [6.8, -9.8, 1.12], [14.8, -7.6, 0.96],
    [17.4, -9.2, 1.08], [24.2, -6.8, 1.0],
  ];
  for (const [ax, az, esc] of posArboles) {
    const arb = new THREE.Group();
    // Tronco estilizado sin contornos negros cortantes (coherente con el fondo suave en DoF)
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.25, 10), matTronco);
    tronco.position.y = 0.625;
    tronco.castShadow = true;
    tronco.userData.sinContorno = true;
    arb.add(tronco);

    // Copa cónica estilizada en 2 niveles limpios apoyada exactamente sobre el tope del tronco (y = 1.25)
    const copa = new THREE.Group();
    copa.position.y = 1.22;
    const nivelInf = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.35, 14), matCopa1);
    nivelInf.position.y = 0.68;
    nivelInf.castShadow = true;
    nivelInf.userData.sinContorno = true;
    const nivelSup = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.15, 14), matCopa2);
    nivelSup.position.y = 1.38;
    nivelSup.castShadow = true;
    nivelSup.userData.sinContorno = true;
    copa.add(nivelInf, nivelSup);
    arb.add(copa);
    arb.position.set(ax, 0, az);
    arb.scale.setScalar(esc);
    grupo.add(arb);
    arboles.push({ copa, fase: rand() * Math.PI * 2 });
  }

  // Arbustos y florecitas cerca del pedestal y bordes de camino
  const coloresFlor = [0xf7e379, 0xfaf7eb, 0xf2a29b, 0x9ec9eb];
  const matPiedra = crearMaterialToon(0xb8b6aa);
  for (let i = 0; i < 28; i++) {
    const fx = -12 + rand() * 34;
    const fz = -4.5 + rand() * 7.8;
    if (Math.abs(fx) < 2.2 && Math.abs(fz) < 1.5) continue;
    if (fx > 5.0 && fx < 16.5 && Math.abs(fz) < 2.0) continue;

    if (i % 3 === 0) {
      // Piedrita lisa apoyada en y = 0
      const r = 0.10 + rand() * 0.12;
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), matPiedra);
      p.scale.set(1.2, 0.55, 1.0);
      p.position.set(fx, r * 0.32, fz);
      p.userData.sinContorno = true;
      grupo.add(p);
    } else {
      // Florecita pastel simple
      const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), matCopa1);
      tallo.position.set(fx, 0.09, fz);
      tallo.userData.sinContorno = true;
      const petalo = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 8, 8),
        crearMaterialToon(coloresFlor[i % coloresFlor.length])
      );
      petalo.scale.set(1.2, 0.5, 1.2);
      petalo.position.set(fx, 0.19, fz);
      petalo.userData.sinContorno = true;
      grupo.add(tallo, petalo);
    }
  }

  // 5. Nubes 3D esponjosas en el cielo lejano que viajan continuamente con el viento
  const matNube = crearMaterialToon(0xf4f5f0);
  const nubes = [];
  for (let i = 0; i < 9; i++) {
    const nube = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), matNube);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 12), matNube);
    s2.position.set(0.75, -0.1, 0);
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.60, 14, 12), matNube);
    s3.position.set(-0.70, -0.12, 0.05);
    for (const s of [s1, s2, s3]) {
      s.scale.y = 0.62;
      s.userData.sinContorno = true;
      nube.add(s);
    }
    const xBase = -18 + i * 5.6;
    const yBase = 3.8 + (i % 3) * 0.65;
    const zBase = -11.5 - (i % 2) * 2.2;
    const vel = 0.28 + (i % 3) * 0.09;
    nube.position.set(xBase, yBase, zBase);
    nube.scale.setScalar(0.85 + (i % 3) * 0.22);
    grupo.add(nube);
    nubes.push({ nube, xBase, yBase, vel });
  }

  // 6. Pequeñas herramientas de taller junto al pedestal central (dan escala y vida real)
  const llave = new THREE.Group();
  const matMetal = crearMaterialToon(PALETA_CINTURON.aceroClaro);
  const mango = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.11), matMetal);
  mango.position.set(0, 0.03, 0);
  agregarAristasNegras(mango);
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 12), matMetal);
  boca.position.set(0.32, 0.035, 0);
  agregarAristasNegras(boca);
  llave.add(mango, boca);
  llave.position.set(-1.35, 0.26, 0.78);
  llave.rotation.y = 0.42;
  grupo.add(llave);

  // 7. Hormiguita 3D viva
  const hormiga = crearHormiga3D();
  grupo.add(hormiga.grupo);

  function actualizar(tGlobal) {
    // Nubes viajando suavemente con bucle continuo en X
    for (const n of nubes) {
      const span = 52;
      const x = (((n.xBase + tGlobal * n.vel + 20) % span) + span) % span - 20;
      n.nube.position.x = x;
      n.nube.position.y = n.yBase + Math.sin(tGlobal * 0.6 + n.xBase) * 0.08;
    }

    // Copas de los árboles meciéndose suavemente con la brisa
    for (const a of arboles) {
      a.copa.rotation.z = Math.sin(tGlobal * 1.15 + a.fase) * 0.045;
    }

    // Briznas de césped respondiendo en oleada suave al viento
    for (let i = 0; i < CANT_BRIZNAS; i++) {
      const b = datosBriznas[i];
      const inclinacion = Math.sin(tGlobal * 1.8 + b.x * 0.35 + b.fase) * 0.16;
      dummy.position.set(b.x, 0, b.z);
      dummy.rotation.set(inclinacion, b.rotY, inclinacion * 0.5);
      dummy.scale.setScalar(b.escala);
      dummy.updateMatrix();
      instBriznas.setMatrixAt(i, dummy.matrix);
    }
    instBriznas.instanceMatrix.needsUpdate = true;

    // Hormiguita caminando en tiempo real
    hormiga.actualizar(tGlobal);
  }

  actualizar(0);

  return {
    grupo,
    suelo,
    hormiga,
    actualizar,
  };
}
