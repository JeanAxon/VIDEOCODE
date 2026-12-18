import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';

/**
 * Catálogo oficial de los 7 candidatos a la Alcaldía de Catamayo 2026
 * con sus colores distintivos y rutas de caricaturas cel-shaded verificadas.
 */
export const DATOS_CANDIDATOS = {
  armando_figueroa: {
    id: 'armando_figueroa',
    nombre: 'ARMANDO FIGUEROA',
    nombreCorto: 'FIGUEROA',
    lista: 'ADN · LISTA 7',
    colorTraje: 0x1e2c4a,
    colorCorbata: 0x8b1e3f,
    colorAcento: 0x6d28d9,
    colorPiel: 0xe3a982,
    esMujer: false,
    rutaRetrato: new URL('../assets/personajes/armando_figueroa.png', import.meta.url).href,
    rutaRisa: new URL('../assets/personajes/armando_figueroa_risa.png', import.meta.url).href,
    rutaLlanto: new URL('../assets/personajes/armando_figueroa_llanto.png', import.meta.url).href,
  },
  rommel_duran: {
    id: 'rommel_duran',
    nombre: 'ROMMEL DURÁN',
    nombreCorto: 'DURÁN',
    lista: 'CATAMAYO UNIDO · 107',
    colorTraje: 0x1a263f,
    colorCorbata: 0x64748b,
    colorAcento: 0xf2b705,
    colorPiel: 0xe0a278,
    esMujer: false,
    rutaRetrato: new URL('../assets/personajes/rommel_duran.png', import.meta.url).href,
    rutaRisa: new URL('../assets/personajes/rommel_duran_risa.png', import.meta.url).href,
    rutaLlanto: new URL('../assets/personajes/rommel_duran_llanto.png', import.meta.url).href,
  },
  juan_altamirano: {
    id: 'juan_altamirano',
    nombre: 'JUAN ALTAMIRANO',
    nombreCorto: 'ALTAMIRANO',
    lista: 'ALIANZA ARE · CD · PID',
    colorTraje: 0x1f3052,
    colorCorbata: 0x94a3b8,
    colorAcento: 0x16a34a,
    colorPiel: 0xf0be9c,
    esMujer: false,
    rutaRetrato: new URL('../assets/personajes/juan_altamirano.png', import.meta.url).href,
    rutaRisa: new URL('../assets/personajes/juan_altamirano_risa.png', import.meta.url).href,
    rutaLlanto: new URL('../assets/personajes/juan_altamirano_llanto.png', import.meta.url).href,
  },
  nora_arias: {
    id: 'nora_arias',
    nombre: 'NORA ARIAS',
    nombreCorto: 'N. ARIAS',
    lista: 'ALIANZA APLA · ID · PK',
    colorTraje: 0x1f2f54,
    colorCorbata: 0xea580c,
    colorAcento: 0xea580c,
    colorPiel: 0xebba99,
    esMujer: true,
    rutaRetrato: new URL('../assets/personajes/nora_arias.png', import.meta.url).href,
  },
  julio_pena: {
    id: 'julio_pena',
    nombre: 'JULIO PEÑA',
    nombreCorto: 'J. PEÑA',
    lista: 'UNIDAD POPULAR · 2',
    colorTraje: 0x1d273b,
    colorCorbata: 0xdc2626,
    colorAcento: 0xdc2626,
    colorPiel: 0xde9e75,
    esMujer: false,
    rutaRetrato: new URL('../assets/personajes/julio_pena.png', import.meta.url).href,
  },
  guadalupe_herrera: {
    id: 'guadalupe_herrera',
    nombre: 'GUADALUPE HERRERA',
    nombreCorto: 'G. HERRERA',
    lista: 'PSC · LISTA 6',
    colorTraje: 0x1d4ed8,
    colorCorbata: 0xfacc15,
    colorAcento: 0x1d4ed8,
    colorPiel: 0xefbfa0,
    esMujer: true,
    rutaRetrato: new URL('../assets/personajes/guadalupe_herrera.png', import.meta.url).href,
  },
  alondra_calva: {
    id: 'alondra_calva',
    nombre: 'ALONDRA CALVA',
    nombreCorto: 'A. CALVA',
    lista: 'CONVOCATORIA · 62',
    colorTraje: 0x1e293b,
    colorCorbata: 0x0284c7,
    colorAcento: 0x0284c7,
    colorPiel: 0xf6cdb3,
    esMujer: true,
    rutaRetrato: new URL('../assets/personajes/alondra_calva.png', import.meta.url).href,
  },
};

