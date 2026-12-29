// Kit procedural PBR reutilizable para las muestras de «El código de seis números».
// 100 % determinista (sin Math.random ni Date.now) y cero imágenes externas.
import * as THREE from 'three';

function crearCanvas(ancho, alto) {
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  return { lienzo, ctx: lienzo.getContext('2d') };
}

function rectRedondeado(ctx, x, y, w, h, r) {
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

function formaRedondeada(ancho, alto, radio) {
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

function azarDeterminista(semilla = 17) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Genera un mapa de entorno tipo estudio con paneles softbox (sin HDRI externo). */
export function crearEntornoEstudioPMREM(renderizador, { oscuro = true } = {}) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  const escenaEnv = new THREE.Scene();
  escenaEnv.background = new THREE.Color(oscuro ? 0x0c1320 : 0x243146);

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

  // Softbox principal cálido arriba-frente-izquierda
  ponerPanel(0xfff0d4, oscuro ? 3.2 : 2.6, [-4, 6, 5], [0.7, 0.55, 0], 6, 4.5);
  // Tira cian fría de recorte a la derecha-atrás
  ponerPanel(0x5ee0ff, oscuro ? 2.8 : 2.1, [6, 3.5, -3], [0.1, -1.25, 0], 5, 7);
  // Rebote ámbar cálido inferior-izquierda
  ponerPanel(0xffaa55, oscuro ? 1.5 : 1.4, [-6, 1.5, -2], [0, 1.4, 0], 4, 3);
  // Relleno suave frontal
  ponerPanel(0xbcd8ff, oscuro ? 1.15 : 1.5, [0, 2.5, 8], [0, Math.PI, 0], 7, 4);
  // Suelo mate para reflejo realista en biseles metálicos
  ponerPanel(oscuro ? 0x162030 : 0x3b352f, 1.0, [0, -3.5, 0], [-Math.PI / 2, 0, 0], 18, 18);

  const rt = pmrem.fromScene(escenaEnv, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/** Genera la base tipo plato giratorio metálico cepillado para el diorama procedural. */
export function crearPlataformaEstudio({ radio = 4.6 } = {}) {
  const { lienzo: cMap, ctx: gM } = crearCanvas(1024, 1024);
  const { lienzo: cBump, ctx: gB } = crearCanvas(1024, 1024);

  const grad = gM.createRadialGradient(512, 512, 20, 512, 512, 512);
  grad.addColorStop(0.0, '#1e2838');
  grad.addColorStop(0.45, '#131a26');
  grad.addColorStop(1.0, '#0a0f17');
  gM.fillStyle = grad;
  gM.fillRect(0, 0, 1024, 1024);

  gB.fillStyle = '#7e7e7e';
  gB.fillRect(0, 0, 1024, 1024);

  // Surcos concéntricos sutiles de aluminio torneado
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

  // Anillos de medición editoriales
  for (const r of [140, 260, 380, 470]) {
    gM.strokeStyle = 'rgba(72, 196, 230, 0.22)';
    gM.lineWidth = 2.5;
    gM.beginPath();
    gM.arc(512, 512, r, 0, Math.PI * 2);
    gM.stroke();
  }

  // Marcas radiales finas
  for (let i = 0; i < 48; i++) {
    const ang = (i / 48) * Math.PI * 2;
    const largo = i % 4 === 0 ? 18 : 9;
    gM.strokeStyle = i % 4 === 0 ? 'rgba(244, 194, 92, 0.32)' : 'rgba(130, 165, 200, 0.16)';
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
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.65,
      metalness: 0.4,
      roughness: 0.3,
    }),
  );
  borde.rotation.x = Math.PI / 2;
  borde.position.y = -0.01;
  grupo.add(borde);

  // Piso extendido oscuro para evitar corte al horizonte
  const pisoInf = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshStandardMaterial({ color: 0x090e17, roughness: 0.85, metalness: 0.25 }),
  );
  pisoInf.rotation.x = -Math.PI / 2;
  pisoInf.position.y = -0.182;
  pisoInf.receiveShadow = true;
  grupo.add(pisoInf);

  return grupo;
}

