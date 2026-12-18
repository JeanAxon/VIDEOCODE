// Utilería 3D cel-shaded determinista para papeleta_cpccs_2026.
// Todos los objetos apoyan limpiamente en y = 0, sin traspasos y con cuarta pared abierta.
import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
  crearAleatorio,
  PALETA,
} from '@motor/materiales.js';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import {
  crearBarraDatos3D,
  crearFlujoObjetosArco,
} from '@libreria/graficosDatos.js';
import { crearTexturaMadera } from '@libreria/madera.js';

const FUENTE = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", sans-serif';

function crearTexturaEtiqueta({
  ancho = 512,
  alto = 256,
  fondo = '#ffffff',
  borde = '#141414',
  colorCabecera = null,
  textoCabecera = '',
  textoPrincipal = '',
  textoSecundario = '',
  colorTexto = '#161616',
  tamPrincipal = 58,
  tamSecundario = 30,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const c = canvas.getContext('2d');

  c.fillStyle = fondo;
  c.fillRect(0, 0, ancho, alto);

  if (colorCabecera) {
    c.fillStyle = colorCabecera;
    c.fillRect(0, 0, ancho, alto * 0.28);
    if (textoCabecera) {
      c.fillStyle = '#ffffff';
      c.font = `900 ${Math.round(alto * 0.13)}px ${FUENTE}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(textoCabecera, ancho / 2, alto * 0.145);
    }
  }

  c.strokeStyle = borde;
  c.lineWidth = 10;
  c.strokeRect(5, 5, ancho - 10, alto - 10);

  const centroY = colorCabecera ? alto * 0.6 : alto * 0.46;
  c.fillStyle = colorTexto;
  c.font = `900 ${tamPrincipal}px ${FUENTE}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(textoPrincipal, ancho / 2, textoSecundario ? centroY - 18 : centroY);

  if (textoSecundario) {
    c.fillStyle = '#475569';
    c.font = `800 ${tamSecundario}px ${FUENTE}`;
    c.fillText(textoSecundario, ancho / 2, centroY + 34);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Diorama base electoral claro y mate (cuarta pared siempre abierta).
 */
export function crearDioramaElectoral() {
  const grupo = new THREE.Group();
  grupo.name = 'diorama_electoral';

  // Suelo amplio pastel cálido (coherente con la papeleta naranja) sin contornos Sobel ruidosos
  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    crearMaterialToon(0xf4d2ae)
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = 0;
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  // Plataforma circular central elevada ligeramente (y = 0..0.06)
  const tarima = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.65, 0.08, 48),
    crearMaterialToon(0xfde8d0)
  );
  tarima.position.y = 0.04;
  tarima.receiveShadow = true;
  agregarAristasNegras(tarima, { anguloUmbral: 32, opacidad: 0.45 });
  grupo.add(tarima);

  // Aro naranja institucional discreto alrededor de la tarima
  const aro = new THREE.Mesh(
    new THREE.TorusGeometry(3.52, 0.045, 10, 48),
    crearMaterialToon(0xf97316)
  );
  aro.rotation.x = Math.PI / 2;
  aro.position.y = 0.085;
  grupo.add(aro);

  return { grupo, tarima, aro, suelo };
}

/**
 * 2. Urna electoral 3D cel-shaded con ranura superior y frente CPCCS.
 */
export function crearUrnaElectoral() {
  const grupo = new THREE.Group();
  grupo.name = 'urna_electoral';

  const ancho = 2.05;
  const alto = 1.65;
  const prof = 1.55;

  const cuerpo = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, alto, prof),
    crearMaterialToon(0xf8fafc)
  );
  cuerpo.position.y = alto / 2 + 0.08;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 26 });
  grupo.add(cuerpo);

  // Tapa naranja institucional
  const tapa = new THREE.Mesh(
    new THREE.BoxGeometry(ancho + 0.16, 0.16, prof + 0.16),
    crearMaterialToon(0xea580c)
  );
  tapa.position.y = alto + 0.16;
  tapa.castShadow = true;
  tapa.receiveShadow = true;
  agregarAristasNegras(tapa, { anguloUmbral: 26 });
  grupo.add(tapa);

  // Ranura negra superior
  const ranura = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.05, 0.12),
    crearMaterialToon(0x141414)
  );
  ranura.position.y = alto + 0.235;
  grupo.add(ranura);

  // Placa frontal "CPCCS 2026"
  const texPlaca = crearTexturaEtiqueta({
    ancho: 512,
    alto: 256,
    fondo: '#fff7ed',
    colorCabecera: '#ea580c',
    textoCabecera: 'ELECCIONES 2026',
    textoPrincipal: 'CPCCS',
    textoSecundario: 'PUEBLOS Y NACIONALIDADES',
    tamPrincipal: 64,
    tamSecundario: 24,
  });
  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.78),
    new THREE.MeshBasicMaterial({ map: texPlaca })
  );
  placa.position.set(0, 0.96, prof / 2 + 0.012);
  grupo.add(placa);

  return { grupo, alturaTapa: alto + 0.24 };
}

