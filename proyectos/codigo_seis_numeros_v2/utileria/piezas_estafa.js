// Kit procedural PBR compartido para «El código de seis números» (copiado y refinado de muestras/mecanismo_llave).
// 100 % determinista (sin Math.random ni Date.now) y cero imágenes externas.
import * as THREE from 'three';
import { crearTexturaPantallaExtra, MODOS_PANTALLA_EXTRA } from './pantallas_extra.js';

export function crearCanvas(ancho, alto) {
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  return { lienzo, ctx: lienzo.getContext('2d') };
}

export function rectRedondeado(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function formaRedondeada(ancho, alto, radio) {
  const s = new THREE.Shape();
  const hw = ancho / 2;
  const hh = alto / 2;
  const r = Math.min(radio, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export function azarDeterminista(semilla = 17) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Asienta exactamente el BoundingBox del objeto sobre superficieY (0 mm de flotación). */
export function apoyarEnY(objeto, superficieY = 0) {
  objeto.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(objeto);
  if (Number.isFinite(caja.min.y)) {
    objeto.position.y += superficieY - caja.min.y;
    objeto.updateMatrixWorld(true);
  }
  return objeto;
}

/** Textura procedural de metal cepillado (albedo sutil + bumpMap). */
export function crearTexturaMetalCepillado({ base = '#303b4a', semilla = 31, contraste = 18 } = {}) {
  const { lienzo: cMap, ctx: gM } = crearCanvas(512, 512);
  const { lienzo: cBump, ctx: gB } = crearCanvas(512, 512);
  const col = new THREE.Color(base);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);
  gM.fillStyle = `rgb(${r0},${g0},${b0})`;
  gM.fillRect(0, 0, 512, 512);
  gB.fillStyle = '#808080';
  gB.fillRect(0, 0, 512, 512);

  const rng = azarDeterminista(semilla);
  for (let y = 0; y < 512; y += 2) {
    const d = Math.round((rng() - 0.5) * contraste * 2);
    gM.fillStyle = `rgba(${Math.max(0, Math.min(255, r0 + d))},${Math.max(0, Math.min(255, g0 + d))},${Math.max(0, Math.min(255, b0 + d))},0.35)`;
    gM.fillRect(0, y, 512, 1 + (rng() > 0.6 ? 1 : 0));
    const bv = Math.max(40, Math.min(215, 128 + d * 2));
    gB.fillStyle = `rgb(${bv},${bv},${bv})`;
    gB.fillRect(0, y, 512, 1);
  }
  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Textura procedural de duela/madera nogal oscura con veta orgánica + bumpMap. */
export function crearTexturaNogalOscuro({ base = '#2a1f19', semilla = 42, tablones = 6 } = {}) {
  const { lienzo: cMap, ctx: gM } = crearCanvas(512, 512);
  const { lienzo: cBump, ctx: gB } = crearCanvas(512, 512);
  const col = new THREE.Color(base);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);
  const rng = azarDeterminista(semilla);

  gM.fillStyle = `rgb(${r0},${g0},${b0})`;
  gM.fillRect(0, 0, 512, 512);
  gB.fillStyle = '#808080';
  gB.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 120; i += 1) {
    const y = i * 4.3;
    const d = Math.round((rng() - 0.45) * 26);
    gM.strokeStyle = `rgba(${Math.max(0, r0 + d + 12)},${Math.max(0, g0 + d + 4)},${Math.max(0, b0 + d)},0.34)`;
    gM.lineWidth = 1.5 + rng() * 3.5;
    gM.beginPath();
    gM.moveTo(0, y);
    gM.bezierCurveTo(170, y + (rng() - 0.5) * 16, 340, y + (rng() - 0.5) * 16, 512, y);
    gM.stroke();

    const bv = Math.max(60, Math.min(200, 128 + d * 2));
    gB.strokeStyle = `rgb(${bv},${bv},${bv})`;
    gB.lineWidth = gM.lineWidth * 0.7;
    gB.stroke();
  }

  if (tablones > 1) {
    const altoTablon = 512 / tablones;
    for (let t = 0; t < tablones; t += 1) {
      const y = Math.round(t * altoTablon);
      gM.fillStyle = 'rgba(8,6,5,0.65)';
      gM.fillRect(0, y, 512, 3);
      gB.fillStyle = '#181818';
      gB.fillRect(0, y, 512, 3);
      const juntaX = Math.round(((t * 173 + 90) % 440) + 32);
      gM.fillRect(juntaX, y, 3, altoTablon);
      gB.fillRect(juntaX, y, 3, altoTablon);
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Genera un mapa de entorno tipo estudio con paneles softbox (sin HDRI externo). */
export function crearEntornoEstudioPMREM(renderizador, { oscuro = true } = {}) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  const escenaEnv = new THREE.Scene();
  escenaEnv.background = new THREE.Color(oscuro ? 0x161920 : 0x2a3038);

  const ponerPanel = (color, intensidad, pos, rot, sx, sy) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensidad),
      side: THREE.DoubleSide,
    });
    const malla = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), mat);
    malla.position.set(...pos);
    malla.rotation.set(...rot);
    escenaEnv.add(malla);
  };

  ponerPanel(0xf5ebd8, oscuro ? 3.2 : 2.4, [-4, 6, 5], [0.7, 0.55, 0], 6, 4.5);
  ponerPanel(0x9bc4d4, oscuro ? 2.6 : 1.9, [6, 3.5, -3], [0.1, -1.25, 0], 5, 7);
  ponerPanel(0xd4b28a, oscuro ? 1.55 : 1.25, [-6, 1.5, -2], [0, 1.4, 0], 4, 3);
  ponerPanel(0xd8dfe8, oscuro ? 2.0 : 1.5, [0, 2.6, 8], [0, Math.PI, 0], 9, 5);
  ponerPanel(oscuro ? 0x232730 : 0x3b3630, 1.15, [0, -3.5, 0], [-Math.PI / 2, 0, 0], 18, 18);

  const rt = pmrem.fromScene(escenaEnv, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/** Genera la base tipo plato giratorio metálico cepillado para el diorama procedural. */
export function crearPlataformaEstudio({ radio = 4.2 } = {}) {
  const { lienzo: cMap, ctx: gM } = crearCanvas(1024, 1024);
  const { lienzo: cBump, ctx: gB } = crearCanvas(1024, 1024);

  const grad = gM.createRadialGradient(512, 512, 20, 512, 512, 512);
  grad.addColorStop(0.0, '#222831');
  grad.addColorStop(0.45, '#181c23');
  grad.addColorStop(1.0, '#101318');
  gM.fillStyle = grad;
  gM.fillRect(0, 0, 1024, 1024);

  gB.fillStyle = '#7e7e7e';
  gB.fillRect(0, 0, 1024, 1024);

  const rng = azarDeterminista(91);
  for (let r = 24; r < 508; r += 3) {
    const a = 0.03 + rng() * 0.05;
    gM.strokeStyle = `rgba(170, 200, 235, ${a.toFixed(3)})`;
    gM.lineWidth = 1;
    gM.beginPath();
    gM.arc(512, 512, r, 0, Math.PI * 2);
    gM.stroke();
    const v = Math.floor(112 + rng() * 34);
    gB.strokeStyle = `rgb(${v},${v},${v})`;
    gB.beginPath();
    gB.arc(512, 512, r, 0, Math.PI * 2);
    gB.stroke();
  }

  for (const r of [140, 260, 380, 470]) {
    gM.strokeStyle = 'rgba(130, 168, 190, 0.22)';
    gM.lineWidth = 2.5;
    gM.beginPath();
    gM.arc(512, 512, r, 0, Math.PI * 2);
    gM.stroke();
  }

  for (let i = 0; i < 48; i += 1) {
    const ang = (i / 48) * Math.PI * 2;
    const largo = i % 4 === 0 ? 18 : 9;
    gM.strokeStyle = i % 4 === 0 ? 'rgba(230, 182, 76, 0.34)' : 'rgba(130, 165, 200, 0.16)';
    gM.lineWidth = i % 4 === 0 ? 2.5 : 1.2;
    gM.beginPath();
    gM.moveTo(512 + Math.cos(ang) * (470 - largo), 512 + Math.sin(ang) * (470 - largo));
    gM.lineTo(512 + Math.cos(ang) * 470, 512 + Math.sin(ang) * 470);
    gM.stroke();
  }

  const texMap = new THREE.CanvasTexture(cMap);
  texMap.colorSpace = THREE.SRGBColorSpace;
  texMap.anisotropy = 4;
  const texBump = new THREE.CanvasTexture(cBump);

  const grupo = new THREE.Group();
  grupo.name = 'plataforma_estudio';
  const disco = new THREE.Mesh(
    new THREE.CylinderGeometry(radio, radio + 0.14, 0.18, 72),
    new THREE.MeshStandardMaterial({
      map: texMap,
      bumpMap: texBump,
      bumpScale: 0.008,
      metalness: 0.58,
      roughness: 0.44,
    }),
  );
  disco.position.y = -0.09;
  disco.receiveShadow = true;
  grupo.add(disco);

  const borde = new THREE.Mesh(
    new THREE.TorusGeometry(radio, 0.018, 12, 96),
    new THREE.MeshStandardMaterial({
      color: 0x76a6bf,
      emissive: 0x4b778f,
      emissiveIntensity: 0.42,
      metalness: 0.4,
      roughness: 0.3,
    }),
  );
  borde.rotation.x = Math.PI / 2;
  borde.position.y = -0.01;
  grupo.add(borde);

  const pisoInf = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.88, metalness: 0.2 }),
  );
  pisoInf.rotation.x = -Math.PI / 2;
  pisoInf.position.y = -0.182;
  pisoInf.receiveShadow = true;
  grupo.add(pisoInf);

  return grupo;
}

