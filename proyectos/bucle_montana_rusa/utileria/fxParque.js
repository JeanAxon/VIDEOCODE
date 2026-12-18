// utileria/fxParque.js
// Efectos 3D deterministas del parque: chispas de martillazo y explosión
// caricaturesca en nube de hongo para el cierre del rival.

import * as THREE from 'three';

export function crearChispasMartillo() {
  const grupo = new THREE.Group();
  const piezas = [];
  const mat = new THREE.MeshBasicMaterial({ color: 0xffe45e });

  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat);
    grupo.add(m);
    piezas.push({ m, ang, vel: 2.2 + (i % 4) * 0.85, elev: 1.4 + (i % 3) * 0.7 });
  }

  function actualizar(progresoGolpe) {
    // progresoGolpe en [0..1] por cada golpe de martillo
    const p = Math.max(0, Math.min(1, progresoGolpe));
    grupo.visible = p > 0.01 && p < 0.96;
    if (!grupo.visible) return;
    const esc = Math.max(0.01, 1 - p);
    for (const c of piezas) {
      c.m.position.set(
        Math.cos(c.ang) * c.vel * p,
        c.elev * p - 2.4 * p * p,
        Math.sin(c.ang) * c.vel * p * 0.6
      );
      c.m.scale.setScalar(esc);
      c.m.rotation.z = p * 6;
    }
  }

  return { grupo, actualizar };
}

export function crearExplosionHongo() {
  const grupo = new THREE.Group();

  const matFuego = new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.95 });
  const matNucleo = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.98 });
  const matHumo = new THREE.MeshToonMaterial({ color: 0x6b4f45, transparent: true, opacity: 0.92 });
  const matAnillo = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.7, side: THREE.DoubleSide });

  const bolaCentro = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 14), matNucleo);
  grupo.add(bolaCentro);

  const lobulos = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const l = new THREE.Mesh(new THREE.SphereGeometry(1.75, 14, 12), i % 2 === 0 ? matFuego : matHumo);
    grupo.add(l);
    lobulos.push({ l, ang });
  }

  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.85, 6.5, 14), matHumo);
  grupo.add(tallo);

  const copaHongo = new THREE.Mesh(new THREE.SphereGeometry(3.5, 18, 14), matHumo);
  copaHongo.scale.set(1.35, 0.72, 1.2);
  grupo.add(copaHongo);

  const anillo = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.5, 28), matAnillo);
  anillo.rotation.x = -Math.PI / 2;
  anillo.position.y = 0.2;
  grupo.add(anillo);

  function actualizar(p) {
    const t = Math.max(0, Math.min(1, p));
    grupo.visible = t > 0.01;
    if (!grupo.visible) return;

    // Fase 1 (0..0.45): destello de fuego expansivo; Fase 2 (0.3..1.0): hongo de humo elevándose
    const escFuego = t < 0.45 ? 0.2 + (t / 0.45) * 2.4 : Math.max(0.01, 2.6 * (1 - (t - 0.45) / 0.55));
    bolaCentro.scale.setScalar(escFuego);
    bolaCentro.position.y = 2.0 + t * 5.0;
    matNucleo.opacity = Math.max(0, 1 - t * 1.4);
    matFuego.opacity = Math.max(0, 1 - t * 0.9);

    for (let i = 0; i < lobulos.length; i++) {
      const { l, ang } = lobulos[i];
      const radio = 1.2 + t * 4.2;
      l.position.set(
        Math.cos(ang) * radio,
        2.5 + t * 7.2 + Math.sin(ang * 2) * 0.7,
        Math.sin(ang) * radio * 0.6
      );
      l.scale.setScalar(0.4 + t * 1.45);
    }

    const altTallo = 0.5 + t * 7.5;
    tallo.scale.set(0.6 + t * 0.6, altTallo / 6.5, 0.6 + t * 0.6);
    tallo.position.y = altTallo * 0.5;

    copaHongo.position.y = altTallo + 1.1;
    copaHongo.scale.set(0.5 + t * 1.55, 0.35 + t * 0.85, 0.5 + t * 1.35);

    anillo.scale.setScalar(0.5 + t * 6.5);
    matAnillo.opacity = Math.max(0, 0.8 * (1 - t));
  }

  return { grupo, actualizar };
}