/**
 * 3. Papeleta naranja 3D con textura CPCCS y marca X opcional.
 */
export function crearPapeleta3D() {
  const grupo = new THREE.Group();
  grupo.name = 'papeleta_naranja_3d';

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const c = canvas.getContext('2d');

  // Fondo naranja pastel papel
  c.fillStyle = '#f8d5bd';
  c.fillRect(0, 0, 512, 384);

  // Cabecera naranja fuerte
  c.fillStyle = '#ea580c';
  c.fillRect(0, 0, 512, 76);
  c.fillStyle = '#ffffff';
  c.font = `900 28px ${FUENTE}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('CPCCS · PUEBLOS Y NACIONALIDADES', 256, 38);

  // Subtítulo
  c.fillStyle = '#ffffff';
  c.fillRect(30, 88, 452, 34);
  c.strokeStyle = '#141414';
  c.lineWidth = 3;
  c.strokeRect(30, 88, 452, 34);
  c.fillStyle = '#141414';
  c.font = `800 18px ${FUENTE}`;
  c.fillText('SE ELIGE UN (1) REPRESENTANTE', 256, 106);

  // Única casilla centrada P1
  c.fillStyle = '#ffffff';
  c.fillRect(190, 146, 132, 198);
  c.strokeStyle = '#141414';
  c.lineWidth = 4;
  c.strokeRect(190, 146, 132, 198);

  c.fillStyle = '#141414';
  c.font = `900 24px ${FUENTE}`;
  c.fillText('P1', 256, 170);

  // Silueta busto estilizada
  c.fillStyle = '#fed7aa';
  c.fillRect(212, 186, 88, 86);
  c.fillStyle = '#9a3412';
  c.beginPath();
  c.arc(256, 218, 22, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(256, 266, 30, 18, 0, Math.PI, 0);
  c.fill();

  c.fillStyle = '#141414';
  c.font = `800 14px ${FUENTE}`;
  c.fillText('MARTHA TOAPANTA', 256, 294);
  c.strokeRect(232, 310, 48, 20);

  c.strokeStyle = '#141414';
  c.lineWidth = 8;
  c.strokeRect(4, 4, 504, 376);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const hoja = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.56, 0.045),
    [
      crearMaterialToon(0xea580c),
      crearMaterialToon(0xea580c),
      crearMaterialToon(0xea580c),
      crearMaterialToon(0xea580c),
      new THREE.MeshBasicMaterial({ map: tex }),
      crearMaterialToon(0xf8d5bd),
    ]
  );
  hoja.castShadow = true;
  agregarAristasNegras(hoja, { anguloUmbral: 30 });
  grupo.add(hoja);

  // Cruz roja de "NULO" opcional encima
  const cruzGrupo = new THREE.Group();
  const matRojo = crearMaterialToon(0xe5392e);
  const barra1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.04), matRojo);
  barra1.rotation.z = Math.PI / 4;
  const barra2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.04), matRojo);
  barra2.rotation.z = -Math.PI / 4;
  cruzGrupo.add(barra1, barra2);
  cruzGrupo.position.z = 0.045;
  cruzGrupo.visible = false;
  grupo.add(cruzGrupo);

  return { grupo, hoja, cruzGrupo };
}

/**
 * 4. Sello gigante 3D ("TRAMPA" o "NULO") con mango de madera.
 */
export function crearSelloGigante({ texto = 'TRAMPA', colorHex = 0xe5392e } = {}) {
  const grupo = new THREE.Group();
  grupo.name = `sello_${texto.toLowerCase()}`;

  const texMadera = crearTexturaMadera({ semilla: 88, ancho: 256, alto: 256 });
  const matMadera = crearMaterialToon(PALETA.maderaMedia, texMadera);
  const matBase = crearMaterialToon(colorHex);

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.34, 0.96), matBase);
  base.position.y = 0.17;
  base.castShadow = true;
  agregarAristasNegras(base, { anguloUmbral: 26 });
  grupo.add(base);

  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.62, 16), matMadera);
  cuello.position.y = 0.64;
  cuello.castShadow = true;
  grupo.add(cuello);

  const perilla = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), matMadera);
  perilla.position.y = 1.05;
  perilla.castShadow = true;
  grupo.add(perilla);

  const texFrente = crearTexturaEtiqueta({
    ancho: 512,
    alto: 128,
    fondo: `#${colorHex.toString(16).padStart(6, '0')}`,
    borde: '#141414',
    textoPrincipal: texto,
    colorTexto: '#ffffff',
    tamPrincipal: 64,
  });
  const frente = new THREE.Mesh(
    new THREE.PlaneGeometry(2.05, 0.3),
    new THREE.MeshBasicMaterial({ map: texFrente })
  );
  frente.position.set(0, 0.17, 0.49);
  grupo.add(frente);

  return { grupo };
}