/** Genera texturas de pantalla legibles de celular sin logotipos de terceros. */
export function crearTexturaPantallaCelular(modo = 'sms_codigo') {
  if (MODOS_PANTALLA_EXTRA.includes(modo)) {
    return crearTexturaPantallaExtra(modo);
  }
  const W = 512;
  const H = 1024;
  const { lienzo, ctx } = crearCanvas(W, H);

  if (modo === 'sms_codigo') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#162422');
    grad.addColorStop(1, '#101717');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#1b2e2a';
    ctx.fillRect(0, 0, W, 148);
    ctx.fillStyle = '#f2c39d';
    ctx.beginPath();
    ctx.arc(82, 86, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7f8ef';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('Hermana', 136, 82);
    ctx.fillStyle = '#4ade80';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('En línea', 136, 114);

    ctx.fillStyle = '#1e2f2b';
    rectRedondeado(ctx, 28, 198, 392, 134, 28);
    ctx.fill();
    ctx.fillStyle = '#f4f7f5';
    ctx.font = '600 29px sans-serif';
    ctx.fillText('Me equivoqué de número.', 54, 250);
    ctx.fillText('Pásame el código urgente', 54, 292);

    ctx.fillStyle = '#1a2433';
    rectRedondeado(ctx, 28, 392, 456, 258, 32);
    ctx.fill();
    ctx.strokeStyle = '#f4b942';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SMS · CÓDIGO DE VERIFICACIÓN', W / 2, 448);

    ['4', '8', '2', '9', '1', '7'].forEach((d, i) => {
      const bx = 54 + i * 68;
      ctx.fillStyle = '#0d1522';
      rectRedondeado(ctx, bx, 478, 56, 92, 14);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#fff5d6';
      ctx.font = 'bold 54px monospace';
      ctx.fillText(d, bx + 28, 544);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 21px sans-serif';
    ctx.fillText('No compartas estos 6 números', W / 2, 616);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#185c43';
    rectRedondeado(ctx, 114, 706, 370, 124, 28);
    ctx.fill();
    ctx.fillStyle = '#dcfce7';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('482 917', 162, 782);

    ctx.fillStyle = '#142321';
    rectRedondeado(ctx, 26, 878, 372, 86, 43);
    ctx.fill();
    ctx.fillStyle = '#6c8780';
    ctx.font = '500 26px sans-serif';
    ctx.fillText('Enviado ahora...', 64, 930);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(446, 921, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#042212';
    ctx.beginPath();
    ctx.moveTo(432, 901);
    ctx.lineTo(468, 921);
    ctx.lineTo(432, 941);
    ctx.closePath();
    ctx.fill();
  } else if (modo === 'bloqueado') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#2e161a');
    grad.addColorStop(1, '#160d10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const rg = ctx.createRadialGradient(W / 2, 370, 20, W / 2, 370, 250);
    rg.addColorStop(0, 'rgba(195, 92, 92, 0.36)');
    rg.addColorStop(1, 'rgba(195, 92, 92, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 100, W, 560);

    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(W / 2, 300, 62, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    rectRedondeado(ctx, W / 2 - 90, 294, 180, 142, 24);
    ctx.fill();
    ctx.fillStyle = '#2b090e';
    ctx.beginPath();
    ctx.arc(W / 2, 355, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(W / 2 - 9, 362, 18, 36);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe2e2';
    ctx.font = '900 54px sans-serif';
    ctx.fillText('SESIÓN', W / 2, 540);
    ctx.fillText('CERRADA', W / 2, 604);

    ctx.fillStyle = '#fca5a5';
    ctx.font = '600 28px sans-serif';
    ctx.fillText('Otro teléfono registró', W / 2, 676);
    ctx.fillText('tu número hace 0:59', W / 2, 718);

    ctx.fillStyle = '#5c141d';
    rectRedondeado(ctx, 56, 790, W - 112, 92, 24);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('ACCESO BLOQUEADO', W / 2, 846);
  } else if (modo === 'extrano_nombre') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#132026');
    grad.addColorStop(1, '#10161c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(92, 168, 128, 0.22)';
    rectRedondeado(ctx, 64, 58, W - 128, 68, 34);
    ctx.fill();
    ctx.strokeStyle = '#6db88c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#a3d9b8';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('● EN LÍNEA · ACTIVO', W / 2, 102);

    ctx.fillStyle = '#1b2b34';
    ctx.beginPath();
    ctx.arc(W / 2, 290, 104, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7bb0cc';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#d7e6ee';
    ctx.beginPath();
    ctx.arc(W / 2, 260, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(W / 2, 360, 62, 48, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '900 52px sans-serif';
    ctx.fillText('TU NOMBRE', W / 2, 474);
    ctx.fillStyle = '#7bb0cc';
    ctx.font = '600 28px monospace';
    ctx.fillText('LLAVE: 482 917', W / 2 - 14, 524);
    ctx.save();
    ctx.strokeStyle = '#6db88c';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(W / 2 + 114, 514);
    ctx.lineTo(W / 2 + 122, 523);
    ctx.lineTo(W / 2 + 137, 505);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1c3b31';
    rectRedondeado(ctx, 40, 608, W - 80, 160, 30);
    ctx.fill();
    ctx.strokeStyle = '#559e7c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#e5f2ec';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('Hola, ¿me prestas', 76, 672);
    ctx.fillText('dinero urgente?', 76, 722);

    ctx.fillStyle = '#18242e';
    rectRedondeado(ctx, 56, 822, W - 112, 92, 24);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9ac4d9';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('DISPOSITIVO EXTRAÑO', W / 2, 878);
  } else {
    ctx.fillStyle = '#0b1018';
    ctx.fillRect(0, 0, W, H);
  }

  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Construye un celular 3D procedural realista con bisel metálico, cámaras y pantalla emisiva. */
export function crearTelefonoProcedural({
  colorMarco = '#9aa8b8',
  colorFunda = '#1f5e66',
  alto = 1.92,
  pantalla = 'sms_codigo',
  brillo = 0.95,
  conBase = false,
} = {}) {
  const ancho = alto * 0.485;
  const grosor = alto * 0.056;
  const radio = ancho * 0.145;

  const grupo = new THREE.Group();
  grupo.name = 'telefono_procedural';

  const geoChasis = new THREE.ExtrudeGeometry(formaRedondeada(ancho, alto, radio), {
    depth: grosor * 0.72,
    bevelEnabled: true,
    bevelThickness: grosor * 0.14,
    bevelSize: ancho * 0.018,
    bevelSegments: 5,
    curveSegments: 18,
  });
  geoChasis.center();

  const matMarco = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorMarco),
    metalness: 0.88,
    roughness: 0.24,
  });
  const chasis = new THREE.Mesh(geoChasis, matMarco);
  chasis.castShadow = true;
  chasis.receiveShadow = true;
  grupo.add(chasis);

  const geoTapa = new THREE.ExtrudeGeometry(formaRedondeada(ancho * 0.97, alto * 0.98, radio * 0.95), {
    depth: grosor * 0.24,
    bevelEnabled: true,
    bevelThickness: grosor * 0.08,
    bevelSize: ancho * 0.012,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geoTapa.center();
  const matTapa = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorFunda),
    roughness: 0.34,
    metalness: 0.18,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
  });
  const tapa = new THREE.Mesh(geoTapa, matTapa);
  tapa.position.z = -grosor * 0.42;
  tapa.castShadow = true;
  grupo.add(tapa);

  const geoVidrio = new THREE.ExtrudeGeometry(formaRedondeada(ancho * 0.975, alto * 0.982, radio * 0.95), {
    depth: grosor * 0.14,
    bevelEnabled: true,
    bevelThickness: grosor * 0.04,
    bevelSize: ancho * 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geoVidrio.center();
  const matVidrio = new THREE.MeshPhysicalMaterial({
    color: 0x090d12,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const vidrio = new THREE.Mesh(geoVidrio, matVidrio);
  vidrio.position.z = grosor * 0.46;
  grupo.add(vidrio);

  const pw = ancho * 0.915;
  const ph = alto * 0.935;
  const geoPant = new THREE.ShapeGeometry(formaRedondeada(pw, ph, radio * 0.78), 16);
  const posAttr = geoPant.attributes.position;
  const uvAttr = geoPant.attributes.uv;
  for (let i = 0; i < posAttr.count; i += 1) {
    uvAttr.setXY(i, posAttr.getX(i) / pw + 0.5, posAttr.getY(i) / ph + 0.5);
  }
  // Cache perezoso para no fabricar 14 canvas si el teléfono solo usa 1 o 2 modos
  const texturas = {};
  const obtenerTex = (modo) => {
    if (!texturas[modo]) texturas[modo] = crearTexturaPantallaCelular(modo);
    return texturas[modo];
  };

  const matPant = new THREE.MeshPhysicalMaterial({
    color: 0x05080c,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 0.75,
    clearcoatRoughness: 0.08,
    emissive: 0xffffff,
    emissiveMap: obtenerTex(pantalla),
    emissiveIntensity: brillo,
  });
  const mallaPant = new THREE.Mesh(geoPant, matPant);
  mallaPant.position.z = grosor * 0.58;
  grupo.add(mallaPant);

  const camFrontal = new THREE.Mesh(
    new THREE.CircleGeometry(ancho * 0.022, 20),
    new THREE.MeshBasicMaterial({ color: 0x070a0f }),
  );
  camFrontal.position.set(0, alto * 0.442, grosor * 0.59);
  grupo.add(camFrontal);

  const auricular = new THREE.Mesh(
    new THREE.BoxGeometry(ancho * 0.16, alto * 0.007, grosor * 0.04),
    new THREE.MeshStandardMaterial({ color: 0x202730, metalness: 0.7, roughness: 0.4 }),
  );
  auricular.position.set(0, alto * 0.462, grosor * 0.585);
  grupo.add(auricular);

  const matBoton = new THREE.MeshStandardMaterial({ color: colorMarco, metalness: 0.9, roughness: 0.25 });
  const btnEncendido = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.028, alto * 0.11, grosor * 0.24), matBoton);
  btnEncendido.position.set(ancho * 0.515, alto * 0.12, 0);
  const btnVolA = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.024, alto * 0.075, grosor * 0.22), matBoton);
  btnVolA.position.set(-ancho * 0.514, alto * 0.17, 0);
  const btnVolB = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.024, alto * 0.075, grosor * 0.22), matBoton);
  btnVolB.position.set(-ancho * 0.514, alto * 0.075, 0);
  grupo.add(btnEncendido, btnVolA, btnVolB);

  const geoIsla = new THREE.ExtrudeGeometry(formaRedondeada(ancho * 0.36, ancho * 0.44, ancho * 0.08), {
    depth: grosor * 0.22,
    bevelEnabled: true,
    bevelThickness: grosor * 0.04,
    bevelSize: ancho * 0.012,
    bevelSegments: 3,
  });
  geoIsla.center();
  const isla = new THREE.Mesh(geoIsla, matMarco);
  isla.position.set(-ancho * 0.24, alto * 0.29, -grosor * 0.6);
  grupo.add(isla);

  for (const [lx, ly] of [[-0.085, 0.095], [-0.085, -0.095], [0.065, 0]]) {
    const anillo = new THREE.Mesh(
      new THREE.CylinderGeometry(ancho * 0.07, ancho * 0.074, grosor * 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0xd0d8e0, metalness: 0.92, roughness: 0.18 }),
    );
    anillo.rotation.x = Math.PI / 2;
    anillo.position.set(-ancho * 0.24 + lx * ancho, alto * 0.29 + ly * ancho, -grosor * 0.72);
    const lente = new THREE.Mesh(
      new THREE.CircleGeometry(ancho * 0.056, 20),
      new THREE.MeshPhysicalMaterial({ color: 0x0b1628, metalness: 0.4, roughness: 0.05, clearcoat: 1.0 }),
    );
    lente.rotation.y = Math.PI;
    lente.position.set(anillo.position.x, anillo.position.y, -grosor * 0.795);
    grupo.add(anillo, lente);
  }

  const usb = new THREE.Mesh(
    new THREE.BoxGeometry(ancho * 0.13, grosor * 0.22, grosor * 0.14),
    new THREE.MeshBasicMaterial({ color: 0x070a0f }),
  );
  usb.position.set(0, -alto * 0.51, 0);
  grupo.add(usb);

  if (conBase) {
    const baseObj = new THREE.Mesh(
      new THREE.CylinderGeometry(ancho * 0.52, ancho * 0.58, alto * 0.045, 32),
      new THREE.MeshStandardMaterial({ color: 0x1b2430, metalness: 0.75, roughness: 0.35 }),
    );
    baseObj.position.set(0, -alto / 2 - alto * 0.022, -grosor * 0.4);
    baseObj.receiveShadow = true;
    baseObj.castShadow = true;
    grupo.add(baseObj);
  }

  const luzPantalla = new THREE.PointLight(0x4ade80, 0.85, alto * 2.2, 1.5);
  luzPantalla.position.set(0, 0, alto * 0.26);
  grupo.add(luzPantalla);

  const colorAuto = (m) => {
    if (m === 'bloqueado' || m === 'chat_hijo_urgente' || m === 'pago_enviado') return 0xef4444;
    if (m === 'extrano_nombre' || m === 'grupos_familiares') return 0x38bdf8;
    if (m === 'espera_siete_dias' || m === 'chat_hermana_error') return 0xf59e0b;
    return 0x10b981;
  };

  const api = {
    grupo,
    ancho,
    alto,
    grosor,
    luzPantalla,
    mallaPant,
    mostrar(modoNuevo, nuevoBrillo = brillo, colorLuz = null) {
      const tex = obtenerTex(modoNuevo);
      if (matPant.emissiveMap !== tex) {
        matPant.emissiveMap = tex;
        matPant.needsUpdate = true;
      }
      matPant.emissiveIntensity = nuevoBrillo;
      luzPantalla.color.set(colorLuz !== null ? colorLuz : colorAuto(modoNuevo));
      return api;
    },
    alumbrar(intensidad) {
      luzPantalla.intensity = intensidad;
      return api;
    },
  };
  return api.mostrar(pantalla, brillo);
}

function crearTexturaDigitoAnillo(digito, colorBanda = '#d4a038', colorOsc = '#704d10', colorNum = '#ffeeb3') {
  const { lienzo, ctx } = crearCanvas(512, 128);
  const baseFondo = colorBanda === '#34d399' ? '#132a22' : '#1b1a14';
  // Fondo de rueda metálica cilíndrica satinada con moleteado lateral fino (NO calcomanía blanca pegada)
  ctx.fillStyle = colorBanda;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = colorOsc;
  for (let x = 0; x < 512; x += 6) {
    ctx.fillRect(x, 0, 3, 22);
    ctx.fillRect(x, 106, 3, 22);
  }
  ctx.fillStyle = baseFondo;
  ctx.fillRect(0, 22, 512, 84);
  // Sombra sutil de curvatura cilíndrica y muescas entre posiciones numéricas
  for (let k = 0; k < 8; k += 1) {
    const px = k * 64;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(px, 22, 2, 84);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(px + 2, 22, 2, 84);
  }

  // Dígitos grabados siguiendo la curvatura de la rueda (vecinos tenues + principal nítido en u=0.5)
  const dNum = Number.parseInt(String(digito), 10);
  const prevD = Number.isFinite(dNum) ? (dNum + 9) % 10 : '·';
  const nextD = Number.isFinite(dNum) ? (dNum + 1) % 10 : '·';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 84px monospace';
  const marcas = [
    { x: 170, txt: String(prevD), alpha: 0.28 },
    { x: 256, txt: String(digito), alpha: 1.0 },
    { x: 342, txt: String(nextD), alpha: 0.28 },
  ];
  marcas.forEach(({ x, txt, alpha }) => {
    ctx.save();
    ctx.translate(x, 64);
    ctx.rotate(Math.PI / 2);
    ctx.globalAlpha = alpha;
    // Sombra de grabado hundido + trazo principal metálico
    ctx.fillStyle = '#040a07';
    ctx.fillText(txt, 2, 4);
    ctx.fillStyle = colorNum;
    ctx.fillText(txt, 0, 2);
    ctx.restore();
  });

  // Biseles sutiles superior e inferior tipo rueda de candado numérico
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.fillRect(0, 22, 512, 5);
  ctx.fillRect(0, 101, 512, 5);

  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.offset.x = 0.5;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Construye una llave maestra física de latón con 6 tambores giratorios numerados (ej. 4-8-2-9-1-7 o 7-1-5-3-0-8 verde-latón).
 * Orientada a lo largo del eje X (cabeza en -X, dientes en +X).
 */
export function crearLlaveSeisDigitos({
  digitos = ['4', '8', '2', '9', '1', '7'],
  escala = 1,
  colorLaton = 0xe6b64c,
  colorEmisivo = 0xf59e0b,
  verde = false,
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'llave_seis_digitos';

  const matLaton = new THREE.MeshStandardMaterial({
    color: verde ? 0x2ea06a : colorLaton,
    metalness: 0.86,
    roughness: 0.28,
  });
  const matBiselBow = new THREE.MeshStandardMaterial({
    color: verde ? 0x165338 : 0x8f671a,
    metalness: 0.78,
    roughness: 0.36,
  });
  const matAcero = new THREE.MeshStandardMaterial({
    color: 0xbac6d4,
    metalness: 0.90,
    roughness: 0.26,
  });
  const matRanura = new THREE.MeshStandardMaterial({
    color: 0x131922,
    metalness: 0.55,
    roughness: 0.52,
  });

  // Cabeza de llave plana metálica con hombros escalonados y ojal alargado (NO dona/arandela gruesa)
  const shapeBow = new THREE.Shape();
  shapeBow.moveTo(0.18, -0.075);
  shapeBow.lineTo(0.10, -0.155);
  shapeBow.lineTo(-0.08, -0.195);
  shapeBow.lineTo(-0.22, -0.125);
  shapeBow.lineTo(-0.22, 0.125);
  shapeBow.lineTo(-0.08, 0.195);
  shapeBow.lineTo(0.10, 0.155);
  shapeBow.lineTo(0.18, 0.075);
  shapeBow.closePath();

  const hueco = new THREE.Path();
  const hR = 0.042;
  hueco.absarc(-0.12, 0.036, hR, 0, Math.PI, false);
  hueco.lineTo(-0.12 - hR, -0.036);
  hueco.absarc(-0.12, -0.036, hR, Math.PI, Math.PI * 2, false);
  hueco.closePath();
  shapeBow.holes.push(hueco);

  const geoBow = new THREE.ExtrudeGeometry(shapeBow, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geoBow.center();
  const bow = new THREE.Mesh(geoBow, matLaton);
  bow.position.x = -0.64;
  bow.castShadow = true;
  grupo.add(bow);

  // Moldura estampada/nervadura en relieve sobre la cabeza de llave (visible desde ambos lados)
  const bowPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.037), matBiselBow);
  bowPanel.position.set(-0.55, 0, 0);
  grupo.add(bowPanel);

  // Cuello/hombro escalonado de transición hacia los 6 tambores
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.105, 0.085, 24), matAcero);
  collar.rotation.z = Math.PI / 2;
  collar.position.x = -0.40;
  collar.castShadow = true;
  grupo.add(collar);

  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 1.04, 20), matAcero);
  eje.rotation.z = Math.PI / 2;
  eje.position.x = 0.09;
  eje.castShadow = true;
  grupo.add(eje);

  const anillos = [];
  digitos.forEach((d, idx) => {
    const tex = verde
      ? crearTexturaDigitoAnillo(d, '#34d399', '#0a4a33', '#d9fdec')
      : crearTexturaDigitoAnillo(d);
    const matAnillo = new THREE.MeshStandardMaterial({
      map: tex,
      metalness: 0.58,
      roughness: 0.30,
      emissive: verde ? 0x10b981 : colorEmisivo,
      emissiveMap: tex,
      emissiveIntensity: 0.24,
    });
    const xPos = -0.27 + idx * 0.124;
    const tambor = new THREE.Mesh(new THREE.CylinderGeometry(0.100, 0.100, 0.096, 36, 1, true), matAnillo);
    tambor.rotation.z = Math.PI / 2;
    tambor.position.x = xPos;
    tambor.castShadow = true;
    grupo.add(tambor);

    // Anillos/ranuras metálicas bien marcadas separando cada tambor (efecto dial físico real)
    const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.0095, 12, 32), matLaton);
    rimL.rotation.y = Math.PI / 2;
    rimL.position.x = xPos - 0.051;
    const grooveL = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.016, 28), matRanura);
    grooveL.rotation.z = Math.PI / 2;
    grooveL.position.x = xPos - 0.062;
    grupo.add(rimL, grooveL);

    const rimR = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.0095, 12, 32), matLaton);
    rimR.rotation.y = Math.PI / 2;
    rimR.position.x = xPos + 0.051;
    grupo.add(rimR);

    if (idx === digitos.length - 1) {
      const tapaR = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.090, 0.020, 28), matAcero);
      tapaR.rotation.z = Math.PI / 2;
      tapaR.position.x = xPos + 0.062;
      grupo.add(tapaR);
    }
    anillos.push({ malla: tambor, material: matAnillo, idx });
  });

  // Paletón metálico con nervadura gruesa continua acoplada al eje (cero salto brusco de grosor)
  const dientesShape = new THREE.Shape();
  dientesShape.moveTo(0, 0.045);
  dientesShape.lineTo(0.32, 0.045);
  dientesShape.lineTo(0.38, -0.01);
  dientesShape.lineTo(0.35, -0.13);
  dientesShape.lineTo(0.28, -0.13);
  dientesShape.lineTo(0.25, -0.07);
  dientesShape.lineTo(0.20, -0.07);
  dientesShape.lineTo(0.17, -0.15);
  dientesShape.lineTo(0.11, -0.15);
  dientesShape.lineTo(0.08, -0.08);
  dientesShape.lineTo(0.02, -0.12);
  dientesShape.lineTo(0, -0.12);
  dientesShape.closePath();

  const geoDientes = new THREE.ExtrudeGeometry(dientesShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geoDientes.translate(0.41, -0.01, -0.018);
  const pala = new THREE.Mesh(geoDientes, matLaton);
  pala.castShadow = true;
  grupo.add(pala);

  grupo.scale.setScalar(escala);

  return {
    grupo,
    anillos,
    actualizar(progresoAlinear = 1, brillo = 0.35) {
      const p = Math.max(0, Math.min(1, progresoAlinear));
      anillos.forEach(({ malla, material, idx }) => {
        const retardo = idx * 0.08;
        const local = Math.max(0, Math.min(1, (p - retardo) / 0.55));
        const suave = 1 - Math.pow(1 - local, 3);
        const vueltas = (idx % 2 === 0 ? 1 : -1) * Math.PI * 2 * (1 - suave);
        malla.rotation.x = vueltas;
        material.emissiveIntensity = brillo * (0.5 + 0.5 * suave);
      });
    },
  };
}

