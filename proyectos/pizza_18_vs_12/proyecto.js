// Reel viral 3D: En la pizza el tamaño sí importa (1 Familiar 45 cm vs 2 Medianas 30 cm)
// Cinematografía estricta: 1 solo set continuo (pizzería), permanencia absoluta de objetos,
// regla de los 180° (izq = amiga con 2 medianas, der = protagonista con 1 familiar + cinta métrica)
// y 3 planos secuencia fluidos sin cortes teletransportados.
import * as THREE from 'three';
import { crearEscenaBase, easing, progresoTramo } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, cargarTiemposAudio, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { cargarModeloGLB } from '@libreria/glbAnimado.js';
import { crearOverlayGeo3D } from '@libreria/overlayGeo3D.js';
import { ANCLAS } from './utileria/anclasPalabras.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xe6d6bc,
  tipoCamara: 'perspectiva',
  fov: 42,
  grosorContorno: 0,
});

base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.06;
base.escena.fog = new THREE.Fog(0xeadcc4, 18, 46);

// Iluminación cálida de terraza/pizzería
const luzCielo = new THREE.HemisphereLight(0xfff5e4, 0x8b6748, 0.98);
base.escena.add(luzCielo);

const luzSol = new THREE.DirectionalLight(0xffe9c7, 1.85);
luzSol.position.set(8, 16, 10);
luzSol.castShadow = true;
luzSol.shadow.mapSize.set(2048, 2048);
luzSol.shadow.camera.near = 2;
luzSol.shadow.camera.far = 42;
const dSom = 12;
luzSol.shadow.camera.left = -dSom;
luzSol.shadow.camera.right = dSom;
luzSol.shadow.camera.top = dSom;
luzSol.shadow.camera.bottom = -dSom;
luzSol.shadow.bias = -0.0004;
base.escena.add(luzSol);

const luzVentana = new THREE.PointLight(0xffcb7d, 1.1, 14);
luzVentana.position.set(0, 3.6, -4.2);
base.escena.add(luzVentana);

const hud = crearHUD({ contenedor });
const overlay = crearOverlayGeo3D({ contenedor, ancho: 720, alto: 1280 });

// =========================================================================
// 1. DOS AMIGAS .GLB REALES (KENNEY MINI CHARACTERS CC0) — REGLA DE 180°
//    IZQUIERDA = Amiga (character-female-e, ropa clara — pidió 2 medianas)
//    DERECHA   = Protagonista (character-female-c, naranja — pidió 1 familiar + cinta métrica)
// =========================================================================
const BASE_GLB = '/libreria/modelos_3d/kenney_mini_characters/Models/GLB format';
const [amiga, protagonista, tiemposAudio] = await Promise.all([
  cargarModeloGLB(`${BASE_GLB}/character-female-e.glb`, { alturaObjetivo: 1.94, rugosidad: 0.78 }),
  cargarModeloGLB(`${BASE_GLB}/character-female-c.glb`, { alturaObjetivo: 1.98, rugosidad: 0.78 }),
  cargarTiemposAudio('pizza_18_vs_12'),
]);

// Gag visual deadpan: Cinta métrica amarilla de construcción acoplada a la mano derecha
const cintaMetrica = new THREE.Group();
const cuerpoCinta = new THREE.Mesh(
  new THREE.BoxGeometry(0.24, 0.26, 0.26),
  new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.42 }),
);
const centroCinta = new THREE.Mesh(
  new THREE.CylinderGeometry(0.085, 0.085, 0.27, 16),
  new THREE.MeshStandardMaterial({ color: 0x1b2223, roughness: 0.55 }),
);
centroCinta.rotation.z = Math.PI / 2;
const lenguetaMetal = new THREE.Mesh(
  new THREE.BoxGeometry(0.05, 0.03, 0.14),
  new THREE.MeshStandardMaterial({ color: 0xd9dee0, roughness: 0.3, metalness: 0.6 }),
);
lenguetaMetal.position.set(0, -0.09, 0.16);
cintaMetrica.add(cuerpoCinta, centroCinta, lenguetaMetal);
protagonista.adjuntarAHueso('arm-right', cintaMetrica, { posicion: [0.02, -0.22, 0.16], escala: 0.54 });

// =========================================================================
// 2. ESCENARIO ÚNICO CONTINUO (PERMANENCIA ABSOLUTA DE OBJETOS)
// =========================================================================
const Y_MESA = 1.12;

