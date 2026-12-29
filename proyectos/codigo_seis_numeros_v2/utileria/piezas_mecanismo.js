// Las 8 piezas 3D PBR/escultóricas nuevas de «El código de seis números» (complementando los 2 escenarios).
// Todas normalizadas con apoyarEnY(..., 0) para 0 mm de flotación sobre escritorio/mesa o piso.
// 100 % determinista (sin Math.random ni Date.now) y cero imágenes externas.
import * as THREE from 'three';
import {
  crearCanvas,
  rectRedondeado,
  formaRedondeada,
  apoyarEnY,
  crearTexturaMetalCepillado,
  crearTexturaNogalOscuro,
  crearPuenteDatos3D,
} from './piezas_estafa.js';
import { crearHumo } from './_reuso/cuenta_congelada_definitivo/utileria/papeles.js';

/** Genera un retrato estilizado editorial con volumen, sombreado, fondo con profundidad y rasgos únicos por persona. */
function crearTexturaRetrato({
  nombre = 'TÚ',
  variante = 'tu',
  piel = '#e6b18f',
  pelo = '#2a1d17',
  ropa = '#2b6f7c',
  fondoA = '#16314a',
  fondoB = '#0b1624',
  acento = '#38bdf8',
  ondaPelo = false,
  fuenteNombre = 48,
} = {}) {
  const W = 512;
  const H = 620;
  const { lienzo, ctx } = crearCanvas(W, H);

  // Fondo fotográfico de estudio con degradado radial + bokeh suave para profundidad real
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, fondoA);
  g.addColorStop(0.55, '#132438');
  g.addColorStop(1, fondoB);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const keyBg = ctx.createRadialGradient(W * 0.42, H * 0.30, 18, W * 0.5, H * 0.38, 320);
  keyBg.addColorStop(0, `${acento}55`);
  keyBg.addColorStop(0.5, `${acento}22`);
  keyBg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = keyBg;
  ctx.fillRect(0, 0, W, H);

  // Luces bokeh desenfocadas de fondo
  const bokeh = [
    [92, 110, 56, 'rgba(255,228,181,0.08)'],
    [430, 150, 74, `${acento}1c`],
    [76, 330, 44, `${acento}14`],
    [445, 360, 52, 'rgba(255,255,255,0.06)'],
    [260, 88, 66, 'rgba(255,255,255,0.05)'],
  ];
  bokeh.forEach(([bx, by, br, col]) => {
    const bg = ctx.createRadialGradient(bx, by, 4, bx, by, br);
    bg.addColorStop(0, col);
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  });

  // Ajustes de fisonomía, tono de piel y estilo según variante
  const v = variante || (ondaPelo ? 'hermana' : 'tu');
  const skinBase = v === 'hermana' ? '#ebc0a0' : v === 'hijo' ? '#ecc09c' : v === 'primo' ? '#d99e77' : piel;
  const skinShade = v === 'primo' ? '#b87d58' : '#c98e6b';
  const skinHi = v === 'primo' ? '#efc09e' : '#f7d9be';
  const hairCol = v === 'hermana' ? '#361f18' : v === 'hijo' ? '#3d281a' : v === 'primo' ? '#1c1816' : pelo;
  const eyeCol = v === 'hermana' ? '#3a2417' : v === 'hijo' ? '#2c4235' : v === 'primo' ? '#2a221c' : '#26384d';

  // Hombros y prenda con degradado volumétrico y detalles de cuello
  const gradRopa = ctx.createLinearGradient(0, H * 0.62, W, H);
  gradRopa.addColorStop(0, ropa);
  gradRopa.addColorStop(1, '#0d1522');
  ctx.fillStyle = gradRopa;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.88, v === 'hijo' ? 175 : 206, 168, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(W * 0.5 + 210, H);
  ctx.lineTo(W * 0.5 - 210, H);
  ctx.closePath();
  ctx.fill();

  // Luz de contorno sutil en hombros
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.88, v === 'hijo' ? 173 : 204, 166, 0, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  if (v === 'primo') {
    // Camiseta interior gris claro + solapas de chaqueta
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 52, H * 0.62);
    ctx.lineTo(W * 0.5 + 52, H * 0.62);
    ctx.lineTo(W * 0.5 + 34, H * 0.88);
    ctx.lineTo(W * 0.5 - 34, H * 0.88);
    ctx.closePath();
    ctx.fill();
  } else if (v === 'hijo') {
    // Cordones de sudadera
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 26, H * 0.67);
    ctx.lineTo(W * 0.5 - 30, H * 0.78);
    ctx.moveTo(W * 0.5 + 26, H * 0.67);
    ctx.lineTo(W * 0.5 + 30, H * 0.78);
    ctx.stroke();
  } else if (v === 'tu') {
    // Cuello de camisa con botones
    ctx.strokeStyle = 'rgba(15,23,42,0.45)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.68);
    ctx.lineTo(W * 0.5, H * 0.86);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    for (const by of [0.72, 0.78]) {
      ctx.beginPath();
      ctx.arc(W * 0.5, H * by, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cuello con sombra mandibular suave
  ctx.fillStyle = skinBase;
  ctx.fillRect(W * 0.5 - (v === 'hijo' ? 32 : 38), H * 0.50, v === 'hijo' ? 64 : 76, 92);
  const neckSh = ctx.createLinearGradient(0, H * 0.51, 0, H * 0.60);
  neckSh.addColorStop(0, 'rgba(62,32,20,0.42)');
  neckSh.addColorStop(1, 'rgba(62,32,20,0)');
  ctx.fillStyle = neckSh;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.535, 44, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Escote cuello suave
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.64, v === 'hermana' ? 54 : 46, 0, Math.PI);
  ctx.fill();

  // Cabello trasero con volumen
  ctx.fillStyle = hairCol;
  if (v === 'hermana') {
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.36, 128, 152, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(W * 0.5 - 92, H * 0.49, 44, 96, 0.16, 0, Math.PI * 2);
    ctx.ellipse(W * 0.5 + 92, H * 0.49, 44, 96, -0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (v === 'hijo') {
    for (const [cx, cy, r] of [[256, 178, 86], [202, 186, 48], [312, 186, 48], [234, 146, 46], [282, 148, 44]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.30, v === 'primo' ? 98 : 102, 92, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orejas con sombreado interno
  for (const sx of [-1, 1]) {
    ctx.fillStyle = skinBase;
    ctx.beginPath();
    ctx.ellipse(W * 0.5 + sx * (v === 'hijo' ? 80 : 88), H * 0.385, 17, 26, sx * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(130,72,54,0.22)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5 + sx * (v === 'hijo' ? 81 : 89), H * 0.388, 7, 13, sx * 0.1, 0, Math.PI * 2);
    ctx.fill();
    if (v === 'hermana') {
      // Aretes dorados pequeños
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(W * 0.5 + sx * 89, H * 0.432, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Rostro con degradado tridimensional de iluminación de estudio
  const rx = v === 'hijo' ? 82 : v === 'primo' ? 90 : 85;
  const ry = v === 'hijo' ? 96 : 108;
  const faceGrad = ctx.createRadialGradient(W * 0.44, H * 0.32, 16, W * 0.5, H * 0.40, 128);
  faceGrad.addColorStop(0, skinHi);
  faceGrad.addColorStop(0.62, skinBase);
  faceGrad.addColorStop(1, skinShade);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.38, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rubor sutil en mejillas
  for (const sx of [-1, 1]) {
    const ch = ctx.createRadialGradient(W * 0.5 + sx * 46, H * 0.415, 2, W * 0.5 + sx * 46, H * 0.415, 24);
    ch.addColorStop(0, v === 'hermana' ? 'rgba(220,90,85,0.24)' : 'rgba(210,100,90,0.14)');
    ch.addColorStop(1, 'rgba(210,100,90,0)');
    ctx.fillStyle = ch;
    ctx.beginPath();
    ctx.arc(W * 0.5 + sx * 46, H * 0.415, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Barba recortada sutil para 'primo'
  if (v === 'primo') {
    ctx.fillStyle = 'rgba(28,22,20,0.42)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.465, 68, 52, 0, 0.15, Math.PI - 0.15);
    ctx.fill();
  }

  // Fleco / cabello frontal con brillo superior
  ctx.fillStyle = hairCol;
  ctx.beginPath();
  if (v === 'hermana') {
    ctx.arc(W * 0.5, H * 0.30, 92, Math.PI * 1.02, Math.PI * 2.02);
    ctx.quadraticCurveTo(W * 0.56, H * 0.25, W * 0.5 - 88, H * 0.33);
  } else if (v === 'hijo') {
    ctx.arc(W * 0.5, H * 0.29, 86, Math.PI * 1.04, Math.PI * 1.98);
    ctx.quadraticCurveTo(W * 0.58, H * 0.22, W * 0.5 - 78, H * 0.30);
  } else if (v === 'primo') {
    ctx.arc(W * 0.5, H * 0.29, 92, Math.PI * 1.08, Math.PI * 1.92);
    ctx.quadraticCurveTo(W * 0.5, H * 0.20, W * 0.5 - 82, H * 0.29);
  } else {
    ctx.arc(W * 0.5, H * 0.295, 92, Math.PI * 1.03, Math.PI * 2.00);
    ctx.quadraticCurveTo(W * 0.55, H * 0.21, W * 0.5 - 88, H * 0.31);
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(W * 0.5 - 12, H * 0.29, 68, Math.PI * 1.18, Math.PI * 1.65);
  ctx.stroke();

  // Cejas expresivas y ojos detallados con esclera, iris, pupila y catchlight
  ctx.strokeStyle = hairCol;
  ctx.lineWidth = v === 'hermana' ? 6.5 : 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - 52, H * 0.338);
  ctx.quadraticCurveTo(W * 0.5 - 32, H * (v === 'hijo' ? 0.318 : 0.322), W * 0.5 - 14, H * 0.338);
  ctx.moveTo(W * 0.5 + 14, H * 0.338);
  ctx.quadraticCurveTo(W * 0.5 + 32, H * (v === 'hijo' ? 0.318 : 0.322), W * 0.5 + 52, H * 0.338);
  ctx.stroke();

  for (const sx of [-1, 1]) {
    const ex = W * 0.5 + sx * 32;
    const ey = H * 0.374;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 14, v === 'hijo' ? 11 : 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.arc(ex, ey, v === 'hijo' ? 8.5 : 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex, ey, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.6, ey - 2.6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gafas rectangulares con reflejo sutil para 'primo'
  if (v === 'primo') {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    rectRedondeado(ctx, W * 0.5 - 60, H * 0.352, 48, 32, 8);
    ctx.stroke();
    rectRedondeado(ctx, W * 0.5 + 12, H * 0.352, 48, 32, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 12, H * 0.366);
    ctx.lineTo(W * 0.5 + 12, H * 0.366);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(W * 0.5 - 52, H * 0.356, 12, 22);
    ctx.fillRect(W * 0.5 + 20, H * 0.356, 12, 22);
  }

  // Nariz sombreada + boca con volumen suave
  ctx.fillStyle = 'rgba(130,72,54,0.22)';
  ctx.beginPath();
  ctx.ellipse(W * 0.5 + 2, H * 0.422, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(130,72,54,0.42)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W * 0.5, H * 0.376);
  ctx.lineTo(W * 0.5 - 4, H * 0.422);
  ctx.quadraticCurveTo(W * 0.5, H * 0.432, W * 0.5 + 8, H * 0.424);
  ctx.stroke();

  ctx.strokeStyle = v === 'hermana' ? '#9e4742' : '#7a3f34';
  ctx.lineWidth = v === 'hermana' ? 8.5 : 6.5;
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.448, 25, 0.22, Math.PI - 0.22);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.486, 12, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Viñeta inferior sutil para que el rótulo grande contraste perfecto
  const vin = ctx.createLinearGradient(0, H - 150, 0, H);
  vin.addColorStop(0, 'rgba(6,12,22,0)');
  vin.addColorStop(1, 'rgba(6,12,22,0.85)');
  ctx.fillStyle = vin;
  ctx.fillRect(0, H - 150, W, 150);

  // Rótulo grande y súper legible abajo
  ctx.fillStyle = 'rgba(8, 14, 26, 0.94)';
  rectRedondeado(ctx, 22, H - 110, W - 44, 88, 24);
  ctx.fill();
  ctx.strokeStyle = acento;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${fuenteNombre}px sans-serif`;
  ctx.fillText(nombre, W * 0.5, H - 64);

  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Pieza 1 (escritorio): Bóveda de chats cifrados (0.58 × 0.48 × 0.42 m).
 * Rasgos: (1) caja fuerte biselada de acero cepillado con bisagras y patas gruesas,
 * (2) puerta con mirilla circular/rectangular de cristal templado revelando burbujas 3D interiores,
 * (3) volante moleteado de 3 brazos + emblema escudo verde de cifrado.
 */
export function crearBovedaChatsCifrados({ escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'boveda_chats_cifrados';

  const acero = crearTexturaMetalCepillado({ base: '#6e839e', semilla: 12, contraste: 9 });
  const matAcero = new THREE.MeshStandardMaterial({
    map: acero.map,
    bumpMap: acero.bumpMap,
    bumpScale: 0.0022,
    metalness: 0.56,
    roughness: 0.34,
  });
  const matPuerta = new THREE.MeshStandardMaterial({
    map: acero.map,
    bumpMap: acero.bumpMap,
    bumpScale: 0.002,
    color: 0xbccfe2,
    metalness: 0.58,
    roughness: 0.30,
  });
  const matOscuro = new THREE.MeshStandardMaterial({ color: 0x243347, metalness: 0.5, roughness: 0.42 });
  const matInterior = new THREE.MeshStandardMaterial({ color: 0x163138, metalness: 0.3, roughness: 0.55 });
  const matLaton = new THREE.MeshStandardMaterial({ color: 0xdcb352, metalness: 0.88, roughness: 0.24 });
  const matCromo = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });
  const matVerde = new THREE.MeshStandardMaterial({
    color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.55, roughness: 0.28, metalness: 0.25,
  });

  // 4 patas gruesas metálicas con base antideslizante
  for (const sx of [-0.24, 0.24]) {
    for (const sz of [-0.145, 0.145]) {
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.040, 24), matOscuro);
      pata.position.set(sx, 0.020, sz);
      pata.castShadow = true;
      pata.receiveShadow = true;
      const aroPata = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.008, 24), matCromo);
      aroPata.position.set(sx, 0.034, sz);
      grupo.add(pata, aroPata);
    }
  }

  // Cuerpo hueco blindado más ancho para separar claramente mirilla, volante y dial
  const W = 0.64;
  const H = 0.46;
  const D = 0.40;
  const yC = 0.040 + H / 2;
  const grosor = 0.044;

  const paredTras = new THREE.Mesh(new THREE.BoxGeometry(W, H, grosor), matInterior);
  paredTras.position.set(0, yC, -D / 2 + grosor / 2);
  paredTras.castShadow = true;
  paredTras.receiveShadow = true;
  const paredSup = new THREE.Mesh(new THREE.BoxGeometry(W, grosor, D), matAcero);
  paredSup.position.set(0, yC + H / 2 - grosor / 2, 0);
  paredSup.castShadow = true;
  const paredInf = new THREE.Mesh(new THREE.BoxGeometry(W, grosor, D), matAcero);
  paredInf.position.set(0, yC - H / 2 + grosor / 2, 0);
  paredInf.castShadow = true;
  const paredIzq = new THREE.Mesh(new THREE.BoxGeometry(grosor, H, D), matAcero);
  paredIzq.position.set(-W / 2 + grosor / 2, yC, 0);
  paredIzq.castShadow = true;
  const paredDer = new THREE.Mesh(new THREE.BoxGeometry(grosor, H, D), matAcero);
  paredDer.position.set(W / 2 - grosor / 2, yC, 0);
  paredDer.castShadow = true;
  grupo.add(paredTras, paredSup, paredInf, paredIzq, paredDer);

  // Interior iluminado esmeralda suave con 2 estantes reales y archivadores/sobres etiquetados (0 flotación)
  const luzInt = new THREE.PointLight(0x34d399, 1.15, 0.95, 1.5);
  luzInt.position.set(-0.11, yC + 0.075, 0.05);
  const luzEstante = new THREE.PointLight(0xd1fae5, 0.55, 0.65, 1.6);
  luzEstante.position.set(-0.125, yC + 0.03, 0.165);
  grupo.add(luzInt, luzEstante);

  const yPisoInt = yC - H / 2 + grosor;
  const yEstante = yC - 0.012;
  const texEstante = crearTexturaMetalCepillado({ base: '#7a8699', semilla: 44, contraste: 10 });
  const matEstante = new THREE.MeshStandardMaterial({
    map: texEstante.map,
    bumpMap: texEstante.bumpMap,
    bumpScale: 0.002,
    color: 0xffffff,
    metalness: 0.34,
    roughness: 0.36,
    emissive: 0x334155,
    emissiveIntensity: 0.22,
  });
  const matBordeEstante = new THREE.MeshStandardMaterial({
    color: 0x9aa8bd,
    metalness: 0.30,
    roughness: 0.28,
    emissive: 0x475569,
    emissiveIntensity: 0.28,
  });
  const estante = new THREE.Mesh(
    new THREE.BoxGeometry(W - grosor * 2, 0.014, 0.324),
    matEstante,
  );
  estante.position.set(0, yEstante, -0.004);
  estante.castShadow = true;
  estante.receiveShadow = true;
  const bordeEstante = new THREE.Mesh(
    new THREE.BoxGeometry(W - grosor * 2, 0.014, 0.010),
    matBordeEstante,
  );
  bordeEstante.position.set(0, yEstante, 0.153);
  const rielEstanteIzq = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.014, 0.30),
    matBordeEstante,
  );
  rielEstanteIzq.position.set(-W / 2 + grosor + 0.006, yEstante - 0.014, -0.004);
  grupo.add(estante, bordeEstante, rielEstanteIzq);

  // Textura de lomo/etiqueta nítida para carpetas y archivadores verdes
  const crearTexCarpeta = (titulo, colorBase = '#0f6a50', banda = '#a7f3d0') => {
    const { lienzo, ctx } = crearCanvas(128, 256);
    ctx.fillStyle = colorBase;
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = banda;
    ctx.fillRect(14, 34, 100, 96);
    ctx.fillStyle = '#062c22';
    ctx.fillRect(24, 52, 80, 10);
    ctx.fillRect(24, 72, 62, 8);
    ctx.fillRect(24, 92, 72, 8);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '900 22px sans-serif';
    ctx.fillText(titulo, 64, 178);
    ctx.strokeStyle = banda;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(64, 218, 13, 0, Math.PI * 2);
    ctx.stroke();
    const t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  // Fila inferior: 4 archivadores verticales apoyados exactamente en yPisoInt
  const carpetasInf = [
    { x: -0.225, w: 0.046, h: 0.145, col: '#0f766e', tit: 'C-01' },
    { x: -0.172, w: 0.046, h: 0.158, col: '#047857', tit: 'C-02' },
    { x: -0.119, w: 0.046, h: 0.148, col: '#115e59', tit: 'C-03' },
    { x: -0.066, w: 0.046, h: 0.155, col: '#0f6a50', tit: 'C-04' },
  ];
  carpetasInf.forEach((c) => {
    const texC = crearTexCarpeta(c.tit, c.col);
    const matLomo = new THREE.MeshStandardMaterial({ map: texC, roughness: 0.55, metalness: 0.08 });
    const matTapa = new THREE.MeshStandardMaterial({ color: c.col, roughness: 0.62, metalness: 0.06 });
    const carp = new THREE.Mesh(
      new THREE.BoxGeometry(c.w, c.h, 0.17),
      [matTapa, matTapa, matTapa, matTapa, matLomo, matTapa],
    );
    carp.position.set(c.x, yPisoInt + c.h / 2, -0.04);
    carp.castShadow = true;
    carp.receiveShadow = true;
    grupo.add(carp);
  });

  // Fila superior: 2 sobres verdes sellados apilados + 2 archivadores verticales apoyados en estante
  const ySupBase = yEstante + 0.007;
  const sobreTex = (() => {
    const { lienzo, ctx } = crearCanvas(256, 160);
    ctx.fillStyle = '#0e6b54';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 144);
    ctx.fillStyle = '#ecfdf5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 32px sans-serif';
    ctx.fillText('CHAT', 128, 66);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '700 20px monospace';
    ctx.fillText('CIFRADO', 128, 108);
    const t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const matSobreV = new THREE.MeshStandardMaterial({ color: 0x0e6b54, roughness: 0.62, metalness: 0.05 });
  const matSobreTop = new THREE.MeshStandardMaterial({ map: sobreTex, roughness: 0.55, metalness: 0.06 });
  for (let i = 0; i < 3; i += 1) {
    const env = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.022, 0.14),
      [matSobreV, matSobreV, matSobreTop, matSobreV, matSobreTop, matSobreV],
    );
    env.position.set(-0.185 + (i % 2) * 0.008, ySupBase + 0.011 + i * 0.022, -0.02);
    env.rotation.y = (i - 1) * 0.06;
    env.castShadow = true;
    env.receiveShadow = true;
    grupo.add(env);
  }
  const carpetasSup = [
    { x: -0.088, w: 0.044, h: 0.125, col: '#065f46', tit: 'A-01' },
    { x: -0.038, w: 0.044, h: 0.112, col: '#047857', tit: 'A-02' },
  ];
  carpetasSup.forEach((c) => {
    const texC = crearTexCarpeta(c.tit, c.col);
    const matLomo = new THREE.MeshStandardMaterial({ map: texC, roughness: 0.55, metalness: 0.08 });
    const matTapa = new THREE.MeshStandardMaterial({ color: c.col, roughness: 0.62, metalness: 0.06 });
    const carp = new THREE.Mesh(
      new THREE.BoxGeometry(c.w, c.h, 0.15),
      [matTapa, matTapa, matTapa, matTapa, matLomo, matTapa],
    );
    carp.position.set(c.x, ySupBase + c.h / 2, -0.04);
    carp.castShadow = true;
    carp.receiveShadow = true;
    grupo.add(carp);
  });

  // Junta oscura perimetral de 4 rieles (NO caja sólida) para dejar la mirilla 100 % abierta
  const matJunta = new THREE.MeshStandardMaterial({ color: 0x0b121c, roughness: 0.85, metalness: 0.2 });
  const jZ = D / 2 - 0.004;
  grupo.add(
    new THREE.Mesh(new THREE.BoxGeometry(W - 0.050, 0.022, 0.024), matJunta).translateY(yC + H / 2 - 0.036).translateZ(jZ),
    new THREE.Mesh(new THREE.BoxGeometry(W - 0.050, 0.022, 0.024), matJunta).translateY(yC - H / 2 + 0.036).translateZ(jZ),
    new THREE.Mesh(new THREE.BoxGeometry(0.022, H - 0.050, 0.024), matJunta).translateX(-W / 2 + 0.036).translateY(yC).translateZ(jZ),
    new THREE.Mesh(new THREE.BoxGeometry(0.022, H - 0.050, 0.024), matJunta).translateX(W / 2 - 0.036).translateY(yC).translateZ(jZ),
  );

  // Marco de puerta frontal con mirilla recortada a la izquierda (x=-0.125, sin tocar el volante)
  const mirX = -0.125;
  const mirW = 0.265;
  const mirH = 0.295;
  const puertaShape = formaRedondeada(W - 0.072, H - 0.072, 0.030);
  const huecoMirilla = formaRedondeada(mirW, mirH, 0.026);
  const ptsH = huecoMirilla.getPoints(18);
  const pathMir = new THREE.Path();
  ptsH.forEach((p, idx) => {
    const mx = p.x + mirX;
    const my = p.y;
    if (idx === 0) pathMir.moveTo(mx, my);
    else pathMir.lineTo(mx, my);
  });
  pathMir.closePath();
  puertaShape.holes.push(pathMir);

  const geoPuerta = new THREE.ExtrudeGeometry(puertaShape, {
    depth: 0.036, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.008, bevelSegments: 3,
  });
  geoPuerta.center();
  const puerta = new THREE.Mesh(geoPuerta, matPuerta);
  puerta.position.set(0, yC, D / 2 + 0.010);
  puerta.castShadow = true;
  grupo.add(puerta);

  // Marco biselado metálico continuo de 4 lados alrededor de la mirilla + junta verde interna
  const mkBisel = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    return m;
  };
  const zBisel = D / 2 + 0.033;
  grupo.add(
    mkBisel(mirW + 0.036, 0.018, 0.018, mirX, yC + mirH / 2 + 0.009, zBisel, matCromo),
    mkBisel(mirW + 0.036, 0.018, 0.018, mirX, yC - mirH / 2 - 0.009, zBisel, matCromo),
    mkBisel(0.018, mirH, 0.018, mirX - mirW / 2 - 0.009, yC, zBisel, matCromo),
    mkBisel(0.018, mirH, 0.018, mirX + mirW / 2 + 0.009, yC, zBisel, matCromo),
    mkBisel(mirW + 0.006, 0.006, 0.012, mirX, yC + mirH / 2 - 0.002, zBisel - 0.004, matVerde),
    mkBisel(mirW + 0.006, 0.006, 0.012, mirX, yC - mirH / 2 + 0.002, zBisel - 0.004, matVerde),
  );

  // Cristal templado con sutil brillo de estudio
  const cristal = new THREE.Mesh(
    new THREE.PlaneGeometry(mirW + 0.004, mirH + 0.004),
    new THREE.MeshPhysicalMaterial({
      color: 0xa7f3d0, transparent: true, opacity: 0.14, roughness: 0.06, metalness: 0.08, clearcoat: 1.0,
    }),
  );
  cristal.position.set(mirX, yC, D / 2 + 0.025);
  grupo.add(cristal);

  // 2 bisagras de barril cromadas en el borde derecho
  for (const hy of [yC - 0.115, yC + 0.115]) {
    const bis = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.095, 20), matCromo);
    bis.position.set(W / 2 + 0.008, hy, D / 2 - 0.004);
    bis.castShadow = true;
    grupo.add(bis);
  }

  // 4 remaches esquineros de la puerta
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const rem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.012, 16), matCromo);
      rem.rotation.x = Math.PI / 2;
      rem.position.set(sx * (W / 2 - 0.056), yC + sy * (H / 2 - 0.056), D / 2 + 0.036);
      grupo.add(rem);
    }
  }

  // Volante de 3 radios TODO EN LATÓN (a la derecha x = +0.160, 0 solape con mirilla x_max = +0.025)
  const ctrlX = 0.160;
  const escVol = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.016, 28), matOscuro);
  escVol.rotation.x = Math.PI / 2;
  escVol.position.set(ctrlX, yC + 0.065, D / 2 + 0.038);
  grupo.add(escVol);

  const volante = new THREE.Group();
  volante.position.set(ctrlX, yC + 0.065, D / 2 + 0.052);
  const ejeV = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.036, 24), matLaton);
  ejeV.rotation.x = Math.PI / 2;
  const tapaEje = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.014, 20), matLaton);
  tapaEje.rotation.x = Math.PI / 2;
  tapaEje.position.z = 0.022;
  const aroV = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0125, 16, 36), matLaton);
  aroV.position.z = 0.016;
  volante.add(ejeV, tapaEje, aroV);
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const radioV = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.0095, 0.072, 14), matLaton);
    radioV.position.set(Math.cos(a) * 0.036, Math.sin(a) * 0.036, 0.016);
    radioV.rotation.z = a - Math.PI / 2;
    const perilla = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.011, 0.026, 16), matLaton);
    perilla.rotation.x = Math.PI / 2;
    perilla.position.set(Math.cos(a) * 0.068, Math.sin(a) * 0.068, 0.030);
    volante.add(radioV, perilla);
  }
  grupo.add(volante);

  // Dial de combinación real debajo del volante (marcas 0-90 + índice rojo)
  const { lienzo: cDial, ctx: gDial } = crearCanvas(256, 256);
  gDial.fillStyle = '#0f1722';
  gDial.fillRect(0, 0, 256, 256);
  gDial.translate(128, 128);
  for (let i = 0; i < 40; i += 1) {
    const ang = (i / 40) * Math.PI * 2;
    const larga = i % 4 === 0;
    gDial.strokeStyle = larga ? '#f8fafc' : '#94a3b8';
    gDial.lineWidth = larga ? 5 : 2.5;
    gDial.beginPath();
    gDial.moveTo(Math.cos(ang) * (larga ? 84 : 94), Math.sin(ang) * (larga ? 84 : 94));
    gDial.lineTo(Math.cos(ang) * 114, Math.sin(ang) * 114);
    gDial.stroke();
  }
  const texDial = new THREE.CanvasTexture(cDial);
  texDial.colorSpace = THREE.SRGBColorSpace;
  const dialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.056, 0.022, 40), matCromo);
  dialBase.rotation.x = Math.PI / 2;
  dialBase.position.set(ctrlX, yC - 0.095, D / 2 + 0.042);
  const dialCara = new THREE.Mesh(
    new THREE.CircleGeometry(0.047, 40),
    new THREE.MeshStandardMaterial({ map: texDial, roughness: 0.35, metalness: 0.35 }),
  );
  dialCara.position.set(ctrlX, yC - 0.095, D / 2 + 0.0535);
  // Perilla moleteada 3D prominente en el centro del dial
  const dialPerillaG = new THREE.Group();
  dialPerillaG.position.set(ctrlX, yC - 0.095, D / 2 + 0.053);
  const matMoleteado = new THREE.MeshStandardMaterial({ color: 0x4b5c73, metalness: 0.62, roughness: 0.32 });
  const matEstria = new THREE.MeshStandardMaterial({ color: 0xd1dce8, metalness: 0.72, roughness: 0.24 });
  const collarKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.010, 32), matCromo);
  collarKnob.rotation.x = Math.PI / 2;
  collarKnob.position.z = 0.005;
  collarKnob.castShadow = true;
  const tamborKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.026, 0.038, 32), matMoleteado);
  tamborKnob.rotation.x = Math.PI / 2;
  tamborKnob.position.z = 0.024;
  tamborKnob.castShadow = true;
  dialPerillaG.add(collarKnob, tamborKnob);
  const nEstrias = 20;
  for (let i = 0; i < nEstrias; i += 1) {
    const a = (i / nEstrias) * Math.PI * 2;
    const estria = new THREE.Mesh(new THREE.BoxGeometry(0.0032, 0.0038, 0.034), matEstria);
    estria.position.set(Math.cos(a) * 0.0242, Math.sin(a) * 0.0242, 0.024);
    estria.rotation.z = a;
    estria.castShadow = true;
    dialPerillaG.add(estria);
  }
  const aroFrenteKnob = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0036, 12, 32), matLaton);
  aroFrenteKnob.position.z = 0.042;
  const tapaKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.021, 0.008, 32), matCromo);
  tapaKnob.rotation.x = Math.PI / 2;
  tapaKnob.position.z = 0.045;
  const puntoKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.005, 20), matOscuro);
  puntoKnob.rotation.x = Math.PI / 2;
  puntoKnob.position.z = 0.048;
  dialPerillaG.add(aroFrenteKnob, tapaKnob, puntoKnob);
  const marcaDial = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.016, 0.010), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }));
  marcaDial.position.set(ctrlX, yC - 0.039, D / 2 + 0.052);
  grupo.add(dialBase, dialCara, dialPerillaG, marcaDial);

  // Letrero superior montado con 2 postes y escuadras gruesas de acero claro al techo de la bóveda
  const { lienzo, ctx } = crearCanvas(448, 96);
  ctx.fillStyle = '#07241c';
  ctx.fillRect(0, 0, 448, 96);
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 438, 86);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '900 32px sans-serif';
  ctx.fillText('CIFRADO · 0 LEÍDOS', 224, 50);
  const texPlaca = new THREE.CanvasTexture(lienzo);
  texPlaca.colorSpace = THREE.SRGBColorSpace;
  const yTechoBov = yC + H / 2;
  const placaY = yTechoBov + 0.078;
  const placaZ = D / 2 - 0.038;
  const matSoporteClaro = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.36,
    roughness: 0.30,
  });
  const matMarcoPlaca = new THREE.MeshStandardMaterial({
    color: 0x3b4d63,
    metalness: 0.42,
    roughness: 0.36,
  });
  for (const bx of [-0.145, 0.145]) {
    const baseBrida = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.011, 0.054), matSoporteClaro);
    baseBrida.position.set(bx, yTechoBov + 0.0055, placaZ);
    baseBrida.castShadow = true;
    baseBrida.receiveShadow = true;
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.026), matSoporteClaro);
    poste.position.set(bx, yTechoBov + 0.022, placaZ - 0.001);
    poste.castShadow = true;
    poste.receiveShadow = true;
    const escuadra = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.042), matSoporteClaro);
    escuadra.position.set(bx, yTechoBov + 0.016, placaZ - 0.002);
    // Abrazadera/silla bajo el marco sin tapar el borde verde frontal
    const abrazaderaSup = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.010, 0.028), matSoporteClaro);
    abrazaderaSup.position.set(bx, yTechoBov + 0.030, placaZ - 0.001);
    grupo.add(baseBrida, poste, escuadra, abrazaderaSup);
    for (const px of [-0.022, 0.022]) {
      const perno = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.006, 10), matOscuro);
      perno.position.set(bx + px, yTechoBov + 0.013, placaZ + 0.017);
      grupo.add(perno);
    }
  }
  const marcoPlacaSup = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.092, 0.028), matMarcoPlaca);
  marcoPlacaSup.position.set(0, placaY, placaZ);
  marcoPlacaSup.castShadow = true;
  const placaSup = new THREE.Mesh(
    new THREE.PlaneGeometry(0.40, 0.078),
    new THREE.MeshBasicMaterial({ map: texPlaca }),
  );
  placaSup.position.set(0, placaY, placaZ + 0.015);
  grupo.add(marcoPlacaSup, placaSup);

  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  return {
    grupo,
    volante,
    setEmblema(intensidad = 0.75) {
      matVerde.emissiveIntensity = Math.min(0.95, 0.25 + intensidad * 0.55);
      luzInt.intensity = 0.90 + 0.45 * intensidad;
      luzEstante.intensity = 0.40 + 0.25 * intensidad;
    },
    intentarAbrir(sacudida = 0) {
      volante.rotation.z = Math.sin(sacudida * 26) * 0.28 * Math.min(1, Math.abs(sacudida));
    },
  };
}

/**
 * Pieza 2 (escritorio/mano): Marco-careta de foto de perfil desmontable (0.38 × 0.46 × 0.04 m).
 * Rasgos: (1) marco biselado de aluminio anodizado con esquinas reforzadas y pestañas magnéticas traseras,
 * (2) retrato limpio CanvasTexture bajo cristal brillante, (3) peana plegable delgada para apoyarse en y = 0.
 */
export function crearMarcoFotoPerfil({ retrato = 'tu', escala = 1, conPeana = true } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'marco_foto_perfil';

  const W = 0.36;
  const H = 0.44;
  // Portarretrato de mesa fino y elegante en nogal satinado con filete interior de latón cepillado
  const nogalM = crearTexturaNogalOscuro({ base: '#4a3222', semilla: 23, tablones: 1 });
  const matMadera = new THREE.MeshStandardMaterial({
    map: nogalM.map, bumpMap: nogalM.bumpMap, bumpScale: 0.0024, metalness: 0.08, roughness: 0.42,
  });
  const matLaton = new THREE.MeshStandardMaterial({
    color: 0xc9a862, metalness: 0.86, roughness: 0.28,
  });
  const matBorde = new THREE.MeshStandardMaterial({
    color: 0xc9a862, emissive: 0x38bdf8, emissiveIntensity: 0.14, roughness: 0.26, metalness: 0.65,
  });

  // Moldura fina biselada (13 mm de ancho × 16 mm de grosor, NO bloque tipo tablet)
  const grosorM = 0.015;
  const profM = 0.014;
  const shapeM = formaRedondeada(W, H, 0.010);
  const hueco = formaRedondeada(W - grosorM * 2, H - grosorM * 2, 0.004);
  const pathH = new THREE.Path(hueco.getPoints(12));
  shapeM.holes.push(pathH);

  const geoMarco = new THREE.ExtrudeGeometry(shapeM, {
    depth: profM, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 3,
  });
  geoMarco.center();
  const marco = new THREE.Mesh(geoMarco, matMadera);
  marco.castShadow = true;
  marco.receiveShadow = true;

  // Filete fino interior de latón (separa el marco de nogal del passe-partout como un portarretrato real)
  const shapeFilete = formaRedondeada(W - grosorM * 2 + 0.002, H - grosorM * 2 + 0.002, 0.004);
  const huecoFil = formaRedondeada(W - grosorM * 2 - 0.010, H - grosorM * 2 - 0.010, 0.002);
  shapeFilete.holes.push(new THREE.Path(huecoFil.getPoints(10)));
  const geoFilete = new THREE.ExtrudeGeometry(shapeFilete, {
    depth: 0.006, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.001, bevelSegments: 2,
  });
  geoFilete.center();
  const filete = new THREE.Mesh(geoFilete, matBorde);
  filete.position.z = 0.0045;

  // Respaldo de cartón/terciopelo fino oscuro con bisagra de caballete
  const trasera = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.016, H - 0.016, 0.006),
    new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 0.88, metalness: 0.06 }),
  );
  trasera.position.z = -0.008;
  const port = new THREE.Group();
  port.add(marco, filete, trasera);

  // Pequeños esquineros de latón decorativos en las 4 esquinas frontales
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const eH = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.004, 0.003), matLaton);
      eH.position.set(sx * (W / 2 - 0.011), sy * (H / 2 - 0.006), profM / 2 + 0.0035);
      const eV = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.022, 0.003), matLaton);
      eV.position.set(sx * (W / 2 - 0.006), sy * (H / 2 - 0.011), profM / 2 + 0.0035);
      port.add(eH, eV);
    }
  }

  // Passe-partout crema-marfil delgado rodeando el retrato fotográfico impreso
  const pass = new THREE.Mesh(
    new THREE.PlaneGeometry(W - grosorM * 2 - 0.008, H - grosorM * 2 - 0.008),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.92, metalness: 0.0 }),
  );
  pass.position.z = 0.0002;

  const texTu = crearTexturaRetrato({
    nombre: 'PERFIL · TÚ', variante: 'tu', piel: '#e6b18f', pelo: '#2a1d17', ropa: '#2b6f7c', acento: '#38bdf8', ondaPelo: false, fuenteNombre: 44,
  });
  const texHerm = crearTexturaRetrato({
    nombre: 'HERMANA', variante: 'hermana', piel: '#eab896', pelo: '#231712', ropa: '#b86b3d', acento: '#e6b64c', ondaPelo: true, fuenteNombre: 48,
  });
  const matFoto = new THREE.MeshStandardMaterial({
    map: retrato === 'hermana' ? texHerm : texTu, roughness: 0.42, metalness: 0.02,
  });
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(W - grosorM * 2 - 0.044, H - grosorM * 2 - 0.048), matFoto);
  foto.position.z = 0.0012;

  // Cristal con reflejo diagonal suave y profundidad visible
  const { lienzo: cGl, ctx: gGl } = crearCanvas(256, 320);
  const gSheen = gGl.createLinearGradient(0, 0, 256, 320);
  gSheen.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  gSheen.addColorStop(0.24, 'rgba(255,255,255,0.18)');
  gSheen.addColorStop(0.36, 'rgba(255,255,255,0.02)');
  gSheen.addColorStop(0.68, 'rgba(255,255,255,0.09)');
  gSheen.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  gGl.fillStyle = gSheen;
  gGl.fillRect(0, 0, 256, 320);
  const texGlass = new THREE.CanvasTexture(cGl);
  const vidrio = new THREE.Mesh(
    new THREE.PlaneGeometry(W - grosorM * 2 - 0.008, H - grosorM * 2 - 0.008),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: texGlass, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.08, clearcoat: 1.0,
    }),
  );
  vidrio.position.z = 0.007;

  port.add(pass, foto, vidrio);

  port.position.y = H / 2 + 0.006;
  port.rotation.x = -0.18;
  grupo.add(port);

  // Pata caballete trasera fina tipo portarretrato clásico (sin peana gruesa tipo porta-credencial)
  if (conPeana) {
    const bisagra = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.012, 0.008), matLaton);
    bisagra.position.set(0, 0.19, -0.044);
    bisagra.rotation.x = -0.18;
    const pieTras = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.22, 0.009), new THREE.MeshStandardMaterial({ color: 0x261d18, roughness: 0.78 }));
    pieTras.position.set(0, 0.098, -0.098);
    pieTras.rotation.x = 0.42;
    pieTras.castShadow = true;
    const cinta = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.003, 0.078), matLaton);
    cinta.position.set(0, 0.046, -0.046);
    grupo.add(bisagra, pieTras, cinta);
  }

  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  return {
    grupo,
    setRetrato(cual = 'tu') {
      matFoto.map = cual === 'hermana' ? texHerm : texTu;
      matFoto.needsUpdate = true;
    },
    setGlow(colorHex, intensidad = 0.6) {
      matBorde.emissive.set(colorHex);
      matBorde.emissiveIntensity = Math.min(0.65, intensidad * 0.48);
    },
  };
}

/**
 * Pieza 3 (escritorio): Contestador / Buzón de voz PBR (0.54 × 0.28 × 0.34 m).
 * Rasgos: (1) consola inclinada de aluminio oscuro cepillado, (2) rejilla perforada a la izquierda +
 * pantalla OLED de onda sonora arriba a la derecha, (3) teclado numérico físico retroiluminado (0-0-0-0 / 1-2-3-4)
 * y piloto de grabación / compuerta abatible.
 */
export function crearContestadorBuzonVoz({ escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'contestador_buzon_voz';

  // Albedo más claro y metalness contenido para no empastarse en negro bajo ACES nocturno
  const chasisTex = crearTexturaMetalCepillado({ base: '#627894', semilla: 38, contraste: 9 });
  const matChasis = new THREE.MeshStandardMaterial({
    map: chasisTex.map, bumpMap: chasisTex.bumpMap, bumpScale: 0.002, metalness: 0.34, roughness: 0.44,
  });
  const matTrim = new THREE.MeshStandardMaterial({ color: 0x9fb0c4, metalness: 0.68, roughness: 0.28 });
  const matBezelOsc = new THREE.MeshStandardMaterial({ color: 0x243347, metalness: 0.42, roughness: 0.38 });

  // Cuña inclinada (x=-0.17 atrás alto, x=+0.17 frente bajo)
  const perfil = new THREE.Shape();
  perfil.moveTo(-0.17, 0);
  perfil.lineTo(0.17, 0);
  perfil.lineTo(0.17, 0.068);
  perfil.lineTo(-0.08, 0.245);
  perfil.lineTo(-0.17, 0.245);
  perfil.closePath();

  const geoCuerpo = new THREE.ExtrudeGeometry(perfil, {
    depth: 0.54, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4,
  });
  geoCuerpo.center();
  geoCuerpo.rotateY(-Math.PI / 2);

  const cuerpo = new THREE.Mesh(geoCuerpo, matChasis);
  cuerpo.position.y = 0.14;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  // 4 patas de goma
  for (const sx of [-0.22, 0.22]) {
    for (const sz of [-0.12, 0.12]) {
      const pata = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.024, 0.018, 16),
        new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: 0.88 }),
      );
      pata.position.set(sx, 0.009, sz);
      grupo.add(pata);
    }
  }

  // Plano inclinado exacto de la cara frontal
  const pA = new THREE.Vector2(-0.08, 0.245 - 0.1225 + 0.14);
  const pB = new THREE.Vector2(0.17, 0.068 - 0.1225 + 0.14);
  const dz = pB.x - pA.x;
  const dy = pB.y - pA.y;
  const len = Math.hypot(dz, dy);
  const nz = -dy / len;
  const ny = dz / len;
  const deck = new THREE.Group();
  deck.position.set(0, (pA.y + pB.y) / 2 + ny * 0.012, (pA.x + pB.x) / 2 + nz * 0.012);
  deck.rotation.x = -Math.atan2(ny, nz);
  grupo.add(deck);

  // Rejilla perforada de altavoz (izquierda) con contraste metálico y marco biselado de 4 rieles
  const { lienzo: cGr, ctx: gGr } = crearCanvas(384, 384);
  gGr.fillStyle = '#475970';
  gGr.fillRect(0, 0, 384, 384);
  for (let y = 26; y < 364; y += 26) {
    for (let x = 26; x < 364; x += 26) {
      // Halo de bisel inferior luminoso + cavidad oscura profunda
      gGr.fillStyle = 'rgba(203, 213, 225, 0.45)';
      gGr.beginPath();
      gGr.arc(x, y + 1.8, 8.2, 0, Math.PI * 2);
      gGr.fill();
      gGr.fillStyle = '#090f18';
      gGr.beginPath();
      gGr.arc(x, y, 7.6, 0, Math.PI * 2);
      gGr.fill();
    }
  }
  const texRej = new THREE.CanvasTexture(cGr);
  texRej.colorSpace = THREE.SRGBColorSpace;
  texRej.anisotropy = 4;

  const spX = -0.148;
  const spY = 0.032;
  const spS = 0.168;
  const mkRiel = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    return m;
  };
  deck.add(
    mkRiel(spS + 0.022, 0.011, 0.016, spX, spY + spS / 2 + 0.0055, 0.012, matTrim),
    mkRiel(spS + 0.022, 0.011, 0.016, spX, spY - spS / 2 - 0.0055, 0.012, matTrim),
    mkRiel(0.011, spS, 0.016, spX - spS / 2 - 0.0055, spY, 0.012, matTrim),
    mkRiel(0.011, spS, 0.016, spX + spS / 2 + 0.0055, spY, 0.012, matTrim),
  );
  const rejilla = new THREE.Mesh(
    new THREE.PlaneGeometry(spS, spS),
    new THREE.MeshStandardMaterial({ map: texRej, roughness: 0.45, metalness: 0.35 }),
  );
  rejilla.position.set(spX, spY, 0.009);
  deck.add(rejilla);

  // Botones de reproducción / pausa / borrar dibujados con primitivas vectoriales (cero glyphs tofu).
  const iconos = [
    { tipo: 'atras', col: '#9aa6b5' },
    { tipo: 'play', col: '#6db89b' },
    { tipo: 'pausa', col: '#cfb16a' },
    { tipo: 'stop', col: '#c96f6f' },
  ];
  iconos.forEach((ic, idx) => {
    const { lienzo: cI, ctx: gI } = crearCanvas(96, 96);
    gI.fillStyle = '#2d3540';
    gI.fillRect(0, 0, 96, 96);
    gI.strokeStyle = '#6c7785';
    gI.lineWidth = 4;
    gI.strokeRect(4, 4, 88, 88);
    gI.fillStyle = ic.col;
    if (ic.tipo === 'atras') {
      for (const ox of [22, 48]) {
        gI.beginPath();
        gI.moveTo(ox + 22, 26);
        gI.lineTo(ox + 22, 70);
        gI.lineTo(ox, 48);
        gI.closePath();
        gI.fill();
      }
    } else if (ic.tipo === 'play') {
      gI.beginPath();
      gI.moveTo(34, 24);
      gI.lineTo(70, 48);
      gI.lineTo(34, 72);
      gI.closePath();
      gI.fill();
    } else if (ic.tipo === 'pausa') {
      gI.fillRect(28, 24, 15, 48);
      gI.fillRect(53, 24, 15, 48);
    } else {
      gI.fillRect(28, 28, 40, 40);
    }
    const texI = new THREE.CanvasTexture(cI);
    texI.colorSpace = THREE.SRGBColorSpace;
    const matLado = matBezelOsc;
    const matTop = new THREE.MeshStandardMaterial({ map: texI, roughness: 0.35, metalness: 0.15 });
    const btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.032, 0.012),
      [matLado, matLado, matLado, matLado, matTop, matLado],
    );
    btn.position.set(spX - 0.056 + idx * 0.037, -0.092, 0.012);
    deck.add(btn);
  });

  // Perilla cilíndrica moleteada con estrías 3D, escala base y marca indicadora de posición.
  const dialVolG = new THREE.Group();
  dialVolG.position.set(spX - 0.068, -0.128, 0.008);
  const baseDialVol = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.027, 0.006, 28), matBezelOsc);
  baseDialVol.rotation.x = Math.PI / 2;
  baseDialVol.position.z = 0.003;
  const tamborVol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.021, 0.020, 28),
    new THREE.MeshStandardMaterial({ color: 0x3b4d63, metalness: 0.56, roughness: 0.34 }),
  );
  tamborVol.rotation.x = Math.PI / 2;
  tamborVol.position.z = 0.014;
  tamborVol.castShadow = true;
  dialVolG.add(baseDialVol, tamborVol);
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const estria = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.0032, 0.018), matTrim);
    estria.position.set(Math.cos(a) * 0.0198, Math.sin(a) * 0.0198, 0.014);
    estria.rotation.z = a;
    dialVolG.add(estria);
  }
  const tapaVol = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0175, 0.005, 24), matTrim);
  tapaVol.rotation.x = Math.PI / 2;
  tapaVol.position.z = 0.0245;
  const marcaVol = new THREE.Mesh(
    new THREE.BoxGeometry(0.0032, 0.0115, 0.004),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.3 }),
  );
  marcaVol.position.set(-0.0045, 0.0065, 0.027);
  marcaVol.rotation.z = 0.58;
  dialVolG.add(tapaVol, marcaVol);
  deck.add(dialVolG);

  // Pantalla OLED superior derecha hundida en marco real de 4 rieles con cristal frontal
  const { lienzo: cOled, ctx: gOled } = crearCanvas(512, 192);
  const texOled = new THREE.CanvasTexture(cOled);
  texOled.colorSpace = THREE.SRGBColorSpace;

  const pintarOled = (fase = 0, colorOnda = '#f59e0b', etiqueta = 'BUZÓN · 0000 / 1234') => {
    gOled.fillStyle = '#09101a';
    gOled.fillRect(0, 0, 512, 192);
    gOled.strokeStyle = colorOnda;
    gOled.lineWidth = 4;
    gOled.strokeRect(4, 4, 504, 184);
    gOled.fillStyle = colorOnda;
    gOled.font = '900 28px monospace';
    gOled.textAlign = 'left';
    gOled.fillText(etiqueta, 20, 40);
    gOled.textAlign = 'right';
    gOled.fillText('00:14', 492, 40);
    for (let i = 0; i < 24; i += 1) {
      const h = 14 + Math.round(78 * Math.abs(Math.sin(i * 0.52 + fase)));
      gOled.fillRect(26 + i * 19.5, 118 - h / 2, 11, h);
    }
    texOled.needsUpdate = true;
  };
  pintarOled(0);

  const olX = 0.104;
  const olY = 0.088;
  const olW = 0.258;
  const olH = 0.080;
  deck.add(
    mkRiel(olW + 0.024, 0.012, 0.018, olX, olY + olH / 2 + 0.006, 0.012, matBezelOsc),
    mkRiel(olW + 0.024, 0.012, 0.018, olX, olY - olH / 2 - 0.006, 0.012, matBezelOsc),
    mkRiel(0.012, olH, 0.018, olX - olW / 2 - 0.006, olY, 0.012, matBezelOsc),
    mkRiel(0.012, olH, 0.018, olX + olW / 2 + 0.006, olY, 0.012, matBezelOsc),
  );
  const pantOled = new THREE.Mesh(
    new THREE.PlaneGeometry(olW, olH),
    new THREE.MeshBasicMaterial({ map: texOled }),
  );
  pantOled.position.set(olX, olY, 0.009);
  const cristalOled = new THREE.Mesh(
    new THREE.PlaneGeometry(olW, olH),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transparent: true, opacity: 0.10, roughness: 0.06, metalness: 0.05, clearcoat: 1.0,
    }),
  );
  cristalOled.position.set(olX, olY, 0.016);
  deck.add(pantOled, cristalOled);

  // Teclado numérico 3×4 con teclas 1:1 cuadradas en marco empotrado (cero distorsión de dígitos)
  const kpX = 0.104;
  const kpY = -0.052;
  deck.add(
    mkRiel(0.184, 0.172, 0.006, kpX, kpY, 0.005, new THREE.MeshStandardMaterial({ color: 0x182334, roughness: 0.72, metalness: 0.2 })),
  );
  const teclas = {};
  const orden = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  orden.forEach((dig, idx) => {
    const col = idx % 3;
    const fil = Math.floor(idx / 3);
    // Canvas exactamente 128×128 (1:1) mapeado a cara frontal 0.034×0.034 (1:1)
    const { lienzo: cT, ctx: gT } = crearCanvas(128, 128);
    gT.fillStyle = '#31445e';
    gT.fillRect(0, 0, 128, 128);
    gT.strokeStyle = '#607694';
    gT.lineWidth = 6;
    gT.strokeRect(5, 5, 118, 118);
    gT.fillStyle = '#f1f5f9';
    gT.textAlign = 'center';
    gT.textBaseline = 'middle';
    gT.font = '900 72px sans-serif';
    gT.fillText(dig, 64, 68);
    const texT = new THREE.CanvasTexture(cT);
    texT.colorSpace = THREE.SRGBColorSpace;
    texT.anisotropy = 4;

    const { lienzo: cE, ctx: gE } = crearCanvas(128, 128);
    gE.fillStyle = '#000000';
    gE.fillRect(0, 0, 128, 128);
    gE.strokeStyle = '#ffffff';
    gE.lineWidth = 6;
    gE.strokeRect(6, 6, 116, 116);
    gE.fillStyle = '#ffffff';
    gE.textAlign = 'center';
    gE.textBaseline = 'middle';
    gE.font = '900 72px sans-serif';
    gE.fillText(dig, 64, 68);
    const texE = new THREE.CanvasTexture(cE);

    const matTop = new THREE.MeshStandardMaterial({
      map: texT,
      color: 0xffffff,
      emissive: new THREE.Color(0x000000),
      emissiveMap: texE,
      emissiveIntensity: 0,
      roughness: 0.48,
      metalness: 0.14,
    });
    const tecla = new THREE.Mesh(
      new THREE.BoxGeometry(0.034, 0.034, 0.015),
      [matBezelOsc, matBezelOsc, matBezelOsc, matBezelOsc, matTop, matBezelOsc],
    );
    tecla.position.set(kpX - 0.048 + col * 0.048, kpY + 0.0585 - fil * 0.039, 0.014);
    tecla.castShadow = true;
    deck.add(tecla);
    teclas[dig] = matTop;
  });

  // Tapa frontal abatible con placa grabada «BUZÓN DE VOZ», ranuras horizontales y tornillos reales.
  const { lienzo: cTapa, ctx: gTapa } = crearCanvas(512, 96);
  gTapa.fillStyle = '#3c4f66';
  gTapa.fillRect(0, 0, 512, 96);
  gTapa.strokeStyle = '#94a3b8';
  gTapa.lineWidth = 4;
  gTapa.strokeRect(4, 4, 504, 88);
  gTapa.strokeStyle = '#182334';
  gTapa.lineWidth = 3;
  gTapa.strokeRect(10, 10, 492, 76);
  // Tornillos laterales.
  for (const tx of [28, 484]) {
    gTapa.fillStyle = '#cbd5e1';
    gTapa.beginPath();
    gTapa.arc(tx, 48, 9, 0, Math.PI * 2);
    gTapa.fill();
    gTapa.strokeStyle = '#1e293b';
    gTapa.lineWidth = 2.5;
    gTapa.beginPath();
    gTapa.moveTo(tx - 6, 48);
    gTapa.lineTo(tx + 6, 48);
    gTapa.stroke();
  }
  // Ranura de módulo superior + texto grabado + rejilla horizontal a la derecha.
  gTapa.fillStyle = '#0c1420';
  gTapa.fillRect(52, 18, 286, 10);
  gTapa.fillStyle = '#e2e8f0';
  gTapa.font = '900 30px sans-serif';
  gTapa.textAlign = 'left';
  gTapa.textBaseline = 'middle';
  gTapa.fillText('BUZÓN DE VOZ', 56, 58);
  for (let i = 0; i < 4; i += 1) {
    gTapa.fillStyle = '#0c1420';
    gTapa.fillRect(354, 22 + i * 16, 106, 8);
    gTapa.fillStyle = 'rgba(226,232,240,0.28)';
    gTapa.fillRect(354, 30 + i * 16, 106, 2);
  }
  const texTapa = new THREE.CanvasTexture(cTapa);
  texTapa.colorSpace = THREE.SRGBColorSpace;
  texTapa.anisotropy = 4;

  const pivoteTapa = new THREE.Group();
  pivoteTapa.position.set(-0.148, 0.032, 0.172);
  const tapa = new THREE.Mesh(
    new THREE.BoxGeometry(0.184, 0.034, 0.012),
    [matBezelOsc, matBezelOsc, matTrim, matBezelOsc, new THREE.MeshStandardMaterial({ map: texTapa, roughness: 0.40, metalness: 0.48 }), matBezelOsc],
  );
  tapa.position.set(0, 0.017, 0.006);
  tapa.castShadow = true;
  pivoteTapa.add(tapa);
  grupo.add(pivoteTapa);

  // Pequeña placa/rejilla lateral derecha en el faldón frontal para equilibrar el diseño industrial.
  const { lienzo: cVent, ctx: gVent } = crearCanvas(256, 64);
  gVent.fillStyle = '#1b2636';
  gVent.fillRect(0, 0, 256, 64);
  gVent.strokeStyle = '#607694';
  gVent.lineWidth = 3;
  gVent.strokeRect(3, 3, 250, 58);
  for (let i = 0; i < 9; i += 1) {
    gVent.fillStyle = '#090e16';
    gVent.fillRect(18 + i * 25, 14, 14, 36);
  }
  const texVent = new THREE.CanvasTexture(cVent);
  texVent.colorSpace = THREE.SRGBColorSpace;
  const rejVent = new THREE.Mesh(
    new THREE.PlaneGeometry(0.115, 0.026),
    new THREE.MeshStandardMaterial({ map: texVent, roughness: 0.55, metalness: 0.35 }),
  );
  rejVent.position.set(0.104, 0.049, 0.183);
  grupo.add(rejVent);

  // Piloto LED elevado sobre torreta cromada adelantada para máxima visibilidad frontal.
  const px = 0.210;
  const py = 0.282;
  const pz = -0.095;
  const matPilotoCore = new THREE.MeshStandardMaterial({
    color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.5, roughness: 0.2,
  });
  const matLentePiloto = new THREE.MeshPhysicalMaterial({
    color: 0xf87171, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.05, clearcoat: 1.0,
  });
  const anilloBase = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.037, 0.034, 24), matBezelOsc);
  anilloBase.position.set(px, py - 0.008, pz);
  const biselCromo = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 14, 28), matTrim);
  biselCromo.rotation.x = Math.PI / 2;
  biselCromo.position.set(px, py + 0.010, pz);
  const nucleoLed = new THREE.Mesh(new THREE.SphereGeometry(0.015, 16, 12), matPilotoCore);
  nucleoLed.position.set(px, py + 0.018, pz);
  const domoPiloto = new THREE.Mesh(new THREE.SphereGeometry(0.024, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2), matLentePiloto);
  domoPiloto.position.set(px, py + 0.010, pz);
  grupo.add(anilloBase, biselCromo, nucleoLed, domoPiloto);

  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  const resaltarTeclas = (lista = [], colorHex = '#f59e0b', intensidad = 0.95) => {
    const set = new Set(lista.map(String));
    Object.entries(teclas).forEach(([k, m]) => {
      if (set.has(k)) {
        m.emissive.set(colorHex);
        m.emissiveIntensity = intensidad;
      } else {
        m.emissive.set('#000000');
        m.emissiveIntensity = 0;
      }
    });
  };
  resaltarTeclas(['0'], '#f59e0b', 0.95);

  return {
    grupo,
    resaltarTeclas,
    setOnda(t = 0, colorHex = '#f59e0b', etiqueta = 'BUZÓN · 0000 / 1234') {
      pintarOled(t * 5, colorHex, etiqueta);
    },
    abrirTapa(k = 0) {
      pivoteTapa.rotation.x = Math.max(0, Math.min(1, k)) * 1.1;
    },
    setPiloto(colorHex, intensidad = 1.5) {
      matPilotoCore.color.set(colorHex);
      matPilotoCore.emissive.set(colorHex);
      matPilotoCore.emissiveIntensity = intensidad;
      matLentePiloto.color.set(colorHex);
    },
  };
}

/**
 * Pieza 4 (maqueta): Red de cadena de nodos (2.20 × 0.90 × 1.10 m).
 * Rasgos: (1) riel curvado en abanico con 4 mini pedestales escalonados,
 * (2) 4 placas de retrato enmarcadas (Hermana, Tú, Hijo, Primo) con anillos LED,
 * (3) 3 puentes luminosos arqueados con pulsos en efecto dominó.
 */
export function crearRedCadenaNodos({ escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'red_cadena_nodos';

  const metalBase = crearTexturaMetalCepillado({ base: '#34465e', semilla: 82, contraste: 8 });
  const matBase = new THREE.MeshStandardMaterial({
    map: metalBase.map, bumpMap: metalBase.bumpMap, bumpScale: 0.002, metalness: 0.55, roughness: 0.36,
  });
  const matTrim = new THREE.MeshStandardMaterial({ color: 0xaab8c8, metalness: 0.78, roughness: 0.24 });

  // Propagación coherente desde HERMANA (rojo origen → rojo/coral → naranja → ámbar)
  const nodosInfo = [
    { nombre: 'HERMANA', variante: 'hermana', pos: [-0.78, 0, -0.14], rotY: 0.24, ropa: '#b85a3a', pelo: '#361f18', acento: '#ef4444', ondaPelo: true },
    { nombre: 'TÚ', variante: 'tu', pos: [-0.26, 0, 0.16], rotY: 0.08, ropa: '#2b6f7c', pelo: '#2a1d17', acento: '#f87171', ondaPelo: false },
    { nombre: 'HIJO', variante: 'hijo', pos: [0.26, 0, 0.16], rotY: -0.08, ropa: '#347a56', pelo: '#3d281a', acento: '#f97316', ondaPelo: false },
    { nombre: 'PRIMO', variante: 'primo', pos: [0.78, 0, -0.14], rotY: -0.24, ropa: '#3b4f78', pelo: '#1c1816', acento: '#f59e0b', ondaPelo: false },
  ];

  // Riel curvado metálico que conecta físicamente los 4 pedestales
  const ptsRiel = nodosInfo.map((n) => new THREE.Vector3(n.pos[0], 0.032, n.pos[2]));
  const riel = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsRiel), 48, 0.044, 18, false),
    matBase,
  );
  riel.scale.y = 0.55;
  riel.position.y = 0.016;
  riel.receiveShadow = true;
  grupo.add(riel);

  const nodos = [];
  const terminales = [];
  nodosInfo.forEach((info, i) => {
    const nG = new THREE.Group();
    nG.position.set(...info.pos);
    nG.rotation.y = info.rotY;

    const baseN = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.195, 0.056, 48), matBase);
    baseN.position.y = 0.028;
    baseN.receiveShadow = true;
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.25, 32), matTrim);
    poste.position.y = 0.17;
    poste.castShadow = true;
    const matAro = new THREE.MeshStandardMaterial({
      color: info.acento, emissive: info.acento, emissiveIntensity: 0.8, roughness: 0.24,
    });
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 16, 48), matAro);
    aro.rotation.x = Math.PI / 2;
    aro.position.y = 0.062;

    // Marco retrato más grande para que los 4 nombres y rostros se lean perfectos
    const fw = 0.38;
    const fh = 0.45;
    const fy = 0.50;
    const marco = new THREE.Mesh(
      new THREE.ExtrudeGeometry(formaRedondeada(fw, fh, 0.026), {
        depth: 0.028, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3,
      }).center(),
      matTrim,
    );
    marco.position.y = fy;
    marco.castShadow = true;

    const tex = crearTexturaRetrato({
      nombre: info.nombre,
      variante: info.variante,
      ropa: info.ropa,
      pelo: info.pelo,
      acento: info.acento,
      ondaPelo: info.ondaPelo,
      fuenteNombre: 58,
    });
    const foto = new THREE.Mesh(
      new THREE.PlaneGeometry(fw - 0.04, fh - 0.04),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    foto.position.set(0, fy, 0.022);

    // Terminales metálicos reales en los flancos del marco para enchufar cables continuos
    const lugY = 0.48;
    const lugX = fw / 2 + 0.014;
    if (i > 0) {
      const lugIzq = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.032, 20), matTrim);
      lugIzq.rotation.z = Math.PI / 2;
      lugIzq.position.set(-lugX, lugY, 0);
      nG.add(lugIzq);
    }
    if (i < nodosInfo.length - 1) {
      const lugDer = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.032, 20), matTrim);
      lugDer.rotation.z = Math.PI / 2;
      lugDer.position.set(lugX, lugY, 0);
      nG.add(lugDer);
    }

    nG.add(baseN, poste, aro, marco, foto);
    grupo.add(nG);
    nG.updateMatrixWorld(true);
    terminales.push({
      izq: new THREE.Vector3(-lugX - 0.004, lugY, 0).applyMatrix4(nG.matrix),
      der: new THREE.Vector3(lugX + 0.004, lugY, 0).applyMatrix4(nG.matrix),
    });
    nodos.push({ grupo: nG, matAro, info, idx: i });
  });

  // 3 cables arqueados continuos (TubeGeometry) enchufados exactamente a los terminales laterales
  const puentes = [];
  const coloresPuente = [0xef4444, 0xf97316, 0xf59e0b];
  for (let i = 0; i < nodosInfo.length - 1; i += 1) {
    const pA = terminales[i].der;
    const pB = terminales[i + 1].izq;
    const mid = pA.clone().lerp(pB, 0.5);
    const c1 = pA.clone().lerp(mid, 0.45).add(new THREE.Vector3(0, -0.10, 0.02));
    const c2 = pB.clone().lerp(mid, 0.45).add(new THREE.Vector3(0, -0.10, 0.02));
    const curva = new THREE.CatmullRomCurve3([pA, c1, mid.clone().add(new THREE.Vector3(0, -0.12, 0.03)), c2, pB]);
    const matCable = new THREE.MeshStandardMaterial({
      color: coloresPuente[i],
      emissive: coloresPuente[i],
      emissiveIntensity: 0.72,
      roughness: 0.25,
      metalness: 0.28,
    });
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curva, 36, 0.013, 14, false), matCable);
    cable.castShadow = true;
    grupo.add(cable);
    puentes.push({
      grupo: cable,
      setColor(col) {
        matCable.color.set(col);
        matCable.emissive.set(col);
      },
      actualizar(t = 0, activo = 1) {
        matCable.emissiveIntensity = activo > 0.2 ? 0.55 + 0.35 * Math.sin(t * 4) : 0.08;
      },
    });
  }

  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  return {
    grupo,
    nodos,
    puentes,
    actualizar(t = 0, pasosActivos = 3, modoAlerta = false) {
      puentes.forEach((p, i) => {
        const activo = i < pasosActivos ? 1 : 0.08;
        p.setColor(modoAlerta ? 0xef4444 : coloresPuente[i]);
        p.actualizar(t - i * 0.25, activo);
      });
      nodos.forEach((n, i) => {
        n.matAro.emissiveIntensity = i <= pasosActivos ? 0.85 + 0.25 * Math.sin(t * 4 + i) : 0.15;
        n.matAro.color.set(modoAlerta ? 0xef4444 : n.info.acento);
        n.matAro.emissive.set(modoAlerta ? 0xef4444 : n.info.acento);
      });
    },
  };
}

/**
 * Pieza 5 (escritorio): Bandeja de correo muerta (0.58 × 0.34 × 0.44 m).
 * Rasgos: (1) bandeja industrial de acero oscuro con laterales acanalados y rótulo SOPORTE · SIN ATENCIÓN,
 * (2) pila desbordada de sobres reutilizados (crearSobre), (3) LED apagado/rojo muerto + telaraña fina y polvo.
 */
/** Construye un sobre de oficina limpio (cara frontal arriba con sello no estirado, cero mezcla de solapa trasera). */
function crearSobreOficial({ idx = 0 } = {}) {
  const g = new THREE.Group();
  const W = 0.36;
  const D = 0.235;
  const T = 0.0038;
  const papeles = ['#efe7d4', '#e0d5bd', '#f4ede0', '#d4c6ab'];
  const bg = papeles[idx % papeles.length];

  const { lienzo, ctx } = crearCanvas(512, 336);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 336);
  // Borde sutil de pliego de papel
  ctx.strokeStyle = 'rgba(130, 114, 88, 0.28)';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 504, 328);

  // Remitente discreto arriba izquierda
  ctx.fillStyle = 'rgba(65, 75, 92, 0.65)';
  ctx.fillRect(30, 32, 118, 7);
  ctx.fillRect(30, 48, 86, 6);
  ctx.fillRect(30, 62, 102, 6);

  // Estampilla / timbre postal esquina superior derecha
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(424, 28, 56, 68);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.strokeRect(428, 32, 48, 60);
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(452, 62, 14, 0, Math.PI * 2);
  ctx.fill();

  // Líneas suaves de destinatario (centro-abajo)
  ctx.fillStyle = 'rgba(55, 65, 81, 0.38)';
  ctx.fillRect(110, 244, 260, 6);
  ctx.fillRect(110, 264, 210, 6);
  ctx.fillRect(110, 284, 155, 6);

  // Sello rectangular azul con proporción natural (inclinación y posición ligeramente distintas por sobre)
  const selloRot = ((idx * 17) % 11 - 5) * 0.018;
  const selloX = 248 + ((idx * 29) % 7 - 3) * 10;
  const selloY = 166 + ((idx * 13) % 5 - 2) * 8;
  ctx.save();
  ctx.translate(selloX, selloY);
  ctx.rotate(selloRot);
  ctx.strokeStyle = 'rgba(30, 64, 175, 0.84)';
  ctx.lineWidth = 6;
  rectRedondeado(ctx, -118, -46, 236, 92, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(30, 64, 175, 0.88)';
  ctx.font = '900 30px sans-serif';
  ctx.fillText('AVISO', 0, -14);
  ctx.fillText('OFICIAL', 0, 20);
  ctx.restore();

  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const matCanto = new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xd2c4a8 : 0xb2a284, roughness: 0.94, metalness: 0.0 });
  const matTop = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.0 });
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(W, T, D),
    [matCanto, matCanto, matTop, matCanto, matCanto, matCanto],
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  // Pliegue sutil de solapa trasera/sombra lateral inferior para distinguir cada sobre individual
  const sombraInf = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.006, 0.0012, D - 0.006),
    new THREE.MeshBasicMaterial({ color: 0x261f16, transparent: true, opacity: 0.55 }),
  );
  sombraInf.position.y = -T / 2 - 0.0005;
  g.add(mesh, sombraInf);
  return g;
}

export function crearBandejaCorreoMuerta({ escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'bandeja_correo_muerta';

  // Acero gris pizarra claramente legible en estudio oscuro (sin fundirse con el fondo negro)
  const acero = crearTexturaMetalCepillado({ base: '#7e91a8', semilla: 66, contraste: 10 });
  const matAcero = new THREE.MeshStandardMaterial({
    map: acero.map, bumpMap: acero.bumpMap, bumpScale: 0.0022, metalness: 0.36, roughness: 0.38,
  });
  const matBorde = new THREE.MeshStandardMaterial({ color: 0xb0c0d4, metalness: 0.62, roughness: 0.28 });

  const W = 0.56;
  const D = 0.40;
  const H = 0.165;
  const T = 0.022;

  // 4 topes de goma inferiores
  for (const sx of [-0.23, 0.23]) {
    for (const sz of [-0.15, 0.15]) {
      const pie = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.020, 0.012, 16),
        new THREE.MeshStandardMaterial({ color: 0x16202e, roughness: 0.9 }),
      );
      pie.position.set(sx, 0.006, sz);
      grupo.add(pie);
    }
  }

  // Piso y pared trasera
  const yBase = 0.012;
  const fondo = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), matAcero);
  fondo.position.y = yBase + T / 2;
  fondo.receiveShadow = true;
  fondo.castShadow = true;
  const trasera = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), matAcero);
  trasera.position.set(0, yBase + H / 2, -D / 2 + T / 2);
  trasera.castShadow = true;
  trasera.receiveShadow = true;
  grupo.add(fondo, trasera);

  // Paredes laterales limpias con perfil rebajado al frente (ExtrudeGeometry, sin piezas sueltas)
  const perfilLat = new THREE.Shape();
  perfilLat.moveTo(-D / 2, 0);
  perfilLat.lineTo(D / 2, 0);
  perfilLat.lineTo(D / 2, 0.095);
  perfilLat.lineTo(D / 2 - 0.11, 0.095);
  perfilLat.lineTo(-D / 2 + 0.14, H);
  perfilLat.lineTo(-D / 2, H);
  perfilLat.closePath();
  const geoLat = new THREE.ExtrudeGeometry(perfilLat, {
    depth: T, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2,
  });
  geoLat.center();
  geoLat.rotateY(Math.PI / 2);

  for (const sx of [-1, 1]) {
    const lat = new THREE.Mesh(geoLat, matAcero);
    lat.position.set(sx * (W / 2 - T / 2), yBase + H / 2, 0);
    lat.castShadow = true;
    lat.receiveShadow = true;
    grupo.add(lat);
  }

  // Labio frontal rebajado con placa "SOPORTE · SIN ATENCIÓN"
  const labioF = new THREE.Mesh(new THREE.BoxGeometry(W, 0.080, T), matAcero);
  labioF.position.set(0, yBase + 0.040, D / 2 - T / 2);
  labioF.castShadow = true;
  grupo.add(labioF);

  const remateSup = new THREE.Mesh(new THREE.BoxGeometry(W + 0.008, 0.009, T + 0.008), matBorde);
  remateSup.position.set(0, yBase + 0.080, D / 2 - T / 2);
  grupo.add(remateSup);

  // Canvas 760×100 (7.60:1) iguala la geometría 0.44×0.058 (7.59:1) para caracteres 1:1 sin estiramiento.
  const { lienzo, ctx } = crearCanvas(760, 100);
  ctx.fillStyle = '#141117';
  ctx.fillRect(0, 0, 760, 100);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 750, 90);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fecaca';
  ctx.font = '900 42px sans-serif';
  ctx.fillText('SOPORTE · SIN ATENCIÓN', 380, 52);
  const texPlaca = new THREE.CanvasTexture(lienzo);
  texPlaca.colorSpace = THREE.SRGBColorSpace;
  texPlaca.anisotropy = 4;

  const marcoPlaca = new THREE.Mesh(new THREE.BoxGeometry(0.455, 0.068, 0.008), matBorde);
  marcoPlaca.position.set(-0.022, yBase + 0.040, D / 2 + 0.002);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.058), new THREE.MeshBasicMaterial({ map: texPlaca }));
  placa.position.set(-0.022, yBase + 0.040, D / 2 + 0.007);
  grupo.add(marcoPlaca, placa);

  // LED apagado rojo con arandela/bisel metálico real (no canica flotando)
  const aroLed = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.008, 20), matBorde);
  aroLed.rotation.x = Math.PI / 2;
  aroLed.position.set(0.236, yBase + 0.040, D / 2 + 0.002);
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.0095, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x991b1b, emissiveIntensity: 0.45, roughness: 0.22 }),
  );
  led.position.set(0.236, yBase + 0.040, D / 2 + 0.005);
  grupo.add(aroLed, led);

  // Pila de 11 sobres individuales con separación sutil (0.0022 m) y desplazamiento/giro por sobre
  const yPisoInt = yBase + T;
  const espesorSobre = 0.0038;
  const separacion = 0.0022;
  const pasoSobre = espesorSobre + separacion;
  const sobres = [];
  for (let i = 0; i < 11; i += 1) {
    const s = crearSobreOficial({ idx: i });
    const desvioX = Math.sin(i * 1.9 + 0.4) * 0.016 + ((i % 3) - 1) * 0.006;
    const desvioZ = Math.cos(i * 1.6 + 0.2) * 0.010 + ((i % 2) ? 0.005 : -0.005);
    const giroY = Math.sin(i * 2.1 + 0.5) * 0.062;
    s.position.set(desvioX, yPisoInt + i * pasoSobre + espesorSobre / 2, desvioZ);
    s.rotation.set(0, giroY, 0);
    grupo.add(s);
    sobres.push(s);
  }

  // Polvo tenue detrás de la pila (sin líneas grises atravesadas)
  const polvo = crearHumo(5, '#64748b', { ancho: 0.34, alto: 0.24, talla: 0.14, opacidad: 0.12 });
  polvo.position.set(0, 0.20, -0.06);
  grupo.add(polvo);

  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  return {
    grupo,
    sobres,
    polvo,
    setCantidadSobres(n = 11) {
      sobres.forEach((s, i) => { s.visible = i < n; });
    },
    setPolvo(t = 0) {
      polvo.sube(t, 0.25, 0.9);
    },
  };
}

/**
 * Pieza 6 (macro de escritorio): Chip nano-SIM con bandeja eyectora y alfiler extractor.
 * Montado con ligera inclinación de exhibición (~22°) para que contactos dorados y biseles brillen.
 */
export function crearChipSimConBandeja({ escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'chip_sim_con_bandeja';

  // Aluminio mecanizado limpio (cepillado sutil sin bandas horizontales fuertes)
  const acero = crearTexturaMetalCepillado({ base: '#b8c6d4', semilla: 99, contraste: 6 });
  const matAcero = new THREE.MeshStandardMaterial({
    map: acero.map, bumpMap: acero.bumpMap, bumpScale: 0.0012, metalness: 0.84, roughness: 0.27,
  });
  const matChasisTel = new THREE.MeshStandardMaterial({
    color: 0x415670, metalness: 0.56, roughness: 0.34,
  });
  const matCavidad = new THREE.MeshStandardMaterial({
    color: 0x0a1018, roughness: 0.9, metalness: 0.15,
  });

  // Base tipo borde lateral mecanizado de smartphone CON RANURA REAL (Shape + hole)
  const marcoChasis = formaRedondeada(0.46, 0.18, 0.040);
  const ranuraSim = formaRedondeada(0.296, 0.036, 0.012);
  const ptsR = ranuraSim.getPoints(32);
  const pathRanura = new THREE.Path();
  ptsR.forEach((p, idx) => {
    const rx = p.x - 0.045;
    const ry = p.y;
    if (idx === 0) pathRanura.moveTo(rx, ry);
    else pathRanura.lineTo(rx, ry);
  });
  pathRanura.closePath();
  marcoChasis.holes.push(pathRanura);

  const cuerpoChasis = new THREE.Mesh(
    new THREE.ExtrudeGeometry(marcoChasis, {
      depth: 0.046, curveSegments: 24, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.007, bevelSegments: 6,
    }).rotateX(Math.PI / 2).center(),
    matChasisTel,
  );
  cuerpoChasis.position.y = 0.030;
  cuerpoChasis.castShadow = true;
  cuerpoChasis.receiveShadow = true;
  grupo.add(cuerpoChasis);

  // Suelo oscuro interno de la ranura + borde cromado del lateral del teléfono
  const pisoCavidad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.06), matCavidad);
  pisoCavidad.position.set(-0.045, 0.008, 0);
  grupo.add(pisoCavidad);

  // Rejilla sutil de altavoz/puerto en el frente del lateral para leerlo como chasis de celular
  for (let i = 0; i < 5; i += 1) {
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 14), matCavidad);
    pt.rotation.x = Math.PI / 2;
    pt.position.set(0.11 + i * 0.018, 0.030, 0.092);
    grupo.add(pt);
  }

  // Bandeja eyectora emergiendo verticalmente desde el centro de la ranura real (holgura limpia)
  const montaje = new THREE.Group();
  montaje.position.set(-0.045, 0.215, 0);
  grupo.add(montaje);

  // Cuerpo de la bandeja + orificio de expulsión REAL perforado (sin botón tipo Home)
  const shapeBand = formaRedondeada(0.278, 0.345, 0.028);
  const holeSim = new THREE.Path();
  holeSim.moveTo(-0.098, -0.095);
  holeSim.lineTo(0.098, -0.095);
  holeSim.lineTo(0.098, 0.095);
  holeSim.lineTo(0.046, 0.147);
  holeSim.lineTo(-0.098, 0.147);
  holeSim.closePath();
  shapeBand.holes.push(holeSim);

  // Orificio biselado real (pinhole) perforado en la pestaña inferior derecha de la bandeja
  const pinholeX = 0.072;
  const pinholeY = -0.138;
  const holePin = new THREE.Path();
  holePin.absarc(pinholeX, pinholeY, 0.0115, 0, Math.PI * 2, true);
  shapeBand.holes.push(holePin);

  const bandeja = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shapeBand, {
      depth: 0.018, curveSegments: 28, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 6,
    }).center(),
    matAcero,
  );
  bandeja.castShadow = true;
  bandeja.receiveShadow = true;
  montaje.add(bandeja);

  // Respaldo fino negro en el rebaje de la SIM (deja ver labio interior y holgura)
  const rebajeSim = new THREE.Mesh(new THREE.BoxGeometry(0.212, 0.258, 0.006), matCavidad);
  rebajeSim.position.set(0, 0.026, -0.007);
  montaje.add(rebajeSim);

  // Collarín metálico biselado del pinhole + cavidad trasera profunda (sin disco negro plano)
  const collarPin = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0032, 20, 48), matAcero);
  collarPin.position.set(pinholeX, pinholeY, 0.010);
  const fondoPin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 36), matCavidad);
  fondoPin.rotation.x = Math.PI / 2;
  fondoPin.position.set(pinholeX, pinholeY, -0.010);
  montaje.add(collarPin, fondoPin);

  // Nano-SIM con holgura visible (~5 mm) y 8 contactos en lámina fina dorada (0.0015 m)
  const simGroup = new THREE.Group();
  const simShape = new THREE.Shape();
  simShape.moveTo(-0.088, -0.088);
  simShape.lineTo(0.088, -0.088);
  simShape.lineTo(0.088, 0.086);
  simShape.lineTo(0.040, 0.134);
  simShape.lineTo(-0.088, 0.134);
  simShape.closePath();

  const simCuerpo = new THREE.Mesh(
    new THREE.ExtrudeGeometry(simShape, {
      depth: 0.012, curveSegments: 24, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.002, bevelSegments: 6,
    }).center(),
    new THREE.MeshStandardMaterial({ color: 0x0d5948, roughness: 0.34, metalness: 0.14 }),
  );
  simCuerpo.castShadow = true;
  simGroup.add(simCuerpo);

  // Base oscura fina del dieléctrico + 8 láminas metálicas de oro real cepillado (0.0015 m)
  // color: 0xffffff para NO doble-multiplicar la textura dorada (evita tono mostaza)
  const oroCep = crearTexturaMetalCepillado({ base: '#fbe182', semilla: 77, contraste: 16 });
  oroCep.map.wrapS = oroCep.map.wrapT = THREE.RepeatWrapping;
  oroCep.map.repeat.set(22, 22);
  oroCep.bumpMap.wrapS = oroCep.bumpMap.wrapT = THREE.RepeatWrapping;
  oroCep.bumpMap.repeat.set(22, 22);
  const matChip = new THREE.MeshStandardMaterial({
    map: oroCep.map,
    bumpMap: oroCep.bumpMap,
    bumpScale: 0.0008,
    color: 0xffffff,
    metalness: 0.95,
    roughness: 0.14,
    envMapIntensity: 2.4,
    emissive: 0xe8b93a,
    emissiveIntensity: 0.03,
  });
  // Luz especular local suave para que el oro metálico brille sin lavarse a blanco-amarillo
  const luzOroA = new THREE.PointLight(0xffde82, 0.46, 0.42, 1.6);
  luzOroA.position.set(0.06, 0.04, 0.24);
  const luzOroB = new THREE.PointLight(0xffefc2, 0.20, 0.36, 1.7);
  luzOroB.position.set(-0.05, 0.08, 0.22);
  simGroup.add(luzOroA, luzOroB);
  const basePad = new THREE.Mesh(
    new THREE.BoxGeometry(0.138, 0.142, 0.0010),
    new THREE.MeshStandardMaterial({ color: 0x09352b, roughness: 0.55 }),
  );
  basePad.position.set(0, -0.004, 0.0086);
  simGroup.add(basePad);

  const crearPad = (x, y, w, h) => {
    const geo = new THREE.ExtrudeGeometry(formaRedondeada(w, h, 0.006), {
      depth: 0.0009, curveSegments: 20, bevelEnabled: true, bevelThickness: 0.0003, bevelSize: 0.0006, bevelSegments: 5,
    }).center();
    const p = new THREE.Mesh(geo, matChip);
    p.position.set(x, y, 0.0097);
    simGroup.add(p);
  };
  // Patrón limpio de 8 contactos separados sin líneas superpuestas ni brillos pintados
  const ys = [0.044, -0.004, -0.052];
  ys.forEach((py) => {
    crearPad(-0.044, py, 0.038, 0.040);
    crearPad(0.044, py, 0.038, 0.040);
  });
  crearPad(0, 0.044, 0.038, 0.040);
  crearPad(0, -0.028, 0.038, 0.088);

  simGroup.position.set(0, 0.026, 0.003);
  montaje.add(simGroup);

  // Pin eyector cromado apoyado plano a la derecha del chasis (sin clipping ni tapar la bandeja).
  const pinGroup = new THREE.Group();
  const matPinCromo = new THREE.MeshStandardMaterial({
    color: 0xecf2f8,
    metalness: 0.95,
    roughness: 0.14,
    envMapIntensity: 2.0,
  });
  const puntaAguja = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0024, 0.0008, 0.012, 18),
    matPinCromo,
  );
  puntaAguja.rotation.z = Math.PI / 2;
  puntaAguja.position.set(-0.072, 0.004, 0);
  puntaAguja.castShadow = true;

  const aguja = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0024, 0.0024, 0.068, 18),
    matPinCromo,
  );
  aguja.rotation.z = Math.PI / 2;
  aguja.position.set(-0.032, 0.004, 0);
  aguja.castShadow = true;

  const cuelloPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0046, 0.0028, 0.012, 18),
    matPinCromo,
  );
  cuelloPin.rotation.z = Math.PI / 2;
  cuelloPin.position.set(0.008, 0.004, 0);

  const aroPin = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.0038, 18, 40),
    matPinCromo,
  );
  aroPin.rotation.x = Math.PI / 2;
  aroPin.position.set(0.034, 0.004, 0);
  aroPin.castShadow = true;

  pinGroup.add(puntaAguja, aguja, cuelloPin, aroPin);
  pinGroup.position.set(0.32, 0.0, 0.02);
  pinGroup.rotation.y = 0.25;
  grupo.add(pinGroup);

  // Leve giro en Y para que se lean ranura, grosor del aluminio, relieve dorado y gota del extractor
  grupo.rotation.y = 0.28;
  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  return {
    grupo,
    simGroup,
    setExtraccion(k = 0) {
      const u = Math.max(0, Math.min(1, k));
      // Mantiene la SIM asentada dentro de la cavidad biselada de la bandeja (sin sobresalir).
      simGroup.position.z = 0.003 + u * 0.005;
      simGroup.position.y = 0.026;
    },
    setBrilloContactos(v = 0.15) {
      matChip.emissiveIntensity = Math.min(0.45, v);
    },
  };
}

/**
 * Pieza 7 (escritorio): Calendario flip mecánico de 7 días (0.62 × 0.56 × 0.24 m).
 * Rasgos: (1) base A-frame en nogal oscuro y acero, (2) 7 tarjetas gruesas DÍA 1..DÍA 7 sobre
 * twin-loop rings cromados que giran una a una, (3) barra superior metálica para candado ámbar.
 */
/** Candado mecánico de latón/ámbar con cerradura profunda real (sin franja pegatina ni arco al vacío). */
function crearCandadoColgado() {
  const grupo = new THREE.Group();
  const matCuerpo = new THREE.MeshStandardMaterial({ color: 0xe6841c, metalness: 0.48, roughness: 0.30 });
  const matLaton = new THREE.MeshStandardMaterial({ color: 0xd4a644, metalness: 0.88, roughness: 0.24 });
  const matCromo = new THREE.MeshStandardMaterial({ color: 0xdbe3ee, metalness: 0.90, roughness: 0.18 });
  const matHoyo = new THREE.MeshStandardMaterial({ color: 0x090c12, roughness: 0.92, metalness: 0.1 });

  const W = 0.092;
  const H = 0.082;
  const D = 0.036;

  // Cuerpo biselado
  const cuerpo = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(W, H, 0.014), {
      depth: D, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3,
    }).center(),
    matCuerpo,
  );
  cuerpo.castShadow = true;
  grupo.add(cuerpo);

  // 4 remaches cromados en esquinas
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const rem = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.005, 0.006, 12), matCromo);
      rem.rotation.x = Math.PI / 2;
      rem.position.set(sx * (W / 2 - 0.012), sy * (H / 2 - 0.012), D / 2 + 0.0055);
      grupo.add(rem);
    }
  }

  // Cilindro de cerradura real: aro latón en relieve + cavidad oscura en forma de ojo de llave
  const aroCil = new THREE.Mesh(new THREE.TorusGeometry(0.0155, 0.0038, 12, 24), matLaton);
  aroCil.position.set(0, -0.005, D / 2 + 0.007);
  const discoCil = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 24), matLaton);
  discoCil.rotation.x = Math.PI / 2;
  discoCil.position.set(0, -0.005, D / 2 + 0.004);
  const ojoSup = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 14), matHoyo);
  ojoSup.rotation.x = Math.PI / 2;
  ojoSup.position.set(0, -0.001, D / 2 + 0.0055);
  const ojoInf = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.014, 0.008), matHoyo);
  ojoInf.position.set(0, -0.009, D / 2 + 0.0055);
  grupo.add(aroCil, discoCil, ojoSup, ojoInf);

  // Arco cromado cerrado en forma de U abrazando la parte superior (el origen del grupo es el centro del cuerpo;
  // el centro del arco interior está en y = +H/2 + 0.026 para colgar exactamente sobre una argolla/barra)
  const shackleG = new THREE.Group();
  const curvaArco = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.023, H / 2 - 0.012, 0),
    new THREE.Vector3(-0.023, H / 2 + 0.028, 0),
    new THREE.Vector3(-0.016, H / 2 + 0.050, 0),
    new THREE.Vector3(0, H / 2 + 0.056, 0),
    new THREE.Vector3(0.016, H / 2 + 0.050, 0),
    new THREE.Vector3(0.023, H / 2 + 0.028, 0),
    new THREE.Vector3(0.023, H / 2 - 0.012, 0),
  ]);
  const arco = new THREE.Mesh(new THREE.TubeGeometry(curvaArco, 28, 0.0058, 14, false), matCromo);
  arco.castShadow = true;
  shackleG.add(arco);
  grupo.add(shackleG);

  return {
    grupo,
    setApertura(k = 0) {
      shackleG.position.y = Math.max(0, Math.min(1, k)) * 0.022;
      shackleG.rotation.y = Math.max(0, Math.min(1, k)) * 0.35;
    },
  };
}

export function crearCalendarioSieteDias({ escala = 1, conCandado = true } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'calendario_siete_dias';

  const nogal = crearTexturaNogalOscuro({ base: '#3d2a1f', semilla: 53, tablones: 2 });
  const matBase = new THREE.MeshStandardMaterial({
    map: nogal.map, bumpMap: nogal.bumpMap, bumpScale: 0.004, roughness: 0.5, metalness: 0.08,
  });
  const matCromo = new THREE.MeshStandardMaterial({ color: 0xd8e0ea, metalness: 0.88, roughness: 0.22 });
  const matOsc = new THREE.MeshStandardMaterial({ color: 0x2a3b52, metalness: 0.55, roughness: 0.34 });

  // Base gruesa biselada + 2 placas laterales A-frame (ligeramente más ancha para alojar argolla del candado)
  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(0.68, 0.24, 0.026), {
      depth: 0.032, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2,
    }).rotateX(Math.PI / 2).center(),
    matBase,
  );
  base.position.y = 0.022;
  base.receiveShadow = true;
  base.castShadow = true;
  grupo.add(base);

  const legX = 0.25;
  const barY = 0.448;
  const barZ = -0.008;
  const matCasquillo = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.24 });
  const yBaseTop = 0.044;
  for (const sx of [-legX, legX]) {
    const lx = sx - 0.025;
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.45, 0.034), matOsc);
    legA.position.set(lx, 0.232, 0.042);
    legA.rotation.x = -0.18;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.45, 0.034), matOsc);
    legB.position.set(lx, 0.232, -0.056);
    legB.rotation.x = 0.22;
    legA.castShadow = true;
    legB.castShadow = true;
    grupo.add(legA, legB);

    // Casquillo superior cilíndrico + bloque de unión abrazando la barra cromada
    const manguitoBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.044, 24), matCasquillo);
    manguitoBar.rotation.z = Math.PI / 2;
    manguitoBar.position.set(lx, barY, barZ);
    const bloqueUnion = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.042, 0.050), matCasquillo);
    bloqueUnion.position.set(lx, barY - 0.012, barZ);
    bloqueUnion.castShadow = true;
    grupo.add(manguitoBar, bloqueUnion);

    // Casquillos metálicos inferiores en la unión de ambos postes con la base de nogal
    for (const [zPos, rx] of [[0.042, -0.18], [-0.056, 0.22]]) {
      const zFoot = zPos + ((yBaseTop - 0.232) / Math.cos(rx)) * Math.sin(rx);
      const casqInf = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.020, 0.048), matCasquillo);
      casqInf.position.set(lx, yBaseTop + 0.008, zFoot);
      casqInf.castShadow = true;
      const arandelaInf = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.007, 0.056), matCromo);
      arandelaInf.position.set(lx, yBaseTop + 0.002, zFoot);
      grupo.add(casqInf, arandelaInf);
    }
  }

  // Barra cromada superior extendida a la derecha para el candado (no tapa DÍA 1 ni anillas)
  const barCenterX = 0.015;
  const barraSup = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.65, 22), matCromo);
  barraSup.rotation.z = Math.PI / 2;
  barraSup.position.set(barCenterX, barY, barZ);
  grupo.add(barraSup);
  // Topes metálicos en los extremos de la barra
  for (const ex of [barCenterX - 0.325, barCenterX + 0.325]) {
    const tope = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 12), matCromo);
    tope.position.set(ex, barY, barZ);
    grupo.add(tope);
  }

  // Coordenadas EXACTAS compartidas por anillas y agujeros reales de las 7 hojas
  const calX = -0.025;
  const cardW = 0.42;
  const cardH = 0.34;
  const cardTopY = 0.414;
  const holeRelX = 0.132;
  const holeY = 0.390; // 0.024 m bajo el borde superior
  const holeZ0 = -0.022;
  const pasoZ = 0.0095;
  const zBack = holeZ0 - 0.032;
  const zFront = holeZ0 + 6 * pasoZ + 0.020;

  // 2 anillas gemelas cerradas (pasan horizontalmente por los agujeros y rodean con holgura la barra superior)
  for (const side of [-1, 1]) {
    const rx = calX + side * holeRelX;
    const loopPts = [
      new THREE.Vector3(rx, holeY, zBack),
      new THREE.Vector3(rx, holeY, zFront),
      new THREE.Vector3(rx, holeY + 0.022, zFront + 0.016),
      new THREE.Vector3(rx, barY + 0.026, zFront - 0.004),
      new THREE.Vector3(rx, barY + 0.030, barZ),
      new THREE.Vector3(rx, barY + 0.026, zBack + 0.004),
      new THREE.Vector3(rx, holeY + 0.022, zBack - 0.016),
    ];
    const anilla = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loopPts, true), 52, 0.0062, 12, true),
      matCromo,
    );
    anilla.castShadow = true;
    grupo.add(anilla);
  }

  // 7 hojas reales delgadas con 2 AGUJEROS PASANTES EXACTOS (frente y reverso perforados)
  const matPapelCanto = new THREE.MeshStandardMaterial({ color: 0xe3dccb, roughness: 0.9, metalness: 0.02 });
  const placas = [];
  for (let i = 0; i < 7; i += 1) {
    const num = i + 1;
    const { lienzo, ctx } = crearCanvas(420, 340);
    ctx.fillStyle = '#111b2b';
    ctx.fillRect(0, 0, 420, 340);
    ctx.fillStyle = num === 7 ? '#b45309' : '#d97706';
    ctx.fillRect(0, 0, 420, 106);
    ctx.fillStyle = '#fffbeb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 38px sans-serif';
    ctx.fillText('DÍA', 210, 68);
    ctx.strokeStyle = 'rgba(245,158,11,0.62)';
    ctx.lineWidth = 7;
    ctx.strokeRect(20, 122, 380, 198);
    ctx.fillStyle = num === 7 ? '#fbbf24' : '#f8fafc';
    ctx.font = '900 170px monospace';
    ctx.fillText(String(num), 210, 224);

    // Recorte transparente exacto en canvas alineado con los agujeros físicos
    const cxIzq = Math.round(210 - (holeRelX / cardW) * 420);
    const cxDer = Math.round(210 + (holeRelX / cardW) * 420);
    const cyH = Math.round(((cardTopY - holeY) / cardH) * 340);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cxIzq, cyH, 13, 0, Math.PI * 2);
    ctx.arc(cxDer, cyH, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cxIzq, cyH, 14.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cxDer, cyH, 14.5, 0, Math.PI * 2);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(lienzo);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    // Reverso crema sutil con renglones suaves y perforaciones reales alineadas con las argollas
    const { lienzo: cRev, ctx: gRev } = crearCanvas(420, 340);
    gRev.fillStyle = '#e7decb';
    gRev.fillRect(0, 0, 420, 340);
    gRev.strokeStyle = 'rgba(120, 102, 74, 0.24)';
    gRev.lineWidth = 3;
    for (let ry = 108; ry <= 296; ry += 36) {
      gRev.beginPath();
      gRev.moveTo(34, ry);
      gRev.lineTo(386, ry);
      gRev.stroke();
    }
    gRev.globalCompositeOperation = 'destination-out';
    gRev.beginPath();
    gRev.arc(cxIzq, cyH, 13, 0, Math.PI * 2);
    gRev.arc(cxDer, cyH, 13, 0, Math.PI * 2);
    gRev.fill();
    gRev.globalCompositeOperation = 'source-over';
    gRev.strokeStyle = 'rgba(55, 48, 38, 0.55)';
    gRev.lineWidth = 4;
    gRev.beginPath();
    gRev.arc(cxIzq, cyH, 14.5, 0, Math.PI * 2);
    gRev.stroke();
    gRev.beginPath();
    gRev.arc(cxDer, cyH, 14.5, 0, Math.PI * 2);
    gRev.stroke();
    const texRev = new THREE.CanvasTexture(cRev);
    texRev.colorSpace = THREE.SRGBColorSpace;
    texRev.anisotropy = 4;

    const cardShape = new THREE.Shape();
    cardShape.moveTo(-cardW / 2, -cardH / 2);
    cardShape.lineTo(cardW / 2, -cardH / 2);
    cardShape.lineTo(cardW / 2, cardH / 2);
    cardShape.lineTo(-cardW / 2, cardH / 2);
    cardShape.closePath();
    const hYLocal = holeY - (cardTopY - cardH / 2);
    for (const side of [-1, 1]) {
      const hPath = new THREE.Path();
      hPath.absarc(side * holeRelX, hYLocal, 0.0125, 0, Math.PI * 2, true);
      cardShape.holes.push(hPath);
    }

    const zCard = holeZ0 + (6 - i) * pasoZ;
    const pivote = new THREE.Group();
    pivote.position.set(calX, holeY, zCard);

    const dyCenter = (cardTopY - cardH / 2) - holeY;
    const cuerpoCard = new THREE.Mesh(
      new THREE.ExtrudeGeometry(cardShape, {
        depth: 0.0042, bevelEnabled: false,
      }).center(),
      matPapelCanto,
    );
    cuerpoCard.position.set(0, dyCenter, 0);
    cuerpoCard.castShadow = true;
    cuerpoCard.receiveShadow = true;

    const frenteCard = new THREE.Mesh(
      new THREE.PlaneGeometry(cardW, cardH),
      new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.45 }),
    );
    frenteCard.position.set(0, dyCenter, 0.0026);
    const reversoCard = new THREE.Mesh(
      new THREE.PlaneGeometry(cardW, cardH),
      new THREE.MeshBasicMaterial({ map: texRev, alphaTest: 0.45 }),
    );
    reversoCard.rotation.y = Math.PI;
    reversoCard.position.set(0, dyCenter, -0.0026);
    pivote.add(cuerpoCard, frenteCard, reversoCard);
    grupo.add(pivote);
    placas.push({ piv: pivote, zCard });
  }

  // Candado colgado limpiamente de una argolla perpendicular que abraza la barra (sin atravesar metal)
  let candado = null;
  if (conCandado) {
    const lockX = 0.292;
    // Argolla en plano YZ (perpendicular a la barra): rodea la barra arriba y deja 17.8 mm libres abajo
    const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0042, 16, 32), matCromo);
    argolla.rotation.y = Math.PI / 2;
    argolla.position.set(lockX, barY - 0.008, barZ);
    argolla.castShadow = true;
    grupo.add(argolla);

    candado = crearCandadoColgado();
    // Arco (plano XY, perpendicular a la argolla) engancha justo en el borde exterior inferior de la argolla
    // y = (barY - 0.008 - 0.027 - 0.0042) = barY - 0.0392; tope interior del arco local = H/2 + 0.056 - 0.0058 = 0.0912
    candado.grupo.position.set(lockX, barY - 0.0392 - 0.0912, barZ);
    candado.grupo.rotation.y = 0;
    candado.setApertura(0);
    grupo.add(candado.grupo);
  }

  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  return {
    grupo,
    placas,
    candado,
    setDia(progreso = 0) {
      const p = Math.max(0, Math.min(6, progreso));
      placas.forEach(({ piv, zCard }, i) => {
        const local = Math.max(0, Math.min(1, p - i));
        // Desliza la hoja por el recorrido de las argollas hacia la rama trasera sin cortar DÍA ni despegarse.
        const zDest = zBack + i * 0.004;
        piv.position.z = zCard * (1 - local) + zDest * local;
        piv.position.y = holeY + Math.sin(local * Math.PI) * 0.068;
        piv.rotation.x = -local * Math.PI;
      });
    },
  };
}

/**
 * Pieza 8 (escritorio): Llave/escudo de verificación en dos pasos (0.56 × 0.64 × 0.14 m).
 * Rasgos: (1) escudo heráldico biselado en aluminio, titanio y cristal zafiro con núcleo esmeralda,
 * (2) ranura frontal inferior con 9 bloques alfanuméricos (K9m2·x7P4), (3) cápsula lateral de correo propio.
 */
export function crearLlaveDosPasosEscudo({ escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'llave_dos_pasos_escudo';

  const alu = crearTexturaMetalCepillado({ base: '#bcc8d6', semilla: 14, contraste: 8 });
  const matAlu = new THREE.MeshStandardMaterial({
    map: alu.map, bumpMap: alu.bumpMap, bumpScale: 0.0018, metalness: 0.85, roughness: 0.24,
  });
  const matTitanio = new THREE.MeshStandardMaterial({ color: 0x324b6b, metalness: 0.56, roughness: 0.34 });
  const matBase = new THREE.MeshStandardMaterial({ color: 0x2c405b, metalness: 0.58, roughness: 0.32 });
  const matEsmeralda = new THREE.MeshStandardMaterial({
    color: 0x059669, emissive: 0x047857, emissiveIntensity: 0.38, roughness: 0.24, metalness: 0.25,
  });
  const matCheck = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9, metalness: 0.45, roughness: 0.22,
  });

  // Peana ancha biselada centrada en X=0 para sostener escudo y placa de correo sin recorte lateral
  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(0.64, 0.20, 0.028), {
      depth: 0.040, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3,
    }).rotateX(Math.PI / 2).center(),
    matBase,
  );
  base.position.set(0.005, 0.028, 0);
  base.receiveShadow = true;
  base.castShadow = true;
  grupo.add(base);

  const shieldX = -0.058;
  const shieldY = 0.375;

  // Collarín / zócalo de encaje en la base donde se asienta físicamente la punta del escudo
  const zocaloEsc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.11), matAlu);
  zocaloEsc.position.set(shieldX, 0.064, 0);
  grupo.add(zocaloEsc);

  // Silueta heráldica amplia para contener la ranura de 9 dígitos completamente dentro del contorno
  const hacerEscudo = (sx, sy) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.295 * sy);
    s.lineTo(0.265 * sx, 0.22 * sy);
    s.quadraticCurveTo(0.29 * sx, -0.045 * sy, 0.195 * sx, -0.175 * sy);
    s.quadraticCurveTo(0.08 * sx, -0.275 * sy, 0, -0.315 * sy);
    s.quadraticCurveTo(-0.08 * sx, -0.275 * sy, -0.195 * sx, -0.175 * sy);
    s.quadraticCurveTo(-0.29 * sx, -0.045 * sy, -0.265 * sx, 0.22 * sy);
    s.closePath();
    return s;
  };

  const escudoExt = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hacerEscudo(0.92, 0.96), {
      depth: 0.072, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 4,
    }).center(),
    matAlu,
  );
  escudoExt.position.set(shieldX, shieldY, 0);
  escudoExt.castShadow = true;

  const escudoInt = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hacerEscudo(0.80, 0.84), {
      depth: 0.042, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3,
    }).center(),
    matTitanio,
  );
  escudoInt.position.set(shieldX, shieldY, 0.032);
  grupo.add(escudoExt, escudoInt);

  // Medallón esmeralda esmaltado con aro biselado de aluminio + palomita esculpida de aristas limpias
  const medY = shieldY + 0.088;
  const aroMed = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.0115, 16, 40), matAlu);
  aroMed.position.set(shieldX, medY, 0.068);
  const nucleo = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.095, 0.022, 36), matEsmeralda);
  nucleo.rotation.x = Math.PI / 2;
  nucleo.position.set(shieldX, medY, 0.062);

  // Checkmark extruido limpio integrado directamente al relieve del medallón
  const checkShape = new THREE.Shape();
  checkShape.moveTo(-0.048, 0.002);
  checkShape.lineTo(-0.035, 0.016);
  checkShape.lineTo(-0.011, -0.012);
  checkShape.lineTo(0.037, 0.040);
  checkShape.lineTo(0.050, 0.027);
  checkShape.lineTo(-0.011, -0.040);
  checkShape.closePath();
  const check = new THREE.Mesh(
    new THREE.ExtrudeGeometry(checkShape, {
      depth: 0.014, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2,
    }).center(),
    matCheck,
  );
  check.position.set(shieldX + 0.002, medY - 0.002, 0.076);

  const cristal = new THREE.Mesh(
    new THREE.CircleGeometry(0.093, 36),
    new THREE.MeshPhysicalMaterial({
      color: 0xa7f3d0, transparent: true, opacity: 0.14, roughness: 0.05, clearcoat: 1.0,
    }),
  );
  cristal.position.set(shieldX, medY, 0.088);
  grupo.add(aroMed, nucleo, check, cristal);

  // Ranura de contraseña COMPLETAMENTE DENTRO del contorno del escudo
  const slotY = shieldY - 0.072;
  const marcoRiel = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(0.340, 0.060, 0.011), {
      depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2,
    }).center(),
    matAlu,
  );
  marcoRiel.position.set(shieldX, slotY, 0.060);
  const riel = new THREE.Mesh(
    new THREE.BoxGeometry(0.324, 0.048, 0.014),
    new THREE.MeshStandardMaterial({ color: 0x0d1a26, roughness: 0.65 }),
  );
  riel.position.set(shieldX, slotY, 0.066);
  grupo.add(marcoRiel, riel);

  const chars = ['K', '9', 'm', '2', '·', 'x', '7', 'P', '4'];
  const bloques = [];
  chars.forEach((ch, idx) => {
    const { lienzo, ctx } = crearCanvas(64, 80);
    ctx.fillStyle = '#093127';
    ctx.fillRect(0, 0, 64, 80);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 58, 74);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '900 44px monospace';
    ctx.fillText(ch, 32, 42);
    const texC = new THREE.CanvasTexture(lienzo);
    texC.colorSpace = THREE.SRGBColorSpace;
    const matC = new THREE.MeshStandardMaterial({
      map: texC, emissive: 0x10b981, emissiveMap: texC, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.2,
    });
    const matLado = new THREE.MeshStandardMaterial({ color: 0x123a32, roughness: 0.5, metalness: 0.3 });
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(0.030, 0.039, 0.018),
      [matLado, matLado, matLado, matLado, matC, matLado],
    );
    b.position.set(shieldX - 0.138 + idx * 0.0345, slotY, 0.072);
    b.castShadow = true;
    grupo.add(b);
    bloques.push(b);
  });

  // Placa "@ CORREO PROPIO" ACOPLADA FÍSICAMENTE a la base derecha con puente telescópico real al escudo
  const capRestX = 0.228;
  const rielBaseDer = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.082), matAlu);
  rielBaseDer.position.set(0.185, 0.056, 0.008);
  grupo.add(rielBaseDer);

  const capsula = new THREE.Group();
  const bodyCap = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(0.140, 0.194, 0.022), {
      depth: 0.038, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3,
    }).center(),
    matTitanio,
  );
  bodyCap.castShadow = true;
  const marcoCap = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(0.150, 0.204, 0.024), {
      depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2,
    }).center(),
    matAlu,
  );
  marcoCap.position.z = -0.008;

  const { lienzo: cMail, ctx: gMail } = crearCanvas(192, 256);
  gMail.fillStyle = '#11253a';
  gMail.fillRect(0, 0, 192, 256);
  gMail.strokeStyle = '#38bdf8';
  gMail.lineWidth = 7;
  gMail.strokeRect(10, 10, 172, 236);
  gMail.textAlign = 'center';
  gMail.textBaseline = 'middle';
  gMail.fillStyle = '#e0f2fe';
  gMail.font = '900 84px sans-serif';
  gMail.fillText('@', 96, 98);
  gMail.font = '800 26px sans-serif';
  gMail.fillText('CORREO', 96, 176);
  gMail.fillStyle = '#7dd3fc';
  gMail.fillText('PROPIO', 96, 210);
  const texMail = new THREE.CanvasTexture(cMail);
  texMail.colorSpace = THREE.SRGBColorSpace;
  texMail.anisotropy = 4;
  const frenteMail = new THREE.Mesh(
    new THREE.PlaneGeometry(0.118, 0.166),
    new THREE.MeshBasicMaterial({ map: texMail }),
  );
  frenteMail.position.z = 0.026;

  capsula.add(marcoCap, bodyCap, frenteMail);
  capsula.position.set(capRestX, 0.162, 0.008);
  grupo.add(capsula);

  // 2 varillas doradas ancladas en el escudo que siempre alcanzan la cápsula (nunca quedan sueltas en el aire)
  const matPin = new THREE.MeshStandardMaterial({ color: 0xdcb352, metalness: 0.9, roughness: 0.22 });
  const pines = [
    { y: 0.194, xAncla: 0.04 },
    { y: 0.148, xAncla: 0.02 },
  ].map(({ y, xAncla }) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 14), matPin);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(xAncla, y, 0.008);
    grupo.add(mesh);
    return { mesh, y, xAncla };
  });

  const actualizarPines = () => {
    const xDer = capsula.position.x - 0.068;
    pines.forEach(({ mesh, xAncla }) => {
      const len = Math.max(0.01, xDer - xAncla);
      mesh.scale.y = len;
      mesh.position.x = xAncla + len * 0.5;
    });
  };
  actualizarPines();

  grupo.scale.setScalar(escala);
  apoyarEnY(grupo, 0);

  return {
    grupo,
    bloques,
    capsula,
    setBloques(progreso = 1) {
      bloques.forEach((b, i) => {
        const local = Math.max(0, Math.min(1, progreso * bloques.length - i * 0.7));
        b.position.z = 0.072 + (1 - local) * 0.06;
        b.visible = local > 0.02;
      });
    },
    setCorreo(progreso = 1) {
      const k = Math.max(0, Math.min(1, progreso));
      capsula.position.x = capRestX + (1 - k) * 0.08;
      actualizarPines();
    },
    setEscudoActivo(k = 1) {
      matEsmeralda.emissiveIntensity = 0.18 + 0.52 * k;
    },
  };
}