/** Construye un candado mecánico biselado con textura cepillada y arco de acero articulado. */
export function crearCandadoMecanico({
  colorCuerpo = '#c9333a',
  colorLed = '#ff4d4f',
  escala = 1,
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'candado_mecanico';

  const cep = crearTexturaMetalCepillado({ base: colorCuerpo, semilla: 55, contraste: 14 });
  const geoCuerpo = new THREE.ExtrudeGeometry(formaRedondeada(0.56, 0.44, 0.08), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geoCuerpo.center();

  const matCuerpo = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cep.map,
    bumpMap: cep.bumpMap,
    bumpScale: 0.004,
    metalness: 0.72,
    roughness: 0.28,
  });
  const cuerpo = new THREE.Mesh(geoCuerpo, matCuerpo);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  const placa = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.094, 0.04, 28),
    new THREE.MeshStandardMaterial({ color: 0xe6b64c, metalness: 0.92, roughness: 0.22 }),
  );
  placa.rotation.x = Math.PI / 2;
  placa.position.set(0, -0.02, 0.105);
  grupo.add(placa);

  const aroCerradura = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.008, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0x9b7220, metalness: 0.88, roughness: 0.28 }),
  );
  aroCerradura.position.set(0, -0.02, 0.123);
  grupo.add(aroCerradura);

  const ojo = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.085, 0.02), new THREE.MeshBasicMaterial({ color: 0x0b0b0d }));
  ojo.position.set(0, -0.02, 0.122);
  grupo.add(ojo);

  const matLed = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorLed),
    emissive: new THREE.Color(colorLed),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.025), matLed);
  led.position.set(0, 0.135, 0.108);
  grupo.add(led);

  const matRemache = new THREE.MeshStandardMaterial({ color: 0xd0d8e2, metalness: 0.92, roughness: 0.22 });
  for (const [rx, ry] of [[-0.21, 0.15], [0.21, 0.15], [-0.21, -0.15], [0.21, -0.15]]) {
    const r = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), matRemache);
    r.position.set(rx, ry, 0.105);
    grupo.add(r);
  }

  const pivoteArco = new THREE.Group();
  pivoteArco.position.set(0.165, 0.22, 0);
  const pts = [new THREE.Vector3(0, -0.12, 0), new THREE.Vector3(0, 0.14, 0)];
  for (let i = 0; i <= 14; i += 1) {
    const a = (i / 14) * Math.PI;
    pts.push(new THREE.Vector3(-0.165 + Math.cos(a) * 0.165, 0.14 + Math.sin(a) * 0.19, 0));
  }
  pts.push(new THREE.Vector3(-0.33, 0.02, 0));
  const arco = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.042, 16, false),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.18 }),
  );
  arco.castShadow = true;
  pivoteArco.add(arco);
  grupo.add(pivoteArco);

  grupo.scale.setScalar(escala);

  return {
    grupo,
    setApertura(a = 0) {
      const k = Math.max(0, Math.min(1, a));
      pivoteArco.position.y = 0.20 + k * 0.17;
      pivoteArco.rotation.y = k * 0.65;
    },
    setColor(cuerpoHex, ledHex) {
      matCuerpo.color.set(cuerpoHex);
      matCuerpo.map = null;
      matCuerpo.needsUpdate = true;
      matLed.color.set(ledHex);
      matLed.emissive.set(ledHex);
    },
  };
}

