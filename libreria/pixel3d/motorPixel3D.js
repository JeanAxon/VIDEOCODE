// Motor de renderizado 3D Pixel-Art Cutaway v2 para VIDEOCODE (@libreria/pixel3d).
// Resolución virtual 270x480 escalada exactamente 4x (nearest-neighbor) a 1080x1920:
// ofrece contornos 1px finos, detalle mecánico nítido, dithering retro sutil y texto arcade proporcionado.
import * as THREE from 'three';

export const ANCHO_VIRTUAL = 270;
export const ALTO_VIRTUAL = 480;
export const ESCALA_FINAL = 4;
export const ANCHO_FINAL = ANCHO_VIRTUAL * ESCALA_FINAL; // 1080
export const ALTO_FINAL = ALTO_VIRTUAL * ESCALA_FINAL;   // 1920

let _mapaGradiente3Bandas = null;

/** Mapa toon discreto de 3 bandas nítidas para sombreado retro 16-bit. */
export function obtenerGradientePixelToon() {
  if (_mapaGradiente3Bandas) return _mapaGradiente3Bandas;
  const datos = new Uint8Array([
    138, 138, 138, 255,
    205, 205, 205, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(datos, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _mapaGradiente3Bandas = tex;
  return tex;
}

/** Crea un material cel-shaded plano ideal para piezas mecánicas pixel-art. */
export function crearMaterialPixelToon(colorHex, opciones = {}) {
  return new THREE.MeshToonMaterial({
    color: colorHex,
    gradientMap: obtenerGradientePixelToon(),
    side: opciones.dobleCara ? THREE.DoubleSide : THREE.FrontSide,
    emissive: opciones.emisivo ?? 0x000000,
    emissiveIntensity: opciones.intensidadEmisivo ?? 0.0,
    transparent: Boolean(opciones.transparente),
    opacity: opciones.opacidad ?? 1.0,
    ...opciones.extra,
  });
}

/** Textura pixelada de ladrillos morados/grises finos estilo PS1/Doom. */
export function crearTexturaLadrillosRetro() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#191636';
  ctx.fillRect(0, 0, 64, 64);

  const tonos = ['#524E7C', '#45416E', '#5D588A', '#3D3963', '#4B4775'];
  const altoFila = 8;
  const anchoLadrillo = 16;
  for (let fila = 0; fila < 8; fila++) {
    const desp = (fila % 2) * 8;
    for (let col = -1; col < 5; col++) {
      const idx = Math.abs((fila * 7 + col * 3 + 11) % tonos.length);
      const x = col * anchoLadrillo + desp + 1;
      const y = fila * altoFila + 1;
      ctx.fillStyle = tonos[idx];
      ctx.fillRect(x, y, anchoLadrillo - 2, altoFila - 2);
      // Bisel superior claro + sombra inferior sutil
      ctx.fillStyle = '#6D689E';
      ctx.fillRect(x, y, anchoLadrillo - 2, 1);
      ctx.fillStyle = '#2F2B52';
      ctx.fillRect(x, y + altoFila - 3, anchoLadrillo - 2, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Textura de damero blanco/morado-oscuro para el suelo 3D retro. */
export function crearTexturaDameroRetro() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#DDD8F8';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#1A1633';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillRect(16, 16, 16, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Habitación 3D retro (pared de ladrillos en ángulo, suelo de damero diagonal y mesa ocre).
 */
export function crearHabitacionRetro3D() {
  const grupo = new THREE.Group();
  grupo.name = 'habitacion_retro';

  // Pared trasera ligeramente angulada para perspectiva rica
  const paredMat = new THREE.MeshBasicMaterial({ map: crearTexturaLadrillosRetro() });
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(46, 30), paredMat);
  pared.position.set(1.5, 6.2, -10.5);
  pared.rotation.y = -0.18;
  grupo.add(pared);

  // Suelo de damero en diagonal (clave del look de la referencia)
  const sueloMat = new THREE.MeshBasicMaterial({ map: crearTexturaDameroRetro() });
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), sueloMat);
  suelo.rotation.x = -Math.PI / 2;
  suelo.rotation.z = 0.55;
  suelo.position.set(2.0, -5.6, -0.5);
  grupo.add(suelo);

  // Mesa ocre en primer plano diagonal abajo-izquierda
  const mesaMat = crearMaterialPixelToon(0xC98846);
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(18, 2.4, 7.5), mesaMat);
  mesa.position.set(-5.8, -6.2, 2.2);
  mesa.rotation.y = 0.42;
  grupo.add(mesa);

  return grupo;
}

/**
 * Cielo atardecer vaporwave 16-bit optimizado para 270x480:
 * estrellas, bandas discretas, sol retro recortado en el horizonte y 3 capas de nubes con parallax.
 */
export function dibujarFondoAtardecerVaporwave(ctx, tiempoSeg = 0, w = ANCHO_VIRTUAL, h = ALTO_VIRTUAL) {
  const bandas = [
    { hasta: 0.13, color: '#0B0A1E' },
    { hasta: 0.19, color: '#1B123B' },
    { hasta: 0.25, color: '#331A58' },
    { hasta: 0.30, color: '#612E74' },
    { hasta: 0.35, color: '#99477E' },
    { hasta: 0.40, color: '#CC7362' },
    { hasta: 0.45, color: '#F29F5E' },
    { hasta: 0.50, color: '#FFE199' },
    { hasta: 1.00, color: '#331B54' },
  ];

  let yPrev = 0;
  for (const b of bandas) {
    const ySig = Math.round(b.hasta * h);
    ctx.fillStyle = b.color;
    ctx.fillRect(0, yPrev, w, ySig - yPrev);
    yPrev = ySig;
  }

  // Estrellas pixeladas de 1-2 px
  const estrellas = [
    [22, 16], [56, 30], [92, 14], [138, 24], [182, 18], [228, 28], [254, 15],
    [34, 54], [78, 44], [118, 60], [164, 42], [210, 56], [244, 48],
    [18, 78], [64, 72], [150, 76], [198, 68], [236, 82],
  ];
  for (let i = 0; i < estrellas.length; i++) {
    const [sx, sy] = estrellas[i];
    if (Math.sin(tiempoSeg * 3.0 + i * 1.7) > -0.35) {
      ctx.fillStyle = i % 3 === 0 ? '#FFE199' : '#FFFFFF';
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  // Sol retro brillante justo sobre las nubes (zona visible entre caja RPG y pistola)
  const solX = Math.round(w * 0.70);
  const solY = Math.round(h * 0.39);
  const solR = 28;
  for (let dy = -solR; dy <= solR; dy++) {
    if (dy > 4 && (dy % 5 === 0 || dy % 5 === 1)) continue;
    const dx = Math.floor(Math.sqrt(solR * solR - dy * dy));
    ctx.fillStyle = dy < -6 ? '#FFF5B8' : dy < 8 ? '#FFE08A' : '#F48A54';
    ctx.fillRect(solX - dx, solY + dy, dx * 2, 1);
  }

  // 3 capas de nubes onduladas con borde luminoso y parallax suave
  const capasNubes = [
    { yBase: Math.round(h * 0.43), color: '#6E3C7A', borde: '#BD79AC', vel: 4.0, amp: 10, freq: 0.048 },
    { yBase: Math.round(h * 0.56), color: '#4B2866', borde: '#87539A', vel: 7.0, amp: 13, freq: 0.038 },
    { yBase: Math.round(h * 0.74), color: '#301A50', borde: '#5D3C84', vel: 10.5, amp: 15, freq: 0.032 },
  ];

  for (const capa of capasNubes) {
    const desp = tiempoSeg * capa.vel;
    for (let x = 0; x < w; x++) {
      const onda = Math.abs(Math.sin((x + desp) * capa.freq)) * capa.amp +
        Math.abs(Math.sin((x + desp) * capa.freq * 2.05 + 1.2)) * (capa.amp * 0.35);
      const yTop = Math.round(capa.yBase - onda);
      ctx.fillStyle = capa.borde;
      ctx.fillRect(x, yTop, 1, 2);
      ctx.fillStyle = capa.color;
      ctx.fillRect(x, yTop + 2, 1, h - (yTop + 2));
    }
  }
}

/**
 * Pipeline completo Pixel-Art 3D v2:
 * - Render WebGL a 270x480 (Depth + Normals Sobel de 1px + cuantización/dithering retro)
 * - Composición con Fondo 2D + HUD/RPG/Callouts en el mismo grid 270x480
 * - Escalado exacto 4x nearest-neighbor a 1080x1920
 */
export function crearMotorPixel3D(contenedor, opciones = {}) {
  const anchoV = opciones.anchoVirtual ?? ANCHO_VIRTUAL;
  const altoV = opciones.altoVirtual ?? ALTO_VIRTUAL;
  const escala = opciones.escalaFinal ?? ESCALA_FINAL;
  const anchoF = anchoV * escala;
  const altoF = altoV * escala;

  const canvasFinal = document.createElement('canvas');
  canvasFinal.width = anchoF;
  canvasFinal.height = altoF;
  canvasFinal.style.width = '100%';
  canvasFinal.style.height = '100%';
  canvasFinal.style.objectFit = 'contain';
  canvasFinal.style.imageRendering = 'pixelated';
  canvasFinal.style.display = 'block';
  contenedor.appendChild(canvasFinal);
  const ctxFinal = canvasFinal.getContext('2d');
  ctxFinal.imageSmoothingEnabled = false;

  const canvasComp = document.createElement('canvas');
  canvasComp.width = anchoV;
  canvasComp.height = altoV;
  const ctxComp = canvasComp.getContext('2d');
  ctxComp.imageSmoothingEnabled = false;

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(anchoV, altoV, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(opciones.fov ?? 36, anchoV / altoV, 0.2, 90);
  camara.position.set(0, 1.5, 12);

  // Iluminación de 3 puntos para volumen 3D nítido en perspectiva 3/4
  const luzAmb = new THREE.AmbientLight(0xdcd6ff, 0.92);
  escena.add(luzAmb);
  const luzClave = new THREE.DirectionalLight(0xfff5e0, 1.55);
  luzClave.position.set(6, 11, 9);
  escena.add(luzClave);
  const luzRelleno = new THREE.DirectionalLight(0x8fa8ff, 0.65);
  luzRelleno.position.set(-8, 2, 6);
  escena.add(luzRelleno);
  const luzRecorte = new THREE.DirectionalLight(0xffb88c, 0.5);
  luzRecorte.position.set(2, -5, -8);
  escena.add(luzRecorte);

  const rtColor = new THREE.WebGLRenderTarget(anchoV, altoV, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
  });
  rtColor.depthTexture = new THREE.DepthTexture(anchoV, altoV);
  rtColor.depthTexture.type = THREE.UnsignedIntType;

  const rtNormal = new THREE.WebGLRenderTarget(anchoV, altoV, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
  });
  const matNormal = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });

  const escenaPost = new THREE.Scene();
  const camaraPost = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const matPost = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      tColor: { value: rtColor.texture },
      tDepth: { value: rtColor.depthTexture },
      tNormal: { value: rtNormal.texture },
      uRes: { value: new THREE.Vector2(anchoV, altoV) },
      uNear: { value: camara.near },
      uFar: { value: camara.far },
      uUmbralProf: { value: opciones.umbralProfundidad ?? 0.012 },
      uUmbralNorm: { value: opciones.umbralNormal ?? 0.42 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tColor;
      uniform sampler2D tDepth;
      uniform sampler2D tNormal;
      uniform vec2 uRes;
      uniform float uNear;
      uniform float uFar;
      uniform float uUmbralProf;
      uniform float uUmbralNorm;
      varying vec2 vUv;

      float leerProf(vec2 uv) {
        float z = texture2D(tDepth, uv).x;
        float ndc = z * 2.0 - 1.0;
        return (2.0 * uNear * uFar) / (uFar + uNear - ndc * (uFar - uNear)) / uFar;
      }

      // Matriz Bayer 2x2 para dithering 16-bit sutil
      float bayer2(vec2 p) {
        vec2 m = mod(floor(p), 2.0);
        return (m.x * 2.0 + m.y * 3.0) / 4.0 - 0.5;
      }

      void main() {
        vec2 px = 1.0 / uRes;
        vec4 col = texture2D(tColor, vUv);

        float aC = col.a;
        float aL = texture2D(tColor, vUv + vec2(-px.x, 0.0)).a;
        float aR = texture2D(tColor, vUv + vec2( px.x, 0.0)).a;
        float aU = texture2D(tColor, vUv + vec2(0.0,  px.y)).a;
        float aD = texture2D(tColor, vUv + vec2(0.0, -px.y)).a;

        // Contorno exterior de exactamente 1 px alrededor de la silueta
        if (aC < 0.1) {
          if (aL > 0.5 || aR > 0.5 || aU > 0.5 || aD > 0.5) {
            gl_FragColor = vec4(0.03, 0.02, 0.08, 1.0);
          } else {
            gl_FragColor = vec4(0.0);
          }
          return;
        }

        // Borde direccional (solo derecha y arriba) para evitar líneas dobles de 2px que tapen piezas finas
        float dC = leerProf(vUv);
        float dR = leerProf(vUv + vec2(px.x, 0.0));
        float dU = leerProf(vUv + vec2(0.0, px.y));
        float dDiff = max(abs(dC - dR), abs(dC - dU));

        vec3 nC = texture2D(tNormal, vUv).rgb;
        float nR = length(nC - texture2D(tNormal, vUv + vec2(px.x, 0.0)).rgb);
        float nU = length(nC - texture2D(tNormal, vUv + vec2(0.0, px.y)).rgb);
        float nDiff = max(nR, nU);

        float esBorde = step(uUmbralProf, dDiff) + step(uUmbralNorm, nDiff);
        if (esBorde > 0.5) {
          gl_FragColor = vec4(0.03, 0.02, 0.08, 1.0);
        } else {
          // Cuantización sutil 5-bit con micro-dithering retro
          float dith = bayer2(vUv * uRes) * (1.0 / 36.0);
          vec3 q = floor((col.rgb + dith) * 28.0 + 0.5) / 28.0;
          gl_FragColor = vec4(clamp(q, 0.0, 1.0), 1.0);
        }
      }
    `,
  });
  const quadPost = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matPost);
  escenaPost.add(quadPost);

  function renderizarFrame({ dibujarFondo, dibujarHUD, flashBlanco = 0 } = {}) {
    ctxComp.clearRect(0, 0, anchoV, altoV);
    if (dibujarFondo) dibujarFondo(ctxComp, anchoV, altoV);

    renderer.setRenderTarget(rtColor);
    renderer.clear();
    renderer.render(escena, camara);

    const prevOverride = escena.overrideMaterial;
    escena.overrideMaterial = matNormal;
    renderer.setRenderTarget(rtNormal);
    renderer.clear();
    renderer.render(escena, camara);
    escena.overrideMaterial = prevOverride;

    matPost.uniforms.uNear.value = camara.near;
    matPost.uniforms.uFar.value = camara.far;
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(escenaPost, camaraPost);

    ctxComp.drawImage(renderer.domElement, 0, 0, anchoV, altoV);

    if (dibujarHUD) dibujarHUD(ctxComp, anchoV, altoV);

    if (flashBlanco > 0.01) {
      ctxComp.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, flashBlanco)})`;
      ctxComp.fillRect(0, 0, anchoV, altoV);
    }

    ctxFinal.imageSmoothingEnabled = false;
    ctxFinal.clearRect(0, 0, anchoF, altoF);
    ctxFinal.drawImage(canvasComp, 0, 0, anchoV, altoV, 0, 0, anchoF, altoF);
  }

  return {
    escena,
    camara,
    renderer,
    canvasFinal,
    canvasComp,
    ctxComp,
    anchoVirtual: anchoV,
    altoVirtual: altoV,
    anchoFinal: anchoF,
    altoFinal: altoF,
    renderizarFrame,
  };
}