/** Genera texturas de pantalla legibles de celular sin logotipos de terceros. */
export function crearTexturaPantallaCelular(modo = 'sms_codigo') {
  const W = 512;
  const H = 1024;
  const { lienzo, ctx } = crearCanvas(W, H);

  if (modo === 'sms_codigo') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0f2622');
    grad.addColorStop(1, '#0b1817');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Barra superior de chat
    ctx.fillStyle = '#163830';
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

    // Burbuja entrante
    ctx.fillStyle = '#1e2f2b';
    rectRedondeado(ctx, 28, 198, 392, 134, 28);
    ctx.fill();
    ctx.fillStyle = '#f4f7f5';
    ctx.font = '600 29px sans-serif';
    ctx.fillText('Me equivoqué de número.', 54, 250);
    ctx.fillText('Pásame el código urgente', 54, 292);

    // Tarjeta SMS destacada con el código de 6 números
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

    const digitos = ['4', '8', '2', '9', '1', '7'];
    digitos.forEach((d, i) => {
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

    // Burbuja saliente enviando el código
    ctx.textAlign = 'left';
    ctx.fillStyle = '#185c43';
    rectRedondeado(ctx, 114, 706, 370, 124, 28);
    ctx.fill();
    ctx.fillStyle = '#dcfce7';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('482 917', 162, 782);

    // Barra de envío inferior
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
    grad.addColorStop(0, '#360c13');
    grad.addColorStop(1, '#140508');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Halo de alerta central
    const rg = ctx.createRadialGradient(W / 2, 370, 20, W / 2, 370, 250);
    rg.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
    rg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 100, W, 560);

    // Ícono de candado grande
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
    grad.addColorStop(0, '#071b24');
    grad.addColorStop(1, '#081018');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Píldora superior de alerta
    ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
    rectRedondeado(ctx, 64, 58, W - 128, 68, 34);
    ctx.fill();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#86efac';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('● EN LÍNEA · ACTIVO', W / 2, 102);

    // Avatar usurpado
    ctx.fillStyle = '#11303f';
    ctx.beginPath();
    ctx.arc(W / 2, 290, 104, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.stroke();
    // Silueta de cabeza y hombros dentro del avatar
    ctx.fillStyle = '#d7eef9';
    ctx.beginPath();
    ctx.arc(W / 2, 260, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(W / 2, 360, 62, 48, 0, Math.PI, 0);
    ctx.fill();

    // Etiqueta TU NOMBRE
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 52px sans-serif';
    ctx.fillText('TU NOMBRE', W / 2, 474);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 28px monospace';
    ctx.fillText('LLAVE: 482 917 ✓', W / 2, 524);

    // Burbuja del estafador pidiendo dinero
    ctx.textAlign = 'left';
    ctx.fillStyle = '#14533e';
    rectRedondeado(ctx, 40, 608, W - 80, 160, 30);
    ctx.fill();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ecfdf5';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('Hola, ¿me prestas', 76, 672);
    ctx.fillText('dinero urgente?', 76, 722);

    ctx.fillStyle = '#0f2230';
    rectRedondeado(ctx, 56, 822, W - 112, 92, 24);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('DISPOSITIVO EXTRAÑO', W / 2, 878);
  } else {
    // Pantalla apagada / espera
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

  // Chasis metálico biselado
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

  // Tapa trasera / funda satinada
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

  // Bisel negro frontal de vidrio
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

  // Pantalla emisiva con UV normalizadas exactas
  const pw = ancho * 0.915;
  const ph = alto * 0.935;
  const geoPant = new THREE.ShapeGeometry(formaRedondeada(pw, ph, radio * 0.78), 16);
  const posAttr = geoPant.attributes.position;
  const uvAttr = geoPant.attributes.uv;
  for (let i = 0; i < posAttr.count; i += 1) {
    uvAttr.setXY(i, posAttr.getX(i) / pw + 0.5, posAttr.getY(i) / ph + 0.5);
  }
  const texturas = {
    sms_codigo: crearTexturaPantallaCelular('sms_codigo'),
    bloqueado: crearTexturaPantallaCelular('bloqueado'),
    extrano_nombre: crearTexturaPantallaCelular('extrano_nombre'),
    apagada: crearTexturaPantallaCelular('apagada'),
  };
  const matPant = new THREE.MeshPhysicalMaterial({
    color: 0x05080c,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 0.75,
    clearcoatRoughness: 0.08,
    emissive: 0xffffff,
    emissiveMap: texturas[pantalla] || texturas.sms_codigo,
    emissiveIntensity: brillo,
  });
  const mallaPant = new THREE.Mesh(geoPant, matPant);
  mallaPant.position.z = grosor * 0.58;
  grupo.add(mallaPant);

  // Cámara frontal perforada y auricular superior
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

  // Botones laterales metálicos
  const matBoton = new THREE.MeshStandardMaterial({ color: colorMarco, metalness: 0.9, roughness: 0.25 });
  const btnEncendido = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.028, alto * 0.11, grosor * 0.24), matBoton);
  btnEncendido.position.set(ancho * 0.515, alto * 0.12, 0);
  const btnVolA = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.024, alto * 0.075, grosor * 0.22), matBoton);
  btnVolA.position.set(-ancho * 0.514, alto * 0.17, 0);
  const btnVolB = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.024, alto * 0.075, grosor * 0.22), matBoton);
  btnVolB.position.set(-ancho * 0.514, alto * 0.075, 0);
  grupo.add(btnEncendido, btnVolA, btnVolB);

  // Isla trasera de triple cámara (visible en giros 3/4)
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

  // Puerto USB-C inferior
  const usb = new THREE.Mesh(
    new THREE.BoxGeometry(ancho * 0.13, grosor * 0.22, grosor * 0.14),
    new THREE.MeshBasicMaterial({ color: 0x070a0f }),
  );
  usb.position.set(0, -alto * 0.51, 0);
  grupo.add(usb);

  // Base anodizada opcional para apoyar el teléfono sin flotar
  let baseObj = null;
  if (conBase) {
    baseObj = new THREE.Mesh(
      new THREE.CylinderGeometry(ancho * 0.52, ancho * 0.58, alto * 0.045, 32),
      new THREE.MeshStandardMaterial({ color: 0x1b2430, metalness: 0.75, roughness: 0.35 }),
    );
    baseObj.position.set(0, -alto / 2 - alto * 0.022, -grosor * 0.4);
    baseObj.receiveShadow = true;
    baseObj.castShadow = true;
    grupo.add(baseObj);
  }

  // Luz suave de pantalla que baña lo cercano
  const luzPantalla = new THREE.PointLight(0x4ade80, 0.85, alto * 2.2, 1.5);
  luzPantalla.position.set(0, 0, alto * 0.26);
  grupo.add(luzPantalla);

  const api = {
    grupo,
    ancho,
    alto,
    grosor,
    luzPantalla,
    mallaPant,
    mostrar(modoNuevo, nuevoBrillo = brillo, colorLuz = null) {
      if (texturas[modoNuevo]) {
        matPant.emissiveMap = texturas[modoNuevo];
        matPant.emissiveIntensity = nuevoBrillo;
        matPant.needsUpdate = true;
      }
      if (colorLuz !== null) luzPantalla.color.set(colorLuz);
      else if (modoNuevo === 'bloqueado') luzPantalla.color.set(0xff4d4f);
      else if (modoNuevo === 'extrano_nombre') luzPantalla.color.set(0x38bdf8);
      else luzPantalla.color.set(0x4ade80);
      return api;
    },
    alumbrar(intensidad) {
      luzPantalla.intensity = intensidad;
      return api;
    },
  };
  return api.mostrar(pantalla, brillo);
}