function crearTexturaSuelo() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8c3a2';
  ctx.fillRect(0, 0, 512, 512);
  const paso = 64;
  for (let y = 0; y < 512; y += paso) {
    for (let x = 0; x < 512; x += paso) {
      const alt = ((x / paso) + (y / paso)) % 2 === 0;
      ctx.fillStyle = alt ? '#d5be9c' : '#cbb28e';
      ctx.fillRect(x + 2, y + 2, paso - 4, paso - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaMaderaMesa() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4e3524';
  ctx.fillRect(0, 0, 512, 512);
  let seed = 1091;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 90; i++) {
    const y = rand() * 512;
    const h = 3 + rand() * 12;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(98, 66, 44, 0.25)' : 'rgba(42, 26, 16, 0.25)';
    ctx.fillRect(0, y, 512, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaPizza(semilla = 1, cantidadPepperoni = 16) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256;
  const cy = 256;

  const gBorde = ctx.createRadialGradient(cx, cy, 195, cx, cy, 256);
  gBorde.addColorStop(0, '#e2a34f');
  gBorde.addColorStop(0.65, '#cf8836');
  gBorde.addColorStop(1, '#a96221');
  ctx.fillStyle = gBorde;
  ctx.beginPath();
  ctx.arc(cx, cy, 256, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c83a27';
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.fill();

  const gQueso = ctx.createRadialGradient(cx, cy, 20, cx, cy, 214);
  gQueso.addColorStop(0, '#fae078');
  gQueso.addColorStop(0.85, '#f2c952');
  gQueso.addColorStop(1, '#e6b23d');
  ctx.fillStyle = gQueso;
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 0, Math.PI * 2);
  ctx.fill();

  let s = 3137 * semilla;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < cantidadPepperoni; i++) {
    const ang = (i / cantidadPepperoni) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const dist = i < cantidadPepperoni * 0.35 ? 45 + rand() * 55 : 115 + rand() * 72;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    const r = 18 + rand() * 6;
    ctx.fillStyle = '#a82319';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c93828';
    ctx.beginPath();
    ctx.arc(px - 2, py - 2, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.4;
    const dist = 55 + (i % 2) * 85;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = '#3c8036';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Líneas de corte de las 8 rebanadas
  ctx.strokeStyle = 'rgba(120, 46, 16, 0.34)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(a) * 232, cy - Math.sin(a) * 232);
    ctx.lineTo(cx + Math.cos(a) * 232, cy + Math.sin(a) * 232);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Caja de pizza con bisagra lateral (nunca tapa personajes ni cámara) + pizza 3D a escala exacta:
 * Mediana 30 cm => radio 0.60 u | Familiar 45 cm => radio 0.90 u (exactamente 1.5× ancho, 2.25× área)
 */
function crearCajaConPizza({ radioPizza, tituloTapa = 'MEDIANA', medidaTapa = '30 cm', semilla = 1, pepperonis = 14, ladoBisagra = 'izq' }) {
  const grupo = new THREE.Group();
  const ladoCaja = radioPizza * 2.12;
  const altoCaja = 0.14;
  const matCarton = new THREE.MeshStandardMaterial({ color: 0xdfb98a, roughness: 0.88 });
  const matCartonInt = new THREE.MeshStandardMaterial({ color: 0xe8cca4, roughness: 0.92 });

  const baseCaja = new THREE.Mesh(new THREE.BoxGeometry(ladoCaja, 0.03, ladoCaja), matCartonInt);
  baseCaja.position.y = 0.015;
  baseCaja.castShadow = true;
  baseCaja.receiveShadow = true;
  grupo.add(baseCaja);

  const gp = 0.025;
  const pFrente = new THREE.Mesh(new THREE.BoxGeometry(ladoCaja, altoCaja, gp), matCarton);
  pFrente.position.set(0, altoCaja * 0.5, ladoCaja * 0.5 - gp * 0.5);
  const pAtras = new THREE.Mesh(new THREE.BoxGeometry(ladoCaja, altoCaja, gp), matCarton);
  pAtras.position.set(0, altoCaja * 0.5, -ladoCaja * 0.5 + gp * 0.5);
  const pIzq = new THREE.Mesh(new THREE.BoxGeometry(gp, altoCaja, ladoCaja), matCarton);
  pIzq.position.set(-ladoCaja * 0.5 + gp * 0.5, altoCaja * 0.5, 0);
  const pDer = new THREE.Mesh(new THREE.BoxGeometry(gp, altoCaja, ladoCaja), matCarton);
  pDer.position.set(ladoCaja * 0.5 - gp * 0.5, altoCaja * 0.5, 0);
  [pFrente, pAtras, pIzq, pDer].forEach((p) => { p.castShadow = true; p.receiveShadow = true; grupo.add(p); });

  const texPizza = crearTexturaPizza(semilla, pepperonis);
  const pizza = new THREE.Group();
  const disco = new THREE.Mesh(
    new THREE.CylinderGeometry(radioPizza, radioPizza * 0.98, 0.055, 48),
    [
      new THREE.MeshStandardMaterial({ color: 0xc98234, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ map: texPizza, roughness: 0.62 }),
      new THREE.MeshStandardMaterial({ color: 0xb67736, roughness: 0.9 }),
    ],
  );
  disco.position.y = 0.058;
  disco.castShadow = true;
  disco.receiveShadow = true;
  const bordeTorus = new THREE.Mesh(
    new THREE.TorusGeometry(radioPizza * 0.93, 0.045, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xd9923f, roughness: 0.82 }),
  );
  bordeTorus.rotation.x = Math.PI / 2;
  bordeTorus.position.y = 0.078;
  bordeTorus.castShadow = true;
  pizza.add(disco, bordeTorus);
  grupo.add(pizza);

  // Tapa articulada con bisagra lateral hacia afuera
  const signo = ladoBisagra === 'der' ? 1 : -1;
  const bisagra = new THREE.Group();
  bisagra.position.set(signo * ladoCaja * 0.5, altoCaja, 0);

  const cTapa = document.createElement('canvas');
  cTapa.width = 256;
  cTapa.height = 256;
  const ctx = cTapa.getContext('2d');
  ctx.fillStyle = '#e4c195';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#b93424';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 224, 224);
  ctx.fillStyle = '#b93424';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(tituloTapa, 128, 106);
  ctx.fillStyle = '#14312F';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText(medidaTapa, 128, 174);
  const texTapa = new THREE.CanvasTexture(cTapa);
  texTapa.colorSpace = THREE.SRGBColorSpace;

  const tapa = new THREE.Mesh(
    new THREE.BoxGeometry(ladoCaja + 0.02, 0.026, ladoCaja + 0.02),
    [
      matCarton, matCarton,
      new THREE.MeshStandardMaterial({ map: texTapa, roughness: 0.86 }),
      matCartonInt, matCarton, matCarton,
    ],
  );
  tapa.position.set(-signo * ladoCaja * 0.5, 0.013, 0);
  tapa.castShadow = true;
  tapa.receiveShadow = true;
  bisagra.add(tapa);
  grupo.add(bisagra);

  return {
    grupo,
    bisagra,
    pizza,
    ladoCaja,
    abrir(fraccion) {
      bisagra.rotation.z = -signo * THREE.MathUtils.clamp(fraccion, 0, 1) * 2.96;
    },
  };
}

function construirPizzeriaContinua() {
  const mundo = new THREE.Group();

  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: crearTexturaSuelo(), roughness: 0.92 }),
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  mundo.add(suelo);

  const pared = new THREE.Mesh(
    new THREE.BoxGeometry(22, 7.5, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xf0dec2, roughness: 0.92 }),
  );
  pared.position.set(0, 3.75, -4.6);
  pared.receiveShadow = true;
  mundo.add(pared);

  const zocalo = new THREE.Mesh(
    new THREE.BoxGeometry(22.1, 1.5, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xb45c3d, roughness: 0.88 }),
  );
  zocalo.position.set(0, 0.75, -4.6);
  mundo.add(zocalo);

  for (let i = -5; i <= 5; i++) {
    const franja = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.12, 1.6),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xc43526 : 0xf7efe0, roughness: 0.8 }),
    );
    franja.position.set(i * 0.95, 4.15, -3.7);
    franja.rotation.x = 0.34;
    franja.castShadow = true;
    mundo.add(franja);
  }

  const marcoVentana = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.1, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x3a261a, roughness: 0.8 }),
  );
  marcoVentana.position.set(0, 2.75, -4.32);
  const cristalVentana = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffb85c, emissiveIntensity: 0.45 }),
  );
  cristalVentana.position.set(0, 2.75, -4.24);
  mundo.add(marcoVentana, cristalVentana);

  [-4.5, 4.5].forEach((mx) => {
    const maceta = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.32, 0.7, 10),
      new THREE.MeshStandardMaterial({ color: 0xa64e32, roughness: 0.85, flatShading: true }),
    );
    maceta.position.set(mx, 0.35, -3.6);
    maceta.castShadow = true;
    const planta = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.75, 1),
      new THREE.MeshStandardMaterial({ color: 0x4f7f38, roughness: 0.85, flatShading: true }),
    );
    planta.position.set(mx, 1.25, -3.6);
    planta.castShadow = true;
    mundo.add(maceta, planta);
  });

  // Mesa de madera permanente
  const tablero = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.14, 3.15),
    new THREE.MeshStandardMaterial({ map: crearTexturaMaderaMesa(), roughness: 0.78 }),
  );
  tablero.position.set(0, Y_MESA - 0.07, 0);
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  mundo.add(tablero);

  const matPata = new THREE.MeshStandardMaterial({ color: 0x352216, roughness: 0.85 });
  [[-2.45, -1.3], [2.45, -1.3], [-2.45, 1.3], [2.45, 1.3]].forEach(([px, pz]) => {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.16, Y_MESA - 0.1, 0.16), matPata);
    pata.position.set(px, (Y_MESA - 0.1) * 0.5, pz);
    pata.castShadow = true;
    mundo.add(pata);
  });

  const matVaso = new THREE.MeshStandardMaterial({ color: 0xd94330, roughness: 0.45 });
  [[-2.35, 1.15], [2.35, 1.15]].forEach(([vx, vz]) => {
    const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.28, 14), matVaso);
    vaso.position.set(vx, Y_MESA + 0.14, vz);
    vaso.castShadow = true;
    mundo.add(vaso);
  });
  const salero = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.065, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.4 }),
  );
  salero.position.set(-0.18, Y_MESA + 0.09, 1.28);
  salero.castShadow = true;
  mundo.add(salero);

  // 3 cajas a escala real: 2 medianas (30 cm, r=0.60) a la izq + 1 familiar (45 cm, r=0.90) a la der
  const caja30A = crearCajaConPizza({ radioPizza: 0.60, tituloTapa: 'MEDIANA', medidaTapa: '30 cm', semilla: 2, pepperonis: 13, ladoBisagra: 'izq' });
  caja30A.grupo.position.set(-1.15, Y_MESA, -0.70);

  const caja30B = crearCajaConPizza({ radioPizza: 0.60, tituloTapa: 'MEDIANA', medidaTapa: '30 cm', semilla: 5, pepperonis: 13, ladoBisagra: 'izq' });
  caja30B.grupo.position.set(-1.15, Y_MESA, 0.70);

  const caja45 = crearCajaConPizza({ radioPizza: 0.90, tituloTapa: 'FAMILIAR', medidaTapa: '45 cm', semilla: 9, pepperonis: 24, ladoBisagra: 'der' });
  caja45.grupo.position.set(0.95, Y_MESA, 0.0);

  mundo.add(caja30A.grupo, caja30B.grupo, caja45.grupo);

  return { mundo, caja30A, caja30B, caja45 };
}

