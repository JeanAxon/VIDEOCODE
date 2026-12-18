import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '../motor/materiales.js';

const cacheSiluetasPNG = new Map();
const cacheTexturasPlaca3D = new Map();

/**
 * Traza la silueta poligonal exacta (rayos polares sobre el canal alfa) de una textura PNG
 * para construir un oclusor 3D que bloquea al 100% los contornos Sobel del fondo
 * sin colocar círculos ni óvalos visibles detrás de la ilustración.
 *
 * @param {THREE.Texture|null} textura Textura PNG precargada con canal alfa.
 * @param {number} [tamPlano=0.72] Tamaño del plano frontal en unidades de mundo.
 * @param {object} [opciones={}]
 * @param {number} [opciones.rayos=72] Cantidad de rayos polares alrededor de 360°.
 * @param {number} [opciones.margenInternoPx=2.5] Píxeles hacia adentro para quedar oculto tras el trazo negro.
 * @returns {THREE.BufferGeometry}
 */
export function crearGeometriaSiluetaPNG(
  textura,
  tamPlano = 0.72,
  { rayos = 72, margenInternoPx = 2.5 } = {}
) {
  const clave = `${textura?.image?.src || textura?.uuid || 'default'}|${tamPlano}|${rayos}|${margenInternoPx}`;
  if (cacheSiluetasPNG.has(clave)) return cacheSiluetasPNG.get(clave);

  const img = textura?.image;
  if (!img || !img.width || !img.height) {
    return new THREE.PlaneGeometry(tamPlano * 0.52, tamPlano * 0.62);
  }

  const w = 128;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  let sumX = 0;
  let sumY = 0;
  let cnt = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        sumX += x;
        sumY += y;
        cnt++;
      }
    }
  }
  const cx = cnt > 0 ? sumX / cnt : w / 2;
  const cy = cnt > 0 ? sumY / cnt : h / 2;

  const radios = new Float32Array(rayos);
  const maxR = Math.hypot(w, h) * 0.55;
  for (let i = 0; i < rayos; i++) {
    const ang = (i / rayos) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    let rEncontrado = 4;
    for (let r = maxR; r >= 2; r -= 1.0) {
      const px = Math.round(cx + dx * r);
      const py = Math.round(cy + dy * r);
      if (px >= 0 && px < w && py >= 0 && py < h) {
        if (data[(py * w + px) * 4 + 3] > 140) {
          rEncontrado = Math.max(2, r - margenInternoPx);
          break;
        }
      }
    }
    radios[i] = rEncontrado;
  }

  const radiosSuaves = new Float32Array(rayos);
  for (let i = 0; i < rayos; i++) {
    const prev = radios[(i - 1 + rayos) % rayos];
    const curr = radios[i];
    const next = radios[(i + 1) % rayos];
    radiosSuaves[i] = prev * 0.25 + curr * 0.5 + next * 0.25;
  }

  const shape = new THREE.Shape();
  for (let i = 0; i < rayos; i++) {
    const ang = (i / rayos) * Math.PI * 2;
    const px = cx + Math.cos(ang) * radiosSuaves[i];
    const py = cy + Math.sin(ang) * radiosSuaves[i];
    const lx = (px / w - 0.5) * tamPlano;
    const ly = (0.5 - py / h) * tamPlano;
    if (i === 0) shape.moveTo(lx, ly);
    else shape.lineTo(lx, ly);
  }
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape);
  cacheSiluetasPNG.set(clave, geo);
  return geo;
}

/**
 * Genera una textura transparente con tipografía 3D en relieve (sin cajas negras)
 * para mostrar cifras grandes y legibles directamente sobre el color de una barra/pilar.
 */
