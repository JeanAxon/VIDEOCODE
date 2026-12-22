// Prueba piloto: Personajes .glb reales (Kenney Mini Characters) + Entorno 3D cálido Three.js
// + Proyección 3D→2D de líneas con contorno negro, ángulos rectos y fórmulas estilo LaTeX.
import * as THREE from 'three';
import { crearEscenaBase, easing, progresoTramo } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { cargarModeloGLB } from '@libreria/glbAnimado.js';
import { crearOverlayGeo3D } from '@libreria/overlayGeo3D.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xd4e2c8,
  tipoCamara: 'perspectiva',
  fov: 42,
  grosorContorno: 0,
});

// Iluminación cálida tipo Blender EEVEE (sol suave + cielo + niebla atmosférica)
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.06;
base.escena.fog = new THREE.Fog(0xd8e4cc, 28, 86);

const luzCielo = new THREE.HemisphereLight(0xfff7e2, 0x5c7542, 0.95);
base.escena.add(luzCielo);

const luzSol = new THREE.DirectionalLight(0xfff1d2, 1.85);
luzSol.position.set(16, 28, 14);
luzSol.castShadow = true;
luzSol.shadow.mapSize.set(2048, 2048);
luzSol.shadow.camera.near = 2;
luzSol.shadow.camera.far = 90;
const dSom = 28;
luzSol.shadow.camera.left = -dSom;
luzSol.shadow.camera.right = dSom;
luzSol.shadow.camera.top = dSom;
luzSol.shadow.camera.bottom = -dSom;
luzSol.shadow.bias = -0.0005;
base.escena.add(luzSol);

const hud = crearHUD({ contenedor });
const overlay = crearOverlayGeo3D({ contenedor, ancho: 720, alto: 1280 });

// =========================================================================
// 1. CARGA ASÍNCRONA DE PERSONAJES .GLB REALES (KENNEY MINI CHARACTERS CC0)
// =========================================================================
const BASE_GLB = '/libreria/modelos_3d/kenney_mini_characters/Models/GLB format';
const [experto, amigo] = await Promise.all([
  cargarModeloGLB(`${BASE_GLB}/character-worker.glb`, { alturaObjetivo: 2.15, rugosidad: 0.78 }),
  cargarModeloGLB(`${BASE_GLB}/character-male-e.glb`, { alturaObjetivo: 2.08, rugosidad: 0.78 }),
]);

// Cinta métrica amarilla 3D acoplada a la mano derecha del experto
const cintaMetrica = new THREE.Group();
const cuerpoCinta = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 0.22, 0.22),
  new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.45 }),
);
const centroCinta = new THREE.Mesh(
  new THREE.CylinderGeometry(0.07, 0.07, 0.2, 16),
  new THREE.MeshStandardMaterial({ color: 0x1d2324, roughness: 0.6 }),
);
centroCinta.rotation.z = Math.PI / 2;
cintaMetrica.add(cuerpoCinta, centroCinta);
experto.adjuntarAHueso('arm-right', cintaMetrica, { posicion: [0.02, -0.22, 0.16], escala: 0.48 });

