// diorama3D.js — Diorama 3D PBR nivel estudio en corte transversal continuo (Three.js)
// Estética fiel a Un Dato (Referencias/fb_reel_195pyjzx3k/hoja_estilo.png):
// IBL RoomEnvironment, cámara telefoto (fov 18), texturas 1024px con estratos/acuífero Voronoi,
// tubos blancos/glossy con agua azul brillante y burbujas, casa iluminada interiormente,
// césped 3D con flores, cerca con puntas, ranita esculpida y subtítulos blancos minimalistas.

import * as THREE from 'three';

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function lim(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v));
}

function mezclar(a, b, t) {
  return a + (b - a) * lim(t);
}

function suavizar(t) {
  const u = lim(t);
  return u * u * (3 - 2 * u);
}

// ==================== TEXTURAS PROCEDURALES DE ALTA RESOLUCIÓN ====================

function texturaCieloEstudio() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, '#2E6FA8');
  gr.addColorStop(0.42, '#5798CF');
  gr.addColorStop(0.78, '#95C6E8');
  gr.addColorStop(1, '#CFE8F8');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 1024);

  // Bruma atmosférica suave en el horizonte
  const bruma = g.createRadialGradient(512, 740, 40, 512, 740, 520);
  bruma.addColorStop(0, 'rgba(255,255,255,0.28)');
  bruma.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = bruma;
  g.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function texturaSubsueloEstudio() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d');

  // 1. Sombra de contacto superior bajo el labio de césped
  g.fillStyle = '#8F582D';
  g.fillRect(0, 0, 1024, 1024);

  // Capa 1: Tierra rica marrón cálida
  const gr1 = g.createLinearGradient(0, 0, 0, 260);
  gr1.addColorStop(0, '#784722');
  gr1.addColorStop(0.16, '#B0743E');
  gr1.addColorStop(1, '#9A6030');
  g.fillStyle = gr1;
  g.fillRect(0, 0, 1024, 290);

  // Capa 2: Arena dorada ondulada
  g.fillStyle = '#DEAF75';
  g.beginPath();
  g.moveTo(0, 255);
  for (let x = 0; x <= 1024; x += 24) {
    g.lineTo(x, 255 + Math.sin(x * 0.011) * 18 + Math.cos(x * 0.023) * 7);
  }
  g.lineTo(1024, 1024);
  g.lineTo(0, 1024);
  g.closePath();
  g.fill();

  // Capa 3: Arcilla terracota profunda
  g.fillStyle = '#A14A30';
  g.beginPath();
  g.moveTo(0, 445);
  for (let x = 0; x <= 1024; x += 24) {
    g.lineTo(x, 445 + Math.cos(x * 0.013 + 1.1) * 18 + Math.sin(x * 0.029) * 6);
  }
  g.lineTo(1024, 1024);
  g.lineTo(0, 1024);
  g.closePath();
  g.fill();

  // Capa 4: Acuífero de roca celular azul estilo Un Dato
  const yAcuifero = 585;
  g.fillStyle = '#2A5B8C';
  g.beginPath();
  g.moveTo(0, yAcuifero);
  for (let x = 0; x <= 1024; x += 20) {
    g.lineTo(x, yAcuifero + Math.sin(x * 0.019 + 2.2) * 10);
  }
  g.lineTo(1024, 1024);
  g.lineTo(0, 1024);
  g.closePath();
  g.fill();

  // Textura granulada orgánica en tierra y arcilla
  for (let i = 0; i < 3200; i++) {
    const px = hash01(i * 1.9) * 1024;
    const py = hash01(i * 4.7) * yAcuifero;
    const r = 1.2 + hash01(i * 8.3) * 4.2;
    g.fillStyle = i % 3 === 0 ? 'rgba(255,245,225,0.22)' : 'rgba(48,22,8,0.20)';
    g.beginPath();
    g.arc(px, py, r, 0, Math.PI * 2);
    g.fill();
  }

  // Piedras orgánicas incrustadas en la tierra
  for (let i = 0; i < 75; i++) {
    const px = hash01(i * 5.7 + 10) * 1024;
    const py = 50 + hash01(i * 9.3 + 4) * (yAcuifero - 80);
    const rx = 7 + hash01(i * 3.3) * 14;
    const ry = 4 + hash01(i * 7.1) * 8;
    g.fillStyle = i % 2 === 0 ? '#DDD6C7' : '#7A593E';
    g.beginPath();
    g.ellipse(px, py, rx, ry, hash01(i) * 3.14, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(40,20,10,0.25)';
    g.lineWidth = 1.5;
    g.stroke();
  }

  // Mosaico Voronoi/celular brillante en el manto azul inferior (idéntico al look de hoja_estilo.png)
  const celdas = [];
  for (let gy = 0; gy < 11; gy++) {
    for (let gx = 0; gx < 24; gx++) {
      const id = gy * 24 + gx;
      const cx = (gx + 0.25 + hash01(id * 3.1) * 0.5) * (1024 / 24);
      const cy = yAcuifero + 18 + (gy + 0.2 + hash01(id * 7.7) * 0.6) * ((1024 - yAcuifero - 20) / 11);
      celdas.push({ cx, cy, id });
    }
  }
  celdas.forEach(({ cx, cy, id }) => {
    const rx = 18 + hash01(id * 2.3) * 8;
    const ry = 14 + hash01(id * 6.1) * 7;
    const grC = g.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, rx);
    grC.addColorStop(0, '#78B9EE');
    grC.addColorStop(0.65, '#3E7EB8');
    grC.addColorStop(1, '#1E466E');
    g.fillStyle = grC;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, hash01(id * 4.9) * 3.14, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(186,230,253,0.42)';
    g.lineWidth = 2.2;
    g.stroke();
  });

  // Banda de brillo de agua en la frontera superior del acuífero
  const grAgua = g.createLinearGradient(0, yAcuifero - 8, 0, yAcuifero + 30);
  grAgua.addColorStop(0, 'rgba(186,230,253,0.75)');
  grAgua.addColorStop(1, 'rgba(56,189,248,0)');
  g.fillStyle = grAgua;
  g.fillRect(0, yAcuifero - 8, 1024, 38);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function texturaCespedEstudio() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#4CA635';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    const x = hash01(i * 3.1) * 512;
    const y = hash01(i * 7.7) * 512;
    g.fillStyle = i % 2 === 0 ? 'rgba(128,216,84,0.38)' : 'rgba(34,94,24,0.24)';
    g.fillRect(x, y, 3, 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  return tex;
}

