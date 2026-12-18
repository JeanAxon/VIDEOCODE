import * as THREE from 'three';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';
import {
  PALETA,
  crearAleatorio,
  crearMaterialToon,
  agregarAristasNegras,
} from '../motor/materiales.js';

/**
 * Genera una textura procedural de vetas de madera en Canvas 2D
 * con sello impreso opcional, 100% determinista por semilla.
 * @param {object} [opciones={}]
 * @returns {THREE.CanvasTexture}
 */
export function crearTexturaMadera(opciones = {}) {
  const {
    ancho = 1024,
    alto = 256,
    semilla = 42,
    colorBase = '#C58E58',
    colorVeta = '#9B6435',
    colorVetaSuave = '#B27945',
    sello = null,
    relacionCara = null,
  } = opciones;

  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext('2d');
  const azar = crearAleatorio(semilla);

  // Fondo base cálido de madera
  ctx.fillStyle = colorBase;
  ctx.fillRect(0, 0, ancho, alto);

  // Bandas sutiles de variación tonal a lo largo de la fibra
  for (let i = 0; i < 14; i++) {
    const y = azar() * alto;
    const h = 8 + azar() * 24;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(155, 100, 53, 0.14)' : 'rgba(225, 185, 130, 0.10)';
    ctx.fillRect(0, y, ancho, h);
  }

  // Vetas longitudinales onduladas
  const cantidadVetas = 28;
  for (let i = 0; i < cantidadVetas; i++) {
    const yBase = ((i + 0.5) / cantidadVetas) * alto + (azar() - 0.5) * 6;
    const amplitud = 2 + azar() * 7;
    const frecuencia = 0.008 + azar() * 0.012;
    const fase = azar() * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= ancho; x += 8) {
      const y = yBase + Math.sin(x * frecuencia + fase) * amplitud;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = i % 3 === 0 ? colorVeta : colorVetaSuave;
    ctx.globalAlpha = i % 3 === 0 ? 0.42 : 0.28;
    ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.4;
    ctx.stroke();
  }

  // Pequeños nudos elípticos sutiles
  const cantidadNudos = 2;
  for (let k = 0; k < cantidadNudos; k++) {
    const nx = ancho * (0.2 + azar() * 0.6);
    const ny = alto * (0.25 + azar() * 0.5);
    const rx = 24 + azar() * 22;
    const ry = 5 + azar() * 5;
    ctx.save();
    ctx.strokeStyle = colorVeta;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.6;
    for (let anillo = 1; anillo <= 3; anillo++) {
      ctx.beginPath();
      ctx.ellipse(nx, ny, rx * (anillo / 3), ry * (anillo / 3), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.globalAlpha = 1.0;

  // Sello impreso opcional con compensación exacta de aspect ratio (sin estirarse en caras largas)
  if (sello) {
    const relacionCanvas = ancho / alto;
    const relacionObjetivo = relacionCara || relacionCanvas;
    const compensacionX = relacionCanvas / relacionObjetivo;

    ctx.save();
    ctx.translate(ancho * 0.5, alto * 0.52);
    ctx.scale(compensacionX, 1);
    ctx.fillStyle = '#200800';
    ctx.font = '900 104px "Arial Black", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sello, 0, 0);
    ctx.restore();
  }

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.needsUpdate = true;
  return textura;
}

/**
 * Crea una viga de madera cel-shaded con vetas procedurales, aristas negras
 * y soporte opcional para perforaciones o muescas mediante CSG (three-bvh-csg).
 *
 * @param {object} [opciones={}]
 * @param {number} [opciones.largo=4.2] Longitud en eje X.
 * @param {number} [opciones.alto=0.52] Altura en eje Y.
 * @param {number} [opciones.profundidad=0.52] Espesor en eje Z.
 * @param {number} [opciones.semilla=101] Semilla determinista para las vetas.
 * @param {string|null} [opciones.sello=null] Texto impreso en la cara frontal.
 * @param {Array<object>} [opciones.perforaciones=[]] Lista de sustracciones CSG:
 *   - { tipo: 'cilindro', x, y, z, radio, longitud, eje: 'x'|'y'|'z', segmentos }
 *   - { tipo: 'caja', x, y, z, ancho, alto, profundidad }
 * @returns {THREE.Mesh}
 */
export function crearVigaMadera(opciones = {}) {
  const {
    largo = 4.2,
    alto = 0.52,
    profundidad = 0.52,
    semilla = 101,
    sello = null,
    perforaciones = [],
    nombre = 'viga_madera',
  } = opciones;

  const relacionFrente = largo / alto;
  const texturaVetas = crearTexturaMadera({ semilla, sello: null });
  const texturaConSello = sello
    ? crearTexturaMadera({ semilla: semilla + 7, sello, relacionCara: relacionFrente })
    : texturaVetas;

  const matLiso = crearMaterialToon(0xffffff, texturaVetas);
  const matFrente = crearMaterialToon(0xffffff, texturaConSello);
  const matInteriorCorte = crearMaterialToon(0x9e6a3c, texturaVetas);
  const materialesCaja = [matLiso, matLiso, matLiso, matLiso, matFrente, matLiso];

  let geometriaFinal = new THREE.BoxGeometry(largo, alto, profundidad);
  let materialFinal;

  if (perforaciones.length > 0) {
    const evaluador = new Evaluator();
    evaluador.useGroups = true;

    let resultado = new Brush(geometriaFinal, materialesCaja);
    resultado.updateMatrixWorld();

    for (const perf of perforaciones) {
      let geoCorte;
      if (perf.tipo === 'caja') {
        geoCorte = new THREE.BoxGeometry(
          perf.ancho ?? 0.5,
          perf.alto ?? alto * 1.4,
          perf.profundidad ?? profundidad * 1.4
        );
      } else {
        // Por defecto: cilindro pasante
        const radio = perf.radio ?? 0.16;
        const longitud = perf.longitud ?? Math.max(alto, profundidad) * 1.6;
        const segmentos = perf.segmentos ?? 28;
        geoCorte = new THREE.CylinderGeometry(radio, radio, longitud, segmentos);
        if (perf.eje === 'z') {
          geoCorte.rotateX(Math.PI / 2);
        } else if (perf.eje === 'x') {
          geoCorte.rotateZ(Math.PI / 2);
        }
      }

      const pincelCorte = new Brush(geoCorte, matInteriorCorte);
      pincelCorte.position.set(perf.x ?? 0, perf.y ?? 0, perf.z ?? 0);
      pincelCorte.updateMatrixWorld();

      const siguiente = evaluador.evaluate(resultado, pincelCorte, SUBTRACTION);
      geoCorte.dispose();
      resultado = siguiente;
    }

    geometriaFinal.dispose();
    geometriaFinal = resultado.geometry;
    materialFinal = resultado.material;
  } else {
    materialFinal = materialesCaja;
  }

  const malla = new THREE.Mesh(geometriaFinal, materialFinal);
  malla.name = nombre;
  malla.castShadow = true;
  malla.receiveShadow = true;

  // En geometría CSG las uniones en T pueden crear líneas fantasma en EdgesGeometry;
  // el shader de contornos (profundidad + normales) ya dibuja con precisión sus aristas y perforaciones.
  if (perforaciones.length === 0) {
    agregarAristasNegras(malla, {
      anguloUmbral: 28,
      color: PALETA.contorno,
    });
  }

  return malla;
}