/** Construye un escritorio de madera nogal PBR biselado apoyado exactamente en y = 0. */
export function crearMesaEscritorioPBR({ ancho = 3.4, fondo = 1.15, altura = 0.78 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'mesa_escritorio_pbr';

  const nogal = crearTexturaNogalOscuro({ base: '#2c2520', semilla: 42, tablones: 4 });
  const grosorTablero = 0.056;
  const geoTab = new THREE.ExtrudeGeometry(formaRedondeada(ancho, fondo, 0.03), {
    depth: grosorTablero * 0.74,
    bevelEnabled: true,
    bevelThickness: grosorTablero * 0.13,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geoTab.rotateX(Math.PI / 2);
  geoTab.center();

  const tablero = new THREE.Mesh(
    geoTab,
    new THREE.MeshStandardMaterial({
      map: nogal.map,
      bumpMap: nogal.bumpMap,
      bumpScale: 0.008,
      roughness: 0.48,
      metalness: 0.08,
    }),
  );
  tablero.position.y = altura - grosorTablero / 2;
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  grupo.add(tablero);

  // Tapete oscuro mate biselado (cuero sintético)
  const geoTap = new THREE.ExtrudeGeometry(formaRedondeada(ancho * 0.72, fondo * 0.68, 0.025), {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geoTap.rotateX(Math.PI / 2);
  geoTap.center();
  const tapete = new THREE.Mesh(
    geoTap,
    new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.88, metalness: 0.06 }),
  );
  tapete.position.set(0, altura + 0.006, 0.05);
  tapete.receiveShadow = true;
  grupo.add(tapete);

  const matPata = new THREE.MeshStandardMaterial({ color: 0x1d222a, metalness: 0.78, roughness: 0.34 });
  const matRegaton = new THREE.MeshStandardMaterial({ color: 0xc9a04b, metalness: 0.88, roughness: 0.28 });
  const altoPata = altura - grosorTablero;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * (ancho * 0.43);
      const pz = sz * (fondo * 0.37);
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.065, altoPata, 0.065), matPata);
      pata.position.set(px, altoPata / 2, pz);
      pata.castShadow = true;
      pata.receiveShadow = true;
      const regaton = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.026, 20), matRegaton);
      regaton.position.set(px, 0.013, pz);
      grupo.add(pata, regaton);
    }
  }

  const faldon = new THREE.Mesh(
    new THREE.BoxGeometry(ancho * 0.86, altoPata * 0.72, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x141b25, roughness: 0.78, metalness: 0.22 }),
  );
  faldon.position.set(0, altoPata * 0.64, -fondo * 0.28);
  faldon.castShadow = true;
  faldon.receiveShadow = true;
  grupo.add(faldon);

  return { grupo, superficieY: altura + 0.012 };
}