function texturaTejasEstudio() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#4B5E73';
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 28) {
    const gr = g.createLinearGradient(0, y, 0, y + 28);
    gr.addColorStop(0, '#627890');
    gr.addColorStop(0.85, '#46586C');
    gr.addColorStop(1, '#2B3846');
    g.fillStyle = gr;
    g.fillRect(0, y, 512, 28);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ==================== SUBTÍTULOS Y PÍLDORA MINIMALISTAS ESTILO UN DATO ====================

function asegurarHudMinimalista(contenedor) {
  let capa = contenedor.querySelector('#hud-undato-lluvia');
  if (capa) return capa;
  capa = document.createElement('div');
  capa.id = 'hud-undato-lluvia';
  capa.style.cssText = [
    'position:absolute',
    'inset:0',
    'pointer-events:none',
    'z-index:6200',
    'font-family:"Inter","Montserrat",system-ui,sans-serif',
  ].join(';');

  const sub = document.createElement('div');
  sub.id = 'hud-undato-sub';
  sub.style.cssText = [
    'position:absolute',
    'left:48px',
    'right:48px',
    'top:145px',
    'text-align:center',
    'font-size:44px',
    'line-height:1.18',
    'font-weight:500',
    'color:#FFFFFF',
    'text-shadow:0 3px 16px rgba(10,20,35,0.68), 0 1px 3px rgba(0,0,0,0.55)',
    'letter-spacing:-0.01em',
  ].join(';');
  capa.appendChild(sub);

  const pill = document.createElement('div');
  pill.id = 'hud-undato-pill';
  pill.style.cssText = [
    'position:absolute',
    'left:50%',
    'top:232px',
    'transform:translateX(-50%)',
    'display:inline-flex',
    'align-items:center',
    'gap:10px',
    'padding:8px 18px',
    'border-radius:999px',
    'background:rgba(15,23,34,0.88)',
    'color:#F8FAFC',
    'font-size:24px',
    'font-weight:800',
    'letter-spacing:0.03em',
    'white-space:nowrap',
    'box-shadow:0 8px 24px rgba(0,0,0,0.34)',
    'opacity:0',
  ].join(';');
  capa.appendChild(pill);

  contenedor.appendChild(capa);
  return capa;
}

export function actualizarHudUnDato(ctx, anclasBeat, t, opciones = {}) {
  void ctx;
  const cont = document.getElementById('app') || document.body;
  const capa = asegurarHudMinimalista(cont);
  const sub = capa.querySelector('#hud-undato-sub');
  const pill = capa.querySelector('#hud-undato-pill');

  const palabras = anclasBeat?.palabras || [];
  if (palabras.length > 0) {
    let idxActiva = 0;
    for (let i = 0; i < palabras.length; i++) {
      const tIni = palabras[i].t0 ?? palabras[i].inicio ?? 0;
      if (t >= tIni - 0.05) idxActiva = i;
    }
    const grupoIdx = Math.floor(idxActiva / 2);
    const slice = palabras.slice(grupoIdx * 2, grupoIdx * 2 + 2);
    sub.innerHTML = slice
      .map((w, k) => {
        const esActiva = grupoIdx * 2 + k === idxActiva;
        const peso = esActiva ? '800' : '400';
        const op = esActiva ? '1' : '0.88';
        const texto = w.txt ?? w.texto ?? '';
        return `<span style="font-weight:${peso};opacity:${op};margin:0 6px;">${texto}</span>`;
      })
      .join('');
  } else {
    sub.textContent = '';
  }

  const { pildoraTexto = '', pildoraColor = '#34D399', pildoraOpacidad = 0 } = opciones;
  if (pildoraTexto && pildoraOpacidad > 0.02) {
    pill.style.opacity = lim(pildoraOpacidad).toFixed(2);
    pill.innerHTML = `<span style="width:11px;height:11px;border-radius:50%;background:${pildoraColor};display:inline-block;"></span><span>${pildoraTexto}</span>`;
  } else {
    pill.style.opacity = '0';
  }
}

// ==================== HELPERS DE GEOMETRÍA ESTILO ESTUDIO ====================

function construirArbolEstudio(x, z, escala = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(escala);

  const matTronco = new THREE.MeshStandardMaterial({ color: 0x6f4325, roughness: 0.85 });
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 1.55, 16), matTronco);
  tronco.position.y = 0.77;
  tronco.castShadow = true;
  tronco.receiveShadow = true;
  g.add(tronco);

  const copa = new THREE.Group();
  copa.position.y = 1.72;
  const matOsc = new THREE.MeshStandardMaterial({ color: 0x2a7a30, roughness: 0.65 });
  const matMed = new THREE.MeshStandardMaterial({ color: 0x3b9b40, roughness: 0.6 });
  const matCla = new THREE.MeshStandardMaterial({ color: 0x58ba56, roughness: 0.55 });
  [
    [0, 0.58, 0, 0.88, matMed],
    [-0.58, 0.08, 0.14, 0.68, matOsc],
    [0.58, 0.1, -0.06, 0.66, matOsc],
    [-0.22, 0.42, 0.44, 0.6, matCla],
    [0.26, 0.3, 0.36, 0.52, matMed],
    [0.12, 0.78, 0.18, 0.56, matCla],
  ].forEach(([ex, ey, ez, er, mat]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(er, 24, 18), mat);
    m.position.set(ex, ey, ez);
    m.castShadow = true;
    m.receiveShadow = true;
    copa.add(m);
  });
  g.add(copa);
  return { grupo: g, copa };
}