/**
 * 5. Matriz 3D de 40 postulantes entrando al filtro legal del CNE (39 caen, 1 sobrevive).
 */
export function crearMatriz40Postulantes() {
  const grupo = new THREE.Group();
  grupo.name = 'matriz_40_postulantes';

  // Marco del filtro CNE al fondo
  const arcoIzq = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 2.5, 0.28),
    crearMaterialToon(0x1e3a8a)
  );
  arcoIzq.position.set(-2.3, 1.33, -1.6);
  agregarAristasNegras(arcoIzq);
  grupo.add(arcoIzq);

  const arcoDer = arcoIzq.clone();
  arcoDer.position.x = 2.3;
  grupo.add(arcoDer);

  const dintel = new THREE.Mesh(
    new THREE.BoxGeometry(4.84, 0.56, 0.32),
    crearMaterialToon(0x1e3a8a)
  );
  dintel.position.set(0, 2.75, -1.6);
  agregarAristasNegras(dintel);
  grupo.add(dintel);

  const texDintel = crearTexturaEtiqueta({
    ancho: 512,
    alto: 96,
    fondo: '#1e3a8a',
    borde: '#141414',
    textoPrincipal: 'FILTRO LEGAL CNE',
    colorTexto: '#ffffff',
    tamPrincipal: 40,
  });
  const placaDintel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.48),
    new THREE.MeshBasicMaterial({ map: texDintel })
  );
  placaDintel.position.set(0, 2.75, -1.43);
  grupo.add(placaDintel);

  // 40 fichas (8 columnas x 5 filas)
  const rng = crearAleatorio(2026);
  const fichas = [];
  const geoFicha = new THREE.BoxGeometry(0.36, 0.5, 0.18);
  const indiceSobreviviente = 19; // Centro-frente (fila 2, col 3)

  for (let i = 0; i < 40; i++) {
    const fila = Math.floor(i / 8);
    const col = i % 8;
    const xBase = (col - 3.5) * 0.52;
    const zBase = (fila - 2) * 0.52 + 0.15;
    const esGanadora = i === indiceSobreviviente;

    const mat = crearMaterialToon(esGanadora ? 0xf97316 : 0x60a5fa);
    const malla = new THREE.Mesh(geoFicha, mat);
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 28, opacidad: 0.7 });
    grupo.add(malla);

    // Orden determinista de caída para las 39 descalificadas
    const retrasoCaida = rng() * 0.34;
    const dirX = (col - 3.5) * 0.14 + (rng() - 0.5) * 0.18;
    const rotCaida = (rng() - 0.5) * 1.4;

    fichas.push({
      malla,
      mat,
      xBase,
      zBase,
      esGanadora,
      retrasoCaida,
      dirX,
      rotCaida,
    });
  }

  function actualizar(progreso) {
    // 0.00..0.28: aparecen las 40 fichas en orden
    // 0.28..0.72: 39 fichas se tornan gris/rojo y caen abatidas
    // 0.72..1.00: la única ficha naranja se eleva, crece y se centra al frente
    const pFinal = progresoTramo(progreso, 0.72, 0.96, easing.easeOutBack);

    for (let i = 0; i < fichas.length; i++) {
      const f = fichas[i];
      const pEnt = progresoTramo(progreso, (i % 8) * 0.015, 0.22 + (i % 8) * 0.015, easing.easeOutBack);

      if (f.esGanadora) {
        f.mat.color.setHex(0xf97316);
        const x = mezclar(f.xBase, 0, pFinal);
        const z = mezclar(f.zBase, 0.65, pFinal);
        const y = 0.33 + mezclar(0, 0.55, pFinal);
        const esc = Math.max(0.001, pEnt) * mezclar(1.0, 2.05, pFinal);
        f.malla.position.set(x, y, z);
        f.malla.rotation.set(0, pFinal * 0.28, 0);
        f.malla.scale.setScalar(esc);
      } else {
        const inicioCaida = 0.28 + f.retrasoCaida;
        const pCaida = progresoTramo(progreso, inicioCaida, inicioCaida + 0.22, easing.easeInOutCubic);

        if (pCaida > 0.05) {
          f.mat.color.setHex(pCaida < 0.45 ? 0xe5392e : 0x94a3b8);
        } else {
          f.mat.color.setHex(0x60a5fa);
        }

        const x = f.xBase + f.dirX * pCaida;
        const y = mezclar(0.33, 0.14, pCaida);
        const z = f.zBase + pCaida * 0.12;
        const esc = Math.max(0.001, pEnt) * mezclar(1.0, 0.55, pCaida);
        f.malla.position.set(x, y, z);
        f.malla.rotation.set(-Math.PI * 0.48 * pCaida, f.rotCaida * pCaida, 0);
        f.malla.scale.setScalar(esc);
      }
    }
  }

  return { grupo, actualizar };
}