// =========================================================================
// 2. ESCENARIO 3D ESTILO DIORAMA CÁLIDO (CÉSPED, RÍO, ÁRBOL OTOÑAL, ESTACAS)
// =========================================================================
function crearTexturaCesped() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#97a65c';
  ctx.fillRect(0, 0, 512, 512);
  // Ruido moteado orgánico tipo Blender Noise + ColorRamp
  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 18 + rand() * 54;
    const tono = rand() > 0.48 ? 'rgba(130, 152, 74, 0.22)' : 'rgba(182, 190, 102, 0.20)';
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, tono);
    g.addColorStop(1, 'rgba(151,166,92,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaAgua() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1f7b7e';
  ctx.fillRect(0, 0, 512, 512);
  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 240; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 38 + rand() * 110;
    const h = 4 + rand() * 10;
    ctx.fillStyle = rand() > 0.3 ? 'rgba(130, 224, 220, 0.16)' : 'rgba(14, 78, 86, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 65; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 16 + rand() * 44;
    ctx.fillStyle = 'rgba(235, 252, 250, 0.34)';
    ctx.fillRect(x, y, w, 2.2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearArbolLowPoly({ otonal = false, escala = 1, semilla = 1 } = {}) {
  const g = new THREE.Group();
  const matTronco = new THREE.MeshStandardMaterial({ color: 0x5c3624, roughness: 0.9, flatShading: true });
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.5, 7), matTronco);
  tronco.position.y = 1.25;
  tronco.castShadow = true;
  tronco.receiveShadow = true;
  g.add(tronco);

  const paleta = otonal
    ? [0xe88a2a, 0xf4b63d, 0xd15a24, 0xf09f33]
    : [0x5d8739, 0x739c44, 0x4b7032, 0x89aa4e];

  const bloques = otonal
    ? [
        [0, 3.2, 0, 1.35],
        [-0.95, 2.95, 0.4, 0.95],
        [0.95, 3.05, -0.3, 1.0],
        [0.15, 4.1, 0.1, 0.95],
        [-0.5, 3.55, -0.65, 0.85],
        [0.65, 2.75, 0.65, 0.78],
      ]
    : [
        [0, 3.0, 0, 1.15],
        [-0.7, 2.7, 0.35, 0.82],
        [0.7, 2.8, -0.25, 0.85],
        [0, 3.8, 0, 0.76],
      ];

  bloques.forEach(([x, y, z, r], i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: paleta[(i + semilla) % paleta.length],
      roughness: 0.85,
      flatShading: true,
    });
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
    m.position.set(x, y, z);
    m.scale.set(1.05, 0.9, 1.0);
    m.rotation.set(i * 0.6, semilla * 0.9 + i, 0.3);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  g.scale.setScalar(escala);
  return g;
}

function crearEstaca() {
  const g = new THREE.Group();
  const madera = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 1.25, 10),
    new THREE.MeshStandardMaterial({ color: 0x8d522c, roughness: 0.85 }),
  );
  madera.position.y = 0.62;
  madera.castShadow = true;

  const bandaBlanca = new THREE.Mesh(
    new THREE.CylinderGeometry(0.086, 0.086, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.6 }),
  );
  bandaBlanca.position.y = 1.06;

  const bandaRoja = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: 0xe64a2e, roughness: 0.55 }),
  );
  bandaRoja.position.y = 1.24;

  const tapa = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.092, 0.05, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4d35e, roughness: 0.5 }),
  );
  tapa.position.y = 1.34;

  g.add(madera, bandaBlanca, bandaRoja, tapa);
  return g;
}