function construirRanitaEstudio() {
  const g = new THREE.Group();

  const matVerde = new THREE.MeshPhysicalMaterial({ color: 0x59b853, roughness: 0.36, clearcoat: 0.28, clearcoatRoughness: 0.35 });
  const matPanza = new THREE.MeshStandardMaterial({ color: 0xe2f2cf, roughness: 0.52 });
  const matMejilla = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.6 });
  const matBlanco = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 0.9 });
  const matNegro = new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.08, clearcoat: 1.0 });
  const matHoja = new THREE.MeshPhysicalMaterial({ color: 0x4ca638, roughness: 0.42, clearcoat: 0.35, side: THREE.DoubleSide });

  // Sombra de contacto suave bajo la ranita
  const sombraContacto = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 24),
    new THREE.MeshBasicMaterial({ color: 0x143312, transparent: true, opacity: 0.36 })
  );
  sombraContacto.rotation.x = -Math.PI / 2;
  sombraContacto.position.y = 0.01;
  g.add(sombraContacto);

  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 22), matVerde);
  cuerpo.scale.set(1.14, 0.88, 0.95);
  cuerpo.position.y = 0.28;
  cuerpo.castShadow = true;
  g.add(cuerpo);

  const panza = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), matPanza);
  panza.scale.set(1.02, 0.82, 0.56);
  panza.position.set(0, 0.24, 0.21);
  g.add(panza);

  // Mejillas sonrojadas
  [-0.22, 0.22].forEach((mx) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), matMejilla);
    m.scale.set(1.2, 0.7, 0.4);
    m.position.set(mx, 0.34, 0.26);
    g.add(m);
  });

  // Patitas suaves
  [-0.22, 0.22].forEach((px) => {
    const pata = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), matVerde);
    pata.scale.set(1.25, 0.52, 1.35);
    pata.position.set(px, 0.06, 0.14);
    pata.castShadow = true;
    g.add(pata);
  });

  // Ojos saltones con destello blanco (catchlight)
  [-0.14, 0.14].forEach((ex) => {
    const parpado = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), matVerde);
    parpado.position.set(ex, 0.54, 0.14);
    g.add(parpado);

    const globo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 14), matBlanco);
    globo.position.set(ex, 0.54, 0.21);
    g.add(globo);

    const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), matNegro);
    pupila.position.set(ex, 0.54, 0.275);
    g.add(pupila);

    const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), matBlanco);
    brillo.position.set(ex - 0.022, 0.565, 0.318);
    g.add(brillo);
  });

  // Paraguas de hoja 3D
  const paraguas = new THREE.Group();
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.64, 10), matHoja);
  tallo.position.set(0.24, 0.54, 0.08);
  paraguas.add(tallo);
  const copaHoja = new THREE.Mesh(new THREE.SphereGeometry(0.47, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), matHoja);
  copaHoja.position.set(0.16, 0.66, 0.06);
  copaHoja.scale.set(1.18, 0.62, 1.02);
  copaHoja.castShadow = true;
  paraguas.add(copaHoja);
  g.add(paraguas);

  return { grupo: g, paraguas };
}

/**
 * Crea un tubo en corte estilo Un Dato: espalda blanca brillante, frente acrílico ultra-claro
 * con 2 bandas de reflejo especular vertical para que el agua de adentro brille 100 % nítida.
 */
