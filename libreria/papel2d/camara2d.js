// Cámara por capas con parallax real, catálogo K1–K9 y planos cinematográficos 2.5D (@libreria/papel2d/camara2d.js).
import { lim, mezcla, ease, tramo } from './fx2d.js';
import { asegurarSVG, crearGrupoPapel, svgEl } from './svgPapel.js';

const PAR_PAN = { fondo: 0.35, medio: 0.7, heroe: 1.0, frente: 1.5 };
const PAR_ZOOM = { fondo: 0.4, medio: 0.7, heroe: 1.0, frente: 1.35 };
const PAR_VERTIGO = { fondo: 1.35, medio: 0.45, heroe: -0.35, frente: -0.85 };

const PERFIL_BLUR_PLANO = {
  ninguno: { fondo: 0, medio: 0, heroe: 0, frente: 0 },
  heroe: { fondo: 2.8, medio: 0.9, heroe: 0, frente: 2.6 },
  medio: { fondo: 2.2, medio: 0, heroe: 1.8, frente: 3.0 },
  fondo: { fondo: 0, medio: 1.5, heroe: 3.2, frente: 3.8 },
  frente: { fondo: 3.6, medio: 2.4, heroe: 1.8, frente: 0 },
};

/**
 * Catálogo declarativo de planos cinematográficos 2D/2.5D listos para `componerBeatPapel2D` o `camaraCapas`.
 * Cada preset define encuadre, movimiento orgánico y profundidad (DoF / rackFocus) sin repetir planos estáticos.
 */
export const PLANOS_CAMARA_2D = Object.freeze({
  PG_ESTABLECIMIENTO: Object.freeze({
    zoom: [0.95, 1.05],
    pan: [[0, 12], [0, -10]],
    rot: [-0.25, 0.25],
    respiracion: { amp: 2.2, freq: 0.65 },
  }),
  PM_ACCION: Object.freeze({
    zoom: [1.15, 1.25],
    pan: [[-10, 4], [12, -4]],
    rot: [-0.35, 0.35],
    respiracion: { amp: 3.2, freq: 0.95 },
  }),
  PP_IMPACTO: Object.freeze({
    zoom: [1.45, 1.65],
    orig: [360, 540],
    pullBack: false,
    respiracion: { amp: 2.6, freq: 1.1 },
    rackFocus: { desde: 'fondo', hasta: 'heroe', tIni: 0.0, tFin: 0.35, intensidad: 1.0 },
  }),
  PD_DETALLE: Object.freeze({
    zoom: [1.55, 1.85],
    orig: [360, 560],
    respiracion: { amp: 1.8, freq: 0.8 },
    rackFocus: { desde: 'heroe', hasta: 'heroe', tIni: 0, tFin: 0.1, intensidad: 1.35 },
  }),
  OTS_CONFRONTACION: Object.freeze({
    zoom: [1.04, 1.11],
    pan: [[-16, 0], [10, -6]],
    rot: [-0.4, 0.2],
    respiracion: { amp: 3.4, freq: 0.9 },
    rackFocus: { desde: 'frente', hasta: 'heroe', tIni: 0.15, tFin: 0.75, intensidad: 1.15 },
  }),
  HOLANDES_TENSION: Object.freeze({
    zoom: [1.02, 1.12],
    holandes: { deg: -4.2, tIni: 0.05, tFin: 1.1 },
    respiracion: { amp: 3.8, freq: 1.25 },
  }),
  VERTIGO_GIRO: Object.freeze({
    zoom: [1.02, 1.06],
    dollyZoom: { amp: 0.18, tIni: 0.1, tFin: 1.2 },
    respiracion: { amp: 2.5, freq: 1.0 },
  }),
  REVEAL_VERTICAL: Object.freeze({
    zoom: [1.04, 1.08],
    pan: [[0, -65], [0, 35]],
    rot: [0, 0],
    respiracion: { amp: 1.8, freq: 0.7 },
  }),
  WHIP_CAMBIO: Object.freeze({
    zoom: [1.02, 1.07],
    whip: { t: 0.12, dur: 0.22, dir: 1, amp: 220 },
  }),
  RACK_FOCO_REVELA: Object.freeze({
    zoom: [1.02, 1.08],
    respiracion: { amp: 2.4, freq: 0.8 },
    rackFocus: { desde: 'frente', hasta: 'heroe', tIni: 0.25, tFin: 1.15, intensidad: 1.25 },
  }),
});