function cargarUnaTextura(cargador, url) {
  if (!url) return Promise.resolve(null);
  return new Promise((resolver) => {
    cargador.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        tex.premultipliedAlpha = false;
        tex.needsUpdate = true;
        resolver(tex);
      },
      undefined,
      () => resolver(null)
    );
  });
}

/**
 * Precarga todas las texturas de retratos (neutral, risa y llanto) en paralelo
 * antes de arrancar el timeline, asegurando render 100% determinista en Playwright.
 */
export async function precargarRetratosCandidatos(ids = Object.keys(DATOS_CANDIDATOS)) {
  const cargador = new THREE.TextureLoader();
  const entradas = await Promise.all(
    ids.map(async (id) => {
      const datos = DATOS_CANDIDATOS[id];
      if (!datos) return [id, null];
      const [neutral, risa, llanto] = await Promise.all([
        cargarUnaTextura(cargador, datos.rutaRetrato),
        cargarUnaTextura(cargador, datos.rutaRisa),
        cargarUnaTextura(cargador, datos.rutaLlanto),
      ]);
      return [id, { neutral, risa: risa || neutral, llanto: llanto || neutral }];
    })
  );
  return Object.fromEntries(entradas);
}

/**
 * Crea un personaje candidato 3D cel-shaded articulado con pies en y = 0,
 * combinando cuerpo 3D toon (interfaz inspirada en @libreria/personajeBailando.js)
 * con su caricatura cel-shaded de rostro real integrada limpiamente en la cabeza.
 *
 * @param {string} idCandidato Clave en DATOS_CANDIDATOS
 * @param {object} [opciones]
 * @param {number} [opciones.escala=1.0]
 * @param {THREE.Texture|null} [opciones.texturaRetrato=null]
 * @returns {{ grupo: THREE.Group, datos: object, actualizar: (tLocal: number, estado?: string) => void }}
 */