function construirTuboEstudio(radio, alto) {
  const g = new THREE.Group();

  // Espalda blanca cerámica brillante
  const espalda = new THREE.Mesh(
    new THREE.CylinderGeometry(radio, radio, alto, 28, 1, true, Math.PI * 0.5, Math.PI),
    new THREE.MeshPhysicalMaterial({ color: 0xf1f6fb, roughness: 0.24, clearcoat: 0.45, side: THREE.DoubleSide })
  );
  g.add(espalda);

  // Frente acrílico ultra-transparente
  const frente = new THREE.Mesh(
    new THREE.CylinderGeometry(radio * 1.01, radio * 1.01, alto, 28, 1, true, -Math.PI * 0.5, Math.PI),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      transparent: true,
      opacity: 0.14,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );
  g.add(frente);

  // Dos líneas verticales de brillo especular en los bordes del acrílico
  const matBrillo = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.52, depthWrite: false });
  [-0.78, 0.78].forEach((dir) => {
    const tira = new THREE.Mesh(new THREE.PlaneGeometry(radio * 0.14, alto * 0.96), matBrillo);
    tira.position.set(dir * radio, 0, radio * 0.66);
    g.add(tira);
  });

  return g;
}

// ==================== CONSTRUCCIÓN DEL MUNDO 3D PERSISTENTE ====================

