import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import { hash01 } from '@libreria/papel2d/index.js';

/**
 * Paleta estricta del Plan Maestro para maqueta arquitectónica 3D + infografía 2D.
 */
export const PALETA_OBRA = {
  ladrillo: 0xC46B48,
  ladrilloClaro: 0xD47D59,
  ladrilloOscuro: 0xA85535,
  concreto: 0xB8BDC2,
  concretoFresco: 0x979FA7,
  concretoCorte: 0x858C94,
  concretoDucto: 0xD6DADF,
  acero: 0x5E6873,
  aceroGalvanizado: 0x9BA6B2,
  oxido: 0xB84A24,
  pvc: 0xE86A2C,
  agua: 0x3FA7E8,
  alerta: 0xE5392E,
  verde: 0x2E9E5B,
  sol: 0xFFD15C,
  cielo: 0xD8EBF5,
  tinta: 0x1C1F24,
  loteBase: 0xE7DEC8,
  loteBorde: 0xD3C6A8,
  pradoSuave: 0xAFD68E,
  pradoColina: 0xA0C990,
  pradoFondo: 0xB6D8AC,
  tronco: 0x997355,
  copaOscura: 0x80B666,
  copaMedia: 0x95C87B,
  copaClara: 0xABD892,
  arenaAcopio: 0xDCD3BE,
  maderaTarima: 0xB98B5A,
};

export const PALETA_HEX = {
  ladrillo: '#C46B48',
  concreto: '#B8BDC2',
  concretoCorte: '#858C94',
  concretoDucto: '#D6DADF',
  acero: '#5E6873',
  oxido: '#B84A24',
  pvc: '#E86A2C',
  agua: '#3FA7E8',
  alerta: '#E5392E',
  verde: '#2E9E5B',
  sol: '#FFD15C',
  cielo: '#D8EBF5',
  tinta: '#1C1F24',
  blanco: '#FFFFFF',
};

/**
 * Dimensiones canónicas del mundo único en metros (centro del lote en (0, 0, 0)).
 */
export const CASA = {
  ancho: 3.4,
  prof: 3.0,
  altoMuro: 2.35,
  espesorMuro: 0.24,
  anchoCol: 0.44,
  altoLosa: 0.34,
  salienteLosa: 0.08,
  // Esquina frontal izquierda: columna protagonista
  colProtX: -1.58,
  colProtZ: 1.38,
  // Bajante pluvial real en la pared izquierda, claramente despejado de la columna trasera y del borde de losa
  bajanteX: -1.92,
  bajanteZ: -0.78,
  // Resto de esquinas (FI, FD, AI, AD)
  esquinas: [
    [-1.58, 1.38],
    [1.58, 1.38],
    [-1.58, -1.38],
    [1.58, -1.38],
  ],
};

/**
 * Coordenadas fijas de espera en la Zona de Acopio (costado derecho del lote, visible desde Frame 0).
 */
export const ACOPIO = {
  centroX: 3.65,
  armaduras: [3.20, 0.04, 1.15],
  vigas: [3.45, 0.06, -0.55],
  tuboPVC: [3.85, 0.14, 1.55],
  ductoAcero: [4.55, 0.02, 0.55],
  baldeExtra: [3.35, 0.02, 2.15],
  probetaExacta: [4.05, 0.02, 2.25],
  vibrador: [4.65, 0.02, 1.65],
  regadera: [4.75, 0.02, -0.85],
  solReposo: [4.20, 12.0, -8.50],
  tapaColumnaSuelo: [-2.82, 0.08, 2.38],
  losaRetirada: [-5.10, 0.17, -2.50],
};

/**
 * Textura determinista de aparejo de ladrillo terracota con juntas claras.
 */
export function crearTexturaLadrillo(semilla = 101) {
  return crearTexturaLienzo(512, 512, (c, w, h) => {
    c.fillStyle = '#B9A999';
    c.fillRect(0, 0, w, h);

    const filas = 16;
    const cols = 8;
    const altoFila = h / filas;
    const anchoLad = w / cols;
    const junta = 4;

    for (let f = 0; f < filas; f++) {
      const desfase = (f % 2) * (anchoLad * 0.5);
      for (let col = -1; col <= cols; col++) {
        const idx = f * 31 + col * 17 + semilla;
        const v = hash01(idx);
        const r = Math.round(190 + (v - 0.5) * 24);
        const g = Math.round(104 + (v - 0.5) * 18);
        const b = Math.round(70 + (v - 0.5) * 14);
        c.fillStyle = `rgb(${r},${g},${b})`;

        const x = col * anchoLad + desfase + junta * 0.5;
        const y = f * altoFila + junta * 0.5;
        c.fillRect(x, y, anchoLad - junta, altoFila - junta);

        c.fillStyle = 'rgba(255,235,215,0.14)';
        c.fillRect(x, y, anchoLad - junta, 3);
      }
    }
  });
}