/**
 * 6. Mazo judicial y expediente del Tribunal Contencioso Electoral (TCE).
 */
export function crearMazoTCE() {
  const grupo = new THREE.Group();
  grupo.name = 'mazo_tce';

  const texMadera = crearTexturaMadera({ semilla: 314, ancho: 256, alto: 256 });
  const matMadera = crearMaterialToon(PALETA.maderaOscura, texMadera);
  const matDorado = crearMaterialToon(0xeab308);

  // Expediente / carpeta blanca oficial en el piso (desplazado al frente para cero solape con el mazo)
  const expediente = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.18, 1.75),
    crearMaterialToon(0xf8fafc)
  );
  expediente.position.set(0.15, 0.17, 0.68);
  expediente.castShadow = true;
  expediente.receiveShadow = true;
  agregarAristasNegras(expediente, { anguloUmbral: 28 });
  grupo.add(expediente);

  const texExp = crearTexturaEtiqueta({
    ancho: 512,
    alto: 384,
    fondo: '#ffffff',
    colorCabecera: '#1e293b',
    textoCabecera: 'RESOLUCIÓN TCE',
    textoPrincipal: 'EN FIRME',
    textoSecundario: '1 DE 40 CALIFICADA',
    colorTexto: '#ea580c',
    tamPrincipal: 68,
    tamSecundario: 32,
  });
  const caraExp = new THREE.Mesh(
    new THREE.PlaneGeometry(2.22, 1.66),
    new THREE.MeshBasicMaterial({ map: texExp })
  );
  caraExp.rotation.x = -Math.PI / 2;
  caraExp.position.set(0.15, 0.265, 0.68);
  grupo.add(caraExp);

  // Base circular de golpe (bloque sonoro) detrás del expediente
  const bloque = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.7, 0.22, 24),
    matMadera
  );
  bloque.position.set(-0.95, 0.19, -1.05);
  bloque.castShadow = true;
  agregarAristasNegras(bloque);
  grupo.add(bloque);

  // Pivote del mazo para golpear limpiamente sobre el bloque
  const pivoteMazo = new THREE.Group();
  pivoteMazo.position.set(0.65, 0.45, -1.05);
  grupo.add(pivoteMazo);

  const mango = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 1.65, 14),
    matMadera
  );
  mango.rotation.z = Math.PI / 2;
  mango.position.set(-0.82, 0, 0);
  mango.castShadow = true;
  pivoteMazo.add(mango);

  const cabeza = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.86, 18),
    matMadera
  );
  cabeza.position.set(-1.55, 0, 0);
  cabeza.castShadow = true;
  agregarAristasNegras(cabeza);
  pivoteMazo.add(cabeza);

  const aro1 = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.035, 10, 20), matDorado);
  aro1.rotation.x = Math.PI / 2;
  aro1.position.set(-1.55, 0.28, 0);
  pivoteMazo.add(aro1);

  const aro2 = aro1.clone();
  aro2.position.y = -0.28;
  pivoteMazo.add(aro2);

  function actualizarGolpe(progreso) {
    // 0.0..0.38: levanta el mazo; 0.38..0.52: golpea con fuerza; 0.52..1.0: ligero rebote y reposo
    let angulo = 0.72;
    if (progreso < 0.38) {
      const p = progresoTramo(progreso, 0.0, 0.38, easing.easeOutCubic);
      angulo = mezclar(0.35, 0.95, p);
    } else if (progreso < 0.52) {
      const p = progresoTramo(progreso, 0.38, 0.52, easing.easeInOutCubic);
      angulo = mezclar(0.95, -0.04, p);
    } else {
      const p = progresoTramo(progreso, 0.52, 0.74, easing.easeOutBounce);
      angulo = mezclar(0.18, -0.02, p);
    }
    pivoteMazo.rotation.z = -angulo;
  }

  return { grupo, actualizarGolpe };
}