/** Pedestal metálico cilíndrico de piso (y = 0..altura) para apoyar un teléfono sin flotar. */
export function crearPedestalTelefono({ altura = 0.86, radio = 0.24, color = '#21262e' } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'pedestal_telefono';
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), metalness: 0.72, roughness: 0.32 });
  const matAro = new THREE.MeshStandardMaterial({ color: 0x76a6bf, metalness: 0.65, roughness: 0.3, emissive: 0x4b778f, emissiveIntensity: 0.22 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radio * 1.15, radio * 1.25, 0.04, 32), mat);
  base.position.y = 0.02;
  base.receiveShadow = true;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, altura - 0.06, 20), mat);
  poste.position.y = 0.02 + (altura - 0.06) / 2;
  poste.castShadow = true;
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio * 0.92, 0.035, 32), mat);
  plato.position.y = altura - 0.0175;
  plato.receiveShadow = true;
  plato.castShadow = true;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.98, 0.005, 10, 48), matAro);
  aro.rotation.x = Math.PI / 2;
  aro.position.y = altura - 0.004;
  grupo.add(base, poste, plato, aro);
  return { grupo, superficieY: altura };
}

/** Tiñe una sala externa a ambiente nocturno cinematográfico (conservado por compatibilidad). */
export function oscurecerSalaNocturna(salaGrupo, factor = 0.25) {
  salaGrupo.traverse((obj) => {
    if (obj.isMesh && obj.material && !Array.isArray(obj.material)) {
      const m = obj.material;
      if (m.color && !m.emissiveIntensity) {
        m.color.multiplyScalar(factor);
        m.roughness = Math.max(m.roughness ?? 0.78, 0.82);
      }
    }
    if (obj.isPointLight) {
      obj.intensity *= 0.35;
    }
  });
}

