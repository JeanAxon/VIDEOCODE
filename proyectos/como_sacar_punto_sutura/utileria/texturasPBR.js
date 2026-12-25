// Texturas PBR procedurales (CanvasTexture) e IBL de consultorio clínico para `como_sacar_punto_sutura`
// Calibradas con las referencias DeepLook y las reglas de `vc-piezas3d`:
// - Piel mate-satinada limpia sin rayas paralelas ni motas (nunca parece madera)
// - Dermis rosada orgánica con estrías tisulares suaves
// - Grasa subcutánea con celdas Voronoi compactas sincronizadas con el relieve 3D
import * as THREE from 'three';

export const hashDet = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

/**
 * Ruido celular orgánico con domain warping (sin bordes rectos poligonales)
 * para lóbulos adiposos redondeados y acolchados de tamaños variados.
 */
export function voronoi2D(x, y) {
  // Distorsión orgánica suave para romper cualquier línea recta de polígono/baldosa
  const wx = x + 0.28 * Math.sin(y * 1.9 + 0.5) + 0.14 * Math.cos(x * 2.7 - y * 1.3);
  const wy = y + 0.28 * Math.cos(x * 1.8 - 0.4) + 0.14 * Math.sin(y * 2.5 + x * 1.2);

  const ix = Math.floor(wx);
  const iy = Math.floor(wy);
  let d1 = 999;
  let d2 = 999;
  let mejorId = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx;
      const cy = iy + dy;
      const semilla = cx * 37.0 + cy * 91.0 + 13.7;
      const px = cx + 0.16 + hashDet(semilla) * 0.68;
      const py = cy + 0.16 + hashDet(semilla + 5.3) * 0.68;
      const ddx = wx - px;
      const ddy = wy - py;
      // Escala ligeramente variable por celda para lóbulos de tamaños variados
      const esc = 0.85 + hashDet(semilla + 23.9) * 0.34;
      const dist = Math.sqrt(ddx * ddx + ddy * ddy) * esc;
      if (dist < d1) {
        d2 = d1;
        d1 = dist;
        mejorId = hashDet(semilla + 17.1);
      } else if (dist < d2) {
        d2 = dist;
      }
    }
  }

  const diff = Math.max(0, d2 - d1);
  // Cúpula redondeada orgánica (combinación de frontera suave y caída esférica desde el centro)
  const borde = Math.min(1, diff / 0.34);
  const suaveBorde = borde * borde * (3 - 2 * borde);
  const cupula = Math.max(0, 1 - d1 * d1 * 1.35);
  const relieve = suaveBorde * (0.55 + 0.45 * cupula);
  return { d1, d2, borde: suaveBorde, relieve, id: mejorId };
}

export function crearEntornoClinicoIBL(renderizador) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  pmrem.compileEquirectangularShader();

  const escenaEnv = new THREE.Scene();
  escenaEnv.background = new THREE.Color(0x4b5c60);

  // Lámpara quirúrgica cenital suave
  const lampara = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfffaf3, side: THREE.DoubleSide })
  );
  lampara.position.set(0, 9, 2);
  lampara.rotation.x = Math.PI / 2;
  escenaEnv.add(lampara);

  // Softbox lateral derecho cálido-neutro
  const softDer = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 9),
    new THREE.MeshBasicMaterial({ color: 0xf4f7ff, side: THREE.DoubleSide })
  );
  softDer.position.set(9, 4, 4);
  softDer.lookAt(0, 0, 0);
  escenaEnv.add(softDer);

  // Softbox lateral izquierdo suave (iluminación limpia de estudio médico)
  const softIzq = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 9),
    new THREE.MeshBasicMaterial({ color: 0xdbe9f0, side: THREE.DoubleSide })
  );
  softIzq.position.set(-9, 3, -3);
  softIzq.lookAt(0, 0, 0);
  escenaEnv.add(softIzq);

  // Rebote inferior cálido suave
  const pisoEnv = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0x7d685e, side: THREE.DoubleSide })
  );
  pisoEnv.position.set(0, -6, 0);
  pisoEnv.rotation.x = -Math.PI / 2;
  escenaEnv.add(pisoEnv);

  const rt = pmrem.fromScene(escenaEnv, 0.06);
  pmrem.dispose();
  return rt.texture;
}

/**
 * Piel mate-satinada completamente limpia (sin rayas paralelas ni motas que parezcan madera).
 * Tono carne cálido natural fiel a la referencia de DeepLook.
 */