/**
 * 7. Tres barras comparativas 3D para los 65 calificados del CPCCS (38 / 26 / 1).
 */
export function crearBarrasCPCCS() {
  const grupo = new THREE.Group();
  grupo.name = 'barras_cpccs_65';

  const hombres = crearBarraDatos3D({
    colorHex: 0x2563eb,
    ancho: 1.15,
    profundidad: 0.92,
    nombre: 'barra_hombres',
  });
  hombres.grupo.position.set(-1.55, 0.08, 0);
  grupo.add(hombres.grupo);

  const mujeres = crearBarraDatos3D({
    colorHex: 0x9333ea,
    ancho: 1.15,
    profundidad: 0.92,
    nombre: 'barra_mujeres',
  });
  mujeres.grupo.position.set(0.0, 0.08, 0);
  grupo.add(mujeres.grupo);

  const pueblos = crearBarraDatos3D({
    colorHex: 0xf97316,
    ancho: 1.15,
    profundidad: 0.92,
    nombre: 'barra_pueblos',
  });
  pueblos.grupo.position.set(1.55, 0.08, 0);
  grupo.add(pueblos.grupo);

  return { grupo, hombres, mujeres, pueblos };
}

/**
 * 8. Diplomas 3D (UCE e IAEN) para beat_08.
 */
export function crearDiplomasAcademicos() {
  const grupo = new THREE.Group();
  grupo.name = 'diplomas_academicos';

  function crearPlacaDiploma({ cabecera, titulo, subtitulo, colorCab }) {
    const g = new THREE.Group();
    const tabla = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.5, 0.12),
      crearMaterialToon(0xfefce8)
    );
    tabla.castShadow = true;
    agregarAristasNegras(tabla);
    g.add(tabla);

    const tex = crearTexturaEtiqueta({
      ancho: 512,
      alto: 360,
      fondo: '#fffbeb',
      colorCabecera: colorCab,
      textoCabecera: cabecera,
      textoPrincipal: titulo,
      textoSecundario: subtitulo,
      tamPrincipal: 50,
      tamSecundario: 26,
    });
    const cara = new THREE.Mesh(
      new THREE.PlaneGeometry(2.06, 1.42),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    cara.position.z = 0.065;
    g.add(cara);

    // Sello dorado redondo abajo a la derecha
    const sello = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.04, 20),
      crearMaterialToon(0xeab308)
    );
    sello.rotation.x = Math.PI / 2;
    sello.position.set(0.75, -0.45, 0.08);
    g.add(sello);

    return g;
  }

  const uce = crearPlacaDiploma({
    cabecera: 'UCE · PREGRADO',
    titulo: 'LICENCIADA',
    subtitulo: 'CIENCIAS DE LA EDUCACIÓN',
    colorCab: '#1d4ed8',
  });
  uce.position.set(-1.25, 1.25, 0);
  grupo.add(uce);

  const iaen = crearPlacaDiploma({
    cabecera: 'IAEN · POSGRADO',
    titulo: 'MAGÍSTER',
    subtitulo: 'ESTUDIOS NACIONALES',
    colorCab: '#ea580c',
  });
  iaen.position.set(1.25, 1.25, 0);
  grupo.add(iaen);

  return { grupo, uce, iaen };
}

/**
 * 9. Línea de tiempo 3D de 3 hitos para beat_09 (Exconcejala -> MIES -> Título personal).
 */