/** Riel luminoso curvo que conecta dos puntos y muestra el pulso de transferencia. */
export function crearPuenteDatos3D({
  desde = [-0.9, 1.0, 0],
  hasta = [0.9, 1.0, -0.15],
  altoArco = 0.52,
  colorTubo = 0x38bdf8,
  colorCuenta = 0xfcd34d,
  radioTubo = 0.018,
  radioCuenta = 0.036,
} = {}) {
  const p0 = new THREE.Vector3(...desde);
  const p2 = new THREE.Vector3(...hasta);
  const p1 = p0.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, altoArco, 0.14));
  const curva = new THREE.QuadraticBezierCurve3(p0, p1, p2);

  const grupo = new THREE.Group();
  const matTubo = new THREE.MeshBasicMaterial({
    color: colorTubo,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 44, radioTubo, 10, false), matTubo);
  grupo.add(tubo);

  const matCuenta = new THREE.MeshBasicMaterial({ color: colorCuenta, transparent: true, opacity: 0.94 });
  const cuentas = [];
  for (let i = 0; i < 6; i += 1) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(radioCuenta, 14, 12), matCuenta);
    grupo.add(c);
    cuentas.push(c);
  }

  return {
    grupo,
    curva,
    setColor(tuboHex, cuentaHex) {
      matTubo.color.set(tuboHex);
      if (cuentaHex !== undefined) matCuenta.color.set(cuentaHex);
    },
    actualizar(t, activo = 1) {
      matTubo.opacity = 0.16 + 0.38 * activo;
      cuentas.forEach((c, i) => {
        const u = ((t * 0.65 + i / cuentas.length) % 1 + 1) % 1;
        c.position.copy(curva.getPoint(u));
        c.visible = activo > 0.05;
        c.scale.setScalar(0.65 + 0.45 * Math.sin(u * Math.PI));
      });
    },
  };
}

