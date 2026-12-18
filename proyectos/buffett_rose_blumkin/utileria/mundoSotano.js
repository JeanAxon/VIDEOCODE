// Escenario B · El sótano (beats 4, 5 parte, 6 inicio): escalera desde la
// tienda del esposo, bombilla colgante, estantes con rollos y mostrador de
// madera con cartel hecho a mano. Luz cálida de bombilla (la pone la
// atmósfera del beat).
import * as THREE from 'three';
import { caja, cilindro, crearRolloAlfombra, crearEtiquetaPrecio } from './props.js';

export function crearMundoSotano() {
  const grupo = new THREE.Group();
  grupo.name = 'mundo_sotano_b';

  grupo.add(caja('sotano_piso', 14, 0.18, 10, 0x8a6a4a, { posicion: [0, -0.09, 0.5] }));
  grupo.add(caja('sotano_pared', 14, 4.2, 0.4, 0xcbb693, { posicion: [0, 2.1, -3] }));

  // Escalera de la izquierda que sube hacia la planta del esposo.
  for (let i = 0; i < 6; i++) {
    grupo.add(caja('sotano_escalon', 1.5, 0.22, 0.55, 0x9a7a56, {
      posicion: [-4.6 + i * 0.42, 0.3 + i * 0.42, -1.2 - i * 0.32],
    }));
  }

  // Bombilla colgante central (emissiva cálida).
  grupo.add(cilindro('sotano_cuerda', 0.025, 1.1, 0x33291f, { posicion: [0.4, 3.6, -0.6] }));
  const bombilla = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
  );
  bombilla.name = 'sotano_bombilla';
  bombilla.position.set(0.4, 2.95, -0.6);
  grupo.add(bombilla);

  // Estantes con rollos de alfombra al fondo.
  const coloresRollo = [0xa63a2e, 0x2e6f7a, 0x2e6b4a, 0xb3541e];
  for (const y of [1.15, 2.05]) {
    grupo.add(caja('sotano_estante', 4.6, 0.12, 0.7, 0x6b4a2f, { posicion: [2.6, y, -2.55] }));
    for (let i = 0; i < 4; i++) {
      const rollo = crearRolloAlfombra(coloresRollo[i]);
      rollo.scale.setScalar(0.62);
      rollo.position.set(1.1 + i * 1.05, y + 0.06, -2.55);
      grupo.add(rollo);
    }
  }

  // Mostrador de madera con cartel hecho a mano y etiquetas de precio.
  grupo.add(caja('sotano_mostrador', 3.2, 1.0, 0.9, 0x7a5636, { posicion: [0.6, 0.5, 0.4] }));
  grupo.add(caja('sotano_mostrador_tapa', 3.4, 0.1, 1.05, 0x9a7a56, { posicion: [0.6, 1.05, 0.4] }));
  grupo.add(caja('sotano_cartel', 1.15, 0.7, 0.05, 0xf1e9da, { posicion: [0.2, 2.55, -2.78] }));
  for (const x of [-0.5, 1.1, 2.0]) {
    const etiqueta = crearEtiquetaPrecio();
    etiqueta.scale.setScalar(0.8);
    etiqueta.position.set(x, 1.35, 0.9);
    grupo.add(etiqueta);
  }

  return { grupo };
}