const { mundo, caja30A, caja30B, caja45 } = construirPizzeriaContinua();
base.escena.add(mundo, amiga.grupo, protagonista.grupo);

// Posiciones FIJAS permanentes (Regla de 180°: Izq=Amiga 2 medianas, Der=Protagonista 1 familiar)
amiga.grupo.position.set(-1.35, 0, -2.05);
protagonista.grupo.position.set(1.25, 0, -2.05);

// Coordenadas 3D exactas de los centros sobre las pizzas
const Y_GEO = Y_MESA + 0.11;
const C_30A = new THREE.Vector3(-1.15, Y_GEO, -0.70);
const C_30B = new THREE.Vector3(-1.15, Y_GEO, 0.70);
const C_45 = new THREE.Vector3(0.95, Y_GEO, 0.0);
const R_30 = 0.60;
const R_45 = 0.90;
const R_EQ_2X30 = Math.sqrt(2 * R_30 * R_30); // √2 × 0.60 = 0.848528 u (exacto!)

const easeInCubic = (x) => x * x * x;

function popEscala(t, tIni, dur = 0.28) {
  return Math.max(0, progresoTramo(t, tIni, tIni + dur, easing.easeOutBack));
}

function dibujarSubtituloKaraoke(idBeat, tLocal) {
  const ancla = ANCLAS[idBeat];
  if (!ancla || !ancla.palabras || !ancla.palabras.length) return;
  const pals = ancla.palabras;
  const TAM_BLOQUE = 5;

  let idxGlobal = -1;
  for (let i = 0; i < pals.length; i++) {
    if (tLocal >= pals[i].t0 && tLocal <= pals[i].t1 + 0.14) {
      idxGlobal = i;
      break;
    }
  }
  if (idxGlobal === -1) {
    for (let i = pals.length - 1; i >= 0; i--) {
      if (tLocal >= pals[i].t0) {
        idxGlobal = i;
        break;
      }
    }
  }
  if (idxGlobal < 0 || tLocal > (ancla.vozFin ?? ancla.duracion) + 0.25) return;

  const numBloque = Math.floor(idxGlobal / TAM_BLOQUE);
  const inicio = numBloque * TAM_BLOQUE;
  const bloque = pals.slice(inicio, inicio + TAM_BLOQUE);
  overlay.subtitulo(bloque.map((w) => w.txt), idxGlobal - inicio);
}

