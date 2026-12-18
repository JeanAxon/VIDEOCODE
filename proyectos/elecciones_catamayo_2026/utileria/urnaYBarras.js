import * as THREE from 'three';
import {
  crearMaterialToon,
  crearMaterialFantasma,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { crearLluviaObjetos } from '@libreria/fx.js';

/**
 * Crea una textura 2D nítida en Canvas para mostrar cifras/placas sobre barras 3D.
 */
const cacheTexturasPlaca = new Map();

export function obtenerTexturaPlaca(
  texto,
  {
    colorTexto = '#FFFFFF',
    nombre = '',
    puesto = '',
    etiquetaPrueba = '',
  } = {}
) {
  const clave = `v4big|${texto}|${colorTexto}|${nombre}|${puesto}|${etiquetaPrueba}`;
  if (cacheTexturasPlaca.has(clave)) return cacheTexturasPlaca.get(clave);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 420);

  function textoRelieve3D(str, x, y, fontPx, fillHex, depth = 9) {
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

  // Cabecera superior: etiqueta de prueba (ej. "P1: 8,5") o puesto (#1/#2/#3)
  const cabecera = etiquetaPrueba || puesto;
  if (cabecera) {
    const colorCab = puesto === '#1' || etiquetaPrueba ? '#FDE047' : '#FFFFFF';
    const tamCab = cabecera.length > 6 ? 56 : 68;
    textoRelieve3D(cabecera, 256, 62, tamCab, colorCab, 7);
  }

  // Valor central GIGANTE y VISTOSO en 3D con relieve grueso
  const yVal = cabecera && nombre ? 205 : nombre ? 175 : 210;
  const tam = texto.length > 6 ? 104 : texto.length > 4 ? 132 : 162;
  textoRelieve3D(texto, 256, yVal, tam, colorTexto, 10);

  // Nombre del candidato grande y legible abajo
  if (nombre) {
    const tamNom = nombre.length > 9 ? 48 : 58;
    textoRelieve3D(nombre, 256, 355, tamNom, '#FFFFFF', 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  cacheTexturasPlaca.set(clave, tex);
  return tex;
}

/**
 * Crea la urna electoral 3D cel-shaded apoyada en y = 0.
 * @returns {THREE.Group}
 */
export function crearUrnaElectoral() {
  const grupoUrna = new THREE.Group();
  grupoUrna.name = 'urna_electoral';

  const cuerpoUrna = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.78, 0.72),
    crearMaterialToon(0xf4f2eb)
  );
  cuerpoUrna.position.y = 0.39;
  cuerpoUrna.castShadow = true;
  cuerpoUrna.receiveShadow = true;
  agregarAristasNegras(cuerpoUrna, { anguloUmbral: 26 });
  grupoUrna.add(cuerpoUrna);

  const tapaUrna = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.11, 0.80),
    crearMaterialToon(0xd9e2ec)
  );
  tapaUrna.position.y = 0.82;
  tapaUrna.castShadow = true;
  agregarAristasNegras(tapaUrna, { anguloUmbral: 26 });
  grupoUrna.add(tapaUrna);

  const ranura = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.025, 0.09),
    crearMaterialToon(0x141414)
  );
  ranura.position.set(0, 0.88, 0);
  grupoUrna.add(ranura);

  // Bandera oficial del Ecuador (amarillo 50%, azul 25%, rojo 25% + Escudo Nacional al centro)
  const cvBandera = document.createElement('canvas');
  cvBandera.width = 512;
  cvBandera.height = 320;
  const cb = cvBandera.getContext('2d');

  // Franjas oficiales del Ecuador (proporción 2:1:1)
  cb.fillStyle = '#FCD116'; // Amarillo 50%
  cb.fillRect(0, 0, 512, 160);
  cb.fillStyle = '#034EA2'; // Azul 25%
  cb.fillRect(0, 160, 512, 80);
  cb.fillStyle = '#CE1126'; // Rojo 25%
  cb.fillRect(0, 240, 512, 80);

  // Marco negro cel-shaded
  cb.strokeStyle = '#141414';
  cb.lineWidth = 10;
  cb.strokeRect(5, 5, 502, 310);

  // --- ESCUDO DEL ECUADOR ESTILIZADO EN EL CENTRO ---
  const cx = 256;
  const cy = 165;

  // Banderas laterales cruzadas detrás del óvalo
  cb.save();
  cb.strokeStyle = '#141414';
  cb.lineWidth = 4;
  for (const dir of [-1, 1]) {
    cb.save();
    cb.translate(cx, cy);
    cb.rotate(dir * 0.42);
    cb.fillStyle = '#FCD116';
    cb.fillRect(dir * 30, -45, dir * 52, 22);
    cb.fillStyle = '#034EA2';
    cb.fillRect(dir * 30, -23, dir * 52, 14);
    cb.fillStyle = '#CE1126';
    cb.fillRect(dir * 30, -9, dir * 52, 14);
    cb.restore();
  }
  cb.restore();

  // Ramos de palma y laurel (verde)
  cb.strokeStyle = '#16A34A';
  cb.lineWidth = 10;
  cb.beginPath();
  cb.arc(cx, cy + 4, 62, Math.PI * 0.65, Math.PI * 1.25);
  cb.stroke();
  cb.beginPath();
  cb.arc(cx, cy + 4, 62, -Math.PI * 0.25, Math.PI * 0.35);
  cb.stroke();

  // Cóndor andino con alas desplegadas arriba del óvalo
  cb.fillStyle = '#2B2118';
  cb.strokeStyle = '#141414';
  cb.lineWidth = 4;
  cb.beginPath();
  cb.moveTo(cx - 72, cy - 68);
  cb.quadraticCurveTo(cx - 32, cy - 102, cx, cy - 68);
  cb.quadraticCurveTo(cx + 32, cy - 102, cx + 72, cy - 68);
  cb.quadraticCurveTo(cx + 30, cy - 52, cx, cy - 54);
  cb.quadraticCurveTo(cx - 30, cy - 52, cx - 72, cy - 68);
  cb.fill();
  cb.stroke();
  // Cabeza y collar blanco del cóndor
  cb.fillStyle = '#FFFFFF';
  cb.beginPath();
  cb.arc(cx, cy - 66, 9, 0, Math.PI * 2);
  cb.fill();
  cb.fillStyle = '#2B2118';
  cb.beginPath();
  cb.arc(cx, cy - 76, 8, 0, Math.PI * 2);
  cb.fill();

  // Óvalo central del Escudo (cielo, Chimborazo nevado, río Guayas y sol dorado)
  cb.save();
  cb.beginPath();
  cb.ellipse(cx, cy, 44, 56, 0, 0, Math.PI * 2);
  cb.clip();
  // Cielo celeste
  cb.fillStyle = '#60A5FA';
  cb.fillRect(cx - 46, cy - 58, 92, 116);
  // Sol dorado arriba
  cb.fillStyle = '#FACC15';
  cb.beginPath();
  cb.arc(cx, cy - 30, 13, 0, Math.PI * 2);
  cb.fill();
  // Volcán Chimborazo con cumbre nevada
  cb.fillStyle = '#785A46';
  cb.beginPath();
  cb.moveTo(cx - 44, cy + 20);
  cb.lineTo(cx, cy - 14);
  cb.lineTo(cx + 44, cy + 20);
  cb.closePath();
  cb.fill();
  cb.fillStyle = '#FFFFFF';
  cb.beginPath();
  cb.moveTo(cx - 16, cy - 2);
  cb.lineTo(cx, cy - 14);
  cb.lineTo(cx + 16, cy - 2);
  cb.closePath();
  cb.fill();
  // Río Guayas abajo
  cb.fillStyle = '#1D4ED8';
  cb.fillRect(cx - 46, cy + 16, 92, 42);
  // Barquito estilizado
  cb.fillStyle = '#F8FAFC';
  cb.fillRect(cx - 14, cy + 24, 28, 10);
  cb.restore();

  // Borde dorado + contorno negro del óvalo
  cb.strokeStyle = '#D4A63A';
  cb.lineWidth = 8;
  cb.beginPath();
  cb.ellipse(cx, cy, 44, 56, 0, 0, Math.PI * 2);
  cb.stroke();
  cb.strokeStyle = '#141414';
  cb.lineWidth = 4;
  cb.beginPath();
  cb.ellipse(cx, cy, 48, 60, 0, 0, Math.PI * 2);
  cb.stroke();

  // Fasces consulares en la base
  cb.fillStyle = '#B67B46';
  cb.fillRect(cx - 26, cy + 58, 52, 12);
  cb.strokeStyle = '#141414';
  cb.lineWidth = 3;
  cb.strokeRect(cx - 26, cy + 58, 52, 12);

  const texBandera = new THREE.CanvasTexture(cvBandera);
  texBandera.colorSpace = THREE.SRGBColorSpace;
  texBandera.generateMipmaps = false;
  texBandera.minFilter = THREE.LinearFilter;

  const placaBandera = new THREE.Mesh(
    new THREE.PlaneGeometry(0.74, 0.46),
    new THREE.MeshBasicMaterial({ map: texBandera })
  );
  placaBandera.position.set(0, 0.40, 0.365);
  placaBandera.userData.sinContorno = true;
  grupoUrna.add(placaBandera);

  return grupoUrna;
}