/**
 * Textura mate arquitectónica de concreto con grano mineral y juntas de losa.
 */
export function crearTexturaConcreto(baseHex = '#B8BDC2', oscuroHex = '#9CA2A8', semilla = 202) {
  return crearTexturaLienzo(512, 512, (c, w, h) => {
    c.fillStyle = baseHex;
    c.fillRect(0, 0, w, h);

    for (let i = 0; i < 480; i++) {
      const x = hash01(i * 13 + semilla) * w;
      const y = hash01(i * 29 + semilla) * h;
      const rad = 1.2 + hash01(i * 41 + semilla) * 3.2;
      c.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : oscuroHex;
      c.globalAlpha = i % 2 === 0 ? 0.25 : 0.14;
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    c.strokeStyle = 'rgba(28,31,36,0.16)';
    c.lineWidth = 3;
    for (let y = 128; y < h; y += 128) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    for (let x = 128; x < w; x += 128) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
  });
}

/**
 * Textura de tierra compactada del lote con zona de acopio a la derecha.
 */
export function crearTexturaLote() {
  return crearTexturaLienzo(1024, 1024, (c, w, h) => {
    c.fillStyle = '#EAE2D0';
    c.fillRect(0, 0, w, h);

    c.fillStyle = '#CFE0C1';
    c.fillRect(0, 0, w, 90);
    c.fillRect(0, h - 90, w, 90);
    c.fillRect(0, 0, 90, h);
    c.fillRect(w - 90, 0, 90, h);

    c.fillStyle = '#DED3BA';
    c.fillRect(240, 260, 420, 460);

    c.fillStyle = '#D5CAB0';
    c.fillRect(685, 290, 230, 420);
    c.strokeStyle = 'rgba(28,31,36,0.22)';
    c.lineWidth = 4;
    c.setLineDash([14, 10]);
    c.strokeRect(692, 297, 216, 406);
    c.setLineDash([]);

    c.strokeStyle = 'rgba(28,31,36,0.06)';
    c.lineWidth = 2;
    for (let x = 128; x < w; x += 128) {
      c.beginPath();
      c.moveTo(x, 90);
      c.lineTo(x, h - 90);
      c.stroke();
    }
    for (let y = 128; y < h; y += 128) {
      c.beginPath();
      c.moveTo(90, y);
      c.lineTo(w - 90, y);
      c.stroke();
    }
  });
}

/**
 * Trayectoria en arco en 3 fases (despegue vertical -> traslado horizontal -> descenso a asiento).
 */
export function evaluarTrayectoriaArco(desde, hasta, progreso, alturaDespegue = 0.85) {
  const p = Math.max(0, Math.min(1, progreso));
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  if (p < 0.25) {
    const u = ease(p / 0.25);
    return new THREE.Vector3(desde[0], desde[1] + alturaDespegue * u, desde[2]);
  }
  if (p < 0.75) {
    const u = ease((p - 0.25) / 0.50);
    const arcoExtra = Math.sin(u * Math.PI) * (alturaDespegue * 0.55);
    const yBase = desde[1] + (hasta[1] - desde[1]) * u;
    return new THREE.Vector3(
      desde[0] + (hasta[0] - desde[0]) * u,
      yBase + alturaDespegue + arcoExtra,
      desde[2] + (hasta[2] - desde[2]) * u
    );
  }
  const u = ease((p - 0.75) / 0.25);
  return new THREE.Vector3(
    hasta[0],
    hasta[1] + alturaDespegue * (1 - u),
    hasta[2]
  );
}

/**
 * Textura continua y repetible de pasto natural soleado con franjas suaves y matas sutiles.
 */
export function crearTexturaPasto(semilla = 505) {
  const tex = crearTexturaLienzo(512, 512, (c, w, h) => {
    c.fillStyle = '#B2D892';
    c.fillRect(0, 0, w, h);

    // Bandas suaves de césped soleado para lectura de escala y profundidad
    for (let y = 0; y < h; y += 64) {
      c.fillStyle = (y / 64) % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(90,132,68,0.06)';
      c.fillRect(0, y, w, 64);
    }

    // Matitas y briznas deterministas
    for (let i = 0; i < 650; i++) {
      const x = hash01(i * 19 + semilla) * w;
      const y = hash01(i * 31 + semilla) * h;
      const alto = 4 + hash01(i * 43 + semilla) * 7;
      c.strokeStyle = i % 3 === 0 ? '#97BF78' : i % 3 === 1 ? '#C5E4A8' : '#A5CE86';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (hash01(i * 11) - 0.5) * 4, y - alto);
      c.stroke();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  return tex;
}

/**
 * Textura arquitectónica de cubierta inclinada terracota (teja / junta alzada limpia).
 */
export function crearTexturaTecho(semilla = 606) {
  return crearTexturaLienzo(512, 512, (c, w, h) => {
    c.fillStyle = '#AE5739';
    c.fillRect(0, 0, w, h);

    const filas = 14;
    const altoF = h / filas;
    for (let f = 0; f < filas; f++) {
      const y = f * altoF;
      c.fillStyle = f % 2 === 0 ? 'rgba(255,220,195,0.07)' : 'rgba(60,24,12,0.07)';
      c.fillRect(0, y, w, altoF);
      c.strokeStyle = 'rgba(28,31,36,0.20)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    for (let x = 0; x < w; x += 32) {
      c.strokeStyle = 'rgba(28,31,36,0.12)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    void semilla;
  });
}

/**
 * Física determinista de caída libre real bajo gravedad: y(t) = y0 - 0.5 * g * t^2
 * con golpe seco y micro-rebote pesado de concreto/acero.
 */
export function simularCaidaGravedad(
  tDesdeInicio,
  yInicial,
  ySuelo,
  { g = 24, rebote = 0.032, durRebote = 0.095 } = {}
) {
  const h = Math.max(0.001, yInicial - ySuelo);
  const tImpacto = Math.sqrt((2 * h) / g);
  if (tDesdeInicio <= 0) {
    return { y: yInicial, progresoCaida: 0, tImpacto, enSuelo: false, intensidadGolpe: 0, dtImpacto: -1 };
  }
  if (tDesdeInicio < tImpacto) {
    const y = yInicial - 0.5 * g * tDesdeInicio * tDesdeInicio;
    return {
      y: Math.max(ySuelo, y),
      progresoCaida: Math.min(1, (yInicial - y) / h),
      tImpacto,
      enSuelo: false,
      intensidadGolpe: 0,
      dtImpacto: -1,
    };
  }
  const dt = tDesdeInicio - tImpacto;
  let y = ySuelo;
  if (dt < durRebote && rebote > 0) {
    const u = dt / durRebote;
    y = ySuelo + Math.sin(u * Math.PI) * (h * rebote) * (1 - u);
  }
  const intensidadGolpe = dt < 0.20 ? Math.sin((dt / 0.20) * Math.PI) : 0;
  return { y, progresoCaida: 1, tImpacto, enSuelo: true, intensidadGolpe, dtImpacto: dt };
}

/**
 * Caída rotacional acelerada (péndulo invertido bajo torque gravitacional) para muros y columnas pesadas.
 */
export function simularVolteoGravedad(tDesdeInicio, durVolteo, angInicial = 0, angFinal = 1.46) {
  if (tDesdeInicio <= 0) return { ang: angInicial, golpe: 0, enSuelo: false, dtImpacto: -1 };
  if (tDesdeInicio < durVolteo) {
    const u = tDesdeInicio / durVolteo;
    // Aceleración angular tipo torque gravitacional: parte lento y azota con fuerza al final
    const f = Math.pow(u, 2.55);
    return { ang: angInicial + (angFinal - angInicial) * f, golpe: 0, enSuelo: false, dtImpacto: -1 };
  }
  const dt = tDesdeInicio - durVolteo;
  // Micro-rebote seco de mampostería al golpear el suelo
  const rebote = dt < 0.10 ? -Math.sin((dt / 0.10) * Math.PI) * 0.045 * (1 - dt / 0.10) : 0;
  const golpe = dt < 0.22 ? Math.sin((dt / 0.22) * Math.PI) : 0;
  return { ang: angFinal + rebote, golpe, enSuelo: true, dtImpacto: dt };
}

/**
 * Textura de concreto esponjoso con red densa de poros capilares y conductos verticales finos (Beats 08-09).
 */
export function crearTexturaConcretoPoroso(semilla = 707) {
  return crearTexturaLienzo(512, 512, (c, w, h) => {
    c.fillStyle = '#8B949E';
    c.fillRect(0, 0, w, h);

    // Áridos minerales tenues de fondo
    for (let i = 0; i < 260; i++) {
      const x = hash01(i * 17 + semilla) * w;
      const y = hash01(i * 31 + semilla) * h;
      const r = 3 + hash01(i * 43 + semilla) * 7;
      c.fillStyle = i % 2 === 0 ? 'rgba(116,124,134,0.45)' : 'rgba(176,184,192,0.35)';
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }

    // Canales capilares irregulares serpenteantes (túneles por evaporación de agua sobrante)
    for (let t = 0; t < 44; t++) {
      let x = hash01(t * 23 + semilla) * w;
      let y = hash01(t * 41 + semilla) * h;
      c.strokeStyle = 'rgba(34, 42, 50, 0.72)';
      c.lineWidth = 1.6 + hash01(t * 13) * 2.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      for (let s = 0; s < 14; s++) {
        x += (hash01(t * 101 + s * 17 + semilla) - 0.5) * 26;
        y += (hash01(t * 89 + s * 29 + semilla) - 0.65) * 24;
        c.lineTo(x, y);
      }
      c.stroke();

      // Halos de humedad/salitre muy sutiles bordeando los canales
      c.strokeStyle = 'rgba(195, 212, 224, 0.28)';
      c.lineWidth = 0.9;
      c.stroke();
    }

    // Cientos de microporos irregulares tipo esponja (tamaños finos y realistas)
    for (let i = 0; i < 520; i++) {
      const x = hash01(i * 13 + semilla * 3) * w;
      const y = hash01(i * 29 + semilla * 5) * h;
      const rx = 1.4 + hash01(i * 37) * 4.5;
      const ry = 1.2 + hash01(i * 53) * 3.8;
      c.fillStyle = i % 5 === 0 ? 'rgba(63, 130, 178, 0.52)' : 'rgba(26, 31, 38, 0.78)';
      c.beginPath();
      c.ellipse(x, y, rx, ry, hash01(i * 7) * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/**
 * Textura metálica de varilla corrugada real de acero (resaltes diagonales + brillo longitudinal).
 */
export function crearTexturaVarillaCorrugada(oxidado = false) {
  return crearTexturaLienzo(256, 512, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, 0);
    if (!oxidado) {
      grad.addColorStop(0, '#46505A');
      grad.addColorStop(0.32, '#798594');
      grad.addColorStop(0.55, '#596470');
      grad.addColorStop(0.82, '#8793A2');
      grad.addColorStop(1, '#3E4750');
    } else {
      grad.addColorStop(0, '#6B2511');
      grad.addColorStop(0.30, '#B84A24');
      grad.addColorStop(0.55, '#8F3416');
      grad.addColorStop(0.82, '#D4682C');
      grad.addColorStop(1, '#5B1E0D');
    }
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Corrugas diagonales repetitivas características de la varilla de refuerzo
    const paso = 22;
    for (let y = -40; y < h + 40; y += paso) {
      c.strokeStyle = oxidado ? 'rgba(65, 20, 8, 0.72)' : 'rgba(28, 33, 38, 0.62)';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y + 18);
      c.stroke();

      c.strokeStyle = oxidado ? 'rgba(235, 138, 68, 0.45)' : 'rgba(218, 228, 238, 0.45)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(0, y - 3);
      c.lineTo(w, y + 15);
      c.stroke();
    }

    // Manchas y picaduras de corrosión cuando está oxidada
    if (oxidado) {
      for (let i = 0; i < 240; i++) {
        const x = hash01(i * 19 + 801) * w;
        const y = hash01(i * 37 + 801) * h;
        const r = 2 + hash01(i * 53) * 8;
        c.fillStyle = i % 3 === 0 ? 'rgba(72, 22, 9, 0.55)' : i % 3 === 1 ? 'rgba(214, 96, 36, 0.50)' : 'rgba(138, 48, 18, 0.48)';
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
}

/**
 * Textura transparente de grietas fotorrealistas de retracción plástica en concreto (1024x1024).
 * Usa caminata fractal en micro-segmentos irregulares con bisel descascarado claro y núcleo oscuro.
 */
export function crearTexturaGrietasReales(semilla = 909) {
  return crearTexturaLienzo(1024, 1024, (c, w, h) => {
    c.clearRect(0, 0, w, h);

    function trazarGrietaFractal(x0, y0, x1, y1, grosorIni, grosorFin, profundidad, seed) {
      let pts = [[x0, y0], [x1, y1]];
      let amp = Math.hypot(x1 - x0, y1 - y0) * 0.14;
      for (let iter = 0; iter < profundidad; iter++) {
        const sig = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, ay] = pts[i];
          const [bx, by] = pts[i + 1];
          const mx = (ax + bx) * 0.5;
          const my = (ay + by) * 0.5;
          const dx = bx - ax;
          const dy = by - ay;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / len;
          const ny = dx / len;
          const rnd = (hash01(seed + iter * 997 + i * 131) - 0.5) * 2;
          sig.push([mx + nx * amp * rnd, my + ny * amp * rnd], [bx, by]);
        }
        pts = sig;
        amp *= 0.54;
      }

      // 1) Micro-desconchado claro atrapando el sol en el borde superior de la fisura
      for (let i = 0; i < pts.length - 1; i++) {
        const f = i / (pts.length - 1);
        const gw = grosorIni + (grosorFin - grosorIni) * f;
        c.strokeStyle = 'rgba(238, 235, 226, 0.55)';
        c.lineWidth = gw + 4.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(pts[i][0] + 1.5, pts[i][1] + 2.0);
        c.lineTo(pts[i + 1][0] + 1.5, pts[i + 1][1] + 2.0);
        c.stroke();
      }
      // 2) Sombra de borde astillado gris oscuro
      for (let i = 0; i < pts.length - 1; i++) {
        const f = i / (pts.length - 1);
        const gw = grosorIni + (grosorFin - grosorIni) * f;
        c.strokeStyle = 'rgba(72, 78, 84, 0.65)';
        c.lineWidth = gw + 2.4;
        c.beginPath();
        c.moveTo(pts[i][0], pts[i][1]);
        c.lineTo(pts[i + 1][0], pts[i + 1][1]);
        c.stroke();
      }
      // 3) Hendidura profunda irregular del concreto fracturado
      for (let i = 0; i < pts.length - 1; i++) {
        const f = i / (pts.length - 1);
        const gw = Math.max(1.1, grosorIni + (grosorFin - grosorIni) * f);
        c.strokeStyle = 'rgba(22, 25, 29, 0.94)';
        c.lineWidth = gw;
        c.beginPath();
        c.moveTo(pts[i][0], pts[i][1]);
        c.lineTo(pts[i + 1][0], pts[i + 1][1]);
        c.stroke();
      }
      return pts;
    }

    // Tronco principal de retracción atravesando la losa (estrictamente dentro del margen seguro 130..894)
    const pMain = trazarGrietaFractal(145, 560, 880, 485, 7.5, 5.2, 6, semilla + 11);
    // Ramificaciones secundarias orgánicas naciendo de nodos reales del tronco
    const n1 = pMain[Math.floor(pMain.length * 0.22)];
    const n2 = pMain[Math.floor(pMain.length * 0.48)];
    const n3 = pMain[Math.floor(pMain.length * 0.72)];
    const n4 = pMain[Math.floor(pMain.length * 0.36)];
    const n5 = pMain[Math.floor(pMain.length * 0.64)];

    const r1 = trazarGrietaFractal(n1[0], n1[1], 240, 190, 5.4, 1.4, 5, semilla + 101);
    const r2 = trazarGrietaFractal(n2[0], n2[1], 595, 165, 5.6, 1.3, 5, semilla + 202);
    const r3 = trazarGrietaFractal(n3[0], n3[1], 815, 210, 5.0, 1.2, 5, semilla + 303);
    const r4 = trazarGrietaFractal(n4[0], n4[1], 315, 845, 5.2, 1.2, 5, semilla + 404);
    const r5 = trazarGrietaFractal(n5[0], n5[1], 740, 835, 4.8, 1.1, 5, semilla + 505);

    // Micro-fisuras capilares terciarias ("crazing" típico del concreto reseco al sol)
    const ramasSec = [r1, r2, r3, r4, r5];
    ramasSec.forEach((rama, idx) => {
      const m = rama[Math.floor(rama.length * 0.55)];
      const dx = (idx % 2 === 0 ? 1 : -1) * (95 + hash01(idx * 41) * 75);
      const dy = (idx < 3 ? -1 : 1) * (65 + hash01(idx * 67) * 55);
      trazarGrietaFractal(
        m[0], m[1],
        Math.max(130, Math.min(890, m[0] + dx)),
        Math.max(130, Math.min(890, m[1] + dy)),
        2.8, 0.8, 4, semilla + 700 + idx * 53
      );
    });
  });
}