function situarCamara(camara, pos, obj, fov = 42, cenital = false) {
  camara.fov = fov;
  camara.updateProjectionMatrix();
  camara.position.set(pos[0], pos[1], pos[2]);
  if (cenital) {
    camara.up.set(0, 0, -1);
    camara.lookAt(obj[0], obj[1], obj[2]);
    camara.updateMatrixWorld(true);
    camara.up.set(0, 1, 0);
  } else {
    camara.up.set(0, 1, 0);
    camara.lookAt(obj[0], obj[1], obj[2]);
    camara.updateMatrixWorld(true);
  }
}

function lerpVec(a, b, f) {
  return [
    THREE.MathUtils.lerp(a[0], b[0], f),
    THREE.MathUtils.lerp(a[1], b[1], f),
    THREE.MathUtils.lerp(a[2], b[2], f),
  ];
}

// =========================================================================
// 3. LOS 7 BEATS EN 3 PLANOS SECUENCIA CONTINUOS (CERO CORTES TELETRANSPORTADOS)
// =========================================================================
const CAM_PORTADA_POS = [0.0, 3.65, 9.45];
const CAM_PORTADA_OBJ = [0.0, 1.42, -0.45];

const CAM_MESA_FRONT_POS = [0.0, 4.25, 7.65];
const CAM_MESA_FRONT_OBJ = [-0.08, 1.25, -0.15];

