// heliceAdn3d.js — Doble hélice 3D bicolor (cian y dorado) con separación longitudinal paramétrica
// Especificación Director 3: altura 2.8 u, radio 0.48 u, separacionHebras 0 -> 0.45 u
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

export function crearHeliceAdn() {
  const grupo = new THREE.Group();
  grupo.name = 'helice_adn';

  const hebraCian = new THREE.Group();
  const hebraDorada = new THREE.Group();
  const peldanos = new THREE.Group();
  grupo.add(hebraCian, hebraDorada, peldanos);

  const matCian = materialToonOrganico(COLORES_3D.cian, { emisivo: COLORES_3D.cian, intensidadEmisiva: 0.55 });
  const matDorado = materialToonOrganico(COLORES_3D.dorado, { emisivo: COLORES_3D.dorado, intensidadEmisiva: 0.65 });
  const matPeldano = materialToonOrganico(0xe2e8f0, { emisivo: 0x94a3b8, intensidadEmisiva: 0.25 });

  const pasos = 20;
  const altura = 2.8;
  const radio = 0.48;
  const geoNodo = new THREE.SphereGeometry(0.082, 14, 12);

  const barras = [];
  for (let i = 0; i < pasos; i++) {
    const u = i / (pasos - 1);
    const y = (u - 0.5) * altura;
    const ang = u * Math.PI * 3.2;

    const x1 = Math.cos(ang) * radio;
    const z1 = Math.sin(ang) * radio;
    const x2 = Math.cos(ang + Math.PI) * radio;
    const z2 = Math.sin(ang + Math.PI) * radio;

    const n1 = new THREE.Mesh(geoNodo, matCian);
    n1.position.set(x1, y, z1);
    hebraCian.add(n1);

    const n2 = new THREE.Mesh(geoNodo, matDorado);
    n2.position.set(x2, y, z2);
    hebraDorada.add(n2);

    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, radio * 2, 10), matPeldano);
    barra.position.set(0, y, 0);
    barra.rotation.z = Math.PI / 2;
    barra.rotation.y = -ang;
    peldanos.add(barra);
    barras.push(barra);
  }

  etiquetar(grupo, { nombre: 'helice_adn', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    actualizar(t, estado = {}) {
      const {
        separacionHebras = 0, // 0 = hélice unida, 0.45 = hebras separadas (paciente vs donante)
        velocidadRot = 0.9,
        vibracion = 0,
      } = estado;

      grupo.rotation.y = t * velocidadRot;
      grupo.position.x = Math.sin(t * 28) * 0.05 * vibracion;

      hebraCian.position.x = -separacionHebras;
      hebraDorada.position.x = separacionHebras;

      const factorPeldano = Math.max(0.05, 1 - separacionHebras * 2.1);
      for (let i = 0; i < barras.length; i++) {
        barras[i].scale.y = factorPeldano;
        barras[i].visible = separacionHebras < 0.38;
      }
    },
  };
}