function construirMundoRio() {
  const mundo = new THREE.Group();
  const texCesped = crearTexturaCesped();
  const texAgua = crearTexturaAgua();

  // Coordenadas geométricas reales a escala (1 unidad = 1 metro):
  // Orilla sur en z = 0, río desde z = 0 hasta z = -16, orilla norte en z = -16
  // Estaca 1: (-5, 0, 0) frente al Árbol: (-5, 0, -16) -> ancho x = 16 m
  // Estaca 2: (+5, 0, 0) -> 10 m por la orilla
  // Punto perpendicular D: (+5, 0, +8) -> 8 m perpendicular al río
  // Punto alineado E: (+10, 0, +8) -> 5 m paralelo a la orilla

  const matCesped = new THREE.MeshStandardMaterial({ map: texCesped, roughness: 0.92 });
  const matArena = new THREE.MeshStandardMaterial({ color: 0xcab98a, roughness: 0.95 });

  // Orilla sur (donde trabajan los personajes: z >= 0)
  const tierraSur = new THREE.Mesh(new THREE.BoxGeometry(80, 1.0, 44), matCesped);
  tierraSur.position.set(2, -0.5, 22);
  tierraSur.receiveShadow = true;
  mundo.add(tierraSur);

  // Franja arenosa borde sur
  const arenaSur = new THREE.Mesh(new THREE.BoxGeometry(80, 1.02, 1.9), matArena);
  arenaSur.position.set(2, -0.5, 0.55);
  arenaSur.receiveShadow = true;
  mundo.add(arenaSur);

  // Orilla norte (al otro lado del río: z <= -16)
  const tierraNorte = new THREE.Mesh(new THREE.BoxGeometry(80, 1.0, 34), matCesped);
  tierraNorte.position.set(2, -0.5, -33);
  tierraNorte.receiveShadow = true;
  mundo.add(tierraNorte);

  const arenaNorte = new THREE.Mesh(new THREE.BoxGeometry(80, 1.02, 1.8), matArena);
  arenaNorte.position.set(2, -0.5, -16.5);
  arenaNorte.receiveShadow = true;
  mundo.add(arenaNorte);

  // Río animado (z = 0 a -16)
  const agua = new THREE.Mesh(
    new THREE.PlaneGeometry(84, 17.4),
    new THREE.MeshStandardMaterial({
      map: texAgua,
      roughness: 0.28,
      metalness: 0.08,
    }),
  );
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(2, -0.18, -8);
  agua.receiveShadow = true;
  mundo.add(agua);

  // Árbol otoñal héroe exactamente en (-5, 0, -16)
  const arbolHeroe = crearArbolLowPoly({ otonal: true, escala: 1.55, semilla: 3 });
  arbolHeroe.position.set(-5, 0, -16.2);
  mundo.add(arbolHeroe);

  // Bosque de fondo (orilla norte y costados)
  const coordsArboles = [
    [-13.5, -18.5, 1.25, 1],
    [-9.2, -19.2, 1.1, 2],
    [1.8, -18.4, 1.3, 4],
    [6.5, -19.0, 1.15, 5],
    [11.8, -18.2, 1.28, 6],
    [-14.5, 6.0, 1.15, 7],
    [16.5, 4.5, 1.22, 8],
    [15.2, 13.5, 1.1, 9],
    [-11.0, 14.5, 1.2, 10],
  ];
  for (const [ax, az, esc, sem] of coordsArboles) {
    const ar = crearArbolLowPoly({ otonal: false, escala: esc, semilla: sem });
    ar.position.set(ax, 0, az);
    mundo.add(ar);
  }

  // Colinas lejanas estilo low-poly suave
  const matColina = new THREE.MeshStandardMaterial({ color: 0x8aa372, roughness: 0.95, flatShading: true });
  [[-18, -36, 16, 11], [4, -40, 22, 14], [24, -35, 17, 12]].forEach(([cx, cz, rad, alt]) => {
    const col = new THREE.Mesh(new THREE.ConeGeometry(rad, alt, 7), matColina);
    col.position.set(cx, alt * 0.42, cz);
    mundo.add(col);
  });

  // Piedras y arbustos en la orilla
  const matPiedra = new THREE.MeshStandardMaterial({ color: 0x7a766d, roughness: 0.9, flatShading: true });
  const matArbusto = new THREE.MeshStandardMaterial({ color: 0x5c7f3b, roughness: 0.88, flatShading: true });
  [[-7.8, -0.2, 0.35], [-2.0, -0.3, 0.28], [2.4, -0.2, 0.32], [6.6, -0.25, 0.38], [8.5, -0.3, 0.26], [-3.2, -15.9, 0.42], [0.5, -15.8, 0.35]].forEach(([px, pz, r], idx) => {
    const pi = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), matPiedra);
    pi.position.set(px, r * 0.35, pz);
    pi.scale.set(1.3, 0.65, 1.0);
    pi.rotation.y = idx * 1.1;
    pi.castShadow = true;
    mundo.add(pi);
  });
  [[-8.5, -16.8, 1.1], [-1.2, -16.9, 0.95], [4.0, -17.1, 1.05], [-9.5, 11.2, 1.1], [2.5, 13.4, 1.0], [11.5, 12.6, 1.15]].forEach(([bx, bz, r], idx) => {
    const ab = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), matArbusto);
    ab.position.set(bx, r * 0.55, bz);
    ab.scale.set(1.2, 0.82, 1.0);
    ab.rotation.y = idx * 0.8;
    ab.castShadow = true;
    mundo.add(ab);
  });

  // Estacas físicas 3D
  const estaca1 = crearEstaca();
  estaca1.position.set(-5, 0, 0.15);
  const estaca2 = crearEstaca();
  estaca2.position.set(5, 0, 0.15);
  mundo.add(estaca1, estaca2);

  // Cinta física 3D amarilla apoyada en el suelo (orilla)
  const cintaOrilla = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.04, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xeee26b, roughness: 0.6 }),
  );
  cintaOrilla.position.set(0, 0.03, 0.15);
  mundo.add(cintaOrilla);

  return { mundo, texAgua, estaca1, estaca2, cintaOrilla };
}