/**
 * Crea una lluvia determinista de papeletas electorales usando @libreria/fx.js.
 */
export function crearLluviaPapeletas({ tInicio = 0, cantidad = 42, semilla = 2026 } = {}) {
  const geoPapeleta = new THREE.BoxGeometry(0.24, 0.015, 0.17);
  const matPapeleta = crearMaterialToon(0xfaf8f2);
  return crearLluviaObjetos(geoPapeleta, matPapeleta, {
    cantidad,
    tInicio,
    ventanaAparicion: 2.4,
    alturaMin: 2.8,
    alturaMax: 4.5,
    radioX: 2.8,
    radioZ: 1.8,
    gravedad: 11.0,
    restitucion: 0.25,
    alturaSuelo: 0.02,
    escalaBase: 1.0,
    semilla,
  });
}

/**
 * Crea una columna / barra 3D escalable en altura (base fija en y = 0)
 * con placa frontal legible y plataforma superior para montar a un candidato.
 *
 * @param {object} opciones
 * @param {number} opciones.colorHex Color toon principal de la barra
 * @param {number} [opciones.ancho=1.18]
 * @param {number} [opciones.profundidad=0.92]
 * @param {string} [opciones.nombre='barra_3d']
 */
export function crearBarraCandidato({
  colorHex = 0x3b82f6,
  ancho = 1.18,
  profundidad = 0.92,
  nombre = 'barra_3d',
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = nombre;

  // Cuerpo escalable (geometría de altura 1.0 desplazada +0.5 para crecer desde y = 0)
  const geoCuerpo = new THREE.BoxGeometry(ancho, 1.0, profundidad);
  geoCuerpo.translate(0, 0.5, 0);
  const matCuerpo = crearMaterialToon(colorHex);
  const cuerpo = new THREE.Mesh(geoCuerpo, matCuerpo);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 26 });
  grupo.add(cuerpo);

  // Tapa superior fija de grosor constante (normal crema o dorada brillante si es #1)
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

  // Halo y brillo dorado animado alrededor del pilar cuando va en #1 (reemplaza el ícono que tapaba la cara)
  const geoHalo = new THREE.BoxGeometry(ancho + 0.14, 1.0, profundidad + 0.14);
  geoHalo.translate(0, 0.5, 0);
  const matHaloDorado = new THREE.MeshBasicMaterial({
    color: 0xffd700,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const haloDorado = new THREE.Mesh(geoHalo, matHaloDorado);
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

  // Placa frontal integrada en el pilar (letras 3D con relieve sobre el color del pilar, sin fondo negro)
  const matPlaca = new THREE.MeshBasicMaterial({
    map: obtenerTexturaPlaca('??%'),
    transparent: true,
    alphaTest: 0.12,
  });
  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho * 1.04, 0.90),
    matPlaca
  );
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
      matHaloDorado.opacity = 0.24 + pulso * 0.22;
      matCuerpo.emissive.setHex(0xffc400);
      matCuerpo.emissiveIntensity = 0.22 + pulso * 0.18;
    } else {
      matCuerpo.emissive.setHex(0x000000);
      matCuerpo.emissiveIntensity = 0;
    }
  }

  function fijarPlaca(texto, estilo = {}) {
    matPlaca.map = obtenerTexturaPlaca(texto, estilo);
    matPlaca.needsUpdate = true;
  }

  function obtenerCimaY() {
    return alturaActual + 0.09;
  }

  fijarAltura(1.0);

  return {
    grupo,
    fijarAltura,
    fijarLider,
    fijarPlaca,
    obtenerCimaY,
  };
}