/** Ciclorama radial editorial suave detrás de la mesa (evita vacío negro plano y realza siluetas). */
export function crearFondoEstudio({ colorCentro = '#2a4663', colorBorde = '#0d131c', y = 1.35, z = -1.75, ancho = 8.4, alto = 5.6 } = {}) {
  const { lienzo, ctx } = crearCanvas(512, 384);
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  let ultimoKey = '';
  const pintar = (cCentro, cBorde, fuerza = 1.0) => {
    const key = `${cCentro}|${cBorde}|${fuerza}`;
    if (key === ultimoKey) return;
    ultimoKey = key;
    const colC = new THREE.Color(cCentro);
    const colB = new THREE.Color(cBorde);
    const colM = colB.clone().lerp(colC, Math.max(0.15, Math.min(1.25, fuerza)));
    ctx.fillStyle = `#${colB.getHexString()}`;
    ctx.fillRect(0, 0, 512, 384);
    const grad = ctx.createRadialGradient(256, 224, 18, 256, 214, 240);
    grad.addColorStop(0.0, `#${colM.getHexString()}`);
    grad.addColorStop(0.58, `#${colB.clone().lerp(colM, 0.42).getHexString()}`);
    grad.addColorStop(1.0, `#${colB.getHexString()}`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);
    // Franja superior oscura suave para sostener siempre el contraste del rótulo.
    const topV = ctx.createLinearGradient(0, 0, 0, 96);
    topV.addColorStop(0.0, 'rgba(7,10,16,0.72)');
    topV.addColorStop(1.0, 'rgba(7,10,16,0.0)');
    ctx.fillStyle = topV;
    ctx.fillRect(0, 0, 512, 96);
    tex.needsUpdate = true;
  };
  pintar(colorCentro, colorBorde, 1.0);
  const mat = new THREE.MeshBasicMaterial({ map: tex, depthWrite: false });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat);
  malla.position.set(0, y, z);
  return {
    malla,
    setTono(cCentro, cBorde = colorBorde, fuerza = 1.0) {
      pintar(cCentro, cBorde, fuerza);
    },
  };
}

/** Anillos/ondas laterales de timbre de teléfono para Beats 06 y 14 (color configurable). */
export function crearTimbreOndas({ color = '#ff7a1a', radioBase = 0.22 } = {}) {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
  const arcos = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.052, 6, 12), mat);
      const a = s * (0.55 + 0.42 * i);
      m.userData = { a, i };
      m.rotation.z = -a;
      grupo.add(m);
      arcos.push(m);
    }
  }
  return {
    grupo,
    setColor(hex) { mat.color.set(hex); },
    poner(k, t) {
      grupo.visible = k > 0.02;
      mat.opacity = Math.min(1, k * 1.15);
      arcos.forEach((m) => {
        const r = radioBase + 0.024 * Math.sin(t * 28 + m.userData.i * 1.1);
        m.position.set(Math.sin(m.userData.a) * r * 0.88, Math.cos(m.userData.a) * r, 0);
        m.scale.setScalar(Math.max(0.01, k));
      });
    },
  };
}