const { mundo, texAgua, estaca1, estaca2, cintaOrilla } = construirMundoRio();
base.escena.add(mundo, experto.grupo, amigo.grupo);

// Puntos geométricos 3D exactos (nivel suelo ligeramente elevado para proyección limpia)
const P_ARBOL = new THREE.Vector3(-5, 0.25, -16.0);
const P_EST1 = new THREE.Vector3(-5, 0.25, 0.15);
const P_EST2 = new THREE.Vector3(5, 0.25, 0.15);
const P_PERP = new THREE.Vector3(5, 0.25, 8.15);
const P_ALIN = new THREE.Vector3(10, 0.25, 8.15);

const DIR_DER = new THREE.Vector3(1, 0, 0);
const DIR_IZQ = new THREE.Vector3(-1, 0, 0);
const DIR_NORTE = new THREE.Vector3(0, 0, -1);
const DIR_SUR = new THREE.Vector3(0, 0, 1);

const easeInCubic = (x) => x * x * x;

function popEscala(t, tIni, dur = 0.26) {
  const f = progresoTramo(t, tIni, tIni + dur, easing.easeOutBack);
  return Math.max(0, f);
}

function renderizarOverlayComun(tGlobal) {
  texAgua.offset.x = tGlobal * 0.14;
  overlay.limpiar();
  overlay.marca('Geo', '3D');
}

// =========================================================================
// 3. LOS 4 BEATS DE PRUEBA (12 SEGUNDOS · 360 FRAMES)
// =========================================================================

// BEAT 1: Portada / Gancho — Espaldas frente al río + flecha ? proyectada 3D→2D
const beat1 = {
  id: 'beat_01_gancho',
  duracion: 3.0,
  actualizar(ctx, t, p) {
    renderizarOverlayComun(t);
    estaca1.visible = false;
    estaca2.visible = false;
    cintaOrilla.visible = false;

    // Posición de los 2 personajes Kenney bien encuadrados mirando el árbol al otro lado del río
    experto.grupo.position.set(-3.75, 0, 2.25);
    experto.grupo.rotation.y = Math.PI + 0.16;
    experto.aplicarAnimacion('interact-right', t * 0.9, { bucle: true });

    amigo.grupo.position.set(-6.25, 0, 2.45);
    amigo.grupo.rotation.y = Math.PI - 0.18;
    amigo.aplicarAnimacion('emote-no', t * 0.85, { bucle: true });

    // Cámara suave acercándose desde atrás encuadrando a ambos personajes completos + río + árbol
    const camX = THREE.MathUtils.lerp(-5.05, -4.85, easing.easeInOutCubic(p));
    const camZ = THREE.MathUtils.lerp(10.6, 9.6, easing.easeInOutCubic(p));
    ctx.camara.fov = 45;
    ctx.camara.updateProjectionMatrix();
    ctx.camara.position.set(camX, 3.45, camZ);
    ctx.camara.lookAt(-5.0, 1.35, -10.5);
    ctx.camara.updateMatrixWorld(true);

    // Overlay 3D→2D: flecha blanca cruzando el río + signo ?
    overlay.linea3D(P_EST1, P_ARBOL, ctx.camara, {
      color: '#FFFFFF', grosor: 5.5, nodos: false, flechas: true,
    });
    const medioRio = P_EST1.clone().lerp(P_ARBOL, 0.56);
    overlay.etiqueta3D(medioRio, '?', ctx.camara, {
      colorTexto: '#EEE26B', escala: popEscala(t, 0.05, 0.3) * 1.15,
    });

    // Subtítulo karaoke superior (zona segura Facebook Reels)
    const palabras = ['ESTE', 'HOMBRE', 'MIDE', 'UN', 'RÍO', 'SIN', 'CRUZARLO'];
    const idx = Math.min(palabras.length - 1, Math.floor(p * palabras.length));
    overlay.subtitulo(palabras, idx);
  },
};