export function crearLineaTiempoTrayectoria() {
  const grupo = new THREE.Group();
  grupo.name = 'linea_tiempo_trayectoria';

  const riel = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.12, 0.2),
    crearMaterialToon(0x334155)
  );
  riel.position.set(0, 0.18, -0.6);
  agregarAristasNegras(riel);
  grupo.add(riel);

  const datosHitos = [
    { x: -1.6, color: 0x2563eb, titulo: 'CONCEJALA', sub: 'PEDRO MONCAYO' },
    { x: 0.0, color: 0x0d9488, titulo: 'EXFUNCIONARIA', sub: 'MIES' },
    { x: 1.6, color: 0xf97316, titulo: 'SIN PARTIDO', sub: 'TÍTULO PERSONAL' },
  ];

  const hitos = datosHitos.map((d) => {
    const g = new THREE.Group();
    g.position.set(d.x, 0.08, -0.6);

    const poste = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.85, 14),
      crearMaterialToon(d.color)
    );
    poste.position.y = 0.45;
    poste.castShadow = true;
    g.add(poste);

    const cartel = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.86, 0.12),
      crearMaterialToon(0xffffff)
    );
    cartel.position.y = 1.25;
    cartel.castShadow = true;
    agregarAristasNegras(cartel);
    g.add(cartel);

    const tex = crearTexturaEtiqueta({
      ancho: 384,
      alto: 240,
      fondo: '#ffffff',
      colorCabecera: `#${d.color.toString(16).padStart(6, '0')}`,
      textoCabecera: d.sub,
      textoPrincipal: d.titulo,
      tamPrincipal: 42,
    });
    const cara = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.8),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    cara.position.set(0, 1.25, 0.066);
    g.add(cara);

    grupo.add(g);
    return g;
  });

  return { grupo, hitos };
}

/**
 * 10. Libro 3D del Código de la Democracia que se abre revelando "ART. 147" (beat_10).
 */
export function crearLibroCodigoDemocracia() {
  const grupo = new THREE.Group();
  grupo.name = 'libro_codigo_democracia';

  const matTapa = crearMaterialToon(0x1e293b);
  const matPaginas = crearMaterialToon(0xfefce8);

  // Base del libro (tapa inferior + bloque de páginas)
  const baseLibro = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.34, 1.7), matPaginas);
  baseLibro.position.y = 0.25;
  baseLibro.castShadow = true;
  agregarAristasNegras(baseLibro);
  grupo.add(baseLibro);

  const lomo = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 1.76), matTapa);
  lomo.position.set(-1.18, 0.26, 0);
  agregarAristasNegras(lomo);
  grupo.add(lomo);

  // Pivote de portada abrible
  const pivoteTapa = new THREE.Group();
  pivoteTapa.position.set(-1.12, 0.44, 0);
  grupo.add(pivoteTapa);

  const portada = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.1, 1.76), matTapa);
  portada.position.set(1.17, 0.04, 0);
  portada.castShadow = true;
  agregarAristasNegras(portada);
  pivoteTapa.add(portada);

  const texPortada = crearTexturaEtiqueta({
    ancho: 512,
    alto: 384,
    fondo: '#1e293b',
    borde: '#eab308',
    textoPrincipal: 'CÓDIGO DE LA',
    textoSecundario: 'DEMOCRACIA · ECUADOR',
    colorTexto: '#facc15',
    tamPrincipal: 46,
    tamSecundario: 28,
  });
  const caraPortada = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 1.56),
    new THREE.MeshBasicMaterial({ map: texPortada })
  );
  caraPortada.rotation.x = -Math.PI / 2;
  caraPortada.position.set(1.17, 0.095, 0);
  pivoteTapa.add(caraPortada);

  // Placa luminosa "ART. 147" emergiendo del libro
  const placaArt = new THREE.Group();
  placaArt.position.set(0.15, 0.55, 0);
  const bloqueArt = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.05, 0.14),
    crearMaterialToon(0xf97316)
  );
  bloqueArt.castShadow = true;
  agregarAristasNegras(bloqueArt);
  placaArt.add(bloqueArt);

  const texArt = crearTexturaEtiqueta({
    ancho: 512,
    alto: 256,
    fondo: '#ea580c',
    borde: '#141414',
    textoPrincipal: 'ART. 147',
    textoSecundario: 'EFECTO DEL VOTO NULO',
    colorTexto: '#ffffff',
    tamPrincipal: 84,
    tamSecundario: 30,
  });
  const caraArt = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 0.96),
    new THREE.MeshBasicMaterial({ map: texArt })
  );
  caraArt.position.z = 0.076;
  placaArt.add(caraArt);
  grupo.add(placaArt);

  function actualizarApertura(progreso) {
    const pAbrir = progresoTramo(progreso, 0.12, 0.56, easing.easeInOutCubic);
    const pPlaca = progresoTramo(progreso, 0.36, 0.82, easing.easeOutBack);
    pivoteTapa.rotation.z = pAbrir * 2.15;
    placaArt.position.y = mezclar(0.45, 1.55, pPlaca);
    placaArt.scale.setScalar(Math.max(0.001, pPlaca));
  }

  return { grupo, actualizarApertura };
}