export function crearPersonajeCandidato(
  idCandidato,
  { escala = 1.0, texturaRetrato = null } = {}
) {
  const datos = DATOS_CANDIDATOS[idCandidato] || DATOS_CANDIDATOS.rommel_duran;

  const grupo = new THREE.Group();
  grupo.name = `candidato_${datos.id}`;
  grupo.scale.setScalar(escala);

  // Materiales toon 3 bandas
  const matTraje = crearMaterialToon(datos.colorTraje);
  const matPantalon = crearMaterialToon(0x182030);
  const matCamisa = crearMaterialToon(0xf7f8fa);
  const matCorbata = crearMaterialToon(datos.colorCorbata);
  const matAcento = crearMaterialToon(datos.colorAcento);
  const matPiel = crearMaterialToon(datos.colorPiel);
  const matZapato = crearMaterialToon(0x1a1c22);
  const matSuela = crearMaterialToon(0xd8dde3);

  // Pivote raíz de movimiento corporal (rebote / respiración)
  const pivoteCuerpo = new THREE.Group();
  pivoteCuerpo.name = 'pivote_cuerpo';
  grupo.add(pivoteCuerpo);

  // --- CADERA ---
  const pivoteCadera = new THREE.Group();
  pivoteCadera.name = 'pivote_cadera';
  pivoteCadera.position.set(0, 0.56, 0);
  pivoteCuerpo.add(pivoteCadera);

  const caderaMalla = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.21),
    datos.esMujer ? matTraje : matPantalon
  );
  caderaMalla.position.y = 0.02;
  caderaMalla.castShadow = true;
  caderaMalla.receiveShadow = true;
  agregarAristasNegras(caderaMalla, { anguloUmbral: 26 });
  pivoteCadera.add(caderaMalla);

  // --- TORSO (Saco + Camisa + Corbata/Pañuelo + Pin de color) ---
  const pivoteTorso = new THREE.Group();
  pivoteTorso.name = 'pivote_torso';
  pivoteTorso.position.set(0, 0.10, 0);
  pivoteCadera.add(pivoteTorso);

  const anchoTorso = datos.esMujer ? 0.34 : 0.38;
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(anchoTorso, 0.38, 0.22),
    matTraje
  );
  torso.position.y = 0.19;
  torso.castShadow = true;
  torso.receiveShadow = true;
  agregarAristasNegras(torso, { anguloUmbral: 26 });
  pivoteTorso.add(torso);

  // Pechera blanca de camisa/blusa
  const camisa = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.27, 0.02),
    matCamisa
  );
  camisa.position.set(0, 0.24, 0.112);
  agregarAristasNegras(camisa, { anguloUmbral: 28, opacidad: 0.6 });
  pivoteTorso.add(camisa);

  // Corbata (hombres) o detalle de solapa/pin (mujeres)
  if (!datos.esMujer) {
    const corbata = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.23, 0.024),
      matCorbata
    );
    corbata.position.set(0, 0.22, 0.122);
    agregarAristasNegras(corbata, { anguloUmbral: 28, opacidad: 0.7 });
    pivoteTorso.add(corbata);
  }

  // Pin / distintivo de color de lista en la solapa izquierda
  const pinLista = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.022, 16),
    matAcento
  );
  pinLista.rotation.x = Math.PI / 2;
  pinLista.position.set(0.11, 0.27, 0.116);
  agregarAristasNegras(pinLista, { anguloUmbral: 28 });
  pivoteTorso.add(pinLista);

  // Cinturón / franja de acento sutil
  const cinturon = new THREE.Mesh(
    new THREE.BoxGeometry(anchoTorso + 0.01, 0.045, 0.23),
    matAcento
  );
  cinturon.position.set(0, 0.02, 0);
  agregarAristasNegras(cinturon, { anguloUmbral: 28 });
  pivoteTorso.add(cinturon);

  /**
 * Traza la silueta poligonal exacta (64 rayos polares desde el centro) del canal alfa
 * de una textura PNG para construir un oclusor 3D que sigue el contorno real de la cabeza
 * y el cabello (SIN ningún círculo ni óvalo detrás), bloqueando al 100% las líneas Sobel del fondo.
 */
const cacheSiluetas = new Map();

