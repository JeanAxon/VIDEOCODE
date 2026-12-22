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

function crearCanvas(ancho = 512, alto = ancho) {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  return { c, ctx: c.getContext('2d') };
}

function aTextura(canvas, { color = true, repX = 1, repY = 1, repetir = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = repetir ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repetir ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repX, repY);
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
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
        cieloArriba: { value: new THREE.Color('#5a98d8') },
        horizonte: { value: new THREE.Color('#e8f2fc') },
        suelo: { value: new THREE.Color('#928b80') },
      },
      vertexShader: `varying vec3 vPos; void main() { vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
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
    })
  );
  escenaCielo.add(domo);
  const envRT = pmrem.fromScene(escenaCielo, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

export function crearTexturaAcera(repX = 6, repY = 6) {
  const rng = crearPRNG('acera_banco_v5');
  const { c: ca, ctx: a } = crearCanvas(512);
  const { c: cb, ctx: b } = crearCanvas(512);

  a.fillStyle = '#cfc9be';
  a.fillRect(0, 0, 512, 512);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, 512, 512);

  // Micro-grano de concreto
  for (let i = 0; i < 6000; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const v = Math.floor((rng() - 0.5) * 28);
    const sz = 1 + rng() * 2.2;
    const r = Math.min(255, Math.max(0, 204 + v));
    const g = Math.min(255, Math.max(0, 198 + v));
    const bl = Math.min(255, Math.max(0, 186 + v));
    a.fillStyle = `rgb(${r},${g},${bl})`;
    a.fillRect(x, y, sz, sz);
    const bv = Math.min(255, Math.max(0, 128 + v * 2));
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, sz, sz);
  }

  // Juntas de losas 2x2 con bisel
  const paso = 256;
  for (let p = 0; p < 512; p += paso) {
    a.fillStyle = '#999286';
    a.fillRect(p, 0, 4, 512);
    a.fillRect(0, p, 512, 4);
    a.fillStyle = '#e4dfd5';
    a.fillRect(p + 4, 0, 2, 512);
    a.fillRect(0, p + 4, 512, 2);

    b.fillStyle = '#282828';
    b.fillRect(p, 0, 4, 512);
    b.fillRect(0, p, 512, 4);
    b.fillStyle = '#d4d4d4';
    b.fillRect(p + 4, 0, 2, 512);
    b.fillRect(0, p + 4, 512, 2);
  }

  return {
    map: aTextura(ca, { color: true, repX, repY }),
    bumpMap: aTextura(cb, { color: false, repX, repY }),
  };
}

export function crearTexturaPiedraBanco(repX = 3, repY = 2) {
  const rng = crearPRNG('piedra_banco_v5');
  const { c: ca, ctx: a } = crearCanvas(512);
  const { c: cb, ctx: b } = crearCanvas(512);

  a.fillStyle = '#e5e0d7';
  a.fillRect(0, 0, 512, 512);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, 512, 512);

  // Vetas suaves tipo travertino / piedra arquitectónica
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const w = 30 + rng() * 140;
    const h = 3 + rng() * 12;
    const delta = (rng() - 0.5) * 18;
    const c0 = Math.floor(224 + delta);
    a.fillStyle = `rgba(${c0},${c0 - 4},${c0 - 11},0.22)`;
    a.fillRect(x, y, w, h);
    const bv = Math.floor(128 + delta * 1.5);
    b.fillStyle = `rgba(${bv},${bv},${bv},0.25)`;
    b.fillRect(x, y, w, h);
  }

  // Juntas arquitectónicas horizontales
  for (let y = 0; y < 512; y += 128) {
    a.fillStyle = '#bcb5a8';
    a.fillRect(0, y, 512, 3);
    b.fillStyle = '#383838';
    b.fillRect(0, y, 512, 3);
  }

  return {
    map: aTextura(ca, { color: true, repX, repY }),
    bumpMap: aTextura(cb, { color: false, repX, repY }),
  };
}

export function crearTexturaTela(colorHex, semilla = 'tela', rep = 3) {
  const rng = crearPRNG(semilla);
  const col = new THREE.Color(colorHex);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);

  const { c: ca, ctx: a } = crearCanvas(256);
  const { c: cb, ctx: b } = crearCanvas(256);
  a.fillStyle = `rgb(${r0},${g0},${b0})`;
  a.fillRect(0, 0, 256, 256);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, 256, 256);

  // Trama textil cruzada
  for (let y = 0; y < 256; y += 3) {
    for (let x = 0; x < 256; x += 3) {
      const diag = ((x + y) % 6 === 0) ? 7 : -6;
      const ruido = (rng() - 0.5) * 10;
      const d = Math.round(diag + ruido);
      a.fillStyle = `rgb(${Math.min(255, Math.max(0, r0 + d))},${Math.min(255, Math.max(0, g0 + d))},${Math.min(255, Math.max(0, b0 + d))})`;
      a.fillRect(x, y, 3, 3);
      const bv = Math.min(255, Math.max(0, 128 + d * 3));
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.fillRect(x, y, 3, 3);
    }
  }

  return {
    map: aTextura(ca, { color: true, repX: rep, repY: rep }),
    bumpMap: aTextura(cb, { color: false, repX: rep, repY: rep }),
  };
}

export function crearTexturaMetalCepillado(colorHex = '#8d99a6') {
  const rng = crearPRNG('metal_cepillado_' + colorHex);
  const col = new THREE.Color(colorHex);
  const r0 = Math.round(col.r * 255);
  const g0 = Math.round(col.g * 255);
  const b0 = Math.round(col.b * 255);

  const { c: ca, ctx: a } = crearCanvas(256);
  const { c: cb, ctx: b } = crearCanvas(256);
  a.fillStyle = `rgb(${r0},${g0},${b0})`;
  a.fillRect(0, 0, 256, 256);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const d = Math.round((rng() - 0.5) * 20);
    a.fillStyle = `rgba(${Math.min(255, Math.max(0, r0 + d))},${Math.min(255, Math.max(0, g0 + d))},${Math.min(255, Math.max(0, b0 + d))},0.55)`;
    a.fillRect(0, y, 256, 1);
    const bv = Math.min(255, Math.max(0, 128 + d * 2));
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(0, y, 256, 1);
  }

  return {
    map: aTextura(ca, { color: true, repX: 1, repY: 1 }),
    bumpMap: aTextura(cb, { color: false, repX: 1, repY: 1 }),
  };
}

export function crearTexturaPantallaCelular(modo = 'broma') {
  const { c, ctx } = crearCanvas(512, 896);

  const esVerde = modo === 'limpio';
  const esAlerta = modo === 'bloqueado';

  // Fondo app bancaria
  ctx.fillStyle = esAlerta ? '#2a0b10' : esVerde ? '#0a2419' : '#0f1d33';
  ctx.fillRect(0, 0, 512, 896);

  // Barra superior
  ctx.fillStyle = esAlerta ? '#c81e2b' : esVerde ? '#159957' : '#1b498a';
  ctx.fillRect(0, 0, 512, 118);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(esAlerta ? 'CUENTA BLOQUEADA' : esVerde ? 'TRANSFERENCIA OK' : 'BANCO MÓVIL', 256, 76);

  // Tarjeta monto
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.fillRect(36, 158, 440, 160);
  ctx.fillStyle = '#9db7d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('MONTO A ENVIAR', 256, 206);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('$ 45.00', 256, 286);

  // Campo concepto
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(36, 360, 440, 175);
  ctx.strokeStyle = esAlerta ? '#ef4444' : esVerde ? '#22c55e' : '#3b82f6';
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 360, 440, 175);

  ctx.fillStyle = '#526071';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('CONCEPTO:', 256, 408);

  ctx.fillStyle = esAlerta ? '#b91c1c' : esVerde ? '#15803d' : '#111827';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(esVerde ? '"Cena con amigos"' : '"Para drogas jaja"', 256, 482);

  // Botón inferior
  ctx.fillStyle = esAlerta ? '#dc2626' : esVerde ? '#16a34a' : '#2563eb';
  ctx.fillRect(56, 610, 400, 110);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(esAlerta ? 'EN REVISIÓN' : esVerde ? 'ENVIADO OK' : 'ENVIAR AHORA', 256, 680);

  return aTextura(c, { color: true, repetir: false });
}

export function crearTexturaCartel(texto, bgHex = '#dc2626', fgHex = '#ffffff', ancho = 512, alto = 160) {
  const { c, ctx } = crearCanvas(ancho, alto);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, ancho, alto);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, ancho - 16, alto - 16);
  ctx.fillStyle = fgHex;
  ctx.font = `bold ${Math.round(alto * 0.44)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, ancho / 2, alto / 2 + 2);
  return aTextura(c, { color: true, repetir: false });
}
