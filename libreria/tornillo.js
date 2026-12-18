import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PALETA, crearMaterialToon, agregarAristasNegras } from '../motor/materiales.js';

export const ALTO_TORNILLO_BASE = 0.72;

/**
 * Prepara una geometría para fusión limpia: no indexada y con position + normal + uv.
 */
function normalizarGeo(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return g;
}

/**
 * Construye una geometría combinada de tornillo/pija 3D estilizada:
 * cabeza plana con bisel y ranura en cruz + vástago cónico con anillos de rosca.
 * Origen: y = 0 en el centro vertical (punta en y = -alto/2, parte superior de cabeza en y = +alto/2).
 *
 * @param {object} [opciones={}]
 * @returns {THREE.BufferGeometry}
 */
export function crearGeometriaTornillo(opciones = {}) {
  const {
    escala = 1.0,
    segmentos = 14,
  } = opciones;

  const partes = [];

  // 1. Cabeza plana superior (y: +0.26 a +0.36)
  const cabeza = new THREE.CylinderGeometry(0.175 * escala, 0.165 * escala, 0.08 * escala, segmentos);
  cabeza.translate(0, 0.32 * escala, 0);
  partes.push(normalizarGeo(cabeza));

  // 2. Cuello avellanado bajo la cabeza (y: +0.18 a +0.28)
  const cuello = new THREE.CylinderGeometry(0.16 * escala, 0.075 * escala, 0.10 * escala, segmentos);
  cuello.translate(0, 0.23 * escala, 0);
  partes.push(normalizarGeo(cuello));

  // 3. Ranura estilizada en relieve sutil sobre la cabeza (cruz para lectura de giro)
  const barra1 = new THREE.BoxGeometry(0.20 * escala, 0.018 * escala, 0.038 * escala);
  barra1.translate(0, 0.365 * escala, 0);
  partes.push(normalizarGeo(barra1));

  const barra2 = new THREE.BoxGeometry(0.038 * escala, 0.018 * escala, 0.20 * escala);
  barra2.translate(0, 0.365 * escala, 0);
  partes.push(normalizarGeo(barra2));

  // 4. Cuerpo principal cilíndrico ligeramente cónico (y: -0.22 a +0.20)
  const cuerpo = new THREE.CylinderGeometry(0.072 * escala, 0.052 * escala, 0.42 * escala, segmentos);
  cuerpo.translate(0, -0.01 * escala, 0);
  partes.push(normalizarGeo(cuerpo));

  // 5. Punta cónica inferior (y: -0.36 a -0.22)
  const punta = new THREE.ConeGeometry(0.052 * escala, 0.14 * escala, segmentos);
  punta.rotateX(Math.PI);
  punta.translate(0, -0.29 * escala, 0);
  partes.push(normalizarGeo(punta));

  // 6. Anillos de rosca estilizados (silueta dentada reconocible en plano cercano y general)
  const nivelesRosca = [0.11, 0.03, -0.05, -0.13, -0.20];
  for (let i = 0; i < nivelesRosca.length; i++) {
    const r = (0.095 - i * 0.005) * escala;
    const anillo = new THREE.CylinderGeometry(r, r * 0.72, 0.032 * escala, segmentos);
    anillo.translate(0, nivelesRosca[i] * escala, 0);
    partes.push(normalizarGeo(anillo));
  }

  const combinada = mergeGeometries(partes, false);
  for (const p of partes) p.dispose();
  return combinada;
}

/**
 * Crea el material toon metálico mate para tornillos (gris acero sin especular).
 */
export function crearMaterialTornillo(colorHex = 0x8f98a2) {
  return crearMaterialToon(colorHex);
}

/**
 * Crea una malla individual de tornillo/pija 3D lista para animar (héroe).
 * @param {object} [opciones={}]
 * @returns {THREE.Mesh}
 */
export function crearTornillo(opciones = {}) {
  const {
    escala = 1.0,
    color = 0x8f98a2,
    nombre = 'tornillo',
    conAristas = false,
  } = opciones;

  const geometria = crearGeometriaTornillo({ escala });
  const material = crearMaterialTornillo(color);
  const malla = new THREE.Mesh(geometria, material);
  malla.name = nombre;
  malla.castShadow = true;
  malla.receiveShadow = true;

  if (conAristas) {
    agregarAristasNegras(malla, { anguloUmbral: 35, color: PALETA.contorno });
  }

  return malla;
}
