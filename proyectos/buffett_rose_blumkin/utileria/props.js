// Props reutilizables de `buffett_rose_blumkin` (congelado tras el piloto).
// Cada constructor crea UNA instancia nueva con tinta de aristas; las beats
// registran las permanentes en el gestor de escena y las temporales con
// agregarTemporal (ver §6.7 del PLAN_MAESTRO).
import * as THREE from 'three';
import { agregarTinta } from '@libreria/estudio3d/materiales3d.js';

export const COLOR_ETIQUETA = 0xd2402e;
const TINTA = 0x1a1420;

function materialToon(color) {
  return new THREE.MeshToonMaterial({ color });
}

function contornear(malla) {
  // Esferas con silueta (las aristas dibujan meridianos sobre la superficie).
  if (malla.geometry && malla.geometry.type === 'SphereGeometry') {
    agregarTinta(malla, { color: TINTA, modo: 'silueta', grosor: 1.05, opacidad: 0.9 });
  } else {
    agregarTinta(malla, { color: TINTA, modo: 'aristas', opacidad: 0.85, angulo: 30 });
  }
  malla.castShadow = true;
  malla.receiveShadow = true;
  return malla;
}

export function caja(nombre, ancho, alto, profundidad, color, { posicion = [0, 0, 0], rotacion = [0, 0, 0] } = {}) {
  const malla = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, profundidad), materialToon(color));
  malla.name = nombre;
  malla.position.set(...posicion);
  malla.rotation.set(...rotacion);
  return contornear(malla);
}

export function cilindro(nombre, radio, alto, color, { posicion = [0, 0, 0], rotacion = [0, 0, 0], segmentos = 18 } = {}) {
  const malla = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, alto, segmentos), materialToon(color));
  malla.name = nombre;
  malla.position.set(...posicion);
  malla.rotation.set(...rotacion);
  return contornear(malla);
}

export function esfera(nombre, radio, color, { posicion = [0, 0, 0], escala = [1, 1, 1] } = {}) {
  const malla = new THREE.Mesh(new THREE.SphereGeometry(radio, 20, 16), materialToon(color));
  malla.name = nombre;
  malla.position.set(...posicion);
  malla.scale.set(...escala);
  return contornear(malla);
}

// Rollo de alfombra vertical: cilindro saturado con banda y remate superior.
export function crearRolloAlfombra(color = 0xa63a2e) {
  const grupo = new THREE.Group();
  grupo.name = 'rollo_alfombra';
  grupo.add(cilindro('rollo_cuerpo', 0.17, 1.5, color, { posicion: [0, 0.75, 0] }));
  grupo.add(cilindro('rollo_banda', 0.185, 0.16, 0xf1e9da, { posicion: [0, 1.05, 0] }));
  const remate = cilindro('rollo_remate', 0.12, 0.06, 0x7c2a20, { posicion: [0, 1.53, 0] });
  grupo.add(remate);
  return grupo;
}

// Etiqueta de precio colgante: cartulina blanca con cinta roja.
export function crearEtiquetaPrecio() {
  const grupo = new THREE.Group();
  grupo.name = 'etiqueta_precio';
  grupo.add(caja('etiqueta_cartulina', 0.38, 0.24, 0.02, 0xf7f2e4, { posicion: [0, 0, 0] }));
  grupo.add(caja('etiqueta_cinta', 0.38, 0.07, 0.03, COLOR_ETIQUETA, { posicion: [0, 0.085, 0.005] }));
  return grupo;
}

