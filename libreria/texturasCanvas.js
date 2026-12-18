// Generadores deterministas de texturas Canvas 2D -> 3D y piezas cel-shaded (@libreria/texturasCanvas.js).
import * as THREE from 'three';
import { crearAleatorio, crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { ajustarTextoZona } from '@libreria/zonaSegura.js';

const FUENTE_LIENZO = '"Montserrat", "Futura Md BT", "Bahnschrift", "Segoe UI", system-ui, sans-serif';

/**
 * Crea una `THREE.CanvasTexture` con espacio de color sRGB y filtros nítidos.
 *
 * @param {number} ancho Ancho del lienzo en píxeles.
 * @param {number} alto Alto del lienzo en píxeles.
 * @param {(c: CanvasRenderingContext2D, w: number, h: number) => void} dibujar Función de pintado 2D.
 * @returns {THREE.CanvasTexture}
 */
export function crearTexturaLienzo(ancho, alto, dibujar) {
  const w = Math.max(16, Math.round(Number(ancho) || 256));
  const h = Math.max(16, Math.round(Number(alto) || 256));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx2d = canvas.getContext('2d');
  if (ctx2d && typeof dibujar === 'function') {
    dibujar(ctx2d, w, h);
  }
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.minFilter = THREE.LinearFilter;
  textura.magFilter = THREE.LinearFilter;
  textura.generateMipmaps = false;
  textura.needsUpdate = true;
  return textura;
}

/**
 * Traza un rectángulo con esquinas redondeadas en un contexto Canvas 2D.
 */
export function trazarRectRedondeado(c, x, y, ancho, alto, radio = 16) {
  const r = Math.max(0, Math.min(Number(radio) || 0, ancho * 0.5, alto * 0.5));
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + ancho - r, y);
  c.quadraticCurveTo(x + ancho, y, x + ancho, y + r);
  c.lineTo(x + ancho, y + alto - r);
  c.quadraticCurveTo(x + ancho, y + alto, x + ancho - r, y + alto);
  c.lineTo(x + r, y + alto);
  c.quadraticCurveTo(x, y + alto, x, y + alto - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

/**
 * Genera textura nítida para placas y carteles 3D con cabecera opcional y tipografía auto-ajustada.
 */
export function crearTexturaPlaca(opciones = {}) {
  const {
    ancho = 512,
    alto = 256,
    fondo = '#FFFFFF',
    borde = '#141414',
    grosorBorde = 10,
    radio = 24,
    colorCabecera = null,
    textoCabecera = '',
    colorTextoCabecera = '#FFFFFF',
    textoPrincipal = '',
    textoSecundario = '',
    colorTexto = '#141414',
    colorSecundario = '#374151',
    tamPrincipal = 68,
    tamSecundario = 30,
    maxLineas = 2,
  } = opciones || {};

  return crearTexturaLienzo(ancho, alto, (c, w, h) => {
    const pad = Math.max(6, grosorBorde);
    trazarRectRedondeado(c, pad * 0.5, pad * 0.5, w - pad, h - pad, radio);
    c.fillStyle = fondo;
    c.fill();

    let yInicioCuerpo = pad + 12;
    if (colorCabecera && textoCabecera) {
      const altoCab = Math.round(h * 0.28);
      c.save();
      trazarRectRedondeado(c, pad * 0.5, pad * 0.5, w - pad, h - pad, radio);
      c.clip();
      c.fillStyle = colorCabecera;
      c.fillRect(0, 0, w, altoCab);
      c.fillStyle = borde;
      c.fillRect(0, altoCab - 4, w, 4);
      c.restore();

      const ajCab = ajustarTextoZona({
        texto: String(textoCabecera).toUpperCase(),
        fs: Math.round(altoCab * 0.44),
        anchoMax: w - pad * 3,
        altoMax: altoCab - 10,
        maxLineas: 1,
        fsMin: 16,
      });
      c.fillStyle = colorTextoCabecera;
      c.font = `900 ${ajCab.fs}px ${FUENTE_LIENZO}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(ajCab.lineas[0], w * 0.5, altoCab * 0.5 + 1);
      yInicioCuerpo = altoCab + 10;
    }

    const altoDisponible = Math.max(48, h - yInicioCuerpo - pad - 10);
    const tieneSec = Boolean(textoSecundario);
    const ajPrinc = ajustarTextoZona({
      texto: String(textoPrincipal),
      fs: tamPrincipal,
      anchoMax: w - pad * 3.2,
      altoMax: tieneSec ? altoDisponible * 0.64 : altoDisponible * 0.88,
      maxLineas,
      fsMin: 20,
    });

    const altoBloquePrinc = ajPrinc.lineas.length * ajPrinc.fs * 1.1;
    let yCentroPrinc = yInicioCuerpo + altoDisponible * (tieneSec ? 0.36 : 0.5);
    c.fillStyle = colorTexto;
    c.font = `900 ${ajPrinc.fs}px ${FUENTE_LIENZO}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const yPrimera = yCentroPrinc - (altoBloquePrinc - ajPrinc.fs * 1.1) * 0.5;
    ajPrinc.lineas.forEach((linea, i) => {
      c.fillText(linea, w * 0.5, yPrimera + i * ajPrinc.fs * 1.1);
    });

    if (tieneSec) {
      const ajSec = ajustarTextoZona({
        texto: String(textoSecundario),
        fs: tamSecundario,
        anchoMax: w - pad * 3.4,
        altoMax: altoDisponible * 0.32,
        maxLineas: 1,
        fsMin: 16,
      });
      c.fillStyle = colorSecundario;
      c.font = `800 ${ajSec.fs}px ${FUENTE_LIENZO}`;
      c.fillText(ajSec.lineas[0], w * 0.5, yInicioCuerpo + altoDisponible * 0.78);
    }

    if (grosorBorde > 0) {
      trazarRectRedondeado(c, pad * 0.5, pad * 0.5, w - pad, h - pad, radio);
      c.strokeStyle = borde;
      c.lineWidth = grosorBorde;
      c.stroke();
    }
  });
}

/**
 * Genera textura transparente de sello (rectangular o circular) con desgaste determinista por semilla.
 */
export function crearTexturaSello(opciones = {}) {
  const {
    texto = 'APROBADO',
    subtexto = '',
    color = '#E5392E',
    fondo = 'transparent',
    forma = 'rectangular',
    ancho = 384,
    alto = 160,
    desgaste = 0.25,
    semilla = 404,
  } = opciones || {};

  const wFinal = forma === 'circular' ? Math.max(ancho, alto) : ancho;
  const hFinal = forma === 'circular' ? wFinal : alto;

  return crearTexturaLienzo(wFinal, hFinal, (c, w, h) => {
    if (fondo && fondo !== 'transparent') {
      c.fillStyle = fondo;
      c.fillRect(0, 0, w, h);
    }

    c.strokeStyle = color;
    c.fillStyle = color;

    if (forma === 'circular') {
      const rExt = Math.min(w, h) * 0.45;
      c.lineWidth = Math.max(6, Math.round(rExt * 0.08));
      c.beginPath();
      c.arc(w * 0.5, h * 0.5, rExt, 0, Math.PI * 2);
      c.stroke();
      c.lineWidth = Math.max(3, Math.round(rExt * 0.035));
      c.beginPath();
      c.arc(w * 0.5, h * 0.5, rExt * 0.86, 0, Math.PI * 2);
      c.stroke();
    } else {
      trazarRectRedondeado(c, 10, 10, w - 20, h - 20, 18);
      c.lineWidth = 10;
      c.stroke();
      trazarRectRedondeado(c, 20, 20, w - 40, h - 40, 12);
      c.lineWidth = 3.5;
      c.stroke();
    }

    const aj = ajustarTextoZona({
      texto: String(texto).toUpperCase(),
      fs: forma === 'circular' ? Math.round(w * 0.16) : 56,
      anchoMax: w * (forma === 'circular' ? 0.72 : 0.8),
      altoMax: h * (subtexto ? 0.42 : 0.58),
      maxLineas: 1,
      fsMin: 18,
    });
    c.font = `900 ${aj.fs}px ${FUENTE_LIENZO}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(aj.lineas[0], w * 0.5, subtexto ? h * 0.42 : h * 0.52);

    if (subtexto) {
      const ajSub = ajustarTextoZona({
        texto: String(subtexto).toUpperCase(),
        fs: Math.round(aj.fs * 0.46),
        anchoMax: w * 0.72,
        altoMax: h * 0.24,
        maxLineas: 1,
        fsMin: 14,
      });
      c.font = `800 ${ajSub.fs}px ${FUENTE_LIENZO}`;
      c.fillText(ajSub.lineas[0], w * 0.5, h * 0.68);
    }

    // Desgaste de tinta determinista (perforaciones suaves)
    const cantPuntos = Math.round(Math.max(0, Math.min(1, Number(desgaste) || 0)) * 90);
    if (cantPuntos > 0) {
      const azar = crearAleatorio(semilla);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < cantPuntos; i += 1) {
        const px = azar() * w;
        const py = azar() * h;
        const rad = 1.2 + azar() * 3.2;
        c.fillStyle = `rgba(0,0,0,${(0.25 + azar() * 0.55).toFixed(2)})`;
        c.beginPath();
        c.arc(px, py, rad, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  });
}

/**
 * Genera textura nítida de tarjeta o documento editorial para planos/cajas 3D.
 */
export function crearTexturaTarjeta(opciones = {}) {
  const {
    titulo = 'DATO',
    subtitulo = '',
    valor = '',
    etiquetaSuperior = '',
    acento = '#1E73BE',
    fondo = '#FFFDF8',
    borde = '#141414',
    colorTexto = '#141414',
    ancho = 512,
    alto = 320,
  } = opciones || {};

  return crearTexturaLienzo(ancho, alto, (c, w, h) => {
    const pad = 12;
    trazarRectRedondeado(c, pad * 0.5, pad * 0.5, w - pad, h - pad, 26);
    c.fillStyle = fondo;
    c.fill();

    // Franja superior de acento
    c.save();
    trazarRectRedondeado(c, pad * 0.5, pad * 0.5, w - pad, h - pad, 26);
    c.clip();
    c.fillStyle = acento;
    c.fillRect(0, 0, w, 24);
    c.restore();

    let yCursor = 52;
    if (etiquetaSuperior) {
      const ajEt = ajustarTextoZona({
        texto: String(etiquetaSuperior).toUpperCase(),
        fs: 22,
        anchoMax: w - 64,
        altoMax: 30,
        maxLineas: 1,
        fsMin: 14,
      });
      c.fillStyle = acento;
      c.font = `900 ${ajEt.fs}px ${FUENTE_LIENZO}`;
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(ajEt.lineas[0], 34, yCursor);
      yCursor += 38;
    }

    if (titulo) {
      const ajTit = ajustarTextoZona({
        texto: String(titulo),
        fs: valor ? 38 : 48,
        anchoMax: w - 68,
        altoMax: valor ? 92 : 140,
        maxLineas: 2,
        fsMin: 20,
      });
      c.fillStyle = colorTexto;
      c.font = `900 ${ajTit.fs}px ${FUENTE_LIENZO}`;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      ajTit.lineas.forEach((linea, idx) => {
        c.fillText(linea, 34, yCursor + idx * ajTit.fs * 1.12);
      });
      yCursor += ajTit.lineas.length * ajTit.fs * 1.12 + 16;
    }

    if (valor) {
      const ajVal = ajustarTextoZona({
        texto: String(valor),
        fs: 66,
        anchoMax: w - 68,
        altoMax: 84,
        maxLineas: 1,
        fsMin: 26,
      });
      c.fillStyle = acento;
      c.font = `900 ${ajVal.fs}px ${FUENTE_LIENZO}`;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      c.fillText(ajVal.lineas[0], 34, yCursor);
      yCursor += ajVal.fs * 1.1 + 10;
    }

    if (subtitulo) {
      const ajSub = ajustarTextoZona({
        texto: String(subtitulo),
        fs: 24,
        anchoMax: w - 68,
        altoMax: Math.max(36, h - yCursor - 24),
        maxLineas: 2,
        fsMin: 15,
      });
      c.fillStyle = '#4B5563';
      c.font = `700 ${ajSub.fs}px ${FUENTE_LIENZO}`;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      ajSub.lineas.forEach((linea, idx) => {
        c.fillText(linea, 34, yCursor + idx * ajSub.fs * 1.16);
      });
    }

    trazarRectRedondeado(c, pad * 0.5, pad * 0.5, w - pad, h - pad, 26);
    c.strokeStyle = borde;
    c.lineWidth = 10;
    c.stroke();
  });
}

/**
 * Crea una malla cel-shaded lista para producción usando `crearMaterialToon` y `agregarAristasNegras`.
 *
 * @param {THREE.BufferGeometry} geometria Geometría Three.js.
 * @param {number|string} [colorHex=0xffffff] Color base del material toon.
 * @param {object} [opciones={}]
 * @returns {THREE.Mesh}
 */
export function crearPiezaToon(geometria, colorHex = 0xffffff, opciones = {}) {
  const {
    textura = null,
    conAristas = true,
    umbralGrados = 22,
    colorAristas = 0x161616,
    opacidadAristas = 0.9,
    castShadow = true,
    receiveShadow = false,
    nombre = '',
    opcionesMaterial = {},
  } = opciones || {};

  const material = crearMaterialToon(colorHex, textura, opcionesMaterial);
  const malla = new THREE.Mesh(geometria, material);
  if (nombre) malla.name = nombre;
  malla.castShadow = Boolean(castShadow);
  malla.receiveShadow = Boolean(receiveShadow);

  if (conAristas) {
    agregarAristasNegras(malla, {
      umbralGrados,
      color: colorAristas,
      opacidad: opacidadAristas,
    });
  }
  return malla;
}