const CAM_IZQ_MED_POS = [-1.10, 3.75, 6.40];
const CAM_IZQ_MED_OBJ = [-0.85, 1.25, -0.10];

const CAM_CENITAL_POS = [-0.08, 11.4, 0.18];
const CAM_CENITAL_OBJ = [-0.08, Y_MESA, 0.12];

const CAM_CENITAL_FAM_POS = [0.70, 7.35, 0.14];
const CAM_CENITAL_FAM_OBJ = [0.70, Y_MESA, 0.02];

const CAM_BORDE_34_POS = [-0.55, 5.35, 4.45];
const CAM_BORDE_34_OBJ = [-0.15, Y_MESA + 0.05, 0.0];

const CAM_CINTA_45_POS = [0.65, 3.85, 5.95];
const CAM_CINTA_45_OBJ = [0.25, 1.25, -0.25];

const CAM_REACCION_POS = [-1.15, 2.55, 2.45];
const CAM_REACCION_OBJ = [-1.35, 1.48, -2.05];

// BEAT 01 — PLANO SECUENCIA 1A: Establecimiento + apertura física de cajas + "EL TAMAÑO SÍ IMPORTA"
const beat01 = {
  id: 'beat_01',
  duracion: 7.5,
  actualizar(ctx, t, p) {
    overlay.limpiar();
    overlay.marca('Geo', '3D');

    const fAbrir = progresoTramo(t, 0.9, 2.1, easing.easeOutCubic);
    caja30A.abrir(fAbrir);
    caja30B.abrir(fAbrir);
    caja45.abrir(fAbrir);

    amiga.grupo.rotation.y = 0.22;
    amiga.aplicarAnimacion(t < 3.6 ? 'emote-yes' : 'idle', t * 0.9, { bucle: true });
    protagonista.grupo.rotation.y = -0.22;
    protagonista.aplicarAnimacion(t > 1.8 ? 'interact-right' : 'emote-yes', t * 0.9, { bucle: true });

    const fCam = easing.easeInOutCubic(p);
    situarCamara(ctx.camara, lerpVec(CAM_PORTADA_POS, CAM_MESA_FRONT_POS, fCam), lerpVec(CAM_PORTADA_OBJ, CAM_MESA_FRONT_OBJ, fCam), 43);

    const escE = popEscala(t, 1.9, 0.3);
    overlay.etiqueta3D(new THREE.Vector3(-1.15, Y_GEO + 0.25, 0.0), '2 MEDIANAS', ctx.camara, { colorTexto: '#EEE26B', escala: escE * 0.78 });
    overlay.etiqueta3D(new THREE.Vector3(0.95, Y_GEO + 0.25, 0.0), '1 FAMILIAR', ctx.camara, { colorTexto: '#81F9DB', bordeCian: true, escala: escE * 0.84 });

    dibujarSubtituloKaraoke('beat_01', t);
  },
};

// BEAT 02 — PLANO SECUENCIA 1B: Dolly hacia la amiga "genio de las finanzas" + 2 cajas / 16 rebanadas
const beat02 = {
  id: 'beat_02',
  duracion: 6.2,
  actualizar(ctx, t, p) {
    overlay.limpiar();
    overlay.marca('Geo', '3D');
    caja30A.abrir(1);
    caja30B.abrir(1);
    caja45.abrir(1);

    amiga.grupo.rotation.y = 0.24;
    amiga.aplicarAnimacion('emote-yes', t * 1.15, { bucle: true });
    protagonista.grupo.rotation.y = -0.28;
    protagonista.aplicarAnimacion('emote-no', t * 0.8, { bucle: true });

    // Dolly suave ida y regreso al centro (100% continuo desde Beat 1)
    const pos = p < 0.52
      ? lerpVec(CAM_MESA_FRONT_POS, CAM_IZQ_MED_POS, easing.easeInOutCubic(p / 0.52))
      : lerpVec(CAM_IZQ_MED_POS, CAM_MESA_FRONT_POS, easing.easeInOutCubic((p - 0.52) / 0.48));
    const obj = p < 0.52
      ? lerpVec(CAM_MESA_FRONT_OBJ, CAM_IZQ_MED_OBJ, easing.easeInOutCubic(p / 0.52))
      : lerpVec(CAM_IZQ_MED_OBJ, CAM_MESA_FRONT_OBJ, easing.easeInOutCubic((p - 0.52) / 0.48));
    situarCamara(ctx.camara, pos, obj, 43);

    const fL = progresoTramo(t, 1.0, 2.0, easing.easeOutCubic);
    if (fL > 0.02) {
      overlay.linea3D(new THREE.Vector3(C_30A.x - R_30, Y_GEO, C_30A.z), new THREE.Vector3(C_30A.x - R_30 + R_30 * 2 * fL, Y_GEO, C_30A.z), ctx.camara, { color: '#EEE26B', grosor: 6 });
      overlay.linea3D(new THREE.Vector3(C_30B.x - R_30, Y_GEO, C_30B.z), new THREE.Vector3(C_30B.x - R_30 + R_30 * 2 * fL, Y_GEO, C_30B.z), ctx.camara, { color: '#EEE26B', grosor: 6 });
      overlay.etiqueta3D(C_30A, '30 cm', ctx.camara, { colorTexto: '#EEE26B', escala: fL * 0.80, offsetPx: [0, -28] });
      overlay.etiqueta3D(C_30B, '30 cm', ctx.camara, { colorTexto: '#EEE26B', escala: fL * 0.80, offsetPx: [0, 30] });
    }

    const escCard = popEscala(t, 1.8, 0.3);
    if (escCard > 0.02) {
      overlay.tarjetaFormula(
        360, 1020,
        `<span style="color:#EEE26B;font-size:36px">2 CAJAS · 16 REBANADAS</span>`,
        { escala: escCard * 0.86 },
      );
    }
    dibujarSubtituloKaraoke('beat_02', t);
  },
};