/** Genera la textura del tambor cilíndrico con un dígito repetido para lectura frontal limpia. */
function crearTexturaDigitoAnillo(digito) {
  const { lienzo, ctx } = crearCanvas(512, 128);
  ctx.fillStyle = '#d4a038';
  ctx.fillRect(0, 0, 512, 128);

  // Moleteado sutil arriba y abajo del tambor
  ctx.fillStyle = '#8f6517';
  for (let x = 0; x < 512; x += 8) {
    ctx.fillRect(x, 0, 4, 18);
    ctx.fillRect(x, 110, 4, 18);
  }
  ctx.fillStyle = '#181410';
  ctx.fillRect(0, 18, 512, 92);

  // Repite el dígito 4 veces en la circunferencia, rotado +90° para verse derecho en cilindro horizontal
  ctx.fillStyle = '#ffeeb3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 76px monospace';
  for (let i = 0; i < 4; i += 1) {
    const cx = 64 + i * 128;
    ctx.strokeStyle = '#d4a038';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 48, 22, 96, 84);
    ctx.save();
    ctx.translate(cx, 64);
    ctx.rotate(Math.PI / 2);
    ctx.fillText(String(digito), 0, 2);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Construye una llave maestra física de latón con 6 tambores giratorios numerados (4-8-2-9-1-7).
 * Orientada a lo largo del eje X (cabeza en -X, dientes en +X).
 */
export function crearLlaveSeisDigitos({ digitos = ['4', '8', '2', '9', '1', '7'], escala = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'llave_seis_digitos';

  const matLaton = new THREE.MeshStandardMaterial({
    color: 0xe6b64c,
    metalness: 0.92,
    roughness: 0.22,
  });
  const matAcero = new THREE.MeshStandardMaterial({
    color: 0xd0d8e2,
    metalness: 0.9,
    roughness: 0.26,
  });

  // Cabeza (bow) con aro hueco biselado
  const shapeBow = new THREE.Shape();
  shapeBow.absarc(0, 0, 0.26, 0, Math.PI * 2, false);
  const hueco = new THREE.Path();
  hueco.absarc(-0.04, 0, 0.11, 0, Math.PI * 2, true);
  shapeBow.holes.push(hueco);
  const geoBow = new THREE.ExtrudeGeometry(shapeBow, {
    depth: 0.068,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 28,
  });
  geoBow.center();
  const bow = new THREE.Mesh(geoBow, matLaton);
  bow.position.x = -0.66;
  bow.castShadow = true;
  grupo.add(bow);

  // Collar de transición
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.09, 24), matAcero);
  collar.rotation.z = Math.PI / 2;
  collar.position.x = -0.39;
  collar.castShadow = true;
  grupo.add(collar);

  // Eje central de acero
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 1.02, 20), matAcero);
  eje.rotation.z = Math.PI / 2;
  eje.position.x = 0.08;
  eje.castShadow = true;
  grupo.add(eje);

  // 6 tambores cilíndricos numerados
  const anillos = [];
  digitos.forEach((d, idx) => {
    const tex = crearTexturaDigitoAnillo(d);
    const matAnillo = new THREE.MeshStandardMaterial({
      map: tex,
      metalness: 0.62,
      roughness: 0.28,
      emissive: 0xf59e0b,
      emissiveMap: tex,
      emissiveIntensity: 0.28,
    });
    const tambor = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.115, 32, 1, true), matAnillo);
    tambor.rotation.z = Math.PI / 2;
    const xPos = -0.27 + idx * 0.124;
    tambor.position.x = xPos;
    tambor.castShadow = true;
    grupo.add(tambor);

    // Tapas lateras de latón
    const tapaL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 28), matLaton);
    tapaL.rotation.z = Math.PI / 2;
    tapaL.position.x = xPos - 0.059;
    grupo.add(tapaL);
    if (idx === digitos.length - 1) {
      const tapaR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 28), matLaton);
      tapaR.rotation.z = Math.PI / 2;
      tapaR.position.x = xPos + 0.059;
      grupo.add(tapaR);
    }
    anillos.push({ malla: tambor, material: matAnillo, idx });
  });

  // Dientes escalonados (pala de la llave)
  const dientesShape = new THREE.Shape();
  dientesShape.moveTo(0, 0.03);
  dientesShape.lineTo(0.32, 0.03);
  dientesShape.lineTo(0.37, -0.02);
  dientesShape.lineTo(0.34, -0.14);
  dientesShape.lineTo(0.28, -0.14);
  dientesShape.lineTo(0.25, -0.08);
  dientesShape.lineTo(0.20, -0.08);
  dientesShape.lineTo(0.17, -0.16);
  dientesShape.lineTo(0.11, -0.16);
  dientesShape.lineTo(0.08, -0.09);
  dientesShape.lineTo(0.02, -0.13);
  dientesShape.lineTo(0, -0.13);
  dientesShape.closePath();

  const geoDientes = new THREE.ExtrudeGeometry(dientesShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geoDientes.translate(0.41, -0.02, -0.02);
  const pala = new THREE.Mesh(geoDientes, matLaton);
  pala.castShadow = true;
  grupo.add(pala);

  grupo.scale.setScalar(escala);

  return {
    grupo,
    anillos,
    /** Gira cada tambor hasta alinearse al frente cuando p >= 0.72. */
    actualizar(progresoAlinear = 1, brillo = 0.35) {
      const p = Math.max(0, Math.min(1, progresoAlinear));
      anillos.forEach(({ malla, material, idx }) => {
        const retardo = idx * 0.08;
        const local = Math.max(0, Math.min(1, (p - retardo) / 0.55));
        const suave = 1 - Math.pow(1 - local, 3);
        const vueltas = (idx % 2 === 0 ? 1 : -1) * Math.PI * 2 * (1 - suave);
        // Rotación alrededor del eje X de la llave (orientación frontal)
        malla.rotation.x = vueltas;
        material.emissiveIntensity = brillo * (0.5 + 0.5 * suave);
      });
    },
  };
}