// Scooter de Rose: plataforma, dos ruedas, columna con manillar y asiento.
// Avanza hacia +Z; Rose se sienta con la pose 'sentarse' en (0, asientoY, asientoZ).
export function crearScooter(color = 0x8c4a3a) {
  const grupo = new THREE.Group();
  grupo.name = 'scooter_rose';
  grupo.add(caja('scooter_plataforma', 0.3, 0.08, 1.05, color, { posicion: [0, 0.28, 0] }));
  for (const z of [0.42, -0.42]) {
    const rueda = cilindro('scooter_rueda', 0.21, 0.09, 0x24202a, { posicion: [0, 0.21, z], rotacion: [0, 0, Math.PI / 2] });
    grupo.add(rueda);
    grupo.add(cilindro('scooter_bloque', 0.09, 0.11, 0xe8dcc0, { posicion: [0, 0.21, z], rotacion: [0, 0, Math.PI / 2] }));
  }
  grupo.add(cilindro('scooter_columna', 0.035, 0.85, 0xb9b2a4, { posicion: [0, 0.68, 0.46], rotacion: [0.28, 0, 0] }));
  grupo.add(cilindro('scooter_manillar', 0.03, 0.52, 0x33291f, { posicion: [0, 1.04, 0.57], rotacion: [0, 0, Math.PI / 2] }));
  grupo.add(caja('scooter_escudo', 0.34, 0.5, 0.07, color, { posicion: [0, 0.52, 0.44], rotacion: [0.28, 0, 0] }));
  grupo.add(caja('scooter_asiento', 0.36, 0.1, 0.44, 0x4a3826, { posicion: [0, 0.62, -0.26] }));
  grupo.add(caja('scooter_baul', 0.4, 0.3, 0.34, color, { posicion: [0, 0.62, -0.62] }));
  return { grupo, asientoY: 0.67, asientoZ: -0.26 };
}

// Mazo de juez: mango de madera y cabeza oscura.
export function crearMazo() {
  const grupo = new THREE.Group();
  grupo.name = 'mazo_juez';
  grupo.add(cilindro('mazo_mango', 0.035, 0.44, 0x8a6844, { posicion: [0, 0.22, 0] }));
  grupo.add(cilindro('mazo_cabeza', 0.075, 0.24, 0x4a3826, { posicion: [0, 0.48, 0], rotacion: [0, 0, Math.PI / 2] }));
  return grupo;
}

// Cheque en blanco: cartulina extendida sobre el mostrador.
export function crearCheque() {
  const grupo = new THREE.Group();
  grupo.name = 'cheque';
  grupo.add(caja('cheque_papel', 0.52, 0.02, 0.28, 0xf7f2e4));
  grupo.add(caja('cheque_firma', 0.3, 0.025, 0.05, 0x8a93a6, { posicion: [0.02, 0.005, 0.05] }));
  return grupo;
}

// Cartel rojo de la tienda de Rose: su material guarda el estado encendido.
export function crearCartelRojo(ancho = 2.3, alto = 0.55) {
  const material = new THREE.MeshToonMaterial({ color: COLOR_ETIQUETA, emissive: COLOR_ETIQUETA, emissiveIntensity: 0.15 });
  const cartel = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 0.08), material);
  cartel.name = 'cartel_rojo';
  cartel.userData.material = material;
  agregarTinta(cartel, { color: TINTA, modo: 'aristas', opacidad: 0.9, angulo: 30 });
  cartel.castShadow = true;
  cartel.receiveShadow = true;
  return cartel;
}

// Oso grizzly caricaturesco con guantes rojos (gag del beat 22).
export function crearOsoGrizzly() {
  const grupo = new THREE.Group();
  grupo.name = 'oso_grizzly';
  const pelaje = 0x7a5a3c;
  const oscuro = 0x5d4430;
  grupo.add(esfera('oso_cuerpo', 0.55, pelaje, { posicion: [0, 0.95, 0], escala: [1, 1.15, 0.82] }));
  grupo.add(esfera('oso_cabeza', 0.38, pelaje, { posicion: [0, 1.88, 0] }));
  grupo.add(esfera('oso_oreja_izq', 0.13, oscuro, { posicion: [-0.26, 2.18, 0] }));
  grupo.add(esfera('oso_oreja_der', 0.13, oscuro, { posicion: [0.26, 2.18, 0] }));
  grupo.add(caja('oso_hocico', 0.34, 0.22, 0.18, 0xc9a87c, { posicion: [0, 1.8, 0.34] }));
  grupo.add(esfera('oso_nariz', 0.07, 0x241a12, { posicion: [0, 1.86, 0.45] }));
  for (const lado of [-1, 1]) {
    grupo.add(cilindro('oso_pierna', 0.14, 0.55, oscuro, { posicion: [lado * 0.26, 0.28, 0] }));
    grupo.add(cilindro('oso_brazo', 0.11, 0.62, pelaje, { posicion: [lado * 0.62, 1.15, 0.08], rotacion: [0.5, 0, lado * 0.5] }));
    grupo.add(esfera('oso_guante', 0.17, COLOR_ETIQUETA, { posicion: [lado * 0.78, 0.92, 0.32] }));
  }
  return grupo;
}