/** Crea una configuración de cámara a partir de un preset de `PLANOS_CAMARA_2D` con overrides opcionales. */
export function crearPresetCamara2D(nombre = 'PM_ACCION', overrides = {}) {
  const base = PLANOS_CAMARA_2D[nombre] || PLANOS_CAMARA_2D.PM_ACCION;
  return { ...base, ...overrides };
}

/**
 * Crea un elemento desenfocado en primer plano (`capas.frente`) para planos OTS o parallax 2.5D real.
 * Tipos: `'hombro' | 'marco' | 'columna' | 'rama'`.
 */
export function crearSiluetaPrimerPlano(
  capaFrente,
  {
    tipo = 'hombro',
    lado = 'izq',
    color = '#1A1826',
    opacidad = 0.92,
    blurPx = 4.5,
    id = 'vc-fg-silueta',
  } = {}
) {
  const svg = asegurarSVG(capaFrente, id);
  if (!svg) return null;
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 0, y: 0, opacidad });
  const esDer = lado === 'der';

  if (tipo === 'hombro') {
    const d = esDer
      ? 'M 740 1290 L 470 1290 C 485 1060 520 930 610 870 C 575 820 578 730 632 695 C 685 660 740 690 740 760 Z'
      : 'M -20 1290 L 250 1290 C 235 1060 200 930 110 870 C 145 820 142 730 88 695 C 35 660 -20 690 -20 760 Z';
    svgEl('path', { d, fill: color }, g);
  } else if (tipo === 'columna') {
    const x = esDer ? 612 : -18;
    svgEl('rect', { x, y: -40, width: 126, height: 1360, rx: 10, fill: color }, g);
  } else if (tipo === 'marco') {
    const x = esDer ? 636 : -20;
    svgEl('rect', { x, y: -40, width: 104, height: 1360, fill: color }, g);
    svgEl('rect', { x: -20, y: -20, width: 760, height: 96, fill: color }, g);
  } else if (tipo === 'rama') {
    const d = esDer
      ? 'M 740 180 Q 610 210 535 280 Q 605 245 740 245 Z'
      : 'M -20 180 Q 110 210 185 280 Q 115 245 -20 245 Z';
    svgEl('path', { d, fill: color }, g);
    svgEl('ellipse', { cx: esDer ? 580 : 140, cy: 255, rx: 68, ry: 28, fill: color, transform: `rotate(${esDer ? -22 : 22} ${esDer ? 580 : 140} 255)` }, g);
  }

  if (blurPx > 0.1) {
    g.style.filter = `blur(${blurPx.toFixed(1)}px)`;
  }

  return {
    grupo: g,
    actualizar(op = opacidad, dx = 0, dy = 0) {
      g.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      g.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    },
  };
}