/**
 * 11. Balanza electoral 3D (NULOS rojo a la izquierda vs. VÁLIDOS verde a la derecha).
 *     Geometría calibrada sin penetración: cadenas laterales + holgura amplia bajo la viga.
 */
export function crearBalanzaElectoral() {
  const grupo = new THREE.Group();
  grupo.name = 'balanza_electoral';

  const matMetal = crearMaterialToon(0x334155);
  const matDorado = crearMaterialToon(0xeab308);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.94, 0.24, 24), matMetal);
  base.position.y = 0.2;
  base.castShadow = true;
  agregarAristasNegras(base);
  grupo.add(base);

  const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.75, 16), matMetal);
  columna.position.y = 1.68;
  columna.castShadow = true;
  agregarAristasNegras(columna);
  grupo.add(columna);

  // Remate superior del pivote central
  const pernoCentro = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), matDorado);
  pernoCentro.position.set(0, 3.06, 0);
  pernoCentro.castShadow = true;
  grupo.add(pernoCentro);

  const pivote = new THREE.Group();
  pivote.position.set(0, 3.06, 0);
  grupo.add(pivote);

  const viga = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.16, 0.22), matDorado);
  viga.castShadow = true;
  agregarAristasNegras(viga);
  pivote.add(viga);

  function crearPlatillo({ x, colorPila, etiqueta }) {
    const soporte = new THREE.Group();
    soporte.position.set(x, 0, 0);

    // Argolla de enganche en la viga + barra separadora horizontal arriba (y = -0.30)
    // De los extremos de la barra (±0.62) bajan 2 varillas VERTICALES completamente por fuera del bloque (±0.42).
    // Así es matemáticamente imposible que los tirantes atraviesen los bloques a ninguna altura.
    const argolla = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), matDorado);
    argolla.position.set(0, -0.06, 0);
    soporte.add(argolla);

    const eslabonSup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 10), matMetal);
    eslabonSup.position.set(0, -0.18, 0);
    soporte.add(eslabonSup);

    const cruceta = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.075, 0.08), matDorado);
    cruceta.position.set(0, -0.30, 0);
    agregarAristasNegras(cruceta);
    soporte.add(cruceta);

    const geoVarilla = new THREE.CylinderGeometry(0.028, 0.028, 1.24, 8);
    const varillaIzq = new THREE.Mesh(geoVarilla, matMetal);
    varillaIzq.position.set(-0.62, -0.92, 0);
    soporte.add(varillaIzq);

    const varillaDer = new THREE.Mesh(geoVarilla, matMetal);
    varillaDer.position.set(0.62, -0.92, 0);
    soporte.add(varillaDer);

    // Platillo colgante en y = -1.54 (cara superior en -1.48)
    const plato = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.62, 0.12, 24),
      matDorado
    );
    plato.position.y = -1.54;
    plato.castShadow = true;
    agregarAristasNegras(plato);
    soporte.add(plato);

    // Pila de boletas/bloques (ancho 0.84 -> semiancho 0.42 << 0.62 varillas; altura máx 0.96 -> y máx -0.52 << -0.30 cruceta)
    const alturaBasePila = 0.64;
    const pila = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, alturaBasePila, 0.66),
      crearMaterialToon(colorPila)
    );
    pila.position.y = -1.48 + alturaBasePila * 0.5;
    pila.castShadow = true;
    agregarAristasNegras(pila);
    soporte.add(pila);

    const tex = crearTexturaEtiqueta({
      ancho: 384,
      alto: 192,
      fondo: `#${colorPila.toString(16).padStart(6, '0')}`,
      borde: '#141414',
      textoPrincipal: etiqueta,
      colorTexto: '#ffffff',
      tamPrincipal: 76,
    });
    const cara = new THREE.Mesh(
      new THREE.PlaneGeometry(0.80, 0.44),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    cara.userData.sinContorno = true;
    cara.position.set(0, pila.position.y, 0.345);
    soporte.add(cara);

    pivote.add(soporte);
    return { soporte, pila, cara, alturaBasePila };
  }

  const platilloNulos = crearPlatillo({
    x: -1.56,
    colorPila: 0xe5392e,
    etiqueta: 'NULOS',
  });
  const platilloValidos = crearPlatillo({
    x: 1.56,
    colorPila: 0x16a34a,
    etiqueta: 'VÁLIDOS',
  });

  function actualizarPlatillo(pl, escala) {
    const e = Math.max(0.62, Math.min(1.42, escala));
    const h = pl.alturaBasePila * e;
    pl.pila.scale.y = e;
    pl.pila.position.y = -1.48 + h * 0.5;
    pl.cara.position.y = pl.pila.position.y;
    pl.cara.scale.setScalar(Math.min(1.0, Math.max(0.82, h / 0.46)));
  }

  /**
   * angulo > 0 inclina hacia la izquierda (NULOS bajan);
   * angulo < 0 inclina hacia la derecha (VÁLIDOS bajan).
   */
  function fijarInclinacion(anguloRad, escalaNulos = 1.0, escalaValidos = 1.0) {
    const ang = Math.max(-0.26, Math.min(0.26, anguloRad));
    pivote.rotation.z = ang;
    platilloNulos.soporte.rotation.z = -ang;
    platilloValidos.soporte.rotation.z = -ang;
    actualizarPlatillo(platilloNulos, escalaNulos);
    actualizarPlatillo(platilloValidos, escalaValidos);
  }

  return { grupo, fijarInclinacion };
}