export function obtenerTexturaPlaca3D(
  texto,
  { colorTexto = '#FFFFFF', nombre = '', etiquetaSuperior = '', destacarCabecera = false } = {}
) {
  const clave = `p3d|${texto}|${colorTexto}|${nombre}|${etiquetaSuperior}|${destacarCabecera}`;
  if (cacheTexturasPlaca3D.has(clave)) return cacheTexturasPlaca3D.get(clave);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 420);

  function textoRelieve(str, x, y, fontPx, fillHex, depth = 9) {
    ctx.font = `900 ${fontPx}px "Impact", "Bahnschrift", "Montserrat", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#141414';
    for (let d = depth; d >= 1; d--) {
      ctx.fillText(str, x + d * 0.9, y + d * 1.05);
    }
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = Math.max(12, fontPx * 0.14);
    ctx.strokeText(str, x, y);
    ctx.fillStyle = fillHex;
    ctx.fillText(str, x, y);
  }

  if (etiquetaSuperior) {
    const tamCab = etiquetaSuperior.length > 6 ? 56 : 68;
    textoRelieve(etiquetaSuperior, 256, 62, tamCab, destacarCabecera ? '#FDE047' : '#FFFFFF', 7);
  }

  const yVal = etiquetaSuperior && nombre ? 205 : nombre ? 175 : 210;
  const tam = texto.length > 6 ? 104 : texto.length > 4 ? 132 : 162;
  textoRelieve(texto, 256, yVal, tam, colorTexto, 10);

  if (nombre) {
    const tamNom = nombre.length > 9 ? 48 : 58;
    textoRelieve(nombre, 256, 355, tamNom, '#FFFFFF', 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cacheTexturasPlaca3D.set(clave, tex);
  return tex;
}

/**
 * Crea una barra/pilar 3D escalable desde y = 0 con placa frontal transparente en relieve 3D
 * y brillo dorado selectivo (`fijarLider`) para resaltar al #1 sin tapar personajes encima.
 */
export function crearBarraDatos3D({
  colorHex = 0x3b82f6,
  ancho = 1.18,
  profundidad = 0.92,
  nombre = 'barra_datos_3d',
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = nombre;

  const geoCuerpo = new THREE.BoxGeometry(ancho, 1.0, profundidad);
  geoCuerpo.translate(0, 0.5, 0);
  const matCuerpo = crearMaterialToon(colorHex);
  const cuerpo = new THREE.Mesh(geoCuerpo, matCuerpo);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 26 });
  grupo.add(cuerpo);

  const matTapaNormal = crearMaterialToon(0xf4f2eb);
  const matTapaDorada = crearMaterialToon(0xffd700);
  const tapa = new THREE.Mesh(
    new THREE.BoxGeometry(ancho + 0.08, 0.09, profundidad + 0.08),
    matTapaNormal
  );
  tapa.castShadow = true;
  tapa.receiveShadow = true;
  agregarAristasNegras(tapa, { anguloUmbral: 26 });
  grupo.add(tapa);

  const geoHalo = new THREE.BoxGeometry(ancho + 0.14, 1.0, profundidad + 0.14);
  geoHalo.translate(0, 0.5, 0);
  const matHalo = new THREE.MeshBasicMaterial({
    color: 0xffd700,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const haloDorado = new THREE.Mesh(geoHalo, matHalo);
  haloDorado.userData.sinContorno = true;
  haloDorado.visible = false;
  grupo.add(haloDorado);

  const anilloCima = new THREE.Mesh(
    new THREE.BoxGeometry(ancho + 0.18, 0.075, profundidad + 0.18),
    new THREE.MeshBasicMaterial({ color: 0xffe44d, transparent: true, opacity: 0.85, depthWrite: false })
  );
  anilloCima.userData.sinContorno = true;
  anilloCima.visible = false;
  grupo.add(anilloCima);

  const matPlaca = new THREE.MeshBasicMaterial({
    map: obtenerTexturaPlaca3D('0'),
    transparent: true,
    alphaTest: 0.12,
  });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 1.04, 0.90), matPlaca);
  placa.userData.sinContorno = true;
  placa.position.set(0, 0.5, profundidad / 2 + 0.034);
  grupo.add(placa);

  let alturaActual = 1.0;

  function fijarAltura(altura) {
    const h = Math.max(0.08, altura);
    alturaActual = h;
    cuerpo.scale.y = h;
    haloDorado.scale.y = h + 0.04;
    tapa.position.y = h + 0.045;
    anilloCima.position.y = h + 0.048;
    const altoPlaca = Math.min(0.92, Math.max(0.46, h * 0.72));
    placa.scale.y = altoPlaca / 0.88;
    placa.position.y = Math.max(altoPlaca * 0.52, h - altoPlaca * 0.52);
    placa.visible = h > 0.32;
  }

  function fijarLider(esLider, tLocal = 0) {
    haloDorado.visible = esLider;
    anilloCima.visible = esLider;
    tapa.material = esLider ? matTapaDorada : matTapaNormal;
    if (esLider) {
      const pulso = 0.5 + 0.5 * Math.sin(tLocal * 7.5);
      matHalo.opacity = 0.24 + pulso * 0.22;
      matCuerpo.emissive.setHex(0xffc400);
      matCuerpo.emissiveIntensity = 0.22 + pulso * 0.18;
    } else {
      matCuerpo.emissive.setHex(0x000000);
      matCuerpo.emissiveIntensity = 0;
    }
  }

  function fijarPlaca(texto, estilo = {}) {
    matPlaca.map = obtenerTexturaPlaca3D(texto, estilo);
    matPlaca.needsUpdate = true;
  }

  function obtenerCimaY() {
    return alturaActual + 0.09;
  }

  fijarAltura(1.0);
  return { grupo, fijarAltura, fijarLider, fijarPlaca, obtenerCimaY };
}

/**
 * Crea un gráfico pastel 3D horizontal echado en el piso usando trazado poligonal explícito
 * desde el centro (0, 0) para garantizar cuñas exactas (evita recortes de cuerda de `absarc`).
 *
 * @param {object} opciones
 * @param {Array<{ porcentaje: number, colorHex: number, separacion?: number }>} opciones.tajadas
 * @param {number} [opciones.radio=2.55]
 * @param {number} [opciones.altura=0.16]
 * @param {number} [opciones.anguloInicial=0] Ángulo inicial en radianes (en planta: X=r*cos, Z=-r*sin).
 * @returns {{ grupo: THREE.Group, mallas: THREE.Mesh[] }}
 */
export function crearPastelPiso3D({
  tajadas = [
    { porcentaje: 0.25, colorHex: 0xf59e0b, separacion: 0.08 },
    { porcentaje: 0.75, colorHex: 0x22c55e, separacion: 0.04 },
  ],
  radio = 2.55,
  altura = 0.16,
  anguloInicial = 0,
  nombre = 'pastel_piso_3d',
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  const mallas = [];

  let angActual = anguloInicial;
  const pasosBase = 48;

  for (const t of tajadas) {
    const span = Math.max(0.01, t.porcentaje) * Math.PI * 2;
    const angFin = angActual + span;
    const angMedio = angActual + span / 2;
    const sep = t.separacion || 0;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    const pasos = Math.max(12, Math.round(pasosBase * t.porcentaje));
    for (let i = 0; i <= pasos; i++) {
      const a = angActual + span * (i / pasos);
      shape.lineTo(Math.cos(a) * radio, Math.sin(a) * radio);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: altura, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);

    const malla = new THREE.Mesh(geo, crearMaterialToon(t.colorHex));
    malla.position.set(Math.cos(angMedio) * sep, 0.01, -Math.sin(angMedio) * sep);
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 28 });
    grupo.add(malla);
    mallas.push(malla);

    angActual = angFin;
  }

  return { grupo, mallas };
}

/**
 * Crea un flujo limpio de tarjetas/sobres 3D volando en arco parabólico desde `origen` hasta `destino`
 * (alternativa visual limpia a los tubos continuos).
 */
export function crearFlujoObjetosArco({
  origen = new THREE.Vector3(-2, 0.6, 0),
  destino = new THREE.Vector3(0, 1.0, 0),
  alturaArco = 2.0,
  colorAcento = 0x3b82f6,
  cantidad = 5,
  velocidad = 0.42,
  nombre = 'flujo_objetos_arco',
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = nombre;

  const medio = origen.clone().lerp(destino, 0.5);
  medio.y = Math.max(origen.y, destino.y) + alturaArco;
  const curva = new THREE.QuadraticBezierCurve3(origen.clone(), medio, destino.clone());

  const matBase = crearMaterialToon(0xfdfbf7);
  const matBanda = crearMaterialToon(colorAcento);
  const items = [];

  for (let i = 0; i < cantidad; i++) {
    const pieza = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.24), matBase);
    cuerpo.castShadow = true;
    agregarAristasNegras(cuerpo, { anguloUmbral: 26 });
    pieza.add(cuerpo);

    const banda = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.036, 0.065), matBanda);
    banda.position.z = -0.04;
    pieza.add(banda);

    grupo.add(pieza);
    items.push({ malla: pieza, fase: i / cantidad });
  }

  function actualizar(tGlobal) {
    for (const it of items) {
      const u = (tGlobal * velocidad + it.fase) % 1.0;
      const pos = curva.getPoint(u);
      const tang = curva.getTangent(u);
      it.malla.position.copy(pos);
      it.malla.rotation.set(
        Math.sin(u * Math.PI) * 0.35,
        Math.atan2(tang.x, tang.z),
        Math.sin(tGlobal * 3.0 + it.fase * 6.28) * 0.14
      );
      const esc = u < 0.12 ? u / 0.12 : u > 0.88 ? (1 - u) / 0.12 : 1.0;
      it.malla.scale.setScalar(Math.max(0.05, esc));
    }
  }

  return { grupo, actualizar };
}
