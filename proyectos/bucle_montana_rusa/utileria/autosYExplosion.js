// utileria/autosYExplosion.js
// Escena fiel de carretera en horquilla (Shots 23–26): sedán clásico turquesa 1950s
// con conductor caricaturesco a 5 km/h vs hot-rod rojo con nube de humo blanco y
// vuelco aéreo con escombros a 60 km/h; más explosión volumétrica en nube de hongo (Shots 31–33).

import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';

function matStd(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2, ...extras });
}

function agregarContorno(malla, color = 0x16121c) {
  const edges = new THREE.EdgesGeometry(malla.geometry, 28);
  malla.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 })));
}

export function crearSedanTurquesa() {
  const g = new THREE.Group();
  const matTurq = matStd(0x3ad6c8, { roughness: 0.32, metalness: 0.25 });
  const matCrema = matStd(0xf5f1dc, { roughness: 0.42 });
  const matCromo = matStd(0xe8eef5, { roughness: 0.2, metalness: 0.8 });
  const matVidrio = matStd(0x88b8d6, { roughness: 0.18, metalness: 0.3, transparent: true, opacity: 0.65 });
  const matLlanta = matStd(0x1f2329, { roughness: 0.85 });

  // Carrocería baja turquesa + franja superior crema 1950s
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.68, 1.72), matTurq);
  base.position.y = 0.64;
  agregarContorno(base);
  g.add(base);

  const franja = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.2, 1.74), matCrema);
  franja.position.y = 0.96;
  g.add(franja);

  const techo = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.62, 1.48), matCrema);
  techo.position.set(-0.2, 1.32, 0);
  agregarContorno(techo);
  g.add(techo);

  const vidrio = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.44, 1.36), matVidrio);
  vidrio.position.set(-0.2, 1.28, 0);
  g.add(vidrio);

  // Parrilla cromada + faros redondos
  const parrilla = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 1.38), matCromo);
  parrilla.position.set(1.92, 0.62, 0);
  g.add(parrilla);
  for (const sz of [-0.62, 0.62]) {
    const faro = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 12), new THREE.MeshBasicMaterial({ color: 0xfff6b8 }));
    faro.rotation.z = Math.PI / 2;
    faro.position.set(1.92, 0.82, sz);
    g.add(faro);
  }

  for (const lx of [-1.15, 1.15]) {
    for (const lz of [-0.86, 0.86]) {
      const ll = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), matLlanta);
      ll.rotation.x = Math.PI / 2;
      ll.position.set(lx, 0.38, lz);
      g.add(ll);
      const rin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12), matCromo);
      rin.rotation.x = Math.PI / 2;
      rin.position.set(lx, 0.38, lz);
      g.add(rin);
    }
  }
  return g;
}

export function crearHotRodRojo() {
  const g = new THREE.Group();
  const matRojo = matStd(0xa81c22, { roughness: 0.3, metalness: 0.35 });
  const matCromo = matStd(0xdde4ec, { roughness: 0.2, metalness: 0.85 });
  const matLlanta = matStd(0x1b1e24, { roughness: 0.85 });

  // Cuerpo estilizado hot-rod descapotable (S25–S26!)
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.68, 1.48), matRojo);
  cuerpo.position.y = 0.68;
  agregarContorno(cuerpo);
  g.add(cuerpo);

  const nariz = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.56, 1.05), matRojo);
  nariz.position.set(1.75, 0.62, 0);
  g.add(nariz);

  // Ruedas traseras anchas expuestas
  for (const [lx, lz, rad, anc] of [
    [-1.1, -0.92, 0.48, 0.42], [-1.1, 0.92, 0.48, 0.42],
    [1.35, -0.82, 0.36, 0.28], [1.35, 0.82, 0.36, 0.28],
  ]) {
    const ll = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, anc, 16), matLlanta);
    ll.rotation.x = Math.PI / 2;
    ll.position.set(lx, rad, lz);
    g.add(ll);
    const rin = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.48, rad * 0.48, anc + 0.03, 12), matCromo);
    rin.rotation.x = Math.PI / 2;
    rin.position.set(lx, rad, lz);
    g.add(rin);
  }
  return g;
}