export function camaraCapas(
  esc,
  p,
  durSeg = 6.0,
  {
    zoom = [1.0, 1.05],
    rot = [0, 0],
    pan = [0, 0],
    orig = [360, 560],
    pullBack = false,
    punch = [],
    sacudidas = [],
    whip = null,
    foco = null,
    closeup = null,
    roll = null,
    dollyZoom = null,
    tracking = null,
    holandes = null,
    rackFocus = null,
    respiracion = null,
  } = {}
) {
  const tSeg = p * durSeg;
  const capas = esc && esc.capas;
  if (!capas) return;

  esc.raiz.style.opacity = '1';
  esc.raiz.style.transform = 'none';

  let z = mezcla(zoom[0], zoom[1], p);
  if (pullBack) {
    const qPb = tramo(tSeg, 0, 0.4, ease.out);
    z = mezcla(1.12, zoom[0], qPb) + (zoom[1] - zoom[0]) * p;
  }

  let g = mezcla(rot[0], rot[1], p);
  let panX = Array.isArray(pan[0]) ? mezcla(pan[0][0], pan[1][0], p) : pan[0] || 0;
  let panY = Array.isArray(pan[0]) ? mezcla(pan[0][1], pan[1][1], p) : pan[1] || 0;
  let origX = orig[0];
  let origY = orig[1];

  // Tracking de sujeto (sigue coordenadas [x, y] o trayectoria desde -> hasta)
  if (tracking) {
    const qT = tramo(tSeg, tracking.tIni ?? 0, tracking.tFin ?? durSeg, ease.inOut);
    const txObj = Array.isArray(tracking.desde) && Array.isArray(tracking.hasta)
      ? mezcla(tracking.desde[0], tracking.hasta[0], qT)
      : Number(tracking.x ?? 360);
    const tyObj = Array.isArray(tracking.desde) && Array.isArray(tracking.hasta)
      ? mezcla(tracking.desde[1], tracking.hasta[1], qT)
      : Number(tracking.y ?? 560);
    const fuerza = tracking.fuerza ?? 0.65;
    panX += (txObj - 360) * fuerza;
    panY += (tyObj - 560) * fuerza;
  }

  // Respiración orgánica de cámara en mano suave
  if (respiracion) {
    const amp = respiracion.amp ?? 2.8;
    const freq = respiracion.freq ?? 0.85;
    panX += Math.sin(tSeg * freq * Math.PI * 2) * amp;
    panY += Math.cos(tSeg * freq * 0.77 * Math.PI * 2) * (amp * 0.72);
    g += Math.sin(tSeg * freq * 0.53 * Math.PI * 2) * (amp * 0.08);
  }

  // Plano holandés (inclinación dramática de tensión)
  if (holandes) {
    const qH = tramo(tSeg, holandes.tIni ?? 0, holandes.tFin ?? Math.min(1.0, durSeg), ease.inOut);
    g += (holandes.deg ?? -4.0) * qH;
  }

  // Dolly zoom 2.5D (efecto vértigo: fondo y primer plano escalan en direcciones opuestas)
  let factorVertigo = 0;
  if (dollyZoom) {
    const qV = tramo(tSeg, dollyZoom.tIni ?? 0, dollyZoom.tFin ?? durSeg, ease.inOut);
    factorVertigo = (dollyZoom.amp ?? 0.18) * qV;
  }

  for (const pn of punch) {
    const t0 = pn.t;
    const amp = pn.amp ?? 0.07;
    if (tSeg >= t0 && tSeg <= t0 + 0.42) {
      const dt = tSeg - t0;
      const subida = 3 / 30;
      const k = dt < subida ? ease.out(dt / subida) : 1 - ease.out(lim((dt - subida) / 0.32));
      z += amp * k;
    }
  }

  if (closeup) {
    const { tIni, tFin = durSeg, orig: cOrig = [360, 560], zoom: cZoom = 1.24, vuelta = false } = closeup;
    const qEnt = tramo(tSeg, tIni, tIni + 0.5, ease.inOut);
    const qSal = vuelta ? tramo(tSeg, tFin - 0.25, tFin, ease.inOut) : 0;
    const k = Math.max(0, qEnt - qSal);
    z = mezcla(z, cZoom, k);
    origX = mezcla(origX, cOrig[0], k);
    origY = mezcla(origY, cOrig[1], k);
  }

  if (roll) {
    const qR = tramo(tSeg, roll.tIni ?? 0, roll.tFin ?? durSeg, ease.inOut);
    g += (roll.deg ?? 3) * qR;
    panY += (roll.panY ?? -20) * qR;
  }

  let blurWhip = 0;
  if (whip) {
    const durW = whip.dur ?? 0.2;
    const dt = tSeg - whip.t;
    if (dt >= 0 && dt <= durW) {
      const u = dt / durW;
      const curva = Math.sin(u * Math.PI);
      const dir = whip.dir ?? 1;
      const amp = whip.amp ?? 240;
      panX += dir * amp * (u < 0.5 ? ease.inOut(u * 2) : mezcla(1, 0, ease.out((u - 0.5) * 2)));
      blurWhip = 16 * curva;
    }
  }
  const blurStdEl = document.getElementById('blurH-std');
  if (blurStdEl) blurStdEl.setAttribute('stdDeviation', `${blurWhip.toFixed(1)} 0`);

  let blurFondo = 0;
  if (foco) {
    const { tIni, tFin = durSeg, blur = 5 } = foco;
    const qIn = tramo(tSeg, tIni, tIni + 5 / 30, ease.out);
    const qOut = tFin < durSeg ? tramo(tSeg, tFin - 0.3, tFin, ease.out) : 0;
    blurFondo = blur * Math.max(0, qIn - qOut);
  }

  // Rack focus animado por capa
  let blurRack = null;
  if (rackFocus) {
    const pA = PERFIL_BLUR_PLANO[rackFocus.desde] || PERFIL_BLUR_PLANO.fondo;
    const pB = PERFIL_BLUR_PLANO[rackFocus.hasta] || PERFIL_BLUR_PLANO.heroe;
    const qR = tramo(tSeg, rackFocus.tIni ?? 0, rackFocus.tFin ?? Math.min(1.0, durSeg), ease.inOut);
    const mult = rackFocus.intensidad ?? 1.0;
    blurRack = {
      fondo: mezcla(pA.fondo, pB.fondo, qR) * mult,
      medio: mezcla(pA.medio, pB.medio, qR) * mult,
      heroe: mezcla(pA.heroe, pB.heroe, qR) * mult,
      frente: mezcla(pA.frente, pB.frente, qR) * mult,
    };
  }

  let sx = 0, sy = 0, sr = 0;
  for (const [t0, dur, amp] of sacudidas) {
    if (tSeg >= t0 && tSeg <= t0 + dur) {
      const k = (tSeg - t0) / Math.max(0.01, dur);
      const caida = 1 - k;
      sx += Math.sin(k * 46) * amp * caida;
      sy += Math.cos(k * 38) * amp * 0.7 * caida;
      sr += Math.sin(k * 40) * 0.6 * caida;
    }
  }

  for (const nombre of ['fondo', 'medio', 'heroe', 'frente']) {
    const el = capas[nombre];
    if (!el) continue;
    const pp = PAR_PAN[nombre];
    const pz = PAR_ZOOM[nombre];
    const pv = PAR_VERTIGO[nombre] ?? 0;
    const tx = -panX * pp + sx;
    const ty = -panY * pp + sy;
    const sc = Math.max(0.5, 1 + (z - 1) * pz + factorVertigo * pv);
    el.style.transformOrigin = `${origX.toFixed(1)}px ${origY.toFixed(1)}px`;
    el.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) rotate(${(g + sr).toFixed(3)}deg) scale(${sc.toFixed(4)})`;

    if (blurWhip > 0.4 && (nombre === 'medio' || nombre === 'heroe')) {
      el.style.filter = 'url(#blurH)';
    } else if (blurRack && blurRack[nombre] > 0.1) {
      el.style.filter = `blur(${blurRack[nombre].toFixed(2)}px)`;
    } else if (blurFondo > 0.15 && (nombre === 'fondo' || nombre === 'medio')) {
      el.style.filter = `blur(${blurFondo.toFixed(2)}px)`;
    } else {
      el.style.filter = 'none';
    }
  }
}
