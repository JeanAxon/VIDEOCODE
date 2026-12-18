// utileria/personajesFieles.js
// Personajes caricaturescos 2D en espacio 3D de alta resolución (512x680),
// replicando exactamente proporciones, vestuario, expresiones y accesorios
// de la referencia: Constructor (gorra roja, overol con parche, billetera vacía,
// mazo, silla plegable nocturna), Rival (copete, saco/chaleco crema, corbata, rama)
// y extras del pueblo (papá, niña con globo, público).

import * as THREE from 'three';

const TINTA = '#201624';

function dibujarRostro(g, exp, parp, cx, cy, u, mirada = 0) {
  const dx = 18 * u;
  const mx = mirada * 4.5 * u;
  const cerrado = parp > 0.85;

  // Cejas
  g.strokeStyle = TINTA;
  g.lineWidth = 4.6 * u;
  g.lineCap = 'round';
  for (const lado of [-1, 1]) {
    const x = cx + lado * dx;
    const ey = cy - 16 * u;
    let yi = 0, yo = 0;
    if (exp === 'malvado' || exp === 'esfuerzo' || exp === 'determinado') { yi = 5.5 * u; yo = -3.5 * u; }
    else if (exp === 'triste' || exp === 'panico' || exp === 'confundido' || exp === 'decepcion') { yi = -4 * u; yo = 4 * u; }
    else if (exp === 'risa' || exp === 'feliz' || exp === 'orgulloso' || exp === 'sorpresa') { yi = -6 * u; yo = -5 * u; }
    else if (exp === 'dormido') { yi = 2 * u; yo = 2 * u; }
    g.beginPath();
    g.moveTo(x - lado * 9 * u, ey + yi);
    g.lineTo(x + lado * 9 * u, ey + yo);
    g.stroke();
  }

  // Ojos
  for (const lado of [-1, 1]) {
    const x = cx + lado * dx;
    g.strokeStyle = TINTA;
    g.fillStyle = TINTA;
    g.lineWidth = 4.0 * u;
    if (cerrado || exp === 'dormido') {
      g.beginPath();
      g.arc(x, cy + 2 * u, 8 * u, 0.1 * Math.PI, 0.9 * Math.PI);
      g.stroke();
    } else if (exp === 'esfuerzo' || exp === 'risa') {
      g.beginPath();
      g.moveTo(x + lado * 7 * u, cy - 5.5 * u);
      g.lineTo(x - lado * 6 * u, cy);
      g.lineTo(x + lado * 7 * u, cy + 5.5 * u);
      g.stroke();
    } else if (exp === 'feliz' || exp === 'alivio') {
      g.beginPath();
      g.arc(x, cy + 3 * u, 8.5 * u, Math.PI * 1.12, Math.PI * 1.88);
      g.stroke();
    } else if (exp === 'panico' || exp === 'sorpresa') {
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(x, cy, 11.5 * u, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = TINTA;
      g.beginPath(); g.arc(x + mx, cy + u, 3.2 * u, 0, Math.PI * 2); g.fill();
    } else if (exp === 'decepcion' || exp === 'malvado' || exp === 'determinado' || exp === 'smug') {
      // Párpado horizontal superior exacto de S05B/C y S33C!
      g.fillStyle = TINTA;
      g.beginPath(); g.arc(x + mx, cy + 2.5 * u, 5.2 * u, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff5e6';
      g.fillRect(x - 11 * u, cy - 10 * u, 22 * u, 10 * u);
      g.beginPath(); g.moveTo(x - 10 * u, cy); g.lineTo(x + 10 * u, cy); g.stroke();
    } else {
      g.beginPath(); g.ellipse(x + mx, cy, 4.6 * u, 6.4 * u, 0, 0, Math.PI * 2); g.fill();
    }
  }

  // Boca
  const my = cy + 20 * u;
  g.strokeStyle = TINTA;
  g.lineWidth = 4.0 * u;
  g.lineJoin = 'round';
  if (exp === 'feliz' || exp === 'orgulloso' || exp === 'alivio') {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(cx, my - 3 * u, 14 * u, 0.06 * Math.PI, 0.94 * Math.PI);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (exp === 'risa') {
    g.fillStyle = '#5c1d28';
    g.beginPath();
    g.arc(cx, my - 3 * u, 16 * u, 0.05 * Math.PI, 0.95 * Math.PI);
    g.closePath();
    g.fill();
    g.fillStyle = '#f27885';
    g.beginPath(); g.ellipse(cx, my + 7 * u, 8 * u, 4 * u, 0, 0, Math.PI * 2); g.fill();
    g.stroke();
  } else if (exp === 'esfuerzo') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect(cx - 13 * u, my - 5 * u, 26 * u, 11 * u, 4 * u); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(cx - 13 * u, my + 0.5 * u); g.lineTo(cx + 13 * u, my + 0.5 * u); g.stroke();
  } else if (exp === 'panico') {
    // Boca ondulada de shock (exacta de S07C/S08A!)
    g.beginPath();
    for (let i = 0; i <= 8; i++) {
      const px = cx - 12 * u + i * 3 * u;
      const py = my + (i % 2 === 0 ? -3 * u : 3 * u);
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  } else if (exp === 'decepcion' || exp === 'determinado' || exp === 'triste') {
    g.beginPath();
    g.moveTo(cx - 9 * u, my + 2 * u);
    g.quadraticCurveTo(cx, my - 2 * u, cx + 9 * u, my + 2 * u);
    g.stroke();
  } else if (exp === 'smug' || exp === 'malvado') {
    g.beginPath();
    g.moveTo(cx - 10 * u, my + 1 * u);
    g.quadraticCurveTo(cx + 2 * u, my + 6 * u, cx + 12 * u, my - 4 * u);
    g.stroke();
  } else if (exp === 'dormido') {
    g.fillStyle = '#5c1d28';
    g.beginPath(); g.arc(cx + 2 * u, my + 1 * u, 5 * u, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (exp === 'confundido') {
    g.beginPath();
    g.moveTo(cx - 10 * u, my + 2 * u);
    g.bezierCurveTo(cx - 3 * u, my - 3 * u, cx + 4 * u, my + 5 * u, cx + 10 * u, my);
    g.stroke();
  } else {
    g.beginPath(); g.moveTo(cx - 9 * u, my); g.lineTo(cx + 9 * u, my); g.stroke();
  }
}

function dibujarBilleteraVacia(g, cx, cy, u) {
  // Billetera de cuero marrón abierta de par en par (exacta de S04B–S05C!)
  g.save();
  g.translate(cx, cy);
  g.fillStyle = '#6e3f1d';
  g.strokeStyle = TINTA;
  g.lineWidth = 4.5 * u;
  // Tapa trasera
  g.beginPath();
  g.roundRect(-56 * u, -24 * u, 112 * u, 48 * u, 6 * u);
  g.fill();
  g.stroke();
  // Interior oscuro vacío
  g.fillStyle = '#3d210d';
  g.fillRect(-48 * u, -16 * u, 96 * u, 32 * u);
  // Costuras amarillas
  g.strokeStyle = '#c99748';
  g.lineWidth = 2 * u;
  g.setLineDash([5 * u, 4 * u]);
  g.strokeRect(-51 * u, -19 * u, 102 * u, 38 * u);
  g.setLineDash([]);
  // Foto pequeña a la izquierda
  g.fillStyle = '#d8e4ec';
  g.fillRect(-42 * u, -12 * u, 24 * u, 24 * u);
  g.fillStyle = '#5a7082';
  g.fillRect(-38 * u, -4 * u, 16 * u, 12 * u);
  // Mitad derecha vacía con telaraña sutil
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = 1.5 * u;
  g.beginPath();
  g.moveTo(10 * u, -14 * u); g.lineTo(44 * u, 12 * u);
  g.moveTo(44 * u, -14 * u); g.lineTo(10 * u, 12 * u);
  g.stroke();
  g.restore();
}

function dibujarPersonajeCanvas(g, w, h, cfg) {
  const {
    rol = 'constructor',
    expresion = 'feliz',
    parpadeo = 0,
    mirada = 0,
    brazoIzqAng = 0.35,
    brazoDerAng = -0.35,
    piernaPaso = 0,
    prop = 'nada',
  } = cfg;

  g.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const u = w / 260;

  const cabY = h * 0.27;
  const cabRx = 45 * u;
  const cabRy = 43 * u;
  const torsoTop = cabY + cabRy - 4 * u;
  const torsoBot = h * 0.67;
  const piesY = h * 0.94;

  // Silla plegable detrás si está dormido (S12A!)
  if (prop === 'silla_plegable') {
    g.strokeStyle = '#6c7a89';
    g.lineWidth = 6 * u;
    g.beginPath();
    g.moveTo(cx - 42 * u, torsoTop + 5 * u); g.lineTo(cx - 34 * u, piesY);
    g.moveTo(cx + 42 * u, torsoTop + 5 * u); g.lineTo(cx + 34 * u, piesY);
    g.stroke();
    g.fillStyle = '#3b6ea5';
    g.strokeStyle = TINTA;
    g.lineWidth = 4 * u;
    g.beginPath();
    g.roundRect(cx - 44 * u, torsoTop + 12 * u, 88 * u, 58 * u, 8 * u);
    g.fill();
    g.stroke();
  }

  // Piernas stickman
  g.strokeStyle = TINTA;
  g.lineWidth = 8.5 * u;
  g.lineCap = 'round';
  const paso = Math.sin(piernaPaso) * 16 * u;
  g.beginPath();
  g.moveTo(cx - 14 * u, torsoBot - 3 * u);
  g.lineTo(cx - 16 * u - paso, piesY);
  g.moveTo(cx + 14 * u, torsoBot - 3 * u);
  g.lineTo(cx + 16 * u + paso, piesY);
  g.stroke();

  // Brazos
  const hY = torsoTop + 16 * u;
  const lB = 54 * u;
  const bxI = cx - 22 * u - Math.cos(brazoIzqAng) * lB;
  const byI = hY + Math.sin(brazoIzqAng) * lB;
  const bxD = cx + 22 * u + Math.cos(brazoDerAng) * lB;
  const byD = hY + Math.sin(brazoDerAng) * lB;
  g.lineWidth = 7.8 * u;
  g.beginPath();
  g.moveTo(cx - 20 * u, hY); g.lineTo(bxI, byI);
  g.moveTo(cx + 20 * u, hY); g.lineTo(bxD, byD);
  g.stroke();
  g.fillStyle = TINTA;
  g.beginPath();
  g.arc(bxI, byI, 5.5 * u, 0, Math.PI * 2);
  g.arc(bxD, byD, 5.5 * u, 0, Math.PI * 2);
  g.fill();

  // Torso / vestuario por rol
  g.lineWidth = 5.5 * u;
  g.strokeStyle = TINTA;
  if (rol === 'constructor') {
    g.fillStyle = '#f2b830';
    g.beginPath(); g.roundRect(cx - 28 * u, torsoTop, 56 * u, torsoBot - torsoTop, 20 * u); g.fill(); g.stroke();
    g.fillStyle = '#4a80a8';
    g.beginPath(); g.roundRect(cx - 26 * u, torsoTop + 26 * u, 52 * u, torsoBot - torsoTop - 24 * u, 14 * u); g.fill(); g.stroke();
    g.fillRect(cx - 19 * u, torsoTop + 2 * u, 9 * u, 28 * u); g.strokeRect(cx - 19 * u, torsoTop + 2 * u, 9 * u, 28 * u);
    g.fillRect(cx + 10 * u, torsoTop + 2 * u, 9 * u, 28 * u); g.strokeRect(cx + 10 * u, torsoTop + 2 * u, 9 * u, 28 * u);
    // Parche rojo a cuadros en el bolsillo del overol (detalle exacto de S04!)
    g.fillStyle = '#c92a2a';
    g.fillRect(cx - 8 * u, torsoTop + 34 * u, 16 * u, 16 * u);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.8 * u;
    g.strokeRect(cx - 8 * u, torsoTop + 34 * u, 16 * u, 16 * u);
    g.fillStyle = '#ffd55a';
    g.beginPath(); g.arc(cx - 14.5 * u, torsoTop + 30 * u, 3.6 * u, 0, Math.PI * 2); g.arc(cx + 14.5 * u, torsoTop + 30 * u, 3.6 * u, 0, Math.PI * 2); g.fill();
  } else if (rol === 'rival') {
    g.fillStyle = '#f2e5c6';
    g.beginPath(); g.roundRect(cx - 26 * u, torsoTop, 52 * u, torsoBot - torsoTop, 18 * u); g.fill(); g.stroke();
    g.fillStyle = '#d9c293';
    g.beginPath(); g.moveTo(cx - 14 * u, torsoTop + 2 * u); g.lineTo(cx, torsoTop + 34 * u); g.lineTo(cx + 14 * u, torsoTop + 2 * u); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#731d2c';
    g.beginPath(); g.moveTo(cx - 4.5 * u, torsoTop + 8 * u); g.lineTo(cx + 4.5 * u, torsoTop + 8 * u); g.lineTo(cx + 6.5 * u, torsoTop + 44 * u); g.lineTo(cx, torsoTop + 53 * u); g.lineTo(cx - 6.5 * u, torsoTop + 44 * u); g.closePath(); g.fill(); g.stroke();
  } else if (rol === 'papa') {
    g.fillStyle = '#36588c';
    g.beginPath(); g.roundRect(cx - 26 * u, torsoTop, 52 * u, torsoBot - torsoTop, 18 * u); g.fill(); g.stroke();
  } else {
    // Niña con vestido rojo de lunares blancos (exacto de S13–S14!)
    g.fillStyle = '#c92a2a';
    g.beginPath();
    g.moveTo(cx - 18 * u, torsoTop); g.lineTo(cx + 18 * u, torsoTop);
    g.lineTo(cx + 30 * u, torsoBot); g.lineTo(cx - 30 * u, torsoBot);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff';
    for (let dx = -14; dx <= 14; dx += 14) {
      for (let dy = 14; dy <= 52; dy += 16) {
        g.beginPath(); g.arc(cx + dx * u, torsoTop + dy * u, 3.2 * u, 0, Math.PI * 2); g.fill();
      }
    }
  }

  // Cabeza frijol con sombra suave
  g.fillStyle = '#fff5e6';
  g.strokeStyle = TINTA;
  g.lineWidth = 6 * u;
  g.beginPath(); g.ellipse(cx, cabY, cabRx, cabRy, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = 'rgba(175, 130, 100, 0.14)';
  g.beginPath(); g.ellipse(cx + 10 * u, cabY + 4 * u, cabRx * 0.78, cabRy * 0.85, 0, -Math.PI * 0.4, Math.PI * 0.55); g.fill();

  dibujarRostro(g, expresion, parpadeo, cx, cabY - 2 * u, u, mirada);

  // Gorra / cabello
  g.strokeStyle = TINTA;
  g.lineWidth = 5.5 * u;
  if (rol === 'constructor') {
    g.fillStyle = '#d93829';
    g.beginPath(); g.arc(cx, cabY - 18 * u, cabRx * 0.94, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#b3281b';
    g.beginPath(); g.ellipse(cx + 8 * u, cabY - 22 * u, cabRx * 0.96, 8.5 * u, -0.04, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (rol === 'rival') {
    g.fillStyle = '#2d1e17';
    g.beginPath();
    g.moveTo(cx - 42 * u, cabY - 20 * u);
    g.quadraticCurveTo(cx - 34 * u, cabY - 62 * u, cx + 8 * u, cabY - 56 * u);
    g.quadraticCurveTo(cx + 46 * u, cabY - 50 * u, cx + 41 * u, cabY - 18 * u);
    g.quadraticCurveTo(cx + 6 * u, cabY - 32 * u, cx - 42 * u, cabY - 20 * u);
    g.closePath(); g.fill(); g.stroke();
  } else if (rol === 'papa') {
    g.fillStyle = '#4a3122';
    g.beginPath(); g.arc(cx, cabY - 16 * u, cabRx * 0.96, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
  } else {
    g.fillStyle = '#5c3824';
    g.beginPath(); g.arc(cx, cabY - 14 * u, cabRx * 0.96, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); g.stroke();
  }

  // Accesorios en mano
  if (prop === 'mazo') {
    g.save();
    g.translate(bxD, byD);
    // Mango apuntando hacia afuera/arriba sin tapar el rostro
    g.rotate(brazoDerAng + 0.85);
    g.fillStyle = '#9c6638'; g.strokeStyle = TINTA; g.lineWidth = 4.5 * u;
    g.fillRect(-5 * u, -96 * u, 10 * u, 112 * u); g.strokeRect(-5 * u, -96 * u, 10 * u, 112 * u);
    g.fillStyle = '#4a5462';
    g.beginPath(); g.roundRect(-24 * u, -112 * u, 48 * u, 26 * u, 6 * u); g.fill(); g.stroke();
    g.restore();
  } else if (prop === 'mazo_reposo') {
    // Mazo vertical apoyado en el suelo a un lado (exacto de S10A–C!)
    g.fillStyle = '#9c6638'; g.strokeStyle = TINTA; g.lineWidth = 4.5 * u;
    g.fillRect(bxI - 5 * u, byI - 10 * u, 10 * u, piesY - byI + 10 * u);
    g.strokeRect(bxI - 5 * u, byI - 10 * u, 10 * u, piesY - byI + 10 * u);
    g.fillStyle = '#4a5462';
    g.beginPath(); g.roundRect(bxI - 20 * u, piesY - 18 * u, 40 * u, 22 * u, 5 * u); g.fill(); g.stroke();
  } else if (prop === 'billetera_abierta') {
    dibujarBilleteraVacia(g, cx, torsoTop + 44 * u, u);
  } else if (prop === 'rama' || prop === 'rama_rota') {
    g.strokeStyle = '#6e4727'; g.lineWidth = 7.5 * u; g.lineCap = 'round';
    if (prop === 'rama') {
      g.beginPath(); g.moveTo(bxI, byI); g.lineTo(bxD, byD); g.stroke();
    } else {
      const mx = (bxI + bxD) * 0.5, my = (byI + byD) * 0.5 + 14 * u;
      g.beginPath(); g.moveTo(bxI, byI); g.lineTo(mx - 6 * u, my); g.moveTo(bxD, byD); g.lineTo(mx + 6 * u, my); g.stroke();
      g.strokeStyle = '#ffe45e'; g.lineWidth = 4 * u;
      for (let k = 0; k < 5; k++) {
        const ang = -Math.PI * 0.8 + k * 0.4;
        g.beginPath(); g.moveTo(mx + Math.cos(ang) * 8 * u, my + Math.sin(ang) * 8 * u); g.lineTo(mx + Math.cos(ang) * 20 * u, my + Math.sin(ang) * 20 * u); g.stroke();
      }
    }
  }
}

export function crearPersonajeFiel({ rol = 'constructor', altura = 2.6, expresion = 'feliz', prop = 'nada' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const g = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const ancho = altura * (canvas.width / canvas.height);
  const geo = new THREE.PlaneGeometry(ancho, altura);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
  const malla = new THREE.Mesh(geo, mat);
  malla.position.y = altura * 0.5;
  malla.renderOrder = 4;

  const grupo = new THREE.Group();
  grupo.add(malla);

  let firmaAnt = '';
  function actualizar(estado = {}, camara = null) {
    const cfg = {
      rol,
      expresion: estado.expresion ?? expresion,
      parpadeo: estado.parpadeo ?? 0,
      mirada: estado.mirada ?? 0,
      brazoIzqAng: estado.brazoIzqAng ?? 0.35,
      brazoDerAng: estado.brazoDerAng ?? -0.35,
      piernaPaso: estado.piernaPaso ?? 0,
      prop: estado.prop ?? prop,
    };
    const firma = `${cfg.expresion}|${cfg.parpadeo > 0.85 ? 1 : 0}|${cfg.mirada.toFixed(1)}|${cfg.brazoIzqAng.toFixed(2)}|${cfg.brazoDerAng.toFixed(2)}|${cfg.piernaPaso.toFixed(2)}|${cfg.prop}`;
    if (firma !== firmaAnt) {
      firmaAnt = firma;
      dibujarPersonajeCanvas(g, canvas.width, canvas.height, cfg);
      tex.needsUpdate = true;
    }
    if (camara) {
      const pCam = new THREE.Vector3(); camara.getWorldPosition(pCam);
      const pObj = new THREE.Vector3(); grupo.getWorldPosition(pObj);
      grupo.rotation.y = Math.atan2(pCam.x - pObj.x, pCam.z - pObj.z);
    }
  }
  actualizar({});
  return { grupo, malla, actualizar };
}