export function obtenerMundoLluvia3D(ctx) {
  if (ctx.objetos.__dioramaLluvia3D) return ctx.objetos.__dioramaLluvia3D;

  const raiz = new THREE.Group();
  ctx.escena.add(raiz);

  // 1. Fondo de cielo degradado de estudio
  const cielo = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 38),
    new THREE.MeshBasicMaterial({ map: texturaCieloEstudio(), depthWrite: false })
  );
  cielo.position.set(0, 5.5, -16);
  raiz.add(cielo);

  // 2. Nubes 3D esponjosas
  const matNube = new THREE.MeshStandardMaterial({ color: 0xf4f9fd, roughness: 0.88 });
  const nubes = [];
  [[-4.8, 5.1, -7.2, 1.15], [0.4, 5.6, -8.0, 1.38], [5.2, 4.9, -6.8, 1.08]].forEach(([nx, ny, nz, ns]) => {
    const gn = new THREE.Group();
    gn.position.set(nx, ny, nz);
    gn.scale.setScalar(ns);
    [[-0.75, 0, 0, 0.56], [0, 0.24, 0.08, 0.74], [0.78, 0.02, -0.05, 0.54]].forEach(([cx, cy, cz, cr]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(cr, 18, 14), matNube);
      m.position.set(cx, cy, cz);
      gn.add(m);
    });
    raiz.add(gn);
    nubes.push({ g: gn, baseX: nx });
  });

  // 3. Bloque de subsuelo 3D con textura 1024px (estratos + acuífero Voronoi)
  const texSubsuelo = texturaSubsueloEstudio();
  const texCesped = texturaCespedEstudio();
  const matTierraFrente = new THREE.MeshStandardMaterial({ map: texSubsuelo, roughness: 0.88 });
  const matTierraLado = new THREE.MeshStandardMaterial({ color: 0x8f5b34, roughness: 0.94 });
  const matCesped = new THREE.MeshStandardMaterial({ map: texCesped, roughness: 0.78 });

  const bloqueTierra = new THREE.Mesh(
    new THREE.BoxGeometry(20, 7.2, 5.8),
    [matTierraLado, matTierraLado, matCesped, matTierraLado, matTierraFrente, matTierraLado]
  );
  bloqueTierra.position.set(0.5, -3.6, -2.0);
  bloqueTierra.receiveShadow = true;
  raiz.add(bloqueTierra);

  // Labio de césped acolchado 3D + matas de pasto y florecitas coloridas estilo Un Dato
  const bordeCesped = new THREE.Mesh(
    new THREE.BoxGeometry(20.06, 0.24, 5.88),
    new THREE.MeshStandardMaterial({ color: 0x56b23a, roughness: 0.75 })
  );
  bordeCesped.position.set(0.5, 0.02, -2.0);
  bordeCesped.receiveShadow = true;
  raiz.add(bordeCesped);

  const matMata = new THREE.MeshStandardMaterial({ color: 0x62c244, roughness: 0.72 });
  const coloresFlor = [0xff6b9d, 0xfacc15, 0xffffff, 0xfb7185];
  for (let i = 0; i < 42; i++) {
    const mx = -5.6 + hash01(i * 3.7) * 12.6;
    const mz = -1.6 + hash01(i * 8.1) * 2.45;
    const mata = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 6), matMata);
    mata.position.set(mx, 0.16, mz);
    mata.rotation.z = (hash01(i * 5.1) - 0.5) * 0.4;
    raiz.add(mata);

    if (i % 4 === 0) {
      const flor = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 8),
        new THREE.MeshStandardMaterial({ color: coloresFlor[i % coloresFlor.length], roughness: 0.5 })
      );
      flor.position.set(mx + 0.04, 0.22, mz + 0.03);
      raiz.add(flor);
    }
  }

  // Piedritas 3D sobresaliendo en el corte frontal del subsuelo
  const matPiedra1 = new THREE.MeshStandardMaterial({ color: 0xe0dad0, roughness: 0.82 });
  const matPiedra2 = new THREE.MeshStandardMaterial({ color: 0x825d42, roughness: 0.88 });
  for (let i = 0; i < 28; i++) {
    const px = -5.5 + hash01(i * 4.7) * 12.4;
    const py = -0.35 - hash01(i * 9.3) * 3.4;
    const pr = 0.075 + hash01(i * 2.9) * 0.13;
    const piedra = new THREE.Mesh(new THREE.DodecahedronGeometry(pr, 0), i % 2 === 0 ? matPiedra1 : matPiedra2);
    piedra.position.set(px, py, 0.92);
    piedra.scale.set(1.25, 0.72, 0.45);
    piedra.rotation.set(i, i * 0.7, 0);
    raiz.add(piedra);
  }

  // 4. Cerca blanca 3D con puntas triangulares definidas (como hoja_estilo.png)
  const matCerca = new THREE.MeshStandardMaterial({ color: 0xf7fafc, roughness: 0.55 });
  const travesano1 = new THREE.Mesh(new THREE.BoxGeometry(17, 0.12, 0.08), matCerca);
  travesano1.position.set(0.5, 0.84, -2.35);
  raiz.add(travesano1);
  const travesano2 = new THREE.Mesh(new THREE.BoxGeometry(17, 0.12, 0.08), matCerca);
  travesano2.position.set(0.5, 0.36, -2.35);
  raiz.add(travesano2);
  for (let x = -6.6; x <= 7.6; x += 0.38) {
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.07), matCerca);
    tabla.position.set(x, 0.54, -2.3);
    tabla.castShadow = true;
    tabla.receiveShadow = true;
    raiz.add(tabla);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.22, 4), matCerca);
    punta.rotation.y = Math.PI / 4;
    punta.scale.set(1.0, 1.0, 0.3);
    punta.position.set(x, 1.17, -2.3);
    raiz.add(punta);
  }

  // 5. Árboles 3D esculpidos
  const arboles = [
    construirArbolEstudio(-4.7, -2.9, 1.12),
    construirArbolEstudio(3.9, -3.0, 1.22),
    construirArbolEstudio(5.9, -2.7, 1.0),
  ];
  arboles.forEach((a) => raiz.add(a.grupo));

  // 6. CASA 3D EN CORTE TRANSVERSAL ILUMINADA INTERIORMENTE
  const casa = new THREE.Group();
  casa.position.set(-2.1, 0.12, -0.35);
  raiz.add(casa);

  // Luz cálida interior calibrada para contraste sin sobreexponer
  const luzCocina = new THREE.PointLight(0xffebd0, 0.65, 5.5, 1.8);
  luzCocina.position.set(0.1, 1.65, 0.35);
  casa.add(luzCocina);

  const matMarcoAmarillo = new THREE.MeshStandardMaterial({ color: 0xe9bc4a, roughness: 0.48 });
  const matParedInt = new THREE.MeshStandardMaterial({ color: 0xfdf3d8, roughness: 0.72 });
  const matPisoCasa = new THREE.MeshStandardMaterial({ color: 0xe6d2a2, roughness: 0.74 });

  const cimiento = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.2, 2.4), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 }));
  cimiento.position.set(0, 0.1, 0);
  cimiento.receiveShadow = true;
  casa.add(cimiento);

  const paredFondo = new THREE.Mesh(new THREE.BoxGeometry(3.32, 2.38, 0.16), matParedInt);
  paredFondo.position.set(0, 1.34, -1.0);
  paredFondo.receiveShadow = true;
  casa.add(paredFondo);

  const paredIzq = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.38, 2.18), matMarcoAmarillo);
  paredIzq.position.set(-1.62, 1.34, 0);
  paredIzq.castShadow = true;
  paredIzq.receiveShadow = true;
  casa.add(paredIzq);

  const paredDer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.38, 2.18), matMarcoAmarillo);
  paredDer.position.set(1.62, 1.34, 0);
  paredDer.castShadow = true;
  paredDer.receiveShadow = true;
  casa.add(paredDer);

  const vigaSup = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.18, 2.2), matMarcoAmarillo);
  vigaSup.position.set(0, 2.48, 0);
  casa.add(vigaSup);

  const pisoInt = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.08, 2.04), matPisoCasa);
  pisoInt.position.set(0, 0.21, 0);
  pisoInt.receiveShadow = true;
  casa.add(pisoInt);

  // Refrigerador rojo brillante con manijas cromadas
  const matRefri = new THREE.MeshPhysicalMaterial({ color: 0xd1382f, roughness: 0.26, clearcoat: 0.55 });
  const matCromo = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 });
  const refri = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.56, 0.66), matRefri);
  refri.position.set(-1.1, 1.03, -0.45);
  refri.castShadow = true;
  refri.receiveShadow = true;
  casa.add(refri);
  const manija1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.05), matCromo);
  manija1.position.set(-0.84, 1.52, -0.1);
  casa.add(manija1);
  const manija2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.05), matCromo);
  manija2.position.set(-0.84, 0.96, -0.1);
  casa.add(manija2);

  // Mueble de cocina turquesa + barra blanca + llave cromada con perilla roja
  const matCocina = new THREE.MeshStandardMaterial({ color: 0x198ca0, roughness: 0.38 });
  const mueble = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.8, 0.72), matCocina);
  mueble.position.set(0.42, 0.65, -0.44);
  mueble.castShadow = true;
  mueble.receiveShadow = true;
  casa.add(mueble);

  const barra = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.78), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 }));
  barra.position.set(0.42, 1.09, -0.44);
  barra.castShadow = true;
  casa.add(barra);

  // Grifo curvo cromado + perilla roja (detalle de hoja_estilo.png)
  const grifoBase = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.26, 12), matCromo);
  grifoBase.position.set(0.55, 1.24, -0.52);
  casa.add(grifoBase);
  const grifoCaño = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 12), matCromo);
  grifoCaño.rotation.z = Math.PI / 2;
  grifoCaño.position.set(0.47, 1.36, -0.52);
  casa.add(grifoCaño);
  const perillaRoja = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), matRefri);
  perillaRoja.position.set(0.62, 1.22, -0.48);
  casa.add(perillaRoja);

  // Ventana con marco blanco y divisoria
  const marcoVent = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.76, 0.07), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }));
  marcoVent.position.set(0.44, 1.8, -0.92);
  casa.add(marcoVent);
  const vidrioVent = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.09), new THREE.MeshStandardMaterial({ color: 0xb6e4fc, roughness: 0.15, emissive: 0x38bdf8, emissiveIntensity: 0.22 }));
  vidrioVent.position.set(0.44, 1.8, -0.92);
  casa.add(vidrioVent);

  // Techo inclinado 3D texturizado con canaleta metálica brillante
  const matTecho = new THREE.MeshStandardMaterial({ map: texturaTejasEstudio(), roughness: 0.62 });
  const alaIzq = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.17, 2.6), matTecho);
  alaIzq.position.set(-0.92, 2.94, 0);
  alaIzq.rotation.z = 0.37;
  alaIzq.castShadow = true;
  alaIzq.receiveShadow = true;
  casa.add(alaIzq);

  const alaDer = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.17, 2.6), matTecho);
  alaDer.position.set(0.92, 2.94, 0);
  alaDer.rotation.z = -0.37;
  alaDer.castShadow = true;
  alaDer.receiveShadow = true;
  casa.add(alaDer);

  const canaleta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 2.55, 18, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.28, metalness: 0.72, side: THREE.DoubleSide })
  );
  canaleta.rotation.x = Math.PI / 2;
  canaleta.rotation.z = Math.PI;
  canaleta.position.set(1.96, 2.5, 0);
  casa.add(canaleta);

  // Detalle encantador de flores rosadas en la esquina del alero (guiño a hoja_estilo.png)
  const matFlorCasa = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.55 });
  for (let i = 0; i < 6; i++) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), matFlorCasa);
    fl.position.set(-1.62 + i * 0.22, 2.46 - (i % 2) * 0.09, 1.12);
    casa.add(fl);
  }

  // Suciedad 3D sobre el techo (Beat 2)
  const suciedadTecho = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const u = i / 13;
    const sx = mezclar(0.15, 1.78, u);
    const sy = mezclar(3.38, 2.7, u);
    const sz = -0.65 + hash01(i * 5.9) * 1.3;
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.068 + (i % 2) * 0.024, 12, 10),
      new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? 0xf8fafc : 0x7a4822, roughness: 0.85 })
    );
    m.scale.set(1.35, 0.45, 1.2);
    m.position.set(sx, sy, sz);
    suciedadTecho.add(m);
  }
  casa.add(suciedadTecho);

  // ==================== 7. TAMBO 3D BRILLANTE EN CORTE (BEATS 1-2) ====================
  const grupoTambo = new THREE.Group();
  grupoTambo.position.set(0.32, 0.14, 0.15);
  raiz.add(grupoTambo);

  const bajanteTambo = construirTuboEstudio(0.13, 1.38);
  bajanteTambo.position.set(-0.22, 1.86, 0);
  grupoTambo.add(bajanteTambo);

  const chorroTamboMat = new THREE.MeshPhysicalMaterial({ color: 0x29b6f6, emissive: 0x0b63a8, emissiveIntensity: 0.22, roughness: 0.1, clearcoat: 0.9 });
  const chorroTambo = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 1.56, 16), chorroTamboMat);
  chorroTambo.position.set(-0.22, 1.65, 0);
  grupoTambo.add(chorroTambo);

  // Cuerpo azul brillante del tambo con corte frontal nítido
  const tamboCarcasa = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.65, 1.4, 32, 1, true, Math.PI * 0.36, Math.PI * 1.28),
    new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.32, clearcoat: 0.45, side: THREE.DoubleSide })
  );
  tamboCarcasa.position.set(0.18, 0.72, 0);
  tamboCarcasa.castShadow = true;
  grupoTambo.add(tamboCarcasa);

  const tamboFrente = new THREE.Mesh(
    new THREE.CylinderGeometry(0.69, 0.66, 1.4, 32, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.14, clearcoat: 1.0, depthWrite: false })
  );
  tamboFrente.position.set(0.18, 0.72, 0);
  grupoTambo.add(tamboFrente);

  const aguaTamboMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    emissive: 0x034d82,
    emissiveIntensity: 0.1,
    roughness: 0.12,
    clearcoat: 0.9,
  });
  const aguaTambo = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.59, 1.0, 28), aguaTamboMat);
  aguaTambo.position.set(0.18, 0.55, 0);
  grupoTambo.add(aguaTambo);

  // Menisco/espuma blanca en la superficie del agua
  const meniscoTambo = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.025, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.78 })
  );
  meniscoTambo.rotation.x = Math.PI / 2;
  meniscoTambo.position.set(0.18, 1.05, 0);
  grupoTambo.add(meniscoTambo);

  // Partículas 3D de suciedad flotando en el tambo (Beat 2)
  const particulasTambo = new THREE.Group();
  const matMugre = new THREE.MeshStandardMaterial({ color: 0x5c3618, roughness: 0.9 });
  const motas = [];
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.02, 0), matMugre);
    const ang = hash01(i * 4.1) * Math.PI * 2;
    const rad = hash01(i * 7.3) * 0.44;
    const by = 0.22 + hash01(i * 9.1) * 0.85;
    m.position.set(0.18 + Math.cos(ang) * rad, by, Math.sin(ang) * rad);
    particulasTambo.add(m);
    motas.push({ m, by, fase: i * 0.8 });
  }
  grupoTambo.add(particulasTambo);

  // ==================== 8. DESVIADOR DE PRIMERAS LLUVIAS 3D ESTUDIO (BEATS 3-4+) ====================
  const grupoDesviador = new THREE.Group();
  grupoDesviador.position.set(0.12, 0.14, 0.22);
  raiz.add(grupoDesviador);

  const tuboDesv = construirTuboEstudio(0.24, 2.26);
  tuboDesv.position.set(0, 1.15, 0);
  grupoDesviador.add(tuboDesv);

  const tapaInfDesv = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.16, 26),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42 })
  );
  tapaInfDesv.position.set(0, 0.06, 0);
  grupoDesviador.add(tapaInfDesv);

  const tuboHoriz = construirTuboEstudio(0.17, 2.22);
  tuboHoriz.rotation.z = Math.PI / 2;
  tuboHoriz.position.set(1.12, 2.02, 0);
  grupoDesviador.add(tuboHoriz);

  // Agua sucia rica en color subiendo en el desviador
  const aguaDesv = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.195, 1.0, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x945b2a, roughness: 0.28, clearcoat: 0.4 })
  );
  aguaDesv.position.set(0, 0.6, 0);
  grupoDesviador.add(aguaDesv);

  // Bola flotadora naranja brillante 3D estilo arcilla/plástico glossy
  const bolaFlotadora = new THREE.Mesh(
    new THREE.SphereGeometry(0.215, 28, 22),
    new THREE.MeshPhysicalMaterial({ color: 0xff6200, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.15 })
  );
  bolaFlotadora.position.set(0, 0.5, 0);
  bolaFlotadora.castShadow = true;
  grupoDesviador.add(bolaFlotadora);

  // Flujo 3D luminoso de agua limpia + burbujas en el tubo horizontal
  const gotasHoriz = [];
  const matAguaLimpia = new THREE.MeshPhysicalMaterial({
    color: 0x2ec2ff,
    emissive: 0x0a6eb8,
    emissiveIntensity: 0.28,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), matAguaLimpia);
    g.scale.set(1.55, 0.85, 0.85);
    g.position.set(0.2 + i * 0.24, 2.02, 0);
    grupoDesviador.add(g);
    gotasHoriz.push({ g, i });
  }

  // ==================== 9. CISTERNA NEGRA OPACA 3D EN CORTE (BEATS 4, 8-16) ====================
  const grupoCisterna = new THREE.Group();
  grupoCisterna.position.set(2.35, 0.14, 0.15);
  raiz.add(grupoCisterna);

  const matCisternaNegra = new THREE.MeshStandardMaterial({ color: 0x1c2633, roughness: 0.48, side: THREE.DoubleSide });
  const cuerpoCisterna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.92, 2.06, 32, 1, true, Math.PI * 0.36, Math.PI * 1.28),
    matCisternaNegra
  );
  cuerpoCisterna.position.y = 1.04;
  cuerpoCisterna.castShadow = true;
  cuerpoCisterna.receiveShadow = true;
  grupoCisterna.add(cuerpoCisterna);

  const frenteCisterna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.96, 0.93, 2.06, 32, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.12, clearcoat: 1.0, depthWrite: false })
  );
  frenteCisterna.position.y = 1.04;
  grupoCisterna.add(frenteCisterna);

  const tapaCisterna = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.22, 24), matCisternaNegra);
  tapaCisterna.position.y = 2.12;
  grupoCisterna.add(tapaCisterna);

  const aguaCisterna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.84, 1.56, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x034d82,
      emissiveIntensity: 0.1,
      roughness: 0.12,
      clearcoat: 0.9,
    })
  );
  aguaCisterna.position.y = 0.85;
  grupoCisterna.add(aguaCisterna);

  // ==================== 10. RANITA 3D ESCULPIDA ====================
  const ranita = construirRanitaEstudio();
  ranita.grupo.position.set(-0.65, 0.14, 0.65);
  raiz.add(ranita.grupo);

  // ==================== 11. LLUVIA 3D FINA Y BRILLANTE ====================
  const grupoLluvia = new THREE.Group();
  const matGota = new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.62 });
  const geoGota = new THREE.CylinderGeometry(0.011, 0.011, 0.42, 6);
  const gotasLluvia = [];
  for (let i = 0; i < 72; i++) {
    const gx = -5.8 + hash01(i * 11.3) * 12.2;
    const gy = hash01(i * 17.7) * 9.5;
    const gz = -1.5 + hash01(i * 5.3) * 4.0;
    const m = new THREE.Mesh(geoGota, matGota);
    m.rotation.z = -0.14;
    m.position.set(gx, gy, gz);
    grupoLluvia.add(m);
    gotasLluvia.push({ m, gx, gy, gz, vel: 5.8 + hash01(i * 3.9) * 3.0 });
  }
  raiz.add(grupoLluvia);

  const mundo = {
    raiz,
    nubes,
    arboles,
    casa,
    suciedadTecho,
    grupoTambo,
    chorroTambo,
    chorroTamboMat,
    aguaTambo,
    aguaTamboMat,
    meniscoTambo,
    particulasTambo,
    motas,
    grupoDesviador,
    aguaDesv,
    bolaFlotadora,
    gotasHoriz,
    grupoCisterna,
    aguaCisterna,
    ranita,
    grupoLluvia,
    gotasLluvia,
  };

  ctx.objetos.__dioramaLluvia3D = mundo;
  return mundo;
}

