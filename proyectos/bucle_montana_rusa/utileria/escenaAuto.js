// utileria/escenaAuto.js
// Escena 3D de la carretera en curva cerrada (horquilla / U-turn) para la analogía
// del Beat 09: auto turquesa clásico a 5 km/h vs auto rojo deportivo volcando a 60 km/h.

import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';

function crearMatToon(color) {
  return new THREE.MeshToonMaterial({ color });
}

function agregarContorno(malla, color = 0x16121c) {
  const edges = new THREE.EdgesGeometry(malla.geometry, 28);
  malla.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color })));
}

export function crearAutoToon(colorHex = 0x45d1c8) {
  const g = new THREE.Group();
  const matCuerpo = crearMatToon(colorHex);
  const matTecho = crearMatToon(0xf4f7fb);
  const matVidrio = crearMatToon(0x274059);
  const matLlanta = crearMatToon(0x1f232b);
  const matFaro = new THREE.MeshBasicMaterial({ color: 0xfff3a8 });

  // Carrocería baja
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 1.55), matCuerpo);
  base.position.y = 0.62;
  agregarContorno(base);
  g.add(base);

  // Cabina
  const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.62, 1.38), matTecho);
  cabina.position.set(-0.15, 1.24, 0);
  agregarContorno(cabina);
  g.add(cabina);

  // Parabrisas
  const vidrio = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.44, 1.24), matVidrio);
  vidrio.position.set(-0.15, 1.22, 0);
  g.add(vidrio);

  // Faros delanteros
  for (const sz of [-0.48, 0.48]) {
    const faro = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), matFaro);
    faro.rotation.z = Math.PI / 2;
    faro.position.set(1.62, 0.68, sz);
    g.add(faro);
  }

  // 4 llantas
  for (const lx of [-1.0, 1.0]) {
    for (const lz of [-0.78, 0.78]) {
      const llanta = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), matLlanta);
      llanta.rotation.x = Math.PI / 2;
      llanta.position.set(lx, 0.36, lz);
      g.add(llanta);
    }
  }

  return g;
}

export function crearEscenaCarretera() {
  const grupo = new THREE.Group();

  // Curva en horquilla cerrada en el plano XZ
  const puntos = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const ang = -Math.PI * 0.45 + t * Math.PI * 1.15;
    const radio = 6.2;
    const x = Math.cos(ang) * radio - 1.5;
    const z = Math.sin(ang) * radio - 4.0;
    puntos.push(new THREE.Vector3(x, 0.08, z));
  }
  const curva = new THREE.CatmullRomCurve3(puntos);

  // Asfalto ancho
  const matAsfalto = crearMatToon(0x464c56);
  const geoAsfalto = new THREE.TubeGeometry(curva, 64, 2.35, 6, false);
  geoAsfalto.scale(1, 0.04, 1);
  const asfalto = new THREE.Mesh(geoAsfalto, matAsfalto);
  asfalto.position.y = 0.08;
  grupo.add(asfalto);

  // Línea amarilla central
  const matLinea = new THREE.MeshBasicMaterial({ color: 0xf7c92a });
  const geoLinea = new THREE.TubeGeometry(curva, 64, 0.12, 5, false);
  geoLinea.scale(1, 0.06, 1);
  const linea = new THREE.Mesh(geoLinea, matLinea);
  linea.position.y = 0.14;
  grupo.add(linea);

  // Señal amarilla de curva en U + "8 km/h"
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), crearMatToon(0x8c96a4));
  poste.position.set(-4.6, 1.6, -2.5);
  grupo.add(poste);

  const texSenal = crearTexturaLienzo(256, 256, (g) => {
    g.fillStyle = '#ffd43b';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#16121c';
    g.lineWidth = 14;
    g.strokeRect(10, 10, 236, 236);
    // Flecha en U
    g.strokeStyle = '#16121c';
    g.lineWidth = 22;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(86, 195);
    g.lineTo(86, 105);
    g.arc(130, 105, 44, Math.PI, 0, false);
    g.lineTo(174, 155);
    g.stroke();
    // Punta de flecha
    g.fillStyle = '#16121c';
    g.beginPath();
    g.moveTo(148, 148);
    g.lineTo(200, 148);
    g.lineTo(174, 192);
    g.closePath();
    g.fill();
  });
  const rombo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: texSenal, side: THREE.DoubleSide })
  );
  rombo.position.set(-4.6, 3.2, -2.42);
  rombo.rotation.z = Math.PI * 0.25;
  grupo.add(rombo);

  const autoTurquesa = crearAutoToon(0x47d4c9);
  const autoRojo = crearAutoToon(0xd92b2b);
  grupo.add(autoTurquesa);
  grupo.add(autoRojo);

  function posicionarAutoEnCurva(auto, u) {
    const uc = Math.max(0.01, Math.min(0.99, u));
    const p = curva.getPointAt(uc);
    const tan = curva.getTangentAt(uc).normalize();
    auto.position.set(p.x, 0.14, p.z);
    auto.rotation.set(0, -Math.atan2(tan.z, tan.x), 0);
  }

  return { grupo, curva, autoTurquesa, autoRojo, posicionarAutoEnCurva };
}