// BEAT 2: Caminata orbital 3D (Walk cycle real del .glb + líneas 10 m / 8 m bloqueadas al 3D)
const beat2 = {
  id: 'beat_02_caminata_orbital',
  duracion: 3.0,
  actualizar(ctx, t, p) {
    renderizarOverlayComun(3.0 + t);
    estaca1.visible = true;
    estaca2.visible = true;
    cintaOrilla.visible = true;

    // El amigo espera en la Estaca 1 mirando al experto
    amigo.grupo.position.set(-6.1, 0, 1.1);
    amigo.grupo.rotation.y = Math.PI * 0.42;
    amigo.aplicarAnimacion('idle', t, { bucle: true });

    // El experto camina 8 m perpendicularmente al río (z: 0.15 → 8.15) en los primeros 2.2 s
    const fCamina = progresoTramo(t, 0.0, 2.2, easing.easeInOutCubic);
    const zAct = THREE.MathUtils.lerp(0.5, 8.15, fCamina);
    experto.grupo.position.set(5.0, 0, zAct);
    experto.grupo.rotation.y = 0; // mirando hacia +Z (alejándose del río)
    if (fCamina < 0.99) {
      experto.aplicarAnimacion('walk', t * 1.6, { bucle: true });
    } else {
      experto.aplicarAnimacion('idle', t, { bucle: true });
    }

    // Cámara orbital ascendente siguiendo al experto (como P08 del video de 12M)
    const ang = THREE.MathUtils.lerp(0.62, 0.22, easing.easeInOutCubic(p));
    const radio = THREE.MathUtils.lerp(13.5, 16.5, easing.easeInOutCubic(p));
    const alt = THREE.MathUtils.lerp(9.2, 13.8, easing.easeInOutCubic(p));
    ctx.camara.fov = 42;
    ctx.camara.updateProjectionMatrix();
    ctx.camara.position.set(
      2.5 + Math.sin(ang) * radio,
      alt,
      5.5 + Math.cos(ang) * radio,
    );
    ctx.camara.lookAt(2.0, 0.2, 3.2);
    ctx.camara.updateMatrixWorld(true);

    // Overlay 3D→2D bloqueado matemáticamente a las estacas y al caminante
    const pCaminante = new THREE.Vector3(5.0, 0.25, zAct);
    overlay.linea3D(P_EST1, P_EST2, ctx.camara, { color: '#EEE26B', grosor: 6.5 });
    overlay.linea3D(P_EST2, pCaminante, ctx.camara, { color: '#81F9DB', grosor: 6.5 });
    overlay.anguloRecto3D(P_EST2, DIR_IZQ, DIR_SUR, ctx.camara, { tam: 1.65 });

    overlay.etiqueta3D(P_EST1.clone().lerp(P_EST2, 0.5), '10 m', ctx.camara, {
      colorTexto: '#EEE26B', escala: 0.92, offsetPx: [0, -26],
    });
    const esc8m = popEscala(t, 2.05, 0.28);
    if (esc8m > 0.02) {
      overlay.etiqueta3D(P_EST2.clone().lerp(P_PERP, 0.52), '8 m', ctx.camara, {
        colorTexto: '#81F9DB', bordeCian: true, escala: esc8m * 0.95, offsetPx: [58, 0],
      });
    }

    const palabras = ['SE', 'ALEJA', 'OCHO', 'METROS', 'EN', 'ÁNGULO', 'RECTO'];
    const idx = Math.min(palabras.length - 1, Math.floor(p * palabras.length));
    overlay.subtitulo(palabras, idx);
  },
};

