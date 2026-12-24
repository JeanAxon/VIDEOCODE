// Texturas PBR procedurales (CanvasTexture + BumpMaps) e IBL de consultorio clínico para `como_sacar_punto_sutura`
import * as THREE from 'three';

export const hashDet = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export function crearEntornoClinicoIBL(renderizador) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  pmrem.compileEquirectangularShader();

  const escenaEnv = new THREE.Scene();
  escenaEnv.background = new THREE.Color(0x3a4e52);

  // Lámpara quirúrgica cenital brillante (da reflejos especulares nítidos en acero y guante)
  const lampara = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: 0xfffaf2, side: THREE.DoubleSide })
  );
  lampara.position.set(0, 9, 2);
  lampara.rotation.x = Math.PI / 2;
  escenaEnv.add(lampara);

  // Softbox lateral derecho cálido
  const softDer = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 8),
    new THREE.MeshBasicMaterial({ color: 0xe8f1ff, side: THREE.DoubleSide })
  );
  softDer.position.set(9, 4, 4);
  softDer.lookAt(0, 0, 0);
  escenaEnv.add(softDer);

  // Rim lateral izquierdo frío clínico
  const softIzq = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 9),
    new THREE.MeshBasicMaterial({ color: 0x82bcd4, side: THREE.DoubleSide })
  );
  softIzq.position.set(-9, 3, -4);
  softIzq.lookAt(0, 0, 0);
  escenaEnv.add(softIzq);

  // Rebote inferior cálido
  const pisoEnv = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0x6f584e, side: THREE.DoubleSide })
  );
  pisoEnv.position.set(0, -6, 0);
  pisoEnv.rotation.x = -Math.PI / 2;
  escenaEnv.add(pisoEnv);

  const rt = pmrem.fromScene(escenaEnv, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function crearTexturaPiel({ conVello = false } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');

  // Base orgánica con ligera variación tonal cálida/rosada
  const grad = g.createRadialGradient(256, 256, 30, 256, 256, 360);
  grad.addColorStop(0, '#eab999');
  grad.addColorStop(0.55, '#dfa480');
  grad.addColorStop(1, '#ce8f6a');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  // Manchas subdérmicas muy suaves (dan aspecto de piel viva, no plástico)
  for (let i = 0; i < 45; i++) {
    const x = hashDet(i * 19 + 1) * 512;
    const y = hashDet(i * 19 + 2) * 512;
    const r = 18 + hashDet(i * 19 + 3) * 44;
    g.fillStyle = i % 2 === 0 ? 'rgba(196, 112, 86, 0.055)' : 'rgba(255, 224, 198, 0.06)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Micro-pliegues de piel de rodilla
  g.strokeStyle = 'rgba(142, 78, 50, 0.13)';
  g.lineWidth = 1.1;
  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * 512 + (hashDet(i * 11) - 0.5) * 8;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(170, y + (hashDet(i * 13) - 0.5) * 14, 340, y + (hashDet(i * 17) - 0.5) * 14, 512, y);
    g.stroke();
  }

  // Poros finos
  for (let i = 0; i < 1800; i++) {
    const x = hashDet(i * 3 + 1) * 512;
    const y = hashDet(i * 3 + 2) * 512;
    const r = 0.6 + hashDet(i * 3 + 3) * 1.6;
    g.fillStyle = i % 2 === 0 ? 'rgba(146, 76, 52, 0.17)' : 'rgba(255, 232, 212, 0.13)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Vello corporal muy sutil en pierna/rodilla
  if (conVello) {
    g.strokeStyle = 'rgba(72, 46, 32, 0.22)';
    g.lineWidth = 0.9;
    for (let i = 0; i < 220; i++) {
      const x = hashDet(i * 23 + 1) * 512;
      const y = hashDet(i * 23 + 2) * 512;
      const len = 5 + hashDet(i * 23 + 3) * 8;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 2, y + len * 0.5, x + (hashDet(i * 29) - 0.3) * 4, y + len);
      g.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function crearBumpPiel() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 512, 512);

  g.strokeStyle = 'rgba(55, 55, 55, 0.45)';
  g.lineWidth = 1.2;
  for (let i = 0; i < 85; i++) {
    const y = (i / 85) * 512;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(170, y + (hashDet(i * 13) - 0.5) * 12, 340, y + (hashDet(i * 17) - 0.5) * 12, 512, y);
    g.stroke();
  }
  for (let i = 0; i < 1600; i++) {
    const x = hashDet(i * 3 + 1) * 512;
    const y = hashDet(i * 3 + 2) * 512;
    const r = 0.7 + hashDet(i * 3 + 3) * 1.5;
    g.fillStyle = i % 2 === 0 ? 'rgba(40, 40, 40, 0.4)' : 'rgba(215, 215, 215, 0.35)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function crearTexturaDermis() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');

  // Dermis rosada-salmón con gradiente papilar -> reticular
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#f0beb3');
  grad.addColorStop(0.2, '#e49991');
  grad.addColorStop(0.65, '#d27975');
  grad.addColorStop(1, '#bd605f');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  // Fibras de colágeno entrelazadas
  for (let i = 0; i < 520; i++) {
    const x = hashDet(i * 5 + 11) * 512;
    const y = hashDet(i * 5 + 12) * 512;
    const w = 24 + hashDet(i * 5 + 13) * 68;
    g.strokeStyle = i % 3 === 0 ? 'rgba(255, 232, 224, 0.28)' : 'rgba(148, 46, 52, 0.22)';
    g.lineWidth = i % 6 === 0 ? 2.2 : 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w * 0.5, y + (hashDet(i * 9) - 0.5) * 10, x + w, y + 1);
    g.stroke();
  }

  // Finos capilares sanguíneos rojos ramificados
  for (let i = 0; i < 28; i++) {
    let x = hashDet(i * 31 + 1) * 512;
    let y = 40 + hashDet(i * 31 + 2) * 430;
    g.strokeStyle = 'rgba(175, 26, 38, 0.42)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (hashDet(i * 37 + s * 3) - 0.35) * 34;
      y += (hashDet(i * 41 + s * 5) - 0.5) * 26;
      g.lineTo(x, y);
    }
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function crearTexturaGrasa() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');

  // Fondo sombreado entre lóbulos adiposos (se ve como intersticio oscuro entre células grasas)
  g.fillStyle = '#9c7830';
  g.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 420; i++) {
    const x = hashDet(i * 7 + 3) * 512;
    const y = hashDet(i * 7 + 4) * 512;
    const rx = 10 + hashDet(i * 7 + 5) * 15;
    const ry = 7 + hashDet(i * 7 + 6) * 11;
    const rot = hashDet(i * 7 + 8) * Math.PI;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    const rad = g.createRadialGradient(-rx * 0.25, -ry * 0.25, 1.5, 0, 0, rx);
    rad.addColorStop(0, '#fbf0b2');
    rad.addColorStop(0.65, '#e5c668');
    rad.addColorStop(1, '#a9812e');
    g.fillStyle = rad;
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(116, 78, 22, 0.55)';
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function crearTexturaHiloSucio() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Base azul monofilamento profundo
  g.fillStyle = '#1d4ed8';
  g.fillRect(0, 0, 256, 256);

  // Suciedad orgánica y costra marrón-ocre irregular adherida (fiel a DeepLook)
  for (let i = 0; i < 520; i++) {
    const x = hashDet(i * 11 + 1) * 256;
    const y = hashDet(i * 11 + 2) * 256;
    const rx = 2.5 + hashDet(i * 11 + 3) * 8.5;
    const ry = 1.8 + hashDet(i * 11 + 4) * 5.5;
    g.fillStyle =
      i % 4 === 0
        ? 'rgba(138, 92, 28, 0.90)'
        : i % 4 === 1
          ? 'rgba(84, 52, 18, 0.88)'
          : i % 4 === 2
            ? 'rgba(182, 134, 52, 0.80)'
            : 'rgba(62, 34, 14, 0.82)';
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

  g.fillStyle = '#531c18';
  g.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 360; i++) {
    const x = hashDet(i * 13 + 1) * 256;
    const y = hashDet(i * 13 + 2) * 256;
    const r = 1.5 + hashDet(i * 13 + 3) * 5.5;
    g.fillStyle = i % 3 === 0 ? 'rgba(128, 36, 28, 0.72)' : 'rgba(42, 12, 12, 0.82)';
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
    const v = 200 + Math.floor(hashDet(y * 19) * 44);
    g.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    g.fillRect(0, y, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
