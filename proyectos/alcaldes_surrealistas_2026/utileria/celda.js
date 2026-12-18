import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras, PALETA } from '@motor/materiales.js';

/**
 * Celda de prisión: barrotes verticales, cama y lavabo. Estilo cel-shaded,
 * sin texturas externas, determinista. Representa la cárcel de Panamá.
 */
export function crearCeldaPanama() {
  const grupo = new THREE.Group();
  grupo.name = 'celda_panama';

  const materialConcreto = crearMaterialToon(0xa8b2c1);
  const materialMetal = crearMaterialToon(0x475569);
  const materialCama = crearMaterialToon(0xdc2626);

  // Piso de concreto
  const piso = new THREE.Mesh(new THREE.BoxGeometry(12, 0.06, 10), materialConcreto);
  piso.position.set(0, 0, 0);
  piso.receiveShadow = true;
  agregarAristasNegras(piso, { colorHex: 0x141414, grosor: 1.1 });
  grupo.add(piso);

  // Muro trasero
  const muroTrasero = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 0.14), materialConcreto);
  muroTrasero.position.set(0, 2.1, -4.93);
  muroTrasero.receiveShadow = true;
  agregarAristasNegras(muroTrasero, { colorHex: 0x141414, grosor: 1.2 });
  grupo.add(muroTrasero);

  // Barrotes verticales al frente (celda)
  const cantidadBarrotes = 9;
  for (let i = 0; i < cantidadBarrotes; i++) {
    const x = -4.4 + i * 1.1;
    const barrete = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 8), materialMetal);
    barrete.position.set(x, 1.8, -1.6);
    barrete.rotation.x = Math.PI / 2;
    barrete.castShadow = true;
    agregarAristasNegras(barrete, { colorHex: 0x141414, grosor: 0.8 });
    grupo.add(barrete);
  }

  // Barra horizontal superior e inferior de barrotes
  const barraSup = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.14, 0.14), materialMetal);
  barraSup.position.set(0, 3.6, -1.6);
  barraSup.castShadow = true;
  agregarAristasNegras(barraSup, { colorHex: 0x141414, grosor: 0.9 });
  grupo.add(barraSup);

  const barraInf = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.14, 0.14), materialMetal);
  barraInf.position.set(0, 0.0, -1.6);
  barraInf.castShadow = true;
  agregarAristasNegras(barraInf, { colorHex: 0x141414, grosor: 0.9 });
  grupo.add(barraInf);

  // Cama (colchón rojo + marco)
  const colchon = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.4), materialCama);
  colchon.position.set(3.4, 0.2, -2.6);
  colchon.castShadow = true;
  colchon.receiveShadow = true;
  agregarAristasNegras(colchon, { colorHex: 0x141414, grosor: 1.0 });
  grupo.add(colchon);

  const marcoCama = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 1.6), materialMetal);
  marcoCama.position.set(3.4, 0.38, -2.6);
  marcoCama.castShadow = true;
  agregarAristasNegras(marcoCama, { colorHex: 0x141414, grosor: 0.9 });
  grupo.add(marcoCama);

  // Almohada
  const almohada = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.7), crearMaterialToon(0xffffff));
  almohada.position.set(3.4, 0.36, -3.15);
  almohada.castShadow = true;
  agregarAristasNegras(almohada, { colorHex: 0x141414, grosor: 0.8 });
  grupo.add(almohada);

  // Lavabo e inodoro (esquemáticos, blancos)
  const inodoro = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.7), crearMaterialToon(0xffffff));
  inodoro.position.set(-3.4, 0.42, -3.2);
  inodoro.castShadow = true;
  inodoro.receiveShadow = true;
  agregarAristasNegras(inodoro, { colorHex: 0x141414, grosor: 0.9 });
  grupo.add(inodoro);

  const lavabo = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.45), crearMaterialToon(0xffffff));
  lavabo.position.set(-3.4, 1.15, -3.2);
  lavabo.castShadow = true;
  agregarAristasNegras(lavabo, { colorHex: 0x141414, grosor: 0.8 });
  grupo.add(lavabo);

  return { grupo };
}