export function crearCarreteraHorquilla() {
  const grupo = new THREE.Group();

  const pts = [];
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    const ang = -Math.PI * 0.48 + t * Math.PI * 1.18;
    const r = 7.8;
    pts.push(new THREE.Vector3(Math.cos(ang) * r - 2.0, 0.08, Math.sin(ang) * r - 4.5));
  }
  const curva = new THREE.CatmullRomCurve3(pts);

  // Asfalto gris suave con doble línea amarilla central
  const geoAsf = new THREE.TubeGeometry(curva, 72, 2.85, 6, false);
  geoAsf.scale(1, 0.035, 1);
  const asfalto = new THREE.Mesh(geoAsf, matStd(0x4c525c, { roughness: 0.92, metalness: 0.02 }));
  asfalto.position.y = 0.08;
  grupo.add(asfalto);

  for (const offset of [-0.14, 0.14]) {
    const ptsL = pts.map((p, idx) => {
      const u = idx / 50;
      const tan = curva.getTangentAt(u).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      return p.clone().addScaledVector(perp, offset);
    });
    const cL = new THREE.CatmullRomCurve3(ptsL);
    const gL = new THREE.TubeGeometry(cL, 72, 0.07, 5, false);
    gL.scale(1, 0.08, 1);
    const mL = new THREE.Mesh(gL, new THREE.MeshBasicMaterial({ color: 0xf7c92a }));
    mL.position.y = 0.15;
    grupo.add(mL);
  }

  // Guardarraíl blanco exterior
  const ptsGuard = pts.map((p, idx) => {
    const u = idx / 50;
    const tan = curva.getTangentAt(u).normalize();
    const perp = new THREE.Vector3(-tan.z, 0, tan.x);
    return p.clone().addScaledVector(perp, 3.05).add(new THREE.Vector3(0, 0.65, 0));
  });
  const cG = new THREE.CatmullRomCurve3(ptsGuard);
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(cG, 64, 0.12, 6, false), matStd(0xe4e9f0)));

  // Señal amarilla de curva en U + "8 KM/H" (S23A/B!)
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.4, 8), matStd(0x7c8694));
  poste.position.set(-5.6, 1.7, -2.4);
  grupo.add(poste);

  const texSign = crearTexturaLienzo(256, 256, (c) => {
    c.fillStyle = '#ffd43b';
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = '#18141c';
    c.lineWidth = 14;
    c.strokeRect(10, 10, 236, 236);
    c.lineWidth = 22;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(86, 198); c.lineTo(86, 108);
    c.arc(130, 108, 44, Math.PI, 0, false);
    c.lineTo(174, 158);
    c.stroke();
    c.fillStyle = '#18141c';
    c.beginPath();
    c.moveTo(148, 150); c.lineTo(200, 150); c.lineTo(174, 194);
    c.closePath(); c.fill();
  });
  const rombo = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), new THREE.MeshBasicMaterial({ map: texSign, side: THREE.DoubleSide }));
  rombo.position.set(-5.6, 3.35, -2.32);
  rombo.rotation.z = Math.PI * 0.25;
  grupo.add(rombo);

  // Nube de humo blanco de derrape (S26A!)
  const humoGrupo = new THREE.Group();
  const puffs = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.65 + (i % 3) * 0.28, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xf0f2f5, transparent: true, opacity: 0.72 })
    );
    humoGrupo.add(m);
    puffs.push({ m, i });
  }
  humoGrupo.visible = false;
  grupo.add(humoGrupo);

  const sedan = crearSedanTurquesa();
  const hotRod = crearHotRodRojo();
  grupo.add(sedan);
  grupo.add(hotRod);

  function posicionarAuto(auto, u) {
    const uc = Math.max(0.01, Math.min(0.99, u));
    const p = curva.getPointAt(uc);
    const tan = curva.getTangentAt(uc).normalize();
    auto.position.set(p.x, 0.14, p.z);
    auto.rotation.set(0, -Math.atan2(tan.z, tan.x), 0);
  }

  function actualizarHumo(posOrigen, intensidad) {
    humoGrupo.visible = intensidad > 0.02;
    if (!humoGrupo.visible) return;
    humoGrupo.position.copy(posOrigen);
    for (const { m, i } of puffs) {
      const f = (i / puffs.length);
      m.position.set((i % 2 === 0 ? -1 : 1) * (0.3 + f * 1.4), 0.3 + f * 1.5 * intensidad, f * 3.8);
      m.scale.setScalar(0.5 + f * 2.1 * intensidad);
      m.material.opacity = Math.max(0, (1 - f * 0.7) * 0.78 * intensidad);
    }
  }

  return { grupo, curva, sedan, hotRod, posicionarAuto, actualizarHumo };
}