/** Construye un candado mecánico biselado cuyo arco de acero realmente se abre y se cierra. */
export function crearCandadoMecanico({
  colorCuerpo = '#c9333a',
  colorLed = '#ff4d4f',
  escala = 1,
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'candado_mecanico';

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
    color: new THREE.Color(colorCuerpo),
    metalness: 0.65,
    roughness: 0.28,
  });
  const cuerpo = new THREE.Mesh(geoCuerpo, matCuerpo);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  // Placa de cerradura de latón al frente
  const placa = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.092, 0.036, 24),
    new THREE.MeshStandardMaterial({ color: 0xe6b64c, metalness: 0.9, roughness: 0.22 }),
  );
  placa.rotation.x = Math.PI / 2;
  placa.position.set(0, -0.02, 0.105);
  grupo.add(placa);

  const ojo = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.085, 0.02), new THREE.MeshBasicMaterial({ color: 0x0b0b0d }));
  ojo.position.set(0, -0.02, 0.118);
  grupo.add(ojo);

  // Tira LED de estado
  const matLed = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorLed),
    emissive: new THREE.Color(colorLed),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.025), matLed);
  led.position.set(0, 0.135, 0.108);
  grupo.add(led);

  // Remaches en esquinas
  const matRemache = new THREE.MeshStandardMaterial({ color: 0xd0d8e2, metalness: 0.92, roughness: 0.22 });
  for (const [rx, ry] of [[-0.21, 0.15], [0.21, 0.15], [-0.21, -0.15], [0.21, -0.15]]) {
    const r = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), matRemache);
    r.position.set(rx, ry, 0.105);
    grupo.add(r);
  }

  // Arco en U real que se eleva y pivota desde el pivote derecho
  const pivoteArco = new THREE.Group();
  pivoteArco.position.set(0.165, 0.22, 0);
  const pts = [];
  pts.push(new THREE.Vector3(0, -0.12, 0));
  pts.push(new THREE.Vector3(0, 0.14, 0));
  for (let i = 0; i <= 14; i += 1) {
    const a = (i / 14) * Math.PI;
    pts.push(new THREE.Vector3(-0.165 + Math.cos(a) * 0.165, 0.14 + Math.sin(a) * 0.19, 0));
  }
  pts.push(new THREE.Vector3(-0.33, 0.02, 0));
  const curvaArco = new THREE.CatmullRomCurve3(pts);
  const arco = new THREE.Mesh(
    new THREE.TubeGeometry(curvaArco, 36, 0.042, 16, false),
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
      matLed.color.set(ledHex);
      matLed.emissive.set(ledHex);
    },
  };
}