// BEAT 03 — PLANO SECUENCIA 2A: Grúa ascendente continua a vista cenital (superficie se multiplica)
const beat03 = {
  id: 'beat_03',
  duracion: 6.0,
  actualizar(ctx, t, p) {
    overlay.limpiar();
    overlay.marca('Geo', '3D');
    caja30A.abrir(1);
    caja30B.abrir(1);
    caja45.abrir(1);

    amiga.grupo.rotation.y = 0.2;
    amiga.aplicarAnimacion('idle', t, { bucle: true });
    protagonista.grupo.rotation.y = -0.2;
    protagonista.aplicarAnimacion('interact-right', t * 0.85, { bucle: true });

    const fGrua = easing.easeInOutCubic(p);
    const pos = lerpVec(CAM_MESA_FRONT_POS, CAM_CENITAL_POS, fGrua);
    pos[1] += Math.sin(fGrua * Math.PI) * 0.65;
    const obj = lerpVec(CAM_MESA_FRONT_OBJ, CAM_CENITAL_OBJ, fGrua);
    situarCamara(ctx.camara, pos, obj, THREE.MathUtils.lerp(43, 41, fGrua), fGrua > 0.94);

    const opArea = progresoTramo(t, 2.4, 4.0, easing.easeOutCubic);
    if (opArea > 0.02) {
      overlay.circulo3D(C_30A, R_30, ctx.camara, { relleno: '#EEE26B', opacidadRelleno: 0.32, colorBorde: '#EEE26B', grosorBorde: 4.5, opacidad: opArea });
      overlay.circulo3D(C_30B, R_30, ctx.camara, { relleno: '#EEE26B', opacidadRelleno: 0.32, colorBorde: '#EEE26B', grosorBorde: 4.5, opacidad: opArea });
      overlay.circulo3D(C_45, R_45, ctx.camara, { relleno: '#81F9DB', opacidadRelleno: 0.32, colorBorde: '#81F9DB', grosorBorde: 5, opacidad: opArea });
    }

    const escPill = popEscala(t, 3.0, 0.3);
    if (escPill > 0.02) {
      overlay.tarjetaFormula(
        360, 1020,
        `<span style="color:#EEE26B;font-size:32px">+50% ANCHO</span><span style="opacity:0.8">→</span><span style="color:#81F9DB;font-size:32px">×2.25 ÁREA</span>`,
        { escala: escPill * 0.90 },
      );
    }
    dibujarSubtituloKaraoke('beat_03', t);
  },
};