/**
 * Explosión cinematográfica en bola de fuego y nube de hongo (Shots 31C–33C!).
 */
export function crearExplosionVolumetrica() {
  const grupo = new THREE.Group();

  const matNucleo = new THREE.MeshBasicMaterial({ color: 0xfff8cc, transparent: true, opacity: 0.98 });
  const matFuego = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92 });
  const matHumoOsc = new THREE.MeshStandardMaterial({ color: 0x5c3c31, roughness: 0.95, transparent: true, opacity: 0.94 });
  const matTallo = new THREE.MeshStandardMaterial({ color: 0xd9b99b, roughness: 0.92, transparent: true, opacity: 0.88 });
  const matAnillo = new THREE.MeshBasicMaterial({ color: 0xf7e3c8, transparent: true, opacity: 0.7, side: THREE.DoubleSide });

  const nucleo = new THREE.Mesh(new THREE.SphereGeometry(2.8, 20, 16), matNucleo);
  grupo.add(nucleo);

  const lobulosFuego = [];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 12), i % 2 === 0 ? matFuego : matHumoOsc);
    grupo.add(m);
    lobulosFuego.push({ m, ang, alt: (i % 3) * 0.85 });
  }

  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.4, 7.5, 16), matTallo);
  grupo.add(tallo);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.55, 10, 26), matAnillo);
  collar.rotation.x = Math.PI / 2;
  grupo.add(collar);

  const copa = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 16), matHumoOsc);
  copa.scale.set(1.38, 0.72, 1.25);
  grupo.add(copa);

  const basePolvo = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 6.2, 1.8, 20), matTallo);
  basePolvo.position.y = 0.8;
  grupo.add(basePolvo);

  function actualizar(p) {
    const t = Math.max(0, Math.min(1, p));
    grupo.visible = t > 0.01;
    if (!grupo.visible) return;

    // 0.0..0.42: estallido brillante de fuego; 0.35..1.0: nube de hongo gigante con tallo y collar
    const escN = t < 0.42 ? 0.25 + (t / 0.42) * 3.1 : Math.max(0.01, 3.35 * (1 - (t - 0.42) / 0.48));
    nucleo.scale.setScalar(escN);
    nucleo.position.y = 2.4 + t * 6.5;
    matNucleo.opacity = Math.max(0, 1 - t * 1.65);

    const hHongo = 1.5 + t * 11.5;
    for (const { m, ang, alt } of lobulosFuego) {
      const rad = 1.4 + t * 4.4;
      m.position.set(Math.cos(ang) * rad, hHongo * 0.88 + alt, Math.sin(ang) * rad * 0.7);
      m.scale.setScalar(0.5 + t * 1.45);
    }

    tallo.scale.set(0.55 + t * 0.65, Math.max(0.1, hHongo / 7.5), 0.55 + t * 0.65);
    tallo.position.y = hHongo * 0.5;

    collar.position.y = hHongo * 0.56;
    collar.scale.setScalar(0.4 + t * 1.35);

    copa.position.y = hHongo + 1.2;
    copa.scale.set(0.45 + t * 1.45, 0.35 + t * 0.9, 0.45 + t * 1.3);

    basePolvo.scale.set(0.4 + t * 1.6, 0.4 + t * 0.8, 0.4 + t * 1.6);
  }

  return { grupo, actualizar };
}
