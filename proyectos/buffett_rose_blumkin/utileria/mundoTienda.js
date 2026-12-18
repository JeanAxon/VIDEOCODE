// Escenario C · La tienda grande (beats 6–10, 16, 17, 20): pasillos con
// estantes de rollos de alfombra —lo único muy saturado del cuadro—,
// etiquetas de precio y el scooter aparcado a un lado. La estructura no se
// mueve entre beats; solo cambian cámara, personajes y rollos en uso.
import * as THREE from 'three';
import { caja, crearRolloAlfombra, crearEtiquetaPrecio, crearScooter } from './props.js';

const COLORES_ROLLO = [0xa63a2e, 0x2e6f7a, 0x2e6b4a, 0xb3541e, 0x7a3b5e, 0xc46a1b];

function estanteria(nombre, x, z, rotY, conRuedas) {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  grupo.position.set(x, 0, z);
  grupo.rotation.y = rotY;
  grupo.add(caja(`${nombre}_respaldo`, 3.4, 3.0, 0.35, 0x8a6a4a, { posicion: [0, 1.5, -0.3] }));
  let c = 0;
  for (const y of [0.55, 1.5, 2.45]) {
    grupo.add(caja(`${nombre}_bandeja`, 3.4, 0.1, 0.85, 0x74492c, { posicion: [0, y, 0.1] }));
    for (let i = 0; i < 3; i++) {
      if (!conRuedas || (i + Math.round(y * 10)) % 2 === 0) {
        const rollo = crearRolloAlfombra(COLORES_ROLLO[c % COLORES_ROLLO.length]);
        c += 1;
        rollo.scale.setScalar(0.95);
        rollo.position.set(-1.15 + i * 1.15, y + 0.05, 0.12);
        grupo.add(rollo);
      }
      const etiqueta = crearEtiquetaPrecio();
      etiqueta.scale.setScalar(0.75);
      etiqueta.position.set(-1.15 + i * 1.15, y + 0.42, 0.62);
      grupo.add(etiqueta);
    }
  }
  return grupo;
}

export function crearMundoTienda() {
  const grupo = new THREE.Group();
  grupo.name = 'mundo_tienda_c';

  grupo.add(caja('tienda_piso', 18, 0.18, 13, 0xc9b18c, { posicion: [0, -0.09, 0.8] }));
  grupo.add(caja('tienda_pared_fondo', 18, 4.6, 0.4, 0xdcc7a8, { posicion: [0, 2.3, -3.6] }));

  // Tres estanterías al fondo y una lateral: pasillos siempre en su sitio.
  grupo.add(estanteria('tienda_estante_izq', -4.4, -2.6, 0, true));
  grupo.add(estanteria('tienda_estante_centro', 0, -2.75, 0, true));
  grupo.add(estanteria('tienda_estante_der', 4.4, -2.6, 0, true));
  grupo.add(estanteria('tienda_estante_lateral', -5.6, 0.6, Math.PI / 2.6, false));

  // Rollos sueltos apoyados en el suelo junto a los estantes.
  for (let i = 0; i < 3; i++) {
    const rollo = crearRolloAlfombra(COLORES_ROLLO[i + 2]);
    rollo.position.set(-2.4 + i * 2.3, 0, -1.35);
    grupo.add(rollo);
  }

  // Scooter aparcado (permanente del escenario; el de Rose en movimiento lo
  // crea cada beat desde props.js para no duplicar la misma instancia).
  const scooter = crearScooter(0x8c4a3a);
  scooter.grupo.position.set(4.9, 0, 1.4);
  scooter.grupo.rotation.y = -0.7;
  grupo.add(scooter.grupo);

  return { grupo, scooterApartado: scooter };
}