export function actualizarMundoLluvia3D(ctx, m, t, estado = {}) {
  const {
    camPos = [0.0, 1.5, 16.5],
    camObj = [0.0, 1.1, 0.0],
    lluviaActiva = true,
    mostrarTambo = false,
    mostrarDesviador = false,
    mostrarCisterna = false,
    suciedadTecho = false,
    nivelTambo = 0.5,
    turbidezTambo = 0,
    nivelDesviador = 0,
    flujoLimpioActivo = false,
    ranitaPos = [-0.65, 0.14, 0.72],
    ranitaAnimo = 'feliz',
  } = estado;

  ctx.camara.position.set(camPos[0], camPos[1], camPos[2]);
  ctx.camara.lookAt(camObj[0], camObj[1], camObj[2]);
  ctx.camara.updateMatrixWorld(true);

  m.nubes.forEach((n, i) => {
    n.g.position.x = n.baseX + Math.sin(t * 0.25 + i * 1.7) * 0.65;
  });
  m.arboles.forEach((a, i) => {
    a.copa.rotation.z = Math.sin(t * 1.8 + i * 1.4) * 0.04;
  });

  m.grupoTambo.visible = mostrarTambo;
  m.grupoDesviador.visible = mostrarDesviador;
  m.grupoCisterna.visible = mostrarCisterna;
  m.suciedadTecho.visible = suciedadTecho;

  if (mostrarTambo) {
    const h = lim(nivelTambo, 0.14, 1.16);
    m.aguaTambo.scale.y = h;
    m.aguaTambo.position.y = 0.08 + h * 0.5;
    m.meniscoTambo.position.y = 0.08 + h;
    const colAgua = new THREE.Color(0x2bc0ff).lerp(new THREE.Color(0x8e5626), lim(turbidezTambo));
    const colEmis = new THREE.Color(0x085a9e).lerp(new THREE.Color(0x2d1808), lim(turbidezTambo));
    m.aguaTamboMat.color.copy(colAgua);
    m.aguaTamboMat.emissive.copy(colEmis);
    m.chorroTamboMat.color.copy(colAgua);
    m.chorroTamboMat.emissive.copy(colEmis);
    m.particulasTambo.visible = turbidezTambo > 0.15;
    m.motas.forEach((mt) => {
      mt.m.position.y = mt.by * h + Math.sin(t * 3.5 + mt.fase) * 0.05;
      mt.m.rotation.y = t * 1.4 + mt.fase;
    });
  }

  if (mostrarDesviador) {
    const hDesv = lim(nivelDesviador, 0.08, 1.78);
    m.aguaDesv.scale.y = hDesv;
    m.aguaDesv.position.y = 0.12 + hDesv * 0.5;
    m.bolaFlotadora.position.y = 0.24 + hDesv * 1.02;
    m.gotasHoriz.forEach(({ g, i }) => {
      g.visible = flujoLimpioActivo;
      const u = ((t * 1.18 + i / 9) % 1);
      g.position.x = 0.18 + u * 2.02;
    });
  }

  const salto = ranitaAnimo === 'celebrando' ? Math.abs(Math.sin(t * 6.5)) * 0.22 : Math.sin(t * 3.2) * 0.025;
  m.ranita.grupo.position.set(ranitaPos[0], ranitaPos[1] + salto, ranitaPos[2]);
  m.ranita.grupo.rotation.y = Math.sin(t * 1.6) * 0.14;
  m.ranita.paraguas.visible = lluviaActiva;

  m.grupoLluvia.visible = lluviaActiva;
  if (lluviaActiva) {
    m.gotasLluvia.forEach((g) => {
      const y = ((g.gy - t * g.vel) % 9.5 + 9.5) % 9.5 - 0.5;
      g.m.position.set(g.gx - (9.5 - y) * 0.08, y, g.gz);
    });
  }
}

export { mezclar, suavizar, lim };
