// uteroEmbrion3d.js — Corte médico 3D de útero materno, placenta vascular con vellosidades,
// cordón umbilical trenzado helicoidal, feto anatómico esculpido (perfil facial, brazos/manos, piernas/pies,
// cerebro y corazón visibles) y enjambre denso de 36 micro-células doradas cruzando la placenta
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

export function crearUteroEmbrion() {
  const grupo = new THREE.Group();
  grupo.name = 'utero_embrion';

  // Pared uterina externa + saco amniótico interior translúcido
  const matParedExt = new THREE.MeshPhongMaterial({
    color: 0x6b0f2a,
    emissive: 0x3b0618,
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const saco = new THREE.Mesh(new THREE.SphereGeometry(1.22, 32, 26), matParedExt);
  saco.scale.set(1.0, 1.12, 0.86);
  grupo.add(saco);

  const aroSaco = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.032, 12, 46),
    new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.55 })
  );
  aroSaco.scale.set(1.0, 1.12, 1.0);
  grupo.add(aroSaco);

  // Placenta vascularizada en pared izquierda con cotiledones y vellosidades
  const matPlacenta = materialToonOrganico(0xb91c4a, { emisivo: 0x700c28, intensidadEmisiva: 0.48 });
  const placenta = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 20), matPlacenta);
  placenta.position.set(-0.74, 0.56, 0.0);
  placenta.scale.set(0.40, 1.16, 0.94);
  placenta.rotation.z = -0.52;
  grupo.add(placenta);

  // Cotiledones/ramas vasculares sobre la cara fetal de la placenta
  const matVasoPlac = materialToonOrganico(0xff4d6d, { emisivo: 0x9b122c, intensidadEmisiva: 0.5 });
  for (let i = 0; i < 6; i++) {
    const ang = -0.7 + i * 0.28;
    const rama = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.42, 0.04),
      new THREE.Vector3(-0.68 + Math.cos(ang) * 0.14, 0.56 + Math.sin(ang) * 0.34, 0.12),
    ]);
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(rama, 10, 0.018, 6, false), matVasoPlac));
  }

  // Cordón umbilical trenzado (2 arterias + 1 vena enrolladas en hélice orgánica)
  const curvaCordon = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.42, 0.04),
    new THREE.Vector3(-0.28, 0.22, 0.18),
    new THREE.Vector3(-0.14, -0.06, 0.18),
    new THREE.Vector3(0.06, -0.18, 0.10),
  ]);
  const gelatina = new THREE.Mesh(
    new THREE.TubeGeometry(curvaCordon, 28, 0.056, 12, false),
    new THREE.MeshPhongMaterial({ color: 0xfda4af, transparent: true, opacity: 0.48, depthWrite: false })
  );
  grupo.add(gelatina);

  // Dos vasos helicoidales dentro del cordón
  const ptsH1 = [];
  const ptsH2 = [];
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    const p = curvaCordon.getPointAt(u);
    const ang = u * Math.PI * 10;
    ptsH1.push(new THREE.Vector3(p.x + Math.cos(ang) * 0.025, p.y + Math.sin(ang) * 0.025, p.z + 0.015));
    ptsH2.push(new THREE.Vector3(p.x - Math.cos(ang) * 0.025, p.y - Math.sin(ang) * 0.025, p.z - 0.015));
  }
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsH1), 28, 0.015, 6, false), matVasoPlac));
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsH2), 28, 0.014, 6, false), materialToonOrganico(COLORES_3D.cian, { emisivo: COLORES_3D.cian, intensidadEmisiva: 0.45 })));

  // --- Feto anatómico 3D esculpido (piel rosada-cálida translúcida con perfil facial, brazos, manos, piernas y pies) ---
  const feto = new THREE.Group();
  const matPiel = new THREE.MeshPhongMaterial({
    color: 0xfbcfe8,
    emissive: 0x9d4edd,
    emissiveIntensity: 0.20,
    shininess: 85,
    transparent: true,
    opacity: 0.84,
  });

  // Cabeza fetal con cráneo proporcional + perfil facial (frente, nariz, mentón, oreja)
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.27, 26, 22), matPiel);
  cabeza.position.set(0.24, 0.27, 0.0);
  cabeza.scale.set(0.95, 1.06, 0.90);
  feto.add(cabeza);

  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), matPiel);
  nariz.position.set(-0.02, 0.24, 0.02);
  nariz.scale.set(1.2, 0.8, 0.8);
  feto.add(nariz);

  const menton = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), matPiel);
  menton.position.set(0.04, 0.13, 0.02);
  feto.add(menton);

  const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), matPiel);
  oreja.position.set(0.25, 0.21, 0.22);
  oreja.scale.set(0.75, 1.15, 0.45);
  feto.add(oreja);

  // Pequeño cerebro y corazón luminosos dentro del feto
  const cerebroFetal = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 16, 14),
    new THREE.MeshBasicMaterial({ color: COLORES_3D.cian, transparent: true, opacity: 0.48 })
  );
  cerebroFetal.position.set(0.25, 0.32, 0.0);
  feto.add(cerebroFetal);

  const corazonFetal = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 14, 12),
    new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado })
  );
  corazonFetal.position.set(0.22, -0.08, 0.08);
  feto.add(corazonFetal);

  // Cuello + torso/espalda fetal curvada en posición fetal natural
  const curvaTronco = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 0.08, 0.0),
    new THREE.Vector3(0.36, -0.10, -0.02),
    new THREE.Vector3(0.34, -0.34, -0.02),
    new THREE.Vector3(0.18, -0.49, 0.0),
  ]);
  feto.add(new THREE.Mesh(new THREE.TubeGeometry(curvaTronco, 22, 0.165, 16, false), matPiel));

  // Brazo doblado con antebrazo y mano pequeña cerca del mentón
  const curvaBrazo = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.26, 0.02, 0.13),
    new THREE.Vector3(0.16, -0.14, 0.18),
    new THREE.Vector3(0.02, -0.02, 0.16),
  ]);
  feto.add(new THREE.Mesh(new THREE.TubeGeometry(curvaBrazo, 16, 0.048, 12, false), matPiel));
  const mano = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), matPiel);
  mano.position.set(0.0, 0.02, 0.15);
  feto.add(mano);

  // Pierna doblada (muslo + rodilla + pantorrilla + pie)
  const curvaPierna = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, -0.46, 0.11),
    new THREE.Vector3(-0.04, -0.32, 0.17),
    new THREE.Vector3(-0.08, -0.52, 0.14),
    new THREE.Vector3(0.04, -0.60, 0.12),
  ]);
  feto.add(new THREE.Mesh(new THREE.TubeGeometry(curvaPierna, 18, 0.058, 12, false), matPiel));
  const pie = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), matPiel);
  pie.position.set(0.06, -0.61, 0.12);
  pie.scale.set(1.4, 0.72, 0.85);
  feto.add(pie);

  grupo.add(feto);

  // Enjambre denso de 36 micro-células doradas pequeñas cruzando desde la placenta por el cordón hacia el feto
  const geoMicro = new THREE.SphereGeometry(0.024, 10, 8);
  const matDor = new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado });
  const microCelulas = [];
  for (let i = 0; i < 36; i++) {
    const m = new THREE.Mesh(geoMicro, matDor);
    grupo.add(m);
    microCelulas.push({
      m,
      offset: i / 36,
      ox: (((i * 7) % 5) - 2) * 0.024,
      oy: (((i * 11) % 5) - 2) * 0.024,
      fase: i * 0.85,
    });
  }

  etiquetar(grupo, { nombre: 'utero_embrion', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    actualizar(t, estado = {}) {
      const { velocidadFlujo = 0.34 } = estado;
      feto.position.y = Math.sin(t * 1.6) * 0.045;
      feto.rotation.z = Math.sin(t * 1.0) * 0.045;
      corazonFetal.scale.setScalar(0.9 + Math.abs(Math.sin(t * 5.6)) * 0.35);

      for (let i = 0; i < microCelulas.length; i++) {
        const c = microCelulas[i];
        const u = (c.offset + t * velocidadFlujo) % 1;
        const pt = curvaCordon.getPointAt(u);
        c.m.position.set(
          pt.x + c.ox + Math.sin(t * 4 + c.fase) * 0.015,
          pt.y + c.oy + Math.cos(t * 3.5 + c.fase) * 0.015,
          pt.z + 0.04
        );
        c.m.scale.setScalar(0.75 + 0.45 * Math.sin(u * Math.PI));
      }
    },
  };
}