export function crearTexturaPiel() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Tono carne cálido uniforme y suave
  g.fillStyle = '#dfa888';
  g.fillRect(0, 0, 256, 256);

  // Variación tonal subdérmica casi imperceptible (solo para evitar aspecto de plástico muerto)
  const grad = g.createRadialGradient(128, 128, 16, 128, 128, 180);
  grad.addColorStop(0, 'rgba(238, 186, 154, 0.14)');
  grad.addColorStop(1, 'rgba(196, 134, 102, 0.08)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Bump neutro (sin rayas ni poros artificiales que ensucien la piel).
 */
export function crearBumpPiel() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/**
 * Textura de orificio de entrada de hilo con hoyuelo sombreado al centro
 * y eritema/rubor radial suave difuminado en la piel (sin discos rojos planos).
 */
export function crearTexturaOrificioSutura() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);

  // Rubor/eritema radial muy suave alrededor del punto
  const rubor = g.createRadialGradient(128, 128, 12, 128, 128, 122);
  rubor.addColorStop(0.0, 'rgba(176, 76, 62, 0.62)');
  rubor.addColorStop(0.32, 'rgba(196, 94, 78, 0.36)');
  rubor.addColorStop(0.68, 'rgba(208, 114, 94, 0.12)');
  rubor.addColorStop(1.0, 'rgba(208, 114, 94, 0.0)');
  g.fillStyle = rubor;
  g.fillRect(0, 0, 256, 256);

  // Hoyuelo sombreado compacto donde entra el hilo
  const hoyuelo = g.createRadialGradient(124, 126, 2, 128, 128, 34);
  hoyuelo.addColorStop(0.0, 'rgba(54, 18, 16, 0.88)');
  hoyuelo.addColorStop(0.48, 'rgba(104, 38, 32, 0.56)');
  hoyuelo.addColorStop(0.82, 'rgba(156, 66, 54, 0.16)');
  hoyuelo.addColorStop(1.0, 'rgba(156, 66, 54, 0.0)');
  g.fillStyle = hoyuelo;
  g.beginPath();
  g.arc(128, 128, 36, 0, Math.PI * 2);
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Halo inflamatorio suave en gradiente radial (nunca se lee como óvalo plano duro).
 */
