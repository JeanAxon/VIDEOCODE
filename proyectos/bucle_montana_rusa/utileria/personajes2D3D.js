// utileria/personajes2D3D.js
// Personajes caricaturescos 2D (cabeza frijol + extremidades de trazo + rostro expresivo)
// montados como tarjetas/billboards en el espacio 3D de Three.js, replicando el look
// del estilo "2D en mundo 3D" de forma 100% determinista (sin Math.random).

import * as THREE from 'three';

const TINTA = '#1b1420';

function dibujarOjos(g, expresion, parpadeo, cx, cy, u, mirada = 0) {
  const dx = 18 * u;
  const mx = mirada * 4 * u;
  const cerrado = parpadeo > 0.85;

  for (const lado of [-1, 1]) {
    const x = cx + lado * dx;
    g.strokeStyle = TINTA;
    g.fillStyle = TINTA;
    g.lineWidth = 4.2 * u;
    g.lineCap = 'round';

    if (cerrado && expresion !== 'esfuerzo' && expresion !== 'risa') {
      g.beginPath();
      g.moveTo(x - 9 * u, cy);
      g.lineTo(x + 9 * u, cy);
      g.stroke();
      continue;
    }

    if (expresion === 'esfuerzo' || expresion === 'risa') {
      // Ojos apretados > <
      g.beginPath();
      g.moveTo(x + lado * 7 * u, cy - 6 * u);
      g.lineTo(x - lado * 6 * u, cy);
      g.lineTo(x + lado * 7 * u, cy + 6 * u);
      g.stroke();
    } else if (expresion === 'feliz' || expresion === 'alivio' || expresion === 'orgulloso') {
      // Arcos felices ^ ^
      g.beginPath();
      g.arc(x, cy + 3 * u, 9 * u, Math.PI * 1.12, Math.PI * 1.88);
      g.stroke();
    } else if (expresion === 'panico' || expresion === 'sorpresa') {
      // Ojos blancos muy abiertos con pupila diminuta
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(x, cy, 12 * u, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = TINTA;
      g.beginPath();
      g.arc(x + mx, cy + u, 3.4 * u, 0, Math.PI * 2);
      g.fill();
    } else if (expresion === 'triste' || expresion === 'malvado') {
      // Ojos con párpado plano superior
      g.fillStyle = TINTA;
      g.beginPath();
      g.ellipse(x + mx, cy + 2 * u, 5.2 * u, 5.2 * u, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff3e2';
      g.fillRect(x - 10 * u, cy - 11 * u, 20 * u, 9 * u);
      g.beginPath();
      g.moveTo(x - 10 * u, cy - 2 * u);
      g.lineTo(x + 10 * u, cy - 2 * u);
      g.stroke();
    } else {
      // Puntos ovalados expresivos (neutral / confundido)
      g.beginPath();
      g.ellipse(x + mx, cy, 4.8 * u, 6.8 * u, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
}

function dibujarCejas(g, expresion, cx, cy, u) {
  const dx = 18 * u;
  const ey = cy - 16 * u;
  g.strokeStyle = TINTA;
  g.lineWidth = 5 * u;
  g.lineCap = 'round';

  for (const lado of [-1, 1]) {
    const x = cx + lado * dx;
    let yIn = 0;
    let yOut = 0;
    if (expresion === 'malvado' || expresion === 'esfuerzo') {
      yIn = 6 * u;
      yOut = -4 * u;
    } else if (expresion === 'triste' || expresion === 'panico' || expresion === 'confundido') {
      yIn = -5 * u;
      yOut = 4 * u;
    } else if (expresion === 'sorpresa' || expresion === 'risa' || expresion === 'feliz') {
      yIn = -6 * u;
      yOut = -5 * u;
    }
    g.beginPath();
    g.moveTo(x - lado * 9 * u, ey + yIn);
    g.lineTo(x + lado * 9 * u, ey + yOut);
    g.stroke();
  }
}

function dibujarBoca(g, expresion, cx, cy, u, habla = 0) {
  const my = cy + 20 * u;
  g.strokeStyle = TINTA;
  g.lineWidth = 4.2 * u;
  g.lineCap = 'round';
  g.lineJoin = 'round';

  if (expresion === 'feliz' || expresion === 'orgulloso' || expresion === 'alivio') {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(cx, my - 2 * u, 14 * u, 0.08 * Math.PI, 0.92 * Math.PI);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (expresion === 'risa') {
    g.fillStyle = '#5c1d28';
    g.beginPath();
    g.arc(cx, my - 2 * u, 16 * u, 0.05 * Math.PI, 0.95 * Math.PI);
    g.closePath();
    g.fill();
    g.fillStyle = '#f27885';
    g.beginPath();
    g.ellipse(cx, my + 8 * u, 8 * u, 4 * u, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else if (expresion === 'panico' || expresion === 'sorpresa') {
    g.fillStyle = '#4e1924';
    g.beginPath();
    g.ellipse(cx, my + 2 * u, 10 * u, 12 * u + habla * 3 * u, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else if (expresion === 'esfuerzo') {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(cx - 13 * u, my - 5 * u, 26 * u, 11 * u, 4 * u);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(cx - 13 * u, my + 0.5 * u);
    g.lineTo(cx + 13 * u, my + 0.5 * u);
    g.stroke();
  } else if (expresion === 'triste') {
    g.beginPath();
    g.arc(cx, my + 12 * u, 11 * u, Math.PI * 1.2, Math.PI * 1.8);
    g.stroke();
  } else if (expresion === 'malvado') {
    g.beginPath();
    g.moveTo(cx - 12 * u, my + 2 * u);
    g.quadraticCurveTo(cx + 2 * u, my + 7 * u, cx + 14 * u, my - 4 * u);
    g.stroke();
  } else if (expresion === 'confundido') {
    g.beginPath();
    g.moveTo(cx - 11 * u, my + 2 * u);
    g.bezierCurveTo(cx - 4 * u, my - 4 * u, cx + 4 * u, my + 6 * u, cx + 11 * u, my);
    g.stroke();
  } else {
    g.beginPath();
    g.moveTo(cx - 10 * u, my);
    g.quadraticCurveTo(cx, my + 5 * u + habla * 4 * u, cx + 10 * u, my);
    g.stroke();
  }
}

function dibujarPersonajeEnCanvas(g, w, h, cfg) {
  const {
    rol = 'constructor',
    expresion = 'feliz',
    parpadeo = 0,
    mirada = 0,
    fase = 0,
    brazoIzqAng = 0.25,
    brazoDerAng = -0.25,
    piernaPaso = 0,
    prop = 'nada',
  } = cfg;

  g.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const u = w / 260;

  // Coordenadas verticales del personaje
  const cabezaY = h * 0.28;
  const cabezaRx = 46 * u;
  const cabezaRy = 44 * u;
  const torsoTop = cabezaY + cabezaRy - 4 * u;
  const torsoBot = h * 0.68;
  const piesY = h * 0.94;

  // --- PIERNAS (trazo grueso tipo stickman cartoon) ---
  g.strokeStyle = TINTA;
  g.lineWidth = 9.5 * u;
  g.lineCap = 'round';
  const pasoX = Math.sin(piernaPaso) * 16 * u;
  g.beginPath();
  g.moveTo(cx - 14 * u, torsoBot - 4 * u);
  g.lineTo(cx - 16 * u - pasoX, piesY);
  g.moveTo(cx + 14 * u, torsoBot - 4 * u);
  g.lineTo(cx + 16 * u + pasoX, piesY);
  g.stroke();

  // --- BRAZOS ---
  const hombroY = torsoTop + 16 * u;
  const largoBrazo = 56 * u;
  const bIzqX = cx - 22 * u - Math.cos(brazoIzqAng) * largoBrazo;
  const bIzqY = hombroY + Math.sin(brazoIzqAng) * largoBrazo;
  const bDerX = cx + 22 * u + Math.cos(brazoDerAng) * largoBrazo;
  const bDerY = hombroY + Math.sin(brazoDerAng) * largoBrazo;

  g.strokeStyle = TINTA;
  g.lineWidth = 8.5 * u;
  g.beginPath();
  g.moveTo(cx - 20 * u, hombroY);
  g.lineTo(bIzqX, bIzqY);
  g.moveTo(cx + 20 * u, hombroY);
  g.lineTo(bDerX, bDerY);
  g.stroke();

  // Manos (puntos de tinta)
  g.fillStyle = TINTA;
  g.beginPath();
  g.arc(bIzqX, bIzqY, 6 * u, 0, Math.PI * 2);
  g.arc(bDerX, bDerY, 6 * u, 0, Math.PI * 2);
  g.fill();

  // --- TORSO / ATUENDO ---
  g.lineWidth = 6 * u;
  g.strokeStyle = TINTA;
  if (rol === 'constructor') {
    // Camisa mostaza + overol azul petróleo con botones dorados
    g.fillStyle = '#f2b830';
    g.beginPath();
    g.roundRect(cx - 28 * u, torsoTop, 56 * u, torsoBot - torsoTop, 22 * u);
    g.fill();
    g.stroke();

    // Overol
    g.fillStyle = '#3c7899';
    g.beginPath();
    g.roundRect(cx - 26 * u, torsoTop + 26 * u, 52 * u, torsoBot - torsoTop - 24 * u, 16 * u);
    g.fill();
    g.stroke();

    // Tirantes
    g.fillStyle = '#3c7899';
    g.fillRect(cx - 19 * u, torsoTop + 2 * u, 10 * u, 28 * u);
    g.strokeRect(cx - 19 * u, torsoTop + 2 * u, 10 * u, 28 * u);
    g.fillRect(cx + 9 * u, torsoTop + 2 * u, 10 * u, 28 * u);
    g.strokeRect(cx + 9 * u, torsoTop + 2 * u, 10 * u, 28 * u);

    // Botones latón
    g.fillStyle = '#ffd55a';
    g.beginPath();
    g.arc(cx - 14 * u, torsoTop + 30 * u, 4 * u, 0, Math.PI * 2);
    g.arc(cx + 14 * u, torsoTop + 30 * u, 4 * u, 0, Math.PI * 2);
    g.fill();
  } else {
    // Rival: saco crema/dorado + corbata borgoña elegante
    g.fillStyle = '#efe3c6';
    g.beginPath();
    g.roundRect(cx - 27 * u, torsoTop, 54 * u, torsoBot - torsoTop, 20 * u);
    g.fill();
    g.stroke();

    // Solapas
    g.fillStyle = '#d9c598';
    g.beginPath();
    g.moveTo(cx - 14 * u, torsoTop + 2 * u);
    g.lineTo(cx, torsoTop + 34 * u);
    g.lineTo(cx + 14 * u, torsoTop + 2 * u);
    g.closePath();
    g.fill();
    g.stroke();

    // Corbata borgoña
    g.fillStyle = '#8b1e3f';
    g.beginPath();
    g.moveTo(cx - 5 * u, torsoTop + 8 * u);
    g.lineTo(cx + 5 * u, torsoTop + 8 * u);
    g.lineTo(cx + 7 * u, torsoTop + 44 * u);
    g.lineTo(cx, torsoTop + 54 * u);
    g.lineTo(cx - 7 * u, torsoTop + 44 * u);
    g.closePath();
    g.fill();
    g.stroke();
  }

  // --- CABEZA FRIJOL ---
  g.fillStyle = '#fff3e2';
  g.strokeStyle = TINTA;
  g.lineWidth = 6.5 * u;
  g.beginPath();
  g.ellipse(cx, cabezaY, cabezaRx, cabezaRy, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  // Sombra sutil en borde derecho de la cabeza
  g.fillStyle = 'rgba(180, 140, 110, 0.16)';
  g.beginPath();
  g.ellipse(cx + 10 * u, cabezaY + 4 * u, cabezaRx * 0.78, cabezaRy * 0.85, 0, -Math.PI * 0.4, Math.PI * 0.55);
  g.fill();

  // Rostro
  dibujarCejas(g, expresion, cx, cabezaY - 4 * u, u);
  dibujarOjos(g, expresion, parpadeo, cx, cabezaY - 2 * u, u, mirada);
  dibujarBoca(g, expresion, cx, cabezaY - 2 * u, u, Math.abs(Math.sin(fase * 8)) * 0.5);

  // --- GORRA / CABELLO ---
  if (rol === 'constructor') {
    // Gorra rojo-bermellón con visera
    g.fillStyle = '#d93829';
    g.strokeStyle = TINTA;
    g.lineWidth = 6 * u;
    g.beginPath();
    g.arc(cx, cabezaY - 18 * u, cabezaRx * 0.94, Math.PI * 1.05, Math.PI * 1.95);
    g.closePath();
    g.fill();
    g.stroke();
    // Visera
    g.fillStyle = '#b3281b';
    g.beginPath();
    g.ellipse(cx + 10 * u, cabezaY - 22 * u, cabezaRx * 0.98, 9 * u, -0.05, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else {
    // Rival: copete elegante oscuro engominado
    g.fillStyle = '#2d1e17';
    g.strokeStyle = TINTA;
    g.lineWidth = 6 * u;
    g.beginPath();
    g.moveTo(cx - 42 * u, cabezaY - 22 * u);
    g.quadraticCurveTo(cx - 34 * u, cabezaY - 64 * u, cx + 8 * u, cabezaY - 58 * u);
    g.quadraticCurveTo(cx + 48 * u, cabezaY - 52 * u, cx + 42 * u, cabezaY - 20 * u);
    g.quadraticCurveTo(cx + 6 * u, cabezaY - 34 * u, cx - 42 * u, cabezaY - 22 * u);
    g.closePath();
    g.fill();
    g.stroke();
  }

  // --- PROPS EN MANO ---
  if (prop === 'mazo') {
    g.save();
    g.translate(bDerX, bDerY);
    g.rotate(brazoDerAng - 0.6);
    g.fillStyle = '#9c6638';
    g.strokeStyle = TINTA;
    g.lineWidth = 5 * u;
    g.fillRect(-5 * u, -95 * u, 10 * u, 110 * u);
    g.strokeRect(-5 * u, -95 * u, 10 * u, 110 * u);
    g.fillStyle = '#4e5866';
    g.beginPath();
    g.roundRect(-24 * u, -112 * u, 48 * u, 26 * u, 6 * u);
    g.fill();
    g.stroke();
    g.restore();
  } else if (prop === 'caja_vacia') {
    // Caja/billetera de madera vacía frente al pecho
    g.fillStyle = '#8a552f';
    g.strokeStyle = TINTA;
    g.lineWidth = 5.5 * u;
    g.beginPath();
    g.roundRect(cx - 46 * u, torsoTop + 26 * u, 92 * u, 44 * u, 6 * u);
    g.fill();
    g.stroke();
    g.fillStyle = '#4d2c15';
    g.fillRect(cx - 38 * u, torsoTop + 34 * u, 76 * u, 28 * u);
    // Etiqueta "$0"
    g.fillStyle = '#ffdf78';
    g.font = `900 ${Math.round(20 * u)}px Arial, sans-serif`;
    g.textAlign = 'center';
    g.fillText('$0', cx, torsoTop + 55 * u);
  } else if (prop === 'rama' || prop === 'rama_rota') {
    g.strokeStyle = '#6e4727';
    g.lineWidth = 8 * u;
    g.lineCap = 'round';
    if (prop === 'rama') {
      g.beginPath();
      g.moveTo(bIzqX, bIzqY);
      g.lineTo(bDerX, bDerY);
      g.stroke();
    } else {
      const midX = (bIzqX + bDerX) * 0.5;
      const midY = (bIzqY + bDerY) * 0.5 + 14 * u;
      g.beginPath();
      g.moveTo(bIzqX, bIzqY);
      g.lineTo(midX - 6 * u, midY);
      g.moveTo(bDerX, bDerY);
      g.lineTo(midX + 6 * u, midY);
      g.stroke();
      // Destello de quiebre
      g.strokeStyle = '#ffe45e';
      g.lineWidth = 4 * u;
      for (let k = 0; k < 5; k++) {
        const ang = -Math.PI * 0.8 + k * 0.4;
        g.beginPath();
        g.moveTo(midX + Math.cos(ang) * 8 * u, midY + Math.sin(ang) * 8 * u);
        g.lineTo(midX + Math.cos(ang) * 20 * u, midY + Math.sin(ang) * 20 * u);
        g.stroke();
      }
    }
  }
}

/**
 * Crea un personaje 2D caricaturesco montado en un plano 3D que mira hacia la cámara.
 */
export function crearPersonaje2D3D({
  rol = 'constructor',
  altura = 2.6,
  expresion = 'feliz',
  prop = 'nada',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const g = canvas.getContext('2d');

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.needsUpdate = true;

  const ancho = altura * (canvas.width / canvas.height);
  const geo = new THREE.PlaneGeometry(ancho, altura);
  const mat = new THREE.MeshBasicMaterial({
    map: textura,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
  });

  const malla = new THREE.Mesh(geo, mat);
  malla.position.y = altura * 0.5;
  malla.renderOrder = 3;

  const grupo = new THREE.Group();
  grupo.add(malla);

  let ultimaFirma = '';

  function actualizar(estado = {}, camara = null) {
    const cfg = {
      rol,
      expresion: estado.expresion ?? expresion,
      parpadeo: estado.parpadeo ?? 0,
      mirada: estado.mirada ?? 0,
      fase: estado.fase ?? 0,
      brazoIzqAng: estado.brazoIzqAng ?? 0.35,
      brazoDerAng: estado.brazoDerAng ?? -0.35,
      piernaPaso: estado.piernaPaso ?? 0,
      prop: estado.prop ?? prop,
    };

    const firma = `${cfg.expresion}|${cfg.parpadeo > 0.85 ? 1 : 0}|${cfg.mirada.toFixed(1)}|${cfg.brazoIzqAng.toFixed(2)}|${cfg.brazoDerAng.toFixed(2)}|${cfg.piernaPaso.toFixed(2)}|${cfg.prop}|${Math.floor(cfg.fase * 10)}`;
    if (firma !== ultimaFirma) {
      ultimaFirma = firma;
      dibujarPersonajeEnCanvas(g, canvas.width, canvas.height, cfg);
      textura.needsUpdate = true;
    }

    if (camara) {
      const posCam = new THREE.Vector3();
      camara.getWorldPosition(posCam);
      const posObj = new THREE.Vector3();
      grupo.getWorldPosition(posObj);
      grupo.rotation.y = Math.atan2(posCam.x - posObj.x, posCam.z - posObj.z);
    }
  }

  // Dibujo inicial inmediato
  actualizar({});

  function destruir() {
    textura.dispose();
    geo.dispose();
    mat.dispose();
  }

  return { grupo, malla, actualizar, destruir };
}