/**
 * Crea el monumento 3D cel-shaded de las letras emblemáticas "CATAMAYO"
 * fiel a la fotografía real del Parque Central de Catamayo:
 * - C, A, T en verde esmeralda (#008B55) con esquina diagonal azul + estrella en T
 * - A, M, A en amarillo dorado (#F4C44E) cruzado por franja diagonal azul (#0052A5) con estrellas blancas
 * - Y, O en azul real (#0052A5) con estrellas blancas
 * - Zócalo blanco inferior "Bienvenidos a la Ciudad del Eterno Sol"
 */
export function crearLetrasCatamayo3D() {
  const grupo = new THREE.Group();
  grupo.name = 'letras_catamayo_3d';

  // Zócalo base blanco con placa "Bienvenidos a la Ciudad del Eterno Sol"
  const zocalo = new THREE.Mesh(
    new THREE.BoxGeometry(6.9, 0.42, 0.58),
    crearMaterialToon(0xf4f6f8)
  );
  zocalo.position.y = 0.21;
  zocalo.receiveShadow = true;
  zocalo.castShadow = true;
  agregarAristasNegras(zocalo, { anguloUmbral: 26 });
  grupo.add(zocalo);

  const cvZoc = document.createElement('canvas');
  cvZoc.width = 1024;
  cvZoc.height = 96;
  const cz = cvZoc.getContext('2d');
  cz.fillStyle = '#F8FAFC';
  cz.fillRect(0, 0, 1024, 96);
  cz.fillStyle = '#008B55';
  cz.fillRect(0, 0, 180, 96);
  cz.fillStyle = '#0052A5';
  cz.fillRect(844, 0, 180, 96);
  cz.fillStyle = '#0052A5';
  cz.textAlign = 'center';
  cz.textBaseline = 'middle';
  cz.font = '900 32px "Bahnschrift", "Segoe UI", sans-serif';
  cz.fillText('Bienvenidos a la Ciudad del Eterno Sol', 512, 50);
  const texZoc = new THREE.CanvasTexture(cvZoc);
  texZoc.colorSpace = THREE.SRGBColorSpace;
  texZoc.generateMipmaps = false;

  const placaZoc = new THREE.Mesh(
    new THREE.PlaneGeometry(6.82, 0.36),
    new THREE.MeshBasicMaterial({ map: texZoc })
  );
  placaZoc.position.set(0, 0.21, 0.295);
  placaZoc.userData.sinContorno = true;
  grupo.add(placaZoc);

  // Función auxiliar para dibujar estrella blanca de 5 puntas en canvas
  function dibujarEstrella(ctx, x, y, rExt, rInt) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? rExt : rInt;
      const px = x + Math.cos(ang) * r;
      const py = y + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Lienzo maestro de la bandera de Catamayo con colores MUY VIVOS (1024x256)
  const cvBanderaCat = document.createElement('canvas');
  cvBanderaCat.width = 1024;
  cvBanderaCat.height = 256;
  const cb = cvBanderaCat.getContext('2d');

  // 1) Verde esmeralda brillante (C, A, T)
  cb.fillStyle = '#00C853';
  cb.fillRect(0, 0, 388, 256);

  // 2) Amarillo sol intenso (A, M, A)
  cb.fillStyle = '#FFD600';
  cb.fillRect(388, 0, 382, 256);

  // 3) Azul eléctrico vibrante (Y, O)
  cb.fillStyle = '#0066FF';
  cb.fillRect(770, 0, 254, 256);

  // 4) Franja diagonal azul vivo cruzando desde T hasta la 3ª A
  cb.fillStyle = '#0066FF';
  cb.beginPath();
  cb.moveTo(304, 0);
  cb.lineTo(448, 0);
  cb.lineTo(806, 256);
  cb.lineTo(662, 256);
  cb.closePath();
  cb.fill();

  // 5) Estrellas blancas brillantes de 5 puntas
  cb.fillStyle = '#FFFFFF';
  const estrellas = [
    [358, 38, 16],
    [438, 62, 18],
    [514, 102, 19],
    [606, 148, 19],
    [716, 204, 19],
    [838, 210, 21],
    [940, 210, 21],
  ];
  for (const [ex, ey, er] of estrellas) {
    dibujarEstrella(cb, ex, ey, er, er * 0.44);
  }

  // Crear 8 letras volumétricas MUY GRUESAS y vibrantes con extrusión profunda
  const letras = ['C', 'A', 'T', 'A', 'M', 'A', 'Y', 'O'];
  const coloresCanto = [
    0x008e3a, // C verde vivo oscuro
    0x008e3a, // A verde vivo oscuro
    0x008e3a, // T verde vivo oscuro
    0xd4a600, // A amarillo vivo oscuro
    0xd4a600, // M amarillo vivo oscuro
    0xd4a600, // A amarillo vivo oscuro
    0x0044b8, // Y azul vivo oscuro
    0x0044b8, // O azul vivo oscuro
  ];

  letras.forEach((ch, idx) => {
    const x = -2.96 + idx * 0.845;

    const cvL = document.createElement('canvas');
    cvL.width = 192;
    cvL.height = 256;
    const cl = cvL.getContext('2d');

    // Máscara súper gruesa (relleno + trazo grueso para engrosar la tipografía)
    cl.clearRect(0, 0, 192, 256);
    cl.font = '900 226px "Impact", "Arial Black", sans-serif';
    cl.textAlign = 'center';
    cl.textBaseline = 'middle';
    cl.lineJoin = 'round';
    cl.fillStyle = '#000000';
    cl.strokeStyle = '#000000';
    cl.lineWidth = 22;
    cl.strokeText(ch, 96, 134);
    cl.fillText(ch, 96, 134);

    // Proyectar colores vivos de la bandera dentro de la letra gruesa
    cl.globalCompositeOperation = 'source-in';
    cl.drawImage(cvBanderaCat, idx * 128, 0, 128, 256, 0, 0, 192, 256);

    // Borde exterior negro cel-shaded
    cl.globalCompositeOperation = 'source-over';
    cl.strokeStyle = '#141414';
    cl.lineWidth = 10;
    cl.strokeText(ch, 96, 134);

    const texLetra = new THREE.CanvasTexture(cvL);
    texLetra.colorSpace = THREE.SRGBColorSpace;
    texLetra.generateMipmaps = false;
    texLetra.minFilter = THREE.LinearFilter;

    // Canto lateral más grueso y con color vivo saturado
    const cvCanto = document.createElement('canvas');
    cvCanto.width = 192;
    cvCanto.height = 256;
    const cc = cvCanto.getContext('2d');
    cc.font = '900 226px "Impact", "Arial Black", sans-serif';
    cc.textAlign = 'center';
    cc.textBaseline = 'middle';
    cc.lineJoin = 'round';
    const hexCanto = '#' + coloresCanto[idx].toString(16).padStart(6, '0');
    cc.fillStyle = hexCanto;
    cc.strokeStyle = hexCanto;
    cc.lineWidth = 22;
    cc.strokeText(ch, 96, 134);
    cc.fillText(ch, 96, 134);
    cc.strokeStyle = '#141414';
    cc.lineWidth = 10;
    cc.strokeText(ch, 96, 134);

    const texCanto = new THREE.CanvasTexture(cvCanto);
    texCanto.colorSpace = THREE.SRGBColorSpace;
    texCanto.generateMipmaps = false;

    const matFrente = new THREE.MeshBasicMaterial({
      map: texLetra,
      transparent: false,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });
    const matCanto = new THREE.MeshBasicMaterial({
      map: texCanto,
      transparent: false,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });

    // 7 capas apiladas en Z para volumen 3D grueso y sólido
    for (let capa = 0; capa < 7; capa++) {
      const mallaL = new THREE.Mesh(
        new THREE.PlaneGeometry(0.96, 1.54),
        capa === 0 ? matFrente : matCanto
      );
      mallaL.position.set(x + capa * 0.011, 1.16, 0.20 - capa * 0.055);
      mallaL.userData.sinContorno = true;
      grupo.add(mallaL);
    }
  });

  return grupo;
}

