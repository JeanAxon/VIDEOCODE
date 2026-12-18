// @libreria/personaje_cartoon_3d.js
// Personaje 3D determinista al estilo "2D en mundo 3D" (bridge de
// herramientas_externas/claude-animated-shorts/templates/bridge/):
// cuerpo y cabeza en Three.js (MeshToonMaterial + EdgesGeometry = contorno negro)
// + rostro/expresiones 2D pintados en canvas (textura billboard frente a la cabeza).
// Todo en español. 720x1280, 30 fps. Determinista: sin Math.random / Date.now /
// performance.now. Usa crearAleatorio (Mulberry32) de @motor/materiales.js.

import * as THREE from 'three';
import { crearAleatorio } from '@motor/materiales.js';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import { agregarTinta } from '@libreria/estudio3d/materiales3d.js';

const TINTA_NEGRO = 0x141414;       // contorno del personaje (plum oscuro, puente al estilo)
const TINTA_MUNDO = 0x0b0a0c;       // contorno del mundo 3D

export const COLORES_PIEL = {
  claro: 0xffe2c2,
  medio: 0xf5c9a0,
  oscura: 0xecd0b6,
};
export const COLORES_ROPA = {
  chaqueta: 0x357650,
  pantalon: 0x3d4440,
  vestido: 0x7b5ac9,
};

// ---------------------------------------------------------------------------
// Rostro 2D (canvas -> textura). Dibuja ojos, cejas y boca segun expresion.
// Todas las medidas en unidades de diseño 600 x 1000 (el bridge las usa igual).
// ---------------------------------------------------------------------------

function crearRostroCanvas({ expresion = 'neutral', look = 0, parpadeo = 0, brillo = false, seed = 1 }) {
  const w = 400, h = 520;
  const cx = w / 2, cy = h / 2;
  const rnd = crearAleatorio(seed);

  // u = unidad de diseño (1% del ancho de cabeza = 4 px en w=400)
  const u = 4;

  const tex = crearTexturaLienzo(w, h, (g) => {
    // Fondo transparente: la piel la aporta la esfera de la cabeza y el
    // plano del rostro solo dibuja cejas, ojos y boca (sin cuadrado piel).

    const skin = '#ffe2c2';
    const ink = '#241726';
    const mx = cx + 8 * u * (look || 0);
    const my = cy + 26 * u;

    // Cejas (más grandes y gruesas)
    const [dI, dO] = cejasDe(expresion);
    for (const side of [-1, 1]) {
      const x = cx + 10 * u * side;
      const ey = cy - 26 * u;
      g.beginPath();
      g.moveTo(x - 14 * u, ey + dI * u);
      g.lineTo(x + 14 * u, ey + dO * u);
      g.lineWidth = 7 * u;
      g.strokeStyle = ink;
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.stroke();
    }

    // Ojos (más grandes y de alto contraste)
    const lid = parpadeo > 0.9 ? 1 : parpadeo > 0.5 ? 0.5 : 0;
    for (const side of [-1, 1]) {
      const x = cx + 16 * u * side;
      const ey = cy;
      dibujarOjo(g, ojoDe(expresion, lid), x, ey, u, side, look || 0, skin, ink);
    }

    // Boca (más grande)
    dibujarBoca(g, bocaDe(expresion), mx, my, u);

    // Sonrojo leve (opcional, estilo bridge: sin sonrojo por defecto)
    if (brillo) {
      g.fillStyle = 'rgba(159, 212, 255, 0.35)';
      g.beginPath(); g.arc(cx + 52 * u, cy - 28 * u, 4 * u, 0, Math.PI * 2); g.fill();
    }
  });

  return tex;
}

function cejasDe(expresion) {
  const map = {
    neutral: [0, -1], stern: [3, -2], grin: [-3, -3], laugh: [-4, -4],
    whistle: [-2, -4], nervous: [-3, 2], shock: [-7, -6], relief: [-2, 1],
    relief_open: [-2, 1], dazed: [-3, 2], pained: [-3, 2], smile: [0, -1],
    smile_closed: [0, -1], lick: [0, -1],
  };
  return map[expresion] ?? map.neutral;
}