/**
 * 12. Diagrama 3D de asignación de suplente desde listas de Hombres y Mujeres (beat_13).
 */
export function crearDiagramaSuplente() {
  const grupo = new THREE.Group();
  grupo.name = 'diagrama_suplente';

  function crearPodio({ x, z, color, titulo, sub, alto = 0.9 }) {
    const g = new THREE.Group();
    g.position.set(x, 0.08, z);
    const bloque = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, alto, 1.05),
      crearMaterialToon(color)
    );
    bloque.position.y = alto / 2;
    bloque.castShadow = true;
    agregarAristasNegras(bloque);
    g.add(bloque);

    const tex = crearTexturaEtiqueta({
      ancho: 384,
      alto: 220,
      fondo: '#ffffff',
      colorCabecera: `#${color.toString(16).padStart(6, '0')}`,
      textoCabecera: sub,
      textoPrincipal: titulo,
      tamPrincipal: 42,
    });
    const placa = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.78),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    placa.position.set(0, alto + 0.45, 0);
    g.add(placa);

    grupo.add(g);
    return g;
  }

  crearPodio({ x: -1.7, z: -0.95, color: 0x2563eb, titulo: 'HOMBRES', sub: 'LISTA CPCCS', alto: 1.05 });
  crearPodio({ x: 1.7, z: -0.95, color: 0x9333ea, titulo: 'MUJERES', sub: 'LISTA CPCCS', alto: 1.05 });
  const podioPrincipal = crearPodio({ x: -0.95, z: 1.05, color: 0xf97316, titulo: 'PRINCIPAL', sub: 'MARTHA TOAPANTA', alto: 0.72 });
  const podioSuplente = crearPodio({ x: 0.95, z: 1.05, color: 0x16a34a, titulo: 'SUPLENTE', sub: 'SIGUIENTES VOTACIONES', alto: 0.72 });

  const flujoHombres = crearFlujoObjetosArco({
    origen: new THREE.Vector3(-1.55, 1.35, -0.75),
    destino: new THREE.Vector3(0.85, 0.95, 0.95),
    alturaArco: 1.35,
    colorAcento: 0x3b82f6,
    cantidad: 6,
    velocidad: 0.55,
    nombre: 'flujo_hombres_suplente',
  });
  grupo.add(flujoHombres.grupo);

  const flujoMujeres = crearFlujoObjetosArco({
    origen: new THREE.Vector3(1.55, 1.35, -0.75),
    destino: new THREE.Vector3(1.05, 0.95, 0.95),
    alturaArco: 1.35,
    colorAcento: 0xa855f7,
    cantidad: 6,
    velocidad: 0.55,
    nombre: 'flujo_mujeres_suplente',
  });
  grupo.add(flujoMujeres.grupo);

  function actualizar(progreso) {
    flujoHombres.actualizar(progreso * 1.4);
    flujoMujeres.actualizar(progreso * 1.4 + 0.35);
    const p = progresoTramo(progreso, 0.45, 0.85, easing.easeOutBack);
    podioSuplente.scale.setScalar(mezclar(0.88, 1.06, p));
    podioPrincipal.scale.setScalar(1.0);
  }

  return { grupo, actualizar };
}