/** Construye un escritorio de madera PBR apoyado exactamente en y = 0 (superficie superior en altura). */
export function crearMesaEscritorioPBR({ ancho = 3.4, fondo = 1.15, altura = 0.78 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'mesa_escritorio_pbr';

  const { lienzo, ctx } = crearCanvas(512, 512);
  const rng = azarDeterminista(42);
  ctx.fillStyle = '#5c3c27';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i += 1) {
    const y = i * 5.7;
    const tono = 65 + Math.floor(rng() * 40);
    ctx.strokeStyle = `rgba(${tono + 35}, ${tono + 8}, ${tono - 18}, 0.28)`;
    ctx.lineWidth = 2 + rng() * 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (rng() - 0.5) * 14, 340, y + (rng() - 0.5) * 14, 512, y);
    ctx.stroke();
  }
  const texMadera = new THREE.CanvasTexture(lienzo);
  texMadera.colorSpace = THREE.SRGBColorSpace;
  texMadera.anisotropy = 4;

  const grosorTablero = 0.055;
  const tablero = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, grosorTablero, fondo),
    new THREE.MeshStandardMaterial({
      map: texMadera,
      bumpMap: texMadera,
      bumpScale: 0.008,
      roughness: 0.52,
      metalness: 0.08,
    }),
  );
  tablero.position.y = altura - grosorTablero / 2;
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  grupo.add(tablero);

  // Tapete oscuro mate en la mesa
  const tapete = new THREE.Mesh(
    new THREE.BoxGeometry(ancho * 0.72, 0.01, fondo * 0.68),
    new THREE.MeshStandardMaterial({ color: 0x161f2c, roughness: 0.88, metalness: 0.06 }),
  );
  tapete.position.set(0, altura + 0.005, 0.05);
  tapete.receiveShadow = true;
  grupo.add(tapete);

  // Patas metálicas rectas apoyadas exactamente en y = 0
  const matPata = new THREE.MeshStandardMaterial({ color: 0x1c232d, metalness: 0.78, roughness: 0.35 });
  const altoPata = altura - grosorTablero;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.065, altoPata, 0.065), matPata);
      pata.position.set(sx * (ancho * 0.43), altoPata / 2, sz * (fondo * 0.37));
      pata.castShadow = true;
      pata.receiveShadow = true;
      grupo.add(pata);
    }
  }

  // Faldón frontal oscuro bajo el tablero (oculta piernas sueltas en encuadre de escritorio)
  const faldon = new THREE.Mesh(
    new THREE.BoxGeometry(ancho * 0.86, altoPata * 0.72, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x1d2530, roughness: 0.78, metalness: 0.22 }),
  );
  faldon.position.set(0, altoPata * 0.64, -fondo * 0.28);
  faldon.castShadow = true;
  faldon.receiveShadow = true;
  grupo.add(faldon);

  // Pedestal opcional de apoyo para escritorio / mesita lateral
  return { grupo, superficieY: altura + 0.01 };
}

