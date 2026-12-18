// Escenario A · El camino (beat 3): plano pintado muy simple con nieve,
// tren, barco y cartel de bandera de EE. UU. sin marcas. Siluetas sobre el
// fondo: el viaje se cuenta con el desplazamiento de Rose, no con detalle.
import { caja, cilindro } from './props.js';
import * as THREE from 'three';

export function crearMundoCamino() {
  const grupo = new THREE.Group();
  grupo.name = 'mundo_camino_a';

  grupo.add(caja('camino_suelo', 22, 0.18, 15, 0xe9e4d8, { posicion: [0, -0.09, 0.8] }));
  grupo.add(caja('camino_ruta', 13, 0.06, 1.1, 0xb09a72, { posicion: [-0.5, 0.03, -0.6], rotacion: [0, 0.35, 0] }));

  // Tren al fondo izquierdo: caldera, cabina, chimenea y ruedas.
  const tren = new THREE.Group();
  tren.name = 'camino_tren';
  tren.position.set(-4.6, 0, -2.6);
  tren.add(caja('tren_caldera', 2.6, 0.85, 0.85, 0x4a4550, { posicion: [0, 0.85, 0] }));
  tren.add(caja('tren_cabina', 1.0, 1.25, 0.9, 0x6b4a2f, { posicion: [-1.45, 1.05, 0] }));
  tren.add(cilindro('tren_chimenea', 0.16, 0.7, 0x33291f, { posicion: [1.05, 1.5, 0] }));
  for (const x of [-1.5, -0.2, 1.1]) {
    tren.add(cilindro('tren_rueda', 0.3, 0.12, 0x24202a, { posicion: [x, 0.3, 0.48], rotacion: [Math.PI / 2, 0, 0] }));
  }
  grupo.add(tren);

  // Barco a la derecha: casco, mástil y vela.
  const barco = new THREE.Group();
  barco.name = 'camino_barco';
  barco.position.set(4.4, 0, -2.2);
  barco.add(caja('barco_casco', 2.6, 0.7, 0.9, 0x7a4a34, { posicion: [0, 0.5, 0] }));
  barco.add(cilindro('barco_mastil', 0.05, 2.4, 0x6b4a2f, { posicion: [0, 1.9, 0] }));
  barco.add(caja('barco_vela', 0.06, 1.5, 1.0, 0xf1e9da, { posicion: [0.35, 1.8, 0], rotacion: [0, 0, 0.12] }));
  grupo.add(barco);

  // Cartel de bandera (sin logotipo): poste y panel con franjas.
  const cartel = new THREE.Group();
  cartel.name = 'camino_cartel';
  cartel.position.set(0.6, 0, -3.2);
  cartel.add(cilindro('cartel_poste', 0.06, 3.0, 0x6b4a2f, { posicion: [0, 1.5, 0] }));
  cartel.add(caja('cartel_panel', 1.7, 0.95, 0.05, 0xf7f2e4, { posicion: [0.95, 2.45, 0] }));
  for (let i = 0; i < 3; i++) {
    cartel.add(caja('cartel_franja', 1.7, 0.13, 0.06, 0xa63a2e, { posicion: [0.95, 2.78 - i * 0.32, 0.005] }));
  }
  cartel.add(caja('cartel_canton', 0.55, 0.4, 0.065, 0x2e4a7a, { posicion: [0.38, 2.68, 0.008] }));
  grupo.add(cartel);

  return { grupo };
}
