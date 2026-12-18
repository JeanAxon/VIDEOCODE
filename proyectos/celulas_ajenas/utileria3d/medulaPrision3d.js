// medulaPrision3d.js — Barrotes de prisión 3D + corte transversal de hueso fémur con médula ósea roja
// liberando células madre hematopoyéticas doradas (para el caso forense de Alaska en beat_20)
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

export function crearMedulaPrision() {
  const grupo = new THREE.Group();
  grupo.name = 'medula_prision';

  // --- 1) Barrotes de prisión 3D (se muestran al principio de beat_20 y se abren al pasar a la médula) ---
  const prision = new THREE.Group();
  const matAcero = materialToonOrganico(0x64748b, { emisivo: 0x1e293b, intensidadEmisiva: 0.35 });
  for (let i = -3; i <= 3; i++) {
    const barrote = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.6, 12), matAcero);
    barrote.position.set(i * 0.42, 0, 1.15);
    prision.add(barrote);
  }
  const travesanoSup = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.14), matAcero);
  travesanoSup.position.set(0, 1.35, 1.15);
  const travesanoInf = travesanoSup.clone();
  travesanoInf.position.y = -1.35;
  prision.add(travesanoSup, travesanoInf);
  grupo.add(prision);

  // --- 2) Corte transversal de hueso fémur con médula ósea esponjosa liberando células madre doradas ---
  const hueso = new THREE.Group();
  const matHuesoExt = materialToonOrganico(0xf1f5f9, { emisivo: 0x94a3b8, intensidadEmisiva: 0.22 });
  const matMedula = materialToonOrganico(0xb91c1c, { emisivo: 0x7f1d1d, intensidadEmisiva: 0.55 });
  const matEsponja = materialToonOrganico(0xfca5a5, { emisivo: 0x991b1b, intensidadEmisiva: 0.35 });

  // Cuerpo externo del hueso (semicilindro abierto al frente para ver la médula)
  const corteza = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.42, 2.35, 24, 1, false, Math.PI * 0.35, Math.PI * 1.3),
    matHuesoExt
  );
  hueso.add(corteza);

  // Epífisis superior e inferior (extremos redondeados del fémur)
  const epiSupL = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 16), matHuesoExt);
  epiSupL.position.set(-0.24, 1.18, -0.05);
  const epiSupR = epiSupL.clone();
  epiSupR.position.x = 0.24;
  const epiInfL = epiSupL.clone();
  epiInfL.position.set(-0.22, -1.18, -0.05);
  const epiInfR = epiSupL.clone();
  epiInfR.position.set(0.22, -1.18, -0.05);
  hueso.add(epiSupL, epiSupR, epiInfL, epiInfR);

  // Núcleo central de médula ósea roja
  const medula = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 2.18, 20), matMedula);
  medula.position.z = 0.04;
  hueso.add(medula);

  // Trabéculas esponjosas visibles
  for (let i = 0; i < 8; i++) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.018, 8, 18), matEsponja);
    aro.position.set(0, -0.85 + i * 0.24, 0.04);
    aro.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.2 : -0.2);
    hueso.add(aro);
  }

  // 14 células madre doradas (ADN del donante) brotando desde la médula hacia la sangre
  const geoCel = new THREE.SphereGeometry(0.072, 12, 10);
  const matDor = materialToonOrganico(COLORES_3D.dorado, { emisivo: COLORES_3D.dorado, intensidadEmisiva: 0.85 });
  const celulas = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(geoCel, matDor);
    hueso.add(m);
    celulas.push({
      m,
      offset: i / 14,
      yBase: -0.8 + (i % 7) * 0.26,
      dirX: (i % 2 === 0 ? 1 : -1) * (0.65 + (i % 3) * 0.25),
      fase: i * 0.9,
    });
  }

  grupo.add(hueso);
  etiquetar(grupo, { nombre: 'medula_prision', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    prision,
    hueso,
    actualizar(t, estado = {}) {
      // faseMedula: 0 = barrotes cerrados en primer plano; 1 = barrotes se abren y entra el fémur con médula
      const faseMedula = Math.max(0, Math.min(1, estado.faseMedula ?? 0));

      prision.position.y = faseMedula * 4.2;
      prision.visible = faseMedula < 0.96;

      hueso.visible = faseMedula > 0.08;
      const escH = 0.4 + faseMedula * 0.6;
      hueso.scale.setScalar(escH);
      hueso.rotation.y = Math.sin(t * 1.1) * 0.22;

      for (let i = 0; i < celulas.length; i++) {
        const c = celulas[i];
        const u = (c.offset + t * 0.45) % 1;
        c.m.position.set(c.dirX * u * 1.25, c.yBase + Math.sin(t * 3 + c.fase) * 0.08, 0.25 + u * 0.55);
        c.m.scale.setScalar(0.5 + Math.sin(u * Math.PI) * 0.75);
      }
    },
  };
}
