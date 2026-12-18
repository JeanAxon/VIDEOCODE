// lupaAdn3d.js — Lupa científica 3D con lente cristalino y símbolo/hélice de ADN girando en su interior
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

export function crearLupaAdn() {
  const grupo = new THREE.Group();
  grupo.name = 'lupa_adn';

  const matAro = materialToonOrganico(0xe2e8f0, { emisivo: 0x38bdf8, intensidadEmisiva: 0.35 });
  const matMango = materialToonOrganico(0x1e293b, { emisivo: 0x0f172a, intensidadEmisiva: 0.2 });
  const matCristal = new THREE.MeshPhongMaterial({
    color: 0x0b1730,
    emissive: COLORES_3D.cian,
    emissiveIntensity: 0.22,
    shininess: 140,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Aro metálico exterior (radio 0.56 u)
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 16, 40), matAro);
  grupo.add(aro);

  // Aro interior dorado brillante
  const aroInt = new THREE.Mesh(
    new THREE.TorusGeometry(0.50, 0.018, 10, 36),
    new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado })
  );
  grupo.add(aroInt);

  // Lente cristalino
  const lente = new THREE.Mesh(new THREE.CircleGeometry(0.51, 32), matCristal);
  grupo.add(lente);

  // Mango ergonómico en diagonal inferior derecha
  const mango = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.68, 10, 14), matMango);
  mango.position.set(0.66, -0.66, 0);
  mango.rotation.z = Math.PI / 4;
  grupo.add(mango);

  const cuelloMango = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.14, 14), matAro);
  cuelloMango.position.set(0.42, -0.42, 0);
  cuelloMango.rotation.z = Math.PI / 4;
  grupo.add(cuelloMango);

  // Mini doble hélice de ADN girando dentro del lente
  const miniAdn = new THREE.Group();
  const matDor = materialToonOrganico(COLORES_3D.dorado, { emisivo: COLORES_3D.dorado, intensidadEmisiva: 0.85 });
  const matCian = materialToonOrganico(COLORES_3D.cian, { emisivo: COLORES_3D.cian, intensidadEmisiva: 0.75 });
  const matBarra = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const geoEsf = new THREE.SphereGeometry(0.044, 12, 10);

  const pasos = 10;
  for (let i = 0; i < pasos; i++) {
    const u = i / (pasos - 1);
    const y = (u - 0.5) * 0.72;
    const ang = u * Math.PI * 2.4;
    const rad = 0.17;

    const e1 = new THREE.Mesh(geoEsf, matDor);
    e1.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    miniAdn.add(e1);

    const e2 = new THREE.Mesh(geoEsf, matCian);
    e2.position.set(Math.cos(ang + Math.PI) * rad, y, Math.sin(ang + Math.PI) * rad);
    miniAdn.add(e2);

    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, rad * 2, 8), matBarra);
    barra.position.set(0, y, 0);
    barra.rotation.z = Math.PI / 2;
    barra.rotation.y = -ang;
    miniAdn.add(barra);
  }
  miniAdn.rotation.z = 0.22;
  miniAdn.position.z = 0.06;
  grupo.add(miniAdn);

  etiquetar(grupo, { nombre: 'lupa_adn', prioridad: 'alta', objeto: 'lupa_adn' });

  return {
    grupo,
    miniAdn,
    actualizar(t, estado = {}) {
      const { velocidadAdn = 2.6, pulso = 1 } = estado;
      miniAdn.rotation.y = t * velocidadAdn;
      aroInt.scale.setScalar(1 + Math.sin(t * 5.0) * 0.03 * pulso);
    },
  };
}