/** Pedestal metálico cilíndrico de piso (y = 0..altura) para apoyar un teléfono sin flotar. */
export function crearPedestalTelefono({ altura = 0.86, radio = 0.24, color = '#1e2736' } = {}) {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), metalness: 0.68, roughness: 0.36 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radio * 1.15, radio * 1.25, 0.04, 32), mat);
  base.position.y = 0.02;
  base.receiveShadow = true;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, altura - 0.06, 20), mat);
  poste.position.y = 0.02 + (altura - 0.06) / 2;
  poste.castShadow = true;
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio * 0.92, 0.035, 32), mat);
  plato.position.y = altura - 0.0175;
  plato.receiveShadow = true;
  plato.castShadow = true;
  grupo.add(base, poste, plato);
  return { grupo, superficieY: altura };
}

/** Tiñe la sala clara de Estudio 3D a ambiente nocturno cinematográfico para unificar luz con metales PBR. */
export function oscurecerSalaNocturna(salaGrupo, factor = 0.42) {
  salaGrupo.traverse((obj) => {
    if (obj.isMesh && obj.material && !Array.isArray(obj.material)) {
      const m = obj.material;
      if (m.color && !m.emissiveIntensity) {
        m.color.multiplyScalar(factor);
        if (obj.geometry?.type === 'BoxGeometry' || obj.geometry?.type === 'PlaneGeometry') {
          m.roughness = Math.max(m.roughness ?? 0.7, 0.72);
        }
      }
    }
    if (obj.isPointLight) {
      obj.intensity *= 0.45;
    }
  });
}

/** Riel luminoso curvo que conecta ambos teléfonos y muestra el pulso de transferencia. */
export function crearPuenteDatos3D({ desde = [-0.9, 1.0, 0], hasta = [0.9, 1.0, -0.15], altoArco = 0.52 } = {}) {
  const p0 = new THREE.Vector3(...desde);
  const p2 = new THREE.Vector3(...hasta);
  const p1 = p0.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, altoArco, 0.2));
  const curva = new THREE.QuadraticBezierCurve3(p0, p1, p2);

  const grupo = new THREE.Group();
  const matTubo = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 44, 0.018, 10, false), matTubo);
  grupo.add(tubo);

  const cuentas = [];
  for (let i = 0; i < 6; i += 1) {
    const c = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.92 }),
    );
    grupo.add(c);
    cuentas.push(c);
  }

  return {
    grupo,
    curva,
    actualizar(t, activo = 1) {
      matTubo.opacity = 0.14 + 0.28 * activo;
      cuentas.forEach((c, i) => {
        const u = ((t * 0.65 + i / cuentas.length) % 1 + 1) % 1;
        c.position.copy(curva.getPoint(u));
        c.visible = activo > 0.05;
        c.scale.setScalar(0.65 + 0.45 * Math.sin(u * Math.PI));
      });
    },
  };
}