function ojoDe(expresion, lid) {
  const map = {
    neutral: 'dot', stern: 'lid', grin: 'happy', laugh: 'squeeze',
    whistle: 'dash', nervous: 'small', shock: 'shock', relief: 'happy',
    relief_open: 'happy', dazed: 'spiral', pained: 'squeeze', smile: 'dot',
    smile_closed: 'happy', lick: 'dot',
  };
  let k = map[expresion] ?? 'lid';
  if (lid >= 1 && k !== 'happy' && k !== 'squeeze' && k !== 'spiral') k = 'dash';
  else if (lid > 0) k = mitadParpado(k);
  return k;
}

function mitadParpado(k) {
  const m = { dot: 'lid', small: 'lid', lid: 'slit', shock: 'shockHalf', shockHalf: 'shockHalf' };
  return m[k] ?? 'lid';
}

function bocaDe(expresion) {
  const map = {
    neutral: 'dash', stern: 'frown', grin: 'grin', laugh: 'laugh',
    whistle: 'o', nervous: 'wave', shock: 'O', relief: 'smileWide',
    relief_open: 'grin', dazed: 'wave', pained: 'teeth', smile: 'smirk',
    smile_closed: 'smile', lick: 'lick',
  };
  return map[expresion] ?? 'dash';
}

function dibujarOjo(g, kind, x, ey, u, side, look, skin, ink) {
  const lx = x + look * 3 * u;
  const lw = 3.8 * u;
  switch (kind) {
    case 'dot': g.fillStyle = ink; g.beginPath(); g.ellipse(lx, ey, 4.8 * u, 6.8 * u, 0, 0, Math.PI * 2); g.fill(); break;
    case 'small': g.fillStyle = ink; g.beginPath(); g.ellipse(lx, ey, 3.8 * u, 5.4 * u, 0, 0, Math.PI * 2); g.fill(); break;
    case 'lid':
      g.fillStyle = ink; g.beginPath(); g.ellipse(lx, ey - u, 7 * u, 6 * u, 0, 0, Math.PI); g.fill();
      g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 9 * u, ey - u); g.lineTo(x + 9 * u, ey - u); g.stroke();
      break;
    case 'slit': g.fillStyle = ink; g.beginPath(); g.ellipse(lx, ey, 7 * u, 2.6 * u, 0, 0, Math.PI); g.fill(); break;
    case 'happy':
      g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.ellipse(x, ey + 3 * u, 8 * u, 6 * u, 200 * Math.PI / 180, 340 * Math.PI / 180, false); g.stroke();
      break;
    case 'dash':
      g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 8.5 * u, ey); g.lineTo(x + 8.5 * u, ey); g.stroke();
      break;
    case 'squeeze':
      g.strokeStyle = ink; g.lineWidth = lw; g.beginPath();
      g.moveTo(x + 6 * u * side, ey - 5 * u); g.lineTo(x - 6 * u * side, ey); g.lineTo(x + 6 * u * side, ey + 5 * u); g.stroke();
      break;
    case 'shock': case 'shockHalf':
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, ey, 11 * u, 11 * u, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ink; g.lineWidth = 2.6 * u; g.beginPath(); g.ellipse(x, ey, 11 * u, 11 * u, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u, 0, Math.PI * 2); g.fill();
      if (kind === 'shockHalf') {
        g.fillStyle = skin; g.beginPath(); g.ellipse(x, ey, 11 * u, 11 * u, 180 * Math.PI / 180, 360 * Math.PI / 180, false); g.fill();
        g.strokeStyle = ink; g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(x - 11 * u, ey); g.lineTo(x + 11 * u, ey); g.stroke();
      }
      break;
    default:
      g.strokeStyle = ink; g.lineWidth = 2.4 * u; g.beginPath();
      for (let t = 1; t < 15; t++) {
        const px = x + Math.cos(t * 0.9) * t * 0.55 * u;
        const py = ey + Math.sin(t * 0.9) * t * 0.55 * u;
        if (t === 1) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
  }
}

