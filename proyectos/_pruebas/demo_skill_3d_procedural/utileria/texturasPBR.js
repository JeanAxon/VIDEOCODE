// Fábrica de Texturas PBR Procedurales (CanvasTexture) e IBL de cielo (v4)
// 100% determinista con PRNG con semilla fija y cero imágenes externas.
import * as THREE from 'three';

export function crearPRNG(semillaTexto) {
  let h = 2166136261;
  for (let i = 0; i < semillaTexto.length; i++) {
    h ^= semillaTexto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let s = h >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function crearCanvas(tam = 512) {
  const c = document.createElement('canvas');
  c.width = tam;
  c.height = tam;
  return { c, ctx: c.getContext('2d') };
}

function aTextura(canvas, { color = true, repX = 1, repY = 1 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function crearEntornoCieloIBL(renderizador) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  const escenaCielo = new THREE.Scene();
  const domo = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        cieloArriba: { value: new THREE.Color('#6ca8e2') },
        horizonte: { value: new THREE.Color('#ebf4fd') },
        suelo: { value: new THREE.Color('#8e877a') },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 cieloArriba, horizonte, suelo;
        varying vec3 vPos;
        void main() {
          float h = vPos.y;
          vec3 col = h >= 0.0
            ? mix(horizonte, cieloArriba, pow(h, 0.55))
            : mix(horizonte, suelo, clamp(-h * 3.0, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  escenaCielo.add(domo);
  const envRT = pmrem.fromScene(escenaCielo, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

export function crearTexturasAsfalto() {
  const rand = crearPRNG('asfalto-v4');
  const { c: cMap, ctx: gM } = crearCanvas(512);
  const { c: cBump, ctx: gB } = crearCanvas(512);

  gM.fillStyle = '#373e48';
  gM.fillRect(0, 0, 512, 512);
  gB.fillStyle = '#808080';
  gB.fillRect(0, 0, 512, 512);

  // Bandas sutiles de rodadura
  const gradDesgaste = gM.createLinearGradient(0, 0, 0, 512);
  gradDesgaste.addColorStop(0.0, 'rgba(20,24,30,0.16)');
  gradDesgaste.addColorStop(0.28, 'rgba(95,105,118,0.12)');
  gradDesgaste.addColorStop(0.5, 'rgba(25,29,36,0.12)');
  gradDesgaste.addColorStop(0.74, 'rgba(95,105,118,0.12)');
  gradDesgaste.addColorStop(1.0, 'rgba(20,24,30,0.16)');
  gM.fillStyle = gradDesgaste;
  gM.fillRect(0, 0, 512, 512);

  // Granulado mineral de grava
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 0.8 + rand() * 1.9;
    const v = Math.floor(42 + rand() * 52);
    gM.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    gM.fillRect(x, y, r, r);

    const b = Math.floor(95 + rand() * 115);
    gB.fillStyle = `rgb(${b},${b},${b})`;
    gB.fillRect(x, y, r, r);
  }

  // Grietas finas deterministas
  gM.strokeStyle = 'rgba(18,22,28,0.55)';
  gB.strokeStyle = 'rgb(30,30,30)';
  gM.lineWidth = 1.4;
  gB.lineWidth = 1.6;
  for (let k = 0; k < 3; k++) {
    let x = rand() * 512;
    let y = rand() * 512;
    gM.beginPath();
    gB.beginPath();
    gM.moveTo(x, y);
    gB.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += (rand() - 0.5) * 34;
      y += 10 + rand() * 18;
      gM.lineTo(x, y);
      gB.lineTo(x, y);
    }
    gM.stroke();
    gB.stroke();
  }

  return {
    map: aTextura(cMap, { color: true, repX: 9, repY: 2 }),
    bumpMap: aTextura(cBump, { color: false, repX: 9, repY: 2 }),
  };
}

export function crearTexturasConcreto() {
  const rand = crearPRNG('concreto-v4');
  const { c: cMap, ctx: gM } = crearCanvas(512);
  const { c: cBump, ctx: gB } = crearCanvas(512);

  gM.fillStyle = '#cbc5ba';
  gM.fillRect(0, 0, 512, 512);
  gB.fillStyle = '#909090';
  gB.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const d = (rand() - 0.5) * 28;
    const base = Math.floor(198 + d);
    gM.fillStyle = `rgb(${base},${base - 4},${base - 10})`;
    gM.fillRect(x, y, 2, 2);
    const b = Math.floor(135 + d * 1.4);
    gB.fillStyle = `rgb(${b},${b},${b})`;
    gB.fillRect(x, y, 2, 2);
  }

  // Juntas de losas de concreto
  for (let x = 0; x <= 512; x += 256) {
    gM.fillStyle = '#8b857b';
    gM.fillRect(x - 2, 0, 4, 512);
    gM.fillStyle = '#ded9cf';
    gM.fillRect(x + 2, 0, 2, 512);
    gB.fillStyle = '#303030';
    gB.fillRect(x - 2, 0, 4, 512);
  }
  for (let y = 0; y <= 512; y += 256) {
    gM.fillStyle = '#8b857b';
    gM.fillRect(0, y - 2, 512, 4);
    gB.fillStyle = '#303030';
    gB.fillRect(0, y - 2, 512, 4);
  }

  return {
    map: aTextura(cMap, { color: true, repX: 16, repY: 1 }),
    bumpMap: aTextura(cBump, { color: false, repX: 16, repY: 1 }),
  };
}

export function crearTexturasTela(colorHex = '#2e5d7b', tipo = 'chaqueta') {
  const rand = crearPRNG(`tela-${colorHex}-${tipo}`);
  const { c: cMap, ctx: gM } = crearCanvas(256);
  const { c: cBump, ctx: gB } = crearCanvas(256);

  const col = new THREE.Color(colorHex);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);

  gM.fillStyle = `rgb(${r0},${g0},${b0})`;
  gM.fillRect(0, 0, 256, 256);
  gB.fillStyle = '#808080';
  gB.fillRect(0, 0, 256, 256);

  const paso = tipo === 'denim' ? 3 : 4;
  for (let y = 0; y < 256; y += paso) {
    for (let x = 0; x < 256; x += paso) {
      const diag = tipo === 'denim' ? ((x + y) % 6 === 0 ? 12 : -7) : ((x + y) % 8 === 0 ? 7 : -5);
      const jitter = (rand() - 0.5) * 10;
      const d = diag + jitter;
      const r = THREE.MathUtils.clamp(Math.round(r0 + d), 0, 255);
      const g = THREE.MathUtils.clamp(Math.round(g0 + d), 0, 255);
      const b = THREE.MathUtils.clamp(Math.round(b0 + d), 0, 255);
      gM.fillStyle = `rgb(${r},${g},${b})`;
      gM.fillRect(x, y, paso, paso);

      const bv = THREE.MathUtils.clamp(Math.round(128 + diag * 3), 0, 255);
      gB.fillStyle = `rgb(${bv},${bv},${bv})`;
      gB.fillRect(x, y, paso, paso);
    }
  }

  return {
    map: aTextura(cMap, { color: true, repX: 3, repY: 3 }),
    bumpMap: aTextura(cBump, { color: false, repX: 3, repY: 3 }),
  };
}

export function crearTexturasEstuco(colorHex = '#ebe2d3') {
  const rand = crearPRNG(`estuco-${colorHex}`);
  const { c: cMap, ctx: gM } = crearCanvas(256);
  const { c: cBump, ctx: gB } = crearCanvas(256);

  gM.fillStyle = colorHex;
  gM.fillRect(0, 0, 256, 256);
  gB.fillStyle = '#808080';
  gB.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 4 + rand() * 14;
    gM.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(60,50,40,0.06)';
    gM.beginPath();
    gM.arc(x, y, r, 0, Math.PI * 2);
    gM.fill();

    const bv = Math.floor(110 + rand() * 40);
    gB.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    gB.beginPath();
    gB.arc(x, y, r * 0.7, 0, Math.PI * 2);
    gB.fill();
  }

  return {
    map: aTextura(cMap, { color: true, repX: 3, repY: 2 }),
    bumpMap: aTextura(cBump, { color: false, repX: 3, repY: 2 }),
  };
}

export function crearTexturasTejas(colorHex = '#7d4a3a') {
  const rand = crearPRNG(`tejas-${colorHex}`);
  const { c: cMap, ctx: gM } = crearCanvas(256);
  const { c: cBump, ctx: gB } = crearCanvas(256);

  const base = new THREE.Color(colorHex);
  const r0 = Math.round(base.r * 255);
  const g0 = Math.round(base.g * 255);
  const b0 = Math.round(base.b * 255);

  const filas = 8;
  const cols = 6;
  const hF = 256 / filas;
  const wC = 256 / cols;

  for (let f = 0; f < filas; f++) {
    const off = (f % 2) * (wC * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * wC + off;
      const y = f * hF;
      const d = (rand() - 0.5) * 24;
      gM.fillStyle = `rgb(${THREE.MathUtils.clamp(r0 + d, 0, 255)},${THREE.MathUtils.clamp(g0 + d, 0, 255)},${THREE.MathUtils.clamp(b0 + d, 0, 255)})`;
      gM.fillRect(x, y, wC - 2, hF - 3);
      gM.fillStyle = 'rgba(20,12,8,0.38)';
      gM.fillRect(x, y + hF - 3, wC, 3);

      gB.fillStyle = '#a8a8a8';
      gB.fillRect(x, y, wC - 2, hF - 3);
      gB.fillStyle = '#383838';
      gB.fillRect(x, y + hF - 3, wC, 3);
    }
  }

  return {
    map: aTextura(cMap, { color: true, repX: 4, repY: 3 }),
    bumpMap: aTextura(cBump, { color: false, repX: 4, repY: 3 }),
  };
}

export function crearTexturasCaucho() {
  const { c: cBump, ctx: gB } = crearCanvas(256);
  gB.fillStyle = '#909090';
  gB.fillRect(0, 0, 256, 256);

  // Surcos longitudinales y bloques de banda de rodadura
  gB.fillStyle = '#282828';
  [52, 128, 204].forEach((x) => gB.fillRect(x - 6, 0, 12, 256));
  for (let y = 0; y < 256; y += 24) {
    gB.fillRect(0, y, 256, 5);
  }
  return aTextura(cBump, { color: false, repX: 1, repY: 6 });
}

export function crearTexturasCesped() {
  const rand = crearPRNG('cesped-v4');
  const { c: cMap, ctx: gM } = crearCanvas(256);
  gM.fillStyle = '#68924e';
  gM.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 8 + rand() * 22;
    gM.fillStyle = rand() > 0.45 ? 'rgba(132,168,78,0.22)' : 'rgba(72,112,52,0.22)';
    gM.beginPath();
    gM.arc(x, y, r, 0, Math.PI * 2);
    gM.fill();
  }
  return aTextura(cMap, { color: true, repX: 8, repY: 6 });
}

export function crearTexturaSombraContacto() {
  const { c, ctx } = crearCanvas(128);
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(12, 16, 24, 0.45)');
  g.addColorStop(0.65, 'rgba(12, 16, 24, 0.18)');
  g.addColorStop(1, 'rgba(12, 16, 24, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