export function crearTexturaHaloSuave(r = 225, gr = 56, b = 62) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0.0, `rgba(${r}, ${gr}, ${b}, 0.72)`);
  grad.addColorStop(0.45, `rgba(${r}, ${gr}, ${b}, 0.32)`);
  grad.addColorStop(0.78, `rgba(${r}, ${gr}, ${b}, 0.08)`);
  grad.addColorStop(1.0, `rgba(${r}, ${gr}, ${b}, 0.0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dermis rosada orgánica estilo DeepLook:
 * Gradiente rosado-salmón limpio con finas estrías tisulares horizontales suaves
 * y banda papilar sutil en la parte superior.
 */
export function crearTexturaDermis() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');

  // Base rosada-salmón limpia y luminosa (fiel a DeepLook)
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#eec0b6');
  grad.addColorStop(0.12, '#e69f9a');
  grad.addColorStop(0.55, '#df8f8c');
  grad.addColorStop(1.0, '#d68280');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  // Nubes suaves de variación tisular
  for (let i = 0; i < 36; i++) {
    const x = hashDet(i * 17 + 1) * 512;
    const y = hashDet(i * 17 + 2) * 512;
    const rx = 38 + hashDet(i * 17 + 3) * 85;
    const ry = 14 + hashDet(i * 17 + 4) * 32;
    g.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 218, 0.14)' : 'rgba(182, 86, 86, 0.11)';
    g.beginPath();
    g.ellipse(x, y, rx, ry, (hashDet(i * 19) - 0.5) * 0.25, 0, Math.PI * 2);
    g.fill();
  }

  // Finas estrías tisulares horizontales orgánicas (suaves, nunca rayas duras)
  for (let i = 0; i < 110; i++) {
    const x = hashDet(i * 7 + 11) * 440 - 30;
    const y = 26 + hashDet(i * 7 + 12) * 460;
    const w = 48 + hashDet(i * 7 + 13) * 140;
    const dy = (hashDet(i * 9) - 0.5) * 16;
    g.strokeStyle = i % 3 === 0 ? 'rgba(252, 222, 216, 0.34)' : 'rgba(164, 72, 74, 0.26)';
    g.lineWidth = i % 5 === 0 ? 2.0 : 1.15;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + w * 0.35, y + dy * 0.6, x + w * 0.7, y - dy * 0.5, x + w, y + dy * 0.2);
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura orgánica de tejido adiposo amarillo-mantequilla con lóbulos redondeados
 * y tejido conectivo rosado-durazno suave entre lóbulos (sin líneas rectas de baldosas).
 */
export function crearTexturaGrasa(escalaX = 24.0, escalaY = 4.8) {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = 1 - py / (h - 1);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const cell = voronoi2D(u * escalaX, v * escalaY);
      const sub = voronoi2D(u * escalaX * 1.9 + 7.3, v * escalaY * 1.9 + 3.1);

      // Mezcla orgánica de macro-lóbulos con variación suave secundaria
      const rMix = cell.relieve * 0.82 + sub.relieve * 0.18;

      // Amarillo-mantequilla orgánico en los lóbulos, rosado-tejido conectivo en los surcos
      const varTono = (cell.id - 0.5) * 24;
      const rLob = 236 + varTono;
      const gLob = 212 + varTono * 0.85;
      const bLob = 130 + varTono * 0.55;

      const rSurco = 182;
      const gSurco = 132;
      const bSurco = 106;

      const t = Math.pow(Math.max(0, Math.min(1, rMix)), 0.72);
      const brillo = Math.max(0, 1 - cell.d1 * 1.5) * 18;

      const idx = (py * w + px) * 4;
      d[idx] = Math.max(0, Math.min(255, Math.round(rSurco + (rLob - rSurco) * t + brillo)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(gSurco + (gLob - gSurco) * t + brillo * 0.92)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(bSurco + (bLob - bSurco) * t + brillo * 0.45)));
      d[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Hilo quirúrgico azul trenzado con textura sutil de filamento y suciedad orgánica leve
 */
export function crearTexturaHiloSucio({ intensidadSuciedad = 0.45 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Base azul quirúrgico profundo
  g.fillStyle = '#1f54d6';
  g.fillRect(0, 0, 256, 256);

  // Sutil patrón trenzado diagonal del hilo quirúrgico
  g.strokeStyle = 'rgba(14, 34, 112, 0.35)';
  g.lineWidth = 3;
  for (let i = -256; i < 512; i += 14) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 256, 256);
    g.stroke();
  }
  g.strokeStyle = 'rgba(130, 178, 255, 0.22)';
  g.lineWidth = 1.5;
  for (let i = -256; i < 512; i += 14) {
    g.beginPath();
    g.moveTo(i + 4, 0);
    g.lineTo(i + 260, 256);
    g.stroke();
  }

  // Suciedad orgánica marrón-ocre adherida de forma discreta
  const cantidad = Math.round(280 * intensidadSuciedad);
  for (let i = 0; i < cantidad; i++) {
    const x = hashDet(i * 11 + 1) * 256;
    const y = hashDet(i * 11 + 2) * 256;
    const rx = 2.5 + hashDet(i * 11 + 3) * 7.5;
    const ry = 1.8 + hashDet(i * 11 + 4) * 4.8;
    g.fillStyle =
      i % 3 === 0
        ? 'rgba(116, 78, 28, 0.78)'
        : i % 3 === 1
          ? 'rgba(78, 52, 20, 0.74)'
          : 'rgba(154, 112, 44, 0.65)';
    g.beginPath();
    g.ellipse(x, y, rx, ry, hashDet(i * 17) * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

export function crearTexturaCostra() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  g.fillStyle = '#5a221c';
  g.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 320; i++) {
    const x = hashDet(i * 13 + 1) * 256;
    const y = hashDet(i * 13 + 2) * 256;
    const r = 1.5 + hashDet(i * 13 + 3) * 5.0;
    g.fillStyle = i % 3 === 0 ? 'rgba(132, 42, 32, 0.68)' : 'rgba(46, 15, 14, 0.78)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function crearTexturaAcero() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#dfe8f2';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = 204 + Math.floor(hashDet(y * 19) * 38);
    g.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    g.fillRect(0, y, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Mapa de relieve (bumpMap) de alta nitidez sincronizado 1:1 con `crearTexturaGrasa`
 * para que cada lóbulo adiposo tenga volumen tridimensional marcado y surcos definidos.
 */
export function crearBumpGrasa(escalaX = 24.0, escalaY = 4.8) {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = 1 - py / (h - 1);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const cell = voronoi2D(u * escalaX, v * escalaY);
      const sub = voronoi2D(u * escalaX * 1.9 + 7.3, v * escalaY * 1.9 + 3.1);
      const rMix = Math.max(0, Math.min(1, cell.relieve * 0.85 + sub.relieve * 0.15));
      const val = Math.round(Math.pow(rMix, 0.65) * 255);
      const idx = (py * w + px) * 4;
      d[idx] = val;
      d[idx + 1] = val;
      d[idx + 2] = val;
      d[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}