/**
 * Crea el suelo limpio del Estudio de Datos (claro u oscuro) apoyado en y = 0,
 * con las letras 3D "CATAMAYO" al fondo para dar identidad local en planos abiertos.
 */
export function crearEstudioDatos() {
  const grupo = new THREE.Group();
  grupo.name = 'estudio_datos';

  const matPisoClaro = crearMaterialToon(0xe6dfd3);
  const matPisoOscuro = crearMaterialToon(0x1f2530);

  const piso = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.2, 20),
    matPisoClaro
  );
  piso.position.set(0, -0.1, 0);
  piso.receiveShadow = true;
  piso.userData.sinContorno = true;
  grupo.add(piso);

  // Letras 3D "CATAMAYO" estables en el fondo del estudio (encuadre consistente entre cambios de cámara)
  const letrasFondo = crearLetrasCatamayo3D();
  letrasFondo.position.set(0, 0, -7.6);
  letrasFondo.scale.setScalar(0.86);
  grupo.add(letrasFondo);

  // Líneas sutiles de referencia en el suelo (sin ruido)
  const matLinea = crearMaterialToon(0xd1c7b8);
  const lineaBase = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.01, 0.06), matLinea);
  lineaBase.position.set(0, 0.005, 0.72);
  lineaBase.userData.sinContorno = true;
  grupo.add(lineaBase);

  // Barrera horizontal fantasma del 50% (exclusiva para Acto 2: dato 2023 y Regla del 7)
  const barrera50 = new THREE.Group();
  barrera50.name = 'barrera_fantasma_50';
  const planoFantasma = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.08, 1.5),
    crearMaterialFantasma(0xef4444, 0.34)
  );
  planoFantasma.renderOrder = 10;
  agregarAristasNegras(planoFantasma, { anguloUmbral: 28, color: 0xe5392e, opacidad: 0.75 });
  barrera50.add(planoFantasma);
  barrera50.position.set(0, 2.2, 0);
  barrera50.visible = false;
  grupo.add(barrera50);

  function fijarModoOscuro(oscuro) {
    piso.material = oscuro ? matPisoOscuro : matPisoClaro;
  }

  return {
    grupo,
    barrera50,
    letrasFondo,
    fijarModoOscuro,
  };
}