// BEAT 04 — PLANO SECUENCIA 2B (Cenital push-in): 2 medianas dentro de la familiar + anillo verde extra
const beat04 = {
  id: 'beat_04',
  duracion: 6.8,
  actualizar(ctx, t, p) {
    overlay.limpiar();
    overlay.marca('Geo', '3D');
    caja30A.abrir(1);
    caja30B.abrir(1);
    caja45.abrir(1);
    amiga.aplicarAnimacion('idle', t, { bucle: true });
    protagonista.aplicarAnimacion('emote-yes', t * 0.85, { bucle: true });

    // Push-in cenital continuo hacia la pizza familiar para ver el anillo extra en primer plano
    const fZoom = easing.easeInOutCubic(p);
    situarCamara(ctx.camara, lerpVec(CAM_CENITAL_POS, CAM_CENITAL_FAM_POS, fZoom), lerpVec(CAM_CENITAL_OBJ, CAM_CENITAL_FAM_OBJ, fZoom), 41, true);

    overlay.circulo3D(C_30A, R_30, ctx.camara, { relleno: '#EEE26B', opacidadRelleno: 0.26, colorBorde: '#EEE26B', grosorBorde: 4 });
    overlay.circulo3D(C_30B, R_30, ctx.camara, { relleno: '#EEE26B', opacidadRelleno: 0.26, colorBorde: '#EEE26B', grosorBorde: 4 });

    const opAnillo = progresoTramo(t, 1.8, 3.1, easing.easeOutCubic);
    // Círculo punteado = masa total de las 2 medianas juntas (r = 0.8485 u)
    overlay.circulo3D(C_45, R_EQ_2X30, ctx.camara, {
      relleno: '#EEE26B', opacidadRelleno: 0.22 * opAnillo, colorBorde: '#EEE26B', grosorBorde: 3.8, punteado: true, opacidad: opAnillo,
    });
    // Franja exterior verde menta = pizza extra que SOBRA alrededor
    const pulso = 0.72 + 0.16 * Math.sin(t * 6);
    overlay.anillo3D(C_45, R_EQ_2X30, R_45, ctx.camara, { relleno: '#82D595', opacidad: pulso * opAnillo });
    overlay.circulo3D(C_45, R_45, ctx.camara, { relleno: 'none', colorBorde: '#81F9DB', grosorBorde: 5.5 });

    overlay.etiqueta3D(C_45, '2 MEDIANAS', ctx.camara, { colorTexto: '#EEE26B', escala: opAnillo * 0.76 });

    const escCard = popEscala(t, 3.4, 0.3);
    if (escCard > 0.02) {
      overlay.tarjetaFormula(
        360, 1020,
        `<span style="color:#82D595;font-size:36px;font-weight:900">TODAVÍA SOBRA PIZZA</span>`,
        { escala: escCard * 0.88 },
      );
    }
    dibujarSubtituloKaraoke('beat_04', t);
  },
};

// BEAT 05 — PLANO SECUENCIA 2C (Cenital abriendo): 16 vs 18 rebanadas (+2 extra) + borde seco rojo vs verde
const beat05 = {
  id: 'beat_05',
  duracion: 6.5,
  actualizar(ctx, t, p) {
    overlay.limpiar();
    overlay.marca('Geo', '3D');
    caja30A.abrir(1);
    caja30B.abrir(1);
    caja45.abrir(1);
    amiga.aplicarAnimacion('emote-no', t * 0.9, { bucle: true });
    protagonista.aplicarAnimacion('emote-yes', t * 0.9, { bucle: true });

    // Descenso diagonal continuo a plano 3/4 de corteza (empalma perfecto con Beat 4 y Beat 6!)
    const fAbre = easing.easeInOutCubic(p);
    situarCamara(ctx.camara, lerpVec(CAM_CENITAL_FAM_POS, CAM_BORDE_34_POS, fAbre), lerpVec(CAM_CENITAL_FAM_OBJ, CAM_BORDE_34_OBJ, fAbre), THREE.MathUtils.lerp(41, 43, fAbre), fAbre < 0.06);

    // Anillos de borde seco (rojo pulsante en las 2 medianas vs verde limpio en la familiar)
    const opBorde = progresoTramo(t, 2.4, 3.6, easing.easeOutCubic);
    const pulso = 0.8 + 0.2 * Math.sin(t * 7);
    overlay.circulo3D(C_30A, R_30, ctx.camara, { relleno: '#EEE26B', opacidadRelleno: 0.14, colorBorde: opBorde > 0.1 ? '#ff5a47' : '#EEE26B', grosorBorde: 6.5, opacidad: pulso });
    overlay.circulo3D(C_30B, R_30, ctx.camara, { relleno: '#EEE26B', opacidadRelleno: 0.14, colorBorde: opBorde > 0.1 ? '#ff5a47' : '#EEE26B', grosorBorde: 6.5, opacidad: pulso });
    overlay.anillo3D(C_45, R_EQ_2X30, R_45, ctx.camara, { relleno: '#82D595', opacidad: 0.55 });
    overlay.circulo3D(C_45, R_45, ctx.camara, { relleno: 'none', colorBorde: '#82D595', grosorBorde: 7 });

    overlay.etiqueta3D(new THREE.Vector3(-1.15, Y_GEO, 0.0), '16 REBANADAS', ctx.camara, { colorTexto: '#EEE26B', escala: 0.72 });
    overlay.etiqueta3D(C_45, '18 REBANADAS', ctx.camara, { colorTexto: '#82D595', bordeCian: true, escala: 0.80 });

    const escCard = popEscala(t, 1.4, 0.3);
    if (escCard > 0.02) {
      overlay.tarjetaFormula(
        360, 1020,
        `<span style="color:#82D595;font-size:32px">+2 REBANADAS · MENOS BORDE</span>`,
        { escala: escCard * 0.86 },
      );
    }
    dibujarSubtituloKaraoke('beat_05', t);
  },
};