// BEAT 3: Vista cenital pizarra viva (triángulos semejantes + fórmula LaTeX + micro-oscilación)
const beat3 = {
  id: 'beat_03_pizarra_cenital',
  duracion: 3.0,
  actualizar(ctx, t, p) {
    renderizarOverlayComun(6.0 + t);
    estaca1.visible = true;
    estaca2.visible = true;
    cintaOrilla.visible = true;

    amigo.grupo.position.set(-6.4, 0, 1.2);
    amigo.grupo.rotation.y = 0.5;
    amigo.aplicarAnimacion('idle', t, { bucle: true });

    experto.grupo.position.set(10.0, 0, 8.15);
    experto.grupo.rotation.y = Math.PI + 0.55;
    experto.aplicarAnimacion('idle', t, { bucle: true });

    // Cámara cenital con sutil respiración y aire superior/inferior limpio
    const swayX = Math.sin(t * 1.4) * 0.28;
    const swayZ = Math.cos(t * 1.1) * 0.22;
    ctx.camara.fov = 39;
    ctx.camara.updateProjectionMatrix();
    ctx.camara.position.set(2.35 + swayX, 49.0, -3.4 + swayZ);
    ctx.camara.up.set(0, 0, -1);
    ctx.camara.lookAt(2.35 + swayX * 0.4, 0, -3.4 + swayZ * 0.4);
    ctx.camara.updateMatrixWorld(true);
    // Restaurar vector up estándar tras lookAt cenital
    ctx.camara.up.set(0, 1, 0);

    // Relleno progresivo de ambos triángulos semejantes
    const opTri = progresoTramo(t, 0.15, 0.7, easing.easeOutCubic) * 0.44;
    overlay.triangulo3D(P_ARBOL, P_EST1, P_EST2, ctx.camara, { relleno: '#82D595', opacidad: opTri });
    overlay.triangulo3D(P_EST2, P_PERP, P_ALIN, ctx.camara, { relleno: '#82D595', opacidad: opTri });

    // Contornos geométricos con código de color didáctico
    overlay.linea3D(P_ARBOL, P_EST1, ctx.camara, { color: '#81F9DB', grosor: 6 });
    overlay.linea3D(P_EST1, P_EST2, ctx.camara, { color: '#EEE26B', grosor: 6 });
    overlay.linea3D(P_EST2, P_PERP, ctx.camara, { color: '#81F9DB', grosor: 6 });
    overlay.linea3D(P_PERP, P_ALIN, ctx.camara, { color: '#EEE26B', grosor: 6 });
    overlay.linea3D(P_ARBOL, P_ALIN, ctx.camara, { color: '#FFFFFF', grosor: 6.2 });

    overlay.anguloRecto3D(P_EST1, DIR_DER, DIR_NORTE, ctx.camara, { tam: 1.5 });
    overlay.anguloRecto3D(P_PERP, DIR_DER, DIR_NORTE, ctx.camara, { tam: 1.3 });

    const dirHipArriba = P_ARBOL.clone().sub(P_EST2).normalize();
    overlay.arcoAngulo3D(P_EST2, DIR_IZQ, dirHipArriba, ctx.camara, { radio: 2.3 });

    // Etiquetas sobre cada lado
    const esResultado = t >= 1.85;
    overlay.etiqueta3D(
      P_ARBOL.clone().lerp(P_EST1, 0.5),
      esResultado ? '16 m' : '<span style="font-style:italic">x</span>',
      ctx.camara,
      { colorTexto: esResultado ? '#EEE26B' : '#81F9DB', bordeCian: !esResultado, escala: 0.96 },
    );
    overlay.etiqueta3D(P_EST1.clone().lerp(P_EST2, 0.5), '10 m', ctx.camara, { colorTexto: '#EEE26B', escala: 0.88 });
    overlay.etiqueta3D(P_EST2.clone().lerp(P_PERP, 0.5), '8 m', ctx.camara, { colorTexto: '#81F9DB', bordeCian: true, escala: 0.88, offsetPx: [-44, 0] });
    overlay.etiqueta3D(P_PERP.clone().lerp(P_ALIN, 0.5), '5 m', ctx.camara, { colorTexto: '#EEE26B', escala: 0.84, offsetPx: [0, 32] });

    // Tarjeta de fórmula estilo LaTeX (cambia de proporción a resultado x = 16 m)
    if (t < 1.65) {
      const escF = popEscala(t, 0.25, 0.28) * (1 - progresoTramo(t, 1.4, 1.65, easeInCubic));
      overlay.tarjetaFormula(
        492, 475,
        `<span class="frac"><span class="num"><span class="var">x</span></span><span class="den">10</span></span><span>=</span><span class="frac"><span class="num">8</span><span class="den">5</span></span>`,
        { escala: escF * 0.95 },
      );
    } else {
      const escR = popEscala(t, 1.72, 0.28);
      overlay.tarjetaFormula(
        492, 475,
        `<span class="var" style="color:#EEE26B">x</span><span style="color:#EEE26B">= 16 m</span>`,
        { escala: escR * 0.95 },
      );
    }

    const palabras = esResultado
      ? ['EL', 'RÍO', 'MIDE', 'DIECISÉIS', 'METROS.']
      : ['DOS', 'TRIÁNGULOS', 'SEMEJANTES:'];
    const segP = esResultado ? (t - 1.85) / 1.15 : t / 1.85;
    const idx = Math.min(palabras.length - 1, Math.max(0, Math.floor(segP * palabras.length)));
    overlay.subtitulo(palabras, idx);
  },
};

