// Reparto único de `buffett_rose_blumkin` (congelado tras el piloto, §6.3):
// Rose, Warren y compañía nacen SIEMPRE de aquí, con las mismas proporciones
// y colores en todos los beats. Rose: moño blanco, vestido sobrio oscuro y
// bolso. Warren: traje gris y gafas. Familia: siluetas idénticas, solo cambia
// el color de la corbata. Todos son ilustraciones originales, sin parecido
// fotográfico con personas reales.
import * as THREE from 'three';
import { crearPersonajeCartoon3D } from '@libreria/personaje_cartoon_3d.js';
import { caja, esfera, crearMazo } from './props.js';

const PIELES = { clara: 0xf0c8a0, media: 0xe8b98d };

function corbata(personaje, altura, color) {
  const h = altura * 0.29; // misma proporción de cabeza que personaje_cartoon_3d
  const malla = caja('corbata', 0.09, 0.3, 0.03, color, {
    posicion: [0, altura * 0.52, h * 0.56],
    rotacion: [-0.06, 0, 0],
  });
  personaje.grupo.add(malla);
  return malla;
}

export function crearRose() {
  const altura = 1.5;
  const rose = crearPersonajeCartoon3D({
    nombre: 'rose', semilla: 11, altura, colorPiel: PIELES.clara, colorRopa: 0x3a3340,
  });
  const h = altura * 0.29; // misma proporción de cabeza que personaje_cartoon_3d
  // Pelo recogido: casquete blanco grisáceo alto y atrás (no tapa las cejas).
  const pelo = esfera('rose_pelo', h * 0.54, 0xe8e2d4, { posicion: [0, h * 0.3, -h * 0.22], escala: [1, 0.55, 1] });
  rose.cabeza.add(pelo);
  // Moño blanco en la parte alta trasera.
  const mono = esfera('rose_moño', h * 0.2, 0xf5f0e6, { posicion: [0, h * 0.55, -h * 0.25] });
  rose.cabeza.add(mono);
  // Bolso colgando de la mano derecha (el brazo cuelga del hombro en x=h*0.72).
  const bolso = caja('rose_bolso', h * 0.44, h * 0.52, h * 0.2, 0x6b4a2f, {
    posicion: [h * 0.88, altura * 0.34, h * 0.25],
  });
  rose.grupo.add(bolso);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(h * 0.24, 0.025, 8, 18), new THREE.MeshToonMaterial({ color: 0x6b4a2f }));
  asa.name = 'rose_bolso_asa';
  asa.position.set(h * 0.88, altura * 0.54, h * 0.25);
  asa.rotation.y = Math.PI / 2;
  rose.grupo.add(asa);
  return rose;
}

export function crearWarren() {
  const altura = 1.78;
  const warren = crearPersonajeCartoon3D({
    nombre: 'warren', semilla: 7, altura, colorPiel: PIELES.media, colorRopa: 0x6b6f76,
  });
  const h = altura * 0.29; // misma proporción de cabeza que personaje_cartoon_3d
  const radioCabeza = h * 0.5;
  // Gafas: dos aros sobre los ojos del casquete facial y puente.
  for (const lado of [-1, 1]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(h * 0.095, 0.014, 8, 20), new THREE.MeshBasicMaterial({ color: 0x241a12 }));
    aro.name = 'warren_gafa';
    aro.position.set(lado * h * 0.085, h * 0.09, radioCabeza + 0.03);
    warren.cabeza.add(aro);
  }
  const puente = caja('warren_gafas_puente', h * 0.12, 0.02, 0.02, 0x241a12, {
    posicion: [0, h * 0.11, radioCabeza + 0.03],
  });
  warren.cabeza.add(puente);
  return warren;
}

export function crearHijo() {
  const altura = 1.72;
  const hijo = crearPersonajeCartoon3D({
    nombre: 'hijo', semilla: 21, altura, colorPiel: PIELES.media, colorRopa: 0x4a5568,
  });
  corbata(hijo, altura, 0x7a3b2e);
  return hijo;
}

export function crearNieto(colorCorbata, semilla = 31) {
  const altura = 1.66;
  const nieto = crearPersonajeCartoon3D({
    nombre: 'nieto', semilla, altura, colorPiel: PIELES.clara, colorRopa: 0x59636e,
  });
  corbata(nieto, altura, colorCorbata);
  return nieto;
}

export function crearJuez() {
  const altura = 1.7;
  const juez = crearPersonajeCartoon3D({
    nombre: 'juez', semilla: 41, altura, colorPiel: PIELES.media, colorRopa: 0x2e2a33,
  });
  const h = altura * 0.29; // misma proporción de cabeza que personaje_cartoon_3d
  const mazo = crearMazo();
  mazo.position.set(h * 0.85, altura * 0.38, h * 0.3);
  mazo.rotation.z = -0.5;
  juez.grupo.add(mazo);
  return juez;
}

export function crearRivalTraje(semilla = 51) {
  return crearPersonajeCartoon3D({
    nombre: 'rival', semilla, altura: 1.75, colorPiel: PIELES.media, colorRopa: 0x33383f,
  });
}

// Reparto genérico (clientes, empleados, gerentes) con silueta propia.
export function crearSecundario(nombre = 'secundario', { semilla = 61, altura = 1.7, colorRopa = 0x7a6a58 } = {}) {
  return crearPersonajeCartoon3D({
    nombre, semilla, altura, colorPiel: PIELES.clara, colorRopa,
  });
}