// BEAT 06 — PLANO SECUENCIA 3A (Descenso de grúa): Gag serio-absurdo midiendo 45 cm con cinta métrica!
const beat06 = {
  id: 'beat_06',
  duracion: 7.5,
  actualizar(ctx, t, p) {
    overlay.limpiar();
    overlay.marca('Geo', '3D');
    caja30A.abrir(1);
    caja30B.abrir(1);
    caja45.abrir(1);

    // Protagonista mide la pizza con total seriedad de ingeniero; amiga niega avergonzada!
    protagonista.grupo.rotation.y = -0.25;
    protagonista.aplicarAnimacion('interact-right', t * 1.05, { bucle: true });
    amiga.grupo.rotation.y = 0.35;
    amiga.aplicarAnimacion('emote-no', t * 0.95, { bucle: true });

    const fDesc = easing.easeInOutCubic(p);
    situarCamara(ctx.camara, lerpVec(CAM_BORDE_34_POS, CAM_CINTA_45_POS, fDesc), lerpVec(CAM_BORDE_34_OBJ, CAM_CINTA_45_OBJ, fDesc), 43, false);

    // Línea de cinta métrica 45 cm proyectada en vivo cruzando toda la familiar
    const fMide = progresoTramo(t, 1.0, 2.2, easing.easeOutCubic);
    if (fMide > 0.02) {
      const pIni = new THREE.Vector3(C_45.x - R_45, Y_GEO + 0.05, C_45.z);
      const pFin = pIni.clone().lerp(new THREE.Vector3(C_45.x + R_45, Y_GEO + 0.05, C_45.z), fMide);
      overlay.linea3D(pIni, pFin, ctx.camara, { color: '#F3E45E', grosor: 7.5, flechas: true, nodos: false });
      overlay.etiqueta3D(C_45, '45 cm', ctx.camara, { colorTexto: '#F3E45E', escala: fMide * 0.95, offsetPx: [0, -34] });
    }

    const escCard = popEscala(t, 2.2, 0.3);
    if (escCard > 0.02) {
      overlay.tarjetaFormula(
        360, 1020,
        `<span style="color:#82D595;font-size:30px">45 cm: FAMILIAR</span><span style="opacity:0.7">|</span><span style="color:#EEE26B;font-size:30px">40 cm: 2 MED</span>`,
        { escala: escCard * 0.88 },
      );
    }
    dibujarSubtituloKaraoke('beat_06', t);
  },
};

// BEAT 07 — PLANO SECUENCIA 3B: Amiga mirando con envidia la familiar + cierre loop a portada
const beat07 = {
  id: 'beat_07',
  duracion: 5.8,
  actualizar(ctx, t, p) {
    overlay.limpiar();
    overlay.marca('Geo', '3D');

    // En el último 1.2 s las 3 tapas se cierran suavemente para bucle perfecto al Beat 1
    const fCerrar = 1 - progresoTramo(p, 0.78, 0.96, easing.easeInOutCubic);
    caja30A.abrir(fCerrar);
    caja30B.abrir(fCerrar);
    caja45.abrir(fCerrar);

    // Gag visual final: la amiga gira lentamente hacia la derecha mirando con envidia la familiar!
    amiga.grupo.rotation.y = THREE.MathUtils.lerp(0.22, 0.95, progresoTramo(p, 0.1, 0.55, easing.easeInOutCubic));
    amiga.aplicarAnimacion('idle', t, { bucle: true });
    protagonista.grupo.rotation.y = -0.22;
    protagonista.aplicarAnimacion('emote-yes', t * 0.95, { bucle: true });

    // Dolly continuo desde CAM_CINTA_45 → plano cercano de la amiga → regreso exacto a CAM_PORTADA
    if (p < 0.46) {
      const f = easing.easeInOutCubic(p / 0.46);
      situarCamara(ctx.camara, lerpVec(CAM_CINTA_45_POS, CAM_REACCION_POS, f), lerpVec(CAM_CINTA_45_OBJ, CAM_REACCION_OBJ, f), THREE.MathUtils.lerp(43, 38, f));
    } else {
      const f = easing.easeInOutCubic((p - 0.46) / 0.54);
      situarCamara(ctx.camara, lerpVec(CAM_REACCION_POS, CAM_PORTADA_POS, f), lerpVec(CAM_REACCION_OBJ, CAM_PORTADA_OBJ, f), THREE.MathUtils.lerp(38, 43, f));
    }

    if (p < 0.74) {
      const esc = popEscala(t, 0.35, 0.28) * (1 - progresoTramo(p, 0.66, 0.74, easeInCubic));
      overlay.etiquetaPantalla(360, 1005, 'FAMILIAR GANA (+2 REBANADAS)', { colorTexto: '#82D595', bordeCian: true, escala: esc * 0.72 });
    } else {
      const escQ = popEscala(p, 0.80, 0.14);
      if (escQ > 0.02) {
        overlay.etiquetaPantalla(360, 470, '?', { colorTexto: '#EEE26B', escala: escQ * 1.18 });
      }
    }
    dibujarSubtituloKaraoke('beat_07', t);
  },
};

const beatsSincronizados = sincronizarBeatsConTiempos(
  [beat01, beat02, beat03, beat04, beat05, beat06, beat07],
  tiemposAudio,
  manifiesto,
);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, { fpsPorDefecto: 30 });
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