function crearGeometriaSiluetaExacta(tex, tamCabeza) {
  const clave = tex?.image?.src || tex?.uuid || 'default';
  if (cacheSiluetas.has(clave)) return cacheSiluetas.get(clave);

  const img = tex?.image;
  if (!img || !img.width || !img.height) {
    const fallback = new THREE.PlaneGeometry(tamCabeza * 0.52, tamCabeza * 0.62);
    return fallback;
  }

  const w = 128;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx2d = cv.getContext('2d', { willReadFrequently: true });
  ctx2d.clearRect(0, 0, w, h);
  ctx2d.drawImage(img, 0, 0, w, h);
  const data = ctx2d.getImageData(0, 0, w, h).data;

  // Calcular centroide de píxeles opacos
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

  // 72 rayos polares encontrando el borde más externo opaco en cada dirección
  const N = 72;
  const radios = new Float32Array(N);
  const maxR = Math.hypot(w, h) * 0.55;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    let rEncontrado = 4;
    for (let r = maxR; r >= 2; r -= 1.0) {
      const px = Math.round(cx + dx * r);
      const py = Math.round(cy + dy * r);
      if (px >= 0 && px < w && py >= 0 && py < h) {
        if (data[(py * w + px) * 4 + 3] > 140) {
          // Retroceder 2.5 px hacia adentro para quedar 100% oculto tras el borde negro de la caricatura
          rEncontrado = Math.max(2, r - 2.5);
          break;
        }
      }
    }
    radios[i] = rEncontrado;
  }

  // Suavizado ligero de 3 puntos para eliminar dientes de sierra
  const radiosSuaves = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const prev = radios[(i - 1 + N) % N];
    const curr = radios[i];
    const next = radios[(i + 1) % N];
    radiosSuaves[i] = prev * 0.25 + curr * 0.5 + next * 0.25;
  }

  const shape = new THREE.Shape();
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2;
    const px = cx + Math.cos(ang) * radiosSuaves[i];
    const py = cy + Math.sin(ang) * radiosSuaves[i];
    // Mapear de píxeles [0..w, 0..h] a coordenadas locales del plano [-tam/2..+tam/2]
    const lx = (px / w - 0.5) * tamCabeza;
    const ly = (0.5 - py / h) * tamCabeza;
    if (i === 0) shape.moveTo(lx, ly);
    else shape.lineTo(lx, ly);
  }
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape);
  cacheSiluetas.set(clave, geo);
  return geo;
}
  const pivoteCabeza = new THREE.Group();
  pivoteCabeza.name = 'pivote_cabeza';
  pivoteCabeza.position.set(0, 0.39, 0);
  pivoteTorso.add(pivoteCabeza);

  // Normalizar paquete de expresiones { neutral, risa, llanto }
  let paqueteTex = null;
  if (texturaRetrato && texturaRetrato.neutral) {
    paqueteTex = texturaRetrato;
  } else if (texturaRetrato) {
    paqueteTex = { neutral: texturaRetrato, risa: texturaRetrato, llanto: texturaRetrato };
  } else {
    const tex = new THREE.TextureLoader().load(datos.rutaRetrato);
    tex.colorSpace = THREE.SRGBColorSpace;
    paqueteTex = { neutral: tex, risa: tex, llanto: tex };
  }

  const tamCabeza = 0.72;

  // Oclusor 3D con la SILUETA EXACTA del rostro y cabello (SIN círculo ni óvalo detrás).
  // Participa en el depth/normal pass de Sobel para bloquear al 100% las líneas del fondo
  // mientras queda completamente oculto detrás del retrato PNG.
  const geoSilueta = crearGeometriaSiluetaExacta(paqueteTex.neutral, tamCabeza);
  const oclusorSilueta = new THREE.Mesh(
    geoSilueta,
    new THREE.MeshBasicMaterial({ color: 0x141414, side: THREE.DoubleSide })
  );
  oclusorSilueta.name = 'oclusor_silueta_rostro';
  oclusorSilueta.position.set(0, tamCabeza * 0.45, -0.004);
  oclusorSilueta.castShadow = true;
  pivoteCabeza.add(oclusorSilueta);

  // Caricatura cel-shaded real montada directamente al frente (sin fondo ni círculo)
  const matRetrato = new THREE.MeshBasicMaterial({
    map: paqueteTex.neutral,
    transparent: true,
    alphaTest: 0.45,
    depthWrite: true,
    side: THREE.DoubleSide,
  });
  const placaRetrato = new THREE.Mesh(
    new THREE.PlaneGeometry(tamCabeza, tamCabeza),
    matRetrato
  );
  placaRetrato.name = 'retrato_candidato';
  placaRetrato.userData.sinContorno = true;
  placaRetrato.position.set(0, tamCabeza * 0.45, 0.004);
  placaRetrato.castShadow = false;
  pivoteCabeza.add(placaRetrato);

  // --- BRAZOS ARTICULADOS (Hombro -> Codo -> Mano) ---
  function crearBrazo(signoX) {
    const hombro = new THREE.Group();
    hombro.name = signoX < 0 ? 'pivote_hombro_izq' : 'pivote_hombro_der';
    hombro.position.set(signoX * (anchoTorso / 2 + 0.045), 0.33, 0);

    const esferaHombro = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 10, 8),
      matTraje
    );
    hombro.add(esferaHombro);

    const brazoSup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.044, 0.21, 10),
      matTraje
    );
    brazoSup.position.y = -0.105;
    brazoSup.castShadow = true;
    agregarAristasNegras(brazoSup, { anguloUmbral: 32, opacidad: 0.5 });
    hombro.add(brazoSup);

    const codo = new THREE.Group();
    codo.name = signoX < 0 ? 'pivote_codo_izq' : 'pivote_codo_der';
    codo.position.set(0, -0.21, 0);
    hombro.add(codo);

    const antebrazo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.036, 0.19, 10),
      matTraje
    );
    antebrazo.position.y = -0.095;
    antebrazo.castShadow = true;
    agregarAristasNegras(antebrazo, { anguloUmbral: 32, opacidad: 0.5 });
    codo.add(antebrazo);

    const puno = new THREE.Mesh(
      new THREE.CylinderGeometry(0.037, 0.035, 0.035, 10),
      matCamisa
    );
    puno.position.y = -0.19;
    codo.add(puno);

    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), matPiel);
    mano.position.y = -0.22;
    mano.castShadow = true;
    codo.add(mano);

    pivoteTorso.add(hombro);
    return { hombro, codo };
  }

  const brazoIzq = crearBrazo(-1);
  const brazoDer = crearBrazo(1);

  // --- PIERNAS ARTICULADAS (Cadera -> Rodilla -> Zapato apoyado en y = 0) ---
  function crearPierna(signoX) {
    const cadera = new THREE.Group();
    cadera.name = signoX < 0 ? 'pivote_cadera_izq' : 'pivote_cadera_der';
    cadera.position.set(signoX * 0.092, -0.04, 0);

    const muslo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.052, 0.24, 10),
      matPantalon
    );
    muslo.position.y = -0.12;
    muslo.castShadow = true;
    agregarAristasNegras(muslo, { anguloUmbral: 32, opacidad: 0.45 });
    cadera.add(muslo);

    const rodilla = new THREE.Group();
    rodilla.name = signoX < 0 ? 'pivote_rodilla_izq' : 'pivote_rodilla_der';
    rodilla.position.set(0, -0.24, 0);
    cadera.add(rodilla);

    const pantorrilla = new THREE.Mesh(
      new THREE.CylinderGeometry(0.050, 0.042, 0.22, 10),
      matPantalon
    );
    pantorrilla.position.y = -0.11;
    pantorrilla.castShadow = true;
    rodilla.add(pantorrilla);

    const zapato = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.065, 0.17),
      matZapato
    );
    zapato.position.set(0, -0.24, 0.034);
    zapato.castShadow = true;
    agregarAristasNegras(zapato, { anguloUmbral: 26 });
    rodilla.add(zapato);

    const suela = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.018, 0.175),
      matSuela
    );
    suela.position.set(0, -0.272, 0.034);
    rodilla.add(suela);

    pivoteCadera.add(cadera);
    return { cadera, rodilla };
  }

  const piernaIzq = crearPierna(-1);
  const piernaDer = crearPierna(1);

  /**
   * Actualiza la animación corporal y la expresión facial (neutral / risa / llanto)
   * de forma 100% determinista según el estado narrativo.
   * @param {number} tLocal Tiempo local en segundos
   * @param {'neutral'|'saludo'|'lider'|'tension'|'subiendo'} [estado='neutral']
   * @param {'auto'|'neutral'|'risa'|'llanto'} [emocion='auto']
   */
  function actualizar(tLocal, estado = 'neutral', emocion = 'auto') {
    const pulso = tLocal * Math.PI * 2.0;

    // Selección automática de emoción facial: lider -> risa, tension -> llanto
    const emoEfectiva =
      emocion === 'auto'
        ? estado === 'lider'
          ? 'risa'
          : estado === 'tension'
          ? 'llanto'
          : 'neutral'
        : emocion;
    const texDeseada =
      emoEfectiva === 'risa'
        ? paqueteTex.risa
        : emoEfectiva === 'llanto'
        ? paqueteTex.llanto
        : paqueteTex.neutral;
    if (matRetrato.map !== texDeseada) {
      matRetrato.map = texDeseada;
      matRetrato.needsUpdate = true;
    }

    // Reset base
    pivoteCuerpo.position.set(0, 0, 0);
    pivoteCadera.rotation.set(0, 0, 0);
    pivoteTorso.rotation.set(0, 0, 0);
    pivoteCabeza.rotation.set(0, 0, 0);
    piernaIzq.cadera.rotation.set(0, 0, 0);
    piernaIzq.rodilla.rotation.set(0, 0, 0);
    piernaDer.cadera.rotation.set(0, 0, 0);
    piernaDer.rodilla.rotation.set(0, 0, 0);

    if (estado === 'lider') {
      // Celebración triunfal enérgica
      const rebote = Math.abs(Math.sin(pulso * 1.4));
      pivoteCuerpo.position.y = rebote * 0.075;
      pivoteTorso.rotation.z = Math.sin(pulso * 0.7) * 0.06;
      pivoteCabeza.rotation.z = Math.sin(pulso * 0.7 + 0.4) * 0.07;

      brazoIzq.hombro.rotation.set(-0.2, 0, -(2.35 + 0.22 * Math.sin(pulso * 1.4)));
      brazoIzq.codo.rotation.set(-0.35, 0, -0.25);
      brazoDer.hombro.rotation.set(-0.2, 0, 2.35 + 0.22 * Math.sin(pulso * 1.4 + 0.5));
      brazoDer.codo.rotation.set(-0.35, 0, 0.25);
    } else if (estado === 'saludo') {
      // Saludo amable con brazo derecho arriba
      pivoteCuerpo.position.y = Math.sin(pulso * 0.9) * 0.018;
      pivoteCabeza.rotation.z = Math.sin(pulso * 0.6) * 0.05;

      brazoIzq.hombro.rotation.set(0.08, 0, -0.18);
      brazoIzq.codo.rotation.set(-0.22, 0, 0);

      brazoDer.hombro.rotation.set(-0.22, 0, 2.2 + 0.28 * Math.sin(pulso * 1.8));
      brazoDer.codo.rotation.set(-0.32, 0, 0.35 + 0.2 * Math.sin(pulso * 1.8));
    } else if (estado === 'tension') {
      // Postura frenada / presión de antivoto
      const temblor = Math.sin(pulso * 2.2) * 0.025;
      pivoteCuerpo.position.y = -0.035;
      pivoteTorso.rotation.x = 0.08;
      pivoteCabeza.rotation.z = temblor;

      brazoIzq.hombro.rotation.set(-0.25, 0, -0.55);
      brazoIzq.codo.rotation.set(-0.85, 0, 0.35);
      brazoDer.hombro.rotation.set(-0.25, 0, 0.55);
      brazoDer.codo.rotation.set(-0.85, 0, -0.35);

      piernaIzq.cadera.rotation.x = -0.15;
      piernaIzq.rodilla.rotation.x = 0.30;
      piernaDer.cadera.rotation.x = -0.15;
      piernaDer.rodilla.rotation.x = 0.30;
    } else if (estado === 'subiendo') {
      // Impulso dinámico ascendente
      pivoteCuerpo.position.y = Math.abs(Math.sin(pulso * 1.6)) * 0.05;
      pivoteTorso.rotation.x = -0.06;
      pivoteCabeza.rotation.z = Math.sin(pulso * 0.8) * 0.04;

      brazoIzq.hombro.rotation.set(-0.3, 0, -1.35);
      brazoIzq.codo.rotation.set(-0.6, 0, -0.2);
      brazoDer.hombro.rotation.set(-0.3, 0, 1.35);
      brazoDer.codo.rotation.set(-0.6, 0, 0.2);
    } else {
      // Neutral vivo (respiración sutil y micro-gesto)
      pivoteCuerpo.position.y = Math.sin(pulso * 0.7) * 0.014;
      pivoteTorso.rotation.y = Math.sin(pulso * 0.45) * 0.06;
      pivoteCabeza.rotation.z = Math.sin(pulso * 0.55) * 0.035;

      brazoIzq.hombro.rotation.set(0.06, 0, -0.18 - 0.05 * Math.sin(pulso * 0.7));
      brazoIzq.codo.rotation.set(-0.24, 0, 0);
      brazoDer.hombro.rotation.set(0.06, 0, 0.18 + 0.05 * Math.sin(pulso * 0.7));
      brazoDer.codo.rotation.set(-0.24, 0, 0);
    }
  }

  actualizar(0, 'neutral');

  return {
    grupo,
    datos,
    actualizar,
  };
}
