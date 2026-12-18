import * as THREE from 'three';

/**
 * Paleta oficial del proyecto VIDEOCODE (ver reglas/ESTILO.md).
 */
export const PALETA = {
  cielo: 0x91aac0,
  horizonte: 0xc1c1bc,
  muro: 0xbdb19d,
  cespedBase: 0x97bc67,
  cespedSombra: 0x7bac4d,
  cespedBrizna: 0x72a344,
  maderaClara: 0xc99d6b,
  maderaMedia: 0xb67b46,
  maderaOscura: 0x78482f,
  contorno: 0x141414,
  textoNegro: '#161616',
  textoRojo: '#E5392E',
  textoBlanco: '#FFFFFF',
};

/**
 * Generador pseudoaleatorio determinista (Mulberry32).
 * @param {number} semilla
 * @returns {() => number}
 */
export function crearAleatorio(semilla = 1337) {
  let estado = semilla >>> 0;
  return function siguiente() {
    estado |= 0;
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let mapaGradienteTresTonos = null;

/**
 * Crea (y cachea) un DataTexture de 3 bandas discretas con NearestFilter
 * para sombreado cel-shaded sin degradados suaves.
 * @returns {THREE.DataTexture}
 */
export function obtenerMapaGradienteToon() {
  if (mapaGradienteTresTonos) return mapaGradienteTresTonos;

  // 3 bandas con mayor separación tonal para volumen cel-shaded marcado
  const datos = new Uint8Array([
    118, 118, 118, 255, // Banda 0: sombra marcada (caras laterales / ocluidas)
    196, 196, 196, 255, // Banda 1: tono medio (cara frontal)
    255, 255, 255, 255, // Banda 2: luz plena (cara superior)
  ]);

  const textura = new THREE.DataTexture(datos, 3, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
  textura.minFilter = THREE.NearestFilter;
  textura.magFilter = THREE.NearestFilter;
  textura.generateMipmaps = false;
  textura.needsUpdate = true;

  mapaGradienteTresTonos = textura;
  return textura;
}

/**
 * Crea un MeshToonMaterial de 3 tonos sin brillo especular.
 * @param {number|string} colorHex Color base hexadecimal.
 * @param {THREE.Texture|null} [texturaOpcional=null] Textura difusa opcional.
 * @param {object} [opcionesExtra={}] Opciones adicionales para MeshToonMaterial.
 * @returns {THREE.MeshToonMaterial}
 */
export function crearMaterialToon(colorHex, texturaOpcional = null, opcionesExtra = {}) {
  const parametros = {
    color: new THREE.Color(colorHex),
    gradientMap: obtenerMapaGradienteToon(),
    ...opcionesExtra,
  };

  if (texturaOpcional) {
    parametros.map = texturaOpcional;
  }

  return new THREE.MeshToonMaterial(parametros);
}

/**
 * Crea un material semitransparente estilo "Rayos X / fantasma" (depthWrite: false)
 * para volver translúcidas carcasas, muros o aislantes y revelar mecanismos internos.
 * @param {number|string} colorHex Color base hexadecimal.
 * @param {number} [opacidad=0.28] Opacidad [0..1].
 * @param {object} [opcionesExtra={}] Opciones adicionales para MeshToonMaterial.
 * @returns {THREE.MeshToonMaterial}
 */
export function crearMaterialFantasma(colorHex, opacidad = 0.28, opcionesExtra = {}) {
  return new THREE.MeshToonMaterial({
    color: new THREE.Color(colorHex),
    gradientMap: obtenerMapaGradienteToon(),
    transparent: true,
    opacity: Math.max(0.02, Math.min(1, opacidad)),
    depthWrite: false,
    side: THREE.DoubleSide,
    ...opcionesExtra,
  });
}

/**
 * Añade aristas negras limpias (EdgesGeometry) como hijo de una malla.
 * @param {THREE.Mesh} malla Malla objetivo.
 * @param {object} [opciones={}]
 * @param {number} [opciones.anguloUmbral=25] Ángulo mínimo entre caras en grados.
 * @param {number} [opciones.color=0x141414] Color de las aristas.
 * @param {number} [opciones.opacidad=1] Opacidad de las aristas.
 * @returns {THREE.LineSegments}
 */
export function agregarAristasNegras(malla, opciones = {}) {
  const {
    anguloUmbral = 25,
    color = PALETA.contorno,
    opacidad = 1.0,
  } = opciones;

  const geometriaAristas = new THREE.EdgesGeometry(malla.geometry, anguloUmbral);
  const materialAristas = new THREE.LineBasicMaterial({
    color,
    transparent: opacidad < 1.0,
    opacity: opacidad,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const lineas = new THREE.LineSegments(geometriaAristas, materialAristas);
  lineas.name = `${malla.name || 'malla'}_aristas`;
  lineas.userData.sinContorno = true;
  lineas.renderOrder = 2;
  malla.add(lineas);
  return lineas;
}
