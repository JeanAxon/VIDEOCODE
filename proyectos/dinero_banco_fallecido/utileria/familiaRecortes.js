// Siluetas de familia en papel recortado, sin rostro (v2.1, naranja familia).
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';

function crearSilueta(escala = 1) {
  const grupo = new THREE.Group();
  const color = 0xff9f1c;
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * escala, 0.5 * escala, 6, 12), crearMaterialToon(color));
  cuerpo.position.y = 0.62 * escala;
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 26 });
  grupo.add(cuerpo);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.2 * escala, 16, 12), crearMaterialToon(color));
  cabeza.position.y = 1.14 * escala;
  cabeza.castShadow = true;
  agregarAristasNegras(cabeza, { anguloUmbral: 26 });
  grupo.add(cabeza);
  return grupo;
}

export function crearFamiliaRecortes({ cantidad = 3, escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'familia_recortes';
  const figuras = [];
  for (let i = 0; i < cantidad; i++) {
    const f = crearSilueta(escala);
    const x = (i - (cantidad - 1) / 2) * 0.95 * escala;
    f.position.set(x, 0, 0);
    grupo.add(f);
    figuras.push(f);
  }
  return { grupo, figuras };
}