function dibujarBoca(g, kind, mx, my, u, k = 1) {
  const mw = 5 * u;
  const ink = '#241726';
  const mouthDark = '#5a1e28';
  const tongue = '#e86e78';
  const white = '#ffffff';
  switch (kind) {
    case 'dash':
      g.strokeStyle = ink; g.lineWidth = mw; g.beginPath(); g.moveTo(mx - 8 * u * k, my); g.lineTo(mx + 8 * u * k, my - 1 * u); g.stroke();
      break;
    case 'frown':
      g.strokeStyle = ink; g.lineWidth = mw; g.beginPath(); g.ellipse(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200 * Math.PI / 180, 340 * Math.PI / 180, false); g.stroke();
      break;
    case 'smirk':
      g.strokeStyle = ink; g.lineWidth = mw; g.beginPath(); g.ellipse(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10 * Math.PI / 180, 150 * Math.PI / 180, false); g.stroke();
      break;
    case 'smile':
      g.strokeStyle = ink; g.lineWidth = mw; g.beginPath(); g.ellipse(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20 * Math.PI / 180, 160 * Math.PI / 180, false); g.stroke();
      break;
    case 'smileWide':
      g.strokeStyle = ink; g.lineWidth = mw; g.beginPath(); g.ellipse(mx, my - 4 * u, 11 * u * k, 6 * u, 15 * Math.PI / 180, 165 * Math.PI / 180, false); g.stroke();
      break;
    case 'grin':
      g.fillStyle = mouthDark; g.beginPath(); g.ellipse(mx, my - u, 12 * u * k, 8 * u, 0, 0, Math.PI); g.fill();
      g.strokeStyle = ink; g.lineWidth = 3 * u; g.beginPath(); g.ellipse(mx, my - u, 12 * u * k, 8 * u, 0, 0, Math.PI); g.stroke();
      break;
    case 'laugh':
      g.fillStyle = mouthDark; g.beginPath(); g.ellipse(mx, my, 16 * u * k, 11 * u, 0, 0, Math.PI); g.fill();
      g.strokeStyle = ink; g.lineWidth = 3 * u; g.beginPath(); g.ellipse(mx, my, 16 * u * k, 11 * u, 0, 0, Math.PI); g.stroke();
      g.fillStyle = tongue; g.beginPath(); g.ellipse(mx + 2 * u, my + 0.62 * 11 * u, 0.4 * 16 * u * k, 0.28 * 11 * u, 0, 0, Math.PI * 2); g.fill();
      break;
    case 'o':
      g.fillStyle = mouthDark; g.beginPath(); g.ellipse(mx + 4 * u, my, 3.5 * u, 4 * u, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ink; g.lineWidth = 2.8 * u; g.beginPath(); g.ellipse(mx + 4 * u, my, 3.5 * u, 4 * u, 0, 0, Math.PI * 2); g.stroke();
      break;
    case 'O':
      g.fillStyle = mouthDark; g.beginPath(); g.ellipse(mx, my + 2 * u, 9 * u * k, 11 * u, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ink; g.lineWidth = 3.2 * u; g.beginPath(); g.ellipse(mx, my + 2 * u, 9 * u * k, 11 * u, 0, 0, Math.PI * 2); g.stroke();
      break;
    case 'wave':
      g.strokeStyle = ink; g.lineWidth = 3 * u; g.beginPath();
      for (let i = 0; i <= 12; i++) {
        const px = mx - 9 * u * k + i * 1.5 * u * k;
        const py = my + 1.5 * u * Math.sin(i * 1.3);
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      break;
    case 'teeth':
      g.fillStyle = white; g.beginPath(); g.moveTo(mx - 12 * u * k, my - 4 * u); g.lineTo(mx + 12 * u * k, my - 4 * u); g.lineTo(mx + 11 * u * k, my + 4 * u); g.lineTo(mx - 11 * u * k, my + 4 * u); g.closePath(); g.fill();
      g.strokeStyle = ink; g.lineWidth = 3 * u; g.stroke();
      for (const j of [-1, 0, 1]) {
        g.strokeStyle = ink; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(mx + j * 6 * u * k, my - 4 * u); g.lineTo(mx + j * 6 * u * k, my + 4 * u); g.stroke();
      }
      break;
    case 'lick':
      g.strokeStyle = ink; g.lineWidth = mw; g.beginPath(); g.ellipse(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20 * Math.PI / 180, 160 * Math.PI / 180, false); g.stroke();
      g.fillStyle = tongue; g.beginPath(); g.ellipse(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, 0, 0, Math.PI * 2); g.fill();
      break;
  }
}

// ---------------------------------------------------------------------------
// Constructor del personaje 3D
// ---------------------------------------------------------------------------

export const POSES = {
  neutral: 'neutral',
  caminar: 'caminar',
  hablar: 'hablar',
  sorpresa: 'sorpresa',
  sentarse: 'sentarse',
};

/**
 * Crea un personaje 3D determinista con:
 * - cuerpo y cabeza (cajas toon) con contorno negro (EdgesGeometry)
 * - rostro 2D (canvas texture en plano billboard que mira a la camara)
 * - poses basicas reutilizables (neutral, caminar, hablar, sorpresa, sentarse)
 *
 * @param {Object} opciones
 * @param {string} [opciones.nombre='personaje']
 * @param {number} [opciones.semilla=1] semilla determinista para variaciones
 * @param {number} [opciones.escala=1]
 * @param {number} [opciones.colorPiel=0xffe2c2]
 * @param {number} [opciones.colorRopa=0xc99d6b]
 * @param {number} [opciones.altura=1.75] metros
 * @returns {Object} { grupo, cabeza, cuerpo, rostroMesh, posar, cambiarExpresion, ocultar, mostrar }
 */
export function crearPersonajeCartoon3D(opciones = {}) {
  const {
    nombre = 'personaje', semilla = 1, escala = 1,
    colorPiel = COLORES_PIEL.claro, colorRopa = COLORES_ROPA.chaqueta, altura = 1.75,
  } = opciones;
  const rnd = crearAleatorio(semilla);
  const seed = semilla;

  const grupo = new THREE.Group();
  grupo.name = nombre;

  // ---- Materiales toon ----
  const matPiel = new THREE.MeshToonMaterial({ color: colorPiel });
  const matRopa = new THREE.MeshToonMaterial({ color: colorRopa });
  const matContorno = new THREE.MeshBasicMaterial({ color: TINTA_NEGRO });

  // ---- Geometría cartoon (proporciones grandes y legibles) ----
  const h = altura * 0.29; // cabeza ~29% de la altura (unas 3,5 cabezas, §6.1 del plan)

  // Cabeza: esfera para look cartoon/bean-head
  const radioCabeza = h * 0.5;
  const geoCabeza = new THREE.SphereGeometry(radioCabeza, 24, 24);
  const cabeza = new THREE.Mesh(geoCabeza, matPiel);
  cabeza.name = `${nombre}_cabeza`;
  cabeza.position.y = altura * 0.82; // cabeza alta para dejar cuerpo debajo
  cabeza.castShadow = true; cabeza.receiveShadow = true;
  grupo.add(cabeza);

  // Cuerpo: cilindro para torso
  const torsoR = h * 0.55;
  const torsoH = altura * 0.34;
  const geoTorso = new THREE.CylinderGeometry(torsoR, torsoR * 0.92, torsoH, 20);
  const torso = new THREE.Mesh(geoTorso, matRopa);
  torso.name = `${nombre}_torso`;
  torso.position.y = altura * 0.52;
  torso.castShadow = true; torso.receiveShadow = true;
  grupo.add(torso);

  // Piernas y brazos con pivote en la articulación (cadera/hombro): la malla
  // cuelga del pivote y el posar rota el pivote (balanceo real, pies plantados).
  const piernaR = h * 0.28;
  const piernaH = altura * 0.42;
  const brazoR = h * 0.18;
  const brazoH = altura * 0.32;
  const matZapato = new THREE.MeshToonMaterial({ color: 0x33291f });

  function crearMiembro(nombreMiembro, radio, largo, material, posicionArticulacion, esBrazo) {
    const pivote = new THREE.Group();
    pivote.name = `${nombreMiembro}_pivote`;
    pivote.position.set(...posicionArticulacion);
    const malla = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio * 0.88, largo, 14), material);
    malla.name = nombreMiembro;
    malla.position.y = -largo / 2;
    malla.castShadow = true; malla.receiveShadow = true;
    pivote.add(malla);
    if (esBrazo) {
      const mano = new THREE.Mesh(new THREE.SphereGeometry(radio * 1.3, 12, 10), matPiel);
      mano.name = `${nombreMiembro}_mano`;
      mano.position.y = -largo;
      mano.castShadow = true;
      malla.add(mano);
    } else {
      const zapato = new THREE.Mesh(new THREE.BoxGeometry(radio * 2.4, largo * 0.16, largo * 0.42), matZapato);
      zapato.name = `${nombreMiembro}_zapato`;
      zapato.position.set(0, -largo / 2 + largo * 0.08, radio * 0.9);
      zapato.castShadow = true;
      malla.add(zapato);
    }
    grupo.add(pivote);
    return pivote;
  }

  const piernaIzq = crearMiembro(`${nombre}_pierna_izq`, piernaR, piernaH, matRopa, [-h * 0.42, altura * 0.42, 0], false);
  const piernaDer = crearMiembro(`${nombre}_pierna_der`, piernaR, piernaH, matRopa, [h * 0.42, altura * 0.42, 0], false);
  const brazoIzq = crearMiembro(`${nombre}_brazo_izq`, brazoR, brazoH, matRopa, [-h * 0.72, altura * 0.66, 0], true);
  const brazoDer = crearMiembro(`${nombre}_brazo_der`, brazoR, brazoH, matRopa, [h * 0.72, altura * 0.66, 0], true);

  // ---- Contorno negro (EdgesGeometry) sobre cabeza y torso ----
  const crearContorno = (mesh, color = TINTA_NEGRO, grosor = 1.5) => {
    // Umbral de 35°: solo aristas vivas (bordes de cilindros), nunca la
    // faceta de esferas/cilindros (eso dibujaba un rayado sobre el cuerpo).
    const edges = new THREE.EdgesGeometry(mesh.geometry, 35);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color, linewidth: grosor }));
    line.name = `${mesh.name}_contorno`;
    line.renderOrder = 1;
    mesh.add(line);
    return line;
  };
  // La cabeza va con silueta (inverted-hull), no con aristas: las aristas de
  // una esfera dibujan costuras y meridianos sobre la cara.
  agregarTinta(cabeza, { color: TINTA_NEGRO, modo: 'silueta', grosor: 1.055, opacidad: 0.9 });
  crearContorno(torso);
  // Los miembros cuelgan de pivotes: el contorno va sobre su malla hija.
  for (const pivote of [piernaIzq, piernaDer, brazoIzq, brazoDer]) {
    crearContorno(pivote.children[0]);
  }

  // ---- Rostro 2D (canvas texture en plano billboard frente a la cabeza) ----
  // En una esfera, el frente está en z = radioCabeza. Rostro justo delante de la cara.
  const texRostro = crearRostroCanvas({ expresion: 'neutral', look: 0, parpadeo: 0, seed });
  const matRostro = new THREE.MeshBasicMaterial({ map: texRostro, transparent: true, depthWrite: false });
  // Casquete esférico conforme a la cabeza (mismo radio +0,008): un plano
  // flotante dibujaba un rectángulo recortado contra el fondo.
  const geoRostro = new THREE.SphereGeometry(radioCabeza + 0.008, 24, 18, Math.PI / 2 - 0.475, 0.95, 0.975, 0.95);
  const rostroMesh = new THREE.Mesh(geoRostro, matRostro);
  rostroMesh.name = `${nombre}_rostro`;
  rostroMesh.position.set(0, 0, 0); // el casquete ya nace centrado en la cabeza
  rostroMesh.renderOrder = 2;
  cabeza.add(rostroMesh); // hijo de la cabeza: sigue rotaciones y movimientos de la cabeza

  // Estado interno de animacion
  let expresionActual = 'neutral';
  let lookActual = 0;
  let parpadeoActual = 0;

  /**
   * Cambia la expresion del rostro (determinista, se actualiza en posar/actualizar).
   */
  function cambiarExpresion(expresion, { look = 0, parpadeo = 0 } = {}) {
    expresionActual = expresion;
    lookActual = look;
    parpadeoActual = parpadeo;
    const nueva = crearRostroCanvas({ expresion, look, parpadeo, seed });
    matRostro.map = nueva;
    matRostro.map.needsUpdate = true;
    texRostro.dispose();
  }

  /**
   * Aplica una pose al personaje segun el tipo y progreso [0..1] del beat.
   * Determinista: usa Math.sin con semilla fija, nunca Math.random.
   */
  function posar(tipo, progreso = 0) {
    const p = Math.max(0, Math.min(1, progreso));
    const t = progresoTramo(p, 0, 1, easing.easeInOutCubic);
    const fase = grupo.userData.fase ?? 0;
    grupo.userData.fase = fase;

    // Reset base (nueva geometría: cabeza en esfera, cuerpo/miembros cilíndricos)
    cabeza.rotation.set(0, 0, 0);
    cabeza.position.set(0, altura * 0.82, 0);
    torso.rotation.set(0, 0, 0);
    torso.position.set(0, altura * 0.52, 0);
    // Los pivotes descansan en su articulación (cadera/hombro).
    piernaIzq.rotation.set(0, 0, 0);
    piernaIzq.position.set(-h * 0.42, altura * 0.42, 0);
    piernaDer.rotation.set(0, 0, 0);
    piernaDer.position.set(h * 0.42, altura * 0.42, 0);
    brazoIzq.rotation.set(0, 0, 0);
    brazoIzq.position.set(-h * 0.72, altura * 0.66, 0);
    brazoDer.rotation.set(0, 0, 0);
    brazoDer.position.set(h * 0.72, altura * 0.66, 0);

    const dosPi = Math.PI * 2;
    const ciclo = (fase * dosPi) % dosPi; // ciclo de marcha determinista

    if (tipo === POSES.caminar) {
      // Ciclo de marcha: piernas en fase opuesta, brazos contra-fase
      const paso = 0.12 * altura;
      const angP = Math.sin(ciclo) * 0.25;
      piernaIzq.rotation.x = -angP;
      piernaDer.rotation.x = angP;
      piernaIzq.position.y = altura * 0.42 + Math.max(0, -Math.sin(ciclo)) * 0.03 * altura;
      piernaDer.position.y = altura * 0.42 + Math.max(0, Math.sin(ciclo)) * 0.03 * altura;
      brazoIzq.rotation.z = Math.sin(ciclo + Math.PI) * 0.15;
      brazoDer.rotation.z = Math.sin(ciclo) * 0.15;
      // desplazamiento horizontal del grupo (se aplica fuera por el beat)
      grupo.position.x += Math.sin(ciclo) * 0.008 * escala;
    } else if (tipo === POSES.hablar) {
      // Mandibula abre/cierra sincronizada al progreso del silencio/voz
      const abre = Math.sin(t * Math.PI) * 0.08 * h;
      cabeza.rotation.x = abre * 0.4;
      cabeza.position.y = altura * 0.78 + abre * 0.15;
      // parpadeo periodico determinista
      const parp = (Math.sin(fase * 6) > 0.85) ? 1 : 0;
      if (parp !== parpadeoActual) cambiarExpresion(expresionActual, { look: lookActual, parpadeo: parp });
    } else if (tipo === POSES.sorpresa) {
      const asombro = Math.sin(t * Math.PI) * 0.12;
      cabeza.rotation.z = asombro * 0.3;
      cabeza.position.y = altura * 0.78 + asombro * 0.1;
    } else if (tipo === POSES.sentarse) {
      // Sentado: el torso baja y los muslos rotan desde la cadera hacia
      // adelante (piernas completas hacia el frente, como en el scooter).
      const sentar = t;
      torso.position.y = altura * 0.52 - sentar * altura * 0.18;
      piernaIzq.position.set(-h * 0.3, altura * 0.32, h * 0.35);
      piernaDer.position.set(h * 0.3, altura * 0.32, h * 0.35);
      piernaIzq.rotation.x = -sentar * 1.35;
      piernaDer.rotation.x = -sentar * 1.35;
    }
    // neutral: queda en reset base

    // Rostro: actualizar texto canvas si hubo cambio de expresion/look/parpadeo
    // (se llama desde actualizar() del beat con la expresion deseada)
  }

  /**
   * Actualiza el rostro segun expresion actual (llamar cada frame del beat).
   */
  function actualizarRostro() {
    const tex = crearRostroCanvas({ expresion: expresionActual, look: lookActual, parpadeo: parpadeoActual, seed });
    matRostro.map = tex;
    matRostro.map.needsUpdate = true;
    texRostro.dispose();
  }

  function ocultar() { grupo.visible = false; }
  function mostrar() { grupo.visible = true; }

  return {
    grupo, cabeza, cuerpo: torso, rostroMesh,
    piernaIzq, piernaDer, brazoIzq, brazoDer,
    posar, cambiarExpresion, actualizarRostro, ocultar, mostrar,
  };
}
