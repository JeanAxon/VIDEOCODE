// Escenario E · El ring (beat 22): mini ring de lucha en la calle para el
// gag de los osos grizzly. Plataforma de madera, cuatro postes y cuerdas a
// dos alturas; el oso y los combatientes los registra el beat.
import * as THREE from 'three';
import { caja, cilindro } from './props.js';

export function crearMundoRing() {
  const grupo = new THREE.Group();
  grupo.name = 'mundo_ring_e';

  grupo.add(caja('ring_suelo', 16, 0.18, 12, 0xb98a68, { posicion: [0, -0.09, 0.6] }));
  grupo.add(caja('ring_plataforma', 4.6, 0.55, 4.6, 0x8a6a4a, { posicion: [0, 0.28, 0] }));
  grupo.add(caja('ring_lona', 4.3, 0.06, 4.3, 0xe3d5b8, { posicion: [0, 0.58, 0] }));

  const esquinas = [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]];
  for (const [x, z] of esquinas) {
    grupo.add(cilindro('ring_poste', 0.07, 2.1, 0x6e3a2a, { posicion: [x, 1.55, z] }));
  }
  // Cuerdas en dos alturas por cada lado del cuadrado.
  for (const y of [1.55, 2.15]) {
    for (const z of [-2.2, 2.2]) {
      grupo.add(cilindro('ring_cuerda', 0.03, 4.4, 0xa63a2e, { posicion: [0, y, z], rotacion: [0, 0, Math.PI / 2] }));
    }
    for (const x of [-2.2, 2.2]) {
      grupo.add(cilindro('ring_cuerda', 0.03, 4.4, 0xa63a2e, { posicion: [x, y, 0], rotacion: [Math.PI / 2, 0, 0] }));
    }
  }

  return { grupo };
}
