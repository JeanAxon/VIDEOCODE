// Paleta oficial v2 (alto contraste) y constructores cel-shaded de 3 bandas para buffett_como_respirar_v2
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';

export const PALETA_BUFFETT = {
  // Paleta v1 conservada
  papelFondo: 0xf5efe4,
  papelLuz: 0xfffbf2,
  papelSombra: 0xe3d8c5,
  tinta: 0x1a1b1e,
  tintaSuave: 0x32353b,
  verdeArbol: 0x2e8b57,
  verdeClaro: 0x4bb578,
  verdeOscuro: 0x1c5c38,
  mostaza: 0xe0a43b,
  mostazaLuz: 0xf7c462,
  mostazaOscuro: 0xa6731e,
  terracota: 0xd45542,
  terracotaLuz: 0xee7866,
  terracotaOscuro: 0x943224,
  azulInvierno: 0x4a7ba7,
  azulClaro: 0x6fa2cf,
  azulOscuro: 0x2e5273,
  madera: 0xb87d4b,
  maderaLuz: 0xd49c6a,
  maderaOscura: 0x80512b,
  tierra: 0x4a3525,
  chocolate: 0x6b3e26,
  cuero: 0x7c482b,
  grisPantalla: 0x5c6470,

  // Paleta v2 de alto contraste (Sección 4.2)
  tintaNoticia: 0x14161a,
  amarilloTitular: 0xffd23f,
  blancoSubtitulo: 0xffffff,
  rojoAlerta: 0xe5372b,
  verdeDinero: 0x1fa463,
  fondoRegla1: 0xf2b33d,
  fondoRegla2Verde: 0x1fa463,
  fondoRegla2Rojo: 0xe5372b,
  fondoRegla3: 0x3b6ea5,
  fondoRegla4Azul: 0x2e5273,
  fondoRegla4Dorado: 0xe0a43b,
};

export function easeOutQuart(x) {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 4);
}

export function easeInOutQuart(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

/**
 * Crea una malla opaca cel-shaded de 3 bandas con sombras y aristas negras limpias (22°).
 */
export function crearPiezaToon(geometria, colorHex, opciones = {}) {
  const {
    anguloAristas = 22,
    conAristas = true,
    castShadow = true,
    receiveShadow = true,
    textura = null,
    dobleCara = false,
    nombre = '',
  } = opciones;

  const material = crearMaterialToon(colorHex, textura, {
    side: dobleCara ? THREE.DoubleSide : THREE.FrontSide,
  });
  const malla = new THREE.Mesh(geometria, material);
  malla.castShadow = castShadow;
  malla.receiveShadow = receiveShadow;
  if (nombre) malla.name = nombre;

  if (conAristas) {
    agregarAristasNegras(malla, {
      anguloUmbral: anguloAristas,
      color: PALETA_BUFFETT.tinta,
      opacidad: 1.0,
    });
  }
  return malla;
}

/**
 * Crea una placa de madera/cartel con texto nítido pintado en CanvasTexture.
 */
export function crearPlacaCartel(texto, opciones = {}) {
  const {
    ancho = 1.2,
    alto = 0.55,
    grosor = 0.08,
    fondoHex = '#FFFBF2',
    textoHex = '#1A1B1E',
    bordeHex = '#1A1B1E',
    subtexto = '',
    tamFuente = 88,
    colorCanto = PALETA_BUFFETT.madera,
  } = opciones;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.max(160, Math.round(512 * (alto / ancho)));
  const c = canvas.getContext('2d');

  c.fillStyle = fondoHex;
  c.fillRect(0, 0, canvas.width, canvas.height);

  c.strokeStyle = bordeHex;
  c.lineWidth = 14;
  c.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  c.fillStyle = textoHex;
  c.textAlign = 'center';
  c.textBaseline = 'middle';

  if (subtexto) {
    c.font = `900 ${Math.round(tamFuente * 0.78)}px "Montserrat", "Bahnschrift", "Segoe UI", sans-serif`;
    c.fillText(texto, canvas.width / 2, canvas.height * 0.38);
    c.font = `800 ${Math.round(tamFuente * 0.52)}px "Montserrat", "Bahnschrift", "Segoe UI", sans-serif`;
    c.fillText(subtexto, canvas.width / 2, canvas.height * 0.73);
  } else {
    c.font = `900 ${tamFuente}px "Montserrat", "Bahnschrift", "Segoe UI", sans-serif`;
    c.fillText(texto, canvas.width / 2, canvas.height / 2 + 2);
  }

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.needsUpdate = true;

  const matCanto = crearMaterialToon(colorCanto);
  const matFrente = crearMaterialToon(0xffffff, textura);

  const geo = new THREE.BoxGeometry(ancho, alto, grosor);
  const malla = new THREE.Mesh(geo, [
    matCanto,
    matCanto,
    matCanto,
    matCanto,
    matFrente,
    matCanto,
  ]);
  malla.castShadow = true;
  malla.receiveShadow = true;
  agregarAristasNegras(malla, { anguloUmbral: 22, color: PALETA_BUFFETT.tinta });
  return malla;
}

export function sujetar(valor, min = 0, max = 1) {
  return Math.max(min, Math.min(max, valor));
}

export function mapearRango(valor, minEntrada, maxEntrada, minSalida, maxSalida) {
  const f = sujetar((valor - minEntrada) / (maxEntrada - minEntrada || 1), 0, 1);
  return minSalida + (maxSalida - minSalida) * f;
}