// BEAT 4: Reacción en primer plano del amigo (emote-yes) + cierre loop visual (16 m → ?)
const beat4 = {
  id: 'beat_04_reaccion_loop',
  duracion: 3.0,
  actualizar(ctx, t) {
    renderizarOverlayComun(9.0 + t);
    estaca1.visible = true;
    estaca2.visible = true;
    cintaOrilla.visible = true;

    if (t < 1.55) {
      // Subplano A: Plano medio del amigo con gafas asintiendo feliz (como P14)
      amigo.grupo.position.set(-6.0, 0, 2.5);
      amigo.grupo.rotation.y = 0.08;
      amigo.aplicarAnimacion('emote-yes', t * 1.15, { bucle: true });
      experto.grupo.position.set(12, 0, 12);

      const zoomZ = THREE.MathUtils.lerp(7.9, 7.35, progresoTramo(t, 0, 1.55, easing.easeOutCubic));
      ctx.camara.fov = 38;
      ctx.camara.updateProjectionMatrix();
      ctx.camara.position.set(-5.95, 1.78, zoomZ);
      ctx.camara.lookAt(-6.0, 1.25, 2.5);
      ctx.camara.updateMatrixWorld(true);

      overlay.etiquetaPantalla(360, 865, '16 m', {
        colorTexto: '#EEE26B', escala: popEscala(t, 0.12, 0.25) * 1.25,
      });
      overlay.subtitulo(['DIECISÉIS', 'METROS.'], t < 0.75 ? 0 : 1);
    } else {
      // Subplano B: Regreso al encuadre inicial + loop visual 16 m → ? (como P16)
      const tl = t - 1.55;
      experto.grupo.position.set(-3.75, 0, 2.25);
      experto.grupo.rotation.y = Math.PI + 0.16;
      experto.aplicarAnimacion('idle', tl, { bucle: true });

      amigo.grupo.position.set(-6.25, 0, 2.45);
      amigo.grupo.rotation.y = Math.PI - 0.18;
      amigo.aplicarAnimacion('emote-yes', tl, { bucle: true });

      ctx.camara.fov = 45;
      ctx.camara.updateProjectionMatrix();
      ctx.camara.position.set(-5.05, 3.45, 10.6);
      ctx.camara.lookAt(-5.0, 1.35, -10.5);
      ctx.camara.updateMatrixWorld(true);

      overlay.linea3D(P_EST1, P_ARBOL, ctx.camara, {
        color: '#FFFFFF', grosor: 5.5, nodos: false, flechas: true,
      });
      const medioRio = P_EST1.clone().lerp(P_ARBOL, 0.56);

      // Transición loop idéntica al video de 12M: 16 m se encoge → aparece ?
      if (tl < 0.85) {
        const escOut = 1 - progresoTramo(tl, 0.6, 0.85, easeInCubic);
        overlay.etiqueta3D(medioRio, '16 m', ctx.camara, { colorTexto: '#EEE26B', escala: escOut * 1.05 });
      } else {
        const escIn = popEscala(tl, 0.88, 0.28);
        overlay.etiqueta3D(medioRio, '?', ctx.camara, { colorTexto: '#EEE26B', escala: escIn * 1.15 });
      }
      overlay.subtitulo(['GUARDA', 'ESTE', 'TRUCO'], tl < 0.45 ? 0 : tl < 0.9 ? 1 : 2);
    }
  },
};

const lineaTiempo = crearTimeline(
  base,
  hud,
  sincronizarBeatsConProyecto([beat1, beat2, beat3, beat4], manifiesto),
  { fpsPorDefecto: 30 },
);
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
